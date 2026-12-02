-- Security fixes from the schema review on 2026-12-03.
--
-- 1. Post creation RPCs require a signed-in user. The owner, category, status, expiry and
--    visibility are set here instead of being taken from the client.
-- 2. Only open and closed posts are publicly readable (drafts and deleted posts are not).
-- 3. Clients no longer write to tables directly. Writes go through the RPCs (posts) and
--    the server API routes with the service role (status changes, profiles, saved posts).
-- 4. Storage accepts images only, up to 5 MB, under posts/ or as the user's own avatar.
-- 5. Cleanup: the unused BetaImageFolder policies, unused RPC overloads, unused moderation
--    columns, redundant policies, and a fixed search_path on every function.

-- ---------------------------------------------------------------------------
-- 1. Post creation RPCs
-- ---------------------------------------------------------------------------

create or replace function public.create_rent_post(
  p_post jsonb,
  p_rent_details jsonb,
  p_post_images jsonb default '[]'::jsonb
)
returns public.posts
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_user_id uuid := auth.uid();
  v_post public.posts;
begin
  if v_user_id is null then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  -- status, expires_at and is_hidden use the column defaults ('open', 30 days, false)
  insert into public.posts (id, category, slug, title, area, money, description, created_by)
  values (
    coalesce((p_post->>'id')::uuid, gen_random_uuid()),
    'rent',
    p_post->>'slug',
    p_post->>'title',
    p_post->>'area',
    (p_post->>'money')::numeric,
    p_post->>'description',
    v_user_id
  )
  returning * into v_post;

  insert into public.rent_details (
    post_id,
    room_type,
    address_rough,
    access,
    deposit,
    available_from,
    move_in_conditions,
    amenities,
    contact_email,
    contact_phone,
    contact_line_id
  )
  values (
    v_post.id,
    p_rent_details->>'room_type',
    p_rent_details->>'address_rough',
    nullif(p_rent_details->>'access', ''),
    nullif((p_rent_details->>'deposit')::integer, 0),
    nullif(p_rent_details->>'available_from', '')::timestamptz,
    p_rent_details->'move_in_conditions',
    p_rent_details->'amenities',
    nullif(p_rent_details->>'contact_email', ''),
    nullif(p_rent_details->>'contact_phone', ''),
    nullif(p_rent_details->>'contact_line_id', '')
  );

  if p_post_images is not null and jsonb_typeof(p_post_images) = 'array' then
    insert into public.post_images (post_id, path, sort_order, mime, bytes, width, height)
    select
      v_post.id,
      img->>'path',
      (img->>'sort_order')::integer,
      nullif(img->>'mime', ''),
      nullif((img->>'bytes')::integer, 0),
      nullif((img->>'width')::integer, 0),
      nullif((img->>'height')::integer, 0)
    from jsonb_array_elements(p_post_images) as img;
  end if;

  return v_post;
end;
$function$;

create or replace function public.create_job_post(
  p_post jsonb,
  p_job_details jsonb,
  p_post_images jsonb default '[]'::jsonb
)
returns public.posts
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_user_id uuid := auth.uid();
  v_post public.posts;
begin
  if v_user_id is null then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  -- status, expires_at and is_hidden use the column defaults ('open', 30 days, false)
  insert into public.posts (id, category, slug, title, area, money, description, created_by)
  values (
    coalesce((p_post->>'id')::uuid, gen_random_uuid()),
    'job',
    p_post->>'slug',
    p_post->>'title',
    p_post->>'area',
    (p_post->>'money')::numeric,
    p_post->>'description',
    v_user_id
  )
  returning * into v_post;

  insert into public.job_details (
    post_id,
    store_name,
    address,
    access,
    work_hours,
    requirements,
    start_timing,
    benefits,
    extra_note,
    contact_email,
    contact_phone,
    contact_line_id
  )
  values (
    v_post.id,
    p_job_details->>'store_name',
    p_job_details->>'address',
    nullif(p_job_details->>'access', ''),
    p_job_details->>'work_hours',
    nullif(p_job_details->>'requirements', ''),
    nullif(p_job_details->>'start_timing', ''),
    p_job_details->'benefits',
    nullif(p_job_details->>'extra_note', ''),
    nullif(p_job_details->>'contact_email', ''),
    nullif(p_job_details->>'contact_phone', ''),
    nullif(p_job_details->>'contact_line_id', '')
  );

  if p_post_images is not null and jsonb_typeof(p_post_images) = 'array' then
    insert into public.post_images (post_id, path, sort_order, mime, bytes, width, height)
    select
      v_post.id,
      img->>'path',
      (img->>'sort_order')::integer,
      nullif(img->>'mime', ''),
      nullif((img->>'bytes')::integer, 0),
      nullif((img->>'width')::integer, 0),
      nullif((img->>'height')::integer, 0)
    from jsonb_array_elements(p_post_images) as img;
  end if;

  return v_post;
end;
$function$;

create or replace function public.create_market_post(
  p_post jsonb,
  p_market_details jsonb,
  p_post_images jsonb default '[]'::jsonb
)
returns public.posts
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_user_id uuid := auth.uid();
  v_post public.posts;
begin
  if v_user_id is null then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  -- status, expires_at and is_hidden use the column defaults ('open', 30 days, false)
  insert into public.posts (id, category, slug, title, area, money, description, created_by)
  values (
    coalesce((p_post->>'id')::uuid, gen_random_uuid()),
    'market',
    p_post->>'slug',
    p_post->>'title',
    p_post->>'area',
    (p_post->>'money')::numeric,
    p_post->>'description',
    v_user_id
  )
  returning * into v_post;

  insert into public.market_details (
    post_id,
    condition,
    handoff_method,
    extra_note,
    contact_email,
    contact_phone,
    contact_line_id
  )
  values (
    v_post.id,
    (p_market_details->>'condition')::public.market_condition,
    p_market_details->>'handoff_method',
    nullif(p_market_details->>'extra_note', ''),
    nullif(p_market_details->>'contact_email', ''),
    nullif(p_market_details->>'contact_phone', ''),
    nullif(p_market_details->>'contact_line_id', '')
  );

  if p_post_images is not null and jsonb_typeof(p_post_images) = 'array' then
    insert into public.post_images (post_id, path, sort_order, mime, bytes, width, height)
    select
      v_post.id,
      img->>'path',
      (img->>'sort_order')::integer,
      nullif(img->>'mime', ''),
      nullif((img->>'bytes')::integer, 0),
      nullif((img->>'width')::integer, 0),
      nullif((img->>'height')::integer, 0)
    from jsonb_array_elements(p_post_images) as img;
  end if;

  return v_post;
end;
$function$;

-- ---------------------------------------------------------------------------
-- RPC privileges: only signed-in users can call the write RPCs.
-- Functions are executable by PUBLIC and anon by default, so both are revoked.
-- ---------------------------------------------------------------------------

revoke execute on function public.create_rent_post(jsonb, jsonb, jsonb) from public, anon;
revoke execute on function public.create_job_post(jsonb, jsonb, jsonb) from public, anon;
revoke execute on function public.create_market_post(jsonb, jsonb, jsonb) from public, anon;
revoke execute on function public.update_rent_post(uuid, jsonb, jsonb, jsonb) from public, anon;
revoke execute on function public.update_job_post(uuid, jsonb, jsonb, jsonb) from public, anon;
revoke execute on function public.update_market_post(uuid, jsonb, jsonb, jsonb) from public, anon;

grant execute on function public.create_rent_post(jsonb, jsonb, jsonb) to authenticated;
grant execute on function public.create_job_post(jsonb, jsonb, jsonb) to authenticated;
grant execute on function public.create_market_post(jsonb, jsonb, jsonb) to authenticated;
grant execute on function public.update_rent_post(uuid, jsonb, jsonb, jsonb) to authenticated;
grant execute on function public.update_job_post(uuid, jsonb, jsonb, jsonb) to authenticated;
grant execute on function public.update_market_post(uuid, jsonb, jsonb, jsonb) to authenticated;

-- Internal helper for the category guard triggers; not meant to be called through the API
revoke execute on function public.assert_post_category(uuid, public.post_category)
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Public reads: open and closed posts only
-- ---------------------------------------------------------------------------

alter policy posts_public_read on public.posts
  using (status in ('open', 'closed') and is_hidden = false and expires_at > now());

alter policy rent_details_public_read on public.rent_details
  using (exists (
    select 1 from public.posts p
    where p.id = rent_details.post_id
      and p.status in ('open', 'closed') and p.is_hidden = false and p.expires_at > now()
  ));

alter policy job_details_public_read on public.job_details
  using (exists (
    select 1 from public.posts p
    where p.id = job_details.post_id
      and p.status in ('open', 'closed') and p.is_hidden = false and p.expires_at > now()
  ));

alter policy market_details_public_read on public.market_details
  using (exists (
    select 1 from public.posts p
    where p.id = market_details.post_id
      and p.status in ('open', 'closed') and p.is_hidden = false and p.expires_at > now()
  ));

alter policy images_public_read on public.post_images
  using (exists (
    select 1 from public.posts p
    where p.id = post_images.post_id
      and p.status in ('open', 'closed') and p.is_hidden = false and p.expires_at > now()
  ));

-- ---------------------------------------------------------------------------
-- 3. No direct table writes from clients
-- ---------------------------------------------------------------------------

drop policy if exists posts_insert_own on public.posts;
drop policy if exists posts_owner_update on public.posts;
drop policy if exists rent_details_owner_write on public.rent_details;
drop policy if exists job_details_owner_write on public.job_details;
drop policy if exists market_details_owner_write on public.market_details;
drop policy if exists images_owner_write on public.post_images;
drop policy if exists "users can insert own profile" on public.profiles;
drop policy if exists "users can update own profile" on public.profiles;
drop policy if exists saved_posts_insert_own on public.saved_posts;
drop policy if exists saved_posts_delete_own on public.saved_posts;

-- ---------------------------------------------------------------------------
-- 4. Storage
-- ---------------------------------------------------------------------------

update storage.buckets
set
  file_size_limit = 5242880, -- 5 MB
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
where id = 'vanbase-beta';

drop policy if exists "Authenticated users can upload to vanbase-beta" on storage.objects;

drop policy if exists post_images_upload on storage.objects;
create policy post_images_upload on storage.objects
  for insert to authenticated
  with check (bucket_id = 'vanbase-beta' and (storage.foldername(name))[1] = 'posts');

-- Avatars live at avatars/<user id>.<ext>; upsert needs both insert and update
drop policy if exists avatar_upload_own on storage.objects;
create policy avatar_upload_own on storage.objects
  for insert to authenticated
  with check (bucket_id = 'vanbase-beta' and name like 'avatars/' || auth.uid()::text || '.%');

drop policy if exists avatar_update_own on storage.objects;
create policy avatar_update_own on storage.objects
  for update to authenticated
  using (bucket_id = 'vanbase-beta' and name like 'avatars/' || auth.uid()::text || '.%')
  with check (bucket_id = 'vanbase-beta' and name like 'avatars/' || auth.uid()::text || '.%');

-- ---------------------------------------------------------------------------
-- 5. Cleanup
-- ---------------------------------------------------------------------------

-- Unused bucket that let anyone upload without signing in (the bucket itself is deleted in the dashboard)
drop policy if exists anon_can_upload_posts_images on storage.objects;
drop policy if exists public_can_read_posts_images on storage.objects;

-- Unused overloads of the update RPCs (the app calls the p_all_images versions)
drop function if exists public.update_rent_post(uuid, jsonb, jsonb, uuid[], jsonb);
drop function if exists public.update_job_post(uuid, jsonb, jsonb, uuid[], jsonb);
drop function if exists public.update_market_post(uuid, jsonb, jsonb, uuid[], jsonb);

-- Moderation columns that nothing uses yet; they were publicly readable
alter table public.profiles
  drop column if exists status,
  drop column if exists banned_at,
  drop column if exists ban_reason;

-- The service role bypasses RLS and postgres owns the table, so these policies did nothing.
-- deny_all_for_users stays to document that clients have no access.
drop policy if exists authenticator_all_access on public.auth_otp_locks;
drop policy if exists postgres_all_access on public.auth_otp_locks;
drop policy if exists service_role_all_access on public.auth_otp_locks;

-- Fixed search_path for the remaining functions
alter function public.assert_post_category(uuid, public.post_category) set search_path = public;
alter function public.set_updated_at() set search_path = public;
alter function public.trg_rent_details_category_guard() set search_path = public;
alter function public.trg_job_details_category_guard() set search_path = public;
alter function public.trg_market_details_category_guard() set search_path = public;

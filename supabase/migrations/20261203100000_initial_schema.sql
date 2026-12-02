-- Initial schema: the production database as of 2026-12-03, exported from the system catalogs.
-- It is kept as exported; fixes are made in later migrations.
-- Extensions and table privileges are the Supabase defaults and are not repeated here.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------

create type public.market_condition as enum ('new', 'like_new', 'good', 'fair', 'poor');

create type public.post_category as enum ('rent', 'job', 'market');

create type public.post_status as enum ('open', 'draft', 'deleted', 'closed');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.auth_otp_locks (
  email text not null,
  failed_attempts integer default 0 not null,
  locked_until timestamp with time zone,
  last_attempt_at timestamp with time zone,
  updated_at timestamp with time zone default now() not null
);

create table public.job_details (
  post_id uuid not null,
  store_name text not null,
  address text not null,
  access text,
  work_hours text not null,
  requirements text,
  start_timing text,
  benefits jsonb,
  extra_note text,
  contact_email text,
  contact_phone text,
  contact_line_id text
);

create table public.keep_alive (
  id bigint generated always as identity not null,
  pinged_at timestamp with time zone default now() not null
);

create table public.market_details (
  post_id uuid not null,
  condition market_condition not null,
  handoff_method text not null,
  extra_note text,
  contact_email text,
  contact_phone text,
  contact_line_id text
);

create table public.post_images (
  id uuid default gen_random_uuid() not null,
  post_id uuid not null,
  sort_order integer default 0 not null,
  path text not null,
  mime text,
  bytes integer,
  width integer,
  height integer,
  created_at timestamp with time zone default now() not null
);

create table public.posts (
  id uuid default gen_random_uuid() not null,
  category post_category not null,
  slug text not null,
  title text not null,
  status post_status default 'open'::post_status not null,
  area text not null,
  money numeric(10,2) not null,
  description text not null,
  expires_at timestamp with time zone default (now() + '30 days'::interval) not null,
  is_hidden boolean default false not null,
  created_by uuid default auth.uid(),
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create table public.profiles (
  id uuid not null,
  username text,
  avatar_url text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  status text default 'active'::text not null,
  banned_at timestamp with time zone,
  ban_reason text
);

create table public.rent_details (
  post_id uuid not null,
  room_type text not null,
  address_rough text not null,
  access text,
  deposit integer,
  available_from text,
  move_in_conditions jsonb,
  amenities jsonb,
  contact_email text,
  contact_phone text,
  contact_line_id text
);

create table public.saved_posts (
  user_id uuid not null,
  post_id uuid not null,
  created_at timestamp with time zone default now() not null
);

-- ---------------------------------------------------------------------------
-- Constraints
-- ---------------------------------------------------------------------------

alter table public.auth_otp_locks add constraint auth_otp_locks_pkey PRIMARY KEY (email);

alter table public.job_details add constraint job_benefits_is_array CHECK (((benefits IS NULL) OR (jsonb_typeof(benefits) = 'array'::text)));

alter table public.job_details add constraint job_contact_at_least_one_required CHECK (((NULLIF(btrim(contact_email), ''::text) IS NOT NULL) OR (NULLIF(btrim(contact_phone), ''::text) IS NOT NULL) OR (NULLIF(btrim(contact_line_id), ''::text) IS NOT NULL)));

alter table public.job_details add constraint job_contact_email_format CHECK (((contact_email IS NULL) OR (btrim(contact_email) ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'::text)));

alter table public.job_details add constraint job_details_pkey PRIMARY KEY (post_id);

alter table public.keep_alive add constraint keep_alive_pkey PRIMARY KEY (id);

alter table public.market_details add constraint market_contact_at_least_one_required CHECK (((NULLIF(btrim(contact_email), ''::text) IS NOT NULL) OR (NULLIF(btrim(contact_phone), ''::text) IS NOT NULL) OR (NULLIF(btrim(contact_line_id), ''::text) IS NOT NULL)));

alter table public.market_details add constraint market_contact_email_format CHECK (((contact_email IS NULL) OR (btrim(contact_email) ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'::text)));

alter table public.market_details add constraint market_details_pkey PRIMARY KEY (post_id);

alter table public.post_images add constraint post_images_bytes_check CHECK (((bytes IS NULL) OR (bytes >= 0)));

alter table public.post_images add constraint post_images_height_check CHECK (((height IS NULL) OR (height >= 0)));

alter table public.post_images add constraint post_images_pkey PRIMARY KEY (id);

alter table public.post_images add constraint post_images_sort_order_check CHECK ((sort_order >= 0));

alter table public.post_images add constraint post_images_width_check CHECK (((width IS NULL) OR (width >= 0)));

alter table public.posts add constraint posts_money_check CHECK ((money >= (0)::numeric));

alter table public.posts add constraint posts_pkey PRIMARY KEY (id);

alter table public.profiles add constraint profiles_pkey PRIMARY KEY (id);

alter table public.rent_details add constraint rent_amenities_is_array CHECK (((amenities IS NULL) OR (jsonb_typeof(amenities) = 'array'::text)));

alter table public.rent_details add constraint rent_contact_at_least_one_required CHECK (((NULLIF(btrim(contact_email), ''::text) IS NOT NULL) OR (NULLIF(btrim(contact_phone), ''::text) IS NOT NULL) OR (NULLIF(btrim(contact_line_id), ''::text) IS NOT NULL)));

alter table public.rent_details add constraint rent_contact_email_format CHECK (((contact_email IS NULL) OR (btrim(contact_email) ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'::text)));

alter table public.rent_details add constraint rent_deposit_non_negative CHECK (((deposit IS NULL) OR (deposit >= 0)));

alter table public.rent_details add constraint rent_details_pkey PRIMARY KEY (post_id);

alter table public.rent_details add constraint rent_move_in_conditions_is_array CHECK (((move_in_conditions IS NULL) OR (jsonb_typeof(move_in_conditions) = 'array'::text)));

alter table public.saved_posts add constraint saved_posts_pkey PRIMARY KEY (user_id, post_id);

alter table public.job_details add constraint job_details_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;

alter table public.market_details add constraint market_details_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;

alter table public.post_images add constraint post_images_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;

alter table public.posts add constraint posts_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

alter table public.profiles add constraint profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE RESTRICT;

alter table public.rent_details add constraint rent_details_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;

alter table public.saved_posts add constraint saved_posts_post_fk FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;

alter table public.saved_posts add constraint saved_posts_user_fk FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

CREATE INDEX post_images_post_id_idx ON public.post_images USING btree (post_id, sort_order);

CREATE INDEX posts_category_created_at_idx ON public.posts USING btree (category, created_at DESC);

CREATE INDEX posts_public_feed_idx ON public.posts USING btree (category, is_hidden, expires_at, created_at DESC);

CREATE UNIQUE INDEX posts_slug_unique ON public.posts USING btree (slug);

CREATE INDEX saved_posts_post_id_idx ON public.saved_posts USING btree (post_id);

CREATE INDEX saved_posts_user_id_idx ON public.saved_posts USING btree (user_id);

-- ---------------------------------------------------------------------------
-- Views
-- ---------------------------------------------------------------------------

create or replace view public.posts_feed with (security_invoker=true) as
 SELECT p.id,
    p.category,
    p.slug,
    p.title,
    p.status,
    p.area,
    p.money,
    p.description,
    p.expires_at,
    p.is_hidden,
    p.created_by,
    p.created_at,
    p.updated_at,
        CASE
            WHEN p.category = 'job'::post_category THEN jd.work_hours
            ELSE NULL::text
        END AS work_hours,
        CASE
            WHEN p.category = 'job'::post_category THEN jd.store_name
            ELSE NULL::text
        END AS subtitle
   FROM posts p
     LEFT JOIN job_details jd ON jd.post_id = p.id;

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.assert_post_category(p_post_id uuid, p_expected post_category)
 RETURNS void
 LANGUAGE plpgsql
AS $function$
declare
  v_cat post_category;
begin
  select category into v_cat
  from public.posts
  where id = p_post_id;

  if not found then
    raise exception 'posts row not found for post_id=%', p_post_id
      using errcode = '23503'; -- foreign_key_violation 相当
  end if;

  if v_cat <> p_expected then
    raise exception 'post category mismatch for post_id=% (expected %, got %)',
      p_post_id, p_expected, v_cat
      using errcode = '23514'; -- check_violation 相当
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.create_job_post(p_post jsonb, p_job_details jsonb, p_post_images jsonb DEFAULT '[]'::jsonb)
 RETURNS posts
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_post public.posts;
begin
  insert into public.posts (
    id,
    category,
    slug,
    title,
    status,
    area,
    money,
    description,
    expires_at,
    is_hidden,
    created_by
  )
  values (
    coalesce((p_post->>'id')::uuid, gen_random_uuid()),
    (p_post->>'category')::public.post_category,
    p_post->>'slug',
    p_post->>'title',
    (p_post->>'status')::public.post_status,
    p_post->>'area',
    (p_post->>'money')::numeric,
    p_post->>'description',
    (p_post->>'expires_at')::timestamptz,
    coalesce((p_post->>'is_hidden')::boolean, false),
    (p_post->>'created_by')::uuid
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
    insert into public.post_images (
      post_id,
      path,
      sort_order,
      mime,
      bytes,
      width,
      height
    )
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
$function$
;

CREATE OR REPLACE FUNCTION public.create_market_post(p_post jsonb, p_market_details jsonb, p_post_images jsonb DEFAULT '[]'::jsonb)
 RETURNS posts
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_post public.posts;
begin
  insert into public.posts (
    id,
    category,
    slug,
    title,
    status,
    area,
    money,
    description,
    expires_at,
    is_hidden,
    created_by
  )
  values (
    coalesce((p_post->>'id')::uuid, gen_random_uuid()),
    (p_post->>'category')::public.post_category,
    p_post->>'slug',
    p_post->>'title',
    (p_post->>'status')::public.post_status,
    p_post->>'area',
    (p_post->>'money')::numeric,
    p_post->>'description',
    (p_post->>'expires_at')::timestamptz,
    coalesce((p_post->>'is_hidden')::boolean, false),
    (p_post->>'created_by')::uuid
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
    insert into public.post_images (
      post_id,
      path,
      sort_order,
      mime,
      bytes,
      width,
      height
    )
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
$function$
;

CREATE OR REPLACE FUNCTION public.create_rent_post(p_post jsonb, p_rent_details jsonb, p_post_images jsonb DEFAULT '[]'::jsonb)
 RETURNS posts
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_post public.posts;
begin
  insert into public.posts (
    id,
    category,
    slug,
    title,
    status,
    area,
    money,
    description,
    expires_at,
    is_hidden,
    created_by
  )
  values (
    coalesce((p_post->>'id')::uuid, gen_random_uuid()),
    (p_post->>'category')::public.post_category,
    p_post->>'slug',
    p_post->>'title',
    (p_post->>'status')::public.post_status,
    p_post->>'area',
    (p_post->>'money')::numeric,
    p_post->>'description',
    (p_post->>'expires_at')::timestamptz,
    coalesce((p_post->>'is_hidden')::boolean, false),
    (p_post->>'created_by')::uuid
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
    p_rent_details->'move_in_conditions', -- jsonb
    p_rent_details->'amenities',           -- jsonb
    nullif(p_rent_details->>'contact_email', ''),
    nullif(p_rent_details->>'contact_phone', ''),
    nullif(p_rent_details->>'contact_line_id', '')
  );

  if p_post_images is not null and jsonb_typeof(p_post_images) = 'array' then
    insert into public.post_images (
      post_id,
      path,
      sort_order,
      mime,
      bytes,
      width,
      height
    )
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
$function$
;

CREATE OR REPLACE FUNCTION public.set_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.trg_job_details_category_guard()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  perform public.assert_post_category(new.post_id, 'job'::post_category);
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.trg_market_details_category_guard()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  perform public.assert_post_category(new.post_id, 'market'::post_category);
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.trg_rent_details_category_guard()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  perform public.assert_post_category(new.post_id, 'rent'::post_category);
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.update_job_post(p_post_id uuid, p_post jsonb, p_job_details jsonb, p_all_images jsonb DEFAULT NULL::jsonb)
 RETURNS SETOF posts
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM posts WHERE id = p_post_id AND created_by = auth.uid()) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE posts SET
    title = p_post->>'title', area = p_post->>'area',
    money = (p_post->>'money')::numeric, description = p_post->>'description',
    updated_at = now()
  WHERE id = p_post_id;

  UPDATE job_details SET
    store_name   = p_job_details->>'store_name',
    address      = p_job_details->>'address',
    access       = nullif(p_job_details->>'access', ''),
    work_hours   = p_job_details->>'work_hours',
    requirements = nullif(p_job_details->>'requirements', ''),
    start_timing = nullif(p_job_details->>'start_timing', '')::date,
    benefits     = NULLIF(NULLIF(p_job_details->'benefits', 'null'::jsonb), '[]'::jsonb),
    extra_note      = nullif(p_job_details->>'extra_note', ''),
    contact_email   = nullif(p_job_details->>'contact_email', ''),
    contact_phone   = nullif(p_job_details->>'contact_phone', ''),
    contact_line_id = nullif(p_job_details->>'contact_line_id', '')
  WHERE post_id = p_post_id;

  IF p_all_images IS NOT NULL THEN
    DELETE FROM post_images WHERE post_id = p_post_id;
    IF jsonb_array_length(p_all_images) > 0 THEN
      INSERT INTO post_images (post_id, path, sort_order, mime, bytes, width, height)
      SELECT p_post_id, img->>'path', (img->>'sort_order')::integer,
        nullif(img->>'mime',''), nullif((img->>'bytes')::bigint,0),
        nullif((img->>'width')::integer,0), nullif((img->>'height')::integer,0)
      FROM jsonb_array_elements(p_all_images) AS img;
    END IF;
  END IF;

  RETURN QUERY SELECT * FROM posts WHERE id = p_post_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_job_post(p_post_id uuid, p_post jsonb, p_job_details jsonb, p_delete_image_ids uuid[] DEFAULT '{}'::uuid[], p_new_images jsonb DEFAULT '[]'::jsonb)
 RETURNS SETOF posts
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM posts WHERE id = p_post_id AND created_by = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE posts SET
    title = p_post->>'title', area = p_post->>'area',
    money = (p_post->>'money')::numeric, description = p_post->>'description',
    updated_at = now()
  WHERE id = p_post_id;

  UPDATE job_details SET
    store_name   = p_job_details->>'store_name',
    address      = p_job_details->>'address',
    access       = nullif(p_job_details->>'access', ''),
    work_hours   = p_job_details->>'work_hours',
    requirements = nullif(p_job_details->>'requirements', ''),
    start_timing = nullif(p_job_details->>'start_timing', '')::date,
    benefits     = NULLIF(NULLIF(p_job_details->'benefits', 'null'::jsonb), '[]'::jsonb),
    extra_note       = nullif(p_job_details->>'extra_note', ''),
    contact_email    = nullif(p_job_details->>'contact_email', ''),
    contact_phone    = nullif(p_job_details->>'contact_phone', ''),
    contact_line_id  = nullif(p_job_details->>'contact_line_id', '')
  WHERE post_id = p_post_id;

  IF array_length(p_delete_image_ids, 1) > 0 THEN
    DELETE FROM post_images WHERE post_id = p_post_id AND id = ANY(p_delete_image_ids);
  END IF;

  IF jsonb_array_length(p_new_images) > 0 THEN
    INSERT INTO post_images (post_id, path, sort_order, mime, bytes, width, height)
    SELECT p_post_id, img->>'path', (img->>'sort_order')::integer,
      nullif(img->>'mime',''), nullif((img->>'bytes')::bigint,0),
      nullif((img->>'width')::integer,0), nullif((img->>'height')::integer,0)
    FROM jsonb_array_elements(p_new_images) AS img;
  END IF;

  RETURN QUERY SELECT * FROM posts WHERE id = p_post_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_market_post(p_post_id uuid, p_post jsonb, p_market_details jsonb, p_all_images jsonb DEFAULT NULL::jsonb)
 RETURNS SETOF posts
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM posts WHERE id = p_post_id AND created_by = auth.uid()) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE posts SET
    title = p_post->>'title', area = p_post->>'area',
    money = (p_post->>'money')::numeric, description = p_post->>'description',
    updated_at = now()
  WHERE id = p_post_id;

  UPDATE market_details SET
    condition       = (p_market_details->>'condition')::market_condition,
    handoff_method  = p_market_details->>'handoff_method',
    extra_note      = nullif(p_market_details->>'extra_note', ''),
    contact_email   = nullif(p_market_details->>'contact_email', ''),
    contact_phone   = nullif(p_market_details->>'contact_phone', ''),
    contact_line_id = nullif(p_market_details->>'contact_line_id', '')
  WHERE post_id = p_post_id;

  IF p_all_images IS NOT NULL THEN
    DELETE FROM post_images WHERE post_id = p_post_id;
    IF jsonb_array_length(p_all_images) > 0 THEN
      INSERT INTO post_images (post_id, path, sort_order, mime, bytes, width, height)
      SELECT p_post_id, img->>'path', (img->>'sort_order')::integer,
        nullif(img->>'mime',''), nullif((img->>'bytes')::bigint,0),
        nullif((img->>'width')::integer,0), nullif((img->>'height')::integer,0)
      FROM jsonb_array_elements(p_all_images) AS img;
    END IF;
  END IF;

  RETURN QUERY SELECT * FROM posts WHERE id = p_post_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_market_post(p_post_id uuid, p_post jsonb, p_market_details jsonb, p_delete_image_ids uuid[] DEFAULT '{}'::uuid[], p_new_images jsonb DEFAULT '[]'::jsonb)
 RETURNS SETOF posts
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM posts WHERE id = p_post_id AND created_by = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE posts SET
    title = p_post->>'title', area = p_post->>'area',
    money = (p_post->>'money')::numeric, description = p_post->>'description',
    updated_at = now()
  WHERE id = p_post_id;

  UPDATE market_details SET
    condition       = (p_market_details->>'condition')::market_condition,
    handoff_method  = p_market_details->>'handoff_method',
    extra_note      = nullif(p_market_details->>'extra_note', ''),
    contact_email   = nullif(p_market_details->>'contact_email', ''),
    contact_phone   = nullif(p_market_details->>'contact_phone', ''),
    contact_line_id = nullif(p_market_details->>'contact_line_id', '')
  WHERE post_id = p_post_id;

  IF array_length(p_delete_image_ids, 1) > 0 THEN
    DELETE FROM post_images WHERE post_id = p_post_id AND id = ANY(p_delete_image_ids);
  END IF;

  IF jsonb_array_length(p_new_images) > 0 THEN
    INSERT INTO post_images (post_id, path, sort_order, mime, bytes, width, height)
    SELECT p_post_id, img->>'path', (img->>'sort_order')::integer,
      nullif(img->>'mime',''), nullif((img->>'bytes')::bigint,0),
      nullif((img->>'width')::integer,0), nullif((img->>'height')::integer,0)
    FROM jsonb_array_elements(p_new_images) AS img;
  END IF;

  RETURN QUERY SELECT * FROM posts WHERE id = p_post_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_rent_post(p_post_id uuid, p_post jsonb, p_rent_details jsonb, p_all_images jsonb DEFAULT NULL::jsonb)
 RETURNS SETOF posts
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM posts WHERE id = p_post_id AND created_by = auth.uid()) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE posts SET
    title = p_post->>'title', area = p_post->>'area',
    money = (p_post->>'money')::numeric, description = p_post->>'description',
    updated_at = now()
  WHERE id = p_post_id;

  UPDATE rent_details SET
    room_type          = p_rent_details->>'room_type',
    address_rough      = p_rent_details->>'address_rough',
    access             = nullif(p_rent_details->>'access', ''),
    deposit            = nullif((p_rent_details->>'deposit')::integer, 0),
    available_from     = nullif(p_rent_details->>'available_from', '')::timestamptz,
    move_in_conditions = NULLIF(NULLIF(p_rent_details->'move_in_conditions', 'null'::jsonb), '[]'::jsonb),
    amenities          = NULLIF(NULLIF(p_rent_details->'amenities', 'null'::jsonb), '[]'::jsonb),
    contact_email      = nullif(p_rent_details->>'contact_email', ''),
    contact_phone      = nullif(p_rent_details->>'contact_phone', ''),
    contact_line_id    = nullif(p_rent_details->>'contact_line_id', '')
  WHERE post_id = p_post_id;

  IF p_all_images IS NOT NULL THEN
    DELETE FROM post_images WHERE post_id = p_post_id;
    IF jsonb_array_length(p_all_images) > 0 THEN
      INSERT INTO post_images (post_id, path, sort_order, mime, bytes, width, height)
      SELECT p_post_id, img->>'path', (img->>'sort_order')::integer,
        nullif(img->>'mime',''), nullif((img->>'bytes')::bigint,0),
        nullif((img->>'width')::integer,0), nullif((img->>'height')::integer,0)
      FROM jsonb_array_elements(p_all_images) AS img;
    END IF;
  END IF;

  RETURN QUERY SELECT * FROM posts WHERE id = p_post_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_rent_post(p_post_id uuid, p_post jsonb, p_rent_details jsonb, p_delete_image_ids uuid[] DEFAULT '{}'::uuid[], p_new_images jsonb DEFAULT '[]'::jsonb)
 RETURNS SETOF posts
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM posts WHERE id = p_post_id AND created_by = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE posts SET
    title = p_post->>'title', area = p_post->>'area',
    money = (p_post->>'money')::numeric, description = p_post->>'description',
    updated_at = now()
  WHERE id = p_post_id;

  UPDATE rent_details SET
    room_type          = p_rent_details->>'room_type',
    address_rough      = p_rent_details->>'address_rough',
    access             = nullif(p_rent_details->>'access', ''),
    deposit            = nullif((p_rent_details->>'deposit')::integer, 0),
    available_from     = nullif(p_rent_details->>'available_from', '')::timestamptz,
    move_in_conditions = NULLIF(NULLIF(p_rent_details->'move_in_conditions', 'null'::jsonb), '[]'::jsonb),
    amenities          = NULLIF(NULLIF(p_rent_details->'amenities', 'null'::jsonb), '[]'::jsonb),
    contact_email      = nullif(p_rent_details->>'contact_email', ''),
    contact_phone      = nullif(p_rent_details->>'contact_phone', ''),
    contact_line_id    = nullif(p_rent_details->>'contact_line_id', '')
  WHERE post_id = p_post_id;

  IF array_length(p_delete_image_ids, 1) > 0 THEN
    DELETE FROM post_images WHERE post_id = p_post_id AND id = ANY(p_delete_image_ids);
  END IF;

  IF jsonb_array_length(p_new_images) > 0 THEN
    INSERT INTO post_images (post_id, path, sort_order, mime, bytes, width, height)
    SELECT p_post_id, img->>'path', (img->>'sort_order')::integer,
      nullif(img->>'mime',''), nullif((img->>'bytes')::bigint,0),
      nullif((img->>'width')::integer,0), nullif((img->>'height')::integer,0)
    FROM jsonb_array_elements(p_new_images) AS img;
  END IF;

  RETURN QUERY SELECT * FROM posts WHERE id = p_post_id;
END;
$function$
;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

CREATE TRIGGER trg_auth_otp_locks_updated_at BEFORE UPDATE ON auth_otp_locks FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_job_details_category_guard BEFORE INSERT OR UPDATE ON job_details FOR EACH ROW EXECUTE FUNCTION trg_job_details_category_guard();

CREATE TRIGGER trg_market_details_category_guard BEFORE INSERT OR UPDATE ON market_details FOR EACH ROW EXECUTE FUNCTION trg_market_details_category_guard();

CREATE TRIGGER trg_posts_updated_at BEFORE UPDATE ON posts FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_rent_details_category_guard BEFORE INSERT OR UPDATE ON rent_details FOR EACH ROW EXECUTE FUNCTION trg_rent_details_category_guard();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.auth_otp_locks enable row level security;

alter table public.job_details enable row level security;

alter table public.keep_alive enable row level security;

alter table public.market_details enable row level security;

alter table public.post_images enable row level security;

alter table public.posts enable row level security;

alter table public.profiles enable row level security;

alter table public.rent_details enable row level security;

alter table public.saved_posts enable row level security;

-- ---------------------------------------------------------------------------
-- Policies
-- ---------------------------------------------------------------------------

create policy authenticator_all_access on public.auth_otp_locks as permissive for all to authenticator
  using (true)
  with check (true);

create policy deny_all_for_users on public.auth_otp_locks as permissive for all to anon, authenticated
  using (false)
  with check (false);

create policy postgres_all_access on public.auth_otp_locks as permissive for all to postgres
  using (true)
  with check (true);

create policy service_role_all_access on public.auth_otp_locks as permissive for all to service_role
  using (true)
  with check (true);

create policy job_details_owner_write on public.job_details as permissive for all to authenticated
  using ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = job_details.post_id) AND (p.created_by = auth.uid())))))
  with check ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = job_details.post_id) AND (p.created_by = auth.uid())))));

create policy job_details_public_read on public.job_details as permissive for select to public
  using ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = job_details.post_id) AND (p.is_hidden = false) AND (p.expires_at > now())))));

create policy "Allow anon select for keep-alive" on public.keep_alive as permissive for select to anon
  using (true);

create policy market_details_owner_write on public.market_details as permissive for all to authenticated
  using ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = market_details.post_id) AND (p.created_by = auth.uid())))))
  with check ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = market_details.post_id) AND (p.created_by = auth.uid())))));

create policy market_details_public_read on public.market_details as permissive for select to public
  using ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = market_details.post_id) AND (p.is_hidden = false) AND (p.expires_at > now())))));

create policy images_owner_write on public.post_images as permissive for all to authenticated
  using ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = post_images.post_id) AND (p.created_by = auth.uid())))))
  with check ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = post_images.post_id) AND (p.created_by = auth.uid())))));

create policy images_public_read on public.post_images as permissive for select to public
  using ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = post_images.post_id) AND (p.is_hidden = false) AND (p.expires_at > now())))));

create policy posts_insert_own on public.posts as permissive for insert to authenticated
  with check ((created_by = auth.uid()));

create policy posts_owner_read on public.posts as permissive for select to authenticated
  using ((created_by = auth.uid()));

create policy posts_owner_update on public.posts as permissive for update to authenticated
  using ((created_by = auth.uid()))
  with check ((created_by = auth.uid()));

create policy posts_public_read on public.posts as permissive for select to public
  using (((is_hidden = false) AND (expires_at > now())));

create policy "profiles are publicly readable" on public.profiles as permissive for select to public
  using (true);

create policy "users can insert own profile" on public.profiles as permissive for insert to public
  with check ((auth.uid() = id));

create policy "users can update own profile" on public.profiles as permissive for update to public
  using ((auth.uid() = id));

create policy rent_details_owner_write on public.rent_details as permissive for all to authenticated
  using ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = rent_details.post_id) AND (p.created_by = auth.uid())))))
  with check ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = rent_details.post_id) AND (p.created_by = auth.uid())))));

create policy rent_details_public_read on public.rent_details as permissive for select to public
  using ((EXISTS ( SELECT 1
   FROM posts p
  WHERE ((p.id = rent_details.post_id) AND (p.is_hidden = false) AND (p.expires_at > now())))));

create policy saved_posts_delete_own on public.saved_posts as permissive for delete to public
  using ((user_id = auth.uid()));

create policy saved_posts_insert_own on public.saved_posts as permissive for insert to public
  with check ((user_id = auth.uid()));

create policy saved_posts_select_own on public.saved_posts as permissive for select to public
  using ((user_id = auth.uid()));

create policy "Authenticated users can upload to vanbase-beta" on storage.objects as permissive for insert to authenticated
  with check ((bucket_id = 'vanbase-beta'::text));

create policy "Everyone can read from vanbase-beta" on storage.objects as permissive for select to public
  using ((bucket_id = 'vanbase-beta'::text));

create policy anon_can_upload_posts_images on storage.objects as permissive for insert to anon
  with check (((bucket_id = 'BetaImageFolder'::text) AND (name ~~ 'posts/%'::text)));

create policy public_can_read_posts_images on storage.objects as permissive for select to public
  using (((bucket_id = 'BetaImageFolder'::text) AND (name ~~ 'posts/%'::text)));

-- ---------------------------------------------------------------------------
-- Storage buckets
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values
  ('vanbase-beta', 'vanbase-beta', true),
  ('BetaImageFolder', 'BetaImageFolder', false)
on conflict (id) do nothing;

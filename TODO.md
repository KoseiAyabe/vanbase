# VanBase TODO

Roadmap to a public, portfolio-ready release, followed by the post-release backlog.
Numbers like `(#37)` refer to items in the original improvement list.

## Before public release

### Step 0. Preparation

- [x] Move the unfinished map-based area filter and draft experiments to the `wip/area-map` branch
- [x] Create this TODO list

### Step 1. Safety and build

- [x] Upgrade `next` to a patched 16.x and align `eslint-config-next`; resolve `npm audit` findings
- [x] Stop logging auth responses to the console; clean up remaining `console.*` calls
- [x] Validate the `next` redirect parameter on login and profile setup (same-origin paths only)
- [x] Show a proper error when OTP verification returns an unexpected response
- [x] Get `npm run lint` to zero errors and warnings
- [x] Remove unused code and assets (unused mock data, `authServer.ts`, unused exports, commented-out JSX, Next.js template SVGs, unused logo sample, empty folders)
- [x] Restrict `images.remotePatterns` to the project's own Supabase host
- [x] Quote search keywords correctly in PostgREST filters
- [x] Ignore `.claude/settings.local.json`; allow `.env.example`

### Step 2. Formatting

- [x] Add a Prettier config (with the Tailwind plugin) and `format` / `format:check` scripts
- [x] Format the whole codebase in a single formatting-only commit, listed in `.git-blame-ignore-revs`

### Step 3. Database in the repository

- [x] Export the current schema (tables, view, RPC functions, RLS and storage policies) into `supabase/migrations/`
- [x] Verify RLS and RPC privileges with the anon key: drafts and deleted posts are not publicly readable; the RPCs check `auth.uid()`; storage accepts only images (type and size limits) under `posts/` or the user's own avatar
- [x] Add migrations for the fixes (post creation RPCs set the owner on the server, no direct client writes, storage limits, cleanup) and apply them to the live database
- [x] Add `supabase/seed.sql` (dummy data, not run yet; see Manual checks) and `.env.example`

### Step 4. Architecture and conventions

- [x] Add Vitest and characterization tests for pure functions (`translations`, `formatters`, `username`)
- [x] Fix architecture-level bugs
  - [x] `PAGE_SIZE` is imported from a client module into server pages, which breaks pagination
  - [x] Status changes in My Posts use a stale tab value (fixed in Step 1)
  - [x] Profile updates and sign-in are not reflected in the header (make `AuthContext` the single source of truth)
  - [x] Saved state is fetched once per card; batch it per page with `/api/saved-posts/check`
  - [x] Dates render in different time zones on server and client; use `America/Vancouver`
  - [x] The job detail page rounds hourly wages; keep decimals as on the cards
  - [x] Images are cropped at 3:4 but displayed at 4:3; crop at 4:3
- [x] Centralize config and constants in `src/config/` (page size, storage bucket, post expiry days, `PostStatus` union, regexes, price stops, sort options); move the area list into `translations.ts`
- [x] Document one rule for Supabase access; add `getUserFromRequest()` (server) and `authFetch()` (client); unify API response shapes and error messages (the forms and My Page lists switch to `authFetch()` when they are rebuilt below)
- [x] Share list-query building and `resolvePostedBy` across `lib/{rent,job,market}.ts`; wrap detail fetches in `cache()`; consolidate duplicated types
- [x] One form component per category (`RentPostForm`, `JobPostForm`, `MarketPostForm`) shared by the new and edit pages, with tested mappers and validation in `lib/`; replace `alert()`; stop sending the fields the RPCs now set (`created_by`, `status`, `expires_at`, `is_hidden`, `category`)
- [x] Extract `ContactSection`, `StatusBadge` and `PostedBy` from the detail pages
- [x] Rebuild the My Posts and Saved lists on shared types, existing cards and `InfiniteScrollFeed`
- [x] Apply conventions: UPPER_SNAKE_CASE constants, `@/` imports, Tailwind theme tokens instead of raw CSS variables and hex colors, English code comments, allow pinch-zoom, remove the no-op `revalidate`, redirect `/rent` to `/`

### Step 5. Finish the visible features

- [x] Area filter as a checklist of the 11 areas, on mobile chips and the desktop sidebar (#17, #61)
- [x] "Open only" filter on mobile
- [x] Category-specific closed labels: rent "成約済み", job "募集終了", market "SOLD" (#22, #30, #35); keep closed posts in the saved list
- [x] My Page: real post and saved counts (#37); translated work types; consistent price display (rent and market without decimals, job wage with decimals)
- [x] Show the extra notes on job and market detail pages; show the total result count (#3)
- [x] Derive the post expiry text from config
- [x] Check the image size after cropping (and shrink large photos) instead of rejecting originals over 2 MB, so phone photos can be uploaded
- [x] Remove controls that do nothing yet (report button and reports page, draft button)

### Step 6. Demo readiness

- [x] Replace listings in the demo database with original dummy data (`seed.sql` is loaded; remove the older posts)
- [x] Category-specific "no image" placeholders in `public/` instead of the Unsplash room photo; remove Unsplash from `next.config.ts`
- [x] Photos for the dummy posts: about 5 room photos shared by the rent posts, and a photo that matches each job and market post (free-license photos without people or logos, credited in the README)
- [x] Show a "portfolio demo" notice
- [x] Short real versions of the terms, privacy policy and community guidelines (#81, #82, #83)
- [x] Footer with policy links, GitHub link and copyright; remove placeholder social icons (#60)
- [x] Favicon from the logo, a 1200×630 OG image, and titles for the remaining pages (#1, #7); share image URLs use the deployment URL on Vercel
- [x] `loading.tsx` and `error.tsx` (#10, #11); a failed detail fetch shows the error page instead of the 404 page
- [x] Keep the demo out of search results (`noindex` in the root layout metadata)

### Step 7. Documentation

- [x] `README.md` (English) and `README.ja.md`: overview, screenshots, tech stack, architecture, Supabase access rule, design notes, setup, data attribution
- [x] Architecture diagram in the README (replaces `Vanbase-architecture.mermaid`)
- [x] Add an MIT `LICENSE`
- [x] Update `AGENTS.md` (Next.js 16, testing policy, Supabase access rule; now in English like the other public docs)
- [x] Add `supabase/config.toml` so a local setup runs the migrations and `seed.sql`; sign-in email templates in `supabase/templates`
- [x] GitHub Actions: lint, format check, type check, tests, build
- [x] Pin the Node version to an LTS release (Node 24) (`.nvmrc` and `engines`, also used by CI); Node 20, used locally so far, is past end of life (Vitest 5 needs Node 22+)

### Step 8. Release

- [x] Merge `dev` into `main` (PR #8; deployed to the live demo on 2026-12-03)
- [ ] Create the public repository and connect the Vercel deployment
- [ ] Check that `SOURCE_CODE_URL` in `src/config/site.ts` points to the public repository
- [ ] Set the repository description, topics and website
- [x] After the first deploy, give the dummy posts their photos in the live database (the same rows as in `seed.sql`)

## Manual checks

Checks that need a browser or a real account. They are collected here and done together in one pass before release.

- [ ] Create a post with photos in each category (rent, job, market); the detail page then says 投稿が完了しました (Step 3 changed the RPCs, Step 4 merged the new and edit forms)
- [ ] Edit a post, reordering and removing photos, and change the rent contract period; the edit form shows the saved values (Step 3 RPC privileges, Step 4 forms)
- [ ] Change the avatar twice in a row (Step 3 added the avatar update policy)
- [ ] Save and unsave a post (the card leaves the Saved list); change the username (Step 3 API writes, Step 4 rebuilt the Saved list)
- [ ] My Posts: switch tabs; close, reopen, unpublish and delete a post, and it moves to the right tab (Step 4 rebuilt the list)
- [x] Infinite scroll loads the next 20 posts (checked in headless Chrome with the dummy data after the `PAGE_SIZE` fix)
- [ ] Sign in: the header shows the avatar without a reload; a new account sets a username first and then returns to the page it came from (Step 4 moved this to AuthContext)
- [ ] Change the username and avatar in Settings: the header and My Page update right away (Step 4, B3)
- [ ] Edit a rent post: the move-in date is filled in (Step 4 date fix)
- [ ] Add a photo to a post: the crop frame is landscape 4:3 (Step 4, B8)
- [ ] Area filter: pick areas in the mobile chip (適用 and リセット) and in the desktop sidebar; "募集中のみ" on mobile (Step 5)
- [ ] My Page shows the real numbers of posts and saved posts (Step 5)
- [ ] Post a photo taken on a phone (often over 2 MB): it is accepted and shrunk to 1600px; an avatar to 512px (Step 5)
- [ ] On a real phone (about 390px wide), the filter chips, cards, detail pages and forms fit without sideways scrolling (headless Chrome cannot go below 500px)
- [ ] Local setup from the README: `supabase start` and `supabase db reset` run the migrations and `seed.sql` without errors
- [ ] The architecture diagrams in `README.md` and `README.ja.md` render on GitHub
- [x] The first push runs CI on Node 24 and it passes; Vercel builds with Node 24 (`engines` in `package.json`)
- [x] After the deploy: a shared link shows the OG image and title (the image URL starts with the live site, not localhost); the tab shows the new favicon

## Backlog (after release)

- Map-based area filter (`wip/area-map` branch)
- Saving drafts from the post forms, symmetric across categories
- Contact section layout experiment (`wip/area-map` branch)
- Report flow (#72), contact form (#80), help / FAQ (#79)
- Advanced filters (room type, conditions); contact message templates
- Blog categories, tags and search (#41, #42); post preview (#76); JSON-LD and sitemap (#67, #68)
- Stronger OTP abuse protection (per-IP limits, server-side resend cooldown, email normalization)
- Owner-scoped storage paths for post images (`posts/<user id>/<post id>/…`); remove the photos of deleted posts from storage
- Consider a Server Action for loading more list items
- Generated Supabase types
- Color system (#45), i18n (#85), analytics (#86)
- Deferred from the original list: post expiry and bump (#5), poster profile page (#14), map view (#15), urgent badge (#29), header shadow (#47), mobile navigation (#48), verification badges (#69), NG-word filter (#70), in-app messaging (#84)

## Done

- Per-page titles and OGP tags; dynamic metadata on detail pages (#1, #7, #66)
- Infinite scroll with a loaded-items count (#2, #3; see Step 4 and Step 5)
- Edit, close, unpublish and delete own posts (#4, #40)
- 404 page (#9)
- Logo in the header, favicon, home screen icon and share image (#44)
- Price range filter, keyword search and sort
- Room types, move-in conditions, amenities (#18, #19)
- Work types, benefits, workplace access field (#24, #27, #28); requirements as free text (#26)
- Item condition dropdown (#32)
- Profile editing with avatar cropping (#38); saved posts list (#39)
- VanBase branding in the header (#43)
- Fixed image aspect ratio on cards (#49)
- Detail page section layout (#58)
- Desktop layout with a filter sidebar (#61; area filter pending)
- Floating action button with a category menu (#65)
- Client-side form validation (#75)
- Multi-image uploader with drag-and-drop ordering and cropping (#77)
- Blog with MDX articles

## Won't do (for now)

Notifications (#6), PWA (#8), viewing history (#12), related posts (#13), extra amenity checkboxes (#20), utilities breakdown (#21), job categories (#23), market categories (#31), handoff options (#33), negotiable flag (#34), free items (#36), tab styling (#46), multi-column grid (#50), card hover effects (#51), relative dates (#54), lightbox (#55), carousel dots (#56), save/share button styling (#57), tag styling (#59), rate limiting for posts (#71), onboarding (#78)

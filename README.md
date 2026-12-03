<p align="center">
  <img src="public/images/vanbase-logo-red.svg" alt="VanBase" width="320" />
</p>

<p align="center">
  A classifieds board for Japanese people living in Vancouver: rooms for rent, jobs and things for sale.<br />
  A portfolio project built with Next.js and Supabase.
</p>

<p align="center">
  <a href="https://vanbase.vercel.app">Live demo</a> ·
  <a href="README.ja.md">日本語</a>
</p>

> The live site is a demo. Every post on it is made-up sample data.

![VanBase on a desktop browser](docs/screenshots/desktop.jpg)

<p>
  <img src="docs/screenshots/mobile-list.jpg" alt="Market list on a phone" width="32%" />
  <img src="docs/screenshots/mobile-rent.jpg" alt="Rent detail page on a phone" width="32%" />
  <img src="docs/screenshots/mobile-job.jpg" alt="Job detail page on a phone" width="32%" />
</p>

## Features

- **Three categories, one design:** Rent, Jobs and Market share the same list, detail and form patterns.
- **Search and filters:** keyword, price range, 11 areas, open posts only and sort order. Filters live in the URL, so they can be shared and the back button works.
- **Infinite scroll** with the total number of results.
- **Passwordless sign-in** with an 8-digit code sent by email. Repeated wrong codes lock the address for a day.
- **Posting with photos:** up to 5 photos per post, cropped to 4:3 and resized in the browser, reordered by drag and drop. The same form is used to create and edit.
- **My Page:** own posts by status (public, draft, deleted) with actions to close, reopen, unpublish and delete; saved posts; profile with an avatar.
- **Status labels per category:** a closed post shows 成約済み (rent), 募集終了 (jobs) or SOLD (market).
- **Blog** written in MDX.
- **Responsive:** filter chips on phones, a filter sidebar on desktops.

## Tech stack

| Area      | Tools                                                                  |
| --------- | ---------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19, TypeScript                          |
| Styling   | Tailwind CSS 4                                                         |
| Backend   | Supabase: Postgres with RLS and functions, Auth (email codes), Storage |
| Hosting   | Vercel                                                                 |
| Quality   | ESLint, Prettier, Vitest, GitHub Actions                               |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Client components]
  end
  subgraph Vercel[Next.js on Vercel]
    Pages[Server Components]
    API[Route Handlers<br/>app/api]
  end
  subgraph Supabase
    REST[PostgREST]
    RPC[Postgres functions]
    DB[(Postgres + RLS)]
    Auth[Auth]
    Storage[Storage]
  end

  Pages -- "1. public reads, anon key" --> REST --> DB
  UI -- "2. create and edit posts, user session" --> RPC --> DB
  UI -- "3. user data and sign-in codes, Bearer token" --> API
  API -- "service role, limited to the user" --> DB
  API --> Auth
  UI -- "4. photo uploads" --> Storage
```

### One way to reach Supabase for each kind of work

| Work                                                           | Path                                                                                                                                         |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Public reads (lists, detail pages)                          | Pages and the infinite scroll call `lib/{rent,job,market}.ts`, which query PostgREST with the anon key. RLS returns only public posts.       |
| 2. Creating and editing posts                                  | The browser calls the `create_*_post` and `update_*_post` functions with the user's session. The functions take the owner from `auth.uid()`. |
| 3. The signed-in user's data (profile, saved posts, own posts) | Route Handlers in `app/api` find the user from the Bearer token and use the service role key, always filtered by that user.                  |
| 4. Photos                                                      | The browser uploads to Storage. Storage policies limit the paths, file types and size.                                                       |

The rule is also written at the top of [`src/lib/supabase/client.ts`](src/lib/supabase/client.ts).

## Design notes

- **Writes are single transactions.** A post, its details and its photo records are saved by one Postgres function, so a failed save leaves no half-written rows. The function sets the owner, status and expiry itself, so the browser cannot post as someone else.
- **The database protects itself.** RLS lets anyone read only open and closed posts; drafts and deleted posts stay private. The schema, policies and functions are in [`supabase/migrations`](supabase/migrations).
- **Symmetric categories.** Each category has `lib/<category>.ts` (reads and mapping rows to view data), `lib/<category>Form.ts` (form values, validation and the function payload) and `components/<Category>PostForm.tsx` (shared by the new and edit pages). Shared parts live in `lib/posts.ts` and `lib/postForm.ts`.
- **No state library.** Filters are in the URL, the signed-in user is in one React context, and everything else is component state.
- **Consistent times.** Dates are formatted in Vancouver time on both the server and the browser.
- **Tested logic.** Formatting, mapping, validation and query building are pure functions with Vitest tests.

## Project structure

```
src/
  app/          Pages, layouts and Route Handlers (app/api)
  components/   UI components
  config/       Settings and constants
  lib/          Data access, mapping, validation, formatting (with tests)
supabase/
  migrations/   Schema, RLS policies, functions and storage rules
  seed.sql      Demo data: 3 users and 40 posts
  templates/    Sign-in email templates
content/blog/   Blog articles (MDX)
```

## Run it locally

You need Node 24, Docker and the [Supabase CLI](https://supabase.com/docs/guides/local-development).

```bash
npm install
supabase start        # local Supabase in Docker
supabase db reset     # runs the migrations, then seed.sql
cp .env.example .env.local
npm run dev
```

Fill in `.env.local` with the API URL and keys printed by `supabase status`. Open http://localhost:3000 and sign in with any address, such as `demo1@example.com` (a seeded user). The sign-in code arrives in the local mail inbox at http://localhost:54324.

| Command             | What it does         |
| ------------------- | -------------------- |
| `npm run dev`       | Start the dev server |
| `npm run build`     | Production build     |
| `npm run lint`      | ESLint               |
| `npm run format`    | Format with Prettier |
| `npm run typecheck` | TypeScript check     |
| `npm test`          | Vitest tests         |

GitHub Actions runs lint, the format check, the type check, the tests and a build on every push and pull request.

## Deploy

1. Create a Supabase project and run the files in `supabase/migrations` in order (SQL Editor or `supabase db push`).
2. In Authentication, set the email code length to 8 and its expiry to 600 seconds, and use the templates in `supabase/templates`. To send codes to any address, set up custom SMTP.
3. Deploy to Vercel with the variables from `.env.example`.

## Credits and license

- The code is under the [MIT License](LICENSE).
- The demo photos are from [Pexels](https://www.pexels.com/) under the Pexels License. They are not covered by the MIT License. Sources are listed in [`public/demo/CREDITS.md`](public/demo/CREDITS.md).

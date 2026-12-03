# Agent guidance (VanBase)

## North star

- **Keep it simple.** Most of the code is written with AI, so the overall flow must stay easy to follow.

## Priorities

1. Simplicity: easy to understand, easy to trace
2. Robustness: hard to break, handles failures
3. Maintainability: easy to change, sensible sharing
4. Performance: feels fast

When performance, difficulty, readability and maintainability pull against each other, do not decide alone: **ask the owner.**

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- Tailwind CSS 4: theme tokens are in `src/app/globals.css`
- Supabase (`@supabase/supabase-js`): Postgres with RLS and functions, Auth (email codes), Storage
- ESLint, Prettier (+ prettier-plugin-tailwindcss), Vitest
- Node 24 (`.nvmrc`)
- Path alias: `@/*` → `./src/*`

Next.js 16 differs from older versions in places (for example, `error.tsx` gets `retry`, and images use `loading="eager"` instead of `priority`). Check the docs in `node_modules/next/dist/docs` before using an API you are unsure of.

## Where code goes

The code is organized by role, not by feature.

- `src/app/`: routes (pages, layouts) and Route Handlers (`app/api/*`). Pages are Server Components where possible.
- `src/components/`: UI components. Category components come in threes (`Rent…`, `Job…`, `Market…`).
- `src/lib/`: data access, mapping, validation and formatting.
  - `rent.ts` / `job.ts` / `market.ts`: reads and mapping rows to view data
  - `rentForm.ts` / `jobForm.ts` / `marketForm.ts`: form values, validation and function payloads
  - `posts.ts` / `postForm.ts`: the parts every category shares
  - `translations.ts`: display labels and option lists
- `src/config/`: settings and constants (page sizes, storage, auth, filters, site)
- `supabase/`: migrations (schema, RLS, functions, storage rules), `seed.sql`, local config and email templates
- `content/blog/`: blog articles (MDX)

Rules:

- Do not put data access or heavy mapping in `app/` or `components/`. Move it to `src/lib/`.
- Reuse existing `lib` functions and components before adding new files.

## Supabase access: one way for each kind of work

1. **Public reads:** `lib/{rent,job,market}.ts` → `supabaseFetch()` / `supabaseCount()` (PostgREST with the anon key). RLS returns only public posts.
2. **Creating and editing posts:** the browser calls the `create_*_post` / `update_*_post` functions with the user's session. The functions check `auth.uid()` and set the owner, status and expiry.
3. **The signed-in user's data:** Route Handlers in `app/api`. `getUserFromRequest()` finds the user, and `supabaseAdmin` (service role) queries are always limited to that user. The browser calls them with `authFetch()`.
4. **Photos:** the browser uploads to Storage. Storage policies limit paths, file types and size.

- `SUPABASE_SERVICE_ROLE_KEY` stays in `server-only` modules.
- Database changes go in a new file in `supabase/migrations/`. Never edit a migration that has been applied. The owner applies migrations to the hosted project.

## State

- The signed-in user and profile: React Context (`lib/auth/AuthContext.tsx`), the single source of truth
- Filters: URL search params
- Everything else: component state
- Do not add Redux, Zustand or other state libraries (ask first if one seems necessary).

## Conventions

- Components: PascalCase (`PostImageUploader.tsx`). Libraries: camelCase (`postImages.ts`). Types: PascalCase. Constants: UPPER_SNAKE_CASE.
- Import with `@/`, not long relative paths.
- Use Tailwind theme tokens (`bg-brand`, `text-accent-strong`, …), not raw hex colors or CSS variables.
- Code comments are in English. UI text and API error messages are in Japanese.
- Keep rent, job and market symmetric: a change to one category goes to all three unless the difference is intended (job wages show decimals; rent and market prices do not).
- Run Prettier on the files you touch only. Do not reformat lines you did not change.

## Do / Don't

Do:

- Follow the existing patterns, especially the rent/job/market symmetry and the central `translations.ts`.
- Write code that reads from top to bottom without jumping around.
- Share code only when it is clearly reused (or certainly will be soon).

Don't:

- Add a new architecture, layer or state mechanism for a small change.
- Share code "just in case". Sharing that hurts readability is not allowed.
- Solve problems by adding dependencies.

## Dependencies

- Do not add a package without asking the owner. Explain the package, the problem it solves, how to do without it, and the risks (maintenance, supply chain, vulnerabilities).
- Do not use packages that look unknown, suspicious or unmaintained.

## Validation and security

- Forms validate in the browser (`validate…` in `lib/*Form.ts`). The database functions and RLS are the final check.
- Route Handlers check the Bearer token, return `401` when signed out, and send errors as `{ message }` with safe Japanese text.

## Testing

- Vitest tests cover the pure functions in `src/lib` and `src/config` (`*.test.ts` next to the file). Add or update tests when you change them.
- There are no component or end-to-end tests for now.

## Checks

Run what CI runs before calling work done: `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`, `npm run build`.

## Ask the owner first

- A new dependency
- A change that breaks the rent/job/market symmetry or the role of a layer
- A big trade-off between performance and readability or maintainability
- A change to routing or to how data is reached (PostgREST, functions, Route Handlers)
- Anything that touches the hosted database, Vercel or GitHub settings

## Git

- Short commit messages: a subject and a few lines at most.
- Do not add `Co-Authored-By:` lines.

## Definition of done

- [ ] The flow is easy to follow
- [ ] It follows the existing patterns (logic in `lib`, symmetric categories)
- [ ] No needless abstraction or sharing
- [ ] Errors and validation are handled like the rest of the code
- [ ] No new dependency (or the owner agreed)
- [ ] No slowdown users would notice (or the owner agreed)
- [ ] The checks pass

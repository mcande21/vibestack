# Design: The template app

## Relies on

- `docs/conventions.md`, sections 1 (names), 2 (shape of the code), 5 (outside services, exact versions) and 6 (secrets). It proposes no change to them.
- Decision records 0001 (published protocols only) and 0006 (the method ships as files).
- Product specification, sections 7.1, 7.3, 7.5 and 8.3; `docs/research/nextjs-and-vercel.md`.

## The contract other changes rely on

**Paths in a generated app** (from the product specification, 7.1):

| Path | Holds |
|---|---|
| `src/app/` | Routes and layouts |
| `src/features/<name>/` | One feature's parts |
| `src/components/ui/` | shadcn/ui primitives, added with the shadcn command |
| `src/components/` | Shared parts built from them |
| `src/lib/env.ts` | The settings, checked |
| `src/lib/app-config.ts` | The app's name and description |
| `src/server/actions/`, `src/server/queries/` | Writes and reads |
| `src/types/` | Generated types |

**Scripts in the template's `package.json`:** `dev`, `build`, `start`, `typecheck`, `lint`, `test`. Later changes add scripts; none renames these. `typecheck` is `next typegen && tsc --noEmit`: the route types Next.js generates must exist before TypeScript runs on a fresh copy.

**Settings** named in `src/lib/env.ts`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (spec 8.3). All three are optional in this change; `add-auth-and-starter-schema` decides where each becomes required. `.env.example` lists the names with no values.

**What `src/lib/env.ts` exports:**

| Export | Is |
|---|---|
| `env` | The three settings, each a value: `ok` with its value, `not_configured` or `invalid` with one plain sentence, or `server_only` for the secret key in a browser |
| `checkSettings(source, isServer)` | The pure check behind `env` |
| `describeProblems(settings)` | The sentences for what is missing or wrong |
| `findSecretsUnderPublicNames(names)`, `describeSecretsUnderPublicNames(names)` | The rule against a secret under a `NEXT_PUBLIC_` name |

The module is importable from the server and the browser. The secret key is kept from the browser twice: Next.js does not put a name without the public prefix into browser code, and `checkSettings` refuses it there. `next.config.ts` runs the public-name rule each time the app starts or builds, and stops with one sentence and no stack trace.

**This repository's check:** `pnpm template:check` (`scripts/template/check.mjs`) copies the template to a scratch folder, removes any Supabase or public setting from its environment, and runs `npm ci`, then `typecheck`, `lint`, `test` and `build`. It names the step that failed and deletes the copy. Measured on Linux on 4 December 2026: 37 seconds in all (install 11, type-check 4, lint 3, tests 1, build 10). It is not in `pnpm check`, which must stay well under a minute.

## Choices

- **The template is not a workspace member.** It is a product file with npm as its package manager; this repository uses pnpm. Whether it can also be run in place is a question for `research-test-app-loop`, and this change does not close it.
- **The app is what the two official commands write**, then trimmed: `create-next-app` 16.5.0 (`--ts --tailwind --eslint --app --src-dir --use-npm --no-agents-md`) and `shadcn` 4.24.1 (`init --defaults`, then `add`). Their files are kept as written so that a later `shadcn add` fits.
- **Versions pinned, read from the registry and the documentation on 4 December 2026:** Next.js 16.5.0, React 19.3.1, Tailwind CSS 4.3.3 (through `@tailwindcss/turbopack`, as `create-next-app` now sets it up; there is no PostCSS file), shadcn 4.24.1, Base UI 1.9.0, lucide-react 1.87.0, next-themes 0.4.6, sonner 2.0.8, zod 4.6.7, ESLint 10.16.0, Vitest 5.1.2, TypeScript 5.9.3. TypeScript stays on the 5 line because that is what `create-next-app` 16.5.0 installs; moving to 7 is a separate decision. An `.npmrc` with `save-exact=true` keeps later installs exact.
- **The linter is ESLint with `eslint-config-next`**, the documented default. The rules of the specification's section 7.3 are added to it by the changes that own them.
- **Primitives are on Base UI**, the shadcn default since July 2026 (style `base-nova`, base colour neutral). "Form field" is shadcn's `field`; "toast" is `sonner`, which replaced the old toast.
- **One font pair, one icon set:** Geist and Geist Mono through `next/font`; lucide.
- **Cache Components is on**, as in every new Next.js app (research note 8).
- **The app's name is the one value filled in at scaffold time.** It is `APP_NAME` in `src/lib/app-config.ts`, shown as "My App"; the page title and the landing page read it from there. The `name` in `package.json` and the heading of `README.md` also say "my-app" and "My App", and `add-scaffold-command` decides whether to rewrite them.
- **A fixed neutral theme** in `src/app/globals.css`: shadcn's neutral tokens for `:root` and `.dark`, mapped to Tailwind in `@theme inline`, which is the shape `add-design-file` will generate.
- **Dark follows the device.** `next-themes` sets the `dark` class from the system setting, as the shadcn documentation describes. `add-app-shell` adds the switch.
- **The landing page lists what is not configured in development only**, so a visitor to the deployed app never sees set-up notes.
- **A small unit test ships in the template** (`src/lib/env.test.ts`, run by Vitest through `npm test`). This repository's Vitest and Biome skip `templates/default`, so the settings logic can only be tested by the app's own runner. `add-test-harness` may build on it.

## Notes for later changes

- **`next dev` writes an `AGENTS.md`** at the app's root with a block that points at the documentation bundled in `node_modules/next`. This change ships no `AGENTS.md`; `add-agent-guides-to-template` should ship one that already holds that block, so a person's first run leaves no uncommitted file (research rule 4).
- **npm leaves `.gitignore` out of a published package.** `add-scaffold-command` must make sure the copy has it. The template's `.gitignore` ignores every `.env*` file except `.env.example`.
- **Running the template in place** leaves `node_modules`, `.next`, `next-env.d.ts` and that `AGENTS.md` inside `templates/default`. The template's own `.gitignore` hides all but the last from Git; `templates/AGENTS.md` has the rule.

## Run on

Linux. The template check should also be run on macOS and Windows before the phase ends; `verify-phase-1` does that.

## Tests deferred

- The end-to-end test that a scaffolded app runs in a browser (spec 12.2). The first page was started once and looked at by hand, at 390 and 1280 pixels wide.
- A unit test for `scripts/template/check.mjs`: it only copies and runs programs.
- The template check in continuous integration on three operating systems.

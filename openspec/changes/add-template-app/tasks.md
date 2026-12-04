# Tasks

## 1. The app

- [ ] 1.1 Read the current Next.js, Tailwind and shadcn/ui documentation for the versions to pin, and list them in the product specification's section 15 with the date.
- [x] 1.2 Replace the placeholder in `templates/default` with the app: `package.json` (exact versions, npm), TypeScript and lint settings, and the `dev`, `build`, `typecheck` and `lint` scripts.
- [x] 1.3 Make the folders of the design's table, each with what it needs to exist in a copy.
- [x] 1.4 Add the fifteen primitives the skeleton names with the shadcn command, and one font pair and one icon set.
- [x] 1.5 Write the fixed neutral theme, light and dark, as tokens in the stylesheet.
- [x] 1.6 Write the landing page, phone first, with a title and a description.

## 2. Settings

- [x] 2.1 Write `src/lib/env.ts`: the shape of each setting, secrets server-only, the refusal of a secret under a public name, and "not configured" as a value.
- [x] 2.2 Unit tests for the settings logic: nothing present, a bad shape, a secret under a public name. Build any key-shaped value from parts at run time.

## 3. The check in this repository

- [x] 3.1 Add `pnpm template:check`: copy to a scratch folder, install, run the three scripts, name the one that failed.
- [x] 3.2 Run it and record how long it takes in the design.
- [x] 3.3 Look at the first page at a phone's width and at a desktop's, the way your environment shows a web preview.

## 4. Finish

- [x] 4.1 Update each directory guide the proposal names, and run `pnpm guides:check`.
- [x] 4.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.

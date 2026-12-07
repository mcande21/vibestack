# My App

A web app built with Next.js, Tailwind CSS and shadcn/ui.

## Run it

```sh
npm install
npm run dev
```

Then open <http://localhost:3000>.

## Check it

| Command | Does |
|---|---|
| `npm run typecheck` | Checks the types |
| `npm run lint` | Checks the code against the lint rules |
| `npm test` | Runs the unit tests |
| `npm run build` | Builds the app as it will be deployed |

## Where things are

| Path | Holds |
|---|---|
| `src/app/` | Pages and layouts |
| `src/features/` | One folder per feature |
| `src/components/ui/` | The basic parts (button, card, dialog and so on), added with `npx shadcn add <name>` |
| `src/components/` | Shared parts built from them |
| `src/lib/app-config.ts` | The app's name and description |
| `src/lib/env.ts` | The app's settings, checked. `.env.example` lists them |
| `src/server/actions/` | Everything that changes data |
| `src/server/queries/` | Everything that reads data |
| `src/types/` | Types generated from the database |

## The look

`DESIGN.md` says how the app looks: its colours, fonts, corners and spacing, and why. The theme in `src/app/globals.css`, light and dark, is written from it, between two comments that mark the generated part. Change `DESIGN.md`, never that part, and then run `npx plumbwell design build`. To choose the look again from a few plain answers, run `npx plumbwell design init`.

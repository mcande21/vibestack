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

Colours, type and corner radius are tokens in `src/app/globals.css`, for light and dark.

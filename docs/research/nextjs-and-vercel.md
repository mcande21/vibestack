# What Next.js and Vercel recommend, as candidate conventions

Read from the official documentation on 4 December 2026 (Next.js 16.5). The "checkable" column is our own assessment, not a claim the documentation makes. N = `https://nextjs.org/docs/app`, V = `https://vercel.com/docs`.

## Candidate conventions

| # | Rule | Why | Source | Checkable |
|---|---|---|---|---|
| | **Structure and naming** | | | |
| 1 | Pick one way to organise files and use it everywhere | Next.js is unopinionated; the documentation asks only for consistency | N/getting-started/project-structure | Partly: a list of allowed paths |
| 2 | Keep code that is not a route outside `app/`, or in `_private` folders inside it | An underscore folder is left out of routing | same | Yes |
| 3 | One `proxy.ts`, at the root or in `src/`; never `middleware.ts` | `middleware` is deprecated and renamed; one file only | N/api-reference/file-conventions/proxy | Yes |
| 4 | Keep the Next-managed block in `AGENTS.md`, and read the documentation bundled in `node_modules/next/dist/docs/` before coding | An agent's training predates the installed version | N/guides/ai-agents | Yes |
| | **Server and browser, and reaching data** | | | |
| 5 | All database access goes through one data access layer that runs only on the server, checks who is asking and returns only the fields needed | Recommended "for new projects"; do not mix approaches | N/guides/data-security | Partly: import restriction |
| 6 | Every module in that layer, and every module that handles a secret, starts with `import 'server-only'` | A browser import then fails the build | N/guides/data-security | Yes |
| 7 | Database packages are imported, and `process.env` is read, only inside that layer | It is on the documentation's own audit list | N/guides/data-security | Yes |
| 8 | A Server Component reads from that layer directly, never through the app's own Route Handlers | It fails at build time and adds a round trip | N/guides/backend-for-frontend | Partly |
| 9 | Pass a Client Component only the fields it shows | Props are sent to the browser | N/getting-started/server-and-client-components | No |
| 10 | `'use client'` only on interactive leaf files | The directive pulls every import of the file into the browser | same | Partly |
| | **Sign-in** | | | |
| 11 | Use an auth library; never hand-roll sessions | Security and simplicity | N/guides/authentication | Yes |
| 12 | Every data function, Server Action and Route Handler checks the session itself | Checks belong as close to the data as possible | same | Partly |
| 13 | The proxy only redirects on the cookie; it is never the only defence | It runs on every route; a matcher change can silently remove cover | same | Partly |
| 14 | Never gate access in a layout or by returning nothing | Layouts do not re-run on navigation and do not stop actions | same | No |
| | **Changes and validation** | | | |
| 15 | Every Server Action checks who is asking and whether they own the thing, inside the action | Actions can be reached by a direct request; a page's check does not cover them | N/guides/data-security; N/guides/server-actions | Partly |
| 16 | Every action validates its input with a schema, on the server | Form data, parameters and headers are untrusted | N/guides/forms | Partly |
| 17 | Take an id and the change from the browser; read ownership and the row again on the server | A schema checks shape, not ownership | N/guides/server-actions | No |
| 18 | Actions live in their own `'use server'` files and hand the work to the data layer | Keeps them thin and importable | N/api-reference/directives/use-server | Yes |
| 19 | An action returns only what the screen needs, never a raw row | Its return value goes to the browser | N/guides/server-actions | No |
| 20 | Actions are for changes, not for reading | They run one at a time per client | N/guides/server-actions | Partly |
| | **Errors** | | | |
| 21 | Return an expected error as a value; throw only for a bug | The documentation separates the two | N/getting-started/error-handling | Partly |
| 22 | Have `error.tsx`, `global-error.tsx` and a not-found page | A way back from an uncaught error | same | Yes |
| | **Settings and secrets** | | | |
| 23 | Git ignores every `.env*` file | | N/guides/environment-variables | Yes |
| 24 | Only truly public values start `NEXT_PUBLIC_` | They are written into the browser's code at build time | same | Yes |
| 25 | Write `process.env.NAME` literally, never looked up by a computed name | Computed lookups are not inlined | same | Yes |
| 26 | On Vercel, store passwords, keys and tokens as type Secret, per environment | Other values stay readable to the team | V/environment-variables/sensitive-environment-variables | Partly |
| 27 | Get local settings with `vercel env pull` | Keeps the machine in step with the project | V/deployments/environments | No |
| 28 | Deploy again after changing a setting | A change applies only to new deployments | V/environment-variables | No |
| | **Deploys and environments** | | | |
| 29 | Deploy by Git: every push gets a preview; merging to `main` goes to production | The documented default | V/git | Partly |
| 30 | Turn on Deployment Protection at "Standard Protection" | Recommended for most projects, on all plans | V/deployment-protection | Partly |
| 31 | Recover from a bad release with Instant Rollback, then promote to resume | Rollback turns automatic production deploys off | V/instant-rollback | No |
| 32 | Commit the lockfile | Pins dependencies | V/production-checklist | Yes |
| | **Speed, the basics** | | | |
| 33 | Use `<Link>`, `next/image`, `next/font` and `next/script` | On both production checklists | N/guides/production-checklist | Yes |
| 34 | Wrap request-time data in `<Suspense>` and fetch independent data in parallel | Avoids blocking the route | same | Partly |

## What complicates our decided rules

1. **A Server Action is a public endpoint.** "Treat every action as an untrusted entry point"; an exported action can be called even if nothing imports it.
2. **Server Actions are not the only sanctioned path.** The documentation sends these to Route Handlers: reads from Client Components, parallel requests, webhooks and callbacks, uploads over 1 MB, and files that need an access check.
3. **Uploading from the browser straight to storage is the recommended way**, with an upload address issued by the server. This is a sanctioned exception to "everything goes through the app's server".
4. **A cached Route Handler answer can be served without running its checks.**
5. **Next.js advises against using the proxy for session management**, which may be in tension with how Supabase refreshes its cookie there. Not checked against Supabase's page.
6. **A deploy breaks actions in flight**: old pages get "Failed to find Server Action", so there must be a way to retry.
7. **Instant Rollback does not roll back settings or the database**, and on the Hobby plan reaches only the previous deployment.
8. **Cache Components is on by default** in a new app.

## Not verified

- Whether Deployment Protection is on by default for a new project.
- The rule bodies of Vercel's `react-best-practices` skill (only its index was read).
- The Content Security Policy guide, rate limiting, and the names of any lint rules that would enforce the above.

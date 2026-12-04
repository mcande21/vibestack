# Open questions for the owner

Each question has a default the build uses until it is answered. An answer goes in
[`decisions.md`](decisions.md), which overrides the default here. The numbers are the ones the
product specification cites (D1 to D12); D8 is answered and listed for the record.

| # | Question | Why it matters | Default if unanswered |
|---|---|---|---|
| D1 | *Answered 4 Dec 2026.* Is Supabase provisioned directly, or through the Vercel Marketplace? | | Directly, with the Supabase and Vercel command-line tools. The Marketplace path is still worth a spike |
| D2 | *Answered 4 Dec 2026.* How are secrets captured: a hidden terminal prompt first, or pasted into chat first? | | Terminal prompt first; chat paste as a fallback the agent discloses |
| D3 | *Answered 4 Dec 2026.* What is the data access layer of a generated app? | | Server Actions, `supabase-js` with the signed-in person's session, and generated types. No ORM, no tRPC, no `DATABASE_URL` |
| D4 | *Answered 4 Dec 2026.* Are the vendors' skills and MCP servers set up piece by piece, or through the vendors' bundled plugins? | | Both: pinned pieces always, the vendors' bundles offered as well where the agent supports them |
| D5 | *Answered 4 Dec 2026.* Is there a live address before any account exists (Vercel's temporary deployment)? | | Yes, in the first phase |
| D6 | *Answered 4 Dec 2026.* Are VibeStack's own skills prefixed `vibe-`? | | Prefixed `vibe-` |
| D7 | *Answered 4 Dec 2026.* One database until launch, or separate development and production databases from the first day? | | Two from the first day: development and production |
| D8 | *Answered 4 Dec 2026.* Which planning format ships? | | OpenSpec, with Superpowers |
| D9 | *Answered 4 Dec 2026.* What is the name of the command-line tool that lives inside a generated app? | | A scoped package that installs a `vibestack` command. Checked on npm, 4 Dec 2026: `vibestack` is taken (an unrelated package, last published March 2025); `create-vibestack` is free; no package is published under the `@vibestack` scope, but whether the scope itself can be claimed could not be checked from here; `create-vibe-stack`, with a hyphen, exists and describes itself as an AI-native Next.js starter, so the name is close to a similar product's |
| D10 | *Answered 4 Dec 2026.* Is there telemetry? | | None for now; opt-in telemetry may be added later, at the owner's decision |
| D11 | *Deferred by the owner, 4 Dec 2026.* What is the licence, and is there a business model? | Decides whether the repository can be public and what may be bundled | None chosen. The repository stays private and nothing is published |
| D12 | *Answered 4 Dec 2026.* Which package manager does a generated app use? | | npm |
| D13 | *Answered 4 Dec 2026.* How does a person start? | | Any agent: a line pasted into it runs `npx create-vibestack`. A plugin per agent is an optional wrapper |
| D14 | *Answered 4 Dec 2026.* What does the skeleton contain? | | The product specification, 7.5, as revised in 0.7.0 |
| D15 | *Answered 4 Dec 2026.* How is a library entry fetched? | | The `skills` installer, from this repository |
| D16 | *Answered 4 Dec 2026.* Which library entries come first? | | The basics of a good foundation: continuous integration, a secret scan, dependency updates, database backups, error tracking, a staging environment |
| D17 | *Answered 4 Dec 2026.* Which Superpowers skills? | | All of them |
| D18 | *Answered 4 Dec 2026.* Which agent gets a plugin first? | | None. Agent-neutral from the start |
| D19 | *Answered 4 Dec 2026.* Do generated apps get directory guides and the guides check from the first day? | | Yes, from the first day |
| D20 | *Answered 4 Dec 2026.* Is "the browser never talks to the database" absolute in a generated app? | | It is a rule of the app's code, held by a check; Row Level Security is the lock. Two exceptions: webhooks and callbacks, and large uploads straight to storage |

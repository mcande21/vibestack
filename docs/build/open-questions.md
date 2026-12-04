# Open questions for the owner

Each question has a default the build uses until it is answered. An answer goes in
[`decisions.md`](decisions.md), which overrides the default here. The numbers are the ones the
product specification cites (D1 to D12); D8 is answered and listed for the record.

| # | Question | Why it matters | Default if unanswered |
|---|---|---|---|
| D1 | Is Supabase provisioned directly, or through the Vercel Marketplace? | The Marketplace means one account instead of two, but ties the Supabase organisation to the Vercel team, and the two vendors' pages disagree on whether it can be driven from the command line | Directly, with the Supabase and Vercel command-line tools. Test the Marketplace path before deciding again |
| D2 | How are secrets captured: a hidden terminal prompt first, or pasted into chat first? | A key pasted into chat is sent to the model provider and kept in the transcript | Terminal prompt first; chat paste as a fallback the agent discloses |
| D3 | What is the data access layer of a generated app? | An ORM that connects with the database password bypasses Row Level Security unless carefully configured | Server Actions, `supabase-js` and generated types. No ORM, no tRPC, no `DATABASE_URL` |
| D4 | Are the vendors' skills and MCP servers set up piece by piece, or through the vendors' bundled plugins? | The bundles are one step but give less control over scoping and versions | Piece by piece, pinned |
| D5 | Is there a live address before any account exists (Vercel's temporary deployment)? | A reward before the first chore, at the cost of a second path to keep working | Yes, as a later addition once the core flow works |
| D6 | Are VibeStack's own skills prefixed `vibe-`? | Bare names such as `status` and `review` may collide with an agent's built-in commands; which do was not checked | Prefixed |
| D7 | One database until launch, or separate development and production databases from the first day? | One is simpler and leaves a free project spare; two is safer | One, labelled "pre-launch", split when the app launches |
| D8 | *Answered 4 Dec 2026.* Which planning format ships? | | OpenSpec, with Superpowers |
| D9 | What is the name of the command-line tool that lives inside a generated app? | `vibestack` is taken on npm by an unrelated package; `create-vibestack` is free | A scoped package that installs a `vibestack` command |
| D10 | Is there telemetry? | Without it nobody knows how many people finish setup | Opt-in, anonymous, step-level only. Not built in the first phase |
| D11 | What is the licence, and is there a business model? | Decides whether the repository can be public and what may be bundled | None chosen. The repository stays private and nothing is published |
| D12 | Which package manager does a generated app use? | npm arrives with Node; pnpm is one more thing to install | npm |
| D13 | *Answered 4 Dec 2026.* How does a person start? | | Any agent: a line pasted into it runs `npx create-vibestack`. A plugin per agent is an optional wrapper |
| D14 | *Partly answered 4 Dec 2026.* What does the skeleton contain? | | No example feature; the table in the product specification, 7.5. The exact list of primitives and pages is still to agree |
| D15 | *Answered 4 Dec 2026.* How is a library entry fetched? | | The `skills` installer, from this repository |
| D16 | *Answered 4 Dec 2026.* Which library entries come first? | | The basics of a good foundation: continuous integration, a secret scan, dependency updates, database backups, error tracking, a staging environment |
| D17 | *Answered 4 Dec 2026.* Which Superpowers skills? | | All of them |
| D18 | *Answered 4 Dec 2026.* Which agent gets a plugin first? | | None. Agent-neutral from the start |
| D19 | Do generated apps get a guide in every working directory and the guides check from the first day, or only when the app grows past a certain size? | It is the heaviest part of the method for a small app | From the first day, with short guides |
| D20 | Is "the browser never talks to the database" absolute in a generated app, or may the browser read public data directly under Row Level Security? | The strict rule is simpler to check and matches WildSignal; the loose one is how most Supabase tutorials work, so agents will drift towards it | Absolute. This also settles D3 if accepted |

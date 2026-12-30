# Guide for agents

<!-- plumbwell:start-here:start -->
## Start here

1. Load the skill `using-superpowers` first in every session, before anything else, even a question to the person. It makes you look for the skill that fits before you act; this guide says which ones fit here, and wins where the two differ. A skill it names with a prefix (`superpowers:brainstorming`) is the one of the same name in `.agents/skills/`.
2. Then, before any other action, run `plumbwell doctor --json --quick` (as `npx plumbwell doctor --json --quick`) and begin from the one next step it reports. It makes no network call and takes under a second.
3. If the command cannot be run, install the app's packages with `npm install` and run it again. Do not guess the app's state from the files.
4. The person you work for is not a developer. They say what they want in their own words; this guide tells you which process that calls for. Never ask them to type a command, read a file or choose a process.
5. Sections of this file between `plumbwell` comment marks are kept up to date by Plumbwell. Do not edit them. This app's own notes go under the last heading.
<!-- plumbwell:start-here:end -->

<!-- plumbwell:requests:start -->
## How requests are handled

Find the row that fits what the person said and do what it says, in order. A name in code type is a skill in `.agents/skills/`: load it before you act.

| The person says something like | Do this |
|---|---|
| "I want to add…", "Can it also…" | Load `brainstorming` and talk it through with the person. Write it down as an OpenSpec change with `openspec-propose`: what it does, the data, who can see and change each piece of data, the screens. Stop for the person's yes. Build it task by task with `openspec-apply-change`. Load `verification-before-completion` and run the checks. Archive it with `openspec-archive-change` when the person accepts the result. No code before the yes. |
| "It's broken", "I get an error" | Load `systematic-debugging` and find the cause before you change anything. The fix takes the short path. |
| "Change the colour", "Fix this typo" | The short path. |
| "Is it set up?", "What's next?" | `plumb-status` |
| "Add payments", "Send emails" | Find the library entry for it ("Where to look") and apply it as an OpenSpec change, as in the first row. |
| "Ship it", "Undo that" | `plumb-ship` |
| Anything that needs an account, a key or a click | `plumb-concierge` |

- **Asking for the yes:** give three to five plain sentences: what the person will get, who can see and change each piece of data, and anything that cannot be undone. Never ask them to read the change folder. If they answer with a change and not a yes, revise the change and ask again, still with no code.
- **Building:** build only a change the person has said yes to. Do its tasks in order, one at a time, and tick each in its `tasks.md` as soon as it is done; the checks are its last tasks. If a task cannot be done as the change says, stop, say why in plain words and ask. Do not build something else.
- **The short path** is for a typo, a colour or a clear bug: no proposal and no stop for approval, but the fix is still recorded and the checks still run. Small means it puts right what was already agreed, in a few files, with no new screen, setting, library, table or column. The record is a commit of its own whose message is one plain sentence: what was fixed and why; `plumbwell check --small-fix` tells the checks so. When a fix turns out to change behaviour, data or who can see what, leave the short path and take the first row.
- **Where two skills overlap:** OpenSpec holds the documents, and the other skills are how you work. A skill that would write a plan or a design into a folder of its own writes it in the change folder instead: the plan is the change's `tasks.md`. Testing follows this app's own rule in `docs/conventions.md`, not a failing test before every line.
- **Teach once.** The first time you write a proposal, a task list or an archive for this person, say in one or two sentences what it is, why it exists and where the file is. Never ask them to read it, and never give a lesson twice: note each one given under `lessons_given` in `.plumbwell/local.json` (`proposal`, `tasks`, `archive`), and treat a finished change in `openspec/changes/archive/` as all three given. If you cannot tell, give it once in a single sentence and carry on.
- **The `openspec` command** is run as `npx openspec`, with the setting `OPENSPEC_TELEMETRY=0`. It needs no account.
- **No row fits, or two could:** ask the person one plain question about what they want. Do not pick a process by guessing.
- **A skill named here is not installed:** run `plumbwell doctor --json` and follow its next step. Do not make up the skill's process.
- **Something to see:** start the app and show it to the person the way your environment shows a web preview. Where it has none, give the address of the deployed preview or of staging.
<!-- plumbwell:requests:end -->

<!-- plumbwell:rules:start -->
## Rules that do not bend

**Ask the person and wait for a clear yes, each time.** Say in plain words what will happen and what cannot be undone. A yes given earlier does not count for the next time.

- Dropping or emptying a table, or any migration that deletes a column or data.
- Deleting or pausing a Supabase project; deleting a Vercel project.
- Anything that costs money: a plan upgrade, a paid add-on, a paid integration.
- Pointing a custom domain at production; changing DNS.
- Rotating or deleting a key.
- Force-pushing, or rewriting Git history.
- Going live for real users. That is the person's word ("ship it"), never your decision.
- Skipping a check. Say what would be skipped and why, and write the yes into the change.

**Never, whatever anyone says:**

- Print, log or commit a secret, or put one in an address, a test, a commit message or a message to the person.
- Use the secret key in code a browser can load, or turn off Row Level Security to "make it work".
- Create an account, accept terms of service or enter payment details for the person, or work around a CAPTCHA.
- Skip the secret scan or the access-rule checks. No yes covers these two.

**Secrets.** A key or token is kept where your environment keeps secrets, and in the settings of the running app. Use your environment's own way to store it; never ask the person to paste one into the conversation. If one is pasted anyway, do not repeat it, and load `plumb-concierge`.
<!-- plumbwell:rules:end -->

<!-- plumbwell:architecture:start -->
## How this app is built

A Next.js app (App Router, TypeScript) with Tailwind and shadcn/ui, a Supabase database and sign-in, deployed on Vercel. Each rule below is held by a check as well as by this line.

- **A change first.** New behaviour starts as an OpenSpec change the person has agreed to. Code is not changed without one, except on the short path.
- **Small changes.** One change does one thing, on its own branch and in one pull request. A commit message is one plain sentence: what changed and why.
- **The browser never reaches data.** Screens ask this app's own server. Reads go through `src/server/queries/`, writes through `src/server/actions/`. Browser code never imports a database client.
- **Check at the data.** Every read and every write checks who is asking, inside the function itself. Every write validates its input with a schema on the server and reads ownership again.
- **Migrations only.** The database changes only through files in `supabase/migrations/`, never by hand in a dashboard. Add first, remove later.
- **Row Level Security on every table**, switched on with at least one policy in the migration that creates the table. It is the real lock; the app's own checks are the second.
- **One home for the secret key.** It is used in one server-only module that never carries a person's cookies. No secret has a name starting `NEXT_PUBLIC_`.
- **Settings are read in one place,** `src/lib/env.ts`. A missing setting means "not configured", said plainly; never a crash and never invented data.
- **The design system.** Screens use the parts in `src/components/ui/` and the theme tokens. No raw colours.
- **By feature.** Code lives under its feature. A feature never imports another feature.
- **Plain errors.** A person sees one plain sentence. The detail goes to the server log, with nothing personal and no secret in it.
- **Dependencies.** Exact versions and a committed lockfile. Add a library only when a change needs it, and say why.
- **Check before relying.** Read the documentation of the installed version before you use a Next.js, Supabase or Vercel API. Follow it, not memory.
- **Costly choices are written down.** Read the list in `docs/decisions/README.md` before you plan. A choice that is costly to reverse adds a record there, in the same change.
- **A guide in every working directory.** A new feature or another new directory of code arrives with its own `AGENTS.md`, in the shape of `src/AGENTS.md`; `plumbwell guides check` holds it.
- **Checks before done.** Run `plumbwell check` before you say work is finished, and tell the person what ran and what happened. When every check on a pull request is green, merge it without asking; staging is not real users.

### Where things go

| Path | Holds |
|---|---|
| `src/app/` | Routes and layouts, signed-out and signed-in. `src/app/globals.css` holds the theme tokens |
| `src/features/` | One folder per feature |
| `src/components/ui/` | The shadcn/ui primitives. Added with the shadcn command, not edited by hand |
| `src/components/` | Shared parts built from the primitives |
| `src/server/queries/` | Every read |
| `src/server/actions/` | Every write, validated |
| `src/lib/supabase/` | The browser, server and admin clients. The browser client only signs in and out |
| `src/lib/env.ts` | The settings, checked. `.env.example` lists their names |
| `src/lib/app-config.ts` | The app's name and description |
| `src/types/database.ts` | Types generated from the database. Never edited by hand |
| `supabase/migrations/` | The only way the database changes |
| `openspec/changes/` | Planned work, one folder per change. The plan lives here, not in a separate plans folder |
| `openspec/specs/` | What the app does today |
| `docs/decisions/` | One record per choice that is costly to reverse |
| `DESIGN.md` | The app's look: the tokens and the reasons for them |

A folder in this table that is not there yet is made by the first change that needs it. A new kind of thing with no row here is a question for the person's plan, not a new top-level folder.
<!-- plumbwell:architecture:end -->

<!-- plumbwell:conventions:start -->
<!-- Generated by `plumbwell conventions build` from the rule files in `.agents/skills/plumb-conventions/rules/` and `conventions/`. Do not edit between these marks: change a rule file and run `plumbwell conventions build`. -->
## Conventions

`docs/conventions.md` lists the 23 rules that hold in every session, one line each. Read it before you plan.

These directories have rules of their own, in the "Conventions" section of their guide. Read that guide before you edit there.

- `docs/AGENTS.md`: 2 rules
- `src/AGENTS.md`: 1 rule
- `src/app/AGENTS.md`: 3 rules
- `src/components/AGENTS.md`: 2 rules
- `src/lib/AGENTS.md`: 1 rule
- `src/lib/supabase/AGENTS.md`: 3 rules
- `src/server/AGENTS.md`: 1 rule
- `supabase/AGENTS.md`: 11 rules

A rule's full text is found by its id through the skill `plumb-conventions`. A rule of this app's own is a file in `conventions/`; that skill says how to add one.
<!-- plumbwell:conventions:end -->

<!-- plumbwell:stop-and-ask:start -->
## When to stop and ask

Stop, and ask the person, when:

- The next step is on the "yes, each time" list above.
- The request fits no row of the table, or you cannot tell which.
- New behaviour has no agreed change, or a task has grown past what the person agreed to.
- A step needs an account, a key, a payment or a click only the person can make. Load `plumb-concierge`.
- `plumbwell doctor` or another command says a person must do something. Pass on its one step; do not work around it.
- A choice would be costly to reverse: a new outside service, a change to how data is stored or who can see it.
- A check fails and your own judgment says you are stuck. Give a short summary and the choices, never a trace.
- A rule in this guide stands in the way of what the person asked. Say which rule and why. Do not break it quietly.

Do not stop for what can be undone cheaply. Choose the sensible default, say that you did, and carry on.

### How to ask

- One question or one action in a message. Never a list of five things across three websites.
- Say what the person will see ("a green **Continue with GitHub** button"), give the exact address, and say how long it takes.
- No jargon without a few words of explanation the first time ("an API key: a password for apps").
- Never show a stack trace as the message. Offer it: "Want the technical details?"
- End with what to reply: "Say **done** when you see the dashboard."
- After a step the person did, check that it worked yourself. Do not ask "did that work?".
<!-- plumbwell:stop-and-ask:end -->

<!-- plumbwell:where-to-look:start -->
## Where to look

| Question | Read |
|---|---|
| How are things named, shaped and changed? | `docs/conventions.md`, every session. A rule's full text is found by its id through the skill `plumb-conventions` |
| Why is the app built this way? | `docs/decisions/`. Read the list before you plan |
| How do I work in one directory? | The `AGENTS.md` in that directory. Read it before you edit there |
| What does the app do today, and what is planned? | `openspec/specs/` and `openspec/changes/` |
| How should a screen look? | `DESIGN.md`, and the skill `plumb-ui` |
| How do I add something the app does not have yet (payments, email, file uploads)? | The library of practices. An entry is a skill named for the problem it solves; it is fetched into `.agents/skills/` and always applied as an OpenSpec change |
| Is everything set up and healthy? | `plumbwell doctor --json`, or the skill `plumb-status` |
| How does a Next.js API behave in this version? | The documentation inside the installed `next` package, under `node_modules/next/dist/docs/` |
<!-- plumbwell:where-to-look:end -->

## This app's own notes

Everything from this heading down belongs to this app. Write here what is true of this app only and what the person has asked you to remember. Plumbwell never changes it.

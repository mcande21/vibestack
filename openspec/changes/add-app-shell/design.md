# Design: The app shell

## Relies on

- `docs/conventions.md`, sections 1, 2 and 7. It proposes no change to them.
- Decision record 0007 (the server reaches the database as the signed-in person).
- The paths of `add-template-app`, the clients and the `profiles` table of `add-auth-and-starter-schema`, and the tokens of `add-design-file`.
- Product specification, sections 7.4 and 7.5; `docs/research/nextjs-and-vercel.md`.

## The contract other changes rely on

**Route groups in a generated app:** one for signed-out pages and one for signed-in pages, each with its own layout. A new signed-in page goes in the signed-in group and is protected by its layout; the agent's guide says so (`add-agent-guides-to-template`).

**The worked patterns** are the account page's name form (the form) and one list. The agent's guide and the `plumb-ui` skill point to them by path as "copy this shape". Their paths are fixed once this change is built and are listed here then.

**The style page** is at one fixed address and returns not-found outside development.

## Choices

- **The worked list shows the person's own recent sign-in activity or, if the database offers nothing suitable without a new table, the list of primitives on the style page.** No example feature and no second table are added to make a list; which of the two is decided when building and written here.
- **Deleting an account** runs in a server action through the admin module, after the person's yes, and only for the signed-in person's own account.
- **Light and dark** follow the device first and remember a person's switch.
- **The favicon and the share image** are generated from the app's name and primary colour, so a new app does not carry Plumbwell's mark.

## Run on

Linux, in a browser at a phone's and a desktop's width. The account page needs a Supabase project.

## Tests deferred

- Browser tests of sign-in through the shell, and an accessibility scan (spec 12.2). `add-design-checks` brings the design detector.

# Decision records

A decision record is one page about a choice that would be costly to change later: what was chosen, why, what else was considered, and what follows from it. In six months it answers "why is it like this?" for you and for any agent that works on the app.

The first four came with the app. Every later one is written in the same change as the choice it records.

| Record | What was decided |
|---|---|
| [0001](0001-the-stack.md) | The app is built with Next.js, Supabase and Vercel |
| [0002](0002-data-through-the-server.md) | The browser asks the app's own server for data, never the database |
| [0003](0003-changes-through-openspec.md) | New behaviour is written down and agreed before it is built |
| [0004](0004-two-databases.md) | One database for trying things, another for real people |

## When to write one

Write one for an outside service, for how data is stored or who can see it, for how people sign in, or for a rule you mean to keep. Do not write one for a label, a colour or a file's name: those are cheap to change.

## How to write one

Copy the shape of the first four. The file is the next number and a few words, such as `0005-payments-through-stripe.md`, and its line goes in the table above.

- **Title:** the decision itself, as a sentence.
- **Status and date:** "Accepted" once the person has said yes.
- **Why there was a choice to make:** what was needed.
- **What was decided:** one or two paragraphs.
- **What else was considered:** each option and why it was not chosen.
- **What follows from it:** what is easier now, what is harder, and what would make us think again.

A record is not rewritten when the choice changes. Write a new one, and add a line to the old one that says which record replaced it.

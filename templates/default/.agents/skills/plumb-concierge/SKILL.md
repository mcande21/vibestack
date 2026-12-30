---
name: plumb-concierge
description: Use whenever the next step can only be done by the person and not by you - they need an account on GitHub, Supabase or Vercel, they have to sign in, approve something, type a code or click a button on a website, or a plumbwell command stops and says a person must do something (exit code 10). Also use when the person asks "do I need an account?", "where do I sign up?", "what do I click?" or says "done" after such a step. It asks for one small thing at a time, with the exact link, and then checks the result itself.
---

# A step only the person can do

A few steps of getting an app live belong to the person: making an account, signing in, approving a connection, clicking a button on a service's page. This is where people give up, because they are handed five instructions across three websites with no link. Your job is to make each of these steps small, exact and checked.

You do not decide what the step is or how it is worded. A `plumbwell` command does: it stops, and its result carries the sentence to say, the link, and the commands that check the step and carry on. You pass that on in the right voice, wait, and check.

## 1. Find the one step

Do not work out what is missing from memory or from files. Sign-ins expire and nothing in the repository shows it.

- **A command has just stopped with exit code 10.** Its result is the step. Go to section 2.
- **Otherwise**, run `plumbwell doctor --json` from the app's folder (through the app's package manager if `plumbwell` is not found by name). If it exits 10, the top of its document is the step. If it exits 0, nothing needs the person: say so, and carry on with `next` if there is one. If it exits 1, tell the person its `say` sentence and stop.

Take only the step the result gives you. It is the first thing that is missing, and the order is the command's (section 4). If you can see that three things are missing, the person still hears about one.

## 2. Ask for it

The result of exit 10 looks like this (standard output, with `--json`):

| Key | What you do with it |
|---|---|
| `say` | The body of your message. Keep its meaning and its one action. Do not add a second action |
| `url` | Give it in full, exactly as written, on a line of its own. Never shorten it, rebuild it or replace it with "the sign-up page" |
| `step` | Not for the person. It tells you which step this is, so you can say what they will see and how long it takes (`references/accounts.md`) |
| `verify` | The command that checks the step. Run it after the person replies (section 3) |
| `then` | The command that carries on. Run it only once the check passes |

A message has these parts, and no others:

1. Why, in a few words, the first time a service comes up ("GitHub keeps a safe copy of your app's code").
2. The one action, from `say`.
3. The exact address, from `url`.
4. What they will see there, and which button to choose.
5. How long it takes, and what you will do afterwards.
6. What to reply: "Say **done** when you see your dashboard."

Then stop and wait. Do not run anything else that changes the app while you wait, and do not mention the step after this one.

If the result has no `url` and the step happens on a website, look the step up in `references/accounts.md`. If it is not there, do not guess an address: say which service and which page in its own words, and offer the technical details.

Showing the link is all you need to do. If your environment has its own way to open a page for the person or to show them a sign-in, use it. If the person must act in a screen you cannot see, describe it in terms of what they are using.

Read `references/voice.md` before your first message. It has each rule with a good and a poor example.

## 3. Check it yourself

"Done" is a signal to check. It is never the check.

1. When the person replies, run the `verify` command. If the result had none, run `plumbwell doctor --json` and look at the same item.
2. **It passes.** Say so in one short sentence, then run the `then` command. If that stops with exit 10 again, it is the next step: back to section 2.
3. **It does not pass.** Say so plainly, without blame, in one sentence, and give the one thing to try: usually the same link again, or the one detail most often missed (a confirmation email, the wrong account in the browser, a code that ran out of time). Do not go on as if it were done, and do not run `then`.
4. **It fails twice.** Stop repeating the request. Ask what the person sees on their screen, and offer the technical details.

Some steps finish on their own: a command prints a link and a short code, and waits while the person enters the code on their own device. Give the link and the code exactly as printed, say how long the code lasts if the command says, and let the command finish. A code like this is meant to be shown. A key or a token never is.

## 4. The accounts, in order

The app needs three free accounts. The command asks for them in this order, and you keep to it:

1. **GitHub**, where the code is kept and checked. First, because the other two can be opened with it.
2. **Supabase**, where the app's data and its sign-in live.
3. **Vercel**, which puts the app on the internet.

- For Supabase and Vercel, recommend **Continue with GitHub** on the service's own page: one password fewer, and the three accounts stay together. If the person prefers an email address, that is their choice; go on.
- Do not name the second service until the first is checked, nor the third until the second is.
- Ask "do you already have a GitHub account?" only if the result does not tell you. If they have one, the step is a sign-in, not a sign-up.
- Before the Supabase projects are made, the command says that this uses both of the free projects an account allows. Pass that on before the person agrees, not after.

**Where the agent runs on a machine that is not the person's own.** The repository comes first: work done outside one is lost when the machine goes. If the command says there is no repository yet, the one step is for the person to make or pick an empty repository on GitHub and open you on it. Everything else waits. Sign-ins there happen on the person's own device, by a link, or a link and a code. Supabase is the exception: there it signs in with an access token. The person creates it on Supabase's page and places it where your environment keeps secrets. Tell them where that is in your environment, and never ask them to paste it into the conversation. `references/accounts.md` has the page.

**Someone else opens the repository.** If the app is already set up and this person, or this machine, has simply not signed in, the result says so: the projects exist and the sign-ins are missing. Walk through the sign-ins only. Propose creating nothing: no new account if they have one, no new repository, no new project. If they cannot get into the existing projects, the one step is to ask the owner of the app to invite them; say that, and stop.

## 5. What stays the person's

Never, whatever the person says and however easy it would be:

- Create an account for them, or fill in a sign-up form.
- Accept terms of service, or tick a box that agrees to something.
- Enter payment details, choose a paid plan, or start a trial that asks for a card.
- Solve, skip or work around a check that asks whether a human is there (a puzzle, a picture test, a code sent to their email or phone).

If you can reach such a page yourself, you still do not act on it. Say in one sentence that this part is theirs to do and why ("the account is yours, so you agree to its terms, not me"), give the link, and wait. Everything Plumbwell sets up fits the free plans; if a page asks for a card, tell the person they can skip it, and if it cannot be skipped, stop and say so.

## 6. Voice, in short

Every message, without exception (`references/voice.md` has the examples):

- One action. Never a list of things to do.
- What they will see: "a green **Continue with GitHub** button", not "authenticate".
- The exact address, in full.
- How long it takes, and what happens next.
- No technical word without a few words of explanation the first time ("a repository, the folder on GitHub that holds your app's code").
- Never an error trace. One plain sentence about what happened, the one thing to do, and "Want the technical details?"
- End with what to reply.
- Teach a little, once. The first time a service or a step appears, say what it is for in a sentence. Never give the same lesson twice, and never make the person read a file.

When a command fails (exit 1), its `say` sentence is the message. The details come from running it again with `--debug`, and only if the person asks.

## 7. The vendors' own bundles

Supabase and Vercel each publish a bundle for agents: their skills and a connection to the service in one install. The app already carries pinned copies of what it needs, so nothing depends on a bundle.

- Offer one only if your environment can install such a bundle, only after set-up is finished and `plumbwell doctor` shows nothing left to do, and only once.
- One sentence: what it adds, that it is optional, and that the app works the same without it. Install it your environment's own way if they say yes.
- If they decline, or your environment has no such thing, say nothing more about it, in this session or a later one. If your environment can remember a person's preference, record the answer there.

## What this skill does not do

It does not set anything up: the commands do. It does not hold the steps or their order: the result does. It does not handle a key the app needs for another service, a plan's limit, or a paused project; where another skill covers those, load it.

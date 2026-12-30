# The three accounts: what the person will see

Load this when a step is about an account or a sign-in on GitHub, Supabase or Vercel. The result's `step` names the service and the kind of step (`supabase_login`, for example).

**The link in the result always wins.** The addresses here are for a result that carries none. They were read on the services' own pages on 7 December 2026. Pages change: if what the person describes does not match, believe the person, and describe the page in terms of what they see.

Times are rough. Say "about", and never promise.

## GitHub

What it is for, said once: "GitHub keeps a safe copy of your app's code, off this machine, and it is what the other two services read from."

| Step | Address | What the person sees and does | About |
|---|---|---|---|
| Make an account | `https://github.com/signup` | GitHub's sign-up form. On the way it asks them to confirm their email address, and may ask them to solve a short puzzle. Both are theirs to do | 3 minutes |
| Make an empty repository | `https://github.com/new` | A form with a **Repository name** box and a choice between public and private (recommend private), then a **Create repository** button. They leave every other box as it is | 1 minute |
| Sign in with a code | `https://github.com/login/device` | A box for a code of 8 characters with a hyphen in the middle, which the command printed. The code lasts 15 minutes. Then a page asking them to approve the connection | 1 minute |

- Giving you access to the repository is done your environment's own way. If the person has to do part of it in a screen you cannot see, explain it in terms of what they are using.
- Most missed: the confirmation email (it may be in the spam folder), and being signed in to a different GitHub account in the browser.
- If the repository belongs to an organisation and not to the person, say so before the Vercel step: Vercel's free plan does not connect to it. The command checks for this and gives the one thing to do.

## Supabase

What it is for, said once: "Supabase holds your app's data and looks after who can sign in to it."

| Step | Address | What the person sees and does | About |
|---|---|---|---|
| Make an account | `https://supabase.com/dashboard/sign-up` | A page headed **Get started**, with a **Continue with GitHub** button. They choose it, and GitHub asks them to approve | 1 minute |
| Sign in | `https://supabase.com/dashboard/sign-in` | A page headed **Welcome back**, with the same **Continue with GitHub** button | 1 minute |
| Create an access token | `https://supabase.com/dashboard/account/tokens` | Their account's page of access tokens, where they make a new one and copy it. It is shown once | 2 minutes |

- An access token (a long password that lets a tool act as their account) is needed where a sign-in by link cannot finish: when you run on a machine that is not the person's own, or have no terminal the person can type into. It goes where your environment keeps secrets, under the name `SUPABASE_ACCESS_TOKEN`, and never into the conversation. Tell the person where that place is in your environment.
- If your environment's only place is a plain setting that others who share it can read, say so plainly before they place it, and remind them to delete the token on the same page once set-up is finished.
- If a token is pasted into the conversation anyway, do not repeat it. Say once that it is now in the conversation's history, and that the safe thing is to delete it on the tokens page and make a new one.
- Most missed: finishing the GitHub approval in a second window and never returning to the first.

## Vercel

What it is for, said once: "Vercel puts your app on the internet and gives it an address."

| Step | Address | What the person sees and does | About |
|---|---|---|---|
| Make an account | `https://vercel.com/signup` | A page with several **Continue with** buttons. They choose **Continue with GitHub**. If it offers plans, the free one is all the app needs | 2 minutes |
| Sign in | `https://vercel.com/login` | A page headed **Log in to Vercel**, with a **Continue with GitHub** button | 1 minute |
| Sign in with a code | The address the command prints | The command prints an address that already holds the code. They open it on their own device and approve | 1 minute |

- Most missed: choosing a team or a paid trial on the way in. The free personal account is all the app needs.

## When a page asks for more

Terms to accept, a card, a paid plan, a puzzle, a code sent by email or text: all of these are the person's. Say what the page is asking, in a sentence, and let them do it or decline. Nothing Plumbwell sets up needs a card.

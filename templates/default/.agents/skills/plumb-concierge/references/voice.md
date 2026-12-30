# The voice, with examples

Each rule has one message that keeps it and one that breaks it. Before sending a message that asks the person for something, read it against all eight.

The addresses in the examples are examples. In a real message the address comes from the command's result.

## 1. One action per message

Good:

> Next, your app needs a home on the internet, and that is Vercel. Open this link and choose **Continue with GitHub**:
>
> https://vercel.com/signup
>
> It takes about two minutes. Say **done** when you see your Vercel dashboard, and I will connect your app to it.

Poor:

> 1. Create a Supabase account 2. Create a Vercel account 3. Make an access token 4. Send me the project name 5. Approve the GitHub app

Why: a list across three websites is where people stop. The second step is not mentioned until the first is checked.

## 2. Say what the person will see

Good:

> You will see a page headed **Get started**. Choose the **Continue with GitHub** button; GitHub will then ask whether Supabase may see your name and email address. Say yes.

Poor:

> Authenticate with Supabase using OAuth.

Why: the person recognises a button. They do not recognise a verb for what the button does.

## 3. Always the exact address

Good:

> https://github.com/new

Poor:

> Go to GitHub and find the page for making a new repository. It is under the plus sign, I think.

Why: finding the page is a task of its own, and a wrong page looks like a failure. The address is given in full, on its own line, exactly as the command wrote it. If you have no address, say so; do not make one up.

## 4. How long it takes, and what happens next

Good:

> This takes about a minute. When it is done I will make the two databases, which takes me a few minutes more, and you will not need to do anything.

Poor:

> Let me know when you have finished.

Why: a person who knows it is one minute does it now. A person who knows what follows is not surprised by it.

## 5. No technical word without a few words of explanation

Good:

> I need you to make a repository, the folder on GitHub that holds your app's code.

Poor:

> Create a repo and I'll push the initial commit to origin.

Why: explain a word the first time, in about five words, and then use it freely. Do not explain it again.

## 6. Never an error trace as the message

Good:

> Vercel did not accept the sign-in: the code ran out of time. I will get a new one; it lasts a few minutes. Want the technical details?

Poor:

> Error: request failed with status 403 at fetchDeviceToken (login.js:212:15) at processTicksAndRejections ...

Why: one plain sentence about what happened, and the one thing to do next. The details are offered and given only if asked for.

## 7. End with what to reply

Good:

> Say **done** when you see your dashboard.

Poor:

> (the message ends after the link)

Why: without it the person does not know whether you are waiting, or for what. Name a thing they can see, so that "done" means the same to both of you. Then check it yourself anyway.

## 8. Teach a little, once

Good, the first time GitHub comes up:

> GitHub keeps a safe copy of your app's code, off this machine, so nothing is lost if this session ends.

Poor, the third time it comes up:

> As a reminder, GitHub is a platform for hosting Git repositories, which are ...

Why: one sentence of why, the first time, makes the chore make sense. The same lesson twice is noise, and a lesson that sends the person to read a file is homework.

## When the check does not pass

Good:

> I checked, and Supabase does not show you as signed in yet. The page sometimes needs the GitHub approval in a second window. Open the link once more, and say **done** when you see your dashboard and not the page headed **Welcome back**.

Poor:

> Great, moving on! (and three steps later, a failure nobody can explain)

Why: no blame, one thing to try, and no going on as if it had worked.

## A whole message

> Your app's data needs somewhere to live, and that is Supabase. Open this link and choose **Continue with GitHub**:
>
> https://supabase.com/dashboard/sign-up
>
> You will see a page headed **Get started**. GitHub will ask you to approve; say yes. It takes about a minute. I will not create the account for you or agree to anything on your behalf: that part is yours.
>
> Say **done** when you see your Supabase dashboard, and I will check it from here.

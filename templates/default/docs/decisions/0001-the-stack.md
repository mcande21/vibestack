# 0001. The app is built with Next.js, Supabase and Vercel

Status: accepted when the app was made.

## Why there was a choice to make

An app that real people use needs somewhere to run, somewhere to keep its data, a way to sign in, and code that a new developer or a new agent can pick up. Each of those can be bought, borrowed or built in dozens of ways.

## What was decided

The app is written with **Next.js**, a widely used way to build web apps, in TypeScript, a form of JavaScript that catches many mistakes before the app runs. Its data and its sign-in are kept by **Supabase**, which is a standard Postgres database with the parts around it already made. It runs on **Vercel**, which puts each new version online and gives every proposed change an address of its own to look at. The screens are made from **shadcn/ui** parts, whose code lives in this app.

## What else was considered

- **A website builder.** Quicker to start, but what it cannot do cannot be added, and the app cannot be taken elsewhere.
- **Renting a server and running everything on it.** Cheaper at a large size, but someone must look after it at night.
- **A different service for each part.** More choice, and more accounts, bills and keys to look after.

## What follows from it

Most of what an app needs is already there and well documented, and many people know these tools. The data can be moved: it is an ordinary Postgres database. Two companies are relied on, and their free plans have limits; going past them costs money, and an agent never does that without asking. We would think again if either changed its prices or terms in a way that hurt, or if the app needed something they cannot do.

# 0002. The browser asks the app's own server for data, never the database

Status: accepted when the app was made.

## Why there was a choice to make

The part of an app that runs in a person's browser can be read and changed by that person. Supabase makes it possible for that part to talk to the database directly, which is less code. The question was whether this app should.

## What was decided

It does not. A screen asks this app's own server, and the server asks the database. Reads live in one folder and writes in another. Each one checks who is asking, checks what was sent, and gives back only what the screen shows. The browser may talk to Supabase for one thing: signing in and out.

The database has its own lock as well, called Row Level Security: a rule on each table that says who may see and change each row. If the app's code has a mistake, that lock still holds.

## What else was considered

- **Letting the browser talk to the database, with only the database's lock.** Less code, but one wrong rule shows everyone's data, and there is no second check.
- **Only the server's checks, with no lock in the database.** One forgotten check does the same.

## What follows from it

There are two locks between a stranger and someone's data. The cost is a little more code for each screen. A check, `plumbwell check boundary`, fails when browser code reaches for the database. Two things are allowed around it: a message from another service, such as a payment company, arrives at an address of the app's own; and a large file may be sent straight to storage, at an address the server gave out for that one file.

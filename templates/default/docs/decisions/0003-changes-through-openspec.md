# 0003. New behaviour is written down and agreed before it is built

Status: accepted when the app was made.

## Why there was a choice to make

An agent can write a great deal of code quickly, including the wrong code. A conversation is forgotten when it ends. The person who owns the app needs to say yes to what will be built without reading code, and the next agent needs to know what was agreed.

## What was decided

Anything new starts as a short written change, kept in this app's own files with a tool called OpenSpec. It says what the person will be able to do, what data is kept, and who can see and change it. The person hears it in a few plain sentences and says yes before any code is written. When the work is accepted, the change is put away and the description of what the app does is brought up to date.

A small fix, such as a typo, a colour or a clear bug, takes a short path: no written change, and one plain sentence that says what was fixed.

## What else was considered

- **Building straight from the conversation.** Quicker for an hour, and nobody can say later what was agreed.
- **Plans in an outside tool.** Good for a team, but another account, and it drifts away from the code.

## What follows from it

There is always a true description of what the app does. Each new thing takes a few minutes longer to start. A check, `plumbwell check changes`, fails when code changes with nothing agreed.

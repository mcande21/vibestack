# 0004. One database for trying things, another for real people

Status: accepted when the app was made.

## Why there was a choice to make

While an app is being built, its data is made up, emptied and changed all day. Once real people use it, their data must never be touched by an experiment.

## What was decided

There are two Supabase projects. The **development** one is used while building, and by every preview of a proposed change. The **production** one is used only by the live app that real people see. The same files of database changes are applied to both, first to development, so the two have the same shape and never the same data.

## What else was considered

- **One database for everything.** Simpler, until the first test that empties a table.
- **A database on the builder's own computer.** It needs extra software that is hard to install, and does not work where many agents run.
- **A copy for every proposed change.** The tidiest, but it costs money each month. It can be added later.

## What follows from it

A mistake while building costs nothing. The app stays on Supabase's free plan while it fits in two projects, which is what that plan allows one person at the time of writing. Each project has its own keys, kept in the settings of the place that uses it and never copied between them by hand. We would think again when several people build at once and get in each other's way.

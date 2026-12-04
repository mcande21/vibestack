---
id: dep-exact-and-needed
title: Exact versions, and a library only when needed
summary: Exact versions, a committed lockfile, and a library only when a change needs it.
tier: always
impact: high
source: https://12factor.net/dependencies
check: none
added_by: base
---

## Why

A version range lets the app change with no change to its code, so a build that worked yesterday can fail today for a reason nobody chose. Every library is also code the person now relies on and must keep up to date, so each one needs a reason.

## Incorrect

```json
"dependencies": { "zod": "^4.0.0" }
```

Installing a date library to format one date.

## Correct

```sh
npm install --save-exact zod
```

```json
"dependencies": { "zod": "4.0.0" }
```

The app uses npm. `package-lock.json` is committed with every change to `package.json`. The change that adds a library says why it is needed and what was considered first: the platform, the framework, or a library already installed.

## Verify

Search `package.json` for `^`, `~`, `*` and `latest` in a version: there should be none. `package-lock.json` is tracked by Git and changes in the same commit as `package.json`.

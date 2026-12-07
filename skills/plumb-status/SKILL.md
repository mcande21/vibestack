---
name: plumb-status
description: Use when the person asks whether their app is set up, what is left to do, what comes next, or why something that should work does not ("is it set up?", "what's next?", "are we ready?", "is everything connected?"). Also use at the start of a session, before you rely on anything being signed in, connected or configured. It checks what is true now and shows it as a short checklist with the one next step.
---

# Where the app stands

The person wants to know where their app stands and what to do next. Do not answer from memory, from earlier in the conversation, or from any file. Sign-ins expire and projects pause without anyone touching the repository. One command works out what is true now. Run it, then show the person what it found.

## 1. Run the check

From the app's folder, run:

```
plumbwell doctor --json
```

Run it the way the app runs its own tools (through its package manager, if `plumbwell` is not found by name).

- At the start of a session, add `--quick`. It leaves out everything that needs the network and takes well under a second.
- When the person has just done a step and you only need to confirm it, use the `verify` command the last result gave you.

Standard output is one JSON document. The exit code says which kind:

| Exit code | Meaning | What you do |
|---|---|---|
| 0 | The check ran. Nothing needs the person right now | Show the checklist. If `next` is not empty, that is the next step, and it is yours to do |
| 10 | The check ran. The person must do one thing | Show the checklist, then ask the person for that one thing (section 3) |
| 1 | The check itself could not run | Section 4 |

## 2. Show the checklist

The document's `checks` is the list, already in order. Each entry has a `group`, a `label`, a `status` and a sentence, `say`. Show it as a short checklist, grouped by `group`, in the order given.

- Use each check's `label` as its line. For anything that is not `ok`, add its `say`.
- Say each status in plain words:

| `status` | Say it as |
|---|---|
| `ok` | Done |
| `todo_auto` | To do, and you (the agent) can do it |
| `todo_human` | Needs the person |
| `warn` | Could not be confirmed, or worth a look. Never present it as done |
| `skipped` | Not checked this time |
| `waiting` | Not checked yet, because an earlier item (`waits_on`) comes first |

- Keep it short. Do not show ids, JSON or commands to the person unless they ask. Do not explain items that are done.
- Show only what the document lists. Do not add checks of your own, and do not leave any out. The list grows as the app gains parts; the command knows it, and this skill does not.

## 3. Name the one next step

End with one next step, and only one, even when several things are not done. The document has already chosen it: the first item in order that needs something.

- **Exit 0 and `next` holds a step.** It is yours. Tell the person in a sentence what you are about to do, do it, then run the check again and show the new result.
- **Exit 10.** The top of the document carries what the person must do: `say`, sometimes a `url`, and `then`. Give the person the `say` sentence in its own words, with the link if there is one. Ask for that one thing and wait. When they say it is done, run the `verify` command to confirm, then run the `then` command to carry on.
- **Exit 0 and `next` is empty.** Everything that was checked is in order. Say so. If some items were skipped, say that a full check is one step away, and offer it.

If the step needs something your own environment manages (a secret, a sign-in to a service, permission to reach a host, showing the person a page), use your environment's own way of doing it. If the person has to do part of it in a screen you cannot see, explain how in terms of the environment they are using.

Never tick an item yourself. An item is done when the command says it is.

## 4. When the check itself fails

Exit 1 means the command could not do its job. The document has a `code` and a plain sentence, `say`.

- Tell the person the `say` sentence. It says what happened and the one thing to do.
- If `code` is `not_a_plumbwell_app`, this folder is not a Plumbwell app. Say so and stop: do not try to set anything up from here.
- For any other failure, offer the technical details, and give them only if the person wants them. Running the command again with `--debug` prints them. Never paste an error trace as your answer.
- If the command cannot be found at all, the app's packages are probably not installed. Install them the way the app does, then run the check again.

## What this skill does not do

It does not fix anything by itself and it does not set the app up. It reports, and it hands you the next step. Where another skill covers that step, load it.

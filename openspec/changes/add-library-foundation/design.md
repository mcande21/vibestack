# Design: The library's shape, and connecting a service

## Relies on

- `docs/conventions.md`, sections 1 (an entry is named for the practice), 3 (a skill holds judgment, a command holds procedure; the registry), 4, 5, 6 and 7 (name the outcome, not one agent's feature). It proposes no change to them.
- Decision records 0001, 0003, 0006, 0010 and 0011.
- The agent contract (`add-runtime-cli`), the secret handling of `add-secret-capture`, the concierge's voice (`add-concierge`) and the change flow of `add-workflow-layer`.
- Product specification, sections 4.4, 6.3, 6.4 and 7.5.

## The contract other changes rely on

**An entry's folder:**

| Path | Holds |
|---|---|
| `library/<practice>/SKILL.md` | `name` (the folder's name), `description` (the person's problem), and the sections: When to suggest it, What to propose, What it adds, How to check it worked, How to undo it, What it needs |
| `library/<practice>/references/` | The practice in plain words, and what it costs with the pricing page's address |
| `library/<practice>/assets/` | Files the entry adds to an app |
| `library/<practice>/service.json` | Only where a service is connected: each setting's name, what it is for, the exact page to get it from, its expected shape, and the harmless call that proves it |

**Command:** `plumbwell service verify <practice> [--json]`. It reads the entry's `service.json`, checks each named setting is present and well formed without printing it, makes the harmless call, and returns `ok`, `failed` (`service_rejected_key`, `service_unreachable`) or `human_action_required` (steps `service_key_missing`, `service_key_wrong_kind`).

**In a generated app's guide:** two or three lines saying the library exists, that an entry is fetched with the `skills` installer, and that it is always applied as a change. `add-agent-guides-to-template` owns the file; this change supplies the lines.

## Choices

- **An entry is not prefixed `plumb-`.** It is named for the practice (conventions, section 1), and the prefix marks the skills every app has from the first day.
- **The verifying call is data in the entry, not code in the command**, so a new entry needs no release of `plumbwell`. The command allows only a read-only request to the host the entry names.
- **The shape check is pure rules over text**, in the style of `scripts/guides/rules.mjs`, and cheap enough for `pnpm check`.
- **An index file in `library`** lists the entries with their descriptions, generated from them, so an agent can look once.

## Run on

Linux. The fetch from a private repository cannot be tried as an outside person would until D11 is answered; it is tried from a local path.

## Tests deferred

- A scripted session in which an agent adds an entry to a fresh app (spec 12.2).
- The harmless call against a real service: with the first entry that has one.

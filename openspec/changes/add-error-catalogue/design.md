# Design: Known limits and failures, in plain words

## Relies on

- `docs/conventions.md`, sections 2 (expected failures are values; fail closed), 3 (a registry), 4 (commands) and 5 (a fact about a service is checked and dated). It proposes no change to them.
- Decision records 0003 and 0004.
- Product specification, sections 4.5, 5.2, 5.4, 5.5 and 10.

## The contract other changes rely on

**The catalogue** is one registry file in `packages/plumbwell`, one entry per condition. Another change adds a condition by adding an entry and nothing else.

```ts
export interface KnownCondition {
  code: string; // stable snake_case, e.g. "supabase_free_project_limit"
  matches(failure: Failure): boolean; // pure: reads a program's exit code and output, or a status
  response(failure: Failure): Result; // a human-action payload, or a plain failure
  checked: { source: string; date: string }; // where the pattern and any number came from
}
```

**Matching** is one pure function, `recognise(failure)`, called by the module that runs other programs and the one that makes network requests. A command never matches error text itself.

**A recognised result** carries `code` beside the usual keys, so the agent's guide and the concierge can rely on it. An unrecognised failure has `code: "unknown"`.

**Entries in this change:**

| `code` | Recognised by | Response |
|---|---|---|
| `supabase_free_project_limit` | The refusal when a project is created | Link to the projects list; how to free one; run set-up again |
| `supabase_project_paused` | The project's status | Link to the project; restore; wait and check |
| `supabase_project_starting` | The readiness poll | A progress message; nothing asked |
| `vercel_sign_in_expired` | The tool's sign-in error | Sign in again by the concierge |
| `vercel_several_teams` | Linking cannot choose | Ask which, in plain words; remember the answer |
| `machine_port_in_use`, `machine_stale_packages`, `machine_node_too_old` | The start of the app and the machine checks | The specific fix |

The exact patterns are checked against each tool's current output before they are relied on, and dated.

**The paused check** is a `doctor` check in the Cloud group with status `todo_human`. The quick form reports the last known state from `.plumbwell/local.json` as a hint only, marked not known when older than a day.

## Choices

- **Match on a status or an error code where the tool gives one, on text only where it does not.** Text changes between versions; each text pattern names the version it was seen in.
- **No number in an entry unless section 15 lists its page.** Limits and prices change; a link does not go stale as fast (spec 10).
- **"Remember the answer" for the team** uses `.plumbwell/project.json` (the Vercel team is non-secret identity, spec 5.3).

## Run on

Linux, with recorded output for the patterns. A real paused project and a real refusal need the owner's accounts; entries not seen for real are marked so.

## Tests deferred

- A provisioning run that meets the free-project limit and a paused project for real (spec 12.2). It waits on `research-test-cloud-sandbox` and `add-test-harness`.

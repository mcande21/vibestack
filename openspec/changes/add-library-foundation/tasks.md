# Tasks

## 1. The shape

- [ ] 1.1 Read the Agent Skills specification and the `skills` installer's current documentation for fetching from a path inside a repository; list both in the product specification's section 15 with the date.
- [ ] 1.2 Write the starting point for an entry in `library`, with the sections of the design and a `service.json` example that holds no real address of a key and no key-shaped value.
- [ ] 1.3 Write the rules that check an entry's shape as pure functions, and the script that applies them.
- [ ] 1.4 Unit tests for the rules: a good entry, a missing section, a name that does not match its folder, a cost stated as a figure with no pricing address.
- [ ] 1.5 Generate the index of entries, and fail the check when it is stale.

## 2. The service path

- [ ] 2.1 The pure functions: read and check `service.json`, decide the result from what is present and the call's answer, never carrying a secret's value into a message.
- [ ] 2.2 `plumbwell service verify`, as a line in the registry, making its one request through the package's network module.
- [ ] 2.3 Unit tests: key missing, wrong kind, rejected, unreachable, accepted; no terminal to prompt in. Build key-shaped values from parts at run time.
- [ ] 2.4 Write the wording of the steps (the link, which key, where to keep it, what happens next) following the voice rules, naming no agent's feature.

## 3. Reaching an app

- [ ] 3.1 Write the lines for a generated app's guide and add them to the template's `AGENTS.md`.
- [ ] 3.2 Try the whole path with a throwaway entry from a local path: fetch, lock file, proposed change, verify. Remove the throwaway entry afterwards.

## 4. Finish

- [ ] 4.1 Update each directory guide the proposal names, and run `pnpm guides:check`.
- [ ] 4.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.

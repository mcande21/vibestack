# Tasks

## 1. The format

- [ ] 1.1 Read the DESIGN.md format's current specification; list it in the product specification's section 15 with the date.
- [ ] 1.2 Write the template's neutral `DESIGN.md`, and replace the fixed theme from `add-template-app` with the marked, generated part.

## 2. Build

- [ ] 2.1 The pure functions: parse `DESIGN.md` into tokens, derive dark from light, render the token block.
- [ ] 2.2 `plumbwell design build` and `--check`, as a line in the registry, with the four failure codes.
- [ ] 2.3 Unit tests: a changed colour reaches both themes, a token with no value fails with its line, a stale stylesheet is found, nothing outside the markers changes.

## 3. Init

- [ ] 3.1 The pure functions: answers to tokens, with the neutral value for each missing answer; the fixed list of tones.
- [ ] 3.2 `plumbwell design init` with its flags, the refusal to overwrite without `--yes`, and the neutral look with no terminal to prompt in.
- [ ] 3.3 The questions' wording as data, following the voice rules (spec 6.4).
- [ ] 3.4 Unit tests: four answers, no answers, a bad colour, an existing file.

## 4. Finish

- [ ] 4.1 Run the template check and look at the neutral look in light and dark.
- [ ] 4.2 Update each directory guide the proposal names, and run `pnpm guides:check`.
- [ ] 4.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.

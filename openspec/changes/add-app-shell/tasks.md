# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Change the template's destructive colour pair so it meets contrast; the rule stays strict (D38).

## 1. Layouts

- [ ] 1.1 The signed-out layout and the signed-in layout, as two route groups; move the pages of `add-auth-and-starter-schema` into them.
- [ ] 1.2 Navigation, the user menu, the light and dark switch and sign-out.
- [ ] 1.3 Error, not-found, loading and empty states.

## 2. The account page and the patterns

- [ ] 2.1 Change name: the worked form, with its schema, the error beside the field, the pending state and the toast.
- [ ] 2.2 Change password.
- [ ] 2.3 Delete the account, after a yes to a question that names what is lost.
- [ ] 2.4 The worked list with its loading, empty and error states; record in the design which list it is.
- [ ] 2.5 Unit tests for the pure logic: the form's schema and the sentence for each fault.

## 3. The rest

- [ ] 3.1 The style page, not found outside development.
- [ ] 3.2 A default title and description, one for each page, the favicon and the share image.
- [ ] 3.3 Write the paths of the worked form and list into the design.

## 4. Finish

- [ ] 4.1 Walk every page signed out and signed in, at a phone's and a desktop's width, in light and dark, the way your environment shows a web preview.
- [ ] 4.2 Run the template check.
- [ ] 4.3 Update each directory guide the proposal names, and run `pnpm guides:check`.
- [ ] 4.4 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.

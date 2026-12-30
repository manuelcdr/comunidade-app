Rules of the product are in `docs/regras.md` (Portuguese). Keep it true when a rule changes.

## State and data

- Keep the whole app state in the single store of `src/lib/app-store.ts`, saved in the browser. The server renders with `ready: false`; personal content only appears after the store starts, so server and browser render the same page.
- Keep rules as pure functions in `src/lib/*-rules.ts` with tests beside them, and never repeat a permission check inside a component: ask `eventPermissions` or `groupPermissions`. The database will reuse these rules.
- Keep example events relative to today and formatted in the São Paulo timezone. Events created by people never move.
- Only invented people, phones and links may enter this repository, which is public.

## Interface

- Reuse one bottom-sheet person profile, opened with `ui.openPerson`, for every list, card and group.
- Use one EventFormSheet for creation and editing, with a private draft and atomic save; this prevents unsaved changes from reaching the timeline.
- Build new forms and dialogs from `sheet-parts.tsx` (FormSheet, Confirm, Tabs, OptionCard, SwitchRow) so they behave the same.
- Write the word for an event with `useWords()`, never "encontro" directly: each community chooses its own.
- Defaults are copied when something is created (community → group → event) and never tracked afterwards.
- Organizers are contact snapshots on each event, selected by stable identity without granting access.
- Keep event covers optional so cards without artwork reserve no image space. Covers are shrunk before being saved in the browser.
- Use react-image-crop for freeform crop selection and browser canvas for export; cover proportions must come from the chosen image, not the card layout.
- Keep the crop overlay in a fitted, stationary viewport while transforming the image beneath it; map viewport selections back to original pixels for full-quality export.
- Keep the encounters view mounted in the root shell and key scroll restoration by pathname; this preserves card disclosures and timeline position across app navigation.
- Use AppHeader, GroupCard and GroupSheet as shared catalogued components, and register new ones in `src/routes/design-system.tsx`.
- Keep inline event editing isolated in `src/components/preserved` and unimported by active screens.

## Publishing

- Every push to `main` publishes the preview. A new route must be added to `pages` in `vite.config.ts` to exist there.

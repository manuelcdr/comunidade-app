Read `docs/arquitetura.md` (where each thing goes) and `docs/regras.md` (rules of the product) before changing the code, and keep both true. Run `bun run check` before finishing.

## Code

- Respect the layers: `routes → features → store / symbols → components → lib / example → domain`. ESLint refuses imports that break them.
- Rules are pure functions in `src/domain`, with tests beside them. A component never decides a permission: it asks `eventPermissions`, `permissionsFor` or `canEditPerson`. The database will reuse these rules.
- Screens read with `src/store/hooks.ts` and change data only through `src/store/actions`.
- The server renders with `ready: false`; personal content only appears after the browser copy is read, so server and browser render the same page.
- A change in the shape of the saved data must still open older copies, or change the key in `src/store/browser-copy.ts`.
- Example events are relative to today and formatted in the São Paulo timezone. Events created by people never move.
- Comments are in English and say why, or what a rule means; names say the rest. Texts for people, tests and docs are in Portuguese.
- Only invented people, phones and links may enter this repository, which is public.

## Interface

- Build sheets with `FormSheet` (something to fill in) or `ContentSheet` (something to read or choose), and reuse the pieces of `src/components` before creating another one. Show new shared pieces in `src/features/design-system`.
- There is one profile of a person, opened with `ui.openPerson` from every list, card and group.
- There is one `EventFormSheet` to create and edit events and templates, with a private draft and one save.
- Write the word for an event with `useWords()`, never "encontro": each community chooses its own.
- Defaults are copied when something is created (community → group → event) and never tracked afterwards.
- Organizers are snapshots of contacts inside each event and do not receive any access.
- Covers are optional: a card without one reserves no space. They keep the proportion of the picture and are reduced before being saved.
- In the crop dialog the frame stays still and the picture moves under it; the export uses the original pixels.
- `Agenda` stays mounted in `src/features/shell/App.tsx`, so open cards and the scroll survive navigation.
- Nothing imports `src/preserved`.

## Publishing

- Every push to `main` is checked and publishes the preview. A new route must be added to `pages` in `vite.config.ts` to exist there.

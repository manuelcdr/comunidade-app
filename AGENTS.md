
- Keep sample event dates fixed and format them in the São Paulo timezone so server and browser render the same timeline.
- Reuse one bottom-sheet person profile for confirmed participants and organization contacts to keep identity interactions consistent.
- Keep event covers optional and keyed in local event data so cards without artwork reserve no image space.

- Keep inline event editing isolated in the preserved module and unimported by active screens; this retains the experience without running a second editor.
- Use one EventFormSheet for creation and editing, with a private draft and atomic save; this prevents unsaved changes from reaching the timeline.
- Use react-image-crop for freeform crop selection and browser canvas for export; cover proportions must come from the chosen image, not the card layout.
- Keep the crop overlay in a fitted, stationary viewport while transforming the image beneath it; map viewport selections back to original pixels for full-quality export.
- Keep the fictional people directory separate from editing permissions; organizers are contact snapshots on each event, selected by stable identity without granting access.
- Resolve organizer suggestions from group defaults (or community defaults for no specific group) only in a private form draft; saved event contacts never track defaults automatically.
- Keep the encounters view mounted in the root shell and key scroll restoration by pathname; this preserves in-memory edits, card disclosures and timeline position across app navigation.
- Extend the existing groups directory and share its icon/color mapping across events and community presentations; this avoids duplicate group records and visual drift.
- Use AppHeader, GroupCard and GroupPresentationSheet as shared catalogued components; this keeps community presentation aligned with the real design system.

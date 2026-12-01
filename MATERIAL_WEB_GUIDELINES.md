# Material Web Implementation Rules

This document is the implementation baseline for the nicotwi-bukka UI. New UI work and refactors should follow it unless a feature explicitly requires a documented exception.

## 1. Use the actual Material Web components

- Prefer Google's `@material/web` Web Components for controls that have a corresponding component.
- Do not recreate a standard Material control with only native HTML and custom CSS when a suitable Material Web component exists.
- Keep application-specific content such as tweet cards, quote cards, rankings, poll result layouts, and feed content as application-owned markup. Style those surfaces with Material system tokens rather than forcing them into unrelated components.
- Existing Firebase behavior, tweet/poll schemas, IDs used by scripts, and accessibility labels must be preserved during component migration.

## 2. Package loading and versioning

- The current static GitHub Pages deployment uses an import map pinned to `@material/web@2.5.0` via `esm.run`.
- Register all required custom elements in `app-loader.js` before loading the existing classic application scripts.
- Preserve the legacy scripts' established sequential load order. Do not change the scripts to modules or reorder them without auditing global lexical bindings and initialization dependencies.
- Keep the Material Web version pinned. Upgrade it deliberately after checking official API/token changes and retesting all converted controls.
- This CDN/import-map setup avoids introducing a build pipeline into the current static site. For a production bundle, evaluate the official npm + Rollup/build workflow separately rather than mixing partial build tooling into this setup.
- When a changed script or stylesheet is loaded by a cacheable URL, update its query-string version in `index.html` or `app-loader.js`.

## 3. Theme tokens

- Use Material system tokens as the source of truth: `--md-sys-color-*`, `--md-sys-shape-*`, and the appropriate `--md-sys-typescale-*` tokens.
- Use documented component tokens such as `--md-filled-button-*` or `--md-outlined-text-field-*` to customize a Material Web component.
- Do not style elements inside a component's Shadow DOM with selectors that reach into implementation details. Customize through documented component tokens and public slots/parts.
- Do not introduce arbitrary literal colors in new UI rules. The root palette may define the project's concrete theme values; components and app-owned surfaces should consume semantic tokens.
- Existing `--m3-*` aliases are compatibility aliases during migration. New code should prefer the corresponding `--md-sys-*` or component token directly. Remove aliases only after all existing consumers have been migrated.

## 4. Shape, surfaces, and elevation

- Buttons and search controls use the full/pill shape token where appropriate.
- Cards and app-specific surfaces use the small/medium corner tokens (normally 12–16px).
- FABs use the Material Web FAB component with the medium/small corner token appropriate to its size; do not reproduce a FAB with a styled native button.
- Express most app layout hierarchy through the Material surface-container levels.
- Do not add decorative drop shadows to app-owned cards. Preserve elevation/state treatment that is intrinsic to an official Material Web component or required for clear interaction feedback.
- Feed tabs use `md-tabs` and `md-primary-tab`. Keep the app's secondary-container icon backplate as a deliberate icon-slot treatment alongside the standard Material tab active indicator.

## 5. Typography

- General UI, labels, and control text use `k8x12S`.
- Tweet body, author name, post title, quote body, poll title/choices, and related content retain the existing `Akshar` → `GenZenGothicKaiC` font stack where currently specified.
- Apply typography to Material Web components using their documented typography/component tokens. A CSS font property on the custom-element host does not necessarily style text rendered inside its Shadow DOM.

## 6. JavaScript and form integration

- Material Web controls expose component properties such as `.value`, `.checked`, and `.disabled`; use these instead of querying for an internal native `input`.
- Text fields, selects, checkboxes, radios, sliders, buttons, and tabs have component-specific events. Verify the official API before wiring listeners.
- When replacing a native element, search the entire repository for selectors such as `input#comment`, `querySelector('input')`, `input[type=...]`, `button[type=...]`, and form-control event handlers. Update every affected selector while preserving stable element IDs.
- Poll choice fields and other dynamically generated controls must be created as the corresponding Material Web custom element after its definition has loaded.
- Keep accessible names on icon-only controls and controls without visible labels. For radio groups, provide a labelled `radiogroup` and explicit radio labels/accessible names.
- Do not replace slotted SVG icons by setting the custom element's `textContent`; update an attribute/state or the slot content intentionally.

## 7. Validation before calling a migration complete

- Check that every `<md-...>` tag used by markup or generated DOM has its module imported and is defined before legacy scripts execute.
- Verify selectors, values, checked/disabled state, submit behavior, and input/change/click event paths after each conversion.
- Run static checks for syntax and stale native-element selectors. Test the UI in a browser at desktop and mobile sizes before claiming visual/runtime verification.
- Report clearly when only repository/static inspection was performed and browser/device testing was not performed.

## Current deployment note

The site currently imports a pinned Material Web version from the CDN because it is deployed as a static site without an npm build. The official Material Web project currently labels itself as being in maintenance mode pending new maintainers. Treat upgrades as deliberate dependency changes and re-check project status before changing the pinned version.

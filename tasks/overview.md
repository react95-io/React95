# React95 Tailwind Rewrite -- Status Overview

> Goal: Fork the `react95@4` library (styled-components) and rewrite every component
> using Tailwind v4 utilities and CSS custom properties. Zero styled-components. Zero
> runtime CSS-in-JS. Same public API, same Win95 look.

> **The Zinn board (project R95) is the active plan.** Every `tasks/phase-*` file is a
> historical, pre-Tailwind-plan specification and is superseded by the board. Read the
> board, not the phase files, before starting work:
>
> ```sh
> zinn task list R95
> zinn task view R95-x
> ```
>
> This overview only records what the tree measured at the commit below. When the board
> and a phase file disagree, the board wins.

## Verified state

> Measured at commit `7e1f59b` on 2026-12-12, after a clean `npm ci`. Every figure below
> comes from the commands listed in this file's companion notes, not from the old plan.

### Conversion

- **28 component families** are directories under `src` (excluding `assets`, `common`,
  `legacy`, `TailwindTheme`).
- **2 are converted, source only:** `Frame` and `Button`. Their Tailwind source exists;
  behaviour and visual parity are unverified.
- **26 families are pending.** **37** implementation `.ts`/`.tsx` files still import
  `styled-components` (stories and specs excluded).
- `npm run check:migration` reports `Progress: 2/28 families migrated`,
  `Stories (reported separately): 28 files, 26 mention styled-components`,
  `Specs (reported separately): 38 files, 0 mention styled-components`,
  `Compiler scope: in sync (23 src files covered)`.
- **The package root exports little.** `src/index.ts` exports `styleReset`, the
  `ThemeProvider` module and `useTheme`, the shared types, and the `Frame` and `Button`
  families; the other 26 families have source on disk but are not reachable from the
  package root. R95-26 owns completing the barrel.

### Runtime

- React and React DOM peer floors are `>= 19.0.0`; the dev packages are React/React DOM
  19.3.1 and `@types/react` 19.3.3, `@types/react-dom` 19.3.0 (R95-2).
- The historical React 18 / `>= 16.8.0` lines in tasks 01 and 10 are superseded. Their
  bodies stay untouched.

### Shared styles

- Eight helpers in `src/common/index.ts` return an empty string:
  `createDisabledTextStyles`, `createBoxStyles`, `createHatchedBackground`,
  `createFlatBoxStyles`, `createBorderStyles`, `createWellBorderStyles`,
  `focusOutline`, `createScrollbars`.
- `shadow`, `insetShadow` (same file) are real, and `borderStyleMap` in
  `src/common/styleEngine.ts` is real.
- R95-4 owns the repair.

### Themes

- `src/TailwindTheme/tokens.css` contains **60** `[data-theme=...]` selectors, **59**
  populated; the `monochrome` block is empty.
- `src/TailwindTheme/tokens.ts` has **60** theme keys.
- The `Theme` type in `src/types.ts` has `name` plus **30** colour fields.
- R95-6 owns the repair.

### Subcomponents

Ten subcomponents belong to the intended public surface, exported from their family
modules (none is re-exported from the package root yet): `WindowHeader`,
`WindowContent`, `Tab`, `TabBody`, `MenuListItem`, `TableBody`, `TableDataCell`,
`TableHead`, `TableHeadCell`, `TableRow`.

### Legacy aliases

**12 files** in `src/legacy` export **13 names** — `ListItem.tsx` also exports
`StyledListItem`. See the mapping table below.

### Build

`npm run build` emits `dist/index.mjs` (87 kB), `dist/index.cjs` (32 kB),
`dist/index.css` (94 kB) and `dist/index.d.ts`, plus `dist/global.css.d.ts` — **22**
`.d.ts` files in total under `dist`.

`npm run typescript` type-checks **23 `src` files**: production source only. Pending
families, `src/legacy`, stories and specs are outside the program.

### CI

`.github/workflows/ci.yml` runs, in order: install (`npm ci`), lint, type check, build,
verify package artifacts, consumer smoke test, check migration status.

### Tests and stories

Stories and specs are on disk but nothing runs them. `src` holds **27** `*.stories.tsx`
files plus `Select.stories.data.ts` (**28** story files, **26** mention
styled-components) and **38** `*.spec.*` files. There is no test or Storybook dependency
and no `test` or `storybook` script. `.storybook/` is the old webpack-era config, and
`test/utils.tsx` imports `styled-components` and a `src/common/themes` module that no
longer exists.

## Status vocabulary

- **Converted** — Tailwind source exists for the family. Parity is **unverified**.
- **Verified** — behaviour and visuals have been checked against `react95@4`
  (R95-8 for the comparison method, R95-10 for Frame and Button).
- **Complete** — Done on the Zinn board.

The old "Complete" in the phase docs only ever meant "the source work described in that
file was done"; it never meant verified parity or test coverage. Tasks 03-05 now read
`Reopened` to retract those claims: 03's helpers are stubs and 04-05 have source
conversions only.

## Historical specs and replacements

| Phase file | Board task(s) |
| ---------- | ------------- |
| [01-project-setup.md](phase-1-scaffold/01-project-setup.md) | R95-1, R95-2 |
| [02-theme-tokens.md](phase-1-scaffold/02-theme-tokens.md) | R95-6 |
| [03-style-engine.md](phase-2-primitives/03-style-engine.md) | R95-4 |
| [04-frame.md](phase-2-primitives/04-frame.md) | R95-10 (+ R95-4 for shared styles) |
| [05-button.md](phase-2-primitives/05-button.md) | R95-10 (+ R95-4 for shared styles) |
| [06-simple-batch.md](phase-3-components/06-simple-batch.md) | R95-11, R95-12 |
| [07-form-components.md](phase-3-components/07-form-components.md) | R95-15, R95-16, R95-17, R95-18 |
| [08-containers.md](phase-3-components/08-containers.md) | R95-12, R95-13, R95-14, R95-20, R95-21, R95-22 |
| [09-complex-batch.md](phase-3-components/09-complex-batch.md) | R95-19, R95-23, R95-24, R95-25 |
| [10-build.md](phase-4-build/10-build.md) | R95-1, R95-9, R95-26 |
| [11-legacy-migration.md](phase-4-build/11-legacy-migration.md) | R95-3, R95-5, R95-26 |
| [12-verification.md](phase-4-build/12-verification.md) | R95-8, R95-29 |

## Legacy aliases

Taken from `src/legacy`, which is authoritative (task 11's table is not):

| Legacy file | Exports | Now |
| ----------- | ------- | --- |
| `Bar.tsx` | `Bar`, `BarProps` | `Handle`, `HandleProps` |
| `Cutout.tsx` | `Cutout`, `CutoutProps` | `ScrollView`, `ScrollViewProps` |
| `Desktop.tsx` | `Desktop`, `DesktopProps` | `Monitor`, `MonitorProps` |
| `Divider.tsx` | `Divider`, `DividerProps` | `Separator`, `SeparatorProps` |
| `Fieldset.tsx` | `Fieldset`, `FieldsetProps` | `GroupBox`, `GroupBoxProps` |
| `List.tsx` | `List`, `ListProps` | `MenuList`, `MenuListProps` |
| `ListItem.tsx` | `ListItem`, `ListItemProps`, `StyledListItem` | `MenuListItem`, `MenuListItemProps`, `StyledMenuListItem` |
| `NumberField.tsx` | `NumberField`, `NumberFieldProps` | `NumberInput`, `NumberInputProps` |
| `Panel.tsx` | `Panel`, `PanelProps` | `Frame`, `FrameProps` |
| `Progress.tsx` | `Progress`, `ProgressProps` | `ProgressBar`, `ProgressBarProps` |
| `TextField.tsx` | `TextField`, `TextFieldProps` | `TextInput`, `TextInputProps` |
| `Tree.tsx` | `Tree`, `TreeProps<T>` | `TreeView`, `TreeViewProps<T>` |

`ListItem.tsx` is the reason 12 files hold 13 exported names: `StyledListItem` re-exports
`StyledMenuListItem`. Task 11's mapping (`Bar` → `AppBar`, `Cutout` → `Frame`,
`Desktop` → a bare `div`) does not match the code. R95-26 owns the API and aliases.

## Structure note

The old "31 components" figure is not reproducible from the tree. The verified structure
is **28 families + 10 subcomponents + 12 legacy files**.

## Visual preservation rule

No component visual should change. The entire Win95 look (3D borders, hatched
backgrounds, focus outlines, scrollbar styling, hover/active/disabled states) must render
identically to the original `react95@4` library. If a diff looks different, it's a bug.

## Board snapshot (2026-12-12)

- **Done:** R95-1, R95-2.
- **TODO:** R95-3, R95-4, R95-7.
- Every other open task is **Backlog**. R95-30 and R95-31 are Deferred/optional.

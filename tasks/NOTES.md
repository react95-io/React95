# Agent Notes

> **Read the Zinn board (project R95) first.** `tasks/phase-*` are historical,
> pre-Tailwind-plan specs; this file is agent-facing context, not the plan. Use
> `zinn task list R95` and `zinn task view R95-x`, and let the board win any conflict.

## Current state (commit `7e1f59b`, 2026-12-12)

The tree has **28 component families** (directories under `src`, excluding `assets`,
`common`, `legacy`, `TailwindTheme`):

- **2 converted, source only:** `Frame` and `Button`. Their Tailwind source exists;
  behaviour and visual parity are unverified.
- **26 pending.** 37 implementation `.ts`/`.tsx` files still import `styled-components`
  (stories and specs excluded), and `npm run check:migration` reports `2/28`. Beyond
  `Frame` and `Button`, these families have source on disk but are not reachable from
  the package root; R95-26 owns completing the barrel.
- **Converted is not verified.** Frame and Button parity and behaviour are tracked in
  R95-10, which needs R95-4 and R95-8.
- **Shared styles are stubs.** Eight helpers in `src/common/index.ts` return `''`:
  `createDisabledTextStyles`, `createBoxStyles`, `createHatchedBackground`,
  `createFlatBoxStyles`, `createBorderStyles`, `createWellBorderStyles`, `focusOutline`,
  `createScrollbars`. R95-4 owns the repair.
- **Themes:** 60 `[data-theme=...]` selectors in `src/TailwindTheme/tokens.css`, 59
  populated, `monochrome` empty; 60 theme keys in `src/TailwindTheme/tokens.ts`; the
  `Theme` type has `name` plus 30 colour fields. R95-6 owns the repair.
- **Tests: toolchain plus two ported suites.** `npm test` runs Vitest (jsdom, Testing
  Library, jest-dom, user-event) in non-watch mode over the suites that `test/suites.ts`
  marks ported: `src/Frame/Frame.spec.tsx` and `src/Button/Button.spec.tsx`. The other 36
  of the 38 inherited `*.spec.*` files are listed there as pending, each with the board
  task that ports it, and are excluded before collection so a broken import cannot abort
  the run. `test/suite-inventory.spec.ts` fails when the lists and the spec files on disk
  drift apart; porting a suite means making it pass, moving its entry into `portedSuites`
  and deleting the pending entry. Storybook stays absent: `src` still holds 28 story files
  (26 mention `styled-components`), `.storybook/` is the old webpack-era config, and there
  is no `storybook` script. `test/utils.tsx` now uses the local `ThemeProvider` instead of
  `styled-components`.
- **Type check scope:** `npm run typescript` covers 23 production `src` files only;
  pending families, `src/legacy`, stories and specs are outside the program. The build
  emits `dist/index.mjs`, `index.cjs`, `index.css`, `index.d.ts` and 22 `.d.ts` files in
  total.

## Next work

- **R95-4** (TODO): implement the shared Win95 styles and inset surface — this is what
  turns the stub helpers into behaviour.
- **R95-7** (TODO): choose the interaction layer and prove popup positioning.
- **R95-10** (Backlog): restore Frame and Button rendering, focus and form behaviour.
  Parity and behaviour work here waits on R95-4 and R95-8.

## Key information for future agents

- **Authoring conventions:** all new components use `class-variance-authority` (CVA) for
  variants and the `cn` utility (`src/common/utils/index.ts`) to merge classes; use
  `React.forwardRef`; implement the `as` polymorphic prop for element/component
  injection; the incoming `className` prop must always be merged last with `cn`.
- **Style engine:** `src/common/styleEngine.ts` really does export `borderStyleMap`
  (`window` → `border-window`, etc.), and `src/common/index.ts` really does export the
  `shadow` and `insetShadow` strings. The helper functions beside them are stubs that
  return `''` until R95-4 lands — do not rely on their output.
- **Tailwind v4 tokens:** custom colours and shadows live in `src/global.css`. Changeable
  tokens are CSS custom properties prefixed `--t-` and are mapped to `--color-*` in the
  `@theme` block.
- **Theme switching:** happens through `data-theme` on the root element, set by
  `src/TailwindTheme/ThemeProvider.tsx` and its context. Generated ids now come from
  `React.useId` (`src/common/hooks/useId.ts`), so they look like `_r_0_` / `_R_0_`
  (React 19), not the old `:r0:` form.
- **`StyledButton`:** exported from `src/Button/Button.tsx` alongside `Button`. Pending
  components compose it (e.g. `WindowHeader`, `ColorInput`, `NumberInput`), so keep it
  exported through the conversion.
- **Runtime:** React and React DOM peer floors are `>= 19.0.0`; dev packages are
  React/React DOM 19.3.1, `@types/react` 19.3.3 and `@types/react-dom` 19.3.0 (R95-2).
  The historical React 18 / `>= 16.8.0` lines in tasks 01 and 10 are superseded; their
  bodies stay untouched.
- **Circular references:** do not use Tailwind theme variables (e.g. `--color-canvas`)
  inside the `@theme` block to define other variables; use the underlying `--t-*`
  properties instead.

## Commands

```sh
npm test
npm run test:watch
npm run lint
npm run typescript
npm run build
npm run check:package
npm run check:consumer
npm run check:migration
```

`npm test` covers the two ported suites only; the 36 pending suites and every story still run nothing.

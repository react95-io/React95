export type PendingSuite = {
  /** Spec file path relative to the repo root. */
  path: string;
  /** Board task that ports this suite. */
  owner: string;
};

/** Suites that run today. `vitest.config.ts` includes them before collection. */
export const portedSuites: string[] = ['src/Frame/Frame.spec.tsx'];

/**
 * Inherited suites that are not ported yet. They are excluded before
 * collection so a broken import cannot abort the run.
 *
 * To port one: make it pass locally, move its entry into `portedSuites`,
 * and delete it here. `test/suite-inventory.spec.ts` fails when this list and
 * the spec files on disk drift apart.
 */
export const pendingSuites: PendingSuite[] = [
  { path: 'src/Anchor/Anchor.spec.tsx', owner: 'R95-11' },
  { path: 'src/AppBar/AppBar.spec.tsx', owner: 'R95-12' },
  { path: 'src/Avatar/Avatar.spec.tsx', owner: 'R95-11' },
  { path: 'src/Button/Button.spec.tsx', owner: 'R95-3' },
  { path: 'src/Checkbox/Checkbox.spec.tsx', owner: 'R95-16' },
  { path: 'src/ColorInput/ColorInput.spec.tsx', owner: 'R95-19' },
  { path: 'src/Counter/Counter.spec.tsx', owner: 'R95-23' },
  { path: 'src/GroupBox/GroupBox.spec.tsx', owner: 'R95-15' },
  { path: 'src/Handle/Handle.spec.tsx', owner: 'R95-11' },
  { path: 'src/Hourglass/Hourglass.spec.tsx', owner: 'R95-11' },
  { path: 'src/MenuList/MenuList.spec.tsx', owner: 'R95-13' },
  { path: 'src/MenuList/MenuListItem.spec.tsx', owner: 'R95-13' },
  { path: 'src/Monitor/Monitor.spec.tsx', owner: 'R95-11' },
  { path: 'src/NumberInput/NumberInput.spec.tsx', owner: 'R95-19' },
  { path: 'src/ProgressBar/ProgressBar.spec.tsx', owner: 'R95-23' },
  { path: 'src/Radio/Radio.spec.tsx', owner: 'R95-16' },
  { path: 'src/ScrollView/ScrollView.spec.tsx', owner: 'R95-14' },
  { path: 'src/Select/Select.spec.tsx', owner: 'R95-17' },
  { path: 'src/Select/SelectNative.spec.tsx', owner: 'R95-17' },
  { path: 'src/Separator/Separator.spec.tsx', owner: 'R95-11' },
  { path: 'src/Slider/Slider.spec.tsx', owner: 'R95-18' },
  { path: 'src/Table/Table.spec.tsx', owner: 'R95-14' },
  { path: 'src/Table/TableBody.spec.tsx', owner: 'R95-14' },
  { path: 'src/Table/TableDataCell.spec.tsx', owner: 'R95-14' },
  { path: 'src/Table/TableHead.spec.tsx', owner: 'R95-14' },
  { path: 'src/Table/TableHeadCell.spec.tsx', owner: 'R95-14' },
  { path: 'src/Table/TableRow.spec.tsx', owner: 'R95-14' },
  { path: 'src/Tabs/Tab.spec.tsx', owner: 'R95-21' },
  { path: 'src/Tabs/TabBody.spec.tsx', owner: 'R95-21' },
  { path: 'src/Tabs/Tabs.spec.tsx', owner: 'R95-21' },
  { path: 'src/TextInput/TextInput.spec.tsx', owner: 'R95-15' },
  { path: 'src/Toolbar/Toolbar.spec.tsx', owner: 'R95-12' },
  { path: 'src/Tooltip/Tooltip.spec.tsx', owner: 'R95-22' },
  { path: 'src/TreeView/TreeView.spec.tsx', owner: 'R95-24' },
  { path: 'src/Window/Window.spec.tsx', owner: 'R95-20' },
  { path: 'src/Window/WindowContent.spec.tsx', owner: 'R95-20' },
  { path: 'src/Window/WindowHeader.spec.tsx', owner: 'R95-20' }
];

import { pendingSuites, portedSuites } from './suites';

/**
 * Inherited spec files this inventory was written against. It is not derived
 * from anything: update it deliberately when a suite is added, so that a suite
 * that never reaches `test/suites.ts` cannot slip through unnoticed.
 */
const INHERITED_SPEC_COUNT = 38;

const inventoryPaths = (): string[] => [
  ...portedSuites,
  ...pendingSuites.map((suite) => suite.path)
];

/** Resolved lazily, so listing the specs does not import any of them. */
const diskPaths = (): string[] =>
  Object.keys(import.meta.glob('/src/**/*.spec.{ts,tsx}'))
    .map((path) => path.slice(1))
    .sort();

describe('suite inventory', () => {
  beforeAll(() => {
    const pending = pendingSuites.map(
      (suite) => `${suite.path} (${suite.owner})`
    );

    console.log(`Pending suites (${pending.length}): ${pending.join(', ')}`);
  });

  it('lists every inherited spec file on disk as ported or pending', () => {
    expect(inventoryPaths().sort()).toEqual(diskPaths());
  });

  it('lists no suite twice', () => {
    const paths = inventoryPaths().sort();

    expect(paths).toEqual([...new Set(paths)]);
  });

  it(`holds ${INHERITED_SPEC_COUNT} inherited spec files`, () => {
    expect(diskPaths()).toHaveLength(INHERITED_SPEC_COUNT);
  });
});

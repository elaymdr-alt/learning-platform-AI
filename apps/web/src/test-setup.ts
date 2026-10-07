import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

/*
 * React Testing Library normally registers this itself, but only when
 * `afterEach` exists as a global — and `vitest.config.ts` runs without
 * `globals: true`. Without this, every test after the first in a given file
 * inherits the previous test's DOM, and queries fail with a misleading
 * "Found multiple elements with the role ..." that points nowhere near the
 * real cause.
 *
 * This is the single place cleanup is registered. Test files must not repeat
 * it. If `globals: true` is ever turned on in `vitest.config.ts`, RTL's own
 * auto-cleanup takes over and this block becomes redundant (harmless, but
 * delete it then).
 */
afterEach(() => {
  cleanup();
});

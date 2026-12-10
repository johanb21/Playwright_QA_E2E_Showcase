import path from 'node:path';

/**
 * Where the logged-in browser state (cookies + localStorage) of a SauceDemo user is saved by
 * tests/ui/auth.setup.ts and read back by the UI specs through test.use({ storageState }).
 */
export const storageStatePath = (username: string): string =>
  path.join(__dirname, '..', '.auth', `${username}.json`);

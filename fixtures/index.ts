import { mergeTests } from '@playwright/test';
import { test as apiTest } from './api.fixture';
import { test as pagesTest } from './pages.fixture';

/** Single entry point for specs: `import { test, expect } from '../../fixtures';` */
export const test = mergeTests(pagesTest, apiTest);
export { expect } from '@playwright/test';

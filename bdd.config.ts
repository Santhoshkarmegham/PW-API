import { createBdd, test as bddTest, defineBddConfig } from 'playwright-bdd';
import { apiFixtures, type ApiFixtures } from './src/fixtures/api.fixture';

export const testDir = defineBddConfig({
  features: 'src/features/**/*.feature',
  steps: ['bdd.config.ts', 'src/steps/**/*.ts'],
});

/*
 * In the existing application, keep its core-fixture extension first:
 *
 * const coreTest = bddTest.extend<CustomFixtures>(coreFixtures);
 * export const test = coreTest.extend<ApiFixtures>(apiFixtures);
 *
 * This project has no external coreFixtures package, so bddTest is extended
 * directly. automationApiClient is isolated and does not use a core apiClient.
 */
export const test = bddTest.extend<ApiFixtures>(apiFixtures);

export const { Given, When, Then } = createBdd(test);

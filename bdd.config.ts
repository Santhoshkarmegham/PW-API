import { createBdd, test as bddTest, defineBddConfig } from 'playwright-bdd';
import { coreFixtures, type CustomFixtures } from 'playwright-core';
import { App } from './src/api/core/app-context';
import { ApiContext } from './src/api/core/api-context';
import { ApiResponseValidator } from './src/api/core/api-response-validator';
import { IntegrationData } from './src/api/helpers/integration-data';
import { IntegrationApiObject } from './src/api/objects/integration-api.object';

export interface ApiFixtures {
  apiContext: ApiContext;
  integrationData: IntegrationData;
  responseValidator: ApiResponseValidator;
  app: App;
  authenticateApi: void;
}

export const testDir = defineBddConfig({
  features: 'src/features/**/*.feature',
  steps: ['bdd.config.ts', 'src/steps/**/*.ts'],
});

// Preserve every existing core fixture, including envConfig, apiClient and _autoLogging.
const existingCoreTest = bddTest.extend<CustomFixtures>(coreFixtures);

export const test = existingCoreTest.extend<ApiFixtures>({
  apiContext: async ({}, use) => {
    const context = new ApiContext();
    await use(context);
    context.clear();
  },
  integrationData: async ({}, use) => {
    await use(new IntegrationData());
  },
  responseValidator: async ({}, use) => use(new ApiResponseValidator()),
  app: async ({ apiClient, apiContext, integrationData, responseValidator }, use) => {
    const integrationApi = new IntegrationApiObject(apiClient, apiContext, integrationData, responseValidator);
    await use(new App(integrationApi));
  },
  authenticateApi: [
    async ({ app }, use) => {
      await app.integrationApi.generateToken();
      await use();
    },
    { auto: true },
  ],
});

export const { Given, When, Then } = createBdd(test);

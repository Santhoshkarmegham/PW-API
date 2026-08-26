import { createBdd, test as bddTest, defineBddConfig } from 'playwright-bdd';
import { coreFixtures, type CustomFixtures } from '@bupa/playwright-core';
import { ApiContext } from './src/api/core/api-context';
import { ApiResponseValidator } from './src/api/core/api-response-validator';
import { IntegrationData } from './src/api/helpers/integration-data';
import { IntegrationApiObject } from './src/api/objects/integration-api.object';
import { ConfigLoader } from './src/config/config-loader';

export interface ApiFixtures {
  apiContext: ApiContext;
  integrationData: IntegrationData;
  responseValidator: ApiResponseValidator;
  integrationApi: IntegrationApiObject;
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
    const config = new ConfigLoader();
    await use(new IntegrationData(config.values));
  },
  responseValidator: async ({}, use) => use(new ApiResponseValidator()),
  integrationApi: async ({ apiClient, apiContext, integrationData, responseValidator }, use) => {
    await use(new IntegrationApiObject(apiClient, apiContext, integrationData, responseValidator));
  },
  authenticateApi: [
    async ({ integrationApi }, use) => {
      await integrationApi.generateToken();
      await use();
    },
    { auto: true },
  ],
});

export const { Given, When, Then } = createBdd(test);

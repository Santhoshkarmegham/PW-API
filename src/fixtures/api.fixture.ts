import { test as bddTest } from 'playwright-bdd';
import { ApiClient, ApiContext } from '../api/core/api-client';
import { ApiResponseValidator } from '../api/core/api-response-validator';
import { IntegrationData } from '../api/helpers/integration-data';
import { IntegrationApiObject } from '../api/objects/integration-api.object';
import { ConfigLoader } from '../config/config-loader';

export interface ApiFixtures {
  apiContext: ApiContext;
  integrationData: IntegrationData;
  automationApiClient: ApiClient;
  responseValidator: ApiResponseValidator;
  integrationApi: IntegrationApiObject;
  authenticateApi: void;
}

type ApiFixtureDefinitions = Parameters<typeof bddTest.extend<ApiFixtures>>[0];

/** Spread or extend these fixtures after the application's existing core fixtures. */
export const apiFixtures: ApiFixtureDefinitions = {
  apiContext: async ({}, use) => {
    const context = new ApiContext();
    await use(context);
    context.clear();
  },
  integrationData: async ({}, use) => {
    const loader = new ConfigLoader();
    await use(new IntegrationData(loader.values));
  },
  responseValidator: async ({}, use) => use(new ApiResponseValidator()),
  automationApiClient: async ({ playwright, apiContext }, use) => {
    const loader = new ConfigLoader();
    const requestContext = await playwright.request.newContext({
      baseURL: loader.get('baseUrl'),
      extraHTTPHeaders: { Accept: 'application/json' },
    });
    await use(new ApiClient(requestContext, apiContext, loader.values.apiLogLevel ?? 'full'));
    await requestContext.dispose();
  },
  integrationApi: async (
    { automationApiClient, integrationData, responseValidator },
    use,
  ) => use(new IntegrationApiObject(automationApiClient, integrationData, responseValidator)),
  authenticateApi: [
    async ({ integrationApi }, use) => {
      // Runs before every scenario. ApiClient stores the token in scenario-scoped context.
      await integrationApi.generateToken();
      await use();
    },
    { auto: true },
  ],
};

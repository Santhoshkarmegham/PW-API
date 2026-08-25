import { test as bddTest } from 'playwright-bdd';
import { ApiClient, ApiContext } from '../api/core/api-client';
import { ApiResponseValidator } from '../api/core/api-response-validator';
import { EntityHelper } from '../api/helpers/entity-helper';
import { IntegrationRequestValues } from '../api/helpers/integration-request-values';
import { IntegrationApiObject } from '../api/objects/integration-api.object';
import { ConfigLoader } from '../config/config-loader';

export interface ApiFixtures {
  apiContext: ApiContext;
  entityHelper: EntityHelper;
  requestValues: IntegrationRequestValues;
  automationApiClient: ApiClient;
  responseValidator: ApiResponseValidator;
  integrationApi: IntegrationApiObject;
}

type ApiFixtureDefinitions = Parameters<typeof bddTest.extend<ApiFixtures>>[0];

/** Spread or extend these fixtures after the application's existing core fixtures. */
export const apiFixtures: ApiFixtureDefinitions = {
  apiContext: async ({}, use) => {
    const context = new ApiContext();
    await use(context);
    context.clear();
  },
  entityHelper: async ({}, use) => {
    const loader = new ConfigLoader();
    await use(new EntityHelper(loader.values));
  },
  requestValues: async ({}, use) => use(new IntegrationRequestValues()),
  responseValidator: async ({}, use) => use(new ApiResponseValidator()),
  automationApiClient: async ({ playwright, apiContext }, use) => {
    const loader = new ConfigLoader();
    const requestContext = await playwright.request.newContext({
      baseURL: loader.get('baseUrl'),
      extraHTTPHeaders: { Accept: 'application/json' },
    });
    await use(new ApiClient(requestContext, apiContext));
    await requestContext.dispose();
  },
  integrationApi: async (
    { automationApiClient, entityHelper, responseValidator, requestValues },
    use,
  ) => use(new IntegrationApiObject(automationApiClient, entityHelper, responseValidator, requestValues)),
};

import { test as base, createBdd } from 'playwright-bdd';
import { ApiScenarioContext } from '../api/core/api-context';
import { ApiRequestBuilder } from '../api/core/api-request-builder';
import { ApiResponseValidator } from '../api/core/api-response-validator';
import { ApiWrapper } from '../api/core/api-wrapper';
import { TokenManager } from '../api/core/token-manager';
import { EntityHelper } from '../api/helpers/entity-helper';
import { AuthApiObject } from '../api/objects/auth-api.object';
import { CustomerApiObject } from '../api/objects/customer-api.object';
import { ConfigLoader } from '../config/config-loader';

export interface ApiFixtures {
  apiContext: ApiScenarioContext;
  tokenManager: TokenManager;
  entityHelper: EntityHelper;
  apiWrapper: ApiWrapper;
  responseValidator: ApiResponseValidator;
  authApi: AuthApiObject;
  customerApi: CustomerApiObject;
}

export const test = base.extend<ApiFixtures>({
  apiContext: async ({}, use) => {
    const context = new ApiScenarioContext();
    await use(context);
    context.clear();
  },
  tokenManager: async ({ apiContext }, use) => use(new TokenManager(apiContext)),
  entityHelper: async ({}, use) => {
    const loader = new ConfigLoader();
    await use(new EntityHelper(loader.values));
  },
  responseValidator: async ({}, use) => use(new ApiResponseValidator()),
  apiWrapper: async ({ playwright, apiContext, tokenManager }, use) => {
    const loader = new ConfigLoader();
    const requestContext = await playwright.request.newContext({
      baseURL: loader.get('baseUrl'),
      extraHTTPHeaders: { Accept: 'application/json' },
    });
    await use(new ApiWrapper(requestContext, new ApiRequestBuilder(tokenManager), apiContext));
    await requestContext.dispose();
  },
  authApi: async ({ apiWrapper, entityHelper, tokenManager, responseValidator }, use) =>
    use(new AuthApiObject(apiWrapper, entityHelper, tokenManager, responseValidator)),
  customerApi: async ({ apiWrapper, entityHelper }, use) =>
    use(new CustomerApiObject(apiWrapper, entityHelper)),
});

export const { Given, When, Then } = createBdd(test);

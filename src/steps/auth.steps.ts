import type { ApiResult } from '../types/api.types';
import type { AuthResponse } from '../api/entities/responses/auth-response.entity';
import { Given, When, Then } from '../fixtures/api.fixture';

Given('valid client credentials are configured', async ({ entityHelper }) => {
  entityHelper.createAuthRequest();
});

Given('I have a valid access token', async ({ authApi }) => {
  await authApi.generateToken();
});

When('I request an access token', async ({ authApi, apiContext }) => {
  const result = await authApi.generateToken();
  apiContext.set<ApiResult<AuthResponse>>('authResult', result);
});

Then('the authentication response status should be {int}', async ({ apiContext, responseValidator }, status) => {
  responseValidator.validateStatus(apiContext.lastStatusCode ?? -1, status);
});

Then('an access token should be returned', async ({ tokenManager }) => {
  if (!tokenManager.hasAccessToken()) throw new Error('Expected an access token to be stored in scenario context.');
});

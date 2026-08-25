import type { ApiResult } from '../types/api.types';
import type { AuthResponse } from '../api/entities/responses/auth-response.entity';
import { Given, When, Then } from '../../bdd.config';

Given('valid authentication request data is available', async ({ entityHelper, apiContext }) => {
  apiContext.set('authRequest', entityHelper.createAuthRequest());
});

Given('I have a valid access token', async ({ integrationApi }) => {
  await integrationApi.generateToken();
});

When('I request an access token', async ({ integrationApi, apiContext }) => {
  const result = await integrationApi.generateToken();
  apiContext.set<ApiResult<AuthResponse>>('authResult', result);
});

Then('the authentication response should be valid', async ({ apiContext, automationApiClient, responseValidator }) => {
  const result = apiContext.get<ApiResult<AuthResponse>>('authResult');
  if (!result) throw new Error('Authentication result is unavailable. Trigger the authentication API first.');
  responseValidator.validateStatus(result.status, 200);
  responseValidator.validateFieldTypes(result.body, {
    access_token: 'string',
    token_type: 'string',
    expires_in: 'number',
  });
  responseValidator.validateNotEmpty(result.body.access_token);
  responseValidator.validateEquals(result.body.token_type, 'Bearer', 'Unexpected authentication token type');
  if (!automationApiClient.hasAccessToken()) throw new Error('Expected the validated access token in scenario context.');
});

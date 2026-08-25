import type { ApiResult } from '../types/api.types';
import type { AuthResponse } from '../api/entities/responses/auth-response.entity';
import { ResponseSchemas } from '../api/entities/responses/response-schemas';
import { Given, When, Then } from '../../bdd.config';

Given('valid authentication request data is available', async ({ integrationData, apiContext }) => {
  apiContext.set('authRequest', integrationData.auth());
});

Given('I have a valid access token', async ({ integrationApi }) => {
  await integrationApi.generateToken();
});

When('I request an access token', async ({ integrationApi, apiContext }) => {
  await integrationApi.generateToken();
});

When('I request an access token with invalid credentials', async ({ integrationApi }) => {
  await integrationApi.generateTokenWithInvalidCredentials();
});

Then('the authentication error response status should be {int}', async ({ apiContext, responseValidator }, status) => {
  const result = apiContext.getLastResult<unknown>();
  responseValidator.validateStatus(result.status, status);
  responseValidator.validateBaseErrorResponse(result.body);
});

Then('the authentication response should be valid', async ({ apiContext, automationApiClient, responseValidator }) => {
  const result = apiContext.getLastResult<AuthResponse>();
  responseValidator.validateStatus(result.status, 200);
  responseValidator.validate(result.body, ResponseSchemas.auth);
  responseValidator.validateNotEmpty(result.body.access_token);
  responseValidator.validateEquals(result.body.token_type, 'Bearer', 'Unexpected authentication token type');
  if (!automationApiClient.hasAccessToken()) throw new Error('Expected the validated access token in scenario context.');
});

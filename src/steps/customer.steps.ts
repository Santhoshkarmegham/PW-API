import type { ApiResult } from '../types/api.types';
import type { CreateCustomerRequest } from '../api/entities/requests/customer-request.entity';
import type {
  ApiErrorResponse,
  CreateCustomerResponse,
  CreateCustomerResult,
} from '../api/entities/responses/customer-response.entity';
import { Given, When, Then } from '../../bdd.config';

Given('customer request data {string} is available', async ({ entityHelper, apiContext }, scenarioName) => {
  let request: CreateCustomerRequest;
  switch (scenarioName) {
    case 'ValidData':
    case 'NoAuth':
      request = entityHelper.createValidCustomerRequest();
      break;
    case 'InvalidData':
      request = entityHelper.createInvalidCustomerRequest();
      break;
    default:
      throw new Error(`Unknown input type "${scenarioName}".`);
  }
  apiContext.set<CreateCustomerRequest>('customerRequest', request);
});

When('I send a request to create a customer {string}', async ({ integrationApi, apiContext }, scenarioName) => {
  let result: ApiResult<CreateCustomerResult>;
  switch (scenarioName) {
    case 'ValidData':
      result = await integrationApi.createCustomerWithValidData();
      break;
    case 'NoAuth':
      result = await integrationApi.createCustomerWithoutAuth();
      break;
    case 'InvalidData':
      result = await integrationApi.createCustomerWithInvalidData();
      break;
    default:
      throw new Error(`Unknown input type "${scenarioName}".`);
  }
  apiContext.set<ApiResult<CreateCustomerResult>>('customerResult', result);
});

Then(
  'the create customer {string} response with status {int} should be valid',
  async ({ apiContext, responseValidator }, responseType, expectedStatus) => {
  const result = apiContext.get<ApiResult<CreateCustomerResult>>('customerResult');
  if (!result) throw new Error('Customer result is unavailable. Execute the create-customer action first.');
  responseValidator.validateStatus(result.status, expectedStatus);

  if (responseType === 'success') {
    const body = result.body as CreateCustomerResponse;
    responseValidator.validateFieldTypes(body, {
      id: 'string', firstName: 'string', lastName: 'string', email: 'string', createdAt: 'string',
    });
    responseValidator.validateNotEmpty(body.id);
    const request = apiContext.get<CreateCustomerRequest>('customerRequest');
    if (!request) throw new Error('Customer request data is unavailable.');
    responseValidator.validateEquals(body.firstName, request.firstName);
    responseValidator.validateEquals(body.lastName, request.lastName);
    responseValidator.validateEquals(body.email, request.email);
    return;
  }

  if (responseType === 'error') {
    const body = result.body as ApiErrorResponse;
    responseValidator.validateFieldTypes(body, { message: 'string' });
    responseValidator.validateNotEmpty(body.message);
    return;
  }
  throw new Error(`Unknown response type "${responseType}". Expected success or error.`);
  },
);

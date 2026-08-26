import type { ApiResult } from '../types/api.types';
import type { CreateCustomerRequest } from '../api/entities/requests/customer-request.entity';
import type {
  CreateCustomerResponse,
  CreateCustomerResult,
} from '../api/entities/responses/customer-response.entity';
import type { BaseErrorResponse } from '../api/entities/responses/base-error-response.entity';
import { ResponseSchemas } from '../api/entities/responses/response-schemas';
import { Given, When, Then } from '../../bdd.config';

Given('customer request data {string} is available', async ({ integrationData, apiContext }, scenarioName) => {
  const inputType = scenarioName.toLowerCase();
  apiContext.set('customerInputType', inputType);
  let request: CreateCustomerRequest;
  if (inputType.includes('missingemail') || inputType === 'invaliddata') {
    request = integrationData.invalidCustomer();
  } else if (inputType.includes('invalidemail')) {
    request = integrationData.customerWithEmail('invalid-email');
  } else if (inputType.includes('duplicate')) {
    request = integrationData.customerWithEmail('duplicate@example.com');
  } else if (inputType.includes('random')) {
    request = integrationData.randomCustomer();
  } else if (inputType.includes('validdata') || inputType.includes('noauth')) {
    request = integrationData.validCustomer();
  } else {
    throw new Error(`Unknown input type "${scenarioName}".`);
  }
  apiContext.set<CreateCustomerRequest>('customerRequest', request);
});

When('I send a request to create a customer {string}', async ({ integrationApi, apiContext }, scenarioName) => {
  const inputType = scenarioName.toLowerCase();
  let result: ApiResult<CreateCustomerResult>;
  if (inputType.includes('missingemail') || inputType === 'invaliddata') {
    result = await integrationApi.createCustomerWithInvalidData();
  } else if (inputType.includes('invalidemail')) {
    result = await integrationApi.createCustomerWithInvalidEmail();
  } else if (inputType.includes('duplicate')) {
    result = await integrationApi.createDuplicateCustomer();
  } else if (inputType.includes('random')) {
    result = await integrationApi.createCustomerWithRandomData();
  } else if (inputType.includes('validdata') || inputType.includes('noauth')) {
    result = await integrationApi.createCustomerWithValidData(!inputType.includes('noauth'));
  } else {
    throw new Error(`Unknown input type "${scenarioName}".`);
  }
  // IntegrationApiObject stores the result in the scenario-scoped apiContext.lastResult.
});

Then(
  'the create customer {string} response with status {int} should be valid',
  async ({ apiContext, responseValidator }, responseType, expectedStatus) => {
  const result = apiContext.getLastResult<CreateCustomerResult>();
  responseValidator.validateStatus(result.status, expectedStatus);

  if (responseType === 'success') {
    const body = result.body as CreateCustomerResponse;
    responseValidator.validate(body, ResponseSchemas.customer);
    responseValidator.validateNotEmpty(body.id);
    if (apiContext.get<string>('customerInputType')?.includes('random')) return;
    const request = apiContext.get<CreateCustomerRequest>('customerRequest');
    if (!request) throw new Error('Customer request data is unavailable.');
    responseValidator.validateEquals(body.firstName, request.firstName);
    responseValidator.validateEquals(body.lastName, request.lastName);
    responseValidator.validateEquals(body.email, request.email);
    return;
  }

  if (responseType === 'error') {
    const body = result.body as BaseErrorResponse;
    responseValidator.validateBaseErrorResponse(body);
    return;
  }
  throw new Error(`Unknown response type "${responseType}". Expected success or error.`);
  },
);

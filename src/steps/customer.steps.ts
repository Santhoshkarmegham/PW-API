import type { ApiResult } from '../types/api.types';
import type { CreateCustomerResponse } from '../api/entities/responses/customer-response.entity';
import { When, Then } from '../fixtures/api.fixture';

When('I send a request to create a customer', async ({ customerApi, apiContext }) => {
  const result = await customerApi.createCustomer();
  apiContext.set<ApiResult<CreateCustomerResponse>>('customerResult', result);
});

Then('the API response status should be {int}', async ({ apiContext, responseValidator }, status) => {
  responseValidator.validateStatus(apiContext.lastStatusCode ?? -1, status);
});

Then('the customer should be created successfully', async ({ apiContext, responseValidator }) => {
  const result = apiContext.get<ApiResult<CreateCustomerResponse>>('customerResult');
  if (!result) throw new Error('Customer result is unavailable. Execute the create-customer action first.');
  responseValidator.validatePropertyExists(result.body, 'id');
  responseValidator.validateNotEmpty(result.body.id);
});

import type { ApiResult } from '../../types/api.types';
import { ApiClient } from '../core/api-client';
import { ApiResponseValidator } from '../core/api-response-validator';
import { IntegrationClient } from '../definitions/integration-client';
import type { AuthRequest } from '../entities/requests/auth-request.entity';
import type { CreateCustomerRequest } from '../entities/requests/customer-request.entity';
import type { AuthResponse } from '../entities/responses/auth-response.entity';
import type { CreateCustomerResult } from '../entities/responses/customer-response.entity';
import { EntityHelper } from '../helpers/entity-helper';
import { IntegrationRequestValues } from '../helpers/integration-request-values';

/**
 * The single API POM for this integration. Add methods such as getAppointments(),
 * getSlots(), or cancelAppointment() here as the integration grows.
 */
export class IntegrationApiObject {
  constructor(
    private readonly apiClient: ApiClient,
    private readonly entityHelper: EntityHelper,
    private readonly validator: ApiResponseValidator,
    private readonly requestValues: IntegrationRequestValues,
  ) {}

  async generateToken(): Promise<ApiResult<AuthResponse>> {
    const payload = this.entityHelper.createAuthRequest();
    const result = await this.apiClient.execute<AuthRequest, AuthResponse>(
      IntegrationClient.auth.generateToken,
      {
        data: payload,
        headers: this.requestValues.headers.standard('generate-token'),
        params: this.requestValues.params.authentication(),
      },
    );
    this.validator.validateStatus(result.status, 200);
    this.validator.validatePropertyExists(result.body, 'access_token');
    this.validator.validateNotEmpty(result.body.access_token);
    this.apiClient.setAccessToken(result.body.access_token);
    return result;
  }

  async createCustomerWithValidData(): Promise<ApiResult<CreateCustomerResult>> {
    const payload = this.entityHelper.createValidCustomerRequest();
    return this.apiClient.execute<CreateCustomerRequest, CreateCustomerResult>(
      IntegrationClient.customer.create,
      {
        data: payload,
        headers: this.requestValues.headers.standard('create-customer'),
        params: this.requestValues.params.customer(),
      },
    );
  }

  async createCustomerWithoutAuth(): Promise<ApiResult<CreateCustomerResult>> {
    const payload = this.entityHelper.createValidCustomerRequest();
    return this.apiClient.execute<CreateCustomerRequest, CreateCustomerResult>(
      IntegrationClient.customer.createWithoutAuth,
      {
        data: payload,
        headers: this.requestValues.headers.standard('create-customer-no-auth'),
        params: this.requestValues.params.customer('negative-test'),
      },
    );
  }

  async createCustomerWithInvalidData(): Promise<ApiResult<CreateCustomerResult>> {
    const payload = this.entityHelper.createInvalidCustomerRequest();
    return this.apiClient.execute<CreateCustomerRequest, CreateCustomerResult>(
      IntegrationClient.customer.create,
      {
        data: payload,
        headers: this.requestValues.headers.standard('create-customer-invalid'),
        params: this.requestValues.params.customer('negative-test'),
      },
    );
  }
}

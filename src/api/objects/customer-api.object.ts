import type { ApiResult } from '../../types/api.types';
import { ApiWrapper } from '../core/api-wrapper';
import { CreateCustomerApiDefinition } from '../definitions/customer-api.definition';
import type { CreateCustomerRequest } from '../entities/requests/customer-request.entity';
import type { CreateCustomerResponse } from '../entities/responses/customer-response.entity';
import { EntityHelper } from '../helpers/entity-helper';

export class CustomerApiObject {
  constructor(
    private readonly apiWrapper: ApiWrapper,
    private readonly entityHelper: EntityHelper,
  ) {}

  async createCustomer(): Promise<ApiResult<CreateCustomerResponse>> {
    const payload = this.entityHelper.createCustomerRequest();
    return this.apiWrapper.execute<CreateCustomerRequest, CreateCustomerResponse>(
      CreateCustomerApiDefinition,
      { data: payload },
    );
  }
}

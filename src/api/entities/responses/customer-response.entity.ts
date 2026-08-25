export interface CreateCustomerResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
}

export type CreateCustomerResult = CreateCustomerResponse | BaseErrorResponse;
import type { BaseErrorResponse } from './base-error-response.entity';

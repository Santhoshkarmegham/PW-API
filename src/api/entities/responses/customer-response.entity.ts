export interface CreateCustomerResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
}

export interface ApiErrorResponse {
  message: string;
}

export type CreateCustomerResult = CreateCustomerResponse | ApiErrorResponse;

/** Shared response model for all negative API scenarios. */
export class BaseErrorResponse {
  message = '';
  code?: string;
  errors?: unknown[];
}

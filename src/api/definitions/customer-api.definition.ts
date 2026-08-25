import type { ApiDefinition } from './api-definition';

export const CreateCustomerApiDefinition = {
  endpoint: '/customers',
  method: 'POST',
  requiresAuth: true,
  contentType: 'application/json',
} satisfies ApiDefinition;

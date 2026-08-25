import type { ApiDefinition } from './api-definition';

export const AuthApiDefinition = {
  endpoint: '/oauth/token',
  method: 'POST',
  requiresAuth: false,
  contentType: 'application/json',
  params: { type: 'client_credentials' },
} satisfies ApiDefinition;

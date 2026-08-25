import type { Headers, HttpMethod, QueryParams } from '../../types/api.types';

export interface ApiDefinition {
  endpoint: string;
  method: HttpMethod;
  requiresAuth: boolean;
  headers?: Headers;
  params?: QueryParams;
  contentType?: string;
}

/**
 * Single registry for every integration name and endpoint.
 * Add future APIs here; the generic ApiClient never needs to change.
 */
export const IntegrationClient = {
  auth: {
    generateToken: {
      endpoint: '/oauth/token',
      method: 'POST',
      requiresAuth: false,
      contentType: 'application/json',
    },
  },
  customer: {
    create: {
      endpoint: '/customers',
      method: 'POST',
      requiresAuth: true,
      contentType: 'application/json',
    },
    createWithoutAuth: {
      endpoint: '/customers',
      method: 'POST',
      requiresAuth: false,
      contentType: 'application/json',
    },
  },
} as const satisfies Record<string, Record<string, ApiDefinition>>;

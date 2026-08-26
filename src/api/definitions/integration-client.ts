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
 * Add future APIs here; request construction remains centralized in the API POM.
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
  appointment: {
    getAll: {
      endpoint: '/appointments', method: 'GET', requiresAuth: true,
    },
    create: {
      endpoint: '/appointments', method: 'POST', requiresAuth: true, contentType: 'application/json',
    },
    createFromForm: {
      endpoint: '/appointments/form', method: 'POST', requiresAuth: true,
    },
    update: {
      endpoint: '/appointments', method: 'PUT', requiresAuth: true, contentType: 'application/json',
    },
    patch: {
      endpoint: '/appointments', method: 'PATCH', requiresAuth: true, contentType: 'application/json',
    },
    delete: {
      endpoint: '/appointments', method: 'DELETE', requiresAuth: true,
    },
  },
  user: {
    create: { endpoint: '/users', method: 'POST', requiresAuth: true, contentType: 'application/json' },
    search: { endpoint: '/users/search', method: 'GET', requiresAuth: true },
  },
  slot: {
    getAvailable: { endpoint: '/slots', method: 'GET', requiresAuth: true },
  },
  booking: {
    create: { endpoint: '/bookings', method: 'POST', requiresAuth: true, contentType: 'application/json' },
    reserve: { endpoint: '/bookings/reserve', method: 'PATCH', requiresAuth: true, contentType: 'application/json' },
  },
} as const satisfies Record<string, Record<string, ApiDefinition>>;

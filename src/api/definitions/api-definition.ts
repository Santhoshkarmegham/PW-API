import type { Headers, HttpMethod, QueryParams } from '../../types/api.types';

export interface ApiDefinition {
  endpoint: string;
  method: HttpMethod;
  requiresAuth: boolean;
  headers?: Headers;
  params?: QueryParams;
  contentType?: string;
}

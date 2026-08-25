import type { ApiDefinition } from '../definitions/api-definition';
import type { ApiRequestOptions, Headers, QueryParams } from '../../types/api.types';
import { TokenManager } from './token-manager';

export interface BuiltApiRequest<TRequest> {
  method: ApiDefinition['method'];
  headers: Headers;
  params?: QueryParams;
  data?: TRequest;
  timeout?: number;
}

export class ApiRequestBuilder {
  constructor(private readonly tokenManager: TokenManager) {}

  build<TRequest>(
    definition: ApiDefinition,
    options: ApiRequestOptions<TRequest> = {},
  ): BuiltApiRequest<TRequest> {
    const headers: Headers = {
      ...(definition.contentType ? { 'Content-Type': definition.contentType } : {}),
      ...definition.headers,
      ...options.headers,
    };

    if (definition.requiresAuth) {
      headers.Authorization = `Bearer ${this.tokenManager.getAccessToken()}`;
    }

    return {
      method: definition.method,
      headers,
      params: { ...definition.params, ...options.params },
      data: options.data,
      timeout: options.timeout,
    };
  }
}

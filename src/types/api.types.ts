import type { APIResponse } from '@playwright/test';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type QueryValue = string | number | boolean;
export type QueryParams = Record<string, QueryValue>;
export type Headers = Record<string, string>;

export interface ApiRequestOptions<TRequest> {
  data?: TRequest;
  form?: Record<string, QueryValue>;
  params?: QueryParams;
  headers?: Headers;
  timeout?: number;
  skipAuth?: boolean;
}

export interface ApiResult<TResponse> {
  status: number;
  headers: Headers;
  body: TResponse;
  rawResponse: APIResponse;
}

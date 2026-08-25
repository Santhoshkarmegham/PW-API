import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ApiDefinition } from '../definitions/integration-client';
import type { ApiRequestOptions, ApiResult, Headers } from '../../types/api.types';

const SENSITIVE_KEYS = /authorization|clientsecret|password|access_token|token/i;

/** Scenario-scoped state. A new instance is created by the Playwright fixture for every scenario. */
export class ApiContext {
  accessToken?: string;
  lastResponse?: APIResponse;
  lastResponseBody?: unknown;
  lastStatusCode?: number;
  lastResult?: ApiResult<unknown>;
  private readonly values = new Map<string, unknown>();

  set<T>(key: string, value: T): void {
    this.values.set(key, value);
  }

  get<T>(key: string): T | undefined {
    return this.values.get(key) as T | undefined;
  }

  getLastResult<T>(): ApiResult<T> {
    if (!this.lastResult) throw new Error('API result is unavailable. Trigger the API first.');
    return this.lastResult as ApiResult<T>;
  }

  clear(): void {
    this.accessToken = undefined;
    this.lastResponse = undefined;
    this.lastResponseBody = undefined;
    this.lastStatusCode = undefined;
    this.lastResult = undefined;
    this.values.clear();
  }
}

/**
 * The only HTTP infrastructure class. It builds, authenticates, logs, executes,
 * parses, and stores every API call through one generic execute() method.
 */
export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly context: ApiContext,
    private readonly logLevel: 'none' | 'error' | 'full' = 'full',
  ) {}

  setAccessToken(token: string): void {
    if (token.trim() === '') throw new Error('Cannot store an empty access token.');
    this.context.accessToken = token;
  }

  hasAccessToken(): boolean {
    return Boolean(this.context.accessToken);
  }

  async execute<TRequest, TResponse>(
    definition: ApiDefinition,
    options: ApiRequestOptions<TRequest> = {},
  ): Promise<ApiResult<TResponse>> {
    const data = this.serializeRequest(options.data);
    const headers: Headers = {
      ...(definition.contentType ? { 'Content-Type': definition.contentType } : {}),
      ...definition.headers,
      ...options.headers,
    };

    if (definition.requiresAuth && !options.skipAuth) {
      if (!this.context.accessToken) {
        throw new Error(
          'Authentication required but access token is unavailable.\nCall the authentication API before executing this request.',
        );
      }
      headers.Authorization = `Bearer ${this.context.accessToken}`;
    }

    const params = { ...definition.params, ...options.params };
    this.log('API REQUEST', {
      method: definition.method,
      endpoint: definition.endpoint,
      params,
      headers,
      requestBody: data,
      formData: options.form,
    });

    try {
      const rawResponse = await this.request.fetch(definition.endpoint, {
        method: definition.method,
        headers,
        params,
        // Playwright performs the final JSON.stringify and sets the byte payload.
        data,
        form: options.form,
        timeout: options.timeout,
        failOnStatusCode: false,
      });
      const body = await this.deserializeResponse<TResponse>(rawResponse);
      const result: ApiResult<TResponse> = {
        status: rawResponse.status(),
        headers: rawResponse.headers(),
        body,
        rawResponse,
      };
      this.context.lastResponse = rawResponse;
      this.context.lastResponseBody = body;
      this.context.lastStatusCode = result.status;
      this.context.lastResult = result as ApiResult<unknown>;
      this.log('API RESPONSE', { status: result.status, response: body });
      return result;
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : String(error);
      this.log('API ERROR', { method: definition.method, endpoint: definition.endpoint, reason }, true);
      throw new Error(
        `API request failed:\nMethod: ${definition.method}\nEndpoint: ${definition.endpoint}\nReason: ${reason}`,
        { cause: error },
      );
    }
  }

  /** Validates JSON serializability while retaining the strongly typed object for Playwright. */
  private serializeRequest<TRequest>(data: TRequest | undefined): TRequest | undefined {
    if (data === undefined) return undefined;
    try {
      JSON.stringify(data);
      return data;
    } catch (error: unknown) {
      throw new Error('Request entity could not be serialized to JSON.', { cause: error });
    }
  }

  /** Converts the raw response text into the response entity requested by the API POM method. */
  private async deserializeResponse<TResponse>(response: APIResponse): Promise<TResponse> {
    const text = await response.text();
    if (text === '') return undefined as TResponse;
    if (!(response.headers()['content-type'] ?? '').includes('json')) return text as TResponse;
    try {
      return JSON.parse(text) as TResponse;
    } catch (error: unknown) {
      throw new Error(`Response declared JSON but could not be parsed: ${text.slice(0, 200)}`, { cause: error });
    }
  }

  private log(title: string, value: unknown, isError = false): void {
    if (this.logLevel === 'none' || (this.logLevel === 'error' && !isError)) return;
    const line = '='.repeat(48);
    console.log(`${line}\n${title}\n${line}\n${JSON.stringify(this.mask(value), null, 2)}\n${line}`);
  }

  private mask(value: unknown, key = ''): unknown {
    if (SENSITIVE_KEYS.test(key)) {
      if (typeof value !== 'string' || value.length < 8) return '***';
      return `${value.slice(0, 4)}***${value.slice(-2)}`;
    }
    if (Array.isArray(value)) return value.map((item) => this.mask(item));
    if (typeof value === 'object' && value !== null) {
      return Object.fromEntries(
        Object.entries(value).map(([childKey, childValue]) => [childKey, this.mask(childValue, childKey)]),
      );
    }
    return value;
  }
}

import type { APIResponse } from '@playwright/test';
import type { ApiResult } from '../../types/api.types';

/** Scenario-scoped state shared by the BDD steps and the integration service. */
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

  setLastResult<T>(result: ApiResult<T>): void {
    this.lastResponse = result.rawResponse;
    this.lastResponseBody = result.body;
    this.lastStatusCode = result.status;
    this.lastResult = result as ApiResult<unknown>;
  }

  setAccessToken(token: string): void {
    if (!token.trim()) throw new Error('Cannot store an empty access token.');
    this.accessToken = token;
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

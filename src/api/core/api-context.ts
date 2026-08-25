import type { APIResponse } from '@playwright/test';

export class ApiScenarioContext {
  accessToken?: string;
  lastResponse?: APIResponse;
  lastResponseBody?: unknown;
  lastStatusCode?: number;
  private readonly runtimeData = new Map<string, unknown>();

  set<T>(key: string, value: T): void {
    this.runtimeData.set(key, value);
  }

  get<T>(key: string): T | undefined {
    return this.runtimeData.get(key) as T | undefined;
  }

  clear(): void {
    this.accessToken = undefined;
    this.lastResponse = undefined;
    this.lastResponseBody = undefined;
    this.lastStatusCode = undefined;
    this.runtimeData.clear();
  }
}

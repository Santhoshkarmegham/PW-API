import type { APIRequestContext } from '@playwright/test';
import type { ApiDefinition } from '../definitions/api-definition';
import type { ApiRequestOptions, ApiResult } from '../../types/api.types';
import { ApiScenarioContext } from './api-context';
import { ApiLogger } from './api-logger';
import { ApiRequestBuilder } from './api-request-builder';

export class ApiWrapper {
  constructor(
    private readonly request: APIRequestContext,
    private readonly requestBuilder: ApiRequestBuilder,
    private readonly context: ApiScenarioContext,
    private readonly logger = new ApiLogger(),
  ) {}

  async execute<TRequest, TResponse>(
    definition: ApiDefinition,
    options: ApiRequestOptions<TRequest> = {},
  ): Promise<ApiResult<TResponse>> {
    const built = this.requestBuilder.build(definition, options);
    this.logger.request(definition.method, definition.endpoint, {
      params: built.params ?? {},
      headers: built.headers,
      requestBody: built.data,
    });

    try {
      const rawResponse = await this.request.fetch(definition.endpoint, {
        method: built.method,
        headers: built.headers,
        params: built.params,
        data: built.data,
        timeout: built.timeout,
        failOnStatusCode: false,
      });
      const body = await this.parseBody<TResponse>(rawResponse);
      const result: ApiResult<TResponse> = {
        status: rawResponse.status(),
        headers: rawResponse.headers(),
        body,
        rawResponse,
      };
      this.context.lastResponse = rawResponse;
      this.context.lastResponseBody = body;
      this.context.lastStatusCode = result.status;
      this.logger.response(result.status, body);
      return result;
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(
        `API request failed:\nMethod: ${definition.method}\nEndpoint: ${definition.endpoint}\nReason: ${reason}`,
        { cause: error },
      );
    }
  }

  private async parseBody<TResponse>(response: Awaited<ReturnType<APIRequestContext['fetch']>>): Promise<TResponse> {
    const text = await response.text();
    if (text === '') return undefined as TResponse;
    const contentType = response.headers()['content-type'] ?? '';
    if (!contentType.includes('json')) return text as TResponse;
    try {
      return JSON.parse(text) as TResponse;
    } catch (error: unknown) {
      throw new Error(`Response declared JSON but could not be parsed: ${text.slice(0, 200)}`, { cause: error });
    }
  }
}

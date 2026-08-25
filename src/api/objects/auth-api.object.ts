import type { ApiResult } from '../../types/api.types';
import { ApiResponseValidator } from '../core/api-response-validator';
import { ApiWrapper } from '../core/api-wrapper';
import { TokenManager } from '../core/token-manager';
import { AuthApiDefinition } from '../definitions/auth-api.definition';
import type { AuthRequest } from '../entities/requests/auth-request.entity';
import type { AuthResponse } from '../entities/responses/auth-response.entity';
import { EntityHelper } from '../helpers/entity-helper';

export class AuthApiObject {
  constructor(
    private readonly apiWrapper: ApiWrapper,
    private readonly entityHelper: EntityHelper,
    private readonly tokenManager: TokenManager,
    private readonly validator: ApiResponseValidator,
  ) {}

  async generateToken(): Promise<ApiResult<AuthResponse>> {
    const payload = this.entityHelper.createAuthRequest();
    const result = await this.apiWrapper.execute<AuthRequest, AuthResponse>(AuthApiDefinition, { data: payload });
    this.validator.validateStatus(result.status, 200);
    this.validator.validatePropertyExists(result.body, 'access_token');
    this.validator.validateNotEmpty(result.body.access_token);
    this.tokenManager.setAccessToken(result.body.access_token);
    return result;
  }
}

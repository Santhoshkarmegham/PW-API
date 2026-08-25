import { ApiScenarioContext } from './api-context';

export class TokenManager {
  constructor(private readonly context: ApiScenarioContext) {}

  setAccessToken(token: string): void {
    if (token.trim() === '') throw new Error('Cannot store an empty access token.');
    this.context.accessToken = token;
  }

  getAccessToken(): string {
    const token = this.context.accessToken;
    if (!token) {
      throw new Error(
        'Authentication required but access token is unavailable.\nCall the authentication API before executing this request.',
      );
    }
    return token;
  }

  hasAccessToken(): boolean {
    return Boolean(this.context.accessToken);
  }

  clearAccessToken(): void {
    this.context.accessToken = undefined;
  }
}

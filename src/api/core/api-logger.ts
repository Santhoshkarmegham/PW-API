const SENSITIVE_KEYS = /authorization|clientsecret|password|access_token|token/i;

export class ApiLogger {
  request(method: string, endpoint: string, value: unknown): void {
    console.log(this.block('API REQUEST', { method, endpoint, ...this.asRecord(value) }));
  }

  response(status: number, body: unknown): void {
    console.log(this.block('API RESPONSE', { status, response: body }));
  }

  private block(title: string, value: unknown): string {
    const line = '='.repeat(48);
    return `${line}\n${title}\n${line}\n${JSON.stringify(this.mask(value), null, 2)}\n${line}`;
  }

  private mask(value: unknown, key = ''): unknown {
    if (SENSITIVE_KEYS.test(key)) return this.maskedValue(value);
    if (Array.isArray(value)) return value.map((item) => this.mask(item));
    if (typeof value === 'object' && value !== null) {
      return Object.fromEntries(
        Object.entries(value).map(([childKey, childValue]) => [childKey, this.mask(childValue, childKey)]),
      );
    }
    return value;
  }

  private maskedValue(value: unknown): string {
    if (typeof value !== 'string' || value.length < 8) return '***';
    return `${value.slice(0, 4)}***${value.slice(-2)}`;
  }

  private asRecord(value: unknown): Record<string, unknown> {
    return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
  }
}

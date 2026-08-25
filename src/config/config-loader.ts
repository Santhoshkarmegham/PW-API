import fs from 'node:fs';
import path from 'node:path';

export interface EnvironmentConfig {
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
  apiLogLevel?: 'none' | 'error' | 'full';
}

export class ConfigLoader {
  private readonly environment: string;
  private readonly config: EnvironmentConfig;

  constructor(environment = process.env.ENV ?? 'smoke') {
    this.environment = environment;
    this.config = this.load();
  }

  get values(): Readonly<EnvironmentConfig> {
    return this.config;
  }

  get<K extends keyof EnvironmentConfig>(key: K): EnvironmentConfig[K] {
    const value = this.config[key];
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(
        `Required configuration value "${key}" was not found for environment "${this.environment}".`,
      );
    }
    return value;
  }

  private load(): EnvironmentConfig {
    if (!/^[a-zA-Z0-9_-]+$/.test(this.environment)) {
      throw new Error(`Invalid environment name "${this.environment}".`);
    }
    const filePath = path.resolve(process.cwd(), 'src', 'config', `${this.environment}.json`);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Configuration file was not found for environment "${this.environment}": ${filePath}`);
    }
    const parsed: unknown = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (typeof parsed !== 'object' || parsed === null) {
      throw new Error(`Configuration for environment "${this.environment}" must be a JSON object.`);
    }
    const config = this.applyEnvironmentOverrides(parsed as Record<string, unknown>);
    if (!this.isEnvironmentConfig(config)) {
      throw new Error(`Configuration for environment "${this.environment}" is incomplete or invalid.`);
    }
    return config;
  }

  private applyEnvironmentOverrides(config: Record<string, unknown>): Record<string, unknown> {
    const overrides: Partial<Record<keyof EnvironmentConfig, string>> = {
      baseUrl: process.env.BASE_URL,
      clientId: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      username: process.env.API_USERNAME,
      password: process.env.API_PASSWORD,
      apiLogLevel: process.env.API_LOG_LEVEL,
    };
    return Object.fromEntries(
      Object.entries({ ...config, ...Object.fromEntries(Object.entries(overrides).filter(([, value]) => value)) }),
    );
  }

  private isEnvironmentConfig(value: unknown): value is EnvironmentConfig {
    if (typeof value !== 'object' || value === null) return false;
    const record = value as Record<string, unknown>;
    const required = ['baseUrl', 'clientId', 'clientSecret', 'username', 'password'].every(
      (key) => typeof record[key] === 'string' && record[key] !== '',
    );
    const logLevel = record.apiLogLevel;
    return required && (logLevel === undefined || logLevel === 'none' || logLevel === 'error' || logLevel === 'full');
  }
}

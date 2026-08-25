import fs from 'node:fs';
import path from 'node:path';

export interface EnvironmentConfig {
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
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
    if (!this.isEnvironmentConfig(parsed)) {
      throw new Error(`Configuration for environment "${this.environment}" is incomplete or invalid.`);
    }
    return parsed;
  }

  private isEnvironmentConfig(value: unknown): value is EnvironmentConfig {
    if (typeof value !== 'object' || value === null) return false;
    const record = value as Record<string, unknown>;
    return ['baseUrl', 'clientId', 'clientSecret', 'username', 'password'].every(
      (key) => typeof record[key] === 'string' && record[key] !== '',
    );
  }
}

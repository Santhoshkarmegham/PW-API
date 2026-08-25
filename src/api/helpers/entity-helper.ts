import fs from 'node:fs';
import path from 'node:path';
import type { EnvironmentConfig } from '../../config/config-loader';
import type { AuthRequest } from '../entities/requests/auth-request.entity';
import type { CreateCustomerRequest } from '../entities/requests/customer-request.entity';

interface CustomerTestData {
  createCustomer: CreateCustomerRequest;
}

export class EntityHelper {
  constructor(
    private readonly config: Readonly<EnvironmentConfig>,
    private readonly environment: string = process.env.ENV ?? 'smoke',
  ) {}

  createAuthRequest(): AuthRequest {
    return {
      clientId: this.config.clientId,
      clientSecret: this.config.clientSecret,
    };
  }

  createCustomerRequest(): CreateCustomerRequest {
    const data = this.loadJson<CustomerTestData>('customer.json');
    return this.toCreateCustomerRequest(data.createCustomer);
  }

  private toCreateCustomerRequest(value: unknown): CreateCustomerRequest {
    if (typeof value !== 'object' || value === null) {
      throw new Error('Customer test data "createCustomer" must be an object.');
    }
    const record = value as Record<string, unknown>;
    const keys = ['firstName', 'lastName', 'email'] as const;
    for (const key of keys) {
      if (typeof record[key] !== 'string' || record[key] === '') {
        throw new Error(`Customer test data requires a non-empty "${key}" value.`);
      }
    }
    return {
      firstName: record.firstName as string,
      lastName: record.lastName as string,
      email: record.email as string,
    };
  }

  private loadJson<T>(fileName: string): T {
    const filePath = path.resolve(process.cwd(), 'src', 'test-data', this.environment, fileName);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Test data file was not found for environment "${this.environment}": ${filePath}`);
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  }
}

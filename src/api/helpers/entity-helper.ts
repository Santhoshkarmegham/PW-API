import fs from 'node:fs';
import path from 'node:path';
import type { EnvironmentConfig } from '../../config/config-loader';
import { AuthRequest } from '../entities/requests/auth-request.entity';
import { CreateCustomerRequest } from '../entities/requests/customer-request.entity';

interface CustomerTestData {
  createCustomer: CreateCustomerRequest;
}

export class EntityHelper {
  constructor(
    private readonly config: Readonly<EnvironmentConfig>,
    private readonly environment: string = process.env.ENV ?? 'smoke',
  ) {}

  createAuthRequest(): AuthRequest {
    const request = new AuthRequest();
    request.clientId = this.config.clientId;
    request.clientSecret = this.config.clientSecret;
    return request;
  }

  createValidCustomerRequest(): CreateCustomerRequest {
    const data = this.loadJson<CustomerTestData>('customer.json');
    const request = new CreateCustomerRequest();
    request.firstName = data.createCustomer.firstName;
    request.lastName = data.createCustomer.lastName;
    request.email = data.createCustomer.email;
    return request;
  }

  createInvalidCustomerRequest(): CreateCustomerRequest {
    const request = this.createValidCustomerRequest();
    request.email = '';
    return request;
  }

  private loadJson<T>(fileName: string): T {
    const filePath = path.resolve(process.cwd(), 'src', 'test-data', this.environment, fileName);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Test data file was not found for environment "${this.environment}": ${filePath}`);
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  }
}

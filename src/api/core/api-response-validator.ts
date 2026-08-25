import { expect } from '@playwright/test';
import type { BaseErrorResponse } from '../entities/responses/base-error-response.entity';
import { ResponseSchemas, type ResponseSchema } from '../entities/responses/response-schemas';

export class ApiResponseValidator {
  validateStatus(actual: number, expected: number): void {
    expect(actual, `Expected status ${expected}, received ${actual}`).toBe(expected);
  }

  validatePropertyExists<T extends object>(object: T, property: keyof T): void {
    expect(Object.prototype.hasOwnProperty.call(object, property)).toBe(true);
  }

  validateNotEmpty(value: unknown): void {
    expect(value).not.toBeNull();
    expect(value).not.toBeUndefined();
    if (typeof value === 'string' || Array.isArray(value)) expect(value.length).toBeGreaterThan(0);
  }

  validateObject(value: unknown, name = 'response'): void {
    expect(value, `${name} must be a JSON object`).not.toBeNull();
    expect(typeof value, `${name} must be a JSON object`).toBe('object');
    expect(Array.isArray(value), `${name} must not be an array`).toBe(false);
  }

  validateFieldTypes(
    value: unknown,
    fields: Readonly<Record<string, 'string' | 'number' | 'boolean'>>,
  ): void {
    this.validateObject(value);
    const object = value as Record<string, unknown>;
    for (const [field, expectedType] of Object.entries(fields)) {
      expect(object, `Response property "${field}" is missing`).toHaveProperty(field);
      expect(typeof object[field], `Response property "${field}" must be ${expectedType}`).toBe(expectedType);
    }
  }

  validate(value: unknown, schema: ResponseSchema): void {
    this.validateObject(value);
    const object = value as Record<string, unknown>;
    for (const [field, expectedType] of Object.entries(schema)) {
      expect(Object.prototype.hasOwnProperty.call(object, field), `Response property "${field}" is missing`).toBe(true);
      if (expectedType === 'array') {
        expect(Array.isArray(object[field]), `Response property "${field}" must be an array`).toBe(true);
      } else {
        expect(typeof object[field], `Response property "${field}" must be ${expectedType}`).toBe(expectedType);
      }
    }
  }

  validateEquals(actual: unknown, expected: unknown, message?: string): void {
    expect(actual, message).toEqual(expected);
  }

  validateBaseErrorResponse(value: unknown): void {
    this.validate(value, ResponseSchemas.baseError);
    const error = value as BaseErrorResponse;
    this.validateNotEmpty(error.message);
  }
}

import { expect } from '@playwright/test';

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

  validateObject(value: unknown, name = 'response'): asserts value is Record<string, unknown> {
    expect(value, `${name} must be a JSON object`).not.toBeNull();
    expect(typeof value, `${name} must be a JSON object`).toBe('object');
    expect(Array.isArray(value), `${name} must not be an array`).toBe(false);
  }

  validateFieldTypes(
    value: unknown,
    fields: Readonly<Record<string, 'string' | 'number' | 'boolean'>>,
  ): void {
    this.validateObject(value);
    for (const [field, expectedType] of Object.entries(fields)) {
      expect(value, `Response property "${field}" is missing`).toHaveProperty(field);
      expect(typeof value[field], `Response property "${field}" must be ${expectedType}`).toBe(expectedType);
    }
  }

  validateEquals(actual: unknown, expected: unknown, message?: string): void {
    expect(actual, message).toEqual(expected);
  }
}

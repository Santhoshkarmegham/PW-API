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
}

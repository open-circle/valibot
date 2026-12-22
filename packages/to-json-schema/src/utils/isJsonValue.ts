import type { JsonSchema } from '../types/index.ts';
import { isJsonConstValue } from './isJsonConstValue.ts';

/**
 * Whether a value is JSON compatible, including nested arrays and plain
 * objects.
 *
 * @param value The value to check.
 *
 * @returns Whether the value is JSON compatible.
 */
export function isJsonValue(value: unknown): value is JsonSchema['default'] {
  if (value === null || isJsonConstValue(value)) {
    return true;
  }
  if (Array.isArray(value)) {
    return value.every(isJsonValue);
  }
  if (typeof value === 'object') {
    const prototype = Object.getPrototypeOf(value);
    return (
      (prototype === null || prototype === Object.prototype) &&
      Object.values(value).every(isJsonValue)
    );
  }
  return false;
}

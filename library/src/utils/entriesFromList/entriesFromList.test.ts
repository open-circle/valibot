import { describe, expect, test } from 'vitest';
import { arrayAsync, string } from '../../schemas/index.ts';
import { entriesFromList } from './entriesFromList.ts';

describe('entriesFromList', () => {
  test('should preserve a declared __proto__ key', () => {
    const key = '__proto__';
    const field = string();
    const output = entriesFromList([key], field);
    expect(Object.getOwnPropertyDescriptor(output, key)?.value).toEqual(field);
    expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
  });

  describe('should return object entries', () => {
    const symbol = Symbol();

    test('for sync schemas', () => {
      const schema = string();
      expect(entriesFromList(['foo', 123, symbol], schema)).toStrictEqual({
        foo: schema,
        [123]: schema,
        [symbol]: schema,
      });
    });

    test('for async schemas', () => {
      const schema = arrayAsync(string());
      expect(entriesFromList(['foo', 123, symbol], schema)).toStrictEqual({
        foo: schema,
        [123]: schema,
        [symbol]: schema,
      });
    });
  });
});

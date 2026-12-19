import { describe, expect, test } from 'vitest';
import {
  boolean,
  number,
  object,
  objectAsync,
  string,
} from '../../schemas/index.ts';
import { entriesFromObjects } from './entriesFromObjects.ts';

describe('entriesFromObjects', () => {
  test('should preserve a declared __proto__ key', () => {
    const key = '__proto__';
    const field = string();
    const output = entriesFromObjects([object({ [key]: field })]);
    expect(Object.getOwnPropertyDescriptor(output, key)?.value).toEqual(field);
    expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
  });

  test('should preserve and overwrite an own __proto__ entry when merging schemas', () => {
    const key = '__proto__';
    const field = number();
    const output = entriesFromObjects([
      object({ [key]: string() }),
      object({}),
      object({ [key]: field }),
    ]);
    expect(Object.getOwnPropertyDescriptor(output, key)?.value).toBe(field);
    expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
  });

  describe('should return objects entries', () => {
    const schema1 = object({ foo: string(), bar: string() });
    const schema2 = objectAsync({ baz: number(), qux: number() });
    const schema3 = object({ foo: boolean(), baz: boolean() });

    test('for missing schema', () => {
      expect(
        // @ts-expect-error
        entriesFromObjects([])
      ).toStrictEqual({});
    });

    test('for single schema', () => {
      expect(entriesFromObjects([schema1])).toStrictEqual(schema1.entries);
    });

    test('for multiple schemes', () => {
      expect(entriesFromObjects([schema1, schema2])).toStrictEqual({
        ...schema1.entries,
        ...schema2.entries,
      });
    });

    test('with overwrites', () => {
      expect(entriesFromObjects([schema1, schema2, schema3])).toStrictEqual({
        ...schema1.entries,
        ...schema2.entries,
        ...schema3.entries,
      });
    });

    test('for empty entries', () => {
      expect(entriesFromObjects([object({})])).toStrictEqual({});
      expect(entriesFromObjects([object({}), objectAsync({})])).toStrictEqual(
        {}
      );
    });
  });
});

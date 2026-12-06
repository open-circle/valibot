import { describe, expect, test } from 'vitest';
import type { JsonSchema } from '../types/index.ts';
import { setSchemaProperty } from './index.ts';

describe('setSchemaProperty', () => {
  test.each(['name', '__proto__', 'constructor'])(
    'should create and replace an own property for %s',
    (key) => {
      const dictionary: Record<string, JsonSchema> = {};
      const schema = { type: 'string' } as const;
      setSchemaProperty(dictionary, key, {});
      setSchemaProperty(dictionary, key, schema);
      expect(Object.getOwnPropertyDescriptor(dictionary, key)).toStrictEqual({
        value: schema,
        enumerable: true,
        configurable: true,
        writable: true,
      });
      expect(Object.getPrototypeOf(dictionary)).toBe(Object.prototype);
    }
  );
});

import { describe, expect, test } from 'vitest';
import { _setObjectKey } from './index.ts';

describe('_setObjectKey', () => {
  test.each(['__proto__', 'name', Symbol('key')])(
    'should create and update an own data property for %s',
    (key) => {
      const output = {};
      _setObjectKey(output, key, 'first');
      _setObjectKey(output, key, 'second');
      expect(Object.getOwnPropertyDescriptor(output, key)).toStrictEqual({
        value: 'second',
        writable: true,
        enumerable: true,
        configurable: true,
      });
      expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
    }
  );
});

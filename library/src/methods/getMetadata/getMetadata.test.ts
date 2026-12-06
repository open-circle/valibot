import { describe, expect, test } from 'vitest';
import { email, metadata, startsWith } from '../../actions/index.ts';
import { string } from '../../schemas/index.ts';
import { pipe } from '../pipe/index.ts';
import { getMetadata } from './getMetadata.ts';

describe('getMetadata', () => {
  test('should preserve a declared __proto__ key', () => {
    const key = '__proto__';
    const field = string();
    const output = getMetadata(pipe(field, metadata({ [key]: 'value' })));
    expect(Object.getOwnPropertyDescriptor(output, key)?.value).toEqual(
      'value'
    );
    expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
  });

  test('should merge own enumerable keys from later metadata blocks', () => {
    const symbol = Symbol('metadata');
    const later = { ['__proto__']: 'last', [symbol]: 2 };
    Object.defineProperty(later, 'hidden', { value: true });
    const output = getMetadata(
      pipe(string(), metadata({ [symbol]: 1 }), metadata(later))
    );
    expect(Reflect.ownKeys(output)).toEqual(['__proto__', symbol]);
    expect(output[symbol]).toBe(2);
    expect(Object.getOwnPropertyDescriptor(output, '__proto__')?.value).toBe(
      'last'
    );
    expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
  });

  describe('should return empty object', () => {
    test('for schema without pipe', () => {
      expect(getMetadata(string())).toStrictEqual({});
    });

    test('for schema with empty pipe', () => {
      expect(getMetadata(pipe(string()))).toStrictEqual({});
    });

    test('for schema with no metadata in pipe', () => {
      expect(getMetadata(pipe(string(), email()))).toStrictEqual({});
    });
  });

  describe('should return single metadata', () => {
    test('for simple schema with metadata', () => {
      expect(
        getMetadata(pipe(string(), metadata({ key: 'foo' })))
      ).toStrictEqual({ key: 'foo' });
    });

    test('for schema with metadata in nested pipe', () => {
      expect(
        getMetadata(pipe(pipe(string(), metadata({ key: 'foo' })), email()))
      ).toStrictEqual({ key: 'foo' });
    });

    test('for schema with metadata in deeply nested pipe', () => {
      expect(
        getMetadata(
          pipe(
            string(),
            pipe(pipe(string(), metadata({ key: 'foo' })), email()),
            startsWith('foo')
          )
        )
      ).toStrictEqual({ key: 'foo' });
    });
  });

  describe('should return merged metadata', () => {
    test('for simple schema with multiple metadata', () => {
      expect(
        getMetadata(
          pipe(
            string(),
            metadata({ key1: 'foo', key2: 'bar' }),
            metadata({ key2: 'baz', key3: 'qux' })
          )
        )
      ).toStrictEqual({
        key1: 'foo',
        key2: 'baz',
        key3: 'qux',
      });
    });

    test('for schema with multiple metadata in nested pipe', () => {
      expect(
        getMetadata(
          pipe(
            pipe(string(), metadata({ key1: 'foo', key2: 'bar' })),
            metadata({ key2: 'baz', key3: 'qux' }),
            email()
          )
        )
      ).toStrictEqual({
        key1: 'foo',
        key2: 'baz',
        key3: 'qux',
      });
    });

    test('for schema with multiple metadata in deeply nested pipe', () => {
      expect(
        getMetadata(
          pipe(
            string(),
            pipe(
              pipe(string(), metadata({ key1: 'foo', key2: 'bar' })),
              metadata({ key2: 'baz' }),
              email()
            ),
            metadata({ key3: 'qux' }),
            startsWith('foo')
          )
        )
      ).toStrictEqual({
        key1: 'foo',
        key2: 'baz',
        key3: 'qux',
      });
    });
  });
});

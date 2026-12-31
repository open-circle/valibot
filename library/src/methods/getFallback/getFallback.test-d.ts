import { describe, expectTypeOf, test } from 'vitest';
import { transform } from '../../actions/index.ts';
import {
  array,
  function_,
  number,
  object,
  string,
} from '../../schemas/index.ts';
import type { BaseIssue, BaseSchema } from '../../types/index.ts';
import {
  fallback,
  fallbackAsync,
  type SchemaWithFallback,
} from '../fallback/index.ts';
import { pipe } from '../pipe/index.ts';
import { getFallback } from './getFallback.ts';

describe('getFallback', () => {
  test('should return undefined', () => {
    expectTypeOf(getFallback(string())).toEqualTypeOf<undefined>();
    expectTypeOf(getFallback(number())).toEqualTypeOf<undefined>();
    expectTypeOf(getFallback(object({}))).toEqualTypeOf<undefined>();
  });

  describe('should return fallback for simple values', () => {
    const schema = pipe(string(), transform(parseInt));

    test('for direct value', () => {
      expectTypeOf(
        getFallback(fallback(schema, 123 as const))
      ).toEqualTypeOf<123>();
    });

    test('for value getter', () => {
      expectTypeOf(
        getFallback(fallback(schema, () => 123 as const))
      ).toEqualTypeOf<123>();
    });

    test('for async value getter', () => {
      expectTypeOf(
        getFallback(fallbackAsync(schema, async () => 123 as const))
      ).toEqualTypeOf<Promise<123>>();
    });

    test('for parameterized value getter', () => {
      expectTypeOf(
        getFallback(
          fallback(schema, (dataset) =>
            dataset?.typed ? (123 as const) : (456 as const)
          )
        )
      ).toEqualTypeOf<123 | 456>();
      expectTypeOf(
        getFallback(
          fallback(schema, (dataset, config) =>
            dataset && config ? (123 as const) : (456 as const)
          )
        )
      ).toEqualTypeOf<123 | 456>();
    });

    test('for parameterized async value getter', () => {
      expectTypeOf(
        getFallback(
          fallbackAsync(schema, async (dataset, config) =>
            dataset && config ? (123 as const) : (456 as const)
          )
        )
      ).toEqualTypeOf<Promise<123 | 456>>();
    });

    test('for union of direct value and getter', () => {
      const valueOrGetter = Math.random() ? (123 as const) : () => 456 as const;
      expectTypeOf(getFallback(fallback(schema, valueOrGetter))).toEqualTypeOf<
        123 | 456
      >();

      const valueOrAsyncGetter = Math.random()
        ? (123 as const)
        : async () => 456 as const;
      expectTypeOf(
        getFallback(fallbackAsync(schema, valueOrAsyncGetter))
      ).toEqualTypeOf<123 | Promise<456>>();
    });
  });

  describe('should return fallback for function schema', () => {
    const schema = function_();

    test('for value getter', () => {
      expectTypeOf(
        getFallback(fallback(schema, () => () => 'foo' as const))
      ).toEqualTypeOf<() => 'foo'>();
    });

    test('for async value getter', () => {
      expectTypeOf(
        getFallback(fallbackAsync(schema, async () => () => 'foo' as const))
      ).toEqualTypeOf<Promise<() => 'foo'>>();
    });
  });

  describe('should return fallback for object with array', () => {
    const schema = object({ foo: array(string()) });

    test('for direct value', () => {
      const value: { readonly foo: readonly string[] } = { foo: [] };
      expectTypeOf(getFallback(fallback(schema, value))).toEqualTypeOf<{
        readonly foo: readonly string[];
      }>();
    });

    test('for value getter', () => {
      const getter: () => { readonly foo: readonly string[] } = () => ({
        foo: [],
      });
      expectTypeOf(getFallback(fallback(schema, getter))).toEqualTypeOf<{
        readonly foo: readonly string[];
      }>();
    });

    test('for async value getter', () => {
      const getter: () => Promise<{
        readonly foo: readonly string[];
      }> = async () => ({ foo: [] });
      expectTypeOf(getFallback(fallbackAsync(schema, getter))).toEqualTypeOf<
        Promise<{ readonly foo: readonly string[] }>
      >();
    });
  });

  test('should not leak any for generic fallback schema', () => {
    function extractFallback<T>(
      schema: SchemaWithFallback<BaseSchema<unknown, T, BaseIssue<unknown>>, T>
    ): T {
      // @ts-expect-error
      return getFallback(schema);
    }

    expectTypeOf(extractFallback).toBeFunction();
  });
});

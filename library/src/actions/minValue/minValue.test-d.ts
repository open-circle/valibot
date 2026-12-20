import { describe, expectTypeOf, test } from 'vitest';
import { pipe } from '../../methods/index.ts';
import { literal } from '../../schemas/index.ts';
import type { InferInput, InferIssue, InferOutput } from '../../types/index.ts';
import {
  minValue,
  type MinValueAction,
  type MinValueIssue,
} from './minValue.ts';

describe('minValue', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      type Action = MinValueAction<number, 10, undefined>;
      expectTypeOf(minValue<number, 10>(10)).toEqualTypeOf<Action>();
      expectTypeOf(
        minValue<number, 10, undefined>(10, undefined)
      ).toEqualTypeOf<Action>();
    });

    test('with string message', () => {
      expectTypeOf(
        minValue<number, 10, 'message'>(10, 'message')
      ).toEqualTypeOf<MinValueAction<number, 10, 'message'>>();
    });

    test('with function message', () => {
      expectTypeOf(
        minValue<number, 10, () => string>(10, () => 'message')
      ).toEqualTypeOf<MinValueAction<number, 10, () => string>>();
    });
  });

  test('should preserve a numeric literal with a different minimum', () => {
    const schema = pipe(literal(10), minValue(1));
    expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<10>();
    expectTypeOf(schema.pipe[1]).toEqualTypeOf<
      MinValueAction<10, 1, undefined>
    >();
    expectTypeOf(
      pipe(literal(10), minValue(1, 'message')).pipe[1]
    ).toEqualTypeOf<MinValueAction<10, 1, 'message'>>();

    // @ts-expect-error A numeric input requires a numeric minimum.
    pipe(literal(10), minValue('1'));
    // @ts-expect-error A string input cannot use a numeric minimum.
    pipe(literal('10'), minValue(1));
  });

  describe('should infer correct types', () => {
    type Action = MinValueAction<number, 10, undefined>;

    test('of input', () => {
      expectTypeOf<InferInput<Action>>().toEqualTypeOf<number>();
    });

    test('of output', () => {
      expectTypeOf<InferOutput<Action>>().toEqualTypeOf<number>();
    });

    test('of issue', () => {
      expectTypeOf<InferIssue<Action>>().toEqualTypeOf<
        MinValueIssue<number, 10>
      >();
    });
  });
});

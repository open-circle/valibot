import { describe, expectTypeOf, test } from 'vitest';
import { check, type CheckIssue, partialCheck } from '../../actions/index.ts';
import { array, number, object, string, tuple } from '../../schemas/index.ts';
import type {
  BaseIssue,
  BaseSchema,
  BaseValidation,
  InferInput,
  InferIssue,
  InferOutput,
} from '../../types/index.ts';
import { pipe } from '../pipe/index.ts';
import { forward } from './forward.ts';

describe('forward', () => {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  type Input = { nested: { key: string }[] };
  type Path = ['nested', 1, 'key'];
  const action = forward<Input, CheckIssue<Input>, Path>(
    check((input) => Boolean(input), 'message'),
    ['nested', 1, 'key']
  );

  test('should return action object', () => {
    expectTypeOf(action).toEqualTypeOf<
      BaseValidation<Input, Input, CheckIssue<Input>>
    >();
  });

  describe('should infer correct types', () => {
    type Action = typeof action;

    test('of input', () => {
      expectTypeOf<InferInput<Action>>().toEqualTypeOf<Input>();
    });

    test('of output', () => {
      expectTypeOf<InferOutput<Action>>().toEqualTypeOf<Input>();
    });

    test('of issue', () => {
      expectTypeOf<InferIssue<Action>>().toEqualTypeOf<CheckIssue<Input>>();
    });
  });

  describe('should validate deeply nested paths inside pipe', () => {
    test('with partialCheck and object paths', () => {
      const schema = pipe(
        object({
          first: object({
            second: object({
              third: string(),
            }),
          }),
          other: string(),
        }),
        forward(
          partialCheck(
            [['first', 'second', 'third'], ['other']],
            (value) => value.first.second.third !== value.other,
            'message'
          ),
          ['first', 'second', 'third']
        )
      );

      expectTypeOf(schema).toExtend<
        BaseSchema<
          { first: { second: { third: string } }; other: string },
          { first: { second: { third: string } }; other: string },
          BaseIssue<unknown>
        >
      >();
    });

    test('with check and nested array/tuple paths', () => {
      const schema = pipe(
        object({
          items: array(
            object({
              pair: tuple([string(), object({ count: number() })]),
            })
          ),
        }),
        forward(
          check((value) => value.items.length > 0),
          ['items', 0, 'pair', 1, 'count']
        )
      );

      expectTypeOf(schema).toExtend<
        BaseSchema<
          { items: { pair: [string, { count: number }] }[] },
          { items: { pair: [string, { count: number }] }[] },
          BaseIssue<unknown>
        >
      >();
    });

    test('with union paths', () => {
      const useFirst = true as boolean;
      const schema = pipe(
        object({
          first: object({
            second: object({
              third: string(),
            }),
          }),
          other: string(),
        }),
        forward(
          check((value) => Boolean(value.other)),
          useFirst ? ['first', 'second', 'third'] : ['other']
        )
      );

      expectTypeOf(schema).toExtend<
        BaseSchema<
          { first: { second: { third: string } }; other: string },
          { first: { second: { third: string } }; other: string },
          BaseIssue<unknown>
        >
      >();
    });

    test('should reject invalid deeply nested paths', () => {
      pipe(
        object({
          first: object({
            second: object({
              third: string(),
            }),
          }),
        }),
        forward(
          check(() => false),
          // @ts-expect-error
          ['first', 'second', 'invalid']
        )
      );

      pipe(
        object({
          first: object({
            second: object({
              third: string(),
            }),
          }),
        }),
        forward(
          check(() => false),
          // @ts-expect-error
          ['first', 'second', 'third', 'extra']
        )
      );
    });
  });
});

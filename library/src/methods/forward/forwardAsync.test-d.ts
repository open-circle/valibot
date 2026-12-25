import { describe, expectTypeOf, test } from 'vitest';
import {
  check,
  checkAsync,
  type CheckIssue,
  partialCheckAsync,
} from '../../actions/index.ts';
import { object, string } from '../../schemas/index.ts';
import type {
  BaseIssue,
  BaseSchemaAsync,
  BaseValidationAsync,
  InferInput,
  InferIssue,
  InferOutput,
} from '../../types/index.ts';
import { pipeAsync } from '../pipe/index.ts';
import { forwardAsync } from './forwardAsync.ts';

describe('forwardAsync', () => {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  type Input = { nested: { key: string }[] };
  type Path = ['nested', 1, 'key'];
  const action = forwardAsync<Input, CheckIssue<Input>, Path>(
    check((input) => Boolean(input), 'message'),
    ['nested', 1, 'key']
  );

  test('should return action object', () => {
    expectTypeOf(action).toEqualTypeOf<
      BaseValidationAsync<Input, Input, CheckIssue<Input>>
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

  describe('should validate deeply nested paths inside pipeAsync', () => {
    test('with partialCheckAsync and object paths', () => {
      const schema = pipeAsync(
        object({
          first: object({
            second: object({
              third: string(),
            }),
          }),
          other: string(),
        }),
        forwardAsync(
          partialCheckAsync(
            [['first', 'second', 'third'], ['other']],
            async (value) => value.first.second.third !== value.other,
            'message'
          ),
          ['first', 'second', 'third']
        )
      );

      expectTypeOf(schema).toExtend<
        BaseSchemaAsync<
          { first: { second: { third: string } }; other: string },
          { first: { second: { third: string } }; other: string },
          BaseIssue<unknown>
        >
      >();
    });

    test('should reject invalid deeply nested paths', () => {
      pipeAsync(
        object({
          first: object({
            second: object({
              third: string(),
            }),
          }),
        }),
        forwardAsync(
          checkAsync(async () => false),
          // @ts-expect-error
          ['first', 'second', 'invalid']
        )
      );
    });
  });
});

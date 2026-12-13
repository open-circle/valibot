import { describe, expectTypeOf, test } from 'vitest';
import { parseAsync, pipe, pipeAsync } from '../../methods/index.ts';
import { boolean, literal, number, string } from '../../schemas/index.ts';
import type {
  BaseValidationAsync,
  GenericValidationAsync,
  InferInput,
  InferIssue,
  InferOutput,
} from '../../types/index.ts';
import {
  brand,
  type Brand,
  checkAsync,
  type CheckIssue,
  description,
  email,
  type EmailIssue,
  guard,
  minValue,
  startsWith,
  toNumber,
  transformAsync,
  trim,
  url,
} from '../index.ts';
import { anyOf, type AnyOfIssue } from './anyOf.ts';
import {
  type AnyOfActionAsync,
  anyOfAsync,
  type AnyOfOptionsAsync,
} from './anyOfAsync.ts';

describe('anyOfAsync', () => {
  const options = [
    email(),
    checkAsync(async (input: string) => input.startsWith('u')),
  ] as const satisfies AnyOfOptionsAsync;
  type Options = typeof options;
  type Issue = EmailIssue<string> | CheckIssue<string>;

  describe('should return action object', () => {
    test('with undefined message', () => {
      type Action = AnyOfActionAsync<Options, undefined>;
      const action = anyOfAsync(options);
      expectTypeOf(action).toEqualTypeOf<Action>();
      expectTypeOf(action.options).toEqualTypeOf<Options>();
      expectTypeOf(action.async).toEqualTypeOf<true>();
      expectTypeOf(action.message).toEqualTypeOf<undefined>();
      expectTypeOf(anyOfAsync(options, undefined)).toEqualTypeOf<Action>();
    });

    test('with string message', () => {
      const action = anyOfAsync(options, 'message');
      expectTypeOf(action).toEqualTypeOf<
        AnyOfActionAsync<Options, 'message'>
      >();
      expectTypeOf(action.message).toEqualTypeOf<'message'>();
    });

    test('with function message', () => {
      const action = anyOfAsync(options, (issue) => {
        expectTypeOf(issue).toEqualTypeOf<AnyOfIssue<Issue>>();
        expectTypeOf(issue.issues).toEqualTypeOf<[Issue, ...Issue[]]>();
        return issue.expected;
      });
      expectTypeOf(action.message).toEqualTypeOf<
        (issue: AnyOfIssue<Issue>) => string
      >();
    });
  });

  describe('should infer correct types', () => {
    type Action = AnyOfActionAsync<Options, undefined>;

    test('of input', () => {
      expectTypeOf<InferInput<Action>>().toEqualTypeOf<string>();
    });

    test('of output', () => {
      expectTypeOf<InferOutput<Action>>().toEqualTypeOf<string>();
    });

    test('of issue', () => {
      expectTypeOf<InferIssue<Action>>().toEqualTypeOf<
        Issue | AnyOfIssue<Issue>
      >();
    });
  });

  test('should infer the checkAsync input from the pipeline', () => {
    pipeAsync(
      string(),
      anyOfAsync(
        [
          toNumber(),
          checkAsync((input) => {
            expectTypeOf(input).toEqualTypeOf<string>();
            return Promise.resolve(input.startsWith('u'));
          }),
        ],
        'invalid'
      )
    );
  });

  test('should preserve the input of options checked with satisfies', () => {
    const options = [
      startsWith('a'),
      checkAsync(() => false),
    ] as const satisfies AnyOfOptionsAsync;
    const action = anyOfAsync(options);
    expectTypeOf(action).toExtend<
      AnyOfActionAsync<AnyOfOptionsAsync, undefined>
    >();
    expectTypeOf<InferInput<typeof action>>().toEqualTypeOf<string>();
    expectTypeOf<InferOutput<typeof action>>().toEqualTypeOf<string>();
    pipeAsync(string(), action);
    // @ts-expect-error The first option requires a string.
    pipeAsync(number(), anyOfAsync(options));
  });

  test('should reject incompatible pipeline inputs', () => {
    // @ts-expect-error The trim action cannot accept booleans.
    pipeAsync(boolean(), anyOfAsync([trim(), toNumber()]));
    // @ts-expect-error The trim action cannot accept numeric literals.
    pipeAsync(literal(10), anyOfAsync([trim(), toNumber()]));
    // @ts-expect-error The alternatives have no shared input.
    anyOfAsync([trim(), checkAsync((input: boolean) => input)]);

    const option: GenericValidationAsync = checkAsync(
      (input: string) => !!input.trim()
    );
    // @ts-expect-error The annotation erased the required string input.
    pipeAsync(number(), anyOfAsync([option, checkAsync(() => false)]));

    const options: AnyOfOptionsAsync = [trim(), checkAsync(() => false)];
    // @ts-expect-error The tuple annotation erased the required string input.
    pipeAsync(number(), anyOfAsync(options));
  });

  test('should preserve a literal input alongside a value bound', () => {
    const schema = pipeAsync(
      literal(10),
      anyOfAsync([
        minValue(1),
        checkAsync((input) => {
          expectTypeOf(input).toEqualTypeOf<10>();
          return input > 0;
        }),
      ])
    );
    expectTypeOf(schema.pipe[1].options[0].requirement).toEqualTypeOf<1>();
    expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<10>();
  });

  test('should preserve the output of a validation with a wider output type', () => {
    const inner = anyOfAsync([toNumber(), email()]);
    const action: BaseValidationAsync<
      string,
      string | number,
      InferIssue<typeof inner>
    > = inner;
    const schema = pipeAsync(string(), anyOfAsync([action, url()]));
    expectTypeOf(parseAsync(schema, '123')).toEqualTypeOf<
      Promise<string | number>
    >();
  });

  test('should infer nested outputs from the pipe input', () => {
    const schema = pipeAsync(
      string(),
      anyOfAsync([
        anyOf([
          guard((value: string): value is 'local' => value === 'local'),
          brand('id'),
        ]),
        anyOfAsync([
          transformAsync((value: string) => Promise.resolve(value.length)),
          transformAsync((value: string) => Promise.resolve(!!value)),
        ]),
      ])
    );
    expectTypeOf(parseAsync(schema, 'local')).toEqualTypeOf<
      Promise<'local' | (string & Brand<'id'>) | number | boolean>
    >();
  });

  test('should reject invalid option counts', () => {
    // @ts-expect-error An empty tuple has no alternatives.
    anyOfAsync([]);
    // @ts-expect-error At least two options are required.
    anyOfAsync([email()]);
  });

  test('should reject a synchronous result from an async option', () => {
    const invalid = {
      ...checkAsync(() => false),
      '~run': () => ({ typed: true, value: 'abc' }) as const,
    };
    expectTypeOf([email(), invalid] as const).not.toExtend<AnyOfOptionsAsync>();
  });

  test('should reject invalid options and synchronous consumers', () => {
    // @ts-expect-error Descriptions cannot validate or transform a value.
    anyOfAsync([email(), description('id')]);
    // @ts-expect-error The alternatives have no shared input.
    anyOfAsync([email(), checkAsync((value: number) => value > 0)]);
    const asyncAction = anyOfAsync([email(), email()]);
    // @ts-expect-error Async actions require anyOfAsync.
    anyOf([email(), asyncAction]);
    // @ts-expect-error Async actions require pipeAsync.
    pipe(string(), asyncAction);
  });
});

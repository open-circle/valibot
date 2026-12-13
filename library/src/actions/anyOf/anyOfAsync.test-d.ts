import { describe, expectTypeOf, test } from 'vitest';
import {
  anyOf,
  anyOfAsync,
  type AnyOfIssue,
  type AnyOfOptionsAsync,
  type BaseValidationAsync,
  boolean,
  brand,
  type Brand,
  checkAsync,
  type CheckIssue,
  description,
  email,
  type EmailIssue,
  type GenericValidationAsync,
  guard,
  type InferInput,
  type InferIssue,
  type InferOutput,
  literal,
  minValue,
  number,
  pipe,
  pipeAsync,
  string,
  toNumber,
  transformAsync,
  trim,
  url,
} from '../../index.ts';

describe('anyOfAsync', () => {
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
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const schema = pipeAsync(string(), anyOfAsync([action, url()]));
    expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<string | number>();
  });

  test('should infer message and issue types for mixed options', () => {
    const options = [
      email<string>(),
      checkAsync<string>(() => Promise.resolve(false)),
    ] as const satisfies AnyOfOptionsAsync;
    const action = anyOfAsync(options);
    expectTypeOf(action.options).toEqualTypeOf<typeof options>();
    expectTypeOf(action.async).toEqualTypeOf<true>();
    expectTypeOf(action.message).toEqualTypeOf<undefined>();
    expectTypeOf(
      anyOfAsync(options, 'invalid').message
    ).toEqualTypeOf<'invalid'>();
    type Issue = EmailIssue<string> | CheckIssue<string>;
    expectTypeOf<InferInput<typeof action>>().toEqualTypeOf<string>();
    expectTypeOf<InferOutput<typeof action>>().toEqualTypeOf<string>();
    expectTypeOf<InferIssue<typeof action>>().toEqualTypeOf<
      Issue | AnyOfIssue<Issue>
    >();
    anyOfAsync(options, (issue) => {
      expectTypeOf(issue).toEqualTypeOf<AnyOfIssue<Issue>>();
      return issue.expected;
    });
  });

  test('should infer nested outputs from the pipe input', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
    expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<
      'local' | (string & Brand<'id'>) | number | boolean
    >();
  });

  test('should reject invalid options and synchronous consumers', () => {
    // @ts-expect-error
    anyOfAsync([email()]);
    // @ts-expect-error
    anyOfAsync([email(), description('id')]);
    // @ts-expect-error
    anyOfAsync([email(), checkAsync((value: number) => value > 0)]);
    const asyncAction = anyOfAsync([email(), email()]);
    // @ts-expect-error
    anyOf([email(), asyncAction]);
    // @ts-expect-error
    pipe(string(), asyncAction);
  });
});

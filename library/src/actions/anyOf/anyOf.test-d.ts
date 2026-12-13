import { describe, expectTypeOf, test } from 'vitest';
import { parse, pipe } from '../../methods/index.ts';
import {
  boolean,
  literal,
  map,
  number,
  string,
  type StringIssue,
  tuple,
} from '../../schemas/index.ts';
import { setSpecificMessage } from '../../storages/index.ts';
import type {
  BaseValidation,
  GenericSchema,
  GenericValidation,
  InferInput,
  InferIssue,
  InferOutput,
} from '../../types/index.ts';
import {
  type Brand,
  brand,
  check,
  checkAsync,
  description,
  email,
  type EmailAction,
  type EmailIssue,
  endsWith,
  type Flavor,
  flavor,
  guard,
  type GuardIssue,
  maxLength,
  maxValue,
  metadata,
  minLength,
  minValue,
  readonly,
  startsWith,
  toNumber,
  transform,
  trim,
  url,
  type UrlAction,
  type UrlIssue,
} from '../index.ts';
import type { ValueInput } from '../types.ts';
import {
  anyOf,
  type AnyOfAction,
  type AnyOfIssue,
  type AnyOfOptions,
} from './anyOf.ts';

describe('anyOf', () => {
  type PixelString = `${number}px`;
  type RemString = `${number}rem`;
  const isPixelString = (input: string): input is PixelString =>
    /^\d+px$/u.test(input);
  const isRemString = (input: string): input is RemString =>
    /^\d+rem$/u.test(input);
  type Options = [EmailAction<string, undefined>, UrlAction<string, undefined>];
  type Issue = EmailIssue<string> | UrlIssue<string>;

  describe('should return action object', () => {
    test('with undefined message', () => {
      type Action = AnyOfAction<Options, undefined>;
      const action = anyOf([email(), url()]);
      expectTypeOf(action).toEqualTypeOf<Action>();
      expectTypeOf(action.message).toEqualTypeOf<undefined>();
      expectTypeOf(anyOf([email(), url()], undefined)).toEqualTypeOf<Action>();
    });

    test('with string message', () => {
      const action = anyOf([email(), url()], 'message');
      expectTypeOf(action).toEqualTypeOf<AnyOfAction<Options, 'message'>>();
      expectTypeOf(action.message).toEqualTypeOf<'message'>();
    });

    test('with function message', () => {
      const action = anyOf([email(), url()], (issue) => {
        expectTypeOf(issue).toEqualTypeOf<AnyOfIssue<Issue>>();
        expectTypeOf(issue.kind).toEqualTypeOf<'validation'>();
        expectTypeOf(issue.type).toEqualTypeOf<'any_of'>();
        expectTypeOf(issue.issues).toEqualTypeOf<[Issue, ...Issue[]]>();
        return issue.expected;
      });
      expectTypeOf(action.message).toEqualTypeOf<
        (issue: AnyOfIssue<Issue>) => string
      >();
    });
  });

  test('should type the issue of a registered message', () => {
    setSpecificMessage(anyOf, (issue) => {
      // @ts-expect-error Unknown issue properties must be rejected.
      issue.nonexistent();
      return issue.message;
    });
  });

  describe('should infer correct types', () => {
    type Action = AnyOfAction<Options, undefined>;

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

  test('should preserve the output of a validation with a wider output type', () => {
    const inner = anyOf([toNumber(), email()]);
    const action: BaseValidation<
      string,
      string | number,
      InferIssue<typeof inner>
    > = inner;
    const schema = pipe(string(), anyOf([action, url()]));
    expectTypeOf(parse(schema, '123')).toEqualTypeOf<string | number>();
  });

  test('should preserve an erased validation output', () => {
    type Output = InferOutput<GenericValidation>;
    const option: GenericValidation<string, Output> = anyOf([
      toNumber(),
      email(),
    ]);
    const schema = pipe(string(), anyOf([option, url()]));
    expectTypeOf(parse(schema, '123')).toEqualTypeOf<Output>();
  });

  test('should preserve the input and output of a custom validation', () => {
    function identifier() {
      const rule = anyOf([startsWith('user-'), toNumber()]);
      return {
        kind: 'validation',
        type: 'identifier',
        reference: identifier,
        expects: 'an identifier',
        async: false,
        '~run': rule['~run'].bind(rule),
      } satisfies GenericValidation<string, string | number>;
    }

    const action = anyOf([check((input) => input === 'guest'), identifier()]);
    const schema = pipe(string(), action);
    expectTypeOf(parse(schema, '123')).toEqualTypeOf<string | number>();
    // @ts-expect-error The identifier requires a string.
    pipe(number(), action);
  });

  test('should brand the literal pipe input', () => {
    const schema = pipe(
      literal('abc'),
      anyOf([brand<string, 'id'>('id'), toNumber()])
    );
    expectTypeOf(parse(schema, 'abc')).toEqualTypeOf<
      ('abc' & Brand<'id'>) | number
    >();
  });

  test('should infer correct type in pipe', () => {
    const schema = pipe(string(), anyOf([email(), url()]));
    expectTypeOf(parse(schema, 'a@example.com')).toEqualTypeOf<string>();
  });

  test('should infer the check input from the pipeline', () => {
    pipe(
      string(),
      anyOf([
        toNumber(),
        check((input) => {
          expectTypeOf(input).toEqualTypeOf<string>();
          return input.startsWith('u');
        }),
      ])
    );
  });

  test('should infer numeric value options in pipe', () => {
    const schema = pipe(number(), anyOf([minValue(0), maxValue(10)]));
    expectTypeOf(parse(schema, 5)).toEqualTypeOf<number>();
  });

  test('should preserve a literal input with different value bounds', () => {
    const schema = pipe(literal(10), anyOf([minValue(1), maxValue(20)]));
    expectTypeOf(schema.pipe[1].options[0].requirement).toEqualTypeOf<1>();
    expectTypeOf(schema.pipe[1].options[1].requirement).toEqualTypeOf<20>();
    expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<10>();

    // @ts-expect-error A numeric input still requires a numeric bound.
    pipe(literal(10), anyOf([minValue('1'), maxValue(20)]));
  });

  test('should infer non-value requirement options in pipe', () => {
    const lengthSchema = pipe(string(), anyOf([minLength(1), maxLength(10)]));
    expectTypeOf(parse(lengthSchema, 'abc')).toEqualTypeOf<string>();

    const stringSchema = pipe(
      string(),
      anyOf([startsWith('a'), endsWith('z')])
    );
    expectTypeOf(parse(stringSchema, 'abc')).toEqualTypeOf<string>();
  });

  test('should preserve generic array subtypes', () => {
    function validate<T extends string[]>(schema: GenericSchema<T>) {
      return pipe(schema, anyOf([minLength(2), maxLength(0)]));
    }
    const schema = validate(tuple([string(), string()]));
    expectTypeOf(parse(schema, ['a', 'b'])).toEqualTypeOf<[string, string]>();
  });

  test('should infer guard output union in pipe', () => {
    const schema = pipe(
      string(),
      anyOf([guard(isPixelString), guard(isRemString)])
    );
    type GuardIssues =
      | GuardIssue<string, typeof isPixelString>
      | GuardIssue<string, typeof isRemString>;
    expectTypeOf(parse(schema, '1px')).toEqualTypeOf<PixelString | RemString>();
    expectTypeOf<InferIssue<typeof schema>>().toEqualTypeOf<
      StringIssue | AnyOfIssue<GuardIssues> | GuardIssues
    >();
  });

  test('should preserve the input type for mixed validation and guard options', () => {
    const schema = pipe(string(), anyOf([email(), guard(isPixelString)]));
    expectTypeOf(parse(schema, '1px')).toEqualTypeOf<string>();
  });

  test('should preserve the input of options checked with satisfies', () => {
    const options = [
      startsWith('a'),
      endsWith('z'),
    ] as const satisfies AnyOfOptions;
    const action = anyOf(options);
    expectTypeOf(action).toExtend<AnyOfAction<AnyOfOptions, undefined>>();
    expectTypeOf<InferInput<typeof action>>().toEqualTypeOf<string>();
    expectTypeOf<InferOutput<typeof action>>().toEqualTypeOf<string>();
    pipe(string(), action);
    pipe(string(), anyOf<typeof options>(options));
    pipe(
      literal('abc'),
      anyOf<typeof options, 'invalid', 'abc'>(options, 'invalid')
    );
    // @ts-expect-error Both options require strings.
    pipe(number(), anyOf(options));
    // @ts-expect-error Explicit inputs must also be strings.
    anyOf<typeof options, 'invalid', number>(options, 'invalid');
  });

  test('should reject incompatible inputs', () => {
    pipe(
      string(),
      // @ts-expect-error The check requires a number.
      anyOf([email(), check((input: number) => input > 0)])
    );
    pipe(
      number(),
      // @ts-expect-error Both options require strings.
      anyOf([email(), url()])
    );
    // @ts-expect-error The trim action cannot accept booleans.
    pipe(boolean(), anyOf([trim(), toNumber()]));
    // @ts-expect-error The trim action cannot accept numeric literals.
    pipe(literal(10), anyOf([trim(), toNumber()]));
    // @ts-expect-error The alternatives have no shared input.
    anyOf([trim(), check((input: boolean) => input)]);

    const option: GenericValidation = check((input: string) => !!input.trim());
    // @ts-expect-error The annotation erased the required string input.
    pipe(number(), anyOf([option, check(() => false)]));

    const options: AnyOfOptions = [trim(), email()];
    // @ts-expect-error The tuple annotation erased the required string input.
    pipe(number(), anyOf(options));
  });

  test('should reject invalid option counts', () => {
    // @ts-expect-error An empty tuple has no alternatives.
    anyOf([]);
    // @ts-expect-error At least two options are required.
    anyOf([email()]);
  });

  test('should reject an option that does not return a dataset', () => {
    const invalid = { ...email(), '~run': () => false };
    expectTypeOf([invalid, url()] as const).not.toExtend<AnyOfOptions>();
  });

  test('should accept transformation options', () => {
    anyOf([email(), toNumber()]);
    anyOf([email(), trim()]);
    anyOf([email(), transform((input: string) => input)]);
    anyOf([email(), brand<string, 'id'>('id')]);
    anyOf([email(), flavor<string, 'id'>('id')]);
    anyOf([email(), readonly<string>()]);
    // @ts-expect-error Explicit input types must still agree.
    anyOf([email(), readonly<number>()]);
  });

  test('should infer type-only transformations from the pipe input', () => {
    const branded = pipe(string(), anyOf([toNumber(), brand('id')]));
    const tag = flavor('tag');
    const flavored = pipe(literal('abc'), anyOf([toNumber(), tag]));
    const immutable = pipe(
      map(string(), number()),
      anyOf([toNumber(), readonly()])
    );
    expectTypeOf(parse(branded, 'abc')).toEqualTypeOf<
      number | (string & Brand<'id'>)
    >();
    expectTypeOf(parse(flavored, 'abc')).toEqualTypeOf<
      number | ('abc' & Flavor<'tag'>)
    >();
    expectTypeOf(parse(immutable, new Map())).toEqualTypeOf<
      number | ReadonlyMap<string, number>
    >();
  });

  test('should infer the input from sibling options outside a pipe', () => {
    const action = anyOf([guard(isPixelString), brand('id')]);
    pipe(string(), action);
    expectTypeOf<InferInput<typeof action>>().toEqualTypeOf<string>();
    expectTypeOf<InferOutput<typeof action>>().toEqualTypeOf<
      PixelString | (string & Brand<'id'>)
    >();
  });

  test('should include the outputs of nested alternatives', () => {
    const schema = pipe(string(), anyOf([anyOf([toNumber(), email()]), url()]));
    expectTypeOf(parse(schema, '123')).toEqualTypeOf<string | number>();

    const fallback = anyOf([toNumber(), brand('id')]);
    const branded = pipe(string(), anyOf([guard(isPixelString), fallback]));
    expectTypeOf(parse(branded, '1px')).toEqualTypeOf<
      number | (string & Brand<'id'>) | PixelString
    >();
  });

  test('should infer transform output union', () => {
    const schema = pipe(string(), anyOf([email(), toNumber()]));
    expectTypeOf(parse(schema, '123')).toEqualTypeOf<string | number>();
  });

  test('should correctly narrow input-dependent transforms when explicitly typed', () => {
    const schema = pipe(string(), anyOf([email(), readonly<string>()]));
    expectTypeOf(parse(schema, 'abc')).toEqualTypeOf<string>();
  });

  test('should reject async and metadata actions', () => {
    // @ts-expect-error Async actions require anyOfAsync.
    anyOf([email(), checkAsync(() => true)]);
    // @ts-expect-error Descriptions cannot validate or transform a value.
    anyOf([email(), description('test')]);
    // @ts-expect-error Metadata cannot validate or transform a value.
    anyOf([email(), metadata({ title: 'Test' })]);
  });

  test('should preserve the shared union input outside a pipe', () => {
    const action = anyOf([minValue(0), maxValue(10)]);
    expectTypeOf(action.options[0].requirement).toEqualTypeOf<0>();
    expectTypeOf<InferInput<typeof action>>().toEqualTypeOf<ValueInput>();
  });

  test('should infer every alternative from a readonly tuple', () => {
    const options = [
      guard(isPixelString),
      toNumber(),
      transform((value: string) => value.length > 0),
    ] as const;
    const action = anyOf(options);
    expectTypeOf(action.options).toEqualTypeOf<typeof options>();
    expectTypeOf<InferInput<typeof action>>().toEqualTypeOf<string>();
    expectTypeOf<InferOutput<typeof action>>().toEqualTypeOf<
      PixelString | number | boolean
    >();
  });
});

import { describe, expect, test, vi } from 'vitest';
import {
  parse,
  pipe,
  pipeAsync,
  safeParse,
  safeParseAsync,
} from '../../methods/index.ts';
import { string, type StringIssue } from '../../schemas/index.ts';
import type {
  BaseIssue,
  FailureDataset,
  GenericTransformation,
  InferIssue,
} from '../../types/index.ts';
import { expectActionIssue, expectNoActionIssue } from '../../vitest/index.ts';
import {
  brand,
  check,
  checkAsync,
  description,
  email,
  flavor,
  guard,
  minLength,
  minValue,
  rawCheck,
  readonly,
  toNumber,
  transform,
  trim,
  url,
} from '../index.ts';
import { anyOf, type AnyOfAction, type AnyOfIssue } from './anyOf.ts';

describe('anyOf', () => {
  type PixelString = `${number}px`;
  type RemString = `${number}rem`;
  const isPixelString = (input: string): input is PixelString =>
    /^\d+px$/u.test(input);
  const isRemString = (input: string): input is RemString =>
    /^\d+rem$/u.test(input);
  const existingIssue: BaseIssue<string> = {
    kind: 'validation',
    type: 'check',
    input: 'foo',
    expected: null,
    received: '"foo"',
    message: 'message',
  };

  describe('should return action object', () => {
    const options = [email(), url()] as const;
    type Options = typeof options;
    const baseAction: Omit<AnyOfAction<Options, never>, 'message'> = {
      kind: 'validation',
      type: 'any_of',
      reference: anyOf,
      expects: '(email | url)',
      options,
      async: false,
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const action: AnyOfAction<Options, undefined> = {
        ...baseAction,
        message: undefined,
      };
      expect(anyOf(options)).toStrictEqual(action);
      expect(anyOf(options, undefined)).toStrictEqual(action);
    });

    test('with string message', () => {
      expect(anyOf(options, 'message')).toStrictEqual({
        ...baseAction,
        message: 'message',
      } satisfies AnyOfAction<Options, 'message'>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(anyOf(options, message)).toStrictEqual({
        ...baseAction,
        message,
      } satisfies AnyOfAction<Options, typeof message>);
    });
  });

  describe('should throw TypeError', () => {
    test('for invalid option count', () => {
      expect(() => anyOf([] as never)).toThrow(TypeError);
      expect(() => anyOf([email()] as never)).toThrow(TypeError);
    });

    test('for invalid options', () => {
      expect(() => anyOf([email(), description('test')] as never)).toThrow(
        'The any of option at index 1 of type "description" must be a sync validation or transformation action.'
      );
      expect(() => anyOf([email(), checkAsync(() => true)] as never)).toThrow(
        'The any of option at index 1 of type "check" must be a sync validation or transformation action.'
      );
    });
  });

  describe('should return dataset without issues', () => {
    test('for untyped input', () => {
      const action = anyOf([email(), url()]);
      const issues: [StringIssue] = [
        {
          kind: 'schema',
          type: 'string',
          input: null,
          expected: 'string',
          received: 'null',
          message: 'message',
        },
      ];
      expect(
        action['~run']({ typed: false, value: null, issues: [...issues] }, {})
      ).toStrictEqual({
        typed: false,
        value: null,
        issues,
      });
    });

    test('for first valid option', () => {
      const first = vi.fn((input: string) => input === 'foo');
      const fallback = vi.fn(() => true);
      const action = anyOf([check(first), check(fallback)]);
      expectNoActionIssue(action, ['foo']);
      expect(first).toHaveBeenCalledExactlyOnceWith('foo');
      expect(fallback).not.toHaveBeenCalled();
    });

    test('for second valid option', () => {
      const action = anyOf([email(), url()]);
      expectNoActionIssue(action, ['https://example.com']);
    });

    test('for guard option', () => {
      const action = anyOf([guard(isPixelString), guard(isRemString)]);
      expectNoActionIssue(action, ['123rem']);
    });

    test('for transform option fallback', () => {
      const action = anyOf([email(), toNumber()]);
      expect(action['~run']({ typed: true, value: '123' }, {})).toStrictEqual({
        typed: true,
        value: 123,
      });
    });

    test('for first matching transform', () => {
      const action = anyOf([trim(), toNumber()]);
      expect(
        action['~run']({ typed: true, value: '  foo  ' }, {})
      ).toStrictEqual({
        typed: true,
        value: 'foo',
      });
    });

    test('for readonly/brand/flavor fallback', () => {
      expectNoActionIssue(anyOf([email(), readonly()]), ['foo']);
      expectNoActionIssue(anyOf([email(), brand('id')]), ['foo']);
      expectNoActionIssue(anyOf([email(), flavor('id')]), ['foo']);
    });

    test('for a matching option, preserves issues already on the dataset', () => {
      const action = anyOf([toNumber(), trim()]);
      expect(
        action['~run'](
          { typed: true, value: '123', issues: [existingIssue] },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: 123,
        issues: [existingIssue],
      });
    });
  });

  describe('should return dataset with issues', () => {
    const baseInfo = {
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };
    const options = [email('email message'), url('url message')] as const;
    const action = anyOf(options);
    const baseIssue: Omit<InferIssue<typeof action>, 'input' | 'received'> = {
      ...baseInfo,
      kind: 'validation',
      type: 'any_of',
      expected: '(email | url)',
      message: 'Invalid input: Expected (email | url) but received "foo"',
      requirement: undefined,
      issues: [
        {
          ...baseInfo,
          kind: 'validation',
          type: 'email',
          input: 'foo',
          expected: null,
          received: '"foo"',
          message: 'email message',
          requirement: options[0].requirement,
        },
        {
          ...baseInfo,
          kind: 'validation',
          type: 'url',
          input: 'foo',
          expected: null,
          received: '"foo"',
          message: 'url message',
          requirement: options[1].requirement,
        },
      ],
    };

    test('for multiple failing validation options', () => {
      expectActionIssue(action, baseIssue, ['foo']);
    });

    test('with custom string message', () => {
      expectActionIssue(
        anyOf(options, 'message'),
        { ...baseIssue, message: 'message' },
        ['foo']
      );
    });

    test('with custom function message', () => {
      const message = vi.fn(
        (issue: AnyOfIssue<BaseIssue<unknown>>) => issue.expected
      );
      expectActionIssue(
        anyOf(options, message),
        { ...baseIssue, message: '(email | url)' },
        ['foo']
      );
      expect(message).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ type: 'any_of' })
      );
    });

    test('for one typed and one untyped failure', () => {
      const action = anyOf([
        minLength(5, 'length message'),
        guard(isPixelString, 'guard message'),
      ]);
      expectActionIssue(
        action,
        {
          kind: 'validation',
          type: 'any_of',
          expected: '(>=5 | guard)',
          message: 'Invalid input: Expected (>=5 | guard) but received "123"',
          issues: [
            {
              ...baseInfo,
              kind: 'validation',
              type: 'min_length',
              input: '123',
              expected: '>=5',
              received: '3',
              message: 'length message',
              requirement: 5,
            },
            {
              ...baseInfo,
              kind: 'transformation',
              type: 'guard',
              input: '123',
              expected: null,
              received: '"123"',
              message: 'guard message',
              requirement: isPixelString,
            },
          ],
        },
        ['123']
      );
    });

    test('for all untyped failures', () => {
      const action = anyOf([
        guard(isPixelString, 'pixel message'),
        guard(isRemString, 'rem message'),
      ]);
      const guardIssue = {
        ...baseInfo,
        kind: 'transformation',
        type: 'guard',
        input: '123',
        expected: null,
        received: '"123"',
      } as const;

      expect(action['~run']({ typed: true, value: '123' }, {})).toStrictEqual({
        typed: false,
        value: '123',
        issues: [
          {
            ...baseInfo,
            kind: 'validation',
            type: 'any_of',
            input: '123',
            expected: 'guard',
            received: '"123"',
            message: 'Invalid input: Expected guard but received "123"',
            requirement: undefined,
            issues: [
              {
                ...guardIssue,
                message: 'pixel message',
                requirement: isPixelString,
              },
              {
                ...guardIssue,
                message: 'rem message',
                requirement: isRemString,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof action>>);
    });

    test('with existing issues', () => {
      expect(
        action['~run'](
          { typed: true, value: 'foo', issues: [existingIssue] },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: [
          existingIssue,
          { ...baseIssue, input: 'foo', received: '"foo"' },
        ],
      });
    });

    test('with config propagation', () => {
      const config = { abortEarly: true, abortPipeEarly: true };
      expect(
        action['~run']({ typed: true, value: 'foo' }, { ...config })
      ).toMatchObject({
        typed: true,
        value: 'foo',
        issues: [
          {
            type: 'any_of',
            ...config,
            issues: [
              { type: 'email', ...config },
              { type: 'url', ...config },
            ],
          },
        ],
      });
    });

    test('with multiple issues from each option in order', () => {
      let firstIssues: BaseIssue<unknown>[] | undefined;
      const first = rawCheck<string>(({ dataset, addIssue }) => {
        addIssue({ message: 'first' });
        addIssue({ message: 'second' });
        firstIssues = dataset.issues;
      });
      const second = rawCheck<string>(({ addIssue }) => {
        addIssue({ message: 'third' });
        addIssue({ message: 'fourth' });
      });
      const result = safeParse(pipe(string(), anyOf([first, second])), 'foo');
      const originalIssues = [{ message: 'first' }, { message: 'second' }];
      expect(firstIssues).toMatchObject(originalIssues);
      expect(result.issues).toMatchObject([
        {
          type: 'any_of',
          issues: [
            ...originalIssues,
            { message: 'third' },
            { message: 'fourth' },
          ],
        },
      ]);
    });
  });

  test('should retry with the original value after a failed conversion', () => {
    const schema = pipe(string(), anyOf([toNumber(), email(), trim()]));
    expect(safeParse(schema, '  text  ')).toStrictEqual({
      typed: true,
      success: true,
      output: 'text',
      issues: undefined,
    });
  });

  test('should preserve the error tree when nested alternatives fail', () => {
    const schema = pipe(
      string(),
      anyOf([anyOf([email(), url()]), minLength(5)])
    );
    const result = safeParse(schema, 'x');
    expect(result.issues).toMatchObject([
      {
        type: 'any_of',
        issues: [
          { type: 'any_of', issues: [{ type: 'email' }, { type: 'url' }] },
          { type: 'min_length' },
        ],
      },
    ]);
  });

  test('should return the output of a nested transformation', () => {
    const schema = pipe(string(), anyOf([anyOf([toNumber(), email()]), url()]));
    expect(parse(schema, '123')).toBe(123);
  });

  test.each([{}, { abortEarly: true }, { abortPipeEarly: true }])(
    'should skip transforming alternatives after an issue with %o',
    async (config) => {
      const convert = vi.fn((value: string) => value.length);
      const action = anyOf([email(), anyOf([transform(convert), toNumber()])]);
      const expected = { typed: false, success: false, output: 'x' };
      expect(
        safeParse(pipe(string(), minLength(4), action), 'x', config)
      ).toMatchObject(expected);
      expect(
        await safeParseAsync(
          pipeAsync(string(), minLength(4), action),
          'x',
          config
        )
      ).toMatchObject(expected);
      expect(convert).not.toHaveBeenCalled();
    }
  );

  test('should collect later validation-only alternatives after an issue', () => {
    const schema = pipe(string(), minLength(4), anyOf([email(), url()]));
    const result = safeParse(schema, 'x');
    expect(result.typed).toBe(true);
    expect(result.issues?.map((issue) => issue.type)).toEqual([
      'min_length',
      'any_of',
    ]);
  });

  test('should keep the first partial output when all options fail', () => {
    const positive = pipe(string(), toNumber(), minValue(1));
    const option: GenericTransformation<
      string,
      number,
      InferIssue<typeof positive>
    > = {
      ...toNumber<string>(),
      type: 'positive_number',
      '~run'({ value }, config) {
        return positive['~run']({ value }, config);
      },
    };
    const schema = pipe(
      string(),
      anyOf([guard(isPixelString), option, minLength(2)])
    );
    const result = safeParse(schema, '0');
    expect(result).toMatchObject({
      typed: true,
      success: false,
      output: 0,
      issues: [
        {
          type: 'any_of',
          input: '0',
          issues: [
            { type: 'guard' },
            { type: 'min_value' },
            { type: 'min_length' },
          ],
        },
      ],
    });
  });

  test('should propagate exceptions without running later options', () => {
    const error = new Error('Option failed.');
    const fallback = vi.fn(() => true);
    const action = anyOf([
      check<string>(() => {
        throw error;
      }),
      check(fallback),
    ]);

    expect(() => action['~run']({ typed: true, value: 'foo' }, {})).toThrow(
      error
    );
    expect(fallback).not.toHaveBeenCalled();
  });
});

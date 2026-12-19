import { describe, expect, test, vi } from 'vitest';
import { parseAsync, pipeAsync, safeParseAsync } from '../../methods/index.ts';
import { string } from '../../schemas/index.ts';
import type {
  BaseIssue,
  GenericTransformationAsync,
  InferIssue,
} from '../../types/index.ts';
import {
  expectActionIssueAsync,
  expectNoActionIssueAsync,
} from '../../vitest/index.ts';
import {
  check,
  checkAsync,
  description,
  email,
  minLength,
  rawCheckAsync,
  toNumber,
  transformAsync,
  trim,
  url,
} from '../index.ts';
import { type AnyOfActionAsync, anyOfAsync } from './anyOfAsync.ts';

describe('anyOfAsync', () => {
  describe('should return action object', () => {
    const options = [email(), checkAsync<string>(() => false)] as const;
    type Options = typeof options;
    const baseAction: Omit<AnyOfActionAsync<Options, never>, 'message'> = {
      kind: 'validation',
      type: 'any_of',
      reference: anyOfAsync,
      expects: '(email | check)',
      options,
      async: true,
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const action: AnyOfActionAsync<Options, undefined> = {
        ...baseAction,
        message: undefined,
      };
      expect(anyOfAsync(options)).toStrictEqual(action);
      expect(anyOfAsync(options, undefined)).toStrictEqual(action);
    });

    test('with string message', () => {
      expect(anyOfAsync(options, 'message')).toStrictEqual({
        ...baseAction,
        message: 'message',
      } satisfies AnyOfActionAsync<Options, 'message'>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(anyOfAsync(options, message)).toStrictEqual({
        ...baseAction,
        message,
      } satisfies AnyOfActionAsync<Options, typeof message>);
    });
  });

  describe('should throw TypeError', () => {
    test('for invalid option count', () => {
      expect(() => anyOfAsync([] as never)).toThrow(TypeError);
      expect(() => anyOfAsync([email()] as never)).toThrow(TypeError);
    });

    test('for invalid options', () => {
      expect(() => anyOfAsync([email(), description('test')] as never)).toThrow(
        'The any of option at index 1 of type "description" must be a validation or transformation action.'
      );
    });
  });

  describe('should return dataset without issues', () => {
    test('for synchronous and asynchronous fallbacks', async () => {
      const action = anyOfAsync([
        email(),
        url(),
        checkAsync<string>(async (input) => input === 'user'),
      ]);
      await expectNoActionIssueAsync(action, ['https://example.com', 'user']);
    });

    test('after awaiting each preceding option exactly once', async () => {
      const started = Promise.withResolvers<string>();
      const pending = Promise.withResolvers<boolean>();
      const first = vi.fn((input: string) => {
        started.resolve(input);
        return pending.promise;
      });
      const convert = vi.fn((value: string) => Promise.resolve(value.length));
      const last = vi.fn(() => true);
      const action = anyOfAsync([
        checkAsync(first),
        transformAsync(convert),
        check(last),
      ]);

      const result = action['~run']({ typed: true, value: 'abc' }, {});
      await expect(started.promise).resolves.toBe('abc');
      expect(convert).not.toHaveBeenCalled();
      pending.resolve(false);

      await expect(result).resolves.toStrictEqual({ typed: true, value: 3 });
      expect(first).toHaveBeenCalledOnce();
      expect(convert).toHaveBeenCalledExactlyOnceWith('abc');
      expect(last).not.toHaveBeenCalled();
    });

    test('without an async lookup after a sync match', async () => {
      const lookup = vi.fn(() => Promise.resolve(false));
      const schema = pipeAsync(
        string(),
        anyOfAsync([email(), checkAsync(lookup)])
      );
      await expect(parseAsync(schema, 'a@example.com')).resolves.toBe(
        'a@example.com'
      );
      expect(lookup).not.toHaveBeenCalled();
    });
  });

  describe('should return dataset with issues', () => {
    test('with multiple issues from each option in order', async () => {
      let firstIssues: BaseIssue<unknown>[] | undefined;
      const first = rawCheckAsync<string>(({ dataset, addIssue }) => {
        addIssue({ message: 'first' });
        addIssue({ message: 'second' });
        firstIssues = dataset.issues;
      });
      const second = rawCheckAsync<string>(({ addIssue }) => {
        addIssue({ message: 'third' });
        addIssue({ message: 'fourth' });
      });
      const action = anyOfAsync([first, second], 'message');
      await expectActionIssueAsync(
        action,
        {
          kind: 'validation',
          type: 'any_of',
          expected: 'raw_check',
          message: 'message',
          issues: [
            expect.objectContaining({ message: 'first' }),
            expect.objectContaining({ message: 'second' }),
            expect.objectContaining({ message: 'third' }),
            expect.objectContaining({ message: 'fourth' }),
          ],
        },
        ['foo']
      );
      expect(firstIssues).toMatchObject([
        { message: 'first' },
        { message: 'second' },
      ]);
    });

    test.each([{ abortEarly: true }, { abortPipeEarly: true }])(
      'for all failures in order with the original input and %o',
      async (config) => {
        const matches = vi.fn(() => Promise.resolve(false));
        const schema = pipeAsync(
          string(),
          anyOfAsync([toNumber(), checkAsync(matches, 'unknown id')], (issue) =>
            issue.issues.map((child) => child.type).join(', ')
          )
        );
        const result = await safeParseAsync(schema, 'abc', config);
        expect(matches).toHaveBeenCalledExactlyOnceWith('abc');
        expect(result).toMatchObject({
          typed: true,
          success: false,
          output: 'abc',
          issues: [
            {
              type: 'any_of',
              input: 'abc',
              message: 'to_number, check',
              ...config,
              issues: [
                { type: 'to_number', ...config },
                { type: 'check', message: 'unknown id', ...config },
              ],
            },
          ],
        });
      }
    );

    test('for all untyped failures', async () => {
      const result = await safeParseAsync(
        pipeAsync(string(), anyOfAsync([toNumber(), toNumber()])),
        'abc'
      );
      expect(result).toMatchObject({
        typed: false,
        success: false,
        output: 'abc',
        issues: [
          {
            type: 'any_of',
            issues: [{ type: 'to_number' }, { type: 'to_number' }],
          },
        ],
      });
    });

    test('with the first partial output when all options fail', async () => {
      const trimmed = pipeAsync(string(), trim(), minLength(2));
      const option: GenericTransformationAsync<
        string,
        string,
        InferIssue<typeof trimmed>
      > = {
        ...trim(),
        type: 'trimmed_text',
        async: true,
        '~run'({ value }, config) {
          return trimmed['~run']({ value }, config);
        },
      };
      const schema = pipeAsync(string(), anyOfAsync([option, email()]));
      expect(await safeParseAsync(schema, ' x ')).toMatchObject({
        typed: true,
        success: false,
        output: 'x',
        issues: [
          {
            type: 'any_of',
            input: ' x ',
            issues: [
              { type: 'min_length', input: 'x' },
              { type: 'email', input: ' x ' },
            ],
          },
        ],
      });
    });
  });

  test.each([
    { valid: true, issues: [{ type: 'min_length' }] },
    {
      valid: false,
      issues: [
        { type: 'min_length' },
        { type: 'any_of', issues: [{ type: 'email' }, { type: 'check' }] },
      ],
    },
  ])(
    'should preserve earlier issues when the async check returns $valid',
    async ({ valid, issues }) => {
      const matches = vi.fn(() => Promise.resolve(valid));
      const schema = pipeAsync(
        string(),
        minLength(4),
        anyOfAsync([email(), checkAsync(matches)])
      );
      const result = await safeParseAsync(schema, 'x');
      expect(matches).toHaveBeenCalledExactlyOnceWith('x');
      expect(result).toMatchObject({
        typed: true,
        success: false,
        output: 'x',
        issues,
      });
    }
  );

  test('should skip the lookup when the input schema fails', async () => {
    const matches = vi.fn(() => Promise.resolve(true));
    const schema = pipeAsync(
      string(),
      anyOfAsync([checkAsync(matches), email()])
    );
    const result = await safeParseAsync(schema, null);
    expect(result).toMatchObject({
      typed: false,
      success: false,
      output: null,
      issues: [{ type: 'string' }],
    });
    expect(matches).not.toHaveBeenCalled();
  });

  test('should respect transformation boundaries inside nested async alternatives', async () => {
    const convert = vi.fn((value: string) => Promise.resolve(value.length));
    const schema = pipeAsync(
      string(),
      minLength(4),
      anyOfAsync([url(), anyOfAsync([email(), transformAsync(convert)])])
    );
    const result = await safeParseAsync(schema, 'x');
    expect(result).toMatchObject({
      typed: false,
      success: false,
      issues: [{ type: 'min_length' }],
    });
    expect(convert).not.toHaveBeenCalled();
  });

  test('should propagate a rejected promise without running later options', async () => {
    const error = new Error('lookup failed');
    const fallback = vi.fn(() => true);
    const schema = pipeAsync(
      string(),
      anyOfAsync([checkAsync(() => Promise.reject(error)), check(fallback)])
    );
    await expect(safeParseAsync(schema, 'abc')).rejects.toBe(error);
    expect(fallback).not.toHaveBeenCalled();
  });
});

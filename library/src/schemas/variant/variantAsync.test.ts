import { describe, expect, test } from 'vitest';
import {
  check,
  checkAsync,
  decimal,
  email,
  rawCheck,
  transform,
  transformAsync,
  url,
} from '../../actions/index.ts';
import {
  cacheAsync,
  fallback,
  fallbackAsync,
  message,
  pipe,
  pipeAsync,
} from '../../methods/index.ts';
import { EMAIL_REGEX } from '../../regex.ts';
import type {
  FailureDataset,
  InferIssue,
  InferOutput,
  PartialDataset,
} from '../../types/index.ts';
import { expectNoSchemaIssueAsync } from '../../vitest/index.ts';
import { bigint } from '../bigint/bigint.ts';
import { boolean } from '../boolean/index.ts';
import { exactOptional, exactOptionalAsync } from '../exactOptional/index.ts';
import { literal } from '../literal/literal.ts';
import { null_ } from '../null/null.ts';
import { nullish, nullishAsync } from '../nullish/index.ts';
import { number } from '../number/index.ts';
import { object, objectAsync } from '../object/index.ts';
import { optional, optionalAsync } from '../optional/index.ts';
import { strictObjectAsync } from '../strictObject/index.ts';
import { string } from '../string/index.ts';
import { variant } from './variant.ts';
import { variantAsync, type VariantSchemaAsync } from './variantAsync.ts';

describe('variantAsync', () => {
  describe('should return schema object', () => {
    const key = 'type' as const;
    type Key = typeof key;
    const options = [
      object({ type: literal('foo') }),
      strictObjectAsync({ type: literal('bar') }),
    ] as const;
    type Options = typeof options;
    const baseSchema: Omit<
      VariantSchemaAsync<Key, Options, never>,
      'message'
    > = {
      kind: 'schema',
      type: 'variant',
      reference: variantAsync,
      expects: 'Object',
      key,
      options,
      async: true,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: VariantSchemaAsync<Key, Options, undefined> = {
        ...baseSchema,
        message: undefined,
      };
      expect(variantAsync(key, options)).toStrictEqual(schema);
      expect(variantAsync(key, options, undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(variantAsync(key, options, 'message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies VariantSchemaAsync<Key, Options, 'message'>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(variantAsync(key, options, message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies VariantSchemaAsync<Key, Options, typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    test('for simple variants', async () => {
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo') }),
          object({ type: literal('bar') }),
          objectAsync({ type: null_() }),
        ]),
        [{ type: 'foo' }, { type: 'bar' }, { type: null }]
      );
    });

    test('for same discriminators', async () => {
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo'), other: string() }),
          object({ type: literal('foo'), other: number() }),
          objectAsync({ type: literal('foo'), other: boolean() }),
        ]),
        [
          { type: 'foo', other: 'hello' },
          { type: 'foo', other: 123 },
          { type: 'foo', other: true },
        ]
      );
    });

    test('for nested variants', async () => {
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo') }),
          variantAsync('type', [
            object({ type: literal('bar') }),
            objectAsync({ type: null_() }),
          ]),
        ]),
        [{ type: 'foo' }, { type: 'bar' }, { type: null }]
      );
    });

    test('for deeply nested variants', async () => {
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo') }),
          variantAsync('type', [
            object({ type: literal('bar') }),
            variantAsync('type', [object({ type: null_() })]),
          ]),
        ]),
        [{ type: 'foo' }, { type: 'bar' }, { type: null }]
      );
    });

    test('for optional discriminators', async () => {
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo') }),
          object({ type: exactOptional(literal('bar')) }),
          object({ type: literal('baz') }),
        ]),
        [{}, { type: 'bar' }]
      );
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo') }),
          objectAsync({ type: exactOptionalAsync(literal('bar')) }),
          object({ type: literal('baz') }),
        ]),
        [{}, { type: 'bar' }]
      );
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo') }),
          object({ type: optional(literal('bar')) }),
          object({ type: literal('baz') }),
        ]),
        [{}, { type: undefined }, { type: 'bar' }]
      );
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo') }),
          objectAsync({ type: optionalAsync(literal('bar')) }),
          object({ type: literal('baz') }),
        ]),
        [{}, { type: undefined }, { type: 'bar' }]
      );
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo') }),
          object({ type: nullish(literal('bar')) }),
          object({ type: literal('baz') }),
        ]),
        [{}, { type: null }, { type: undefined }, { type: 'bar' }]
      );
      await expectNoSchemaIssueAsync(
        variantAsync('type', [
          object({ type: literal('foo') }),
          objectAsync({ type: nullishAsync(literal('bar')) }),
          object({ type: literal('baz') }),
        ]),
        [{}, { type: null }, { type: undefined }, { type: 'bar' }]
      );
    });
  });

  describe('should return dataset with issues', () => {
    const baseInfo = {
      message: expect.any(String),
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test('for invalid base type', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo') }),
        objectAsync({ type: literal('bar') }),
      ]);
      expect(await schema['~run']({ value: 'foo' }, {})).toStrictEqual({
        typed: false,
        value: 'foo',
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: 'foo',
            expected: 'Object',
            received: '"foo"',
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for empty options', async () => {
      const schema = variantAsync('type', []);
      const input = { type: 'foo' };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: input.type,
            expected: 'never',
            received: `"${input.type}"`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'type',
                value: input.type,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for missing discriminator', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo') }),
        objectAsync({ type: literal('bar') }),
      ]);
      const input = { other: 123 };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: undefined,
            expected: '("foo" | "bar")',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'type',
                value: undefined,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for invalid discriminator', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo') }),
        objectAsync({ type: literal('bar') }),
      ]);
      const input = { type: 'baz' };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: input.type,
            expected: '("foo" | "bar")',
            received: `"${input.type}"`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'type',
                value: input.type,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for nested missing discriminator', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo') }),
        variantAsync('other', [
          object({ type: literal('bar'), other: string() }),
          object({ type: literal('bar'), other: boolean() }),
          object({ type: literal('baz'), other: number() }),
        ]),
      ]);
      const input = { type: 'bar' };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: undefined,
            expected: '(string | boolean)',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'other',
                value: undefined,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for nested invalid discriminator', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo') }),
        variantAsync('other', [
          object({ type: literal('bar'), other: string() }),
          object({ type: literal('bar'), other: boolean() }),
          object({ type: literal('baz'), other: number() }),
        ]),
      ]);
      const input = { type: 'bar', other: 123 };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: input.other,
            expected: '(string | boolean)',
            received: `${input.other}`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'other',
                value: input.other,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for first missing invalid discriminator', async () => {
      const schema = variantAsync('type', [
        variantAsync('subType1', [
          object({
            type: literal('foo'),
            subType1: literal('foo-1'),
            other1: string(),
          }),
          object({
            type: literal('bar'),
            subType1: literal('bar-1'),
            other2: string(),
          }),
        ]),
        variantAsync('subType2', [
          object({
            type: literal('foo'),
            subType2: literal('foo-2'),
            other3: string(),
          }),
          object({
            type: literal('bar'),
            subType2: literal('bar-2'),
            other4: string(),
          }),
        ]),
      ]);
      const input = {};
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: undefined,
            expected: '("foo" | "bar")',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'type',
                value: undefined,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for first nested missing discriminator', async () => {
      const schema = variantAsync('type', [
        variantAsync('subType1', [
          object({
            type: literal('foo'),
            subType1: literal('foo-1'),
            other1: string(),
          }),
          object({
            type: literal('bar'),
            subType1: literal('bar-1'),
            other2: string(),
          }),
        ]),
        variantAsync('subType2', [
          object({
            type: literal('foo'),
            subType2: literal('foo-2'),
            other3: string(),
          }),
          object({
            type: literal('bar'),
            subType2: literal('bar-2'),
            other4: string(),
          }),
        ]),
      ]);
      const input = { type: 'bar' };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: undefined,
            expected: '"bar-1"',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'subType1',
                value: undefined,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for first nested invalid discriminator', async () => {
      const schema = variantAsync('type', [
        variantAsync('subType1', [
          object({
            type: literal('foo'),
            subType1: literal('foo-1'),
            other1: string(),
          }),
          object({
            type: literal('bar'),
            subType1: literal('bar-1'),
            other2: string(),
          }),
        ]),
        variantAsync('subType2', [
          object({
            type: literal('foo'),
            subType2: literal('foo-2'),
            other3: string(),
          }),
          object({
            type: literal('bar'),
            subType2: literal('bar-2'),
            other4: string(),
          }),
        ]),
      ]);
      const input = { type: 'bar', subType2: 'baz-2' };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: input.subType2,
            expected: '"bar-2"',
            received: `"${input.subType2}"`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'subType2',
                value: input.subType2,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for first nested invalid discriminator', async () => {
      const schema = variantAsync('type', [
        variantAsync('subType1', [
          object({
            type: literal('foo'),
            subType1: literal('foo-1'),
            other1: string(),
          }),
          object({
            type: literal('bar'),
            subType1: literal('bar-1'),
            other2: string(),
          }),
        ]),
        variantAsync('subType2', [
          object({
            type: literal('foo'),
            subType2: literal('foo-2'),
            other3: string(),
          }),
          object({
            type: literal('bar'),
            subType2: literal('bar-2'),
            other4: string(),
          }),
        ]),
      ]);
      const input = { type: 'bar', subType1: 'invalid', subType2: 'invalid' };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: input.subType1,
            expected: '"bar-1"',
            received: `"${input.subType1}"`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'subType1',
                value: input.subType1,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for first nested invalid discriminator', async () => {
      const schema = variantAsync('type', [
        variantAsync('subType1', [
          variantAsync('subType2', [
            object({
              type: literal('foo'),
              subType1: literal('foo-1'),
              subType2: literal('foo-2'),
              other1: string(),
            }),
            object({
              type: literal('bar'),
              subType1: literal('bar-1'),
              subType2: literal('bar-2'),
              other2: string(),
            }),
          ]),
        ]),
        variantAsync('subType2', [
          object({
            type: literal('foo'),
            subType2: literal('foz-2'),
            other3: string(),
          }),
          object({
            type: literal('bar'),
            subType2: literal('baz-2'),
            other4: string(),
          }),
        ]),
      ]);
      const input = { type: 'bar', subType1: 'bar-1', subType2: 'invalid' };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: input.subType2,
            expected: '("bar-2" | "baz-2")',
            received: `"${input.subType2}"`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'subType2',
                value: input.subType2,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for first nested invalid discriminator', async () => {
      const schema = variantAsync('type', [
        variantAsync('subType2', [
          object({
            type: literal('foo'),
            subType2: literal('foz-2'),
            other3: string(),
          }),
          object({
            type: literal('bar'),
            subType2: literal('baz-2'),
            other4: string(),
          }),
        ]),
        variantAsync('subType1', [
          variantAsync('subType2', [
            object({
              type: literal('foo'),
              subType1: literal('foo-1'),
              subType2: literal('foo-2'),
              other1: string(),
            }),
            object({
              type: literal('bar'),
              subType1: literal('bar-1'),
              subType2: literal('bar-2'),
              other2: string(),
            }),
          ]),
        ]),
      ]);
      const input = { type: 'bar', subType1: 'bar-1', subType2: 'invalid' };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: input.subType2,
            expected: '("baz-2" | "bar-2")',
            received: `"${input.subType2}"`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'subType2',
                value: input.subType2,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for first nested invalid discriminator', async () => {
      const schema = variantAsync('type', [
        variantAsync('subType1', [
          object({
            type: literal('foo'),
            subType1: literal('foo-1'),
            other1: string(),
          }),
          object({
            type: literal('bar'),
            subType1: literal('bar-1'),
            other2: string(),
          }),
          variantAsync('subType2', [
            object({
              type: literal('bar'),
              subType1: literal('baz-1'),
              subType2: literal('baz-2'),
              other5: string(),
            }),
          ]),
        ]),
        variantAsync('subType2', [
          object({
            type: literal('foo'),
            subType2: literal('foo-2'),
            other3: string(),
          }),
          object({
            type: literal('bar'),
            subType2: literal('bar-2'),
            other4: string(),
          }),
        ]),
      ]);
      const input = { type: 'bar', subType2: 'baz-2' };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'variant',
            input: input.subType2,
            expected: '"bar-2"',
            received: `"${input.subType2}"`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'subType2',
                value: input.subType2,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for untyped object', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo'), other: bigint() }),
        object({ type: literal('bar'), other: string() }),
        objectAsync({ type: literal('baz'), other: number() }),
      ]);
      const input = { type: 'bar', other: null };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'string',
            input: input.other,
            expected: 'string',
            received: `${input.other}`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'other',
                value: input.other,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for nested untyped object', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo') }),
        variantAsync('type', [
          object({ type: literal('bar'), other: string() }),
          objectAsync({ type: literal('baz'), other: number() }),
        ]),
      ]);
      const input = { type: 'bar', other: null };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'string',
            input: input.other,
            expected: 'string',
            received: `${input.other}`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'other',
                value: input.other,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for multiple untyped objects', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo'), other: bigint() }),
        object({ type: literal('bar'), other: string() }),
        object({ type: literal('bar'), other: number() }),
        objectAsync({ type: literal('bar'), other: boolean() }),
      ]);
      const input = { type: 'bar', other: null };
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'string',
            input: input.other,
            expected: 'string',
            received: `${input.other}`,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'other',
                value: input.other,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for typed objects', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo'), other: number() }),
        object({ type: literal('bar'), other: pipe(string(), email()) }),
        objectAsync({ type: literal('baz'), other: boolean() }),
      ]);
      type Schema = typeof schema;
      const input = { type: 'bar', other: 'hello' } as const;
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: true,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'validation',
            type: 'email',
            input: input.other,
            expected: null,
            received: `"${input.other}"`,
            requirement: EMAIL_REGEX,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'other',
                value: input.other,
              },
            ],
          },
        ],
      } satisfies PartialDataset<InferOutput<Schema>, InferIssue<Schema>>);
    });

    test('for nested typed objects', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo'), other: number() }),
        variantAsync('type', [
          object({ type: literal('bar'), other: pipe(string(), email()) }),
          objectAsync({ type: literal('baz'), other: boolean() }),
        ]),
      ]);
      type Schema = typeof schema;
      const input = { type: 'bar', other: 'hello' } as const;
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: true,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'validation',
            type: 'email',
            input: input.other,
            expected: null,
            received: `"${input.other}"`,
            requirement: EMAIL_REGEX,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'other',
                value: input.other,
              },
            ],
          },
        ],
      } satisfies PartialDataset<InferOutput<Schema>, InferIssue<Schema>>);
    });

    test('for multiple typed objects', async () => {
      const schema = variantAsync('type', [
        object({ type: literal('foo'), other: number() }),
        object({ type: literal('foo'), other: pipe(string(), email()) }),
        object({ type: literal('foo'), other: pipe(string(), url()) }),
        object({ type: literal('foo'), other: pipe(string(), decimal()) }),
        objectAsync({ type: literal('foo'), other: boolean() }),
      ]);
      type Schema = typeof schema;
      const input = { type: 'foo', other: 'hello' } as const;
      expect(await schema['~run']({ value: input }, {})).toStrictEqual({
        typed: true,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'validation',
            type: 'email',
            input: input.other,
            expected: null,
            received: `"${input.other}"`,
            requirement: EMAIL_REGEX,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'other',
                value: input.other,
              },
            ],
          },
        ],
      } satisfies PartialDataset<InferOutput<Schema>, InferIssue<Schema>>);
    });
  });

  describe('should run wrapped nested variants', () => {
    const inner = variantAsync('kind', [
      object({ type: literal('x'), kind: literal('a'), value: string() }),
      object({ type: literal('x'), kind: literal('b'), value: number() }),
    ]);
    const other = object({ type: literal('y'), flag: boolean() });
    const forbidden = { type: 'x', kind: 'a', value: 'forbidden' };
    const allowed = { type: 'x', kind: 'a', value: 'ok' } as const;

    test('for pipeAsync with checkAsync and transformAsync', async () => {
      const schema = variantAsync('type', [
        pipeAsync(
          inner,
          checkAsync(async (input) => input.value !== 'forbidden', 'forbidden'),
          transformAsync(async (input) => ({ ...input, normalized: true }))
        ),
        other,
      ]);
      expect(await schema['~run']({ value: forbidden }, {})).toMatchObject({
        typed: false,
        issues: [{ type: 'check', message: 'forbidden' }],
      });
      expect(await schema['~run']({ value: allowed }, {})).toMatchObject({
        typed: true,
        value: { ...allowed, normalized: true },
      });
      expect(
        await schema['~run']({ value: { type: 'y', flag: true } }, {})
      ).toMatchObject({ typed: true, value: { type: 'y', flag: true } });
    });

    test('for pipe on a nested sync variant', async () => {
      const schema = variantAsync('type', [
        pipe(
          variant('kind', [
            object({ type: literal('x'), kind: literal('a') }),
            object({ type: literal('x'), kind: literal('b') }),
          ]),
          transform((input) => ({ ...input, normalized: true }))
        ),
        other,
      ]);
      expect(
        await schema['~run']({ value: { type: 'x', kind: 'b' } }, {})
      ).toMatchObject({
        typed: true,
        value: { type: 'x', kind: 'b', normalized: true },
      });
    });

    test('for fallback', async () => {
      const schema = variantAsync('type', [
        fallbackAsync(inner, { ...allowed }),
        other,
      ]);
      expect(
        await schema['~run']({ value: { type: 'x', kind: 'a', value: 1 } }, {})
      ).toMatchObject({ typed: true, value: allowed });
      expect(
        await schema['~run']({ value: { type: 'x', kind: 'c' } }, {})
      ).toMatchObject({ typed: true, value: allowed });
    });

    test('for message', async () => {
      const schema = variantAsync('type', [message(inner, 'custom'), other]);
      expect(
        await schema['~run']({ value: { type: 'x', kind: 'a', value: 1 } }, {})
      ).toMatchObject({ issues: [{ message: 'custom' }] });
      expect(
        await schema['~run']({ value: { type: 'x', kind: 'c' } }, {})
      ).toMatchObject({ issues: [{ message: 'custom' }] });
    });

    test('for cacheAsync with and without outer discriminators', async () => {
      // Hint: Both options match the inner discriminator and only the second
      // one matches the outer discriminator without issues
      const cached = cacheAsync(
        variantAsync('kind', [
          object({
            type: pipe(
              string(),
              check((input) => input === 'y')
            ),
            kind: literal('a'),
          }),
          object({ type: literal('x'), kind: literal('a') }),
        ])
      );
      const schema = variantAsync('type', [cached]);
      const input = { type: 'x', kind: 'a' };
      const failure = { issues: [{ type: 'check' }] };
      const success = { typed: true, value: input, issues: undefined };
      expect(await cached['~run']({ value: input }, {})).toMatchObject(failure);
      expect(await schema['~run']({ value: input }, {})).toStrictEqual(success);

      // Even if the output with outer discriminators is cached first
      cached.cache.clear();
      expect(await schema['~run']({ value: input }, {})).toStrictEqual(success);
      expect(await cached['~run']({ value: input }, {})).toMatchObject(failure);
    });

    test('for cacheAsync shared by different outer discriminators', async () => {
      let count = 0;
      const cached = cacheAsync(
        pipeAsync(
          variantAsync('kind', [
            object({
              type: pipe(
                string(),
                check((input) => input === 'y')
              ),
              mode: literal('m'),
              kind: literal('a'),
            }),
            object({
              type: literal('x'),
              mode: literal('m'),
              kind: literal('a'),
            }),
          ]),
          rawCheck(() => {
            count++;
          })
        )
      );
      const schema1 = variantAsync('mode', [cached]);
      const schema2 = variantAsync('type', [cached]);
      const input = { type: 'x', mode: 'm', kind: 'a' };
      const failure = { issues: [{ type: 'check' }] };
      const success = { typed: true, value: input, issues: undefined };
      expect(await schema1['~run']({ value: input }, {})).toMatchObject(
        failure
      );
      expect(await schema2['~run']({ value: input }, {})).toStrictEqual(
        success
      );
      expect(count).toBe(2);

      // Each output is still cached
      expect(await schema1['~run']({ value: input }, {})).toMatchObject(
        failure
      );
      expect(await schema2['~run']({ value: input }, {})).toStrictEqual(
        success
      );
      expect(count).toBe(2);
    });

    test('for cacheAsync with active runs of different outer discriminators', async () => {
      let count = 0;
      const cached = cacheAsync(
        pipeAsync(
          variantAsync('kind', [
            object({
              type: pipe(
                string(),
                check((input) => input === 'y')
              ),
              mode: literal('m'),
              kind: literal('a'),
            }),
            object({
              type: literal('x'),
              mode: literal('m'),
              kind: literal('a'),
            }),
          ]),
          rawCheck(() => {
            count++;
          })
        )
      );
      const schema1 = variantAsync('mode', [cached]);
      const schema2 = variantAsync('type', [cached]);
      const input = { type: 'x', mode: 'm', kind: 'a' };
      const failure = { issues: [{ type: 'check' }] };
      const success = { typed: true, value: input, issues: undefined };
      const datasets = await Promise.all([
        cached['~run']({ value: input }, {}),
        schema1['~run']({ value: input }, {}),
        schema2['~run']({ value: input }, {}),
        schema2['~run']({ value: input }, {}),
      ]);
      expect(datasets[0]).toMatchObject(failure);
      expect(datasets[1]).toMatchObject(failure);
      expect(datasets[2]).toStrictEqual(success);
      expect(datasets[3]).toStrictEqual(success);
      expect(count).toBe(3);
    });

    test('and run each wrapper only once', async () => {
      let count = 0;
      const wrapper = pipeAsync(
        inner,
        checkAsync(async () => {
          count++;
          return false;
        }, 'failure')
      );
      expect(
        await variantAsync('type', [wrapper, other])['~run'](
          { value: allowed },
          {}
        )
      ).toMatchObject({ issues: [{ type: 'check', message: 'failure' }] });
      expect(count).toBe(1);

      // Even if another matching option is located in between
      count = 0;
      expect(
        await variantAsync('type', [
          wrapper,
          object({ type: literal('x'), flag: boolean() }),
          wrapper,
        ])['~run']({ value: allowed }, {})
      ).toMatchObject({ issues: [{ type: 'check', message: 'failure' }] });
      expect(count).toBe(1);
    });

    test('and run each wrapper once per set of outer discriminators', async () => {
      let count = 0;
      const wrapper = pipeAsync(
        variantAsync('kind', [
          // Hint: Only matches the outer discriminators `type` and `left`
          object({
            type: literal('x'),
            left: optional(string()),
            right: literal('other'),
            kind: literal('a'),
          }),
          // Hint: Only matches the outer discriminators `type` and `right`
          object({
            type: literal('x'),
            left: fallback(string(), 'default'),
            right: literal('foo'),
            kind: literal('a'),
          }),
        ]),
        rawCheck(() => {
          count++;
        })
      );
      const input = { type: 'x', right: 'foo', kind: 'a' };
      expect(
        await variantAsync('type', [
          variantAsync('left', [wrapper]),
          variantAsync('right', [wrapper]),
        ])['~run']({ value: input }, {})
      ).toStrictEqual({ typed: true, value: { ...input, left: 'default' } });
      expect(count).toBe(2);

      // But not again for the same outer discriminators
      count = 0;
      expect(
        await variantAsync('type', [
          variantAsync('left', [wrapper]),
          variantAsync('left', [wrapper]),
        ])['~run']({ value: input }, {})
      ).toMatchObject({ typed: false, issues: [{ expected: '"other"' }] });
      expect(count).toBe(1);

      // Even if their order is different
      count = 0;
      expect(
        await variantAsync('type', [
          variantAsync('left', [variantAsync('kind', [wrapper])]),
          variantAsync('kind', [variantAsync('left', [wrapper])]),
        ])['~run']({ value: input }, {})
      ).toMatchObject({ typed: false, issues: [{ expected: '"other"' }] });
      expect(count).toBe(1);
    });

    test('and only select options that match the outer discriminator', async () => {
      // Hint: Both options match the inner discriminator and only the second
      // one matches the outer discriminator without issues
      const schema = variantAsync('type', [
        pipeAsync(
          variantAsync('kind', [
            object({
              type: pipe(
                string(),
                check((input) => input === 'y')
              ),
              kind: literal('a'),
            }),
            object({ type: literal('x'), kind: literal('a') }),
          ]),
          transformAsync(async (input) => ({ ...input, normalized: true }))
        ),
      ]);
      expect(
        await schema['~run']({ value: { type: 'x', kind: 'a' } }, {})
      ).toStrictEqual({
        typed: true,
        value: { type: 'x', kind: 'a', normalized: true },
      });
    });

    test('and only return issues of options that match the outer discriminator', async () => {
      const schema = variantAsync('type', [
        pipeAsync(
          variantAsync('kind', [
            object({ type: literal('x'), kind: literal('a'), foo: string() }),
            object({ type: literal('y'), kind: literal('a'), bar: number() }),
          ]),
          transformAsync(async (input) => input)
        ),
      ]);
      const { issues } = await schema['~run'](
        { value: { type: 'y', kind: 'a', bar: 'invalid' } },
        {}
      );
      expect(issues).toHaveLength(1);
      expect(issues).toMatchObject([
        { type: 'number', path: [{ key: 'bar' }] },
      ]);
    });

    test('and keep checking the outer discriminator', async () => {
      const schema = variantAsync('type', [
        pipeAsync(
          inner,
          transformAsync(async (input) => ({ ...input, normalized: true }))
        ),
        other,
      ]);
      expect(
        await schema['~run'](
          { value: { type: 'z', kind: 'a', value: 'ok' } },
          {}
        )
      ).toMatchObject({
        typed: false,
        issues: [{ expected: '("x" | "y")', received: '"z"' }],
      });
    });
  });
});

import { describe, expect, test } from 'vitest';
import {
  check,
  decimal,
  email,
  rawCheck,
  transform,
  url,
} from '../../actions/index.ts';
import { cache, config, fallback, message, pipe } from '../../methods/index.ts';
import { EMAIL_REGEX } from '../../regex.ts';
import type {
  FailureDataset,
  InferIssue,
  InferOutput,
  PartialDataset,
} from '../../types/index.ts';
import { expectNoSchemaIssue } from '../../vitest/index.ts';
import { bigint } from '../bigint/bigint.ts';
import { boolean } from '../boolean/index.ts';
import { exactOptional } from '../exactOptional/index.ts';
import { literal } from '../literal/literal.ts';
import { null_ } from '../null/null.ts';
import { nullish } from '../nullish/index.ts';
import { number } from '../number/index.ts';
import { object } from '../object/index.ts';
import { optional } from '../optional/index.ts';
import { strictObject } from '../strictObject/index.ts';
import { string } from '../string/index.ts';
import { variant, type VariantSchema } from './variant.ts';

describe('variant', () => {
  describe('should return schema object', () => {
    const key = 'type' as const;
    type Key = typeof key;
    const options = [
      object({ type: literal('foo') }),
      strictObject({ type: literal('bar') }),
    ] as const;
    type Options = typeof options;
    const baseSchema: Omit<VariantSchema<Key, Options, never>, 'message'> = {
      kind: 'schema',
      type: 'variant',
      reference: variant,
      expects: 'Object',
      key,
      options,
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: VariantSchema<Key, Options, undefined> = {
        ...baseSchema,
        message: undefined,
      };
      expect(variant(key, options)).toStrictEqual(schema);
      expect(variant(key, options, undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(variant(key, options, 'message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies VariantSchema<Key, Options, 'message'>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(variant(key, options, message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies VariantSchema<Key, Options, typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    test('for simple variants', () => {
      expectNoSchemaIssue(
        variant('type', [
          object({ type: literal('foo') }),
          object({ type: literal('bar') }),
          object({ type: null_() }),
        ]),
        [{ type: 'foo' }, { type: 'bar' }, { type: null }]
      );
    });

    test('for same discriminators', () => {
      expectNoSchemaIssue(
        variant('type', [
          object({ type: literal('foo'), other: string() }),
          object({ type: literal('foo'), other: number() }),
          object({ type: literal('foo'), other: boolean() }),
        ]),
        [
          { type: 'foo', other: 'hello' },
          { type: 'foo', other: 123 },
          { type: 'foo', other: true },
        ]
      );
    });

    test('for nested variants', () => {
      expectNoSchemaIssue(
        variant('type', [
          object({ type: literal('foo') }),
          variant('type', [
            object({ type: literal('bar') }),
            object({ type: null_() }),
          ]),
        ]),
        [{ type: 'foo' }, { type: 'bar' }, { type: null }]
      );
    });

    test('for deeply nested variants', () => {
      expectNoSchemaIssue(
        variant('type', [
          object({ type: literal('foo') }),
          variant('type', [
            object({ type: literal('bar') }),
            variant('type', [object({ type: null_() })]),
          ]),
        ]),
        [{ type: 'foo' }, { type: 'bar' }, { type: null }]
      );
    });

    test('for optional discriminators', () => {
      expectNoSchemaIssue(
        variant('type', [
          object({ type: literal('foo') }),
          object({ type: exactOptional(literal('bar')) }),
          object({ type: literal('baz') }),
        ]),
        [{}, { type: 'bar' }]
      );
      expectNoSchemaIssue(
        variant('type', [
          object({ type: literal('foo') }),
          object({ type: optional(literal('bar')) }),
          object({ type: literal('baz') }),
        ]),
        [{}, { type: undefined }, { type: 'bar' }]
      );
      expectNoSchemaIssue(
        variant('type', [
          object({ type: literal('foo') }),
          object({ type: nullish(literal('bar')) }),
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

    test('for invalid base type', () => {
      const schema = variant('type', [
        object({ type: literal('foo') }),
        object({ type: literal('bar') }),
      ]);
      expect(schema['~run']({ value: 'foo' }, {})).toStrictEqual({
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

    test('for empty options', () => {
      const schema = variant('type', []);
      const input = { type: 'foo' };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for missing discriminator', () => {
      const schema = variant('type', [
        object({ type: literal('foo') }),
        object({ type: literal('bar') }),
      ]);
      const input = { other: 123 };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for invalid discriminator', () => {
      const schema = variant('type', [
        object({ type: literal('foo') }),
        object({ type: literal('bar') }),
      ]);
      const input = { type: 'baz' };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for nested missing discriminator', () => {
      const schema = variant('type', [
        object({ type: literal('foo') }),
        variant('other', [
          object({ type: literal('bar'), other: string() }),
          object({ type: literal('bar'), other: boolean() }),
          object({ type: literal('baz'), other: number() }),
        ]),
      ]);
      const input = { type: 'bar' };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for nested invalid discriminator', () => {
      const schema = variant('type', [
        object({ type: literal('foo') }),
        variant('other', [
          object({ type: literal('bar'), other: string() }),
          object({ type: literal('bar'), other: boolean() }),
          object({ type: literal('baz'), other: number() }),
        ]),
      ]);
      const input = { type: 'bar', other: 123 };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for first missing invalid discriminator', () => {
      const schema = variant('type', [
        variant('subType1', [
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
        variant('subType2', [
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
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for first nested missing discriminator', () => {
      const schema = variant('type', [
        variant('subType1', [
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
        variant('subType2', [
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
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for first nested invalid discriminator', () => {
      const schema = variant('type', [
        variant('subType1', [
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
        variant('subType2', [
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
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for first nested invalid discriminator', () => {
      const schema = variant('type', [
        variant('subType1', [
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
        variant('subType2', [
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
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for first nested invalid discriminator', () => {
      const schema = variant('type', [
        variant('subType1', [
          variant('subType2', [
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
        variant('subType2', [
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
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for first nested invalid discriminator', () => {
      const schema = variant('type', [
        variant('subType2', [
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
        variant('subType1', [
          variant('subType2', [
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
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for first nested invalid discriminator', () => {
      const schema = variant('type', [
        variant('subType1', [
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
          variant('subType2', [
            object({
              type: literal('bar'),
              subType1: literal('baz-1'),
              subType2: literal('baz-2'),
              other5: string(),
            }),
          ]),
        ]),
        variant('subType2', [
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
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for untyped object', () => {
      const schema = variant('type', [
        object({ type: literal('foo'), other: bigint() }),
        object({ type: literal('bar'), other: string() }),
        object({ type: literal('baz'), other: number() }),
      ]);
      const input = { type: 'bar', other: null };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for nested untyped object', () => {
      const schema = variant('type', [
        object({ type: literal('foo') }),
        variant('type', [
          object({ type: literal('bar'), other: string() }),
          object({ type: literal('baz'), other: number() }),
        ]),
      ]);
      const input = { type: 'bar', other: null };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for multiple untyped objects', () => {
      const schema = variant('type', [
        object({ type: literal('foo'), other: bigint() }),
        object({ type: literal('bar'), other: string() }),
        object({ type: literal('bar'), other: number() }),
        object({ type: literal('bar'), other: boolean() }),
      ]);
      const input = { type: 'bar', other: null };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for typed objects', () => {
      const schema = variant('type', [
        object({ type: literal('foo'), other: number() }),
        object({ type: literal('bar'), other: pipe(string(), email()) }),
        object({ type: literal('baz'), other: boolean() }),
      ]);
      type Schema = typeof schema;
      const input = { type: 'bar', other: 'hello' } as const;
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for nested typed objects', () => {
      const schema = variant('type', [
        object({ type: literal('foo'), other: number() }),
        variant('type', [
          object({ type: literal('bar'), other: pipe(string(), email()) }),
          object({ type: literal('baz'), other: boolean() }),
        ]),
      ]);
      type Schema = typeof schema;
      const input = { type: 'bar', other: 'hello' } as const;
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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

    test('for multiple typed objects', () => {
      const schema = variant('type', [
        object({ type: literal('foo'), other: number() }),
        object({ type: literal('foo'), other: pipe(string(), email()) }),
        object({ type: literal('foo'), other: pipe(string(), url()) }),
        object({ type: literal('foo'), other: pipe(string(), decimal()) }),
        object({ type: literal('foo'), other: boolean() }),
      ]);
      type Schema = typeof schema;
      const input = { type: 'foo', other: 'hello' } as const;
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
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
    const inner = variant('kind', [
      object({ type: literal('x'), kind: literal('a'), value: string() }),
      object({ type: literal('x'), kind: literal('b'), value: number() }),
    ]);
    const other = object({ type: literal('y'), flag: boolean() });
    const forbidden = { type: 'x', kind: 'a', value: 'forbidden' };
    const allowed = { type: 'x', kind: 'a', value: 'ok' } as const;

    test('for pipe with check and transform', () => {
      const schema = variant('type', [
        pipe(
          inner,
          check((input) => input.value !== 'forbidden', 'forbidden'),
          transform((input) => ({ ...input, normalized: true }))
        ),
        other,
      ]);
      expect(schema['~run']({ value: forbidden }, {})).toMatchObject({
        typed: false,
        issues: [{ type: 'check', message: 'forbidden' }],
      });
      expect(schema['~run']({ value: allowed }, {})).toStrictEqual({
        typed: true,
        value: { ...allowed, normalized: true },
      });
      expect(
        schema['~run']({ value: { type: 'y', flag: true } }, {})
      ).toStrictEqual({
        typed: true,
        value: { type: 'y', flag: true },
      });
    });

    test('for pipe in a deeper nested variant', () => {
      const schema = variant('type', [
        variant('type', [
          pipe(
            inner,
            transform((input) => ({ ...input, normalized: true }))
          ),
        ]),
        other,
      ]);
      expect(schema['~run']({ value: allowed }, {})).toStrictEqual({
        typed: true,
        value: { ...allowed, normalized: true },
      });
    });

    test('for fallback', () => {
      const schema = variant('type', [fallback(inner, { ...allowed }), other]);
      expect(
        schema['~run']({ value: { type: 'x', kind: 'a', value: 1 } }, {})
      ).toStrictEqual({
        typed: true,
        value: allowed,
      });
      expect(
        schema['~run']({ value: { type: 'x', kind: 'c' } }, {})
      ).toStrictEqual({
        typed: true,
        value: allowed,
      });
    });

    test('for message', () => {
      const schema = variant('type', [message(inner, 'custom'), other]);
      expect(
        schema['~run']({ value: { type: 'x', kind: 'a', value: 1 } }, {})
      ).toMatchObject({ issues: [{ message: 'custom' }] });
      expect(
        schema['~run']({ value: { type: 'x', kind: 'c' } }, {})
      ).toMatchObject({ issues: [{ message: 'custom' }] });
    });

    test('for config', () => {
      const schema = variant('type', [
        config(inner, { message: 'custom' }),
        other,
      ]);
      expect(
        schema['~run']({ value: { type: 'x', kind: 'a', value: 1 } }, {})
      ).toMatchObject({ issues: [{ message: 'custom' }] });
    });

    test('for cache', () => {
      const schema = variant('type', [
        cache(
          pipe(
            inner,
            transform((input) => ({ ...input, normalized: true }))
          )
        ),
        other,
      ]);
      expect(schema['~run']({ value: allowed }, {})).toMatchObject({
        typed: true,
        value: { ...allowed, normalized: true },
      });
    });

    test('for cache with and without outer discriminators', () => {
      // Hint: Both options match the inner discriminator and only the second
      // one matches the outer discriminator without issues
      const cached = cache(
        variant('kind', [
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
      const schema = variant('type', [cached]);
      const input = { type: 'x', kind: 'a' };
      const failure = { issues: [{ type: 'check' }] };
      const success = { typed: true, value: input, issues: undefined };
      expect(cached['~run']({ value: input }, {})).toMatchObject(failure);
      expect(schema['~run']({ value: input }, {})).toStrictEqual(success);

      // Even if the output with outer discriminators is cached first
      cached.cache.clear();
      expect(schema['~run']({ value: input }, {})).toStrictEqual(success);
      expect(cached['~run']({ value: input }, {})).toMatchObject(failure);
    });

    test('for cache shared by different outer discriminators', () => {
      let count = 0;
      const cached = cache(
        pipe(
          variant('kind', [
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
      const schema1 = variant('mode', [cached]);
      const schema2 = variant('type', [cached]);
      const input = { type: 'x', mode: 'm', kind: 'a' };
      const failure = { issues: [{ type: 'check' }] };
      const success = { typed: true, value: input, issues: undefined };
      expect(schema1['~run']({ value: input }, {})).toMatchObject(failure);
      expect(schema2['~run']({ value: input }, {})).toStrictEqual(success);
      expect(count).toBe(2);

      // Each output is still cached
      expect(schema1['~run']({ value: input }, {})).toMatchObject(failure);
      expect(schema2['~run']({ value: input }, {})).toStrictEqual(success);
      expect(count).toBe(2);
    });

    test('and run each wrapper only once', () => {
      let count = 0;
      const wrapper = pipe(
        inner,
        check(() => {
          count++;
          return false;
        }, 'failure')
      );
      expect(
        variant('type', [wrapper, other])['~run']({ value: allowed }, {})
      ).toMatchObject({ issues: [{ type: 'check', message: 'failure' }] });
      expect(count).toBe(1);

      // Even if another matching option is located in between
      count = 0;
      expect(
        variant('type', [
          wrapper,
          object({ type: literal('x'), flag: boolean() }),
          wrapper,
        ])['~run']({ value: allowed }, {})
      ).toMatchObject({ issues: [{ type: 'check', message: 'failure' }] });
      expect(count).toBe(1);
    });

    test('and run each wrapper once per set of outer discriminators', () => {
      let count = 0;
      const wrapper = pipe(
        variant('kind', [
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
        variant('type', [
          variant('left', [wrapper]),
          variant('right', [wrapper]),
        ])['~run']({ value: input }, {})
      ).toStrictEqual({ typed: true, value: { ...input, left: 'default' } });
      expect(count).toBe(2);

      // But not again for the same outer discriminators
      count = 0;
      expect(
        variant('type', [
          variant('left', [wrapper]),
          variant('left', [wrapper]),
        ])['~run']({ value: input }, {})
      ).toMatchObject({ typed: false, issues: [{ expected: '"other"' }] });
      expect(count).toBe(1);

      // Even if their order is different
      count = 0;
      expect(
        variant('type', [
          variant('left', [variant('kind', [wrapper])]),
          variant('kind', [variant('left', [wrapper])]),
        ])['~run']({ value: input }, {})
      ).toMatchObject({ typed: false, issues: [{ expected: '"other"' }] });
      expect(count).toBe(1);
    });

    test('and only select options that match the outer discriminator', () => {
      // Hint: Both options match the inner discriminator and only the second
      // one matches the outer discriminator without issues
      const schema = variant('type', [
        pipe(
          variant('kind', [
            object({
              type: pipe(
                string(),
                check((input) => input === 'y')
              ),
              kind: literal('a'),
            }),
            object({ type: literal('x'), kind: literal('a') }),
          ]),
          transform((input) => ({ ...input, normalized: true }))
        ),
      ]);
      expect(
        schema['~run']({ value: { type: 'x', kind: 'a' } }, {})
      ).toStrictEqual({
        typed: true,
        value: { type: 'x', kind: 'a', normalized: true },
      });
    });

    test('and only return issues of options that match the outer discriminator', () => {
      const schema = variant('type', [
        pipe(
          variant('kind', [
            object({ type: literal('x'), kind: literal('a'), foo: string() }),
            object({ type: literal('y'), kind: literal('a'), bar: number() }),
          ]),
          transform((input) => input)
        ),
      ]);
      const { issues } = schema['~run'](
        { value: { type: 'y', kind: 'a', bar: 'invalid' } },
        {}
      );
      expect(issues).toHaveLength(1);
      expect(issues).toMatchObject([
        { type: 'number', path: [{ key: 'bar' }] },
      ]);
    });

    test('and keep checking the outer discriminator', () => {
      const schema = variant('type', [
        pipe(
          inner,
          transform((input) => ({ ...input, normalized: true }))
        ),
        other,
      ]);
      expect(
        schema['~run']({ value: { type: 'z', kind: 'a', value: 'ok' } }, {})
      ).toMatchObject({
        typed: false,
        issues: [{ expected: '("x" | "y")', received: '"z"' }],
      });
    });
  });
});

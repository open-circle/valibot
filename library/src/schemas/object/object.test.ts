import { describe, expect, test } from 'vitest';
import { transform } from '../../actions/index.ts';
import { fallback, pipe } from '../../methods/index.ts';
import type { FailureDataset, InferIssue } from '../../types/index.ts';
import { expectNoSchemaIssue, expectSchemaIssue } from '../../vitest/index.ts';
import { any } from '../any/index.ts';
import { exactOptional } from '../exactOptional/exactOptional.ts';
import { nullish } from '../nullish/index.ts';
import { number } from '../number/index.ts';
import { optional } from '../optional/index.ts';
import { string } from '../string/index.ts';
import { unknown } from '../unknown/index.ts';
import { object, type ObjectSchema } from './object.ts';
import type { ObjectIssue } from './types.ts';

describe('object', () => {
  describe('should return schema object', () => {
    const entries = { key: string() };
    type Entries = typeof entries;
    const baseSchema: Omit<ObjectSchema<Entries, never>, 'message'> = {
      kind: 'schema',
      type: 'object',
      reference: object,
      expects: 'Object',
      entries,
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: ObjectSchema<Entries, undefined> = {
        ...baseSchema,
        message: undefined,
      };
      expect(object(entries)).toStrictEqual(schema);
      expect(object(entries, undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(object(entries, 'message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies ObjectSchema<Entries, 'message'>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(object(entries, message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies ObjectSchema<Entries, typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    test('for empty object', () => {
      expectNoSchemaIssue(object({}), [{}]);
    });

    test('for simple object', () => {
      expectNoSchemaIssue(object({ key1: string(), key2: number() }), [
        { key1: 'foo', key2: 123 },
      ]);
    });

    test('for unknown entries', () => {
      expect(
        object({ key1: string() })['~run'](
          { value: { key1: 'foo', key2: 123, key3: null } },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key1: 'foo' },
      });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = object({}, 'message');
    const baseIssue: Omit<ObjectIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'object',
      expected: 'Object',
      message: 'message',
    };

    // Primitive types

    test('for bigints', () => {
      expectSchemaIssue(schema, baseIssue, [-1n, 0n, 123n]);
    });

    test('for booleans', () => {
      expectSchemaIssue(schema, baseIssue, [true, false]);
    });

    test('for null', () => {
      expectSchemaIssue(schema, baseIssue, [null]);
    });

    test('for numbers', () => {
      expectSchemaIssue(schema, baseIssue, [-1, 0, 123, 45.67]);
    });

    test('for undefined', () => {
      expectSchemaIssue(schema, baseIssue, [undefined]);
    });

    test('for strings', () => {
      expectSchemaIssue(schema, baseIssue, ['', 'abc', '123']);
    });

    test('for symbols', () => {
      expectSchemaIssue(schema, baseIssue, [Symbol(), Symbol('foo')]);
    });

    // Complex types

    // TODO: Enable this test again in case we find a reliable way to check for
    // plain objects
    // test('for arrays', () => {
    //   expectSchemaIssue(schema, baseIssue, [[], ['value']]);
    // });

    test('for functions', () => {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      expectSchemaIssue(schema, baseIssue, [() => {}, function () {}]);
    });
  });

  describe('should return dataset without nested issues', () => {
    test('for simple object', () => {
      expectNoSchemaIssue(object({ key1: string(), key2: number() }), [
        { key1: 'foo', key2: 123 },
      ]);
    });

    test('for nested object', () => {
      expectNoSchemaIssue(object({ nested: object({ key: string() }) }), [
        { nested: { key: 'foo' } },
      ]);
    });

    test('for missing entries with fallback', () => {
      expect(
        object({
          key1: fallback(string(), 'foo'),
          key2: fallback(number(), () => 123),
        })['~run']({ value: {} }, {})
      ).toStrictEqual({
        typed: true,
        value: { key1: 'foo', key2: 123 },
      });
    });

    test('for exact optional entry', () => {
      expectNoSchemaIssue(object({ key: exactOptional(string()) }), [
        {},
        { key: 'foo' },
      ]);
    });

    test('for exact optional entry with default', () => {
      expect(
        object({ key: exactOptional(string(), 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        object({ key: exactOptional(string(), () => 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
    });

    test('for optional entry', () => {
      expectNoSchemaIssue(object({ key: optional(string()) }), [
        {},
        { key: undefined },
        { key: 'foo' },
      ]);
    });

    test('for optional entry with default', () => {
      expect(
        object({ key: optional(string(), 'foo') })['~run']({ value: {} }, {})
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        object({ key: optional(string(), () => 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        object({
          key: optional(string(), () => undefined),
        })['~run']({ value: {} }, {})
      ).toStrictEqual({
        typed: true,
        value: { key: undefined },
      });
    });

    test('for nullish entry', () => {
      expectNoSchemaIssue(object({ key: nullish(number()) }), [
        {},
        { key: undefined },
        { key: null },
        { key: 123 },
      ]);
    });

    test('for nullish entry with default', () => {
      expect(
        object({ key: nullish(string(), 'foo') })['~run']({ value: {} }, {})
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        object({ key: nullish(string(), null) })['~run']({ value: {} }, {})
      ).toStrictEqual({
        typed: true,
        value: { key: null },
      });
      expect(
        object({ key: nullish(string(), () => 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        object({ key: nullish(string(), () => null) })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: null },
      });
      expect(
        object({ key: nullish(string(), () => undefined) })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: undefined },
      });
    });

    test('for unknown entries', () => {
      expect(
        object({ key1: string() })['~run'](
          { value: { key1: 'foo', key2: 123, key3: null } },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key1: 'foo' },
      });
    });
  });

  describe('should pass the active config to omitted entry callbacks', () => {
    const config = { lang: 'de' };

    test('for omitted entries with default and fallback functions', () => {
      let optionalCalls = 0;
      let nullishCalls = 0;
      let exactOptionalCalls = 0;
      let fallbackCalls = 0;
      let optionalFallbackCalls = 0;
      const seenDatasets: unknown[] = [];
      const seenConfigs: unknown[] = [];
      const schema = object({
        optionalKey: optional(string(), (dataset, config) => {
          optionalCalls++;
          seenDatasets.push({ ...dataset });
          seenConfigs.push(config);
          return config?.lang === 'de' ? undefined : 'missing-config';
        }),
        nullishKey: nullish(string(), (dataset, config) => {
          nullishCalls++;
          seenDatasets.push({ ...dataset });
          seenConfigs.push(config);
          return config?.lang === 'de' ? null : 'missing-config';
        }),
        exactOptionalKey: exactOptional(string(), (dataset, config) => {
          exactOptionalCalls++;
          seenDatasets.push(dataset);
          seenConfigs.push(config);
          return config?.lang ?? 'missing-config';
        }),
        fallbackKey: fallback(string(), (dataset, config) => {
          fallbackCalls++;
          seenDatasets.push(dataset);
          seenConfigs.push(config);
          return config?.lang ?? 'missing-config';
        }),
        optionalFallbackKey: fallback(
          optional(string()),
          (_dataset, config) => {
            optionalFallbackCalls++;
            seenConfigs.push(config);
            return config?.lang ?? 'missing-config';
          }
        ),
      });
      expect(schema['~run']({ value: {} }, config)).toStrictEqual({
        typed: true,
        value: {
          optionalKey: undefined,
          nullishKey: null,
          exactOptionalKey: 'de',
          fallbackKey: 'de',
          optionalFallbackKey: 'de',
        },
      });
      expect(optionalCalls).toBe(1);
      expect(nullishCalls).toBe(1);
      expect(exactOptionalCalls).toBe(1);
      expect(fallbackCalls).toBe(1);
      expect(optionalFallbackCalls).toBe(1);
      expect(seenDatasets).toStrictEqual([
        { value: undefined },
        { value: undefined },
        undefined,
        undefined,
      ]);
      expect(seenConfigs).toHaveLength(5);
      for (const seen of seenConfigs) {
        expect(seen).toBe(config);
      }
    });

    test('for present entries and pipe-wrapped schemas', () => {
      let optionalCalls = 0;
      let nullishCalls = 0;
      let exactOptionalCalls = 0;
      let optionalFallbackCalls = 0;
      let pipeOptionalCalls = 0;
      let pipeExactOptionalCalls = 0;
      const schema = object({
        optionalKey: optional(string(), () => {
          optionalCalls++;
          return undefined;
        }),
        nullishKey: nullish(string(), () => {
          nullishCalls++;
          return null;
        }),
        exactOptionalKey: exactOptional(string(), () => {
          exactOptionalCalls++;
          return 'default';
        }),
        optionalFallbackKey: fallback(optional(string()), () => {
          optionalFallbackCalls++;
          return 'fallback';
        }),
        pipeOptionalKey: pipe(
          optional(string(), (_dataset, config) => {
            pipeOptionalCalls++;
            return config?.lang ?? 'missing-config';
          }),
          transform((value) => `${value}!`)
        ),
        pipeExactOptionalKey: pipe(
          exactOptional(string(), (_dataset, config) => {
            pipeExactOptionalCalls++;
            return config?.lang ?? 'missing-config';
          }),
          transform((value) => `${value}!`)
        ),
      });
      expect(
        schema['~run'](
          {
            value: {
              optionalKey: undefined,
              nullishKey: null,
              optionalFallbackKey: undefined,
            },
          },
          config
        )
      ).toStrictEqual({
        typed: true,
        value: {
          optionalKey: undefined,
          nullishKey: null,
          exactOptionalKey: 'default',
          optionalFallbackKey: undefined,
          pipeOptionalKey: 'de!',
          pipeExactOptionalKey: 'de!',
        },
      });
      expect(optionalCalls).toBe(1);
      expect(nullishCalls).toBe(1);
      expect(exactOptionalCalls).toBe(1);
      expect(optionalFallbackCalls).toBe(0);
      expect(pipeOptionalCalls).toBe(1);
      expect(pipeExactOptionalCalls).toBe(1);
      expect(
        schema['~run'](
          {
            value: {
              optionalKey: 123,
              nullishKey: 123,
              exactOptionalKey: undefined,
              optionalFallbackKey: undefined,
            },
          },
          config
        ).issues
      ).toHaveLength(3);
      expect(optionalCalls).toBe(1);
      expect(nullishCalls).toBe(1);
      expect(exactOptionalCalls).toBe(1);
      expect(optionalFallbackCalls).toBe(0);
      expect(pipeOptionalCalls).toBe(2);
      expect(pipeExactOptionalCalls).toBe(2);
    });
  });

  describe('should return dataset with nested issues', () => {
    const schema = object({
      key1: string(),
      key2: number(),
      nested: object({ key1: string(), key2: number() }),
    });

    const baseInfo = {
      message: expect.any(String),
      requirement: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test('for missing entries', () => {
      const input = { key2: 123 };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'object',
            input: undefined,
            expected: '"key1"',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'key',
                input,
                key: 'key1',
                value: undefined,
              },
            ],
          },
          {
            ...baseInfo,
            kind: 'schema',
            type: 'object',
            input: undefined,
            expected: '"nested"',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'key',
                input,
                key: 'nested',
                value: undefined,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for missing nested entries', () => {
      const input = { key1: 'value', nested: {} };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'object',
            input: undefined,
            expected: '"key2"',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'key',
                input,
                key: 'key2',
                value: undefined,
              },
            ],
          },
          {
            ...baseInfo,
            kind: 'schema',
            type: 'object',
            input: undefined,
            expected: '"key1"',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'nested',
                value: {},
              },
              {
                type: 'object',
                origin: 'key',
                input: input.nested,
                key: 'key1',
                value: undefined,
              },
            ],
          },
          {
            ...baseInfo,
            kind: 'schema',
            type: 'object',
            input: undefined,
            expected: '"key2"',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'nested',
                value: {},
              },
              {
                type: 'object',
                origin: 'key',
                input: input.nested,
                key: 'key2',
                value: undefined,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for missing entries with abort early', () => {
      const input = { key2: 123 };
      expect(
        schema['~run']({ value: input }, { abortEarly: true })
      ).toStrictEqual({
        typed: false,
        value: {},
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'object',
            input: undefined,
            expected: '"key1"',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'key',
                input,
                key: 'key1',
                value: undefined,
              },
            ],
            abortEarly: true,
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for missing any and unknown entry', () => {
      const schema = object({ key1: any(), key2: unknown() });
      expect(schema['~run']({ value: {} }, {})).toStrictEqual({
        typed: false,
        value: {},
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'object',
            input: undefined,
            expected: '"key1"',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'key',
                input: {},
                key: 'key1',
                value: undefined,
              },
            ],
          },
          {
            ...baseInfo,
            kind: 'schema',
            type: 'object',
            input: undefined,
            expected: '"key2"',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'key',
                input: {},
                key: 'key2',
                value: undefined,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for invalid entries', () => {
      const input = { key1: false, key2: 123, nested: null };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'string',
            input: false,
            expected: 'string',
            received: 'false',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'key1',
                value: false,
              },
            ],
          },
          {
            ...baseInfo,
            kind: 'schema',
            type: 'object',
            input: null,
            expected: 'Object',
            received: 'null',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'nested',
                value: null,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for invalid nested entries', () => {
      const input = {
        key1: 'value',
        key2: 'value',
        nested: {
          key1: 123,
          key2: null,
        },
      };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'number',
            input: 'value',
            expected: 'number',
            received: '"value"',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'key2',
                value: input.key2,
              },
            ],
          },
          {
            ...baseInfo,
            kind: 'schema',
            type: 'string',
            input: 123,
            expected: 'string',
            received: '123',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'nested',
                value: input.nested,
              },
              {
                type: 'object',
                origin: 'value',
                input: input.nested,
                key: 'key1',
                value: input.nested.key1,
              },
            ],
          },
          {
            ...baseInfo,
            kind: 'schema',
            type: 'number',
            input: null,
            expected: 'number',
            received: 'null',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'nested',
                value: input.nested,
              },
              {
                type: 'object',
                origin: 'value',
                input: input.nested,
                key: 'key2',
                value: input.nested.key2,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for invalid entries with abort early', () => {
      const input = { key1: false, key2: 123, nested: null };
      expect(
        schema['~run']({ value: input }, { abortEarly: true })
      ).toStrictEqual({
        typed: false,
        value: {},
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'string',
            input: false,
            expected: 'string',
            received: 'false',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'key1',
                value: false,
              },
            ],
            abortEarly: true,
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for invalid exact optional entry', () => {
      const schema = object({ key: exactOptional(string()) });
      const input = { key: undefined };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'string',
            input: undefined,
            expected: 'string',
            received: 'undefined',
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'key',
                value: undefined,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });
  });
});

import { describe, expect, test } from 'vitest';
import { fallback } from '../../methods/index.ts';
import type { FailureDataset, InferIssue } from '../../types/index.ts';
import { expectNoSchemaIssue, expectSchemaIssue } from '../../vitest/index.ts';
import { any } from '../any/index.ts';
import { exactOptional } from '../exactOptional/index.ts';
import { nullish } from '../nullish/index.ts';
import { number } from '../number/index.ts';
import { object } from '../object/index.ts';
import { optional } from '../optional/index.ts';
import { string } from '../string/index.ts';
import { unknown } from '../unknown/index.ts';
import { looseObject, type LooseObjectSchema } from './looseObject.ts';
import type { LooseObjectIssue } from './types.ts';

describe('looseObject', () => {
  describe('should return schema object', () => {
    const entries = { key: string() };
    type Entries = typeof entries;
    const baseSchema: Omit<LooseObjectSchema<Entries, never>, 'message'> = {
      kind: 'schema',
      type: 'loose_object',
      reference: looseObject,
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
      const schema: LooseObjectSchema<Entries, undefined> = {
        ...baseSchema,
        message: undefined,
      };
      expect(looseObject(entries)).toStrictEqual(schema);
      expect(looseObject(entries, undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(looseObject(entries, 'message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies LooseObjectSchema<Entries, 'message'>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(looseObject(entries, message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies LooseObjectSchema<Entries, typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    test('for empty object', () => {
      expectNoSchemaIssue(looseObject({}), [{}]);
    });

    test('for simple object', () => {
      expectNoSchemaIssue(looseObject({ key1: string(), key2: number() }), [
        { key1: 'foo', key2: 123 },
      ]);
    });

    test('for unknown entries', () => {
      expectNoSchemaIssue(looseObject({ key1: string(), key2: number() }), [
        { key1: 'foo', key2: 123, other1: 'bar', other2: null },
      ]);
    });

    test.each(['toString', 'valueOf', 'hasOwnProperty'])(
      'for unknown %s key',
      (key) => {
        const schema = looseObject({ key: string() });
        const input = { key: 'foo', [key]: 'bar' };
        expectNoSchemaIssue(schema, [input]);
      }
    );

    test.each([
      'toString',
      'valueOf',
      'hasOwnProperty',
      'constructor',
      'prototype',
    ])('for declared %s key', (key) => {
      const schema = looseObject({ [key]: string() });
      const input = { [key]: 'foo' };
      expectNoSchemaIssue(schema, [input]);
    });

    test('without including excluded unknown keys', () => {
      const schema = looseObject({ key: string() });
      const input = JSON.parse(
        '{"key":"foo","__proto__":{"admin":true},"constructor":"bar","prototype":"baz"}'
      );
      const dataset = schema['~run']({ value: input }, {});
      expect(dataset).toStrictEqual({ typed: true, value: { key: 'foo' } });
      expect(Object.getPrototypeOf(dataset.value)).toBe(Object.prototype);
    });
  });

  describe('should return dataset with issues', () => {
    const schema = looseObject({}, 'message');
    const baseIssue: Omit<LooseObjectIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'loose_object',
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
      expectNoSchemaIssue(looseObject({ key1: string(), key2: number() }), [
        { key1: 'foo', key2: 123 },
      ]);
    });

    test('for nested object', () => {
      expectNoSchemaIssue(looseObject({ nested: object({ key: string() }) }), [
        { nested: { key: 'foo' } },
      ]);
    });

    test('for missing entries with fallback', () => {
      expect(
        looseObject({
          key1: fallback(string(), 'foo'),
          key2: fallback(number(), () => 123),
        })['~run']({ value: {} }, {})
      ).toStrictEqual({
        typed: true,
        value: { key1: 'foo', key2: 123 },
      });
    });

    test('for exact optional entry', () => {
      expectNoSchemaIssue(looseObject({ key: exactOptional(string()) }), [
        {},
        { key: 'foo' },
      ]);
    });

    test('for exact optional entry with default', () => {
      expect(
        looseObject({ key: exactOptional(string(), 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        looseObject({ key: exactOptional(string(), () => 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
    });

    test('for optional entry', () => {
      expectNoSchemaIssue(looseObject({ key: optional(string()) }), [
        {},
        { key: undefined },
        { key: 'foo' },
      ]);
    });

    test('for optional entry with default', () => {
      expect(
        looseObject({ key: optional(string(), 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        looseObject({ key: optional(string(), () => 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        looseObject({
          key: optional(string(), () => undefined),
        })['~run']({ value: {} }, {})
      ).toStrictEqual({
        typed: true,
        value: { key: undefined },
      });
    });

    test('for nullish entry', () => {
      expectNoSchemaIssue(looseObject({ key: nullish(number()) }), [
        {},
        { key: undefined },
        { key: null },
        { key: 123 },
      ]);
    });

    test('for nullish entry with default', () => {
      expect(
        looseObject({ key: nullish(string(), 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        looseObject({ key: nullish(string(), null) })['~run']({ value: {} }, {})
      ).toStrictEqual({
        typed: true,
        value: { key: null },
      });
      expect(
        looseObject({ key: nullish(string(), () => 'foo') })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: 'foo' },
      });
      expect(
        looseObject({ key: nullish(string(), () => null) })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: null },
      });
      expect(
        looseObject({ key: nullish(string(), () => undefined) })['~run'](
          { value: {} },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: { key: undefined },
      });
    });

    test('for unknown entries', () => {
      expectNoSchemaIssue(looseObject({ key1: string(), key2: number() }), [
        { key1: 'foo', key2: 123, other1: 'bar', other2: null },
      ]);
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
      const schema = looseObject({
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

    test('for present entries', () => {
      let optionalCalls = 0;
      let nullishCalls = 0;
      let exactOptionalCalls = 0;
      let optionalFallbackCalls = 0;
      const schema = looseObject({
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
        },
      });
      expect(optionalCalls).toBe(1);
      expect(nullishCalls).toBe(1);
      expect(exactOptionalCalls).toBe(1);
      expect(optionalFallbackCalls).toBe(0);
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
    });
  });

  describe('should return dataset with nested issues', () => {
    const schema = looseObject({
      key1: string(),
      key2: number(),
      nested: looseObject({ key1: string(), key2: number() }),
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
            type: 'loose_object',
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
            type: 'loose_object',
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
            type: 'loose_object',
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
            type: 'loose_object',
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
            type: 'loose_object',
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
            type: 'loose_object',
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
      const schema = looseObject({ key1: any(), key2: unknown() });
      expect(schema['~run']({ value: {} }, {})).toStrictEqual({
        typed: false,
        value: {},
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'loose_object',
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
            type: 'loose_object',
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
            type: 'loose_object',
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
      const schema = looseObject({ key: exactOptional(string()) });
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

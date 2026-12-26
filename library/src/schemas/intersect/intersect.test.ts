import { describe, expect, test } from 'vitest';
import { minLength, minValue, transform } from '../../actions/index.ts';
import { pipe } from '../../methods/index.ts';
import type {
  FailureDataset,
  InferIssue,
  InferOutput,
  PartialDataset,
} from '../../types/index.ts';
import { expectNoSchemaIssue } from '../../vitest/index.ts';
import { array } from '../array/array.ts';
import { date } from '../date/index.ts';
import { map } from '../map/index.ts';
import { number } from '../number/index.ts';
import { object } from '../object/index.ts';
import { set } from '../set/index.ts';
import { string } from '../string/index.ts';
import { unknown } from '../unknown/index.ts';
import { intersect, type IntersectSchema } from './intersect.ts';

describe('intersect', () => {
  describe('should return schema object', () => {
    const options = [
      object({ key1: string() }),
      object({ key2: number() }),
    ] as const;
    type Options = typeof options;
    const baseSchema: Omit<IntersectSchema<Options, never>, 'message'> = {
      kind: 'schema',
      type: 'intersect',
      reference: intersect,
      expects: 'Object',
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
      const schema: IntersectSchema<Options, undefined> = {
        ...baseSchema,
        message: undefined,
      };
      expect(intersect(options)).toStrictEqual(schema);
      expect(intersect(options, undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(intersect(options, 'message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies IntersectSchema<Options, 'message'>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(intersect(options, message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies IntersectSchema<Options, typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    test('for JSON objects with own prototype keys', () => {
      const input = JSON.parse(
        '{"__proto__":{"admin":true},"prototype":"foo"}'
      );
      const schema = intersect([object({}), unknown()]);
      const dataset = schema['~run']({ value: input }, {});
      expect(dataset).toStrictEqual({ typed: true, value: input });
      expect(Object.getPrototypeOf(dataset.value)).toBe(Object.prototype);
      expect(dataset.value).not.toHaveProperty('admin');
      expect(Object.getPrototypeOf(input)).toBe(Object.prototype);
    });

    test('for declared prototype entries', () => {
      expectNoSchemaIssue(
        intersect([object({}), object({ prototype: string() })]),
        [{ prototype: 'foo' }]
      );
    });

    test('for valid values', () => {
      expectNoSchemaIssue(
        intersect([
          array(object({ key1: string(), key2: number() })),
          array(object({ key3: date(), key4: array(string()) })),
        ]),
        [
          [
            { key1: 'foo', key2: 123, key3: new Date(), key4: ['foo', 'bar'] },
            { key1: 'bar', key2: -456, key3: new Date(), key4: ['baz'] },
          ],
        ]
      );
    });

    test('for frozen values', () => {
      expectNoSchemaIssue(
        intersect([
          pipe(
            object({ key1: string() }),
            transform((value) => Object.freeze({ ...value }))
          ),
          object({ key2: number() }),
        ]),
        [{ key1: 'foo', key2: 123 }]
      );
    });

    test('for set and map schemas', () => {
      expectNoSchemaIssue(
        intersect([set(object({ a: string() })), set(object({ b: number() }))]),
        [new Set([{ a: 'foo', b: 1 }])]
      );
      expectNoSchemaIssue(
        intersect([
          map(object({ a: number() }), object({ c: string() })),
          map(object({ b: string() }), object({ d: number() })),
        ]),
        [new Map().set({ a: 1, b: 'x' }, { c: 'y', d: 2 })]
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

    test('for empty options', () => {
      const schema = intersect([]);
      const input = 'foo';
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'intersect',
            input,
            expected: 'never',
            received: `"${input}"`,
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('with untyped output', () => {
      const schema = intersect([string(), number()]);
      const input = 'foo';
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'number',
            input,
            expected: 'number',
            received: `"${input}"`,
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('with typed output', () => {
      const schema = intersect([
        object({ key1: pipe(string(), minLength(10)) }),
        object({ key2: pipe(number(), minValue(100)) }),
      ]);
      type Schema = typeof schema;
      const input = { key1: 'foo', key2: -123 };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
        typed: true,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'validation',
            type: 'min_length',
            input: input.key1,
            expected: '>=10',
            received: '3',
            requirement: 10,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'key1',
                value: input.key1,
              },
            ],
          },
          {
            ...baseInfo,
            kind: 'validation',
            type: 'min_value',
            input: input.key2,
            expected: '>=100',
            received: '-123',
            requirement: 100,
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
        ],
      } satisfies PartialDataset<InferOutput<Schema>, InferIssue<Schema>>);
    });

    test('with abort early', () => {
      const schema = intersect([
        object({ key1: pipe(string(), minLength(10)) }),
        object({ key2: pipe(number(), minValue(100)) }),
      ]);
      const input = { key1: 'foo', key2: -123 };
      expect(
        schema['~run']({ value: input }, { abortEarly: true })
      ).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            abortEarly: true,
            kind: 'validation',
            type: 'min_length',
            input: input.key1,
            expected: '>=10',
            received: '3',
            requirement: 10,
            path: [
              {
                type: 'object',
                origin: 'value',
                input,
                key: 'key1',
                value: input.key1,
              },
            ],
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for merge error', () => {
      const schema = intersect([
        object({ key: string() }),
        object({
          key: pipe(
            string(),
            transform((input) => input.length)
          ),
        }),
      ]);
      const input = { key: 'foo' };
      expect(schema['~run']({ value: input }, {})).toStrictEqual({
        typed: false,
        value: input,
        issues: [
          {
            ...baseInfo,
            kind: 'schema',
            type: 'intersect',
            input: input,
            expected: 'Object',
            received: 'unknown',
          },
        ],
      } satisfies FailureDataset<InferIssue<typeof schema>>);
    });

    test('for set and map issues', () => {
      const s = new Set(['1']);
      const toNum = pipe(string(), transform(Number));
      const toStr = pipe(number(), transform(String));
      const s1 = intersect([set(string()), set(pipe(string(), minLength(2)))]);
      const s2 = intersect([set(string()), set(toNum)]);
      const m1 = intersect([map(string(), number()), map(string(), toStr)]);
      for (const [schema, value, typed, type] of [
        [s1, s, true, 'min_length'],
        [s2, s, false, 'intersect'],
        [m1, new Map([['a', 1]]), false, 'intersect'],
      ] as const) {
        expect(schema['~run']({ value }, {})).toMatchObject({
          typed,
          issues: [{ type }],
        });
      }
    });
  });
});

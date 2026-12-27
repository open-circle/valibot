import * as v from 'valibot';
import { describe, expect, test, vi } from 'vitest';
import { ReferenceMap } from '../../utils/index.ts';
import { createContext } from '../../vitest/index.ts';
import { convertSchema } from './convertSchema.ts';

console.warn = vi.fn();

describe('convertSchema', () => {
  describe('definitions', () => {
    test('should convert schema using definitions', () => {
      const schema = v.string();
      expect(
        convertSchema(
          {},
          schema,
          undefined,
          createContext({
            definitions: { foo: { type: 'string' } },
            referenceMap: new ReferenceMap().set(schema, 'foo'),
          })
        )
      ).toStrictEqual({
        $ref: '#/$defs/foo',
      });
    });

    test('should encode definition key as JSON Pointer in reference', () => {
      const schema = v.string();
      expect(
        convertSchema(
          {},
          schema,
          undefined,
          createContext({
            definitions: { 'Shared/User~': { type: 'string' } },
            referenceMap: new ReferenceMap().set(schema, 'Shared/User~'),
          })
        )
      ).toStrictEqual({
        $ref: '#/$defs/Shared~1User~0',
      });
    });

    test('should skip definition if specified', () => {
      const stringSchema = v.string();
      expect(
        convertSchema(
          {},
          stringSchema,
          undefined,
          createContext({
            definitions: { foo: { type: 'string' } },
            referenceMap: new ReferenceMap().set(stringSchema, 'foo'),
          }),
          true
        )
      ).toStrictEqual({
        type: 'string',
      });
    });

    test('should not skip definition if specified', () => {
      const stringSchema = v.string();
      expect(
        convertSchema(
          {},
          stringSchema,
          undefined,
          createContext({
            definitions: { foo: { type: 'string' } },
            referenceMap: new ReferenceMap().set(stringSchema, 'foo'),
          }),
          false
        )
      ).toStrictEqual({
        $ref: '#/$defs/foo',
      });
    });

    test('should skip only root definition of nested schema if specified', () => {
      const stringSchema = v.string();
      const arraySchema = v.array(stringSchema);
      const definitions = {
        string: { type: 'string' },
        array: {
          type: 'array',
          items: { $ref: '#/$defs/string' },
        },
      } as const;
      const referenceMap = new ReferenceMap()
        .set(stringSchema, 'string')
        .set(arraySchema, 'array');
      expect(
        convertSchema(
          {},
          arraySchema,
          undefined,
          createContext({ definitions, referenceMap }),
          true
        )
      ).toStrictEqual({
        type: 'array',
        items: { $ref: '#/$defs/string' },
      });
    });

    test('should override reference ID if specified', () => {
      const foo = v.string();
      const bar = v.number();
      const schema = v.object({ foo, bar });
      expect(
        convertSchema(
          {},
          schema,
          {
            overrideRef({ referenceId }) {
              if (referenceId === 'bar') {
                return '#/$custom/reference';
              }
            },
          },
          createContext({
            definitions: { foo: { type: 'string' }, bar: { type: 'number' } },
            referenceMap: new ReferenceMap().set(foo, 'foo').set(bar, 'bar'),
          })
        )
      ).toStrictEqual({
        type: 'object',
        properties: {
          foo: { $ref: '#/$defs/foo' },
          bar: { $ref: '#/$custom/reference' },
        },
        required: ['foo', 'bar'],
      });
    });
  });

  describe('schema with pipe', () => {
    test('should convert pipe items', () => {
      expect(
        convertSchema(
          {},
          v.pipe(v.string(), v.email(), v.description('foo')),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        format: 'email',
        description: 'foo',
      });
    });

    test('should convert domain pipe items', () => {
      expect(
        convertSchema(
          {},
          v.pipe(v.string(), v.domain(), v.description('foo')),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        pattern: v.DOMAIN_REGEX.source,
        description: 'foo',
      });
    });

    test('should convert pipe schema in definitions', () => {
      const schema = v.string();
      expect(
        convertSchema(
          {},
          v.pipe(schema, v.email(), v.description('foo')),
          undefined,
          createContext({
            definitions: { foo: { type: 'string' } },
            referenceMap: new ReferenceMap().set(schema, 'foo'),
          })
        )
      ).toStrictEqual({
        type: 'string',
        format: 'email',
        description: 'foo',
      });
    });

    test('should throw error for multiple schemas in pipe', () => {
      const schema = v.pipe(
        v.nullable(v.string()),
        v.string(),
        v.description('foo')
      );
      const error =
        'Set the "typeMode" config to "input" or "output" to convert pipelines with multiple schemas.';
      expect(() =>
        convertSchema({}, schema, undefined, createContext())
      ).toThrowError(error);
      expect(() =>
        convertSchema({}, schema, { errorMode: 'throw' }, createContext())
      ).toThrowError(error);
      expect(() =>
        convertSchema({}, schema, { typeMode: 'ignore' }, createContext())
      ).toThrowError(error);
    });

    test('should warn error for multiple schemas in pipe', () => {
      const schema = v.pipe(
        v.nullable(v.string()),
        v.string(),
        v.description('foo')
      );
      const error =
        'Set the "typeMode" config to "input" or "output" to convert pipelines with multiple schemas.';
      expect(
        convertSchema({}, schema, { errorMode: 'warn' }, createContext())
      ).toStrictEqual({
        anyOf: [{ type: 'string' }, { type: 'null' }],
        type: 'string',
        description: 'foo',
      });
      expect(console.warn).toHaveBeenLastCalledWith(error);
      expect(
        convertSchema(
          {},
          schema,
          { errorMode: 'warn', typeMode: 'ignore' },
          createContext()
        )
      ).toStrictEqual({
        anyOf: [{ type: 'string' }, { type: 'null' }],
        type: 'string',
        description: 'foo',
      });
      expect(console.warn).toHaveBeenLastCalledWith(error);
    });

    // Hint: This schema is intentionally complex to test the conversion of nested pipelines
    const inputOutputSchema = v.pipe(
      v.pipe(
        v.pipe(v.string(), v.nonEmpty()),
        v.decimal(),
        v.transform(Number),
        v.pipe(v.number(), v.minValue(0))
      ),
      v.maxValue(100)
    );

    test('should convert only input type of pipeline', () => {
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          inputOutputSchema,
          { typeMode: 'input' },
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        minLength: 1,
        pattern: '^[+-]?(?:\\d*\\.)?\\d+$',
      });
    });

    test('should stop input conversion before parse boolean action', () => {
      expect(
        convertSchema(
          {},
          v.pipe(v.string(), v.nonEmpty(), v.parseBoolean(), v.value(true)),
          { typeMode: 'input' },
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        minLength: 1,
      });
    });

    test('should stop input conversion before map items action', () => {
      expect(
        convertSchema(
          {},
          v.pipe(
            v.array(v.string()),
            v.minLength(1),
            v.mapItems(Number),
            v.maxLength(5)
          ),
          { typeMode: 'input' },
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        items: { type: 'string' },
        minItems: 1,
      });
    });

    test('should convert only output type of pipeline', () => {
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          inputOutputSchema,
          { typeMode: 'output' },
          createContext()
        )
      ).toStrictEqual({
        type: 'number',
        minimum: 0,
        maximum: 100,
      });
    });
  });

  describe('primitive schemas', () => {
    test('should convert boolean schema', () => {
      expect(
        convertSchema({}, v.boolean(), undefined, createContext())
      ).toStrictEqual({
        type: 'boolean',
      });
    });

    test('should convert null schema', () => {
      expect(
        convertSchema({}, v.null(), undefined, createContext())
      ).toStrictEqual({
        type: 'null',
      });
    });

    test('should convert null schema for openapi-3.0', () => {
      expect(
        convertSchema({}, v.null_(), { target: 'openapi-3.0' }, createContext())
      ).toStrictEqual({
        enum: [null],
      });
    });

    test('should convert number schema', () => {
      expect(
        convertSchema({}, v.number(), undefined, createContext())
      ).toStrictEqual({
        type: 'number',
      });
    });

    test('should convert string schema', () => {
      expect(
        convertSchema({}, v.string(), undefined, createContext())
      ).toStrictEqual({
        type: 'string',
      });
    });
  });

  describe('complex schemas', () => {
    test('should convert array schema', () => {
      expect(
        convertSchema({}, v.array(v.number()), undefined, createContext())
      ).toStrictEqual({
        type: 'array',
        items: { type: 'number' },
      });
    });

    test('should convert tuple schema', () => {
      expect(
        convertSchema(
          {},
          v.tuple([v.number(), v.string()]),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        items: [{ type: 'number' }, { type: 'string' }],
        minItems: 2,
      });
    });

    test('should convert tuple schema for draft-2020-12', () => {
      expect(
        convertSchema(
          {},
          v.tuple([v.string(), v.number()]),
          { target: 'draft-2020-12' },
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        prefixItems: [{ type: 'string' }, { type: 'number' }],
        minItems: 2,
      });
    });

    test('should convert tuple schema for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.tuple([v.string(), v.number()]),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        items: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
        minItems: 2,
        maxItems: 2,
      });
    });

    test('should convert tuple with rest schema', () => {
      expect(
        convertSchema(
          {},
          v.tupleWithRest([v.number(), v.string()], v.boolean()),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        items: [{ type: 'number' }, { type: 'string' }],
        minItems: 2,
        additionalItems: { type: 'boolean' },
      });
    });

    test('should convert tuple with rest schema for draft-2020-12', () => {
      expect(
        convertSchema(
          {},
          v.tupleWithRest([v.string()], v.number()),
          { target: 'draft-2020-12' },
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        prefixItems: [{ type: 'string' }],
        minItems: 1,
        items: { type: 'number' },
      });
    });

    test('should convert tuple with rest schema for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.tupleWithRest([v.string()], v.number()),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        items: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
        minItems: 1,
      });
    });

    test('should convert loose tuple schema', () => {
      expect(
        convertSchema(
          {},
          v.looseTuple([v.number(), v.string()]),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        items: [{ type: 'number' }, { type: 'string' }],
        minItems: 2,
      });
    });

    test('should convert loose tuple schema for draft-2020-12', () => {
      expect(
        convertSchema(
          {},
          v.looseTuple([v.string(), v.number()]),
          { target: 'draft-2020-12' },
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        prefixItems: [{ type: 'string' }, { type: 'number' }],
        minItems: 2,
      });
    });

    test('should convert loose tuple schema for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.looseTuple([v.string(), v.number()]),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        items: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
        minItems: 2,
      });
    });

    test('should convert strict tuple schema', () => {
      expect(
        convertSchema(
          {},
          v.strictTuple([v.number(), v.string()]),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        items: [{ type: 'number' }, { type: 'string' }],
        minItems: 2,
        additionalItems: false,
      });
    });

    test('should convert strict tuple schema for draft-2020-12', () => {
      expect(
        convertSchema(
          {},
          v.strictTuple([v.string(), v.boolean()]),
          { target: 'draft-2020-12' },
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        prefixItems: [{ type: 'string' }, { type: 'boolean' }],
        minItems: 2,
        items: false,
      });
    });

    test('should convert strict tuple schema for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.strictTuple([v.string(), v.boolean()]),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'array',
        items: {
          anyOf: [{ type: 'string' }, { type: 'boolean' }],
        },
        minItems: 2,
        maxItems: 2,
      });
    });

    test('should convert object schema', () => {
      expect(
        convertSchema(
          {},
          v.object({
            key1: v.string(),
            key2: v.optional(v.string()),
            key3: v.boolean(),
            key4: v.exactOptional(v.boolean()),
            key5: v.number(),
            key6: v.nullish(v.number()),
          }),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'object',
        properties: {
          key1: { type: 'string' },
          key2: { type: 'string' },
          key3: { type: 'boolean' },
          key4: { type: 'boolean' },
          key5: { type: 'number' },
          key6: { anyOf: [{ type: 'number' }, { type: 'null' }] },
        },
        required: ['key1', 'key3', 'key5'],
      });
    });

    test('should convert object with rest schema', () => {
      expect(
        convertSchema(
          {},
          v.objectWithRest(
            {
              key1: v.string(),
              key2: v.optional(v.string()),
              key3: v.boolean(),
              key4: v.exactOptional(v.boolean()),
              key5: v.number(),
              key6: v.nullish(v.number()),
            },
            v.number()
          ),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'object',
        properties: {
          key1: { type: 'string' },
          key2: { type: 'string' },
          key3: { type: 'boolean' },
          key4: { type: 'boolean' },
          key5: { type: 'number' },
          key6: { anyOf: [{ type: 'number' }, { type: 'null' }] },
        },
        required: ['key1', 'key3', 'key5'],
        additionalProperties: { type: 'number' },
      });
    });

    test('should convert loose object schema', () => {
      expect(
        convertSchema(
          {},
          v.looseObject({
            key1: v.string(),
            key2: v.optional(v.string()),
            key3: v.boolean(),
            key4: v.exactOptional(v.boolean()),
            key5: v.number(),
            key6: v.nullish(v.number()),
          }),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'object',
        properties: {
          key1: { type: 'string' },
          key2: { type: 'string' },
          key3: { type: 'boolean' },
          key4: { type: 'boolean' },
          key5: { type: 'number' },
          key6: { anyOf: [{ type: 'number' }, { type: 'null' }] },
        },
        required: ['key1', 'key3', 'key5'],
      });
    });

    test('should convert strict object schema', () => {
      expect(
        convertSchema(
          {},
          v.strictObject({
            key1: v.string(),
            key2: v.optional(v.string()),
            key3: v.boolean(),
            key4: v.exactOptional(v.boolean()),
            key5: v.number(),
            key6: v.nullish(v.number()),
          }),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'object',
        properties: {
          key1: { type: 'string' },
          key2: { type: 'string' },
          key3: { type: 'boolean' },
          key4: { type: 'boolean' },
          key5: { type: 'number' },
          key6: { anyOf: [{ type: 'number' }, { type: 'null' }] },
        },
        required: ['key1', 'key3', 'key5'],
        additionalProperties: false,
      });
    });

    test('should convert record schema', () => {
      expect(
        convertSchema(
          {},
          v.record(v.string(), v.number()),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'object',
        propertyNames: { type: 'string' },
        additionalProperties: { type: 'number' },
      });
    });

    test('should convert record schema for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.record(v.string(), v.number()),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'object',
        additionalProperties: { type: 'number' },
      });
    });

    test('should convert record schema with pipe in key', () => {
      expect(
        convertSchema(
          {},
          v.record(v.pipe(v.string(), v.email()), v.number()),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'object',
        propertyNames: { type: 'string', format: 'email' },
        additionalProperties: { type: 'number' },
      });
    });

    test('should throw error for record with piped key schema for openapi-3.0', () => {
      const schema = v.record(v.pipe(v.string(), v.email()), v.number());
      const error =
        'The "record" schema with a schema for the key that contains a "pipe" cannot be converted to JSON Schema.';
      expect(() =>
        convertSchema({}, schema, { target: 'openapi-3.0' }, createContext())
      ).toThrowError(error);
      expect(() =>
        convertSchema(
          {},
          schema,
          { target: 'openapi-3.0', errorMode: 'throw' },
          createContext()
        )
      ).toThrowError(error);
    });

    test('should throw error for record schema with non-string schema key', () => {
      // @ts-expect-error
      const schema = v.record(v.number(), v.number());
      const error =
        'The "record" schema with the "number" schema for the key cannot be converted to JSON Schema.';
      expect(() =>
        convertSchema({}, schema, undefined, createContext())
      ).toThrowError(error);
      expect(() =>
        convertSchema({}, schema, { errorMode: 'throw' }, createContext())
      ).toThrowError(error);
    });

    test('should warn error for record schema with non-string schema key', () => {
      // @ts-expect-error
      const schema = v.record(v.pipe(v.number(), v.minValue(10)), v.number());
      expect(
        convertSchema({}, schema, { errorMode: 'warn' }, createContext())
      ).toStrictEqual({
        type: 'object',
        propertyNames: { type: 'number', minimum: 10 },
        additionalProperties: { type: 'number' },
      });
      expect(console.warn).toHaveBeenLastCalledWith(
        'The "record" schema with the "number" schema for the key cannot be converted to JSON Schema.'
      );
    });
  });

  describe('special schemas', () => {
    test('should convert any schema', () => {
      expect(
        convertSchema({}, v.any(), undefined, createContext())
      ).toStrictEqual({});
    });

    test('should convert unknown schema', () => {
      expect(
        convertSchema({}, v.unknown(), undefined, createContext())
      ).toStrictEqual({});
    });

    test('should convert nullable schema without default', () => {
      expect(
        convertSchema({}, v.nullable(v.string()), undefined, createContext())
      ).toStrictEqual({
        anyOf: [{ type: 'string' }, { type: 'null' }],
      });
    });

    test('should convert nullable schema for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.nullable(v.string()),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        nullable: true,
      });
    });

    test('should convert nullable schema with default for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.nullable(v.string(), 'foo'),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        nullable: true,
        default: 'foo',
      });
    });

    test('should convert nullable schema with default', () => {
      expect(
        convertSchema(
          {},
          v.nullable(v.string(), 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        anyOf: [{ type: 'string' }, { type: 'null' }],
        default: 'foo',
      });
      expect(
        convertSchema(
          {},
          v.nullable(v.string(), () => 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        anyOf: [{ type: 'string' }, { type: 'null' }],
        default: 'foo',
      });
    });

    test('should convert nullish schema without default', () => {
      expect(
        convertSchema({}, v.nullish(v.string()), undefined, createContext())
      ).toStrictEqual({
        anyOf: [{ type: 'string' }, { type: 'null' }],
      });
    });

    test('should convert nullish schema for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.nullish(v.number()),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'number',
        nullable: true,
      });
    });

    test('should convert nullish schema with default for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.nullish(v.number(), 42),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'number',
        nullable: true,
        default: 42,
      });
    });

    test('should convert nullish schema with default', () => {
      expect(
        convertSchema(
          {},
          v.nullish(v.string(), 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        anyOf: [{ type: 'string' }, { type: 'null' }],
        default: 'foo',
      });
      expect(
        convertSchema(
          {},
          v.nullable(v.string(), () => 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        anyOf: [{ type: 'string' }, { type: 'null' }],
        default: 'foo',
      });
    });

    test('should convert never schema', () => {
      expect(
        convertSchema({}, v.never(), undefined, createContext())
      ).toStrictEqual({
        not: {},
      });
    });

    test('should convert exact optional schema without default', () => {
      expect(
        convertSchema(
          {},
          v.exactOptional(v.string()),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
      });
    });

    test('should convert exact optional schema with default', () => {
      expect(
        convertSchema(
          {},
          v.exactOptional(v.string(), 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        default: 'foo',
      });
      expect(
        convertSchema(
          {},
          v.exactOptional(v.string(), () => 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        default: 'foo',
      });
    });

    test('should convert optional schema without default', () => {
      expect(
        convertSchema({}, v.optional(v.string()), undefined, createContext())
      ).toStrictEqual({
        type: 'string',
      });
    });

    test('should convert optional schema with default', () => {
      expect(
        convertSchema(
          {},
          v.optional(v.string(), 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        default: 'foo',
      });
      expect(
        convertSchema(
          {},
          v.optional(v.string(), () => 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        default: 'foo',
      });
    });

    test('should convert undefinedable schema without default', () => {
      expect(
        convertSchema(
          {},
          v.undefinedable(v.string()),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
      });
    });

    test('should convert undefinedable schema with default', () => {
      expect(
        convertSchema(
          {},
          v.undefinedable(v.string(), 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        default: 'foo',
      });
      expect(
        convertSchema(
          {},
          v.undefinedable(v.string(), () => 'foo'),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        default: 'foo',
      });
    });

    test('should convert supported literal schema', () => {
      expect(
        convertSchema({}, v.literal(true), undefined, createContext())
      ).toStrictEqual({
        const: true,
      });
      expect(
        convertSchema({}, v.literal(123), undefined, createContext())
      ).toStrictEqual({
        const: 123,
      });
      expect(
        convertSchema({}, v.literal('foo'), undefined, createContext())
      ).toStrictEqual({
        const: 'foo',
      });
    });

    test('should convert literal schema for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.literal('test'),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        enum: ['test'],
      });
      expect(
        convertSchema(
          {},
          v.literal(42),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        enum: [42],
      });
      expect(
        convertSchema(
          {},
          v.literal(true),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        enum: [true],
      });
    });

    test('should throw error for unsupported literal schema', () => {
      const schema1 = v.literal(123n);
      const schema2 = v.literal(Symbol('foo'));
      const error = 'The value of the "literal" schema is not JSON compatible.';
      expect(() =>
        convertSchema({}, schema1, undefined, createContext())
      ).toThrowError(error);
      expect(() =>
        convertSchema({}, schema1, { errorMode: 'throw' }, createContext())
      ).toThrowError(error);
      expect(() =>
        convertSchema({}, schema2, undefined, createContext())
      ).toThrowError(error);
      expect(() =>
        convertSchema({}, schema2, { errorMode: 'throw' }, createContext())
      ).toThrowError(error);
    });

    test.each(['draft-07', 'draft-2020-12', 'openapi-3.0'] as const)(
      'should reject non-finite numeric literals for %s',
      (target) => {
        for (const literal of [NaN, Infinity, -Infinity]) {
          expect(() =>
            convertSchema({}, v.literal(literal), { target }, createContext())
          ).toThrowError(
            'The value of the "literal" schema is not JSON compatible.'
          );
        }
      }
    );

    test('should warn error for unsupported literal schema', () => {
      expect(
        convertSchema(
          {},
          v.literal(123n),
          { errorMode: 'warn' },
          createContext()
        )
      ).toStrictEqual({});
      expect(console.warn).toHaveBeenLastCalledWith(
        'The value of the "literal" schema is not JSON compatible.'
      );
      const symbol = Symbol('foo');
      expect(
        convertSchema(
          {},
          v.literal(symbol),
          { errorMode: 'warn' },
          createContext()
        )
      ).toStrictEqual({});
      expect(console.warn).toHaveBeenLastCalledWith(
        'The value of the "literal" schema is not JSON compatible.'
      );
    });

    test.each(['warn', 'ignore'] as const)(
      'should skip unsupported literal values in %s mode',
      (errorMode) => {
        for (const target of [
          'draft-07',
          'draft-2020-12',
          'openapi-3.0',
        ] as const) {
          for (const value of [NaN, Infinity, -Infinity, 123n, Symbol('foo')]) {
            expect(
              convertSchema(
                { title: 'foo' },
                v.literal(value),
                { target, errorMode },
                createContext()
              )
            ).toStrictEqual({ title: 'foo' });
            if (errorMode === 'warn') {
              expect(console.warn).toHaveBeenLastCalledWith(
                'The value of the "literal" schema is not JSON compatible.'
              );
            }
          }
        }
      }
    );

    test('should convert enum schema', () => {
      enum TestEnum {
        KEY1,
        KEY2,
        KEY3 = 'foo',
        KEY4 = 123,
      }
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          v.enum(TestEnum),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: ['string', 'number'],
        enum: [0, 1, 'foo', 123],
      });

      enum TestOnlyNumbersEnum {
        KEY1,
        KEY2,
      }
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          v.enum(TestOnlyNumbersEnum),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'number',
        enum: [0, 1],
      });

      enum TestOnlyStringsEnum {
        KEY1 = 'key1',
        KEY2 = 'key2',
      }
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          v.enum(TestOnlyStringsEnum),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        enum: ['key1', 'key2'],
      });
    });

    test('should preserve finite numeric enum and picklist options', () => {
      for (const schema of [
        v.enum<v.Enum>({ ZERO: 0, NEGATIVE: -1.5, LARGE: Number.MAX_VALUE }),
        v.picklist([0, -1.5, Number.MAX_VALUE]),
      ]) {
        expect(
          convertSchema({}, schema, undefined, createContext())
        ).toStrictEqual({
          type: 'number',
          enum: [0, -1.5, Number.MAX_VALUE],
        });
      }
    });

    test('should convert enum schema for openapi-3.0', () => {
      enum TestEnum {
        KEY1,
        KEY2,
        KEY3 = 'foo',
        KEY4 = 123,
      }
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          v.enum(TestEnum),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        enum: [0, 1, 'foo', 123],
      });

      enum TestOnlyNumbersEnum {
        KEY1,
        KEY2,
      }
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          v.enum(TestOnlyNumbersEnum),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'number',
        enum: [0, 1],
      });

      enum TestOnlyStringsEnum {
        KEY1 = 'key1',
        KEY2 = 'key2',
      }
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          v.enum(TestOnlyStringsEnum),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        enum: ['key1', 'key2'],
      });
    });

    test.each(['draft-07', 'draft-2020-12', 'openapi-3.0'] as const)(
      'should throw error for non-finite enum option for %s',
      (target) => {
        for (const option of [NaN, Infinity, -Infinity]) {
          const schema = v.enum<v.Enum>({ KEY1: 1, KEY2: option });
          const error =
            'An option of the "enum" schema is not JSON compatible.';
          expect(() =>
            convertSchema({}, schema, { target }, createContext())
          ).toThrowError(error);
          expect(() =>
            convertSchema(
              {},
              schema,
              { target, errorMode: 'throw' },
              createContext()
            )
          ).toThrowError(error);
        }
      }
    );

    test.each(['warn', 'ignore'] as const)(
      'should skip non-finite enum options in %s mode',
      (errorMode) => {
        for (const target of [
          'draft-07',
          'draft-2020-12',
          'openapi-3.0',
        ] as const) {
          for (const option of [NaN, Infinity, -Infinity]) {
            expect(
              convertSchema(
                { title: 'foo' },
                v.enum<v.Enum>({ KEY1: 1, KEY2: option }),
                { target, errorMode },
                createContext()
              )
            ).toStrictEqual({ title: 'foo' });
            if (errorMode === 'warn') {
              expect(console.warn).toHaveBeenLastCalledWith(
                'An option of the "enum" schema is not JSON compatible.'
              );
            }
          }
        }
      }
    );

    test('should convert supported picklist schema', () => {
      expect(
        convertSchema(
          {},
          v.picklist(['foo', 123, 'bar', 456]),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: ['string', 'number'],
        enum: ['foo', 123, 'bar', 456],
      });

      expect(
        convertSchema(
          {},
          v.picklist(['foo', 'bar']),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        enum: ['foo', 'bar'],
      });

      expect(
        convertSchema({}, v.picklist([123, 456]), undefined, createContext())
      ).toStrictEqual({
        type: 'number',
        enum: [123, 456],
      });
    });

    test('should convert supported picklist schema for openapi-3.0', () => {
      expect(
        convertSchema(
          {},
          v.picklist(['foo', 123, 'bar', 456]),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        enum: ['foo', 123, 'bar', 456],
      });

      expect(
        convertSchema(
          {},
          v.picklist(['foo', 'bar']),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        enum: ['foo', 'bar'],
      });

      expect(
        convertSchema(
          {},
          v.picklist([123, 456]),
          { target: 'openapi-3.0' },
          createContext()
        )
      ).toStrictEqual({
        type: 'number',
        enum: [123, 456],
      });
    });

    test('should throw error for unsupported picklist schema', () => {
      const schema = v.picklist([123n, 456n]);
      const error =
        'An option of the "picklist" schema is not JSON compatible.';
      expect(() =>
        convertSchema({}, schema, undefined, createContext())
      ).toThrowError(error);
      expect(() =>
        convertSchema({}, schema, { errorMode: 'throw' }, createContext())
      ).toThrowError(error);
    });

    test('should warn error for unsupported picklist schema', () => {
      expect(
        convertSchema(
          {},
          v.picklist([123n, 456n]),
          { errorMode: 'warn' },
          createContext()
        )
      ).toStrictEqual({});
      expect(console.warn).toHaveBeenLastCalledWith(
        'An option of the "picklist" schema is not JSON compatible.'
      );
    });

    test('should reject a boolean picklist option', () => {
      expect(() =>
        convertSchema(
          {},
          // @ts-expect-error
          v.picklist([true, 'a']),
          undefined,
          createContext()
        )
      ).toThrowError(
        'An option of the "picklist" schema is not JSON compatible.'
      );
    });

    test.each(['draft-07', 'draft-2020-12', 'openapi-3.0'] as const)(
      'should throw error for non-finite picklist option for %s',
      (target) => {
        for (const option of [NaN, Infinity, -Infinity]) {
          const schema = v.picklist([1, option]);
          const error =
            'An option of the "picklist" schema is not JSON compatible.';
          expect(() =>
            convertSchema({}, schema, { target }, createContext())
          ).toThrowError(error);
          expect(() =>
            convertSchema(
              {},
              schema,
              { target, errorMode: 'throw' },
              createContext()
            )
          ).toThrowError(error);
        }
      }
    );

    test.each(['warn', 'ignore'] as const)(
      'should skip unsupported picklist options in %s mode',
      (errorMode) => {
        for (const target of [
          'draft-07',
          'draft-2020-12',
          'openapi-3.0',
        ] as const) {
          for (const option of [NaN, Infinity, -Infinity, 123n]) {
            expect(
              convertSchema(
                { title: 'foo' },
                v.picklist([1, option]),
                { target, errorMode },
                createContext()
              )
            ).toStrictEqual({ title: 'foo' });
            if (errorMode === 'warn') {
              expect(console.warn).toHaveBeenLastCalledWith(
                'An option of the "picklist" schema is not JSON compatible.'
              );
            }
          }
        }
      }
    );

    test('should convert union schema', () => {
      expect(
        convertSchema(
          {},
          v.union([v.string(), v.boolean()]),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        anyOf: [{ type: 'string' }, { type: 'boolean' }],
      });
    });

    test('should convert variant schema', () => {
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.literal('foo'), foo: v.string() }),
            v.object({ type: v.literal('bar'), bar: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        oneOf: [
          {
            type: 'object',
            properties: {
              type: { const: 'foo' },
              foo: { type: 'string' },
            },
            required: ['type', 'foo'],
          },
          {
            type: 'object',
            properties: {
              type: { const: 'bar' },
              bar: { type: 'number' },
            },
            required: ['type', 'bar'],
          },
        ],
      });
    });

    test('should convert variant schema with shared literal discriminator to anyOf', () => {
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.literal('dog'), name: v.string() }),
            v.object({ type: v.literal('dog'), breed: v.string() }),
            v.object({ type: v.literal('cat'), indoor: v.boolean() }),
          ]),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        anyOf: [
          {
            type: 'object',
            properties: {
              type: { const: 'dog' },
              name: { type: 'string' },
            },
            required: ['type', 'name'],
          },
          {
            type: 'object',
            properties: {
              type: { const: 'dog' },
              breed: { type: 'string' },
            },
            required: ['type', 'breed'],
          },
          {
            type: 'object',
            properties: {
              type: { const: 'cat' },
              indoor: { type: 'boolean' },
            },
            required: ['type', 'indoor'],
          },
        ],
      });
    });

    test('should convert variant schema with overlapping picklist, optional, nullable, or unbounded discriminators to anyOf', () => {
      enum SharedA {
        Foo = 'foo',
        Bar = 'bar',
      }
      enum SharedB {
        Bar = 'bar',
        Baz = 'baz',
      }

      // Picklist overlap
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.picklist(['a', 'b']), a: v.string() }),
            v.object({ type: v.literal('b'), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      // Enum overlap
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.enum(SharedA), a: v.string() }),
            v.object({ type: v.enum(SharedB), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      // Optional / exactOptional / nullish overlaps on missing key or null
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.optional(v.literal('a')), a: v.string() }),
            v.object({ type: v.exactOptional(v.literal('b')), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.nullable(v.literal('a')), a: v.string() }),
            v.object({ type: v.null(), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.nullish(v.literal('a')), a: v.string() }),
            v.object({ type: v.nullable(v.literal('b')), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.nullish(v.literal('a')), a: v.string() }),
            v.object({ type: v.optional(v.literal('b')), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      // Boolean, union, intersect, -0 vs 0, and unbounded discriminators
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.boolean(), a: v.string() }),
            v.object({ type: v.literal(true), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({
              type: v.union([v.literal('a'), v.string()]),
              a: v.string(),
            }),
            v.object({ type: v.literal('b'), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.intersect([]), a: v.string() }),
            v.object({ type: v.literal('b'), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.literal(0), a: v.string() }),
            v.object({ type: v.literal(-0), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.nullable(v.string()), a: v.string() }),
            v.object({ type: v.literal('b'), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      // Non-JSON-compatible literal/picklist under ignore mode becomes `{}`
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.literal(1n), a: v.string() }),
            v.object({ type: v.literal('a'), b: v.string() }),
          ]),
          { errorMode: 'ignore' },
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.picklist([1n, 'x']), a: v.string() }),
            v.object({ type: v.literal('a'), b: v.string() }),
          ]),
          { errorMode: 'ignore' },
          createContext()
        )
      ).toHaveProperty('anyOf');

      // Piped optional discriminator still omits key from `required` in output mode
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({
              type: v.pipe(
                v.optional(v.literal('a')),
                v.transform((x) => x ?? 'a'),
                v.literal('a')
              ),
              a: v.string(),
            }),
            v.object({ type: v.optional(v.literal('b')), b: v.string() }),
          ]),
          { typeMode: 'output' },
          createContext()
        )
      ).toHaveProperty('anyOf');

      // Metadata overriding validation keywords, transforms, and non-stopping input transforms
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({
              type: v.pipe(v.literal('a'), v.metadata({ const: 'b' })),
              a: v.string(),
            }),
            v.object({ type: v.literal('b'), b: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({
              type: v.pipe(
                v.literal('a'),
                v.brand('Tag'),
                v.metadata({ const: 'b' })
              ),
              a: v.string(),
            }),
            v.object({ type: v.literal('b'), b: v.number() }),
          ]),
          { typeMode: 'input', errorMode: 'ignore' },
          createContext()
        )
      ).toHaveProperty('anyOf');

      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.pipe(
              v.object({ type: v.literal('a'), a: v.string() }),
              v.transform((x) => x)
            ),
            v.object({ type: v.literal('b'), b: v.number() }),
          ]),
          { errorMode: 'ignore' },
          createContext()
        )
      ).toHaveProperty('anyOf');

      // Nested variant with unbounded discriminator option
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.literal('a'), a: v.string() }),
            v.variant('sub', [
              v.object({ type: v.string(), sub: v.literal('1') }),
            ]),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('anyOf');
    });

    test('should keep oneOf for variant schemas with provably disjoint discriminators', () => {
      // Single-option variant
      expect(
        convertSchema(
          {},
          v.variant('type', [v.object({ type: v.string(), a: v.string() })]),
          undefined,
          createContext()
        )
      ).toHaveProperty('oneOf');

      // Disjoint picklist, union, intersect, boolean, null, never, undefinedable, and distinct primitive types
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({ type: v.picklist(['a', 'b']), a: v.string() }),
            v.object({
              type: v.union([v.literal('c'), v.literal('d')]),
              c: v.number(),
            }),
            v.object({
              type: v.intersect([
                v.picklist(['e', 'f']),
                v.picklist(['f', 'g']),
              ]),
              f: v.string(),
            }),
            v.object({
              type: v.intersect([v.string(), v.literal('h')]),
              h: v.string(),
            }),
            v.object({ type: v.boolean(), flag: v.boolean() }),
            v.object({ type: v.null(), empty: v.string() }),
            v.object({ type: v.never(), impossible: v.string() }),
            v.object({ type: v.literal(1), num: v.number() }),
            v.object({ type: v.literal('1'), str: v.string() }),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('oneOf');

      // Single optional + undefinedable + annotation metadata pipes
      expect(
        convertSchema(
          {},
          v.variant('type', [
            v.object({
              type: v.pipe(
                v.optional(v.literal('a')),
                v.metadata({ description: 'Option A' })
              ),
              a: v.string(),
            }),
            v.pipe(
              v.object({
                type: v.undefinedable(v.literal('b')),
                b: v.number(),
              }),
              v.description('Option B')
            ),
          ]),
          undefined,
          createContext()
        )
      ).toHaveProperty('oneOf');

      // Nested variants: disjoint outer stays oneOf, overlapping outer becomes anyOf
      const nestedDisjoint = convertSchema(
        {},
        v.variant('type', [
          v.object({ type: v.literal('a'), a: v.string() }),
          v.variant('sub', [
            v.object({ type: v.literal('b'), sub: v.literal('1') }),
            v.object({ type: v.literal('b'), sub: v.literal('2') }),
          ]),
        ]),
        undefined,
        createContext()
      );
      expect(nestedDisjoint).toHaveProperty('oneOf');
      expect(nestedDisjoint.oneOf?.[1]).toHaveProperty('oneOf');

      const nestedOverlapping = convertSchema(
        {},
        v.variant('type', [
          v.object({ type: v.literal('b'), extra: v.string() }),
          v.variant('sub', [
            v.object({ type: v.literal('b'), sub: v.literal('1') }),
            v.object({ type: v.literal('c'), sub: v.literal('2') }),
          ]),
        ]),
        undefined,
        createContext()
      );
      expect(nestedOverlapping).toHaveProperty('anyOf');
      expect(nestedOverlapping.anyOf?.[1]).toHaveProperty('oneOf');
    });

    test('should convert intersect schema', () => {
      expect(
        convertSchema(
          {},
          v.intersect([
            v.object({ foo: v.string() }),
            v.object({ bar: v.number() }),
          ]),
          undefined,
          createContext()
        )
      ).toStrictEqual({
        allOf: [
          {
            type: 'object',
            properties: {
              foo: { type: 'string' },
            },
            required: ['foo'],
          },
          {
            type: 'object',
            properties: {
              bar: { type: 'number' },
            },
            required: ['bar'],
          },
        ],
      });
    });

    test('should convert simple lazy schema without definitions', () => {
      const stringSchema = v.string();
      const lazyGetter = () => stringSchema;
      const context = createContext();
      expect(
        convertSchema({}, v.lazy(lazyGetter), undefined, context)
      ).toStrictEqual({ $ref: '#/$defs/0' });
      expect(context).toStrictEqual({
        definitions: { '0': { type: 'string' } },
        referenceMap: new ReferenceMap().set(stringSchema, '0'),
        getterMap: new Map().set(lazyGetter, stringSchema),
      });
    });

    test('should convert simple lazy schema with definitions', () => {
      const stringSchema = v.string();
      const lazyGetter = () => stringSchema;
      const context = createContext({
        definitions: { testSchema: { type: 'string' } },
        referenceMap: new ReferenceMap().set(stringSchema, 'stringSchema'),
      });
      expect(
        convertSchema(
          {},
          v.lazy(lazyGetter),
          { definitions: { stringSchema } },
          context
        )
      ).toStrictEqual({ $ref: '#/$defs/stringSchema' });
      expect(context).toStrictEqual({
        definitions: { testSchema: { type: 'string' } },
        referenceMap: new ReferenceMap().set(stringSchema, 'stringSchema'),
        getterMap: new Map().set(lazyGetter, stringSchema),
      });
    });

    test('should not reuse taken key for generated reference ID', () => {
      const numberSchema = v.number();
      const stringSchema = v.string();
      const lazyGetter = () => stringSchema;
      const createTakenContext = () =>
        createContext({
          definitions: { '0': { type: 'number' } },
          referenceMap: new ReferenceMap().set(numberSchema, '0'),
        });

      const firstContext = createTakenContext();
      expect(
        convertSchema({}, v.lazy(lazyGetter), undefined, firstContext)
      ).toStrictEqual({ $ref: '#/$defs/1' });
      expect(firstContext).toStrictEqual({
        definitions: { '0': { type: 'number' }, '1': { type: 'string' } },
        referenceMap: new ReferenceMap()
          .set(numberSchema, '0')
          .set(stringSchema, '1'),
        getterMap: new Map().set(lazyGetter, stringSchema),
      });

      // Hint: The second conversion must return the same reference ID as the
      // first one, as the ID only depends on the conversion context.
      const secondContext = createTakenContext();
      expect(
        convertSchema({}, v.lazy(lazyGetter), undefined, secondContext)
      ).toStrictEqual({ $ref: '#/$defs/1' });
    });

    test('should skip taken keys for every generated reference ID', () => {
      const takenSchema = v.number();
      const wrappedSchemas = [v.string(), v.boolean(), v.null()];
      const context = createContext({
        definitions: { '1': { type: 'number' } },
        referenceMap: new ReferenceMap().set(takenSchema, '1'),
      });

      // Hint: Reference IDs are allocated one after the other within a single
      // context, so every allocation must skip the taken `'1'` key, not just
      // the first one.
      for (const [index, wrappedSchema] of wrappedSchemas.entries()) {
        expect(
          convertSchema(
            {},
            v.lazy(() => wrappedSchema),
            undefined,
            context
          )
        ).toStrictEqual({ $ref: `#/$defs/${['0', '2', '3'][index]}` });
      }

      expect(context.definitions).toStrictEqual({
        '0': { type: 'string' },
        '1': { type: 'number' },
        '2': { type: 'boolean' },
        '3': { type: 'null' },
      });
      expect([...context.referenceMap.values()]).toStrictEqual([
        '1',
        '0',
        '2',
        '3',
      ]);
    });

    test('should convert recursive lazy schema with static getter', () => {
      // Returns a static reference that never changes
      const lazyGetter = () => nodeSchema;
      const nodeSchema: v.GenericSchema = v.object({
        node: v.optional(v.lazy(lazyGetter)),
      });
      const context = createContext();
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          nodeSchema,
          undefined,
          context
        )
      ).toStrictEqual({
        type: 'object',
        properties: { node: { $ref: '#/$defs/0' } },
        required: [],
      });
      expect(context).toStrictEqual({
        definitions: {
          '0': {
            type: 'object',
            properties: { node: { $ref: '#/$defs/0' } },
            required: [],
          },
        },
        referenceMap: new ReferenceMap().set(nodeSchema, '0'),
        getterMap: new Map().set(lazyGetter, nodeSchema),
      });
    });

    test('should convert recursive lazy schema with dynamic getter', () => {
      // Returns a dynamic reference that always changes
      const lazyGetter = () => v.nullable(nodeSchema);
      const nodeSchema: v.GenericSchema = v.object({
        node: v.lazy(lazyGetter),
      });
      const context = createContext();
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          nodeSchema,
          undefined,
          context
        )
      ).toStrictEqual({
        type: 'object',
        properties: { node: { $ref: '#/$defs/0' } },
        required: ['node'],
      });
      expect(context).toStrictEqual({
        definitions: {
          '0': {
            anyOf: [
              {
                type: 'object',
                properties: { node: { $ref: '#/$defs/0' } },
                required: ['node'],
              },
              { type: 'null' },
            ],
          },
        },
        referenceMap: new ReferenceMap().set(expect.any(Object), '0'),
        getterMap: new Map().set(lazyGetter, expect.any(Object)),
      });
    });

    test('should convert simple lazy schema without custom reference ID', () => {
      const wrappedSchema = v.string();
      expect(
        convertSchema(
          {},
          v.lazy(() => wrappedSchema),
          {
            overrideRef({ valibotSchema }) {
              if (valibotSchema === wrappedSchema) {
                return '#/$custom/reference';
              }
            },
          },
          createContext()
        )
      ).toStrictEqual({ $ref: '#/$custom/reference' });
    });
  });

  describe('other schemas', () => {
    test('should throw error for unsupported file schema', () => {
      const schema = v.file();
      const error = 'The "file" schema cannot be converted to JSON Schema.';
      expect(() =>
        convertSchema(
          {},
          // @ts-expect-error
          schema,
          undefined,
          createContext()
        )
      ).toThrowError(error);
      expect(() =>
        convertSchema(
          {},
          // @ts-expect-error
          schema,
          { errorMode: 'throw' },
          createContext()
        )
      ).toThrowError(error);
    });

    test('should warn error for unsupported file schema', () => {
      expect(
        // @ts-expect-error
        convertSchema({}, v.file(), { errorMode: 'warn' }, createContext())
      ).toStrictEqual({});
      expect(console.warn).toHaveBeenLastCalledWith(
        'The "file" schema cannot be converted to JSON Schema.'
      );
    });
  });

  describe('custom config', () => {
    test('should allow overriding schemas with unsupported values', () => {
      for (const [schema, error] of [
        [
          v.literal(Infinity),
          'The value of the "literal" schema is not JSON compatible.',
        ],
        [
          v.enum<v.Enum>({ KEY1: Infinity }),
          'An option of the "enum" schema is not JSON compatible.',
        ],
        [
          v.picklist([Infinity]),
          'An option of the "picklist" schema is not JSON compatible.',
        ],
      ] as const) {
        expect(
          convertSchema(
            { title: 'foo' },
            schema,
            {
              overrideSchema({ jsonSchema, errors }) {
                expect(jsonSchema).toStrictEqual({ title: 'foo' });
                expect(errors).toStrictEqual([error]);
                return { type: 'string' };
              },
            },
            createContext()
          )
        ).toStrictEqual({ type: 'string' });
      }
    });

    test('should override JSON Schema and suppress error', () => {
      expect(() =>
        convertSchema(
          {},
          // @ts-expect-error
          v.date(),
          { overrideSchema: () => null },
          createContext()
        )
      ).toThrowError('The "date" schema cannot be converted to JSON Schema.');
      expect(
        convertSchema(
          {},
          // @ts-expect-error
          v.date(),
          {
            overrideSchema({ valibotSchema }) {
              if (valibotSchema.type === 'date') {
                return { type: 'string', format: 'date-time' };
              }
            },
          },
          createContext()
        )
      ).toStrictEqual({
        type: 'string',
        format: 'date-time',
      });
    });
  });
});

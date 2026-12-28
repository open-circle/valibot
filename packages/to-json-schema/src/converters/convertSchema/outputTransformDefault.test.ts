import * as v from 'valibot';
import { describe, expect, test } from 'vitest';
import { createContext } from '../../vitest/index.ts';
import { convertSchema } from './convertSchema.ts';

describe('typeMode output default values', () => {
  test('omits raw input default when wrapped pipeline transforms', () => {
    const schema = v.optional(
      v.pipe(v.string(), v.transform(Number), v.number()),
      '8080'
    );
    expect(
      convertSchema({}, schema, { typeMode: 'output' }, createContext())
    ).toStrictEqual({ type: 'number' });
  });

  test('omits raw input default for nullish transforming wrapper', () => {
    const schema = v.nullish(
      v.pipe(v.string(), v.transform(Number), v.number()),
      '8080'
    );
    expect(
      convertSchema({}, schema, { typeMode: 'output' }, createContext())
    ).toStrictEqual({ anyOf: [{ type: 'number' }, { type: 'null' }] });
  });

  test('keeps default when wrapped pipeline does not transform', () => {
    const schema = v.optional(v.pipe(v.string(), v.minLength(1)), 'foo');
    expect(
      convertSchema({}, schema, { typeMode: 'output' }, createContext())
    ).toStrictEqual({ type: 'string', minLength: 1, default: 'foo' });
  });

  test('keeps null default for transformed nullable schema', () => {
    const schema = v.nullable(
      v.pipe(v.string(), v.transform(Number), v.number()),
      null
    );
    expect(
      convertSchema({}, schema, { typeMode: 'output' }, createContext())
    ).toStrictEqual({
      anyOf: [{ type: 'number' }, { type: 'null' }],
      default: null,
    });
  });

  test('omits default when transformation is nested in object', () => {
    const schema = v.optional(
      v.object({
        value: v.pipe(v.string(), v.transform(Number), v.number()),
      }),
      { value: '1' }
    );
    expect(
      convertSchema({}, schema, { typeMode: 'output' }, createContext())
    ).toStrictEqual({
      type: 'object',
      properties: { value: { type: 'number' } },
      required: ['value'],
    });
  });
});

import * as v from 'valibot';
import { describe, expect, test } from 'vitest';
import { createContext } from '../../vitest/index.ts';
import { convertSchema } from './convertSchema.ts';

describe('openapi-3.0 empty required array', () => {
  test('omits required when an object has no required keys', () => {
    const schema = v.object({
      nickname: v.optional(v.string()),
      bio: v.nullish(v.string()),
    });

    expect(
      convertSchema({}, schema, { target: 'openapi-3.0' }, createContext())
    ).toStrictEqual({
      type: 'object',
      properties: {
        nickname: { type: 'string' },
        bio: { type: 'string', nullable: true },
      },
    });
  });

  test('keeps required for other targets', () => {
    const result = convertSchema(
      {},
      v.object({ nickname: v.optional(v.string()) }),
      undefined,
      createContext()
    ) as { required?: string[] };

    expect(result.required).toEqual([]);
  });
});

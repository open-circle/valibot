import * as v from 'valibot';
import { describe, expect, test } from 'vitest';
import { createContext } from '../../vitest/index.ts';
import { convertSchema } from './convertSchema.ts';

describe('typeMode input with transformations', () => {
  test.each([
    [v.pipe(v.string(), v.trim(), v.minLength(1)), { type: 'string' }],
    [
      v.pipe(v.string(), v.toUpperCase(), v.startsWith('A')),
      { type: 'string' },
    ],
    [v.pipe(v.number(), v.toMinValue(10), v.minValue(10)), { type: 'number' }],
    [
      v.pipe(
        v.array(v.number()),
        v.filterItems((n) => n > 0),
        v.maxLength(2)
      ),
      { type: 'array', items: { type: 'number' } },
    ],
  ] as const)('stops before transformation action', (schema, expected) => {
    expect(
      convertSchema({}, schema, { typeMode: 'input' }, createContext())
    ).toStrictEqual(expected);
  });
});

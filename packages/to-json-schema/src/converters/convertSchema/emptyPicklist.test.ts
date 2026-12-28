import * as v from 'valibot';
import { describe, expect, test } from 'vitest';
import { createContext } from '../../vitest/index.ts';
import { convertSchema } from './convertSchema.ts';

describe('empty picklist', () => {
  test.each([undefined, 'draft-2020-12', 'openapi-3.0'] as const)(
    'emits always-failing schema for %s',
    (target) => {
      expect(
        convertSchema(
          {},
          v.picklist([]),
          target ? { target } : undefined,
          createContext()
        )
      ).toStrictEqual({ type: 'string', not: {} });
    }
  );

  test('keeps supported pipeline actions convertible', () => {
    const result = convertSchema(
      {},
      v.pipe(v.picklist([]), v.minLength(1)),
      undefined,
      createContext()
    );
    expect(result).toMatchObject({ type: 'string', not: {}, minLength: 1 });
  });
});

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
      ).toStrictEqual({ not: {} });
    }
  );
});

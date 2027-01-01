import { describe, expect, test, vi } from 'vitest';
import {
  pipe,
  pipeAsync,
  safeParse,
  safeParseAsync,
} from '../../methods/index.ts';
import { object, string } from '../../schemas/index.ts';
import { partialCheck } from './partialCheck.ts';
import { partialCheckAsync } from './partialCheckAsync.ts';

describe('partialCheck with numeric object keys', () => {
  test.each([0, -1, 1.5])('should skip an invalid selected key %s', (key) => {
    const requirement = vi.fn((input: Record<number, string>) =>
      input[key].startsWith('a')
    );
    const schema = pipe(
      object({ [key]: string() }),
      partialCheck([[key]], requirement)
    );
    expect(safeParse(schema, { [key]: null }).success).toBe(false);
    expect(requirement).not.toHaveBeenCalled();
    expect(safeParse(schema, { [key]: 'abc' }).success).toBe(true);
    expect(requirement).toHaveBeenCalledOnce();
  });

  test.each([0, -1, 1.5])(
    'should skip an invalid selected key %s asynchronously',
    async (key) => {
      const requirement = vi.fn(async (input: Record<number, string>) =>
        input[key].startsWith('a')
      );
      const schema = pipeAsync(
        object({ [key]: string() }),
        partialCheckAsync([[key]], requirement)
      );
      expect((await safeParseAsync(schema, { [key]: null })).success).toBe(
        false
      );
      expect(requirement).not.toHaveBeenCalled();
      expect((await safeParseAsync(schema, { [key]: 'abc' })).success).toBe(
        true
      );
      expect(requirement).toHaveBeenCalledOnce();
    }
  );

  test('should still check a valid selected key when another key is invalid', () => {
    const requirement = vi.fn((input: { 0: string }) =>
      input[0].startsWith('a')
    );
    const schema = pipe(
      object({ 0: string(), 1: string(), '00': string() }),
      partialCheck([[0]], requirement)
    );
    expect(safeParse(schema, { 0: 'abc', 1: null, '00': null }).success).toBe(
      false
    );
    expect(requirement).toHaveBeenCalledOnce();
  });
});

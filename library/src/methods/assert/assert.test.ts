import { describe, expect, test, vi } from 'vitest';
import { transform } from '../../actions/index.ts';
import { number, object, string } from '../../schemas/index.ts';
import {
  deleteGlobalConfig,
  deleteGlobalMessage,
  setGlobalConfig,
  setGlobalMessage,
} from '../../storages/index.ts';
import { pipe } from '../pipe/index.ts';
import { assert } from './assert.ts';

describe('assert', () => {
  const entries = {
    key: pipe(
      string(),
      transform((input) => input.length)
    ),
  };

  test('should not throw for valid input', () => {
    expect(() => assert(string(), 'foo')).not.toThrowError();
    expect(() => assert(number(), 123)).not.toThrowError();
    expect(() => assert(object(entries), { key: 'foo' })).not.toThrowError();
  });

  test('should throw for invalid input', () => {
    expect(() => assert(string(), 123)).toThrowError();
    expect(() => assert(number(), 'foo')).toThrowError();
    expect(() => assert(object(entries), null)).toThrowError();
  });

  test('should reuse the abort early config without global settings', () => {
    const schema = string();
    const run = vi.spyOn(schema, '~run');
    assert(schema, 'foo');
    assert(schema, 'bar');
    expect(run.mock.calls[0][1]).toBe(run.mock.calls[1][1]);
    expect(run.mock.calls[0][1].abortEarly).toBe(true);
  });

  test('should use the global language and still abort early', () => {
    setGlobalConfig({ lang: 'de', abortEarly: false });
    setGlobalMessage(() => 'Ungültig', 'de');
    try {
      const schema = object({ first: string(), second: string() });
      expect(() => assert(schema, { first: 123, second: 456 })).toThrowError(
        expect.objectContaining({
          issues: [
            expect.objectContaining({
              message: 'Ungültig',
              lang: 'de',
              abortEarly: true,
            }),
          ],
        })
      );
    } finally {
      deleteGlobalMessage('de');
      deleteGlobalConfig();
    }
  });
});

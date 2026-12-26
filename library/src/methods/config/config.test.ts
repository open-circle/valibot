import { describe, expect, test, vi } from 'vitest';
import { number, object, objectAsync, string } from '../../schemas/index.ts';
import type { BaseIssue, Config } from '../../types/index.ts';
import { pick } from '../pick/index.ts';
import { config } from './config.ts';

describe('config', () => {
  test('should return copy of passed schema', () => {
    expect(config(string(), {})).toStrictEqual({
      kind: 'schema',
      type: 'string',
      reference: string,
      expects: 'string',
      async: false,
      message: undefined,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    });
  });

  test('should override config of schema', () => {
    const schema = string();
    // @ts-expect-error
    schema['~run'] = vi.fn(schema['~run']);
    const dataset = { value: 'foo' };
    const globalConfig: Config<BaseIssue<unknown>> = {
      lang: 'de',
    };
    const localConfig: Config<BaseIssue<unknown>> = {
      abortPipeEarly: true,
    };
    config(schema, localConfig)['~run'](dataset, globalConfig);
    expect(schema['~run']).toHaveBeenCalledWith(dataset, {
      ...globalConfig,
      ...localConfig,
    });
  });

  test('should override config of async schema', () => {
    const schema = objectAsync({ key: string() });
    // @ts-expect-error
    schema['~run'] = vi.fn(schema['~run']);
    const dataset = { value: { key: 'foo' } };
    const globalConfig: Config<BaseIssue<unknown>> = {
      lang: 'de',
    };
    const localConfig: Config<BaseIssue<unknown>> = {
      abortEarly: true,
      lang: 'en',
    };
    config(schema, localConfig)['~run'](dataset, globalConfig);
    expect(schema['~run']).toHaveBeenCalledWith(dataset, {
      ...globalConfig,
      ...localConfig,
    });
  });

  test('should respect entries of derived schema', () => {
    const schema = pick(config(object({ name: string(), age: number() }), {}), [
      'name',
    ]);
    expect(schema['~run']({ value: { name: 'foo' } }, {})).toStrictEqual({
      typed: true,
      value: { name: 'foo' },
    });
  });
});

import { describe, expect, test, vi } from 'vitest';
import { check, minLength, transformAsync } from '../../actions/index.ts';
import {
  looseObject,
  number,
  object,
  objectAsync,
  objectWithRest,
  optional,
  strictObject,
  string,
} from '../../schemas/index.ts';
import {
  deleteSpecificMessage,
  setSpecificMessage,
} from '../../storages/index.ts';
import { getDotPath } from '../../utils/index.ts';
import {
  config,
  fallback,
  message,
  partialAsync,
  pick,
  pipe,
  pipeAsync,
  requiredAsync,
} from '../index.ts';
import { cacheAsync, type SchemaWithCacheAsync } from './cacheAsync.ts';

describe('cacheAsync', () => {
  describe('should return schema object', () => {
    const schema = string();
    type Schema = typeof schema;
    const baseSchema: Omit<
      SchemaWithCacheAsync<Schema, never>,
      'cacheConfig'
    > = {
      ...schema,
      async: true,
      cache: expect.any(Object),
      '~run': expect.any(Function),
    };

    test('without cache config', () => {
      expect(cacheAsync(schema)).toStrictEqual({
        ...baseSchema,
        cacheConfig: undefined,
        '~standard': {
          version: 1,
          vendor: 'valibot',
          validate: expect.any(Function),
        },
      } satisfies SchemaWithCacheAsync<Schema, undefined>);
    });

    test('with cache config', () => {
      expect(cacheAsync(schema, { maxSize: 123 })).toStrictEqual({
        ...baseSchema,
        cacheConfig: { maxSize: 123 },
        '~standard': {
          version: 1,
          vendor: 'valibot',
          validate: expect.any(Function),
        },
      } satisfies SchemaWithCacheAsync<Schema, { maxSize: 123 }>);
    });
  });

  describe('should cache output', () => {
    test('for same input and config', async () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cacheAsync(baseSchema);
      const dataset1 = await schema['~run']({ value: 'foo' }, {});
      const dataset2 = await schema['~run']({ value: 'foo' }, {});

      expect(dataset1).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: undefined,
      });
      expect(dataset2).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: undefined,
      });
      expect(dataset1).not.toBe(dataset2);
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    test('without mixing positive and negative zero', async () => {
      const baseSchema = number();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cacheAsync(baseSchema);
      const dataset1 = await schema['~run']({ value: 0 }, {});
      const dataset2 = await schema['~run']({ value: -0 }, {});

      expect(dataset1.value).toBe(0);
      expect(dataset2.value).toBe(-0);
      expect(runSpy).toHaveBeenCalledTimes(2);
    });

    test('without reusing mutated pipe datasets', async () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = pipeAsync(
        cacheAsync(baseSchema),
        transformAsync(async (input) => `${input}!`)
      );

      await expect(schema['~run']({ value: 'foo' }, {})).resolves.toStrictEqual(
        {
          typed: true,
          value: 'foo!',
          issues: undefined,
        }
      );
      await expect(schema['~run']({ value: 'foo' }, {})).resolves.toStrictEqual(
        {
          typed: true,
          value: 'foo!',
          issues: undefined,
        }
      );
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    test('without adding the issue path of a parent schema twice', async () => {
      const schema = objectAsync({
        key: cacheAsync(pipe(string(), minLength(3))),
      });
      const dotPaths: (string | null)[] = [];
      for (let index = 0; index < 3; index++) {
        const dataset = await schema['~run']({ value: { key: 'fo' } }, {});
        dotPaths.push(getDotPath(dataset.issues![0]));
      }

      expect(dotPaths).toStrictEqual(['key', 'key', 'key']);
    });
  });

  describe('should respect config changes', () => {
    test('for lang config', async () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cacheAsync(baseSchema);
      const defaultDataset = await schema['~run']({ value: 'foo' }, {});
      const langDataset = await schema['~run'](
        { value: 'foo' },
        { lang: 'de' }
      );
      const defaultDataset2 = await schema['~run']({ value: 'foo' }, {});
      const langDataset2 = await schema['~run'](
        { value: 'foo' },
        { lang: 'de' }
      );

      expect(defaultDataset).not.toBe(langDataset);
      expect(defaultDataset).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: undefined,
      });
      expect(defaultDataset2).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: undefined,
      });
      expect(defaultDataset2).not.toBe(defaultDataset);
      expect(langDataset).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: undefined,
      });
      expect(langDataset2).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: undefined,
      });
      expect(langDataset2).not.toBe(langDataset);
      expect(runSpy).toHaveBeenCalledTimes(2);
    });

    test('for abort config', async () => {
      const schema = cacheAsync(pipe(string(), minLength(4), minLength(6)));
      const defaultDataset = await schema['~run']({ value: 'foo' }, {});
      const abortDataset = await schema['~run'](
        { value: 'foo' },
        { abortEarly: true }
      );

      expect(defaultDataset).not.toBe(abortDataset);
      expect(defaultDataset.issues).toHaveLength(2);
      expect(abortDataset.issues).toHaveLength(1);
    });

    test('for strings containing key delimiters', async () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cacheAsync(baseSchema);
      const promise1 = schema['~run'](
        { value: 'foo"|"en"|"first' },
        { lang: 'en', message: 'second' }
      );
      const promise2 = schema['~run'](
        { value: 'foo' },
        { lang: 'en', message: 'first"|"en"|"second' }
      );
      const [dataset1, dataset2] = await Promise.all([promise1, promise2]);

      expect(dataset1.value).toBe('foo"|"en"|"first');
      expect(dataset2.value).toBe('foo');
      expect(runSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('should expose cache for manual clearing', () => {
    test('to invalidate cached output', async () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cacheAsync(baseSchema);

      await expect(schema['~run']({ value: 'foo' }, {})).resolves.toStrictEqual(
        {
          typed: true,
          value: 'foo',
          issues: undefined,
        }
      );
      await expect(schema['~run']({ value: 'foo' }, {})).resolves.toStrictEqual(
        {
          typed: true,
          value: 'foo',
          issues: undefined,
        }
      );
      expect(runSpy).toHaveBeenCalledTimes(1);

      schema.cache.clear();

      await expect(schema['~run']({ value: 'foo' }, {})).resolves.toStrictEqual(
        {
          typed: true,
          value: 'foo',
          issues: undefined,
        }
      );
      expect(runSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('should deduplicate concurrent calls', () => {
    test('for matching input and config', async () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cacheAsync(baseSchema);
      const promise1 = schema['~run']({ value: 'foo' }, {});
      const promise2 = schema['~run']({ value: 'foo' }, {});
      const [dataset1, dataset2] = await Promise.all([promise1, promise2]);

      expect(dataset1).toStrictEqual(dataset2);
      expect(dataset1).not.toBe(dataset2);
      expect(runSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('should retry after rejection', () => {
    test('for later calls', async () => {
      const baseSchema = string();
      vi.spyOn(baseSchema, '~run').mockReturnValueOnce(
        Promise.reject(new Error('test error')) as never
      );
      const schema = cacheAsync(baseSchema);

      await expect(schema['~run']({ value: 'foo' }, {})).rejects.toThrow(
        'test error'
      );
      await expect(schema['~run']({ value: 'foo' }, {})).resolves.toStrictEqual(
        {
          typed: true,
          value: 'foo',
          issues: undefined,
        }
      );
    });
  });

  describe('should propagate errors', () => {
    test('to concurrent callers', async () => {
      const baseSchema = string();
      const runSpy = vi
        .spyOn(baseSchema, '~run')
        .mockReturnValue(Promise.reject(new Error('test error')) as never);
      const schema = cacheAsync(baseSchema);
      const promise1 = schema['~run']({ value: 'foo' }, {});
      const promise2 = schema['~run']({ value: 'foo' }, {});

      await expect(promise1).rejects.toThrow('test error');
      await expect(promise2).rejects.toThrow('test error');
      expect(runSpy).toHaveBeenCalledTimes(1);
    });
  });

  test('should respect entries of derived schema with warm cache', async () => {
    const schema = cacheAsync(object({ name: string(), age: number() }));
    const input = { name: 'foo', age: 42 };
    await expect(schema['~run']({ value: input }, {})).resolves.toStrictEqual({
      typed: true,
      value: input,
      issues: undefined,
    });
    await expect(
      pick(schema, ['name'])['~run']({ value: input }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
      issues: undefined,
    });
  });

  test('should respect async entries of partialAsync derived schema', async () => {
    const schema = partialAsync(
      cacheAsync(object({ name: string(), age: number() }))
    );
    await expect(
      schema['~run']({ value: { name: 'foo' } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
      issues: undefined,
    });
    await expect(
      schema['~run']({ value: { name: 'foo', age: 42 } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo', age: 42 },
      issues: undefined,
    });
    const dataset = await schema['~run'](
      { value: { name: 'foo', age: 'bar' } },
      {}
    );
    expect(dataset.value).toStrictEqual({ name: 'foo', age: 'bar' });
    expect(dataset.issues).toBeDefined();
  });

  test('should respect async entries of requiredAsync derived schema', async () => {
    const schema = requiredAsync(
      cacheAsync(object({ name: optional(string()) }))
    );
    await expect(
      schema['~run']({ value: { name: 'foo' } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
      issues: undefined,
    });
    const dataset = await schema['~run']({ value: {} }, {});
    expect(dataset.issues).toBeDefined();
  });

  test('should respect async entries of derived object variants', async () => {
    await expect(
      partialAsync(cacheAsync(looseObject({ name: string() })))['~run'](
        { value: { name: 'foo', extra: 1 } },
        {}
      )
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo', extra: 1 },
      issues: undefined,
    });
    const strictDataset = await partialAsync(
      cacheAsync(strictObject({ name: string() }))
    )['~run']({ value: { name: 'foo', extra: 1 } }, {});
    expect(strictDataset.value).toStrictEqual({ name: 'foo' });
    expect(strictDataset.issues).toBeDefined();
    await expect(
      partialAsync(cacheAsync(objectWithRest({ name: string() }, number())))[
        '~run'
      ]({ value: { name: 'foo', extra: 1 } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo', extra: 1 },
      issues: undefined,
    });
  });

  test('should return inner fallback for async entries of derived schema', async () => {
    const schema = partialAsync(
      cacheAsync(
        fallback(object({ name: string(), age: number() }), {
          name: 'anon',
          age: 0,
        })
      )
    );
    await expect(
      schema['~run']({ value: { name: 'foo' } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
      issues: undefined,
    });
    await expect(
      schema['~run']({ value: { name: 123 } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'anon', age: 0 },
      issues: undefined,
    });
  });

  test('should not bypass inner config and message wrappers for async entries', async () => {
    const configDataset = await partialAsync(
      cacheAsync(config(object({ name: string() }), { message: 'config' }))
    )['~run']({ value: { name: 123 } }, {});
    expect(configDataset.issues?.[0].message).toBe('config');
    const messageDataset = await partialAsync(
      cacheAsync(message(object({ name: string() }), 'message'))
    )['~run']({ value: { name: 123 } }, {});
    expect(messageDataset.issues?.[0].message).toBe('message');
    // Hint: The config must also reach a fallback getter inside it.
    await expect(
      partialAsync(
        cacheAsync(
          config(
            fallback(object({ name: string() }), (dataset, runConfig) => ({
              name: runConfig?.message ?? 'none',
            })),
            { message: 'config' }
          )
        )
      )['~run']({ value: { name: 123 } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'config' },
      issues: undefined,
    });
  });

  test('should return innermost fallback for async entries of derived schema', async () => {
    await expect(
      partialAsync(
        cacheAsync(
          fallback(fallback(object({ name: string() }), { name: 'inner' }), {
            name: 'outer',
          })
        )
      )['~run']({ value: { name: 123 } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'inner' },
      issues: undefined,
    });
  });

  test('should keep own cache instance for nested cacheAsync layers', async () => {
    let calls = 0;
    const entry = pipeAsync(
      string(),
      transformAsync(async (input) => {
        calls++;
        return input;
      })
    );
    const outer = cacheAsync(cacheAsync(object({ name: entry as never })));
    const schema = partialAsync(outer);
    const input = { name: 'foo' };
    await expect(schema['~run']({ value: input }, {})).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
      issues: undefined,
    });
    // Hint: Clearing the outer cache must not clear the inner layer's cache.
    outer.cache.clear();
    await expect(schema['~run']({ value: input }, {})).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
      issues: undefined,
    });
    expect(calls).toBe(1);
    await expect(
      schema['~run']({ value: { name: 'bar' } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'bar' },
      issues: undefined,
    });
  });

  test('should keep pipe actions for async-derived piped schema', async () => {
    const schema = partialAsync(
      // @ts-expect-error Async-derived entries on a piped schema.
      cacheAsync(
        pipe(
          object({ name: string() }),
          check((input) => input.name !== 'bad', 'bad name')
        )
      )
    );
    const dataset = await schema['~run']({ value: { name: 'bad' } }, {});
    expect(dataset.issues?.[0].message).toBe('bad name');
    await expect(
      schema['~run']({ value: { name: 'foo' } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
      issues: undefined,
    });
  });

  test('should keep reference of derived schema for specific messages', async () => {
    setSpecificMessage(object, 'object specific message');
    setSpecificMessage(objectAsync, 'objectAsync specific message');
    try {
      const dataset = await partialAsync(
        cacheAsync(object({ name: string() }))
      )['~run']({ value: 123 }, {});
      expect(dataset.issues?.[0].message).toBe('object specific message');
    } finally {
      deleteSpecificMessage(object);
      deleteSpecificMessage(objectAsync);
    }
  });

  test('should not use async variant reference if derived schema has none', async () => {
    setSpecificMessage(objectAsync, 'objectAsync specific message');
    try {
      const dataset = await partialAsync(
        cacheAsync({
          ...object({ name: string() }),
          reference: undefined,
        } as unknown as ReturnType<typeof object>)
      )['~run']({ value: 123 }, {});
      expect(dataset.issues?.[0].message).toBe(
        'Invalid type: Expected Object but received 123'
      );
    } finally {
      deleteSpecificMessage(objectAsync);
    }
  });
});

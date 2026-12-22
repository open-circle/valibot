import { describe, expect, test, vi } from 'vitest';
import { minLength, transform } from '../../actions/index.ts';
import { number, object, string } from '../../schemas/index.ts';
import { getDotPath } from '../../utils/index.ts';
import { partial, pick, pipe } from '../index.ts';
import { cache, type SchemaWithCache } from './cache.ts';

describe('cache', () => {
  describe('should return schema object', () => {
    const schema = string();
    type Schema = typeof schema;
    const baseSchema: Omit<SchemaWithCache<Schema, never>, 'cacheConfig'> = {
      ...schema,
      cache: expect.any(Object),
      '~run': expect.any(Function),
    };

    test('without cache config', () => {
      expect(cache(schema)).toStrictEqual({
        ...baseSchema,
        cacheConfig: undefined,
        '~standard': {
          version: 1,
          vendor: 'valibot',
          validate: expect.any(Function),
        },
      } satisfies SchemaWithCache<Schema, undefined>);
    });

    test('with cache config', () => {
      expect(cache(schema, { maxSize: 123 })).toStrictEqual({
        ...baseSchema,
        cacheConfig: { maxSize: 123 },
        '~standard': {
          version: 1,
          vendor: 'valibot',
          validate: expect.any(Function),
        },
      } satisfies SchemaWithCache<Schema, { maxSize: 123 }>);
    });
  });

  describe('should cache output', () => {
    test('for same input and config', () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cache(baseSchema);
      const dataset1 = schema['~run']({ value: 'foo' }, {});
      const dataset2 = schema['~run']({ value: 'foo' }, {});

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

    test('without mixing positive and negative zero', () => {
      const baseSchema = number();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cache(baseSchema);
      const dataset1 = schema['~run']({ value: 0 }, {});
      const dataset2 = schema['~run']({ value: -0 }, {});

      expect(dataset1.value).toBe(0);
      expect(dataset2.value).toBe(-0);
      expect(runSpy).toHaveBeenCalledTimes(2);
    });

    test('without reusing mutated pipe datasets', () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = pipe(
        cache(baseSchema),
        transform((input) => `${input}!`)
      );

      expect(schema['~run']({ value: 'foo' }, {})).toStrictEqual({
        typed: true,
        value: 'foo!',
        issues: undefined,
      });
      expect(schema['~run']({ value: 'foo' }, {})).toStrictEqual({
        typed: true,
        value: 'foo!',
        issues: undefined,
      });
      expect(runSpy).toHaveBeenCalledTimes(1);
    });

    test('without adding the issue path of a parent schema twice', () => {
      const schema = object({ key: cache(pipe(string(), minLength(3))) });
      const dotPaths: (string | null)[] = [];
      for (let index = 0; index < 3; index++) {
        const dataset = schema['~run']({ value: { key: 'fo' } }, {});
        dotPaths.push(getDotPath(dataset.issues![0]));
      }

      expect(dotPaths).toStrictEqual(['key', 'key', 'key']);
    });
  });

  describe('should respect config changes', () => {
    test('for lang config', () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cache(baseSchema);
      const defaultDataset = schema['~run']({ value: 'foo' }, {});
      const langDataset = schema['~run']({ value: 'foo' }, { lang: 'de' });
      const defaultDataset2 = schema['~run']({ value: 'foo' }, {});
      const langDataset2 = schema['~run']({ value: 'foo' }, { lang: 'de' });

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

    test('for abort config', () => {
      const schema = cache(pipe(string(), minLength(4), minLength(6)));
      const defaultDataset = schema['~run']({ value: 'foo' }, {});
      const abortDataset = schema['~run'](
        { value: 'foo' },
        { abortEarly: true }
      );

      expect(defaultDataset).not.toBe(abortDataset);
      expect(defaultDataset.issues).toHaveLength(2);
      expect(abortDataset.issues).toHaveLength(1);
    });

    test('for strings containing key delimiters', () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cache(baseSchema);
      const dataset1 = schema['~run'](
        { value: 'foo"|"en"|"first' },
        { lang: 'en', message: 'second' }
      );
      const dataset2 = schema['~run'](
        { value: 'foo' },
        { lang: 'en', message: 'first"|"en"|"second' }
      );

      expect(dataset1.value).toBe('foo"|"en"|"first');
      expect(dataset2.value).toBe('foo');
      expect(runSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('should expose cache for manual clearing', () => {
    test('to invalidate cached output', () => {
      const baseSchema = string();
      const runSpy = vi.spyOn(baseSchema, '~run');
      const schema = cache(baseSchema);

      expect(schema['~run']({ value: 'foo' }, {})).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: undefined,
      });
      expect(schema['~run']({ value: 'foo' }, {})).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: undefined,
      });
      expect(runSpy).toHaveBeenCalledTimes(1);

      schema.cache.clear();

      expect(schema['~run']({ value: 'foo' }, {})).toStrictEqual({
        typed: true,
        value: 'foo',
        issues: undefined,
      });
      expect(runSpy).toHaveBeenCalledTimes(2);
    });
  });

  test('should respect entries of derived schema with warm cache', () => {
    const schema = cache(object({ name: string(), age: number() }));
    const input = { name: 'foo', age: 42 };
    expect(schema['~run']({ value: input }, {})).toStrictEqual({
      typed: true,
      value: input,
      issues: undefined,
    });
    expect(pick(schema, ['name'])['~run']({ value: input }, {})).toStrictEqual({
      typed: true,
      value: { name: 'foo' },
      issues: undefined,
    });
    expect(
      partial(schema)['~run']({ value: { name: 'foo' } }, {})
    ).toStrictEqual({
      typed: true,
      value: { name: 'foo' },
      issues: undefined,
    });
  });
});

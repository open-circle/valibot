import { describe, expect, test } from 'vitest';
import { check, transformAsync } from '../../actions/index.ts';
import { boolean, number, object, string, union } from '../../schemas/index.ts';
import { cache } from '../cache/index.ts';
import { config } from '../config/index.ts';
import { message } from '../message/index.ts';
import { parseAsync } from '../parse/index.ts';
import { partialAsync } from '../partial/index.ts';
import { pick } from '../pick/index.ts';
import { pipe, pipeAsync } from '../pipe/index.ts';
import { fallback } from './fallback.ts';
import {
  fallbackAsync,
  type SchemaWithFallbackAsync,
} from './fallbackAsync.ts';

describe('fallbackAsync', () => {
  describe('should return schema object', () => {
    const schema = pipeAsync(
      number(),
      transformAsync(async (input) => String(input))
    );
    type Schema = typeof schema;
    const baseSchema: Omit<
      SchemaWithFallbackAsync<Schema, never>,
      'fallback'
    > = {
      ...schema,
      async: true,
      '~run': expect.any(Function),
    };

    test('with value fallback', () => {
      expect(fallbackAsync(schema, '123')).toStrictEqual({
        ...baseSchema,
        fallback: '123',
        '~standard': {
          version: 1,
          vendor: 'valibot',
          validate: expect.any(Function),
        },
      } satisfies SchemaWithFallbackAsync<Schema, '123'>);
    });

    test('with function fallback', () => {
      const fallbackArg = () => '123';
      expect(fallbackAsync(schema, fallbackArg)).toStrictEqual({
        ...baseSchema,
        fallback: fallbackArg,
        '~standard': {
          version: 1,
          vendor: 'valibot',
          validate: expect.any(Function),
        },
      } satisfies SchemaWithFallbackAsync<Schema, typeof fallbackArg>);
    });

    test('with async function fallback', () => {
      const fallbackArg = async () => '123';
      expect(fallbackAsync(schema, fallbackArg)).toStrictEqual({
        ...baseSchema,
        fallback: fallbackArg,
        '~standard': {
          version: 1,
          vendor: 'valibot',
          validate: expect.any(Function),
        },
      } satisfies SchemaWithFallbackAsync<Schema, typeof fallbackArg>);
    });
  });

  const schema = fallbackAsync(
    pipeAsync(
      union([number(), boolean()]),
      transformAsync(async (input) => String(input))
    ),
    async () => '123'
  );

  describe('should return default dataset', () => {
    test('for valid input', async () => {
      expect(await schema['~run']({ value: 789 }, {})).toStrictEqual({
        typed: true,
        value: '789',
      });
    });
  });

  describe('should return dataset with fallback', () => {
    test('for invalid input', async () => {
      expect(await schema['~run']({ value: 'foo' }, {})).toStrictEqual({
        typed: true,
        value: '123',
      });
    });
  });

  test('should respect entries of derived schema', async () => {
    const derivedSchema = pick(
      fallbackAsync(object({ name: string(), age: number() }), {
        name: 'anon',
        age: 0,
      }),
      ['name']
    );
    await expect(
      derivedSchema['~run']({ value: { name: 'foo' } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
    });
  });

  test('should return inner fallback of nested fallback schemas', async () => {
    await expect(
      parseAsync(fallbackAsync(fallbackAsync(string(), 'inner'), 'outer'), 123)
    ).resolves.toBe('inner');
  });

  test('should return sync inner fallback instead of async outer fallback', async () => {
    const dataset = await fallbackAsync(
      fallback(string(), 'inner'),
      async () => 'outer'
    )['~run']({ value: 123 }, {});
    expect(dataset).toStrictEqual({ typed: true, value: 'inner' });
    expect(dataset.value).not.toBeInstanceOf(Promise);
  });

  test('should respect async entries of partialAsync derived schema', async () => {
    const schema = partialAsync(
      fallbackAsync(object({ name: string(), age: number() }), {
        name: 'anon',
        age: 0,
      })
    );
    await expect(
      schema['~run']({ value: { name: 'foo' } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
    });
    await expect(schema['~run']({ value: 123 }, {})).resolves.toStrictEqual({
      typed: true,
      value: { name: 'anon', age: 0 },
    });
  });

  test('should return inner fallback for async entries of derived schema', async () => {
    const schema = partialAsync(
      fallbackAsync(fallback(object({ name: string() }), { name: 'inner' }), {
        name: 'outer',
      })
    );
    await expect(
      schema['~run']({ value: { name: 'foo' } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'foo' },
    });
    await expect(
      schema['~run']({ value: { name: 123 } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'inner' },
    });
  });

  test('should not bypass inner config, message and cache wrappers for async entries', async () => {
    await expect(
      partialAsync(
        fallbackAsync(
          config(object({ name: string() }), { message: 'config' }),
          (dataset) => ({ name: dataset?.issues?.[0].message ?? 'none' })
        )
      )['~run']({ value: { name: 123 } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'config' },
    });
    await expect(
      partialAsync(
        fallbackAsync(
          message(object({ name: string() }), 'message'),
          (dataset) => ({ name: dataset?.issues?.[0].message ?? 'none' })
        )
      )['~run']({ value: { name: 123 } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'message' },
    });
    let runs = 0;
    const schema = partialAsync(
      fallbackAsync(
        cache(
          object({
            name: pipe(
              string(),
              check(() => {
                runs++;
                return true;
              })
            ),
          })
        ),
        { name: 'fallback' }
      )
    );
    const input = { name: 'foo' };
    await schema['~run']({ value: input }, {});
    await schema['~run']({ value: input }, {});
    expect(runs).toBe(1);
  });

  test('should return innermost fallback for async entries of derived schema', async () => {
    await expect(
      partialAsync(
        fallbackAsync(
          fallback(fallback(object({ name: string() }), { name: 'inner' }), {
            name: 'middle',
          }),
          { name: 'outer' }
        )
      )['~run']({ value: { name: 123 } }, {})
    ).resolves.toStrictEqual({
      typed: true,
      value: { name: 'inner' },
    });
  });
});

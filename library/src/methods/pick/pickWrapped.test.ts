import { describe, expect, test } from 'vitest';
import * as v from '../../index.ts';

describe('object schema derivation on wrapped schemas', () => {
  const Base = v.object({ name: v.string(), age: v.number() });

  test('uses the derived entries after message wrapper', () => {
    const Msg = v.message(Base, 'Invalid user');

    expect(v.safeParse(v.pick(Msg, ['name']), { name: 'user1' }).success).toBe(
      true
    );
    expect(v.safeParse(v.omit(Msg, ['age']), { name: 'user1' }).success).toBe(
      true
    );
    expect(v.safeParse(v.partial(Msg), {}).success).toBe(true);

    const MsgOptional = v.message(
      v.object({ name: v.string(), age: v.optional(v.number()) }),
      'Invalid user'
    );
    expect(
      v.safeParse(v.required(MsgOptional), { name: 'user1' }).success
    ).toBe(false);
  });

  test('returns only selected keys after fallback wrapper', () => {
    const Fallback = v.fallback(Base, { name: 'anon', age: 0 });
    const result = v.safeParse(v.pick(Fallback, ['name']), { name: 'user1' });

    expect(result.success && result.output).toEqual({ name: 'user1' });
  });

  test('keeps derived entries through config and cache wrappers', () => {
    const Configured = v.config(Base, {});
    const Cached = v.cache(Base, { maxAge: 1000 });

    expect(
      v.safeParse(v.pick(Configured, ['name']), { name: 'user1' }).success
    ).toBe(true);
    expect(
      v.safeParse(v.pick(Cached, ['name']), { name: 'user1' }).success
    ).toBe(true);
  });
});

describe('wrapper regressions', () => {
  test('keeps sync cache entries isolated per derived schema', () => {
    const Cached = v.cache(v.object({ name: v.string(), age: v.number() }));
    const Picked = v.pick(Cached, ['name']);
    const input = { name: 'user1', age: 7 };

    expect(v.safeParse(Picked, input).success).toBe(true);
    const result = v.safeParse(Cached, input);
    expect(result.success && result.output).toEqual({ name: 'user1', age: 7 });
  });

  test('keeps async cache pending runs isolated per derived schema', async () => {
    const Cached = v.cacheAsync(
      v.object({ name: v.string(), age: v.number() }),
      {
        maxSize: 0,
      }
    );
    const Partial = v.partial(Cached);

    const [partialResult, baseResult] = await Promise.all([
      v.safeParseAsync(Partial, {}),
      v.safeParseAsync(Cached, {}),
    ]);

    expect(partialResult.success).toBe(true);
    expect(baseResult.success).toBe(false);
  });

  test('keeps the inner fallback value for nested wrappers', async () => {
    const Nested = v.fallback(v.fallback(v.string(), 'inner'), 'outer');
    const result = v.safeParse(Nested, 123);
    expect(result.success && result.output).toBe('inner');

    const NestedAsync = v.fallbackAsync(
      v.fallbackAsync(v.string(), 'inner'),
      async () => 'outer'
    );
    const asyncResult = await v.safeParseAsync(NestedAsync, 123);
    expect(asyncResult.success && asyncResult.output).toBe('inner');
  });
});

describe('public cache key compatibility', () => {
  test('keeps cache.key usable with cache.get on the base schema', () => {
    const Cached = v.cache(v.object({ name: v.string() }));
    const input = { name: 'user1' };
    const key = Cached.cache.key(input);

    expect(Cached.cache.get(key)).toBeUndefined();
    v.safeParse(Cached, input);
    expect(Cached.cache.get(key)).toBeDefined();
  });
});

describe('nested cache wrapper isolation', () => {
  test('keeps sync nested cache layers isolated', () => {
    const Inner = v.cache(v.string());
    const C = v.cache(v.fallback(Inner, 'default'));
    const W = v.config(C, {});

    expect(v.safeParse(C, 123 as never)).toMatchObject({
      success: true,
      output: 'default',
    });
    expect(v.safeParse(W, 123 as never)).toMatchObject({
      success: true,
      output: 'default',
    });
  });

  test('keeps async nested cache layers isolated', async () => {
    const Inner = v.cacheAsync(v.string());
    const C = v.cacheAsync(v.fallbackAsync(Inner, 'default'));
    const W = v.config(C, {});
    const [resultC, resultW] = await Promise.all([
      v.safeParseAsync(C, 123 as never),
      v.safeParseAsync(W, 123 as never),
    ]);

    expect(resultC).toMatchObject({ success: true, output: 'default' });
    expect(resultW).toMatchObject({ success: true, output: 'default' });
  });
});

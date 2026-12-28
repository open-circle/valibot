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

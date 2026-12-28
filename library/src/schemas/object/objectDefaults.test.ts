import { describe, expect, test } from 'vitest';
import * as v from '../../index.ts';

describe('object defaults and fallbacks on omitted keys', () => {
  test('calls optional and nullish defaults once with parse config', () => {
    let nullishCalls = 0;
    const NullishObj = v.object({
      note: v.nullish(v.string(), () => {
        nullishCalls++;
        return null;
      }),
    });
    expect(v.parse(NullishObj, {})).toEqual({ note: null });
    expect(nullishCalls).toBe(1);

    let optionalCalls = 0;
    const OptionalObj = v.object({
      note: v.optional(v.string(), () => {
        optionalCalls++;
        return undefined;
      }),
    });
    expect(v.parse(OptionalObj, {})).toEqual({ note: undefined });
    expect(optionalCalls).toBe(1);
  });

  test('passes parse config to omitted defaults and fallbacks', () => {
    const DefaultObj = v.object({
      note: v.optional(v.string(), (_dataset, config) => String(config?.lang)),
    });
    expect(v.parse(DefaultObj, {}, { lang: 'de' } as never)).toEqual({
      note: 'de',
    });

    const FallbackObj = v.object({
      note: v.fallback(v.string(), (_dataset, config) => String(config?.lang)),
    });
    expect(v.parse(FallbackObj, {}, { lang: 'de' } as never)).toEqual({
      note: 'de',
    });
  });
});

describe('async and exactOptional omitted-key defaults', () => {
  test('calls async optional default once', async () => {
    let calls = 0;
    const AsyncObj = v.objectAsync({
      note: v.optionalAsync(v.string(), async () => {
        calls++;
        return undefined;
      }),
    });
    expect(await v.parseAsync(AsyncObj, {})).toEqual({ note: undefined });
    expect(calls).toBe(1);
  });

  test('passes parse config to exactOptional omitted default', () => {
    const ExactObj = v.object({
      note: v.exactOptional(v.string(), (_dataset, config) =>
        String(config?.lang)
      ),
    });
    expect(v.parse(ExactObj, {}, { lang: 'de' } as never)).toEqual({
      note: 'de',
    });
  });
});

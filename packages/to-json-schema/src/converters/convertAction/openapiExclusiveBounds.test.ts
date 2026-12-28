import * as v from 'valibot';
import { describe, expect, test } from 'vitest';
import { convertAction } from './convertAction.ts';

describe('openapi-3.0 exclusive bounds', () => {
  const config = { target: 'openapi-3.0' } as const;

  test('converts gtValue and ltValue to boolean exclusive bounds', () => {
    expect(
      convertAction({ type: 'number' }, v.gtValue<v.ValueInput, 0>(0), config)
    ).toStrictEqual({
      type: 'number',
      minimum: 0,
      exclusiveMinimum: true,
    });
    expect(
      convertAction({ type: 'number' }, v.ltValue<v.ValueInput, 10>(10), config)
    ).toStrictEqual({
      type: 'number',
      maximum: 10,
      exclusiveMaximum: true,
    });
  });

  test('keeps stricter existing inclusive bounds', () => {
    expect(
      convertAction(
        { type: 'number', minimum: 10 },
        v.gtValue<v.ValueInput, 0>(0),
        config
      )
    ).toStrictEqual({ type: 'number', minimum: 10 });
  });

  test('makes an equal existing bound exclusive', () => {
    expect(
      convertAction(
        { type: 'number', minimum: 10 },
        v.gtValue<v.ValueInput, 10>(10),
        config
      )
    ).toStrictEqual({
      type: 'number',
      minimum: 10,
      exclusiveMinimum: true,
    });
  });
  test('keeps stricter existing inclusive upper bound', () => {
    expect(
      convertAction(
        { type: 'number', maximum: 10 },
        v.ltValue<v.ValueInput, 20>(20),
        config
      )
    ).toStrictEqual({ type: 'number', maximum: 10 });
  });

  test('makes an equal existing upper bound exclusive', () => {
    expect(
      convertAction(
        { type: 'number', maximum: 10 },
        v.ltValue<v.ValueInput, 10>(10),
        config
      )
    ).toStrictEqual({
      type: 'number',
      maximum: 10,
      exclusiveMaximum: true,
    });
  });

  test('clears stale boolean exclusive bounds when inclusive bounds tighten', () => {
    expect(
      convertAction(
        { type: 'number', minimum: 0, exclusiveMinimum: true },
        v.minValue<v.ValueInput, 10>(10),
        config
      )
    ).toStrictEqual({ type: 'number', minimum: 10 });
    expect(
      convertAction(
        { type: 'number', maximum: 10, exclusiveMaximum: true },
        v.maxValue<v.ValueInput, 5>(5),
        config
      )
    ).toStrictEqual({ type: 'number', maximum: 5 });
  });

  test('clears stale exclusive bounds when safeInteger tightens them', () => {
    expect(
      convertAction(
        {
          type: 'number',
          minimum: Number.MIN_SAFE_INTEGER - 1,
          exclusiveMinimum: true,
        },
        v.safeInteger(),
        config
      )
    ).toStrictEqual({
      type: 'integer',
      minimum: Number.MIN_SAFE_INTEGER,
      maximum: Number.MAX_SAFE_INTEGER,
    });
  });
});

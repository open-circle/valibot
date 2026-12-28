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
});

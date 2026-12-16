import { describe, expect, expectTypeOf, test } from 'vitest';
import { parse, pipe } from '../../methods/index.ts';
import { custom, number, tuple } from '../../schemas/index.ts';
import { args, argsAsync } from '../args/index.ts';
import { returns, type ReturnsAction } from './returns.ts';
import { returnsAsync } from './returnsAsync.ts';

describe('returns', () => {
  type Input = (arg1: unknown) => unknown;
  const schema = number();
  type Schema = typeof schema;
  const action = returns(schema);

  test('should return action object', () => {
    expect(action).toStrictEqual({
      kind: 'transformation',
      type: 'returns',
      reference: returns,
      async: false,
      schema,
      '~run': expect.any(Function),
    } satisfies ReturnsAction<Input, Schema>);
  });

  const func = (arg1: unknown) => arg1;
  const dataset = action['~run']({ typed: true, value: func }, {});

  test('should return new function', () => {
    expect(dataset).toStrictEqual({
      typed: true,
      value: expect.any(Function),
    });
    expect(dataset.value).not.toBe(func);
  });

  test('should not throw error for valid returns', () => {
    if (dataset.typed) {
      expect(() => dataset.value(123)).not.toThrowError();
      expect(dataset.value(123)).toBe(123);
    }
  });

  test('should throw error for invalid returns', () => {
    if (dataset.typed) {
      expect(() => dataset.value('123')).toThrowError();
      expect(() => dataset.value(123n)).toThrowError();
      expect(() => dataset.value(null)).toThrowError();
    }
  });
});

test('function validation keeps the receiver through argument and return actions', async () => {
  interface Counter {
    value: number;
  }
  function increment(this: Counter, amount: number) {
    this.value += amount;
    return this.value;
  }
  const input = custom<typeof increment>(
    (value) => typeof value === 'function'
  );
  const parameters = tuple([number()]);
  const sync = parse(
    pipe(input, args(parameters), returns(number())),
    increment
  );
  const async = parse(
    pipe(input, argsAsync(parameters), returnsAsync(number())),
    increment
  );
  const counter = { value: 2, sync, async };

  expect(counter.sync(3)).toBe(5);
  await expect(counter.async(4)).resolves.toBe(9);
  expect(counter.value).toBe(9);
  expectTypeOf<ThisParameterType<typeof sync>>().toEqualTypeOf<Counter>();
  expectTypeOf<ThisParameterType<typeof async>>().toEqualTypeOf<Counter>();
});

/* eslint-disable @typescript-eslint/consistent-type-definitions */
import { describe, expectTypeOf, test } from 'vitest';
import type { InferInput, InferIssue, InferOutput } from '../../types/index.ts';
import { filterItems, type FilterItemsAction } from './filterItems.ts';

describe('filterItems', () => {
  test('should return action object', () => {
    expectTypeOf(filterItems<number[]>((item) => item > 9)).toEqualTypeOf<
      FilterItemsAction<number[]>
    >();
  });

  test('should narrow the output with a type predicate', () => {
    type Dog = { type: 'dog' };
    type Cat = { type: 'cat' };
    type Animal = Dog | Cat;

    expectTypeOf(
      filterItems<Animal[], Dog>((item): item is Dog => item.type === 'dog')
    ).toEqualTypeOf<FilterItemsAction<Animal[], Dog>>();
  });

  describe('should infer correct types', () => {
    type Input = (string | number)[];
    type Action = FilterItemsAction<Input>;

    test('of input', () => {
      expectTypeOf<InferInput<Action>>().toEqualTypeOf<Input>();
    });

    test('of output', () => {
      expectTypeOf<InferOutput<Action>>().toEqualTypeOf<Input>();
    });

    test('of issue', () => {
      expectTypeOf<InferIssue<Action>>().toEqualTypeOf<never>();
    });
  });
});

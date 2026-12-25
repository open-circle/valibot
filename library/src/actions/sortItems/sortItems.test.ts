import { describe, expect, test } from 'vitest';
import { sortItems, type SortItemsAction } from './sortItems.ts';

describe('sortItems', () => {
  const operation = (itemA: number, itemB: number) =>
    itemA > itemB ? 1 : itemA < itemB ? -1 : 0;

  describe('should return action object', () => {
    test('with undefined operation', () => {
      expect(sortItems()).toStrictEqual({
        kind: 'transformation',
        type: 'sort_items',
        reference: sortItems,
        async: false,
        operation: undefined,
        '~run': expect.any(Function),
      } satisfies SortItemsAction<never[]>);
      expect(sortItems(undefined)).toStrictEqual({
        kind: 'transformation',
        type: 'sort_items',
        reference: sortItems,
        async: false,
        operation: undefined,
        '~run': expect.any(Function),
      } satisfies SortItemsAction<never[]>);
    });

    test('with defined operation', () => {
      expect(sortItems<number[]>(operation)).toStrictEqual({
        kind: 'transformation',
        type: 'sort_items',
        reference: sortItems,
        async: false,
        operation,
        '~run': expect.any(Function),
      } satisfies SortItemsAction<number[]>);
    });
  });

  describe('should transform input', () => {
    test('with defined operation', () => {
      expect(
        sortItems<number[]>(operation)['~run'](
          { typed: true, value: [9, -12, 345, 0, 999] },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: [-12, 0, 9, 345, 999],
      });
    });

    test('with undefined operation', () => {
      // Without an operation, the native default sort order applies:
      // items are compared as strings.
      expect(
        sortItems<string[]>()['~run'](
          { typed: true, value: ['banana', 'apple', 'cherry'] },
          {}
        )
      ).toStrictEqual({
        typed: true,
        value: ['apple', 'banana', 'cherry'],
      });
      expect(
        sortItems<number[]>()['~run']({ typed: true, value: [10, 2, 1] }, {})
      ).toStrictEqual({
        typed: true,
        value: [1, 10, 2],
      });
      expect(
        sortItems<number[]>()['~run']({ typed: true, value: [] }, {})
      ).toStrictEqual({
        typed: true,
        value: [],
      });
    });
  });
});

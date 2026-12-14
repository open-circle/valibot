import { describe, expect, test } from 'vitest';
import { sortItems, type SortItemsAction } from './sortItems.ts';

describe('sortItems', () => {
  const operation = (itemA: number, itemB: number) =>
    itemA > itemB ? 1 : itemA < itemB ? -1 : 0;
  const action = sortItems<number[]>(operation);

  test('should return action object', () => {
    expect(action).toStrictEqual({
      kind: 'transformation',
      type: 'sort_items',
      reference: sortItems,
      async: false,
      operation,
      '~run': expect.any(Function),
    } satisfies SortItemsAction<number[]>);
  });

  test('should transform input', () => {
    expect(
      action['~run']({ typed: true, value: [9, -12, 345, 0, 999] }, {})
    ).toStrictEqual({
      typed: true,
      value: [-12, 0, 9, 345, 999],
    });
  });

  test('should not mutate input array', () => {
    const input = [9, -12, 345, 0, 999];
    const dataset = action['~run']({ typed: true, value: input }, {});
    expect(dataset).toStrictEqual({
      typed: true,
      value: [-12, 0, 9, 345, 999],
    });
    expect(dataset.value).not.toBe(input);
    expect(input).toStrictEqual([9, -12, 345, 0, 999]);
  });

  test('should sort frozen array', () => {
    const input = Object.freeze([9, -12, 345, 0, 999]);
    const readonlyAction = sortItems<readonly number[]>(operation);
    expect(
      readonlyAction['~run']({ typed: true, value: input }, {})
    ).toStrictEqual({
      typed: true,
      value: [-12, 0, 9, 345, 999],
    });
    expect(input).toStrictEqual([9, -12, 345, 0, 999]);

    const defaultInput = Object.freeze(['b', 'a', 'c']);
    expect(
      sortItems<readonly string[]>()['~run'](
        { typed: true, value: defaultInput },
        {}
      )
    ).toStrictEqual({
      typed: true,
      value: ['a', 'b', 'c'],
    });
    expect(defaultInput).toStrictEqual(['b', 'a', 'c']);
  });
});

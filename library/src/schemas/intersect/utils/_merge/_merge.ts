import { _isSameValueZero } from '../../../../utils/index.ts';

/**
 * Merge dataset type.
 */
type MergeDataset =
  | { value: unknown; issue?: undefined }
  | { value?: undefined; issue: true };

/**
 * Merges two values into one single output.
 *
 * @param value1 First value.
 * @param value2 Second value.
 *
 * @returns The merge dataset.
 *
 * @internal
 */
// @__NO_SIDE_EFFECTS__
export function _merge(value1: unknown, value2: unknown): MergeDataset {
  // Continue if data type of values match
  if (typeof value1 === typeof value2) {
    // Return first value if both are equal
    if (
      _isSameValueZero(value1, value2) ||
      (value1 instanceof Date &&
        value2 instanceof Date &&
        _isSameValueZero(+value1, +value2))
    ) {
      return { value: value1 };
    }

    // Return deeply merged object
    if (
      value1 &&
      value2 &&
      value1.constructor === Object &&
      value2.constructor === Object
    ) {
      // Hint: Spreading both values creates own data properties without
      // invoking inherited setters.
      const nextValue = { ...value1, ...value2 };

      // Deeply merge shared entries into `nextValue`
      // Hint: for...in avoids allocating a keys array.
      for (const key in value2) {
        // Hint: Check value1 first to skip non-shared keys early. The second
        // check prevents inherited value2 entries from being merged.
        if (
          Object.prototype.hasOwnProperty.call(value1, key) &&
          Object.prototype.hasOwnProperty.call(value2, key)
        ) {
          // @ts-expect-error
          const dataset = _merge(value1[key], value2[key]);

          // If dataset has issue, return it
          if (dataset.issue) {
            return dataset;
          }

          // Otherwise, replace merged entry
          // @ts-expect-error
          nextValue[key] = dataset.value;
        }
      }

      // Return deeply merged object
      return { value: nextValue };
    }

    // Return deeply merged array
    if (Array.isArray(value1) && Array.isArray(value2)) {
      // Continue if arrays have same length
      if (value1.length === value2.length) {
        const nextValue = [...value1];

        // Merge items of `value2` into `nextValue`
        for (let index = 0; index < value1.length; index++) {
          const dataset = _merge(value1[index], value2[index]);

          // If dataset has issue, return it
          if (dataset.issue) {
            return dataset;
          }

          // Otherwise, replace merged items
          nextValue[index] = dataset.value;
        }

        // Return deeply merged array
        return { value: nextValue };
      }
    }

    // Return deeply merged set
    if (
      value1 instanceof Set &&
      value2 instanceof Set &&
      value1.constructor === Set &&
      value2.constructor === Set
    ) {
      // Continue if sets have same size
      const size = value1.size;
      if (size === value2.size) {
        const nextValue = new Set();
        const iterator2 = value2.values();

        // Merge items of `value1` and `value2` into `nextValue`
        for (const item1 of value1) {
          const next2 = iterator2.next();

          // If second set has fewer items, return issue
          if (next2.done) {
            return { issue: true };
          }

          const dataset = _merge(item1, next2.value);

          // If dataset has issue, return it
          if (dataset.issue) {
            return dataset;
          }

          // Otherwise, add merged item
          nextValue.add(dataset.value);
        }

        // Return deeply merged set if neither set was mutated during merge
        if (
          iterator2.next().done &&
          nextValue.size === size &&
          value1.size === size &&
          value2.size === size
        ) {
          return { value: nextValue };
        }
      }
    }

    // Return deeply merged map
    if (
      value1 instanceof Map &&
      value2 instanceof Map &&
      value1.constructor === Map &&
      value2.constructor === Map
    ) {
      // Continue if maps have same size
      const size = value1.size;
      if (size === value2.size) {
        const nextValue = new Map();
        const iterator2 = value2.entries();

        // Merge entries of `value1` and `value2` into `nextValue`
        for (const [key1, item1] of value1) {
          const next2 = iterator2.next();

          // If second map has fewer entries, return issue
          if (next2.done) {
            return { issue: true };
          }

          const [key2, item2] = next2.value;
          const keyDataset = _merge(key1, key2);

          // If key dataset has issue, return it
          if (keyDataset.issue) {
            return keyDataset;
          }

          const valueDataset = _merge(item1, item2);

          // If value dataset has issue, return it
          if (valueDataset.issue) {
            return valueDataset;
          }

          // Otherwise, set merged entry
          nextValue.set(keyDataset.value, valueDataset.value);
        }

        // Return deeply merged map if neither map was mutated during merge
        if (
          iterator2.next().done &&
          nextValue.size === size &&
          value1.size === size &&
          value2.size === size
        ) {
          return { value: nextValue };
        }
      }
    }
  }

  // Otherwise, return that values can't be merged
  return { issue: true };
}

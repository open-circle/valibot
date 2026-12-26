import { describe, expect, test } from 'vitest';
import { _merge } from './_merge.ts';

describe('_merge', () => {
  class CustomSet<T> extends Set<T> {}
  class CustomMap<K, V> extends Map<K, V> {}

  describe('should return dataset with value', () => {
    test('for valid primitives', () => {
      const date = new Date();
      expect(_merge(1, 1)).toStrictEqual({ value: 1 });
      expect(_merge('foo', 'foo')).toStrictEqual({ value: 'foo' });
      expect(_merge(date, date)).toStrictEqual({ value: date });
      expect(_merge(new Date(+date), new Date(+date))).toStrictEqual({
        value: date,
      });
    });

    test('for NaN primitives', () => {
      const result = _merge(NaN, NaN);
      expect(result.issue).toBeUndefined();
      expect(Number.isNaN((result as { value: unknown }).value)).toBe(true);
    });

    test('for zero values with different signs', () => {
      const negativeZeroResult = _merge(-0, 0);
      expect(negativeZeroResult.issue).toBeUndefined();
      expect(
        Object.is((negativeZeroResult as { value: unknown }).value, -0)
      ).toBe(true);
      const positiveZeroResult = _merge(0, -0);
      expect(positiveZeroResult.issue).toBeUndefined();
      expect(
        Object.is((positiveZeroResult as { value: unknown }).value, 0)
      ).toBe(true);
    });

    test('for valid dates', () => {
      const date = new Date();
      expect(_merge(date, date)).toStrictEqual({ value: date });
      expect(_merge(new Date(+date), new Date(+date))).toStrictEqual({
        value: date,
      });
    });

    test('for invalid dates', () => {
      const invalidDate = new Date(NaN);
      const result = _merge(invalidDate, new Date(NaN));
      expect(result.issue).toBeUndefined();
      const value = (result as { value: Date }).value;
      expect(value).toBeInstanceOf(Date);
      expect(Number.isNaN(+value)).toBe(true);
    });

    test('for valid objects', () => {
      expect(_merge({ key: 1 }, { key: 1 })).toStrictEqual({
        value: { key: 1 },
      });
      expect(_merge({ a: 1 }, { b: 2 })).toStrictEqual({
        value: { a: 1, b: 2 },
      });
      expect(_merge({ key: { a: 1 } }, { key: { b: 2 } })).toStrictEqual({
        value: { key: { a: 1, b: 2 } },
      });
    });

    test('for shared NaN and signed zero entries', () => {
      expect(
        _merge(
          { nan: NaN, negativeZero: -0, positiveZero: 0 },
          { nan: NaN, negativeZero: 0, positiveZero: -0 }
        )
      ).toStrictEqual({
        value: { nan: NaN, negativeZero: -0, positiveZero: 0 },
      });
    });

    test('for shared object references', () => {
      const shared = { key: 'foo' };
      const result = _merge({ shared }, { shared });
      expect(result).toStrictEqual({ value: { shared } });
      expect((result.value as { shared: object }).shared).toBe(shared);
    });

    test('for keys colliding with object prototype', () => {
      // Own keys that collide with `Object.prototype` members must be merged
      // as regular entries instead of resolving to the inherited member via
      // the `in` operator.
      expect(_merge({}, { toString: 'foo' })).toStrictEqual({
        value: { toString: 'foo' },
      });
      expect(_merge({ valueOf: 1 }, { valueOf: 1 })).toStrictEqual({
        value: { valueOf: 1 },
      });
      expect(
        _merge({ hasOwnProperty: 1 }, { hasOwnProperty: '1' })
      ).toStrictEqual({ issue: true });
    });

    test('without copying or merging inherited properties', () => {
      const value2 = Object.create({ inherited: 'foo', shared: 'bar' });
      value2.own = 'baz';
      expect(_merge({ shared: 'foo' }, value2)).toStrictEqual({
        value: { shared: 'foo', own: 'baz' },
      });
    });

    test('for objects with shared getters', () => {
      let reads = 0;
      const value2 = {
        get key() {
          reads++;
          return 1;
        },
      };
      expect(_merge({ key: 1 }, value2)).toStrictEqual({ value: { key: 1 } });
      expect(reads).toBe(2);
    });

    test('without invoking inherited setters', () => {
      let calls = 0;
      let result;
      try {
        Object.defineProperty(Object.prototype, 'inheritedSetter', {
          set() {
            calls++;
          },
          configurable: true,
        });
        result = _merge({}, { inheritedSetter: 'foo' });
      } finally {
        Reflect.deleteProperty(Object.prototype, 'inheritedSetter');
      }
      expect(result).toStrictEqual({ value: { inheritedSetter: 'foo' } });
      expect(calls).toBe(0);
    });

    test('for keys colliding with inherited non-writable properties', () => {
      let result;
      try {
        Object.defineProperty(Object.prototype, 'inheritedReadonly', {
          value: 'bar',
          writable: false,
          configurable: true,
        });
        result = _merge({}, { inheritedReadonly: 'foo' });
      } finally {
        Reflect.deleteProperty(Object.prototype, 'inheritedReadonly');
      }
      expect(result).toStrictEqual({ value: { inheritedReadonly: 'foo' } });
    });

    test.each([
      [{ ['__proto__']: { a: 1 } }, {}, { a: 1 }],
      [{}, { ['__proto__']: { a: 1 } }, { a: 1 }],
      [
        { ['__proto__']: { a: 1 } },
        { ['__proto__']: { b: 2 } },
        { a: 1, b: 2 },
      ],
    ])(
      'for own __proto__ properties in %j and %j',
      (value1, value2, expected) => {
        const result = _merge(value1, value2);
        expect(result.issue).toBeUndefined();
        expect(Object.getPrototypeOf(result.value)).toBe(Object.prototype);
        expect(
          Object.getOwnPropertyDescriptor(result.value, '__proto__')
        ).toEqual({
          value: expected,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
    );

    test('for own prototype and constructor properties', () => {
      expect(
        _merge({}, { prototype: 'foo', constructor: Object })
      ).toStrictEqual({
        value: { prototype: 'foo', constructor: Object },
      });
      expect(
        _merge({ prototype: { a: 1 } }, { prototype: { b: 2 } })
      ).toStrictEqual({ value: { prototype: { a: 1, b: 2 } } });
    });

    test('for nested JSON objects with own __proto__ properties', () => {
      const input = JSON.parse('{"nested":{"__proto__":{"admin":true}}}');
      const result = _merge({ nested: { name: 'foo' } }, input);
      expect(result).toStrictEqual({
        value: { nested: { name: 'foo', ['__proto__']: { admin: true } } },
      });
      const nested = (result.value as { nested: object }).nested;
      expect(Object.getPrototypeOf(nested)).toBe(Object.prototype);
      expect('admin' in nested).toBe(false);
      expect(input).toStrictEqual({
        nested: { ['__proto__']: { admin: true } },
      });
    });

    test('for valid frozen object', () => {
      expect(_merge(Object.freeze({ key: 1 }), { key: 1 })).toStrictEqual({
        value: { key: 1 },
      });
    });

    test('for valid frozen empty object', () => {
      expect(_merge(Object.freeze({}), { key: 1 })).toStrictEqual({
        value: { key: 1 },
      });
    });

    test('for valid arrays', () => {
      expect(_merge([1, 2, 3], [1, 2, 3])).toStrictEqual({ value: [1, 2, 3] });
      expect(_merge([{ a: 1 }, { a: 1 }], [{ b: 2 }, { b: 2 }])).toStrictEqual({
        value: [
          { a: 1, b: 2 },
          { a: 1, b: 2 },
        ],
      });
    });

    test('for valid frozen array', () => {
      expect(_merge(Object.freeze([1, 2, 3]), [1, 2, 3])).toStrictEqual({
        value: [1, 2, 3],
      });
    });

    test('for valid sets and maps', () => {
      const s = new Set(['ab']);
      const m = new Map([['a', 1]]);
      for (const [v1, v2, expected] of [
        [new Set(), new Set(), new Set()],
        [new Set([NaN, -0]), new Set([NaN, 0]), new Set([NaN, 0])],
        [new Set([{ a: 1 }]), new Set([{ b: 2 }]), new Set([{ a: 1, b: 2 }])],
        [Object.freeze(new Set(s)), s, s],
        [new Map(), new Map(), new Map()],
        [
          new Map().set(NaN, -0).set(-0, NaN),
          new Map().set(NaN, 0).set(0, NaN),
          new Map().set(NaN, -0).set(0, NaN),
        ],
        [
          new Map().set({ a: 1 }, { c: 1 }),
          new Map().set({ b: 2 }, { d: 2 }),
          new Map().set({ a: 1, b: 2 }, { c: 1, d: 2 }),
        ],
        [Object.freeze(new Map(m)), m, m],
      ]) {
        expect(_merge(v1, v2)).toStrictEqual({ value: expected });
      }
      const customSet = new CustomSet(['ab']);
      const customMap = new CustomMap([['a', 1]]);
      expect(_merge(customSet, customSet).value).toBe(customSet);
      expect(_merge(customMap, customMap).value).toBe(customMap);
    });
  });

  describe('should return dataset with issue', () => {
    test('for invalid primitives', () => {
      expect(_merge(1, 2)).toStrictEqual({ issue: true });
      expect(_merge('foo', 'bar')).toStrictEqual({ issue: true });
      expect(_merge(1, 'foo')).toStrictEqual({ issue: true });
    });

    test('for invalid dates', () => {
      const date = new Date();
      expect(_merge(date, new Date(+date + 1234))).toStrictEqual({
        issue: true,
      });
    });

    test('for invalid objects', () => {
      expect(_merge({ key: 1 }, { key: '1' })).toStrictEqual({ issue: true });
    });

    test.each(['__proto__', 'prototype'])(
      'for conflicting own %s properties',
      (key) => {
        expect(_merge({ [key]: 1 }, { [key]: 2 })).toStrictEqual({
          issue: true,
        });
      }
    );

    test('for invalid arrays', () => {
      expect(_merge([1], [1, 2])).toStrictEqual({ issue: true });
      expect(_merge([1], ['1'])).toStrictEqual({ issue: true });
    });

    test('for invalid sets and maps', () => {
      const s1 = new Set([1]);
      const m1 = new Map([['a', 1]]);
      const m2 = new Map(Object.entries({ a: 1, b: 2 }));
      for (const [v1, v2] of [
        [s1, new Set([1, 2])],
        [s1, new Set(['1'])],
        [new Set(['a', 'b']), new Set(['b', 'a'])],
        [new Set(), new Map()],
        [new CustomSet(s1), new CustomSet(s1)],
        [new CustomSet(s1), s1],
        [s1, new CustomSet(s1)],
        [m1, m2],
        [m1, new Map([['b', 1]])],
        [m1, new Map([['a', '1']])],
        [m2, new Map(Object.entries({ b: 2, a: 1 }))],
        [new Map(), {}],
        [new CustomMap(m1), new CustomMap(m1)],
        [new CustomMap(m1), m1],
        [m1, new CustomMap(m1)],
      ]) {
        expect(_merge(v1, v2)).toStrictEqual({ issue: true });
      }
    });

    test.each(['clear2', 'add2', 'clearBoth', 'addBoth', 'del1', 'del2'])(
      'for sets and maps mutated during merge (%s)',
      (mode) => {
        const two = mode === 'clear2' || mode === 'clearBoth';
        const a = { key: 1 };
        const s1 = new Set<unknown>(two ? [a, undefined] : [a]);
        const s2 = new Set<unknown>();
        const m1 = new Map<unknown, unknown>([['a', a]]);
        const m2 = new Map<unknown, unknown>();
        const watch = (isMap: boolean) => ({
          get key() {
            const [c1, c2] = isMap ? [m1, m2] : [s1, s2];
            const add = (c: typeof c1) =>
              c instanceof Map ? c.set('b', { key: 2 }) : c.add({ key: 2 });
            if (two) c2.clear();
            if (mode === 'clearBoth') c1.clear();
            if (mode === 'add2' || mode === 'addBoth') add(c2);
            if (mode === 'addBoth') add(c1);
            if (mode === 'del1') c1.delete(isMap ? 'a' : a);
            if (mode === 'del2') c2.delete(isMap ? 'a' : b);
            return 1;
          },
        });
        const b = watch(false);
        s2.add(b);
        m2.set('a', watch(true));
        if (two) {
          s2.add({ key: 2 });
          m1.set('b', { key: 2 });
          m2.set('b', { key: 2 });
        }
        expect(_merge(s1, s2)).toStrictEqual({ issue: true });
        expect(_merge(m1, m2)).toStrictEqual({ issue: true });
      }
    );
  });
});

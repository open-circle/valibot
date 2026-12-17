import { describe, expectTypeOf, test } from 'vitest';
import type { InferInput, InferIssue, InferOutput } from '../../types/index.ts';
import {
  rfcDateTime,
  type RfcDateTimeAction,
  type RfcDateTimeIssue,
} from './rfcDateTime.ts';

describe('rfcDateTime', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      type Action = RfcDateTimeAction<string, undefined>;
      expectTypeOf(rfcDateTime<string>()).toEqualTypeOf<Action>();
      expectTypeOf(
        rfcDateTime<string, undefined>(undefined)
      ).toEqualTypeOf<Action>();
    });

    test('with string message', () => {
      expectTypeOf(rfcDateTime<string, 'message'>('message')).toEqualTypeOf<
        RfcDateTimeAction<string, 'message'>
      >();
    });

    test('with function message', () => {
      expectTypeOf(
        rfcDateTime<string, () => string>(() => 'message')
      ).toEqualTypeOf<RfcDateTimeAction<string, () => string>>();
    });
  });

  describe('should infer correct types', () => {
    type Action = RfcDateTimeAction<string, undefined>;

    test('of input', () => {
      expectTypeOf<InferInput<Action>>().toEqualTypeOf<string>();
    });

    test('of output', () => {
      expectTypeOf<InferOutput<Action>>().toEqualTypeOf<string>();
    });

    test('of issue', () => {
      expectTypeOf<InferIssue<Action>>().toEqualTypeOf<
        RfcDateTimeIssue<string>
      >();
    });
  });
});

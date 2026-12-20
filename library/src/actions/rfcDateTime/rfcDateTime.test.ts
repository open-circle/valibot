import { describe, expect, test } from 'vitest';
import { RFC_DATE_TIME_REGEX } from '../../regex.ts';
import type { StringIssue } from '../../schemas/index.ts';
import { expectActionIssue, expectNoActionIssue } from '../../vitest/index.ts';
import {
  rfcDateTime,
  type RfcDateTimeAction,
  type RfcDateTimeIssue,
} from './rfcDateTime.ts';

describe('rfcDateTime', () => {
  describe('should return action object', () => {
    const baseAction: Omit<RfcDateTimeAction<string, never>, 'message'> = {
      kind: 'validation',
      type: 'rfc_date_time',
      reference: rfcDateTime,
      expects: null,
      requirement: RFC_DATE_TIME_REGEX,
      async: false,
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const action: RfcDateTimeAction<string, undefined> = {
        ...baseAction,
        message: undefined,
      };
      expect(rfcDateTime()).toStrictEqual(action);
      expect(rfcDateTime(undefined)).toStrictEqual(action);
    });

    test('with string message', () => {
      expect(rfcDateTime('message')).toStrictEqual({
        ...baseAction,
        message: 'message',
      } satisfies RfcDateTimeAction<string, string>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(rfcDateTime(message)).toStrictEqual({
        ...baseAction,
        message,
      } satisfies RfcDateTimeAction<string, typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const action = rfcDateTime();

    test('for untyped inputs', () => {
      const issues: [StringIssue] = [
        {
          kind: 'schema',
          type: 'string',
          input: null,
          expected: 'string',
          received: 'null',
          message: 'message',
        },
      ];
      expect(
        action['~run']({ typed: false, value: null, issues }, {})
      ).toStrictEqual({
        typed: false,
        value: null,
        issues,
      });
    });

    test('for valid RFC date-times', () => {
      expectNoActionIssue(action, [
        '0000-01-01T00:00:00Z',
        '2026-07-15T14:30:00Z',
        '2026-07-15t14:30:00z',
        '2026-07-15t14:30:00Z',
        '2026-07-15T14:30:00z',
        '9999-12-31T23:59:59Z',
      ]);
    });

    test('for valid fractions', () => {
      expectNoActionIssue(action, [
        '2026-07-15T14:30:00.1Z',
        '2026-07-15T14:30:00.123+02:00',
        '2026-07-15T14:30:00.1234567890Z',
        '2026-07-15T14:30:00.789012345678901Z',
      ]);
    });

    test('for valid offsets', () => {
      expectNoActionIssue(action, [
        '2026-07-15T14:30:00+00:00',
        '2026-07-15T14:30:00-00:00',
        '2026-07-15T14:30:00+05:30',
        '2026-07-15T14:30:00-08:00',
        '2026-07-15T14:30:00+23:59',
        '2026-07-15T14:30:00.789-23:59',
      ]);
    });

    test('for non-existent calendar days allowed by regex', () => {
      expectNoActionIssue(action, [
        '2023-06-31T00:00:00Z',
        '2026-02-29T00:00:00Z',
      ]);
    });
  });

  describe('should return dataset with issues', () => {
    const action = rfcDateTime('message');
    const baseIssue: Omit<RfcDateTimeIssue<string>, 'input' | 'received'> = {
      kind: 'validation',
      type: 'rfc_date_time',
      expected: null,
      message: 'message',
      requirement: RFC_DATE_TIME_REGEX,
    };

    test('for empty strings', () => {
      expectActionIssue(action, baseIssue, ['', ' ', '\n']);
    });

    test('for blank spaces', () => {
      expectActionIssue(action, baseIssue, [
        ' 2026-07-15T14:30:00Z',
        '2026-07-15T14:30:00Z ',
        '2026-07-15T14:30:00 +02:00',
        '2026-07-15T14:30:00 Z',
        '2026-07-15T14:30:00Z\n',
      ]);
    });

    test('for missing parts', () => {
      expectActionIssue(action, baseIssue, [
        '2026-07-15',
        '14:30:00Z',
        'T14:30:00Z',
        '2026-07-15T14:30Z',
        '2026-07-15T14:30+02:00',
        '2026-07-15T14:30:00',
        '2026-07-15T14:30:00.123',
      ]);
    });

    test('for missing or double separators', () => {
      expectActionIssue(action, baseIssue, [
        '202607-15T14:30:00Z',
        '2026-0715T14:30:00Z',
        '2026-07-1514:30:00Z',
        '2026-07-15T1430:00Z',
        '2026-07-15T14:3000Z',
        '2026--07-15T14:30:00Z',
        '2026-07-15TT14:30:00Z',
        '2026-07-15T14::30:00Z',
        '2026-07-15T14:30:00..123Z',
        '2026-07-15T14:30:00ZZ',
      ]);
    });

    test('for wrong separators', () => {
      expectActionIssue(action, baseIssue, [
        '2026-07-15 14:30:00Z',
        '2026-07-15_14:30:00Z',
        '2026-07-15A14:30:00Z',
        '2026/07/15T14:30:00Z',
        '2026.07.15T14:30:00Z',
        '20260715T143000Z',
        '2026-07-15T14.30.00Z',
        '2026-07-15T14-30-00Z',
      ]);
    });

    test('for invalid year', () => {
      expectActionIssue(action, baseIssue, [
        '-07-15T14:30:00Z', // 0 digits
        '2-07-15T14:30:00Z', // 1 digit
        '26-07-15T14:30:00Z', // 2 digits
        '202-07-15T14:30:00Z', // 3 digits
        '20260-07-15T14:30:00Z', // 5 digits
      ]);
    });

    test('for invalid month', () => {
      expectActionIssue(action, baseIssue, [
        '2026--15T14:30:00Z', // 0 digits
        '2026-7-15T14:30:00Z', // 1 digit
        '2026-007-15T14:30:00Z', // 3 digits
        '2026-00-15T14:30:00Z', // 00
        '2026-13-15T14:30:00Z', // 13
        '2026-99-15T14:30:00Z', // 99
      ]);
    });

    test('for invalid day', () => {
      expectActionIssue(action, baseIssue, [
        '2026-07-T14:30:00Z', // 0 digits
        '2026-07-5T14:30:00Z', // 1 digit
        '2026-07-015T14:30:00Z', // 3 digits
        '2026-07-00T14:30:00Z', // 00
        '2026-07-32T14:30:00Z', // 32
        '2026-07-99T14:30:00Z', // 99
      ]);
    });

    test('for invalid hour', () => {
      expectActionIssue(action, baseIssue, [
        '2026-07-15T:30:00Z', // 0 digits
        '2026-07-15T1:30:00Z', // 1 digit
        '2026-07-15T014:30:00Z', // 3 digits
        '2026-07-15T24:00:00Z', // 24
        '2026-07-15T99:00:00Z', // 99
      ]);
    });

    test('for invalid minute', () => {
      expectActionIssue(action, baseIssue, [
        '2026-07-15T14::00Z', // 0 digits
        '2026-07-15T14:3:00Z', // 1 digit
        '2026-07-15T14:030:00Z', // 3 digits
        '2026-07-15T14:60:00Z', // 60
        '2026-07-15T14:99:00Z', // 99
      ]);
    });

    test('for invalid second', () => {
      expectActionIssue(action, baseIssue, [
        '2026-07-15T14:30:Z', // 0 digits
        '2026-07-15T14:30:0Z', // 1 digit
        '2026-07-15T14:30:000Z', // 3 digits
        '2026-07-15T14:30:60Z', // 60
        '2026-07-15T14:30:99Z', // 99
      ]);
    });

    test('for the same leap second at different UTC offsets', () => {
      // RFC 3339 §5.8 gives the UTC and -08:00 examples.
      expectActionIssue(action, baseIssue, [
        '1990-12-31T23:59:60Z',
        '1991-01-01T01:29:60+01:30', // 90 minutes ahead of UTC, already January 1
        '1990-12-31T15:59:60-08:00',
      ]);
    });

    test('for invalid fraction', () => {
      expectActionIssue(action, baseIssue, [
        '2026-07-15T14:30:00.Z', // 0 digits
        '2026-07-15T14:30:00.1.2Z', // 2 fractions
        '2026-07-15T14:30:00,123Z', // comma
      ]);
    });

    test('for invalid offset', () => {
      expectActionIssue(action, baseIssue, [
        '2026-07-15T14:30:00+0200', // missing colon
        '2026-07-15T14:30:00+02', // missing minutes
        '2026-07-15T14:30:0002:00', // missing sign
        '2026-07-15T14:30:00+2:00', // 1 digit hour
        '2026-07-15T14:30:00+02:0', // 1 digit minute
        '2026-07-15T14:30:00+24:00', // hour out of range
        '2026-07-15T14:30:00+00:60', // minute out of range
        '2026-07-15T14:30:00Z+00:00', // Z and offset
        '2026-07-15T14:30:00 PST', // abbreviation
        '2026-07-15T14:30:00UTC', // abbreviation
      ]);
    });

    test('for non-ASCII characters', () => {
      expectActionIssue(action, baseIssue, [
        '202\u09E8-07-15T14:30:00Z', // Bengali digit in year
        '2026-07-15T1\u09E8:30:00Z', // Bengali digit in hour
        '2026-07-15T14:30:00.\u09E8Z', // Bengali digit in fraction
        '2026-07-15\uFF3414:30:00Z', // fullwidth T
        '2026-07-15T14:30:00\uFF3A', // fullwidth Z
      ]);
    });
  });
});

import { describe, expect, test } from 'vitest';
import { RFC_TIME_REGEX } from '../../regex.ts';
import type { StringIssue } from '../../schemas/index.ts';
import { expectActionIssue, expectNoActionIssue } from '../../vitest/index.ts';
import { rfcTime, type RfcTimeAction, type RfcTimeIssue } from './rfcTime.ts';

describe('rfcTime', () => {
  describe('should return action object', () => {
    const baseAction: Omit<RfcTimeAction<string, never>, 'message'> = {
      kind: 'validation',
      type: 'rfc_time',
      reference: rfcTime,
      expects: null,
      requirement: RFC_TIME_REGEX,
      async: false,
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const action: RfcTimeAction<string, undefined> = {
        ...baseAction,
        message: undefined,
      };
      expect(rfcTime()).toStrictEqual(action);
      expect(rfcTime(undefined)).toStrictEqual(action);
    });

    test('with string message', () => {
      expect(rfcTime('message')).toStrictEqual({
        ...baseAction,
        message: 'message',
      } satisfies RfcTimeAction<string, string>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(rfcTime(message)).toStrictEqual({
        ...baseAction,
        message,
      } satisfies RfcTimeAction<string, typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const action = rfcTime();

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

    test('for valid RFC times', () => {
      expectNoActionIssue(action, [
        '00:00:00Z',
        '12:34:56Z',
        '23:59:59Z',
        '12:34:56z',
      ]);
    });

    test('for valid fractions', () => {
      expectNoActionIssue(action, [
        '12:34:56.7Z',
        '12:34:56.789Z',
        '12:34:56.789012345678901Z',
      ]);
    });

    test('for valid offsets', () => {
      expectNoActionIssue(action, [
        '12:34:56+00:00',
        '12:34:56-00:00',
        '12:34:56+05:30',
        '12:34:56-08:00',
        '12:34:56+23:59',
        '12:34:56.789-23:59',
      ]);
    });
  });

  describe('should return dataset with issues', () => {
    const action = rfcTime('message');
    const baseIssue: Omit<RfcTimeIssue<string>, 'input' | 'received'> = {
      kind: 'validation',
      type: 'rfc_time',
      expected: null,
      message: 'message',
      requirement: RFC_TIME_REGEX,
    };

    test('for empty strings', () => {
      expectActionIssue(action, baseIssue, ['', ' ', '\n']);
    });

    test('for blank spaces', () => {
      expectActionIssue(action, baseIssue, [
        ' 12:34:56Z',
        '12:34:56Z ',
        '12:34:56 Z',
        '12:34:56Z\n',
      ]);
    });

    test('for missing seconds', () => {
      expectActionIssue(action, baseIssue, ['12:34Z', '12:34+00:00']);
    });

    test('for missing offset', () => {
      expectActionIssue(action, baseIssue, ['12:34:56', '12:34:56.789']);
    });

    test('for wrong separators', () => {
      expectActionIssue(action, baseIssue, [
        '12 34 56Z',
        '12.34.56Z',
        '123456Z',
        '12::34:56Z',
      ]);
    });

    test('for date and time designators', () => {
      expectActionIssue(action, baseIssue, [
        'T12:34:56Z',
        '2000-01-01T12:34:56Z',
      ]);
    });

    test('for invalid hour', () => {
      expectActionIssue(action, baseIssue, [
        ':34:56Z', // 0 digit
        '1:34:56Z', // 1 digit
        '012:34:56Z', // 3 digits
        '24:00:00Z', // 24
        '99:00:00Z', // 99
      ]);
    });

    test('for invalid minute', () => {
      expectActionIssue(action, baseIssue, [
        '12::56Z', // 0 digit
        '12:3:56Z', // 1 digit
        '12:034:56Z', // 3 digits
        '12:60:00Z', // 60
        '12:99:00Z', // 99
      ]);
    });

    test('for invalid second', () => {
      expectActionIssue(action, baseIssue, [
        '12:34:Z', // 0 digit
        '12:34:5Z', // 1 digit
        '12:34:056Z', // 3 digits
        '12:34:60Z', // 60
        '12:34:99Z', // 99
      ]);
    });

    test('for leap seconds', () => {
      expectActionIssue(action, baseIssue, [
        '23:59:60Z',
        '01:29:60+01:30',
        '15:59:60-08:00',
      ]);
    });

    test('for invalid fraction', () => {
      expectActionIssue(action, baseIssue, [
        '12:34:56.Z', // 0 digit
        '12:34:56.7.8Z', // 2 fractions
        '12:34:56,7Z', // comma
        '12:34:56.7', // missing offset
      ]);
    });

    test('for invalid offset', () => {
      expectActionIssue(action, baseIssue, [
        '12:34:56+24:00', // hour out of range
        '12:34:56+00:60', // minute out of range
        '12:34:5600:00', // missing sign
        '12:34:56+0000', // missing separator
        '12:34:56+00', // missing minute
        '12:34:56+0:00', // 1 digit hour
        '12:34:56Z+00:00', // Z and offset
        '12:34:56 PST', // abbreviation
        '12:34:56UTC', // abbreviation
      ]);
    });

    test('for non-ASCII characters', () => {
      expectActionIssue(action, baseIssue, [
        '1\u09E8:34:56Z', // Bengali digit in hour
        '12:34:56.\u09E8Z', // Bengali digit in fraction
        '12:34:56\uFF3A', // fullwidth Z
      ]);
    });
  });
});

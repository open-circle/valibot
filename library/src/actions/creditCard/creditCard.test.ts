import { describe, expect, test } from 'vitest';
import type { StringIssue } from '../../schemas/index.ts';
import { expectActionIssue, expectNoActionIssue } from '../../vitest/index.ts';
import {
  creditCard,
  type CreditCardAction,
  type CreditCardIssue,
} from './creditCard.ts';

describe('creditCard', () => {
  describe('should return action object', () => {
    const baseAction: Omit<CreditCardAction<string, never>, 'message'> = {
      kind: 'validation',
      type: 'credit_card',
      reference: creditCard,
      expects: null,
      requirement: expect.any(Function),
      async: false,
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const action: CreditCardAction<string, undefined> = {
        ...baseAction,
        message: undefined,
      };
      expect(creditCard()).toStrictEqual(action);
      expect(creditCard(undefined)).toStrictEqual(action);
    });

    test('with string message', () => {
      expect(creditCard('message')).toStrictEqual({
        ...baseAction,
        message: 'message',
      } satisfies CreditCardAction<string, string>);
    });

    test('with function message', () => {
      const message = () => 'message';
      expect(creditCard(message)).toStrictEqual({
        ...baseAction,
        message,
      } satisfies CreditCardAction<string, typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const action = creditCard();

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

    test('for American Express', () => {
      expectNoActionIssue(action, ['378282246310005', '371449635398431']);
    });

    test('for Diners Club', () => {
      expectNoActionIssue(action, [
        '3056930009020004',
        '36227206271667',
        '30000000000000007',
        '3059000000000000003',
        '3095000000000000',
        '3095000000000000007',
        '36000000000000004',
        '3699000000000000006',
        '3800000000000000000',
        '3900000000000005',
        '3999000000000000000',
      ]);
    });

    test('for Discover', () => {
      expectNoActionIssue(action, [
        '6011111111111117',
        '6011000990139424',
        '6011981111111113',
        '6445644564456445',
        '6490000000000004',
      ]);
    });

    test('for JCB', () => {
      expectNoActionIssue(action, [
        '3530111333300000',
        '3566002020360505',
        '3528000000000007',
        '3589000000000003',
        '3088000000000009',
        '3094000000000001',
        '3096000000000009',
        '3102000000000001',
        '3112000000000009',
        '3120000000000009',
        '3158000000000004',
        '3159000000000003',
        '3337000000000008',
        '3349000000000004',
        '35280000000000007',
        '356600000000000000',
        '3589000000000000009',
        '3337000000000000003',
      ]);
    });

    test('for Maestro', () => {
      expectNoActionIssue(action, [
        '5018000000000009',
        '5020000000000005',
        '5038000000000005',
        '5893000000000009',
        '6304000000000000',
        '639000000005',
        '6390999900000000003',
        '670000000000',
        '679999990000005',
        '6759000000000000',
        '6761000000000006',
        '6762000000000005',
        '6763000000000004',
        '675900000000',
        '676100000006',
        '676200000005',
        '676300000004',
        '676770000005',
        '676774000001',
        '5018000000000000007',
        '6763000000000000007',
        '6767700000000005',
        '6767740000000001',
      ]);
    });

    test('for Mastercard', () => {
      expectNoActionIssue(action, [
        '5555555555554444',
        '2223003122003222',
        '5200828282828210',
        '5105105105105100',
        '2221000000000009',
        '2720999999999996',
      ]);
    });

    test('for UnionPay', () => {
      expectNoActionIssue(action, [
        '6200000000000005',
        '6200000000000047',
        '6205500000000000004',
        '8100000000000002',
        '8100000000000000000',
      ]);
    });

    test('for Visa', () => {
      expectNoActionIssue(action, [
        '4242424242424242',
        '4000056655665556',
        '4007000000027',
      ]);
    });

    test('with space dividers', () => {
      expectNoActionIssue(action, [
        '4000 0025 0000 1001',
        '5555 5525 0000 1001',
        '4007 000 000 027',
      ]);
    });

    test('with dashe dividers', () => {
      expectNoActionIssue(action, [
        '4000-0503-6000-0001',
        '5555-0503-6000-0080',
        '4007-000-000-027',
      ]);
    });
  });

  describe('should return dataset with issues', () => {
    const action = creditCard('message');
    const baseIssue: Omit<CreditCardIssue<string>, 'input' | 'received'> = {
      kind: 'validation',
      type: 'credit_card',
      expected: null,
      message: 'message',
      requirement: expect.any(Function),
    };

    test('for empty strings', () => {
      expectActionIssue(action, baseIssue, ['', ' ', '\n']);
    });

    test('for included letters', () => {
      expectActionIssue(action, baseIssue, [
        'DE6200000000000005',
        '6011000A90139424',
        '37828224631000E',
      ]);
    });

    test('for mixed divider', () => {
      expectActionIssue(action, baseIssue, [
        '40000025 0000-1001',
        '5555-55250000 1001',
        '5555 55555555-4444',
      ]);
    });

    test('for double divider', () => {
      expectActionIssue(action, baseIssue, [
        '4000  0025 0000 1001',
        '5555-0503--6000-0080',
      ]);
    });

    test('for too short numbers', () => {
      expectActionIssue(action, baseIssue, [
        '3782822463100',
        '3622720627166',
        '352800000000007',
      ]);
    });

    test('for too long numbers', () => {
      expectActionIssue(action, baseIssue, ['62055000000000000040']);
    });

    test('for invalid providers', () => {
      expectActionIssue(action, baseIssue, [
        '7530111333300000',
        '1105105105105100',
        '9000056655665556',
        '5019000000000008',
        '6389999900000002',
        '6391000000000004',
        '6699999900000007',
        '6800000000000009',
        '6430000000000007',
        '2220000000000000',
        '2721000000000004',
        '3527000000000008',
        '3590000000000000',
        '3087000000000000',
        '3103000000000000',
        '3111000000000000',
        '3121000000000008',
        '3157000000000005',
        '3160000000000000',
        '3336000000000009',
        '3350000000000000',
      ]);
    });

    test('for invalid checksum', () => {
      expectActionIssue(action, baseIssue, [
        '5200828282828211',
        '371449635398434',
        '639000000006',
        '8100000000000003',
      ]);
    });

    test('for Diners Club with invalid length', () => {
      expectActionIssue(action, baseIssue, [
        '309500000000007',
        '390000000000008',
        '30950000000000000000',
        '39000000000000000005',
      ]);
    });

    test('for Maestro with invalid length', () => {
      expectActionIssue(action, baseIssue, [
        '6390 0000 009',
        '6700-0000-0000-0000-0000',
      ]);
    });

    test('for Mastercard with invalid length', () => {
      expectActionIssue(action, baseIssue, [
        '5100000000003',
        '510000000000003',
        '51000000000000003',
        '5100000000000000003',
      ]);
    });

    test('for UnionPay with invalid length', () => {
      expectActionIssue(action, baseIssue, [
        '810000000000000',
        '8100-0000-0000-0000-0002',
      ]);
    });
  });
});

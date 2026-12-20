import { describe, expect, test } from 'vitest';
import { checkAsync, email, minLength, trim } from '../../index.ts';
import { _getAnyOfExpects } from './_getAnyOfExpects.ts';

describe('_getAnyOfExpects', () => {
  test('should combine explicit expectations and action types in option order', () => {
    expect(
      _getAnyOfExpects([trim(), minLength(3), email(), trim()], false)
    ).toBe('(trim | >=3 | email)');
  });

  test('should only accept async options when enabled', () => {
    const options = [email(), checkAsync(() => true)] as const;
    expect(_getAnyOfExpects(options, true)).toBe('(email | check)');
    expect(() => _getAnyOfExpects(options, false)).toThrow(
      'at index 1 of type "check"'
    );
  });

  test.each([
    ['a non-array value', null],
    ['an empty array', []],
    ['a single action', [email()]],
  ])('should reject %s', (_, options) => {
    expect(() => _getAnyOfExpects(options as never, false)).toThrow(
      new TypeError('The any of options must contain at least two actions.')
    );
  });

  test.each([
    ['a null option', null],
    ['an invalid async flag', { ...email(), async: 'false' }],
    ['an invalid type', { ...email(), type: 42 }],
    ['a missing reference', { ...email(), reference: undefined }],
    ['a missing run method', { ...email(), '~run': undefined }],
    ['an invalid expectation', { ...email(), expects: 42 }],
    ['an unsupported action kind', { ...email(), kind: 'metadata' }],
  ])('should report the index of %s even in async mode', (_, invalid) => {
    const getExpects = () =>
      _getAnyOfExpects([trim(), email(), invalid] as never, true);
    expect(getExpects).toThrow(TypeError);
    expect(getExpects).toThrow('at index 2');
  });
});

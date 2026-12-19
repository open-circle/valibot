import { describe, expect, test } from 'vitest';
import type { BaseIssue, PartialDataset } from '../../../types/index.ts';
import { anyOf, email, url } from '../../index.ts';
import { _finishAnyOfFailure } from './_finishAnyOfFailure.ts';

describe('_finishAnyOfFailure', () => {
  const action = anyOf([email(), url()]);
  const issue: BaseIssue<unknown> = {
    kind: 'validation',
    type: 'check',
    input: 'x',
    expected: null,
    received: '"x"',
    message: 'invalid',
  };

  test('should keep the partial output and append a single combined issue', () => {
    const dataset: PartialDataset<string, BaseIssue<unknown>> = {
      typed: true,
      value: 'x',
      issues: [issue],
    };
    const result = _finishAnyOfFailure(
      action,
      dataset,
      {},
      [
        { ...issue, message: 'first' },
        { ...issue, message: 'second' },
        { ...issue, message: 'third' },
      ],
      { typed: true, value: 0, issues: [issue] }
    );
    expect(result).toMatchObject({
      typed: true,
      value: 0,
      issues: [
        issue,
        {
          type: 'any_of',
          input: 'x',
          issues: [
            { message: 'first' },
            { message: 'second' },
            { message: 'third' },
          ],
        },
      ],
    });
  });

  test('should keep the original input untyped when no option has a partial output', () => {
    const result = _finishAnyOfFailure(
      action,
      { typed: true, value: 'x' },
      { lang: 'de', abortEarly: true },
      [issue],
      undefined
    );
    expect(result).toMatchObject({
      typed: false,
      value: 'x',
      issues: [
        {
          type: 'any_of',
          input: 'x',
          expected: '(email | url)',
          lang: 'de',
          abortEarly: true,
          issues: [issue],
        },
      ],
    });
  });

  test('should reject failures without issues', () => {
    expect(() =>
      _finishAnyOfFailure(
        action,
        { typed: true, value: 'x' },
        {},
        undefined,
        undefined
      )
    ).toThrow(
      new TypeError('The any of options must return issues when they fail.')
    );
  });
});

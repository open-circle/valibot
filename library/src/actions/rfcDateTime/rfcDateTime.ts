import { RFC_DATE_TIME_REGEX } from '../../regex.ts';
import type {
  BaseIssue,
  BaseValidation,
  ErrorMessage,
} from '../../types/index.ts';
import { _addIssue } from '../../utils/index.ts';

/**
 * RFC date-time issue interface.
 */
export interface RfcDateTimeIssue<TInput extends string>
  extends BaseIssue<TInput> {
  /**
   * The issue kind.
   */
  readonly kind: 'validation';
  /**
   * The issue type.
   */
  readonly type: 'rfc_date_time';
  /**
   * The expected property.
   */
  readonly expected: null;
  /**
   * The received property.
   */
  readonly received: `"${string}"`;
  /**
   * The RFC date-time regex.
   */
  readonly requirement: RegExp;
}

/**
 * RFC date-time action interface.
 */
export interface RfcDateTimeAction<
  TInput extends string,
  TMessage extends ErrorMessage<RfcDateTimeIssue<TInput>> | undefined,
> extends BaseValidation<TInput, TInput, RfcDateTimeIssue<TInput>> {
  /**
   * The action type.
   */
  readonly type: 'rfc_date_time';
  /**
   * The action reference.
   */
  readonly reference: typeof rfcDateTime;
  /**
   * The expected property.
   */
  readonly expects: null;
  /**
   * The RFC date-time regex.
   */
  readonly requirement: RegExp;
  /**
   * The error message.
   */
  readonly message: TMessage;
}

/**
 * Creates an [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339#section-5.6)
 * date-time validation action.
 *
 * Format: yyyy-mm-dd(T|t)hh:mm:ss[.fraction](Z|z|±hh:mm)
 *
 * Hint: JSON Schema and OpenAPI use RFC 3339 for the `date-time` format.
 * Seconds and a UTC offset are required. The optional fractional part
 * consists of a decimal point followed by one or more digits.
 *
 * Hint: This action checks the format only. It accepts `2026-02-29T00:00:00Z`
 * even though 2026 is not a leap year. It rejects leap seconds such as
 * `1990-12-31T23:59:60Z`.
 *
 * Hint: For date-times without a UTC offset, use `isoDateTime` (minutes)
 * or `isoDateTimeSecond` (seconds). For timestamps with a space separator
 * or offsets such as `+02` or `+0200`, use `isoTimestamp`.
 *
 * @returns An RFC date-time action.
 */
export function rfcDateTime<TInput extends string>(): RfcDateTimeAction<
  TInput,
  undefined
>;

/**
 * Creates an [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339#section-5.6)
 * date-time validation action.
 *
 * Format: yyyy-mm-dd(T|t)hh:mm:ss[.fraction](Z|z|±hh:mm)
 *
 * Hint: JSON Schema and OpenAPI use RFC 3339 for the `date-time` format.
 * Seconds and a UTC offset are required. The optional fractional part
 * consists of a decimal point followed by one or more digits.
 *
 * Hint: This action checks the format only. It accepts `2026-02-29T00:00:00Z`
 * even though 2026 is not a leap year. It rejects leap seconds such as
 * `1990-12-31T23:59:60Z`.
 *
 * Hint: For date-times without a UTC offset, use `isoDateTime` (minutes)
 * or `isoDateTimeSecond` (seconds). For timestamps with a space separator
 * or offsets such as `+02` or `+0200`, use `isoTimestamp`.
 *
 * @param message The error message.
 *
 * @returns An RFC date-time action.
 */
export function rfcDateTime<
  TInput extends string,
  const TMessage extends ErrorMessage<RfcDateTimeIssue<TInput>> | undefined,
>(message: TMessage): RfcDateTimeAction<TInput, TMessage>;

// @__NO_SIDE_EFFECTS__
export function rfcDateTime(
  message?: ErrorMessage<RfcDateTimeIssue<string>>
): RfcDateTimeAction<
  string,
  ErrorMessage<RfcDateTimeIssue<string>> | undefined
> {
  return {
    kind: 'validation',
    type: 'rfc_date_time',
    reference: rfcDateTime,
    async: false,
    expects: null,
    requirement: RFC_DATE_TIME_REGEX,
    message,
    '~run'(dataset, config) {
      if (dataset.typed && !this.requirement.test(dataset.value)) {
        _addIssue(this, 'date-time', dataset, config);
      }
      return dataset;
    },
  };
}

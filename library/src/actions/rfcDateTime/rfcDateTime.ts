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
 * Creates an [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339#section-5.6) date-time validation action.
 *
 * Format: yyyy-mm-dd(T|t)hh:mm:ss[.fraction](Z|z|±hh:mm)
 *
 * Hint: The fraction can have any number of digits, the `T` or `t` separator
 * is case-insensitive, and the `Z`, `z`, or `±hh:mm` UTC offset is required.
 * This follows the RFC 3339 date-time syntax used by JSON Schema and OpenAPI.
 *
 * Hint: The regex used cannot validate the maximum number of days based on
 * year and month. For example, "2023-06-31T00:00:00Z" is valid although June
 * has only 30 days. Leap seconds like "2023-06-30T23:59:60Z" are also not
 * supported.
 *
 * Hint: If you are interested in an action that validates an ISO date-time
 * without a UTC offset or a looser ISO/PostgreSQL timestamp format, please use
 * `isoDateTime`, `isoDateTimeSecond`, or `isoTimestamp` instead.
 *
 * @returns An RFC date-time action.
 */
export function rfcDateTime<TInput extends string>(): RfcDateTimeAction<
  TInput,
  undefined
>;

/**
 * Creates an [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339#section-5.6) date-time validation action.
 *
 * Format: yyyy-mm-dd(T|t)hh:mm:ss[.fraction](Z|z|±hh:mm)
 *
 * Hint: The fraction can have any number of digits, the `T` or `t` separator
 * is case-insensitive, and the `Z`, `z`, or `±hh:mm` UTC offset is required.
 * This follows the RFC 3339 date-time syntax used by JSON Schema and OpenAPI.
 *
 * Hint: The regex used cannot validate the maximum number of days based on
 * year and month. For example, "2023-06-31T00:00:00Z" is valid although June
 * has only 30 days. Leap seconds like "2023-06-30T23:59:60Z" are also not
 * supported.
 *
 * Hint: If you are interested in an action that validates an ISO date-time
 * without a UTC offset or a looser ISO/PostgreSQL timestamp format, please use
 * `isoDateTime`, `isoDateTimeSecond`, or `isoTimestamp` instead.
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

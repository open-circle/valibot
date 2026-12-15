import type {
  BaseIssue,
  BaseValidation,
  ErrorMessage,
} from '../../types/index.ts';
import { _addIssue } from '../../utils/index.ts';
import type { ArrayInput, ArrayRequirement } from '../types.ts';

/**
 * Some item issue interface.
 */
export interface SomeItemIssue<TInput extends ArrayInput>
  extends BaseIssue<TInput> {
  /**
   * The issue kind.
   */
  readonly kind: 'validation';
  /**
   * The issue type.
   */
  readonly type: 'some_item';
  /**
   * The expected property.
   */
  readonly expected: null;
  /**
   * The validation function.
   */
  readonly requirement: ArrayRequirement<TInput>;
}

/**
 * Some item action interface.
 */
export interface SomeItemAction<
  TInput extends ArrayInput,
  TMessage extends ErrorMessage<SomeItemIssue<TInput>> | undefined,
> extends BaseValidation<TInput, TInput, SomeItemIssue<TInput>> {
  /**
   * The action type.
   */
  readonly type: 'some_item';
  /**
   * The action reference.
   */
  readonly reference: typeof someItem;
  /**
   * The expected property.
   */
  readonly expects: null;
  /**
   * The validation function.
   */
  readonly requirement: ArrayRequirement<TInput>;
  /**
   * The error message.
   */
  readonly message: TMessage;
}

/**
 * Creates a some item validation action.
 *
 * @param requirement The validation function.
 *
 * @returns A some item action.
 */
export function someItem<TInput extends ArrayInput>(
  requirement: ArrayRequirement<TInput>
): SomeItemAction<TInput, undefined>;

/**
 * Creates a some item validation action.
 *
 * @param requirement The validation function.
 * @param message The error message.
 *
 * @returns A some item action.
 */
export function someItem<
  TInput extends ArrayInput,
  const TMessage extends ErrorMessage<SomeItemIssue<TInput>> | undefined,
>(
  requirement: ArrayRequirement<TInput>,
  message: TMessage
): SomeItemAction<TInput, TMessage>;

// @__NO_SIDE_EFFECTS__
export function someItem(
  requirement: ArrayRequirement<unknown[]>,
  message?: ErrorMessage<SomeItemIssue<unknown[]>>
): SomeItemAction<
  unknown[],
  ErrorMessage<SomeItemIssue<unknown[]>> | undefined
> {
  return {
    kind: 'validation',
    type: 'some_item',
    reference: someItem,
    async: false,
    expects: null,
    requirement,
    message,
    '~run'(dataset, config) {
      if (dataset.typed) {
        // Check each index, including empty slots in sparse arrays, which
        // `Array.prototype.some` would skip
        const { requirement } = this;
        let valid = false;
        for (let index = 0; index < dataset.value.length; index++) {
          if (requirement(dataset.value[index], index, dataset.value)) {
            valid = true;
            break;
          }
        }
        if (!valid) {
          _addIssue(this, 'item', dataset, config);
        }
      }
      return dataset;
    },
  };
}

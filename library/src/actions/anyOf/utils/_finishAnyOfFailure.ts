import type {
  BaseIssue,
  Config,
  ErrorMessage,
  OutputDataset,
  PartialDataset,
} from '../../../types/index.ts';
import { _addIssue } from '../../../utils/index.ts';
import type { AnyOfAction, AnyOfOptions } from '../anyOf.ts';
import type { AnyOfActionAsync, AnyOfOptionsAsync } from '../anyOfAsync.ts';
import type { AnyOfIssue } from '../types.ts';

type Message = ErrorMessage<AnyOfIssue<BaseIssue<unknown>>> | undefined;

/**
 * Adds the combined issue and keeps the first partial output, when present.
 *
 * @param action The action reporting the issue.
 * @param dataset The incoming dataset.
 * @param config The parsing configuration.
 * @param issues The collected issues in evaluation order.
 * @param partial The first partial output.
 *
 * @returns The dataset with the combined issue.
 *
 * @internal
 */
export function _finishAnyOfFailure(
  action:
    | AnyOfAction<AnyOfOptions, Message>
    | AnyOfActionAsync<AnyOfOptionsAsync, Message>,
  dataset: OutputDataset<unknown, BaseIssue<unknown>>,
  config: Config<BaseIssue<unknown>>,
  issues: [BaseIssue<unknown>, ...BaseIssue<unknown>[]] | undefined,
  partial: PartialDataset<unknown, BaseIssue<unknown>> | undefined
): OutputDataset<unknown, BaseIssue<unknown>> {
  if (!issues) {
    throw new TypeError(
      'The any of options must return issues when they fail.'
    );
  }

  _addIssue(action, 'input', dataset, config, { issues });

  if (partial) {
    dataset.value = partial.value;
  } else {
    dataset.typed = false;
  }

  return dataset;
}

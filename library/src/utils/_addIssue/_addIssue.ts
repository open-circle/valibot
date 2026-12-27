import {
  getGlobalMessage,
  getSchemaMessage,
  getSpecificMessage,
} from '../../storages/index.ts';
import type {
  BaseIssue,
  BaseSchema,
  BaseSchemaAsync,
  BaseTransformation,
  BaseTransformationAsync,
  BaseValidation,
  BaseValidationAsync,
  Config,
  ErrorMessage,
  FailureDataset,
  InferInput,
  InferIssue,
  IssuePathItem,
  OutputDataset,
  UnknownDataset,
} from '../../types/index.ts';
import { _stringify } from '../_stringify/index.ts';

/**
 * Context type.
 */
type Context =
  | BaseSchema<unknown, unknown, BaseIssue<unknown>>
  | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | BaseValidation<any, unknown, BaseIssue<unknown>>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | BaseValidationAsync<any, unknown, BaseIssue<unknown>>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | BaseTransformation<any, unknown, BaseIssue<unknown>>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | BaseTransformationAsync<any, unknown, BaseIssue<unknown>>;

/**
 * Other interface.
 */
interface Other<TContext extends Context> {
  input?: unknown | undefined;
  expected?: string | undefined;
  received?: string | undefined;
  message?: ErrorMessage<InferIssue<TContext>> | undefined;
  path?: [IssuePathItem, ...IssuePathItem[]] | undefined;
  issues?:
    | [BaseIssue<InferInput<TContext>>, ...BaseIssue<InferInput<TContext>>[]]
    | undefined;
}

/**
 * Schema with a local error message.
 */
type SchemaWithMessage =
  | (BaseSchema<unknown, unknown, BaseIssue<unknown>> & {
      readonly message?: ErrorMessage<BaseIssue<unknown>> | undefined;
    })
  | (BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>> & {
      readonly message?: ErrorMessage<BaseIssue<unknown>> | undefined;
    });

const schemaMessages = new WeakMap<
  object,
  ErrorMessage<BaseIssue<unknown>>
>();

/**
 * Associates a configured local message with a schema wrapper.
 *
 * @param schema The schema wrapper.
 * @param message The configured local message.
 *
 * @internal
 */
export function _setSchemaMessage<TSchema extends SchemaWithMessage>(
  schema: TSchema,
  message: ErrorMessage<InferIssue<TSchema>>
): void {
  schemaMessages.set(schema, message as ErrorMessage<BaseIssue<unknown>>);
}

function _resolveSchemaMessage(
  schema: SchemaWithMessage
): ErrorMessage<BaseIssue<unknown>> | undefined {
  return schemaMessages.get(schema) ?? schema.message;
}

/**
 * Resolves a schema's local error message with an issue for that schema.
 *
 * @param schema The schema with a local error message.
 * @param config The configuration.
 *
 * @returns The resolved error message.
 *
 * @internal
 */
export function _getSchemaMessage(
  schema: BaseSchema<unknown, unknown, BaseIssue<unknown>> & {
    readonly message?: ErrorMessage<BaseIssue<unknown>> | undefined;
  },
  config: Config<BaseIssue<unknown>>
): string | undefined {
  const message = _resolveSchemaMessage(schema);
  if (message === undefined) {
    return undefined;
  }

  if (typeof message === 'function') {
    const dataset: UnknownDataset = { value: undefined };
    const result = schema['~run'](dataset, config);
    if (!(result instanceof Promise) && result.issues?.[0]) {
      return result.issues[0].message;
    }
  }

  const dataset: UnknownDataset = { value: undefined };
  _addIssue(schema, 'type', dataset, config, { message });
  return (dataset as unknown as FailureDataset<BaseIssue<unknown>>).issues[0]
    .message;
}

/**
 * Resolves a schema's local error message asynchronously.
 *
 * @param schema The schema with a local error message.
 * @param config The configuration.
 *
 * @returns The resolved error message.
 *
 * @internal
 */
export async function _getSchemaMessageAsync(
  schema: SchemaWithMessage,
  config: Config<BaseIssue<unknown>>
): Promise<string | undefined> {
  const message = _resolveSchemaMessage(schema);
  if (message === undefined) {
    return undefined;
  }

  if (typeof message === 'function') {
    const result = await schema['~run']({ value: undefined }, config);
    if (result.issues?.[0]) {
      return result.issues[0].message;
    }
  }

  const dataset: UnknownDataset = { value: undefined };
  _addIssue(schema, 'type', dataset, config, { message });
  return (dataset as unknown as FailureDataset<BaseIssue<unknown>>).issues[0]
    .message;
}

/**
 * Adds an issue to the dataset.
 *
 * @param context The issue context.
 * @param label The issue label.
 * @param dataset The input dataset.
 * @param config The configuration.
 * @param other The optional props.
 *
 * @internal
 */
export function _addIssue<const TContext extends Context>(
  context: TContext & {
    expects?: string | null;
    requirement?: unknown;
    message?:
      | ErrorMessage<Extract<InferIssue<TContext>, { type: TContext['type'] }>>
      | undefined;
  },
  label: string,
  dataset: UnknownDataset | OutputDataset<unknown, BaseIssue<unknown>>,
  config: Config<InferIssue<TContext>>,
  other?: Other<TContext>
): void {
  // Get expected and received string
  const input = other && 'input' in other ? other.input : dataset.value;
  const expected = other?.expected ?? context.expects ?? null;
  const received = other?.received ?? _stringify(input);

  // Create issue object
  // Hint: The issue is deliberately not constructed with the spread operator
  // for performance reasons
  const issue: BaseIssue<unknown> = {
    kind: context.kind,
    type: context.type,
    input,
    expected,
    received,
    message: `Invalid ${label}: ${
      expected ? `Expected ${expected} but r` : 'R'
    }eceived ${received}`,
    requirement: context.requirement,
    path: other?.path,
    issues: other?.issues,
    lang: config.lang,
    abortEarly: config.abortEarly,
    abortPipeEarly: config.abortPipeEarly,
  };

  // Check if context is a schema
  const isSchema = context.kind === 'schema';

  // Get custom issue message
  const message =
    other?.message ??
    context.message ??
    getSpecificMessage(context.reference, issue.lang) ??
    (isSchema ? getSchemaMessage(issue.lang) : null) ??
    config.message ??
    getGlobalMessage(issue.lang);

  // If custom message if specified, override default message
  if (message !== undefined) {
    // @ts-expect-error
    issue.message =
      typeof message === 'function'
        ? // @ts-expect-error
          message(issue)
        : message;
  }

  // If context is a schema, set typed to `false`
  if (isSchema) {
    dataset.typed = false;
  }

  // Add issue to dataset
  if (dataset.issues) {
    dataset.issues.push(issue);
  } else {
    // @ts-expect-error
    dataset.issues = [issue];
  }
}

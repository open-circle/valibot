import {
  looseObjectAsync,
  objectAsync,
  objectWithRestAsync,
  strictObjectAsync,
} from '../../schemas/index.ts';
import type {
  BaseIssue,
  BaseSchema,
  BaseSchemaAsync,
  ErrorMessage,
  ObjectEntriesAsync,
} from '../../types/index.ts';

/**
 * Run methods of wrappers that handle derived schemas with async entries
 * themselves (e.g. `config`, `message`, `cache` and `fallback` around a sync
 * object schema that is derived via `partialAsync` or `requiredAsync`).
 *
 * Hint: Outer async wrappers check this registry so they delegate to the
 * wrapped schema instead of reconstructing a bare async object schema, which
 * would bypass the inner wrapper's configuration, message, cache or fallback.
 *
 * @internal
 */
const asyncDerivedRuns = new WeakSet<object>();

/**
 * Registers the run method of a wrapper that handles derived schemas with
 * async entries itself.
 *
 * @param schema The wrapper schema.
 *
 * @returns The wrapper schema.
 *
 * @internal
 */
export function _registerAsyncDerived<
  TSchema extends
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
>(schema: TSchema): TSchema {
  asyncDerivedRuns.add(schema['~run']);
  return schema;
}

/**
 * Checks whether a schema handles derived schemas with async entries itself.
 *
 * @param schema The schema to check.
 *
 * @returns Whether the schema handles async entries itself.
 *
 * @internal
 */
export function _handlesAsyncDerived(
  schema:
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>
): boolean {
  return asyncDerivedRuns.has(schema['~run']);
}

interface AsyncDerivedSchema {
  readonly type: string;
  readonly entries?: ObjectEntriesAsync;
  readonly rest?:
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>;
  readonly message?: ErrorMessage<BaseIssue<unknown>>;
}

/**
 * Returns the async variant of an object schema if the (derived) entries
 * contain async entries, so that entry values are not lost when the wrapped
 * schema is sync.
 *
 * @param schema The (derived) schema.
 *
 * @returns The async object schema or undefined.
 *
 * @internal
 */
export function _getAsyncObjectSchema(
  schema:
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>
):
  | ReturnType<typeof objectAsync>
  | ReturnType<typeof looseObjectAsync>
  | ReturnType<typeof strictObjectAsync>
  | ReturnType<typeof objectWithRestAsync>
  | undefined {
  const derived = schema as AsyncDerivedSchema;
  return derived.entries &&
    Object.values(derived.entries).some((entry) => entry.async)
    ? derived.type === 'loose_object'
      ? looseObjectAsync(derived.entries, derived.message)
      : derived.type === 'strict_object'
        ? strictObjectAsync(derived.entries, derived.message)
        : derived.type === 'object_with_rest'
          ? objectWithRestAsync(derived.entries, derived.rest!, derived.message)
          : derived.type === 'object'
            ? objectAsync(derived.entries, derived.message)
            : undefined
    : undefined;
}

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
  readonly reference?: unknown;
  readonly entries?: ObjectEntriesAsync;
  readonly rest?:
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>;
  readonly message?: ErrorMessage<BaseIssue<unknown>>;
}

/**
 * Checks whether a (derived) object schema contains async entries, so that
 * wrappers use the same predicate for cache hits and misses.
 *
 * @param schema The (derived) schema.
 *
 * @returns Whether the schema is an object schema with async entries.
 *
 * @internal
 */
export function _hasAsyncObjectEntries(
  schema:
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>
): boolean {
  const derived = schema as AsyncDerivedSchema;
  return (
    !!derived.entries &&
    (derived.type === 'object' ||
      derived.type === 'loose_object' ||
      derived.type === 'strict_object' ||
      derived.type === 'object_with_rest') &&
    Object.values(derived.entries).some((entry) => entry.async)
  );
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
  if (!_hasAsyncObjectEntries(schema)) {
    return undefined;
  }
  const derived = schema as AsyncDerivedSchema;
  const asyncSchema =
    derived.type === 'loose_object'
      ? looseObjectAsync(derived.entries!, derived.message)
      : derived.type === 'strict_object'
        ? strictObjectAsync(derived.entries!, derived.message)
        : derived.type === 'object_with_rest'
          ? objectWithRestAsync(
              derived.entries!,
              derived.rest!,
              derived.message
            )
          : objectAsync(derived.entries!, derived.message);
  // Hint: Keep the derived schema's reference so specific messages registered
  // for the sync schema (e.g. `object`) are used instead of the async
  // variant's reference (e.g. `objectAsync`). Assign it unconditionally so a
  // derived schema without a reference does not pick up the async variant's
  // specific message either. The only consumer of `reference` in a run is
  // the specific-message lookup in `_addIssue`.
  (asyncSchema as { reference: unknown }).reference = derived.reference;
  return asyncSchema;
}

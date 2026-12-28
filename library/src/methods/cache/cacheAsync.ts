import type {
  BaseIssue,
  BaseSchema,
  BaseSchemaAsync,
  Config,
  InferInput,
  InferIssue,
  InferOutput,
  OutputDataset,
  StandardProps,
  UnknownDataset,
} from '../../types/index.ts';
import { _cloneDataset, _standardSchema } from '../../utils/index.ts';
import {
  _getAsyncObjectSchema,
  _handlesAsyncDerived,
} from '../_asyncDerived/index.ts';
import { getFallback } from '../getFallback/index.ts';
import { _LruCache } from './_LruCache.ts';
import type { Cache, CacheConfig } from './types.ts';

/**
 * Schema with cache async type.
 *
 * @beta
 */
export type SchemaWithCacheAsync<
  TSchema extends
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
  TCacheConfig extends CacheConfig | undefined,
> = Omit<TSchema, 'async' | '~standard' | '~run'> & {
  /**
   * Whether it's async.
   */
  readonly async: true;

  /**
   * The cache config.
   */
  readonly cacheConfig: TCacheConfig;

  /**
   * The cache instance.
   */
  readonly cache: Cache<
    OutputDataset<InferOutput<TSchema>, InferIssue<TSchema>>
  >;

  /**
   * The Standard Schema properties.
   *
   * @internal
   */
  readonly '~standard': StandardProps<
    InferInput<TSchema>,
    InferOutput<TSchema>
  >;

  /**
   * Parses unknown input values.
   *
   * @param dataset The input dataset.
   * @param config The configuration.
   *
   * @returns The output dataset.
   *
   * @internal
   */
  readonly '~run': (
    dataset: UnknownDataset,
    config: Config<BaseIssue<unknown>>
  ) => Promise<OutputDataset<InferOutput<TSchema>, InferIssue<TSchema>>>;
};

/**
 * Caches the output of a schema.
 *
 * Hint: Primitive inputs are cached by value, except for Symbols, which all
 * share a single cache key, so a cache hit can return the output of a different
 * Symbol. Object and function inputs are cached by reference identity, so
 * mutating input objects and reusing the same reference can return a stale
 * cached dataset. Returned objects are also reused by reference, so mutating
 * cached output can affect later cache hits.
 *
 * @param schema The schema to cache.
 *
 * @returns The cached schema.
 *
 * @beta
 */
// @ts-expect-error
export function cacheAsync<
  const TSchema extends
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
>(schema: TSchema): SchemaWithCacheAsync<TSchema, undefined>;

/**
 * Caches the output of a schema.
 *
 * Hint: Primitive inputs are cached by value, except for Symbols, which all
 * share a single cache key, so a cache hit can return the output of a different
 * Symbol. Object and function inputs are cached by reference identity, so
 * mutating input objects and reusing the same reference can return a stale
 * cached dataset. Returned objects are also reused by reference, so mutating
 * cached output can affect later cache hits.
 *
 * @param schema The schema to cache.
 * @param config The cache config.
 *
 * @returns The cached schema.
 *
 * @beta
 */
export function cacheAsync<
  const TSchema extends
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
  const TCacheConfig extends CacheConfig | undefined,
>(
  schema: TSchema,
  config: TCacheConfig
): SchemaWithCacheAsync<TSchema, TCacheConfig>;

// @__NO_SIDE_EFFECTS__
export function cacheAsync(
  schema:
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
  config?: CacheConfig
): SchemaWithCacheAsync<
  | BaseSchema<unknown, unknown, BaseIssue<unknown>>
  | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
  CacheConfig | undefined
> {
  // Hint: Capture this layer's cache instance so nested cache schemas keep
  // their own cache instead of using the outer layer's via `this.cache`
  // when a derived schema is passed as `this`.
  const cache = new _LruCache<OutputDataset<unknown, BaseIssue<unknown>>>(
    config
  );
  let activeRuns:
    | Map<string, Promise<OutputDataset<unknown, BaseIssue<unknown>>>>
    | undefined;
  return _standardSchema({
    ...schema,
    async: true,
    cacheConfig: config,
    cache,
    async '~run'(dataset, runConfig) {
      // Create cache key based on input and config
      // Hint: Include entries in key so derived schemas (e.g. via pick) that
      // share this cache do not return each other's cached output.
      const key = `${cache.key(dataset.value, runConfig)}|${cache.key(
        (this as { entries?: unknown }).entries
      )}`;

      // Check and return cached output if exists
      const cached = cache.get(key);
      if (cached) {
        // Hint: We clone the dataset before returning it so downstream pipe
        // items do not mutate the cached dataset wrapper or issues array.
        return _cloneDataset(cached);
      }

      // If not cached, check if a matching run is already in progress
      // Hint: Derived schemas (e.g. via partialAsync or requiredAsync) can
      // contain async entries even if the wrapped schema is sync. In this
      // case, we run the async variant of the object schema with the derived
      // entries so that entry values are not lost.
      let promise = activeRuns?.get(key);
      if (!promise) {
        // Hint: Only construct the async variant when a run actually starts,
        // not on cache hits or coalesced concurrent calls.
        const asyncSchema =
          !schema.async && !_handlesAsyncDerived(schema)
            ? _getAsyncObjectSchema(this)
            : undefined;
        activeRuns ??= new Map();
        promise = asyncSchema
          ? (async () => {
              const outputDataset = await asyncSchema['~run'](
                dataset,
                runConfig
              );
              // Hint: If the wrapped sync schema has a fallback, we return
              // it instead of the issues of the async object schema.
              return outputDataset.issues &&
                (schema as { fallback?: unknown }).fallback !== undefined
                ? {
                    typed: true as const,
                    value: await getFallback(schema, outputDataset, runConfig),
                    issues: undefined,
                  }
                : outputDataset;
            })()
          : Promise.resolve(
              (
                schema['~run'] as (
                  ...args: Parameters<(typeof schema)['~run']>
                ) => ReturnType<(typeof schema)['~run']>
              ).call(this, dataset, runConfig)
            );
        activeRuns.set(key, promise);
      }

      // Await pending promise, cache output and return
      try {
        const outputDataset = await promise;
        cache.set(key, outputDataset);
        // Hint: We clone the dataset before returning it so downstream pipe
        // items do not mutate the cached dataset wrapper or issues array.
        return _cloneDataset(outputDataset);

        // Cleanup active runs map
      } finally {
        activeRuns?.delete(key);
      }
    },
  });
}

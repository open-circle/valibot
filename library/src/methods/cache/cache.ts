import type {
  BaseIssue,
  BaseSchema,
  InferIssue,
  InferOutput,
  OutputDataset,
} from '../../types/index.ts';
import { _cloneDataset, _standardSchema } from '../../utils/index.ts';
import {
  _getAsyncObjectSchema,
  _handlesAsyncDerived,
  _hasAsyncObjectEntries,
  _registerAsyncDerived,
} from '../_asyncDerived/index.ts';
import { _LruCache } from './_LruCache.ts';
import type { Cache, CacheConfig } from './types.ts';

/**
 * Schema with cache type.
 *
 * @beta
 */
export type SchemaWithCache<
  TSchema extends BaseSchema<unknown, unknown, BaseIssue<unknown>>,
  TCacheConfig extends CacheConfig | undefined,
> = TSchema & {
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
export function cache<
  const TSchema extends BaseSchema<unknown, unknown, BaseIssue<unknown>>,
>(schema: TSchema): SchemaWithCache<TSchema, undefined>;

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
export function cache<
  const TSchema extends BaseSchema<unknown, unknown, BaseIssue<unknown>>,
  const TCacheConfig extends CacheConfig | undefined,
>(
  schema: TSchema,
  config: TCacheConfig
): SchemaWithCache<TSchema, TCacheConfig>;

// @__NO_SIDE_EFFECTS__
export function cache(
  schema: BaseSchema<unknown, unknown, BaseIssue<unknown>>,
  config?: CacheConfig
): SchemaWithCache<
  BaseSchema<unknown, unknown, BaseIssue<unknown>>,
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
  return _registerAsyncDerived(
    _standardSchema({
      ...schema,
      cacheConfig: config,
      cache,
      '~run'(dataset, runConfig) {
        // Hint: Include entries in key so derived schemas (e.g. via pick)
        // that share this cache do not return each other's cached output.
        const key = `${cache.key(
          dataset.value,
          runConfig
        )}|${cache.key((this as { entries?: unknown }).entries)}`;
        const cachedDataset = cache.get(key);
        if (cachedDataset) {
          // Hint: Async-derived schemas expect a promise even on cache hits.
          // Use the same predicate as on a cache miss so schemas that are
          // not object schemas keep returning synchronous datasets.
          return (
            _hasAsyncObjectEntries(this)
              ? Promise.resolve(_cloneDataset(cachedDataset))
              : _cloneDataset(cachedDataset)
          ) as ReturnType<(typeof schema)['~run']>;
        }
        // Hint: Derived schemas (e.g. via partialAsync) can contain async
        // entries even if the wrapped schema is sync. Delegate to wrappers
        // that handle this themselves, or run the async variant of the
        // object schema, so this cache is not bypassed. Coalesce concurrent
        // identical calls and only construct the async variant when a run
        // actually starts, not on cache hits or coalesced calls.
        let promise = activeRuns?.get(key);
        if (!promise) {
          const asyncSchema = _getAsyncObjectSchema(this);
          if (!asyncSchema) {
            const outputDataset = schema['~run'].call(this, dataset, runConfig);
            cache.set(key, outputDataset);
            return _cloneDataset(outputDataset);
          }
          activeRuns ??= new Map();
          promise = Promise.resolve(
            _handlesAsyncDerived(schema)
              ? schema['~run'].call(this, dataset, runConfig)
              : asyncSchema!['~run'](dataset, runConfig)
          ).then(
            (outputDataset) => {
              cache.set(key, outputDataset);
              activeRuns?.delete(key);
              return outputDataset;
            },
            (error: unknown) => {
              activeRuns?.delete(key);
              throw error;
            }
          );
          activeRuns.set(key, promise);
        }
        return promise.then((outputDataset) =>
          _cloneDataset(outputDataset)
        ) as unknown as ReturnType<(typeof schema)['~run']>;
      },
    })
  );
}

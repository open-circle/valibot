import type { BaseIssue, Config } from '../../types/index.ts';
import type { Cache, CacheConfig } from './types.ts';

const DEFAULT_CONFIG_SUFFIX = '|undefined|undefined|undefined|undefined';
const EMPTY_CONFIG: Config<BaseIssue<unknown>> = {};

/**
 * Efficient LRU cache using Map iteration order.
 */
class _LruCache<TValue> implements Cache<TValue> {
  // Stores [value, timestamp] tuples to avoid object allocation overhead
  private store: Map<string, [TValue, number]> | undefined;

  // Assign stable [id, defaultKey] tuples to references
  private refIds: WeakMap<WeakKey, [string, string]> | undefined;

  // Counter for tracking references
  private refCount = 0;

  // Track the most recently used key to skip redundant Map delete/set
  private lastKey: string | undefined;

  // Cache configuration
  private readonly maxSize: number;
  private readonly maxAge: number;
  private readonly hasMaxAge: boolean;

  constructor(config?: CacheConfig) {
    this.maxSize = config?.maxSize ?? 1000;
    this.maxAge = config?.maxAge ?? Infinity;
    this.hasMaxAge = Number.isFinite(this.maxAge);
  }

  /**
   * Returns a cached [id, defaultKey] tuple for an object or function reference.
   *
   * @param input The object or function reference.
   *
   * @returns The cached [id, defaultKey] tuple.
   */
  private getRef(input: WeakKey): [string, string] {
    this.refIds ??= new WeakMap();
    let ref = this.refIds.get(input);
    if (!ref) {
      const id = `#${++this.refCount}`;
      ref = [id, `${id}${DEFAULT_CONFIG_SUFFIX}`];
      this.refIds.set(input, ref);
    }
    return ref;
  }

  /**
   * Stringifies an unknown input to a cache key component.
   *
   * @param input The unknown input.
   *
   * @returns A cache key component.
   */
  // TODO: Switch to a `#stringify` private class field once the build target is raised to ES2022.
  private stringify(input: unknown): string {
    const type = typeof input;
    if (type === 'string') {
      return JSON.stringify(input);
    }
    if (type === 'number' || type === 'boolean') {
      return Object.is(input, -0) ? '-0' : `${input}`;
    }
    if (type === 'bigint') {
      return `${input}n`;
    }
    if (type === 'object' || type === 'function') {
      if (input) {
        return this.getRef(input as WeakKey)[0];
      }
      return 'null';
    }
    return type;
  }

  /**
   * Creates a cache key from input and config.
   *
   * @param input The input value.
   * @param config The parse configuration.
   *
   * @returns The cache key.
   */
  key(
    input: unknown,
    config: Config<BaseIssue<unknown>> = EMPTY_CONFIG
  ): string {
    const ref =
      input && (typeof input === 'object' || typeof input === 'function')
        ? this.getRef(input as WeakKey)
        : undefined;
    const lang = config.lang;
    const message = config.message;
    const abortEarly = config.abortEarly;
    const abortPipeEarly = config.abortPipeEarly;
    if (
      lang === undefined &&
      message === undefined &&
      abortEarly === undefined &&
      abortPipeEarly === undefined
    ) {
      return ref ? ref[1] : `${this.stringify(input)}${DEFAULT_CONFIG_SUFFIX}`;
    }
    return `${ref ? ref[0] : this.stringify(input)}|${this.stringify(
      lang
    )}|${this.stringify(message)}|${this.stringify(
      abortEarly
    )}|${this.stringify(abortPipeEarly)}`;
  }

  /**
   * Gets a value from the cache by key.
   *
   * @param key The cache key.
   *
   * @returns The cached value.
   */
  get(key: string): TValue | undefined {
    if (!this.store) return undefined;

    // Get entry tuple [value, timestamp]
    const entry = this.store.get(key);

    // Return undefined if not found
    if (!entry) return undefined;

    // Delete stale entry if maxAge is exceeded
    if (this.hasMaxAge && Date.now() - entry[1] > this.maxAge) {
      this.store.delete(key);
      this.lastKey = undefined;
      return undefined;
    }

    // Reorder by deleting and re-inserting at end (most recently used)
    if (this.lastKey !== key) {
      this.store.delete(key);
      this.store.set(key, entry);
      this.lastKey = key;
    }

    // Return cached value
    return entry[0];
  }

  /**
   * Sets a value in the cache by key.
   *
   * @param key The cache key.
   * @param value The cached value.
   */
  set(key: string, value: TValue): void {
    this.store ??= new Map();

    // Delete first to ensure insertion at end for correct ordering
    if (this.lastKey !== key) {
      this.store.delete(key);
    }

    // Set value with current timestamp if maxAge is used
    const timestamp = this.hasMaxAge ? Date.now() : 0;
    this.store.set(key, [value, timestamp]);
    this.lastKey = key;

    // Evict oldest entry (first key) if over maxSize
    if (this.store.size > this.maxSize) {
      this.store.delete(this.store.keys().next().value!);
    }
  }

  /**
   * Clears all entries from the cache.
   */
  clear(): void {
    this.store?.clear();
    this.lastKey = undefined;
  }
}

export { _LruCache };

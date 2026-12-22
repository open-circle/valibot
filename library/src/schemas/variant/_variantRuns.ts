import type { UnknownDataset } from '../../types/index.ts';

/**
 * Set of `'~run'` methods that belong to schemas created by `variant` and
 * `variantAsync`.
 *
 * Hint: Methods like `pipe` or `fallback` spread the properties of a schema
 * into a new object, which keeps `type: 'variant'` and `options`, but replace
 * the `'~run'` method. This set lets a variant tell apart a plain nested
 * variant schema from a wrapped one.
 */
const VARIANT_RUNS = /* @__PURE__ */ new WeakSet<object>();

/**
 * Registers the `'~run'` method of a newly created variant schema.
 *
 * @param schema The variant schema.
 *
 * @returns The variant schema.
 *
 * @internal
 */
export function _trackVariantRun<TSchema extends { readonly '~run': object }>(
  schema: TSchema
): TSchema {
  VARIANT_RUNS.add(schema['~run']);
  return schema;
}

/**
 * Checks whether a variant schema was wrapped by a method that replaces its
 * `'~run'` method, such as `pipe`, `fallback`, `message`, `config` or `cache`.
 *
 * @param schema The variant schema.
 *
 * @returns Whether the schema is wrapped.
 *
 * @internal
 */
export function _isWrappedVariant(schema: {
  readonly '~run': object;
}): boolean {
  return !VARIANT_RUNS.has(schema['~run']);
}

/**
 * Discriminator keys of the outer variant schemas by the dataset that is passed
 * to a wrapped variant schema.
 *
 * Hint: Wrappers pass the dataset on to the variant schema they wrap. This lets
 * it only select options that also match the outer discriminators.
 */
const OUTER_KEYS = /* @__PURE__ */ new WeakMap<object, Set<string>>();

/**
 * Creates the dataset that is passed to a wrapped variant schema.
 *
 * @param value The input value.
 * @param keys The outer discriminator keys.
 *
 * @returns The input dataset.
 *
 * @internal
 */
export function _createWrapperDataset(
  value: unknown,
  keys: Set<string>
): UnknownDataset {
  const dataset: UnknownDataset = { value };
  OUTER_KEYS.set(dataset, keys);
  return dataset;
}

/**
 * Returns the discriminator keys of the outer variant schemas.
 *
 * @param dataset The input dataset.
 *
 * @returns The outer discriminator keys, if any.
 *
 * @internal
 */
export function _getOuterKeys(
  dataset: UnknownDataset
): Set<string> | undefined {
  return OUTER_KEYS.get(dataset);
}

/**
 * Returns a cache key component for the discriminator keys of the outer variant
 * schemas.
 *
 * Hint: The output of a wrapped variant schema depends on the outer
 * discriminators, so it must not be cached by input and config only. Without
 * outer discriminators the component is empty.
 *
 * @param dataset The input dataset.
 *
 * @returns The cache key component.
 *
 * @internal
 */
export function _getOuterCacheKey(dataset: UnknownDataset): string {
  const keys = _getOuterKeys(dataset);
  return keys ? `|${JSON.stringify([...keys])}` : '';
}

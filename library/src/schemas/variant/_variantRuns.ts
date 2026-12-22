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

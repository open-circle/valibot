import type {
  BaseIssue,
  BaseSchema,
  BaseSchemaAsync,
  Config,
  InferInput,
  InferIssue,
  InferOutput,
  MaybeDeepReadonly,
  MaybePromise,
  OutputDataset,
  StandardProps,
  UnknownDataset,
} from '../../types/index.ts';
import { _standardSchema } from '../../utils/index.ts';
import {
  _getAsyncObjectSchema,
  _handlesAsyncDerived,
} from '../_asyncDerived/index.ts';
import { getFallback } from '../getFallback/index.ts';

/**
 * Fallback async type.
 */
export type FallbackAsync<
  TSchema extends
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
> =
  | MaybeDeepReadonly<InferOutput<TSchema>>
  | ((
      dataset?: OutputDataset<InferOutput<TSchema>, InferIssue<TSchema>>,
      config?: Config<InferIssue<TSchema>>
    ) => MaybePromise<MaybeDeepReadonly<InferOutput<TSchema>>>);

/**
 * Schema with fallback async type.
 */
export type SchemaWithFallbackAsync<
  TSchema extends
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
  TFallback extends FallbackAsync<TSchema>,
> = Omit<TSchema, 'async' | '~standard' | '~run'> & {
  /**
   * The fallback value.
   */
  readonly fallback: TFallback;
  /**
   * Whether it's async.
   */
  readonly async: true;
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
 * Returns a fallback value as output if the input does not match the schema.
 *
 * @param schema The schema to catch.
 * @param fallback The fallback value.
 *
 * @returns The passed schema.
 */
export function fallbackAsync<
  const TSchema extends
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
  const TFallback extends FallbackAsync<TSchema>,
>(
  schema: TSchema,
  fallback: TFallback
): SchemaWithFallbackAsync<TSchema, TFallback>;

// @__NO_SIDE_EFFECTS__
export function fallbackAsync(
  schema:
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
  fallback: unknown
): SchemaWithFallbackAsync<
  | BaseSchema<unknown, unknown, BaseIssue<unknown>>
  | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
  unknown
> {
  return _standardSchema({
    ...schema,
    fallback,
    async: true,
    async '~run'(dataset, config) {
      // Hint: Derived schemas (e.g. via partialAsync or requiredAsync) can
      // contain async entries even if the wrapped schema is sync. In this
      // case, we run the async variant of the object schema with the derived
      // entries so that entry values are not lost.
      const asyncSchema =
        !schema.async && !_handlesAsyncDerived(schema)
          ? _getAsyncObjectSchema(this)
          : undefined;
      let outputDataset = await (asyncSchema
        ? asyncSchema['~run'](dataset, config)
        : (
            schema['~run'] as (
              ...args: Parameters<(typeof schema)['~run']>
            ) => ReturnType<(typeof schema)['~run']>
          ).call(this, dataset, config));
      // Hint: If the wrapped sync schema has a fallback, we return it
      // instead of the issues of the async object schema.
      if (
        asyncSchema &&
        outputDataset.issues &&
        (schema as { fallback?: unknown }).fallback !== undefined
      ) {
        outputDataset = {
          typed: true,
          value: await getFallback(schema, outputDataset, config),
        };
      }
      return outputDataset.issues
        ? {
            typed: true,
            // Hint: Use the fallback of this layer instead of `this.fallback`
            // so nested fallback schemas return the inner fallback value.
            value: await getFallback(
              { ...this, fallback },
              outputDataset,
              config
            ),
          }
        : outputDataset;
    },
  });
}

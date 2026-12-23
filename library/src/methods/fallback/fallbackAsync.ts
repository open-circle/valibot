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
  Config,
  ErrorMessage,
  InferInput,
  InferIssue,
  InferOutput,
  MaybeDeepReadonly,
  MaybePromise,
  ObjectEntriesAsync,
  OutputDataset,
  StandardProps,
  UnknownDataset,
} from '../../types/index.ts';
import { _standardSchema } from '../../utils/index.ts';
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
      const derived = this as {
        entries?: ObjectEntriesAsync;
        rest?:
          | BaseSchema<unknown, unknown, BaseIssue<unknown>>
          | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>;
        message?: ErrorMessage<BaseIssue<unknown>>;
      };
      const asyncSchema =
        !schema.async &&
        derived.entries &&
        Object.values(derived.entries).some((entry) => entry.async)
          ? this.type === 'loose_object'
            ? looseObjectAsync(derived.entries, derived.message)
            : this.type === 'strict_object'
              ? strictObjectAsync(derived.entries, derived.message)
              : this.type === 'object_with_rest'
                ? objectWithRestAsync(
                    derived.entries,
                    derived.rest!,
                    derived.message
                  )
                : this.type === 'object'
                  ? objectAsync(derived.entries, derived.message)
                  : undefined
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

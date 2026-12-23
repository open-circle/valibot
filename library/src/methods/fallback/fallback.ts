import type {
  BaseIssue,
  BaseSchema,
  Config,
  InferIssue,
  InferOutput,
  MaybeDeepReadonly,
  OutputDataset,
} from '../../types/index.ts';
import { _standardSchema } from '../../utils/index.ts';
import {
  _getAsyncObjectSchema,
  _handlesAsyncDerived,
  _registerAsyncDerived,
} from '../_asyncDerived/index.ts';
import { getFallback } from '../getFallback/index.ts';

/**
 * Fallback type.
 */
export type Fallback<
  TSchema extends BaseSchema<unknown, unknown, BaseIssue<unknown>>,
> =
  | MaybeDeepReadonly<InferOutput<TSchema>>
  | ((
      dataset?: OutputDataset<InferOutput<TSchema>, InferIssue<TSchema>>,
      config?: Config<InferIssue<TSchema>>
    ) => MaybeDeepReadonly<InferOutput<TSchema>>);

/**
 * Schema with fallback type.
 */
export type SchemaWithFallback<
  TSchema extends BaseSchema<unknown, unknown, BaseIssue<unknown>>,
  TFallback extends Fallback<TSchema>,
> = TSchema & {
  /**
   * The fallback value.
   */
  readonly fallback: TFallback;
};

/**
 * Returns a fallback value as output if the input does not match the schema.
 *
 * @param schema The schema to catch.
 * @param fallback The fallback value.
 *
 * @returns The passed schema.
 */
// @__NO_SIDE_EFFECTS__
export function fallback<
  const TSchema extends BaseSchema<unknown, unknown, BaseIssue<unknown>>,
  const TFallback extends Fallback<TSchema>,
>(
  schema: TSchema,
  fallback: TFallback
): SchemaWithFallback<TSchema, TFallback> {
  return _registerAsyncDerived(
    _standardSchema({
      ...schema,
      fallback,
      '~run'(dataset, config) {
        // Hint: Derived schemas (e.g. via partialAsync) can contain async
        // entries even if the wrapped schema is sync. Delegate to wrappers
        // that handle this themselves, or run the async variant of the
        // object schema, so nested fallbacks return the inner value.
        const asyncSchema = _getAsyncObjectSchema(this);
        if (asyncSchema) {
          return Promise.resolve(
            _handlesAsyncDerived(schema)
              ? schema['~run'].call(this, dataset, config)
              : asyncSchema['~run'](dataset, config)
          ).then((outputDataset) =>
            outputDataset.issues
              ? {
                  typed: true as const,
                  value: getFallback(
                    { ...this, fallback },
                    outputDataset,
                    config
                  ),
                }
              : outputDataset
          ) as ReturnType<(typeof schema)['~run']>;
        }
        const outputDataset = schema['~run'].call(this, dataset, config);
        return outputDataset.issues
          ? {
              typed: true,
              // Hint: Use the fallback of this layer instead of
              // `this.fallback` so nested fallback schemas return the inner
              // fallback value.
              value: getFallback({ ...this, fallback }, outputDataset, config),
            }
          : outputDataset;
      },
    })
  );
}

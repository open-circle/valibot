import type {
  BaseIssue,
  BaseSchema,
  BaseSchemaAsync,
  Config,
  InferIssue,
} from '../../types/index.ts';
import { _standardSchema } from '../../utils/index.ts';
import {
  _getAsyncObjectSchema,
  _handlesAsyncDerived,
  _registerAsyncDerived,
} from '../_asyncDerived/index.ts';

/**
 * Changes the local configuration of a schema.
 *
 * @param schema The schema to configure.
 * @param config The parse configuration.
 *
 * @returns The configured schema.
 */
// @__NO_SIDE_EFFECTS__
export function config<
  const TSchema extends
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
>(schema: TSchema, config: Config<InferIssue<TSchema>>): TSchema {
  return _registerAsyncDerived(
    _standardSchema({
      ...schema,
      '~run'(dataset, config_) {
        const mergedConfig = { ...config_, ...config };
        // Hint: Derived schemas (e.g. via partialAsync) can contain async
        // entries even if the wrapped schema is sync. Delegate to wrappers
        // that handle this themselves, or run the async variant of the
        // object schema, so the local config is not bypassed.
        const asyncSchema = schema.async
          ? undefined
          : _getAsyncObjectSchema(this);
        if (asyncSchema) {
          return (
            _handlesAsyncDerived(schema)
              ? Reflect.apply(schema['~run'], this, [dataset, mergedConfig])
              : asyncSchema['~run'](dataset, mergedConfig)
          ) as ReturnType<(typeof schema)['~run']>;
        }
        // Hint: Bind `this` so derived schemas (e.g. via pick) run with
        // their own entries instead of the wrapped schema's entries.
        return Reflect.apply(schema['~run'], this, [
          dataset,
          mergedConfig,
        ]) as ReturnType<(typeof schema)['~run']>;
      },
    })
  );
}

import type {
  BaseIssue,
  BaseSchema,
  BaseSchemaAsync,
  ErrorMessage,
  InferIssue,
} from '../../types/index.ts';
import { _standardSchema } from '../../utils/index.ts';

/**
 * Changes the local message configuration of a schema.
 *
 * @param schema The schema to configure.
 * @param message_ The error message.
 *
 * @returns The configured schema.
 */
// @__NO_SIDE_EFFECTS__
export function message<
  const TSchema extends
    | BaseSchema<unknown, unknown, BaseIssue<unknown>>
    | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
>(schema: TSchema, message_: ErrorMessage<InferIssue<TSchema>>): TSchema {
  return _standardSchema({
    ...schema,
    '~run'(dataset, config) {
      // Hint: Bind `this` so derived schemas (e.g. via pick) run with their
      // own entries instead of the wrapped schema's entries.
      return Reflect.apply(schema['~run'], this, [
        dataset,
        { ...config, message: message_ },
      ]) as ReturnType<(typeof schema)['~run']>;
    },
  });
}

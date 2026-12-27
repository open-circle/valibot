import type {
  BaseIssue,
  BaseSchema,
  BaseSchemaAsync,
  ErrorMessage,
  InferIssue,
} from '../../types/index.ts';
import { _setSchemaMessage, _standardSchema } from '../../utils/index.ts';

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
  const configuredSchema = _standardSchema({
    ...schema,
    '~run'(dataset, config) {
      return schema['~run'](dataset, { ...config, message: message_ });
    },
  }) as TSchema;
  _setSchemaMessage(configuredSchema, message_);
  return configuredSchema;
}

import type * as v from 'valibot';
import type { ConversionConfig, JsonSchema } from '../types/index.ts';
import { isJsonValue } from './isJsonValue.ts';

/**
 * Schema with wrapped schema type.
 */
interface WrapperSchema {
  readonly type: string;
  readonly default?: unknown;
  readonly wrapped: v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>;
}

/**
 * Returns the default value for the JSON Schema of a schema with a wrapped
 * schema. If the type mode is set to output, the default value is run through
 * the wrapped schema, because it is an input value that may be transformed.
 *
 * @param valibotSchema The Valibot schema.
 * @param config The conversion configuration.
 *
 * @returns The default value or `undefined`.
 */
export function getJsonDefault(
  valibotSchema: WrapperSchema,
  config: ConversionConfig | undefined
): JsonSchema['default'] {
  // Get input default value
  const input: JsonSchema['default'] =
    typeof valibotSchema.default === 'function'
      ? valibotSchema.default()
      : valibotSchema.default;

  // Return input default value if it is not transformed
  if (
    input === undefined ||
    config?.typeMode !== 'output' ||
    // Hint: `nullable` and `nullish` return a `null` default as is
    (input === null &&
      (valibotSchema.type === 'nullable' || valibotSchema.type === 'nullish'))
  ) {
    return input;
  }

  // Otherwise, return output of wrapped schema or `undefined` if it fails or
  // is not JSON compatible
  try {
    const dataset = valibotSchema.wrapped['~run']({ value: input }, {});
    if (dataset instanceof Promise) {
      // Hint: Async schemas are not supported, but untyped callers may still
      // pass them, so we prevent an unhandled promise rejection
      dataset.catch(() => undefined);
    } else if (dataset.typed && !dataset.issues && isJsonValue(dataset.value)) {
      return dataset.value;
    }
  } catch {
    // Hint: The default value is omitted if the wrapped schema throws
  }
}

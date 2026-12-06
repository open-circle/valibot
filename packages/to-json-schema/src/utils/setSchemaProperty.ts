import type { JsonSchema } from '../types/index.ts';

/**
 * Sets an own property in a JSON Schema dictionary.
 *
 * @param dictionary The target dictionary.
 * @param key The property key.
 * @param value The converted schema.
 */
export function setSchemaProperty(
  dictionary: Record<string, JsonSchema | boolean>,
  key: string,
  value: JsonSchema
): void {
  if (key in dictionary) {
    Object.defineProperty(dictionary, key, {
      value,
      enumerable: true,
      configurable: true,
      writable: true,
    });
  } else {
    dictionary[key] = value;
  }
}

import {
  type LooseObjectIssue,
  type LooseObjectSchema,
  type LooseObjectSchemaAsync,
  type ObjectIssue,
  type ObjectSchema,
  type ObjectSchemaAsync,
  type ObjectWithRestIssue,
  type ObjectWithRestSchema,
  type ObjectWithRestSchemaAsync,
  picklist,
  type PicklistIssue,
  type PicklistSchema,
  type StrictObjectIssue,
  type StrictObjectSchema,
  type StrictObjectSchemaAsync,
} from '../../schemas/index.ts';
import type {
  BaseIssue,
  BaseSchema,
  BaseSchemaAsync,
  ErrorMessage,
  ObjectEntries,
  ObjectEntriesAsync,
  UnionToTuple,
} from '../../types/index.ts';

/**
 * Schema type.
 */
type Schema =
  | LooseObjectSchema<ObjectEntries, ErrorMessage<LooseObjectIssue> | undefined>
  | LooseObjectSchemaAsync<
      ObjectEntriesAsync,
      ErrorMessage<LooseObjectIssue> | undefined
    >
  | ObjectSchema<ObjectEntries, ErrorMessage<ObjectIssue> | undefined>
  | ObjectSchemaAsync<ObjectEntriesAsync, ErrorMessage<ObjectIssue> | undefined>
  | ObjectWithRestSchema<
      ObjectEntries,
      BaseSchema<unknown, unknown, BaseIssue<unknown>>,
      ErrorMessage<ObjectWithRestIssue> | undefined
    >
  | ObjectWithRestSchemaAsync<
      ObjectEntriesAsync,
      | BaseSchema<unknown, unknown, BaseIssue<unknown>>
      | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>,
      ErrorMessage<ObjectWithRestIssue> | undefined
    >
  | StrictObjectSchema<
      ObjectEntries,
      ErrorMessage<StrictObjectIssue> | undefined
    >
  | StrictObjectSchemaAsync<
      ObjectEntriesAsync,
      ErrorMessage<StrictObjectIssue> | undefined
    >;

/**
 * Force tuple type.
 */
type ForceTuple<T> = T extends [string, ...string[]] ? T : [];

/**
 * Checks if a key type is a non-literal number type.
 */
type IsNonLiteralNumber<TKey> = TKey extends number
  ? Record<never, never> extends Record<`${TKey}`, 1>
    ? true
    : false
  : false;

/**
 * Stringifies numeric keys while preserving string keys.
 */
type StringifyKeys<TKey> = TKey extends string
  ? TKey
  : TKey extends number
    ? `${TKey}`
    : never;

/**
 * Object keys type.
 */
type ObjectKeys<TSchema extends Schema> =
  true extends IsNonLiteralNumber<keyof TSchema['entries']>
    ? []
    : ForceTuple<UnionToTuple<StringifyKeys<keyof TSchema['entries']>>>;

/**
 * Creates a picklist schema of object keys.
 *
 * @param schema The object schema.
 *
 * @returns A picklist schema.
 */
export function keyof<const TSchema extends Schema>(
  schema: TSchema
): PicklistSchema<ObjectKeys<TSchema>, undefined>;

/**
 * Creates a picklist schema of object keys.
 *
 * @param schema The object schema.
 * @param message The error message.
 *
 * @returns A picklist schema.
 */
export function keyof<
  const TSchema extends Schema,
  const TMessage extends ErrorMessage<PicklistIssue> | undefined,
>(
  schema: TSchema,
  message: TMessage
): PicklistSchema<ObjectKeys<TSchema>, TMessage>;

// @__NO_SIDE_EFFECTS__
export function keyof(
  schema: Schema,
  message?: ErrorMessage<PicklistIssue>
): PicklistSchema<ObjectKeys<Schema>, ErrorMessage<PicklistIssue> | undefined> {
  return picklist(Object.keys(schema.entries) as ObjectKeys<Schema>, message);
}

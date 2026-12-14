import type {
  BaseIssue,
  BaseSchema,
  BaseSchemaAsync,
  ErrorMessage,
  InferIssue,
  MaybeReadonly,
  ObjectEntries,
  ObjectEntriesAsync,
} from '../../types/index.ts';
import type { variant } from './variant.ts';
import type { variantAsync } from './variantAsync.ts';

/**
 * Variant issue interface.
 */
export interface VariantIssue extends BaseIssue<unknown> {
  /**
   * The issue kind.
   */
  readonly kind: 'schema';
  /**
   * The issue type.
   */
  readonly type: 'variant';
  /**
   * The expected property.
   */
  readonly expected: string;
}

/**
 * Variant option schema type.
 *
 * Hint: This is a type alias instead of an interface, because TypeScript can
 * inline a type alias that is not exported from the package when it writes a
 * declaration file of a consumer, but not such an interface (error TS4023).
 */
export type VariantOptionSchema<TKey extends string> = BaseSchema<
  unknown,
  unknown,
  VariantIssue | BaseIssue<unknown>
> & {
  readonly type: 'variant';
  readonly reference: typeof variant;
  readonly key: string;
  readonly options: VariantOptions<TKey>;
  readonly message: ErrorMessage<VariantIssue> | undefined;
};

/**
 * Variant option schema async type.
 *
 * Hint: This is a type alias instead of an interface, because TypeScript can
 * inline a type alias that is not exported from the package when it writes a
 * declaration file of a consumer, but not such an interface (error TS4023).
 */
export type VariantOptionSchemaAsync<TKey extends string> = BaseSchemaAsync<
  unknown,
  unknown,
  VariantIssue | BaseIssue<unknown>
> & {
  readonly type: 'variant';
  readonly reference: typeof variant | typeof variantAsync;
  readonly key: string;
  readonly options: VariantOptionsAsync<TKey>;
  readonly message: ErrorMessage<VariantIssue> | undefined;
};

/**
 * Variant object entries type.
 *
 * Hint: Optional schemas are not listed separately for the discriminator key,
 * because they are assignable to the base schema type and listing them forces
 * TypeScript to measure their variance, which is expensive (see issue #1663).
 */
type VariantObjectEntries<TKey extends string> = Record<
  TKey,
  BaseSchema<unknown, unknown, BaseIssue<unknown>>
> &
  ObjectEntries;

/**
 * Variant object entries async type.
 *
 * Hint: Optional schemas are not listed separately for the discriminator key,
 * because they are assignable to the base schema types and listing them forces
 * TypeScript to measure their variance, which is expensive (see issue #1663).
 */
type VariantObjectEntriesAsync<TKey extends string> = Record<
  TKey,
  | BaseSchema<unknown, unknown, BaseIssue<unknown>>
  | BaseSchemaAsync<unknown, unknown, BaseIssue<unknown>>
> &
  ObjectEntriesAsync;

/**
 * Variant object option type.
 *
 * Hint: We use a structural type instead of the object schema interfaces,
 * because relating an object schema to another instantiation of the same
 * interface forces TypeScript to measure its variance, which is expensive
 * (see issue #1663). It is a type alias instead of an interface, because
 * TypeScript can inline an unexported type alias when it writes a declaration
 * file of a consumer, but not an unexported interface (error TS4023).
 */
type VariantObjectOption<TKey extends string> = BaseSchema<
  unknown,
  unknown,
  BaseIssue<unknown>
> & {
  /**
   * The schema type.
   */
  readonly type:
    | 'loose_object'
    | 'object'
    | 'object_with_rest'
    | 'strict_object';
  /**
   * The entries schema.
   */
  readonly entries: VariantObjectEntries<TKey>;
};

/**
 * Variant object option async type.
 *
 * Hint: We use a structural type instead of the object schema interfaces,
 * because relating an object schema to another instantiation of the same
 * interface forces TypeScript to measure its variance, which is expensive
 * (see issue #1663). It is a type alias instead of an interface, because
 * TypeScript can inline an unexported type alias when it writes a declaration
 * file of a consumer, but not an unexported interface (error TS4023).
 */
type VariantObjectOptionAsync<TKey extends string> = BaseSchemaAsync<
  unknown,
  unknown,
  BaseIssue<unknown>
> & {
  /**
   * The schema type.
   */
  readonly type:
    | 'loose_object'
    | 'object'
    | 'object_with_rest'
    | 'strict_object';
  /**
   * The entries schema.
   */
  readonly entries: VariantObjectEntriesAsync<TKey>;
};

/**
 * Variant option type.
 */
type VariantOption<TKey extends string> =
  | VariantObjectOption<TKey>
  | VariantOptionSchema<TKey>;

/**
 * Variant option async type.
 */
type VariantOptionAsync<TKey extends string> =
  | VariantObjectOptionAsync<TKey>
  | VariantOptionSchemaAsync<TKey>;

/**
 * Variant options type.
 */
export type VariantOptions<TKey extends string> = MaybeReadonly<
  VariantOption<TKey>[]
>;

/**
 * Variant options async type.
 */
export type VariantOptionsAsync<TKey extends string> = MaybeReadonly<
  (VariantOption<TKey> | VariantOptionAsync<TKey>)[]
>;

/**
 * Infer variant issue type.
 */
export type InferVariantIssue<
  TOptions extends VariantOptions<string> | VariantOptionsAsync<string>,
> = Exclude<
  InferIssue<TOptions[number]>,
  { type: 'loose_object' | 'object' | 'object_with_rest' }
>;

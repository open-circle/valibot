import type {
  BaseIssue,
  Config,
  GenericTransformation,
  GenericTransformationAsync,
  GenericValidation,
  GenericValidationAsync,
  InferInput,
  InferIssue,
  InferOutput,
  IsAny,
  IsNever,
  MaybeReadonly,
  OutputDataset,
  ReadonlyActionShape,
  UnionToIntersect,
} from '../../types/index.ts';
import type { Brand, BrandName } from '../brand/index.ts';
import type { Flavor, FlavorName } from '../flavor/index.ts';
import type { ReadonlyAction } from '../readonly/index.ts';

export type AnyOfOption = GenericValidation | GenericTransformation;
export type AnyOfOptionAsync =
  | AnyOfOption
  | GenericValidationAsync
  | GenericTransformationAsync;

export type AnyOfOptionsConstraint<TOption = unknown> = MaybeReadonly<
  [TOption, TOption, ...TOption[]]
>;

type OptionDataset = OutputDataset<unknown, BaseIssue<unknown>>;

// Keep the input out of the contextual type for `satisfies`. The factory
// checks the shared input once the individual actions have been inferred.
export type AnyOfOptionShape<TOption extends AnyOfOptionAsync> =
  TOption extends AnyOfOptionAsync
    ? Omit<TOption, '~run' | '~types'> & {
        readonly '~run': (
          dataset: never,
          config: Config<BaseIssue<unknown>>
        ) => TOption['async'] extends true
          ? Promise<OptionDataset>
          : OptionDataset;
      }
    : never;

// Each alternative receives a success dataset. Contextualize only the run
// method so options can accept wider inputs and retain their own outputs.
export type AnyOfOptionsContext<TInput> = AnyOfOptionsConstraint<
  Pick<
    | GenericTransformation<TInput, unknown>
    | GenericTransformationAsync<TInput, unknown>,
    '~run'
  >
>;

/**
 * Infers the input type shared by all options.
 *
 * All options receive the same value, so the input must satisfy every option,
 * i.e. the intersection of their inputs. Each option input is boxed in
 * `{ input: ... }` *before* `UnionToIntersect` so that a union-typed input like
 * `ValueInput` (`string | number | ...`) is intersected as a whole rather than
 * distributed member-by-member — the latter would collapse it to `never`.
 * Genuinely incompatible inputs (e.g. `string` vs `number`) still resolve to
 * `never`, which the pipe rejects.
 */
type InferAnyOfOptionInput<TOption> = TOption extends AnyOfOptionAsync
  ? { input: InferInput<TOption> }
  : TOption extends AnyOfOptionShape<infer TAction>
    ? { input: InferInput<TAction> }
    : { input: unknown };

// Distribute so an impossible intersection stays never when unboxed.
type UnboxInput<T> = T extends { input: infer TInput } ? TInput : never;

export type InferAnyOfInput<TOptions extends readonly unknown[]> = UnboxInput<
  UnionToIntersect<InferAnyOfOptionInput<TOptions[number]>>
>;

/**
 * Value-preserving validations keep the narrower pipeline input. A validation
 * with a different declared output (e.g. a widened anyOf) supplies that type.
 */
type InferValidationOutput<TInput, TOptionInput, TOutput> =
  IsAny<TOptionInput | TOutput> extends true
    ? TOutput
    : [TOptionInput, TOutput] extends [TOutput, TOptionInput]
      ? TInput
      : TOutput;

export type InferAnyOfOptionOutput<TOption, TInput> = TOption extends {
  readonly type: 'any_of';
  readonly options: infer TOptions extends AnyOfOptionsConstraint;
}
  ? InferAnyOfOptionOutput<TOptions[number], TInput>
  : TOption extends GenericValidation | GenericValidationAsync
    ? InferValidationOutput<TInput, InferInput<TOption>, InferOutput<TOption>>
    : TOption extends {
          readonly type: 'brand';
          readonly name: infer TName extends BrandName;
        }
      ? TInput & Brand<TName>
      : TOption extends {
            readonly type: 'flavor';
            readonly name: infer TName extends FlavorName;
          }
        ? TInput & Flavor<TName>
        : TOption extends ReadonlyActionShape
          ? InferOutput<ReadonlyAction<TInput>>
          : TOption extends AnyOfOptionAsync
            ? InferOutput<TOption>
            : unknown;

export type InferAnyOfIssue<
  TOptions extends AnyOfOptionsConstraint,
  TOption extends AnyOfOptionAsync = Extract<
    TOptions[number],
    AnyOfOptionAsync
  >,
> = IsNever<TOption> extends true ? BaseIssue<unknown> : InferIssue<TOption>;

type ValidInput<TInput> = true extends IsNever<TInput> | IsAny<TInput>
  ? readonly never[]
  : unknown;

// The contextual overload checks the pipeline input through `~run`. A generic
// action annotation can erase both the action type and its input, so check the
// shared input of widened options even when the pipeline provides a context.
export type ValidAnyOfOptions<
  TOptions extends AnyOfOptionsConstraint,
  TOption extends AnyOfOptionAsync,
  TInput = InferAnyOfInput<TOptions>,
> = TOptions[number] extends TOption
  ? string extends TOptions[number]['type']
    ? ValidInput<InferAnyOfInput<TOptions>>
    : ValidInput<TInput>
  : never;

/**
 * Any of issue interface.
 */
export interface AnyOfIssue<TSubIssue extends BaseIssue<unknown>>
  extends BaseIssue<unknown> {
  /**
   * The issue kind.
   */
  readonly kind: 'validation';
  /**
   * The issue type.
   */
  readonly type: 'any_of';
  /**
   * The expected property.
   */
  readonly expected: string;
  /**
   * The subissues.
   */
  readonly issues: [TSubIssue, ...TSubIssue[]];
}

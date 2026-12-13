import type {
  BaseIssue,
  Config,
  ErrorMessage,
  GenericTransformation,
  GenericTransformationAsync,
  GenericValidation,
  GenericValidationAsync,
  InferInput,
  InferIssue,
  InferOutput,
  IsAny,
  IsNever,
  MaybePromise,
  MaybeReadonly,
  OutputDataset,
  ReadonlyActionShape,
  SuccessDataset,
  UnionToIntersect,
} from '../../types/index.ts';
import type { ReadonlyAction } from '../readonly/index.ts';

export type AnyOfOption = GenericValidation | GenericTransformation;
export type AnyOfOptionAsync =
  | AnyOfOption
  | GenericValidationAsync
  | GenericTransformationAsync;

export type AnyOfOptionsConstraint<TOption = unknown> = MaybeReadonly<
  [TOption, TOption, ...TOption[]]
>;

type OptionDataset<TOutput = unknown> = OutputDataset<
  TOutput,
  BaseIssue<unknown>
>;

interface OptionRun<TDataset, TResult = MaybePromise<OptionDataset>> {
  readonly '~run': (
    dataset: TDataset,
    config: Config<BaseIssue<unknown>>
  ) => TResult;
}

// Custom actions can omit `~types`. Their run signature still describes
// the input they accept and the output they produce.
type InferOption<TInput, TOutput> = AnyOfOptionAsync &
  OptionRun<SuccessDataset<TInput>, MaybePromise<OptionDataset<TOutput>>>;

// Let `satisfies` check the result without influencing the inferred input.
export type AnyOfOptionShape<TOption extends AnyOfOptionAsync> =
  TOption extends AnyOfOptionAsync
    ? Omit<TOption, '~run' | '~types'> &
        OptionRun<
          never,
          TOption['async'] extends true ? Promise<OptionDataset> : OptionDataset
        >
    : never;

// Box each input before intersecting so a union like ValueInput stays intact.
type InferAnyOfOptionInput<TOption> =
  TOption extends InferOption<infer TInput, unknown>
    ? { input: TInput }
    : TOption extends AnyOfOptionShape<infer TAction>
      ? { input: InferInput<TAction> }
      : { input: unknown };

// Distribute so an impossible intersection stays never when unboxed.
type UnboxInput<T> = T extends { input: infer TInput } ? TInput : never;

export type InferAnyOfInput<TOptions extends readonly unknown[]> = UnboxInput<
  UnionToIntersect<InferAnyOfOptionInput<TOptions[number]>>
>;

// A contextual input may narrow the shared input. For disjoint options, use
// `unknown` so their run methods fail the constraint instead of accepting `never`.
export type AnyOfInput<TOptions extends AnyOfOptionsConstraint> =
  IsNever<InferAnyOfInput<TOptions>> extends true
    ? unknown
    : InferAnyOfInput<TOptions>;

export type AnyOfOptionsContext<TInput> = AnyOfOptionsConstraint<
  OptionRun<SuccessDataset<TInput>>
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
  : TOption extends InferOption<infer TOptionInput, infer TOutput>
    ? TOption['kind'] extends 'validation'
      ? InferValidationOutput<TInput, TOptionInput, TOutput>
      : TOption['type'] extends 'brand' | 'flavor'
        ? TInput & InferOutput<TOption>
        : TOption extends ReadonlyActionShape
          ? InferOutput<ReadonlyAction<TInput>>
          : TOutput
    : unknown;

export type InferAnyOfIssue<TOptions extends AnyOfOptionsConstraint> =
  '~types' extends keyof TOptions[number]
    ? InferIssue<Extract<TOptions[number], AnyOfOptionAsync>>
    : BaseIssue<unknown>;

export type AnyOfMessage<TOptions extends AnyOfOptionsConstraint> =
  | ErrorMessage<AnyOfIssue<InferAnyOfIssue<TOptions>>>
  | undefined;

// A generic action annotation can erase its input. In that case even an
// incompatible pipeline would satisfy the contextual `~run` signature.
export type ValidAnyOfOptions<
  TOptions extends AnyOfOptionsConstraint,
  TOption extends AnyOfOptionAsync,
> = TOptions[number] extends TOption
  ? string extends TOptions[number]['type']
    ? IsAny<InferAnyOfInput<TOptions>> extends true
      ? readonly never[]
      : unknown
    : unknown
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

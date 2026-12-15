/**
 * Returns the code point count of the input.
 *
 * @param input The input to be measured.
 * @param limit The count limit.
 *
 * @returns The code point count or the count that reached the limit.
 *
 * @internal
 */
// @__NO_SIDE_EFFECTS__
export function _getCodePointCount(
  input: string,
  limit: number = Infinity
): number {
  let count = 0;
  for (let i = 0; i < input.length && count < limit; count++) {
    // codePointAt never returns undefined because i is always in bounds
    // and code points above 0xffff consist of two code units
    i += input.codePointAt(i)! > 0xffff ? 2 : 1;
  }
  return count;
}

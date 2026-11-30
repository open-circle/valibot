import * as v from 'valibot';

/** Formats a validation issue for display in the locale's language. */
export type Message = (issue: v.BaseIssue<unknown>) => string;

type MessageKey = Exclude<keyof typeof import('./en.ts'), 'lang' | 'schema'>;

export interface Locale extends Record<MessageKey, Message> {
  lang: string;
  schema: Message;
}

type Reference = Parameters<typeof v.setSpecificMessage>[0];

// Keep property accesses static so bundlers can discard unrelated core exports.
// Newer actions may be absent in older peer versions.
type AvailableActions = typeof v & Partial<Record<MessageKey, Reference>>;
const actions = {
  base64: v.base64,
  bic: v.bic,
  bytes: v.bytes,
  check: v.check,
  checkAsync: v.checkAsync,
  checkItems: v.checkItems,
  checkItemsAsync: v.checkItemsAsync,
  codePoints: v.codePoints,
  creditCard: v.creditCard,
  cuid2: v.cuid2,
  decimal: v.decimal,
  digits: v.digits,
  domain: v.domain,
  email: v.email,
  emoji: v.emoji,
  empty: v.empty,
  endsWith: v.endsWith,
  entries: v.entries,
  everyItem: v.everyItem,
  excludes: v.excludes,
  finite: v.finite,
  graphemes: v.graphemes,
  gtValue: v.gtValue,
  guard: v.guard,
  hash: v.hash,
  hexColor: v.hexColor,
  hexadecimal: v.hexadecimal,
  imei: v.imei,
  includes: v.includes,
  integer: v.integer,
  ip: v.ip,
  ipv4: v.ipv4,
  ipv6: v.ipv6,
  isbn: v.isbn,
  isoDate: v.isoDate,
  isoDateTime: v.isoDateTime,
  isoDateTimeSecond: v.isoDateTimeSecond,
  isoTime: v.isoTime,
  isoTimeSecond: v.isoTimeSecond,
  isoTimestamp: v.isoTimestamp,
  isoWeek: v.isoWeek,
  isrc: v.isrc,
  jwsCompact: v.jwsCompact,
  ksuid: v.ksuid,
  length: v.length,
  ltValue: v.ltValue,
  mac: v.mac,
  mac48: v.mac48,
  mac64: v.mac64,
  maxBytes: v.maxBytes,
  maxCodePoints: v.maxCodePoints,
  maxEntries: v.maxEntries,
  maxGraphemes: v.maxGraphemes,
  maxLength: v.maxLength,
  maxSize: v.maxSize,
  maxValue: v.maxValue,
  maxWords: v.maxWords,
  mimeType: v.mimeType,
  minBytes: v.minBytes,
  minCodePoints: v.minCodePoints,
  minEntries: v.minEntries,
  minGraphemes: v.minGraphemes,
  minLength: v.minLength,
  minSize: v.minSize,
  minValue: v.minValue,
  minWords: v.minWords,
  multipleOf: v.multipleOf,
  nanoid: v.nanoid,
  nonEmpty: v.nonEmpty,
  nonTrimmed: (v as AvailableActions).nonTrimmed,
  notBytes: v.notBytes,
  notCodePoints: v.notCodePoints,
  notEntries: v.notEntries,
  notGraphemes: v.notGraphemes,
  notLength: v.notLength,
  notSize: v.notSize,
  notValue: v.notValue,
  notValues: v.notValues,
  notWords: v.notWords,
  octal: v.octal,
  parseBoolean: v.parseBoolean,
  parseJson: v.parseJson,
  partialCheck: v.partialCheck,
  partialCheckAsync: v.partialCheckAsync,
  rawCheck: v.rawCheck,
  rawCheckAsync: v.rawCheckAsync,
  rawTransform: v.rawTransform,
  rawTransformAsync: v.rawTransformAsync,
  regex: v.regex,
  rfcEmail: v.rfcEmail,
  safeInteger: v.safeInteger,
  size: v.size,
  slug: v.slug,
  someItem: v.someItem,
  startsWith: v.startsWith,
  stringifyJson: v.stringifyJson,
  toBigint: v.toBigint,
  toDate: v.toDate,
  toNumber: v.toNumber,
  toString: v.toString,
  trimmed: (v as AvailableActions).trimmed,
  ulid: v.ulid,
  url: v.url,
  uuid: v.uuid,
  value: v.value,
  values: v.values,
  words: v.words,
} satisfies Record<MessageKey, Reference | undefined>;
const messageKeys = Object.keys(actions) as MessageKey[];

/**
 * Register a language's schema and validation messages.
 * @param locale The translations to register.
 */
export function registerLocale(locale: Locale): void {
  v.setSchemaMessage(locale.schema, locale.lang);
  for (const key of messageKeys) {
    const reference = actions[key];
    if (reference) {
      v.setSpecificMessage(reference, locale[key], locale.lang);
    }
  }
}

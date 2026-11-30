import * as v from 'valibot';

export type Message = (issue: v.BaseIssue<unknown>) => string;

const messageKeys = [
  'base64',
  'bic',
  'bytes',
  'check',
  'checkAsync',
  'checkItems',
  'checkItemsAsync',
  'codePoints',
  'creditCard',
  'cuid2',
  'decimal',
  'digits',
  'domain',
  'email',
  'emoji',
  'empty',
  'endsWith',
  'entries',
  'everyItem',
  'excludes',
  'finite',
  'graphemes',
  'gtValue',
  'guard',
  'hash',
  'hexColor',
  'hexadecimal',
  'imei',
  'includes',
  'integer',
  'ip',
  'ipv4',
  'ipv6',
  'isbn',
  'isoDate',
  'isoDateTime',
  'isoDateTimeSecond',
  'isoTime',
  'isoTimeSecond',
  'isoTimestamp',
  'isoWeek',
  'isrc',
  'jwsCompact',
  'ksuid',
  'length',
  'ltValue',
  'mac',
  'mac48',
  'mac64',
  'maxBytes',
  'maxCodePoints',
  'maxEntries',
  'maxGraphemes',
  'maxLength',
  'maxSize',
  'maxValue',
  'maxWords',
  'mimeType',
  'minBytes',
  'minCodePoints',
  'minEntries',
  'minGraphemes',
  'minLength',
  'minSize',
  'minValue',
  'minWords',
  'multipleOf',
  'nanoid',
  'nonEmpty',
  'nonTrimmed',
  'notBytes',
  'notCodePoints',
  'notEntries',
  'notGraphemes',
  'notLength',
  'notSize',
  'notValue',
  'notValues',
  'notWords',
  'octal',
  'parseBoolean',
  'parseJson',
  'partialCheck',
  'partialCheckAsync',
  'rawCheck',
  'rawCheckAsync',
  'rawTransform',
  'rawTransformAsync',
  'regex',
  'rfcEmail',
  'safeInteger',
  'size',
  'slug',
  'someItem',
  'startsWith',
  'stringifyJson',
  'toBigint',
  'toDate',
  'toNumber',
  'toString',
  'trimmed',
  'ulid',
  'url',
  'uuid',
  'value',
  'values',
  'words',
] as const;

type MessageKey = (typeof messageKeys)[number];

export interface Locale extends Record<MessageKey, Message> {
  lang: string;
  schema: Message;
}

type Reference = Parameters<typeof v.setSpecificMessage>[0];

export interface MessageRegistry
  extends Partial<Record<MessageKey, Reference>> {
  setSchemaMessage: typeof v.setSchemaMessage;
  setSpecificMessage: typeof v.setSpecificMessage;
}

/**
 * Register a language's schema and validation messages.
 * @param locale The translations to register.
 * @param registry The Valibot instance used for validation.
 */
export function registerLocale(
  locale: Locale,
  registry: MessageRegistry = v
): void {
  registry.setSchemaMessage(locale.schema, locale.lang);
  for (const key of messageKeys) {
    const reference = registry[key];
    if (reference) {
      registry.setSpecificMessage(reference, locale[key], locale.lang);
    }
  }
}

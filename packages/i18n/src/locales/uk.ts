import type { Message } from '../types.ts';

export const lang = 'uk';

export const base64: Message = (issue) => `Неправильний Base64: отримано ${issue.received}`;
export const bic: Message = (issue) => `Неправильний BIC: отримано ${issue.received}`;
export const bytes: Message = (issue) => `Неправильна кількість байт: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const check: Message = (issue) => `Неправильні дані: отримано ${issue.received}`;
export const checkAsync: Message = (issue) => `Неправильні дані: отримано ${issue.received}`;
export const checkItems: Message = (issue) => `Неправильний елемент: отримано ${issue.received}`;
export const checkItemsAsync: Message = (issue) => `Неправильний елемент: отримано ${issue.received}`;
export const codePoints: Message = (issue) =>
  `Неправильна кількість кодових точок: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const creditCard: Message = (issue) => `Неправильний номер кредитної картки: отримано ${issue.received}`;
export const cuid2: Message = (issue) => `Неправильний Cuid2: отримано ${issue.received}`;
export const decimal: Message = (issue) => `Неправильне десяткове число: отримано ${issue.received}`;
export const digits: Message = (issue) => `Неправильне число: отримано ${issue.received}`;
export const domain: Message = (issue) => `Неправильний домен: отримано ${issue.received}`;
export const email: Message = (issue) => `Неправильний email: отримано ${issue.received}`;
export const emoji: Message = (issue) => `Неправильні емодзі: отримано ${issue.received}`;
export const empty: Message = (issue) => `Неправильна довжина: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const endsWith: Message = (issue) => `Неправильний кінець: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const entries: Message = (issue) => `Неправильна кількість записів: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const everyItem: Message = (issue) => `Неправильний елемент: отримано ${issue.received}`;
export const excludes: Message = (issue) => `Неправильний вміст: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const finite: Message = (issue) => `Неправильне скінченне число: отримано ${issue.received}`;
export const graphemes: Message = (issue) => `Неправильна кількість графем: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const gtValue: Message = (issue) => `Неправильне значення: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const guard: Message = (issue) => `Неправильні дані: отримано ${issue.received}`;
export const hash: Message = (issue) => `Неправильний хеш: отримано ${issue.received}`;
export const hexColor: Message = (issue) => `Неправильний шістнадцятковий колір: отримано ${issue.received}`;
export const hexadecimal: Message = (issue) => `Неправильне шістнадцяткове значення: отримано ${issue.received}`;
export const imei: Message = (issue) => `Неправильний IMEI: отримано ${issue.received}`;
export const includes: Message = (issue) => `Неправильний вміст: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const integer: Message = (issue) => `Неправильне ціле число: отримано ${issue.received}`;
export const ip: Message = (issue) => `Неправильний IP: отримано ${issue.received}`;
export const ipv4: Message = (issue) => `Неправильний IPv4: отримано ${issue.received}`;
export const ipv6: Message = (issue) => `Неправильний IPv6: отримано ${issue.received}`;
export const isbn: Message = (issue) => `Неправильний ISBN: отримано ${issue.received}`;
export const isoDate: Message = (issue) => `Неправильна дата: отримано ${issue.received}`;
export const isoDateTime: Message = (issue) => `Неправильна дата і час: отримано ${issue.received}`;
export const isoDateTimeSecond: Message = (issue) => `Неправильна дата і час із секундами: отримано ${issue.received}`;
export const isoTime: Message = (issue) => `Неправильний час: отримано ${issue.received}`;
export const isoTimeSecond: Message = (issue) => `Неправильний час з секундами: отримано ${issue.received}`;
export const isoTimestamp: Message = (issue) => `Неправильна мітка часу: отримано ${issue.received}`;
export const isoWeek: Message = (issue) => `Неправильний тиждень: отримано ${issue.received}`;
export const isrc: Message = (issue) => `Неправильний ISRC: отримано ${issue.received}`;
export const jwsCompact: Message = (issue) => `Неправильний компактний JWS: отримано ${issue.received}`;
export const ksuid: Message = (issue) => `Неправильний KSUID: отримано ${issue.received}`;
export const length: Message = (issue) => `Неправильна довжина: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const ltValue: Message = (issue) => `Неправильне значення: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const mac: Message = (issue) => `Неправильний MAC: отримано ${issue.received}`;
export const mac48: Message = (issue) => `Неправильний 48-бітний MAC: отримано ${issue.received}`;
export const mac64: Message = (issue) => `Неправильний 64-бітний MAC: отримано ${issue.received}`;
export const maxBytes: Message = (issue) => `Неправильна кількість байт: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const maxCodePoints: Message = (issue) =>
  `Неправильна кількість кодових точок: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const maxEntries: Message = (issue) =>
  `Неправильна кількість записів: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const maxGraphemes: Message = (issue) =>
  `Неправильна кількість графем: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const maxLength: Message = (issue) => `Неправильна довжина: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const maxSize: Message = (issue) => `Неправильний розмір: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const maxValue: Message = (issue) => `Неправильне значення: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const maxWords: Message = (issue) => `Неправильна кількість слів: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const mimeType: Message = (issue) => `Неправильний MIME тип: очікувався ${issue.expected}, але отримано ${issue.received}`;
export const minBytes: Message = (issue) => `Неправильна кількість байт: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const minCodePoints: Message = (issue) =>
  `Неправильна кількість кодових точок: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const minEntries: Message = (issue) =>
  `Неправильна кількість записів: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const minGraphemes: Message = (issue) =>
  `Неправильна кількість графем: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const minLength: Message = (issue) => `Неправильна довжина: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const minSize: Message = (issue) => `Неправильний розмір: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const minValue: Message = (issue) => `Неправильне значення: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const minWords: Message = (issue) => `Неправильна кількість слів: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const multipleOf: Message = (issue) => `Неправильне кратне число: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const nanoid: Message = (issue) => `Неправильний Nano ID: отримано ${issue.received}`;
export const nonEmpty: Message = (issue) => `Неправильна довжина: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const nonTrimmed: Message = (issue) => `Неправильні пробільні символи: отримано ${issue.received}`;
export const notBytes: Message = (issue) => `Неправильна кількість байт: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const notCodePoints: Message = (issue) =>
  `Неправильна кількість кодових точок: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const notEntries: Message = (issue) =>
  `Неправильна кількість записів: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const notGraphemes: Message = (issue) =>
  `Неправильна кількість графем: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const notLength: Message = (issue) => `Неправильна довжина: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const notSize: Message = (issue) => `Неправильний розмір: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const notValue: Message = (issue) => `Неправильне значення: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const notValues: Message = (issue) => `Неправильне значення: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const notWords: Message = (issue) => `Неправильна кількість слів: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const octal: Message = (issue) => `Неправильний вісімковий код: отримано ${issue.received}`;
export const parseBoolean: Message = (issue) => `Неправильне булеве значення: отримано ${issue.received}`;
export const parseJson: Message = (issue) => `Неправильний JSON: отримано ${issue.received}`;
export const partialCheck: Message = (issue) => `Неправильні дані: отримано ${issue.received}`;
export const partialCheckAsync: Message = (issue) => `Неправильні дані: отримано ${issue.received}`;
export const rawCheck: Message = (issue) => `Неправильні дані: отримано ${issue.received}`;
export const rawCheckAsync: Message = (issue) => `Неправильні дані: отримано ${issue.received}`;
export const rawTransform: Message = (issue) => `Неправильні дані: отримано ${issue.received}`;
export const rawTransformAsync: Message = (issue) => `Неправильні дані: отримано ${issue.received}`;
export const regex: Message = (issue) => `Неправильний формат: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const rfcEmail: Message = (issue) => `Неправильний email: отримано ${issue.received}`;
export const safeInteger: Message = (issue) => `Неправильне безпечне ціле число: отримано ${issue.received}`;
export const schema: Message = (issue) => `Неправильний тип: очікувався ${issue.expected}, але отримано ${issue.received}`;
export const size: Message = (issue) => `Неправильний розмір: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const slug: Message = (issue) => `Неправильний slug: отримано ${issue.received}`;
export const someItem: Message = (issue) => `Неправильний елемент: отримано ${issue.received}`;
export const startsWith: Message = (issue) => `Неправильний початок: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const stringifyJson: Message = (issue) => `Неправильний JSON: отримано ${issue.received}`;
export const toBigint: Message = (issue) => `Неправильний BigInt: отримано ${issue.received}`;
export const toDate: Message = (issue) => `Неправильна дата: отримано ${issue.received}`;
export const toNumber: Message = (issue) => `Неправильне число: отримано ${issue.received}`;
export const toString: Message = (issue) => `Неправильний рядок: отримано ${issue.received}`;
export const trimmed: Message = (issue) => `Неправильні пробільні символи: отримано ${issue.received}`;
export const ulid: Message = (issue) => `Неправильний ULID: отримано ${issue.received}`;
export const url: Message = (issue) => `Неправильний URL: отримано ${issue.received}`;
export const uuid: Message = (issue) => `Неправильний UUID: отримано ${issue.received}`;
export const value: Message = (issue) => `Неправильне значення: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const values: Message = (issue) => `Неправильне значення: очікувалося ${issue.expected}, але отримано ${issue.received}`;
export const words: Message = (issue) => `Неправильна кількість слів: очікувалося ${issue.expected}, але отримано ${issue.received}`;

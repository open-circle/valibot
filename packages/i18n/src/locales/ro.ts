import type { Message } from '../types.ts';

export const lang = 'ro';

export const base64: Message = (issue) => `Base64 incorect: S-a introdus ${issue.received}`;
export const bic: Message = (issue) => `BIC incorect: S-a introdus ${issue.received}`;
export const bytes: Message = (issue) => `Bytes incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const check: Message = (issue) => `Intrare incorectă: S-a introdus ${issue.received}`;
export const checkAsync: Message = (issue) => `Intrare incorectă: S-a introdus ${issue.received}`;
export const checkItems: Message = (issue) => `Element incorect: S-a introdus ${issue.received}`;
export const checkItemsAsync: Message = (issue) => `Element incorect: S-a introdus ${issue.received}`;
export const codePoints: Message = (issue) =>
  `Număr incorect de puncte de cod: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const creditCard: Message = (issue) => `Card de credit incorect: S-a introdus ${issue.received}`;
export const cuid2: Message = (issue) => `Cuid2 incorect: S-a introdus ${issue.received}`;
export const decimal: Message = (issue) => `Zecimal incorect: S-a introdus ${issue.received}`;
export const digits: Message = (issue) => `Cifre incorecte: S-a introdus ${issue.received}`;
export const domain: Message = (issue) => `Domeniu incorect: S-a introdus ${issue.received}`;
export const email: Message = (issue) => `Email incorect: S-a introdus ${issue.received}`;
export const emoji: Message = (issue) => `Emoji incorect: S-a introdus ${issue.received}`;
export const empty: Message = (issue) => `Lungime incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const endsWith: Message = (issue) => `Sfârșit incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const entries: Message = (issue) => `Număr de intrări incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const everyItem: Message = (issue) => `Element incorect: S-a introdus ${issue.received}`;
export const excludes: Message = (issue) => `Conținut incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const finite: Message = (issue) => `Finit incorect: S-a introdus ${issue.received}`;
export const graphemes: Message = (issue) => `Grafeme incorecte: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const gtValue: Message = (issue) => `Valoare incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const guard: Message = (issue) => `Intrare incorectă: S-a introdus ${issue.received}`;
export const hash: Message = (issue) => `Hash incorect: S-a introdus ${issue.received}`;
export const hexColor: Message = (issue) => `Culoare hex incorectă: S-a introdus ${issue.received}`;
export const hexadecimal: Message = (issue) => `Hexazecimal incorect: S-a introdus ${issue.received}`;
export const imei: Message = (issue) => `IMEI incorect: S-a introdus ${issue.received}`;
export const includes: Message = (issue) => `Conținut incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const integer: Message = (issue) => `Număr întreg incorect: S-a introdus ${issue.received}`;
export const ip: Message = (issue) => `IP incorect: S-a introdus ${issue.received}`;
export const ipv4: Message = (issue) => `IPv4 incorect: S-a introdus ${issue.received}`;
export const ipv6: Message = (issue) => `IPv6 incorect: S-a introdus ${issue.received}`;
export const isbn: Message = (issue) => `ISBN incorect: S-a introdus ${issue.received}`;
export const isoDate: Message = (issue) => `Dată incorectă: S-a introdus ${issue.received}`;
export const isoDateTime: Message = (issue) => `Dată-timp incorect: S-a introdus ${issue.received}`;
export const isoDateTimeSecond: Message = (issue) => `Dată-timp cu secunde incorect: S-a introdus ${issue.received}`;
export const isoTime: Message = (issue) => `Timp incorect: S-a introdus ${issue.received}`;
export const isoTimeSecond: Message = (issue) => `Timp cu secunde incorect: S-a introdus ${issue.received}`;
export const isoTimestamp: Message = (issue) => `Timestamp incorect: S-a introdus ${issue.received}`;
export const isoWeek: Message = (issue) => `Săptămână incorectă: S-a introdus ${issue.received}`;
export const isrc: Message = (issue) => `ISRC incorect: S-a introdus ${issue.received}`;
export const jwsCompact: Message = (issue) => `JWS compact incorect: S-a introdus ${issue.received}`;
export const ksuid: Message = (issue) => `KSUID incorect: S-a introdus ${issue.received}`;
export const length: Message = (issue) => `Lungime incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const ltValue: Message = (issue) => `Valoare incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const mac: Message = (issue) => `MAC incorect: S-a introdus ${issue.received}`;
export const mac48: Message = (issue) => `48-bit MAC incorect: S-a introdus ${issue.received}`;
export const mac64: Message = (issue) => `64-bit MAC incorect: S-a introdus ${issue.received}`;
export const maxBytes: Message = (issue) => `Număr de bytes incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const maxCodePoints: Message = (issue) =>
  `Număr incorect de puncte de cod: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const maxEntries: Message = (issue) =>
  `Număr de intrări incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const maxGraphemes: Message = (issue) =>
  `Număr de grafeme incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const maxLength: Message = (issue) => `Lungime incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const maxSize: Message = (issue) => `Dimensiune incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const maxValue: Message = (issue) => `Valoare incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const maxWords: Message = (issue) =>
  `Număr maxim de cuvinte incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const mimeType: Message = (issue) => `Tip MIME incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const minBytes: Message = (issue) =>
  `Număr minim de bytes incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const minCodePoints: Message = (issue) =>
  `Număr incorect de puncte de cod: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const minEntries: Message = (issue) =>
  `Număr de intrări incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const minGraphemes: Message = (issue) =>
  `Număr minim de grafeme incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const minLength: Message = (issue) =>
  `Lungime minimă incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const minSize: Message = (issue) =>
  `Dimensiune minimă incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const minValue: Message = (issue) => `Valoare minimă incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const minWords: Message = (issue) =>
  `Număr minim de cuvinte incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const multipleOf: Message = (issue) => `Multiplu incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const nanoid: Message = (issue) => `Nano ID incorect: S-a introdus ${issue.received}`;
export const nonEmpty: Message = (issue) => `Lungime incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const nonTrimmed: Message = (issue) => `Spațiu alb incorect: S-a introdus ${issue.received}`;
export const notBytes: Message = (issue) => `Bytes incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const notCodePoints: Message = (issue) =>
  `Număr incorect de puncte de cod: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const notEntries: Message = (issue) =>
  `Număr de intrări incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const notGraphemes: Message = (issue) => `Grafeme incorecte: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const notLength: Message = (issue) => `Lungime incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const notSize: Message = (issue) => `Dimensiune incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const notValue: Message = (issue) => `Valoare incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const notValues: Message = (issue) => `Valoare incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const notWords: Message = (issue) => `Cuvinte incorecte: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const octal: Message = (issue) => `Octal incorect: S-a introdus ${issue.received}`;
export const parseBoolean: Message = (issue) => `Boolean incorect: S-a introdus ${issue.received}`;
export const parseJson: Message = (issue) => `JSON incorect: S-a introdus ${issue.received}`;
export const partialCheck: Message = (issue) => `Intrare incorectă: S-a introdus ${issue.received}`;
export const partialCheckAsync: Message = (issue) => `Intrare incorectă: S-a introdus ${issue.received}`;
export const rawCheck: Message = (issue) => `Intrare incorectă: S-a introdus ${issue.received}`;
export const rawCheckAsync: Message = (issue) => `Intrare incorectă: S-a introdus ${issue.received}`;
export const rawTransform: Message = (issue) => `Intrare incorectă: S-a introdus ${issue.received}`;
export const rawTransformAsync: Message = (issue) => `Intrare incorectă: S-a introdus ${issue.received}`;
export const regex: Message = (issue) => `Format incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const rfcEmail: Message = (issue) => `Email incorect: S-a introdus ${issue.received}`;
export const safeInteger: Message = (issue) => `Întreg sigur incorect: S-a introdus ${issue.received}`;
export const schema: Message = (issue) => `Tip incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const size: Message = (issue) => `Dimensiune incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const slug: Message = (issue) => `Slug incorect: S-a introdus ${issue.received}`;
export const someItem: Message = (issue) => `Element incorect: S-a introdus ${issue.received}`;
export const startsWith: Message = (issue) => `Început incorect: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const stringifyJson: Message = (issue) => `JSON incorect: S-a introdus ${issue.received}`;
export const toBigint: Message = (issue) => `BigInt incorect: S-a introdus ${issue.received}`;
export const toDate: Message = (issue) => `Dată incorectă: S-a introdus ${issue.received}`;
export const toNumber: Message = (issue) => `Număr incorect: S-a introdus ${issue.received}`;
export const toString: Message = (issue) => `Șir incorect: S-a introdus ${issue.received}`;
export const trimmed: Message = (issue) => `Spațiu alb incorect: S-a introdus ${issue.received}`;
export const ulid: Message = (issue) => `ULID incorect: S-a introdus ${issue.received}`;
export const url: Message = (issue) => `URL incorect: S-a introdus ${issue.received}`;
export const uuid: Message = (issue) => `UUID incorect: S-a introdus ${issue.received}`;
export const value: Message = (issue) => `Valoare incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const values: Message = (issue) => `Valoare incorectă: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;
export const words: Message = (issue) => `Cuvinte incorecte: Specificat era ${issue.expected} dar s-a introdus ${issue.received}`;

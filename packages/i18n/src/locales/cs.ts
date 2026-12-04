import type { Message } from '../types.ts';

export const lang = 'cs';

export const base64: Message = (issue) => `Neplatný Base64: Obdrženo ${issue.received}`;
export const bic: Message = (issue) => `Neplatný BIC: Obdrženo ${issue.received}`;
export const bytes: Message = (issue) => `Neplatné bajty: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const check: Message = (issue) => `Neplatný vstup: Obdrženo ${issue.received}`;
export const checkAsync: Message = (issue) => `Neplatný vstup: Obdrženo ${issue.received}`;
export const checkItems: Message = (issue) => `Neplatná položka: Obdrženo ${issue.received}`;
export const checkItemsAsync: Message = (issue) => `Neplatná položka: Obdrženo ${issue.received}`;
export const codePoints: Message = (issue) => `Neplatný počet kódových bodů: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const creditCard: Message = (issue) => `Neplatná hodnota kreditní karty: Obdrženo ${issue.received}`;
export const cuid2: Message = (issue) => `Neplatné Cuid2: Obdrženo ${issue.received}`;
export const decimal: Message = (issue) => `Neplatné desetinné číslo: Obdrženo ${issue.received}`;
export const digits: Message = (issue) => `Neplatné číslice: Obdrženo ${issue.received}`;
export const domain: Message = (issue) => `Neplatná doména: Obdrženo ${issue.received}`;
export const email: Message = (issue) => `Neplatný email: Obdrženo ${issue.received}`;
export const emoji: Message = (issue) => `Neplatné emoji: Obdrženo ${issue.received}`;
export const empty: Message = (issue) => `Neplatná délka: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const endsWith: Message = (issue) => `Neplatný konec: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const entries: Message = (issue) => `Neplatný počet položek: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const everyItem: Message = (issue) => `Neplatná položka: Obdrženo ${issue.received}`;
export const excludes: Message = (issue) => `Neplatný obsah: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const finite: Message = (issue) => `Neplatné konečné číslo: Obdrženo ${issue.received}`;
export const graphemes: Message = (issue) =>
  `Překročena maximální délka grafémů: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const gtValue: Message = (issue) => `Neplatná hodnota: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const guard: Message = (issue) => `Neplatný vstup: Obdrženo ${issue.received}`;
export const hash: Message = (issue) => `Neplatný hash: Obdrženo ${issue.received}`;
export const hexColor: Message = (issue) => `Neplatná hexadecimální barva: Obdrženo ${issue.received}`;
export const hexadecimal: Message = (issue) => `Neplatné hexadecimální číslo: Obdrženo ${issue.received}`;
export const imei: Message = (issue) => `Neplatné IMEI: Obdrženo ${issue.received}`;
export const includes: Message = (issue) => `Neplatný obsah: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const integer: Message = (issue) => `Neplatné celé číslo: Obdrženo ${issue.received}`;
export const ip: Message = (issue) => `Neplatná IP adresa: Obdrženo ${issue.received}`;
export const ipv4: Message = (issue) => `Neplatná IPv4 adresa: Obdrženo ${issue.received}`;
export const ipv6: Message = (issue) => `Neplatná IPv6 adresa: Obdrženo ${issue.received}`;
export const isbn: Message = (issue) => `Neplatné ISBN: Obdrženo ${issue.received}`;
export const isoDate: Message = (issue) => `Neplatné datum: Obdrženo ${issue.received}`;
export const isoDateTime: Message = (issue) => `Neplatné datum a čas: Obdrženo ${issue.received}`;
export const isoDateTimeSecond: Message = (issue) => `Neplatné datum a čas se sekundami: Obdrženo ${issue.received}`;
export const isoTime: Message = (issue) => `Neplatný čas: Očekáváno "hh:mm", ale obdrženo ${issue.received}`;
export const isoTimeSecond: Message = (issue) => `Neplatný čas: Očekáváno "hh:mm:ss", ale obdrženo ${issue.received}`;
export const isoTimestamp: Message = (issue) => `Neplatný časový údaj: Očekáván ISO 8601 formát, ale obdrženo ${issue.received}`;
export const isoWeek: Message = (issue) => `Neplatný týden: Obdrženo ${issue.received}`;
export const isrc: Message = (issue) => `Neplatné ISRC: Obdrženo ${issue.received}`;
export const jwsCompact: Message = (issue) => `Neplatné kompaktní JWS: Obdrženo ${issue.received}`;
export const ksuid: Message = (issue) => `Neplatné KSUID: Obdrženo ${issue.received}`;
export const length: Message = (issue) => `Neplatná délka: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const ltValue: Message = (issue) => `Neplatná hodnota: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const mac: Message = (issue) => `Neplatná MAC adresa: Obdrženo ${issue.received}`;
export const mac48: Message = (issue) => `Neplatná 48-bitová MAC adresa: Obdrženo ${issue.received}`;
export const mac64: Message = (issue) => `Neplatná 64-bitová MAC adresa: Obdrženo ${issue.received}`;
export const maxBytes: Message = (issue) =>
  `Překročena maximální hodnota v bajtech (bytes): Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const maxCodePoints: Message = (issue) =>
  `Neplatný počet kódových bodů: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const maxEntries: Message = (issue) => `Neplatný počet položek: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const maxGraphemes: Message = (issue) =>
  `Překročena maximální délka grafémů: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const maxLength: Message = (issue) => `Překročena maximální délka: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const maxSize: Message = (issue) => `Překročena maximální velikost: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const maxValue: Message = (issue) => `Překročena maximální hodnota: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const maxWords: Message = (issue) => `Překročena maximální délka slov: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const mimeType: Message = (issue) => `Neplatný MIME typ: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const minBytes: Message = (issue) =>
  `Nedostatečná minimální délka bajtů (bytes): Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const minCodePoints: Message = (issue) =>
  `Neplatný počet kódových bodů: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const minEntries: Message = (issue) => `Neplatný počet položek: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const minGraphemes: Message = (issue) =>
  `Nedostatečná minimální délka grafémů: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const minLength: Message = (issue) => `Nedostatečná minimální délka: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const minSize: Message = (issue) => `Nedostatečná minimální velikost: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const minValue: Message = (issue) => `Nedostatečná minimální hodnota: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const minWords: Message = (issue) =>
  `Nedostatečná minimální délka slov: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const multipleOf: Message = (issue) => `Neplatný násobek: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const nanoid: Message = (issue) => `Neplatné Nano ID: Obdrženo ${issue.received}`;
export const nonEmpty: Message = (issue) => `Nedostatečná délka: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const nonTrimmed: Message = (issue) => `Neplatné bílé znaky: Obdrženo ${issue.received}`;
export const notBytes: Message = (issue) =>
  `Nedostatečná minimální délka bajtů (bytes): Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const notCodePoints: Message = (issue) =>
  `Neplatný počet kódových bodů: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const notEntries: Message = (issue) => `Neplatný počet položek: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const notGraphemes: Message = (issue) =>
  `Nedostatečná minimální délka grafémů: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const notLength: Message = (issue) => `Nedostatečná délka: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const notSize: Message = (issue) => `Nedostatečná minimální velikost: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const notValue: Message = (issue) => `Nedostatečná minimální hodnota: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const notValues: Message = (issue) => `Neplatná hodnota: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const notWords: Message = (issue) =>
  `Nedostatečná minimální délka slov: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const octal: Message = (issue) => `Neplatné osmičkové číslo: Obdrženo ${issue.received}`;
export const parseBoolean: Message = (issue) => `Neplatná logická hodnota: Obdrženo ${issue.received}`;
export const parseJson: Message = (issue) => `Neplatný JSON: Obdrženo ${issue.received}`;
export const partialCheck: Message = (issue) => `Neplatný vstup: Obdrženo ${issue.received}`;
export const partialCheckAsync: Message = (issue) => `Neplatný vstup: Obdrženo ${issue.received}`;
export const rawCheck: Message = (issue) => `Neplatný vstup: Obdrženo ${issue.received}`;
export const rawCheckAsync: Message = (issue) => `Neplatný vstup: Obdrženo ${issue.received}`;
export const rawTransform: Message = (issue) => `Neplatný vstup: Obdrženo ${issue.received}`;
export const rawTransformAsync: Message = (issue) => `Neplatný vstup: Obdrženo ${issue.received}`;
export const regex: Message = (issue) => `Neplatný formát: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const rfcEmail: Message = (issue) => `Neplatný email: Obdrženo ${issue.received}`;
export const safeInteger: Message = (issue) => `Neplatné bezpečné celé číslo: Obdrženo ${issue.received}`;
export const schema: Message = (issue) => `Neplatný typ: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const size: Message = (issue) => `Neplatná velikost: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const slug: Message = (issue) => `Neplatný slug: Obdrženo ${issue.received}`;
export const someItem: Message = (issue) => `Neplatná položka: Obdrženo ${issue.received}`;
export const startsWith: Message = (issue) => `Neplatný začátek: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const stringifyJson: Message = (issue) => `Neplatný JSON: Obdrženo ${issue.received}`;
export const toBigint: Message = (issue) => `Neplatný bigint: Obdrženo ${issue.received}`;
export const toDate: Message = (issue) => `Neplatné datum: Obdrženo ${issue.received}`;
export const toNumber: Message = (issue) => `Neplatné číslo: Obdrženo ${issue.received}`;
export const toString: Message = (issue) => `Neplatný řetězec: Obdrženo ${issue.received}`;
export const trimmed: Message = (issue) => `Neplatné bílé znaky: Obdrženo ${issue.received}`;
export const ulid: Message = (issue) => `Neplatné ULID: Obdrženo ${issue.received}`;
export const url: Message = (issue) => `Neplatná URL: Obdrženo ${issue.received}`;
export const uuid: Message = (issue) => `Neplatné UUID: Obdrženo ${issue.received}`;
export const value: Message = (issue) => `Neplatná hodnota: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const values: Message = (issue) => `Neplatná hodnota: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;
export const words: Message = (issue) => `Překročena maximální délka slov: Očekáváno ${issue.expected}, ale obdrženo ${issue.received}`;

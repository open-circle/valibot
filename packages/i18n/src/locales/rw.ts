import type { Message } from '../types.ts';

export const lang = 'rw';

export const base64: Message = (issue) => `Base64 itemewe: hakiriwe ${issue.received}`;
export const bic: Message = (issue) => `BIC itemewe: hakiriwe ${issue.received}`;
export const bytes: Message = (issue) => `Bayiti zitemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const check: Message = (issue) => `Ibyinjizwa bitemewe: hakiriwe ${issue.received}`;
export const checkAsync: Message = (issue) => `Ibyinjizwa bitemewe: hakiriwe ${issue.received}`;
export const checkItems: Message = (issue) => `Ikintu kitemewe: hakiriwe ${issue.received}`;
export const checkItemsAsync: Message = (issue) => `Ikintu kitemewe: hakiriwe ${issue.received}`;
export const codePoints: Message = (issue) =>
  `Umubare w'utudomo twa kode utemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const creditCard: Message = (issue) => `Ikarita y'inguzanyo itemewe: hakiriwe ${issue.received}`;
export const cuid2: Message = (issue) => `Cuid2 itemewe: hakiriwe ${issue.received}`;
export const decimal: Message = (issue) => `Umubare w'ikinyacumi utemewe: hakiriwe ${issue.received}`;
export const digits: Message = (issue) => `Inyuguti z'imibare zitemewe: hakiriwe ${issue.received}`;
export const domain: Message = (issue) => `Indanga nyarubuga itemewe: hakiriwe ${issue.received}`;
export const email: Message = (issue) => `Imeri itemewe: hakiriwe ${issue.received}`;
export const emoji: Message = (issue) => `Emoji itemewe: hakiriwe ${issue.received}`;
export const empty: Message = (issue) => `Uburebure butemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const endsWith: Message = (issue) => `Umusozo utemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const entries: Message = (issue) => `Inyandiko zitemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const everyItem: Message = (issue) => `Ikintu kitemewe: hakiriwe ${issue.received}`;
export const excludes: Message = (issue) => `Ibirimo bitemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const finite: Message = (issue) => `Umubare mborere utemewe: hakiriwe ${issue.received}`;
export const graphemes: Message = (issue) => `Inyuguti zitemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const gtValue: Message = (issue) => `Agaciro katemewe: hari hitezwe ikasumba ${issue.expected} ariko hakiriwe ${issue.received}`;
export const guard: Message = (issue) => `Ibyinjizwa bitemewe: hakiriwe ${issue.received}`;
export const hash: Message = (issue) => `Hash itemewe: hakiriwe ${issue.received}`;
export const hexColor: Message = (issue) => `Ibara rya hex ritemewe: hakiriwe ${issue.received}`;
export const hexadecimal: Message = (issue) => `Hexadecimal itemewe: hakiriwe ${issue.received}`;
export const imei: Message = (issue) => `IMEI itemewe: hakiriwe ${issue.received}`;
export const includes: Message = (issue) => `Ibirimo bitemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const integer: Message = (issue) => `Umubare wose utemewe: hakiriwe ${issue.received}`;
export const ip: Message = (issue) => `IP itemewe: hakiriwe ${issue.received}`;
export const ipv4: Message = (issue) => `IPv4 itemewe: hakiriwe ${issue.received}`;
export const ipv6: Message = (issue) => `IPv6 itemewe: hakiriwe ${issue.received}`;
export const isbn: Message = (issue) => `ISBN itemewe: hakiriwe ${issue.received}`;
export const isoDate: Message = (issue) => `Itariki itemewe: hakiriwe ${issue.received}`;
export const isoDateTime: Message = (issue) => `Itariki n'isaha bitemewe: hakiriwe ${issue.received}`;
export const isoDateTimeSecond: Message = (issue) => `Itariki n'isaha birimo amasegonda bitemewe: hakiriwe ${issue.received}`;
export const isoTime: Message = (issue) => `Isaha itemewe: hakiriwe ${issue.received}`;
export const isoTimeSecond: Message = (issue) => `Amasegonda atemewe: hakiriwe ${issue.received}`;
export const isoTimestamp: Message = (issue) => `Timestamp itemewe: hakiriwe ${issue.received}`;
export const isoWeek: Message = (issue) => `Icyumweru gitemewe: hakiriwe ${issue.received}`;
export const isrc: Message = (issue) => `ISRC itemewe: hakiriwe ${issue.received}`;
export const jwsCompact: Message = (issue) => `JWS itemewe: hakiriwe ${issue.received}`;
export const ksuid: Message = (issue) => `KSUID itemewe: hakiriwe ${issue.received}`;
export const length: Message = (issue) => `Uburebure butemewe: hari hitezwe inyuguti ${issue.expected} ariko hakiriwe ${issue.received}`;
export const ltValue: Message = (issue) =>
  `Agaciro katemewe: hari hitezwe ikagabanyuka kuri ${issue.expected} ariko hakiriwe ${issue.received}`;
export const mac: Message = (issue) => `Adiresi ya MAC itemewe: hakiriwe ${issue.received}`;
export const mac48: Message = (issue) => `MAC y'ubwoko bwa 48-bit itemewe: hakiriwe ${issue.received}`;
export const mac64: Message = (issue) => `MAC y'ubwoko bwa 64-bit itemewe: hakiriwe ${issue.received}`;
export const maxBytes: Message = (issue) =>
  `Bayiti zitemewe: hari hitezwe umubare utarenga ${issue.expected} ariko hakiriwe ${issue.received}`;
export const maxCodePoints: Message = (issue) =>
  `Umubare w'utudomo twa kode utemewe: hari hitezwe umubare utarenga ${issue.expected} ariko hakiriwe ${issue.received}`;
export const maxEntries: Message = (issue) =>
  `Inyandiko zitemewe: hari hitezwe umubare utarenga ${issue.expected} ariko hakiriwe ${issue.received}`;
export const maxGraphemes: Message = (issue) =>
  `Inyuguti zitemewe: hari hitezwe umubare utarenga ${issue.expected} ariko hakiriwe ${issue.received}`;
export const maxLength: Message = (issue) =>
  `Uburebure butemewe: hari hitezwe umubare utarenga ${issue.expected} ariko hakiriwe ${issue.received}`;
export const maxSize: Message = (issue) =>
  `Ingano itemewe: hari hitezwe umubare utarenga ${issue.expected} ariko hakiriwe ${issue.received}`;
export const maxValue: Message = (issue) =>
  `Agaciro katemewe: hari hitezwe agaciro katarenga ${issue.expected} ariko hakiriwe ${issue.received}`;
export const maxWords: Message = (issue) =>
  `Amagambo atemewe: hari hitezwe umubare utarenga ${issue.expected} ariko hakiriwe ${issue.received}`;
export const mimeType: Message = (issue) => `Ubwoko bwa MIME butemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const minBytes: Message = (issue) =>
  `Bayiti zitemewe: hari hitezwe umubare utari munsi ya ${issue.expected} ariko hakiriwe ${issue.received}`;
export const minCodePoints: Message = (issue) =>
  `Umubare w'utudomo twa kode utemewe: hari hitezwe umubare utari munsi ya ${issue.expected} ariko hakiriwe ${issue.received}`;
export const minEntries: Message = (issue) =>
  `Inyandiko zitemewe: hari hitezwe umubare utari munsi ya ${issue.expected} ariko hakiriwe ${issue.received}`;
export const minGraphemes: Message = (issue) =>
  `Inyuguti zitemewe: hari hitezwe umubare utari munsi ya ${issue.expected} ariko hakiriwe ${issue.received}`;
export const minLength: Message = (issue) =>
  `Uburebure butemewe: hari hitezwe umubare utari munsi ya ${issue.expected} ariko hakiriwe ${issue.received}`;
export const minSize: Message = (issue) =>
  `Ingano itemewe: hari hitezwe umubare utari munsi ya ${issue.expected} ariko hakiriwe ${issue.received}`;
export const minValue: Message = (issue) =>
  `Agaciro katemewe: hari hitezwe agaciro katari munsi ya ${issue.expected} ariko hakiriwe ${issue.received}`;
export const minWords: Message = (issue) =>
  `Amagambo atemewe: hari hitezwe umubare utari munsi ya ${issue.expected} ariko hakiriwe ${issue.received}`;
export const multipleOf: Message = (issue) =>
  `Ikubitwa ritemewe: hari hitezwe umubare ukubye ${issue.expected} ariko hakiriwe ${issue.received}`;
export const nanoid: Message = (issue) => `Nano ID itemewe: hakiriwe ${issue.received}`;
export const nonEmpty: Message = (issue) => `Uburebure butemewe: ntihitezwe ubusa ariko hakiriwe ${issue.received}`;
export const nonTrimmed: Message = (issue) => `Umwanya utemewe: hakiriwe ${issue.received}`;
export const notBytes: Message = (issue) => `Bayiti zitemewe: ntihitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const notCodePoints: Message = (issue) =>
  `Umubare w'utudomo twa kode utemewe: ntihitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const notEntries: Message = (issue) => `Inyandiko zitemewe: ntihitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const notGraphemes: Message = (issue) => `Inyuguti zitemewe: ntihitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const notLength: Message = (issue) => `Uburebure butemewe: ntihitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const notSize: Message = (issue) => `Ingano itemewe: ntihitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const notValue: Message = (issue) => `Agaciro katemewe: ntihitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const notValues: Message = (issue) => `Agaciro katemewe: ntihitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const notWords: Message = (issue) => `Amagambo atemewe: ntihitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const octal: Message = (issue) => `Octal itemewe: hakiriwe ${issue.received}`;
export const parseBoolean: Message = (issue) => `Impinyuza itemewe: hakiriwe ${issue.received}`;
export const parseJson: Message = (issue) => `JSON itemewe: hakiriwe ${issue.received}`;
export const partialCheck: Message = (issue) => `Ibyinjizwa bitemewe: hakiriwe ${issue.received}`;
export const partialCheckAsync: Message = (issue) => `Ibyinjizwa bitemewe: hakiriwe ${issue.received}`;
export const rawCheck: Message = (issue) => `Ibyinjizwa bitemewe: hakiriwe ${issue.received}`;
export const rawCheckAsync: Message = (issue) => `Ibyinjizwa bitemewe: hakiriwe ${issue.received}`;
export const rawTransform: Message = (issue) => `Ibyinjizwa bitemewe: hakiriwe ${issue.received}`;
export const rawTransformAsync: Message = (issue) => `Ibyinjizwa bitemewe: hakiriwe ${issue.received}`;
export const regex: Message = (issue) => `Regex itemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const rfcEmail: Message = (issue) => `Imeri itemewe: hakiriwe ${issue.received}`;
export const safeInteger: Message = (issue) => `Safe integer itemewe: hakiriwe ${issue.received}`;
export const schema: Message = (issue) => `Ubwoko butemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const size: Message = (issue) => `Ingano itemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const slug: Message = (issue) => `Ijambo-mpine ritemewe: hakiriwe ${issue.received}`;
export const someItem: Message = (issue) => `Ikintu kitemewe: hakiriwe ${issue.received}`;
export const startsWith: Message = (issue) => `Igitangiriro kitemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const stringifyJson: Message = (issue) => `JSON itemewe: hakiriwe ${issue.received}`;
export const toBigint: Message = (issue) => `Bigint (umubare) itemewe: hakiriwe ${issue.received}`;
export const toDate: Message = (issue) => `Itariki itemewe: hakiriwe ${issue.received}`;
export const toNumber: Message = (issue) => `Umubare utemewe: hakiriwe ${issue.received}`;
export const toString: Message = (issue) => `Inyandiko itemewe: hakiriwe ${issue.received}`;
export const trimmed: Message = (issue) => `Umwanya utemewe: hakiriwe ${issue.received}`;
export const ulid: Message = (issue) => `ULID itemewe: hakiriwe ${issue.received}`;
export const url: Message = (issue) => `URL itemewe: hakiriwe ${issue.received}`;
export const uuid: Message = (issue) => `UUID itemewe: hakiriwe ${issue.received}`;
export const value: Message = (issue) => `Agaciro katemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const values: Message = (issue) => `Agaciro katemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;
export const words: Message = (issue) => `Amagambo atemewe: hari hitezwe ${issue.expected} ariko hakiriwe ${issue.received}`;

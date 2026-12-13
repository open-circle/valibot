import type { Message } from '../types.ts';

export const lang = 'ko';

export const base64: Message = (issue) => `유효하지 않은 Base64: ${issue.received} 을(를) 받았습니다`;
export const bic: Message = (issue) => `유효하지 않은 사업자 식별코드(BIC): ${issue.received} 을(를) 받았습니다`;
export const bytes: Message = (issue) => `유효하지 않은 바이트: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const check: Message = (issue) => `유효하지 않은 입력: ${issue.received} 을(를) 받았습니다`;
export const checkAsync: Message = (issue) => `유효하지 않은 입력: ${issue.received} 을(를) 받았습니다`;
export const checkItems: Message = (issue) => `유효하지 않은 항목: ${issue.received} 을(를) 받았습니다`;
export const checkItemsAsync: Message = (issue) => `유효하지 않은 항목: ${issue.received} 을(를) 받았습니다`;
export const codePoints: Message = (issue) =>
  `유효하지 않은 코드 포인트 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const creditCard: Message = (issue) => `유효하지 않은 신용카드: ${issue.received} 을(를) 받았습니다`;
export const cuid2: Message = (issue) => `유효하지 않은 Cuid2: ${issue.received} 을(를) 받았습니다`;
export const decimal: Message = (issue) => `유효하지 않은 소수: ${issue.received} 을(를) 받았습니다`;
export const digits: Message = (issue) => `유효하지 않은 숫자: ${issue.received} 을(를) 받았습니다`;
export const domain: Message = (issue) => `유효하지 않은 도메인: ${issue.received} 을(를) 받았습니다`;
export const email: Message = (issue) => `유효하지 않은 이메일: ${issue.received} 을(를) 받았습니다`;
export const emoji: Message = (issue) => `유효하지 않은 이모지: ${issue.received} 을(를) 받았습니다`;
export const empty: Message = (issue) => `유효하지 않은 비어있음: ${issue.received} 을(를) 받았습니다`;
export const endsWith: Message = (issue) => `유효하지 않은 끝: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const entries: Message = (issue) => `유효하지 않은 항목 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const everyItem: Message = (issue) => `유효하지 않은 항목: ${issue.received} 을(를) 받았습니다`;
export const excludes: Message = (issue) => `유효하지 않은 제외: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const finite: Message = (issue) => `유한하지 않은 값: ${issue.received} 을(를) 받았습니다`;
export const graphemes: Message = (issue) =>
  `유효하지 않은 문자 그래프: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const gtValue: Message = (issue) => `유효하지 않은 값: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const guard: Message = (issue) => `유효하지 않은 입력: ${issue.received} 을(를) 받았습니다`;
export const hash: Message = (issue) => `유효하지 않은 해시: ${issue.received} 을(를) 받았습니다`;
export const hexColor: Message = (issue) => `유효하지 않은 16진수 색상: ${issue.received} 을(를) 받았습니다`;
export const hexadecimal: Message = (issue) => `유효하지 않은 16진수: ${issue.received} 을(를) 받았습니다`;
export const imei: Message = (issue) => `유효하지 않은 IMEI: ${issue.received} 을(를) 받았습니다`;
export const includes: Message = (issue) => `유효하지 않은 포함: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const integer: Message = (issue) => `유효하지 않은 정수: ${issue.received} 을(를) 받았습니다`;
export const ip: Message = (issue) => `유효하지 않은 IP: ${issue.received} 을(를) 받았습니다`;
export const ipv4: Message = (issue) => `유효하지 않은 IPv4: ${issue.received} 을(를) 받았습니다`;
export const ipv6: Message = (issue) => `유효하지 않은 IPv6: ${issue.received} 을(를) 받았습니다`;
export const isbn: Message = (issue) => `유효하지 않은 ISBN: ${issue.received} 을(를) 받았습니다`;
export const isoDate: Message = (issue) => `유효하지 않은 ISO 날짜: ${issue.received} 을(를) 받았습니다`;
export const isoDateTime: Message = (issue) => `유효하지 않은 ISO 날짜-시간: ${issue.received} 을(를) 받았습니다`;
export const isoDateTimeSecond: Message = (issue) => `유효하지 않은 초가 포함된 ISO 날짜-시간: ${issue.received} 을(를) 받았습니다`;
export const isoTime: Message = (issue) => `유효하지 않은 ISO 시간: ${issue.received} 을(를) 받았습니다`;
export const isoTimeSecond: Message = (issue) => `유효하지 않은 ISO 초: ${issue.received} 을(를) 받았습니다`;
export const isoTimestamp: Message = (issue) => `유효하지 않은 ISO 타임스탬프: ${issue.received} 을(를) 받았습니다`;
export const isoWeek: Message = (issue) => `유효하지 않은 ISO 주: ${issue.received} 을(를) 받았습니다`;
export const isrc: Message = (issue) => `유효하지 않은 ISRC: ${issue.received} 을(를) 받았습니다`;
export const jwsCompact: Message = (issue) => `유효하지 않은 JWS 압축 직렬화: ${issue.received} 을(를) 받았습니다`;
export const ksuid: Message = (issue) => `유효하지 않은 KSUID: ${issue.received} 을(를) 받았습니다`;
export const length: Message = (issue) => `유효하지 않은 길이: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const ltValue: Message = (issue) => `유효하지 않은 값: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const mac: Message = (issue) => `유효하지 않은 MAC: ${issue.received} 을(를) 받았습니다`;
export const mac48: Message = (issue) => `유효하지 않은 MAC-48: ${issue.received} 을(를) 받았습니다`;
export const mac64: Message = (issue) => `유효하지 않은 MAC-64: ${issue.received} 을(를) 받았습니다`;
export const maxBytes: Message = (issue) => `바이트가 너무 큽니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const maxCodePoints: Message = (issue) =>
  `유효하지 않은 코드 포인트 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const maxEntries: Message = (issue) =>
  `유효하지 않은 항목 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const maxGraphemes: Message = (issue) =>
  `문자 그래프가 너무 큽니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const maxLength: Message = (issue) => `길이가 너무 깁니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const maxSize: Message = (issue) => `크기가 너무 큽니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const maxValue: Message = (issue) => `값이 너무 큽니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const maxWords: Message = (issue) => `단어가 너무 많습니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const mimeType: Message = (issue) =>
  `유효하지 않은 MIME 타입: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const minBytes: Message = (issue) =>
  `바이트가 너무 작습니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const minCodePoints: Message = (issue) =>
  `유효하지 않은 코드 포인트 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const minEntries: Message = (issue) =>
  `유효하지 않은 항목 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const minGraphemes: Message = (issue) =>
  `문자 그래프가 너무 작습니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const minLength: Message = (issue) =>
  `길이가 너무 짧습니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const minSize: Message = (issue) => `크기가 너무 작습니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const minValue: Message = (issue) => `값이 너무 작습니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const minWords: Message = (issue) => `단어가 너무 적습니다: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const multipleOf: Message = (issue) => `유효하지 않은 배수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const nanoid: Message = (issue) => `유효하지 않은 Nano ID: ${issue.received} 을(를) 받았습니다`;
export const nonEmpty: Message = (issue) => `값이 비어 있습니다: ${issue.received} 을(를) 받았습니다`;
export const nonTrimmed: Message = (issue) => `유효하지 않은 공백: ${issue.received} 을(를) 받았습니다`;
export const notBytes: Message = (issue) =>
  `허용되지 않는 바이트 길이: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const notCodePoints: Message = (issue) =>
  `유효하지 않은 코드 포인트 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const notEntries: Message = (issue) =>
  `유효하지 않은 항목 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const notGraphemes: Message = (issue) =>
  `허용되지 않는 문자 그래프 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const notLength: Message = (issue) => `허용되지 않는 길이: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const notSize: Message = (issue) => `허용되지 않는 크기: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const notValue: Message = (issue) => `허용되지 않는 값: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const notValues: Message = (issue) => `유효하지 않은 값: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const notWords: Message = (issue) =>
  `허용되지 않는 단어 수: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const octal: Message = (issue) => `유효하지 않은 8진수: ${issue.received} 을(를) 받았습니다`;
export const parseBoolean: Message = (issue) => `유효하지 않은 불리언 값: ${issue.received} 을(를) 받았습니다`;
export const parseJson: Message = (issue) => `유효하지 않은 JSON: ${issue.received} 을(를) 받았습니다`;
export const partialCheck: Message = (issue) => `부분적으로 유효하지 않은 입력: ${issue.received} 을(를) 받았습니다`;
export const partialCheckAsync: Message = (issue) => `부분적으로 유효하지 않은 입력: ${issue.received} 을(를) 받았습니다`;
export const rawCheck: Message = (issue) => `유효하지 않은 입력: ${issue.received} 을(를) 받았습니다`;
export const rawCheckAsync: Message = (issue) => `유효하지 않은 입력: ${issue.received} 을(를) 받았습니다`;
export const rawTransform: Message = (issue) => `유효하지 않은 입력: ${issue.received} 을(를) 받았습니다`;
export const rawTransformAsync: Message = (issue) => `유효하지 않은 입력: ${issue.received} 을(를) 받았습니다`;
export const regex: Message = (issue) => `정규식에 맞지 않습니다: ${issue.received} 을(를) 받았습니다`;
export const rfcEmail: Message = (issue) => `유효하지 않은 이메일: ${issue.received} 을(를) 받았습니다`;
export const safeInteger: Message = (issue) => `유효하지 않은 안전한 정수: ${issue.received} 을(를) 받았습니다`;
export const schema: Message = (issue) => `유효하지 않은 타입: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const size: Message = (issue) => `유효하지 않은 크기: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const slug: Message = (issue) => `유효하지 않은 슬러그: ${issue.received} 을(를) 받았습니다`;
export const someItem: Message = (issue) => `유효하지 않은 항목: ${issue.received} 을(를) 받았습니다`;
export const startsWith: Message = (issue) => `유효하지 않은 시작: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const stringifyJson: Message = (issue) => `유효하지 않은 JSON: ${issue.received} 을(를) 받았습니다`;
export const toBigint: Message = (issue) => `유효하지 않은 BigInt: ${issue.received} 을(를) 받았습니다`;
export const toDate: Message = (issue) => `유효하지 않은 날짜: ${issue.received} 을(를) 받았습니다`;
export const toNumber: Message = (issue) => `유효하지 않은 숫자: ${issue.received} 을(를) 받았습니다`;
export const toString: Message = (issue) => `유효하지 않은 문자열: ${issue.received} 을(를) 받았습니다`;
export const trimmed: Message = (issue) => `유효하지 않은 공백: ${issue.received} 을(를) 받았습니다`;
export const ulid: Message = (issue) => `유효하지 않은 ULID: ${issue.received} 을(를) 받았습니다`;
export const url: Message = (issue) => `유효하지 않은 URL: ${issue.received} 을(를) 받았습니다`;
export const uuid: Message = (issue) => `유효하지 않은 UUID: ${issue.received} 을(를) 받았습니다`;
export const value: Message = (issue) => `유효하지 않은 값: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const values: Message = (issue) => `유효하지 않은 값: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;
export const words: Message = (issue) => `유효하지 않은 단어: ${issue.expected} 을(를) 예상했으나 ${issue.received} 을(를) 받았습니다`;

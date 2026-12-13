import type { Message } from '../types.ts';

export const lang = 'ar';

export const base64: Message = (issue) => `معرّف Base64 غير صالح: القيمة المُدخلة ${issue.received}`;
export const bic: Message = (issue) => `BIC غير صالح: القيمة المُدخلة ${issue.received}`;
export const bytes: Message = (issue) => `حجم بايت غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const check: Message = (issue) => `مُدخل غير صالح: القيمة المُدخلة ${issue.received}`;
export const checkAsync: Message = (issue) => `مُدخل غير صالح: القيمة المُدخلة ${issue.received}`;
export const checkItems: Message = (issue) => `عناصر غير صالحة: قيمة الإدخال ${issue.received}`;
export const checkItemsAsync: Message = (issue) => `عناصر غير صالحة: قيمة الإدخال ${issue.received}`;
export const codePoints: Message = (issue) =>
  `عدد نقاط الترميز غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const creditCard: Message = (issue) => `بطاقة إئتمان غير صالحة: القيمة المُدخلة ${issue.received}`;
export const cuid2: Message = (issue) => `قيمة Cuid2 غير صالحة: القيمة المُدخلة ${issue.received}`;
export const decimal: Message = (issue) => `رقم عُشَري غير صالح: القيمة المُدخلة ${issue.received}`;
export const digits: Message = (issue) => `أرقام غير صالحة: القيمة المُدخلة ${issue.received}`;
export const domain: Message = (issue) => `نطاق غير صالح: القيمة المُدخلة ${issue.received}`;
export const email: Message = (issue) => `بريد الكتروني غير صالح: القيمة المُدخلة ${issue.received}`;
export const emoji: Message = (issue) => `رمز تعبيري غير صالح: القيمة المُدخلة ${issue.received}`;
export const empty: Message = (issue) => `الطول غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const endsWith: Message = (issue) => `نهاية غير صالحة: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const entries: Message = (issue) =>
  `عدد الإدخالات غير صالح: القيمة المتوقعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const everyItem: Message = (issue) => `عنصر غير صالح: القيمة المُدخلة ${issue.received}`;
export const excludes: Message = (issue) => `محتوى غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const finite: Message = (issue) => `عدد محدود غير صالح: القيمة المُدخلة ${issue.received}`;
export const graphemes: Message = (issue) =>
  `عدد الرموز غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const gtValue: Message = (issue) => `قيمة غير صالحة: القيمة المتوقعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const guard: Message = (issue) => `إدخال غير صالح: القيمة المُدخلة ${issue.received}`;
export const hash: Message = (issue) => `رقم تجزئة غير صحيح: القيمة المُدخلة ${issue.received}`;
export const hexColor: Message = (issue) => `رمز لون غير صالح: القيمة المُدخلة ${issue.received}`;
export const hexadecimal: Message = (issue) => `رقم سداسي عشري غير صالح: القيمة المُدخلة ${issue.received}`;
export const imei: Message = (issue) => `رقم IMEI غير صالح: القيمة المُدخلة ${issue.received}`;
export const includes: Message = (issue) => `محتوى غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const integer: Message = (issue) => `رقم غير صالح: القيمة المُدخلة ${issue.received}`;
export const ip: Message = (issue) => `عنوان IP غير صالح: القيمة المُدخلة ${issue.received}`;
export const ipv4: Message = (issue) => `عنوان IPv4 غير صالح: القيمة المُدخلة ${issue.received}`;
export const ipv6: Message = (issue) => `عنوان IPv6 غير صالح: القيمة المُدخلة ${issue.received}`;
export const isbn: Message = (issue) => `ISBN غير صالح: القيمة المُدخلة ${issue.received}`;
export const isoDate: Message = (issue) => `تاريخ غير صالح: القيمة المُدخلة ${issue.received}`;
export const isoDateTime: Message = (issue) => `التاريخ والوقت غير صالحان: القيمة المُدخلة ${issue.received}`;
export const isoDateTimeSecond: Message = (issue) => `التاريخ والوقت بالثواني غير صالحان: القيمة المُدخلة ${issue.received}`;
export const isoTime: Message = (issue) => `صيغة وقت غير صالحة: القيمة المُدخلة ${issue.received}`;
export const isoTimeSecond: Message = (issue) => `قيمة وقت بالثواني غير صالحة: القيمة المُدخلة ${issue.received}`;
export const isoTimestamp: Message = (issue) => `الطابع الزمني غير صالح: القيمة المُدخلة ${issue.received}`;
export const isoWeek: Message = (issue) => `أسبوع غير صالح: القيمة المُدخلة ${issue.received}`;
export const isrc: Message = (issue) => `ISRC غير صالح: القيمة المُدخلة ${issue.received}`;
export const jwsCompact: Message = (issue) => `ترميز JWS المضغوط غير صالح: القيمة المُدخلة ${issue.received}`;
export const ksuid: Message = (issue) => `معرّف KSUID غير صالح: القيمة المُدخلة ${issue.received}`;
export const length: Message = (issue) => `الطول غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const ltValue: Message = (issue) => `قيمة غير صالحة: القيمة المتوقعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const mac: Message = (issue) => `عنوان MAC غير صالح: القيمة المُدخلة ${issue.received}`;
export const mac48: Message = (issue) => `عنوان 48-بت MAC غير صالح: القيمة المُدخلة ${issue.received}`;
export const mac64: Message = (issue) => `عنوان 64-بت MAC غير صالح: القيمة المُدخلة ${issue.received}`;
export const maxBytes: Message = (issue) => `حجم بايت غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const maxCodePoints: Message = (issue) =>
  `عدد نقاط الترميز غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const maxEntries: Message = (issue) =>
  `عدد الإدخالات غير صالح: القيمة المتوقعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const maxGraphemes: Message = (issue) =>
  `عدد الرموز غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const maxLength: Message = (issue) => `الطول غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const maxSize: Message = (issue) => `حجم غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const maxValue: Message = (issue) => `قيمة غير صالحة: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const maxWords: Message = (issue) =>
  `عدد الكلمات غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const mimeType: Message = (issue) => `نوع MIME غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const minBytes: Message = (issue) => `حجم بايت غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const minCodePoints: Message = (issue) =>
  `عدد نقاط الترميز غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const minEntries: Message = (issue) =>
  `عدد الإدخالات غير صالح: القيمة المتوقعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const minGraphemes: Message = (issue) =>
  `عدد الرموز غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const minLength: Message = (issue) => `طول غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const minSize: Message = (issue) => `حجم غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const minValue: Message = (issue) => `قيمة غير صالحة: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const minWords: Message = (issue) =>
  `عدد الكلمات غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const multipleOf: Message = (issue) => `متعدد غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const nanoid: Message = (issue) => `معرّف Nano ID غير صالح: القيمة المُدخلة ${issue.received}`;
export const nonEmpty: Message = (issue) => `الطول غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const nonTrimmed: Message = (issue) => `مسافة بيضاء غير صالحة: القيمة المُدخلة ${issue.received}`;
export const notBytes: Message = (issue) => `حجم بايت غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const notCodePoints: Message = (issue) =>
  `عدد نقاط الترميز غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const notEntries: Message = (issue) =>
  `عدد الإدخالات غير صالح: القيمة المتوقعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const notGraphemes: Message = (issue) =>
  `عدد الرموز غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const notLength: Message = (issue) => `طول غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const notSize: Message = (issue) => `حجم غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const notValue: Message = (issue) => `قيمة غير صالحة: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const notValues: Message = (issue) => `قيمة غير صالحة: القيمة المتوقعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const notWords: Message = (issue) =>
  `عدد الكلمات غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const octal: Message = (issue) => `رقم ثماني غير صالح: القيمة المُدخلة ${issue.received}`;
export const parseBoolean: Message = (issue) => `قيمة منطقية غير صالحة: القيمة المُدخلة ${issue.received}`;
export const parseJson: Message = (issue) => `JSON غير صالح: القيمة المُدخلة ${issue.received}`;
export const partialCheck: Message = (issue) => `مُدخل غير صالح: القيمة المُدخلة ${issue.received}`;
export const partialCheckAsync: Message = (issue) => `مُدخل غير صالح: القيمة المُدخلة ${issue.received}`;
export const rawCheck: Message = (issue) => `إدخال غير صالح: القيمة المُدخلة ${issue.received}`;
export const rawCheckAsync: Message = (issue) => `إدخال غير صالح: القيمة المُدخلة ${issue.received}`;
export const rawTransform: Message = (issue) => `إدخال غير صالح: القيمة المُدخلة ${issue.received}`;
export const rawTransformAsync: Message = (issue) => `إدخال غير صالح: القيمة المُدخلة ${issue.received}`;
export const regex: Message = (issue) => `صيغة غير صالحة: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const rfcEmail: Message = (issue) => `بريد إلكتروني غير صالح: القيمة المُدخلة ${issue.received}`;
export const safeInteger: Message = (issue) => `رقم كامل آمن غير صالح: القيمة المُدخلة ${issue.received}`;
export const schema: Message = (issue) => `نوع غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const size: Message = (issue) => `حجم غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const slug: Message = (issue) => `معرّف slug غير صالح: القيمة المُدخلة ${issue.received}`;
export const someItem: Message = (issue) => `عنصر غير صالح: القيمة المُدخلة ${issue.received}`;
export const startsWith: Message = (issue) => `بداية غير صالحة: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const stringifyJson: Message = (issue) => `JSON غير صالح: القيمة المُدخلة ${issue.received}`;
export const toBigint: Message = (issue) => `BigInt غير صالح: القيمة المُدخلة ${issue.received}`;
export const toDate: Message = (issue) => `تاريخ غير صالح: القيمة المُدخلة ${issue.received}`;
export const toNumber: Message = (issue) => `رقم غير صالح: القيمة المُدخلة ${issue.received}`;
export const toString: Message = (issue) => `نص غير صالح: القيمة المُدخلة ${issue.received}`;
export const trimmed: Message = (issue) => `مسافة بيضاء غير صالحة: القيمة المُدخلة ${issue.received}`;
export const ulid: Message = (issue) => `معرّف ULID غير صالح: القيمة المُدخلة ${issue.received}`;
export const url: Message = (issue) => `رابط غير صالح: القيمة المُدخلة ${issue.received}`;
export const uuid: Message = (issue) => `معرّف UUID غير صالح: القيمة المُدخلة ${issue.received}`;
export const value: Message = (issue) => `قيمة غير صالحة: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const values: Message = (issue) => `قيمة غير صالحة: القيمة المتوقعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;
export const words: Message = (issue) => `عدد الكلمات غير صالح: القيمة المتوقّعة ${issue.expected} لكن القيمة المُدخلة ${issue.received}`;

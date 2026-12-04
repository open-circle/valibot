# Valibot i18n

The official i18n translations for Valibot. See the [internationalization guide](https://valibot.dev/guides/internationalization/) for more details.

## Usage

`registerLocale(de)` makes German messages available. Valibot uses English by default. Select a language once for the application with `setGlobalConfig`, or pass `lang` to `parse` or `safeParse` for a single validation. The same schema works for every language.

```js
import { registerLocale } from '@valibot/i18n';
import * as de from '@valibot/i18n/de';
import { minLength as ruMinLength } from '@valibot/i18n/ru';
import * as v from 'valibot';

registerLocale(de);
const Name = v.pipe(v.string(), v.minLength(3, ruMinLength));

v.setGlobalConfig({ lang: 'de' });
v.safeParse(Name, 42); // German by default
v.safeParse(Name, 42, { lang: 'en' }); // English for this call
v.safeParse(Name, 'Al'); // Russian for the minLength issue
```

Passing `ruMinLength` directly to the action makes that message Russian for every language setting. To let `lang` select it, register it once with `v.setSpecificMessage(v.minLength, ruMinLength, 'ru')` and use `v.minLength(3)` in the schema.

When migrating from side-effect imports, replace `import '@valibot/i18n/de'` with the explicit registration above. For a single message, replace a path such as `@valibot/i18n/de/minLength` with a named import from `@valibot/i18n/de`.

**We recommend loading the active language on demand for multilingual apps.** With code splitting, users download translations only for the languages they select. See the [language switcher example](https://valibot.dev/guides/internationalization/#load-the-active-language-on-demand).

**Registering all locales at startup is not recommended for browser apps.** If you previously used `import '@valibot/i18n'` and need all translations immediately, call `registerAll()` from `@valibot/i18n/all`. This includes every non-English locale in the initial download.

This version of `@valibot/i18n` supports ESM only and requires Valibot `^1.6.0`.

## Current status

Valibot provides built-in English messages when you select `{ lang: 'en' }`. Calling `registerAll()` leaves those messages in place. To use the package’s English messages explicitly, import the locale and register it:

```ts
import { registerLocale } from '@valibot/i18n';
import * as en from '@valibot/i18n/en';

registerLocale(en);
```

| Language               | Status |
| ---------------------- | ------ |
| Arabic (ar)            | ✅     |
| Azerbaijani (az)       | ✅     |
| Catalan (ca)           | ✅     |
| Chinese (zh-CN)        | ✅     |
| Chinese (zh-TW)        | ✅     |
| Czech (cs)             | ✅     |
| Dutch (nl)             | ✅     |
| English (en)           | ✅     |
| Farsi (fa)             | ✅     |
| Finnish (fi)           | ✅     |
| French (fr)            | ✅     |
| German (de)            | ✅     |
| Greek (el)             | ✅     |
| Hungarian (hu)         | ✅     |
| Indonesian (id)        | ✅     |
| Italian (it)           | ✅     |
| Japanese (ja)          | ✅     |
| Kinyarwanda (rw)       | ✅     |
| Korean (ko)            | ✅     |
| Mongolian (mn)         | ✅     |
| Norwegian (nb)         | ✅     |
| Norwegian Nynorsk (nn) | ✅     |
| Polish (pl)            | ✅     |
| Portuguese (pt)        | ✅     |
| Romanian (ro)          | ✅     |
| Russian (ru)           | ✅     |
| Slovak (sk)            | ✅     |
| Slovenian (sl)         | ✅     |
| Spanish (es)           | ✅     |
| Swedish (sv)           | ✅     |
| Turkish (tr)           | ✅     |
| Ukrainian (uk)         | ✅     |
| Uzbek (uz)             | ✅     |
| Vietnamese (vi)        | ✅     |

## Getting started

Clone the repository and enter the workspace.

```bash
git clone git@github.com:open-circle/valibot.git
cd valibot
```

Install the workspace dependencies and enter the i18n package.

```bash
pnpm install
cd packages/i18n
```

## Add a language

### 1. Copy the English template

From `packages/i18n`, copy the [English template](./src/locales/en.ts) to a file named after the language code. Replace `<code>` with the new language code:

```bash
cp src/locales/en.ts 'src/locales/<code>.ts'
```

### 2. Translate the messages

In the copy, change `export const lang = 'en'` to the new language code. Translate the text of each message, keeping the exported names and the `${issue.expected}` and `${issue.received}` placeholders wherever they appear. You can reorder the placeholders to suit the language. English uses the core-provided `issue.message` for schema errors; when adding a language, supply a localized `schema` formatter as in [src/locales/ru.ts](./src/locales/ru.ts).

For example, the template defines `minLength` as:

```ts
export const minLength: Message = (issue) =>
  `Invalid length: Expected ${issue.expected} but received ${issue.received}`;
```

The [Russian locale](./src/locales/ru.ts) translates the same message as follows:

```ts
export const minLength: Message = (issue) =>
  `Неправильная длина: ожидалось ${issue.expected}, получено ${issue.received}`;
```

Calling `registerLocale` registers the locale’s schema message and all its action messages.

### 3. Make the language available

- In [src/all.ts](./src/all.ts), import the new module alongside the other languages and call `registerLocale` with it inside `registerAll()`. Follow the existing `ru` entry.
- In [package.json](./package.json), copy an existing language entry under `exports`. Use the key `"./<code>"`, set `import.types` to `"./dist/locales/<code>.d.ts"` and `import.default` to `"./dist/locales/<code>.js"`.
- In [deno.json](./deno.json), add `"./<code>": "./src/locales/<code>.ts"` under `exports`.
- Add the language to the [current status table](#current-status).

### 4. Check the translation

Run `pnpm build` from `packages/i18n`. TypeScript checks that each locale passed to `registerLocale` supplies the required messages.

Try the following example from the same directory. It uses Russian. Substitute your locale and its code to check your translation.

```bash
node --input-type=module <<'JS'
import { registerLocale } from '@valibot/i18n';
import * as ru from '@valibot/i18n/ru';
import * as v from 'valibot';

registerLocale(ru);
const schema = v.pipe(v.string(), v.minLength(8));
console.log(v.safeParse(schema, 'abc', { lang: 'ru' }).issues[0].message);
JS
```

When adding or renaming an action message across languages, update its reference in `actions` in [src/index.ts](./src/index.ts) and update every locale, including the English template.

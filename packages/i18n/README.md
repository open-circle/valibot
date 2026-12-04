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

When migrating from side-effect imports, replace `import '@valibot/i18n/de'` with the explicit registration above. For all non-English locales, call `registerAll()` from `@valibot/i18n/all`.

This major version of `@valibot/i18n` supports ESM only.

### Bundling with esbuild

With Valibot 1.5.0, `registerLocale` and `registerAll` skip `trimmed` and `nonTrimmed` because that release predates both actions. The default esbuild configuration supports this. If you set `--log-override:import-is-undefined=error`, esbuild treats those missing exports as build errors. To keep that setting, use a Valibot version that exports both actions.

## Current status

Valibot provides built-in English messages when you select `{ lang: 'en' }`. Calling `registerAll()` leaves those messages in place. To use the package’s English messages explicitly, import the locale and register it:

```ts
import { registerLocale } from '@valibot/i18n';
import * as en from '@valibot/i18n/en';

registerLocale(en);
```

| Language               | Pull Request         | Status |
| ---------------------- | -------------------- | ------ |
| Arabic (ar)            | [#527][pr-527-url]   | ✅     |
| Azerbaijani (az)       | [#1409][pr-1409-url] | ✅     |
| Catalan (ca)           | [#652][pr-652-url]   | ✅     |
| Chinese (zh-CN)        | [#419][pr-419-url]   | ✅     |
| Chinese (zh-TW)        | [#427][pr-427-url]   | ✅     |
| Czech (cs)             | [#886][pr-886-url]   | ✅     |
| Dutch (nl)             | [#438][pr-438-url]   | ✅     |
| English (en)           | [#397][pr-397-url]   | ✅     |
| Farsi (fa)             | [#838][pr-838-url]   | ✅     |
| Finnish (fi)           | [#1318][pr-1318-url] | ✅     |
| French (fr)            | [#418][pr-418-url]   | ✅     |
| German (de)            | [#397][pr-397-url]   | ✅     |
| Greek (el)             | [#1311][pr-1311-url] | ✅     |
| Hungarian (hu)         | [#560][pr-560-url]   | ✅     |
| Indonesian (id)        | [#683][pr-683-url]   | ✅     |
| Italian (it)           | [#605][pr-605-url]   | ✅     |
| Japanese (ja)          | [#431][pr-431-url]   | ✅     |
| Kinyarwanda (rw)       | [#1489][pr-1489-url] | ✅     |
| Korean (ko)            | [#1306][pr-1306-url] | ✅     |
| Mongolian (mn)         | [#1224][pr-1224-url] | ✅     |
| Norwegian (nb)         | [#439][pr-439-url]   | ✅     |
| Norwegian Nynorsk (nn) | [#1512][pr-1512-url] | ✅     |
| Polish (pl)            | [#584][pr-584-url]   | ✅     |
| Portuguese (pt)        | [#509][pr-509-url]   | ✅     |
| Romanian (ro)          | [#472][pr-472-url]   | ✅     |
| Russian (ru)           | [#434][pr-434-url]   | ✅     |
| Slovak (sk)            | [#1334][pr-1334-url] | ✅     |
| Slovenian (sl)         | [#422][pr-422-url]   | ✅     |
| Spanish (es)           | [#581][pr-581-url]   | ✅     |
| Swedish (sv)           | [#606][pr-606-url]   | ✅     |
| Turkish (tr)           | [#549][pr-549-url]   | ✅     |
| Ukrainian (uk)         | [#423][pr-423-url]   | ✅     |
| Uzbek (uz)             | [#1452][pr-1452-url] | ✅     |
| Vietnamese (vi)        | [#951][pr-951-url]   | ✅     |

When migrating from the deprecated Korean alias `kr`, import `@valibot/i18n/ko` and use `ko` as the `lang` value.

[pr-397-url]: https://github.com/open-circle/valibot/pull/397
[pr-418-url]: https://github.com/open-circle/valibot/pull/418
[pr-419-url]: https://github.com/open-circle/valibot/pull/419
[pr-422-url]: https://github.com/open-circle/valibot/pull/422
[pr-423-url]: https://github.com/open-circle/valibot/pull/423
[pr-427-url]: https://github.com/open-circle/valibot/pull/427
[pr-431-url]: https://github.com/open-circle/valibot/pull/431
[pr-434-url]: https://github.com/open-circle/valibot/pull/434
[pr-438-url]: https://github.com/open-circle/valibot/pull/438
[pr-439-url]: https://github.com/open-circle/valibot/pull/439
[pr-472-url]: https://github.com/open-circle/valibot/pull/472
[pr-509-url]: https://github.com/open-circle/valibot/pull/509
[pr-527-url]: https://github.com/open-circle/valibot/pull/527
[pr-549-url]: https://github.com/open-circle/valibot/pull/549
[pr-560-url]: https://github.com/open-circle/valibot/pull/560
[pr-581-url]: https://github.com/open-circle/valibot/pull/581
[pr-584-url]: https://github.com/open-circle/valibot/pull/584
[pr-605-url]: https://github.com/open-circle/valibot/pull/605
[pr-606-url]: https://github.com/open-circle/valibot/pull/606
[pr-652-url]: https://github.com/open-circle/valibot/pull/652
[pr-683-url]: https://github.com/open-circle/valibot/pull/683
[pr-838-url]: https://github.com/open-circle/valibot/pull/838
[pr-886-url]: https://github.com/open-circle/valibot/pull/886
[pr-951-url]: https://github.com/open-circle/valibot/pull/951
[pr-1224-url]: https://github.com/open-circle/valibot/pull/1224
[pr-1306-url]: https://github.com/open-circle/valibot/pull/1306
[pr-1311-url]: https://github.com/open-circle/valibot/pull/1311
[pr-1318-url]: https://github.com/open-circle/valibot/pull/1318
[pr-1334-url]: https://github.com/open-circle/valibot/pull/1334
[pr-1409-url]: https://github.com/open-circle/valibot/pull/1409
[pr-1452-url]: https://github.com/open-circle/valibot/pull/1452
[pr-1489-url]: https://github.com/open-circle/valibot/pull/1489
[pr-1512-url]: https://github.com/open-circle/valibot/pull/1512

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

From `packages/i18n`, copy the [English template](./src/en.ts) to a file named after the language code. Replace `<code>` with the new language code:

```bash
cp src/en.ts 'src/<code>.ts'
```

### 2. Translate the messages

In the copy, change `export const lang = 'en'` to the new language code. Translate the text of each message, keeping the exported names and the `${issue.expected}` and `${issue.received}` placeholders wherever they appear. You can reorder the placeholders to suit the language. English uses the core-provided `issue.message` for schema errors; when adding a language, supply a localized `schema` formatter as in [src/ru.ts](./src/ru.ts).

For example, the template defines `minLength` as:

```ts
export const minLength: Message = (issue) =>
  `Invalid length: Expected ${issue.expected} but received ${issue.received}`;
```

The [Russian locale](./src/ru.ts) translates the same message as follows:

```ts
export const minLength: Message = (issue) =>
  `Неправильная длина: ожидалось ${issue.expected}, получено ${issue.received}`;
```

Calling `registerLocale` registers the schema message and the messages for actions available in the installed version of Valibot.

### 3. Make the language available

- In [src/all.ts](./src/all.ts), import the new module alongside the other languages and call `registerLocale` with it inside `registerAll()`. Follow the existing `ru` entry.
- In [package.json](./package.json), copy an existing language entry under `exports`. Use the key `"./<code>"`, set `import.types` to `"./dist/<code>.d.ts"` and `import.default` to `"./dist/<code>.js"`.
- In [deno.json](./deno.json), add `"./<code>": "./src/<code>.ts"` under `exports`.
- Add the language to the [current status table](#current-status).

### 4. Check the translation

Run `pnpm test` from `packages/i18n`. This builds the package, checks that each locale passed to `registerLocale` supplies the required messages, and tests registration across languages.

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

# Changelog

All notable changes to the library will be documented in this file.

## vX.X.X (Month DD, YYYY)

### Breaking changes

- Importing a locale now only loads its messages. Call `registerLocale(de)` after importing `* as de` from `@valibot/i18n/de`, or call `registerAll()` from `@valibot/i18n/all` to register every non-English locale.
- Replace per-message import paths such as `@valibot/i18n/de/minLength` with named imports such as `import { minLength } from '@valibot/i18n/de'`. Pass the message to the action or register it with `setSpecificMessage`.
- The package now supports ESM only.
- Remove the deprecated Korean locale alias `kr`. Use `ko` for imports and language selection.

### Compatibility

- Support Valibot `^1.5.0` and register messages for actions available in the installed version.

## v1.4.0 (December 04, 2026)

- Add translations for `partialCheckAsync`, `rawCheckAsync` and `rawTransformAsync` actions (pull request #1645)
- Add translations for `trimmed` and `nonTrimmed` actions (pull request #1761)
- Change Valibot peer dependency and generated JSR imports to v1.6.0
- Change `exports` of `package.json` to use a subpath pattern for each language to reduce its size and improve the module resolution time (pull request #1770)

## v1.3.0 (September 13, 2026)

- Add translations for `codePoints`, `maxCodePoints`, `minCodePoints`, `notCodePoints`, `ksuid` and `isoDateTimeSecond` actions
- Change Valibot peer dependency and generated JSR imports to v1.5.0
- Add Kinyarwanda (rw) translations (pull request #1489)
- Add Norwegian Nynorsk (nn) translations (pull request #1512)

## v1.2.0 (May 05, 2026)

- Add Uzbek (uz) translations (pull request #1452)
- Change Valibot peer dependency to `^1.4.0`

## v1.1.0 (March 17, 2026)

- Add Greek (el) translations (pull request #1311)
- Add Slovak (sk) translations (pull request #1334)
- Add Finnish (fi) translations (pull request #1318)
- Add Azerbaijani (az) translations (pull request #1409)
- Add Mongolian (mn) translations (pull request #1224)
- Add new and missing actions to translations (pull request #1306)
- Change Valibot peer dependency to `^1.3.0`
- Fix ISO 639-1 code for Korean (`ko`) (pull request #1306)

## v1.0.0 (March 19, 2025)

- Add new and missing actions to translations
- Add Farsi (fa) translations (pull request #838)
- Add Czech (cs) translations (pull request #886)
- Add Vietnamese (vi) translations (pull request #951)
- Change Romanian (ro) translations (pull request #1070)
- Change Valibot peer dependency to v1.0.0

## v0.17.0 (July 26, 2024)

- Add Indonesian (id) translations (pull request #683)

## v0.16.0 (June 19, 2024)

- Add Polish (pl) translations (pull request #584)
- Add Catalan (ca) translations (pull request #652)

## v0.15.0 (June 07, 2024)

- Migrate i18n library to Valibot v0.31.0
- Change peer dependency to `>=0.31.0 <1`

## v0.14.0 (June 07, 2024)

- Add Italian (it) translations (pull request #605)
- Add Swedish (sv) translations (pull request #606)

## v0.13.0 (May 18, 2024)

- Add Spanish (es) translations (pull request #581)

## v0.12.0 (May 11, 2024)

- Add Hungarian (hu) translations (pull request #560)

## v0.11.0 (April 30, 2024)

- Add Arabic (ar) translations (pull request #527)
- Add Turkish (tr) translations (pull request #549)

## v0.10.0 (April 09, 2024)

- Add Portuguese (pt) translations (pull request #509)

## v0.9.0 (March 09, 2024)

- Add Romanian (ro) translations (pull request #472)
- Remove translation for deprecated `equal` validation (issue #474)
- Change peer dependency to `>=0.30.0 <1`

## v0.8.0 (March 04, 2024)

- Change peer dependency to `>=0.29.0 <1` (pull request #468)

## v0.7.0 (February 19, 2024)

- Add Norwegian (nb) translations (pull request #439)

## v0.6.0 (February 16, 2024)

- Add Dutch (nl) translations (pull request #438)

## v0.5.0 (February 12, 2024)

- Add Russian (ru) translations (pull request #434)

## v0.4.0 (February 11, 2024)

- Add Japanese (ja) translations (pull request #431)
- Add Korean (kr) translations (pull request #429)

## v0.3.0 (February 09, 2024)

- Add Chinese (zh-CN) translations (pull request #419)
- Add Chinese (zh-TW) translations (pull request #427)
- Add Slovenian (sl) translations (pull request #422)

## v0.2.0 (February 06, 2024)

- Add French (fr) translations (pull request #418)
- Add Ukrainian (uk) translations (pull request #423)

## v0.1.0 (February 05, 2024)

- Initial release

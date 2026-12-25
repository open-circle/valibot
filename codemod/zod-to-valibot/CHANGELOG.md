# Changelog

All notable changes to the library will be documented in this file.

## vX.X.X (Month DD, YYYY)

- Fix conversion of quoted keys in `.pick()`, `.omit()`, `.partial()` and `.required()`, such as `.omit({ 'first-name': true })`

## v0.2.0 (December 04, 2026)

- Add support for converting the `.brand()` method to the `brand` action (pull request #1560)
- Change build target to ES2020 so distributed output stays compatible with environments that lack support for newer syntax (pull request #1455)
- Fix conversion of static method calls like `z.partial(Schema)` and `z.extend(Schema, {...})` (pull request #1506)
- Fix conversion of validation methods that follow the `.array()` method, such as `z.number().array().min(1)`, to use array actions like `minLength` (pull request #1768)

## v0.1.2 (December 07, 2025)

- Fix CLI usage to use scoped package name `@valibot/zod-to-valibot`

## v0.1.1 (December 06, 2025)

- Fix CLI `jscodeshift` resolution when installed via `npx`

## v0.1.0 (December 06, 2025)

- Initial release

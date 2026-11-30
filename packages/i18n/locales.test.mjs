import { registerLocale } from '@valibot/i18n';
import { registerAll } from '@valibot/i18n/all';
import * as de from '@valibot/i18n/de';
import * as en from '@valibot/i18n/en';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import * as v from 'valibot';

function assertRegisteredMessages(lang, messages) {
  for (const [name, message] of Object.entries(messages)) {
    assert.equal(typeof message, 'function');
    if (!v[name]) continue;
    assert.equal(v.getSpecificMessage(v[name], lang), message);
  }
}

test('named messages support local use and selective registration', () => {
  assert.equal(v.getSchemaMessage('de'), undefined);
  assert.equal(v.getSpecificMessage(v.minLength, 'de'), undefined);
  const schema = v.pipe(v.string(), v.minLength(8, de.minLength));
  const issue = v.safeParse(schema, 'x').issues[0];
  assert.equal(issue.message, de.minLength(issue));
  v.setSpecificMessage(v.minLength, de.minLength, 'de');
  assert.equal(v.getSpecificMessage(v.minLength, 'de'), de.minLength);
  assert.equal(v.getSchemaMessage('de'), undefined);
});

test('registerLocale works with local and global language selection', () => {
  registerLocale(de);
  const issue = v.safeParse(v.string(), 42, { lang: 'de' }).issues[0];
  assert.equal(issue.message, de.schema(issue));
  v.setGlobalConfig({ lang: 'de' });
  try {
    assert.throws(() => v.parse(v.string(), 42), { message: issue.message });
    const english = v.safeParse(v.string(), 42, { lang: 'en' }).issues[0];
    assert.equal(
      english.message,
      'Invalid type: Expected string but received 42'
    );
    const local = v.safeParse(v.string('custom'), 42).issues[0];
    assert.equal(local.message, 'custom');
    assert.equal(v.getSchemaMessage('ru'), undefined);
  } finally {
    v.deleteGlobalConfig();
  }
});

test('registerAll registers all non-English locales exposed by npm and JSR', async () => {
  const read = (name) =>
    JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
  const paths = Object.keys(read('./package.json').exports).sort();
  assert.deepEqual(Object.keys(read('./deno.json').exports).sort(), paths);
  registerAll();
  for (const path of paths.filter(
    (path) => path !== '.' && path !== './all' && path !== './en'
  )) {
    const locale = await import('@valibot/i18n' + path.slice(1));
    const { lang, schema, ...messages } = locale;
    assert.equal(lang, path.slice(2));
    assert.equal(v.getSchemaMessage(lang), schema);
    assertRegisteredMessages(lang, messages);
  }
});

test('English uses built-in messages until explicitly registered', () => {
  registerAll();
  const { lang, schema, ...messages } = en;
  assert.equal(lang, 'en');
  assert.equal(v.getSchemaMessage(lang), undefined);
  for (const name of Object.keys(messages)) {
    assert.equal(v.getSpecificMessage(v[name], lang), undefined);
  }
  const issue = v.safeParse(v.string(), 42, { lang }).issues[0];
  assert.equal(issue.message, 'Invalid type: Expected string but received 42');

  registerLocale(en);
  assert.equal(v.getSchemaMessage(lang), schema);
  assertRegisteredMessages(lang, messages);
});

test('CommonJS callers register messages on their own Valibot instance', async () => {
  const core = createRequire(import.meta.url)('valibot');
  const { registerLocale } = await import('@valibot/i18n');
  registerLocale(de, core);
  const schemaIssue = core.safeParse(core.string(), 42, { lang: 'de' })
    .issues[0];
  assert.equal(schemaIssue.message, de.schema(schemaIssue));
  const schema = core.pipe(core.string(), core.minLength(8));
  const issue = core.safeParse(schema, 'abc', { lang: 'de' }).issues[0];
  assert.equal(issue.message, de.minLength(issue));

  const ru = await import('@valibot/i18n/ru');
  const { registerAll } = await import('@valibot/i18n/all');
  registerAll(core);
  const russian = core.safeParse(schema, 'abc', { lang: 'ru' }).issues[0];
  assert.equal(russian.message, ru.minLength(russian));
});

// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { build } from 'tsdown';
import {
  type CompilerOptions,
  createCompilerHost,
  createProgram,
  createSourceFile,
  flattenDiagnosticMessageText,
  ModuleKind,
  ModuleResolutionKind,
  ScriptTarget,
} from 'typescript';
import { beforeAll, describe, expect, test } from 'vitest';

/**
 * The root directory of the library.
 */
const ROOT_DIR = fileURLToPath(new URL('../../', import.meta.url)).replaceAll(
  '\\',
  '/'
);

/**
 * The virtual directory of the bundled declaration file and the consumers.
 */
const VIRTUAL_DIR = `${ROOT_DIR}__declaration_test__/`;

/**
 * Consumer modules whose declaration emit has to serialize types of the
 * library. The generic parameters keep the internal conditional types of the
 * library deferred, so TypeScript has to print their structure.
 */
const CONSUMERS = {
  'object with generic entry': `
    export const parseObject = <T extends v.GenericSchema<string, string>>(
      schema: T,
      input: unknown
    ) => v.parse(v.object({ key: schema }), input);
  `,
  'optional entry in strict object': `
    export const parseStrictObject = <
      T extends v.GenericSchema<string, string>,
    >(
      schema: T,
      input: unknown
    ) =>
      v.parse(
        v.strictObject({ key: v.optional(v.strictObject({ nested: schema })) }),
        input
      );
  `,
  'readonly action in object entry': `
    export const parseReadonlyEntry = <
      T extends v.GenericSchema<string, string>,
    >(
      schema: T,
      input: unknown
    ) => v.parse(v.object({ key: v.pipe(schema, v.readonly()) }), input);
  `,
  'readonly action in record value': `
    export const parseReadonlyRecord = <
      T extends v.GenericSchema<string, string>,
    >(
      schema: T,
      input: unknown
    ) => v.parse(v.record(v.string(), v.pipe(schema, v.readonly())), input);
  `,
  'option of variant options': `
    export const getOption = <TKey extends string>(
      options: v.VariantOptions<TKey>
    ) => options[0];
  `,
  'option of variant options async': `
    export const getOptionAsync = <TKey extends string>(
      options: v.VariantOptionsAsync<TKey>
    ) => options[0];
  `,
};

/**
 * Compiler options of the consumer modules.
 */
const OPTIONS: CompilerOptions = {
  declaration: true,
  emitDeclarationOnly: true,
  lib: ['lib.esnext.d.ts', 'lib.dom.d.ts'],
  module: ModuleKind.ESNext,
  moduleResolution: ModuleResolutionKind.Bundler,
  noEmit: false,
  skipLibCheck: true,
  strict: true,
  target: ScriptTarget.ES2020,
};

/**
 * Bundles the declaration file of the library in memory, like the build of
 * the package does it.
 *
 * @returns The bundled declaration file.
 */
async function bundleDeclaration(): Promise<string> {
  let declaration = '';
  await build({
    config: false,
    cwd: ROOT_DIR,
    entry: ['./src/index.ts'],
    format: 'es',
    dts: { emitDtsOnly: true },
    clean: false,
    logLevel: 'silent',
    hooks: {
      'build:before': (context) => {
        context.buildOptions.write = false;
      },
    },
    plugins: [
      {
        name: 'capture-declaration',
        generateBundle(_options, bundle) {
          for (const file of Object.values(bundle)) {
            if (file.type === 'chunk' && file.fileName.endsWith('.d.mts')) {
              declaration = file.code;
            }
          }
        },
      },
    ],
  });
  return declaration;
}

/**
 * Compiles the consumer modules against the bundled declaration file of the
 * library and returns the diagnostics of each consumer.
 *
 * @param declaration The bundled declaration file.
 *
 * @returns The diagnostics by consumer name.
 */
function compileConsumers(declaration: string): Record<string, string[]> {
  const files = new Map([[`${VIRTUAL_DIR}index.d.mts`, declaration]]);
  const consumers = Object.entries(CONSUMERS).map(([name, code], index) => {
    const fileName = `${VIRTUAL_DIR}consumer${index}.ts`;
    files.set(fileName, `import * as v from './index.mjs';\n${code}`);
    return { name, fileName };
  });
  const host = createCompilerHost(OPTIONS);
  const { getSourceFile, fileExists, directoryExists } = host;
  host.getSourceFile = (fileName, languageVersion, ...args) => {
    const text = files.get(fileName);
    return text === undefined
      ? getSourceFile(fileName, languageVersion, ...args)
      : createSourceFile(fileName, text, languageVersion);
  };
  host.fileExists = (fileName) => files.has(fileName) || fileExists(fileName);
  host.directoryExists = (directoryName) =>
    `${directoryName}/` === VIRTUAL_DIR ||
    (directoryExists?.(directoryName) ?? true);
  const program = createProgram(
    consumers.map(({ fileName }) => fileName),
    OPTIONS,
    host
  );
  const results: Record<string, string[]> = {};
  for (const { name, fileName } of consumers) {
    const sourceFile = program.getSourceFile(fileName)!;
    const { diagnostics } = program.emit(
      sourceFile,
      () => undefined,
      undefined,
      true
    );
    results[name] = [
      ...program.getSemanticDiagnostics(sourceFile),
      ...diagnostics,
    ].map(
      (diagnostic) =>
        `TS${diagnostic.code}: ${flattenDiagnosticMessageText(diagnostic.messageText, ' ')}`
    );
  }
  return results;
}

describe('declaration emit of consumers', () => {
  let results: Record<string, string[]>;

  beforeAll(async () => {
    const declaration = await bundleDeclaration();
    expect(declaration).toContain('declare function object<');
    results = compileConsumers(declaration);
  }, 60_000);

  test.each(Object.keys(CONSUMERS))('%s', (name) => {
    expect(results[name]).toStrictEqual([]);
  });
});

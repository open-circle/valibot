import fs from 'node:fs';
import path from 'node:path';
import package_ from '../package.json';
import ar from '../src/ar';
import az from '../src/az';
import ca from '../src/ca';
import cs from '../src/cs';
import de from '../src/de';
import el from '../src/el';
import es from '../src/es';
import fa from '../src/fa';
import fi from '../src/fi';
import fr from '../src/fr';
import hu from '../src/hu';
import id from '../src/id';
import it from '../src/it';
import ja from '../src/ja';
import ko from '../src/ko';
import kr from '../src/kr';
import ky from '../src/ky';
import mn from '../src/mn';
import nb from '../src/nb';
import nl from '../src/nl';
import nn from '../src/nn';
import pl from '../src/pl';
import pt from '../src/pt';
import ro from '../src/ro';
import ru from '../src/ru';
import rw from '../src/rw';
import sk from '../src/sk';
import sl from '../src/sl';
import sv from '../src/sv';
import tr from '../src/tr';
import uk from '../src/uk';
import uz from '../src/uz';
import vi from '../src/vi';
import zhCN from '../src/zh-CN';
import zhTW from '../src/zh-TW';

// Create languages array
// Note: The language file `en` does not need to be added as the default
// messages of Valibot are already in English
const languages = [
  ar,
  az,
  ca,
  cs,
  de,
  el,
  es,
  fa,
  fi,
  fr,
  hu,
  id,
  it,
  ja,
  ko,
  kr,
  ky,
  mn,
  nb,
  nl,
  nn,
  pl,
  pt,
  ro,
  ru,
  rw,
  sk,
  sl,
  sv,
  tr,
  uk,
  uz,
  vi,
  zhCN,
  zhTW,
];

// Create root import variables
const rootModuleImports: string[] = [];
const rootCommonImports: string[] = ['"use strict";'];

// Create files array
const files: string[] = [
  'index.ts',
  'index.mjs',
  'index.cjs',
  'index.d.mts',
  'index.d.cts',
];

/**
 * Exports type.
 */
type Exports = Record<
  string,
  {
    import: {
      types: string;
      default: string;
    };
    require: {
      types: string;
      default: string;
    };
  }
>;

// Create exports object with index files
const exports: Exports = {
  '.': {
    import: {
      types: './index.d.mts',
      default: './index.mjs',
    },
    require: {
      types: './index.d.cts',
      default: './index.cjs',
    },
  },
};

// Clean root directory
for (const file of package_.files) {
  fs.rmSync(file, { recursive: true, force: true });
}

// Create language specific submodules
for (const language of languages) {
  // Create language directory
  fs.mkdirSync(language.code);

  // Add language to files
  files.push(language.code);

  // Add index files to exports
  exports[`./${language.code}`] = {
    import: {
      types: `./${language.code}/index.d.mts`,
      default: `./${language.code}/index.mjs`,
    },
    require: {
      types: `./${language.code}/index.d.cts`,
      default: `./${language.code}/index.cjs`,
    },
  };

  // Add subpath pattern for schema and specific message files to exports
  // Hint: A pattern is used instead of an entry for each file to keep the
  // package.json small, as its size affects the module resolution time
  exports[`./${language.code}/*`] = {
    import: {
      types: `./${language.code}/*.d.mts`,
      default: `./${language.code}/*.mjs`,
    },
    require: {
      types: `./${language.code}/*.d.cts`,
      default: `./${language.code}/*.cjs`,
    },
  };

  // Add index imports to root index files
  rootModuleImports.push(`import "@valibot/i18n/${language.code}";`);
  rootCommonImports.push(
    `var import_${language.code} = require("@valibot/i18n/${language.code}");`
  );

  // Create language import variables
  const languageModuleImports: string[] = [];
  const languageCommonImports: string[] = ['"use strict";'];

  // Add schema import to language index file
  languageModuleImports.push(`import "@valibot/i18n/${language.code}/schema";`);
  languageCommonImports.push(
    `var import_schema = require("@valibot/i18n/${language.code}/schema");`
  );

  // Write schema.mjs file
  fs.writeFileSync(
    path.join(language.code, 'schema.mjs'),
    `
import { setSchemaMessage } from "valibot";
setSchemaMessage(
  ${language.schema.toString()},
  "${language.code}"
);
    `.trim()
  );

  // Write schema.cjs file
  fs.writeFileSync(
    path.join(language.code, 'schema.cjs'),
    `
"use strict";
var import_valibot = require("valibot");
(0, import_valibot.setSchemaMessage)(
  ${language.schema.toString()},
  "${language.code}"
);
    `.trim()
  );

  // Write schema.d.mts file
  fs.writeFileSync(path.join(language.code, 'schema.d.mts'), 'export { }');

  // Write schema.d.cts file
  fs.writeFileSync(path.join(language.code, 'schema.d.cts'), 'export { }');

  // Create submodules for specific messages
  for (const [reference, message] of Object.entries(language.specific)) {
    // Add import to language index file
    languageModuleImports.push(
      `import "@valibot/i18n/${language.code}/${reference}";`
    );
    languageCommonImports.push(
      `var import_${reference} = require("@valibot/i18n/${language.code}/${reference}");`
    );

    // Valibot 1.6.0 satisfies the peer dependency but lacks rfcTime.
    // A named import would prevent the whole language from loading.
    const optional = reference === 'rfcTime';
    const moduleImport = optional
      ? `import * as v from "valibot";
const { setSpecificMessage, rfcTime } = v;`
      : `import { setSpecificMessage, ${reference} } from "valibot";`;

    // Write ${reference}.mjs file
    fs.writeFileSync(
      path.join(language.code, `${reference}.mjs`),
      `
${moduleImport}
${optional ? 'if (rfcTime) ' : ''}setSpecificMessage(
  ${reference},
  ${message.toString()},
  "${language.code}"
);
    `.trim()
    );

    // Write ${reference}.cjs file
    fs.writeFileSync(
      path.join(language.code, `${reference}.cjs`),
      `
"use strict";
var import_valibot = require("valibot");
${optional ? 'if (import_valibot.rfcTime) ' : ''}(0, import_valibot.setSpecificMessage)(
  import_valibot.${reference},
  ${message.toString()},
  "${language.code}"
);
    `.trim()
    );

    // Write ${reference}.d.mts file
    fs.writeFileSync(
      path.join(language.code, `${reference}.d.mts`),
      'export { }'
    );

    // Write ${reference}.d.cts file
    fs.writeFileSync(
      path.join(language.code, `${reference}.d.cts`),
      'export { }'
    );
  }

  // Write language index.mjs file
  fs.writeFileSync(
    path.join(language.code, 'index.mjs'),
    languageModuleImports.join('\n')
  );

  // Write language index.cjs file
  fs.writeFileSync(
    path.join(language.code, 'index.cjs'),
    languageCommonImports.join('\n')
  );

  // Write language index.d.mts file
  fs.writeFileSync(path.join(language.code, 'index.d.mts'), 'export { }');

  // Write language index.d.cts file
  fs.writeFileSync(path.join(language.code, 'index.d.cts'), 'export { }');
}

// Write root index.mjs file
fs.writeFileSync('index.mjs', rootModuleImports.join('\n'));

// Write root index.cjs file
fs.writeFileSync('index.cjs', rootCommonImports.join('\n'));

// Write root index.d.mts file
fs.writeFileSync('index.d.mts', 'export { }');

// Write root index.d.cts file
fs.writeFileSync('index.d.cts', 'export { }');

// Write root package.json file
fs.writeFileSync(
  'package.json',
  JSON.stringify({ ...package_, files, exports }, null, 2)
);

// Write root .gitignore file
fs.writeFileSync('.gitignore', files.join('\n'));

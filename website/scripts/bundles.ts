import fs from 'node:fs';
import path from 'node:path';

// The playground's sandboxed iframe imports these cross-origin, so they are
// served from a fixed path that has a CORS header (see hamur.config.ts)
const outDir = path.join('public', 'bundles');
fs.mkdirSync(outDir, { recursive: true });
fs.copyFileSync(
  path.join('..', 'library', 'dist', 'index.min.mjs'),
  path.join(outDir, 'valibot.min.mjs')
);
fs.copyFileSync(
  path.join('..', 'packages', 'to-json-schema', 'dist', 'index.min.mjs'),
  path.join(outDir, 'to-json-schema.min.mjs')
);

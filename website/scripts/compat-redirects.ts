/**
 * Workaround for hamur 0.0.5: with `trailingSlash: 'always'` the cloudflare
 * preset adds `/guides /guides/ 308` after the redirects file's own `/guides`
 * line, and Cloudflare refuses a `_redirects` file with two rules for one
 * path. This keeps the first rule of each path, the redirects file's.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../.output/public/_redirects', import.meta.url);
const seen = new Set<string>();
const lines = readFileSync(file, 'utf8')
  .split('\n')
  .filter((line) => {
    const from = line.trim().split(/\s+/)[0];
    if (!from || from.startsWith('#')) return true;
    if (seen.has(from)) return false;
    seen.add(from);
    return true;
  });
writeFileSync(file, lines.join('\n'));

// Read the upstream glyph entrance in a lightweight VM. Python composites the
// resulting offsets and masks into each shot's independently placed type pass.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createContext, runInContext } from 'node:vm';

const source = process.argv[2];
const context = createContext({ window: {} });
for (const file of ['01_util.js', '05_anim.js', '05b_registry.js', '11p_enter.js']) {
  if (file === '11p_enter.js') runInContext('J.ENTER_ORDER = Object.keys(J.ENTER)', context);
  runInContext(readFileSync(join(source, 'src', file), 'utf8'), context, { filename: file });
}
const { J } = context.window;
const lengths = [...new Set(process.argv.slice(3).map(Number))];
const result = {};
for (const n of lengths) {
  result[n] = Array.from({ length: 121 }, (_, sample) => {
    const item = { text: '字'.repeat(n), sx: 1, sy: 1 };
    J.ENTER.riseMask.apply({}, item, sample / 120);
    return Array.from({ length: n }, (_, index) => item.charFns[0](index, { w: 1, h: 1 }, n));
  });
}
console.log(JSON.stringify(result));

// The words that Blockly itself reads out to a screen reader or shows in a menu, in English and Portuguese: writes src/blokwoorden.js.
//   npm pack blockly@13.5.1, unpack, then: node tools/make_blokwoorden.mjs FOLDER/package/msg
// Dutch is already in src/vendor-blockly.js. The words of blocks that Wiebelwoud does not use are left out.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const dir = path.resolve(process.argv[2]), lees = createRequire(import.meta.url), en = lees(path.join(dir, 'en.js')), pt = lees(path.join(dir, 'pt-br.js'));
const mag = k => !/^(LOGIC|MATH|TEXT|LISTS|LOOPS|CONTROLS|COLOUR|PROCEDURES|VARIABLES?|IOS|NEW|RENAME|DELETE_VARIABLE|CANNOT|CHANGE_VALUE|FIELD_BITMAP|FIELD_COLOUR|FIELD_MULTI|INPUT_LABEL_(LISTS|MATH|TEXT)|TODAY|WORKSPACE_COMMENT)/.test(k) && !/BACKPACK|HELPURL/.test(k);
const kies = (a, b) => Object.fromEntries(Object.keys(a).filter(k => mag(k) && (!b || a[k] !== b[k])).map(k => [k, a[k]]));
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../src/blokwoorden.js'), `// Words of Blockly itself (Apache-2.0, see THIRD_PARTY.md), made by tools/make_blokwoorden.mjs. pt has only what differs from en\nconst BLOKWOORD = {\n  en: ${JSON.stringify(kies(en))},\n  pt: ${JSON.stringify(kies(pt, en))}\n};\n`);

// The game as one folder to upload: index.html, a single main.js with every script joined in its load order, the pictures,
// and the notices of the open-source code that is in that script.
// Run: node rosebud/tools/one-file.mjs [folder]   (default: rosebud/dist)
// For itch.io, zip what is in that folder: index.html is at its root. Also for hosts and tools that take one script only.
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';
import vm from 'vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), out = resolve(process.argv[2] || join(root, 'dist'));
if (out === root) { console.error('That is the folder of the source itself: its main.js would be overwritten. Name another folder.'); process.exit(1); }

const html = readFileSync(join(root, 'index.html'), 'utf8'), tag = /[ \t]*<script src="\.\/([^"]+)" defer><\/script>\r?\n/g;
const files = [...html.matchAll(tag)].map(m => m[1]);
if (!files.length) { console.error('index.html lists no scripts.'); process.exit(1); }

const code = files.map(f => `// ── ${f} ${'─'.repeat(Math.max(4, 96 - f.length))}\n${readFileSync(join(root, f), 'utf8').trimEnd()}\n`).join('\n');
try { new vm.Script(code, { filename: 'main.js' }); } catch (e) { console.error(`The joined script does not parse: ${e.message}`); process.exit(1); }   // a name declared in two files shows up here

let first = true;
const page = html.replace(tag, () => { if (!first) return ''; first = false; return '  <script src="./main.js" defer></script>\n'; });

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), page);
writeFileSync(join(out, 'main.js'), code);
for (const folder of ['assets', '__rosebud']) if (existsSync(join(root, folder))) cpSync(join(root, folder), join(out, folder), { recursive: true });
cpSync(join(root, 'THIRD_PARTY_NOTICES.md'), join(out, 'THIRD_PARTY_NOTICES.md'));          // the joined script holds code under the MIT licence: its notices travel with every copy
console.log(`${files.length} scripts joined into ${join(out, 'main.js')} (${Math.round(code.length / 1024)} KB, ${code.split('\n').length} lines)`);

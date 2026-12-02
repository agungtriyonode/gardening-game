// RAINROOT repo checker (Node 22, stdlib only): run `node check.mjs`.
// 1. No network strings anywhere in game/ (including comments).
// 2. No Math.random / Date.now / performance.now in game/sim/ (determinism).
// 3. No duplicate top-level function/const/let names across game/**/*.js
//    (classic scripts share one global scope; a duplicate silently overwrites).
// 4. Size caps: index.html <= 1 MiB, game/ <= 48 MiB and <= 993 entries.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('.', import.meta.url).pathname;
const gameDir = join(root, 'game');
let failures = 0;

function fail(msg) {
  failures += 1;
  console.log('FAIL: ' + msg);
}

function walk(dir, out) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.isFile()) out.push(p);
  }
  return out;
}

const files = walk(gameDir, []);
const jsFiles = files.filter((f) => f.endsWith('.js'));

// 1. Network strings.
const netRe = /https?:\/\//;
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  if (netRe.test(text)) fail('network string in ' + f.replace(root, ''));
}

// 2. Banned nondeterminism in sim/.
const bannedRe = /Math\.random|Date\.now|performance\.now/;
for (const f of jsFiles) {
  if (!f.includes('/sim/')) continue;
  const text = readFileSync(f, 'utf8');
  const m = text.match(bannedRe);
  if (m) fail('banned ' + m[0] + ' in ' + f.replace(root, ''));
}

// 3. Duplicate top-level declarations (column 0 only; indented = nested).
const seen = new Map();
const declRe = /^(?:function\s+([A-Za-z_$][\w$]*)|const\s+([A-Za-z_$][\w$]*)|let\s+([A-Za-z_$][\w$]*))/gm;
for (const f of jsFiles) {
  const text = readFileSync(f, 'utf8');
  let m;
  while ((m = declRe.exec(text)) !== null) {
    const name = m[1] || m[2] || m[3];
    if (seen.has(name)) fail('duplicate top-level ' + name + ' in ' + f.replace(root, '') + ' (first in ' + seen.get(name) + ')');
    else seen.set(name, f.replace(root, ''));
  }
}

// 4. Size caps.
const indexStat = statSync(join(gameDir, 'index.html'));
if (indexStat.size > 1048576) fail('index.html is ' + indexStat.size + ' bytes (max 1048576)');
let total = 0;
for (const f of files) total += statSync(f).size;
if (total > 50331648) fail('game/ is ' + total + ' bytes (max 50331648)');
if (files.length > 993) fail('game/ has ' + files.length + ' entries (max 993)');

console.log('checked ' + files.length + ' files in game/ (' + total + ' bytes), ' + seen.size + ' top-level declarations');
if (failures === 0) console.log('CHECK OK');
else console.log('CHECK FAILED: ' + failures + ' failure(s)');
process.exitCode = failures === 0 ? 0 : 1;

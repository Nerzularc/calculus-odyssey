// Memastikan setiap `import { x } from './...'` di src/ benar-benar diekspor modul tujuannya.
// Tes mesin tidak memuat halaman, jadi ekspor yang hilang baru ketahuan di peramban tanpa tes ini.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p); } })(root);

function exportsOf(file) {
  const s = fs.readFileSync(file, 'utf8');
  const out = new Set();
  for (const m of s.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/g)) out.add(m[1]);
  for (const m of s.matchAll(/export\s*\{([^}]*)\}/g)) m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop()).filter(Boolean).forEach((x) => out.add(x));
  if (/export\s+default/.test(s)) out.add('default');
  return out;
}

test('every named relative import resolves to a real export', () => {
  const problems = [];
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/import\s*\{([^}]*)\}\s*from\s*'(\.[^']+)'/g)) {
      const target = path.resolve(path.dirname(f), m[2]);
      if (!fs.existsSync(target)) { problems.push(`${path.relative(root, f)}: missing ${m[2]}`); continue; }
      const ex = exportsOf(target);
      for (const name of m[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
        if (!ex.has(name)) problems.push(`${path.relative(root, f)}: ${m[2]} has no export ${name}`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

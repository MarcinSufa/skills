import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.SKILLS_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..');
const skills = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const DASHES = new RegExp('[\\u2013\\u2014]');
const EXTERNAL = new Set(['git', 'claude', 'codex', 'node', 'npm', 'npx', 'gh', 'grep', 'curl', 'gemini', 'grok', 'cursor-agent']);
const TEXT = new Set(['.md', '.mjs', '.js', '.cjs', '.json', '.jsonl', '.sh', '.yml', '.yaml', '.html', '.txt', '.ps1']);

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const files = walk(ROOT).filter((f) => TEXT.has(extname(f)));
const mdFiles = files.filter((f) => f.endsWith('.md'));

function frontmatter(skill) {
  const src = readFileSync(join(ROOT, 'skills', skill, 'SKILL.md'), 'utf8');
  const m = /^---\n([\s\S]*?)\n---/.exec(src);
  if (!m) return {};
  const field = (k) => {
    const v = new RegExp(`^${k}: (.*)$`, 'm').exec(m[1])?.[1];
    return v === undefined ? undefined : v.replace(/^(["'])([\s\S]*)\1$/, '$2');
  };
  return { name: field('name'), description: field('description') };
}

test('every skill name in SKILL.md matches its folder', () => {
  const bad = skills.filter((s) => frontmatter(s).name !== s).map((s) => `${s}: name=${frontmatter(s).name}`);
  assert.deepEqual(bad, []);
});

test('every skill description is present and at most 1024 characters', () => {
  const bad = skills.map((s) => [s, frontmatter(s).description]).filter(([, d]) => !d || d.length > 1024).map(([s, d]) => `${s}: ${d ? d.length : 'missing'}`);
  assert.deepEqual(bad, []);
});

test('every relative markdown link resolves', () => {
  const bad = [];
  for (const f of mdFiles) {
    const src = readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    for (const m of src.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = m[1];
      if (/^(https?:|mailto:|#|<)/.test(target)) continue;
      const path = decodeURIComponent(target.split('#')[0]);
      if (!path) continue;
      if (!existsSync(join(dirname(f), path))) bad.push(`${relative(ROOT, f)} -> ${target}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('every --flag named next to a skill script exists in that script', () => {
  const bad = [];
  for (const s of skills) {
    const dir = join(ROOT, 'skills', s, 'scripts');
    if (!existsSync(dir) || !statSync(dir).isDirectory()) continue;
    const scripts = readdirSync(dir).filter((n) => n.endsWith('.mjs') && !n.endsWith('.test.mjs'));
    for (const doc of ['SKILL.md', 'README.md']) {
      const p = join(ROOT, 'skills', s, doc);
      if (!existsSync(p)) continue;
      for (const block of readFileSync(p, 'utf8').split(/\n\s*\n/)) {
        const named = scripts.filter((n) => block.includes(n));
        if (!named.length) continue;
        const srcOf = (n) => readFileSync(join(dir, n), 'utf8');
        const has = (n, flag) => new RegExp(`['"\`.-]${flag}\\b|\\b${flag}:`).test(srcOf(n));
        for (const raw of [...block.matchAll(/`([^`\n]+)`/g)].map((m) => m[1])) {
          const span = raw.replace(/\$\([^)]*\)/g, '');
          const words = span.trim().split(/\s+/);
          let owners = EXTERNAL.has(words[0]) || words[0].startsWith('--') ? [] : named;
          for (const w of words) {
            const own = scripts.find((n) => w.endsWith(n));
            if (own) { owners = [own]; continue; }
            if (EXTERNAL.has(w)) { owners = []; continue; }
            const fm = /^--([a-z][a-z0-9-]*)/.exec(w);
            if (fm && owners.length && !owners.some((n) => has(n, fm[1]))) bad.push(`${s}/${doc}: --${fm[1]} not in ${owners.join(' or ')}`);
          }
        }
      }
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('no en dash or em dash in any text file', () => {
  const bad = files.filter((f) => DASHES.test(readFileSync(f, 'utf8'))).map((f) => relative(ROOT, f));
  assert.deepEqual(bad, []);
});

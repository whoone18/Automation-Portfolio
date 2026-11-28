#!/usr/bin/env node
// Scans a folder for secrets, real-looking PII, pinned data and non-placeholder IDs.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname, basename } from 'node:path';

const root = process.argv[2] || '.';
const SKIP = new Set(['node_modules', '.git']);
const SELF = 'sanitize-check.mjs';
const findings = [];

const rules = [
  { name: 'Anthropic API key', re: /sk-ant-[A-Za-z0-9_-]{10,}/g },
  { name: 'Generic secret/token', re: /(api[_-]?key|secret|token|password)["']?\s*[:=]\s*["'][A-Za-z0-9_\-]{16,}["']/gi },
  { name: 'Bearer token', re: /Bearer\s+[A-Za-z0-9._\-]{20,}/g },
  { name: 'Slack webhook', re: /hooks\.slack\.com\/services\/[A-Za-z0-9/]+/g },
  { name: 'Non-example email', re: /[A-Za-z0-9._%+-]+@(?!example\.(com|org|net))[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
  { name: 'Phone-like number', re: /\+?\d{1,2}[\s.-]?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/g },
];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || name === SELF) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else scan(p);
  }
}

function scan(file) {
  if (!['.json', '.md', '.txt', '.mjs', '.js', ''].includes(extname(file))) return;
  const text = readFileSync(file, 'utf8');
  for (const r of rules) {
    for (const m of text.matchAll(r.re)) findings.push(`${file}: ${r.name}: ${m[0].slice(0, 60)}`);
  }
  if (basename(file).endsWith('.json')) {
    let j;
    try { j = JSON.parse(text); } catch { findings.push(`${file}: invalid JSON`); return; }
    if (j.pinData && Object.keys(j.pinData).length) findings.push(`${file}: non-empty pinData`);
    for (const n of j.nodes || []) {
      if (n.webhookId && !n.webhookId.startsWith('YOUR_')) findings.push(`${file}: real webhookId on "${n.name}"`);
      for (const c of Object.values(n.credentials || {})) {
        if (!String(c.id).startsWith('YOUR_')) findings.push(`${file}: real credential id on "${n.name}"`);
      }
      const url = n.parameters?.url;
      if (typeof url === 'string' && /^=?https?:\/\//.test(url) && !/(example\.com|api\.anthropic\.com)/.test(url)) {
        findings.push(`${file}: non-placeholder URL on "${n.name}": ${url}`);
      }
    }
  }
}

walk(root);
if (findings.length) {
  console.error(`FAILED: ${findings.length} issue(s)\n` + findings.map(f => ' - ' + f).join('\n'));
  process.exit(1);
}
console.log('OK: no sanitization issues found.');

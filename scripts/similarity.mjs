#!/usr/bin/env node
// Sibling-similarity and thin-content gate. Zero dependencies.
// Threshold: mean 5-word shingle Jaccard > 0.40, main text < 300 words, or
// fewer than 40% page-specific shingles => template FAILS.
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const MAX_SIMILARITY = 0.40;
const MIN_WORDS = 300;
const MIN_SPECIFIC = 0.40;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (full.endsWith('.html')) out.push(full);
  }
  return out;
}

function mainText(html) {
  const match = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const text = (match ? match[1] : html)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;|&#\d+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text;
}

function templateOf(rel) {
  if (/^en\/games\/[^/]+\/index\.html$/.test(rel)) return 'game';
  if (/^en\/benchmarks\/gpu\/[^/]+\/index\.html$/.test(rel)) return 'gpu';
  if (/^en\/benchmarks\/cpu\/[^/]+\/index\.html$/.test(rel)) return 'cpu';
  if (/^en\/blog\/[^/]+\/index\.html$/.test(rel)) return 'blog';
  if (/^en\/answers\/[^/]+\/index\.html$/.test(rel)) return 'answer';
  return null;
}

function shingles(text, ownName) {
  const masked = text.replace(/\d/g, '#').replaceAll(ownName.toLowerCase(), 'name');
  const words = masked.split(/\s+/).filter(Boolean);
  const set = new Set();
  for (let i = 0; i + 5 <= words.length; i++) set.add(words.slice(i, i + 5).join(' '));
  return set;
}

let seed = 20261129;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

const groups = new Map();
for (const file of walk(DIST)) {
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  const template = templateOf(rel);
  if (!template) continue;
  const html = fs.readFileSync(file, 'utf8');
  const text = mainText(html);
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1].replace(/<[^>]+>/g, '') || '';
  if (!groups.has(template)) groups.set(template, []);
  groups.get(template).push({ rel, text, shingles: shingles(text, h1) });
}

// The gate applies to generated answer pages. Existing hand-written templates are
// reported with --all for information only; auto-noindexing all 531 detail pages
// would undo Phase 3's deliberate English-detail indexing policy.
const reportAll = process.argv.includes('--all');
const gated = reportAll ? [...groups.keys()] : ['answer'];
const failures = [];
console.log('Template similarity report (5-word shingles, digits + own name masked):');
if (!reportAll && !groups.has('answer')) console.log('  answer pages=0  PASS (no generated pages yet)');
for (const [template, pages] of [...groups].filter(([name]) => gated.includes(name)).sort()) {
  const words = pages.map(p => p.text.split(/\s+/).filter(Boolean).length);
  const sample = [...pages];
  for (let i = sample.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [sample[i], sample[j]] = [sample[j], sample[i]];
  }
  const picked = sample.slice(0, 40);
  let total = 0;
  let pairs = 0;
  for (let i = 0; i < picked.length; i++) {
    for (let j = i + 1; j < picked.length; j++) {
      let shared = 0;
      for (const shingle of picked[i].shingles) if (picked[j].shingles.has(shingle)) shared++;
      const union = picked[i].shingles.size + picked[j].shingles.size - shared;
      total += union ? shared / union : 1;
      pairs++;
    }
  }
  const similarity = pairs ? total / pairs : 0;
  const thin = words.filter(count => count < MIN_WORDS).length;
  // Page-specific computed content: sentences that carry a data-derived value
  // (FPS, score, GB, id, year) rather than only shared template prose.
  const generic = pages.filter(p => {
    const sentences = p.text.split(/(?<=[.!?])\s+/).filter(Boolean);
    let specificWords = 0;
    let totalWords = 0;
    for (const sentence of sentences) {
      const count = sentence.split(/\s+/).filter(Boolean).length;
      totalWords += count;
      if (/\d/.test(sentence) && /(fps|score|gb|year|id|data|vram|ram)/i.test(sentence)) specificWords += count;
    }
    return totalWords === 0 || specificWords / totalWords < MIN_SPECIFIC;
  }).length;
  const ok = similarity <= MAX_SIMILARITY && thin === 0 && generic === 0;
  console.log(`  ${template.padEnd(6)} pages=${String(pages.length).padStart(4)} words min/med=${Math.min(...words)}/${words.sort((a, b) => a - b)[Math.floor(words.length / 2)]} similarity=${similarity.toFixed(3)} thin=${thin} generic=${generic} ${ok ? 'PASS' : 'FAIL'}`);
  if (!ok) failures.push(template);
}

if (failures.length) {
  console.log(`similarity gate: FAIL (${failures.join(', ')})`);
  process.exit(1);
}
console.log('similarity gate: PASS');

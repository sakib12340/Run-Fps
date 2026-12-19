#!/usr/bin/env node
// Zero-dependency audit of the built static site. Run after `npm run build`.
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.join(process.cwd(), 'dist');
const ORIGIN = 'https://runfps.com';
const STRICT = process.argv.includes('--strict');
const STRICT_SOURCES = new Set(['a', 'c', 'd', 'e', 'f', 'g', 'h']);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const LOCALES = ['en', 'de', 'fr', 'es', 'pt'];

const errors = [];
const warnings = [];
const error = (source, message) => errors.push({ source, message });
const warn = (message) => warnings.push(message);

if (!fs.existsSync(DIST)) {
  console.error('No dist/ directory — run `npm run build` first.');
  process.exit(2);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile() && full.endsWith('.html')) out.push(full);
  }
  return out;
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
  return m ? (m[1] ?? m[2]) : null;
}

function stripMarkup(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;|&#\d+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function urlRel(url) {
  try {
    const u = new URL(url, ORIGIN);
    if (u.origin !== ORIGIN) return null;
    return decodeURIComponent(u.pathname).replace(/^\/+/, '');
  } catch {
    return null;
  }
}

function builtPage(rel) {
  if (!rel) return false;
  const target = path.join(DIST, rel);
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  return fs.existsSync(path.join(target, 'index.html'));
}

function relUrl(rel) {
  if (rel === 'index.html') return `${ORIGIN}/`;
  return `${ORIGIN}/${rel.replace(/\/index\.html$/, '/')}`;
}

function jsonLdTypes(block) {
  try {
    const data = JSON.parse(block);
    const nodes = Array.isArray(data) ? data : (Array.isArray(data['@graph']) ? data['@graph'] : [data]);
    return nodes.flatMap((node) => {
      if (!node || !node['@type']) return [];
      return Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
    });
  } catch {
    return null;
  }
}

function templateOf(rel) {
  if (/^en\/games\/[^/]+\/index\.html$/.test(rel)) return 'game';
  if (/^en\/benchmarks\/gpu\/[^/]+\/index\.html$/.test(rel)) return 'gpu';
  if (/^en\/benchmarks\/cpu\/[^/]+\/index\.html$/.test(rel)) return 'cpu';
  if (/^en\/blog\/[^/]+\/index\.html$/.test(rel)) return 'blog';
  if (/^en\/(calculator|optimizer|compare|bottleneck)\/index\.html$/.test(rel)) return 'tool';
  return null;
}

// ---------- parse every HTML page once ----------
const htmlFiles = walk(DIST);
const pages = [];
const ldTypeCounts = new Map();
const localeTitles = new Map();
const localeDescs = new Map();
const hosts = new Map();
const byCanonical = new Map();
const templatePages = new Map();

function noteHost(url, source) {
  if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) return;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return;
  }
  if (!parsed.hostname) return;
  const previous = hosts.get(parsed.hostname) || new Set();
  previous.add(source);
  hosts.set(parsed.hostname, previous);
}

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => m[1].trim());
  const h1s = html.match(/<h1\b[^>]*>/gi) || [];
  const canonicalTags = [...html.matchAll(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/gi)].map((m) => m[0]);
  const canonical = canonicalTags.length === 1 ? attr(canonicalTags[0], 'href') : null;

  // (a) single title / h1 / canonical; canonical absolute and trailing slash
  if (titles.length !== 1) error('a', `${rel}: ${titles.length} <title> elements`);
  if (h1s.length !== 1) error('a', `${rel}: ${h1s.length} <h1> elements`);
  if (canonicalTags.length !== 1) {
    error('a', `${rel}: ${canonicalTags.length} canonical links`);
  } else if (!canonical || !canonical.startsWith(`${ORIGIN}/`) || !new URL(canonical).pathname.endsWith('/')) {
    error('a', `${rel}: canonical is not an absolute ${ORIGIN}/ URL ending in /: ${canonical}`);
  }

  // (b) unique title + description per locale, description length warning
  const descTag = html.match(/<meta\b[^>]*\bname\s*=\s*["']description["'][^>]*>/i);
  const description = descTag ? (attr(descTag[0], 'content') || '') : '';
  const robotsTag = html.match(/<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/i);
  const noindex = robotsTag ? /\bnoindex\b/i.test(attr(robotsTag[0], 'content') || '') : false;
  const locale = canonical ? (new URL(canonical).pathname.split('/')[1] || 'root') : 'root';
  const localeKey = LOCALES.includes(locale) ? locale : 'root';
  const titleMap = localeTitles.get(localeKey) || new Map();
  titleMap.set(titles[0] || '', (titleMap.get(titles[0] || '') || 0) + 1);
  localeTitles.set(localeKey, titleMap);
  const descMap = localeDescs.get(localeKey) || new Map();
  descMap.set(description, (descMap.get(description) || 0) + 1);
  localeDescs.set(localeKey, descMap);
  if (!noindex && (description.length < 150 || description.length > 160)) {
    warn(`[b] ${rel}: description is ${description.length} chars (want 150-160)`);
  }

  // (c) JSON-LD parses; count @types
  for (const m of html.matchAll(/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const types = jsonLdTypes(m[1]);
    if (types === null) {
      error('c', `${rel}: invalid JSON-LD block`);
    } else {
      for (const type of types) ldTypeCounts.set(type, (ldTypeCounts.get(type) || 0) + 1);
    }
  }

  // (d) internal hrefs resolve to a built file; count non-slash-terminated page links
  for (const m of html.matchAll(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const href = m[1] ?? m[2];
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    const clean = href.split('#')[0].split('?')[0];
    if (!builtPage(urlRel(clean))) error('d', `${rel}: unresolved internal href ${href}`);
  }
  let nonSlashPageLinks = 0;
  for (const m of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attr(m[0], 'href');
    if (href && href.startsWith('/') && !href.startsWith('//') && !href.split(/[?#]/)[0].endsWith('/')) {
      nonSlashPageLinks++;
    }
  }

  // (e) hreflang alternates collected for the reciprocity pass
  const alternates = [...html.matchAll(/<link\b[^>]*\brel\s*=\s*["']alternate["'][^>]*>/gi)].map((m) => ({
    lang: attr(m[0], 'hreflang'),
    href: attr(m[0], 'href'),
  }));

  // (g) hosts used by script[src], link[href], img[src], iframe[src]
  for (const [tag, attribute, re] of [
    ['script', 'src', /<script\b[^>]*>/gi],
    ['link', 'href', /<link\b[^>]*>/gi],
    ['img', 'src', /<img\b[^>]*>/gi],
    ['iframe', 'src', /<iframe\b[^>]*>/gi],
  ]) {
    for (const m of html.matchAll(re)) {
      const value = attr(m[0], attribute);
      if (value) noteHost(value, tag);
    }
  }

  // (h) placeholder text and month-year literals in visible text
  const visible = stripMarkup(html);
  if (visible.includes('TODO(HI-')) error('h', `${rel}: TODO(HI- placeholder in visible text`);
  // Blog post titles legitimately contain month-year literals; cadence promises do not.
  if (!rel.includes('/blog/')) {
    for (const month of MONTHS) {
      if (new RegExp(`\\b${month}\\s+2026\\b`).test(visible)) {
        error('h', `${rel}: month-year literal "${month} 2026" in visible text`);
      }
    }
  }

  // (i) per-template main text
  const template = templateOf(rel);
  if (template) {
    if (!templatePages.has(template)) templatePages.set(template, []);
    templatePages.get(template).push(mainTextPair(html));
  }

  pages.push({
    rel,
    canonical,
    description,
    noindex,
    alternates,
    nonSlashPageLinks,
  });
  if (canonical) byCanonical.set(canonical, rel);
}

function mainTextPair(html) {
  const m = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  return m ? stripMarkup(m[1]) : '';
}

// (h) source strings must not hard-code a month-year cadence either
const translationsSource = path.join(process.cwd(), 'src/i18n/translations.js');
if (fs.existsSync(translationsSource)) {
  const source = fs.readFileSync(translationsSource, 'utf8');
  const cadencePattern = new RegExp(`(?:${MONTHS.join('|')}|janvier|f[eé]vrier|mars|avril|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[eé]cembre|Juli|August|September|Oktober|julio|agosto|septiembre|octubre|julho|agosto|setembro|outubro)[^'\\n]{0,8}2026`, 'i');
  if (cadencePattern.test(source)) error('h', 'src/i18n/translations.js: hard-coded month-year cadence string');
}

// (b) duplicate titles / descriptions
for (const [locale, map] of localeTitles) {
  for (const [title, count] of map) if (count > 1) error('b', `[${locale}] duplicate title (${count}x): ${title}`);
}
for (const [locale, map] of localeDescs) {
  for (const [desc, count] of map) if (count > 1) error('b', `[${locale}] duplicate description (${count}x): ${desc.slice(0, 70)}`);
}

// (e) hreflang reciprocity: the target must link back to this page's canonical,
// tagged with this page's own language. x-default is checked for existence only.
const byRel = new Map(pages.map((p) => [p.rel, p]));
for (const page of pages) {
  const ownLang = page.alternates.find((a) => a.href === page.canonical)?.lang;
  for (const alt of page.alternates) {
    if (!alt.href || !alt.href.startsWith(`${ORIGIN}/`)) {
      error('e', `${page.rel}: alternate href is not same-origin absolute: ${alt.href}`);
      continue;
    }
    const targetRel = byCanonical.get(alt.href);
    if (!targetRel) {
      error('e', `${page.rel}: alternate ${alt.href} is not a built page canonical`);
      continue;
    }
    if (!alt.lang || alt.lang === 'x-default') continue;
    const target = byRel.get(targetRel);
    if (!target || !target.alternates.some((a) => a.href === page.canonical && a.lang === ownLang)) {
      error('e', `${page.rel}: no reciprocal ${ownLang} alternate on ${targetRel}`);
    }
  }
}

// (f) sitemap coverage
const sitemapUrls = new Set();
for (const m of fs.readdirSync(DIST).filter((f) => /^sitemap.*\.xml$/.test(f))) {
  const xml = fs.readFileSync(path.join(DIST, m), 'utf8');
  for (const loc of xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)) sitemapUrls.add(loc[1].trim());
}
for (const url of sitemapUrls) {
  const rel = byCanonical.get(url);
  if (!rel) {
    // A sitemap index legitimately lists the child sitemap file, not a page.
    const fileRel = urlRel(url);
    if (!fileRel || !fs.existsSync(path.join(DIST, fileRel))) {
      error('f', `sitemap loc is not a built page or file: ${url}`);
    }
  } else if (byRel.get(rel)?.noindex) {
    error('f', `sitemap loc is noindex: ${url}`);
  }
}
const missingFromSitemap = pages.filter((p) => !p.noindex && p.canonical && !sitemapUrls.has(p.canonical)).map((p) => p.rel);
for (const rel of missingFromSitemap) warn(`[f] indexable page missing from sitemap: ${rel}`);

// (g) cross-origin hosts and worker artifacts
for (const [host, sources] of hosts) {
  if (host !== 'runfps.com') error('g', `cross-origin host ${host} (${[...sources].join(', ')})`);
}
for (const artifact of ['_worker.js', '_routes.json']) {
  if (fs.existsSync(path.join(DIST, artifact))) error('g', `worker artifact dist/${artifact}`);
}

// (i) median + deterministic 40-page shingle similarity
function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}
function shingles(text) {
  const words = text.replace(/\d/g, '#').split(/\s+/).filter(Boolean);
  const set = new Set();
  for (let i = 0; i + 5 <= words.length; i++) set.add(words.slice(i, i + 5).join(' '));
  return set;
}
let seed = 20261125;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

// ---------- report ----------
console.log(`RunFps dist audit${STRICT ? ' (strict)' : ''} — ${htmlFiles.length} HTML pages`);
console.log(`[a] structure: ${pages.filter((p) => p.nonSlashPageLinks).length} pages have non-slash-terminated internal page links`);
console.log(`[c] JSON-LD @types: ${[...ldTypeCounts.entries()].sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t}=${n}`).join(', ') || 'none'}`);
console.log(`[g] hosts: ${[...hosts.keys()].sort().join(', ') || 'none'}`);
console.log(`[f] sitemap: ${sitemapUrls.size} locs, ${missingFromSitemap.length} indexable pages missing`);

console.log('\nPer-template <main> word counts and 5-word shingle similarity (digits -> #):');
for (const [template, texts] of [...templatePages].sort((a, b) => a[0].localeCompare(b[0]))) {
  const counts = texts.map((t) => t.split(/\s+/).filter(Boolean).length);
  const sample = [...texts];
  for (let i = sample.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [sample[i], sample[j]] = [sample[j], sample[i]];
  }
  const picked = sample.slice(0, 40).map(shingles);
  let total = 0;
  let pairs = 0;
  for (let i = 0; i < picked.length; i++) {
    for (let j = i + 1; j < picked.length; j++) {
      let shared = 0;
      for (const shingle of picked[i]) if (picked[j].has(shingle)) shared++;
      const union = picked[i].size + picked[j].size - shared;
      total += union ? shared / union : 1;
      pairs++;
    }
  }
  const similarity = pairs ? (total / pairs).toFixed(3) : 'n/a';
  console.log(`  ${template.padEnd(5)} pages=${String(texts.length).padStart(4)}  words min/median/max = ${Math.min(...counts)}/${median(counts)}/${Math.max(...counts)}  similarity=${similarity}`);
}

const grouped = new Map();
for (const err of errors) {
  if (!grouped.has(err.source)) grouped.set(err.source, []);
  grouped.get(err.source).push(err.message);
}
console.log(`\nSummary: ${errors.length} error(s), ${warnings.length} warning(s)`);
for (const [source, messages] of [...grouped].sort()) {
  console.log(`  ERROR [${source}] ${messages.length}: ${messages.slice(0, 5).join(' | ')}${messages.length > 5 ? ' ...' : ''}`);
}
for (const message of warnings.slice(0, 10)) console.log(`  WARN ${message}`);
if (warnings.length > 10) console.log(`  WARN ... and ${warnings.length - 10} more`);

if (STRICT && [...grouped.keys()].some((source) => STRICT_SOURCES.has(source))) {
  console.log('STRICT: FAIL');
  process.exit(1);
}
console.log(STRICT ? 'STRICT: PASS' : 'Baseline recorded (default mode always exits 0).');

#!/usr/bin/env node
// Fail when a client-side innerHTML template interpolates an unescaped value.
import fs from 'node:fs';

// Line ranges of the HTML template literals that feed innerHTML in the 9 tool pages.
// Keep this in sync with the templates when they move.
const RANGES = {
  'src/pages/[locale]/optimizer.astro': [[159, 162], [217, 217], [268, 276]],
  'src/pages/[locale]/calculator.astro': [[351, 353], [416, 423], [619, 627], [646, 654], [667, 697], [711, 711], [786, 795]],
  'src/pages/[locale]/bottleneck.astro': [[154, 157], [207, 207]],
  'src/pages/[locale]/compare/index.astro': [[185, 186], [240, 273], [278, 291]],
  // These pages now render static cards and only toggle hidden; no innerHTML templates.
  'src/pages/[locale]/games/index.astro': [],
  'src/pages/[locale]/benchmarks/gpu/index.astro': [],
  'src/pages/[locale]/benchmarks/gpu/[slug].astro': [],
  'src/pages/[locale]/benchmarks/cpu/index.astro': [],
  'src/pages/[locale]/benchmarks/cpu/[slug].astro': [],
};

const violations = [];
for (const [file, ranges] of Object.entries(RANGES)) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  for (const [start, end] of ranges) {
    for (let i = start - 1; i < Math.min(end, lines.length); i++) {
      for (const m of lines[i].matchAll(/\$\{([^{}]+)\}/g)) {
        if (!m[1].startsWith('esc(')) {
          violations.push(`${file}:${i + 1}: unescaped ${m[0]}`);
        }
      }
    }
  }
}

if (violations.length) {
  console.log(`innerHTML escape lint: FAIL (${violations.length})`);
  for (const v of violations.slice(0, 20)) console.log('  ' + v);
  process.exit(1);
}
console.log('innerHTML escape lint: PASS');

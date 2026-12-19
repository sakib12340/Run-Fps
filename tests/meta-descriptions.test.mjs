import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { locales, t, tDescription } from '../src/i18n/translations.js';

const MIN = 150;
const MAX = 160;
const read = (file) => JSON.parse(fs.readFileSync(`src/data/${file}`, 'utf8'));
const games = read('games.json').games;
const gpus = read('gpus.json').gpus;
const cpus = read('cpus.json').cpus;

function assertDescription(text, label) {
  assert.ok(
    text.length >= MIN && text.length <= MAX,
    `${label}: description is ${text.length} chars (want ${MIN}-${MAX}): ${text}`
  );
}

test('static page meta descriptions are 150-160 characters in every locale', () => {
  const cases = [
    ['home', 'home.description', { games: games.length }],
    ['calculator', 'calculator.description', {}],
    ['optimizer', 'optimizer.description', {}],
    ['bottleneck', 'bottleneck.description', {}],
    ['compare', 'compare.description', {}],
    ['gpuIndex', 'benchmarks.gpu.description', { count: gpus.length }],
    ['cpuIndex', 'benchmarks.cpu.description', { count: cpus.length }],
    ['gamesIndex', 'games.index.description', { count: games.length }],
    ['about', 'about.description', {}],
    ['methodology', 'methodology.description', {}],
    ['contact', 'contact.description', {}],
    ['privacy', 'privacy.description', {}],
    ['terms', 'terms.description', {}],
    ['blog', 'blog.description', {}],
    ['faq', 'faq.description', {}],
  ];
  for (const locale of locales) {
    for (const [label, key, replacements] of cases) {
      assertDescription(t(locale, key, replacements), `${locale}/${label}`);
    }
  }
});

test('GPU and CPU detail descriptions are 150-160 characters for every model in every locale', () => {
  for (const locale of locales) {
    for (const gpu of gpus) {
      assertDescription(
        tDescription(locale, 'benchmarks.gpu.detailDescription', { name: gpu.name, n: 8 }),
        `${locale}/gpu/${gpu.id}`
      );
    }
    for (const cpu of cpus) {
      assertDescription(
        tDescription(locale, 'benchmarks.cpu.detailDescription', { name: cpu.name, n: 8 }),
        `${locale}/cpu/${cpu.id}`
      );
    }
  }
});

test('game detail descriptions are 150-160 characters for every game in every locale', () => {
  for (const locale of locales) {
    for (const game of games) {
      assertDescription(
        tDescription(locale, 'games.detail.description', {
          game: game.title,
          ram: game.ramRequirement,
          vram: game.vramRequirement,
        }),
        `${locale}/game/${game.id}`
      );
    }
  }
});

test('blog post descriptions are 150-160 characters', () => {
  const files = fs.readdirSync('src/content/blog').filter((name) => name.endsWith('.md'));
  assert.equal(files.length, 4);
  for (const file of files) {
    const source = fs.readFileSync(`src/content/blog/${file}`, 'utf8');
    const description = source.match(/^description:\s*"([^"]+)"/m)?.[1];
    assert.ok(description, `${file} has no description`);
    assertDescription(description, file);
  }
});

test('answer page descriptions are 150-160 characters and unique', async () => {
  const { answerPages } = await import('../src/data/answers.js');
  assert.equal(answerPages.length, 150);
  const descriptions = new Set();
  for (const answer of answerPages) {
    assertDescription(answer.description, answer.slug);
    descriptions.add(answer.description);
  }
  assert.equal(descriptions.size, answerPages.length, 'answer descriptions should be unique');
});

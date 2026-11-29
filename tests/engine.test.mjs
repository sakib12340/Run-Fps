import fs from 'node:fs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { calculateFPS, calculateBottleneck, optimizeSettings, catmullRomInterpolate } from '../src/lib/engine.js';

const golden = JSON.parse(fs.readFileSync('tests/golden.json', 'utf8'));
const gamesData = JSON.parse(fs.readFileSync('src/data/games.json', 'utf8'));
const gpusData = JSON.parse(fs.readFileSync('src/data/gpus.json', 'utf8'));
const cpusData = JSON.parse(fs.readFileSync('src/data/cpus.json', 'utf8'));
const games = new Map(gamesData.games.map(g => [g.id, g]));
const gpus = new Map(gpusData.gpus.map(g => [g.id, g]));
const cpus = new Map(cpusData.cpus.map(c => [c.id, c]));

test('golden.json outputs are unchanged', () => {
  assert.equal(golden.length, 40);
  for (const record of golden) {
    const game = games.get(record.game);
    const gpu = gpus.get(record.gpu);
    const cpu = cpus.get(record.cpu);
    assert.deepEqual(calculateFPS(record.config, game, gpu, cpu), record.fps, `FPS changed for ${record.game}/${record.gpu}/${record.cpu}`);
    assert.deepEqual(calculateBottleneck(cpu, gpu, game, record.config.resolution), record.bottleneck);
    assert.deepEqual(optimizeSettings(record.fps.avgFps, Math.round(record.fps.avgFps * 1.2), game), record.optimize);
  }
});

test('FPS does not decrease as GPU score rises (same VRAM)', () => {
  const game = gamesData.games[0];
  const cpu = cpusData.cpus[10];
  const config = { ramCapacity: 32, resolution: '1080p', preset: 'high' };
  let previous = -1;
  for (const score of [20, 35, 50, 65, 80, 95]) {
    const gpu = { score, vram: 16 };
    const fps = calculateFPS(config, game, gpu, cpu).avgFps;
    assert.ok(fps >= previous, `fps dropped at score ${score}: ${fps} < ${previous}`);
    previous = fps;
  }
});

test('frame cap is applied last', () => {
  const game = games.get('among-us');
  const gpu = gpusData.gpus[gpusData.gpus.length - 1];
  const cpu = cpusData.cpus[0];
  const config = { ramCapacity: 32, resolution: '720p', preset: 'low' };
  const uncapped = calculateFPS(config, game, gpu, cpu).avgFps;
  const capped = calculateFPS({ ...config, frameCap: 60 }, game, gpu, cpu);
  assert.ok(uncapped > 60, 'expected an uncapped result above 60 for this pair');
  assert.equal(capped.avgFps, 60);
  assert.equal(capped.fpsCapped, true);
});

test('no source still uses the removed browser global', () => {
  let output;
  try {
    output = execFileSync('grep', ['-rl', 'window.RunFpsEngine', 'src'], { encoding: 'utf8' });
  } catch {
    output = '';
  }
  assert.equal(output.trim(), '', 'window.RunFpsEngine must not remain in src/');
});

test('there is exactly one bottleneck formula implementation', () => {
  const source = fs.readFileSync('src/lib/engine.js', 'utf8');
  assert.equal((source.match(/function calculateBottleneck\(/g) || []).length, 1);
  assert.equal((source.match(/bottleneckPercent/g) || []).length >= 1, true);
  assert.equal(typeof catmullRomInterpolate, 'function');
});

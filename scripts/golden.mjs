#!/usr/bin/env node
// Record the CURRENT engine's outputs before any refactor. Commit the result
// immediately; tests/engine.test.mjs compares the refactored engine to it.
import fs from 'node:fs';
import path from 'node:path';

globalThis.window = globalThis; // public/engine.js exports its API on window too
const engine = await import('../public/engine.js');
const gamesData = JSON.parse(fs.readFileSync('src/data/games.json', 'utf8'));
const gpusData = JSON.parse(fs.readFileSync('src/data/gpus.json', 'utf8'));
const cpusData = JSON.parse(fs.readFileSync('src/data/cpus.json', 'utf8'));
const games = gamesData.games.slice(0, 8);
const pairs = [
  [0, 0], [12, 12], [24, 24], [48, 48], [gpusData.gpus.length - 1, cpusData.cpus.length - 1]
];
const resolutions = ['1080p', '1440p', '4K', '1080p', '720p'];
const presets = ['high', 'high', 'medium', 'ultra', 'low'];
const rams = [16, 16, 8, 32, 16];

const records = [];
for (let g = 0; g < games.length; g++) {
  for (let p = 0; p < pairs.length; p++) {
    const [gi, ci] = pairs[p];
    const gpu = gpusData.gpus[gi];
    const cpu = cpusData.cpus[ci];
    const config = {
      ramCapacity: rams[p], ramType: p === 2 ? 'ddr4' : 'ddr5', ramSpeed: p === 2 ? 3200 : 6000,
      ramChannel: p === 3 ? 'single' : 'dual', storage: p === 4 ? 'ssd' : 'nvme',
      resolution: resolutions[p], preset: presets[p], rtEnabled: p === 4,
      upscaling: p === 3 ? 'dlss_quality' : 'none', resolutionScale: p === 2 ? 80 : 100,
      frameCap: p === 3 ? 120 : 0, monitorHz: 144, vramLimit: 0, os: p === 2 ? 'linux' : 'windows'
    };
    const currentFps = engine.calculateFPS(config, games[g], gpu, cpu).avgFps;
    records.push({
      game: games[g].id, gpu: gpu.id, cpu: cpu.id, config,
      fps: engine.calculateFPS(config, games[g], gpu, cpu),
      bottleneck: engine.calculateBottleneck(cpu, gpu, games[g], resolutions[p]),
      optimize: engine.optimizeSettings(currentFps, Math.round(currentFps * 1.2), games[g])
    });
  }
}

fs.mkdirSync('tests', { recursive: true });
fs.writeFileSync(path.join('tests', 'golden.json'), JSON.stringify(records, null, 2) + '\n');
console.log(`golden.json: ${records.length} records written from the current engine`);

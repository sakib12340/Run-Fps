#!/usr/bin/env node
// Validate human-supplied measured FPS rows. No data is invented by this repo.
import fs from 'node:fs';

const file = 'src/data/measured.json';
const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
const required = ['game', 'gpu', 'cpu', 'ramGb', 'resolution', 'preset', 'avgFps', 'onePercentLowFps', 'tool', 'driver', 'os', 'date'];
const errors = [];

if (!Array.isArray(rows)) {
  console.error('measured.json must be an array');
  process.exit(1);
}

rows.forEach((row, index) => {
  for (const key of required) {
    if (row[key] === undefined || row[key] === null || row[key] === '') errors.push(`row ${index}: missing ${key}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(row.date || ''))) errors.push(`row ${index}: date must be YYYY-MM-DD`);
  for (const key of ['ramGb', 'avgFps', 'onePercentLowFps']) {
    if (typeof row[key] !== 'number' || !Number.isFinite(row[key]) || row[key] <= 0) errors.push(`row ${index}: ${key} must be a positive number`);
  }
  if (Number(row.onePercentLowFps) > Number(row.avgFps)) errors.push(`row ${index}: 1% low cannot exceed average FPS`);
});

if (errors.length) {
  console.log(`measured.json: FAIL (${errors.length})`);
  for (const error of errors.slice(0, 20)) console.log('  ' + error);
  process.exit(1);
}
console.log(`measured.json: PASS (${rows.length} rows)`);

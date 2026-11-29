#!/usr/bin/env node
// Convert a human-supplied CSV into src/data/measured.json, then validate it.
// This script never creates a measurement row of its own.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const csvPath = process.argv[2];
if (!csvPath || !fs.existsSync(csvPath)) {
  console.error('Usage: npm run import:measured -- path/to/measurements.csv');
  process.exit(2);
}

const columns = ['game', 'gpu', 'cpu', 'ramGb', 'resolution', 'preset', 'avgFps', 'onePercentLowFps', 'tool', 'driver', 'os', 'date'];
const numeric = new Set(['ramGb', 'avgFps', 'onePercentLowFps']);
const lines = fs.readFileSync(csvPath, 'utf8').split(/\r?\n/).filter(line => line.trim() !== '');
if (lines.length < 2) {
  console.error('CSV has no data rows');
  process.exit(1);
}
const header = lines[0].split(',').map(value => value.trim());
const missing = columns.filter(name => !header.includes(name));
if (missing.length) {
  console.error('CSV missing columns: ' + missing.join(', '));
  process.exit(1);
}

const rows = lines.slice(1).map((line, index) => {
  // No quoted-comma support: fields in this schema never contain commas.
  const values = line.split(',').map(value => value.trim());
  const row = {};
  for (const name of columns) {
    const raw = values[header.indexOf(name)];
    if (numeric.has(name)) {
      const number = Number(raw);
      row[name] = Number.isFinite(number) ? number : raw;
    } else {
      row[name] = raw;
    }
  }
  row._line = index + 2;
  if (rowsPresence(row) === false) process.exit(1);
  delete row._line;
  return row;
});

function rowsPresence(row) {
  let ok = true;
  for (const name of columns) {
    if (row[name] === '' || row[name] === undefined) {
      console.error(`line ${row._line}: missing ${name}`);
      ok = false;
    }
  }
  return ok;
}

fs.writeFileSync(path.join('src/data/measured.json'), JSON.stringify(rows, null, 2) + '\n');
console.log(`measured.json: wrote ${rows.length} rows from ${csvPath}`);
try {
  const output = execFileSync(process.execPath, ['scripts/validate-measured.mjs'], { encoding: 'utf8' });
  console.log(output.trim());
} catch (error) {
  console.error(String(error.stdout || error.message).trim());
  process.exit(1);
}

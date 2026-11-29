// Synthetic renderer strings in real ANGLE format. They are test fixtures,
// not measurements or claims about real hardware.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { detectGpu, detectProfile, isMasked } from '../src/lib/detect.js';

const pool = JSON.parse(fs.readFileSync('src/data/gpus.json', 'utf8')).gpus;

const cases = [
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 5090 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-5090'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4090 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-4090'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 5080 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-5080'],
  ['ANGLE (AMD, AMD Radeon RX 9070 XT Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rx-9070-xt'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3090 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-3090-ti'],
  ['ANGLE (AMD, AMD Radeon RX 7900 XTX Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rx-7900-xtx'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4080 Super Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-4080-super'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-3080-ti'],
  ['ANGLE (AMD, AMD Radeon RX 9070 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rx-9070'],
  ['ANGLE (AMD, AMD Radeon RX 7900 XT Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rx-7900-xt'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-3080'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 5070 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-5070-ti'],
  ['ANGLE (AMD, AMD Radeon RX 6900 XT Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rx-6900-xt'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Ti Super Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-4070-ti-super'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 2080 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-2080-ti'],
  ['ANGLE (AMD, AMD Radeon RX 7800 XT Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rx-7800-xt'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 5070 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-5070'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Super Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-4070-super'],
  ['ANGLE (AMD, AMD Radeon RX 6800 XT Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rx-6800-xt'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-3070-ti'],
  ['ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)', 'gtx-1080-ti'],
  ['ANGLE (Intel, Intel(R) Arc(TM) B580 Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)', 'arc-b580'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rtx-4070'],
  ['ANGLE (AMD, AMD Radeon RX 7600 XT Direct3D11 vs_5_0 ps_5_0, D3D11)', 'rx-7600-xt'],
];

test('synthetic ANGLE renderer strings map to the right GPU id', () => {
  assert.equal(cases.length >= 20, true);
  for (const [renderer, expected] of cases) {
    const result = detectGpu(renderer, pool);
    assert.equal(result?.id, expected, `failed for ${renderer}`);
  }
});

test('unknown or masked renderers fall back gracefully', () => {
  assert.equal(detectGpu('ANGLE (Unknown, Virtual GPU 1234, D3D11)', pool), null);
  assert.equal(detectGpu('', pool), null);
  assert.equal(isMasked('WebGL 1.0 (OpenGL ES 2.0 Chromium)'), true);
  assert.equal(isMasked('ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11 vs_5_0 ps_5_0, D3D11)'), false);
});

test('profile uses only available browser hints', () => {
  const profile = detectProfile(cases[0][0], 16, 8, pool);
  assert.equal(profile.gpuId, 'rtx-5090');
  assert.equal(profile.cores, 16);
  assert.equal(profile.ramGb, 8);
  assert.equal(profile.recognized, true);
  const masked = detectProfile('', undefined, undefined, pool);
  assert.equal(masked.gpuId, null);
  assert.equal(masked.cores, null);
  assert.equal(masked.ramGb, null);
  assert.equal(masked.recognized, false);
});

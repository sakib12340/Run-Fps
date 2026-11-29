import assert from 'node:assert/strict';
import test from 'node:test';
import { loadProfile, saveProfile, clearProfile, exportProfile, importProfile } from '../src/lib/profile.js';

const memory = new Map();
globalThis.localStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
  removeItem: (key) => memory.delete(key)
};

test('profile round-trips through storage', () => {
  const profile = { gpu: 'rtx-4070', cpu: 'ryzen-7-7600x', ramGb: 16, resolution: '1080p' };
  assert.equal(saveProfile(profile), true);
  assert.deepEqual(loadProfile(), profile);
  const imported = importProfile(exportProfile(profile));
  assert.deepEqual(imported, profile);
  assert.equal(clearProfile(), true);
  assert.equal(loadProfile(), null);
});

test('the site works when storage is blocked', () => {
  globalThis.localStorage = {
    getItem() { throw new Error('storage blocked'); },
    setItem() { throw new Error('storage blocked'); },
    removeItem() { throw new Error('storage blocked'); }
  };
  assert.equal(loadProfile(), null);
  assert.equal(saveProfile({ gpu: 'rtx-4070' }), false);
  assert.equal(clearProfile(), false);
  assert.equal(importProfile('not json'), null);
});

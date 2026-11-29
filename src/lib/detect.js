// Opt-in hardware detection. Everything runs locally; nothing is sent anywhere.
// ANGLE renderer strings are normalized to alphanumerics so Intel's (R)/(TM)
// suffixes and vendor prefixes do not break matching.

const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export function detectGpu(renderer, pool = []) {
  // ANGLE inserts vendor suffixes such as Intel(R) and Arc(TM) inside names.
  const haystack = normalize(renderer).replace(/tm/g, '').replace(/intelr/g, 'intel');
  if (!haystack) return null;
  const candidates = [...pool].sort((a, b) => String(b.name).length - String(a.name).length);
  for (const gpu of candidates) {
    const needle = normalize(gpu.name);
    if (needle.length >= 4 && haystack.includes(needle)) {
      return { id: gpu.id, name: gpu.name, matched: true };
    }
  }
  return null;
}

export function detectProfile(renderer, hardwareConcurrency, deviceMemory, pool = []) {
  const gpu = detectGpu(renderer, pool);
  return {
    gpuId: gpu?.id ?? null,
    gpuName: gpu?.name ?? null,
    cores: Number.isFinite(hardwareConcurrency) && hardwareConcurrency > 0 ? hardwareConcurrency : null,
    ramGb: Number.isFinite(deviceMemory) && deviceMemory > 0 ? deviceMemory : null,
    recognized: Boolean(gpu)
  };
}

export function isMasked(renderer) {
  const value = String(renderer || '').toLowerCase();
  return !value || value.includes('webgl') || value.includes('generic') || value.includes('swiftshader') || value.includes('llvmpipe');
}

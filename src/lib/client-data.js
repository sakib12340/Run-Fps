// Trimmed client-side copy of the static data. Imported from bundled scripts so
// it becomes one hashed, long-cached file shared by all locales — no fetch, no API.
import gamesData from '../data/games.json';
import { gpus } from '../data/gpus.json';
import { cpus } from '../data/cpus.json';

export const clientGames = gamesData.games.map(game => ({
  id: game.id,
  title: game.title,
  optimizationTier: game.optimizationTier,
  cpuWeight: game.cpuWeight,
  ramRequirement: game.ramRequirement,
  vramRequirement: game.vramRequirement,
  dlss: game.dlss,
  fsr: game.fsr,
  performanceCurve: game.performanceCurve,
  settingsImpact: game.settingsImpact
}));

// The default config used by every SSR table and client tool script. Keeping
// one copy prevents the static HTML and the JS-rendered table from disagreeing.
export const DEFAULT_CONFIG = {
  ramCapacity: 16, ramType: 'ddr5', ramSpeed: 6000, ramChannel: 'dual',
  storage: 'nvme', resolution: '1080p', preset: 'high', rtEnabled: false,
  upscaling: 'none', resolutionScale: 100, frameCap: 0, monitorHz: 144,
  vramLimit: 0, os: 'windows'
};

// Integrated GPUs are not in gpus.json. Derive one entry per distinct
// (brand, igpuScore) pair actually present in cpus.json. The score is the
// existing CPU value; the VRAM heuristic matches the calculator's existing
// iGPU fallback, so no new number is invented.
const igpuFamilies = new Map();
for (const cpu of cpus) {
  if (!cpu.igpuScore) continue;
  const key = `${cpu.brand}-${cpu.igpuScore}`;
  if (igpuFamilies.has(key)) continue;
  igpuFamilies.set(key, {
    id: `igpu-${key}`,
    name: `${cpu.brand === 'intel' ? 'Intel' : 'AMD'} iGPU (score ${cpu.igpuScore})`,
    brand: cpu.brand,
    generation: 'integrated',
    tier: 'integrated',
    score: cpu.igpuScore,
    vram: cpu.igpuScore >= 20 ? 4 : cpu.igpuScore >= 10 ? 2 : 1,
    tdp: 0,
    launchYear: null,
    source: 'derived from CPU data'
  });
}

export const clientGpus = [...gpus, ...igpuFamilies.values()];
export const clientCpus = cpus;

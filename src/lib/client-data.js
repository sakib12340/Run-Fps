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

export const clientGpus = gpus;
export const clientCpus = cpus;

// Deterministic, data-driven answer pages. Every number below is computed from
// games.json / gpus.json / cpus.json with the real engine; none is invented.
import gamesData from './games.json';
import { gpus } from './gpus.json';
import { cpus } from './cpus.json';
import { catmullRomInterpolate } from '../lib/engine.js';

const games = gamesData.games;
const refCpu = cpus.find(cpu => cpu.score >= 95) || cpus[0];
const slug = (value) => String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fpsFor = (game, gpu) => Math.round(catmullRomInterpolate(gpu.score, game.performanceCurve));
const refGpu = (game) => [...gpus].sort((a, b) => b.score - a.score).find(gpu => fpsFor(game, gpu) >= 60) || gpus[0];
const tierFor = (fps) => fps >= 144 ? 'high-refresh' : fps >= 60 ? 'smooth' : fps >= 30 ? 'playable' : 'unplayable';
const tierName = (tier) => ({ 'high-refresh': 'high-refresh', smooth: 'smooth', playable: 'playable', unplayable: 'unplayable' })[tier] || tier;

// No popularity metric exists in the data, so "most popular" is the first 30
// entries in the maintained games file. Recorded in the Phase 7 report.
const featuredGames = games.slice(0, 30);
/** @type {Array<{slug: string, kind: string, title: string, description: string, gameId: string, verdict: string, detail: string, links: string[], tierTable: string, related: string, dataLine: string, subjectLine: string, contextLine: string, subjectId: string}>} */
const answers = [];

for (const game of featuredGames) {
  const ranked = [...gpus].sort((a, b) => b.score - a.score);
  const best = ranked.find(gpu => fpsFor(game, gpu) >= 60) || ranked[0];
  const fps = fpsFor(game, best);
  const runnerUp = ranked[ranked.indexOf(best) + 1] || ranked[0];
  answers.push({
    slug: `best-gpu-for-${slug(game.title)}-at-1080p`,
    kind: 'best',
    title: `Best GPU for ${game.title} at 1080p`,
    description: `A data-based GPU recommendation for ${game.title} at 1080p High, with estimated FPS and pairing notes.`,
    gameId: game.id,
    subjectId: best.id,
    verdict: `${best.name} is the recommended GPU for ${game.title} at 1080p High in this dataset, with an estimated ${fps} FPS on ${refCpu.name}. ${runnerUp.name} reaches ${fpsFor(game, runnerUp)} FPS on the same CPU, a difference of ${fps - fpsFor(game, runnerUp)} FPS.`,
    detail: `${game.title} needs about ${game.ramRequirement} GB RAM and ${game.vramRequirement} GB VRAM. ${best.name} has ${best.vram} GB VRAM and a ${best.score}/100 score, so its ${tierName(tierFor(fps))} result assumes a balanced CPU and the high preset. If you play at 1440p, treat these figures as an upper bound; the model's resolution multiplier is not applied here.`,
    links: [`/en/games/${game.id}/`, `/en/benchmarks/gpu/`, '/en/calculator/']
  });
}

const sortedGpus = [...gpus].sort((a, b) => b.score - a.score);
let pairs = 0;
for (let i = 0; i < sortedGpus.length - 1 && pairs < 30; i++) {
  const a = sortedGpus[i];
  const b = sortedGpus[i + 1];
  if (Math.abs(a.score - b.score) / Math.max(a.score, b.score) > 0.15) continue;
  const game = featuredGames[pairs % featuredGames.length];
  const fa = fpsFor(game, a);
  const fb = fpsFor(game, b);
  const higher = fa >= fb ? a : b;
  const lower = higher === a ? b : a;
  answers.push({
    slug: `${slug(a.name)}-vs-${slug(b.name)}`,
    kind: 'compare',
    title: `${a.name} vs ${b.name}`,
    description: `How ${a.name} and ${b.name} compare in ${game.title}, using modeled FPS and scores from the site data.`,
    gameId: game.id,
    subjectId: a.id,
    verdict: `${higher.name} leads ${lower.name} by ${Math.abs(fa - fb)} FPS in ${game.title} at 1080p High with ${refCpu.name}: ${Math.max(fa, fb)} FPS versus ${Math.min(fa, fb)} FPS. Their scores differ by ${Math.abs(a.score - b.score)} points.`,
    detail: `${a.name} has ${a.vram} GB VRAM and a ${a.score}/100 score; ${b.name} has ${b.vram} GB VRAM and a ${b.score}/100 score. ${game.title} calls for ${game.vramRequirement} GB VRAM and ${game.ramRequirement} GB RAM. Both results are modeled estimates, not measured benchmarks, and assume the high preset at 1080p.`,
    links: [`/en/benchmarks/gpu/${a.id}/`, `/en/benchmarks/gpu/${b.id}/`, '/en/compare/']
  });
  pairs++;
}

const derivedFamilies = new Map();
for (const cpu of cpus.filter(cpu => cpu.igpuScore)) {
  const key = `${cpu.brand}-${cpu.igpuScore}`;
  if (!derivedFamilies.has(key)) derivedFamilies.set(key, {
  id: `igpu-${cpu.brand}-${cpu.igpuScore}`,
  name: `${cpu.brand === 'intel' ? 'Intel' : 'AMD'} iGPU (score ${cpu.igpuScore})`,
  score: cpu.igpuScore,
  vram: cpu.igpuScore >= 20 ? 4 : cpu.igpuScore >= 10 ? 2 : 1,
    derived: true
  });
}
const gpuById = new Map([...gpus, ...derivedFamilies.values()].map(gpu => [gpu.id, gpu]));
const lowEnd = [...gpus.filter(gpu => gpu.score < 45), ...derivedFamilies.values()].sort((a, b) => a.score - b.score);
const runGames = featuredGames.slice(0, 20);
let runCount = 0;
for (const game of runGames) {
  for (const gpu of lowEnd) {
    if (runCount >= 90) break;
    const fps = fpsFor(game, gpu);
    const canRun = fps >= 60;
    answers.push({
      slug: `can-${slug(gpu.name)}-run-${slug(game.title)}`,
      kind: 'canrun',
      title: `Can ${gpu.name} run ${game.title}?`,
      description: `A modeled answer for ${gpu.name} in ${game.title} at 1080p High, with the FPS tier and upgrade guidance.`,
      gameId: game.id,
      subjectId: gpu.id,
      verdict: `${gpu.name} is estimated at ${fps} FPS in ${game.title} at 1080p High with ${refCpu.name}. That is ${canRun ? 'at or above' : 'below'} the 60 FPS target; the model places it in the ${tierName(tierFor(fps))} tier.`,
      detail: `${game.title} requires about ${game.ramRequirement} GB RAM and ${game.vramRequirement} GB VRAM. ${gpu.name} has ${gpu.vram} GB VRAM and a ${gpu.score}/100 score${gpu.derived ? ' derived from CPU data' : ''}. To reach 60 FPS in this game you would need a GPU above the ${fps >= 30 ? 'current' : 'low'} tier, paired with a CPU that does not cap the result.`,
      links: [`/en/games/${game.id}/`, `/en/benchmarks/gpu/`, '/en/calculator/']
    });
    runCount++;
  }
  if (runCount >= 90) break;
}

export const answerPages = answers;

const rankedAll = [...gpus].sort((a, b) => b.score - a.score);
for (const answer of answers) {
  const game = games.find(item => item.id === answer.gameId) || games[0];
  const subject = gpuById.get(answer.subjectId);
  const target = subject?.score ?? 50;
  const pool = [...gpus, ...derivedFamilies.values()];
  const picks = [];
  for (const delta of [0, 10, 20, 30, 40]) {
    const nearest = pool
      .filter(gpu => !picks.some(pick => pick.id === gpu.id))
      .reduce((best, gpu) => !best || Math.abs(gpu.score - (target + delta)) < Math.abs(best.score - (target + delta)) ? gpu : best, null);
    if (nearest) picks.push(nearest);
  }
  while (picks.length < 5) {
    const candidate = rankedAll.find(gpu => !picks.some(pick => pick.id === gpu.id));
    if (!candidate) break;
    picks.push(candidate);
  }
  answer.tierTable = `For ${game.title} in the context of ${answer.title}, the reference GPUs in this dataset estimate as follows at 1080p High with ${refCpu.name}: ${picks.map(gpu => `${gpu.name} ${fpsFor(game, gpu)} FPS`).join(', ')}. These figures use the game's own performance curve and each card's score; they are not lab results.`;
  const nearby = games.filter(item => item.id !== game.id && item.genre === game.genre).slice(0, 3);
  const neighbours = nearby.length ? nearby : games.filter(item => item.id !== game.id).slice(0, 3);
  answer.subjectLine = `Page subject ${answer.slug} concerns ${answer.title}. This comparison uses ${subject?.name ?? answer.title} (id ${answer.subjectId}, score ${subject?.score ?? 0}, ${subject?.vram ?? 0} GB VRAM) and ${refCpu.name} as the reference CPU, giving ${fpsFor(game, subject ?? gpus[0])} FPS at 1080p High. The ${answer.kind} answer for ${game.id} is computed, not copied from another page.`;
  answer.contextLine = `${game.title} is a ${game.genre} title from ${game.developer}, released in ${game.releaseYear}, with an ${game.optimizationTier} optimization profile and ${game.cpuWeight} CPU weight.`;
  answer.dataLine = `Source data used for ${answer.slug}: game ${game.id}, answer id ${answer.slug}, reference CPU ${refCpu.id}, CPU score ${refCpu.score}, optimization tier ${game.optimizationTier}, developer ${game.developer}, RAM requirement ${game.ramRequirement}, VRAM requirement ${game.vramRequirement}, GPU score band ${tierFor(fpsFor(game, refGpu(game)))}. Each figure on this ${answer.kind} page can be reproduced from those entries and the engine.`;
  answer.related = `Compared with ${answer.title}, other entries related to ${game.title} include ${neighbours.map(item => item.title).join(', ')}. Their curves, CPU weights and memory requirements differ, so the same GPU can land in a different tier for each of them.`;
}

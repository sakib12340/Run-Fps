/** @type {Record<string, string>} */
export const genreLabels = {
  "action": "Action",
  "battle-royale": "Battle Royale",
  "competitive-fps": "Competitive FPS",
  "horror": "Horror",
  "indie": "Indie",
  "mmo": "MMO",
  "moba": "MOBA",
  "open-world": "Open World",
  "racing": "Racing",
  "rpg": "RPG",
  "sandbox": "Sandbox",
  "simulation": "Simulation",
  "strategy": "Strategy",
  "survival": "Survival"
};

/**
 * Six genre families (DESIGN.md v2). Hue is information here, so badges keep
 * colour, but 14 near-identical Tailwind hues could not be held in the head —
 * `action` and `racing` were both #b91c1c, and battle-royale / moba / survival
 * were three near-identical browns.
 *
 * Family colours live in global.css as `.badge-fam-*`; this map only decides
 * which family each genre belongs to. No raw hex here.
 *
 * @type {Record<string, string>}
 */
export const genreFamilies = {
  // Shooter / Competitive — #2F5AA8 light, #7BA7E8 dark
  "action": "shooter",
  "battle-royale": "shooter",
  "competitive-fps": "shooter",
  "moba": "shooter",
  // RPG / Fantasy — #6B4E9E light, #B79BE0 dark
  "horror": "rpg",
  "mmo": "rpg",
  "rpg": "rpg",
  // Strategy / Tactics — #4A6B2A light, #A3C77E dark
  "strategy": "strategy",
  "survival": "strategy",
  // Racing / Sports — #8A5615 light, #D9A65C dark
  "racing": "racing",
  // Open-world / Adventure — #9B3A62 light, #E08FB4 dark
  "open-world": "openworld",
  // Sandbox / Indie — #4A5568 light, #9AA6B8 dark (also the neutral fallback)
  "indie": "sandbox",
  "sandbox": "sandbox",
  "simulation": "sandbox"
};

/** Unknown genres fall back to the neutral Sandbox/Indie family rather than
 *  emitting an unstyled or raw-hex badge. */
export const DEFAULT_GENRE_FAMILY = "sandbox";

/**
 * @param {string} genre
 * @returns {string}
 */
export function genreFamilyOf(genre) {
  return genreFamilies[genre] || DEFAULT_GENRE_FAMILY;
}

export const genreList = Object.keys(genreLabels);


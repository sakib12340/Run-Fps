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
 * One hue per genre (superpowers: user ruling, 2026-10-16).
 *
 * v1 shipped 14 Tailwind hues with several indistinguishable pairs (#BE123C vs
 * #B91C1C, three near-identical browns) and 6 of 28 light/dark pairings failed
 * AA. v2 then collapsed the 14 into six families. That passed every contrast
 * gate, but it gave DIFFERENT genres the SAME hue - Survival and Strategy were
 * both green, Horror/MMO/RPG all purple - which reads as inconsistency in a
 * badge row that also carries tinted tier chips. So every genre owns a hue
 * again, this time one that is measured rather than borrowed from Tailwind.
 *
 * Colours live in global.css as `.badge-gen-*`. The genre key is already a
 * CSS-safe slug ("battle-royale", "competitive-fps"), so the class suffix IS
 * the genre: there is no second map to drift out of sync, and no raw hex here.
 *
 * The palette is generated and verified by /tmp/opencode/genre-palette.mjs:
 *   - 14 hues, 17-23 deg apart, so no two genres share a colour
 *   - every text-on-tint pairing >= 4.5:1 in BOTH modes (light 4.71-5.68:1,
 *     dark 5.31-6.29:1)
 *   - clear of DESIGN.md's banned teal (accent #2E4B46, ~170 deg) and red
 *     (error #B3261E, ~3 deg)
 *   - clear of the saturated tier hues - warning #8A5512 (~34 deg) and success
 *     #2F6B3F (~136 deg) - because those chips sit in the same row and a genre
 *     hue landing on one recreates the reported "two things, one colour" bug
 *   - all at chroma ~0.45 light / ~0.40 dark, matching DESIGN.md's own family
 *     (#2F5AA8 is 0.47, #6B4E9E is 0.31) so 14 hues still read as one palette
 */

/** Unknown genres fall back to a fill-less neutral chip rather than emitting an
 *  unstyled or raw-hex badge. Deliberately not a hue: an unmapped genre is
 *  "no data", and it must not be mistaken for one of the 14 real hues. */
export const DEFAULT_GENRE_CLASS = "unknown";

/**
 * @param {string} genre
 * @returns {string} the `.badge-gen-*` suffix for this genre
 */
export function genreClassOf(genre) {
  return Object.prototype.hasOwnProperty.call(genreLabels, genre) ? genre : DEFAULT_GENRE_CLASS;
}

export const genreList = Object.keys(genreLabels);


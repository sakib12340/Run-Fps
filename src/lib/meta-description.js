export const META_DESCRIPTION_MIN_LENGTH = 150;
export const META_DESCRIPTION_MAX_LENGTH = 160;

export function interpolateTemplate(template, replacements = {}) {
  let text = String(template);
  for (const [key, value] of Object.entries(replacements)) {
    text = text.replace(new RegExp(`\\{${key}\\}`, 'g'), () => String(value));
  }
  return text;
}

export function isMetaDescriptionLength(text) {
  return text.length >= META_DESCRIPTION_MIN_LENGTH && text.length <= META_DESCRIPTION_MAX_LENGTH;
}

/**
 * Render description templates and return the first candidate that fits the
 * 150-160 character range Bing recommends. Falls back to the first template
 * when none fits so a page always has a description.
 */
export function pickMetaDescription(candidates, replacements = {}) {
  const templates = Array.isArray(candidates) ? candidates : [candidates];
  const rendered = templates.map((template) => interpolateTemplate(template, replacements));
  return rendered.find((text) => isMetaDescriptionLength(text)) ?? rendered[0] ?? '';
}

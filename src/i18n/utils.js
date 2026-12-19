import { locales, t, tDescription } from './translations.js';

export { locales, t, tDescription };

export function useTranslations(locale) {
  const l = locales.includes(locale) ? locale : 'en';
  return {
    t: (key, replacements = {}) => t(l, key, replacements),
    tDescription: (key, replacements = {}) => tDescription(l, key, replacements),
    locale: l,
    isDefault: l === 'en'
  };
}

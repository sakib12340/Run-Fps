import { locales, t } from './translations.js';

export { locales, t };

export function useTranslations(locale) {
  const l = locales.includes(locale) ? locale : 'en';
  return {
    t: (key, replacements = {}) => t(l, key, replacements),
    locale: l,
    isDefault: l === 'en'
  };
}

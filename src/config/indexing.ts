// Indexing policy. Only English detail pages are indexed by default; every
// other template is indexable in all five locales. See docs/upgrade/INDEXING.md.
export const INDEX_NON_EN_DETAIL = false;

export type PageTemplate = 'game' | 'gpu' | 'cpu' | 'answer' | 'other';

export function templateFromPath(pathname: string): PageTemplate {
  if (/^\/[a-z]{2}\/games\/[^/]+\/?$/.test(pathname)) return 'game';
  if (/^\/[a-z]{2}\/benchmarks\/gpu\/[^/]+\/?$/.test(pathname)) return 'gpu';
  if (/^\/[a-z]{2}\/benchmarks\/cpu\/[^/]+\/?$/.test(pathname)) return 'cpu';
  if (/^\/[a-z]{2}\/answers\/[^/]+\/?$/.test(pathname)) return 'answer';
  return 'other';
}

export function isIndexable({ locale, template }: { locale: string; template: PageTemplate }): boolean {
  if (template === 'other') return true;
  return locale === 'en' || INDEX_NON_EN_DETAIL;
}

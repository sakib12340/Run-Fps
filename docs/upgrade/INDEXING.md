# Indexing policy

The site builds 2,753 pages. 2,655 of them are game/GPU/CPU detail pages across five locales.
Their main text is 172-275 words and 49-70% of 5-word phrases repeat between siblings
(game 0.49, GPU 0.65, CPU 0.70). The numbers are language-neutral, so the four translated
copies add almost no new information to search results.

## Default

`INDEX_NON_EN_DETAIL = false` in `src/config/indexing.ts`.

- English (en) game, GPU and CPU detail pages: indexable, self-canonical, one hreflang self + x-default.
- de/fr/es/pt game, GPU and CPU detail pages: `<meta name="robots" content="noindex, follow">`, self-canonical, no hreflang alternates. They remain fully usable by visitors and are linked by the language switcher.
- Home, tools, listing hubs, blog, about, methodology, FAQ, privacy, terms and contact: indexable in all five locales with full hreflang sets.

Sitemap: 2,751 URLs before this policy; after Phases 3 and 7 it is 776 locs (English indexable pages plus 19 other pages x 5 locales, minus the root chooser). Zero noindex pages are in the sitemap and zero hreflang links point at noindex pages. One generated answer page is noindex for quality reasons and is excluded.

## Flipping the flag

Change `INDEX_NON_EN_DETAIL` to `true` and rebuild. The sitemap filter and the layout robots tag both read the flag, so no other file needs editing.

Rule for flipping: only after English detail pages show impressions in Google Search Console for their target queries. If translated detail pages earn impressions on their own (for example local-language game titles), make that case explicitly before flipping; do not flip on a hunch.

After deploy: resubmit `/sitemap-index.xml` in Search Console. Do NOT use the Removals tool; let Google recrawl over weeks.

// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import icon from 'astro-icon';
import sitemap from '@astrojs/sitemap';
import meta from './src/data/meta.json';
import blogDatesFile from './src/data/blog-dates.json';
import { isIndexable, templateFromPath } from './src/config/indexing.js';
import { answerPages } from './src/data/answers.js';

const thinAnswers = new Set(answerPages.filter(answer => `${answer.verdict} ${answer.detail} ${answer.tierTable} ${answer.related} ${answer.subjectLine} ${answer.contextLine} ${answer.dataLine}`.split(/\s+/).filter(Boolean).length < 300).map(answer => `https://runfps.com/en/answers/${answer.slug}/`));

const blogPosts = Object.entries(blogDatesFile).map(([slug, date]) => ({ slug, date }));
const blogDates = new Map(blogPosts.map(post => [post.slug, post.date]));

export default defineConfig({
  site: 'https://runfps.com',
  output: 'static',
  build: {
    format: 'directory',
    assets: '_astro',
    inlineStylesheets: 'always'
  },
  compressHTML: true,
  trailingSlash: 'ignore',

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'de', 'fr', 'es', 'pt'],
    routing: {
      prefixDefaultLocale: true
    }
  },

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [
    icon(),
    sitemap({
      filter: (page) => {
        if (page === 'https://runfps.com/' || page === 'https://runfps.com') return false;
        if (thinAnswers.has(page)) return false;
        const url = new URL(page);
        return isIndexable({ locale: url.pathname.split('/')[1] || 'en', template: templateFromPath(url.pathname) });
      },
      serialize(item) {
        const links = item.links ?? [];
        if (!links.some((l) => l.lang === 'x-default')) {
          const en = links.find((l) => l.lang === 'en');
          links.push({ lang: 'x-default', url: en?.url ?? item.url });
        }
        const path = new URL(item.url).pathname;
        const blogMatch = path.match(/^\/[a-z]{2}\/blog\/([^/]+)\/$/);
        /** @type {Date | undefined} */
        let lastmod;
        if (blogMatch && blogDates.has(blogMatch[1])) {
          lastmod = new Date(String(blogDates.get(blogMatch[1])));
        } else if (/^\/[a-z]{2}\/(games|benchmarks)(\/|$)/.test(path)) {
          lastmod = new Date(meta.dataUpdated);
        }
        /** @type {import('@astrojs/sitemap').SitemapItem} */
        const result = { ...item, links };
        if (lastmod) result.lastmod = lastmod.toISOString();
        else delete result.lastmod;
        return result;
      },
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          de: 'de',
          fr: 'fr',
          es: 'es',
          pt: 'pt'
        }
      }
    })
  ]
});


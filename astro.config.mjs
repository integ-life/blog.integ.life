import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// Sitemap <lastmod> comes from the posts' own dates (updatedDate, else pubDate), never the build date.
// Post pages use their own date; the home, archive and tag pages use the newest post they list.
const SITE_URL = 'https://blog.integ.life';
const lastmods = new Map();
const newest = { en: '', zh: '' };
const newestByTag = new Map();
const tagToSlug = (tag) => tag.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}-]+/gu, '') || encodeURIComponent(tag);
const later = (a, b) => (a > b ? a : b);

for (const lang of ['en', 'zh']) {
  const dir = new URL(`./src/content/posts/${lang}/`, import.meta.url);
  for (const file of readdirSync(dir).filter((name) => name.endsWith('.md'))) {
    const front = readFileSync(new URL(file, dir), 'utf8').split(/^---\s*$/m)[1] ?? '';
    const field = (name) => front.match(new RegExp(`^${name}:\\s*"?([^"\\n]+?)"?\\s*$`, 'm'))?.[1];
    if (field('draft') === 'true') continue;
    const date = new Date(field('updatedDate') ?? field('pubDate'));
    if (Number.isNaN(date.getTime())) continue;
    const day = date.toISOString().slice(0, 10);
    const prefix = lang === 'en' ? '' : '/zh';
    lastmods.set(`${SITE_URL}${prefix}/posts/${file.replace(/\.md$/, '')}/`, day);
    newest[lang] = later(newest[lang], day);
    let tags = [];
    try { tags = JSON.parse(front.match(/^tags:\s*(\[.*\])\s*$/m)?.[1] ?? '[]'); } catch {}
    for (const tag of tags) {
      const key = `${SITE_URL}${prefix}/tags/${tagToSlug(tag)}/`;
      newestByTag.set(key, later(newestByTag.get(key) ?? '', day));
    }
  }
}

function lastmodFor(url) {
  const lang = url.startsWith(`${SITE_URL}/zh/`) ? 'zh' : 'en';
  return lastmods.get(url) ?? newestByTag.get(url) ?? newest[lang] ?? newest.en;
}

// Unpublished posts (draft: true) keep a static redirect page to their blog home so old links do not 404.
// GitHub Pages cannot do server redirects; Astro emits a meta-refresh page with a canonical link per entry.
const UNPUBLISHED_SLUGS = [
  'day-in-integ-life',
  'one-identity-focused-tools',
  'focus-pomodoro-progress',
  'notes-ai-system',
  'goals-need-evidence',
  'multi-device-offline-workflow',
  'personal-back-office',
];
const redirects = {};
for (const slug of UNPUBLISHED_SLUGS) {
  redirects[`/posts/${slug}/`] = '/';
  redirects[`/zh/posts/${slug}/`] = '/zh/';
}

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  redirects,
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          zh: 'zh-CN',
        },
      },
      serialize(item) {
        const day = lastmodFor(item.url);
        if (day) item.lastmod = day;
        return item;
      },
    }),
  ],
});

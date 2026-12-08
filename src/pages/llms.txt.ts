import type { APIRoute } from 'astro';
import { SITE } from '../lib/site';
import { getPosts, type BlogPost } from '../lib/posts';

// llms.txt (https://llmstxt.org): a plain-text map of the blog for AI readers, built from the same
// post collection as the RSS feeds so it never drifts from what is published.
const line = (post: BlogPost) =>
  `- [${post.title}](${SITE.url}${post.url}): ${post.description} (${post.pubDateValue.toISOString().slice(0, 10)})`;

export const GET: APIRoute = () => {
  const body = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.name} (blog.integ.life) is the blog of Integ Life (https://integ.life/). ${SITE.defaultDescription} Every post is published in English and Chinese.`,
    '',
    '## Posts (English)',
    '',
    ...getPosts('en').map(line),
    '',
    '## 文章（中文）',
    '',
    ...getPosts('zh').map(line),
    '',
    '## Feeds and more',
    '',
    `- [RSS (English)](${SITE.url}/rss.xml)`,
    `- [RSS (中文)](${SITE.url}/zh/rss.xml)`,
    `- [Archive](${SITE.url}/archive/)`,
    '- [Integ Life](https://integ.life/): the family of sites the posts are about.',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

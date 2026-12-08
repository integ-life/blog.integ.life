// Run: node --test scripts/analytics.test.mjs — checks the inline GA snippet in BaseLayout.astro.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const layout = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
const at = layout.indexOf("'G-PW2W0GXC95'");
const start = layout.lastIndexOf('<script is:inline>', at) + '<script is:inline>'.length;
const source = layout.slice(start, layout.indexOf('</script>', at));

function run({ hostname = 'blog.integ.life', pathname = '/posts/x/', search = '', referrer = '' } = {}) {
  const window = {};
  window.top = window.self = window;
  const document = { title: 'Post', referrer, createElement: () => ({}), head: { append() {} } };
  const context = { window, document, location: { hostname, pathname, search }, URL, URLSearchParams };
  context.dataLayer = window.dataLayer = [];
  vm.runInNewContext(source, context);
  return Array.from(window.dataLayer, (c) => Array.from(c));
}

test('Google referrer becomes its origin; utm tags kept, other parameters dropped', () => {
  const commands = run({ search: '?utm_source=sitecheck&utm_medium=test&foo=bar', referrer: 'https://www.google.com/search?q=x' });
  const view = commands.find((c) => c[1] === 'page_view')[2];
  assert.equal(view.page_referrer, 'https://www.google.com/');
  assert.equal(view.page_location, 'https://blog.integ.life/posts/x/?utm_source=sitecheck&utm_medium=test');
  assert.deepEqual(Array.from(view.send_to), ['G-PW2W0GXC95', 'G-S3SWEL5RC8']);
  assert.ok(!JSON.stringify(commands).includes('foo'));
});

test('same-host referrer is empty; other hosts send nothing', () => {
  const view = run({ referrer: 'https://blog.integ.life/' }).find((c) => c[1] === 'page_view')[2];
  assert.equal(view.page_referrer, '');
  assert.equal(view.page_location, 'https://blog.integ.life/posts/x/');
  assert.equal(run({ hostname: 'localhost' }).length, 0);
});

// Run: node --test scripts/analytics.test.mjs — checks the inline GA snippet in BaseLayout.astro.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const layout = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
const at = layout.indexOf("'G-PW2W0GXC95'");
const start = layout.lastIndexOf('<script is:inline>', at) + '<script is:inline>'.length;
const source = layout.slice(start, layout.indexOf('</script>', at));

function run({ hostname = 'blog.integ.life', pathname = '/posts/x/', search = '', referrer = '', cookie = '' } = {}) {
  const window = {};
  window.top = window.self = window;
  const scripts = [];
  const document = { title: 'Post', referrer, cookie, createElement: () => ({}), head: { append: (s) => scripts.push(s) } };
  const context = { window, document, location: { hostname, pathname, search }, URL, URLSearchParams };
  context.dataLayer = window.dataLayer = [];
  vm.runInNewContext(source, context);
  const commands = Array.from(window.dataLayer, (c) => Array.from(c));
  commands.scripts = scripts;
  commands.window = window;
  commands.document = document;
  return commands;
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
  const other = run({ hostname: 'localhost' });
  assert.equal(other.length, 0);
  assert.equal(other.scripts.length, 0);
});

test('the family GTM loader starts with the same page fields as the page_view', () => {
  const commands = run({ search: '?utm_source=sitecheck&w=ZZMARKERZZ', referrer: 'https://www.google.com/search?q=x' });
  const view = commands.find((c) => c[1] === 'page_view')[2];
  assert.equal(commands.scripts.length, 2);
  const family = commands.scripts[1];
  assert.equal(family.src, '/integ-gtm.js?v=1');
  let started = null;
  commands.window.integGtm = { start: (s) => (started = s) };
  family.onload();
  assert.deepEqual(
    { ...started },
    { ga_id: 'G-PW2W0GXC95', kind: 'content', page_location: view.page_location, page_title: view.page_title, page_referrer: view.page_referrer },
  );
  assert.ok(!JSON.stringify(started).includes('ZZMARKERZZ'));
});

test('internal visits queue nothing and load nothing; ?internal=1 sets the cookie, ?internal=0 clears it', () => {
  const set = run({ search: '?internal=1' });
  assert.equal(set.length, 0);
  assert.equal(set.scripts.length, 0);
  assert.match(set.document.cookie, /^integ_internal=1; Domain=\.integ\.life; Path=\/; Max-Age=63072000; SameSite=Lax; Secure$/);
  const again = run({ cookie: 'a=b; integ_internal=1' });
  assert.equal(again.length, 0);
  assert.equal(again.scripts.length, 0);
  const cleared = run({ search: '?internal=0' });
  assert.match(cleared.document.cookie, /^integ_internal=; Domain=\.integ\.life; Path=\/; Max-Age=0;/);
  assert.equal(cleared.scripts.length, 2);
  assert.ok(cleared.some((c) => c[1] === 'page_view'));
});

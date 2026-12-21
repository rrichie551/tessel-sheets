// Runs the key sidebar flows and every website page in Safari's engine (WebKit) and Firefox.
// On CI: npx playwright install --with-deps webkit firefox && node ui/cross-browser.mjs
// Locally you can pass BROWSERS=chromium and CHROMIUM_PATH to try the script itself.
import { chromium, firefox, webkit } from 'playwright';
import http from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { sidebarHtml } from './preview.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const WEB = path.resolve(here, '../../web');
const ENGINES = { webkit, firefox, chromium };
const NAMES = (process.env.BROWSERS || 'webkit,firefox').split(',');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

const server = http.createServer((req, res) => {
  let f = path.join(WEB, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(8798, r));
const pages = (dir = WEB, rel = '') => readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? pages(path.join(dir, d.name), rel + d.name + '/') : d.name.endsWith('.html') ? [rel + d.name] : []);

let pass = 0, fail = 0;
const failures = [];
const check = (n, ok, d = '') => { if (ok) pass++; else { fail++; failures.push(n + (d ? ': ' + d : '')); } };

for (const name of NAMES) {
  const browser = await ENGINES[name].launch(name === 'chromium' && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : {});

  // Sidebar at 300px (100% zoom) and 240px (125% zoom)
  for (const width of [300, 240]) {
    const tag = `${name} sidebar ${width}px`;
    const ctx = await browser.newContext({ viewport: { width, height: 800 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setContent(sidebarHtml({}), { waitUntil: 'load' });
    await page.click('#btnConnect');
    await page.waitForFunction(() => !document.getElementById('viewMain').hidden);
    await page.waitForFunction(() => document.getElementById('btnFill').textContent === 'Fill 40 rows');
    await page.click('#fillInstruction');
    await page.keyboard.type('Reply to');
    await page.click('.chip >> nth=2');
    check(`${tag}: chip inserts placeholder`, (await page.inputValue('#fillInstruction')) === 'Reply to {{Review}}');
    await page.click('#btnFill');
    await page.waitForFunction(() => !document.getElementById('fillResult').hidden, null, { timeout: 8000 });
    check(`${tag}: fill finishes`, /Filled 38 rows/.test(await page.textContent('#fillResult')));
    const over = async () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`${tag}: fill fits`, (await over()) <= 0, String(await over()));
    await page.click('[data-tab="functions"]');
    check(`${tag}: functions fit`, (await over()) <= 0, String(await over()));
    await page.click('[data-tab="account"]');
    await page.click('[data-interval="month"]');
    check(`${tag}: price toggle`, (await page.textContent('#proPrice')) === '$12');
    await page.click('#btnUpgrade');
    await page.waitForFunction(() => !document.getElementById('checkoutWait').hidden);
    check(`${tag}: checkout opens a tab`, await page.evaluate(() => window.__opened[0].location.href === 'https://checkout.stripe.com/c/pay/pro_month'));
    check(`${tag}: account fits`, (await over()) <= 0, String(await over()));
    await page.click('summary');
    check(`${tag}: own key opens`, await page.evaluate(() => document.getElementById('ownKeyBox').open));
    check(`${tag}: no script errors`, errors.length === 0, errors.join('; '));
    await ctx.close();
  }

  // Website: every page on a phone and a desktop
  for (const p of pages()) {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('response', (r) => { if (r.status() >= 400 && !p.startsWith('404')) errors.push(r.status() + ' ' + r.url()); });
      await page.goto(`http://127.0.0.1:8798/${p}`, { waitUntil: 'load' });
      const r = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, h1: document.querySelectorAll('h1').length }));
      check(`${name} ${p} @${w}: no sideways scroll`, r.over <= 0, String(r.over));
      check(`${name} ${p} @${w}: one h1`, r.h1 === 1);
      check(`${name} ${p} @${w}: no errors`, errors.length === 0, errors.join('; '));
      await ctx.close();
    }
  }
  await browser.close();
}
server.close();
console.log(`cross-browser (${NAMES.join(', ')}): ${pass} passed, ${fail} failed`);
if (fail) { console.log(failures.map((f) => ' - ' + f).join('\n')); process.exit(1); }

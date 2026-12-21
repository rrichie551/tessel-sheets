// Serves web/ locally and checks every page at 10 screen sizes in a real browser.
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const WEB = path.resolve(here, '../../web');
const SHOTS = path.join(here, 'site-shots');
mkdirSync(SHOTS, { recursive: true });
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(WEB, p);
  if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!existsSync(f)) { res.writeHead(404); return res.end('missing'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(8799, r));
const BASE = 'http://127.0.0.1:8799';

function pages(dir = WEB, rel = '') {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? pages(path.join(dir, d.name), rel + d.name + '/') : d.name.endsWith('.html') ? [rel + d.name] : []);
}
const ALL = pages();
const SIZES = [[320, 568], [360, 740], [390, 844], [430, 932], [768, 1024], [820, 1180], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const browser = await puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: true });
let pass = 0, fail = 0;
const failures = [];
const check = (name, ok, d = '') => { if (ok) pass++; else { fail++; failures.push(name + (d ? ': ' + d : '')); } };
const linkStatus = new Map();

for (const p of ALL) {
  for (const [w, h] of SIZES) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('requestfailed', (r) => { if (r.url().startsWith(BASE)) errors.push('failed ' + r.url()); });
    page.on('response', (r) => { if (r.url().startsWith(BASE) && r.status() >= 400 && !p.startsWith('404')) errors.push(r.status() + ' ' + r.url()); });
    await page.setViewport({ width: w, height: h });
    await page.goto(`${BASE}/${p}`, { waitUntil: 'networkidle0' });
    const r = await page.evaluate((isPhone) => {
      const vw = document.documentElement.clientWidth;
      const over = document.documentElement.scrollWidth - vw;
      const h1 = document.querySelectorAll('h1').length;
      const noAlt = [...document.images].filter((i) => !i.hasAttribute('alt')).length;
      const small = [];
      if (isPhone) document.querySelectorAll('a, button, summary, input, select').forEach((el) => {
        const b = el.getBoundingClientRect();
        if (!b.width || getComputedStyle(el).visibility === 'hidden') return;
        if (el.closest('p, li, td, .prose, .crumbs, .footer-links, footer') && el.tagName === 'A') return; // inline text links
        if (b.height < 40 && b.width < 40) small.push((el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 24) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height));
      });
      const links = [...document.querySelectorAll('a[href]')].map((a) => a.href).filter((u) => u.startsWith(location.origin));
      return { over, h1, noAlt, small, links, title: document.title, desc: !!document.querySelector('meta[name=description]') };
    }, w < 500);
    const tag = `${p} @${w}x${h}`;
    check(`${tag} no sideways scroll`, r.over <= 0, String(r.over));
    check(`${tag} one h1`, r.h1 === 1, String(r.h1));
    check(`${tag} images have alt`, r.noAlt === 0);
    check(`${tag} tap targets`, r.small.length === 0, r.small.slice(0, 4).join('; '));
    check(`${tag} no errors`, errors.length === 0, errors.slice(0, 3).join('; '));
    if (w === 1280) {
      check(`${p} has title and description`, r.title.length > 10 && r.desc);
      r.links.forEach((u) => linkStatus.set(u.split('#')[0], p));
    }
    const name = p.replace(/\//g, '_').replace('.html', '');
    if (['index.html', 'pricing.html', 'functions/tessel-classify.html', 'guides/how-to-use-ai-in-google-sheets.html'].includes(p) && [390, 820, 1440].includes(w)) {
      await page.screenshot({ path: path.join(SHOTS, `${name}-${w}.png`), fullPage: true });
    }
    await page.close();
  }
}
for (const [u, from] of linkStatus) {
  const res = await fetch(u);
  check(`link ${u.replace(BASE, '')} (from ${from})`, res.ok, String(res.status));
}
await browser.close();
server.close();
console.log(`website: ${ALL.length} pages x ${SIZES.length} sizes, ${pass} passed, ${fail} failed`);
if (fail) { console.log(failures.slice(0, 40).map((f) => ' - ' + f).join('\n')); process.exit(1); }

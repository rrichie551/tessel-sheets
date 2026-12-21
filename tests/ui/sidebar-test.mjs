// Real-browser checks of the sidebar at the widths Sheets uses (300px at 100% zoom, 240px at 125%, 200px at 150%).
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { sidebarHtml } from './preview.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const SHOTS = path.join(here, 'shots');
mkdirSync(SHOTS, { recursive: true });
const SIZES = [[300, 640], [300, 900], [240, 640], [200, 560]];
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) pass++; else { fail++; failures.push(name + (detail ? ': ' + detail : '')); }
}

const browser = await puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(scenario, size, tab = '') {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setViewport({ width: size[0], height: size[1], deviceScaleFactor: 2 });
  await page.setContent(sidebarHtml(scenario, tab), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await wait(250);
  page.__errors = errors;
  return page;
}

async function layoutChecks(page, label) {
  const r = await page.evaluate(() => {
    const vw = window.innerWidth;
    const over = document.documentElement.scrollWidth - vw;
    const clipped = [];
    const small = [];
    document.querySelectorAll('button, select, input, textarea, a, summary').forEach((el) => {
      const b = el.getBoundingClientRect();
      if (!b.width || el.closest('[hidden]') || getComputedStyle(el).visibility === 'hidden' || getComputedStyle(el).opacity === '0') return;
      if (b.right > vw + 0.5 || b.left < -0.5) clipped.push((el.id || el.textContent.trim().slice(0, 20)) + ' x=' + Math.round(b.left) + '-' + Math.round(b.right));
      if (el.scrollWidth > el.clientWidth + 1 && el.tagName === 'BUTTON' && !el.classList.contains('busy')) clipped.push('text overflow: ' + (el.id || el.textContent.trim().slice(0, 20)));
      const minH = el.classList.contains('link-btn') || el.tagName === 'A' ? 18 : 24;
      if (b.height < minH) small.push((el.id || el.textContent.trim().slice(0, 20)) + ' h=' + Math.round(b.height));
    });
    return { over, clipped, small };
  });
  check(`${label}: no horizontal scroll`, r.over <= 0, String(r.over));
  check(`${label}: nothing cut off`, r.clipped.length === 0, r.clipped.join('; '));
  check(`${label}: controls big enough to click`, r.small.length === 0, r.small.join('; '));
  check(`${label}: no script errors`, page.__errors.length === 0, page.__errors.join('; '));
}

const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true });
const visible = (page, sel) => page.$eval(sel, (el) => !el.closest('[hidden]') && el.getBoundingClientRect().height > 0).catch(() => false);

for (const size of SIZES) {
  const tag = `${size[0]}x${size[1]}`;

  // Welcome -> connect -> Fill
  let page = await open({}, size);
  await layoutChecks(page, `welcome ${tag}`);
  if (size[0] === 300 && size[1] === 640) { await wait(1400); await shot(page, 'welcome'); }
  await page.click('#btnConnect');
  await page.waitForFunction(() => !document.getElementById('viewMain').hidden, { timeout: 3000 });
  await wait(250);
  check(`connect ${tag}: lands on Fill`, await visible(page, '#panelFill'));
  check(`connect ${tag}: Fill button counts rows`, (await page.$eval('#btnFill', (b) => b.textContent)) === 'Fill 40 rows');
  check(`connect ${tag}: target defaults to the selected empty-ish column`, (await page.$eval('#fillTarget', (s) => s.value)) === 'D');
  const chips = await page.$$eval('.chip', (c) => c.map((x) => x.textContent));
  check(`connect ${tag}: column chips`, chips.join('|') === '+Customer|+Product|+Review', chips.join('|'));
  await page.click('#fillInstruction');
  await page.keyboard.type('Write a warm one-line reply to');
  await page.click('.chip:nth-child(3)');
  check(`chips ${tag}: insert placeholder`, (await page.$eval('#fillInstruction', (t) => t.value)) === 'Write a warm one-line reply to {{Review}}');
  await layoutChecks(page, `fill ${tag}`);
  if (size[0] === 300 && size[1] === 900) await shot(page, 'fill-ready');

  // Smart needs Pro: shows a hint, does not switch
  await page.click('[data-quality="smart"]');
  check(`smart ${tag}: free user sees hint`, await visible(page, '#smartHint'));
  check(`smart ${tag}: stays on Fast`, await page.$eval('[data-quality="fast"]', (b) => b.classList.contains('on')));

  await page.click('#btnFill');
  check(`fill ${tag}: progress shows`, await visible(page, '#fillProgress'));
  if (size[0] === 300 && size[1] === 900) { await wait(90); await shot(page, 'fill-running'); }
  await page.waitForFunction(() => !document.getElementById('fillResult').hidden, { timeout: 5000 });
  const result = await page.$eval('#fillResult', (b) => b.textContent);
  check(`fill ${tag}: result summary`, /Filled 38 rows/.test(result) && /2 rows skipped/.test(result), result);
  await wait(900);
  check(`fill ${tag}: one gentle nudge after first success`, await visible(page, '#fillNudge'));
  if (size[0] === 300 && size[1] === 900) await shot(page, 'fill-done');
  await layoutChecks(page, `fill done ${tag}`);
  await page.click('#btnNudgeClose');
  await wait(150);
  check(`nudge ${tag}: dismiss works and is remembered`, !(await visible(page, '#fillNudge')) && (await page.evaluate(() => window.__calls.includes('sb_nudgeSeen'))));
  check(`footer ${tag}: usage updates`, /23 calls left/.test(await page.$eval('#footText', (e) => e.textContent)), await page.$eval('#footText', (e) => e.textContent));

  // Functions tab
  await page.click('[data-tab="functions"]');
  await wait(300);
  check(`functions ${tag}: 8 functions`, (await page.$$('.fn')).length === 8);
  await layoutChecks(page, `functions ${tag}`);
  if (size[0] === 300 && size[1] === 900) await shot(page, 'functions');
  await page.click('.fn .btn');
  await page.waitForFunction(() => !document.getElementById('toast').hidden, { timeout: 2000 });
  check(`insert ${tag}: toast`, /Inserted in D2/.test(await page.$eval('#toast', (t) => t.textContent)));
  await page.click('#btnFreeze');
  await page.waitForFunction(() => !document.getElementById('freezeMsg').hidden, { timeout: 2000 });
  check(`freeze ${tag}: message`, /12 formulas frozen/.test(await page.$eval('#freezeMsg', (t) => t.textContent)));

  // Account: price toggle and checkout
  await page.click('[data-tab="account"]');
  await wait(300);
  check(`account ${tag}: usage numbers`, (await page.$eval('#usageUsed', (e) => e.textContent)) !== '');
  check(`account ${tag}: yearly shown first`, (await page.$eval('#proPrice', (e) => e.textContent)) === '$8');
  await layoutChecks(page, `account ${tag}`);
  if (size[0] === 300 && size[1] === 900) await shot(page, 'account-free');
  await page.click('[data-interval="month"]');
  check(`account ${tag}: monthly price`, (await page.$eval('#proPrice', (e) => e.textContent)) === '$12');
  await page.click('#btnUpgrade');
  await page.waitForFunction(() => !document.getElementById('checkoutWait').hidden, { timeout: 3000 });
  const opened = await page.evaluate(() => window.__opened.map((w) => w.location.href));
  check(`checkout ${tag}: opens Stripe in a new tab (no popup block)`, opened[0] === 'https://checkout.stripe.com/c/pay/pro_month', opened.join(','));
  await page.evaluate(() => { window.__becomePro = true; window.dispatchEvent(new Event('focus')); });
  await page.waitForFunction(() => !document.getElementById('planPro').hidden, { timeout: 3000 });
  check(`checkout ${tag}: plan flips to Pro after paying`, /Welcome to Pro/.test(await page.$eval('#toast', (t) => t.textContent)));
  check(`checkout ${tag}: pill says Pro`, (await page.$eval('#planPill', (e) => e.textContent)) === 'Pro');
  check(`checkout ${tag}: pill stays small`, (await page.$eval('#planPill', (e) => e.getBoundingClientRect().height)) <= 26);
  await layoutChecks(page, `account pro ${tag}`);
  if (size[0] === 300 && size[1] === 900) await shot(page, 'account-pro');
  await page.close();

  // Limit reached during Fill
  page = await open({ connected: true, limitAfter: 20 }, size);
  await page.waitForFunction(() => document.getElementById('btnFill').textContent === 'Fill 40 rows', { timeout: 3000 });
  await page.type('#fillInstruction', 'Summarize {{Review}}');
  await page.click('#btnFill');
  await page.waitForFunction(() => !document.getElementById('fillResult').hidden, { timeout: 5000 });
  const lim = await page.$eval('#fillResult', (b) => ({ cls: b.className, text: b.textContent }));
  check(`limit ${tag}: calm warning with options`, lim.cls.includes('warn') && /See Pro/.test(lim.text) && /own key/.test(lim.text), lim.text);
  check(`limit ${tag}: no nudge on top of the warning`, !(await visible(page, '#fillNudge')));
  await layoutChecks(page, `limit ${tag}`);
  if (size[0] === 300 && size[1] === 900) await shot(page, 'fill-limit');
  await page.click('#fillResult [data-goto-ownkey]');
  await wait(200);
  check(`limit ${tag}: own key link opens the key form`, await page.$eval('#ownKeyBox', (d) => d.open));
  await page.type('#ownKeyInput', 'short');
  await page.click('#btnSaveKey');
  await page.waitForFunction(() => !document.getElementById('toast').hidden, { timeout: 2000 });
  check(`own key ${tag}: short key refused with reason`, /too short/.test(await page.$eval('#toast', (t) => t.textContent)));
  await page.$eval('#ownKeyInput', (i) => (i.value = ''));
  await page.type('#ownKeyInput', 'AIzaSyD-test-key-abcdefghijk');
  await page.click('#btnSaveKey');
  await page.waitForFunction(() => !document.getElementById('ownKeySet').hidden, { timeout: 2000 });
  check(`own key ${tag}: saved state`, /Gemini key AIza…hijk/.test(await page.$eval('#ownKeyText', (t) => t.textContent)));
  await layoutChecks(page, `own key ${tag}`);
  await page.close();

  // Own key without an account, from the welcome screen
  page = await open({}, size);
  await page.click('[data-goto-ownkey]');
  await wait(200);
  check(`own key only ${tag}: account shows connect card`, await visible(page, '#acctConnect'));
  await layoutChecks(page, `own key only ${tag}`);
  await page.close();

  // Function guide opened from the menu
  page = await open({ connected: true }, size, 'functions');
  await wait(200);
  check(`menu guide ${tag}: opens on Functions`, await visible(page, '#panelFunctions'));
  await page.close();
}

// Keyboard: every control reachable with Tab and has a visible focus ring
{
  const page = await open({ connected: true }, [300, 900]);
  const seen = new Set();
  let ringless = [];
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return { id: el.id || el.className || el.tagName, ring: s.outlineStyle !== 'none' || s.boxShadow !== 'none' };
    });
    if (!info) continue;
    seen.add(info.id);
    if (!info.ring) ringless.push(info.id);
  }
  check('keyboard: many controls reachable', seen.size >= 8, String(seen.size));
  check('keyboard: focus is visible', ringless.length === 0, ringless.join(', '));
  await page.close();
}

// Reduced motion
{
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setViewport({ width: 300, height: 640 });
  await page.setContent(sidebarHtml({}), { waitUntil: 'load' });
  const anim = await page.$eval('.welcome-grid .on', (e) => getComputedStyle(e).animationName);
  check('reduced motion: animations off', anim === 'none', anim);
  await page.close();
}

await browser.close();
console.log(`sidebar UI: ${pass} passed, ${fail} failed`);
if (fail) { console.log(failures.map((f) => ' - ' + f).join('\n')); process.exit(1); }

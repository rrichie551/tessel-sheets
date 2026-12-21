// Renders brand and store images: Marketplace icons, card banner, 5 screenshots (1280x800),
// website icons and the social preview image. Output: store/ and web/.
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { sidebarHtml } from './preview.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(here, '../..');
const STORE = path.join(ROOT, 'store');
const WEB = path.join(ROOT, 'web');
mkdirSync(path.join(STORE, 'marketplace'), { recursive: true });
const NM = path.resolve(here, '../node_modules');
const font = (pkg, file) => 'data:font/woff2;base64,' + readFileSync(path.join(NM, pkg, 'files', file)).toString('base64');
const FONTS = `@font-face{font-family:'Geist';font-weight:100 900;src:url(${font('@fontsource-variable/geist', 'geist-latin-wght-normal.woff2')})}
@font-face{font-family:'Geist Mono';font-weight:100 900;src:url(${font('@fontsource-variable/geist-mono', 'geist-mono-latin-wght-normal.woff2')})}
@font-face{font-family:'Instrument Serif';src:url(${font('@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2')})}
@font-face{font-family:'Instrument Serif';font-style:italic;src:url(${font('@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2')})}`;

const BASE_CSS = `${FONTS}
*{box-sizing:border-box}html,body{margin:0}
body{font-family:Geist,sans-serif;color:#1C1B18;background:#F6F3EC;-webkit-font-smoothing:antialiased}
.serif{font-family:'Instrument Serif',serif;font-weight:400}.serif em{color:#2F5D46}`;

const MARK = (size, stroke = 1.2) => `<svg width="${size}" height="${size}" viewBox="0 0 20 20"><rect x="1.5" y="1.5" width="7.5" height="7.5" rx="2.2" fill="none" stroke="#1C1B18" stroke-width="${stroke}"/><rect x="11" y="1.5" width="7.5" height="7.5" rx="2.2" fill="none" stroke="#1C1B18" stroke-width="${stroke}"/><rect x="1.5" y="11" width="7.5" height="7.5" rx="2.2" fill="none" stroke="#1C1B18" stroke-width="${stroke}"/><rect x="11" y="11" width="7.5" height="7.5" rx="2.2" fill="#2F5D46"/></svg>`;

const browser = await puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function render(html, w, h, out, opts = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: opts.scale || 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await wait(150);
  await page.screenshot({ path: out, omitBackground: !!opts.transparent, clip: { x: 0, y: 0, width: w, height: h } });
  await page.close();
}

// ---------- Icons ----------
function iconHtml(px, pad, radius, bg = '#F6F3EC') {
  const inner = px - pad * 2;
  const stroke = px <= 32 ? 1.7 : px <= 64 ? 1.4 : 1.2;
  return `<html><head><style>${BASE_CSS} body{background:transparent} .i{width:${px}px;height:${px}px;border-radius:${radius}px;background:${bg};display:grid;place-items:center}</style></head><body><div class="i">${MARK(inner, stroke)}</div></body></html>`;
}
await render(iconHtml(128, 22, 28), 128, 128, path.join(STORE, 'marketplace/icon-128.png'), { transparent: true });
await render(iconHtml(32, 3, 7), 32, 32, path.join(STORE, 'marketplace/icon-32.png'), { transparent: true });
await render(iconHtml(120, 20, 26), 120, 120, path.join(STORE, 'marketplace/oauth-logo-120.png'), { transparent: true });
await render(iconHtml(192, 34, 0), 192, 192, path.join(WEB, 'icon-192.png'));
await render(iconHtml(512, 110, 0), 512, 512, path.join(WEB, 'icon-512.png'));
await render(iconHtml(180, 32, 0), 180, 180, path.join(WEB, 'apple-touch-icon.png'));

// ---------- Card banner 220x140 ----------
await render(`<html><head><style>${BASE_CSS}
body{width:220px;height:140px;padding:18px 18px;display:flex;flex-direction:column;justify-content:space-between;background:#F6F3EC}
.row{display:flex;align-items:center;gap:8px}.w{font:26px/1 'Instrument Serif'}
.cells{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.cells span{height:14px;border-radius:4px;border:1px solid #E4DED2;background:#FFFDF8}.cells .on{background:#2F5D46;border-color:#2F5D46}
.t{font:13px/1.2 'Instrument Serif';color:#57534B}.t em{color:#2F5D46}
</style></head><body><div class="row">${MARK(22)}<span class="w">Tessel</span></div><div class="t">AI formulas, <em>cell</em> by cell</div>
<div class="cells"><span></span><span class="on"></span><span></span><span></span><span></span><span></span><span class="on"></span><span></span></div></body></html>`, 220, 140, path.join(STORE, 'marketplace/card-banner-220x140.png'));

// ---------- Social preview 1200x630 ----------
const OG = (title, sub) => `<html><head><style>${BASE_CSS}
body{width:1200px;height:630px;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between;background:#F6F3EC;position:relative;overflow:hidden}
.b{display:flex;align-items:center;gap:14px;font:40px/1 'Instrument Serif'}
h1{font:400 92px/1.0 'Instrument Serif';letter-spacing:-.02em;margin:0;max-width:820px}h1 em{color:#2F5D46}
p{font:26px/1.4 Geist;color:#57534B;margin:0;max-width:760px}
.g{position:absolute;right:70px;top:70px;display:grid;grid-template-columns:repeat(3,54px);gap:10px}.g span{height:54px;border-radius:14px;border:1.5px solid #E4DED2;background:#FFFDF8}.g .on{background:#2F5D46;border-color:#2F5D46}
</style></head><body><div class="b">${MARK(40)}Tessel</div><div class="g"><span></span><span></span><span></span><span></span><span class="on"></span><span></span><span></span><span class="on"></span><span class="on"></span></div>
<div><h1>${title}</h1></div><p>${sub}</p></body></html>`;
await render(OG('Write what you want. Tessel <em>fills</em> the column.', 'AI formulas for Google Sheets. Classify, extract, translate and summarize a whole column.'), 1200, 630, path.join(WEB, 'og.png'));

// ---------- Sidebar captures ----------
async function sidebarShot(scenario, tab, prep, out) {
  const page = await browser.newPage();
  await page.setViewport({ width: 300, height: 720, deviceScaleFactor: 2 });
  await page.setContent(sidebarHtml(scenario, tab), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await wait(400);
  if (prep) await prep(page);
  await wait(300);
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 300, height: 720 } });
  await page.close();
  return 'data:image/png;base64,' + readFileSync(out).toString('base64');
}
const TMP = path.join(here, 'shots');
mkdirSync(TMP, { recursive: true });
const productCtx = { sheetName: 'Catalog', columns: [{ letter: 'A', name: 'SKU' }, { letter: 'B', name: 'Product' }, { letter: 'C', name: 'Color' }, { letter: 'D', name: 'Description' }, { letter: 'E', name: '' }], lastRow: 201, startRow: 2, endRow: 201, rowCount: 200, fromSelection: false, selectedColumn: 'D' };
const sbFill = await sidebarShot({ connected: true, plan: 'pro', ctx: productCtx }, 'fill', async (p) => {
  await p.type('#fillInstruction', 'Write a 30-word product description for {{Product}} in {{Color}}. Warm, no hype.');
  await p.evaluate(() => {
    document.getElementById('btnFill').hidden = true;
    document.getElementById('fillProgress').hidden = false;
    document.getElementById('fillBar').style.width = '62%';
    document.getElementById('fillStatus').textContent = 'Filled 124 of 200';
  });
}, path.join(TMP, 'store-sb-fill.png'));
const sbFunctions = await sidebarShot({ connected: true }, 'functions', null, path.join(TMP, 'store-sb-functions.png'));
const sbAccount = await sidebarShot({ connected: true }, 'account', null, path.join(TMP, 'store-sb-account.png'));
const sbWelcome = await sidebarShot({}, '', async () => wait(1300), path.join(TMP, 'store-sb-welcome.png'));

// ---------- Screenshots 1280x800 ----------
function sheet({ title, ref, formula, headers, rows, widths, highlightCol, fillCount, extra = '' }) {
  const cols = headers.map((_, i) => String.fromCharCode(65 + i));
  const grid = `${widths.map((w) => w + 'px').join(' ')}`;
  const head = `<div class="r h"><div class="n"></div>${cols.map((c, i) => `<div class="c${i === highlightCol ? ' hl' : ''}">${c}</div>`).join('')}</div>`;
  const hdr = `<div class="r"><div class="n">1</div>${headers.map((h, i) => `<div class="c b${i === highlightCol ? ' tc' : ''}">${h}</div>`).join('')}</div>`;
  const body = rows.map((r, ri) => `<div class="r"><div class="n">${ri + 2}</div>${r.map((v, ci) => {
    const filled = ci === highlightCol && ri < fillCount;
    const pending = ci === highlightCol && ri >= fillCount;
    return `<div class="c${filled ? ' ai' : ''}${pending ? ' wait' : ''}${ri === 0 && ci === highlightCol ? ' sel' : ''}">${pending ? '' : v}</div>`;
  }).join('')}</div>`).join('');
  return `<div class="win"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="doc">${title}</span></div>
  <div class="fx"><span class="ref">${ref}</span><span class="fxl">fx</span><span class="f">${formula}</span></div>
  <div class="grid" style="--cols:28px ${grid}">${head}${hdr}${body}</div>${extra}</div>`;
}
const SHOT_CSS = `${BASE_CSS}
body{width:1280px;height:800px;overflow:hidden;background:#F6F3EC;position:relative}
.cap{position:absolute;left:64px;top:56px;width:1150px}
.cap h1{font:400 50px/1.05 'Instrument Serif';letter-spacing:-.015em;margin:0}.cap h1 em{color:#2F5D46}
.cap p{font:18px/1.5 Geist;color:#57534B;margin:12px 0 0;max-width:640px}
.stage{position:absolute;left:64px;right:64px;top:228px;bottom:0;display:flex;gap:22px;align-items:flex-start}
.win{flex:1;background:#FFFDF8;border:1px solid #E4DED2;border-radius:14px 14px 0 0;box-shadow:0 30px 60px -30px rgba(28,27,24,.25);overflow:hidden;height:600px}
.bar{height:40px;display:flex;align-items:center;gap:14px;padding:0 16px;border-bottom:1px solid #EDE8DE;font-size:13px;color:#57534B}
.dots{display:flex;gap:6px}.dots i{width:10px;height:10px;border-radius:50%;background:#E4DED2;display:block}
.doc{font-weight:500;color:#1C1B18}
.fx{height:36px;display:flex;align-items:center;gap:12px;padding:0 14px;border-bottom:1px solid #EDE8DE;font:13px 'Geist Mono';color:#1C1B18}
.ref{width:44px;color:#8B867B;font-size:12px}.fxl{font:italic 16px 'Instrument Serif';color:#8B867B}.f{color:#234735}
.grid{display:grid;font-size:13px}
.r{display:grid;grid-template-columns:var(--cols)}
.n{background:#FAF7F1;color:#8B867B;font-size:11px;display:flex;align-items:center;justify-content:center;border-right:1px solid #EDE8DE;border-bottom:1px solid #EDE8DE}
.c{padding:0 12px;height:38px;display:flex;align-items:center;border-right:1px solid #EDE8DE;border-bottom:1px solid #EDE8DE;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r.h .c{height:26px;justify-content:center;background:#FAF7F1;color:#8B867B;font-size:11px}
.r.h .c.hl{background:#E3ECE5;color:#2F5D46}
.c.b{font-weight:600}.c.tc{color:#2F5D46}
.c.ai{color:#234735;background:linear-gradient(90deg,rgba(227,236,229,.55),rgba(227,236,229,0))}
.c.wait{background:repeating-linear-gradient(90deg,#F1EEE6 0 40%,#F7F4EE 40% 100%);opacity:.7}
.c.sel{box-shadow:inset 0 0 0 2px #2F5D46}
.side{width:300px;flex:none;height:600px;border-radius:14px 14px 0 0;overflow:hidden;border:1px solid #E4DED2;box-shadow:0 30px 60px -30px rgba(28,27,24,.25)}
.side img{width:300px;display:block}
.menu{position:absolute;left:260px;top:120px;background:#FFFDF8;border:1px solid #E4DED2;border-radius:10px;box-shadow:0 16px 40px -12px rgba(28,27,24,.25);padding:6px;font-size:13px;width:280px}
.menu div{padding:9px 12px;border-radius:6px;color:#1C1B18}.menu .on{background:#E3ECE5;color:#234735;font-weight:500}.menu .sep{height:1px;background:#EDE8DE;padding:0;margin:4px 0}
.stat{position:absolute;right:20px;bottom:24px;background:#FFFDF8;border:1px solid #E4DED2;border-radius:12px;padding:14px 16px;font-size:13px;width:220px;box-shadow:0 16px 40px -20px rgba(28,27,24,.2)}
.stat b{font-weight:500}.stat .l{display:flex;justify-content:space-between;padding:5px 0;border-top:1px solid #EDE8DE}.stat .l:first-of-type{border-top:0}
`;
const page = (caption, sub, stage) => `<html><head><style>${SHOT_CSS}</style></head><body><div class="cap"><h1>${caption}</h1><p>${sub}</p></div><div class="stage">${stage}</div></body></html>`;

const tickets = [
  ['T-1042', 'I was charged twice for March', 'Billing'],
  ['T-1043', 'Export does nothing when I click it on Safari', 'Bug'],
  ['T-1044', 'Could you add a dark mode for late nights?', 'Feature request'],
  ['T-1045', 'Please resend the invoice with our VAT number', 'Billing'],
  ['T-1046', 'The app freezes when I paste 500 rows', 'Bug'],
  ['T-1047', 'Would love a way to schedule exports', 'Feature request'],
  ['T-1048', 'Can I move my seat to a teammate?', 'Other'],
  ['T-1049', 'Refund for the annual plan, please', 'Billing'],
  ['T-1050', 'Charts disappear after I rename a sheet', 'Bug'],
  ['T-1051', 'An API for adding rows would be great', 'Feature request'],
  ['T-1052', 'Login code email never arrives', 'Bug'],
  ['T-1053', 'Do you offer discounts for schools?', 'Other'],
  ['T-1054', 'Card declined but the bank says it is fine', 'Billing'],
];
const reviews = [
  ['Ana Ruiz', 'The linen throw is softer than I expected', 'Thank you, Ana. We are so glad the throw feels as good as it looks.'],
  ['Ben Ota', 'Arrived late but the mug is lovely', 'Sorry about the wait, Ben, and thank you for giving the mug a chance.'],
  ['Cleo Hart', 'Colour was a bit darker than the photo', 'Thanks, Cleo. We will retake that photo so it shows the true shade.'],
  ['Dev Patel', 'Best candle I have bought this year', 'That made our day, Dev. Enjoy every evening with it.'],
  ['Eli Moss', 'Packaging was beautiful and plastic free', 'Thank you, Eli. Less plastic is something we care about too.'],
  ['Faye Lin', 'The handle on the jug feels a little loose', 'Sorry, Faye. Reply to this email and we will send a new one.'],
  ['Gus Brandt', 'Great quality, will order again', 'Thank you, Gus. We look forward to the next one.'],
  ['Hana Sato', 'The bowl chipped after a week', 'We are sorry, Hana. A replacement is on its way to you.'],
  ['Ivo Kral', 'Lovely gift box for my mum', 'How kind, Ivo. We hope your mum loves it.'],
  ['June Park', 'Smells exactly like a forest after rain', 'That is the idea, June. Thank you for noticing.'],
  ['Kai Ross', 'Fast shipping to Canada', 'Thanks, Kai. Glad it reached you quickly.'],
  ['Lea Novak', 'The towel shed a bit in the first wash', 'Thanks for telling us, Lea. That settles after two washes.'],
  ['Mo Aziz', 'Customer service sorted my order in minutes', 'Thank you, Mo. We will pass that on to the team.'],
];
const products = [
  ['LN-01', 'Linen throw', 'Oat', 'A soft, stonewashed linen throw in warm oat that gets better with every wash.'],
  ['LN-02', 'Linen throw', 'Sage', 'Stonewashed linen in a calm sage green, made for slow mornings on the sofa.'],
  ['MG-11', 'Stoneware mug', 'Moss', 'A hand-glazed stoneware mug in deep moss, sized for a proper morning coffee.'],
  ['MG-12', 'Stoneware mug', 'Chalk', 'A chalk-white glazed mug with a wide handle and a weight that feels right.'],
  ['CN-20', 'Soy candle', 'Cedar', 'A cedar and smoke soy candle that burns clean for about forty quiet evenings.'],
  ['CN-21', 'Soy candle', 'Fig', 'Ripe fig and green leaves in a slow-burning soy candle with a cotton wick.'],
  ['BW-30', 'Serving bowl', 'Sand', 'A wide serving bowl in sand glaze, made for salads, fruit and shared tables.'],
  ['BW-31', 'Serving bowl', 'Ink', 'A deep ink-blue serving bowl that makes simple food look considered.'],
  ['TW-40', 'Bath towel', 'Clay', ''], ['TW-41', 'Bath towel', 'Stone', ''], ['JG-50', 'Water jug', 'Clear', ''],
  ['JG-51', 'Water jug', 'Amber', ''], ['PL-60', 'Side plate', 'Oat', ''],
];

const shots = [
  ['1-fills-the-column', page('Write what you want. Tessel <em>fills</em> the column.', 'One instruction, one answer per row. Plain text you can sort, filter and send.',
    sheet({ title: 'Customer reviews', ref: 'C2', formula: '=TESSEL("Write a warm one-line reply to", B2)', headers: ['Customer', 'Review', 'Reply'], rows: reviews, widths: [130, 330, 430], highlightCol: 2, fillCount: 9 }) + `<div class="side"><img src="${sbWelcome}" alt=""></div>`)],
  ['2-classify', page('Sort tickets, leads and reviews into <em>your</em> categories', 'TESSEL_CLASSIFY returns exactly one of your labels, so the column is ready to count.',
    sheet({ title: 'Support inbox', ref: 'C2', formula: '=TESSEL_CLASSIFY(B2:B14, "Billing, Bug, Feature request, Other")', headers: ['Ticket', 'Message', 'Category'], rows: tickets, widths: [110, 560, 460], highlightCol: 2, fillCount: 13,
      extra: `<div class="stat"><div class="l"><span>Billing</span><b>4</b></div><div class="l"><span>Bug</span><b>4</b></div><div class="l"><span>Feature request</span><b>3</b></div><div class="l"><span>Other</span><b>2</b></div></div>` }))],
  ['3-fill-rows', page('Fill hundreds of rows with <em>one</em> instruction', 'Point at your other columns with {{Product}} and {{Color}}. Watch it work, stop any time.',
    sheet({ title: 'Product catalog', ref: 'D2', formula: 'Filled by Tessel as plain text', headers: ['SKU', 'Product', 'Color', 'Description'], rows: products, widths: [80, 140, 90, 492], highlightCol: 3, fillCount: 8 }) + `<div class="side"><img src="${sbFill}" alt=""></div>`)],
  ['4-functions', page('Eight AI functions, each with <em>examples</em>', 'Click a cell and press Insert. Each function does one job, so results stay predictable.',
    sheet({ title: 'Leads', ref: 'C2', formula: '=TESSEL_EXTRACT(B2, "company name")', headers: ['Email', 'Signature', 'Company'], rows: [
      ['ana@northwind.co', 'Ana Ruiz, Head of Ops, Northwind Traders', 'Northwind Traders'], ['ben@acmebikes.com', 'Ben Ota | Acme Bikes | Portland', 'Acme Bikes'],
      ['cleo@hart.studio', 'Cleo Hart, founder at Hart Studio', 'Hart Studio'], ['dev@lumen.io', 'Dev Patel, CTO, Lumen Labs Inc.', 'Lumen Labs'],
      ['eli@moss.coffee', 'Eli Moss, Moss Coffee Roasters', 'Moss Coffee Roasters'], ['faye@lin.design', 'Faye Lin Design, Seattle', 'Faye Lin Design'],
      ['gus@brandt.de', 'Gus Brandt, Brandt GmbH, Berlin', 'Brandt GmbH'], ['hana@sato.jp', 'Hana Sato, Sato Ceramics', 'Sato Ceramics'],
      ['ivo@kral.cz', 'Ivo Kral, sales, Kral Glassworks', 'Kral Glassworks'], ['june@parkandco.com', 'June Park, Park & Co.', 'Park & Co.'],
      ['kai@ross.ca', 'Kai Ross, Ross Outdoor', 'Ross Outdoor'], ['lea@novak.si', 'Lea Novak, Novak Textiles', 'Novak Textiles'], ['mo@aziz.ae', 'Mo Aziz, Aziz Trading LLC', 'Aziz Trading']],
      widths: [170, 330, 302], highlightCol: 2, fillCount: 13 }) + `<div class="side"><img src="${sbFunctions}" alt=""></div>`)],
  ['5-usage', page('Clear usage, free repeats, results you can <em>freeze</em>', 'Recalculation never costs twice. Freeze results to plain text whenever you are done.',
    sheet({ title: 'Support inbox', ref: 'C2', formula: '=TESSEL_CLASSIFY(B2:B14, "Billing, Bug, Feature request, Other")', headers: ['Ticket', 'Message', 'Category'], rows: tickets, widths: [100, 420, 280], highlightCol: 2, fillCount: 13,
      extra: `<div class="menu"><div>Open Tessel</div><div class="on">Turn AI formulas into values</div><div class="sep"></div><div>Function guide</div></div>` }) + `<div class="side"><img src="${sbAccount}" alt=""></div>`)],
];
for (const [name, html] of shots) await render(html, 1280, 800, path.join(STORE, 'marketplace', `screenshot-${name}.png`));
await browser.close();
console.log('images written');

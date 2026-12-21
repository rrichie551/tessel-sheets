// Builds a stand-alone copy of the sidebar with a fake google.script.run, for browser tests and store images.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const ADDON = path.resolve(here, '../../addon');
const NM = path.resolve(here, '../node_modules');

function fontFaces() {
  const f = (pkg, file) => 'data:font/woff2;base64,' + readFileSync(path.join(NM, pkg, 'files', file)).toString('base64');
  return `<style>
@font-face{font-family:'Geist';font-weight:100 900;src:url(${f('@fontsource-variable/geist', 'geist-latin-wght-normal.woff2')}) format('woff2');}
@font-face{font-family:'Geist Mono';font-weight:100 900;src:url(${f('@fontsource-variable/geist-mono', 'geist-mono-latin-wght-normal.woff2')}) format('woff2');}
@font-face{font-family:'Instrument Serif';font-style:normal;src:url(${f('@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2')}) format('woff2');}
@font-face{font-family:'Instrument Serif';font-style:italic;src:url(${f('@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2')}) format('woff2');}
</style>`;
}

const MOCK = `<script>
(function(){
  var S = window.__scenario || {};
  var free = { email: 'maya@northwind.co', plan: 'free', interval: null, periodEnd: null, used: 37, limit: 100, packCalls: 0, remaining: 63, resetsAt: '2027-01-01T00:00:00.000Z', showFillNudge: true, canManageBilling: false };
  var pro = { email: 'maya@northwind.co', plan: 'pro', interval: 'year', periodEnd: 1798761600, used: 1240, limit: 5000, packCalls: 0, remaining: 3760, resetsAt: '2027-01-01T00:00:00.000Z', showFillNudge: false, canManageBilling: true };
  var state = { connected: !!S.connected, account: S.connected ? (S.plan === 'pro' ? pro : free) : null, ownKey: S.ownKey ? { provider: 'gemini', masked: 'AIza…x9Qe' } : null, site: 'https://tessel-ai.com' };
  if (S.account) Object.assign(state.account, S.account);
  var ctx = S.ctx || { sheetName: 'Reviews', columns: [{letter:'A',name:'Customer'},{letter:'B',name:'Product'},{letter:'C',name:'Review'},{letter:'D',name:'Reply'},{letter:'E',name:''}], lastRow: 41, startRow: 2, endRow: 41, rowCount: 40, fromSelection: false, selectedColumn: 'D' };
  window.__calls = [];
  window.__opened = [];
  window.open = function(u){ var w = { closed: false, document: { write: function(){} }, location: {}, close: function(){ this.closed = true; } }; window.__opened.push(w); return w; };
  var api = {
    sb_getState: function(){ return state; },
    sb_refresh: function(){ if (window.__becomePro) { state.account = pro; } return state; },
    sb_connect: function(){ state.connected = true; state.account = free; return state; },
    sb_sheetContext: function(){ return ctx; },
    sb_fillChunk: function(cfg, offset, size){
      var left = cfg.endRow - cfg.startRow + 1 - offset; var n = Math.min(size, left);
      if (S.limitAfter !== undefined && offset >= S.limitAfter) return { done: false, processed: n, written: 0, skipped: 0, failed: n, limitReached: true, error: 'No Tessel calls left this month.', account: Object.assign({}, free, { used: 100, remaining: 0 }) };
      state.account = state.account && Object.assign({}, state.account, { used: state.account.used + n, remaining: Math.max(0, state.account.remaining - n) });
      return { done: offset + n >= cfg.endRow - cfg.startRow + 1, processed: n, written: n - (offset === 0 ? 2 : 0), skipped: offset === 0 ? 2 : 0, failed: 0, limitReached: false, account: state.account };
    },
    sb_insertFormula: function(){ return 'D2'; },
    sb_checkout: function(kind){ return 'https://checkout.stripe.com/c/pay/' + kind; },
    sb_portal: function(){ return 'https://billing.stripe.com/p/session/x'; },
    sb_nudgeSeen: function(){ return true; },
    sb_saveOwnKey: function(p, k){ if (!k || k.length < 20) throw new Error('That key looks too short. Paste the whole key.'); state.ownKey = { provider: p, masked: k.slice(0,4) + '…' + k.slice(-4) }; return state; },
    sb_removeOwnKey: function(){ state.ownKey = null; return state; },
    sb_signOut: function(){ state.connected = false; state.account = null; return state; },
    sb_freeze: function(){ return 12; }
  };
  function runner(ok, fail){
    return new Proxy({}, { get: function(_, name){
      if (name === 'withSuccessHandler') return function(f){ return runner(f, fail); };
      if (name === 'withFailureHandler') return function(f){ return runner(ok, f); };
      return function(){ var args = arguments; window.__calls.push(name);
        setTimeout(function(){ try { var r = api[name].apply(null, args); ok && ok(JSON.parse(JSON.stringify(r === undefined ? null : r))); } catch (e) { fail && fail(e); } }, S.latency || 60); };
    }});
  }
  window.google = { script: { run: runner(null, null) } };
})();
</script>`;

export function sidebarHtml(scenario = {}, startTab = '') {
  let html = readFileSync(path.join(ADDON, 'Sidebar.html'), 'utf8');
  const inc = (n) => readFileSync(path.join(ADDON, n + '.html'), 'utf8');
  html = html.replace(/<link[^>]+fonts\.(googleapis|gstatic)[^>]*>/g, '');
  html = html.replace("<?!= include('Styles'); ?>", fontFaces() + inc('Styles'));
  html = html.replace("<?!= include('Client'); ?>", `<script>window.__scenario=${JSON.stringify(scenario)};</script>` + MOCK + inc('Client'));
  html = html.replace('<?= startTab ?>', startTab);
  if (/<\?/.test(html)) throw new Error('unreplaced template tag');
  return html;
}

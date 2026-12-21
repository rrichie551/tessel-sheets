// The add-on code talking to the real API server (mock AI) over HTTP.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { createGas, curlFetch, Sheet } from './gas.mjs';

const SERVER = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../server');
const procs = [];
const plain = (v) => JSON.parse(JSON.stringify(v));

function startServer(port, extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn('npx', ['tsx', 'test/serve-local.ts'], { cwd: SERVER, env: { ...process.env, PORT: String(port), ...extraEnv }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    procs.push(p);
    let err = '';
    p.stdout.on('data', (d) => { if (String(d).includes('ready')) resolve(); });
    p.stderr.on('data', (d) => { err += d; });
    p.on('exit', (c) => reject(new Error('server exited ' + c + err)));
    setTimeout(() => reject(new Error('server start timeout ' + err)), 30000);
  });
}

beforeAll(async () => {
  await Promise.all([startServer(8791), startServer(8792, { FREE_MONTHLY_CALLS: '3' })]);
}, 60000);
afterAll(() => procs.forEach((p) => { try { process.kill(-p.pid, 'SIGTERM'); } catch {} }));

function connected(port = 8791, email = 'ann@example.com', sheet) {
  const gas = createGas({ fetch: curlFetch('https://api.tessel-ai.com', `http://127.0.0.1:${port}`), identityToken: 'good:' + email, sheet });
  const s = plain(gas.g.sb_connect());
  expect(s.connected).toBe(true);
  return gas;
}

describe('connect and account', () => {
  it('signs in with the Google identity token and shows the free plan', () => {
    const gas = connected();
    const s = plain(gas.g.sb_getState());
    expect(s.account).toMatchObject({ email: 'ann@example.com', plan: 'free', limit: 100, used: 0 });
    expect(gas.user.getProperty('TESSEL_TOKEN')).toMatch(/^tsl_/);
    expect(gas.doc.getProperty('TESSEL_TOKEN')).toBe(gas.user.getProperty('TESSEL_TOKEN'));
  });

  it('a refused identity token gives a readable error', () => {
    const gas = createGas({ fetch: curlFetch('https://api.tessel-ai.com', 'http://127.0.0.1:8791'), identityToken: 'forged' });
    expect(() => gas.g.sb_connect()).toThrow(/Could not confirm your Google account/);
  });

  it('opens checkout and the billing portal links', () => {
    const gas = connected(8791, 'pay@example.com');
    expect(gas.g.sb_checkout('pro_year')).toBe('https://checkout.stripe.com/c/pay/pro_year');
    expect(gas.g.sb_checkout('pack')).toBe('https://checkout.stripe.com/c/pay/pack');
    expect(() => gas.g.sb_portal()).toThrow(/no billing account/);
  });

  it('signing out removes the token, and a revoked token is cleaned up on refresh', () => {
    const gas = connected(8791, 'out@example.com');
    const s = plain(gas.g.sb_signOut());
    expect(s.connected).toBe(false);
    expect(gas.user.getProperty('TESSEL_TOKEN')).toBeNull();
    const other = connected(8791, 'stale@example.com');
    other.user.setProperty('TESSEL_TOKEN', 'tsl_revoked');
    other.doc.setProperty('TESSEL_TOKEN', 'tsl_revoked');
    expect(plain(other.g.sb_refresh()).connected).toBe(false);
  });
});

describe('custom functions through the API', () => {
  it('TESSEL answers and counts a call; a repeat is served from cache', () => {
    const gas = connected(8791, 'fn@example.com');
    expect(gas.g.TESSEL('Say hi', [['context a']])).toBe('[fast] Say hi');
    const before = gas.calls.length;
    expect(gas.g.TESSEL('Say hi', [['context a']])).toBe('[fast] Say hi');
    expect(gas.calls.length).toBe(before);
    expect(plain(gas.g.sb_getState()).account.used).toBe(1);
  });

  it('a range answers every filled cell in one request and keeps the shape', () => {
    const gas = connected(8791, 'range@example.com');
    const before = gas.calls.length;
    const out = plain(gas.g.TESSEL_TRANSLATE([['Hello'], [''], ['Bye']], 'French'));
    expect(out).toHaveLength(3);
    expect(out[1]).toEqual(['']);
    expect(out[0][0]).toContain('Target language: French');
    expect(gas.calls.length - before).toBe(1);
  });

  it('CLASSIFY, EXTRACT, LIST, TABLE and FORMULA return tidy cell values', () => {
    const gas = connected(8791, 'parse@example.com');
    expect(gas.g.TESSEL_CLASSIFY('App crashes', 'Billing, Bug, Feature request')).toBe('Bug');
    expect(gas.g.TESSEL_EXTRACT('write to ann@example.com', 'email')).toBe('ann@example.com');
    expect(gas.g.TESSEL_EXTRACT('no contact here', 'email')).toBe('');
    expect(plain(gas.g.TESSEL_LIST('ideas', 2))).toEqual([['First idea'], ['Second idea']]);
    expect(plain(gas.g.TESSEL_TABLE('tools', 2))).toEqual([['Tool', 'Price'], ['Alpha', '$5'], ['Beta', 9]]);
    expect(gas.g.TESSEL_FORMULA('total paid')).toBe('=SUMIF(B:B, "Paid", C:C)');
    expect(gas.g.TESSEL_SUMMARIZE([['long text one'], ['long text two']], 10).length).toBe(2);
  });

  it('a range that is too big points to Fill', () => {
    const gas = connected(8791, 'big@example.com');
    const big = Array.from({ length: 201 }, (_, i) => ['row ' + i]);
    expect(() => gas.g.TESSEL_SUMMARIZE(big)).toThrow(/Fill for bigger jobs/);
  });

  it('when calls run out, the cell says so and the sidebar sees it', () => {
    const gas = connected(8792, 'limit@example.com');
    gas.g.TESSEL('a'); gas.g.TESSEL('b'); gas.g.TESSEL('c');
    expect(() => gas.g.TESSEL('d')).toThrow(/No Tessel calls left this month/);
    expect(plain(gas.g.sb_getState()).account.remaining).toBe(0);
    // Cached answers still work after the limit.
    expect(gas.g.TESSEL('a')).toBe('[fast] a');
  });
});

describe('Fill', () => {
  function sampleSheet() {
    return new Sheet('Reviews', [
      ['Name', 'Review', 'Reply'],
      ['Ann', 'Love it', ''],
      ['Bo', 'Too slow', 'Already answered'],
      ['Cy', '', ''],
      ['Di', 'Great support', ''],
    ]);
  }

  it('reads headers, selection and row count', () => {
    const sheet = sampleSheet();
    const gas = connected(8791, 'ctx@example.com', sheet);
    gas.select(1, 3);
    let ctx = plain(gas.g.sb_sheetContext());
    expect(ctx.columns.slice(0, 3)).toEqual([{ letter: 'A', name: 'Name' }, { letter: 'B', name: 'Review' }, { letter: 'C', name: 'Reply' }]);
    expect(ctx).toMatchObject({ startRow: 2, endRow: 5, rowCount: 4, fromSelection: false, selectedColumn: 'C' });
    gas.select(3, 2, 2, 1);
    ctx = plain(gas.g.sb_sheetContext());
    expect(ctx).toMatchObject({ startRow: 3, endRow: 4, rowCount: 2, fromSelection: true });
  });

  it('fills empty target cells with plain values and skips filled or empty rows', () => {
    const sheet = sampleSheet();
    const gas = connected(8791, 'fill@example.com', sheet);
    const r = plain(gas.g.sb_fillChunk({ target: 'C', instruction: 'Reply kindly to {{Review}}', skipFilled: true, quality: 'fast', startRow: 2, endRow: 5 }, 0, 20));
    expect(r).toMatchObject({ done: true, processed: 4, written: 2, skipped: 2, failed: 0, limitReached: false });
    expect(sheet.values[1][2]).toBe('Row answer: Reply kindly to Love it');
    expect(sheet.values[2][2]).toBe('Already answered');
    expect(sheet.values[3][2]).toBe('');
    expect(sheet.values[4][2]).toBe('Row answer: Reply kindly to Great support');
    expect(sheet.formulas.flat().every((f) => f === '')).toBe(true);
  });

  it('without placeholders it sends the whole row, and it can overwrite', () => {
    const sheet = sampleSheet();
    const gas = connected(8791, 'fill2@example.com', sheet);
    const r = plain(gas.g.sb_fillChunk({ target: 'C', instruction: 'Write a reply', skipFilled: false, startRow: 3, endRow: 3 }, 0, 20));
    expect(r.written).toBe(1);
    expect(sheet.values[2][2]).toBe('Row answer: Write a reply');
  });

  it('works in chunks so the sidebar can show progress', () => {
    const rows = [['Item', 'Desc']].concat(Array.from({ length: 45 }, (_, i) => ['item ' + i, '']));
    const sheet = new Sheet('Many', rows);
    const gas = connected(8791, 'chunks@example.com', sheet);
    const cfg = { target: 'B', instruction: 'Describe {{Item}}', startRow: 2, endRow: 46 };
    let offset = 0, written = 0, done = false, guard = 0;
    while (!done && guard++ < 10) {
      const r = plain(gas.g.sb_fillChunk(cfg, offset, 20));
      offset += r.processed; written += r.written; done = r.done;
    }
    expect(written).toBe(45);
    expect(guard).toBe(3);
    expect(sheet.values[45][1]).toBe('Row answer: Describe item 44');
  });

  it('stops cleanly at the limit', () => {
    const rows = [['Item', 'Desc']].concat(Array.from({ length: 6 }, (_, i) => ['x' + i, '']));
    const sheet = new Sheet('L', rows);
    const gas = connected(8792, 'filllimit@example.com', sheet);
    const r = plain(gas.g.sb_fillChunk({ target: 'B', instruction: 'Describe {{Item}}', startRow: 2, endRow: 7 }, 0, 20));
    expect(r).toMatchObject({ written: 3, failed: 3, limitReached: true });
    expect(r.error).toMatch(/No Tessel calls left/);
    expect(sheet.values.slice(1).filter((row) => row[1]).length).toBe(3);
  });

  it('explains missing setup', () => {
    const gas = connected(8791, 'setup@example.com', sampleSheet());
    expect(() => gas.g.sb_fillChunk({ target: 'C', instruction: ' ', startRow: 2, endRow: 3 }, 0, 20)).toThrow(/Write what Tessel/);
    expect(() => gas.g.sb_fillChunk({ target: '', instruction: 'x', startRow: 2, endRow: 3 }, 0, 20)).toThrow(/Choose the column/);
  });

  it('insert puts an example formula in the active cell', () => {
    const sheet = sampleSheet();
    const gas = connected(8791, 'ins@example.com', sheet);
    gas.select(2, 4);
    expect(gas.g.sb_insertFormula('=TESSEL("hi")')).toBe('D2');
    expect(sheet.formulas[1][3]).toBe('=TESSEL("hi")');
  });
});

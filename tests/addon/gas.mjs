// A small, faithful-enough Google Apps Script runtime for tests: loads the add-on .js files into a VM
// context and provides the services they use. Network calls go to a handler you supply.
import vm from 'node:vm';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const ADDON = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../addon');

function store() {
  const m = new Map();
  return {
    getProperty: (k) => (m.has(k) ? m.get(k) : null),
    setProperty: (k, v) => { m.set(k, String(v)); return this; },
    deleteProperty: (k) => { m.delete(k); },
    getProperties: () => Object.fromEntries(m),
    _map: m,
  };
}

function response(status, body) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return { getResponseCode: () => status, getContentText: () => text };
}

/** Synchronous HTTP to a real local server (Apps Script's UrlFetchApp is synchronous too). */
export function curlFetch(baseFrom, baseTo) {
  return (url, opts = {}) => {
    const target = url.replace(baseFrom, baseTo);
    const args = ['-s', '--noproxy', '*', '-o', '-', '-w', '\n%{http_code}', '-X', (opts.method || 'get').toUpperCase(), target];
    for (const [k, v] of Object.entries(opts.headers || {})) args.push('-H', `${k}: ${v}`);
    if (opts.contentType) args.push('-H', `content-type: ${opts.contentType}`);
    if (opts.payload !== undefined) args.push('--data-binary', opts.payload);
    const out = execFileSync('curl', args, { encoding: 'utf8' });
    const i = out.lastIndexOf('\n');
    return response(Number(out.slice(i + 1)), out.slice(0, i));
  };
}

export class Sheet {
  constructor(name, grid) {
    this.name = name;
    this.values = grid.map((r) => r.slice());
    this.formulas = grid.map((r) => r.map(() => ''));
  }
  ensure(rows, cols) {
    while (this.values.length < rows) { this.values.push([]); this.formulas.push([]); }
    for (let r = 0; r < this.values.length; r++) {
      while (this.values[r].length < cols) { this.values[r].push(''); this.formulas[r].push(''); }
    }
  }
  getName() { return this.name; }
  getLastRow() {
    for (let r = this.values.length - 1; r >= 0; r--) if (this.values[r].some((v) => v !== '' && v !== null)) return r + 1;
    return 0;
  }
  getLastColumn() {
    let c = 0;
    this.values.forEach((row) => row.forEach((v, i) => { if (v !== '' && v !== null) c = Math.max(c, i + 1); }));
    return c;
  }
  getRange(row, col, numRows = 1, numCols = 1) { return new Range(this, row, col, numRows, numCols); }
  getDataRange() { return new Range(this, 1, 1, Math.max(1, this.getLastRow()), Math.max(1, this.getLastColumn())); }
}

export class Range {
  constructor(sheet, row, col, numRows, numCols) {
    Object.assign(this, { sheet, row, col, numRows, numCols });
    sheet.ensure(row + numRows - 1, col + numCols - 1);
  }
  getRow() { return this.row; }
  getColumn() { return this.col; }
  getLastRow() { return this.row + this.numRows - 1; }
  getNumRows() { return this.numRows; }
  getNumColumns() { return this.numCols; }
  _map(fn) {
    const out = [];
    for (let r = 0; r < this.numRows; r++) {
      const row = [];
      for (let c = 0; c < this.numCols; c++) row.push(fn(this.row - 1 + r, this.col - 1 + c));
      out.push(row);
    }
    return out;
  }
  getValues() { return this._map((r, c) => this.sheet.values[r][c]); }
  getFormulas() { return this._map((r, c) => this.sheet.formulas[r][c]); }
  setValues(v) {
    v.forEach((row, r) => row.forEach((val, c) => {
      this.sheet.values[this.row - 1 + r][this.col - 1 + c] = val;
      this.sheet.formulas[this.row - 1 + r][this.col - 1 + c] = '';
    }));
    return this;
  }
  setValue(v) { return this.setValues([[v]]); }
  setFormula(f) { this.sheet.formulas[this.row - 1][this.col - 1] = f; return this; }
  getCell(r, c) { return new Range(this.sheet, this.row + r - 1, this.col + c - 1, 1, 1); }
  getA1Notation() {
    let n = this.col, s = '';
    while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s + this.row;
  }
}

export function createGas({ fetch, fetchAll, identityToken = 'good:ann@example.com', sheet } = {}) {
  const user = store();
  const doc = store();
  const cacheMap = new Map();
  const cache = {
    getAll: (keys) => Object.fromEntries(keys.filter((k) => cacheMap.has(k)).map((k) => [k, cacheMap.get(k)])),
    putAll: (obj) => { for (const [k, v] of Object.entries(obj)) cacheMap.set(k, v); },
  };
  const calls = [];
  const alerts = [];
  const sidebars = [];
  const state = { sheet: sheet || new Sheet('Sheet1', [['']]), active: null };
  const doFetch = (url, opts) => { calls.push({ url, opts }); return fetch(url, opts); };
  const menu = { items: [], addItem(label, fn) { this.items.push([label, fn]); return this; }, addSeparator() { return this; }, addToUi() { return this; } };

  const ctx = {
    console,
    PropertiesService: { getUserProperties: () => user, getDocumentProperties: () => doc },
    CacheService: { getDocumentCache: () => cache, getScriptCache: () => cache },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      computeDigest: (alg, text) => [...createHash('sha256').update(text, 'utf8').digest()].map((b) => (b > 127 ? b - 256 : b)),
      base64EncodeWebSafe: (bytes) => Buffer.from(bytes.map((b) => (b < 0 ? b + 256 : b))).toString('base64url'),
    },
    UrlFetchApp: {
      fetch: doFetch,
      fetchAll: (reqs) => (fetchAll ? fetchAll(reqs) : reqs.map((r) => doFetch(r.url, r))),
    },
    ScriptApp: { getIdentityToken: () => identityToken },
    SpreadsheetApp: {
      getActiveSheet: () => state.sheet,
      getActiveRange: () => state.active,
      getUi: () => ({ createAddonMenu: () => menu, alert: (m) => alerts.push(m), showSidebar: (h) => sidebars.push(h) }),
    },
    HtmlService: {
      createHtmlOutputFromFile: (name) => ({ getContent: () => readFileSync(path.join(ADDON, name + '.html'), 'utf8') }),
      createTemplateFromFile: (name) => ({ evaluate() { return { setTitle(t) { this.title = t; return this; }, name }; } }),
    },
  };
  vm.createContext(ctx);
  for (const f of readdirSync(ADDON).filter((f) => f.endsWith('.js')).sort()) {
    vm.runInContext(readFileSync(path.join(ADDON, f), 'utf8'), ctx, { filename: f });
  }
  return {
    g: ctx, user, doc, cacheMap, calls, alerts, sidebars, menu, state,
    select(row, col, numRows = 1, numCols = 1) { state.active = state.sheet.getRange(row, col, numRows, numCols); },
  };
}

export { response };

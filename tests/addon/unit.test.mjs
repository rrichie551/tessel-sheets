import { describe, it, expect } from 'vitest';
import { createGas, response, Sheet } from './gas.mjs';

const plain = (v) => JSON.parse(JSON.stringify(v));

describe('prompt helpers', () => {
  const { g } = createGas({ fetch: () => response(500, '') });

  it('converts columns and letters both ways', () => {
    expect(g.letterToIndex_('A')).toBe(0);
    expect(g.letterToIndex_('Z')).toBe(25);
    expect(g.letterToIndex_('AA')).toBe(26);
    expect(g.indexToLetter_(27)).toBe('AB');
    expect(g.indexToLetter_(701)).toBe('ZZ');
  });

  it('renders {{Header}} and {{letter}} placeholders, preferring header names', () => {
    const headers = ['Name', 'ID', 'Review'];
    const r = g.renderTemplate_('Reply to {{review}} for {{Name}} ({{ID}}) via {{C}}', ['Ann', 'x7', 'Great!'], headers);
    expect(plain(r)).toEqual({ text: 'Reply to Great! for Ann (x7) via Great!', usedPlaceholders: true, filled: 4 });
    expect(g.renderTemplate_('Use {{Missing}}', ['a'], ['Name']).filled).toBe(0);
  });

  it('builds row context without the target column or empty cells', () => {
    expect(g.rowContext_(['Ann', '', 'Great', 'old'], ['Name', 'Email', 'Review', 'Reply'], 3)).toBe('Name: Ann\nReview: Great');
  });

  it('turns ranges into text and drops trailing blank rows', () => {
    expect(g.rangeToText_([['a', 1], ['b', ''], ['', '']])).toBe('a\t1\nb\t');
    expect(g.rangeToText_(new Date('2026-03-04T10:00:00Z'))).toBe('2026-03-04');
  });

  it('reads category lists from text or ranges, without duplicates', () => {
    expect(plain(g.listFrom_('Billing, Bug ; Bug\nOther'))).toEqual(['Billing', 'Bug', 'Other']);
    expect(plain(g.listFrom_([['Yes'], ['No'], ['']]))).toEqual(['Yes', 'No']);
  });

  it('parses messy model answers', () => {
    expect(g.PARSE.text('"Hello"')).toBe('Hello');
    expect(g.PARSE.extract('None.')).toBe('');
    expect(g.PARSE.classify('bug.', ['Billing', 'Bug'])).toBe('Bug');
    expect(g.PARSE.classify('This is about Billing', ['Billing', 'Bug'])).toBe('Billing');
    expect(plain(g.PARSE.list('```json\n{"items":["1. a","- b","c"]}\n```', 2))).toEqual([['a'], ['b']]);
    expect(plain(g.PARSE.list('["x","y"]'))).toEqual([['x'], ['y']]);
    expect(() => g.PARSE.list('{"items":[]}')).toThrow(/empty list/);
    expect(plain(g.PARSE.table('{"columns":["A","B"],"rows":[["1"],["2","3","4"]]}'))).toEqual([['A', 'B'], ['1', ''], ['2', '3']]);
    expect(plain(g.PARSE.table('{"rows":[{"Name":"x","Price":2}]}'))).toEqual([['Name', 'Price'], ['x', 2]]);
    expect(g.PARSE.formula('Use this:\n`=SUM(A:A)`')).toBe('=SUM(A:A)');
    expect(() => g.PARSE.list('not json')).toThrow(/expected format/);
  });

  it('keeps prompt sizes sane', () => {
    expect(g.PROMPTS.list('x', 1000).system).toContain('exactly 100');
    expect(g.PROMPTS.summarize('x', 1).system).toContain('at most 3 words');
    expect(g.PROMPTS.extract('t', 'email').system).toContain('NONE');
  });
});

describe('freezing formulas', () => {
  const { g } = createGas({ fetch: () => response(500, '') });
  it('freezes Tessel anchors and their spills, and leaves other formulas alone', () => {
    const formulas = [
      ['=TESSEL_LIST("x",3)', '', '=SUM(1,2)'],
      ['', '', ''],
      ['', '', ''],
      ['=tessel(A1)', '', ''],
    ];
    const values = [['a', '', 3], ['b', '', ''], ['c', '', ''], ['hi', '', '']];
    const plan = plain(g.freezeGrid_(formulas, values));
    expect(plan.frozen).toBe(2);
    const cells = plan.writes.map((w) => `${w.r},${w.c}=${w.value}`).sort();
    expect(cells).toEqual(['0,0=a', '1,0=b', '2,0=c', '3,0=hi']);
  });

  it('works on a sheet through the menu', () => {
    const sheet = new Sheet('S', [['x', 'y'], ['1', '2']]);
    const gas = createGas({ fetch: () => response(500, ''), sheet });
    sheet.formulas[0][0] = '=TESSEL("a")';
    gas.select(1, 1);
    gas.g.freezeSelectionMenu();
    expect(sheet.formulas[0][0]).toBe('');
    expect(sheet.values[0][0]).toBe('x');
    expect(gas.alerts[0]).toMatch(/1 Tessel formula is now plain values/);
  });
});

describe('own API key path', () => {
  function geminiOk(text) {
    return response(200, { candidates: [{ content: { parts: [{ text }] } }] });
  }

  it('calls Gemini straight from Sheets, caches repeats, and never touches Tessel servers', () => {
    const gas = createGas({ fetch: (url) => (url.includes('generativelanguage') ? geminiOk('Hola') : response(500, '')) });
    gas.user.setProperty('TESSEL_OWN_PROVIDER', 'gemini');
    gas.user.setProperty('TESSEL_OWN_KEY', 'AIza-test-key-123456789');
    expect(gas.g.TESSEL_TRANSLATE('Hello', 'Spanish')).toBe('Hola');
    expect(gas.g.TESSEL_TRANSLATE('Hello', 'Spanish')).toBe('Hola');
    expect(gas.calls).toHaveLength(1);
    expect(gas.calls[0].opts.headers['x-goog-api-key']).toBe('AIza-test-key-123456789');
    expect(gas.calls.every((c) => !c.url.includes('tessel-ai.com'))).toBe(true);
  });

  it('uses OpenAI when chosen and reports a refused key clearly', () => {
    const gas = createGas({ fetch: () => response(401, { error: { message: 'Incorrect API key' } }) });
    gas.user.setProperty('TESSEL_OWN_PROVIDER', 'openai');
    gas.user.setProperty('TESSEL_OWN_KEY', 'sk-test-key-1234567890');
    expect(() => gas.g.TESSEL('hi')).toThrow(/OpenAI key was refused/);
    expect(gas.calls[0].url).toBe('https://api.openai.com/v1/chat/completions');
    expect(JSON.parse(gas.calls[0].opts.payload).model).toBe('gpt-4o-mini');
  });

  it('checks a key before saving it', () => {
    const gas = createGas({ fetch: () => response(400, 'API key not valid. Please pass a valid API key.') });
    expect(() => gas.g.sb_saveOwnKey('gemini', 'AIza-bad-key-1234567890')).toThrow(/Gemini key was refused/);
    expect(gas.user.getProperty('TESSEL_OWN_KEY')).toBeNull();
    expect(() => gas.g.sb_saveOwnKey('gemini', 'short')).toThrow(/too short/);
    const ok = createGas({ fetch: () => geminiOk('OK') });
    const s = plain(ok.g.sb_saveOwnKey('gemini', 'AIzaSyD-good-key-1234567890'));
    expect(s.ownKey).toEqual({ provider: 'gemini', masked: 'AIza…7890' });
  });
});

describe('before connecting', () => {
  it('functions explain how to connect', () => {
    const gas = createGas({ fetch: () => response(500, '') });
    expect(() => gas.g.TESSEL('hi')).toThrow(/Extensions > Tessel/);
    expect(gas.calls).toHaveLength(0);
  });
  it('rejects empty input politely', () => {
    const gas = createGas({ fetch: () => response(500, '') });
    expect(() => gas.g.TESSEL('')).toThrow(/prompt is empty/);
    expect(() => gas.g.TESSEL_CLASSIFY('x', 'only')).toThrow(/at least two/);
    expect(gas.g.TESSEL_EXTRACT('', 'email')).toBe('');
  });
  it('adds the menu on open', () => {
    const gas = createGas({ fetch: () => response(500, '') });
    gas.g.onOpen({});
    expect(gas.menu.items.map((i) => i[0])).toEqual(['Open Tessel', 'Turn AI formulas into values', 'Function guide']);
    gas.menu.items.forEach(([, fn]) => expect(typeof gas.g[fn]).toBe('function'));
  });
});

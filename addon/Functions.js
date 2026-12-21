/** Custom functions. Each works on one cell, or on a whole range at once (results spill). */

function isMulti_(v) {
  return Array.isArray(v) && (v.length > 1 || (v[0] && v[0].length > 1));
}

/** Runs a per-cell builder across a range, batching the AI calls. Returns a 2D array of the same shape. */
function mapRange_(range, build, parse) {
  var cells = [];
  range.forEach(function (row, r) { row.forEach(function (v, c) { cells.push({ r: r, c: c, v: v }); }); });
  var work = cells.filter(function (x) { return cellText_(x.v) !== ''; });
  if (work.length > TESSEL_CONFIG.MAX_CELLS_PER_FORMULA) {
    throw new Error('That range has ' + work.length + ' filled cells. One formula handles up to ' +
      TESSEL_CONFIG.MAX_CELLS_PER_FORMULA + '. Use Extensions > Tessel > Fill for bigger jobs.');
  }
  var out = range.map(function (row) { return row.map(function () { return ''; }); });
  if (!work.length) return out;
  var results = runItems_(work.map(function (x) { return build(x.v); }), 'fast');
  work.forEach(function (x, i) {
    var res = results[i];
    out[x.r][x.c] = res.ok ? parse(res.text) : '⚠ ' + resultMessage_(res);
  });
  return out;
}

function contextFrom_(args) {
  return Array.prototype.slice.call(args).map(rangeToText_).filter(Boolean).join('\n\n');
}

function required_(v, name) {
  if (cellText_(Array.isArray(v) ? rangeToText_(v) : v) === '') throw new Error(name + ' is empty.');
}

/**
 * Asks AI anything and returns the answer in the cell.
 *
 * @param {string|Array<Array<string>>} prompt What you want, or a range of prompts (one answer each).
 * @param {...any} [context] Optional cells or ranges the AI should use.
 * @return The AI's answer.
 * @customfunction
 */
function TESSEL(prompt, context) {
  required_(prompt, 'The prompt');
  var ctx = contextFrom_(Array.prototype.slice.call(arguments, 1));
  if (isMulti_(prompt)) return mapRange_(prompt, function (p) { return PROMPTS.freeform(p, ctx); }, PARSE.text);
  return PARSE.text(runOne_(PROMPTS.freeform(rangeToText_(prompt), ctx)));
}

/**
 * Pulls one kind of detail out of text, such as an email, a name or a price.
 *
 * @param {string|Array<Array<string>>} text The text, or a range of texts.
 * @param {string} what What to pull out, for example "email address" or "company name".
 * @return The detail, or blank when there is none.
 * @customfunction
 */
function TESSEL_EXTRACT(text, what) {
  required_(what, 'What to extract');
  if (isMulti_(text)) return mapRange_(text, function (t) { return PROMPTS.extract(t, what); }, PARSE.extract);
  if (cellText_(rangeToText_(text)) === '') return '';
  return PARSE.extract(runOne_(PROMPTS.extract(rangeToText_(text), what)));
}

/**
 * Puts text into exactly one of your categories.
 *
 * @param {string|Array<Array<string>>} text The text, or a range of texts.
 * @param {string|Array<Array<string>>} categories Categories like "Billing, Bug, Feature request", or a range that lists them.
 * @return One category from your list.
 * @customfunction
 */
function TESSEL_CLASSIFY(text, categories) {
  var list = listFrom_(categories);
  if (list.length < 2) throw new Error('Give at least two categories, like "Yes, No".');
  if (isMulti_(text)) return mapRange_(text, function (t) { return PROMPTS.classify(t, list); }, function (t) { return PARSE.classify(t, list); });
  if (cellText_(rangeToText_(text)) === '') return '';
  return PARSE.classify(runOne_(PROMPTS.classify(rangeToText_(text), list)), list);
}

/**
 * Translates text into another language.
 *
 * @param {string|Array<Array<string>>} text The text, or a range of texts.
 * @param {string} language The target language, for example "Spanish".
 * @return The translation.
 * @customfunction
 */
function TESSEL_TRANSLATE(text, language) {
  required_(language, 'The language');
  if (isMulti_(text)) return mapRange_(text, function (t) { return PROMPTS.translate(t, language); }, PARSE.text);
  if (cellText_(rangeToText_(text)) === '') return '';
  return PARSE.text(runOne_(PROMPTS.translate(rangeToText_(text), language)));
}

/**
 * Summarizes text in a few words.
 *
 * @param {string|Array<Array<string>>} text The text, or a range of texts.
 * @param {number} [max_words] Longest summary in words. Default 30.
 * @return The summary.
 * @customfunction
 */
function TESSEL_SUMMARIZE(text, max_words) {
  if (isMulti_(text)) return mapRange_(text, function (t) { return PROMPTS.summarize(t, max_words); }, PARSE.text);
  if (cellText_(rangeToText_(text)) === '') return '';
  return PARSE.text(runOne_(PROMPTS.summarize(rangeToText_(text), max_words)));
}

/**
 * Makes a list that fills the cells below.
 *
 * @param {string} prompt What the list should contain.
 * @param {number} [count] How many items. Default 10, up to 100.
 * @param {...any} [context] Optional cells or ranges the AI should use.
 * @return A column of items.
 * @customfunction
 */
function TESSEL_LIST(prompt, count, context) {
  required_(prompt, 'The prompt');
  var ctx = contextFrom_(Array.prototype.slice.call(arguments, 2));
  return PARSE.list(runOne_(PROMPTS.list(rangeToText_(prompt), count, ctx)), count || 10);
}

/**
 * Makes a table with a header row that fills the cells below and to the right.
 *
 * @param {string} prompt What the table should contain, for example "5 SaaS tools with name, price, best for".
 * @param {number} [rows] How many rows. Default 10, up to 100.
 * @param {...any} [context] Optional cells or ranges the AI should use.
 * @return A table.
 * @customfunction
 */
function TESSEL_TABLE(prompt, rows, context) {
  required_(prompt, 'The prompt');
  var ctx = contextFrom_(Array.prototype.slice.call(arguments, 2));
  return PARSE.table(runOne_(PROMPTS.table(rangeToText_(prompt), rows, ctx)));
}

/**
 * Writes a Google Sheets formula from a plain description.
 *
 * @param {string} description What the formula should do, for example "total of column C where B is Paid".
 * @param {...any} [layout] Optional header row or sample range so the formula uses the right columns.
 * @return The formula as text, ready to copy.
 * @customfunction
 */
function TESSEL_FORMULA(description, layout) {
  required_(description, 'The description');
  var ctx = contextFrom_(Array.prototype.slice.call(arguments, 1));
  return PARSE.formula(runOne_(PROMPTS.formula(rangeToText_(description), ctx)));
}

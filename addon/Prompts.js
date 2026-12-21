/** Pure prompt building and answer parsing. No Apps Script services used here. */

var BASE_SYSTEM_ =
  'You are Tessel, an assistant that answers inside a single spreadsheet cell. ' +
  'Reply with only the answer itself: no preamble, no explanations, no markdown, no surrounding quotes. ' +
  'Keep it short unless the request asks for length. Match the language of the request unless told otherwise.';

/** Turns any cell value or 2D range into plain text for a prompt. */
function cellText_(v) {
  if (v === null || v === undefined) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') return v.toISOString().slice(0, 10);
  return String(v).trim();
}

function rangeToText_(value) {
  if (!Array.isArray(value)) return cellText_(value);
  var rows = value.map(function (row) {
    return (Array.isArray(row) ? row : [row]).map(cellText_).join('\t');
  });
  // Drop trailing empty rows so open-ended ranges like A2:A stay small.
  while (rows.length && !rows[rows.length - 1].replace(/\t/g, '').trim()) rows.pop();
  return rows.join('\n');
}

/** Categories may be "a, b, c", a range, or several arguments. */
function listFrom_(value) {
  var out = [];
  var push = function (v) {
    String(cellText_(v))
      .split(/[,;\n]/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .forEach(function (s) { if (out.indexOf(s) < 0) out.push(s); });
  };
  if (Array.isArray(value)) value.forEach(function (row) { (Array.isArray(row) ? row : [row]).forEach(push); });
  else push(value);
  return out;
}

function item_(system, prompt, maxTokens, json) {
  return { system: BASE_SYSTEM_ + (system ? '\n' + system : ''), prompt: prompt, maxTokens: maxTokens || 400, json: !!json };
}

var PROMPTS = {
  freeform: function (prompt, contextText) {
    var p = cellText_(prompt);
    if (contextText) p += '\n\nData:\n' + contextText;
    return item_('', p, 600, false);
  },
  extract: function (text, what) {
    return item_(
      'Extract exactly what is asked from the text. If there are several, separate them with ", ". If there is none, reply with NONE.',
      'Extract: ' + cellText_(what) + '\n\nText:\n' + cellText_(text),
      300
    );
  },
  classify: function (text, categories) {
    return item_(
      'Choose the single best category for the text from the list. Reply with the category exactly as written in the list, nothing else.',
      'Categories: ' + categories.join(' | ') + '\n\nText:\n' + cellText_(text),
      60
    );
  },
  translate: function (text, language) {
    return item_(
      'Translate the text into the target language. Keep numbers, names, line breaks and formatting. Reply with the translation only.',
      'Target language: ' + cellText_(language) + '\n\nText:\n' + cellText_(text),
      1200
    );
  },
  summarize: function (text, maxWords) {
    var n = Math.max(3, Math.min(400, Math.floor(Number(maxWords) || 30)));
    return item_('Summarize the text in at most ' + n + ' words. Keep the key facts.', cellText_(text), Math.max(60, n * 3));
  },
  list: function (prompt, count, contextText) {
    var n = Math.max(1, Math.min(100, Math.floor(Number(count) || 10)));
    var p = cellText_(prompt) + (contextText ? '\n\nData:\n' + contextText : '');
    return item_(
      'Return a JSON object {"items": [...]} with exactly ' + n + ' short string items. No numbering inside the items.',
      p,
      Math.min(2048, 60 + n * 40),
      true
    );
  },
  table: function (prompt, rows, contextText) {
    var n = Math.max(1, Math.min(100, Math.floor(Number(rows) || 10)));
    var p = cellText_(prompt) + (contextText ? '\n\nData:\n' + contextText : '');
    return item_(
      'Return a JSON object {"columns": ["..."], "rows": [["..."]]} describing a table with ' + n +
        ' rows. Every row has one value per column. Values are short strings or numbers.',
      p,
      2048,
      true
    );
  },
  formula: function (description, contextText) {
    return item_(
      'Write one Google Sheets formula that does what is described. Reply with the formula only, starting with "=". Use English function names and commas as separators.',
      cellText_(description) + (contextText ? '\n\nSheet layout:\n' + contextText : ''),
      300
    );
  },
  fillRow: function (instruction, rowText) {
    return item_(
      'You get one spreadsheet row and an instruction. Reply with only the value for the one cell being filled.',
      'Instruction: ' + instruction + (rowText ? '\n\nRow:\n' + rowText : ''),
      600
    );
  }
};

/** Pulls JSON out of a model reply, tolerating code fences. */
function parseJson_(text) {
  var t = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
  try {
    return JSON.parse(t);
  } catch (e) {
    var start = t.search(/[\[{]/);
    var end = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
    if (start >= 0 && end > start) return JSON.parse(t.slice(start, end + 1));
    throw new Error('The AI reply was not in the expected format. Try again.');
  }
}

function stripQuotes_(text) {
  var t = String(text || '').trim();
  if (t.length > 1 && /^["'“‘].*["'”’]$/.test(t)) t = t.slice(1, -1).trim();
  return t;
}

var PARSE = {
  text: function (t) { return stripQuotes_(t); },
  extract: function (t) {
    var s = stripQuotes_(t);
    return /^none\.?$/i.test(s) ? '' : s;
  },
  classify: function (t, categories) {
    var s = stripQuotes_(t).replace(/\.$/, '');
    var lower = s.toLowerCase();
    for (var i = 0; i < categories.length; i++) if (categories[i].toLowerCase() === lower) return categories[i];
    for (var j = 0; j < categories.length; j++) if (lower.indexOf(categories[j].toLowerCase()) >= 0) return categories[j];
    return s;
  },
  list: function (t, count) {
    var data = parseJson_(t);
    var items = Array.isArray(data) ? data : data.items || data.list || [];
    items = items.map(function (x) { return typeof x === 'string' ? x.replace(/^\s*(\d+[.)]|[-*•])\s*/, '').trim() : String(x); });
    var n = Math.floor(Number(count) || 0);
    if (n > 0) items = items.slice(0, n);
    if (!items.length) throw new Error('The AI returned an empty list. Try rewording the prompt.');
    return items.map(function (x) { return [x]; });
  },
  table: function (t) {
    var data = parseJson_(t);
    var cols = data.columns || data.headers || [];
    var rows = data.rows || data.data || [];
    if (!cols.length && rows.length && !Array.isArray(rows[0])) {
      cols = Object.keys(rows[0]);
      rows = rows.map(function (r) { return cols.map(function (c) { return r[c]; }); });
    }
    if (!cols.length) throw new Error('The AI returned an empty table. Try rewording the prompt.');
    var width = cols.length;
    var out = [cols.map(String)];
    rows.forEach(function (r) {
      var row = (Array.isArray(r) ? r : [r]).slice(0, width);
      while (row.length < width) row.push('');
      out.push(row.map(function (v) { return v === null || v === undefined ? '' : v; }));
    });
    return out;
  },
  formula: function (t) {
    var s = stripQuotes_(t).replace(/^`+|`+$/g, '').trim();
    var m = s.match(/=[\s\S]*/);
    return m ? m[0].split('\n')[0].trim() : s;
  }
};

/** Fill instruction templating: {{A}} or {{Header name}}. */
function renderTemplate_(instruction, row, headers) {
  var used = false;
  var filled = 0;
  var text = String(instruction).replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (_, key) {
    used = true;
    var idx = columnIndexFor_(key, headers);
    var v = idx < 0 ? '' : cellText_(row[idx]);
    if (v) filled++;
    return v;
  });
  return { text: text, usedPlaceholders: used, filled: filled };
}

function columnIndexFor_(key, headers) {
  var k = String(key).trim();
  var lower = k.toLowerCase();
  for (var i = 0; i < headers.length; i++) if (String(headers[i]).trim().toLowerCase() === lower) return i;
  if (/^[a-z]{1,3}$/i.test(k)) return letterToIndex_(k.toUpperCase());
  return -1;
}

function letterToIndex_(letters) {
  var n = 0;
  for (var i = 0; i < letters.length; i++) n = n * 26 + (letters.charCodeAt(i) - 64);
  return n - 1;
}

function indexToLetter_(index) {
  var s = '';
  var n = index + 1;
  while (n > 0) {
    var m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function rowContext_(row, headers, skipIndex) {
  var lines = [];
  for (var i = 0; i < row.length; i++) {
    if (i === skipIndex) continue;
    var v = cellText_(row[i]);
    if (!v) continue;
    lines.push((cellText_(headers[i]) || indexToLetter_(i)) + ': ' + v);
  }
  return lines.join('\n');
}

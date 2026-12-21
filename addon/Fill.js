/** Fill: write AI answers into a column, row by row, as plain values. */

var FILL_CHUNK = 20;

function sheetContext_() {
  var sheet = SpreadsheetApp.getActiveSheet();
  var lastCol = Math.max(1, sheet.getLastColumn());
  var lastRow = sheet.getLastRow();
  var headers = sheet.getRange(1, 1, 1, Math.min(lastCol + 1, 52)).getValues()[0].map(cellText_);
  var columns = headers.map(function (h, i) { return { letter: indexToLetter_(i), name: h }; });
  var sel = SpreadsheetApp.getActiveRange();
  var start = 2;
  var end = Math.max(2, lastRow);
  var fromSelection = false;
  if (sel && sel.getNumRows() > 1) {
    start = Math.max(2, sel.getRow());
    end = Math.max(start, sel.getLastRow());
    fromSelection = true;
  }
  if (end > lastRow && lastRow >= 2) end = Math.max(start, lastRow);
  var selectedColumn = sel ? indexToLetter_(sel.getColumn() - 1) : null;
  return {
    sheetName: sheet.getName(),
    columns: columns,
    lastRow: lastRow,
    startRow: start,
    endRow: end,
    rowCount: lastRow < 2 ? 0 : end - start + 1,
    fromSelection: fromSelection,
    selectedColumn: selectedColumn
  };
}

/**
 * Processes one chunk of rows. The sidebar calls this repeatedly so it can show progress and stop.
 * config: {target, instruction, skipFilled, quality, startRow, endRow}
 */
function fillChunk_(config, offset, size) {
  var sheet = SpreadsheetApp.getActiveSheet();
  var instruction = String(config.instruction || '').trim();
  if (!instruction) throw new Error('Write what Tessel should put in the column.');
  var targetIdx = letterToIndex_(String(config.target || '').toUpperCase());
  if (targetIdx < 0) throw new Error('Choose the column to fill.');
  var first = Number(config.startRow) + Number(offset || 0);
  var last = Math.min(Number(config.endRow), first + Math.max(1, Math.min(size || FILL_CHUNK, 50)) - 1);
  if (first > last) return { done: true, processed: 0, written: 0, skipped: 0, failed: 0, limitReached: false };

  var width = Math.max(sheet.getLastColumn(), targetIdx + 1);
  var headers = sheet.getRange(1, 1, 1, width).getValues()[0];
  var block = sheet.getRange(first, 1, last - first + 1, width).getValues();
  var jobs = [];
  var skipped = 0;
  block.forEach(function (row, i) {
    if (config.skipFilled !== false && cellText_(row[targetIdx]) !== '') { skipped++; return; }
    var rendered = renderTemplate_(instruction, row, headers);
    var context = rendered.usedPlaceholders ? '' : rowContext_(row, headers, targetIdx);
    var hasInput = rendered.usedPlaceholders ? rendered.filled > 0 : context !== '';
    if (!hasInput) { skipped++; return; }
    jobs.push({ i: i, item: PROMPTS.fillRow(rendered.text, context) });
  });

  var written = 0, failed = 0, limitReached = false, firstError = '';
  if (jobs.length) {
    var results = runItems_(jobs.map(function (j) { return j.item; }), config.quality);
    var target = sheet.getRange(first, targetIdx + 1, last - first + 1, 1);
    var current = target.getValues();
    jobs.forEach(function (j, n) {
      var r = results[n];
      if (r.ok) { current[j.i][0] = PARSE.text(r.text); written++; }
      else {
        failed++;
        if (r.error === 'limit') limitReached = true;
        if (!firstError) firstError = resultMessage_(r);
      }
    });
    if (written) target.setValues(current);
  }
  return {
    done: last >= Number(config.endRow),
    processed: last - first + 1,
    written: written,
    skipped: skipped,
    failed: failed,
    limitReached: limitReached,
    error: firstError,
    account: cachedAccount_()
  };
}

function cachedAccount_() {
  try {
    var raw = userProps_().getProperty(PROP_ACCOUNT);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

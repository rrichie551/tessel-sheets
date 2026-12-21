/** Add-on menu, sidebar, and turning AI formulas into plain values. */

function onInstall(e) {
  onOpen(e);
}

function onOpen(e) {
  SpreadsheetApp.getUi()
    .createAddonMenu()
    .addItem('Open Tessel', 'openSidebar')
    .addItem('Turn AI formulas into values', 'freezeSelectionMenu')
    .addSeparator()
    .addItem('Function guide', 'openFunctionsMenu')
    .addToUi();
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

function sidebarHtml_(tab) {
  var t = HtmlService.createTemplateFromFile('Sidebar');
  t.startTab = tab || '';
  return t.evaluate().setTitle('Tessel');
}

function openSidebar() {
  SpreadsheetApp.getUi().showSidebar(sidebarHtml_(''));
}

function openFunctionsMenu() {
  SpreadsheetApp.getUi().showSidebar(sidebarHtml_('functions'));
}

var TESSEL_FORMULA_RE_ = /^=\s*TESSEL(_[A-Z]+)?\s*\(/i;
var TESSEL_SPILLS_RE_ = /^=\s*TESSEL(_[A-Z]+)?\s*\(/i;

/**
 * Replaces every Tessel formula in the grid with its current result, including results that spilled
 * into neighbouring cells. Other formulas are left alone. Returns how many formulas were frozen.
 */
function freezeGrid_(formulas, values) {
  var rows = formulas.length;
  var cols = rows ? formulas[0].length : 0;
  var writes = []; // {r, c, value}
  var frozen = 0;
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var f = formulas[r][c];
      if (!f || !TESSEL_FORMULA_RE_.test(f)) continue;
      frozen++;
      writes.push({ r: r, c: c, value: values[r][c] });
      // Walk the spilled block: plain cells to the right and below that hold values.
      var width = 1;
      while (c + width < cols && !formulas[r][c + width] && values[r][c + width] !== '') width++;
      var height = 1;
      while (r + height < rows && !formulas[r + height][c] && values[r + height][c] !== '') height++;
      if (width === 1 && height === 1) continue;
      for (var rr = r; rr < r + height; rr++) {
        for (var cc = c; cc < c + width; cc++) {
          if (rr === r && cc === c) continue;
          if (formulas[rr][cc]) continue;
          writes.push({ r: rr, c: cc, value: values[rr][cc] });
        }
      }
    }
  }
  return { frozen: frozen, writes: writes };
}

function freezeRange_(range) {
  var formulas = range.getFormulas();
  var values = range.getValues();
  var plan = freezeGrid_(formulas, values);
  if (!plan.frozen) return 0;
  // Write the anchors last so spilled values are captured before the formula goes away.
  var anchors = {};
  plan.writes.forEach(function (w) { if (formulas[w.r][w.c]) anchors[w.r + ':' + w.c] = true; });
  var spilled = plan.writes.filter(function (w) { return !anchors[w.r + ':' + w.c]; });
  var main = plan.writes.filter(function (w) { return anchors[w.r + ':' + w.c]; });
  main.forEach(function (w) { range.getCell(w.r + 1, w.c + 1).setValue(w.value); });
  spilled.forEach(function (w) { range.getCell(w.r + 1, w.c + 1).setValue(w.value); });
  return plan.frozen;
}

function freezeSelectionMenu() {
  var ui = SpreadsheetApp.getUi();
  var sheet = SpreadsheetApp.getActiveSheet();
  var sel = SpreadsheetApp.getActiveRange();
  var whole = !sel || (sel.getNumRows() === 1 && sel.getNumColumns() === 1);
  var range = whole ? sheet.getDataRange() : sel;
  var n = freezeRange_(range);
  ui.alert(
    n
      ? 'Done. ' + n + ' Tessel formula' + (n === 1 ? ' is' : 's are') + ' now plain values and will not run again.'
      : 'There are no Tessel formulas ' + (whole ? 'on this sheet.' : 'in the selected cells.')
  );
}

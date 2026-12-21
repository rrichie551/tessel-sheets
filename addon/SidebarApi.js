/** Functions the sidebar calls with google.script.run. */

function maskKey_(key) {
  return key.length > 8 ? key.slice(0, 4) + '…' + key.slice(-4) : '••••';
}

function sb_getState() {
  var own = getOwnKey_();
  var token = getToken_();
  return {
    connected: !!token,
    account: cachedAccount_(),
    ownKey: own ? { provider: own.provider, masked: maskKey_(own.key) } : null,
    site: TESSEL_CONFIG.SITE
  };
}

function sb_connect() {
  var idToken = ScriptApp.getIdentityToken();
  if (!idToken) throw new Error('Google did not share your sign-in. Reload the sheet and try again.');
  var data = api_('post', '/v1/connect', { idToken: idToken });
  userProps_().setProperty(PROP_TOKEN, data.token);
  // Also keep it with this file, because custom functions cannot always read user settings.
  var d = docProps_();
  if (d) d.setProperty(PROP_TOKEN, data.token);
  saveAccount_(data.account);
  return sb_getState();
}

function sb_refresh() {
  var token = getToken_();
  if (!token) return sb_getState();
  try {
    var data = api_('get', '/v1/me', undefined, token);
    saveAccount_(data.account);
  } catch (e) {
    if (e.code === 'not_connected') {
      userProps_().deleteProperty(PROP_TOKEN);
      var d = docProps_();
      if (d) d.deleteProperty(PROP_TOKEN);
    } else throw e;
  }
  return sb_getState();
}

function sb_signOut() {
  var token = getToken_();
  if (token) { try { api_('post', '/v1/signout', {}, token); } catch (e) {} }
  var p = userProps_();
  p.deleteProperty(PROP_TOKEN);
  p.deleteProperty(PROP_ACCOUNT);
  var d = docProps_();
  if (d && d.getProperty(PROP_TOKEN) === token) d.deleteProperty(PROP_TOKEN);
  return sb_getState();
}

function sb_checkout(kind) {
  return api_('post', '/v1/billing/checkout', { kind: kind }, getToken_()).url;
}

function sb_portal() {
  return api_('post', '/v1/billing/portal', {}, getToken_()).url;
}

function sb_nudgeSeen() {
  try { api_('post', '/v1/nudge-seen', {}, getToken_()); } catch (e) {}
  var a = cachedAccount_();
  if (a) { a.showFillNudge = false; saveAccount_(a); }
  return true;
}

function sb_saveOwnKey(provider, key) {
  provider = provider === 'openai' ? 'openai' : 'gemini';
  key = String(key || '').trim();
  if (key.length < 20) throw new Error('That key looks too short. Paste the whole key.');
  var req = ownKeyRequest_({ provider: provider, key: key }, PROMPTS.freeform('Reply with the word OK.'), 'fast');
  var res = readOwnKeyResponse_(provider, UrlFetchApp.fetch(req.url, req));
  if (!res.ok) throw new Error(res.message);
  var p = userProps_();
  p.setProperty(PROP_OWN_PROVIDER, provider);
  p.setProperty(PROP_OWN_KEY, key);
  return sb_getState();
}

function sb_removeOwnKey() {
  var p = userProps_();
  p.deleteProperty(PROP_OWN_PROVIDER);
  p.deleteProperty(PROP_OWN_KEY);
  return sb_getState();
}

function sb_sheetContext() {
  return sheetContext_();
}

function sb_fillChunk(config, offset, size) {
  return fillChunk_(config, offset, size);
}

function sb_insertFormula(formula) {
  var cell = SpreadsheetApp.getActiveRange();
  if (!cell) throw new Error('Click a cell first.');
  cell.getCell(1, 1).setFormula(String(formula));
  return cell.getCell(1, 1).getA1Notation();
}

function sb_freeze(whole) {
  var sheet = SpreadsheetApp.getActiveSheet();
  var range = whole ? sheet.getDataRange() : SpreadsheetApp.getActiveRange();
  return freezeRange_(range || sheet.getDataRange());
}

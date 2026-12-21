/** Runs AI items: local cache first, then the user's own key or the Tessel service. */

function TesselError_(code, message, account) {
  var e = new Error(message);
  e.code = code;
  e.account = account || null;
  return e;
}

function userProps_() { return PropertiesService.getUserProperties(); }

function docProps_() {
  try { return PropertiesService.getDocumentProperties(); } catch (e) { return null; }
}

function getToken_() {
  var t = null;
  try { t = userProps_().getProperty(PROP_TOKEN); } catch (e) {}
  if (!t) {
    var d = docProps_();
    if (d) t = d.getProperty(PROP_TOKEN);
  }
  return t;
}

function getOwnKey_() {
  try {
    var p = userProps_();
    var provider = p.getProperty(PROP_OWN_PROVIDER);
    var key = p.getProperty(PROP_OWN_KEY);
    return provider && key ? { provider: provider, key: key } : null;
  } catch (e) {
    return null;
  }
}

function saveAccount_(account) {
  if (!account) return;
  try { userProps_().setProperty(PROP_ACCOUNT, JSON.stringify(account)); } catch (e) {}
}

function cache_() {
  try { return CacheService.getDocumentCache() || CacheService.getScriptCache(); } catch (e) { return null; }
}

function cacheKey_(it, quality, who) {
  var raw = [who, quality, it.maxTokens, it.json ? 1 : 0, it.system, it.prompt].join('\u241F');
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8);
  return 'tsl:' + Utilities.base64EncodeWebSafe(bytes);
}

function api_(method, path, body, token) {
  var options = {
    method: method,
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: { 'x-tessel-client': 'sheets-addon/' + TESSEL_CONFIG.VERSION }
  };
  if (token) options.headers.Authorization = 'Bearer ' + token;
  if (body !== undefined) options.payload = JSON.stringify(body);
  var res;
  try {
    res = UrlFetchApp.fetch(TESSEL_CONFIG.API_BASE + path, options);
  } catch (e) {
    throw TesselError_('network', 'Tessel could not be reached. Check your connection and try again.');
  }
  var status = res.getResponseCode();
  var data = {};
  try { data = JSON.parse(res.getContentText() || '{}'); } catch (e) {}
  if (status >= 200 && status < 300) return data;
  if (status === 401 && data.error !== 'bad_identity') {
    throw TesselError_('not_connected', 'Open Extensions > Tessel > Open Tessel and press Start to connect.');
  }
  throw TesselError_(data.error || 'server', data.message || 'Tessel had a problem (' + status + '). Please try again.');
}

/** One request to the user's own Gemini or OpenAI key, as a UrlFetchApp request object. */
function ownKeyRequest_(own, it, quality) {
  var models = TESSEL_CONFIG.OWN_KEY_MODELS[own.provider];
  var model = models[quality] || models.fast;
  if (own.provider === 'openai') {
    var body = {
      model: model, temperature: 0.2, max_tokens: it.maxTokens,
      messages: [{ role: 'system', content: it.system }, { role: 'user', content: it.prompt }]
    };
    if (it.json) body.response_format = { type: 'json_object' };
    return {
      url: 'https://api.openai.com/v1/chat/completions', method: 'post', contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + own.key }, payload: JSON.stringify(body), muteHttpExceptions: true
    };
  }
  var gen = { maxOutputTokens: it.maxTokens, temperature: 0.2 };
  if (it.json) gen.responseMimeType = 'application/json';
  return {
    url: 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent',
    method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': own.key }, muteHttpExceptions: true,
    payload: JSON.stringify({
      systemInstruction: { parts: [{ text: it.system }] },
      contents: [{ role: 'user', parts: [{ text: it.prompt }] }],
      generationConfig: gen
    })
  };
}

function readOwnKeyResponse_(provider, res) {
  var status = res.getResponseCode();
  var data = {};
  try { data = JSON.parse(res.getContentText() || '{}'); } catch (e) {}
  if (status === 401 || status === 403 || (status === 400 && /api key/i.test(res.getContentText()))) {
    return { ok: false, error: 'own_key', message: 'Your ' + (provider === 'openai' ? 'OpenAI' : 'Gemini') + ' key was refused. Check it in Tessel > Account.' };
  }
  if (status === 429) return { ok: false, error: 'rate', message: 'Your AI provider says slow down. Try again in a minute.' };
  if (status < 200 || status >= 300) return { ok: false, error: 'ai_error', message: 'Your AI provider returned an error (' + status + ').' };
  var text = '';
  if (provider === 'openai') text = (((data.choices || [])[0] || {}).message || {}).content || '';
  else {
    var parts = ((((data.candidates || [])[0] || {}).content || {}).parts) || [];
    text = parts.map(function (p) { return p.text || ''; }).join('');
  }
  text = String(text).trim();
  return text ? { ok: true, text: text } : { ok: false, error: 'ai_error', message: 'The AI returned an empty answer.' };
}

/**
 * Runs a list of items and returns one result per item: {ok, text} or {ok:false, error, message}.
 * Repeats within 6 hours come from the local cache; the Tessel service also caches for 30 days.
 */
function runItems_(items, quality) {
  quality = quality === 'smart' ? 'smart' : 'fast';
  var own = getOwnKey_();
  var token = own ? null : getToken_();
  if (!own && !token) {
    throw TesselError_('not_connected', 'Open Extensions > Tessel > Open Tessel and press Start to connect.');
  }
  var who = own ? 'own:' + own.provider : 'tsl';
  var cache = cache_();
  var keys = items.map(function (it) { return cacheKey_(it, quality, who); });
  var results = new Array(items.length);
  var hits = cache ? cache.getAll(keys) : {};
  var todo = [];
  items.forEach(function (it, i) {
    if (hits[keys[i]] !== undefined && hits[keys[i]] !== null) results[i] = { ok: true, text: hits[keys[i]], cached: true };
    else todo.push(i);
  });

  var fresh = {};
  if (todo.length && own) {
    var responses = UrlFetchApp.fetchAll(todo.map(function (i) { return ownKeyRequest_(own, items[i], quality); }));
    todo.forEach(function (i, n) { results[i] = readOwnKeyResponse_(own.provider, responses[n]); });
  } else if (todo.length) {
    for (var start = 0; start < todo.length; start += TESSEL_CONFIG.BATCH) {
      var chunk = todo.slice(start, start + TESSEL_CONFIG.BATCH);
      var data = api_('post', '/v1/run', { quality: quality, items: chunk.map(function (i) { return items[i]; }) }, token);
      saveAccount_(data.account);
      chunk.forEach(function (i, n) { results[i] = data.results[n]; });
    }
  }
  todo.forEach(function (i) {
    var r = results[i];
    if (r && r.ok && String(r.text).length < 90000) fresh[keys[i]] = r.text;
  });
  if (cache && Object.keys(fresh).length) {
    try { cache.putAll(fresh, TESSEL_CONFIG.CACHE_SECONDS); } catch (e) {}
  }
  return results;
}

/** Short, human message for a failed item. */
function resultMessage_(r) {
  if (r.error === 'limit') return 'No Tessel calls left this month. Open Extensions > Tessel to see your options.';
  return r.message || 'Tessel could not answer this one. Try again.';
}

/** Runs one item for a custom function and returns the text, or throws a readable error. */
function runOne_(it, quality) {
  var r = runItems_([it], quality)[0];
  if (!r.ok) throw new Error(resultMessage_(r));
  return r.text;
}

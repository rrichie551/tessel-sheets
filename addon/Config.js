/**
 * Tessel: AI formulas for Google Sheets.
 * Change these two URLs when the domain is final (also update appsscript.json urlFetchWhitelist).
 */
var TESSEL_CONFIG = {
  API_BASE: 'https://api.tessel-ai.com',
  SITE: 'https://tessel-ai.com',
  VERSION: '1.0.0',
  CACHE_SECONDS: 21600, // 6 hours, the Apps Script maximum
  BATCH: 50, // items per server call (server limit)
  MAX_CELLS_PER_FORMULA: 200, // keep array formulas under the 30 second limit
  OWN_KEY_MODELS: {
    gemini: { fast: 'gemini-2.5-flash-lite', smart: 'gemini-2.5-flash' },
    openai: { fast: 'gpt-4o-mini', smart: 'gpt-4o' }
  }
};

var PROP_TOKEN = 'TESSEL_TOKEN';
var PROP_ACCOUNT = 'TESSEL_ACCOUNT';
var PROP_OWN_PROVIDER = 'TESSEL_OWN_PROVIDER';
var PROP_OWN_KEY = 'TESSEL_OWN_KEY';

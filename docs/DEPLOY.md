# Deploying Tessel

Everything here runs on free tiers except the AI usage itself (pay as you go) and Stripe's fees on sales.
Nothing in this guide has been done yet. Do the steps in order; each one says what it needs from the one before.

You need: a domain, a free Cloudflare account, a Google account for the Apps Script project and Google Cloud project,
a Gemini API key (Google AI Studio) or an OpenAI key, and your Stripe account.

## 1. Domain
`tessel-ai.com` is a placeholder. Check the name is free (registrar search and a trademark search for "Tessel" in software)
before buying. If you pick another domain, change it in these places:
- `addon/Config.js` (`API_BASE`, `SITE`) and `addon/appsscript.json` (`urlFetchWhitelist`)
- `server/wrangler.toml` (`SITE_URL`)
- `web-src/build.py` (`CONFIG`), then run `python3 web-src/build.py`
- `docs/LISTING.md` links

## 2. API on Cloudflare Workers (api.tessel-ai.com)
```bash
cd server
npm install
npx wrangler login
npx wrangler d1 create tessel                 # copy the database_id into wrangler.toml
npx wrangler d1 migrations apply tessel --remote
npx wrangler secret put GEMINI_API_KEY        # or OPENAI_API_KEY and set AI_PROVIDER = "openai"
npx wrangler deploy
```
Then in the Cloudflare dashboard: Workers > tessel-api > Settings > Domains & Routes > add custom domain `api.tessel-ai.com`.
Check: `curl https://api.tessel-ai.com/health` returns `{"ok":true}`.

Gemini: turn on billing for the key's Google Cloud project before launch. On the unpaid tier Google may use prompts
to improve its products, and the privacy policy says cell text is used only to answer the request.
Cost guide: one call is roughly 500-1,500 tokens; on Flash-Lite that is far below $0.001 a call, so a Pro user's
5,000 calls cost cents. Model names change: update `GEMINI_MODEL_FAST` / `GEMINI_MODEL_SMART` in wrangler.toml.

## 3. Stripe (start in test mode)
1. Products: **Tessel Pro** with two recurring prices, $12 monthly and $96 yearly; **Tessel call pack**, $19 one-time.
2. Copy the three price IDs:
   ```bash
   npx wrangler secret put STRIPE_PRICE_PRO_MONTHLY
   npx wrangler secret put STRIPE_PRICE_PRO_YEARLY
   npx wrangler secret put STRIPE_PRICE_PACK
   npx wrangler secret put STRIPE_SECRET_KEY
   ```
3. Developers > Webhooks > add endpoint `https://api.tessel-ai.com/v1/stripe/webhook` with events
   `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`.
   Copy the signing secret: `npx wrangler secret put STRIPE_WEBHOOK_SECRET`.
4. Settings > Billing > Customer portal: allow cancelling, updating the card, and switching between the monthly and yearly price.
5. Optional: Stripe Tax for sales tax and VAT (talk to your accountant about where the LLC must collect).
6. Test with card 4242 4242 4242 4242, then repeat steps 1-3 with live keys when you launch.

## 4. Website (tessel-ai.com) on Cloudflare Pages
Workers & Pages > Create > Pages > Upload assets > upload the `web/` folder (or connect the GitHub repo with
build command empty and output directory `web`). Add the custom domain `tessel-ai.com`.
Before launch, read `web/privacy.html` and `web/terms.html` (drafts) and put in the LLC's legal name and address.

## 5. The add-on (Apps Script)
```bash
npm install -g @google/clasp
clasp login
cd addon
clasp create --type standalone --title "Tessel" --rootDir .
clasp push
```
1. Create a Google Cloud project for Tessel. In the Apps Script editor: Project Settings > Google Cloud Platform project >
   Change project > paste the project number.
2. In that Cloud project: APIs & Services > OAuth consent screen. External, app name "Tessel", support email, logo
   `store/marketplace/oauth-logo-120.png`, home page, privacy and terms links, authorized domain `tessel-ai.com`.
   Add the five scopes from `addon/appsscript.json`.
3. Find the OAuth client ID the script uses (APIs & Services > Credentials; the client created for Apps Script).
   Put it in `GOOGLE_CLIENT_IDS` in wrangler.toml and `npx wrangler deploy` again.
   If Start in the sidebar says "Could not confirm your Google account", run `npx wrangler tail` and press Start again:
   the log line shows the `aud` value Google sent. That value is the client ID to use.
4. Test before publishing: Apps Script editor > Deploy > Test deployments > Editor Add-on > install into a test sheet.
   Go through `docs/LAUNCH_CHECKLIST.md` section B.

## 6. Google Workspace Marketplace
1. In the Cloud project enable **Google Workspace Marketplace SDK**.
2. App configuration: Editor add-on, Sheets. Script ID from Apps Script Project Settings, and a versioned deployment
   (Deploy > New deployment > Add-on). Paste the same OAuth scopes.
3. Store listing: text from `docs/LISTING.md`, images from `store/marketplace/` (icons 32 and 128, card banner 220x140,
   five 1280x800 screenshots), support/privacy/terms links. Visibility: Public.
4. Submit. Google reviews the listing, and may ask for OAuth verification of the scopes. Plan for a few weeks and
   answer their emails quickly. Each new version of the code needs a new deployment version in App configuration.

## Local development
```bash
cd server && npx wrangler d1 migrations apply tessel --local && npx wrangler dev --var AI_PROVIDER:mock
npm test   # from the repo root: server tests, add-on tests, sidebar and website browser tests
```

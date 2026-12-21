# Tessel: AI formulas for Google Sheets (product spec)

Working name: **Tessel**. Marketplace name: "Tessel: AI Formulas for Sheets". Tagline: "Write what you want. Tessel fills the column."
Domain placeholder: tessel-ai.com (not checked or bought; the owner checks and buys). Never use "Google" in the brand or logo.
Modeled on SheetAI (Starter Story video 13: ~$2K MRR, grown by a product-only YouTube channel with tutorial videos of 17K/10K/7K views, Facebook groups, AppSumo lifetime deals, 10 quick phone videos a day on Instagram).

## What it does (one job: AI inside a formula)
Custom functions, usable in any cell:
- `=TESSEL(prompt, [context...])` free-form answer. Example `=TESSEL("Write a 1-line product tagline", A2)`.
- `=TESSEL_EXTRACT(text, what)` e.g. `=TESSEL_EXTRACT(A2, "company name")`.
- `=TESSEL_CLASSIFY(text, categories)` categories as "a, b, c" or a range. Returns exactly one.
- `=TESSEL_TRANSLATE(text, language)`.
- `=TESSEL_SUMMARIZE(text, [max_words])`.
- `=TESSEL_LIST(prompt, [count])` spills items down a column.
- `=TESSEL_TABLE(prompt, [rows])` spills a table with a header row.
- `=TESSEL_FORMULA(description)` writes a Sheets formula as text.
Sidebar (Extensions > Tessel > Open): three tabs.
1. **Fill** (main action): pick a target column, write an instruction that can use other columns like `{{A}}` or `{{Company}}`, run on selected rows. Writes plain values (no recalculation, no surprise usage). Progress, Stop button.
2. **Functions**: reference with examples and Insert buttons.
3. **Account**: plan, usage meter, Upgrade, manage billing, optional own API key.
Menu item: "Turn AI formulas into values" (freezes results so they never re-run).
Same request in the same sheet within 30 days is served from cache and is free (recalculation never costs credits twice).

## Plans (web payments via Stripe Checkout; nothing billed through Google)
- **Free**: 100 AI calls a month on Tessel, plus unlimited calls with your own Gemini or OpenAI key. All functions and Fill.
- **Pro**: $12 a month, or $96 a year ($8 a month). 5,000 calls a month, the smarter model option, Fill up to 10,000 rows per run, priority support.
- **Call pack**: $19 one-time for 3,000 calls that never expire (for occasional users).
- One call = one cell or one Fill row. Cached repeats are free.
Paywall manners: no pop-up on open. Usage shows quietly in the sidebar footer. Upgrade appears at natural moments only: from the Account tab, when the free calls run out (cells show a short note and the sidebar shows one calm card), and a single dismissible note after the first successful Fill.

## Privacy
Cell text sent to the AI is used only to answer the request; Tessel stores the account email, plan, usage counts and a 30-day result cache (a hash of the request plus the answer) to make repeats free. Own API keys stay in the user's Google account (Apps Script user properties) and requests with them go straight from Google to the AI provider. No ads, no selling data. AI providers: Google Gemini API (default) and OpenAI.

## Design language (shared by sidebar, website, store images)
Reference: Wispr Flow. Calm, premium, warm paper, lots of whitespace, refined type, restrained color, subtle motion. No purple gradients, no emoji icons, no stock component look.
- Colors: paper `#F6F3EC`, surface `#FFFDF8`, ink `#1C1B18`, ink-2 `#57534B`, muted `#8B867B`, line `#E4DED2`, moss (accent) `#2F5D46`, moss-soft `#E3ECE5`, amber (tiny highlights only) `#C98A2B`, danger `#B4442F`.
- Type: Instrument Serif (display headings, italic for one accent word), Geist (UI and body), Geist Mono (formulas). All from Google Fonts.
- Logo mark: a 2x2 grid of rounded squares; three hairline outlines, one filled moss (a cell being filled). Wordmark "Tessel" in Instrument Serif.
- Radius 12px cards, 8px controls; 1px hairlines; shadows rare and soft; motion 150-250ms ease-out, a soft "fill" shimmer when cells are being written.

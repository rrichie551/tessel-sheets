# Google Workspace Marketplace listing: Tessel

Everything here matches `docs/PRODUCT.md`. Character counts were measured with a script on the exact text in the blocks below (counting every character including spaces and line breaks). If you edit the text, count again before pasting into the Marketplace SDK console.

Before submitting, check the current field limits, image sizes and category list in the Marketplace SDK console; they can change.

## App name

```
Tessel: AI Formulas for Sheets
```

Characters: 30 of 50. "AI Formulas" sits in the name because the name carries the most weight in Marketplace search. "Google" is not part of the brand; "Sheets" is used as a plain description.

## Short description

```
AI in any cell. Classify, extract, translate, summarize and write with simple formulas, or fill hundreds of rows at once. Free plan with 100 AI calls a month.
```

Characters: 158 of 200. It leads with the job and the main search words (AI, classify, extract, translate, summarize, fill) and ends with the free plan.

## Detailed description

Plain text, no Markdown (the Marketplace shows it as plain text). Headings are in capitals so they scan without formatting.

```
Write what you want. Tessel fills the column.

Tessel puts AI inside Google Sheets formulas. Type what you want in plain English, point it at a cell, and drag it down. Or open the Fill sidebar and run one instruction across hundreds of rows. No code, no copy and paste between tabs, no prompt juggling.

Use it to categorize support tickets, extract names and company names, translate product catalogs, summarize customer reviews, clean messy data, write product descriptions and SEO meta descriptions in bulk, build lists and tables, and even write normal Sheets formulas from a description.


WHAT YOU CAN DO

- Classify text into your own categories (support tickets, leads, survey answers, reviews, sentiment)
- Extract details from messy text (names, company names, job titles, cities, order numbers)
- Translate a column into any language
- Summarize long text to a word limit
- Write anything: product descriptions, titles, replies, first lines, meta descriptions
- Generate lists and full tables with a header row
- Turn a plain-English description into a Sheets formula
- Fill hundreds of rows at once with one instruction, as plain values


THE FUNCTIONS (with examples)

=TESSEL(prompt, [context...])
A free-form answer for anything.
Example: =TESSEL("Write a 1-line product tagline", A2)

=TESSEL_CLASSIFY(text, categories)
Returns exactly one of your categories. Categories can be typed as "a, b, c" or come from a range.
Example: =TESSEL_CLASSIFY(A2, "Billing, Bug, Feature request, Other")
Example: =TESSEL_CLASSIFY(A2, $F$2:$F$5)

=TESSEL_EXTRACT(text, what)
Pulls one detail out of text. Describe what you want in plain words.
Example: =TESSEL_EXTRACT(A2, "company name")

=TESSEL_TRANSLATE(text, language)
Translates text into the language you name.
Example: =TESSEL_TRANSLATE(A2, "Spanish")

=TESSEL_SUMMARIZE(text, [max_words])
Summarizes text, with an optional word limit.
Example: =TESSEL_SUMMARIZE(A2, 20)

=TESSEL_LIST(prompt, [count])
Spills a list of items down the column.
Example: =TESSEL_LIST("Blog post ideas for a local bakery", 10)

=TESSEL_TABLE(prompt, [rows])
Spills a table with a header row.
Example: =TESSEL_TABLE("4-week content calendar with columns Week, Topic, Format, Hook", 4)

=TESSEL_FORMULA(description)
Writes a Sheets formula as text, so you can check it before you use it.
Example: =TESSEL_FORMULA("Sum column C where column B is Paid")


FILL: HUNDREDS OF ROWS IN ONE RUN

Open Extensions > Tessel > Open and go to the Fill tab.
1. Pick the column to fill.
2. Write an instruction that uses your other columns, like "Write a 40-word description of {{Product}} in {{Color}}" or "Classify {{A}} as Billing, Bug or Other".
3. Select the rows and press Run.
Fill writes plain values, not formulas, so nothing recalculates later and there is no surprise usage. You see the progress as it goes, and a Stop button ends the run whenever you want.


NO SURPRISE USAGE

- One call is one cell or one Fill row.
- The same request in the same sheet within 30 days is served from cache and is free. Recalculating never costs twice.
- "Turn AI formulas into values" in the menu freezes your results, so they never re-run.
- Your usage shows quietly in the sidebar footer. No pop-ups.


WHO IT IS FOR

- Online sellers writing and translating product catalogs
- Marketers and SEO teams writing meta descriptions, titles and ad copy in bulk
- Sales teams cleaning lead lists and writing personal first lines
- Support and operations teams tagging tickets and summarizing feedback
- Anyone with a column of text and a repetitive job to do


PRICING

Free: 100 AI calls a month on Tessel, plus unlimited calls with your own Gemini or OpenAI API key. All functions and Fill included.
Pro: $12 a month, or $96 a year ($8 a month). 5,000 calls a month, the smarter model option, Fill up to 10,000 rows per run, priority support.
Call pack: $19 one-time for 3,000 calls that never expire. For occasional jobs.
Payments are handled on the web through Stripe Checkout. Nothing is billed through Google. Upgrade or manage billing from the Account tab.


PRIVACY

- The cell text you send is used only to answer your request.
- Tessel stores your account email, plan, usage counts and a 30-day result cache (a fingerprint of the request plus the answer) so repeats are free.
- If you add your own API key, it stays in your Google account, and requests with it go straight from Google to the AI provider.
- AI providers: Google Gemini API (default) and OpenAI.
- No ads. Tessel never sells your data.
Full privacy policy: https://tessel-ai.com/privacy


GET STARTED

1. Install Tessel.
2. In any sheet, type =TESSEL("your instruction", A2) and press Enter.
3. Or open Extensions > Tessel > Open to use Fill, browse the functions with Insert buttons, and see your plan.

Questions or ideas? Visit https://tessel-ai.com/support. A real person answers.

Tessel is an independent product and is not affiliated with or endorsed by Google.
```

Characters: 4,957 of 16,000.

## Category

- Suggested: **Productivity**, subcategory **Office applications** (or the closest spreadsheet or office tools subcategory the console offers).
- Alternative: **Business tools**, subcategory **Marketing and analytics**, if analytics and marketing users turn out to be the main buyers.
- Pick one and keep it for at least two months before judging; switching often makes it hard to see what changed.

## Screenshots (5)

Style: warm paper background `#F6F3EC`, a real sheet cropped tight, the Tessel sidebar where relevant, one caption per image in Instrument Serif at the top, ink `#1C1B18` text and moss `#2F5D46` as the only accent. No device frames, no gradients, no emoji. Use the exact pixel size the console asks for.

| # | Caption | Characters | What the image shows |
|---|---|---|---|
| 1 | Write what you want. Tessel fills the column. | 45 | A column of customer messages next to a column Tessel just filled, with the =TESSEL formula visible in the formula bar. |
| 2 | Sort tickets, leads and reviews into your own categories | 56 | TESSEL_CLASSIFY tagging support tickets as Billing, Bug, Feature request or Other, with a small pivot table of counts. |
| 3 | Fill hundreds of rows with one instruction | 42 | The Fill tab: target column chosen, an instruction using {{Product}} and {{Color}}, the progress bar part way and the Stop button. |
| 4 | Eight AI functions, each with examples and an Insert button | 59 | The Functions tab listing all eight functions with short examples and Insert buttons. |
| 5 | Clear usage, free repeats, and results you can freeze | 53 | The Account tab usage meter, the quiet footer, and the Extensions > Tessel > Turn AI formulas into values menu item. |

The first screenshot matters most, because it shows in search results. It should make the idea clear without reading anything: text on the left, AI answers filling on the right.

## Links (placeholders on the placeholder domain)

The domain tessel-ai.com is a placeholder and has not been checked or bought. The owner checks and buys it; update these if the domain changes. All three pages must be live before submitting, because review checks them.

- Support: `https://tessel-ai.com/support`
- Privacy policy: `https://tessel-ai.com/privacy`
- Terms of service: `https://tessel-ai.com/terms`
- Website: `https://tessel-ai.com`

## Keywords

The Marketplace ranks mostly on the name, short description and detailed description, so these words already appear in the text above. Use this list for any keyword or tag field the console offers, for the website and for YouTube tags.

AI, AI formulas, AI in Google Sheets, Gemini, OpenAI, GPT, ChatGPT style, formula, classify, categorize, sentiment analysis, extract, extract names, extract emails, translate, translation, summarize, summary, product descriptions, bulk, bulk fill, data cleaning, clean data, SEO, meta descriptions, ecommerce, lead list, formula generator, list generator, table generator, spreadsheet AI, automation, productivity

## Listing upkeep

- Reply to every review politely, including the bad ones.
- Once a month, compare the words people use in reviews, YouTube comments and support emails with this listing, and add the missing ones in natural sentences.
- Never offer anything in return for reviews.

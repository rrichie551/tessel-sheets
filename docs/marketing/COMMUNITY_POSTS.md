# Community posts, Product Hunt kit and free directories

## Before you post anything

1. **Read the rules of each community, every time.** Rules change. Many communities restrict or ban self-promotion, and spreadsheet help subreddits such as r/googlesheets and r/sheets tend to be strict, so check theirs closely. Many Facebook groups only allow promotion in a weekly thread or with admin approval.
2. **Solve the problem in the post itself.** Every post below is useful even if the reader never installs anything. The native Sheets answer comes first whenever one exists.
3. **The Tessel line is optional.** Each post has a marked "Optional mention" line. Use it only where the rules allow it. Where they don't, delete it and post the rest. Never sneak a link into a reply in a no-promotion community.
4. **Always disclose.** If you mention Tessel, say you built it.
5. **10 to 1.** At least 10 purely helpful replies for every one that mentions Tessel.
6. **Adapt, don't copy.** Change the example data and wording for each community. Never post identical text in several places on the same day.
7. **Stay for the replies.** Answer follow-up questions for a day or two. That is where trust comes from.

---

## 1. Reply: "How do I pull email addresses out of a cell with other text?"

Where: r/googlesheets, r/sheets, Sheets help Facebook groups. Mention Tessel: no, this one doesn't need it.

> You can do this with the built-in REGEXEXTRACT, no add-on needed. If your text is in A2:
>
> `=REGEXEXTRACT(A2, "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")`
>
> That returns the first email it finds. To avoid an error when there's no email in the cell, wrap it:
>
> `=IFERROR(REGEXEXTRACT(A2, "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"), "")`
>
> If a cell can have more than one email and you want all of them, you can split the text first and extract from each part, but for most contact lists the first one is what you want.
>
> Drag it down, then copy the column and paste with Ctrl+Shift+V (Cmd+Shift+V on Mac) to keep just the values.

---

## 2. Reply: "How can I categorize text responses automatically?"

Where: r/googlesheets, r/sheets, r/dataanalysis. Mention Tessel: only if the rules allow tool suggestions.

> Two ways, depending on how predictable the text is.
>
> **If people use predictable words**, a keyword formula works well and is free:
>
> `=IFS(REGEXMATCH(LOWER(A2), "refund|charge|invoice|billing"), "Billing", REGEXMATCH(LOWER(A2), "error|crash|broken|bug"), "Bug", REGEXMATCH(LOWER(A2), "would be nice|feature|add an option"), "Feature request", TRUE, "Other")`
>
> Put the most specific category first, because IFS stops at the first match. Keep a catch-all "Other" at the end and check those rows by hand.
>
> **If people describe things in their own words** ("you took money twice" never says "billing"), keyword rules miss a lot. That's where an AI formula helps, since it reads the meaning instead of matching words. Whatever tool you use, give it a fixed list of categories and ask for exactly one, so your column stays clean, and spot-check 20 rows before trusting it.
>
> Optional mention (disclose): "I built a Sheets add-on called Tessel for this exact case: `=TESSEL_CLASSIFY(A2, "Billing, Bug, Feature request, Other")` returns one category per row. Free plan covers 100 rows a month. Happy to help with the keyword version either way."

---

## 3. Post: "How I clean a messy customer list in about 20 minutes"

Where: r/smallbusiness, small business Facebook groups. Mention Tessel: optional, only if allowed.

> If you've ever exported customers from two tools and tried to combine them, you know the mess: names in capitals, "Acme Inc" and "ACME, Inc." as two companies, phone numbers in five formats. This is the order I clean things in:
>
> 1. **Make a copy of the sheet first.** Always.
> 2. **Trim spaces:** `=TRIM(A2)` on every text column. Invisible spaces break duplicate checks.
> 3. **Fix capitals:** `=PROPER(A2)` handles most names. Watch for names like McDonald or O'Neil and fix those by hand.
> 4. **Standardize company names before removing duplicates.** Remove "Inc", "LLC", "Ltd" and trailing punctuation, then fix capitals. Until you do this, the duplicate remover misses most of them.
> 5. **Remove duplicates:** Data > Data cleanup > Remove duplicates, on the email column first, then company.
> 6. **Phone numbers:** pick one format and stick to it. `=REGEXREPLACE(A2, "[^0-9]", "")` strips everything except digits, which is a good start.
> 7. **Paste as values** (Ctrl+Shift+V) once a column is clean, and delete the helper columns.
>
> The step that takes longest is 4. If your list is small, do it by hand. If it's thousands of rows, an AI formula can standardize names for you.
>
> Optional mention (disclose): "Full disclosure, I built a tool for step 4: Tessel, a Sheets add-on where you write the cleaning rule in plain English and it fills the column. But steps 1 to 7 work with plain Sheets."

---

## 4. Post: "A template for writing 200 product descriptions without losing your mind"

Where: ecommerce, Shopify, Etsy and Amazon seller Facebook groups; r/ecommerce, r/EtsySellers. Mention Tessel: optional, only if allowed.

> Writing descriptions one by one is the worst part of adding products. Here's the structure I use. It works with any AI tool, or even by hand:
>
> **1. Put the facts in columns, not in your head.** Product, material, color, size, who it's for, one standout detail. If it's not in a column, it won't be in the description.
>
> **2. Write one brief that works for every row.** Something like:
> "Write a 40-word description for [product], made of [material], in [color], for [who it's for]. Start with the main benefit. Mention [standout detail]. Warm and plain. No exclamation marks. Don't invent features."
>
> The last sentence matters. AI likes to add claims you can't back up.
>
> **3. Test on 5 products, then fix the brief.** It's much cheaper to adjust the instructions than to edit 200 results.
>
> **4. Check length with a formula.** `=LEN(E2)` next to each description, and conditional formatting to highlight anything over your limit.
>
> **5. Read every description before publishing.** Skim, don't rewrite. You're checking facts, not style.
>
> Optional mention (disclose): "I built a Google Sheets add-on, Tessel, that runs a brief like this on every row from inside the sheet (you write {{Product}} and {{Material}} and it swaps in each row). The free plan does 100 rows a month. The structure above works with anything though."

---

## 5. Reply: "Fastest way to translate a product catalog in Sheets?"

Where: r/shopify, r/ecommerce, seller groups. Mention Tessel: optional, only if allowed.

> Start with the built-in function, it's free:
>
> `=GOOGLETRANSLATE(A2, "en", "de")`
>
> A few things to watch:
> - **Brand and product names** sometimes get translated. Check those rows, or put brand names in a separate column and join them back with `&`.
> - **Tone** can come out stiff for marketing copy. It's fine for specs and sizes, weaker for descriptions.
> - **It recalculates.** When you're done, copy the column and paste as values (Ctrl+Shift+V) so it doesn't change later.
>
> Trick for several languages at once: put the language codes in the header row (B1 = "de", C1 = "fr") and use `=GOOGLETRANSLATE($A2, "en", B$1)`, then drag right and down.
>
> If tone matters a lot (product descriptions for a new market), have a native speaker check the first 20 rows, whichever tool you use.
>
> Optional mention (disclose): "If you need rules like 'keep brand names in English' or a specific tone, I built Tessel, a Sheets add-on where you can write that in plain words, e.g. `=TESSEL_TRANSLATE(A2, "German")` or a Fill instruction with the rules."

---

## 6. Post: "Writing meta descriptions in bulk in Google Sheets (with a length check)"

Where: r/SEO, r/bigseo, SEO and marketing Facebook groups. Mention Tessel: optional, only if allowed.

> A simple workflow for sites with lots of pages missing meta descriptions:
>
> 1. Export your pages with URL, title and main keyword into a sheet (any crawler's export works).
> 2. Add a length check column: `=LEN(D2)`.
> 3. Add conditional formatting: highlight when the value is greater than 155 or less than 120.
> 4. Write or generate the descriptions in column D. If you use AI, give it the title, the keyword, the length range and "use the keyword once, naturally". Ask for plain and specific, not hype.
> 5. Sort by the length column and fix the red ones. AI is bad at counting characters, so the LEN column is your safety net.
> 6. Spot-check that each description matches what's actually on the page.
>
> Bonus: add a search intent column (Informational, Commercial, Transactional) and write the transactional pages' descriptions first. Those usually matter most for revenue.
>
> Optional mention (disclose): "I built a Sheets add-on, Tessel, that does step 4 and the intent column from inside the sheet. The LEN check works no matter what you use."

---

## 7. Post: "Turning a pile of reviews into a one-paragraph summary for your team"

Where: marketing and ecommerce Facebook groups, r/marketing, r/smallbusiness. Mention Tessel: optional, only if allowed.

> If you have hundreds of reviews and want to know what to fix first, this works in plain Sheets:
>
> 1. Export reviews with date, stars and text.
> 2. Filter to 1 to 3 stars. That's where the useful complaints are.
> 3. Add a topic column and tag each review (shipping, quality, sizing, price, support, other). This is the slow step: by hand, keyword formulas, or an AI tool.
> 4. Insert a pivot table: rows = topic, values = count. Now you know your top problem.
> 5. For the summary, read 10 reviews from the top topic and write 3 sentences: what people say, how often, and one quote.
>
> If you want the AI route for step 3 and 5, join the reviews into one cell first: `=TEXTJOIN(" | ", TRUE, B2:B51)`, then give that to whatever AI you use with "list the 5 most common complaints". Do about 50 reviews at a time.
>
> Optional mention (disclose): "I built Tessel, a Sheets add-on, partly for this: `=TESSEL_CLASSIFY` for the topic column and `=TESSEL_SUMMARIZE` for the summary, all inside the sheet."

---

## 8. Reply: "Is it worth personalizing cold email first lines with AI?"

Where: r/sales, r/coldemail, lead generation groups. Mention Tessel: optional, only if allowed.

> Honest take: it helps when the personalization is based on something real, and hurts when it's flattery the AI made up.
>
> What works:
> - Give the AI a real fact per lead in its own column (a recent post, a job opening, a product they launched). No fact, no personalized line; use a plain opener instead.
> - Ask for one sentence, under 20 words, no compliments.
> - Read every line before sending. Delete anything that sounds like a robot or claims something you can't verify.
>
> What doesn't:
> - "I loved your recent post!" with no detail. People can tell.
> - Personalizing 5,000 leads you know nothing about. That's still spam, just longer.
>
> Also check the rules in your country for cold email (opt-out link, identifying yourself, and stricter consent rules in some places).
>
> Optional mention (disclose): "I made a Sheets add-on, Tessel, whose Fill feature writes a line per row from your columns ({{Company}}, {{Role}}, {{Fact}}). Same rules apply: it's only as good as the fact column."

---

## 9. Reply: "My AI formulas keep re-running and using up credits. How do I stop it?"

Where: r/googlesheets, r/sheets, AI tools groups. Mention Tessel: only if the rules allow tool suggestions.

> Spreadsheets recalculate custom functions at times you don't control (opening the file, editing nearby cells, sorting). With AI add-ons that can mean paying again for the same answers. What you can do, whatever add-on you use:
>
> 1. **Freeze finished columns.** Select the column, copy, then paste values only with Ctrl+Shift+V (Cmd+Shift+V on Mac). Now they're plain text and will never call the AI again.
> 2. **Work on a small range first.** Test on 5 to 10 rows, not 1,000.
> 3. **Don't point formulas at volatile functions** like NOW() or RAND() in the same calculation, which can trigger recalculation.
> 4. **Check your add-on's settings** for a cache or an option to write values instead of formulas.
>
> Optional mention (disclose): "I built Tessel with this problem in mind: identical requests in the same sheet are cached for 30 days and free, the Fill feature writes plain values, and there's a menu item that turns all AI formulas into values at once."

---

## 10. Post: "I built a tiny Google Sheets add-on. Here's what I learned in the first month"

Where: r/SideProject, Indie Hackers, r/Entrepreneur (check its rules for promotion threads), maker communities. These communities allow sharing your own project; it's the point of the post. Post after you have one month of real data.

> I built Tessel, a Google Sheets add-on that puts AI in a formula: you write what you want, it fills the column. One job only.
>
> A few things I learned in month one:
>
> 1. **The Marketplace review took longer than building.** Submit early.
> 2. **Tutorials beat announcements.** My "how to categorize data in Google Sheets with AI" video brought more installs than [real comparison from your data].
> 3. **Free plan design matters.** I give 100 calls a month free, plus unlimited if you bring your own API key. People who bring a key still [real observation].
> 4. **Calm upgrade prompts.** No pop-up on open. Upgrade only shows up when you run out, after your first big Fill, or in the Account tab. [Real conversion number, or "too early to tell"].
> 5. **What I got wrong:** [one real mistake].
>
> Numbers so far: [real installs], [real paying users], [real MRR]. Happy to answer anything about building Workspace add-ons.
>
> Link: [website].

Fill in the brackets with real numbers only. If a number is small, say so; honest small numbers get more goodwill than vague big ones.

---

## Product Hunt launch kit

**Name:** Tessel

**Tagline (45 characters):** Write what you want. Tessel fills the column.
Alternative (47 characters): AI formulas for Google Sheets that fill columns

**Description (236 characters; Product Hunt allows 260):**
> Tessel puts AI inside Google Sheets formulas. Classify, extract, translate, summarize or write anything, one row at a time or hundreds at once with Fill. Free plan with 100 calls a month, or unlimited with your own Gemini or OpenAI key.

**Topics:** Productivity, Artificial Intelligence, Spreadsheets, No-Code

**First comment (maker comment):**
> Hi Product Hunt, I'm {owner_name}, and I built Tessel.
>
> I kept doing the same boring spreadsheet work: tagging support tickets, cleaning company names, writing product descriptions row by row. So I built one thing: AI inside a formula.
>
> How it works:
> - `=TESSEL("Write a one-line tagline", A2)` for anything
> - `=TESSEL_CLASSIFY(A2, "Billing, Bug, Other")` returns exactly one category
> - `=TESSEL_EXTRACT`, `TESSEL_TRANSLATE`, `TESSEL_SUMMARIZE`, `TESSEL_LIST`, `TESSEL_TABLE`, `TESSEL_FORMULA` for common jobs
> - **Fill** in the sidebar runs one instruction across hundreds of rows and writes plain values, with a progress bar and a Stop button
>
> Things I cared about:
> - **No surprise usage.** Repeats in the same sheet within 30 days are cached and free. One menu item turns AI formulas into values so they never re-run.
> - **A fair free plan.** 100 calls a month, or unlimited with your own Gemini or OpenAI key. Your key stays in your Google account.
> - **Calm.** No pop-ups. You see your usage in the sidebar footer, and that's it.
>
> Pro is $12 a month (or $96 a year) for 5,000 calls, the smarter model and bigger Fill runs. There's also a $19 pack of 3,000 calls that never expire, for occasional jobs.
>
> I'd love to hear which spreadsheet chore you'd hand to AI first. I'll be here all day answering questions.

**Gallery (5 images plus an optional 60-second video):**
1. "Write what you want. Tessel fills the column." A column filling next to its source column, with the formula visible.
2. "Sort anything into categories." TESSEL_CLASSIFY on support tickets, with a small pivot table.
3. "Hundreds of rows in one run." The Fill tab with an instruction using {{Product}} and the progress bar.
4. "Eight functions, one idea." The Functions tab listing all eight with examples.
5. "No surprise usage." The Account tab with the usage meter, cache note and "Turn AI formulas into values" menu.
Video: one of the shorts, recut to show three jobs in 60 seconds.

**Launch day checklist:**
- Listing approved and the install link tested from a fresh Google account.
- Website pricing page, privacy and terms live.
- Reply to every comment within an hour.
- Tell your email list and communities you're part of that you launched. Do not ask for upvotes in bulk, trade votes or use upvote groups.

---

## 25 free directories to submit to

Names only; find each site yourself through a search. Listings, rules and prices change, so check each one before submitting.

What to check for every directory:
- Is a basic listing still free? Skip any that charge to be listed. A paid "fast track" is fine to ignore.
- Is it still active (recent listings, real traffic)? Skip ghost sites.
- Do they accept browser add-ons or Workspace add-ons, and AI tools?
- What they need: logo, screenshots, short and long description, category, pricing type ("Freemium").
- Whether they want a backlink or badge in return. Only add one if you are happy to.

| # | Directory | Type | Notes on what to check |
|---|---|---|---|
| 1 | There's An AI For That | AI tools | Free submission option still offered; category for spreadsheets or data |
| 2 | Futurepedia | AI tools | Whether free listing is still available or only paid |
| 3 | Future Tools | AI tools | Submission form and review time |
| 4 | Toolify | AI tools | Free vs paid tiers |
| 5 | TopAI.tools | AI tools | Free submission and category fit |
| 6 | Easy With AI | AI tools | Free listing rules |
| 7 | Dang.ai | AI tools | Free submission option |
| 8 | OpenTools | AI tools | Submission requirements |
| 9 | AlternativeTo | Software alternatives | List Tessel as an alternative to similar Sheets AI add-ons; needs an honest description |
| 10 | SaaSHub | Software directory | Free listing, alternatives pages |
| 11 | G2 | Reviews | Free vendor profile; reviews must be real users |
| 12 | Capterra | Reviews | Free basic listing terms |
| 13 | GetApp | Reviews | Often managed with Capterra; check if one profile covers both |
| 14 | Software Advice | Reviews | Same network as Capterra; check coverage |
| 15 | SaaSworthy | Software directory | Free listing |
| 16 | Slant | Recommendations | Add Tessel to relevant "best AI add-on for Google Sheets" style questions, honestly |
| 17 | BetaList | Startup launches | Free option has a waiting time |
| 18 | Uneed | Launch platform | Free launch queue vs paid skip |
| 19 | Microlaunch | Launch platform | Free launch rules |
| 20 | Fazier | Launch platform | Free launch option |
| 21 | Peerlist Launchpad | Launch platform | Needs a Peerlist profile; weekly launch cycle |
| 22 | Indie Hackers | Maker community | Product page plus a milestone post |
| 23 | SideProjectors | Side project marketplace | Showcase listing (not for sale) |
| 24 | Startup Stash | Startup tools | Submission criteria |
| 25 | Launching Next | Startup launches | Free submission and wait time |

Pace: 4 or 5 a week from week 2. Keep a simple tracking sheet: directory, date submitted, status, listing link, referral visits.

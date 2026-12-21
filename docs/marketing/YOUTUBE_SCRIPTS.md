# Tessel YouTube tutorial scripts (12 videos)

For the product-only "Tessel" channel. Each video answers one search query. Function names, plans and prices match `docs/PRODUCT.md`.

## How to use these scripts

- **Length:** 4 to 8 minutes. Screen recording of a real sheet plus voice over. Face on camera is optional.
- **Look:** use a clean sheet with a light warm background in the header row (paper `#F6F3EC`), ink-colored text, moss `#2F5D46` for the column Tessel fills. Hide gridline clutter where possible. Zoom the browser to 125 percent so formulas are readable on a phone.
- **Thumbnails:** warm paper background, the thumbnail text in Instrument Serif (one italic accent word), a cropped screenshot of the filled column, the Tessel logo mark small in a corner. No arrows, no shocked faces, no red circles.
- **Hook rule:** show the finished result in the first 10 seconds, then say what they will learn.
- **Call to action:** one, near the end, spoken calmly. The install link is the first line of every description.
- **Placeholders:** `{marketplace_link}` is the Tessel Marketplace listing. `{template_link}` is the free "make a copy" sheet for that video. `{site}` is tessel-ai.com (placeholder domain, not yet bought).
- **Honesty:** never fake a result. If an answer comes back wrong while recording, keep it in and show how to fix the instruction. That builds trust.
- **Pinned comment:** paste the main formula from the video.

Standard closing line (used in every script, adapt the wording):
> "Tessel is free to install. You get 100 AI calls a month, or unlimited calls if you add your own Gemini or OpenAI key. The link is the first line in the description, along with a copy of this exact sheet."

---

## 1. How to Use AI in Google Sheets (Free, No Code)

**Title:** How to Use AI in Google Sheets (Free, No Code)
**Thumbnail text:** AI in *every* cell
**Target length:** 6 minutes

**Hook (0:00 to 0:10)**
[Screen: column A holds 10 customer messages. Column B fills, cell by cell, with a one-line reply suggestion.]
Say: "This column just wrote itself. One formula, real AI, inside Google Sheets. In the next five minutes I'll show you how to set this up from zero, for free."

**Steps**
1. [Screen: blank sheet, Extensions menu open.] Say: "First, install the add-on. Go to Extensions, Add-ons, Get add-ons, and search for Tessel." Show the listing, click Install, accept the permissions screen. Say: "It asks for permission to run in your sheets. That's what lets the formulas work."
2. [Screen: Extensions > Tessel > Open. The sidebar slides in with three tabs: Fill, Functions, Account.] Say: "This sidebar is where everything lives. Fill is for big jobs, Functions is a cheat sheet, Account shows your plan."
3. [Screen: click cell B2. Type `=TESSEL("Write a one-line friendly reply to this customer message", A2)`.] Say: "The main function is just TESSEL. First, in quotes, you say what you want. Then you point it at the cell to use. Here, A2."
4. [Screen: press Enter. The cell shimmers softly, then shows the reply.] Say: "That's it. That's AI in a cell."
5. [Screen: drag the fill handle from B2 to B11.] Say: "Drag it down and every row gets its own answer, based on its own message."
6. [Screen: change the prompt in B2 to add "under 15 words", drag down again.] Say: "If you don't like the style, change the instruction. Be specific: length, tone, format. Clear instructions give clear answers."
7. [Screen: open the Functions tab. Scroll slowly past TESSEL_EXTRACT, TESSEL_CLASSIFY, TESSEL_TRANSLATE, TESSEL_SUMMARIZE, TESSEL_LIST, TESSEL_TABLE, TESSEL_FORMULA.] Say: "There are also shortcut functions for common jobs: pull out details, sort into categories, translate, summarize, build lists and tables, and even write normal Sheets formulas for you. Each one has an Insert button. I have a separate video on each."
8. [Screen: Account tab. Point to the usage meter.] Say: "On the free plan you get 100 AI calls a month. One call is one cell. If you ask the exact same thing in the same sheet again within 30 days, it comes from cache, so it's free. And if you add your own Gemini or OpenAI key here, calls are unlimited on the free plan."
9. [Screen: Extensions > Tessel > Turn AI formulas into values.] Say: "Last tip. When you're happy with the results, turn the formulas into values. Then they're plain text, they never re-run, and they never use calls again."

**Call to action (about 5:30)**
Say the standard closing line. Then: "If you want to fill hundreds of rows in one go, watch the Fill video next."

**Description**
```
Install Tessel free: {marketplace_link}
Copy this sheet: {template_link}

How to use AI in Google Sheets with one formula, no code and no setup. In this tutorial you install the free Tessel add-on, write your first AI formula with =TESSEL(), fill a whole column, and learn how to keep usage low.

Chapters
0:00 The result
0:15 Install the add-on
1:00 Open the sidebar
1:30 Your first AI formula
2:30 Fill a whole column
3:15 Write better instructions
3:50 The other AI functions
4:40 Free calls and your own key
5:10 Turn formulas into values

Formula used:
=TESSEL("Write a one-line friendly reply to this customer message", A2)

Plans: Free has 100 AI calls a month, or unlimited with your own Gemini or OpenAI key. Pro is $12 a month or $96 a year. More at {site}

Keywords: how to use AI in Google Sheets, AI in Google Sheets, Google Sheets AI formula, AI add-on for Google Sheets, ChatGPT style AI in spreadsheets, Gemini in Google Sheets
```

---

## 2. How to Categorize Data in Google Sheets with AI

**Title:** How to Categorize Data in Google Sheets with AI (Automatically)
**Thumbnail text:** Sorted in *seconds*
**Target length:** 6 minutes

**Hook (0:00 to 0:10)**
[Screen: 200 support tickets in column A. Column B shows Billing, Bug, Feature request, Other, filled down the page.]
Say: "200 support tickets, each one tagged with the right category, and I didn't read a single one. Here's the formula."

**Steps**
1. [Screen: the raw ticket column.] Say: "Here's the problem. Messy text, no categories. You could write IF and SEARCH formulas for keywords, but people never use the words you expect."
2. [Screen: type in B2 `=TESSEL_CLASSIFY(A2, "Billing, Bug, Feature request, Other")`.] Say: "TESSEL_CLASSIFY takes the text and a list of categories separated by commas. It always returns exactly one of them, so your column stays clean."
3. [Screen: Enter, then drag down 10 rows.] Say: "Look at row 7. The customer never wrote the word 'bill', but it's clearly about a charge, so it went to Billing."
4. [Screen: put the categories in F2:F5. Change B2 to `=TESSEL_CLASSIFY(A2, $F$2:$F$5)`.] Say: "Better: keep your categories in a range. Use dollar signs so the range doesn't move when you drag. Now you can edit the list in one place."
5. [Screen: add "Other" as the last category, explain.] Say: "Always include a catch-all like Other. It stops the AI from forcing a bad fit."
6. [Screen: new column C, `=TESSEL_CLASSIFY(A2, "Positive, Neutral, Negative")`.] Say: "Same function, different job: sentiment analysis in one column."
7. [Screen: Insert > Pivot table on columns B and C.] Say: "Now that it's categorized, a normal pivot table shows you what customers complain about most."
8. [Screen: sidebar Fill tab. Target column B, instruction "Classify {{A}} as one of: Billing, Bug, Feature request, Other. Reply with the category only.", select rows 2 to 201, Run. Progress bar and Stop button visible.] Say: "For hundreds of rows, use Fill instead of dragging. It writes plain values, so nothing recalculates later, and you can stop it any time."
9. [Screen: Account tab usage meter.] Say: "Each row is one call. The free plan covers 100 a month, a call pack or Pro covers big jobs, or add your own key for unlimited free calls."

**Call to action**
Standard closing line. "Next, watch how to pull names and emails out of messy text."

**Description**
```
Install Tessel free: {marketplace_link}
Copy this sheet: {template_link}

Categorize text in Google Sheets automatically with AI. Use =TESSEL_CLASSIFY() to tag support tickets, leads, survey answers or reviews with exactly one category, then use Fill to do hundreds of rows at once.

Chapters
0:00 The result
0:15 Why keyword formulas fail
0:45 TESSEL_CLASSIFY with a list
1:45 Categories from a range
2:30 Add a catch-all
3:00 Sentiment analysis
3:40 Pivot table summary
4:20 Fill hundreds of rows
5:20 Usage and plans

Formulas:
=TESSEL_CLASSIFY(A2, "Billing, Bug, Feature request, Other")
=TESSEL_CLASSIFY(A2, $F$2:$F$5)
=TESSEL_CLASSIFY(A2, "Positive, Neutral, Negative")

Keywords: categorize data in Google Sheets, classify text in Google Sheets, AI categorization, sentiment analysis Google Sheets, tag support tickets, auto categorize spreadsheet
```

---

## 3. How to Extract Emails, Names and Companies from Text in Google Sheets

**Title:** Extract Emails, Names and Company Names from Text in Google Sheets
**Thumbnail text:** Pull out *anything*
**Target length:** 7 minutes

**Hook (0:00 to 0:10)**
[Screen: column A has messy signatures and pasted contact blocks. Columns B, C, D fill with Email, Name, Company.]
Say: "Messy text in, clean columns out. Emails, names and company names, pulled out of anything you paste."

**Steps**
1. [Screen: column A with 15 messy contact blocks.] Say: "This is what a pasted list of signatures and LinkedIn notes looks like. Let's split it into real columns."
2. [Screen: B2, type `=REGEXEXTRACT(A2, "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")`.] Say: "For emails, you don't even need AI. This built-in REGEXEXTRACT formula finds anything shaped like an email. It's free and fast, so use it."
3. [Screen: C2, type `=TESSEL_EXTRACT(A2, "full name of the person")`.] Say: "Names are where patterns break. Some have titles, some are in capitals, some come after 'Thanks'. TESSEL_EXTRACT takes the text and a plain description of what you want."
4. [Screen: D2, `=TESSEL_EXTRACT(A2, "company name")`. Drag B to D down.] Say: "Same for company names. It understands that 'Head of Growth at Northwind' means the company is Northwind."
5. [Screen: E2, `=TESSEL_EXTRACT(A2, "job title")`, F2 `=TESSEL_EXTRACT(A2, "city")`.] Say: "You can ask for anything: job title, city, phone number, order number, a date."
6. [Screen: a row where there's no company. Show what comes back.] Say: "When it's not there, add an instruction like 'or leave blank if none' to the description, so you don't get a guess."
7. [Screen: change to `=TESSEL_EXTRACT(A2, "company name, or blank if none")`.]
8. [Screen: Fill tab. Target column G "First name". Instruction: "Give only the first name from {{A}}. If there is no name, leave it empty." Run on selected rows.] Say: "For a whole list, Fill does this in one run and writes plain values."
9. [Screen: Extensions > Tessel > Turn AI formulas into values.] Say: "When the columns look right, freeze them, so they never re-run."

**Call to action**
Standard closing line. "If you work with lead lists, the cold email first lines video is next."

**Description**
```
Install Tessel free: {marketplace_link}
Copy this sheet: {template_link}

How to extract emails, names, company names and job titles from messy text in Google Sheets. Use the built-in REGEXEXTRACT for emails and =TESSEL_EXTRACT() for anything a pattern can't catch.

Chapters
0:00 The result
0:15 The messy data
0:40 Emails with REGEXEXTRACT (no AI needed)
1:40 Names with TESSEL_EXTRACT
2:40 Company names
3:20 Job title, city and more
4:00 Handle missing values
4:50 Fill a whole list
5:50 Freeze the results

Formulas:
=REGEXEXTRACT(A2, "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
=TESSEL_EXTRACT(A2, "full name of the person")
=TESSEL_EXTRACT(A2, "company name, or blank if none")

Keywords: extract email from text Google Sheets, extract names from text, extract company name Google Sheets, parse contact info spreadsheet, clean lead list, AI extract data
```

---

## 4. How to Translate a Column in Google Sheets (Better Than GOOGLETRANSLATE?)

**Title:** How to Translate a Whole Column in Google Sheets
**Thumbnail text:** One column, *any* language
**Target length:** 6 minutes

**Hook (0:00 to 0:10)**
[Screen: product descriptions in English in column A. Columns B, C, D fill with Spanish, German, Japanese.]
Say: "One English column, three languages, and the brand names stayed exactly as they were. Here's how."

**Steps**
1. [Screen: B2, `=GOOGLETRANSLATE(A2, "en", "es")`.] Say: "Sheets already has GOOGLETRANSLATE, and for quick, literal translation it's great and free. Use it when that's all you need."
2. [Screen: point to a row where the brand name got translated or the tone reads stiff. Use a real example from your recording; if every row looks fine, say so.] Say: "Where it can struggle: brand names, product terms and tone. Look at this row."
3. [Screen: C2, `=TESSEL_TRANSLATE(A2, "Spanish")`.] Say: "TESSEL_TRANSLATE takes the text and the language in plain words."
4. [Screen: header row B1 to D1 says Spanish, German, Japanese. B2 formula `=TESSEL_TRANSLATE($A2, B$1)`. Drag right and down.] Say: "Put the language names in the header row. Lock the column with a dollar sign on A, lock the row on the header, and one formula fills the whole grid."
5. [Screen: Fill tab. Target column E "French". Instruction: "Translate {{Description}} into French. Keep brand and product names in English. Friendly, natural tone." Run.] Say: "When you need rules, like keeping brand names, use Fill. You can refer to columns by their header name in double curly brackets."
6. [Screen: show the result.] Say: "Fill writes plain values, so these never re-translate by accident."
7. [Screen: Account tab.] Say: "Each translated cell is one call. A 300-product catalog in three languages is 900 calls, so for jobs like this, Pro or a call pack makes sense. Or add your own API key."

**Call to action**
Standard closing line.

**Description**
```
Install Tessel free: {marketplace_link}
Copy this sheet: {template_link}

Translate a whole column in Google Sheets into any language. Compare the built-in GOOGLETRANSLATE with =TESSEL_TRANSLATE(), translate into several languages with one formula, and use Fill to keep brand names untouched.

Chapters
0:00 The result
0:15 GOOGLETRANSLATE, the free built-in
1:00 Where it struggles
1:30 TESSEL_TRANSLATE
2:10 Many languages with one formula
3:10 Rules with Fill
4:30 Usage for big catalogs

Formulas:
=GOOGLETRANSLATE(A2, "en", "es")
=TESSEL_TRANSLATE(A2, "Spanish")
=TESSEL_TRANSLATE($A2, B$1)

Keywords: translate column in Google Sheets, Google Sheets translate formula, GOOGLETRANSLATE alternative, translate product descriptions, bulk translation spreadsheet, AI translation
```

---

## 5. How to Clean Messy Data in Google Sheets with AI

**Title:** How to Clean Messy Data in Google Sheets (Names, Companies, Addresses)
**Thumbnail text:** Messy to *clean*
**Target length:** 7 minutes

**Hook (0:00 to 0:10)**
[Screen: split view. Left: "JOHN smith", "acme inc.", "ACME, Inc", "nyc", "New York, NY". Right: the same rows cleaned and consistent.]
Say: "Same data, before and after. Capitals fixed, company names matched, cities standardized. No manual editing."

**Steps**
1. [Screen: the messy table: Name, Company, City, Phone.] Say: "This is an export from three different forms. Let's clean it."
2. [Screen: E2, `=PROPER(A2)`.] Say: "Simple capitalization? Use the built-in PROPER. It's free. But watch row 5: 'mcdonald' becomes 'Mcdonald'. That's where AI helps."
3. [Screen: E2, `=TESSEL("Rewrite this person's name with correct capitalization. Return only the name.", A2)`.] Say: "TESSEL knows that names like McDonald and van der Berg have their own rules."
4. [Screen: F2, `=TESSEL("Standardize this company name: correct capitalization, remove Inc, LLC and Ltd, no punctuation at the end. Return only the name.", B2)`.] Say: "For company names, be specific about the rules. Now 'acme inc.' and 'ACME, Inc' both become 'Acme'. That makes duplicates easy to find."
5. [Screen: Data > Data cleanup > Remove duplicates on column F.] Say: "And now the built-in duplicate remover actually works."
6. [Screen: G2, `=TESSEL_EXTRACT(C2, "city name in full, like New York")`.] Say: "For cities, extract a standard version. 'nyc' and 'New York, NY' both become New York."
7. [Screen: Fill tab. Target column H "Phone". Instruction: "Format {{Phone}} as +1 555 555 5555. If it is not a valid phone number, leave it empty." Run.] Say: "For a big list, put all the rules in one Fill instruction."
8. [Screen: spot-check three rows.] Say: "Always spot-check a few rows before you trust a whole column. If something's off, tighten the instruction and run again."
9. [Screen: Turn AI formulas into values.] Say: "Then freeze the formula columns so they never re-run."

**Call to action**
Standard closing line. "Template with all these cleaning formulas is in the description."

**Description**
```
Install Tessel free: {marketplace_link}
Copy the cleaning template: {template_link}

How to clean messy data in Google Sheets: fix name capitalization, standardize company names, match cities and format phone numbers. Use built-in formulas where they work and AI where they don't.

Chapters
0:00 Before and after
0:15 The messy export
0:40 PROPER and where it breaks
1:30 Fix names with TESSEL
2:20 Standardize company names
3:10 Remove duplicates
3:40 Standardize cities
4:20 Format phone numbers with Fill
5:30 Spot-check and freeze

Keywords: clean messy data Google Sheets, standardize company names, fix capitalization Google Sheets, data cleaning spreadsheet, remove duplicates, format phone numbers Google Sheets
```

---

## 6. How to Write Product Descriptions in Bulk with AI (Google Sheets)

**Title:** Write 200 Product Descriptions in Google Sheets with AI
**Thumbnail text:** 200 descriptions, *one* click
**Target length:** 7 minutes

**Hook (0:00 to 0:10)**
[Screen: a catalog sheet with Product, Material, Color, Audience. The Description column fills row by row with the soft shimmer.]
Say: "If you sell online, this is the most boring job in your week. Watch the description column write itself, in your brand's voice."

**Steps**
1. [Screen: catalog with headers Product, Material, Color, Audience, Description.] Say: "Here's a typical catalog export. Everything we need is here, except the descriptions."
2. [Screen: Extensions > Tessel > Open, Fill tab.] Say: "For catalogs, use Fill. It's built for this."
3. [Screen: choose target column "Description".] Say: "Pick the column to fill."
4. [Screen: type instruction: "Write a 40-word product description for {{Product}}, made of {{Material}}, in {{Color}}, for {{Audience}}. Warm and simple. No exclamation marks. No made-up claims."] Say: "Write the instruction like you'd brief a copywriter. Use the column names in double curly brackets and Tessel swaps in each row's values."
5. [Screen: select rows 2 to 6. Run.] Say: "Always test on five rows first."
6. [Screen: read one result aloud. Edit the instruction to add "Start with the main benefit."] Say: "Not quite right? Adjust and run the five rows again. Cheap to test, then go big."
7. [Screen: select rows 2 to 201. Run. Progress bar, Stop button.] Say: "Now the whole catalog. You can watch the progress and stop any time."
8. [Screen: a new column with `=LEN(E2)` and conditional formatting.] Say: "Quick quality check: a length column with built-in LEN, so you can spot anything too long."
9. [Screen: column F header "Title", Fill instruction "Write an SEO product title under 60 characters for {{Product}} in {{Color}}".] Say: "Same trick for titles, tags or bullet points."
10. [Screen: File > Download > CSV.] Say: "Then export the CSV and import it into your store."
11. [Screen: Account tab.] Say: "Each row is one call. On Pro, Fill handles up to 10,000 rows per run, and you get 5,000 calls a month plus the smarter model, which writes noticeably better copy. If you only update your catalog once in a while, the $19 call pack gives you 3,000 calls that never expire."

**Call to action**
Standard closing line. "The catalog template is linked below."

**Description**
```
Install Tessel free: {marketplace_link}
Copy the catalog template: {template_link}

Write product descriptions in bulk with AI inside Google Sheets. Use Tessel's Fill to write descriptions, titles and tags for your whole catalog from the columns you already have, then export to Shopify, Etsy, WooCommerce or Amazon.

Chapters
0:00 The result
0:15 The catalog
0:40 Open Fill
1:10 Write the instruction
2:00 Test on 5 rows
2:50 Improve the instruction
3:30 Run the whole catalog
4:20 Length check with LEN
5:00 Titles and tags
5:40 Export CSV
6:10 Plans for big catalogs

Fill instruction:
Write a 40-word product description for {{Product}}, made of {{Material}}, in {{Color}}, for {{Audience}}. Warm and simple. No exclamation marks. No made-up claims.

Keywords: bulk product descriptions AI, product description generator Google Sheets, Shopify product descriptions spreadsheet, ecommerce AI copywriting, write product descriptions in bulk, Etsy listing descriptions
```

---

## 7. How to Summarize Customer Reviews in Google Sheets with AI

**Title:** Summarize Hundreds of Customer Reviews in Google Sheets
**Thumbnail text:** What customers *really* said
**Target length:** 6 minutes

**Hook (0:00 to 0:10)**
[Screen: 50 long reviews in column B. A box at the top shows "Top 5 complaints" spilled as a list.]
Say: "Fifty reviews, and in one cell I know the five things customers complain about most. Here's how."

**Steps**
1. [Screen: review export with Date, Review, Stars.] Say: "Reviews are full of useful information, but nobody has time to read them all."
2. [Screen: D2, `=TESSEL_SUMMARIZE(B2, 15)`.] Say: "TESSEL_SUMMARIZE shortens each review. The second number is the maximum words. Fifteen words per review is easy to scan."
3. [Screen: E2, `=TESSEL_CLASSIFY(B2, "Positive, Mixed, Negative")`.] Say: "Add sentiment with TESSEL_CLASSIFY, so you can filter."
4. [Screen: F2, `=TESSEL_CLASSIFY(B2, "Shipping, Quality, Price, Sizing, Support, Other")`.] Say: "And a topic column. Now you can count complaints by topic with a pivot table."
5. [Screen: H2, `=TESSEL_LIST("The 5 most common complaints in these reviews: " & TEXTJOIN(" | ", TRUE, B2:B51), 5)`.] Say: "For the big picture, join all the reviews into one prompt with TEXTJOIN, and TESSEL_LIST spills the top five complaints down the column. Leave empty cells below it so it has room."
6. [Screen: H9, `=TESSEL_SUMMARIZE(TEXTJOIN(" | ", TRUE, B2:B51), 60)`.] Say: "Or a 60-word summary of everything, ready to paste into a team update."
7. [Screen: note on screen "Very long sets: summarize 50 reviews at a time".] Say: "For hundreds of reviews, summarize in batches of about 50, then summarize the summaries."
8. [Screen: Turn AI formulas into values.] Say: "Freeze it, and next month paste new reviews below and run only those."

**Call to action**
Standard closing line.

**Description**
```
Install Tessel free: {marketplace_link}
Copy the review template: {template_link}

How to summarize customer reviews in Google Sheets with AI: short summaries per review, sentiment, topics, and a top-5 complaints list from all reviews at once.

Chapters
0:00 The result
0:15 The review export
0:40 Summarize each review
1:20 Sentiment column
1:50 Topic column
2:40 Top 5 complaints with TESSEL_LIST
3:40 One summary of everything
4:20 Large review sets
4:50 Freeze and repeat monthly

Formulas:
=TESSEL_SUMMARIZE(B2, 15)
=TESSEL_CLASSIFY(B2, "Positive, Mixed, Negative")
=TESSEL_LIST("The 5 most common complaints in these reviews: " & TEXTJOIN(" | ", TRUE, B2:B51), 5)

Keywords: summarize customer reviews, summarize text in Google Sheets, review analysis spreadsheet, customer feedback analysis, AI summary Google Sheets, sentiment analysis reviews
```

---

## 8. How to Generate SEO Meta Descriptions in Bulk (Google Sheets + AI)

**Title:** Generate SEO Meta Descriptions in Bulk with Google Sheets
**Thumbnail text:** 100 meta descriptions, *done*
**Target length:** 6 minutes

**Hook (0:00 to 0:10)**
[Screen: a sheet with URL, Page title, Keyword. The Meta description column fills, and a Length column stays green, all under 155.]
Say: "Every page on this site now has a meta description with its keyword, all under 155 characters. It took one instruction."

**Steps**
1. [Screen: page list with URL, Title, Keyword.] Say: "Start with a list of pages. A crawl export or your sitemap works."
2. [Screen: Fill tab. Target column D "Meta description". Instruction: "Write a meta description for a page titled {{Title}}. Use the phrase {{Keyword}} once, naturally. Between 120 and 155 characters. Plain, specific, no hype."] Say: "Give the AI the title, the keyword and the length rule."
3. [Screen: run on 5 rows, read them.] Say: "Test five first."
4. [Screen: E2, `=LEN(D2)`. Format > Conditional formatting: red if greater than 155.] Say: "AI can't count characters perfectly, so check with built-in LEN. Anything red, we fix."
5. [Screen: run Fill on all rows.]
6. [Screen: filter E to values over 155. Fill only those rows with instruction "Shorten {{Meta description}} to under 150 characters. Keep {{Keyword}}."] Say: "Select just the long ones and shorten them in a second pass."
7. [Screen: F column "Title tag", instruction "Write a title tag under 60 characters for {{Title}} with {{Keyword}} near the start".] Say: "Same approach for title tags."
8. [Screen: G2, `=TESSEL_CLASSIFY(C2, "Informational, Commercial, Transactional")`.] Say: "Bonus: classify each keyword's search intent."

**Call to action**
Standard closing line. "The SEO template is in the description."

**Description**
```
Install Tessel free: {marketplace_link}
Copy the SEO template: {template_link}

Generate SEO meta descriptions and title tags in bulk with AI in Google Sheets. Use Fill with your page titles and keywords, check length with LEN, fix long ones in a second pass, and classify search intent.

Chapters
0:00 The result
0:15 Your page list
0:40 The Fill instruction
1:40 Test 5 rows
2:10 Check length with LEN
3:00 Run all rows
3:30 Shorten the long ones
4:20 Title tags
4:50 Search intent

Keywords: bulk meta description generator, SEO meta descriptions Google Sheets, title tag generator, AI for SEO spreadsheet, meta descriptions in bulk, search intent classification
```

---

## 9. How to Write Google Sheets Formulas from Plain English

**Title:** Write Any Google Sheets Formula Just by Describing It
**Thumbnail text:** Describe it, *get* the formula
**Target length:** 5 minutes

**Hook (0:00 to 0:10)**
[Screen: type "total sales in column C where column B says Paid" into a cell. Next cell shows `=SUMIF(B:B,"Paid",C:C)`.]
Say: "I don't remember formula syntax. Now I don't have to. Describe what you want and get the formula."

**Steps**
1. [Screen: a small sales table: Date, Status, Amount, Region.] Say: "Here's a sales table. I want totals, counts and lookups, but I don't remember the syntax."
2. [Screen: G2, `=TESSEL_FORMULA("Sum column C where column B is Paid")`.] Say: "TESSEL_FORMULA takes a plain description and writes a Sheets formula as text."
3. [Screen: result shows the formula as text. Copy it, paste into H2 as a real formula. It calculates.] Say: "It comes back as text on purpose, so you can read it before you use it. Copy it into a cell and it runs like any formula. No AI calls after that, it's just a normal formula."
4. [Screen: G3, `=TESSEL_FORMULA("Count rows where column D is North and column C is over 500")`.] Say: "Something harder. Count with two conditions."
5. [Screen: G4, `=TESSEL_FORMULA("Look up the amount for the order ID in F2 from the table in A:C")`.] Say: "Lookups too. Mention the cell and the range you mean."
6. [Screen: G5, `=TESSEL_FORMULA("Show the month name from the date in A2")`.]
7. [Screen: when one result is wrong, add more detail to the description and run again.] Say: "If it's wrong, say more: which columns, which row the data starts, what to return when nothing matches."
8. [Screen: Functions tab, TESSEL_FORMULA entry with Insert button.] Say: "It's also in the Functions tab with examples."

**Call to action**
Standard closing line. "One formula costs one call, and the formula you paste in is free forever."

**Description**
```
Install Tessel free: {marketplace_link}

Write Google Sheets formulas from plain English with =TESSEL_FORMULA(). Describe what you want, get the formula as text, check it, and paste it in. Works for SUMIF, COUNTIFS, lookups, dates and more.

Chapters
0:00 The result
0:15 The sales table
0:40 Your first formula from a description
1:30 Paste and use it
2:00 Two conditions
2:40 Lookups
3:20 Dates
3:50 When it's wrong

Formula:
=TESSEL_FORMULA("Sum column C where column B is Paid")

Keywords: AI formula generator Google Sheets, Google Sheets formula from text, write formulas with AI, SUMIF help, COUNTIFS example, Google Sheets formula help
```

---

## 10. How to Build Lists and Tables with AI in Google Sheets

**Title:** Generate Lists and Tables Instantly in Google Sheets with AI
**Thumbnail text:** A table from *one* sentence
**Target length:** 5 minutes

**Hook (0:00 to 0:10)**
[Screen: type one formula. A full 4-week content calendar with headers spills across the sheet.]
Say: "One sentence, and I have a full content calendar with headers. Here's how to make lists and tables appear in Sheets."

**Steps**
1. [Screen: empty sheet. A1, `=TESSEL_LIST("Blog post ideas for a neighborhood coffee shop", 10)`.] Say: "TESSEL_LIST takes a prompt and how many items you want, and spills them down the column."
2. [Screen: show the 10 items. Point at empty cells below.] Say: "It needs empty cells below to spill into. If something's in the way, you'll see an error. Clear the space."
3. [Screen: C1, `=TESSEL_LIST("Common objections a customer might have about " & B1, 8)` with B1 = "a monthly cleaning service".] Say: "Make it dynamic by joining a cell into the prompt."
4. [Screen: E1, `=TESSEL_TABLE("4-week social media content calendar with columns Week, Topic, Format, Hook", 4)`.] Say: "TESSEL_TABLE spills a whole table, header row included. Say which columns you want, and the second number is how many rows."
5. [Screen: another, `=TESSEL_TABLE("Packing checklist for a 3-day trade show with columns Item, Category, Quantity", 15)`.]
6. [Screen: show caution text on screen "Check facts".] Say: "One honest note: these come from the AI model's knowledge, not a live web search. Great for ideas, drafts and structure. Check any facts, numbers or names before you rely on them."
7. [Screen: Turn AI formulas into values.] Say: "Freeze the list once you like it, so it doesn't change and doesn't use calls again."

**Call to action**
Standard closing line.

**Description**
```
Install Tessel free: {marketplace_link}

Generate lists and full tables in Google Sheets with AI. =TESSEL_LIST() spills items down a column and =TESSEL_TABLE() spills a table with a header row, from one sentence.

Chapters
0:00 The result
0:15 TESSEL_LIST basics
1:00 Make room to spill
1:20 Dynamic prompts with a cell
2:00 TESSEL_TABLE with headers
3:00 More table ideas
3:40 Check facts
4:10 Freeze the results

Formulas:
=TESSEL_LIST("Blog post ideas for a neighborhood coffee shop", 10)
=TESSEL_TABLE("4-week social media content calendar with columns Week, Topic, Format, Hook", 4)

Keywords: generate list with AI Google Sheets, create table with AI, content calendar Google Sheets, AI brainstorming spreadsheet, Google Sheets AI table, list generator
```

---

## 11. AI vs Doing It by Hand: 50 Rows, Timed

**Title:** I Timed It: Categorizing 50 Rows by Hand vs with AI in Google Sheets
**Thumbnail text:** By hand vs *AI*
**Target length:** 6 minutes

Recording note: do this for real and show the real times. Do not make up numbers. If the AI makes a mistake, show it and count the time to fix it in the AI total.

**Hook (0:00 to 0:10)**
[Screen: split screen. Left a stopwatch running over a manual sheet. Right, Tessel finished.]
Say: "Same 50 support tickets. On the left, me doing it by hand. On the right, one formula. Let's see the real difference, including the mistakes."

**Steps**
1. [Screen: 50 tickets in column A, categories in F2:F5: Billing, Bug, Feature request, Other.] Say: "The rules: four categories, every ticket gets one."
2. [Screen: start a stopwatch. Categorize by hand, sped up 10x, real timer visible.] Say: "Round one, by hand. I'm reading every ticket and typing the category." End with on-screen text: "By hand: [your real time]".
3. [Screen: reset. New column, `=TESSEL_CLASSIFY(A2, $F$2:$F$5)`, drag to row 51. Timer running.] Say: "Round two. One formula, drag down." On-screen: "Tessel: [your real time]".
4. [Screen: new column `=IF(B2=C2, "", "Different")`.] Say: "Now the honest part. Where do my answers and the AI's answers disagree?"
5. [Screen: filter to "Different". Go through each one.] Say: "Let's look at each. Some are the AI's mistake, some are mine, some are honestly either." On-screen: "Disagreements: [count]. Real AI mistakes: [count]."
6. [Screen: add the fix time to the AI total.] Say: "Add the time to check and fix, and here's the real total."
7. [Screen: simple 3-row summary table on screen: Method, Time, Mistakes.] Say: "Now picture 500 rows, or doing this every week."
8. Say: "Where by hand still wins: when you have five rows, or when the rules need judgment only you have. Use AI for the boring volume and keep your attention for the edge cases."

**Call to action**
Standard closing line. "Try your own 50 rows. The free plan covers it."

**Description**
```
Install Tessel free: {marketplace_link}

A real, timed comparison: categorizing 50 support tickets by hand versus with an AI formula in Google Sheets. Includes the mistakes on both sides and the time to fix them.

Chapters
0:00 The setup
0:20 Round 1: by hand
2:00 Round 2: TESSEL_CLASSIFY
2:40 Where we disagree
3:50 Real totals
4:30 When doing it by hand still wins

Formula:
=TESSEL_CLASSIFY(A2, $F$2:$F$5)

Keywords: AI vs manual data entry, categorize data Google Sheets, AI productivity spreadsheet, is AI worth it for spreadsheets, automate Google Sheets, save time in Google Sheets
```

---

## 12. Stop Wasting AI Credits in Google Sheets: Freeze Your Results

**Title:** How to Stop AI Formulas from Re-running (and Wasting Credits) in Google Sheets
**Thumbnail text:** Stop *paying* twice
**Target length:** 5 minutes

**Hook (0:00 to 0:10)**
[Screen: a column of AI results. Extensions > Tessel > Turn AI formulas into values. The formulas become plain text. The usage meter stays still.]
Say: "AI formulas in a spreadsheet can quietly use credits every time the sheet recalculates. Here's how Tessel avoids that, and the one menu item to know."

**Steps**
1. [Screen: a column with `=TESSEL_SUMMARIZE(A2, 20)`.] Say: "Spreadsheets recalculate. You open the file, edit a cell, sort a range. With some AI tools, that means paying again for answers you already have."
2. [Screen: Account tab usage meter before and after reopening the sheet.] Say: "With Tessel, the same request in the same sheet within 30 days comes from cache. Reopen the file, recalculate, and the meter doesn't move."
3. [Screen: edit A5. Only B5 recalculates; the meter goes up by one.] Say: "If you change the input, that's a new request, so it's a new call. That's fair: it's a new answer."
4. [Screen: Extensions > Tessel > Turn AI formulas into values. Click a cell: it's plain text now.] Say: "When you're done, use Turn AI formulas into values. The formulas become plain text. They will never re-run, never change, and never use a call again. You can share the sheet with anyone."
5. [Screen: Fill tab.] Say: "Fill already writes plain values, so for big jobs there's nothing to freeze."
6. [Screen: File > Make a copy. Note on screen "Freeze before you copy".] Say: "Tip: the cache is per sheet and lasts 30 days. So freeze before you make a copy or keep a sheet for months, and nothing will ever re-run later."
7. [Screen: Account tab, own API key field.] Say: "And if you want unlimited calls on the free plan, add your own Gemini or OpenAI key here. It stays in your Google account, and those requests go straight from Google to the AI provider."
8. [Screen: on-screen summary card with three lines: Cache repeats are free. Freeze when done. Fill writes values.]

**Call to action**
Standard closing line.

**Description**
```
Install Tessel free: {marketplace_link}

How to stop AI formulas from re-running and wasting credits in Google Sheets. Tessel serves repeat requests from a 30-day cache for free, Fill writes plain values, and "Turn AI formulas into values" freezes results for good.

Chapters
0:00 The problem
0:20 Why spreadsheets recalculate
0:50 Free repeats from cache
1:30 When a new call happens
2:00 Turn AI formulas into values
2:50 Fill writes values
3:20 Freeze before copying
3:50 Your own API key

Keywords: AI formulas recalculating Google Sheets, save AI credits, convert formulas to values Google Sheets, stop formulas recalculating, AI Google Sheets cost
```

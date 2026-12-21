# Tessel short video scripts (30 vertical demos)

For Instagram Reels, TikTok and YouTube Shorts. 30 to 60 seconds each. Post the same video on all three.

## The style: hold the phone, show the thing

- Hold the phone in portrait, point it at the laptop screen, and record in one take. Or record the screen and crop to 9:16. Either is fine; real beats polished.
- Zoom the sheet to 150 percent so cells read on a phone. Use a clean sheet, few columns.
- Say the hook in the first 2 seconds while the result is already on screen or about to appear.
- Add the on-screen text in a free editing app. Font: a serif for the title line, a clean sans for the rest, dark text on a light warm band. Keep captions short.
- One job per video. No music needed; if you use it, keep it low.
- Record 10 to 15 in one session. Post 2 to 3 a day.
- Every caption ends with: "Tessel, free in the Google Workspace Marketplace. Link in profile."
- Track views, saves and profile clicks for each. Turn the winners into full YouTube tutorials.

Hashtags to rotate (3 per post, picked by topic): #googlesheets #spreadsheets #productivity #ai #ecommerce #smallbusiness #seo #marketing

---

### 1. The column that writes itself
**Hook:** "This column is writing itself."
**Shots:**
1. Close on column B filling with one-line replies next to customer messages in A.
2. Click B2 to show `=TESSEL("Write a one-line friendly reply", A2)`.
3. Drag the fill handle down 10 rows; cells shimmer and fill.
**On-screen text:** "AI inside a formula" / "=TESSEL(what you want, the cell)"
**Caption:** One formula, and every row gets its own answer. Works in any Google Sheet. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 2. Tag 100 support tickets
**Hook:** "I didn't read a single one of these tickets."
**Shots:**
1. Scroll 100 messy tickets in column A.
2. Type `=TESSEL_CLASSIFY(A2, "Billing, Bug, Feature request, Other")`.
3. Drag down; categories appear.
4. Pivot table showing counts per category.
**On-screen text:** "100 tickets, sorted" / "Returns exactly one category"
**Caption:** TESSEL_CLASSIFY always returns one of your categories, so the column stays clean. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 3. Sentiment in one formula
**Hook:** "Which customers are actually angry?"
**Shots:**
1. Reviews in column A.
2. Type `=TESSEL_CLASSIFY(A2, "Positive, Neutral, Negative")`.
3. Drag down, then filter to Negative.
**On-screen text:** "Sentiment analysis, no code"
**Caption:** Filter to the unhappy ones first and reply to them today. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 4. Company names from email signatures
**Hook:** "Paste a messy signature, get the company."
**Shots:**
1. Column A full of pasted signatures.
2. Type `=TESSEL_EXTRACT(A2, "company name")`.
3. Drag down; clean company names appear.
**On-screen text:** "=TESSEL_EXTRACT(text, what you want)"
**Caption:** Works for job titles, cities, order numbers, anything you can describe. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 5. First names from a messy list
**Hook:** "Your mail merge needs first names. Your list has chaos."
**Shots:**
1. Column A: "DR. sarah o'neil", "Thanks, Tom", "JIMENEZ, Ana".
2. Type `=TESSEL_EXTRACT(A2, "first name with correct capitalization")`.
3. Result: Sarah, Tom, Ana.
**On-screen text:** "Messy names in, first names out"
**Caption:** Now "Hi {first name}" actually works. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 6. Translate a catalog into three languages
**Hook:** "One formula, three languages."
**Shots:**
1. Header row: Description, Spanish, German, Japanese.
2. Type `=TESSEL_TRANSLATE($A2, B$1)` in B2.
3. Drag right and down; the grid fills.
**On-screen text:** "Language names in the header" / "One formula fills the grid"
**Caption:** Lock the column and the row with dollar signs and drag. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 7. Etsy descriptions from your product columns
**Hook:** "200 listing descriptions. One instruction."
**Shots:**
1. Sheet with Product, Material, Color.
2. Sidebar Fill tab: instruction "Write a 40-word description for {{Product}} in {{Material}}, {{Color}}. Warm, no exclamation marks."
3. Click Run; the column fills with progress bar visible.
4. Close-up of one finished description.
**On-screen text:** "Fill: write once, run on every row"
**Caption:** Fill writes plain text, so nothing re-runs later. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 8. Meta descriptions under 155 characters
**Hook:** "Every page needs one. Nobody wants to write them."
**Shots:**
1. Page titles and keywords in two columns.
2. Fill instruction: "Meta description for {{Title}}, use {{Keyword}} once, 120 to 155 characters."
3. Run; then a LEN column stays green.
**On-screen text:** "Bulk meta descriptions" / "Check length with =LEN()"
**Caption:** AI writes, LEN checks. Fix the long ones in a second pass. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 9. Describe the formula, get the formula
**Hook:** "I forgot how SUMIF works. Again."
**Shots:**
1. Type `=TESSEL_FORMULA("Sum column C where column B is Paid")`.
2. Result appears as text: a SUMIF formula.
3. Paste it into a cell; the total calculates.
**On-screen text:** "Plain English in, formula out"
**Caption:** It returns the formula as text so you can check it first. After that it's a normal formula, free forever. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 10. The lookup you never remember
**Hook:** "VLOOKUP or XLOOKUP? Don't care."
**Shots:**
1. Two tables side by side.
2. Type `=TESSEL_FORMULA("Find the price for the product ID in E2 from the table in A:C")`.
3. Paste the result; the price appears.
**On-screen text:** "Lookups, written for you"
**Caption:** Say which cell and which range, and it writes the lookup. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 11. A content calendar from one sentence
**Hook:** "One sentence. Full content calendar."
**Shots:**
1. Empty sheet.
2. Type `=TESSEL_TABLE("4-week content calendar with columns Week, Topic, Format, Hook", 4)`.
3. Table spills with a header row.
**On-screen text:** "=TESSEL_TABLE spills a whole table"
**Caption:** Leave empty space for it to spill into. Great for drafts and planning. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 12. Ten ideas, one cell
**Hook:** "Stuck on ideas? Ask the cell."
**Shots:**
1. Type `=TESSEL_LIST("Blog post ideas for a local bakery", 10)`.
2. Ten ideas spill down the column.
**On-screen text:** "=TESSEL_LIST(prompt, how many)"
**Caption:** Spills a list down the column. Swap "bakery" for your business. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 13. A long review in 15 words
**Hook:** "Nobody reads 300-word reviews. Now you don't have to."
**Shots:**
1. Long review in A2, scroll it.
2. Type `=TESSEL_SUMMARIZE(A2, 15)`.
3. Drag down a column of reviews.
**On-screen text:** "Summaries with a word limit"
**Caption:** The number is the maximum words. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 14. Top 5 complaints from 50 reviews
**Hook:** "50 reviews. What do people hate most?"
**Shots:**
1. 50 reviews in column B.
2. Type `=TESSEL_LIST("The 5 most common complaints in these reviews: " & TEXTJOIN(" | ", TRUE, B2:B51), 5)`.
3. Five complaints spill down.
**On-screen text:** "TEXTJOIN + TESSEL_LIST"
**Caption:** Join every review into one prompt and get the pattern. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 15. Names in ALL CAPS
**Hook:** "PROPER gets this wrong. Watch."
**Shots:**
1. Column A: "MCDONALD", "VAN DER BERG". `=PROPER(A2)` gives "Mcdonald", "Van Der Berg".
2. Type `=TESSEL("Correct capitalization for this name, return only the name", A2)`.
3. Result: McDonald, van der Berg.
**On-screen text:** "Built-in PROPER vs AI"
**Caption:** Use PROPER for simple cases, AI for real names. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 16. Duplicates that aren't exact
**Hook:** "These are all the same company."
**Shots:**
1. "acme inc.", "ACME, Inc", "Acme LLC" in a column.
2. Formula: `=TESSEL("Standardize this company name: remove Inc, LLC, Ltd, fix capitals", A2)`.
3. All become "Acme". Then Data > Remove duplicates.
**On-screen text:** "Standardize, then dedupe"
**Caption:** Now the built-in duplicate remover actually works. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 17. Cold email first lines
**Hook:** "A personal first line for every lead."
**Shots:**
1. Lead list: Name, Company, Role, Note.
2. Fill instruction: "Write one friendly first line for an email to {{Name}}, {{Role}} at {{Company}}, based on {{Note}}. No flattery, under 20 words."
3. Run on 50 rows; show 3 results.
**On-screen text:** "Personal, not generic"
**Caption:** Always read them before you send. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 18. Sort leads by their own words
**Hook:** "Which leads are ready to buy?"
**Shots:**
1. Column of form answers: "just looking", "need a quote by Friday".
2. Type `=TESSEL_CLASSIFY(A2, "Ready to buy, Researching, Not a fit")`.
3. Sort by the new column.
**On-screen text:** "Lead triage in one column"
**Caption:** Call the "ready to buy" ones first. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 19. Keyword intent for SEO
**Hook:** "Which of these keywords will actually convert?"
**Shots:**
1. 100 keywords in column A.
2. Type `=TESSEL_CLASSIFY(A2, "Informational, Commercial, Transactional")`.
3. Filter to Transactional.
**On-screen text:** "Search intent, sorted"
**Caption:** Write your sales pages for the transactional ones first. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 20. Freeze your AI results
**Hook:** "Do this before you share an AI sheet."
**Shots:**
1. Column of TESSEL formulas.
2. Extensions > Tessel > Turn AI formulas into values.
3. Click a cell: plain text now.
**On-screen text:** "Formulas become plain values" / "Never re-run, never cost again"
**Caption:** One menu item. Results stay put forever. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 21. Repeats are free
**Hook:** "Reopening this sheet costs me nothing."
**Shots:**
1. Sidebar footer shows usage, for example "40 of 100 calls".
2. Close the tab, reopen the sheet, formulas recalculate.
3. Usage still reads 40.
**On-screen text:** "Same request, same sheet, 30 days: free"
**Caption:** Tessel caches answers, so recalculation never charges twice. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 22. Unlimited calls with your own key
**Hook:** "Free plan, unlimited AI calls. Here's the catch: bring a key."
**Shots:**
1. Account tab, own API key field.
2. Paste a key (blur it on screen).
3. Save, then run a formula as usual.
**On-screen text:** "Your own Gemini or OpenAI key" / "Stays in your Google account"
**Caption:** Requests with your key go from Google straight to the AI provider. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 23. 500 rows with a Stop button
**Hook:** "Big job? Watch the progress bar."
**Shots:**
1. Fill tab, 500 rows selected, click Run.
2. Progress bar moves, rows fill.
3. Click Stop halfway; it stops cleanly.
**On-screen text:** "Fill: progress you can see, a Stop button you can trust"
**Caption:** No surprise usage. You choose the rows. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 24. Survey answers into themes
**Hook:** "300 open survey answers. Five themes."
**Shots:**
1. Column of survey answers.
2. Type `=TESSEL_CLASSIFY(A2, $F$2:$F$6)` with themes in F2:F6.
3. Chart of counts per theme.
**On-screen text:** "Themes from a range"
**Caption:** Keep your themes in cells so you can edit them in one place. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 25. Order numbers from customer emails
**Hook:** "Every email mentions the order number differently."
**Shots:**
1. Column of pasted emails: "order #4471", "my order was 4471-B".
2. Type `=TESSEL_EXTRACT(A2, "order number, or blank if none")`.
3. Clean order numbers appear.
**On-screen text:** "Say 'or blank if none'"
**Caption:** Telling it what to do when the value is missing stops guesses. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 26. Product titles under 60 characters
**Hook:** "Your marketplace cuts titles off. Fix them all."
**Shots:**
1. Long product titles in column A, LEN column showing red.
2. Fill instruction: "Rewrite {{Title}} under 60 characters, keep the main keyword first."
3. Run; LEN column turns green.
**On-screen text:** "Rewrite in bulk, check with LEN"
**Caption:** Same trick works for ad headlines. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 27. Job titles to departments
**Hook:** "'VP Growth', 'Head of Demand Gen', 'CMO'. Same department."
**Shots:**
1. Column of 50 job titles.
2. Type `=TESSEL_CLASSIFY(A2, "Marketing, Sales, Engineering, Finance, Operations, Other")`.
3. Filter to Marketing.
**On-screen text:** "Clean segments from messy titles"
**Caption:** Segment your lead list in one column. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 28. Customer replies in any language
**Hook:** "Customers write in five languages. I read one."
**Shots:**
1. Mixed-language messages in column A.
2. Type `=TESSEL_TRANSLATE(A2, "English")`.
3. Every row in English.
**On-screen text:** "Translate everything into English"
**Caption:** Then classify or summarize the English column. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 29. Listing descriptions from a feature list
**Hook:** "Bedrooms, bathrooms, square feet. Now a description."
**Shots:**
1. Columns: Beds, Baths, Sq ft, Neighborhood, Features.
2. Fill instruction: "Write a 60-word property description from {{Beds}} beds, {{Baths}} baths, {{Sq ft}} sq ft in {{Neighborhood}}, features {{Features}}. Factual, no exaggeration."
3. Run; read one aloud.
**On-screen text:** "From the columns you already have"
**Caption:** Always check the facts before you publish. Tessel, free in the Google Workspace Marketplace. Link in profile.

### 30. By hand vs AI, 20 rows
**Hook:** "I timed myself against one formula."
**Shots:**
1. Stopwatch on screen, categorizing 20 rows by hand (sped up).
2. Reset, `=TESSEL_CLASSIFY(A2, "Billing, Bug, Other")`, drag down.
3. Both real times side by side.
**On-screen text:** "By hand: [your real time]" / "Tessel: [your real time]"
**Recording note:** do it for real and put your real times on screen. Never invent the numbers.
**Caption:** Real times, no editing tricks. Tessel, free in the Google Workspace Marketplace. Link in profile.

# Tessel growth plan: the first 90 days, zero budget

Product: Tessel, a Google Sheets add-on that puts AI inside formulas. Marketplace name "Tessel: AI Formulas for Sheets". Tagline "Write what you want. Tessel fills the column."
Budget: zero. Every tactic below is free and organic. The only cost is the owner's time.
Time assumed: about 2 hours on weekdays plus one longer recording session a week. If you have less time, keep YouTube, the Marketplace listing and the SEO pages, and drop the rest first.

All prices and features come from `docs/PRODUCT.md`. If the spec changes, update this plan, the emails and the listing together.

## 1. What the source video does and does not prove

This plan borrows the playbook from a Starter Story interview with the founder of SheetAI and MagicSlides. Everything below about his results is his own claim in that interview, not verified data:

- He said SheetAI reached about $2,000 a month in recurring revenue.
- He said the growth came mostly from a YouTube channel made only for that product, with tutorial videos he showed at about 17,000, 10,000 and 7,000 views, all organic.
- He said his first sale came from a Facebook group that held his target audience, that AppSumo lifetime deals brought sales, and that he posted about 10 quick phone-recorded videos a day on Instagram.
- He said his products together passed $1 million in total revenue over about six years, and that the first two years made nothing.
- His main advice was to "put more buy buttons on the internet" early, instead of adding features.

Use these as direction, not as a forecast. Tessel will start from zero installs, zero reviews and zero subscribers. The targets in section 8.5 are starting guesses to calibrate after four weeks.

## 2. Principles

1. **One job, said one way.** Tessel puts AI in a formula and fills a column. Every video, post and page says that, with a real sheet on screen.
2. **Search first.** People already type "how to use AI in Google Sheets" into YouTube, Google and the Workspace Marketplace. Be the answer where they search. Search content keeps working for years; a social post lasts a day.
3. **Help first, mention second.** In communities, solve the problem in the post itself. Mention Tessel only where the rules allow, and only when it is the honest best answer.
4. **Buy buttons early, asks calm.** Pricing is visible from day one on the website and in the Account tab. Inside the product, upgrade prompts appear only at the natural moments the spec defines (section 8). No pop-ups on open, no countdown timers, no fake scarcity.
5. **Batch, publish, measure, repeat.** Record in batches, publish on a schedule, look at the numbers every Monday, and do more of what worked.

## 3. Who Tessel is for (and who pays)

The founder warned against solving problems for people who will not pay. Focus on people whose spreadsheet work is tied to money:

| Audience | Their sheet | Tessel job | Where they gather |
|---|---|---|---|
| Ecommerce sellers (Shopify, Etsy, Amazon) | Product catalogs | Bulk product descriptions, titles, tags, translations | Facebook seller groups, r/shopify, r/ecommerce, r/EtsySellers |
| Marketers and SEO freelancers | Keyword lists, page lists | Meta descriptions, keyword grouping, ad copy variants | r/SEO, r/bigseo, marketing Facebook groups |
| Sales and outreach | Lead lists | Extract company names, classify leads, write first lines | r/sales, r/coldemail, lead gen Facebook groups |
| Small business operators | Customer lists, feedback, invoices | Clean messy data, summarize reviews, categorize tickets | r/smallbusiness, local business Facebook groups |
| Ops and analysts | Survey results, support exports | Classify, extract, summarize | r/googlesheets, r/sheets, r/dataanalysis |

Students and hobbyists will install and that is fine (they spread the word and leave reviews), but do not build the plan around them.

## 4. The funnel at a glance

```
Discover            Install              Activate                 Habit                 Pay
YouTube search  ->  Marketplace     ->   first AI cell or     ->  uses Tessel in   ->   Pro monthly,
Marketplace         listing or           first Fill that          3+ separate          Pro yearly,
search, Google      website "Add         returns a good           sessions             or a call pack
articles, posts     to Sheets"           answer
```

Each channel below is judged by how many people it sends to the install step, and later by how many of those reach "Pay".

## 5. Channels

### 5.1 A YouTube channel only for Tessel (the main channel)

Why: this is the channel the founder credited most, and YouTube is the second largest search engine. Tutorials keep sending installs for years.

How:
- Make a channel named "Tessel" (not your personal channel). One product per channel keeps the audience and the recommendations clean.
- Tutorial first. Each video answers one search query. Titles start with the words people type: "How to use AI in Google Sheets", "How to categorize data in Google Sheets with AI", "How to translate a column in Google Sheets".
- Format: 4 to 8 minutes, screen recording of a real sheet, voice over, no face needed. A clean, warm-paper sheet theme that matches the brand.
- Every video shows the result in the first 10 seconds, then the steps, then one call to action: "Install Tessel free from the link below. You get 100 AI calls a month, or unlimited with your own key."
- Description: the install link first, then chapters, then a short written version of the steps, then 5 to 10 keyword phrases written as normal sentences.
- Pin a comment with the exact formula from the video so people can copy it.
- Make a playlist per audience (Ecommerce, Marketing and SEO, Data cleaning).
- Cadence: 2 tutorials a week for the first 4 weeks, then 1 to 2 a week.

Scripts for the first 12 videos are in `YOUTUBE_SCRIPTS.md`.

### 5.2 Google Workspace Marketplace listing (a search engine of its own)

Why: people search the Marketplace for "AI", "GPT", "translate", "classify". The listing is the last step before install, so every word and image counts.

How:
- Name: "Tessel: AI Formulas for Sheets" (keyword "AI Formulas" in the name, which carries the most weight in Marketplace search).
- Short description starts with the job and the keywords: AI in formulas, classify, extract, translate, summarize, bulk fill.
- Screenshots: 5 images at the size the Marketplace console asks for, each showing one job with a clear caption (captions in `docs/LISTING.md`). The first screenshot does the most work: a column filling with answers.
- Detailed description: scannable, each function with a one-line example, pricing in plain words, privacy in plain words. Draft in `docs/LISTING.md`.
- Submit for review in week 1. OAuth verification and Marketplace review can take days to weeks, and nothing else matters if people cannot install.
- Reviews: ratings and review count affect both ranking and trust. Ask for a review in-product at one natural moment (section 8.3). Never offer anything in return for a review, never ask friends to post fake ones, and never ask for "5 stars" specifically. Reply politely to every review, good or bad.
- Revisit the listing every month: compare the words people use in YouTube comments and support emails with the words in your listing, and add the ones that are missing.

### 5.3 SEO pages on the website (tessel-ai.com)

Why: Google search sends steady, high-intent visitors, and each page doubles as the written version of a YouTube video.

Two kinds of pages:
1. **Function pages**, one per function: `/functions/tessel`, `/functions/tessel-extract`, `/functions/tessel-classify`, `/functions/tessel-translate`, `/functions/tessel-summarize`, `/functions/tessel-list`, `/functions/tessel-table`, `/functions/tessel-formula`, plus `/fill` for the sidebar Fill. Each page: what it does in one sentence, syntax, 3 copyable examples, a short GIF, common mistakes, and an "Add to Sheets" button.
2. **How-to articles**, one per search query: "How to categorize data in Google Sheets with AI", "How to extract emails from text in Google Sheets", and so on. Each article answers the question fully, including the non-AI way when one exists (for example `SPLIT` or `REGEXEXTRACT`), and then shows when Tessel is faster. Honest answers rank and convert better than sales pages.

Rules for every page:
- Embed the matching YouTube video (it helps both).
- Offer a free "make a copy" Google Sheets template with the formulas already in place. Templates are shareable and bring people back.
- Write the page title as the query, keep the URL short, add a simple FAQ at the end.
- Link every article to the relevant function page and to pricing.
- Submit the sitemap in Google Search Console (free) on day 1 and check which queries appear each week.

Target keywords: see section 7. Search volumes were not checked for this plan. Check them with free tools (Google Search Console once pages exist, Google Keyword Planner with a free account, YouTube and Google autocomplete, and "People also ask" boxes) and reorder the list by what you find.

### 5.4 Communities: Facebook groups and Reddit

Why: the founder's first sale came from a Facebook group full of his target audience. Communities are where people ask the exact questions Tessel answers.

Where:
- Reddit: r/googlesheets, r/sheets, r/smallbusiness, r/ecommerce, r/shopify, r/EtsySellers, r/SEO, r/marketing, r/sales, r/coldemail, r/Entrepreneur.
- Facebook: groups for Shopify and ecommerce sellers, Etsy sellers, Amazon sellers, SEO and digital marketing, Google Sheets and spreadsheet users, virtual assistants, real estate agents and small business owners. Search Facebook for these terms and join 10 to 15 active groups.

Rules (follow them strictly, because a ban costs more than any single post earns):
- Read each community's rules before posting. Many restrict or ban self-promotion, and spreadsheet help communities tend to be strict about it. Where promotion is banned, help without mentioning Tessel at all. Your profile and good answers do the work.
- Help first. Answer the question completely in the reply, with a working formula. If Tessel is truly the best fit and the rules allow it, add one line at the end, and say that you built it.
- Use a 10 to 1 ratio: at least 10 useful replies for every reply that mentions Tessel.
- Never post the same text in many groups on the same day. Adapt each one.
- Some groups have a weekly promotion thread or allow promotion with admin approval. Use those, and ask the admin politely when unsure.

Ready-to-adapt posts are in `COMMUNITY_POSTS.md`.

### 5.5 Short vertical demos: Instagram Reels, TikTok, YouTube Shorts

Why: the founder posted about 10 quick phone videos a day and used them as a cheap experiment to see which messages land.

How:
- Style: hold the phone, point it at the laptop, show the thing. Or record the screen and crop to vertical. 30 to 60 seconds, one job per video, result first.
- Tooling: the phone's camera plus a free editing app for titles and captions.
- Cadence: record 10 to 15 in one session each week, then post 2 to 3 a day, the same video on all three platforms. That is more sustainable for one person than 10 a day, and still produces enough data to learn from.
- Every caption ends with "Tessel, free in the Google Workspace Marketplace" and the profile link points to the website.
- When a short does well (top 20 percent of views or saves), make the long YouTube tutorial on the same topic.

30 scripts are in `SHORTS_SCRIPTS.md`.

### 5.6 Product Hunt launch

Why: one day of attention, a lasting backlink and a "launched on Product Hunt" credential for the website.

How:
- Launch in week 4, after the listing is approved, at least 6 YouTube tutorials are live and the onboarding emails work.
- Prepare the gallery, tagline, description and first comment in advance (kit in `COMMUNITY_POSTS.md`).
- Tell your email list and community friends that you launched and where to find it. Do not ask for upvotes in bulk, do not trade votes, and do not use upvote groups; Product Hunt penalizes that.
- Spend the launch day answering every comment within an hour.

### 5.7 Free directories

Submit to free software and AI tool directories over weeks 2 to 6, a few each week. Value: backlinks for SEO and a small trickle of installs. The list of 25 names and what to check is in `COMMUNITY_POSTS.md`. Skip any directory that only lists you for a fee.

### 5.8 AppSumo (optional, month 3 or later)

The founder said AppSumo lifetime deals brought him a meaningful amount of revenue. For Tessel, treat it as optional and later, for three reasons:
- AppSumo keeps a large share of each sale. Check their current partner terms before deciding.
- Every Tessel call costs real AI money. A lifetime deal with unlimited calls could lose money for years. If you do it, cap calls per month, or make the lifetime plan "bring your own key", and do the math on cost per call first.
- Lifetime buyers expect support for years.
Decide in month 3, once you know your real cost per call and your monthly churn. No deal price is set in this plan; that is the owner's decision.

### 5.9 Email list from the website

Why: you own the list. No algorithm can take it away.

How:
- One free lead magnet: "50 copy-paste AI formulas for Google Sheets" as a Google Sheet template (make a copy). Offer it on every SEO page and in every YouTube description.
- Collect the email with a simple form on the website using the free tier of an email tool (check its limits before choosing).
- Send one useful email a week: one formula, one template, one short video. No hard selling. Mention Pro at most once a month, as a plain line.
- Include an unsubscribe link and a mailing address in every marketing email, and only email people who signed up. For people who installed but did not join the list, see the consent note in section 8.4.

## 6. Schedule

### Week 1: foundations

- Submit the Marketplace listing for review (listing text in `docs/LISTING.md`). Start OAuth verification if not done.
- Website live with: home page, pricing page, privacy, terms, support page, and the "Add to Sheets" button. Pricing is visible from day one, so the buy button exists before launch.
- Set up Google Search Console and submit the sitemap.
- Create the YouTube channel "Tessel": banner and avatar in the brand style (paper background, logo mark, Instrument Serif wordmark), a one-line channel description with the main keyword ("AI in Google Sheets tutorials").
- Create Instagram, TikTok and YouTube Shorts presence under the same handle.
- Record and publish YouTube tutorials 1 and 2 ("How to use AI in Google Sheets", "How to categorize data with AI").
- Write function pages for `TESSEL` and `TESSEL_CLASSIFY`.
- Join 10 to 15 Facebook groups and the subreddits in section 5.4. Read their rules. Do not post about Tessel yet; answer 5 questions with plain help.
- Set up the 3 onboarding emails (section 8.4) and test them on your own account.

### Week 2: first content engine

- Publish YouTube tutorials 3 and 4 (extract emails and names, translate a column).
- Write their matching how-to articles and the function pages for `TESSEL_EXTRACT` and `TESSEL_TRANSLATE`.
- Build the lead magnet template ("50 copy-paste AI formulas") and the email signup form.
- First shorts batch: record 12 shorts, post 2 a day.
- Communities: 10 helpful replies, 1 post that teaches something (for example "3 ways to categorize text in Google Sheets"), following each community's rules.
- Submit to 4 directories.

### Week 3: bulk use cases (the ones that lead to paying)

- Publish YouTube tutorials 5 and 6 (clean messy data, bulk product descriptions with Fill).
- Articles for both, plus function pages for `TESSEL_SUMMARIZE` and the `/fill` page.
- Second shorts batch: 12 shorts, post 2 a day. Note which topics did best in week 2.
- Communities: 10 helpful replies; one ecommerce-focused post in a seller group where the rules allow it.
- Submit to 4 directories.
- First weekly metrics review against section 8.5. Fix the biggest drop in the funnel before making more content.

### Week 4: launch week

- Marketplace listing should be approved by now. If it is not, delay Product Hunt, not content.
- Publish YouTube tutorials 7 and 8 (summarize customer reviews, SEO meta descriptions).
- Product Hunt launch midweek with the kit in `COMMUNITY_POSTS.md`. Email your list on launch day.
- Post a short, honest "I built this" post in communities that allow launch posts (for example r/SideProject, r/Entrepreneur's feedback threads, Indie Hackers), focused on what you learned.
- Third shorts batch.
- Submit to 4 directories.
- First review ask is live in-product (section 8.3).

### Month 2 (weeks 5 to 8): double down on what works

- YouTube: tutorials 9 to 12, then 1 to 2 new tutorials a week chosen from (a) the best-performing shorts, (b) YouTube search autocomplete, (c) questions in comments and support email.
- SEO: write 2 how-to articles a week from the keyword list. Update the first articles with what Search Console shows people actually searched.
- Templates: publish 4 free "make a copy" templates (product description generator, lead list cleaner, review summarizer, SEO meta writer). Each links to Tessel.
- Shorts: keep one batch a week, 2 to 3 posts a day. Stop topics that stay in the bottom half twice in a row.
- Communities: keep the 10 to 1 rule. Answer the same questions with links to your free articles where allowed (articles are often allowed where product links are not).
- Marketplace: update screenshots and short description using words from reviews and support emails. Reply to every review.
- Directories: finish the list.
- Conversion work: read every "limit reached" event and every cancellation reason. Adjust the copy of the calm out-of-calls card and the emails if people are confused.

### Month 3 (weeks 9 to 13): compound and decide

- YouTube: keep 1 to 2 tutorials a week. Make one "Tessel vs doing it by hand" style comparison per audience (ecommerce, SEO, sales).
- SEO: 2 articles a week; add comparison pages only where they are honest and useful (for example "AI formulas vs GOOGLETRANSLATE: when to use which").
- Email: send the yearly-plan nudge to Pro monthly subscribers who have paid for at least 2 months.
- Partnerships, free: offer to write a guest tutorial for spreadsheet or ecommerce newsletters and blogs that accept them. Offer free Pro to a handful of YouTubers who make Sheets tutorials, with no requirement to post. Disclose any free access in anything they publish.
- AppSumo decision (section 5.8), with real numbers.
- 90-day review: which 2 channels brought the most installs that later paid? Put 70 percent of your time there for the next quarter.

## 7. 30 target keywords with search intent

Intent key: **Info** (wants to learn how), **Commercial** (comparing tools), **Transactional** (ready to install).
Volumes were not measured. Check them before writing and reorder.

| # | Keyword | Intent | Page or video |
|---|---|---|---|
| 1 | how to use ai in google sheets | Info | Pillar article + YouTube 1 |
| 2 | ai in google sheets | Info / Commercial | Home page and pillar article |
| 3 | ai formula google sheets | Commercial | `/functions/tessel` |
| 4 | google sheets ai add-on | Transactional | Home page, Marketplace listing |
| 5 | chatgpt in google sheets | Commercial | Article: "Use GPT models in Google Sheets with your own key" |
| 6 | gemini in google sheets | Info / Commercial | Article: "Use Gemini in a formula" |
| 7 | gpt for sheets alternative | Commercial | Honest comparison page |
| 8 | categorize data in google sheets | Info | Article + YouTube 2 |
| 9 | classify text in google sheets | Info | `/functions/tessel-classify` |
| 10 | sentiment analysis google sheets | Info | Article using `TESSEL_CLASSIFY` |
| 11 | extract email from text google sheets | Info | Article + YouTube 3 (native `REGEXEXTRACT` shown too) |
| 12 | extract names from text google sheets | Info | Article + YouTube 3 |
| 13 | extract company name from email google sheets | Info | `/functions/tessel-extract` |
| 14 | translate column in google sheets | Info | Article + YouTube 4 |
| 15 | googletranslate formula alternative | Commercial | Comparison article |
| 16 | clean messy data in google sheets | Info | Article + YouTube 5 |
| 17 | standardize names and addresses google sheets | Info | Article on cleaning |
| 18 | split full name into first and last name google sheets | Info | Article (native `SPLIT` first, AI for messy cases) |
| 19 | bulk product descriptions ai | Commercial | Article + YouTube 6 + template |
| 20 | shopify product descriptions from spreadsheet | Info / Commercial | Ecommerce article |
| 21 | summarize text in google sheets | Info | `/functions/tessel-summarize` |
| 22 | summarize customer reviews | Info | Article + YouTube 7 + template |
| 23 | bulk meta description generator | Commercial | Article + YouTube 8 + template |
| 24 | ai formula generator google sheets | Commercial | `/functions/tessel-formula` + YouTube 9 |
| 25 | google sheets formula from text | Info | Article + YouTube 9 |
| 26 | generate list with ai in google sheets | Info | `/functions/tessel-list` + YouTube 10 |
| 27 | create table with ai google sheets | Info | `/functions/tessel-table` + YouTube 10 |
| 28 | personalized cold email first lines google sheets | Commercial | Sales article + template |
| 29 | keyword clustering google sheets | Info | SEO article using `TESSEL_CLASSIFY` |
| 30 | ai spreadsheet tool for small business | Commercial | Small business landing page |

## 8. Conversion: free to paid

### 8.1 The plans (from the spec, do not change here)

- **Free:** 100 AI calls a month on Tessel, plus unlimited calls with your own Gemini or OpenAI key. All functions and Fill.
- **Pro:** $12 a month, or $96 a year ($8 a month). 5,000 calls a month, the smarter model option, Fill up to 10,000 rows per run, priority support.
- **Call pack:** $19 one-time for 3,000 calls that never expire.
- One call is one cell or one Fill row. Repeats of the same request in the same sheet within 30 days are served from cache and are free.
- Payment is on the web through Stripe Checkout. Nothing is billed through Google.

### 8.2 Where upgrade prompts appear (and only there)

Match the spec's paywall manners exactly:

1. **Account tab.** Plan, usage meter, Upgrade button, manage billing, optional own API key. This is the always-available buy button.
2. **Sidebar footer.** Usage shows quietly (for example "62 of 100 calls this month"). No button that shouts; the footer links to the Account tab.
3. **After the first successful Fill.** One dismissible note, shown once: what Pro adds, with a "See plans" link and a close button. Never shown again after it is closed.
4. **When the free calls run out.** Cells show a short note (for example "Out of free calls. Open Tessel to continue."). The sidebar shows one calm card with three honest choices: Pro, a call pack, or adding your own API key for free unlimited calls. Always show the own-key option; it builds trust, and many of those users upgrade later for the smarter model and simplicity.

Never: a pop-up on open, a prompt in the middle of a running Fill, a countdown, a "limited time" price, or more than one prompt in a session.

Offer the right option to the right person:
- Someone who ran out in their first week with one big job: the call pack ($19, never expires) is the honest fit.
- Someone who runs out month after month: Pro monthly.
- Pro monthly subscribers after 2 paid months: the yearly plan, which costs $96 instead of $144 for 12 monthly payments.

### 8.3 Asking for a Marketplace review (a product addition to confirm)

The spec does not define a review ask yet. Recommendation, so it stays within the same manners:
- Trigger: after the user's third successful Fill on three different days, and never in the same session as an upgrade note.
- Form: one quiet line in the sidebar footer: "Is Tessel saving you time? A short review helps others find it." with "Leave a review" and "Not now". "Not now" hides it for 60 days; leaving a review or closing it twice hides it for good.
- Never offer calls, discounts or anything else in return for a review.

### 8.4 Onboarding email sequence (3 emails)

Consent note: the account email is stored to run the product. Usage and billing emails (like the limit-reached email) are part of the service. Tips emails like these are closer to marketing, so add a clear, unticked "Send me a few tips by email" option at sign-in or on the Account tab, and send this sequence only to people who opt in. Every email has an unsubscribe link. Full versions of all lifecycle emails are in `EMAILS.md`; the three onboarding emails are repeated here.

**Email 1: sent right after install.**
Subject: Your first AI column in 60 seconds

> Hi {first_name},
>
> Thanks for installing Tessel. Here is the fastest way to see what it does:
>
> 1. Put a few messy rows in column A, like customer messages or product names.
> 2. In B2, type `=TESSEL_CLASSIFY(A2, "Question, Complaint, Praise")` and drag it down.
> 3. Watch the column fill.
>
> Want to fill hundreds of rows at once? Open Extensions > Tessel > Open, go to the Fill tab, write an instruction like "Write a one-line summary of {{A}}", and run it on the rows you select. Fill writes plain values, so nothing re-runs later.
>
> You have 100 free AI calls this month. One call is one cell or one Fill row.
>
> If anything is confusing, reply to this email. I read every one.
>
> {owner_name}, Tessel

**Email 2: day 2, only if the user has made fewer than 5 calls.**
Subject: Three things people use Tessel for first

> Hi {first_name},
>
> Most people start with one of these:
>
> - Pull details out of text: `=TESSEL_EXTRACT(A2, "company name")`
> - Translate a column: `=TESSEL_TRANSLATE(A2, "Spanish")`
> - Summarize long text: `=TESSEL_SUMMARIZE(A2, 20)`
>
> Each one has a 4-minute video here: {youtube_playlist_link}
>
> Tip: when the results look right, use Extensions > Tessel > Turn AI formulas into values. That freezes them, so they never run again or use calls.
>
> {owner_name}

**Email 3: day 5.**
Subject: Making your 100 free calls go further

> Hi {first_name},
>
> A few honest ways to get more from the free plan:
>
> - Repeats are free. The same request in the same sheet within 30 days comes from cache.
> - Freeze finished columns with "Turn AI formulas into values".
> - Add your own Gemini or OpenAI key in the Account tab for unlimited calls on the free plan. Those requests go from Google straight to the AI provider.
>
> If you do this kind of work every week, Pro is $12 a month (or $96 a year) for 5,000 calls, the smarter model and Fill up to 10,000 rows per run. If you just have one big job, a $19 call pack gives you 3,000 calls that never expire.
>
> No need to decide now. The free plan stays free.
>
> {owner_name}

### 8.5 Metrics to track every Monday

Keep one simple sheet (in Tessel's own style, naturally) with one row per week. Targets are starting guesses for a product with no audience yet. Replace them with your own numbers after week 4.

| Metric | How to measure | Week 4 target | Day 90 target |
|---|---|---|---|
| New installs this week | Marketplace console | 50 | 200 a week |
| Total installs | Marketplace console | 120 | 1,500 |
| Activation rate | Installs that made at least 1 successful AI call within 24 hours | 40% | 55% |
| First Fill rate | Installs that completed at least 1 Fill within 7 days | 15% | 25% |
| Hit free limit | Free users who used all 100 calls this month | track only | 10% of active free users |
| Free to paid conversion | New paying customers divided by new installs, rolling 30 days | 1% | 2 to 4% |
| Paying customers | Stripe | 2 | 40 |
| MRR | Stripe (count yearly plans as $8 a month) | $24 | $400 |
| Call pack revenue | Stripe, one-time | track only | track only |
| Monthly churn | Pro cancellations divided by Pro at start of month | track only | under 8% |
| Marketplace rating and review count | Marketplace console | 3 reviews | 25 reviews, 4.5+ average |
| YouTube views this week | YouTube Studio | 500 | 5,000 |
| YouTube to install clicks | Link clicks with a UTM tag on the install link | track only | track only |
| Organic search clicks | Search Console | 20 | 500 a week |
| Email list size | Email tool | 30 | 500 |
| Shorts views this week | Platform analytics, all three combined | 2,000 | 20,000 |

Use a separate UTM tag on the website link from each channel (youtube, shorts, reddit, facebook, producthunt, directory, email) so you can see which channel's installs later pay.

Weekly review, 30 minutes:
1. Fill in the row.
2. Find the single biggest drop between two funnel steps.
3. Pick one fix for that drop this week (a better first-run hint, a clearer video, a changed screenshot).
4. Note the top 3 pieces of content by installs, and plan the next batch around them.

## 9. What not to do

- Do not buy ads, upvotes, reviews or followers. The budget is zero, and paid fakes hurt rankings and trust.
- Do not spam communities or cross-post identical text.
- Do not use the word "Google" in the brand, logo or handle. Use "for Google Sheets" only as a plain description.
- Do not promise results the product cannot deliver. Tessel does not browse the web; list and table results come from the AI model and should be checked.
- Do not add new upgrade prompts beyond section 8.2 without updating the spec first.

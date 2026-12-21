# Launch checklist

Items marked (you) need your accounts, money or signature. Everything else is done in the repo.

## A. Set up (you)
- [ ] Check and buy the domain; trademark search for the name (docs/DEPLOY.md step 1).
- [ ] Deploy the API on Cloudflare, Gemini key with billing on (step 2).
- [ ] Create the Stripe products, webhook and customer portal in test mode (step 3).
- [ ] Put the LLC legal name and address into privacy and terms, and have them reviewed (step 4).
- [ ] Publish the website (step 4).
- [ ] Create the Apps Script project and Cloud project, consent screen, client ID (step 5).

## B. Test in a real Google Sheet (you, about 30 minutes)
These are the parts that only real Google Sheets can prove; the automated tests cover the logic.
- [ ] Install the test deployment. Extensions > Tessel > Open Tessel shows the welcome screen.
- [ ] Start free asks for permission once, then shows Fill with your sheet's columns.
- [ ] `=TESSEL("Say hello")` answers. Reload the sheet: the cell keeps its answer and usage does not go up.
- [ ] `=TESSEL_CLASSIFY(A2:A20, "Yes, No")` fills the column from one formula.
- [ ] `=TESSEL_LIST("5 fruits", 5)` and `=TESSEL_TABLE("3 cities with country", 3)` spill correctly.
- [ ] Share the sheet with a second Google account that also installs Tessel: its formulas work too.
      (Custom functions read the sign-in saved with the file when they cannot read the user's own.)
- [ ] Fill 30 rows with an instruction that uses `{{Header}}`. Progress shows; Stop works; skipped rows are right.
- [ ] Extensions > Tessel > Turn AI formulas into values freezes a TESSEL_LIST including the spilled cells.
- [ ] Account > Upgrade opens Stripe Checkout in a new tab (test card 4242...). The sidebar turns to Pro within a few seconds.
- [ ] Manage billing opens the portal; cancel; the sidebar returns to Free after the period ends.
- [ ] Buy the call pack; the footer shows the extra calls.
- [ ] Use a free account until the 100 calls run out: cells show the limit note, Fill shows the calm card, nothing else pops up.
- [ ] Own key: paste a Gemini key; formulas keep working with the footer saying "Using your Gemini key".
- [ ] Try at 125% and 150% browser zoom: the sidebar still fits (tested in a browser at 240px and 200px).

## C. Go live (you)
- [ ] Switch Stripe to live keys and live price IDs (`wrangler secret put` again), live webhook.
- [ ] Marketplace listing submitted (docs/DEPLOY.md step 6). Answer review emails within a day.
- [ ] Set up a support inbox for support@tessel-ai.com.

## D. Launch week (free growth, see docs/marketing/GROWTH_PLAN.md)
- [ ] Create the Tessel YouTube channel; record the first 3 tutorials from YOUTUBE_SCRIPTS.md.
- [ ] Submit the site to Google Search Console and Bing Webmaster Tools with sitemap.xml.
- [ ] Post helpful answers in r/googlesheets and Facebook groups per COMMUNITY_POSTS.md (follow each group's rules).
- [ ] Record 10 short phone demos (SHORTS_SCRIPTS.md) and post across Shorts, Reels and TikTok.
- [ ] Product Hunt launch kit is ready in COMMUNITY_POSTS.md; pick a Tuesday to Thursday.

Every public post, email or listing submission waits for your go-ahead.

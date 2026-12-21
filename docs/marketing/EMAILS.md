# Tessel lifecycle emails

Short, calm, honest. Plain text style (no heavy images), sent from a real person's name. Prices and limits match `docs/PRODUCT.md`.

## Rules for every email

- One idea per email, one link or action at most.
- No fake urgency, no countdowns, no "last chance", no guilt.
- Plain-text look, short lines, readable on a phone.
- Every marketing email (onboarding tips, win-back, yearly nudge) has an unsubscribe link and the sender's mailing address in the footer, and goes only to people who opted in to tips. Service emails (the limit-reached email) are part of running the product, but keep them factual and still include a way to turn them off.
- Replies go to a real inbox that someone reads.
- Never send more than one Tessel email in a day, and never more than two in a week outside onboarding.

Placeholders: `{first_name}` (fall back to "there"), `{owner_name}`, `{reset_date}`, `{calls_used}`, `{account_link}` (opens the Account tab instructions or billing page), `{pricing_link}` (tessel-ai.com/pricing, placeholder domain), `{youtube_playlist_link}`, `{unsubscribe_link}`.

## Sending schedule

| Email | Trigger | Who |
|---|---|---|
| Onboarding 1 | Right after first sign-in | Opted in to tips |
| Onboarding 2 | Day 2, only if fewer than 5 calls made | Opted in to tips |
| Onboarding 3 | Day 5 | Opted in to tips |
| Limit reached | The moment free calls run out, at most once per monthly cycle | All free users (service email) |
| Win-back | 14 days after a Pro plan ends | Former Pro users who opted in to tips |
| Yearly nudge | 3 days after the 2nd monthly Pro payment, sent once | Pro monthly, opted in to tips |

Suppress onboarding 2 and 3 if the user has already upgraded. Suppress the yearly nudge if the user has opened a support ticket in the last 7 days that is still open.

---

## Onboarding 1: right after install

**Subject:** Your first AI column in 60 seconds
**Preview text:** One formula, then drag it down.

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

---

## Onboarding 2: day 2 (only if fewer than 5 calls made)

**Subject:** Three things people use Tessel for first
**Preview text:** Extract, translate, summarize.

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

---

## Onboarding 3: day 5

**Subject:** Making your 100 free calls go further
**Preview text:** Repeats are free, and so is your own key.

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

---

## Limit reached: free calls used up

Service email. Sent once per monthly cycle, at the moment the 100th free call is used. It mirrors the calm card in the sidebar; it does not add pressure the product doesn't.

**Subject:** You've used this month's 100 free calls
**Preview text:** Your results are safe. Here are your options.

> Hi {first_name},
>
> You've used all 100 free Tessel calls for this month. Everything you've already filled stays in your sheet, and cached repeats still work.
>
> New AI cells will show a short note until one of these happens:
>
> - **Wait for the reset.** Your free calls come back on {reset_date}.
> - **Add your own key.** Put a Gemini or OpenAI key in the Account tab for unlimited calls on the free plan.
> - **Get a call pack.** $19 once for 3,000 calls that never expire. Good for a one-off job.
> - **Go Pro.** $12 a month or $96 a year for 5,000 calls a month, the smarter model and Fill up to 10,000 rows per run.
>
> Compare options: {pricing_link}
>
> If you're not sure which fits, reply with what you're working on and I'll tell you honestly.
>
> {owner_name}

---

## Win-back: 14 days after a Pro plan ends

**Subject:** Your sheets still work
**Preview text:** A quick note, and one question.

> Hi {first_name},
>
> Your Tessel Pro plan ended two weeks ago. Nothing was lost: every value Tessel wrote is still in your sheets, and you're on the free plan with 100 calls a month.
>
> I'd really like to know one thing: what made you stop? Too expensive, not enough use, something didn't work, or the job was simply done? Just reply with one line. It goes straight to me, and it decides what I build next.
>
> If you only need Tessel now and then, the $19 call pack (3,000 calls that never expire) may fit better than a subscription. And if you want Pro again later, it's in the Account tab whenever you need it.
>
> Thanks for trying it.
>
> {owner_name}

This is the only win-back email. Do not send a follow-up if they don't reply.

---

## Yearly-plan nudge: after the 2nd monthly Pro payment

**Subject:** Same Pro, $48 less a year
**Preview text:** Only if you plan to keep using it.

> Hi {first_name},
>
> Thanks for using Tessel Pro for two months now.
>
> A quick, no-pressure note: if you expect to keep using it, the yearly plan is $96 a year, which works out to $8 a month. Twelve monthly payments come to $144, so yearly saves you $48. Everything else stays the same: 5,000 calls a month, the smarter model and Fill up to 10,000 rows per run.
>
> You can switch from Manage billing in the Account tab. {proration_line}
>
> If monthly suits you better, there's nothing to do. You won't get this email again.
>
> {owner_name}

`{proration_line}`: fill in once the Stripe setup is decided, for example how the unused part of the current month is handled. Do not send this email until that line is accurate.

---

## Footer (all marketing emails)

> You're getting this because you asked for Tessel tips when you signed up. Unsubscribe: {unsubscribe_link}
> Tessel, {mailing_address}

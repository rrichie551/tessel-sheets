#!/usr/bin/env python3
"""Writes the Tessel marketing site into ../web as plain static files.

The site itself has no build step: web/ is ready to host as-is.
This script exists so the owner can change the few site-wide settings in ONE place
(CONFIG below) and regenerate every page:   python3 web-src/build.py
"""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from content_functions import FUNCTIONS, BY_SLUG  # noqa: E402
from content_guides import GUIDES  # noqa: E402

# ---------------------------------------------------------------------------
# CONFIG: the one place to change domain, Marketplace link and contact details.
# ---------------------------------------------------------------------------
CONFIG = {
    # Placeholder domain (not checked or bought yet). No trailing slash.
    "domain": "https://tessel-ai.com",
    # Placeholder Google Workspace Marketplace listing URL. Replace once the listing is live.
    "marketplace_url": "https://workspace.google.com/marketplace/app/tessel_ai_formulas_for_sheets/000000000000",
    "support_email": "support@tessel-ai.com",
    # Placeholder legal name of the Wyoming LLC.
    "company": "[Company legal name] LLC",
    "updated": "2026-12-20",
    "updated_human": "20 December 2026",
    "year": "2026",
}

OUT = os.path.normpath(os.path.join(os.path.dirname(__file__), "..", "web"))
D = CONFIG["domain"]
MKT = CONFIG["marketplace_url"]
MAIL = CONFIG["support_email"]
SITEMAP = []  # (path, priority)


def esc(s):
    return html.escape(s, quote=True)


TOKEN = re.compile(r'("[^"]*")|([A-Z][A-Z0-9_.]*)(?=\()|(\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?|\$?[A-Z]{1,3}:\$?[A-Z]{1,3}|[A-Za-z]+!)')


def fx(formula):
    """Syntax-colour a formula for display."""
    out, pos = [], 0
    for m in TOKEN.finditer(formula):
        out.append(f'<span class="t-p">{esc(formula[pos:m.start()])}</span>' if formula[pos:m.start()] else "")
        if m.group(1):
            out.append(f'<span class="t-str">{esc(m.group(1))}</span>')
        elif m.group(2):
            out.append(f'<span class="t-fn">{esc(m.group(2))}</span>')
        else:
            out.append(f'<span class="t-ref">{esc(m.group(3))}</span>')
        pos = m.end()
    if pos < len(formula):
        out.append(f'<span class="t-p">{esc(formula[pos:])}</span>')
    return "".join(out)


def mark(cls="mark", label=None):
    a = f'role="img" aria-label="{esc(label)}"' if label else 'aria-hidden="true" focusable="false"'
    return (f'<svg class="{cls}" viewBox="0 0 24 24" {a}><g fill="none" stroke="currentColor" stroke-width="1.25">'
            '<rect x="2.6" y="2.6" width="8.3" height="8.3" rx="2.2"/><rect x="13.1" y="2.6" width="8.3" height="8.3" rx="2.2"/>'
            '<rect x="2.6" y="13.1" width="8.3" height="8.3" rx="2.2"/></g>'
            '<rect x="13.1" y="13.1" width="8.3" height="8.3" rx="2.2" fill="#2F5D46" stroke="#2F5D46" stroke-width="1.25"/></svg>')


ARROW = '<svg class="btn-arrow" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def cta(label="Add to Google Sheets", size="", extra=""):
    return f'<a class="btn btn-primary {size}" href="{esc(MKT)}" data-cta>{label}{ARROW}</a>{extra}'


# ---------------------------------------------------------------------------
# Layout
# ---------------------------------------------------------------------------
NAV = [("functions/", "Functions", "functions"), ("guides/", "Guides", "guides"), ("pricing.html", "Pricing", "pricing"), ("support.html", "Support", "support")]


def header(R, active):
    links = "".join(
        f'<a href="{R}{href}"{" aria-current=\"page\"" if key == active else ""}>{label}</a>' for href, label, key in NAV)
    mlinks = "".join(f'<li><a href="{R}{href}">{label}</a></li>' for href, label, key in NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="{R or './'}" aria-label="Tessel home">{mark()}<span class="brand-word">Tessel</span></a>
    <nav class="nav" aria-label="Main">{links}</nav>
    <a class="btn btn-primary btn-sm header-cta" href="{esc(MKT)}" data-cta>Add to Google Sheets</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">
      <svg class="i-open" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 6h14M2 12h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      <svg class="i-close" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
    </button>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile">
    <div class="wrap"><ul>{mlinks}</ul>{cta("Add to Google Sheets", "btn-lg")}</div>
  </nav>
</header>'''


def footer(R):
    guides = "".join(f'<li><a href="{R}guides/{g["slug"]}.html">{esc(short_guide(g))}</a></li>' for g in GUIDES[:5])
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="brand" href="{R or './'}" aria-label="Tessel home">{mark()}<span class="brand-word">Tessel</span></a>
        <p>Write what you want. Tessel fills the column.</p>
      </div>
      <div class="foot-col"><h2>Product</h2><ul>
        <li><a href="{R}functions/">Functions</a></li>
        <li><a href="{R}#fill">Fill</a></li>
        <li><a href="{R}pricing.html">Pricing</a></li>
        <li><a href="{esc(MKT)}">Add to Google Sheets</a></li>
      </ul></div>
      <div class="foot-col"><h2>Guides</h2><ul>{guides}<li><a href="{R}guides/">All guides</a></li></ul></div>
      <div class="foot-col"><h2>Company</h2><ul>
        <li><a href="{R}support.html">Support</a></li>
        <li><a href="{R}privacy.html">Privacy</a></li>
        <li><a href="{R}terms.html">Terms</a></li>
        <li><a href="mailto:{MAIL}">{MAIL}</a></li>
      </ul></div>
    </div>
    <div class="foot-base">
      <p>&copy; {CONFIG["year"]} {esc(CONFIG["company"])}, a Wyoming limited liability company.</p>
      <p>Google Sheets is a trademark of Google LLC. Tessel is an independent product and is not made or endorsed by Google.</p>
    </div>
  </div>
</footer>'''


def short_guide(g):
    return {
        "how-to-use-ai-in-google-sheets": "Use AI in Google Sheets",
        "how-to-categorize-data-in-google-sheets-with-ai": "Categorize data with AI",
        "how-to-extract-emails-and-names-in-google-sheets": "Extract emails and names",
        "how-to-translate-a-column-in-google-sheets": "Translate a column",
        "how-to-write-product-descriptions-in-bulk-in-google-sheets": "Product descriptions in bulk",
        "how-to-write-google-sheets-formulas-from-plain-english": "Formulas from plain English",
    }[g["slug"]]


def canonical(path):
    if path == "index.html":
        return D + "/"
    if path.endswith("/index.html"):
        return D + "/" + path[: -len("index.html")]
    return D + "/" + path


def write_page(path, title, description, main, *, active=None, schema=None, noindex=False, abs_root=False, og_type="website", priority="0.6"):
    depth = path.count("/")
    R = "/" if abs_root else "../" * depth
    A = R  # asset prefix
    schema_html = ""
    for s in schema or []:
        schema_html += '\n<script type="application/ld+json">' + json.dumps(s, ensure_ascii=False, separators=(",", ":")) + "</script>"
    robots = '<meta name="robots" content="noindex, follow">' if noindex else '<meta name="robots" content="index, follow, max-image-preview:large">'
    url = canonical(path)
    doc = f'''<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
{robots}
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#F6F3EC">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Tessel">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{D}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Tessel: a spreadsheet column filling itself with AI answers.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{A}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{A}apple-touch-icon.png">
<link rel="manifest" href="{A}site.webmanifest">
<link rel="preload" href="{A}assets/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{A}assets/fonts/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{A}assets/site.css">
<script>(function(d){{var r=d.documentElement,m=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;r.className=r.className.replace("no-js","js")+(m?" reduced":" js-anim");}})(document);</script>
<script defer src="{A}assets/site.js"></script>{schema_html}
</head>
<body>
{header(R, active)}
<main id="main">
{main.replace("{R}", R)}
</main>
{footer(R)}
</body>
</html>
'''
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(doc)
    if not noindex:
        SITEMAP.append((url, priority))


ORG = {"@type": "Organization", "name": "Tessel", "url": D + "/", "logo": D + "/icon-512.png"}


def crumbs_html(items):
    lis = []
    for i, (label, href) in enumerate(items):
        if href and i < len(items) - 1:
            lis.append(f'<li><a href="{href}">{esc(label)}</a></li>')
        else:
            lis.append(f'<li><span aria-current="page">{esc(label)}</span></li>')
    return f'<nav aria-label="Breadcrumb"><ol class="crumbs">{"".join(lis)}</ol></nav>'


def crumbs_schema(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": label, "item": url} for i, (label, url) in enumerate(items)]}


# ---------------------------------------------------------------------------
# Shared blocks
# ---------------------------------------------------------------------------
FAQ = [
    ("What counts as an AI call?",
     "<p>One call is one cell or one Fill row. If a formula recalculates and the request is the same, in the same sheet, within 30 days, the answer comes from the cache and it is free.</p>"),
    ("Will recalculating my sheet use up my calls?",
     "<p>No. Recalculation never costs twice: repeats of the same request in the same sheet within 30 days are served from the cache at no cost. To freeze results for good, use <b>Extensions › Tessel › Turn AI formulas into values</b>.</p>"),
    ("Can I use my own API key?",
     "<p>Yes. On the Free plan you can add your own Gemini or OpenAI key in the Account tab for unlimited calls. The key stays in your Google account (Apps Script user properties), and requests made with it go straight from Google to the AI provider.</p>"),
    ("Which AI models does Tessel use?",
     "<p>Tessel uses the Google Gemini API by default, and OpenAI as well. Pro adds a smarter model option for harder jobs.</p>"),
    ("What happens when my free calls run out?",
     "<p>Nothing pops up. Cells that could not run show a short note, and the sidebar shows one calm card with your options: wait for next month, add your own key, buy a call pack, or move to Pro.</p>"),
    ("How do I pay, and is anything billed through Google?",
     "<p>Payments go through Stripe Checkout on the web. Nothing is billed through Google. Open the Account tab in the sidebar and choose Upgrade.</p>"),
    ("How is Fill different from a formula?",
     "<p>Fill runs one instruction on the rows you select and writes plain values, not formulas. Nothing recalculates afterwards, so there is no surprise usage. You can watch the progress and press Stop at any time.</p>"),
    ("What happens to my cell data?",
     "<p>Cell text sent to the AI is used only to answer the request. Tessel stores your account email, plan, usage counts and a 30-day result cache (a hash of the request plus the answer) so repeats are free. No ads, and no selling data. The <a class=\"link\" href=\"{R}privacy.html\">privacy page</a> has the details.</p>"),
    ("Can I cancel Pro?",
     "<p>Yes. In the sidebar, open Account and choose Manage billing. That opens your billing page, where you can change or cancel your plan.</p>"),
    ("Pro or a call pack?",
     "<p>Pro suits regular use: 5,000 calls every month, the smarter model option, bigger Fill runs and priority support. The call pack suits occasional jobs: 3,000 calls for $19, once, and they never expire.</p>"),
]

SUPPORT_FAQ = [
    ("How do I install Tessel?",
     "<p>Add it from the Google Workspace Marketplace, then open any spreadsheet. Tessel appears under <b>Extensions › Tessel</b>. Choose <b>Open</b> to show the sidebar.</p>"),
    ("Where do I find the functions?",
     "<p>Type <code>=TESSEL</code> in any cell to see them, or open the sidebar's <b>Functions</b> tab, which lists every function with examples and an Insert button.</p>"),
    ("I upgraded but the sidebar still says Free.",
     "<p>Go back to your sheet and press <b>Refresh</b> in the Tessel sidebar. Your plan updates straight away.</p>"),
]


def faq_html(items, R):
    out = []
    for q, a in items:
        out.append(f'<details><summary>{esc(q)}<span class="plus" aria-hidden="true"></span></summary><div class="answer">{a.replace("{R}", R)}</div></details>')
    return f'<div class="faq">{"".join(out)}</div>'


def faq_schema(items):
    def strip(a):
        return re.sub(r"<[^>]+>", "", a).replace("{R}", "").strip()
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in items]}


def tick(text, sub=None):
    return f'<li>{text}{f" <span>{sub}</span>" if sub else ""}</li>'


def pricing_block(h="h3"):
    return f'''<div class="toggle-row"><div class="billing-toggle" role="group" aria-label="Billing period for Pro" data-billing="#plans">
  <button type="button" data-period-btn="monthly" aria-pressed="false">Monthly</button>
  <button type="button" data-period-btn="yearly" aria-pressed="true">Yearly <span class="save">Save 33%</span></button>
</div></div>
<div class="plans" id="plans" data-period="yearly">
  <article class="plan">
    <div class="plan-top"><{h}>Free</{h}></div>
    <div class="price"><span class="amt">$0</span><span class="per">a month</span></div>
    <p class="price-note">No time limit.</p>
    <p class="plan-desc">Everything Tessel does, for lighter use.</p>
    <ul class="ticks">
      {tick("100 AI calls a month on Tessel")}
      {tick("Unlimited calls with your own Gemini or OpenAI key")}
      {tick("All eight functions and Fill")}
    </ul>
    {cta("Add to Google Sheets")}
    <p class="plan-after">Start here. Upgrade later from the sidebar.</p>
  </article>
  <article class="plan is-featured">
    <div class="plan-top"><{h}>Pro</{h}><span class="plan-tag">For regular use</span></div>
    <div class="price only-monthly"><span class="amt">$12</span><span class="per">a month</span></div>
    <div class="price only-yearly"><span class="amt">$8</span><span class="per">a month</span></div>
    <p class="price-note only-monthly">Billed monthly.</p>
    <p class="price-note only-yearly">$96 billed once a year.</p>
    <p class="plan-desc">For people who work in Sheets every week.</p>
    <ul class="ticks">
      {tick("5,000 AI calls a month")}
      {tick("The smarter model option")}
      {tick("Fill up to 10,000 rows per run")}
      {tick("Priority support")}
    </ul>
    {cta("Add to Google Sheets")}
    <p class="plan-after">Install, then choose Upgrade in the Account tab.</p>
  </article>
  <article class="plan">
    <div class="plan-top"><{h}>Call pack</{h}><span class="plan-tag">One-time</span></div>
    <div class="price"><span class="amt">$19</span><span class="per">once</span></div>
    <p class="price-note">No subscription.</p>
    <p class="plan-desc">For the occasional big job.</p>
    <ul class="ticks">
      {tick("3,000 AI calls")}
      {tick("Calls never expire")}
      {tick("All eight functions and Fill")}
    </ul>
    {cta("Add to Google Sheets")}
    <p class="plan-after">Buy from the Account tab whenever you need it.</p>
  </article>
</div>
<div class="pricing-fine">
  <div><b>One call, one cell</b>One call is one cell or one Fill row. Cached repeats are free.</div>
  <div><b>Recalculation is free</b>The same request in the same sheet within 30 days comes from the cache.</div>
  <div><b>Paid on the web</b>Secure payments with Stripe Checkout. Nothing is billed through Google.</div>
</div>'''


# ---------------------------------------------------------------------------
# Home
# ---------------------------------------------------------------------------
HERO_ROWS = [
    ("T-1042", "I was charged twice for March", "Billing", "billing"),
    ("T-1043", "Export does nothing when I click it on Safari", "Bug", "bug"),
    ("T-1044", "Could you add a dark mode for late nights?", "Feature request", "feature"),
    ("T-1045", "Please resend the invoice with our VAT number", "Billing", "billing"),
    ("T-1046", "The app freezes when I paste 500 rows", "Bug", "bug"),
    ("T-1047", "Would love a way to schedule exports", "Feature request", "feature"),
]


def hero_sheet():
    formula = '=TESSEL_CLASSIFY(B2, "Billing, Bug, Feature request")'
    cells = ['<div class="gh c-0"></div><div class="gh c-a">A</div><div class="gh c-b">B</div><div class="gh c-c is-col">C</div>',
             '<div class="rn c-0">1</div><div class="hd c-a">Ticket</div><div class="hd c-b">Message</div><div class="hd c-c">Category</div>']
    for i, (tid, msg, cat, k) in enumerate(HERO_ROWS):
        active = " is-active" if i == 0 else ""
        cells.append(f'<div class="rn c-0">{i + 2}</div><div class="c-a"><span class="id">{tid}</span></div>'
                     f'<div class="c-b"><span class="tx">{esc(msg)}</span></div>'
                     f'<div class="c-c out{active}" style="--i:{i}"><span class="val" data-k="{k}"><i></i>{cat}</span></div>')
    label = ("Example spreadsheet: six support messages in column B. Column C, Category, fills itself using the formula "
             + formula + ". Results: Billing, Bug, Feature request, Billing, Bug, Feature request.")
    return f'''<figure class="sheet-stage" aria-label="Product example">
  <div class="sheet" data-fill role="img" aria-label="{esc(label)}">
    <div class="sheet-bar">
      <span class="sheet-doc"><svg viewBox="0 0 18 18" aria-hidden="true"><rect x="2.5" y="1.5" width="13" height="15" rx="2.5" fill="none" stroke="#57534B" stroke-width="1.2"/><path d="M5.5 6.5h7M5.5 9.5h7M5.5 12.5h7M9 6.5v6" stroke="#57534B" stroke-width="1.1"/></svg><span class="sheet-name">Support inbox</span><span class="sheet-tab">March export</span></span>
      <span class="sheet-status"><span class="pulse"></span><span data-status>Done &middot; 6 calls</span></span>
    </div>
    <div class="fx-bar"><span class="fx-ref">C2</span><span class="fx-label">fx</span><span class="fx-formula">{fx(formula)}</span></div>
    <div class="grid">{"".join(cells)}</div>
  </div>
  <figcaption class="sheet-foot"><span>One formula, filled down. Each row gets exactly one of your labels.</span>
    <button class="replay" type="button" data-replay><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7a4.5 4.5 0 1 0 1.4-3.3M2.5 2v2.6h2.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>Recalculate</button>
  </figcaption>
</figure>'''


def fn_card(f, R="{R}", compact=False):
    ex = "" if compact else f'<div class="fn-ex"><code>{fx(f["card_example"])}</code><span class="res">{esc(f["card_result"])}</span></div>'
    return f'<a class="fn-card" href="{R}functions/{f["slug"]}.html"><span class="fn-name">{f["name"]}</span><p>{esc(f["short"])}</p>{ex}</a>'


def home():
    fn_cards = "".join(fn_card(f) for f in FUNCTIONS)
    main = f'''
<section class="hero">
  <div class="wrap hero-inner">
    <p class="chip">{mark()}An add-on for Google Sheets</p>
    <h1 class="display">Write what you want. Tessel <em>fills</em> the column.</h1>
    <p class="lead">AI inside a formula. Classify, extract, translate and summarize a whole column with functions that work like the ones you already know.</p>
    <div class="hero-actions">
      {cta("Add to Google Sheets", "btn-lg")}
      <a class="text-link" href="#functions"><span>See the eight functions</span></a>
    </div>
    <p class="hero-note">Free plan with 100 AI calls a month<span class="dot" aria-hidden="true"></span>Recalculation never costs twice</p>
    {hero_sheet()}
  </div>
</section>

<section class="section" id="how" aria-labelledby="how-h">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">How it works</p>
      <h2 class="h2" id="how-h">Three steps, and the second one is <em>typing</em>.</h2>
    </div>
    <div class="steps">
      <div class="step"><span class="step-n" aria-hidden="true">1</span><h3>Add Tessel to Sheets</h3><p>Install it from the Google Workspace Marketplace. It lives in the Extensions menu of every spreadsheet.</p><span class="path"><b>Extensions</b><span class="sep">›</span><b>Tessel</b><span class="sep">›</span>Open</span></div>
      <div class="step"><span class="step-n" aria-hidden="true">2</span><h3>Type a formula, fill it down</h3><p>Say what you want in plain words. Each row gets its own answer in its own cell, so nothing drifts out of line.</p><span class="path">{fx('=TESSEL_EXTRACT(A2, "company")')}</span></div>
      <div class="step"><span class="step-n" aria-hidden="true">3</span><h3>Keep the values</h3><p>Happy with the column? Freeze the results as plain text so they never run again.</p><span class="path"><b>Extensions</b><span class="sep">›</span><b>Tessel</b><span class="sep">›</span>Turn AI formulas into values</span></div>
    </div>
  </div>
</section>

<section class="section band" id="functions" aria-labelledby="fn-h">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">The functions</p>
      <h2 class="h2" id="fn-h">Eight functions. <em>One</em> job each.</h2>
      <p class="lead">Each one does a single thing well, so the result is predictable enough to sort, count and build on.</p>
    </div>
    <div class="fn-grid">{fn_cards}</div>
  </div>
</section>

<section class="section" id="fill" aria-labelledby="fill-h">
  <div class="wrap split">
    <div>
      <p class="eyebrow">Fill</p>
      <h2 class="h2" id="fill-h">Thousands of rows, <em>one</em> instruction.</h2>
      <p class="lead">For the big jobs, open the sidebar. Pick a column, write what you want using your other columns, and run it on the rows you select.</p>
      <ul class="ticks">
        {tick("Refer to any column", "by letter or header, like {{A}} or {{Company}}.")}
        {tick("Writes plain values", "so nothing recalculates and nothing surprises you later.")}
        {tick("Progress you can see", "and a Stop button that always works.")}
        {tick("Up to 10,000 rows per run", "on Pro.")}
      </ul>
    </div>
    <div class="panel-stage" aria-hidden="true">
      <div class="ghost-grid"></div>
      <div class="sidebar-mock">
        <div class="sb-top">{mark()}<b>Tessel</b></div>
        <div class="sb-tabs"><span class="on">Fill</span><span>Functions</span><span>Account</span></div>
        <div class="sb-body">
          <div class="sb-field"><span class="sb-label">Target column</span><div class="sb-input"><span>D &middot; Description</span><svg class="chev" viewBox="0 0 10 10"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></div></div>
          <div class="sb-field"><span class="sb-label">Instruction</span><div class="sb-input sb-text"><span>Write a 30-word description of <span class="tok">{{{{Product}}}}</span> made from <span class="tok">{{{{Material}}}}</span>, for <span class="tok">{{{{Audience}}}}</span>.</span></div></div>
          <div><div class="sb-meta"><span>Rows 2&ndash;501</span><span>312 of 500</span></div><div class="bar" style="margin-top:8px"><i></i></div></div>
          <div class="sb-actions"><span class="sb-btn">Stop</span><span class="sb-btn dark">Running&hellip;</span></div>
        </div>
        <div class="sb-foot"><span>Pro &middot; 1,240 of 5,000 calls this month</span><span class="meter"><i></i></span></div>
      </div>
    </div>
  </div>
</section>

<section class="section band" id="cache" aria-labelledby="cache-h">
  <div class="wrap cache">
    <div>
      <p class="eyebrow">Fair by design</p>
      <h2 class="h2" id="cache-h">Recalculation never costs <em>twice</em>.</h2>
      <p class="lead">Spreadsheets recalculate all the time. When the request is the same, in the same sheet, within 30 days, Tessel answers from its cache and it is free.</p>
      <p class="small" style="margin-top:20px">Want results set in stone? <b>Turn AI formulas into values</b> freezes a column as plain text.</p>
    </div>
    <div class="ledger" role="table" aria-label="Example of calls used over a week">
      <div class="ledger-row" role="row"><span class="ledger-when" role="cell">Mon 09:12</span><span class="ledger-what" role="cell">Classify 200 tickets</span><span class="ledger-cost" role="cell">200 calls</span></div>
      <div class="ledger-row" role="row"><span class="ledger-when" role="cell">Mon 16:40</span><span class="ledger-what" role="cell">Sheet reopened, recalculated</span><span class="ledger-cost free" role="cell">0 &middot; cached</span></div>
      <div class="ledger-row" role="row"><span class="ledger-when" role="cell">Wed 11:03</span><span class="ledger-what" role="cell">Filter changed, recalculated</span><span class="ledger-cost free" role="cell">0 &middot; cached</span></div>
      <div class="ledger-row" role="row"><span class="ledger-when" role="cell">Fri 14:20</span><span class="ledger-what" role="cell">12 new tickets added</span><span class="ledger-cost" role="cell">12 calls</span></div>
      <div class="ledger-total"><span>This week</span><span>212 calls</span></div>
    </div>
  </div>
</section>

<section class="section" id="pricing" aria-labelledby="price-h">
  <div class="wrap">
    <div class="section-head center">
      <p class="eyebrow plain">Pricing</p>
      <h2 class="h2" id="price-h">Start free. Pay when it's <em>worth</em> it.</h2>
      <p class="lead">Every plan has every function and Fill. Pro adds more calls and the smarter model.</p>
    </div>
    {pricing_block("h3")}
  </div>
</section>

<section class="section band" id="privacy" aria-labelledby="priv-h">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">Privacy</p>
      <h2 class="h2" id="priv-h">Your sheet stays <em>yours</em>.</h2>
    </div>
    <div class="facts">
      <div class="fact"><h3>Used only to answer</h3><p>Cell text sent to the AI is used only to answer that request.</p></div>
      <div class="fact"><h3>Kept to a minimum</h3><p>Your email, plan, usage counts and a 30-day cache of answers. That's it.</p></div>
      <div class="fact"><h3>Your key stays yours</h3><p>Own API keys live in your Google account. Those requests go straight from Google to the AI provider.</p></div>
      <div class="fact"><h3>No ads, no selling</h3><p>We don't show ads and we don't sell data. <a class="link" href="{{R}}privacy.html">Read the policy</a>.</p></div>
    </div>
  </div>
</section>

<section class="section" id="faq" aria-labelledby="faq-h">
  <div class="wrap faq-wrap">
    <div>
      <p class="eyebrow">Questions</p>
      <h2 class="h2" id="faq-h">Good to <em>know</em>.</h2>
      <p class="lead" style="margin-top:20px">Something else? Write to <a class="link" href="mailto:{MAIL}">{MAIL}</a>.</p>
    </div>
    {faq_html(FAQ[:8], "{R}")}
  </div>
</section>

<section class="cta-band band" aria-labelledby="cta-h">
  <div class="wrap">
    {mark("mark-lg")}
    <h2 class="h2" id="cta-h">Your next column is one <em>formula</em> away.</h2>
    <p class="lead">Free to start. Works in the spreadsheets you already have.</p>
    {cta("Add to Google Sheets", "btn-lg")}
  </div>
</section>
'''
    app = {"@context": "https://schema.org", "@type": "SoftwareApplication", "name": "Tessel: AI Formulas for Sheets",
           "alternateName": "Tessel", "applicationCategory": "BusinessApplication", "applicationSubCategory": "Spreadsheet add-on",
           "operatingSystem": "Web browser", "url": D + "/", "image": D + "/og.png",
           "description": "An add-on for Google Sheets that puts AI in formulas: classify, extract, translate, summarize and generate text in any cell, plus Fill for thousands of rows.",
           "offers": [
               {"@type": "Offer", "name": "Free", "price": "0", "priceCurrency": "USD", "description": "100 AI calls a month, plus unlimited calls with your own Gemini or OpenAI key."},
               {"@type": "Offer", "name": "Pro, monthly", "price": "12", "priceCurrency": "USD", "description": "5,000 AI calls a month, billed monthly."},
               {"@type": "Offer", "name": "Pro, yearly", "price": "96", "priceCurrency": "USD", "description": "5,000 AI calls a month, billed yearly."},
               {"@type": "Offer", "name": "Call pack", "price": "19", "priceCurrency": "USD", "description": "3,000 AI calls, one-time, never expire."}],
           "publisher": ORG}
    site = {"@context": "https://schema.org", "@type": "WebSite", "name": "Tessel", "url": D + "/"}
    write_page("index.html", "Tessel: AI formulas for Google Sheets",
               "Tessel puts AI inside Google Sheets formulas. Classify, extract, translate and summarize a whole column, or fill thousands of rows from one instruction.",
               main, schema=[app, site, faq_schema(FAQ[:8])], priority="1.0")


# ---------------------------------------------------------------------------
# Functions
# ---------------------------------------------------------------------------
def example_html(ex, spill=False):
    heads = ex["headers"]
    out_idx = set(range(len(heads))) if spill else {len(heads) - 1}
    th = '<th class="rn" scope="col"><span class="sr-only">Row</span></th>' + "".join(
        f'<th scope="col"{" class=\"o\"" if i in out_idx else ""}><span class="col">{c}</span>{esc(h)}</th>' for i, (c, h) in enumerate(heads))
    first_row = 1 if spill and ex["cell"].endswith("1") else 2
    trs = []
    for r, row in enumerate(ex["rows"]):
        tds = "".join(f'<td{" class=\"o\"" if i in out_idx else ""}>{esc(v) if v else "<span class=\"sr-only\">(blank)</span>"}</td>' for i, v in enumerate(row))
        trs.append(f'<tr><td class="rn">{r + first_row + (1 if first_row == 1 else 0)}</td>{tds}</tr>')
    return f'''<div class="example">
  <div class="example-head"><h3>{esc(ex["title"])}</h3><p>{esc(ex["text"])}</p></div>
  <p class="formula"><span class="cell">{ex["cell"]}</span><code>{fx(ex["formula"])}</code></p>
  <div class="table-scroll"><table class="data"><thead><tr>{th}</tr></thead><tbody>{"".join(trs)}</tbody></table></div>
</div>'''


def doc_nav(current):
    items = "".join(f'<li><a href="{{R}}functions/{f["slug"]}.html"{" aria-current=\"page\"" if f["slug"] == current else ""}>{f["name"]}</a></li>' for f in FUNCTIONS)
    return f'<aside class="doc-nav" aria-label="All functions"><h2>Functions</h2><ul>{items}</ul></aside>'


def function_pages():
    for f in FUNCTIONS:
        args = "".join(f'<tr><td>{esc(a)}</td><td>{esc(req)}</td><td>{esc(d)}</td></tr>' for a, req, d in f["args"])
        exs = "".join(example_html(e, f.get("spill")) for e in f["examples"])
        tips = "".join(f'<li data-n="{i + 1:02d}"><b>{esc(t)}</b> {esc(d)}</li>' for i, (t, d) in enumerate(f["tips"]))
        rel = "".join(fn_card(BY_SLUG[s], compact=True) for s in f["related"])
        spill_note = ('<p class="small" style="margin-top:14px">Results spill into the empty cells below'
                      + (' and to the right' if f["slug"] == "tessel-table" else '') + ' the formula.</p>') if f.get("spill") else ""
        crumbs = [("Home", "{R}"), ("Functions", "{R}functions/"), (f["name"], None)]
        main = f'''
<div class="wrap">
  <div class="page-head" style="padding-bottom:0">{crumbs_html(crumbs)}</div>
  <div class="doc">
    {doc_nav(f["slug"])}
    <article class="doc-main">
      <header style="margin-bottom:48px">
        <h1 class="fn-title"><span class="mono">{f["name"]}</span>{esc(f["h1"])}</h1>
        <p class="lead" style="margin-top:22px">{esc(f["intro"])}</p>
      </header>
      <section aria-labelledby="syn-h">
        <h2 class="sub" id="syn-h">Syntax</h2>
        <div class="syntax"><code>{fx(f["syntax"])}</code><button class="copy" type="button" data-copy="{esc(f["syntax"])}" aria-label="Copy syntax">Copy</button></div>
        {spill_note}
        <div class="table-scroll" style="margin-top:28px"><table class="args"><thead><tr><th scope="col">Argument</th><th scope="col">Required</th><th scope="col">What it is</th></tr></thead><tbody>{args}</tbody></table></div>
      </section>
      <section aria-labelledby="ex-h">
        <h2 class="sub" id="ex-h">Examples</h2>
        {exs}
      </section>
      <section aria-labelledby="tips-h">
        <h2 class="sub" id="tips-h">Tips</h2>
        <ul class="tips">{tips}</ul>
      </section>
      <section aria-labelledby="rel-h">
        <h2 class="sub" id="rel-h">Related functions</h2>
        <div class="related">{rel}</div>
      </section>
      <section>
        <div class="inline-cta"><div><p class="h3s">Try {f["name"]} on your own data.</p><p class="small">Free plan includes 100 AI calls a month.</p></div>{cta()}</div>
      </section>
    </article>
  </div>
</div>
<div style="height:var(--section)"></div>
'''
        url = canonical(f"functions/{f['slug']}.html")
        tech = {"@context": "https://schema.org", "@type": "TechArticle", "headline": f["title"], "description": f["description"],
                "url": url, "inLanguage": "en", "dateModified": CONFIG["updated"], "author": ORG, "publisher": ORG, "image": D + "/og.png"}
        bc = crumbs_schema([("Home", D + "/"), ("Functions", D + "/functions/"), (f["name"], url)])
        write_page(f"functions/{f['slug']}.html", f["title"], f["description"], main, active="functions", schema=[tech, bc], og_type="article", priority="0.8")

    rows = "".join(
        f'<a class="fn-row" href="{{R}}functions/{f["slug"]}.html"><span class="fn-name">{f["name"]}</span><span class="desc">{esc(f["short"])}</span><code>{fx(f["syntax"])}</code><span class="arrow" aria-hidden="true">&rarr;</span></a>'
        for f in FUNCTIONS)
    main = f'''
<div class="wrap">
  <header class="page-head">
    <p class="eyebrow">Function reference</p>
    <h1 class="display">Eight functions. <em>One</em> job each.</h1>
    <p class="lead">Type them like any Sheets formula. Each one has a single, predictable job, so you can count, sort and build on the results.</p>
  </header>
  <div class="fn-list">{rows}</div>
  <div style="margin-top:56px" class="inline-cta"><div><p class="h3s">Prefer clicking to typing?</p><p class="small">The Functions tab in the Tessel sidebar lists every function with examples and an Insert button.</p></div>{cta()}</div>
</div>
<div style="height:var(--section)"></div>
'''
    items = {"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": f["name"], "url": canonical(f"functions/{f['slug']}.html")} for i, f in enumerate(FUNCTIONS)]}
    write_page("functions/index.html", "Tessel functions: AI formulas for Google Sheets",
               "Reference for all eight Tessel functions for Google Sheets: TESSEL, EXTRACT, CLASSIFY, TRANSLATE, SUMMARIZE, LIST, TABLE and FORMULA, with syntax and examples.",
               main, active="functions", schema=[items], priority="0.9")


# ---------------------------------------------------------------------------
# Guides
# ---------------------------------------------------------------------------
def words(htmltext):
    return len(re.sub(r"<[^>]+>", " ", htmltext).split())


def guide_pages():
    for i, g in enumerate(GUIDES):
        n = words(g["body"]) + words(g["lead"])
        mins = max(4, round(n / 220))
        rel = "".join(fn_card(BY_SLUG[s], compact=True) for s in g["related"])
        others = [o for o in GUIDES if o["slug"] != g["slug"]][:2] if i == 0 else [GUIDES[(i + 1) % len(GUIDES)], GUIDES[(i + 2) % len(GUIDES)]]
        more = "".join(f'<a class="guide-card" href="{{R}}guides/{o["slug"]}.html"><h2 style="font-size:1.5rem">{esc(o["h1"])}</h2><p>{esc(o["description"])}</p></a>' for o in others)
        crumbs = [("Home", "{R}"), ("Guides", "{R}guides/"), (short_guide(g), None)]
        main = f'''
<article>
  <div class="wrap wrap-narrow">
    <header class="article-head">
      {crumbs_html(crumbs)}
      <h1>{esc(g["h1"])}</h1>
      <p class="lead">{esc(g["lead"])}</p>
      <p class="article-meta"><span>Updated <time datetime="{CONFIG["updated"]}">{CONFIG["updated_human"]}</time></span><span>{mins} min read</span></p>
    </header>
    <hr class="rule">
    <div class="prose" style="margin-top:48px">{g["body"]}</div>
    <section style="margin-top:72px" aria-labelledby="gr-h">
      <h2 class="sub h3s" id="gr-h" style="margin-bottom:20px">Functions used in this guide</h2>
      <div class="related">{rel}</div>
    </section>
    <div class="inline-cta" style="margin-top:40px"><div><p class="h3s">Try it on your own sheet.</p><p class="small">Free plan includes 100 AI calls a month.</p></div>{cta()}</div>
  </div>
  <section class="wrap wrap-narrow" style="margin-top:72px" aria-labelledby="more-h">
    <h2 class="h3s" id="more-h" style="margin-bottom:20px">Keep reading</h2>
    <div class="guide-list">{more}</div>
  </section>
</article>
<div style="height:var(--section)"></div>
'''
        url = canonical(f"guides/{g['slug']}.html")
        art = {"@context": "https://schema.org", "@type": "Article", "headline": g["h1"], "description": g["description"],
               "url": url, "mainEntityOfPage": url, "image": D + "/og.png", "inLanguage": "en", "wordCount": n,
               "datePublished": CONFIG["updated"], "dateModified": CONFIG["updated"], "author": ORG, "publisher": ORG}
        bc = crumbs_schema([("Home", D + "/"), ("Guides", D + "/guides/"), (g["h1"], url)])
        write_page(f"guides/{g['slug']}.html", g["title"], g["description"], main.replace("{R}", "{R}"), active="guides",
                   schema=[art, bc], og_type="article", priority="0.8")
        print(f"  guide {g['slug']}: {n} words")

    cards = "".join(
        f'<a class="guide-card" href="{{R}}guides/{g["slug"]}.html"><h2>{esc(g["h1"])}</h2><p>{esc(g["description"])}</p><span class="meta">{max(4, round((words(g["body"]) + words(g["lead"])) / 220))} min read</span></a>'
        for g in GUIDES)
    main = f'''
<div class="wrap">
  <header class="page-head">
    <p class="eyebrow">Guides</p>
    <h1 class="display">Practical guides to AI in <em>Google Sheets</em>.</h1>
    <p class="lead">Each guide shows the manual way first, with built-in formulas where they work, and then the faster way with Tessel.</p>
  </header>
  <div class="guide-list">{cards}</div>
</div>
<div style="height:var(--section)"></div>
'''
    items = {"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": g["h1"], "url": canonical(f"guides/{g['slug']}.html")} for i, g in enumerate(GUIDES)]}
    write_page("guides/index.html", "Guides: how to use AI in Google Sheets · Tessel",
               "Step-by-step guides to AI in Google Sheets: categorize data, extract emails and names, translate columns, write product descriptions and formulas.",
               main, active="guides", schema=[items], priority="0.8")


# ---------------------------------------------------------------------------
# Pricing, support, legal, checkout, 404
# ---------------------------------------------------------------------------
def pricing_page():
    calls = [
        ("A formula filled into 200 cells", "200 calls"),
        ("The same 200 formulas recalculating later that week", "0 calls, cached"),
        ("Fill on 500 selected rows", "500 calls"),
        ("Any formula on Free with your own Gemini or OpenAI key", "Unlimited, billed by your provider"),
    ]
    rows = "".join(f'<tr><td>{esc(a)}</td><td class="o">{esc(b)}</td></tr>' for a, b in calls)
    main = f'''
<div class="wrap">
  <header class="page-head center" style="padding-bottom:clamp(40px,5vw,64px)">
    <p class="eyebrow plain">Pricing</p>
    <h1 class="display" style="margin:0 auto;max-width:14ch">Start free. Pay when it's <em>worth</em> it.</h1>
    <p class="lead">Every plan has all eight functions and Fill. Pro adds more calls and the smarter model, and recalculation never costs twice.</p>
  </header>
  {pricing_block("h2")}
</div>
<section class="section" aria-labelledby="calls-h">
  <div class="wrap split" style="align-items:start">
    <div>
      <p class="eyebrow">What counts</p>
      <h2 class="h2" id="calls-h">One call is one cell, or one <em>Fill</em> row.</h2>
      <p class="lead">Repeats of the same request in the same sheet within 30 days come from the cache and cost nothing. Your usage sits quietly at the bottom of the sidebar.</p>
    </div>
    <div class="example" style="margin-top:8px"><div class="table-scroll"><table class="data"><thead><tr><th scope="col">You do this</th><th scope="col" class="o">It uses</th></tr></thead><tbody>{rows}</tbody></table></div></div>
  </div>
</section>
<section class="section band" aria-labelledby="up-h">
  <div class="wrap split" style="align-items:start">
    <div>
      <p class="eyebrow">Upgrading</p>
      <h2 class="h2" id="up-h">No pop-ups. Upgrade when <em>you</em> decide.</h2>
      <p class="lead">Tessel never interrupts you when you open a sheet. When you want more, it takes under a minute.</p>
    </div>
    <ol class="steps-mini" style="margin-top:12px">
      <li>Open the Tessel sidebar and go to the Account tab.</li>
      <li>Choose Upgrade, then Pro or a call pack. Checkout opens on the web, powered by Stripe.</li>
      <li>Back in your sheet, press Refresh in the sidebar. Your new calls are ready.</li>
      <li>To change or cancel later, choose Manage billing in the same tab.</li>
    </ol>
  </div>
</section>
<section class="section" aria-labelledby="pfaq-h">
  <div class="wrap faq-wrap">
    <div><p class="eyebrow">Questions</p><h2 class="h2" id="pfaq-h">About <em>billing</em>.</h2></div>
    {faq_html([FAQ[0], FAQ[4], FAQ[5], FAQ[9], FAQ[8], FAQ[2]], "{R}")}
  </div>
</section>
<section class="cta-band band" aria-labelledby="pcta-h"><div class="wrap">{mark("mark-lg")}<h2 class="h2" id="pcta-h">Start with <em>Free</em>.</h2><p class="lead">100 AI calls a month, all functions, no time limit.</p>{cta("Add to Google Sheets", "btn-lg")}</div></section>
'''
    prod = {"@context": "https://schema.org", "@type": "Product", "name": "Tessel: AI Formulas for Sheets", "brand": {"@type": "Brand", "name": "Tessel"},
            "description": "AI formulas for Google Sheets.", "image": D + "/og.png",
            "offers": [{"@type": "Offer", "name": n, "price": p, "priceCurrency": "USD", "url": D + "/pricing.html", "availability": "https://schema.org/InStock"}
                       for n, p in [("Free", "0"), ("Pro, monthly", "12"), ("Pro, yearly", "96"), ("Call pack", "19")]]}
    write_page("pricing.html", "Pricing · Tessel: AI formulas for Google Sheets",
               "Tessel pricing: Free with 100 AI calls a month, Pro at $12 a month or $96 a year for 5,000 calls, or a $19 one-time pack of 3,000 calls that never expire.",
               main, active="pricing", schema=[prod], priority="0.9")


def support_page():
    items = SUPPORT_FAQ + FAQ
    main = f'''
<div class="wrap">
  <header class="page-head">
    <p class="eyebrow">Support</p>
    <h1 class="display">How can we <em>help</em>?</h1>
    <p class="lead">Most answers are below. If yours isn't, write to us and a person will reply.</p>
  </header>
  <div class="contact-card">
    <div><p class="h3s" style="color:var(--ink);margin-bottom:6px">Email support</p><p>Include the function or feature, what you expected, and what happened. A screenshot helps. Pro plans get priority support.</p></div>
    <a class="btn btn-ghost" href="mailto:{MAIL}">{MAIL}</a>
  </div>
</div>
<section class="section-tight" aria-labelledby="qs-h">
  <div class="wrap">
    <div class="section-head" style="margin-bottom:32px"><h2 class="h2" id="qs-h">Quick start</h2></div>
    <div class="steps">
      <div class="step"><span class="step-n" aria-hidden="true">1</span><h3>Install</h3><p>Add Tessel from the Google Workspace Marketplace.</p></div>
      <div class="step"><span class="step-n" aria-hidden="true">2</span><h3>Open the sidebar</h3><p>In any spreadsheet, go to Extensions, Tessel, Open.</p></div>
      <div class="step"><span class="step-n" aria-hidden="true">3</span><h3>Write a formula</h3><p>Try <code class="mono" style="font-size:.85em">=TESSEL_SUMMARIZE(A2, 12)</code> next to some text and fill it down.</p></div>
    </div>
  </div>
</section>
<section class="section" aria-labelledby="sfaq-h" style="padding-top:calc(var(--section)*.5)">
  <div class="wrap faq-wrap">
    <div><p class="eyebrow">Questions</p><h2 class="h2" id="sfaq-h">Frequently <em>asked</em>.</h2><p class="lead" style="margin-top:20px">Looking for how a function works? See the <a class="link" href="{{R}}functions/">function reference</a> or the <a class="link" href="{{R}}guides/">guides</a>.</p></div>
    {faq_html(items, "{R}")}
  </div>
</section>
'''
    write_page("support.html", "Support · Tessel", "Get help with Tessel for Google Sheets: installing, functions, Fill, plans and billing. Answers to common questions and how to contact support.",
               main, active="support", schema=[faq_schema(items)], priority="0.6")


def legal_page(path, title, h1, description, sections):
    body = "".join(f'<h2>{esc(h)}</h2>{c}' for h, c in sections)
    main = f'''
<div class="wrap wrap-narrow">
  <header class="article-head">
    <p class="eyebrow">Legal</p>
    <h1>{esc(h1)}</h1>
    <p class="article-meta"><span>Last updated <time datetime="{CONFIG["updated"]}">{CONFIG["updated_human"]}</time></span></p>
  </header>
  <div class="draft-note" role="note"><div><b>Draft for review.</b> This text has not been reviewed by a lawyer. The owner must review it with legal counsel, fill in every item in [brackets] and remove this note before launch.</div></div>
  <div class="prose legal">{body}</div>
</div>
<div style="height:var(--section)"></div>
'''
    write_page(path, title, description, main, priority="0.3")


def privacy_page():
    C = esc(CONFIG["company"])
    s = [
        ("Summary", f'''<ul>
<li>Cell text you send to the AI is used only to answer that request.</li>
<li>We store your account email, your plan, usage counts and a 30-day result cache (a hash of the request plus the answer) so repeated requests are free.</li>
<li>If you use your own Gemini or OpenAI API key, it stays in your Google account, and those requests go straight from Google to the AI provider.</li>
<li>No ads. We do not sell your data.</li></ul>'''),
        ("Who we are", f'<p>Tessel (\u201cTessel\u201d, \u201cwe\u201d, \u201cus\u201d) is provided by {C}, a Wyoming limited liability company, [registered address]. You can contact us at <a href="mailto:{MAIL}">{MAIL}</a>.</p>'),
        ("What Tessel does with your spreadsheet", '''<p>Tessel is an add-on for Google Sheets. When you use a Tessel function in a cell, or run Fill from the sidebar, Tessel reads the text in the cells that the function or instruction refers to and sends it to an AI provider to produce the answer. The answer is written back into your spreadsheet.</p>
<p>That cell text is used only to answer the request. Tessel does not read cells you have not referred to. [Owner to confirm and list the exact Google OAuth scopes the add-on requests and why each is needed.]</p>'''),
        ("Information we store", '''<ul>
<li><b>Account email.</b> The email address of your Google account, used to identify your account and plan.</li>
<li><b>Plan and usage.</b> Your plan and counts of AI calls used, so we can apply your plan's limits and show usage in the sidebar.</li>
<li><b>Result cache.</b> For 30 days we keep a hash of each request together with its answer. When the same request is made in the same sheet within 30 days, we return the cached answer and it does not count against your calls. Cached entries are deleted after 30 days.</li>
<li><b>Payment records.</b> If you buy Pro or a call pack, payment is handled by Stripe Checkout. We receive confirmation of the purchase and the information needed to manage your plan. [Owner to confirm exactly which Stripe fields are stored.] We do not receive or store full card numbers.</li></ul>'''),
        ("AI providers", '''<p>Tessel sends request text to the Google Gemini API by default, and to OpenAI where that provider is used. These providers process the text to return an answer. [Owner to confirm each provider's data-use and retention terms for API requests and link to them here.]</p>'''),
        ("Your own API key", '''<p>On the Free plan you can add your own Gemini or OpenAI API key. The key is stored in your Google account using Apps Script user properties, not on Tessel's servers. Requests made with your own key go directly from Google to the AI provider, and that provider's terms and billing apply.</p>'''),
        ("What we do not do", '''<ul><li>We do not show ads.</li><li>We do not sell your data.</li><li>We do not use your spreadsheet content for anything other than answering your requests.</li></ul>'''),
        ("Service providers", '''<p>We use a small number of providers to run Tessel: Google (the Gemini API and the Apps Script platform the add-on runs on), OpenAI, and Stripe for payments. [Owner to list hosting and any other processors.]</p>'''),
        ("How long we keep data", '''<p>Result cache entries are kept for 30 days. Account email, plan and usage records are kept while your account is active and for [period] afterwards, unless the law requires longer. [Owner to confirm.]</p>'''),
        ("Your choices and rights", f'''<p>You can stop using Tessel at any time by removing the add-on from Google Sheets. You can remove your own API key from the Account tab. To request access to, or deletion of, the data we hold about you, email <a href="mailto:{MAIL}">{MAIL}</a>. [Owner to add any region-specific rights, such as for the EU, UK or California, with counsel.]</p>'''),
        ("Children", '<p>Tessel is not directed at children under 13, and we do not knowingly collect their information. [Owner to confirm age threshold with counsel.]</p>'),
        ("Changes to this policy", '<p>If we change this policy we will update the date at the top of this page and, for significant changes, tell users in the add-on.</p>'),
        ("Contact", f'<p>Questions about privacy: <a href="mailto:{MAIL}">{MAIL}</a>.</p>'),
    ]
    legal_page("privacy.html", "Privacy policy · Tessel", "Privacy policy", "How Tessel handles your data: cell text used only to answer requests, a 30-day result cache, own API keys kept in your Google account, no ads, no selling data.", s)


def terms_page():
    C = esc(CONFIG["company"])
    s = [
        ("Agreement", f'<p>These terms are an agreement between you and {C}, a Wyoming limited liability company (\u201cwe\u201d, \u201cus\u201d), about your use of Tessel, the Google Sheets add-on and this website. By installing or using Tessel you accept these terms.</p>'),
        ("The service", '<p>Tessel adds AI functions to Google Sheets and a sidebar with Fill, a function reference and account settings. We may improve or change features over time.</p>'),
        ("Plans and payment", '''<ul>
<li><b>Free:</b> 100 AI calls a month on Tessel, plus unlimited calls with your own Gemini or OpenAI API key.</li>
<li><b>Pro:</b> $12 a month, or $96 a year. 5,000 AI calls a month, the smarter model option, Fill up to 10,000 rows per run and priority support.</li>
<li><b>Call pack:</b> $19, one time, for 3,000 AI calls that do not expire.</li></ul>
<p>One AI call is one cell or one Fill row. Repeats of the same request in the same sheet within 30 days are served from cache and are free. Payments are processed by Stripe; nothing is billed through Google. Subscriptions renew automatically at the end of each billing period until cancelled. [Owner to confirm taxes, currency and renewal notice wording.]</p>'''),
        ("Cancellation and refunds", '<p>You can cancel Pro at any time from Account, Manage billing in the Tessel sidebar. [Owner to decide and state: whether access continues to the end of the paid period, and the refund policy for subscriptions and call packs.]</p>'),
        ("Your content", '<p>You keep all rights to your spreadsheets and the content you send. You give us permission to process that content only to provide the service to you. You are responsible for having the right to process any data you send, including personal data about other people.</p>'),
        ("AI output", '<p>AI answers can be wrong, incomplete or out of date. Review results before relying on them, especially for decisions that matter. You are responsible for how you use the output.</p>'),
        ("Acceptable use", '<p>Do not use Tessel to break the law, infringe others\u2019 rights, send spam, attempt to overload or reverse-engineer the service, or get around usage limits. We may suspend accounts that do. [Owner to review with counsel.]</p>'),
        ("Third-party services", '<p>Tessel relies on Google Sheets and Apps Script, AI providers (Google Gemini API and OpenAI) and Stripe. Their own terms apply to your use of them. If you use your own API key, your provider\u2019s terms and billing apply to those requests.</p>'),
        ("Disclaimers", '<p>Tessel is provided \u201cas is\u201d and \u201cas available\u201d. To the extent the law allows, we disclaim all warranties, express or implied. [Counsel to finalise.]</p>'),
        ("Limitation of liability", '<p>To the extent the law allows, our total liability for any claim relating to Tessel is limited to the amount you paid us in the 12 months before the claim. [Counsel to finalise.]</p>'),
        ("Governing law", '<p>These terms are governed by the laws of the State of Wyoming, USA. [Counsel to confirm venue and dispute terms.]</p>'),
        ("Changes", '<p>We may update these terms. We will update the date above and, for material changes, tell users in the add-on before they take effect.</p>'),
        ("Contact", f'<p><a href="mailto:{MAIL}">{MAIL}</a></p>'),
    ]
    legal_page("terms.html", "Terms of service · Tessel", "Terms of service", "Terms of service for Tessel, the AI formulas add-on for Google Sheets: plans, payment, cancellation, your content and acceptable use.", s)


def status_page(path, title, description, h1_html, lead, extra, actions):
    main = f'''
<section class="status-page"><div class="wrap">
  {mark("status-mark")}
  <h1 class="display">{h1_html}</h1>
  <p class="lead">{lead}</p>
  {extra}
  <div class="status-actions">{actions}</div>
</div></section>
'''
    return main


def checkout_pages():
    main = status_page("", "", "", "You're on <em>Pro</em>.", "Go back to your sheet and press Refresh in the Tessel sidebar.",
                       '''<ol class="steps-mini">
<li>Switch back to the tab with your spreadsheet.</li>
<li>Press Refresh in the Tessel sidebar.</li>
<li>Your plan and your new calls show in the Account tab.</li></ol>
<p class="small" style="margin-top:24px">Bought a call pack? It works the same way: press Refresh and your calls are there.</p>''',
                       f'<a class="text-link" href="{{R}}functions/"><span>Browse the functions</span></a><a class="text-link" href="{{R}}support.html"><span>Get help</span></a>')
    write_page("checkout/success.html", "You're on Pro · Tessel", "Your purchase is complete. Go back to your sheet and press Refresh in the Tessel sidebar.", main, noindex=True)
    main = status_page("", "", "", "No charge was <em>made</em>.", "Checkout was cancelled, so nothing changed. Your plan and your calls are exactly as they were.",
                       '<p class="small" style="margin-top:20px">You can upgrade any time from the Account tab in the Tessel sidebar.</p>',
                       f'<a class="btn btn-ghost" href="{{R}}pricing.html">Compare plans</a><a class="text-link" href="{{R}}support.html"><span>Questions? Get help</span></a>')
    write_page("checkout/cancel.html", "Checkout cancelled · Tessel", "Checkout was cancelled and no charge was made. Your Tessel plan is unchanged.", main, noindex=True)


def not_found():
    main = status_page("", "", "", "This cell is <em>empty</em>.", "The page you're looking for isn't here. It may have moved, or the link may be mistyped.", "",
                       f'<a class="btn btn-primary" href="{{R}}">Go to the home page{ARROW}</a><a class="text-link" href="{{R}}functions/"><span>Functions</span></a><a class="text-link" href="{{R}}guides/"><span>Guides</span></a>')
    write_page("404.html", "Page not found · Tessel", "This page could not be found.", main, noindex=True, abs_root=True)


# ---------------------------------------------------------------------------
# Static files
# ---------------------------------------------------------------------------
def static_files():
    urls = "".join(f"  <url><loc>{u}</loc><lastmod>{CONFIG['updated']}</lastmod><priority>{p}</priority></url>\n" for u, p in SITEMAP)
    with open(os.path.join(OUT, "sitemap.xml"), "w") as f:
        f.write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
    with open(os.path.join(OUT, "robots.txt"), "w") as f:
        f.write(f"User-agent: *\nAllow: /\nDisallow: /checkout/\n\nSitemap: {D}/sitemap.xml\n")
    manifest = {"name": "Tessel: AI Formulas for Sheets", "short_name": "Tessel", "description": "Write what you want. Tessel fills the column.",
                "start_url": "./", "scope": "./", "display": "browser", "background_color": "#F6F3EC", "theme_color": "#F6F3EC",
                "icons": [{"src": "favicon.svg", "sizes": "any", "type": "image/svg+xml"},
                          {"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
                          {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
                          {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
    with open(os.path.join(OUT, "site.webmanifest"), "w") as f:
        json.dump(manifest, f, indent=2)


if __name__ == "__main__":
    home()
    function_pages()
    guide_pages()
    pricing_page()
    support_page()
    privacy_page()
    terms_page()
    checkout_pages()
    not_found()
    static_files()
    print(f"Wrote {len(SITEMAP)} indexed pages + checkout + 404 to {OUT}")

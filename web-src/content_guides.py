# Six guides. "{R}" is replaced with the relative path to the site root.

GUIDES = []

def guide(slug, title, h1, description, lead, body, related_fns):
    GUIDES.append(dict(slug=slug, title=title, h1=h1, description=description, lead=lead, body=body, related=related_fns))


guide(
  "how-to-use-ai-in-google-sheets",
  "How to use AI in Google Sheets (formulas, not copy-paste)",
  "How to use AI in Google Sheets",
  "Three ways to use AI in Google Sheets, from copy-pasting into a chatbot to AI formulas that fill a column. Step-by-step, with examples and real costs.",
  "Most people start by pasting cells into a chatbot and pasting the answers back. It works for ten rows. Here is how to make it work for ten thousand, with formulas you already know how to use.",
  """
<p>A spreadsheet is a list of small, repeated jobs: tag this ticket, tidy this name, write a line for this product. AI is good at exactly that kind of job, but only if it runs on every row without you babysitting it. This guide walks through the three ways people bring AI into Google Sheets, what each one costs you in time, and how to get reliable results.</p>

<h2>What AI is actually good at in a sheet</h2>
<p>Before picking a method, it helps to know which jobs are worth handing over. AI does well when the rule is easy to say but hard to write as a formula:</p>
<ul>
  <li><b>Sorting</b> text into categories: support tickets, reviews, leads, survey answers.</li>
  <li><b>Pulling out</b> one detail from messy text: a company name from a signature, an order number from a message.</li>
  <li><b>Rewriting</b>: translations, summaries, plain-English versions of jargon.</li>
  <li><b>Writing</b> first drafts at scale: product descriptions, subject lines, replies.</li>
</ul>
<p>It is the wrong tool for arithmetic and lookups. If <code>SUM</code>, <code>XLOOKUP</code> or a pivot table can do it, use them: they are exact, instant and free.</p>

<p class="way">The manual way</p>
<h2>Copy, paste into a chatbot, paste back</h2>
<p>The method everyone tries first:</p>
<ol>
  <li>Select a column and copy it.</li>
  <li>Paste it into a chat window with an instruction like <q>categorize each line as Billing, Bug or Feature request</q>.</li>
  <li>Copy the answer and paste it back next to the original column.</li>
</ol>
<p>For a one-off with a few dozen rows this is fine. The trouble starts as the list grows. Long pastes get cut off or summarised, the answer comes back with a row missing and everything below it shifts by one, and blank cells quietly disappear. You end up checking alignment line by line, which is the work you were trying to avoid. And next week, when 200 new rows arrive, you do it all again.</p>

<h3>Writing your own script</h3>
<p>The next step up is an Apps Script custom function that calls an AI API. It is a real option if you code: open <b>Extensions › Apps Script</b>, write a function that sends the cell to a model and returns the reply, and call it from a cell. In practice you also have to store an API key safely, handle errors and rate limits, and deal with recalculation. Custom functions can run again when their inputs change or the sheet recalculates, and every rerun is another paid request unless you build your own cache.</p>

<p class="way tessel">The Tessel way</p>
<h2>AI as a formula</h2>
<p>Tessel is a Google Sheets add-on that gives you AI functions you type like any other formula. Each row gets its own answer, in its own cell, so nothing can drift out of line.</p>
<ol>
  <li>Install Tessel from the Google Workspace Marketplace. It appears under <b>Extensions › Tessel</b>.</li>
  <li>Click an empty cell next to your data and type a formula:</li>
</ol>
<pre><code>=TESSEL_CLASSIFY(B2, "Billing, Bug, Feature request")</code></pre>
<ol start="3">
  <li>Press Enter, then drag the fill handle (the small square at the cell's bottom-right corner) down the column, or double-click it to fill to the end of your data.</li>
</ol>
<p>That is the whole workflow. There are eight functions, each for one kind of job:</p>
<div class="table-scroll"><table class="data">
  <thead><tr><th>Function</th><th>What it does</th></tr></thead>
  <tbody>
    <tr><td><a href="{R}functions/tessel.html">TESSEL</a></td><td>Any free-form instruction, with cells as context</td></tr>
    <tr><td><a href="{R}functions/tessel-extract.html">TESSEL_EXTRACT</a></td><td>Pulls one detail out of text</td></tr>
    <tr><td><a href="{R}functions/tessel-classify.html">TESSEL_CLASSIFY</a></td><td>Returns exactly one of your categories</td></tr>
    <tr><td><a href="{R}functions/tessel-translate.html">TESSEL_TRANSLATE</a></td><td>Translates into the language you name</td></tr>
    <tr><td><a href="{R}functions/tessel-summarize.html">TESSEL_SUMMARIZE</a></td><td>Shortens text, with an optional word limit</td></tr>
    <tr><td><a href="{R}functions/tessel-list.html">TESSEL_LIST</a></td><td>Spills a list down a column</td></tr>
    <tr><td><a href="{R}functions/tessel-table.html">TESSEL_TABLE</a></td><td>Spills a table with a header row</td></tr>
    <tr><td><a href="{R}functions/tessel-formula.html">TESSEL_FORMULA</a></td><td>Writes a Sheets formula from a description</td></tr>
  </tbody>
</table></div>

<h3>For big jobs, use Fill</h3>
<p>Formulas are perfect for a few hundred rows you want to keep live. For a one-time job across thousands of rows, open the sidebar with <b>Extensions › Tessel › Open</b> and use the <b>Fill</b> tab. Pick the target column, write an instruction that refers to other columns by letter or header name, such as <code>Write a one-line description of {{Product}} for {{Audience}}</code>, select the rows and run it. Fill writes plain values rather than formulas, so nothing recalculates later. You can watch the progress and press Stop at any point.</p>

<h3>Recalculation never costs twice</h3>
<p>When a formula recalculates and the request is the same, in the same sheet, within 30 days, Tessel serves the earlier answer from its cache and it costs nothing. When you are happy with a column, <b>Extensions › Tessel › Turn AI formulas into values</b> freezes the results as plain text so they never run again.</p>

<h2>How to get good results</h2>
<p>A prompt in a cell works best when it reads like an instruction to a careful assistant:</p>
<ul>
  <li><b>Name the format.</b> <q>One sentence</q>, <q>under 20 words</q>, <q>date as YYYY-MM-DD</q>. Vague prompts give uneven columns.</li>
  <li><b>Use the more specific function.</b> If you want a category, <code>TESSEL_CLASSIFY</code> guarantees one of your labels. A free-form prompt might add commentary.</li>
  <li><b>Keep the instruction in a cell.</b> Put it in <code>B1</code> and write <code>=TESSEL($B$1, A2)</code>. Improve the wording once and every row follows.</li>
  <li><b>Check a sample first.</b> Run ten rows, read them, adjust the prompt, then fill the rest.</li>
</ul>

<h2>What it costs</h2>
<p>One AI call is one cell or one Fill row, and cached repeats are free. The Free plan includes 100 calls a month, plus unlimited calls if you add your own Gemini or OpenAI API key. Pro is $12 a month (or $96 a year) for 5,000 calls a month, and a one-time pack of 3,000 calls costs $19 and never expires. There are no pop-ups: your usage sits quietly at the bottom of the sidebar. See <a href="{R}pricing.html">pricing</a> for the details.</p>

<h2>Where to go next</h2>
<p>Pick the job you do most often and try it on a real column. If it is tagging, read <a href="{R}guides/how-to-categorize-data-in-google-sheets-with-ai.html">how to categorize data with AI</a>. If it is cleaning up contact lists, start with <a href="{R}guides/how-to-extract-emails-and-names-in-google-sheets.html">extracting emails and names</a>.</p>
""",
  ["tessel", "tessel-classify", "tessel-extract"],
)


guide(
  "how-to-categorize-data-in-google-sheets-with-ai",
  "How to categorize data in Google Sheets with AI",
  "How to categorize data in Google Sheets with AI",
  "Categorize support tickets, reviews or leads in Google Sheets. Compare keyword formulas with IFS and REGEXMATCH to an AI formula that returns exactly one label.",
  "Tagging rows by hand is slow and keyword rules miss half the cases. Here is how to sort any text column into clean categories you can count, filter and pivot.",
  """
<p>Categories turn a wall of text into something you can measure. Once every support ticket says Billing, Bug or Feature request, you can count them, chart the week and route them to the right person. The hard part is getting the label onto each row. This guide covers the two classic approaches and then the AI approach, with a worked example you can copy.</p>

<h2>The example</h2>
<p>Say column B holds support messages exported from your help desk, and you want column C to say which kind of request each one is:</p>
<div class="table-scroll"><table class="data">
  <thead><tr><th class="rn"></th><th><span class="col">B</span>Message</th><th><span class="col">C</span>Category</th></tr></thead>
  <tbody>
    <tr><td class="rn">2</td><td>I was charged twice this month</td><td>Billing</td></tr>
    <tr><td class="rn">3</td><td>Export does nothing when I click it on Safari</td><td>Bug</td></tr>
    <tr><td class="rn">4</td><td>Could you add a dark mode?</td><td>Feature request</td></tr>
    <tr><td class="rn">5</td><td>Why did my card get declined at renewal?</td><td>Billing</td></tr>
  </tbody>
</table></div>

<p class="way">The manual way, part one</p>
<h2>Tag by hand with a dropdown</h2>
<p>For a small list, a dropdown keeps labels consistent:</p>
<ol>
  <li>Select column C.</li>
  <li>Open <b>Data › Data validation</b> and add a rule with the criteria <b>Dropdown</b>.</li>
  <li>Enter your labels: Billing, Bug, Feature request, Other.</li>
  <li>Read each message and pick a label.</li>
</ol>
<p>The dropdown stops typos like <q>Biling</q> from splitting your counts, which matters more than people expect. The cost is your time: at a few seconds per row, a thousand rows is most of an afternoon, every time a new export comes in.</p>

<p class="way">The manual way, part two</p>
<h2>Keyword rules with IFS and REGEXMATCH</h2>
<p>The next idea is to write rules. If the message mentions <q>charge</q>, <q>invoice</q> or <q>refund</q>, call it Billing, and so on:</p>
<pre><code>=IFS(
  REGEXMATCH(LOWER(B2), "charge|invoice|refund|card|billing"), "Billing",
  REGEXMATCH(LOWER(B2), "error|crash|broken|does nothing|bug"), "Bug",
  REGEXMATCH(LOWER(B2), "could you add|would love|feature|wish"), "Feature request",
  TRUE, "Other"
)</code></pre>
<p>This is fast, free and fully predictable, and for very regular text (system emails, form submissions with fixed options) it is the right answer. For text that people write, it breaks in familiar ways:</p>
<ul>
  <li><q>Why did my card get declined?</q> works, but <q>I can't pay, the checkout keeps spinning</q> is a Bug about Billing and matches neither rule.</li>
  <li>The order of the rules decides ties, so <q>refund for the broken export</q> becomes Billing even if your team would call it a Bug.</li>
  <li>Every new phrasing means another keyword, and the formula grows until nobody wants to touch it.</li>
</ul>

<p class="way tessel">The Tessel way</p>
<h2>Classify with one formula</h2>
<p>With the Tessel add-on installed, click C2 and type:</p>
<pre><code>=TESSEL_CLASSIFY(B2, "Billing, Bug, Feature request, Other")</code></pre>
<p>Fill it down the column. <a href="{R}functions/tessel-classify.html">TESSEL_CLASSIFY</a> reads the meaning of each message rather than matching words, and it always returns exactly one of the labels you gave it. That guarantee is what makes the column useful: no commentary, no new labels invented on the fly, nothing that breaks a count.</p>

<h3>Keep the labels in a range</h3>
<p>For more than five or six categories, put them in cells, say <code>F2:F9</code>, and point the formula at the range:</p>
<pre><code>=TESSEL_CLASSIFY(B2, $F$2:$F$9)</code></pre>
<p>The dollar signs lock the range so it does not shift as you fill down. To change a label, edit the cell; results that run after the change use the new list.</p>

<h3>Count and chart the result</h3>
<p>Because every row holds one of your labels, the usual tools just work:</p>
<pre><code>=COUNTIF(C:C, "Billing")
=QUERY(B2:C, "select C, count(B) where C is not null group by C order by count(B) desc", 0)</code></pre>
<p>Or select the data and use <b>Insert › Pivot table</b> with Category as the rows and a count of Message as the values.</p>

<h2>Designing categories that work</h2>
<p>Most accuracy problems are really category problems. A few rules of thumb:</p>
<ul>
  <li><b>Make them mutually exclusive.</b> <q>Bug</q> and <q>Problem</q> overlap; <q>Bug</q> and <q>Billing</q> do not. If you struggle to decide between two labels yourself, the model will too.</li>
  <li><b>Always include an exit.</b> An <q>Other</q> label gives odd rows an honest place to land instead of being forced into the nearest fit. Review that bucket now and then; it tells you which category is missing.</li>
  <li><b>Use your team's words.</b> If the help desk calls it <q>Account access</q>, use that, not <q>Login issues</q>, so the labels map straight onto how you route work.</li>
  <li><b>Split two questions into two columns.</b> Topic and sentiment are different questions. Classify topic in C and <code>"Positive, Neutral, Negative"</code> in D rather than inventing combined labels.</li>
</ul>

<h2>Check before you trust</h2>
<p>Run the formula on 20 rows first and read them. If two labels are being confused, tighten their names or add a clearer one. Once the sample looks right, fill the rest. For exports in the thousands, the <b>Fill</b> tab in the sidebar (<b>Extensions › Tessel › Open</b>) runs the same instruction on the rows you select and writes plain values, with a progress bar and a Stop button.</p>

<h2>Keep results stable</h2>
<p>Repeating the same request in the same sheet within 30 days is served from Tessel's cache and costs nothing, so recalculation never charges you twice. When a batch is done, <b>Extensions › Tessel › Turn AI formulas into values</b> freezes the labels as plain text, which is also the right move before you share the sheet or archive the month.</p>

<h2>Which approach should you use?</h2>
<ul>
  <li><b>Under 50 rows, once:</b> a dropdown and ten minutes.</li>
  <li><b>Machine-generated text with fixed wording:</b> <code>IFS</code> with <code>REGEXMATCH</code>.</li>
  <li><b>Anything people wrote, or anything that repeats every week:</b> <code>TESSEL_CLASSIFY</code>.</li>
</ul>
<p>A good next step is pairing labels with a short summary of each message using <a href="{R}functions/tessel-summarize.html">TESSEL_SUMMARIZE</a>, which turns a raw export into a triage view you can read in a minute.</p>
""",
  ["tessel-classify", "tessel-summarize", "tessel-extract"],
)


guide(
  "how-to-extract-emails-and-names-in-google-sheets",
  "How to extract emails and names from text in Google Sheets",
  "How to extract emails and names from text in Google Sheets",
  "Extract email addresses, names and company names from messy text in Google Sheets with REGEXEXTRACT, SPLIT and an AI formula. Copyable examples for each.",
  "Contact details rarely arrive in neat columns. Here is how to pull emails, names and companies out of signatures, notes and pasted text, using built-in formulas first and AI for the rows they miss.",
  """
<p>Event sign-ups, CRM exports, pasted email threads: the information you need is in there, but buried in a sentence. The good news is that a lot of it can be extracted with built-in Sheets functions. The rest, the parts that need reading rather than pattern matching, is where AI earns its place. This guide covers both, and how to combine them so you only spend AI calls where they help.</p>

<p class="way">The manual way</p>
<h2>Email addresses with REGEXEXTRACT</h2>
<p>Email addresses follow a pattern, so a regular expression handles most of them. With the text in A2:</p>
<pre><code>=REGEXEXTRACT(A2, "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}")</code></pre>
<p><code>REGEXEXTRACT</code> returns the first match. If a cell has no address, it shows an error, so wrap it to keep the column clean:</p>
<pre><code>=IFERROR(REGEXEXTRACT(A2, "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}"), "")</code></pre>
<p>Then tidy the results: <code>=LOWER(TRIM(B2))</code> normalises case and spacing, and <code>=UNIQUE(B2:B)</code> gives you a de-duplicated list. For a column of ordinary text with ordinary addresses, this is the best tool: exact, instant and free. Use it.</p>

<h3>Where the pattern breaks</h3>
<p>Patterns only find what looks exactly like the pattern. They miss:</p>
<ul>
  <li>Addresses people disguise: <q>tom (at) baylabs dot co</q>.</li>
  <li>Addresses split across a line break or with stray spaces.</li>
  <li>Cases where there are two addresses and you want a specific one, such as <q>the customer's, not the assistant's</q>.</li>
</ul>

<h2>Names with SPLIT, LEFT and FIND</h2>
<p>When a column holds clean full names like <q>Dana Ruiz</q>, splitting is easy:</p>
<pre><code>=LEFT(A2, FIND(" ", A2) - 1)          first name
=MID(A2, FIND(" ", A2) + 1, 100)      everything after the first space
=SPLIT(A2, " ")                       each word in its own column</code></pre>
<p>These work until the data stops being clean: middle names, <q>Dr.</q> prefixes, <q>Ruiz, Dana</q>, or a name sitting inside a sentence such as <q>Spoke with Priya from finance</q>. At that point you are writing exceptions, not formulas.</p>

<h2>Company names</h2>
<p>There is no good pattern for a company name. In <q>Dana Ruiz | Head of Ops, Northwind Traders | +1 555 0100</q> the company is the third chunk; in <q>Best, Sam (Fernhill Studio, Portland)</q> it is inside brackets before the city. Telling a company from a job title or a city is a reading job, not a matching job.</p>

<p class="way tessel">The Tessel way</p>
<h2>Extract by describing what you want</h2>
<p><a href="{R}functions/tessel-extract.html">TESSEL_EXTRACT</a> takes the text and a plain-English description of the detail you want:</p>
<pre><code>=TESSEL_EXTRACT(A2, "company name")
=TESSEL_EXTRACT(A2, "the person's full name")
=TESSEL_EXTRACT(A2, "email address, or blank if there is none")</code></pre>
<p>Fill each formula down its own column. Here is what that looks like on messy input:</p>
<div class="table-scroll"><table class="data">
  <thead><tr><th><span class="col">A</span>Text</th><th><span class="col">B</span>Name</th><th><span class="col">C</span>Company</th><th><span class="col">D</span>Email</th></tr></thead>
  <tbody>
    <tr><td>Dana Ruiz | Head of Ops, Northwind Traders | dana@northwind.example</td><td>Dana Ruiz</td><td>Northwind Traders</td><td>dana@northwind.example</td></tr>
    <tr><td>Best, Sam (Fernhill Studio, Portland). Reach me at sam (at) fernhill.example</td><td>Sam</td><td>Fernhill Studio</td><td>sam@fernhill.example</td></tr>
    <tr><td>Walked by the booth, no card left</td><td></td><td></td><td></td></tr>
  </tbody>
</table></div>
<p>Three details make extraction reliable:</p>
<ul>
  <li><b>One detail per column.</b> Asking for <q>name and email</q> in one cell gives you something you have to split again.</li>
  <li><b>Say the format.</b> <q>first name only</q>, <q>digits only</q>, <q>date as YYYY-MM-DD</q>.</li>
  <li><b>Give it permission to find nothing.</b> <q>or blank if there is none</q> stops it from filling empty rows with a guess.</li>
</ul>

<h2>The best of both: regex first, AI for the rest</h2>
<p>You do not need AI for rows that a pattern already handles. A practical workflow for a big list:</p>
<ol>
  <li>Run the <code>IFERROR(REGEXEXTRACT(...), "")</code> formula on the whole column. Most rows fill instantly.</li>
  <li>Create a filter (<b>Data › Create a filter</b>) and show only the rows where that column is blank.</li>
  <li>Select those rows, open <b>Extensions › Tessel › Open</b>, and in the <b>Fill</b> tab write an instruction such as <code>Extract the email address from {{A}}, or leave blank if there is none</code>. Fill runs only on the rows you selected and writes plain values.</li>
</ol>
<p>Each Fill row counts as one AI call, so this keeps usage down to the rows that needed reading, not the ones a formula could handle.</p>

<h2>Cleaning up afterwards</h2>
<ul>
  <li><b>Normalise:</b> <code>=LOWER(TRIM(D2))</code> for emails, <code>=PROPER(B2)</code> for names typed in capitals.</li>
  <li><b>De-duplicate:</b> <b>Data › Data cleanup › Remove duplicates</b>, or <code>=UNIQUE()</code> into a new tab.</li>
  <li><b>Validate:</b> <code>=ISEMAIL(D2)</code> flags anything that is not shaped like an address.</li>
  <li><b>Freeze:</b> when you are done, <b>Extensions › Tessel › Turn AI formulas into values</b> keeps the results as plain text.</li>
</ul>

<h2>A note on personal data</h2>
<p>Contact lists contain other people's details, so only process data you are allowed to use. With Tessel, the cell text sent to the AI is used only to answer the request, and repeat requests are served from a 30-day cache that stores a hash of the request and the answer. The <a href="{R}privacy.html">privacy page</a> explains exactly what is kept.</p>
""",
  ["tessel-extract", "tessel-classify", "tessel"],
)


guide(
  "how-to-translate-a-column-in-google-sheets",
  "How to translate a column in Google Sheets (GOOGLETRANSLATE vs AI)",
  "How to translate a column in Google Sheets",
  "Translate a whole column in Google Sheets with GOOGLETRANSLATE or an AI formula. When each one fits, how to translate into several languages at once, and how to review.",
  "Google Sheets can already translate a cell. Here is how to use the built-in function well, where it falls short, and how to translate with tone, terminology and regional variants when that matters.",
  """
<p>Translating a product catalogue, a set of support macros or survey answers is a classic spreadsheet job: the same small task, repeated down a column. Sheets has a built-in function for it, and for many jobs it is all you need. This guide shows how to use it, then how to handle the cases where you need more control over the result.</p>

<p class="way">The manual way</p>
<h2>GOOGLETRANSLATE</h2>
<p>The built-in function takes the text, the source language and the target language as language codes:</p>
<pre><code>=GOOGLETRANSLATE(A2, "en", "es")
=GOOGLETRANSLATE(A2, "auto", "de")</code></pre>
<p><code>"auto"</code> detects the source language, which helps when a column mixes languages. Fill the formula down and the column is translated. It is free and quick, and for short, literal text such as product attributes or menu labels it is often good enough.</p>

<h3>Several languages at once</h3>
<p>Put language codes across row 1 (<code>es</code>, <code>de</code>, <code>fr</code>) and use mixed references so one formula fills the whole grid:</p>
<pre><code>=GOOGLETRANSLATE($A2, "en", B$1)</code></pre>
<p>The <code>$A</code> keeps the source column fixed as you fill right; <code>B$1</code> keeps the language row fixed as you fill down.</p>

<h3>Where it falls short</h3>
<ul>
  <li><b>No instructions.</b> You cannot ask for formal or informal address, a friendly tone or a length limit.</li>
  <li><b>No glossary.</b> Brand names and product terms sometimes get translated when they should stay as they are.</li>
  <li><b>Language codes, not variants.</b> Getting Brazilian rather than European Portuguese, or a specific regional spelling, is not something you can describe.</li>
  <li><b>Literal phrasing.</b> Marketing lines and idioms often come out word for word.</li>
</ul>

<p class="way tessel">The Tessel way</p>
<h2>TESSEL_TRANSLATE</h2>
<p>With the Tessel add-on installed, <a href="{R}functions/tessel-translate.html">TESSEL_TRANSLATE</a> takes the text and a language named in plain words:</p>
<pre><code>=TESSEL_TRANSLATE(A2, "Spanish")
=TESSEL_TRANSLATE(A2, "Brazilian Portuguese")</code></pre>
<p>The same header-row trick works, with language names instead of codes:</p>
<pre><code>=TESSEL_TRANSLATE($A2, B$1)</code></pre>
<div class="table-scroll"><table class="data">
  <thead><tr><th class="rn"></th><th><span class="col">A</span>English</th><th><span class="col">B</span>French</th><th><span class="col">C</span>Japanese</th></tr></thead>
  <tbody>
    <tr><td class="rn">2</td><td>Free shipping over $50</td><td>Livraison gratuite dès 50 $</td><td>50ドル以上で送料無料</td></tr>
    <tr><td class="rn">3</td><td>Back in stock</td><td>De retour en stock</td><td>再入荷しました</td></tr>
  </tbody>
</table></div>

<h3>When you need tone or terminology, give instructions</h3>
<p>For copy where voice matters, use the free-form <a href="{R}functions/tessel.html">TESSEL</a> function and spell out the rules:</p>
<pre><code>=TESSEL("Translate into informal Spanish (use tú). Keep the brand name Lumen in English. Keep it under 60 characters.", A2)</code></pre>
<p>Keep that instruction in a cell, for example <code>F1</code>, and reference it with <code>=TESSEL($F$1, A2)</code>. When the reviewer asks for a change, you edit one cell rather than every formula.</p>

<h3>A simple glossary</h3>
<p>If certain terms must always be translated a certain way, list them in the instruction: <q>Translate "plan" as "plan", never "abonnement". Translate "workspace" as "espace de travail".</q> A short list of the terms that matter most goes a long way.</p>

<h2>Translating thousands of rows</h2>
<p>For a one-time job across a large catalogue, the sidebar's <b>Fill</b> tab (<b>Extensions › Tessel › Open</b>) is usually better than a formula. Choose the target column, write an instruction like <code>Translate {{Title}} into German, keeping the brand name unchanged</code>, select the rows and run it. Fill writes plain values, shows progress and has a Stop button. On Pro, a single run handles up to 10,000 rows.</p>

<h2>Review before you publish</h2>
<p>Machine translation of any kind deserves a human check before customers see it:</p>
<ol>
  <li>Add a <b>Reviewed</b> checkbox column (<b>Insert › Checkbox</b>) next to each language.</li>
  <li>Ask a fluent colleague to read a sample, starting with the longest and most important rows.</li>
  <li>Fix the instruction rather than individual cells when you see a pattern, such as the wrong level of formality.</li>
  <li>When a language is approved, freeze it with <b>Extensions › Tessel › Turn AI formulas into values</b> so the reviewed text never changes.</li>
</ol>
<p>A useful sanity check is to translate back: <code>=TESSEL_TRANSLATE(B2, "English")</code> in a spare column often surfaces meaning that drifted.</p>

<h2>Cost</h2>
<p>Each translated cell is one AI call. Translating 300 product titles into three languages is 900 calls. Repeating the same request in the same sheet within 30 days is served from cache and is free, so reopening the sheet does not cost you again. The Free plan covers 100 calls a month, Pro covers 5,000, and a $19 pack of 3,000 calls never expires, which suits a one-off catalogue job. Details are on the <a href="{R}pricing.html">pricing page</a>.</p>

<h2>Which should you use?</h2>
<ul>
  <li><b>Short, literal labels:</b> <code>GOOGLETRANSLATE</code>.</li>
  <li><b>Customer-facing copy, regional variants or brand terms:</b> <code>TESSEL_TRANSLATE</code>, or <code>TESSEL</code> with your own rules.</li>
</ul>
""",
  ["tessel-translate", "tessel", "tessel-summarize"],
)


guide(
  "how-to-write-product-descriptions-in-bulk-in-google-sheets",
  "How to write product descriptions in bulk in Google Sheets",
  "How to write product descriptions in bulk in Google Sheets",
  "Write hundreds of product descriptions in Google Sheets from your product data: set up the sheet, write one instruction, run it on every row and check quality.",
  "If your catalogue already lives in a spreadsheet, so can its copy. Here is how to turn product attributes into readable descriptions for every row, in your brand's voice, without inventing features.",
  """
<p>Most stores keep their catalogue in a spreadsheet long before it reaches a website: names, materials, sizes, the one thing that makes each product different. Writing a description for each row is the slow part. This guide shows how to set up the sheet so the copy writes itself from data you already have, and how to keep quality high when you are producing hundreds of descriptions at once.</p>

<h2>Step 1: set up the columns</h2>
<p>Good descriptions come from good inputs. Give each fact its own column, with clear headers in row 1:</p>
<div class="table-scroll"><table class="data">
  <thead><tr><th><span class="col">A</span>Product</th><th><span class="col">B</span>Material</th><th><span class="col">C</span>Key feature</th><th><span class="col">D</span>For</th></tr></thead>
  <tbody>
    <tr><td>Linen sleep mask</td><td>Washed linen</td><td>Adjustable strap, blocks light fully</td><td>Light sleepers</td></tr>
    <tr><td>Ceramic pour-over set</td><td>Stoneware</td><td>Fits most mugs, dishwasher safe</td><td>Home coffee brewers</td></tr>
    <tr><td>Wool trail socks</td><td>Merino wool blend</td><td>Cushioned heel, dries quickly</td><td>Hikers</td></tr>
  </tbody>
</table></div>
<p>The more specific the key feature, the less generic the result. <q>Dries quickly</q> gives the writer something to work with; <q>high quality</q> does not.</p>

<p class="way">The manual way</p>
<h2>Templates with concatenation</h2>
<p>The formula approach is to stitch the columns into a sentence:</p>
<pre><code>=A2 & " made from " & LOWER(B2) & ". " & C2 & ". Made for " & LOWER(D2) & "."</code></pre>
<p>That gives you <q>Linen sleep mask made from washed linen. Adjustable strap, blocks light fully. Made for light sleepers.</q> It is consistent and free, and it is fine for internal feeds. But every description has the same rhythm, the grammar wobbles whenever a cell is phrased differently, and it reads like a spreadsheet. Writing each one by hand reads well but takes several minutes per product, which does not scale past a few dozen.</p>

<p class="way tessel">The Tessel way</p>
<h2>Step 2: write one instruction</h2>
<p>Put your instruction in a cell, say <code>G1</code>, so it is easy to refine:</p>
<blockquote>Write a 35-word product description using only the details given. Warm, plain tone. No exclamation marks, no superlatives like "best" or "ultimate". Mention who it is for.</blockquote>
<p>Then in E2, with the Tessel add-on installed:</p>
<pre><code>=TESSEL($G$1, A2, B2, C2, D2)</code></pre>
<p>The first argument is the instruction; the rest are the cells it should use. The <code>$G$1</code> reference stays fixed as you fill down. For the sleep mask, you get something like:</p>
<blockquote>Made from soft washed linen, this sleep mask blocks light completely and stays put with an adjustable strap. A simple, comfortable way for light sleepers to get a darker room and a longer night.</blockquote>

<h2>Step 3: test on ten rows, then refine</h2>
<p>Fill the formula into ten rows and read them as a customer would. Common fixes go into the instruction, not the cells:</p>
<ul>
  <li><b>Too long or uneven:</b> give an exact word count.</li>
  <li><b>Repetitive openings:</b> add <q>Vary the first word; don't start with the product name.</q></li>
  <li><b>Off-brand words:</b> list the words to avoid.</li>
  <li><b>Made-up claims:</b> keep <q>using only the details given</q> and make sure your columns hold the facts you want mentioned.</li>
</ul>

<h2>Step 4: run the whole catalogue with Fill</h2>
<p>Formulas are handy while you are tuning. For the full run, the sidebar's <b>Fill</b> tab is better. Open <b>Extensions › Tessel › Open</b>, choose column E as the target and write the instruction using header names:</p>
<pre><code>Write a 35-word description of {{Product}}, made from {{Material}}. Key feature: {{Key feature}}. It is for {{For}}. Use only these details. Warm, plain tone, no exclamation marks.</code></pre>
<p>Select the rows and run. Fill writes plain values, so the descriptions never recalculate or change on their own, and nothing is used up after the run. A progress bar shows how far it has got, and Stop is always there. Pro handles up to 10,000 rows in a single run.</p>

<h2>Step 5: check quality at scale</h2>
<p>You cannot read a thousand descriptions closely, but you can let the sheet flag the ones worth reading:</p>
<ul>
  <li><b>Length:</b> <code>=LEN(E2)</code> or a word count with <code>=COUNTA(SPLIT(E2, " "))</code>, then sort to find outliers.</li>
  <li><b>Banned words:</b> <code>=REGEXMATCH(LOWER(E2), "best|ultimate|revolutionary")</code> returns TRUE where a description slipped.</li>
  <li><b>Spot-check facts:</b> read a random sample against the source columns. A <b>Checked</b> checkbox column keeps track.</li>
</ul>

<h2>Step 6: reuse the copy</h2>
<p>Once the long descriptions are right, generate the other fields from them:</p>
<pre><code>=TESSEL("Write an SEO meta description under 155 characters", E2)
=TESSEL_SUMMARIZE(E2, 8)
=TESSEL_TRANSLATE(E2, "German")</code></pre>
<p>The summary makes a good short subtitle for category pages, and the translation gives you a head start on a new market. See <a href="{R}guides/how-to-translate-a-column-in-google-sheets.html">how to translate a column</a> for a review workflow.</p>

<h2>What it costs</h2>
<p>Each description is one AI call, whether it comes from a formula cell or a Fill row. A 500-product catalogue is 500 calls for the long descriptions, and the same again for each extra field you generate. Repeat requests in the same sheet within 30 days are free from the cache. The Free plan includes 100 calls a month, which is plenty for tuning your instruction; a one-time pack of 3,000 calls is $19 and never expires; Pro is $12 a month for 5,000 calls if you do this every week. The <a href="{R}pricing.html">pricing page</a> has the details.</p>

<h2>Before you publish</h2>
<p>Freeze the finished column with <b>Extensions › Tessel › Turn AI formulas into values</b> if you used formulas, so your approved copy stays exactly as it is. Then export or sync the sheet to your store as you normally would.</p>
""",
  ["tessel", "tessel-summarize", "tessel-translate"],
)


guide(
  "how-to-write-google-sheets-formulas-from-plain-english",
  "How to write Google Sheets formulas from plain English",
  "How to write Google Sheets formulas from plain English",
  "Turn plain-English questions into Google Sheets formulas: SUMIFS, COUNTIFS, XLOOKUP, FILTER and QUERY explained with examples, plus an AI formula writer.",
  "Most spreadsheet questions are easy to say and annoying to write. Here is a phrasebook from everyday questions to the formulas that answer them, and how to get a formula written for you when the phrasebook runs out.",
  """
<p>You know what you want: <q>total sales for the West region last month</q>. Turning that into <code>SUMIFS</code> with the arguments in the right order is the slow part. This guide gives you a translation table for the questions people ask most, explains the handful of functions that cover nearly all of them, and shows how to have Tessel write the formula when you are stuck.</p>

<p class="way">The manual way</p>
<h2>Learn the six functions that answer most questions</h2>
<p>A surprising share of everyday spreadsheet questions are answered by six functions. Learn their shape once and you will recognise them everywhere.</p>

<h3>SUMIFS and COUNTIFS: totals and counts with conditions</h3>
<pre><code>=SUMIFS(sum_range, criteria_range1, criterion1, [criteria_range2, criterion2, ...])
=COUNTIFS(criteria_range1, criterion1, [criteria_range2, criterion2, ...])</code></pre>
<p>Note that <code>SUMIFS</code> puts the range being added up first. Criteria can be text (<code>"West"</code>), comparisons (<code>"&gt;1000"</code>) or a cell (<code>F1</code>).</p>

<h3>XLOOKUP: find a value in another table</h3>
<pre><code>=XLOOKUP(search_key, lookup_range, result_range, [missing_value])</code></pre>
<p>It is easier to read than <code>VLOOKUP</code> because you point at the column to search and the column to return, rather than counting column numbers.</p>

<h3>FILTER: return the rows that match</h3>
<pre><code>=FILTER(range, condition1, [condition2, ...])</code></pre>
<p>Conditions are ranges compared to something, like <code>D2:D200="Open"</code>. Several conditions mean all must be true.</p>

<h3>UNIQUE and QUERY</h3>
<p><code>=UNIQUE(A2:A)</code> removes duplicates. <code>QUERY</code> runs a small SQL-like language over a range, which is handy for grouped summaries:</p>
<pre><code>=QUERY(A1:D, "select B, sum(D) where C = 'Paid' group by B", 1)</code></pre>

<h2>A phrasebook from questions to formulas</h2>
<p>Assume a sheet with Date in A, Region in B, Status in C and Amount in D, with headers in row 1.</p>
<div class="table-scroll"><table class="data">
  <thead><tr><th>You want</th><th>Formula</th></tr></thead>
  <tbody>
    <tr><td>Total amount for West</td><td><code>=SUMIFS(D:D, B:B, "West")</code></td></tr>
    <tr><td>Total for West where status is Paid</td><td><code>=SUMIFS(D:D, B:B, "West", C:C, "Paid")</code></td></tr>
    <tr><td>How many orders are over 1,000</td><td><code>=COUNTIFS(D:D, "&gt;1000")</code></td></tr>
    <tr><td>Orders since 1 March 2026</td><td><code>=COUNTIFS(A:A, "&gt;="&amp;DATE(2026,3,1))</code></td></tr>
    <tr><td>Average order for Paid</td><td><code>=AVERAGEIFS(D:D, C:C, "Paid")</code></td></tr>
    <tr><td>All Open rows</td><td><code>=FILTER(A2:D, C2:C="Open")</code></td></tr>
    <tr><td>List of regions, no repeats</td><td><code>=UNIQUE(B2:B)</code></td></tr>
    <tr><td>Days since the date in A2</td><td><code>=TODAY()-A2</code></td></tr>
  </tbody>
</table></div>
<p>Two habits prevent most errors. Keep ranges the same size inside one formula (<code>D2:D200</code> with <code>B2:B200</code>, not <code>B2:B300</code>), and put text criteria in double quotes.</p>

<h3>When the phrasebook isn't enough</h3>
<p>Real questions come with twists: the data is on another tab, dates are stored as text, blanks should count as zero, or the answer needs two functions nested together. That is when people search help pages, copy something close and adjust it until it works.</p>

<p class="way tessel">The Tessel way</p>
<h2>Describe it, get the formula</h2>
<p><a href="{R}functions/tessel-formula.html">TESSEL_FORMULA</a> takes a description and returns a Sheets formula as text:</p>
<pre><code>=TESSEL_FORMULA("Total of column D where column B is West and column C is Paid")</code></pre>
<p>returns</p>
<pre><code>=SUMIFS(D:D, B:B, "West", C:C, "Paid")</code></pre>
<p>The result is plain text on purpose. Nothing runs until you copy it into the cell where you want the answer, which gives you a moment to read it. A good pattern is to keep a small <q>formula helper</q> column: descriptions in A, <code>=TESSEL_FORMULA(A2)</code> in B, and you paste the ones you like into your real sheet.</p>

<h3>How to describe a formula well</h3>
<ul>
  <li><b>Name the ranges.</b> <q>Column D</q>, <q>A2:A500</q>, <q>the Orders tab, columns A to F</q>. Without them you get a formula with guessed references.</li>
  <li><b>State every condition.</b> <q>where status is Paid and the date is in 2026</q> is better than <q>paid orders this year</q>.</li>
  <li><b>Say what to do with edge cases.</b> <q>show blank instead of an error if there is no match</q> gets you an <code>IFERROR</code> or a missing value argument.</li>
  <li><b>Say where it will live.</b> <q>a formula for E2 that I will fill down</q> helps it choose between relative and absolute references.</li>
</ul>

<h3>Check the formula before you rely on it</h3>
<ol>
  <li>Paste it into the target cell.</li>
  <li>Test it on a case you can verify by eye, such as a filter view with the same conditions.</li>
  <li>Fill down and look at the first and last rows to make sure references moved as expected.</li>
</ol>

<h2>Understand a formula you inherited</h2>
<p>The reverse question comes up just as often: what does this formula do? <code>FORMULATEXT</code> returns a cell's formula as text, so you can ask for an explanation in the next column:</p>
<pre><code>=TESSEL("Explain what this Google Sheets formula does in one plain sentence", FORMULATEXT(B2))</code></pre>
<p>This is a quick way to document a sheet before you hand it over.</p>

<h2>Build the habit</h2>
<p>Every formula Tessel writes uses ordinary Sheets functions, so each one you paste is one you can write yourself next time. After a few weeks most people find they reach for the description less and the phrasebook more, which is the point. When you do need help, one formula request is one AI call, and the Free plan includes 100 a month.</p>
""",
  ["tessel-formula", "tessel-table", "tessel"],
)

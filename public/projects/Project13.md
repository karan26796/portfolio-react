<section>

### 🧩 The problem
#### NGOs run WhatsApp programmes for health workers, caregivers and teachers on Glific. A broken flow looked exactly like a working one.

Glific had grown one feature at a time, and its sidebar grouped things by what the system stores, not by what someone is trying to do.

- **Building a flow meant leaving Flows** — Interactive messages lived in Quick tools, AI assistants in the AI toolkit, variables in Manage.
- **"Flows" held four things that aren't flows** — Google Sheets, webhook logs, support tickets and certificates.
- **Problems showed up in three places, and nobody trusted any of them** — So people read chats to find out what broke.

I worked on the redesign end to end, from research to hand-off, with Glific's product manager, engineering team and co-founder.

</section>

<section>

### 🔍 Listening to the people who build on it
#### I interviewed four people who build programmes on Glific, chosen so their experience ran from six months to four years.

Newer builders struggled with the vocabulary and the layout. Long-time builders struggled with organising and scale.

#### What all four told me

<div class="cs-stats">
<div class="cs-stat"><span class="cs-stat__num">4/4</span><span class="cs-stat__label">found breakage by reading chats. Nothing in Glific told them.</span></div>
<div class="cs-stat"><span class="cs-stat__num">6 wks</span><span class="cs-stat__label">one builder spent tracing a single loop</span></div>
<div class="cs-stat"><span class="cs-stat__num">2/4</span><span class="cs-stat__label">asked for folders without being prompted. Nobody found tags useful.</span></div>
<div class="cs-stat"><span class="cs-stat__num">4/4</span><span class="cs-stat__label">left the flow to make an interactive message, then came back</span></div>
<div class="cs-stat"><span class="cs-stat__num">4/4</span><span class="cs-stat__label">checked whether it worked in BigQuery or a dashboard outside Glific</span></div>
<div class="cs-stat"><span class="cs-stat__num">0/4</span><span class="cs-stat__label">used Ask Glific as intended. They went to Discord or ChatGPT.</span></div>
</div>

<div class="cs-quotes cs-quotes--two">
<figure class="cs-quote"><p class="cs-quote__text">Because I built it, it's not very complicated for me… now I realize that it is slightly complicated.</p><figcaption class="cs-quote__by">On handing her flows to a colleague · 6 months on Glific</figcaption></figure>
<figure class="cs-quote"><p class="cs-quote__text">I was not sent any notification… I was manually keeping track of everything on all the chats and making sure that everything is going okay.</p><figcaption class="cs-quote__by">On finding what broke · 6 months on Glific</figcaption></figure>
<figure class="cs-quote"><p class="cs-quote__text">Currently we have 500 and 600 flows and it's very difficult to manage all these things.</p><figcaption class="cs-quote__by">On organising flows · 4 years on Glific</figcaption></figure>
<figure class="cs-quote"><p class="cs-quote__text">I take help of my data analyst, and then he goes to our cloud account, runs a BigQuery.</p><figcaption class="cs-quote__by">On checking results · 8 months on Glific</figcaption></figure>
</div>

</section>

<section>

#### 🔴 Where the research fell short
- **Everyone had a Glific contact** — All four interviewees had a person at Glific to call. An NGO building entirely on its own was never in the room.

</section>

<section>

### 📐 From findings to rules
#### I turned the findings into eight principles. A principle stayed only if it could reject a design someone proposed.

- **Show the failure, not the log** — It rejected a status column that only says live or draft.
- **Structure people choose, not structure we impose** — It rejected free-text tags as the main way to organise.
- **The flow is the workplace** — It rejected "configure this in settings".
- **AI proposes, a person disposes** — These flows talk to caregivers about their children's health, so nothing generated goes out without a person's click.

</section>

<section>

### 🧭 Navigation
#### Group things by what someone is trying to do.

The names took longest: Programmes became Projects, then Spaces, then Projects again, because "programme" didn't fit a folder called "Registration".

#### 🔴 What didn't work
- **A top bar** — Tried and reversed the same day.
- **AI assistants in the left menu** — They moved in and out of it four times in three days before the team settled where they belong.
- **Names that described the system** — "Ask Glific" became Glific AI, a different word from the AI bots NGOs build for their own users.

</section>

<div><html-animation src="/project-imgs/glific-redesign/phase-1-ia.html" caption="Before → after: the old sidebar becomes a left panel for where you work and a closed right strip for help, schedule and logs"></html-animation></div>

<section>

### 💬 Chats
#### Chats were the only place people found breakage, so the list leads with what's broken.

Five filter controls became three, and chats are grouped under the problem they share, most urgent first.

#### 🔴 What didn't work
- **Segmented status tabs** — Back to pills the same day.
- **The chat list as cards** — Tried, then put back.
- **Ask Glific in the chat header** — Removed. Help lives in the right strip, the same on every page.

</section>

<div><html-animation src="/project-imgs/glific-redesign/phase-2-chats.html" ratio="1260 / 700" caption="Before → after: the chat and contact list swap sides, and chats group under the problem they share"></html-animation></div>

<section>

### 🏠 Home
#### Glific had no Home page. The new one changed more than any other page, because it had to answer a different question for every stage of an organisation.

It started by leading with programmes. Then it became a first run inside one Glific AI conversation, then a checklist, then three views by stage.

#### 🔴 What didn't work
- **A "Complete setup" card** — Removed, because the steps in it weren't mandatory.
- **A "Since yesterday" brief** — Added and removed the same day.
- **"How it's going" first** — Numbers led the page, and problems sat below the fold.

The final Home puts problems first, under **Needs attention**, so the problems and four key numbers fit on a 13-inch laptop's first screen.

</section>

<section>

### 🔀 Flows
#### Tags had failed for everyone, and at 500–600 flows people scrolled to find things.

The first redesign stacked foldable Pinned, Projects and Flows sections on one page. The final design moves where a flow lives into a panel on the left (All flows, Needs attention, Pinned, Recent, Projects) and keeps one list of flows beside it.

</section>

<div><html-animation src="/project-imgs/glific-redesign/phase-3-flows/index.html" ratio="960 / 560" caption="The Flows page, from the old table, through the foldable sections, to a panel of where and one list"></html-animation></div>

<section>

### 🧱 The flow editor
#### Building a step meant a dialog of tabs over the canvas, and anything else you needed lived somewhere else.

#### 🔴 What didn't work
- **Picking from all 25 kinds of step** — A grouped list of every kind was too much to read. Now one step is one kind, and a send step chooses text, template or media first.
- **Hiding settings under "More settings"** — Reversed in review, so most of a flow reads at a glance and the rest is one click away.
- **Three ways to add a step** — Tried side by side for a day, then removed after review, leaving "Add next step" on the step itself.
- **A link for every language** — At 8–10 languages the row ate the canvas, so it became one button.

Now a step opens in a panel beside the canvas, problems show on the step itself, and steps that belong together sit in a named group.

</section>

<div><html-animation src="/project-imgs/glific-redesign/phase-4-editor.html" ratio="1260 / 700" caption="Before → after: the canvas restyles, the language links become one button, a click on a step opens its panel, then two steps move into a group"></html-animation></div>

<section>

### 🔁 Tested and iterated
#### Every review came back as numbered changes, and every change was built, parked or argued against in writing.

<div class="cs-stats">
<div class="cs-stat"><span class="cs-stat__num">10</span><span class="cs-stat__label">review rounds with Glific</span></div>
<div class="cs-stat"><span class="cs-stat__num">275</span><span class="cs-stat__label">numbered action items, October to December</span></div>
<div class="cs-stat"><span class="cs-stat__num">67/68</span><span class="cs-stat__label">points settled in the final review in December</span></div>
</div>

After a demo, the flow builder went out for a field audit. While I was away (13–27 Nov), the Glific team tested the prototype with NGO users: it came back as small changes, and the core journeys held. A hand-off audit closed with 25 top fixes and 7 open decisions.

</section>

<section>

### 💭 What I'd do next
- **Design the phone view** — A programme manager checks these screens on a phone, and that view doesn't exist yet.
- **Permissions** — Today every role can edit everything, which won't survive a real organisation.
- **Talk to an NGO with no Glific contact** — The one gap the research never closed.

</section>

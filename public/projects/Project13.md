<section>

### 🧩 The problem
#### NGOs run WhatsApp programmes for health workers, caregivers and teachers on Glific. A broken flow looked exactly like a working one.

Glific had grown one feature at a time, and its sidebar grouped things by what the system stores, not by what someone is trying to do. </br></br>

- **Building a flow meant leaving Flows** — Interactive messages lived in Quick tools, AI assistants in the AI toolkit, variables in Manage.
- **"Flows" held four things that aren't flows** — Google Sheets, webhook logs, support tickets and certificates.
- **Problems showed up in three places, and nobody trusted any of them** — So people read chats to find out what broke.

I worked on the redesign end to end, from research to hand-off, with Glific's product manager, engineering team and co-founder.

</section>

<div><html-animation src="/project-imgs/glific-redesign/phase-1-ia.html" caption="Before → after: the old sidebar becomes a left panel for where you work and a closed right strip for help, schedule and logs"></html-animation></div>

<section>

### 🔍 Listening to the people who build on it
#### I interviewed four people who build programmes on Glific, chosen so their experience ran from six months to four years.

One had run 6 flows for about 470 people. Another had run 500–600 flows across state programmes for four years. That spread mattered: newer builders struggled with the vocabulary and the layout, while long-time builders struggled with organising and scale. </br></br>

#### What all four told me
- **Nothing tells you a flow is wrong** — All four found breakage by reading chats. One spent a month and a half tracing a single loop.
- **Flows have no structure** — Nobody found tags useful, and two of four asked for folders without being prompted.
- **Building means leaving the flow** — All four left the flow to make an interactive message, then came back.
- **"Did it work?" is answered somewhere else** — All four used BigQuery or a dashboard outside Glific.
- **Help goes around the product** — None of the four used Ask Glific as intended. They went to Discord or ChatGPT.

</section>

> "Because I built it, it's not very complicated for me... now I realize that it is slightly complicated." --- A programme lead, in the middle of handing her flows to a colleague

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

The first rail had five items. The names took the longest: Programmes became Projects, then Spaces, then Projects again, because "programme" didn't fit a folder called "Registration". </br></br>

#### 🔴 What didn't work
- **A top bar** — Tried and reversed the same day.
- **AI assistants in the left menu** — They moved in and out of it four times in three days before the team settled where they belong.
- **Names that described the system** — "Ask Glific" became Glific AI, a different word from the AI bots NGOs build for their own users.

The final design keeps a left panel for where you work, and a closed strip on the right for Glific AI, the schedule, logs and help. Glific AI reads whichever page is open.

</section>

<section>

### 💬 Chats
#### Chats were the only place people found breakage, so the list leads with what's broken.

Five filter controls became three, and chats are grouped under the problem they share, most urgent first. </br></br>

#### 🔴 What didn't work
- **Segmented status tabs** — Back to pills the same day.
- **The chat list as cards** — Tried, then put back.
- **Ask Glific in the chat header** — Removed. Help lives in the right strip, the same on every page.

</section>

<div><html-animation src="/project-imgs/glific-redesign/phase-2-chats.html" ratio="1260 / 700" caption="Before → after: the chat and contact list swap sides, and chats group under the problem they share"></html-animation></div>

<section>

### 🏠 Home
#### Glific had no Home page. The new one changed more than any other page, because it had to answer a different question for every stage of an organisation.

It started by leading with programmes. Then it became a first run inside one Glific AI conversation, then a checklist, then three views by stage. </br></br>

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

A step opened in a Send Message dialog with Home, HSM Templates and Attachments tabs. Every language the account had ever enabled sat in a row of links across the canvas, and a broken step showed only as a small red dot. </br></br>

#### 🔴 What didn't work
- **Picking from all 25 kinds of step** — A grouped list of every kind was too much to read. Now one step is one kind, and a send step chooses text, template or media first.
- **Hiding settings under "More settings"** — Reversed in review, so most of a flow reads at a glance and the rest is one click away.
- **Three ways to add a step** — Tried side by side for a day, then removed after review, leaving "Add next step" on the step itself.
- **A link for every language** — At 8–10 languages the row ate the canvas, so it became one button.

The dialog became a panel beside the canvas, for the selected step only, with its languages as tabs. Problems show on the step itself and add up to a count beside Publish. Steps that belong together sit in a named group.

</section>

<div><html-animation src="/project-imgs/glific-redesign/phase-4-editor.html" ratio="1260 / 700" caption="Before → after: the canvas restyles, the language links become one button, a click on a step opens its panel, then two steps move into a group"></html-animation></div>

<section>

### 🔁 Tested and iterated
#### Every review came back as numbered changes, and every change was built, parked or argued against in writing.

- **Ten review rounds with Glific** — 275 numbered action items between October and December.
- **A demo to Glific** — Then the flow builder went out for a field audit.
- **A hand-off audit** — 25 top fixes and 7 open decisions, before handing over.
- **Testing with NGO users** — While I was away (13–27 Nov), the Glific team tested the prototype with their team and with NGO users. It came back as a list of small changes, and the core journeys held.
- **A final design review in December** — 67 of 68 points settled across Home, Projects and the Glific AI journeys.

</section>

<section>

### 💭 What I'd do next
- **Design the phone view** — A programme manager checks these screens on a phone, and that view doesn't exist yet.
- **Permissions** — Today every role can edit everything, which won't survive a real organisation.
- **Talk to an NGO with no Glific contact** — The one gap the research never closed.

</section>

<section>

### The problem
#### On the calls, admins kept describing the same workaround: to fix a date they'd set too early, they rebuilt the whole award program from scratch.

- **Lost deals:** Keka was losing enterprise deals because the suite was missing basic features.
- **Customer churn:** Users were leaving over feature promises that never shipped.
- **Low adoption:** The module wasn't a priority, and customer complaints spiked.

The Rewards module had launched as an MVP two years earlier and hadn't been touched since.

</section>

<section>

### Every step was a one-way door
#### The old flow locked something behind every step. Once an admin moved forward, there was no going back, so a single early mistake meant starting over.

<lock-flow title="Old award program flow" summary="By the end, 4 things were locked. One early mistake meant starting the program over.">
<flow-step stage="Pre launch" label="Add a panelist and an award category" icon="medal" gate="Required to launch"></flow-step>
<flow-step stage="Pre launch" label="Launch" icon="launch" locks="Award categories"></flow-step>
<flow-step stage="Post launch" label="Set nomination and winner dates" icon="calendar"></flow-step>
<flow-step stage="Post launch" label="Nominate people" icon="people"></flow-step>
<flow-step stage="Post launch" label="Wait for the nomination date" icon="wait" kind="wait" locks="Nominations|Dates"></flow-step>
<flow-step stage="Nominations locked in" label="Choose winners" icon="check"></flow-step>
<flow-step stage="Winner selection" label="Wait for the winner date" icon="wait" kind="wait"></flow-step>
<flow-step stage="Winner announcement" label="Announce winners" icon="trophy" locks="Certificates"></flow-step>
</lock-flow>

</section>

<section>

### It wasn't one admin
#### I sat in on real admins setting up programs. The same workarounds came up on call after call, and none of them had shown up in a ticket.

<div class="cs-stats">
<div class="cs-stat"><span class="cs-stat__num">6</span><span class="cs-stat__label">customer calls</span></div>
<div class="cs-stat"><span class="cs-stat__num">4</span><span class="cs-stat__label">sales calls</span></div>
<div class="cs-stat"><span class="cs-stat__num">4</span><span class="cs-stat__label">patterns no ticket had shown</span></div>
</div>

<div class="cs-findings">

- Admins **duplicated whole programs** just to change a locked date.
- At ~111 people **the CEO picked winners**. At 800+, **an approval chain did**.
- **The real decisions happened offline**, in leadership meetings the system couldn't take in.
- Admins **got lost after the first step**, with nothing to say what came next.

</div>

> Software has to fit how a team actually decides, offline conversations included. If it forces the team to work around it, it breaks at scale.

</section>

<section>

### No PM, so I ran it
#### Nobody owned the module, so I took it from raw calls to a spec engineering could build from, with AI tools doing the work in between.

<div class="cs-tiles">
<img src="/project-imgs/award program/analysis.webp" caption="NotebookLM clustered the call transcripts into recurring complaints."></img>
<img src="/project-imgs/award program/descript.webp" caption="A 1-minute Descript clip of customers won stakeholders over faster than a slide of quotes."></img>
<img src="/project-imgs/award program/roadmap.webp" caption="Every issue from the calls went into one sheet, sorted by category, to set priorities."></img>
<img src="/project-imgs/award program/PRD.webp" caption="The PRD and user stories went to engineering on ClickUp, with no PM in between."></img>
</div>

##### What we built, and what waited
With two sprints, the test was simple: does it stop a program from running? Everything that did went in. Everything that only made a running program nicer to manage waited.

<div class="cs-decision">
<div class="cs-decision__col cs-decision__col--built">
<span class="cs-decision__label">Built</span>
<span class="cs-decision__rule">Blocked a program from running</span>
<ul class="cs-decision__list">
<li>Edit programs after launch</li>
<li>Branded certificates</li>
<li>Ad-hoc rewards</li>
<li>Icon customization</li>
</ul>
</div>
<div class="cs-decision__col cs-decision__col--waited">
<span class="cs-decision__label">Waited</span>
<span class="cs-decision__rule">Made a running program nicer to manage</span>
<ul class="cs-decision__list">
<li>Reporting dashboards</li>
<li>Role-based visibility</li>
<li>Team size restrictions</li>
</ul>
</div>
</div>

</section>

<section>

### One button that knows the next step
#### The fix for the one-way doors: one button that follows the program's state, and its label always names the next step. Changing a primary button is usually risky in B2B. Here it isn't:

- **Only the label moves:** the position stays fixed, like a pull request's merge button.
- **Nothing is one-way:** every step can be undone, so following the button never traps anyone.
- **Admins stay in control:** they can override the suggested step, and a disabled button says what's missing.
- **No more dead ends:** there's always a next action, which removes the reason to duplicate programs.

</section>

<state-compare>
<state-step stage="Pre launch" action="Add award" before="/project-imgs/award program/Old-01.webp" after="/project-imgs/award program/New-01.webp" change="One Add award button replaces two empty panels and a disabled Launch." impact="Admins know where to start, instead of guessing which empty panel comes first."></state-step>
<state-step stage="Post launch" action="Edit dates" before="/project-imgs/award program/Old-04.webp" after="/project-imgs/award program/New-04.webp" change="Dates can change any time until winners are announced, and the dialog says so." impact="A date set too early no longer means rebuilding the whole program."></state-step>
<state-step stage="Nominations locked in" action="Close nominations" before="/project-imgs/award program/Old-05.webp" after="/project-imgs/award program/New-05.webp" change="A Close nominations button replaces the countdown to the closing date." impact="Admins close nominations when the team is ready, not when a date runs out."></state-step>
<state-step stage="Winner selection" action="Announce winners" before="/project-imgs/award program/Old-07.webp" after="/project-imgs/award program/New-07.webp" change="Announce winners is a real action, not a countdown to the selection date." impact="Winners picked offline, in leadership meetings, go live as soon as they're decided."></state-step>
<state-step stage="Winner announcement" before="/project-imgs/award program/Old-08.webp" change="Certificates carry the company's logo, signatures and theme, set before winners are announced." impact="Programs feel like the company's own, the reason some customers had abandoned them."></state-step>
</state-compare>

<section>

### Branding and spot rewards
#### The same calls turned up two smaller gaps, and each became a feature of its own.

##### Certificate branding
Customers abandoned programs they couldn't brand as their own.

<img src="/project-imgs/award program/certificate design.webp" caption="Logos, signatures and themes for each program, with a live preview."></img>

##### Spot rewards
Customers wanted to reward the moments in between, like hackathons or sports days.

<img src="/project-imgs/award program/ad-hoc rewards.webp" caption="Points given in bulk by department or location."></img>

</section>

<section>

### What changed
#### Admins can now fix a mistake where they made it, instead of starting over. It shipped in two sprints.

<div class="cs-stats">
<div class="cs-stat"><span class="cs-stat__num">10+</span><span class="cs-stat__label">restrictions removed from the core workflow</span></div>
<div class="cs-stat"><span class="cs-stat__num">20+</span><span class="cs-stat__label">customers unblocked</span></div>
<div class="cs-stat"><span class="cs-stat__num">2</span><span class="cs-stat__label">sprints to ship, with no PM on the project</span></div>
</div>

</section>

<section>

### What I'd do differently
#### Two things I'd change next time.

- **Measure a baseline first:** I had ticket counts and call notes, but no funnel showing where admins dropped off. With one, the before and after would be measured rather than told.
- **Design for new customers too:** winning new customers became the main goal partway through, but most fixes served people who already knew the product.

Next, Phase 2 is designed and waiting for development: approval chains, nomination questionnaires, and a column view for reviewing large programs.

</section>

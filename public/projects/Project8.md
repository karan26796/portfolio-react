<section>

### The Why
#### The Rewards module was launched as an MVP 2 years ago and hadn't been updated since, causing business friction.

- **Lost Deals:** Keka was losing enterprise deals because the suite was missing basic features.
- **Customer Churn:** Users were leaving due to unfulfilled feature promises.
- **Low Adoption:** The module wasn't prioritized, leading to a spike in customer complaints.

</section>

<section>

### The Old Program
Every step of the old award program locked something behind it. Once an admin moved forward, there was no going back.

</section>

<video src="/project-imgs/award program/old version.mp4" caption="The old award program, end to end."></video>

<section>

<div class="restriction-flow">
    <div class="flow-head">
        <span class="flow-title">Old award program flow</span>
        <div class="flow-legend"><span class="legend-step">Step</span><span class="legend-wait">Forced wait</span><span class="legend-lock">Locked</span></div>
    </div>
    <div class="flow-rows">
        <div class="flow-row">
            <div class="flow-step"><span class="flow-icon">🏅</span><span>Add at least one panelist and award category</span></div>
            <div class="flow-locks"><span class="flow-lock">Can't launch before this</span></div>
        </div>
        <div class="flow-row">
            <div class="flow-step"><span class="flow-icon">🚀</span><span>Launch</span></div>
            <div class="flow-locks"><span class="flow-lock">Can't add or edit award categories after this</span></div>
        </div>
        <div class="flow-row">
            <div class="flow-step"><span class="flow-icon">📅</span><span>Add nomination and winner selection end dates</span></div>
        </div>
        <div class="flow-row">
            <div class="flow-step"><span class="flow-icon">👥</span><span>Nominate people</span></div>
        </div>
        <div class="flow-row">
            <div class="flow-step is-wait"><span class="flow-icon">⏳</span><span>Wait for the nomination date to close nominations</span></div>
            <div class="flow-locks"><span class="flow-lock">Can't nominate more people after this</span><span class="flow-lock">Can't change dates after this</span></div>
        </div>
        <div class="flow-row">
            <div class="flow-step"><span class="flow-icon">✅</span><span>Choose winners</span></div>
        </div>
        <div class="flow-row">
            <div class="flow-step is-wait"><span class="flow-icon">⏳</span><span>Wait for the winner selection date to announce winners</span></div>
        </div>
        <div class="flow-row">
            <div class="flow-step"><span class="flow-icon">🏆</span><span>Announce winners</span></div>
            <div class="flow-locks"><span class="flow-lock">Can't customize certificates for winners</span></div>
        </div>
    </div>
</div>

</section>

<section>

### Customer Interviews
Ran 6 customer calls and 4 sales calls myself to hear the friction firsthand, instead of working off secondhand requirements.

**The goal:** watch admins set up a real award program (part usability test, part workflow discovery) and learn how awards actually run inside their company: who nominates, who approves, who picks winners.

**How I picked who to talk to:** I pulled module usage from engineering, then asked customer success to set up calls across four dimensions, so that one type of company didn't dominate the findings:

<div class="sample-table">
<table>
    <thead>
        <tr><th>Customer</th><th>Industry</th><th>Employees</th><th>Using the module for</th><th>Programs created</th></tr>
    </thead>
    <tbody>
        <tr><td>C1</td><td>IT services</td><td>~111</td><td>TBD</td><td>TBD</td></tr>
        <tr><td>C2</td><td>IT services</td><td>800+</td><td>TBD</td><td>TBD</td></tr>
        <tr><td>C3</td><td>IT services</td><td>TBD</td><td>TBD</td><td>TBD</td></tr>
        <tr><td>C4</td><td>Manufacturing</td><td>TBD</td><td>TBD</td><td>TBD</td></tr>
        <tr><td>C5</td><td>Blue-collar workforce</td><td>TBD</td><td>New, no programs yet</td><td>0</td></tr>
        <tr><td>C6</td><td>TBD</td><td>TBD</td><td>TBD</td><td>TBD</td></tr>
    </tbody>
</table>
</div>

Long-time users could tell me what broke over repeated use. New users gave me an honest first-time experience. Since we charge per employee, the employee count also stood in for revenue weight.

**What I asked:**

- Walk me through how your last award ceremony came together, offline included.
- Who decides who gets nominated, and who signs off on winners?
- Set up a program now. Talk me through where you'd get stuck.
- What do you do when something changes after a program has started?

</section>

<img src="/project-imgs/award program/user interview.webp" caption="Customer interviews: Gathering friction points directly from researchers and sales teams."></img>

<section>

### NotebookLM Analysis
Fed the raw call transcripts into NotebookLM to cluster recurring complaints and surface the patterns worth acting on.

</section>

<img src="/project-imgs/award program/analysis.webp" caption="NotebookLM Analysis: Clustering raw call transcripts to surface recurring pain points."></img>

<section>

### The Insights
Some of the problems were known before I made a single call. The calls confirmed those, but the bigger value was in what we hadn't seen.

#### What we already knew

<div class="insight-cards">
    <div class="insight-card"><span class="insight-emoji">➡️</span><span>The flow was linear, with no way back to an earlier step</span></div>
    <div class="insight-card"><span class="insight-emoji">📅</span><span>Dates locked at launch, and every step waited on a countdown</span></div>
    <div class="insight-card"><span class="insight-emoji">🧪</span><span>Even our QA had to get dates changed on the backend to test it</span></div>
</div>

#### What the calls revealed

<div class="insight-cards">
    <div class="insight-card"><span class="insight-emoji">🔁</span><span><strong>Admins were duplicating whole programs</strong> to get around the date lock, re-entering every award and nomination just to set a new date</span></div>
    <div class="insight-card"><span class="insight-emoji">🏢</span><span><strong>Company size changed the workflow.</strong> At ~111 employees, the CEO picked winners directly with no nominations. At 800+, nominations went through an approval chain.</span></div>
    <div class="insight-card"><span class="insight-emoji">🗣️</span><span><strong>The real decisions happened offline,</strong> in leadership meetings, and the system had no way to take them in</span></div>
    <div class="insight-card"><span class="insight-emoji">⏭️</span><span><strong>Admins got lost after the first step.</strong> Nothing told them what came next, so they waited or gave up.</span></div>
</div>

> Software has to fit how a team actually decides, offline conversations included. If it forces the team to work around it, it breaks at scale.

</section>

<section>

### Descript clips for stakeholder buy-in
Cut a 1-minute Descript snippet from client calls and shared it with stakeholders — hearing customers in their own words got buy-in faster than a slide of quotes.

</section>

<img src="/project-imgs/award program/descript.webp" caption="Customer interviews: Gathering friction points directly from researchers and sales teams."></img>

<section>

### Top Issues for Customers
I logged every issue from those calls into a spreadsheet, segregated by category, to turn scattered feedback into a prioritized list:

</section>

<img src="/project-imgs/award program/roadmap.webp" caption="Feedback Prioritization: Logging and categorizing customer friction into a clear roadmap."></img>

<section>

### PRD for the team on ClickUp
Documented product requirements and user stories on ClickUp for direct engineering handoff.

</section>

<img src="/project-imgs/award program/PRD.webp" caption="PRD on ClickUp: Defining specifications, scope, and acceptance criteria for engineering."></img>

<section>

### Feature Prioritization

<div class="decision-container">
    <div class="decision-column">
        <h4>✅ Picked</h4>
        <div class="tag-group">
            <span class="tag-parent" style="transform: rotate(0deg);"><span class="tag" style="color: #03ca81ff">Edit programs post-launch</span></span>
            <span class="tag-parent" style="transform: rotate(0deg);"><span class="tag" style="color: #03ca81ff">Branded certificates</span></span>
            <span class="tag-parent" style="transform: rotate(0deg);"><span class="tag" style="color: #03ca81ff">Ad-hoc rewards</span></span>
            <span class="tag-parent" style="transform: rotate(0deg);"><span class="tag" style="color: #03ca81ff">Icon customization</span></span>
        </div>
    </div>
    <div class="decision-column not-picked">
        <h4>❌ Not Picked</h4>
        <div class="tag-group">
            <span class="tag-parent" style="transform: rotate(0deg);"><span class="tag" style="color: #5f6368">Reporting dashboards</span></span>
            <span class="tag-parent" style="transform: rotate(0deg);"><span class="tag" style="color: #5f6368">Role-based visibility</span></span>
            <span class="tag-parent" style="transform: rotate(0deg);"><span class="tag" style="color: #5f6368">Team size restrictions</span></span>
        </div>
    </div>
</div>

</section>

<section>

### Part I: Removing System Restrictions
The old system was a "locked" linear path. If the admin went ahead, there was no way to undo or start over. They had to create a new program each time there was an impromptu change.

</section>

<section>

### One button that always knows the next step
The old page had one vague "Launch" button and nothing after it. I replaced it with a single primary action that follows the program's state. The button stays in the same place, but its label always names the next thing to do.

<div class="cta-flow">
    <div class="cta-step"><span class="cta-state">Draft</span><span class="cta-label">Add award</span></div>
    <div class="cta-step"><span class="cta-state">Awards set up</span><span class="cta-label">Open nominations</span></div>
    <div class="cta-step"><span class="cta-state">Nominations open</span><span class="cta-label">Close nominations</span></div>
    <div class="cta-step"><span class="cta-state">Winner selection</span><span class="cta-label">Announce winners</span></div>
    <div class="cta-step is-done"><span class="cta-state">Announced</span><span class="cta-label">Certificates sent</span></div>
</div>

**Why a changing primary CTA is safe here.** The usual concern in B2B is that changing a primary button surprises people. Here it doesn't, because:

- **Only the label moves.** The position stays fixed, and the label matches the program's status. It's the same pattern as a pull request's merge button or a ticket's status transition.
- **Nothing is one-way anymore.** Every step can be undone, so following the button never traps anyone.
- **Admins stay in control.** They can override the suggested step, and when the button is disabled, a tooltip says what's missing.
- **It removes the dead end.** Admins who stopped after one step now always see a next action, which also removes the reason to duplicate programs.

**How it was validated:** Keka's own HR team was the first to run real programs on it, across their scenarios. TBD: what changed after testing, and any external customer testing.

Drag the slider — or scroll — to compare the old vs. redesigned experience:

<div class="wipe-compare-wrapper">
    <wipe-compare before="/project-imgs/award program/Old-01.webp" after="/project-imgs/award program/New-01.webp" beforelabel="Old" afterlabel="New" beforecaption="Old: Too many options on the empty state" aftercaption="New: Only one action on the screen for the user to proceed"></wipe-compare>
</div>

<div class="wipe-compare-wrapper">
    <wipe-compare before="/project-imgs/award program/Old-02.webp" after="/project-imgs/award program/New-02.webp" beforelabel="Old" afterlabel="New" beforecaption="Old: Award category cards that were not actionable" aftercaption="New: A clean side panel for categories with details on right"></wipe-compare>
</div>

<div class="wipe-compare-wrapper">
    <wipe-compare before="/project-imgs/award program/Old-04.webp" after="/project-imgs/award program/New-04.webp" beforelabel="Old" afterlabel="New" beforecaption="Old: Dates entered once and locked in" aftercaption="New: A banner spells out that dates are editable anytime, until winners are announced"></wipe-compare>
</div>

<div class="wipe-compare-wrapper">
    <wipe-compare before="/project-imgs/award program/Old-05.webp" after="/project-imgs/award program/New-05.webp" beforelabel="Old" afterlabel="New" beforecaption="Old: Program can't move until the nominee closing date is crossed " aftercaption="New: A real &quot;Close nominations&quot; trigger, the moment it's needed"></wipe-compare>
</div>

<!-- <div class="wipe-compare-wrapper">
    <wipe-compare before="/project-imgs/award program/Old-06.webp" after="/project-imgs/award program/New-06.webp" beforelabel="Old" afterlabel="New" beforecaption="Old: Just a category list with a nominee count" aftercaption="New: A real nominee table, name by name"></wipe-compare>
</div> -->

<div class="wipe-compare-wrapper">
    <wipe-compare before="/project-imgs/award program/Old-07.webp" after="/project-imgs/award program/New-07.webp" beforelabel="Old" afterlabel="New" beforecaption="Old: Countdown-only for winner selection too" aftercaption="New: &quot;Announce winners&quot; — a real action, not a wait"></wipe-compare>
</div>

</section>

<section>

### Part II: Certificate Branding
Customers often abandoned the program because they couldn't add their own logos or signatures.

- **In-Program Editing:** Moved away from a centralized asset library that caused restrictive setup.
- **Live Preview:** Admins can now customize certificates for each specific program to match their brand identity.

</section>

<img src="/project-imgs/award program/certificate design.webp" caption="In-Program Certificate Branding: Customizing logos, signatures, and visual themes with live preview."></img>

<section>

### Part III: Ad-hoc Points (Spot Rewards V1)
Companies wanted to reward "the moments in between" like hackathons or sports days.

- **Non-Platform Events:** Created a way to give on-the-spot recognition for wins that don't happen inside the software.
- **Bulk Allocation:** Admins can now select specific employees by department or location to reward them instantly.

</section>

<img src="/project-imgs/award program/ad-hoc rewards.webp" caption="Ad-hoc Rewards: Instant spot points allocation for non-platform team achievements."></img>

<section>

### Impact

- **10+ Restrictions Removed:** Unblocking the core workflow for users.
- **20+ Customers Unblocked:** Directly addressing the churn and deal-loss issues.
- **Internal Agility:** Our QA Lead noted that testing is much faster now that backend intervention isn't required.

</section>

<section>

### What I'd do differently
- **Measure a baseline first.** I had ticket counts and call notes, but no funnel showing where admins dropped off during setup. With one, the before and after would be measured rather than told.
- **Design for new customers, not only existing ones.** Getting new customers became the main goal partway through, but most fixes were aimed at people who already knew the product. I'd also design the first-run experience, and add entry points from Social Wall so more people discover the module.
- **Bring engineering and a PM in from the first call.** The Descript clips made up for it, but having them hear customers live works better than a clip afterwards.
- **Test the new CTA outside Keka.** Our internal HR team was a strong first user, but it's still a single company.

</section>

<section>

### What's next: Phase 2
Phase 1 fixed the foundations. Phase 2 is designed and waiting for development. It goes after the needs we saw at larger companies:

- **Approval chains** for companies where nominations need sign-off
- **Nomination questionnaires**, so nominators back a nomination with structured reasons, not just a free-text note
- **A column view** (awards → nominees → details, like the Mac Finder) for reviewing large programs

</section>

<section style="max-width: 100%;">
<faq data='[{"question":"How was handoff and shipping managed without a PM?", "answer":"Once the designs were validated, I handed them off directly to engineering — no PM in the loop to broker scope or sequencing. It shipped across two sprints."}, {"question":"What were the key learnings from this project?", "answer":"<ul><li><strong>Users faced basic broken loop problems, but were overall happy with the product.</li><li><strong>Verbatims make the strongest case:</strong> Raw customer feedback is the fastest way to resolve a \"difference of opinion\" between design and engineering.</li><li><strong>Internal Impact is UX too:</strong> Improving the workflow for QA and support teams is a vital metric for success.</li><li><strong>No PM, No Problem:</strong> Tools like NotebookLM and Descript let me compress discovery and stakeholder alignment into work I could do solo, on the same timeline a PM-backed team would run.</li></ul>"}]'></faq>
</section>

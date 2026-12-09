import { Avatar, Bar, Collapse, Field, Icon, Meter, Stage, States, Stream, Text, Window, type Act } from '../kit'
import './keka.css'
import './copilot.css'

// The home page hero: Keka's HR copilot (the engagement-agent case study).
//
// Plan, written before the build:
//   Where: full width under the intro, 960 × 440, on the page's own ground.
//   Layout: wide hero, a Keka window inset top and sides, off the bottom
//     just under the copilot's composer.
//   Focal object: the copilot panel docked on the right of Team pulse.
//   Story (a flow in an app, plays once): an HRBP asks who might be
//     disengaged; the answer streams in; Sarah's row in the table turns
//     At risk as her card lands in the thread (the system's consequence
//     shown in two places); the HRBP books the 1:1 from the card, and the
//     row turns to 1:1 booked. Payoff holds; the still is the poster.
//   Left out: the rest of Keka's nav, filters, charts, the HRBP's history.
//
// Real strings: the question, the answer, Sarah's card and its action, the
// five names on the team, the nav. Everything else is filler.

const Q = 'Who on my team might be disengaged?'
const A =
  "Sarah Chen's pulse has dropped three weeks in a row, and she hasn't had a 1:1 since August. A conversation this week would help."
const WORDS = A.split(' ').length

type Status = 'ok' | 'risk' | 'booked'
type S = {
  draft: string
  focused: boolean
  sent: boolean
  phase: 'idle' | 'thinking' | 'answer'
  words: number
  card: boolean
  sarah: Status
  booked: boolean
}

const initial: S = { draft: '', focused: false, sent: false, phase: 'idle', words: 0, card: false, sarah: 'ok', booked: false }
const poster: S = { draft: '', focused: false, sent: true, phase: 'answer', words: WORDS, card: true, sarah: 'booked', booked: true }

const REST = { wide: { x: 300, y: 330 }, compact: { x: 250, y: 150 } }

async function script(a: Act<S>) {
  await a.wait(900)
  a.mark('ask')
  await a.click('composer')
  a.put({ focused: true })
  await a.wait(250)
  await a.type('draft', Q, { interval: 36 })
  await a.wait(300)
  await a.click('send')
  a.put({ sent: true, draft: '' })
  // Off the send button, so it doesn't sit over the answer while it streams
  a.move('rest')
  await a.wait(450)
  a.put({ phase: 'thinking' })
  await a.wait(1100)
  a.mark('stream')
  a.put({ phase: 'answer' })
  for (let i = 1; i <= WORDS; i++) {
    a.put({ words: i })
    await a.wait(38)
  }
  await a.wait(250)
  a.mark('card')
  a.put({ card: true })
  // The table hears about it a beat after the thread does
  await a.wait(350)
  a.put({ sarah: 'risk' })
  await a.wait(1100)
  a.mark('book')
  await a.click({ at: 'schedule', x: 0.86, y: 0.55 })
  a.put({ booked: true })
  await a.wait(400)
  a.put({ sarah: 'booked' })
  await a.wait(500)
  a.move('rest')
  await a.wait(2400)
}

const TEAM = [
  { name: 'Arjun Mehta', pulse: 0.82, last: '2 weeks ago' },
  { name: 'Sarah Chen', pulse: 0.34, last: '9 weeks ago' },
  { name: 'Priya Desai', pulse: 0.76, last: '1 week ago' },
  { name: 'Rahul Verma', pulse: 0.68, last: '3 weeks ago' },
  { name: 'Meera Iyer', pulse: 0.88, last: '5 days ago' },
  { name: 'Kabir Shah', pulse: 0.71, last: '2 weeks ago' },
]

const NAV = [
  { icon: 'home', label: 'Home' },
  { icon: 'mail', label: 'Inbox' },
  { icon: 'user', label: 'My team' },
  { icon: 'heart', label: 'Engage', active: true },
  { icon: 'calendar', label: 'Leave' },
  { icon: 'star', label: 'Awards' },
] as const

function StatusCell({ value }: { value: Status }) {
  return (
    <States
      value={value}
      align="start"
      className="kc-status"
      states={{
        ok: <span className="kc-quiet">On track</span>,
        risk: <span className="kc-pill" data-tone="risk">At risk</span>,
        booked: (
          <span className="kc-pill" data-tone="booked">
            <Icon name="calendar" size={12} /> 1:1 booked
          </span>
        ),
      }}
    />
  )
}

function Table({ sarah }: { sarah: Status }) {
  return (
    <div className="kc-table" data-crop>
      <div className="kc-tr kc-th">
        <span>Name and pulse</span>
        <span>Last 1:1</span>
        <span>Status</span>
      </div>
      {TEAM.map((p) => {
        const isSarah = p.name === 'Sarah Chen'
        return (
          <div key={p.name} className="kc-tr" data-flag={isSarah && sarah !== 'ok' ? sarah : undefined}>
            <span className="kc-person">
              <Avatar name={p.name} size={26} />
              <span className="kc-person-text">
                <Text className="kc-name">{p.name}</Text>
                <Meter value={p.pulse} className="kc-meter" tone={isSarah && sarah !== 'ok' ? 'warning' : undefined} />
              </span>
            </span>
            <Text className="kc-cell">{p.last}</Text>
            {isSarah ? <StatusCell value={sarah} /> : <span className="kc-quiet">On track</span>}
          </div>
        )
      })}
    </div>
  )
}

function Copilot({ s }: { s: S }) {
  return (
    <div className="kc-copilot">
      <div className="kc-co-head">
        <span className="kc-co-title">Copilot</span>
        <span className="kc-icon-btn" aria-hidden>
          <Icon name="plus" size={14} />
        </span>
      </div>
      <div className="kc-thread">
        <div className="kc-past">
          <Bar w={150} h={26} r={13} tone={1} className="kc-past-q" />
          <Bar w="88%" h={6} tone={2} />
          <Bar w="64%" h={6} tone={2} />
        </div>
        <Collapse open={s.sent} reveal="drop" from="below">
          <div className="kc-q">
            <Text>{Q}</Text>
          </div>
        </Collapse>
        <Collapse open={s.phase === 'thinking'}>
          <Text className="kc-thinking">Looking at pulse and 1:1s</Text>
        </Collapse>
        <Collapse open={s.phase === 'answer'}>
          <div className="kc-a">
            <Stream className="kc-stream" text={A} count={s.words} />
          </div>
        </Collapse>
        <Collapse open={s.card} reveal="drop">
          <div className="kc-card">
            <div className="kc-card-who">
              <Avatar name="Sarah Chen" size={32} />
              <span className="kc-card-text">
                <Text className="kc-card-name">Sarah Chen</Text>
                <Text className="kc-card-sub">Pulse down 32% since July</Text>
              </span>
            </div>
            <span className="kc-btn" data-target="schedule" data-cursor="pointer" data-on={s.booked || undefined}>
              <States
                value={s.booked ? 'done' : 'ask'}
                states={{
                  ask: 'Schedule 1:1',
                  done: (
                    <>
                      <Icon name="check" size={14} /> Booked, Thu 2:30 PM
                    </>
                  ),
                }}
              />
            </span>
          </div>
        </Collapse>
      </div>
      <Field
        className="kc-composer"
        value={s.draft}
        placeholder="Ask Copilot about your team"
        focused={s.focused && !s.sent}
        box={{ 'data-target': 'composer', 'data-cursor': 'ibeam' }}
        trailing={
          <span className="kc-send" data-target="send" data-cursor="pointer" data-on={s.draft.length > 0 || undefined}>
            <Icon name="arrow" size={14} />
          </span>
        }
      />
    </div>
  )
}

function Sidebar() {
  return (
    <nav className="kc-side">
      <span className="kc-brand">
        <img src="/project-imgs/kekalogo.webp" alt="" width={20} height={20} />
        <span>Keka</span>
      </span>
      {NAV.map((n) => (
        <span key={n.label} className="kc-nav" data-active={'active' in n || undefined}>
          <Icon name={n.icon} size={14} />
          <span>{n.label}</span>
        </span>
      ))}
    </nav>
  )
}

export default function KekaCopilot() {
  return (
    <Stage
      width={960}
      height={440}
      compact={{ below: 720, width: 358, height: 470 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      cursor={{ at: REST }}
      className="keka-look kc"
    >
      {(s, _rect, layout) => (
        <>
          {layout === 'wide' ? (
            <Window
              className="kc-win"
              title="Team pulse"
              sidebar={<Sidebar />}
              sidebarWidth={176}
              toolbar={
                <span className="kc-tools">
                  <Bar w={92} h={26} r={7} tone={1} />
                  <Bar w={26} h={26} r={7} tone={1} />
                </span>
              }
            >
              <div className="kc-split">
                <Table sarah={s.sarah} />
                <Copilot s={s} />
              </div>
            </Window>
          ) : (
            <Window className="kc-win kc-win--compact" title="Copilot">
              <Copilot s={s} />
            </Window>
          )}
          <span data-target="rest" style={{ position: 'absolute', left: REST[layout].x, top: REST[layout].y }} />
        </>
      )}
    </Stage>
  )
}

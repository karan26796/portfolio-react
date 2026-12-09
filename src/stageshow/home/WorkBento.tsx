import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Bar, Check, Count, Icon, Phone, Segmented, Stage, States, Text, Window, useReducedMotion, type Act } from '../kit'
import './keka.css'
import './work.css'

// Selected work as a bento grid (references/bento.md), one tile per project.
//
//   Tile          Span   Kind        The one thing                       Moves
//   Awards        2 × 1  Hero UI     Who can nominate: Managers → Anyone  the thumb slides, nominations roll 12 → 48
//   Wishes        1 × 1  Stat        "100k" weekly wishes, the indigo tile counts up from 15k
//   Training      1 × 1  Statement   10,000+ people taught Figma          still
//   Notetaker     1 × 1  Component   the bot's interview script          the next question ticks
//   Interconnect  1 × 1  Phone       one referral request                Refer turns Referred
//
// One window in the grid (the hero's). Neighbors differ in kind across and
// down. Each picture is its own Stage at 1:1, pinned to its tile's bottom and
// cropped by the tile; copy is page text. Each tile plays one beat, once, as
// the grid scrolls in, 110ms after the tile before it.

const STEP = 110
const LEAD = 450

type Beat = { on: boolean; then: boolean }
const before: Beat = { on: false, then: false }
const after: Beat = { on: true, then: true }
const beat = (i: number) => async (a: Act<Beat>) => {
  await a.wait(LEAD + i * STEP)
  await a.set({ on: true })
  await a.wait(600)
  await a.set({ then: true })
}

function usePictureWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(340)
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const measure = () => setWidth(Math.max(1, Math.round(node.getBoundingClientRect().width)))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

function Tile({ area, to, href, copy, children, tone }: { area: string; to?: string; href?: string; copy?: ReactNode; children?: ReactNode; tone?: 'accent' }) {
  const inner = (
    <>
      {copy && <p className="wb-copy">{copy}</p>}
      {children}
    </>
  )
  const cls = `wb-tile wb-tile--${area}`
  if (to) return <Link to={to} className={cls} data-tone={tone}>{inner}</Link>
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} data-tone={tone}>{inner}</a>
  return <section className={cls} data-tone={tone}>{inner}</section>
}

/* ---------------- Awards (hero UI) ---------------- */

function Awards() {
  const [picture, width] = usePictureWidth()
  const wide = width >= 560
  return (
    <Tile
      area="awards"
      to="/project/8"
      copy={<><b>Awards, without the workarounds.</b> Rebuilt Keka&rsquo;s awards platform end to end with AI workflows, and no PM.</>}
    >
      <div ref={picture} className="wb-picture wb-picture--full">
        <Stage<Beat> width={width} height={wide ? 270 : 290} initial={before} poster={after} play="once" script={beat(0)} className="keka-look wb-stage">
          {(s) => (
            <Window title="Quarterly stars" className="wb-awards" body={{ 'data-crop': '' }}>
              <div className="wb-aw-body">
                <div className="wb-aw-row">
                  <span className="wb-aw-label">
                    <Text className="wb-aw-name">Who can nominate</Text>
                    <Bar w={124} h={5} tone={2} />
                  </span>
                  <Segmented items={['Managers', 'Anyone']} value={s.on ? 1 : 0} className="wb-seg" />
                </div>
                <div className="wb-aw-row">
                  <span className="wb-aw-label">
                    <Text className="wb-aw-name">Nominations this quarter</Text>
                    <Bar w={96} h={5} tone={2} />
                  </span>
                  <span className="wb-aw-count">
                    <Count value={s.then ? 48 : 12} duration={900} />
                  </span>
                </div>
                {[[88, 52], [70, 64], [96, 40]].map(([a, b], i) => (
                  <div key={i} className="wb-aw-row">
                    <span className="wb-aw-label">
                      <Bar w={a} h={7} tone={3} />
                      <Bar w={b + 40} h={5} tone={2} />
                    </span>
                    <Bar w={b} h={22} r={11} tone={1} />
                  </div>
                ))}
              </div>
            </Window>
          )}
        </Stage>
      </div>
    </Tile>
  )
}

/* ---------------- Wishes (stat) ---------------- */

function useSeen<T extends Element>(delay: number) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let t = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      t = window.setTimeout(() => setSeen(true), delay)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [delay])
  return [ref, seen] as const
}

function Wishes() {
  const reduced = useReducedMotion()
  const [ref, seen] = useSeen<HTMLDivElement>(LEAD + STEP)
  return (
    <Tile area="wishes" to="/project/7" tone="accent">
      <div ref={ref} className="wb-stat">
        <span className="wb-stat-lead">Weekly birthday and anniversary wishes on Keka</span>
        <span className="wb-stat-number">
          <Count value={seen || reduced ? 100 : 15} duration={1200} />
          <span className="wb-stat-unit">k</span>
        </span>
        <span className="wb-stat-label">up from 15k, after redesigning how people wish each other.</span>
      </div>
    </Tile>
  )
}

/* ---------------- Training (statement) ---------------- */

function Training() {
  return (
    <Tile area="training" to="/figma-training">
      <div className="wb-statement">
        <img src="/project-imgs/figma-logo.webp" alt="" width={28} height={28} className="wb-statement-mark" />
        <p className="wb-statement-text">
          Taught Figma to <b>10,000+</b> people.
        </p>
        <p className="wb-statement-label">Workshops for IIM Ahmedabad, IIT Madras, Indiana University and Zuddl.</p>
      </div>
    </Tile>
  )
}

/* ---------------- Notetaker (component) ---------------- */

const SCRIPT = ['How do you run research today?', 'Where do your notes end up?', 'What would you drop first?']

function Notetaker() {
  const [picture, width] = usePictureWidth()
  return (
    <Tile
      area="notes"
      to="/project/1"
      copy={<><b>One bot, not five tools.</b> Script, notes and transcript in one place at Looppanel.</>}
    >
      <div ref={picture} className="wb-picture wb-picture--full">
        <Stage<Beat> width={width} height={220} initial={before} poster={after} play="once" script={beat(3)} className="wb-stage wb-notes-stage">
          {(s) => (
            <div className="wb-bot">
              <div className="wb-bot-head">
                <img src="/project-imgs/Looppanel-logo.webp" alt="" width={20} height={20} />
                <Text className="wb-bot-name">Notetaker</Text>
                <span className="wb-rec">
                  <span className="wb-rec-dot" /> Recording
                </span>
              </div>
              <div className="wb-bot-list">
                {SCRIPT.map((q, i) => (
                  <div key={q} className="wb-bot-q" data-done={i === 0 || (i === 1 && s.on) || undefined}>
                    <Check on={i === 0 || (i === 1 && s.on)} size={16} />
                    <Text>{q}</Text>
                  </div>
                ))}
                {[132, 104].map((w) => (
                  <div key={w} className="wb-bot-q">
                    <Check on={false} size={16} />
                    <Bar w={w} h={6} tone={2} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </Stage>
      </div>
    </Tile>
  )
}

/* ---------------- Interconnect (phone) ---------------- */

function Interconnect() {
  return (
    <Tile
      area="phone"
      href="https://getinterconnect.vercel.app"
      copy={<><b>Referrals from next door.</b> An iOS app for gated societies to share jobs.</>}
    >
      <div className="wb-picture wb-picture--phone">
        <Stage<Beat> width={300} height={236} initial={before} poster={after} play="once" script={beat(4)} className="wb-stage">
          {(s) => (
            <Phone width={260} className="wb-phone">
              <div className="wb-app">
                <span className="wb-app-title">Referrals</span>
                <div className="wb-post">
                  <div className="wb-post-who">
                    <Avatar name="Ananya Rao" size={40} />
                    <span className="wb-post-text">
                      <Text className="wb-post-name">Ananya Rao</Text>
                      <Text className="wb-post-sub">Tower B &middot; Product designer</Text>
                    </span>
                  </div>
                  <span className="wb-refer" data-on={s.on || undefined}>
                    <States
                      value={s.on ? 'done' : 'ask'}
                      states={{
                        ask: 'Refer',
                        done: (
                          <>
                            <Icon name="check" size={16} /> Referred
                          </>
                        ),
                      }}
                    />
                  </span>
                </div>
              </div>
            </Phone>
          )}
        </Stage>
      </div>
    </Tile>
  )
}

export default function WorkBento() {
  return (
    <section className="work-bento" aria-labelledby="work-bento-title">
      <h2 id="work-bento-title" className="wb-title">Selected work</h2>
      <div className="wb-grid">
        <Awards />
        <Wishes />
        <Training />
        <Notetaker />
        <Interconnect />
      </div>
    </section>
  )
}

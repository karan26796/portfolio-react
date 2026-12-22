import React, { useEffect, useRef, useState } from "react";
import "../styles/StateCompare.scss";

/**
 * One state of the program, as a marker the parent reads. It renders nothing
 * itself: StateCompare pulls its props out and draws every state in one frame.
 */
export interface StateStepProps {
  /** The program's status at this step, e.g. "Draft". */
  state?: string;
  /** What the primary button says at this step, e.g. "Add award". */
  action?: string;
  before?: string;
  after?: string;
  /** One line on the old screen. */
  beforecaption?: string;
  /** One line on the new screen. */
  aftercaption?: string;
  /** The stage of the program, e.g. "Pre launch". Shown as the heading. */
  stage?: string;
  /** What changed at this stage, one sentence. */
  change?: string;
  /** Why it matters, one sentence. */
  impact?: string;
  children?: React.ReactNode;
}

export const StateStep: React.FC<StateStepProps> = () => null;

/** How much of a step's scroll is spent before the change starts, and on it. */
const WIPE_START = 0.12;
const WIPE_LENGTH = 0.5;
/** Scroll distance per step, as a share of the reader's height. */
const STEP_SCROLL = 0.9;

/**
 * Before and after, one state at a time.
 *
 * The frame pins in place while the reader scrolls past it. A heading above
 * it names the current step (the program's state and the action that moves
 * it on) and changes as the steps do. For each step the old screen shows
 * greyed and dimmed, so it reads at once as the before, and the new screen
 * fades in over it in full colour, then holds before the next step comes in.
 *
 * Every step's images are in the frame from the start, stacked, with only the
 * current one shown, so moving between steps never waits on an image.
 *
 * With reduced motion the pinning goes, and each step shows its new screen.
 *
 * Usage inside project markdown (one line per element, and a closing tag on
 * each step, since HTML has no self-closing custom elements):
 *   <state-compare>
 *   <state-step state="Draft" action="Add award" before="/a.webp" after="/b.webp" beforecaption="…" aftercaption="…"></state-step>
 *   </state-compare>
 */
const StateCompare: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const steps: StateStepProps[] = React.Children.toArray(children)
    .filter((c): c is React.ReactElement<StateStepProps> => React.isValidElement(c) && c.type === StateStep)
    .map((c) => c.props);

  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [wipe, setWipe] = useState(0);
  const [reduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (reduced || steps.length === 0) return;

    // Case studies scroll inside the reader, not the window.
    const findScrollParent = (node: HTMLElement | null): HTMLElement | Window => {
      let current = node?.parentElement ?? null;
      while (current) {
        const style = getComputedStyle(current);
        if (/(auto|scroll)/.test(style.overflowY) && current.scrollHeight > current.clientHeight) {
          return current;
        }
        current = current.parentElement;
      }
      return window;
    };
    const scroller = findScrollParent(trackRef.current);

    let ticking = false;
    const measure = () => {
      ticking = false;
      const track = trackRef.current;
      if (!track) return;
      const top =
        scroller === window ? 0 : (scroller as HTMLElement).getBoundingClientRect().top;
      const vh = scroller === window ? window.innerHeight : (scroller as HTMLElement).clientHeight;
      const rect = track.getBoundingClientRect();
      // 0 when the track's top reaches the top of the reader, 1 when the
      // pinned frame is about to let go.
      const span = Math.max(1, rect.height - vh);
      const p = Math.min(0.9999, Math.max(0, (top - rect.top) / span));
      const raw = p * steps.length;
      const i = Math.floor(raw);
      const t = raw - i;
      setActive(i);
      setWipe(Math.min(1, Math.max(0, (t - WIPE_START) / WIPE_LENGTH)));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(measure);
      }
    };

    measure();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced, steps.length]);

  if (steps.length === 0) return null;

  const current = steps[active];
  // A stage with no new screen yet shows the old one alone, with no wipe.
  const showingAfter = !!current.after && (reduced || wipe >= 0.5);

  return (
    <div
      className={`state-compare${reduced ? " is-static" : ""}`}
      ref={trackRef}
      style={reduced ? undefined : { height: `calc(${steps.length * STEP_SCROLL * 100}vh + 100vh)` }}
    >
      <div className="state-compare__stage">
        {/* Keyed on the step, so each change replays the heading's entrance. */}
        <div className="state-compare__heading" key={active} aria-live="polite">
          <span className="state-compare__eyebrow">
            Stage {active + 1} of {steps.length}
            {current.stage && current.action ? ` · ${current.action}` : current.state ? ` · ${current.state}` : ""}
          </span>
          <h4 className="state-compare__title">{current.stage ?? current.action}</h4>
        </div>

        <div className="state-compare__frame">
          {steps.map((s, i) => {
            const on = i === active;
            const w = !s.after ? 0 : reduced ? 1 : on ? wipe : i < active ? 1 : 0;
            return (
              <div key={i} className={`state-compare__layer${on ? " is-active" : ""}`} aria-hidden={!on}>
                <img src={s.before} alt={`Old: ${s.beforecaption ?? s.state ?? ""}`} draggable={false} />
                {s.after && (
                  <div className="state-compare__after" style={{ clipPath: `inset(0 0 ${100 - w * 100}% 0)` }}>
                    <img src={s.after} alt={`New: ${s.aftercaption ?? s.state ?? ""}`} draggable={false} />
                  </div>
                )}
                {/* The wipe's edge: a bold line with the new screen labelled
                    above it and the old one below, so it's clear which is
                    which while it moves. */}
                {!reduced && on && w > 0 && w < 1 && (
                  <div className="state-compare__divider" style={{ top: `${w * 100}%` }}>
                    <span className="state-compare__edge state-compare__edge--new">New ↑</span>
                    <span className="state-compare__edge state-compare__edge--old">Old ↓</span>
                  </div>
                )}
              </div>
            );
          })}
          <span
            className={`state-compare__tag${showingAfter ? " is-new" : ""}${
              !reduced && current.after && wipe > 0 && wipe < 1 ? " is-hidden" : ""
            }`}
          >
            {showingAfter ? "New" : "Old"}
          </span>
        </div>

        {/* What changed and why it matters, when the stage says; otherwise
            the caption for whichever screen is showing. */}
        {current.change || current.impact ? (
          <dl className="state-compare__notes" key={`notes-${active}`}>
            {current.change && (
              <div className="state-compare__note">
                <dt>What changed</dt>
                <dd>{current.change}</dd>
              </div>
            )}
            {current.impact && (
              <div className="state-compare__note">
                <dt>Impact</dt>
                <dd>{current.impact}</dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="state-compare__caption">
            {showingAfter ? current.aftercaption : current.beforecaption}
          </p>
        )}
      </div>
    </div>
  );
};

export default StateCompare;

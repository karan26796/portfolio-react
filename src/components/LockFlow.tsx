import React, { useEffect, useRef, useState } from "react";
import {
  Medal,
  RocketLaunch,
  CalendarBlank,
  UsersThree,
  Hourglass,
  CheckCircle,
  Trophy,
  LockSimple,
  ArrowCounterClockwise,
} from "@phosphor-icons/react";
import "../styles/LockFlow.scss";

/**
 * One step of the flow, as a marker the parent reads. It renders nothing
 * itself: LockFlow pulls its props out and draws every step.
 */
export interface FlowStepProps {
  label?: string;
  /** medal | launch | calendar | people | wait | check | trophy */
  icon?: string;
  /** "wait" for a step that only passes once a date does. */
  kind?: string;
  /** Shown while the program is on this step: what this step demands. */
  gate?: string;
  /** What closes once the program moves past this step, separated by "|". */
  locks?: string;
  /** The program stage this step belongs to, e.g. "Pre launch". Shown above
      the first step of each stage. */
  stage?: string;
  children?: React.ReactNode;
}

export const FlowStep: React.FC<FlowStepProps> = () => null;

const ICONS: Record<string, React.ElementType> = {
  medal: Medal,
  launch: RocketLaunch,
  calendar: CalendarBlank,
  people: UsersThree,
  wait: Hourglass,
  check: CheckCircle,
  trophy: Trophy,
};

/** How long the program sits on a step, and on a forced wait. */
const STEP_MS = 600;
const WAIT_MS = 1200;

/**
 * The old award program, played through once: a program moves down the
 * steps, and each door it passes locks behind it. Forced waits hold it while
 * a timer runs out. A count of what's locked builds as it goes, and at the
 * end the reader can play it again.
 *
 * It starts when it's scrolled into view. With reduced motion it shows the
 * end state, every lock in place, with no playback.
 *
 * Usage inside project markdown (a closing tag on each step):
 *   <lock-flow title="Old award program flow" summary="…">
 *   <flow-step label="Launch" icon="launch" locks="Award categories"></flow-step>
 *   </lock-flow>
 */
const LockFlow: React.FC<{ title?: string; summary?: string; children?: React.ReactNode }> = ({
  title,
  summary,
  children,
}) => {
  const steps: FlowStepProps[] = React.Children.toArray(children)
    .filter((c): c is React.ReactElement<FlowStepProps> => React.isValidElement(c) && c.type === FlowStep)
    .map((c) => c.props);

  const [reduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  // -1 before it starts, steps.length once it has finished.
  const [at, setAt] = useState(reduced ? steps.length : -1);
  const [run, setRun] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  // Start once it's properly in view.
  useEffect(() => {
    if (reduced || at !== -1) return;
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAt(0);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, at]);

  // Step on, holding longer on a forced wait.
  useEffect(() => {
    if (reduced || at < 0 || at >= steps.length) return;
    const ms = steps[at].kind === "wait" ? WAIT_MS : STEP_MS;
    const t = window.setTimeout(() => setAt((a) => a + 1), ms);
    return () => window.clearTimeout(t);
  }, [at, run, reduced, steps]);

  if (steps.length === 0) return null;

  const done = at >= steps.length;
  const lockCount = steps
    .slice(0, Math.max(0, at))
    .reduce((n, s) => n + (s.locks ? s.locks.split("|").length : 0), 0);

  return (
    <div className={`lock-flow${done ? " is-done" : ""}`} ref={rootRef}>
      <div className="lock-flow__head">
        <span className="lock-flow__title">{title}</span>
        <span className={`lock-flow__count${lockCount > 0 ? " has-locks" : ""}`} aria-live="polite">
          <LockSimple size="1em" weight="bold" aria-hidden="true" />
          {lockCount} locked
        </span>
      </div>

      <ol className="lock-flow__steps">
        {steps.map((s, i) => {
          const Icon = ICONS[s.icon ?? ""] ?? CheckCircle;
          const state = i < at ? "is-past" : i === at ? "is-active" : "is-next";
          const isWait = s.kind === "wait";
          const locks = s.locks ? s.locks.split("|").map((l) => l.trim()) : [];
          const opensStage = !!s.stage && s.stage !== steps[i - 1]?.stage;
          // The stage is current while any of its steps is.
          const stageState =
            s.stage && steps[at]?.stage === s.stage ? " is-current" : i < at ? " is-past" : "";
          return (
            <li
              key={`${run}-${i}`}
              className={`lock-flow__step ${state}${isWait ? " is-wait" : ""}`}
              style={{ "--wait-ms": `${WAIT_MS}ms` } as React.CSSProperties}
            >
              <span className="lock-flow__node" aria-hidden="true">
                <Icon size="1.1em" weight={i === at ? "fill" : "regular"} />
              </span>
              <div className="lock-flow__body">
                {opensStage && <span className={`lock-flow__stage${stageState}`}>{s.stage}</span>}
                <span className="lock-flow__label">{s.label}</span>
                {isWait && <span className="lock-flow__timer" aria-hidden="true" />}
              </div>
              <div className="lock-flow__tags">
                {s.gate && <span className="lock-flow__gate">{s.gate}</span>}
                {locks.map((l) => (
                  <span className="lock-flow__lock" key={l}>
                    <LockSimple size="0.95em" weight="bold" aria-hidden="true" />
                    {l}
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="lock-flow__foot">
        <p className="lock-flow__summary">{done ? summary : "Each step locks something behind it."}</p>
        {done && !reduced && (
          <button
            type="button"
            className="lock-flow__replay"
            onClick={() => {
              setRun((r) => r + 1);
              setAt(0);
            }}
          >
            <ArrowCounterClockwise size="1em" weight="bold" aria-hidden="true" />
            Play again
          </button>
        )}
      </div>
    </div>
  );
};

export default LockFlow;

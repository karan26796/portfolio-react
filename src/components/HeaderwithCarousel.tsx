import React, { useState, useEffect } from "react";
import { XLogo, FigmaLogo, Sparkle, CaretDown } from "@phosphor-icons/react";
import "../styles/hero.scss";
import "../styles/HeaderWithCarousel.scss";
import ScrollReveal from "./ScrollReveal";
import ResumePopup from "../pages/ResumePopup";
import figmaLogo from "../utils/logos/figma.webp";

const SCRAMBLE_CHARS = "abcdefghijklmnopqrstuvwxyz";

interface ScrambleChar {
  char: string;
  settled: boolean;
}

const settledOf = (text: string): ScrambleChar[] =>
  text.split("").map((char) => ({ char, settled: true }));

// A quiet, staggered letter-by-letter reveal — each character flickers
// through a couple of nearby glyphs, then settles left to right with a soft
// blur/opacity transition (no hard character-swap glitch). Respects
// reduced-motion by rendering the final text immediately.
const useScrambleReveal = (
  text: string,
  { delay = 0, stagger = 28, settleAfter = 2 }: { delay?: number; stagger?: number; settleAfter?: number } = {}
): ScrambleChar[] => {
  const [chars, setChars] = useState<ScrambleChar[]>(() => settledOf(text));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setChars(settledOf(text));
      return;
    }

    setChars(
      text.split("").map((char) => ({
        char: char === " " ? " " : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)],
        settled: char === " ",
      }))
    );

    const tickLength = 50;
    let tick = 0;
    let interval: ReturnType<typeof setInterval>;

    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        tick++;
        let allSettled = true;

        setChars(
          text.split("").map((char, i) => {
            if (char === " ") return { char, settled: true };
            const settleTick = Math.floor((i * stagger) / tickLength) + settleAfter;
            const isSettled = tick >= settleTick;
            if (!isSettled) allSettled = false;
            return {
              char: isSettled ? char : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)],
              settled: isSettled,
            };
          })
        );

        if (allSettled) clearInterval(interval);
      }, tickLength);
    }, delay);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [text, delay, stagger, settleAfter]);

  return chars;
};

const ScrambleText: React.FC<{ text: string; chars: ScrambleChar[] }> = ({ text, chars }) => (
  <span className="scramble-text" role="text" aria-label={text}>
    {chars.map((c, i) => (
      <span key={i} aria-hidden="true" className={`scramble-char${c.settled ? " is-settled" : ""}`}>
        {c.char === " " ? " " : c.char}
      </span>
    ))}
  </span>
);

/** The four ways of working, shown one at a time under the name. */
const CLAIMS = [
  "I hear what users don't say.",
  "I take products from 0 → 1, then scale them.",
  "I keep design moving with a small team.",
  "I build the team, not just the product.",
];

/** How long each claim stays before the next one comes in. */
const CLAIM_INTERVAL = 3200;

/**
 * The claims, taking turns in the place of the role line.
 *
 * All four are rendered in the same grid cell, with only the current one
 * visible, so the line is always as tall as the longest claim and the page
 * below never jumps as they change. The one leaving drifts up and blurs out
 * as the next rises into place.
 *
 * Stops on the current claim while the pointer is over it, so it can be read,
 * and doesn't move at all for someone who has asked for reduced motion: they
 * get the first claim, still.
 */
const RotatingClaims: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % CLAIMS.length),
      CLAIM_INTERVAL
    );
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <p
      className="hero-role hero-claims"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Only the current claim is read; the rotation isn't announced. */}
      {CLAIMS.map((claim, i) => (
        <span
          key={claim}
          aria-hidden={i !== index}
          className={[
            "hero-claims__item",
            i === index ? "is-current" : "",
            i === (index - 1 + CLAIMS.length) % CLAIMS.length ? "is-leaving" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {claim}
        </span>
      ))}
    </p>
  );
};

const HeaderWithCarousel: React.FC = () => {
  // Only the name scrambles now. The role and companies below it read as
  // credentials rather than as a greeting, and settling them letter by letter
  // made a short, plain block feel busier than the reference it follows.
  const nameChars = useScrambleReveal("Karan Kapoor", { delay: 0 });
  const [isResumeOpen, setIsResumeOpen] = useState<boolean>(false);

  const closeResume = (): void => {
    setIsResumeOpen(false);
  };

  return (
    <div className="header-container">
      <div className="header-column-one">
        <div className="hero-text-content">
          {/* Name, then role, then the companies as their own row — the
              reference's shape. The intro paragraph below keeps its inline
              badges and hover cards, so nothing is lost from it. */}
          <ScrollReveal delay={0}>
            <h1 className="hero-name">
              <ScrambleText text="Karan Kapoor" chars={nameChars} />
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={60}>
            <RotatingClaims />
          </ScrollReveal>

          {/* <ScrollReveal delay={260}>
            <h3 className="worked-with-line">
              I've collaborated with teams at
              <LogoCarousel align="center" />
            </h3>
          </ScrollReveal> */}
        </div>

        <ResumePopup isOpen={isResumeOpen} onClose={closeResume} />
      </div>
    </div>
  );
};

export default HeaderWithCarousel;

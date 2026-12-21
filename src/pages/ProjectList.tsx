import React, { FC, useEffect, useRef, useState } from 'react';
import '../styles/ProjectList.scss';
import { useNavigate, useLocation } from 'react-router-dom';
import { ProjectCardData } from '../utils/interfaces';
import { Sparkle } from '@phosphor-icons/react';
import ScrollReveal from "../components/ScrollReveal";
import ProjectScrollIndicator from '../components/ProjectScrollIndicator';
import { getDominantPastelColor, toAccentTint } from '../utils/dominantColor';
import { NO_CASE_STUDY_IDS } from '../utils/ProjectSummaries';

interface ProjectListProps {
  projectData: ProjectCardData[];
  cardComponent: FC<{
    data: ProjectCardData;
    variant: 'small' | 'large';
    onClick?: () => void;
    buttonType?: 'button' | 'static' | 'none';
    showDivider?: boolean;
    enableTilt?: boolean;
  }>;
  /** Where a card goes when clicked. Defaults to the project's case study. */
  onProjectClick?: (projectId: string) => void;
}

const COMPANY_TENURES: Record<string, string> = {
  "Keka HR": "Mar 2024 – Present",
  "Keka": "Mar 2024 – Present",
  "Looppanel": "2022 - 2023",
  "AI experiments": "2025 - Present",
  "Nimbuzz": "2021",
  "NID": "2017 – 2019",
};

const COMPANY_LOGOS: Record<string, string> = {
  "Keka": "/project-imgs/kekalogo.webp",
  "Keka HR": "/project-imgs/kekalogo.webp",
  "Looppanel": "/project-imgs/Looppanel-logo.webp",
};

/**
 * For groups that stand for a kind of work rather than an employer, so there
 * is no logo to show. A glyph rather than another entry in COMPANY_LOGOS: that
 * map holds image URLs for an <img>, and this needs to take its colour from
 * the theme.
 */
const COMPANY_ICONS: Record<string, React.ReactNode> = {
  "AI experiments": <Sparkle size="1.25em" weight="fill" />,
};

// `year` is pre-formatted as "Company / 2026" in the project data (not
// just a bare year, despite the field name) — this pulls just the year part.
const yearOnly = (project: ProjectCardData) => project.year?.split('/').pop()?.trim() || project.year || '';

// How much scroll (as a fraction of one viewport height) each card holds
// still for while its indicator dot fills — not how long the push itself
// takes, which is a fixed-duration CSS transition, not scroll-linked.
/**
 * TEMPORARY: set back to `true` to restore the scroll-driven card stack.
 *
 * While this is false the projects lay out in ordinary vertical flow — no
 * pinned stage, no scroll-linked push, no progress indicator, and no page
 * colour wash (all of which are derived from the stack's scroll position and
 * have nothing to drive them without it). Everything else about the cards is
 * unchanged, so flipping this back is the whole revert.
 */
const STICKY_STACK_ENABLED = false;

/** The numbered chapter label above each card. Hidden for now. */
const SHOW_CHAPTER_LABELS = false;

const HOLD_VH_PER_CARD = 60;

// How long the push takes to move one card-width. On a fast scroll that
// skips several cards at once, the total transition duration scales with
// the distance (see `transitionDuration` below) so each card still passes
// at this same unhurried pace instead of covering more ground in the same
// fixed time.
const PUSH_SECONDS_PER_STEP = 0.75;

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/**
 * Where each card sits across the page, as a fraction of the space its own
 * width leaves over: 0 is hard against the left edge, 1 hard against the
 * right, 0.5 dead centre.
 *
 * Four hand-placed lanes rather than a left/right alternation. Alternating
 * gave every card one of two positions, which reads as a zig-zag; a short
 * sequence of uneven offsets reads as a spread, with no two consecutive cards
 * on the same side and nothing landing in the middle. Cycles for lists longer
 * than four.
 *
 * None of them reach 0 or 1. A card pinned flush to an edge reads as a layout
 * that has run out of room rather than one that placed it there, and it left
 * the page lopsided — all the slack in one margin. These four sit off-centre
 * by varying amounts instead, which is the offset the middle two always had.
 */
const CARD_LANES = [0.3, 0.72, 0.34, 0.66];

// Paper colours for the handwritten story notes, cycled by project order so
// no two adjacent notes share one.
// The palette itself lives in colors.scss as --note-color-1..N; this only
// picks which one, so the colours stay with the other design tokens rather
// than being duplicated in JS.
const NOTE_COLOR_COUNT = 6;
const noteColorVar = (index: number) =>
  `var(--note-color-${(index % NOTE_COLOR_COUNT) + 1})`;

type Rgb = [number, number, number];

const parseColor = (input: string): Rgb | null => {
  const value = input.trim();
  const hex = value.replace(/^#/, "");
  // 3- or 4-digit shorthand; a 4th digit is alpha, which the page background
  // has no use for, so it's ignored.
  if (/^[0-9a-f]{3,4}$/i.test(hex)) {
    return [0, 1, 2].map((i) => parseInt(hex[i] + hex[i], 16)) as Rgb;
  }
  // 6- or 8-digit; trailing pair is alpha and is likewise ignored.
  if (/^[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(hex)) {
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
  }
  const nums = value.match(/-?[\d.]+/g);
  if (nums && nums.length >= 3) return nums.slice(0, 3).map(Number) as Rgb;
  return null;
};

const mixRgb = (from: Rgb, to: Rgb, t: number): Rgb =>
  [0, 1, 2].map((i) => from[i] + (to[i] - from[i]) * t) as Rgb;

/**
 * The card's anchor: the part of its title before the colon, slugged —
 * "Interconnect : Professional networking…" becomes "interconnect", so a
 * link like /home#interconnect lands on that card.
 */
const projectAnchor = (project: ProjectCardData) =>
  (project.title || "")
    .split(":")[0]
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `project-${project.id}`;

const ProjectList: React.FC<ProjectListProps> = ({ projectData, cardComponent: ProjectCard, onProjectClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);
  const prevActiveIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isSectionPinned, setIsSectionPinned] = useState(false);
  const [colorRamp, setColorRamp] = useState(0);
  const [bgColors, setBgColors] = useState<Record<string, string>>({});

  /**
   * Lands a shared link such as /home#interconnect on its card. The browser
   * can't do this itself: the cards mount after a loading skeleton, App
   * resets the scroll to the top whenever there's a hash, and the intro
   * loader locks the body's scroll while it's up. So this waits for the card
   * and for the lock to lift, then scrolls; and corrects once more after
   * images finish loading, since they shift the layout.
   */
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id || location.pathname !== "/home") return;

    const scrollToCard = (behavior: ScrollBehavior) => {
      const card = document.getElementById(id);
      if (!card || !containerRef.current?.contains(card)) return false;
      if (document.body.style.overflow === "hidden") return false;
      const top = card.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior });
      return true;
    };

    let tries = 0;
    let landed = false;
    const poll = window.setInterval(() => {
      tries += 1;
      if (scrollToCard("auto") || tries > 50) {
        landed = tries <= 50;
        window.clearInterval(poll);
      }
    }, 150);
    const onLoad = () => {
      // Only nudge if we already landed and the reader hasn't moved away.
      if (landed) window.setTimeout(() => scrollToCard("auto"), 100);
    };
    window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.clearInterval(poll);
      window.removeEventListener("load", onLoad);
    };
    // Only on arrival with a hash — not on every route change underneath.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash]);

  const handleCardClick = (projectId: string) => {
    if (onProjectClick) return onProjectClick(projectId);
    navigate(`/project/${projectId}`);
  };

  /**
   * Marks each card while it is on screen, so its story note can come and go
   * with it.
   *
   * The class is toggled on the element rather than held in state: this fires
   * on every card as the reader passes it, and re-rendering the whole list —
   * every card, its carousel, its copy — to show a note would be a lot of work
   * for one piece of paper. CSS does the rest; see .project-story-note-wrap.
   *
   * A threshold rather than the default 0: a note that appeared as the card's
   * first pixel crossed the edge would flicker in and out on small scrolls
   * near the boundary. Kept low, though — this is only there to debounce the
   * boundary, and at 0.35 a tall card had to be a third of the way up the
   * screen before its note would appear, which read as a wait.
   */
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const cards = Array.from(
      root.querySelectorAll<HTMLElement>(".project-stage-card")
    );
    if (cards.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-in-view", entry.isIntersecting);
        });
      },
      { threshold: 0.08 }
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [projectData]);

  // Sample each thumbnail's dominant color once, up front, so this section's
  // background can tint toward a pastel version of whichever card is active.
  useEffect(() => {
    let cancelled = false;

    projectData.forEach((project) => {
      getDominantPastelColor(project.img).then((color) => {
        if (cancelled) return;
        setBgColors((prev) => ({ ...prev, [project.id]: color }));
      });
    });

    return () => {
      cancelled = true;
    };
  }, [projectData]);

  // One sticky "stage" holds every card stacked on top of each other; each
  // card's transform offset (which slot it sits in) is driven by how many
  // hold-segments of scroll have passed. Crossing into the next segment
  // changes `activeIndex`, and the resulting transform change is picked up
  // by a fixed-duration CSS transition — so the push always takes the same
  // short time regardless of how much further the reader scrolls, instead
  // of needing an extra viewport-height of scroll to play out.
  useEffect(() => {
    if (!STICKY_STACK_ENABLED) return;

    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;

      const segmentPx = (window.innerHeight * HOLD_VH_PER_CARD) / 100;
      if (segmentPx <= 0) return;

      const rect = el.getBoundingClientRect();
      const scrolledIntoContainer = -rect.top;
      // Clamping only the floored index (not the raw value itself) lets the
      // fractional part keep growing naturally through the last segment —
      // clamping the raw value first would pin it to exactly `idx`, making
      // `rawIndex - idx` always 0 for the last card.
      const rawIndex = Math.max(0, scrolledIntoContainer / segmentPx);
      const idx = Math.min(projectData.length - 1, Math.floor(rawIndex));
      const frac = rawIndex - idx;

      setActiveIndex(idx);
      setHoldProgress(Math.max(0, Math.min(1, frac)));
      // The indicator should only be visible while the sticky stage is
      // actually pinned on screen — not before the section is reached, and
      // not once it has released into whatever follows (e.g. Testimonials).
      setIsSectionPinned(rect.top <= 0 && rect.bottom > 0);

      // Ramp the color wash in as the section approaches and out as it
      // leaves, so it arrives/departs gradually instead of snapping on at
      // the section edges (which reads as a hard seam).
      const vh = window.innerHeight;
      // Fade-in ramp is half a viewport, and deliberately does NOT start at
      // the section's top edge — at the very top of the page the section is
      // already partly on screen, and starting there would tint the hero on
      // first paint.
      const fadeInRamp = vh * 0.5;
      const fadeIn = clamp01((fadeInRamp - rect.top) / fadeInRamp);
      // Fade-out spans the section's trailing buffer — the same stretch
      // where the pinned stage slides away and the following section slides
      // in — so the wash is fully transparent by the time that section owns
      // the viewport, rather than sitting over it.
      const fadeOut = clamp01(rect.bottom / vh);
      setColorRamp(Math.min(fadeIn, fadeOut));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [projectData.length]);

  // Track the previous active index (after paint) so the next render can
  // measure how many cards this transition needs to cover.
  useEffect(() => {
    prevActiveIndexRef.current = activeIndex;
  }, [activeIndex]);

  // THE page colour. themes.scss defines `--bg-color` in terms of
  // `--page-bg-active`, so every surface on the site that paints
  // `--bg-color` shifts together and the whole page is always exactly one
  // colour — no section left behind, no seams.
  //
  // The target is the theme's own background (`--bg-base`) interpolated
  // toward the active project's colour by the scroll ramp. It's eased here
  // in JS rather than with CSS `transition`s: a transition would have to be
  // added to every consuming section, and any section missing one (or with
  // different timing) would visibly lag behind the rest. Easing the single
  // variable means all consumers read the same value on the same frame.
  useEffect(() => {
    if (!STICKY_STACK_ENABLED) {
      document.documentElement.style.removeProperty("--page-bg-active");
      return;
    }

    const root = document.documentElement;
    const base = parseColor(getComputedStyle(root).getPropertyValue("--bg-base")) || [255, 255, 255];

    const colorAt = (i: number): Rgb | null => {
      const project = projectData[i];
      if (!project) return null;
      const raw = project.bgColor || bgColors[project.id];
      return raw && raw !== "transparent" ? parseColor(raw) : null;
    };

    // This page stays mounted underneath an open case study (see AppShell),
    // so pause the tint while that overlay is up — otherwise the project
    // colour would bleed into the reader view via `--bg-color`.
    const current = location.pathname.startsWith("/project/") ? null : colorAt(activeIndex);
    if (!current) {
      root.style.removeProperty("--page-bg-active");
      return;
    }

    // Blend into the next project's colour over the tail of this project's
    // hold, so the colour eases across the handover instead of stepping the
    // moment the active index changes.
    const BLEND_FROM = 0.85;
    const next = colorAt(activeIndex + 1);
    const projectColor =
      next && holdProgress > BLEND_FROM
        ? mixRgb(current, next, (holdProgress - BLEND_FROM) / (1 - BLEND_FROM))
        : current;

    // Then the section ramp: base colour at the section's edges, full
    // project colour once it owns the viewport.
    const [r, g, b] = mixRgb(base, projectColor, colorRamp);
    root.style.setProperty(
      "--page-bg-active",
      `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
    );
  }, [activeIndex, holdProgress, colorRamp, bgColors, projectData, location.pathname]);

  useEffect(() => () => {
    document.documentElement.style.removeProperty("--page-bg-active");
  }, []);

  const stepsToCover = Math.max(1, Math.abs(activeIndex - prevActiveIndexRef.current));
  const pushTransitionDuration = `${PUSH_SECONDS_PER_STEP * stepsToCover}s`;

  // The sticky stage only releases once the container's remaining height
  // drops below the stage's own 100vh — so the container needs one extra
  // 100vh of buffer past the total hold time, or the release starts mid-way
  // through the last card's hold phase and gets carried up over whatever
  // section follows (e.g. Testimonials) instead of handing off cleanly.
  const containerHeight = STICKY_STACK_ENABLED
    ? `${HOLD_VH_PER_CARD * projectData.length + 100}vh`
    : undefined;

  // A plain div when the stack is pinned, a reveal wrapper when the cards
  // flow. ScrollReveal renders the div itself, so this adds no extra node.
  const CardShell = (STICKY_STACK_ENABLED ? "div" : ScrollReveal) as React.ElementType;

  const companyOf = (project?: ProjectCardData) =>
    project
      ? project.company || (project.year ? project.year.split('/')[0].trim() : 'Featured Projects')
      : null;

  return (
    <div
      className={`project-parent${STICKY_STACK_ENABLED ? "" : " is-static"}`}
      ref={containerRef}
      style={{ height: containerHeight }}
    >
      <div className="project-stage">
        {projectData.map((project, index) => {
          const offset = index - activeIndex;
          const lane = CARD_LANES[index % CARD_LANES.length];
          const companyName = companyOf(project);
          // Tenure only shows on the first project under each company.
          const isFirstForCompany = index === 0 || companyName !== companyOf(projectData[index - 1]);

          return (
            <div
              key={project.id}
              // Anchor for shareable links, e.g. /home#interconnect.
              id={projectAnchor(project)}
              // The side classes are kept for anything that only needs to know
              // which half of the page the card leans to — the story note uses
              // them to place itself opposite. The exact position comes from
              // --card-lane below.
              className={`project-stage-card ${lane < 0.5 ? "is-left" : "is-right"}`}
              // Read by useSectionAccent: the page's wash takes this project's
              // colour while the card is the thing most on screen.
              // Converted to a wash-strength tint: the card colours are
              // near-white by design and show nothing as a page wash.
              data-accent={toAccentTint(
                project.bgColor || bgColors[project.id] || "#30a46c"
              )}
              style={
                {
                  ...(STICKY_STACK_ENABLED
                    ? {
                        transform: `translateY(${offset * 100}%)`,
                        transitionDuration: pushTransitionDuration,
                      }
                    : {}),
                  "--card-lane": lane,
                } as React.CSSProperties
              }
            >
              {/* In flow the card fades up as it's scrolled to, like the
                  other sections. Skipped when the sticky stack is on: there
                  the cards are absolutely positioned inside a clipped 100vh
                  stage, so an IntersectionObserver would either fire for all
                  of them at once or — for the ones translated off-stage —
                  never fire, leaving them stuck at opacity 0 as they slide in. */}
              <CardShell className="project-stage-card__inner">
                {/* The project's part in the home page's story, numbered. Off
                    for now; the labels stay in ProjectSummaries.ts. */}
                {SHOW_CHAPTER_LABELS && project.chapter && (
                  <span className="project-stage-card__chapter">
                    <span className="project-stage-card__chapter-num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {project.chapter}
                  </span>
                )}
                {/* Sits in the card's normal flow, so it scrolls and pushes
                    along with the card's content rather than holding its own
                    position at the top of the stage. */}
                {companyName && (
                  <div className="project-stage-card__header">
                    <div className="project-stage-card__header-info">
                      {COMPANY_ICONS[companyName] ? (
                        <span
                          className="project-stage-card__logo project-stage-card__logo--glyph"
                          aria-hidden="true"
                        >
                          {COMPANY_ICONS[companyName]}
                        </span>
                      ) : (
                        COMPANY_LOGOS[companyName] && (
                          <img
                            src={COMPANY_LOGOS[companyName]}
                            alt={`${companyName} logo`}
                            className="project-stage-card__logo"
                          />
                        )
                      )}
                      <span className="project-stage-card__company">{companyName}</span>
                      <span className="project-stage-card__year-inline">{yearOnly(project)}</span>
                    </div>
                    {isFirstForCompany && COMPANY_TENURES[companyName] && (
                      <span className="project-stage-card__tenure">{COMPANY_TENURES[companyName]}</span>
                    )}
                  </div>
                )}

                <div className="project-card-row">
                  <ProjectCard
                    data={project}
                    variant="large"
                    buttonType="button"
                    onClick={
                      NO_CASE_STUDY_IDS.has(project.id)
                        ? undefined
                        : () => handleCardClick(project.id)
                    }
                    showDivider={false}
                  />
                  {project.story && (
                    <div
                      // `is-active` drives the unfurl. It requires the section
                      // to actually be on screen, not just a matching index —
                      // `activeIndex` is 0 from mount, so keying off it alone
                      // played the first note's animation at page load, before
                      // the project list had been scrolled to.
                      // Opposite the card. The card itself alternates sides
                      // (see .is-left / .is-right above), so matching parity
                      // here would pin the note to the same edge the card is
                      // already against, with the whole of the page's spare
                      // width sitting empty on the other side. Inverting it
                      // puts the note in that space.
                      className={`project-story-note-wrap${lane < 0.5 ? " is-right" : " is-left"}${STICKY_STACK_ENABLED && isSectionPinned && index === activeIndex ? " is-active" : ""}`}
                      style={{
                        ["--note-bg" as string]: noteColorVar(index),
                      } as React.CSSProperties}
                    >
                      <div className="project-story-note">{project.story}</div>
                    </div>
                  )}
                </div>
              </CardShell>
            </div>
          );
        })}
      </div>

      <ProjectScrollIndicator
        activeIndex={activeIndex}
        progress={holdProgress}
        total={projectData.length}
        visible={STICKY_STACK_ENABLED && isSectionPinned}
      />
    </div>
  );
};

export default ProjectList;

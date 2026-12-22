import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import "../styles/MiniUpdates.scss";

interface MiniUpdate {
  /** A looping clip, played like a GIF. */
  video: string;
  poster?: string;
  meta: string;
  title: string;
  problem: string;
  result: string;
  /** A case study to read more in, if there is one. */
  link?: string;
}

/**
 * Smaller pieces of work, shown rather than written up: each is a short
 * looping clip with a line on the problem and a line on what changed.
 *
 * The case studies above make the argument at length. These sit under them
 * as proof of range, so they stay short on purpose.
 */
const UPDATES: MiniUpdate[] = [
  {
    video: "/project-imgs/engagement-agent/engagement-agent.mp4",
    meta: "Keka HR · 2026 · AI prototype",
    title: "An HR copilot that spots disengagement before people quit",
    problem: "HR teams only learn someone is disengaged once they've already resigned.",
    result: "A working chat prototype that shows HR who's at risk and walks a manager through the conversation.",
  },
  {
    video: "/project-imgs/kekawish/newwish.mp4",
    poster: "/project-imgs/kekawish/thumb-cr.webp",
    meta: "Keka HR · 2025 · Growth",
    title: "A wish interaction that brought the social wall back",
    problem: "Daily use of peer wishes on Keka's social wall had fallen by half.",
    result: "Wishes went from 15k to 116k, and active users from 5k to 31k.",
    link: "/project/7",
  },
];

/**
 * A clip that plays only while it's on screen, so two looping videos don't
 * download and run while the reader is elsewhere on the page. With reduced
 * motion it doesn't play on its own; the controls are there instead.
 */
const LoopingClip: React.FC<{ src: string; poster?: string; label: string }> = ({ src, poster, label }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <video
      ref={ref}
      className="mini-update__clip"
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      controls={reduced}
      aria-label={label}
    />
  );
};

const MiniUpdates: React.FC = () => (
  <section className="mini-updates" aria-labelledby="mini-updates-title">
    <div className="mini-updates__head">
      <h2 id="mini-updates-title" className="mini-updates__title">Mini updates</h2>
      <p className="mini-updates__lede">Smaller pieces, shown rather than written up.</p>
    </div>

    <div className="mini-updates__grid">
      {UPDATES.map((u) => (
        <article key={u.title} className="mini-update">
          <LoopingClip src={u.video} poster={u.poster} label={u.title} />
          <div className="mini-update__body">
            <span className="mini-update__meta">{u.meta}</span>
            <h3 className="mini-update__heading">{u.title}</h3>
            <p className="mini-update__line">
              <span className="mini-update__tag">Problem</span>
              {u.problem}
            </p>
            <p className="mini-update__line">
              <span className="mini-update__tag">Result</span>
              {u.result}
            </p>
            {u.link && (
              <Link to={u.link} className="mini-update__link">
                Read the case study <ArrowRight size={14} weight="bold" />
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default MiniUpdates;

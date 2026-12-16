import React, { useEffect, useRef, useState } from "react";
import "../styles/CustomVideo.scss";
import "../styles/HtmlAnimation.scss";

interface HtmlAnimationProps {
  src?: string;
  caption?: string;
  /** Width / height of the animation's stage in embed mode, e.g. "3 / 2". */
  ratio?: string;
}

/**
 * A self-contained HTML animation (one of the before → after pieces) shown in
 * a case study like a looping video.
 *
 * The page is loaded with `?embed`, which makes it fill the frame, loop, and
 * take `{ glificAnim: "pause" | "play" }` messages; it answers with
 * `{ glificAnim: "state", playing }`, so a click on the stage (which replays
 * it) keeps the button right.
 *
 * The iframe is only mounted once it scrolls into view: mounted with the rest
 * of the page, it would start out of sight.
 */
const HtmlAnimation: React.FC<HtmlAnimationProps> = ({ src, caption, ratio = "3 / 2" }) => {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.data?.glificAnim !== "state") return;
      setPlaying(Boolean(e.data.playing));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const toggle = () => {
    frame.current?.contentWindow?.postMessage({ glificAnim: playing ? "pause" : "play" }, window.location.origin);
    setPlaying(!playing);
  };

  const embedSrc = src ? `${src}${src.includes("?") ? "&" : "?"}embed` : undefined;

  return (
    <figure className="custom-video-figure html-animation" ref={ref}>
      <div className="video-container html-animation__frame" style={{ aspectRatio: ratio }}>
        {inView && embedSrc && <iframe ref={frame} src={embedSrc} title={caption || "Animation"} />}
        <button
          className="play-pause-btn"
          onClick={toggle}
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
};

export default HtmlAnimation;

import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ScrollReveal from "./ScrollReveal";
import GitHubCommitBoard, { useGitHubActivity } from "./GitHubCommitBoard";
import PixelGrass from "./PixelGrass";
import "../styles/Footer.scss";

// The photo strip belongs to the work page only. A case study opens over the
// work page, which stays mounted beneath it, so those routes keep the strip
// too — otherwise the footer under the home page would change on the way in
// and out of every case study.
const isWorkRoute = (pathname: string) =>
  pathname === "/" || pathname === "/home" || pathname.startsWith("/project/");

interface MarqueeImage {
  src: string;
  /** Rendered height in CSS px. */
  height: number;
  /** Rendered width at that height — the source aspect ratio, baked in. */
  width: number;
  caption: string;
}

/**
 * Served from /marquee rather than the originals in /gallery and
 * /figma-training: those are full-resolution because the gallery canvas zooms
 * into them, and at 220–340px tall here that was 4.4MB of image for a strip
 * nobody has scrolled to yet. These copies are 2x the rendered height — enough
 * for a retina screen — and come to 469KB.
 */
const MARQUEE_IMAGES: MarqueeImage[] = [
  { src: "/marquee/tabo.webp", height: 260, width: 390, caption: "Tabo, Himachal" },
  { src: "/marquee/config24.webp", height: 340, width: 432, caption: "Figma Config '24, IIT Delhi" },
  { src: "/marquee/switzerland.webp", height: 220, width: 200, caption: "Switzerland" },
  { src: "/marquee/indiana.webp", height: 300, width: 330, caption: "Indiana University, US" },
  { src: "/marquee/doodhpathri.webp", height: 260, width: 405, caption: "Doodhpathri, Kashmir" },
  { src: "/marquee/config25.webp", height: 340, width: 453, caption: "Figma Config '25, Microsoft Noida" },
  { src: "/marquee/eiffel.webp", height: 220, width: 275, caption: "Eiffel Tower" },
  { src: "/marquee/mumbai.webp", height: 300, width: 369, caption: "R&D Meetup, Mumbai" },
  { src: "/marquee/bir.webp", height: 260, width: 346, caption: "Bir, Himachal" },
  { src: "/marquee/hyderabad.webp", height: 340, width: 371, caption: "Friends of Figma, Hyderabad" },
];

/**
 * One frame of the strip. It holds its own width from the start, so the track
 * has its full length before a single image arrives — the images are
 * `width: auto`, so without this every frame was zero-wide until it loaded and
 * the whole strip snapped outwards as they came in.
 *
 * The dimensions go out as custom properties rather than as `width`/`height`
 * so the stylesheet can scale them down on a phone (see --marquee-scale in
 * Footer.scss). Setting them directly here would win over any media query, and
 * the alternative — measuring the viewport in JS — would need a resize
 * listener to stay right.
 */
const MarqueeFrame: React.FC<{ image: MarqueeImage }> = ({ image }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`footer-marquee-item${loaded ? " is-loaded" : ""}`}
      style={
        {
          "--frame-w": image.width,
          "--frame-h": image.height,
        } as React.CSSProperties
      }
    >
      {!loaded && <span className="footer-marquee-skeleton" aria-hidden="true" />}
      <span className="footer-marquee-caption">{image.caption}</span>
      <img
        src={image.src}
        alt={image.caption}
        width={image.width}
        height={image.height}
        // The strip sits below the fold on every page that shows it, so it
        // should cost nothing until someone scrolls that far.
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </div>
  );
};

const Footer: React.FC = () => {
  const location = useLocation();
  const showMarquee = isWorkRoute(location.pathname);
  const { activity, loading, failed } = useGitHubActivity();

  /* The handle's slot, filled with the account's own numbers. It holds the
     handle while the figure is on its way and if it never arrives, so the line
     is never empty and never jumps from one thing to nothing. */
  const commitSummary =
    loading || failed || !activity
      ? "@karan26796"
      : `${activity.totalCommits} contributions / 6 months`;

  return (
    // The shell bounds how far the footer rides over the page — see
    // .footer-shell in Footer.scss.
    <div className="footer-shell">
      <ScrollReveal
        className={`footer-container${showMarquee ? "" : " footer-container--no-marquee"}`}
        variant="fade"
      >
        {showMarquee && (
          <div className="footer-marquee" aria-hidden="true">
            <div className="footer-marquee-track">
              {[...MARQUEE_IMAGES, ...MARQUEE_IMAGES].map((img, i) => (
                <MarqueeFrame image={img} key={i} />
              ))}
            </div>
          </div>
        )}

        <div className="footer-bottom">
          <div className="footer-profile" id="contact">
            <div className="footer-profile-header">
              <img src="/gallery/profile.webp" alt="" className="footer-profile-avatar" />
              <div className="footer-profile-text">
                <span className="footer-profile-name">Karan Kapoor</span>
                {/* What the account has actually been doing, rather than what
                    it is called — the grid below is the same figure drawn out,
                    and the handle is a click away on any of the links. */}
                <span className="footer-profile-handle">{commitSummary}</span>
              </div>
            </div>
            <GitHubCommitBoard compact />
            <p className="footer-availability contact">
              I'm currently open to new roles,{" "}
              <a
                href="https://www.linkedin.com/in/karankapoorux/"
                target="_blank"
                rel="noopener noreferrer"
              >
                get in touch
              </a>
              !
            </p>
          </div>

          <div className="footer-link-groups">
            <div className="footer-link-column">
              <h6>Explore</h6>
              <Link to="/home">Home</Link>
              <Link to="/figma-training">Figma Training</Link>
              <Link to="/wallpapers">Wallpapers</Link>
              <Link to="/travel">Travel</Link>
              {/* <Link to="/archive">Archive</Link> */}
              {/* <Link to="/about">About</Link> */}
            </div>
            <div className="footer-link-column">
              <h6>Connect</h6>
              {/* <a href="/resume-view">Resume</a> */}
              <a href="https://calendly.com/notkarankapoor/30min" target="_blank" rel="noopener noreferrer">
                Schedule a chat
              </a>
              <a href="https://www.linkedin.com/in/karankapoorux/" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a href="https://x.com/kadankapoor" target="_blank" rel="noopener noreferrer">
                X / Twitter
              </a>
            </div>
          </div>
        </div>


        {/* Last thing on the page, growing out of the footer's bottom edge. */}
        <PixelGrass />
      </ScrollReveal>
    </div>
  );
};

export default Footer;

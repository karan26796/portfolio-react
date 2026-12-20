import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import "../styles/StoryChapter.scss";

interface StoryChapterProps {
  title: string;
  lede: string;
  /** An optional way on, e.g. to the Figma training page. */
  link?: { to: string; label: string };
  /** "large" for the page's close: hero-sized type, so it reads as an ending. */
  size?: "default" | "large";
}

/**
 * The heading that opens each part of the home page's story — the work, what
 * sits beyond it, the close — so the page reads as one argument rather than a
 * stack of sections. A title, one line under it, and at most one link.
 */
const StoryChapter: React.FC<StoryChapterProps> = ({ title, lede, link, size = "default" }) => (
  <header className={`story-chapter${size === "large" ? " story-chapter--large" : ""}`}>
    <h2 className="story-chapter__title">{title}</h2>
    <p className="story-chapter__lede">{lede}</p>
    {link && (
      <Link to={link.to} className="story-chapter__link">
        {link.label} <ArrowRight size={14} weight="bold" aria-hidden="true" />
      </Link>
    )}
  </header>
);

export default StoryChapter;

import React, { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import ScrollReveal from "../components/ScrollReveal";
import usePageSEO from "../utils/usePageSEO";
import { useSectionAccent } from "../utils/useSectionAccent";
import {
  formatWritingDate,
  hostedWritings,
  newWritingId,
  nextWriting,
  writingsNewestFirst,
} from "../utils/writings";
import "../styles/hero.scss";
import "../styles/Writing.scss";
import { PausableImage, PausableVideo } from "../components/MediaPlayToggle";

// The same wash the home and training pages use. Each note's own page takes
// one of the home page's section colours in turn.
const INTRO_ACCENT = "rgba(112, 0, 255, 0.07)";
const NOTE_ACCENTS = [
  "rgba(255, 138, 0, 0.09)",
  "rgba(0, 128, 128, 0.09)",
  "rgba(48, 164, 108, 0.13)",
  "rgba(0, 33, 54, 0.10)",
  "rgba(112, 0, 255, 0.07)",
];

const Writing: React.FC = () => {
  usePageSEO({
    title: "Writing | Karan Kapoor",
    description:
      "Short notes from Karan Kapoor on designing B2B SaaS products — users, adoption, AI, and the care that good design starts with.",
    canonicalUrl: "https://kadankapoor.com/writing",
  });

  useSectionAccent(INTRO_ACCENT);

  // Worked out once per visit: the most recent note, if it's under a week old.
  const [newId] = React.useState(() => newWritingId());

  // Old links to a note on this page (/writing#<id>) open its own page now.
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && hostedWritings.some((w) => w.id === id)) navigate(`/writing/${id}`, { replace: true });
  }, [location.hash, navigate]);

  return (
    <div className="writing-page">
      {/* The same masthead as the home and training pages — title, a grey line
          at the same size, then the paragraph. The type comes from hero.scss. */}
      <header className="writing-hero" data-accent={INTRO_ACCENT}>
        <div className="hero-text-content">
          <ScrollReveal delay={0}>
            <h1 className="hero-name">Writing</h1>
          </ScrollReveal>
          <ScrollReveal delay={120}>
            <p className="intro-paragraph">
              Short notes on things I've learned designing B2B products — mostly
              about the people on the other side of the screen.
            </p>
          </ScrollReveal>
        </div>
      </header>

      {/* A blog index: each note as its title and date, opening on its own
          page to read in full. */}
      <ol className="writing-list writing-list--index">
        {writingsNewestFirst().map((note) => {
          const isNew = note.id === newId;
          const inner = (
            <>
              <span className="writing-entry__title">{note.title}</span>
              <span className="writing-entry__end">
                {isNew && <span className="writing-entry__new">New</span>}
                <span className="writing-entry__arrow" aria-hidden="true">
                  {note.url ? "↗" : "→"}
                </span>
              </span>
            </>
          );
          return (
            <li key={note.id} className="writing-entry">
              {note.url ? (
                <a
                  href={note.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="writing-entry__link"
                  aria-label={`${note.title} (on LinkedIn, opens in a new tab)`}
                >
                  {inner}
                </a>
              ) : (
                <Link to={`/writing/${note.id}`} className="writing-entry__link">
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};

/**
 * One note on its own page. The dock above swaps its tabs for a back arrow
 * (to the list) and Next, as it does on a case study.
 */
export const WritingArticle: React.FC = () => {
  const { noteId } = useParams<{ noteId: string }>();
  // A piece that lives elsewhere has no page here.
  const note = hostedWritings.find((w) => w.id === noteId);
  const next = note ? nextWriting(note.id) : undefined;
  const plain = note?.body ? note.body.replace(/[#*_>`[\]()!-]/g, "").replace(/\s+/g, " ").trim() : "";

  usePageSEO({
    title: note ? `${note.title} | Karan Kapoor` : "Writing | Karan Kapoor",
    description: plain.length > 155 ? `${plain.slice(0, 152)}…` : plain,
    canonicalUrl: `https://kadankapoor.com/writing/${noteId ?? ""}`,
  });
  useSectionAccent(NOTE_ACCENTS[((note?.number ?? 1) - 1) % NOTE_ACCENTS.length]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [noteId]);

  if (!note) return <Navigate replace to="/writing" />;

  return (
    <div className="writing-page writing-page--article">
      <article className="writing-note writing-note--full" key={note.id}>
        <time className="writing-note__number" dateTime={note.date}>
          {formatWritingDate(note.date)}
        </time>
        <h1 className="writing-note__title">{note.title}</h1>
        <div className="writing-note__body">
          <ReactMarkdown>{note.body ?? ""}</ReactMarkdown>
        </div>
        {note.media && (
          <figure className="writing-note__figure">
            {note.media.type === "video" ? (
              <PausableVideo
                src={note.media.src}
                aria-label={note.media.alt}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
            ) : (
              <PausableImage src={note.media.src} alt={note.media.alt} loading="lazy" />
            )}
          </figure>
        )}
        {note.tags && note.tags.length > 0 && (
          <ul className="writing-note__tags" aria-label="Topics">
            {note.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </article>

      {next && next.id !== note.id && (
        <Link to={`/writing/${next.id}`} className="writing-next">
          <span className="writing-next__label">Next</span>
          <span className="writing-next__title">{next.title}</span>
        </Link>
      )}
    </div>
  );
};

export default Writing;

import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import StateCompare, { StateStep } from '../components/StateCompare';
import LockFlow, { FlowStep } from '../components/LockFlow';
import { useParams, useNavigate } from "react-router-dom";
import "../styles/ProjectDetails.scss";
import { useProjects } from "../utils/useProjects";
import { NO_CASE_STUDY_IDS, unlistedProjectSummaries } from "../utils/ProjectSummaries";
import ProjectDetailsSkeleton from "../components/ProjectDetailsSkeleton";
import CustomVideo from "../components/CustomVideo";
import HtmlAnimation from "../components/HtmlAnimation";
import ScrollyBeforeAfter, { ScrollyBeforeSlot, ScrollyAfterSlot } from "../components/ScrollyBeforeAfter";
import ScrollWipeCompare from "../components/ScrollWipeCompare";
import AwardProgramCTA from "../components/skeletons/AwardProgramCTA";
import AwardCard from "../components/skeletons/AwardCard";
import NomineeRow from "../components/skeletons/NomineeRow";
import ScrollReveal from "../components/ScrollReveal";
import AISummarizer from "../components/AISummarizer";
import ProjectSidePanel from "../components/ProjectSidePanel";
import { formatSectionTitle } from "../utils/formatSectionTitle";
import { toAccentTint } from "../utils/dominantColor";
import { PausableImage } from "../components/MediaPlayToggle";
// Projects that render as bespoke React pages instead of markdown.
const CUSTOM_PROJECTS: Record<string, React.ComponentType> = {};

// Projects with no case study are skipped in the reader's prev/next navigation.
const EXCLUDED_PROJECT_IDS = NO_CASE_STUDY_IDS;

// Deterministic slug from a heading's text
const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "section";

// Helper to extract <faq> data from markdown content and strip it from the body
const extractFAQ = (content: string | null) => {
  if (!content) return { cleanContent: content, faqData: null };
  const faqRegex = /(?:<section[^>]*>\s*)?<faq\s+data=(['"])(.*?)\1\s*><\/faq>(?:\s*<\/section>)?/s;
  const match = content.match(faqRegex);
  if (match && match[2]) {
    try {
      const parsed = JSON.parse(match[2]);
      const cleanContent = content.replace(faqRegex, '').trim();
      return { cleanContent, faqData: parsed };
    } catch (err) {
      console.error("Failed to parse FAQ JSON from markdown:", err);
    }
  }
  return { cleanContent: content, faqData: null };
};

/**
 * Puts every run of media between sections on a dark band.
 *
 * Case studies are written three ways — markdown images, <img caption>, and
 * <video>/<html-animation> — and only the last two used to get a band, so a
 * case study told in pictures had none and one told in animations was all
 * bands. Doing it here, on the source, makes it the same for all of them, and
 * lets a run of pictures share one band instead of each getting its own.
 *
 * Only outside a <section>: media inside one belongs to its argument and stays
 * with the prose. The blank lines around the contents are what let markdown
 * inside the <div> still be read as markdown.
 */
// The state compare counts as media too, line by line, so it gets a band.
const MEDIA_LINE = /^\s*(!\[|<img\b|<video\b|<html-animation\b|<div>\s*<html-animation\b|<\/?state-compare\b|<state-step\b)/;

const wrapMediaInBands = (content: string | null): string | null => {
  if (!content) return content;
  const out: string[] = [];
  let depth = 0;
  let run: string[] | null = null;

  const flush = () => {
    if (!run) return;
    // Trailing blank lines belong after the band, not inside it.
    const trailing: string[] = [];
    while (run.length && run[run.length - 1].trim() === "") trailing.unshift(run.pop()!);
    out.push('<div class="cs-band cs-band--dark">', "", ...run, "", "</div>", ...trailing);
    run = null;
  };

  for (const line of content.split("\n")) {
    const opens = (line.match(/<section\b/g) || []).length;
    const closes = (line.match(/<\/section>/g) || []).length;
    if (depth === 0 && opens === 0 && MEDIA_LINE.test(line)) {
      (run ??= []).push(line);
    } else if (run && depth === 0 && opens === 0 && line.trim() === "") {
      run.push(line);
    } else {
      flush();
      out.push(line);
    }
    depth = Math.max(0, depth + opens - closes);
  }
  flush();
  return out.join("\n");
};

const ProjectDetails: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [markdownContent, setMarkdownContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  /**
   * Whether the cover has been scrolled past.
   *
   * The index of sections has nothing to point at while the reader is still on
   * the title and the cover image — the first heading is below both — so it
   * stays out of the way until the cover has left the top of the reader.
   */
  const [isPastCover, setIsPastCover] = useState(false);

  // Fetch the list of all projects dynamically
  const { projects: projectSummaries, loading: projectsLoading } = useProjects();

  // An unlisted project isn't in the list, but its page still opens by link.
  const projectSummary =
    projectSummaries.find((summary) => summary.id === projectId) ??
    unlistedProjectSummaries.find((summary) => summary.id === projectId);

  // Filter to only include projects that have valid case study content
  const validProjectList = projectSummaries
    .filter((p) => !EXCLUDED_PROJECT_IDS.has(p.id) && (p as any).hasCaseStudy !== false)
    .map((p) => ({
      id: p.id,
      title: p.title,
      company: p.company,
    }));

  const currentIndex = validProjectList.findIndex((p) => p.id === projectId);

  const handlePrev = () => {
    if (validProjectList.length === 0) return;
    const prevIdx = currentIndex > 0 ? currentIndex - 1 : validProjectList.length - 1;
    navigate(`/project/${validProjectList[prevIdx].id}`);
  };

  const handleNext = () => {
    if (validProjectList.length === 0) return;
    const nextIdx = currentIndex < validProjectList.length - 1 ? currentIndex + 1 : 0;
    navigate(`/project/${validProjectList[nextIdx].id}`);
  };

  const handleClose = () => {
    navigate("/home");
  };

  // The dock replaced the reader's own control bar, so back and forward now
  // arrive as events from it. Re-bound on every change to currentIndex, since
  // the handlers close over it.
  useEffect(() => {
    const prev = () => handlePrev();
    const next = () => handleNext();
    window.addEventListener("project:prev", prev);
    window.addEventListener("project:next", next);
    return () => {
      window.removeEventListener("project:prev", prev);
      window.removeEventListener("project:next", next);
    };
  });

  useEffect(() => {
    const root = bodyRef.current;
    if (!root) return;

    let ticking = false;

    const measure = () => {
      ticking = false;
      // The cover if there is one, otherwise the body itself — a project with
      // no image should still not show the index over its title.
      const anchor = coverRef.current ?? contentRef.current;
      if (!anchor) {
        setIsPastCover(true);
        return;
      }
      const rootTop = root.getBoundingClientRect().top;
      setIsPastCover(anchor.getBoundingClientRect().bottom <= rootTop + 8);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(measure);
    };

    measure();
    root.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      root.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // Re-measured once the markdown is in: the cover only exists after the
    // project's data has loaded, and its height decides where the line is.
  }, [markdownContent, projectsLoading]);

  /**
   * Locks the document's scroll while a case study is open.
   *
   * The home page deliberately stays mounted behind this overlay (see AppShell)
   * so that closing returns to it untouched — but it keeps its own scrollbar
   * while it is back there, and the reader has one of its own. That is two
   * scrollbars side by side, and a wheel gesture drives whichever happens to be
   * under the pointer: scroll over the reader and the case study moves, scroll
   * over the margin beside it and the page behind moves instead.
   *
   * Hiding the document's overflow leaves exactly one scroller. The browser
   * keeps the scroll offset of an element it has stopped scrolling, so the home
   * page is still where it was when the lock is lifted — nothing has to be
   * measured or restored by hand.
   */
  useEffect(() => {
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousPadding = root.style.paddingRight;

    // Taking the scrollbar away widens the viewport by its width, which shifts
    // the whole page sideways as the overlay opens. Padding by the difference
    // holds it still. It is 0 where scrollbars are overlaid, as on most Macs.
    const scrollbarWidth = window.innerWidth - root.clientWidth;

    root.style.overflow = "hidden";
    if (scrollbarWidth > 0) root.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      root.style.overflow = previousOverflow;
      root.style.paddingRight = previousPadding;
    };
  }, []);

  // The <faq> block is still pulled out of the markdown so it doesn't render
  // as literal markup in the body; nothing displays it any more. The media
  // bands go in here, before anything reads line numbers off the source, so
  // the headings, the index and the overview split all see the same text.
  const { cleanContent } = React.useMemo(() => {
    const { cleanContent: content } = extractFAQ(markdownContent);
    return { cleanContent: wrapMediaInBands(content) };
  }, [markdownContent]);

  useEffect(() => {
    const loadProjectContent = async () => {
      try {
        setLoading(true);

        // Fetch markdown statically from public folder
        const response = await fetch(`/projects/Project${projectId}.md`);

        if (!response.ok) {
          throw new Error('Case study content not available');
        }

        const text = await response.text();

        if (!text || text.trim().length === 0) {
          throw new Error('Case study content is empty');
        }

        setTimeout(() => {
          setMarkdownContent(text);
          setLoading(false);
        }, 200);

        if (bodyRef.current) {
          bodyRef.current.scrollTop = 0;
        } else {
          window.scrollTo(0, 0);
        }
      } catch (error) {
        console.error("Failed to load project content:", error);
        setMarkdownContent(null);
        setLoading(false);
      }
    };

    if (projectId && !CUSTOM_PROJECTS[projectId]) {
      loadProjectContent();
    } else {
      setLoading(false);
    }
  }, [projectId]);

  /**
   * The section headings, read straight out of the markdown.
   *
   * Both the index and the headings themselves take their ids from this one
   * list, so the two cannot disagree. It replaces an effect that assigned ids
   * to the rendered DOM: react-markdown builds fresh nodes on every render, so
   * anything written onto them from outside was discarded the next time the
   * component re-rendered — and since the effect only re-ran when the content
   * changed, the ids never came back.
   */
  const headings = React.useMemo(() => {
    if (!cleanContent) return [] as { text: string; id: string; line: number }[];

    const seen = new Map<string, number>();
    const found: { text: string; id: string; line: number }[] = [];

    cleanContent.split("\n").forEach((raw, index) => {
      const match = raw.match(/^###\s+(.+)$/);
      if (!match) return;

      const text = match[1].trim();
      const base = slugify(text);
      // A case study can use the same heading twice ("Final design" appears in
      // both halves of one of them), so repeats get a suffix.
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);

      found.push({ text, id: count > 0 ? `${base}-${count}` : base, line: index + 1 });
    });

    return found;
  }, [cleanContent]);

  /**
   * Heading id by its line in the markdown.
   *
   * The renderer looks itself up here rather than counting as it goes: React
   * can invoke a render pass more than once, and a shared counter drifts when
   * it does — the ids came out shifted by one heading each time.
   */
  const idByLine = React.useMemo(
    () => new Map(headings.map((h) => [h.line, h.id])),
    [headings]
  );

  /**
   * Scrolls a section to the top of the reader.
   *
   * Measured against the scroll container's own top rather than the viewport's:
   * the reader is its own scrolling element, and offsetting from the window
   * puts every heading behind its top edge.
   */
  const scrollToHeader = React.useCallback((id: string) => {
    const target = document.getElementById(id);
    const container = bodyRef.current;
    if (!target || !container) return;

    const delta =
      target.getBoundingClientRect().top - container.getBoundingClientRect().top;
    container.scrollTo({ top: container.scrollTop + delta - 24, behavior: "smooth" });
  }, []);

  // Bespoke React case-study pages bypass markdown pipeline
  const CustomPage = projectId ? CUSTOM_PROJECTS[projectId] : undefined;


  /**
   * The page wash, taken from the project's own colour.
   *
   * Set on the overlay rather than on :root: the home page stays mounted
   * underneath a case study and its own observer keeps writing --page-accent
   * there, so the two would overwrite each other. A custom property inherits,
   * so scoping it here gives the case study its own wash and leaves the page
   * below untouched.
   */
  const pageAccent = React.useMemo(
    () => toAccentTint(projectSummary?.bgColor || "#30a46c"),
    [projectSummary?.bgColor]
  );

  /**
   * The facts beside the summary: label on the left, value on the right.
   *
   * Built from whatever the project actually carries rather than from a fixed
   * list — a row with nothing behind it is worse than a missing row, and not
   * every project records its tools. `year` arrives pre-formatted as
   * "Company / 2026", so the year is taken off the end of it.
   */
  const heroMeta = React.useMemo(() => {
    if (!projectSummary) return [] as { label: string; value: string }[];
    const year = projectSummary.year?.split("/").pop()?.trim();
    return [
      { label: "Org", value: projectSummary.company || "" },
      { label: "Tools", value: (projectSummary.tools || []).join(", ") },
      { label: "Year", value: year || "" },
    ].filter((row) => row.value);
  }, [projectSummary]);

  // The docs format accents the lead-in of the headline. Our titles read
  // "Name : descriptor", so the name before the colon takes the accent rule
  // and the descriptor follows on its own line.
  // A title without a colon takes the company as its lead-in instead, so
  // every masthead opens with the same small label over the headline.
  const [titleLead, titleRest] = React.useMemo(() => {
    const raw = projectSummary?.title ?? "";
    const idx = raw.indexOf(":");
    if (idx === -1) {
      const company = projectSummary?.company?.trim();
      return company ? [company, raw] : [raw, ""];
    }
    return [raw.slice(0, idx).trim(), raw.slice(idx + 1).trim()];
  }, [projectSummary?.title, projectSummary?.company]);

  /**
   * The first section of the case study, lifted out into the overview card.
   *
   * Every case study opens with a <section> that states the problem and the
   * role, which is what the card under the masthead is for. The rest is
   * padded with as many blank lines as the overview took, so a heading below
   * still sits on the line `headings` recorded for it and resolves to the
   * same id the index points at.
   */
  const { overviewContent, bodyContent } = React.useMemo(() => {
    if (!cleanContent) return { overviewContent: null, bodyContent: cleanContent };
    const match = cleanContent.match(/^\s*<section>[\s\S]*?<\/section>/);
    if (!match) return { overviewContent: null, bodyContent: cleanContent };
    const overview = match[0];
    const lineBreaks = (overview.match(/\n/g) || []).length;
    return {
      overviewContent: overview,
      bodyContent: "\n".repeat(lineBreaks) + cleanContent.slice(overview.length),
    };
  }, [cleanContent]);

  /**
   * The project's primary colour, as the ground of the masthead and the dark
   * bands, and whichever of light or dark type reads better on it. The
   * accents run from deep greens to amber, so the type can't be fixed white.
   */
  const projectInk = projectSummary?.accentColor || "#1d2024";
  const bandType = React.useMemo(() => {
    const hex = projectInk.replace("#", "").slice(0, 6);
    const channel = (i: number) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
    // White type wherever it reaches 3:1, WCAG's minimum for large text: the
    // band's type is headings and short captions, and mid-tone blues and
    // teals read as dark grounds. Only light colours like amber get dark type.
    const onWhite = 1.05 / (luminance + 0.05);
    return onWhite >= 3
      ? { text: "#ffffff", muted: "rgba(255, 255, 255, 0.72)" }
      : { text: "#111111", muted: "rgba(17, 17, 17, 0.7)" };
  }, [projectInk]);

  /** Renderers shared by the overview card and the body, so both read alike. */
  const markdownComponents = React.useMemo(
    () =>
      ({
        // Keyed on where the heading sits in the source, which react-markdown
        // carries on the node — so a heading and its index entry always
        // resolve to the same anchor however often this re-renders.
        h3: ({ node, children, ...props }: any) => {
          const line = node?.position?.start?.line;
          const id =
            (line != null && idByLine.get(line)) || slugify(String(children));
          return (
            <ScrollReveal>
              <h3 {...props} id={id}>
                {formatSectionTitle(String(children))}
              </h3>
            </ScrollReveal>
          );
        },
        // A 🔴 lead-in marks "what didn't work" and its kin. It becomes the
        // label of a tinted panel, and the list under it a row of cards — see
        // `.is-flag` in ProjectDetails.scss.
        h4: ({ node, children, ...props }: any) => {
          const text = React.Children.toArray(children)
            .map((c) => (typeof c === "string" ? c : ""))
            .join("");
          const flagged = /^\s*🔴/u.test(text);
          return (
            <h4 {...props} className={flagged ? "is-flag" : undefined}>
              {flagged ? formatSectionTitle(text) : children}
            </h4>
          );
        },
        // "**Title** — detail" items, and "**Title**: detail" or
        // "**Title:** detail", which some case studies use instead. The title
        // and the detail get their own spans, so a list shown as cards puts
        // the title on its own line and drops the separator, while a plain
        // list reads exactly as written.
        li: ({ node, children, ...props }: any) => {
          const parts = React.Children.toArray(children);
          const lead = parts[0];
          const next = parts[1];
          if (React.isValidElement(lead) && lead.type === "strong") {
            const leadText = React.Children.toArray((lead.props as any).children)
              .map((c) => (typeof c === "string" ? c : ""))
              .join("");
            const colonInLead = /:\s*$/.test(leadText);
            const sep = typeof next === "string" ? next.match(/^\s*[—–:]\s*/) : null;
            if (sep || (colonInLead && typeof next === "string")) {
              const title = colonInLead ? leadText.replace(/:\s*$/, "") : null;
              const rest = (next as string).slice(sep ? sep[0].length : 0).replace(/^\s+/, "");
              return (
                <li {...props} className="has-lead">
                  {title !== null ? <strong>{title}</strong> : lead}
                  <span className="li-dash">{colonInLead || sep?.[0].includes(":") ? ": " : " — "}</span>
                  <span className="li-rest">
                    {rest}
                    {parts.slice(2)}
                  </span>
                </li>
              );
            }
          }
          return <li {...props}>{children}</li>;
        },
        img: ({ node, caption, alt, ...props }: any) => {
          const captionText = caption || alt || "";
          return (
            <ScrollReveal variant="image-reveal">
              <figure>
                <PausableImage alt={captionText} {...props} />
                {captionText && <figcaption>{captionText}</figcaption>}
              </figure>
            </ScrollReveal>
          );
        },
        // Media between sections is put on a dark band before rendering —
        // see wrapMediaInBands.
        video: ({ node, ...props }: any) => (
          <ScrollReveal variant="fade">
            <CustomVideo src={props.src} caption={props.caption} />
          </ScrollReveal>
        ),
        "html-animation": ({ node, ...props }: any) => (
          <HtmlAnimation src={props.src} caption={props.caption} ratio={props.ratio} />
        ),
        "scrolly-before-after": ({ node, children, ...props }: any) => (
          <ScrollyBeforeAfter
            before={props.before}
            after={props.after}
            beforelabel={props.beforelabel}
            afterlabel={props.afterlabel}
          >
            {children}
          </ScrollyBeforeAfter>
        ),
        "scrolly-step": ({ node, children }: any) => <>{children}</>,
        "scrolly-before": ScrollyBeforeSlot,
        "scrolly-after": ScrollyAfterSlot,
        "state-compare": ({ node, children }: any) => <StateCompare>{children}</StateCompare>,
        // Registered as itself: StateCompare finds its steps by this type.
        "state-step": StateStep as any,
        "lock-flow": ({ node, children, title, summary }: any) => (
          <LockFlow title={title} summary={summary}>{children}</LockFlow>
        ),
        // Registered as itself: LockFlow finds its steps by this type.
        "flow-step": FlowStep as any,
        "wipe-compare": ({ node, ...props }: any) => (
          <ScrollWipeCompare
            before={props.before}
            after={props.after}
            beforelabel={props.beforelabel}
            afterlabel={props.afterlabel}
            beforecaption={props.beforecaption}
            aftercaption={props.aftercaption}
          />
        ),
        "award-cta": ({ node, ...props }: any) => (
          <AwardProgramCTA label={props.label} variant={props.variant} />
        ),
        "award-card": ({ node, ...props }: any) => (
          <AwardCard
            title={props.title}
            description={props.description}
            tags={props.tags ? String(props.tags).split(",").map((t: string) => t.trim()) : undefined}
            editable={props.editable === "true"}
          />
        ),
        "nominee-row": ({ node, ...props }: any) => (
          <NomineeRow
            name={props.name}
            role={props.role}
            comment={props.comment}
            editable={props.editable === "true"}
          />
        ),
      }) as any,
    [idByLine]
  );

  return (
    <div
      className="reader-mode-overlay"
      style={
        {
          "--page-accent": pageAccent,
          "--project-ink": projectInk,
          "--band-text": bandType.text,
          "--band-muted": bandType.muted,
        } as React.CSSProperties
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="reader-mode-window">
        <div className="reader-mode-body" ref={bodyRef}>
          {CustomPage ? (
            <CustomPage />
          ) : loading || projectsLoading ? (
            <ProjectDetailsSkeleton />
          ) : !projectSummary || !markdownContent ? (
            <div className="error-message" style={{ padding: '4em 2em', textAlign: 'center' }}>
              <h3>Case study coming soon</h3>
              <p style={{ opacity: 0.7, marginTop: '0.5em' }}>This project does not have a detailed case study document yet.</p>
            </div>
          ) : (
            <>
              <div className="project-details-main-content">
                <div className="docs-layout">
                  {/* Left of the column on a wide screen, hidden below that —
                      see ProjectSidePanel.scss. */}
                  <ProjectSidePanel
                    headers={headings}
                    onHeaderClick={scrollToHeader}
                    scrollRootRef={bodyRef}
                    projectIndex={currentIndex + 1}
                    projectCount={validProjectList.length}
                    visible={isPastCover}
                  />

                  <div className="docs-main">
                    {/* The masthead: a full-bleed band in the project's
                        colour, title on the left and the summary and facts on
                        the right. Its bottom edge is cut on a slant, and the
                        overview card rises over it. It is also the cover the
                        side index waits for the reader to scroll past. */}
                    <header className="cs-masthead" ref={coverRef}>
                      <div className="cs-masthead__inner">
                        {/* The title alone, with no company or product
                            label above it: the Org row beside it names the
                            company. A title that splits on a colon shows only
                            the part after it. */}
                        <h1 className="cs-masthead__title">
                          <span className="cs-masthead__title-rest">{titleRest || titleLead}</span>
                        </h1>

                        {/* Everything you need before deciding to read on:
                            what the work was, then the facts of it. */}
                        <div className="cs-masthead__aside">
                          {projectSummary.description && (
                            <p className="cs-masthead__lede">{projectSummary.description}</p>
                          )}

                          {heroMeta.length > 0 && (
                            <dl className="cs-masthead__meta">
                              {heroMeta.map(({ label, value }) => (
                                <div className="cs-masthead__meta-row" key={label}>
                                  <dt>{label}</dt>
                                  <dd>{value}</dd>
                                </div>
                              ))}
                            </dl>
                          )}
                        </div>
                      </div>
                    </header>

                    {/* The overview card: the opening section of the case
                        study, overlapping the masthead. */}
                    {overviewContent && (
                      <div className="cs-overview">
                        <div className="cs-overview__body project-details">
                          <ReactMarkdown rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                            {overviewContent}
                          </ReactMarkdown>
                        </div>
                      </div>
                    )}

                    <div ref={contentRef} className="project-details">
                      {bodyContent ? (
                        <ReactMarkdown rehypePlugins={[rehypeRaw]} components={markdownComponents}>
                          {bodyContent}
                        </ReactMarkdown>
                      ) : <div>Project content not available</div>}
                    </div>

                    {/* Mounted, but its floating button is hidden on a case
                        study — see AISummarizer.scss. The summary card's pills
                        used to be the way in; with those gone nothing on this
                        page opens the chat, so this is here only to keep
                        listening for `open-agent-vinod`. */}
                    {markdownContent && (
                      <AISummarizer
                        text={markdownContent}
                        buttonLabel="Ask Agent Vinod"
                        pageType="project"
                        initialPrompts={[
                          "Can you summarize this project?",
                          "What was your role here?",
                          "What was the biggest challenge?"
                        ]}
                      />
                    )}

                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;

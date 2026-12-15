import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link, useNavigate, useSearchParams, type NavigateFunction } from "react-router-dom";
import { LOCATIONS, ASPECT_RATIOS } from "./Gallery";
import { getDominantPastelColor, toAccentTint } from "../utils/dominantColor";
import { DETAIL_ROWS, WALLPAPER_STORIES, formatDetail, mapLinkUrl } from "../data/wallpaperStories";
import "../styles/PhoneWallpapers.scss";

// The drawn maps carry their outlines with them, so they load only when a
// wallpaper is first turned over.
import WallpaperMap, { preloadMap } from "../components/WallpaperMap";

/**
 * Phone wallpapers, kept minimal: a phone frame on a light page with the
 * wallpapers running through it and on past its edges, a download button in
 * the screen's corner, square thumbnails to jump between them, and a way to
 * see them all at once.
 *
 *   /wallpapers       the carousel
 *   /wallpapers/all   every wallpaper as a grid; tapping one opens it in the
 *                     carousel (/wallpapers?p=<photo>)
 *
 * The carousel is a native horizontal scroller with snap points, so a swipe
 * on a phone feels like every other swipe on that phone. A mouse can drag it
 * too.
 */

const photoUrl = (n: number) => `/gallery/${n}.webp`;
const ratio = (n: number) => ASPECT_RATIOS[n] ?? 1.5;
const ALL = Object.keys(LOCATIONS).map(Number).sort((a, b) => a - b);

/**
 * Only photos already shaped for a phone: tall portraits, 2:3 or narrower.
 * Squarer portraits (4:5) and landscapes would lose too much of themselves
 * to a phone's crop. Add a tall photo to Gallery.tsx and it shows up here;
 * add a photo to WALLPAPER_ONLY below to have it here and not in the gallery.
 */
const MAX_PHONE_RATIO = 0.7;

/**
 * Photos that are wallpapers only, not part of the travel gallery: in
 * public/gallery/<n>.webp like the rest, named here. Always included,
 * whatever their shape.
 */
const WALLPAPER_ONLY: Record<number, string> = {
  44: "Mt Fuji, Japan",
  45: "Lake Kawaguchi, Japan",
  46: "Fushimi Inari, Kyoto, Japan",
  47: "Palais Garnier, Paris, France",
  48: "Tokyo skyline, Japan",
  49: "Hillside house in the forest - Munnar",
};

/** Wallpaper names that differ from the gallery's captions: every
 *  wallpaper names its country. */
const RENAMED: Record<number, string> = {
  2: "Chandratal lake, Himachal, India",
  3: "Langza, Spiti Valley, India",
  4: "Serolsar lake trek, Himachal, India",
  5: "Dhanushkodi, Tamil Nadu, India",
  9: "Kaza, Spiti Valley, India",
};

/** Every wallpaper's name. */
const NAMES: Record<number, string> = { ...LOCATIONS, ...WALLPAPER_ONLY, ...RENAMED };

/** The info button and the card it turns over (map, location, story).
 *  Off until the details in wallpaperStories.ts are filled in. */
const SHOW_INFO = false;

/** Kept in public/gallery and named above, but left out of the carousel. */
const HIDDEN = [44];

const phoneShaped = ALL.filter((n) => ratio(n) <= MAX_PHONE_RATIO);
/** The newest photos come in third: the carousel opens on the third
 *  wallpaper, so it opens on Lake Kawaguchi, with Paris fifth. */
const NEWEST = [45, 46, 47, 48];
export const PHONE_WALLPAPERS = [
  ...phoneShaped.slice(0, 2),
  ...NEWEST,
  ...phoneShaped.slice(2),
  ...Object.keys(WALLPAPER_ONLY)
    .map(Number)
    .filter((n) => !NEWEST.includes(n)),
].filter((n) => !HIDDEN.includes(n));

/** For the details form: every wallpaper, shown or hidden, with its name. */
export const EVERY_WALLPAPER = [...PHONE_WALLPAPERS, ...HIDDEN];
export const wallpaperName = (n: number) => NAMES[n] ?? `Photo ${n}`;

/** Everything, for whoever asks for it: the phone-shaped ones first, then the
 *  rest, centre-cropped by the phone like any wallpaper would be. */

/** The photo the carousel opens on (?p=…), if one was asked for. */
const useStartPhoto = () => {
  const [params] = useSearchParams();
  return Number(params.get("p")) || 0;
};

/** With nothing asked for, open on the third photo, so there are photos to
 *  the left of the phone as well as the right. */
const DEFAULT_START = 2;

/* ---------------------------------------------------------- transition */

/**
 * Moving between the carousel and the grid morphs one into the other: each
 * square thumbnail grows into its tile in the grid (and back), blurring as it
 * goes, while the rest of the grid blurs into focus. Done with the browser's
 * view transitions, where they exist; anywhere else it's a plain page change.
 *
 * Elements that share a view-transition-name (`wp-<photo>`) on both pages
 * are the ones that morph.
 */
const morphTo = (navigate: NavigateFunction, to: string) => {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduce) {
    navigate(to);
    return;
  }
  doc.startViewTransition(() => {
    flushSync(() => navigate(to));
  });
};

const morphName = (n: number) => ({ viewTransitionName: `wp-${n}` }) as React.CSSProperties;

/** The caption under the squares: the place and its country, e.g.
 *  "Mt Fuji, Japan" or "Kaza, India", leaving out the region in between. */
const place = (n: number) => {
  const parts = (NAMES[n] ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  return parts.length > 1 ? `${parts[0]}, ${parts[parts.length - 1]}` : parts[0] ?? "";
};

/* ---------------------------------------------------------------- wash */

/** Each wallpaper's tint, worked out once and kept. */
const tintCache = new Map<number, Promise<string>>();
const tintFor = (n: number) => {
  if (!tintCache.has(n)) {
    tintCache.set(
      n,
      getDominantPastelColor(photoUrl(n)).then((c) => (c === "transparent" ? "" : toAccentTint(c, 0.2)))
    );
  }
  return tintCache.get(n)!;
};

/**
 * Colours the page's top wash — the same one the other pages use (see
 * AppShell.scss) — from the photo on the phone, so the page takes on the
 * wallpaper's colour and eases into the next one as you swipe.
 */
const useWallpaperWash = (photo: number, set: number[]) => {
  useEffect(() => {
    let live = true;
    tintFor(photo).then((tint) => {
      if (live && tint) document.documentElement.style.setProperty("--page-accent", tint);
    });
    return () => {
      live = false;
    };
  }, [photo]);

  useEffect(() => {
    // Warm the rest, so swiping never waits on a colour.
    set.forEach(tintFor);
  }, [set]);

  useEffect(() => () => document.documentElement.style.removeProperty("--page-accent"), []);
};

/* ------------------------------------------------------------ downloads */

/**
 * How many times each wallpaper has been downloaded, from
 * /api/wallpaper-downloads. `null` until it answers, and for good if the
 * count store isn't set up, in which case no count is shown.
 */
const useDownloadCounts = (photos: number[]) => {
  const [counts, setCounts] = useState<Record<number, number> | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/wallpaper-downloads?ids=${photos.join(",")}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && d?.counts && setCounts(d.counts))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [photos]);
  const record = useCallback((photo: number) => {
    // Count it here at once; the server's answer then corrects it.
    setCounts((c) => (c ? { ...c, [photo]: (c[photo] ?? 0) + 1 } : c));
    fetch("/api/wallpaper-downloads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: photo }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.count === "number") setCounts((c) => ({ ...(c ?? {}), [photo]: d.count }));
      })
      .catch(() => {});
  }, []);
  return { counts, record };
};

const downloadsLabel = (n: number) => `${n.toLocaleString()} download${n === 1 ? "" : "s"}`;

/* ------------------------------------------------------------- carousel */

/** How much smaller each step away from the phone is, how many steps the
 *  shrinking carries on for, and how much each step fades. */
const SHRINK = 0.13;
const MAX_STEPS = 3;
const FADE = 0.18;

export const PhoneCarousel: React.FC = () => {
  const set = PHONE_WALLPAPERS;
  const startPhoto = useStartPhoto();
  const startIndex = startPhoto && set.includes(startPhoto) ? set.indexOf(startPhoto) : DEFAULT_START;

  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(startIndex);
  const total = set.length;
  const current = set[Math.min(active, total - 1)];
  useWallpaperWash(current, set);

  /**
   * Which wallpaper sits behind the phone's screen, and the size, place and
   * fade of every other one by how many steps it is from the phone.
   */
  const paint = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const mid = track.scrollLeft + track.clientWidth / 2;
    Array.from(track.children).forEach((el) => {
      const item = el as HTMLElement;
      const w = item.offsetWidth;
      // Signed distance from the phone, in slides: 0 behind the glass, ±1 the
      // next one out, ±2 the one after…
      const t = (item.offsetLeft + w / 2 - mid) / w;
      const u = Math.min(Math.abs(t), MAX_STEPS);
      const scale = 1 - SHRINK * u;
      // Each slide shrinks around its own centre, which would open the gaps
      // wider the further out you go. Pull it in by however much the slides
      // between it and the phone have shrunk, so the gaps stay even.
      const pull = w * SHRINK * (u * u) / 2 + w * SHRINK * MAX_STEPS * Math.max(0, Math.abs(t) - MAX_STEPS);
      const photo = item.firstElementChild as HTMLElement | null;
      if (!photo) return;
      photo.style.transform = `translateX(${(-Math.sign(t) * pull).toFixed(1)}px) scale(${scale.toFixed(3)})`;
      photo.style.opacity = (1 - FADE * u).toFixed(3);
    });
    setActive(nearestIndex(track));
  }, []);

  const scrollToIndex = useCallback((i: number, smooth = true) => {
    const track = trackRef.current;
    const item = track?.children[i] as HTMLElement | undefined;
    if (!track || !item) return;
    track.scrollTo({
      left: item.offsetLeft + item.offsetWidth / 2 - track.clientWidth / 2,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    scrollToIndex(startIndex, false);
    paint();
    // A new set is a new strip: re-centre on the photo carried across.
  }, [startIndex, set, scrollToIndex, paint]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), paint()));
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [paint]);

  // Keyboard, for anyone not swiping.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") scrollToIndex(Math.min(total - 1, active + 1));
      if (e.key === "ArrowLeft") scrollToIndex(Math.max(0, active - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, total, scrollToIndex]);

  // A mouse drags the strip like a finger would; snapping takes over on release.
  // A finger gets the phone's own swipe: it carries on with the flick's
  // momentum and settles on whichever photo it comes to rest near. A mouse
  // gets the same: the strip follows the drag, and on release it's thrown on
  // by the speed it was let go at, then settles.
  const drag = useRef<{ x: number; left: number; moved: number; lastX: number; lastT: number; v: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !trackRef.current) return;
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: 0, lastX: e.clientX, lastT: performance.now(), v: 0 };
    trackRef.current.classList.add("is-dragging");
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !trackRef.current) return;
    const dx = e.clientX - d.x;
    d.moved = Math.max(d.moved, Math.abs(dx));
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.v = d.v * 0.5 + ((e.clientX - d.lastX) / dt) * 0.5; // px per ms, smoothed
    d.lastX = e.clientX;
    d.lastT = now;
    trackRef.current.scrollLeft = d.left - dx;
  };
  const justDragged = useRef(false);
  const endDrag = () => {
    const d = drag.current;
    const track = trackRef.current;
    if (!d || !track) return;
    track.classList.remove("is-dragging");
    drag.current = null;
    justDragged.current = d.moved > 3;
    if (d.moved <= 3) return;
    // Where the throw would carry the strip in about a third of a second.
    const still = performance.now() - d.lastT > 80;
    // Capped at about three photos, so even a hard flick lands somewhere
    // you can still see coming.
    const slide = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 300;
    const throwPx = still ? 0 : Math.max(-3 * slide, Math.min(3 * slide, -d.v * 350));
    scrollToIndex(nearestIndex(track, track.scrollLeft + throwPx));
  };

  // Swiping across the squares moves the wallpapers too: a square's width
  // of drag is one wallpaper, and a flick carries on the way it does on the
  // wallpapers themselves. A tap without a drag still picks that square.
  const THUMB_STEP = 58; // one square and the gap after it, in px
  const thumbDrag = useRef<{ x: number; left: number; moved: number; lastX: number; lastT: number; v: number; scale: number } | null>(null);
  const thumbDragged = useRef(false);
  const onThumbsDown = (e: React.PointerEvent) => {
    const track = trackRef.current;
    if (!track || (e.pointerType === "mouse" && e.button !== 0)) return;
    const slide = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 300;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    thumbDrag.current = {
      x: e.clientX,
      left: track.scrollLeft,
      moved: 0,
      lastX: e.clientX,
      lastT: performance.now(),
      v: 0,
      scale: (slide + gap) / THUMB_STEP,
    };
    thumbDragged.current = false;
    const move = (ev: PointerEvent) => {
      const d = thumbDrag.current;
      if (!d || !trackRef.current) return;
      const dx = ev.clientX - d.x;
      d.moved = Math.max(d.moved, Math.abs(dx));
      if (d.moved <= 4) return;
      if (!thumbDragged.current) {
        thumbDragged.current = true;
        flip(false, true);
        trackRef.current.classList.add("is-dragging");
      }
      const t = performance.now();
      d.v = d.v * 0.5 + ((ev.clientX - d.lastX) / Math.max(1, t - d.lastT)) * 0.5;
      d.lastX = ev.clientX;
      d.lastT = t;
      trackRef.current.scrollLeft = d.left - dx * d.scale;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      const d = thumbDrag.current;
      const tr = trackRef.current;
      thumbDrag.current = null;
      // The click that ends a drag is ignored; any after it counts again.
      setTimeout(() => (thumbDragged.current = false), 0);
      if (!d || !tr || !thumbDragged.current) return;
      tr.classList.remove("is-dragging");
      const slide = (tr.firstElementChild as HTMLElement | null)?.offsetWidth ?? 300;
      const still = performance.now() - d.lastT > 80;
      const throwPx = still ? 0 : Math.max(-3 * slide, Math.min(3 * slide, -d.v * d.scale * 250));
      scrollToIndex(nearestIndex(tr, tr.scrollLeft + throwPx));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const now = useClock();
  const time = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M$/i, "");
  const date = now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });

  const { counts, record } = useDownloadCounts(set);
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    try {
      await saveCropped(current);
      record(current);
    } finally {
      setSaving(false);
    }
  };

  // The back of the wallpaper: map and story. `flipped` turns the screen
  // over; `cardOn` keeps the turning card in place until it has turned back.
  const [flipped, setFlipped] = useState(false);
  const [cardOn, setCardOn] = useState(false);
  const flipTimer = useRef<number>();
  const flip = useCallback((open: boolean, instant = false) => {
    window.clearTimeout(flipTimer.current);
    if (instant) {
      setFlipped(false);
      setCardOn(false);
      return;
    }
    if (open) {
      setCardOn(true);
      // A frame first, so the card is on screen face-up before it turns.
      requestAnimationFrame(() => requestAnimationFrame(() => setFlipped(true)));
    } else {
      setFlipped(false);
      flipTimer.current = window.setTimeout(() => setCardOn(false), 650);
    }
  }, []);
  // Moving to another wallpaper puts the card away at once: no turning back
  // over a photo that's already sliding off, and the next one shows straight
  // away rather than waiting behind the card.
  useEffect(() => {
    flip(false, true);
  }, [active, flip]);
  // The first few pixels of a swipe put the card away, so the strip moves
  // freely and the next photo is already there when it lands.
  useEffect(() => {
    const track = trackRef.current;
    if (!cardOn || !track) return;
    const from = track.scrollLeft;
    const onScroll = () => {
      if (Math.abs(track.scrollLeft - from) > 12) flip(false, true);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, [cardOn, flip]);
  useEffect(() => {
    if (!flipped) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && flip(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, flip]);
  const story = WALLPAPER_STORIES[current];
  // The map for the wallpaper on screen starts loading now, so it's there
  // by the time the card turns over.
  useEffect(() => {
    if (SHOW_INFO && story) preloadMap(current);
  }, [current, story]);
  // Jumping to another wallpaper (thumbnail, neighbour, arrow key) puts the
  // card away before the strip starts to move.
  const goTo = useCallback(
    (i: number) => {
      flip(false, true);
      scrollToIndex(i);
    },
    [flip, scrollToIndex]
  );

  return (
    <section className="pw" aria-roledescription="carousel" aria-label="Phone wallpapers">
      {/* The wallpapers run in one strip across the page. The phone sits
          over the middle of it as a frame: whichever photo is behind the
          glass is the one on the lock screen, and its neighbours carry on
          outside the frame either side. The frame lets touches through to
          the strip, all but the download button. */}
      <div className="pw-stage">
        <div
          ref={trackRef}
          className={`pw-track${cardOn ? " has-card" : ""}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
        >
          {set.map((n, i) => (
            // Each photo sits in a plain slide that never moves on its own:
            // the strip snaps to the slides, and only the photo inside
            // shrinks and fades. Safari snaps to where things are drawn, so
            // snapping to the shrinking photos themselves left it off-centre.
            <div key={n} className={`pw-slide${i === active ? " is-active" : ""}`}>
              <img
                src={photoUrl(n)}
                alt={i === active ? NAMES[n] : ""}
                // With every photo in the strip, only the ones near the phone
                // load up front; the rest load as the strip comes to them.
                loading={Math.abs(i - active) <= 2 ? "eager" : "lazy"}
                draggable={false}
                onClick={() => {
                  if (justDragged.current) return;
                  if (i !== active) goTo(i);
                }}
              />
            </div>
          ))}
        </div>

        <div className={`pw-phone${cardOn ? " has-card" : ""}`}>
          {cardOn && story && (
            <div className={`pw-card${flipped ? " is-flipped" : ""}`}>
              <img className="pw-card__front" src={photoUrl(current)} alt="" draggable={false} />
              <div
                className="pw-card__back"
                role="dialog"
                aria-label={`About ${NAMES[current]}`}
              >
                <div className="pw-card__map">
                  <WallpaperMap photo={current} />
                </div>
                <div className="pw-card__text">
                  <dl className="pw-card__details">
                    {DETAIL_ROWS.filter((r) => story[r.key]).map((r) => (
                      <div key={r.key} className={`pw-card__row pw-card__row--${r.key}`}>
                        <dt>{r.label}</dt>
                        <dd>{formatDetail(r.key, story[r.key])}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="pw-card__meta">
                    <a href={mapLinkUrl(story)} target="_blank" rel="noopener noreferrer">
                      Open in Google Maps
                    </a>
                    {counts && <span>{downloadsLabel(counts[current] ?? 0)}</span>}
                  </div>
                </div>
              </div>
            </div>
          )}
          <span className="pw-island" aria-hidden="true" />
          <span className="pw-lock" aria-hidden="true">
            <span className="pw-lock__date">{date}</span>
            <span className="pw-lock__time">{time}</span>
          </span>
          {SHOW_INFO && story && (
            <button
              type="button"
              className={`pw-info${flipped ? " is-on" : ""}`}
              onClick={() => flip(!flipped)}
              aria-label={flipped ? "Back to the wallpaper" : `About ${NAMES[current]}`}
              aria-expanded={flipped}
              title={flipped ? "Back" : "About this photo"}
            >
              {flipped ? <CloseGlyph /> : <InfoGlyph />}
            </button>
          )}
          <button
            type="button"
            className="pw-save"
            onClick={save}
            disabled={saving}
            aria-label={`Download ${NAMES[current]} wallpaper`}
            title={counts ? `Download · ${downloadsLabel(counts[current] ?? 0)}` : "Download"}
          >
            <DownloadGlyph />
          </button>
          <span className="pw-homebar" aria-hidden="true" />
        </div>
      </div>

      <ThumbStrip
        set={set}
        active={active}
        onPick={(i) => {
          if (!thumbDragged.current) goTo(i);
        }}
        onPointerDown={onThumbsDown}
      />

      <p className="pw-place" aria-live="polite">
        {place(current)}
      </p>
    </section>
  );
};

/* -------------------------------------------------------------- thumbs */

const THUMB_WINDOW = 5;

/**
 * Five squares at a time, the current photo's the largest and each step away
 * a size smaller. The five slide along with the phone, so as you move,
 * squares leave at one end and the next photos arrive at the other.
 */
const ThumbStrip: React.FC<{
  set: number[];
  active: number;
  onPick: (i: number) => void;
  onPointerDown?: (e: React.PointerEvent) => void;
}> = ({ set, active: rawActive, onPick, onPointerDown }) => {
  // On the end card, the strip rests on the last photo.
  const active = Math.min(rawActive, set.length - 1);
  const start = Math.max(0, Math.min(active - Math.floor(THUMB_WINDOW / 2), set.length - THUMB_WINDOW));
  const shown = set.slice(start, start + THUMB_WINDOW);
  return (
    <ul className="pw-thumbs" aria-label="Wallpapers" onPointerDown={onPointerDown}>
      {shown.map((n, j) => {
        const i = start + j;
        const d = Math.min(2, Math.abs(i - active));
        return (
          <li key={n}>
            <button
              type="button"
              className={`pw-thumb pw-thumb--d${d}`}
              onClick={() => onPick(i)}
              aria-label={NAMES[n]}
              aria-current={i === active}
            >
              <img src={photoUrl(n)} alt="" draggable={false} style={morphName(n)} />
            </button>
          </li>
        );
      })}
    </ul>
  );
};

/* ----------------------------------------------------------------- grid */

export const PhoneWallpaperGrid: React.FC = () => {
  const navigate = useNavigate();
  const set = PHONE_WALLPAPERS;
  useWallpaperWash(set[0], set);
  // Arrives from the carousel, which may have been scrolled.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <section className="pw pw--grid">
      <Link
        to="/wallpapers"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          morphTo(navigate, "/wallpapers");
        }}
        className="pw-back"
        aria-label="Back to wallpapers"
        title="Back"
      >
        <BackGlyph />
      </Link>
      <ul className="pw-grid">
        {set.map((n, i) => (
          <li key={n} style={{ "--i": i } as React.CSSProperties}>
            <button
              type="button"
              onClick={() => morphTo(navigate, `/wallpapers?p=${n}`)}
              aria-label={`Open ${NAMES[n]}`}
            >
              <img src={photoUrl(n)} alt="" loading={i < 12 ? "eager" : "lazy"} style={morphName(n)} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

/* -------------------------------------------------------------- helpers */

/** The slide nearest the middle, now or with the strip scrolled to `left`. */
const nearestIndex = (track: HTMLElement, left = track.scrollLeft) => {
  const mid = left + track.clientWidth / 2;
  let best = 0;
  let bestDist = Infinity;
  Array.from(track.children).forEach((el, i) => {
    const item = el as HTMLElement;
    const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - mid);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
};

const useClock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
};

/**
 * Centre-crops the photo to the visitor's phone screen — or a typical one
 * when they're on something else — at the photo's full resolution, the same
 * crop the preview shows.
 */
async function saveCropped(photo: number) {
  const w = window.screen?.width || 393;
  const h = window.screen?.height || 852;
  const onPhone = window.innerWidth < 768 && h > w;
  const aspect = onPhone ? w / h : 9 / 19.5;

  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = photoUrl(photo);
  });
  const ir = img.naturalWidth / img.naturalHeight;
  const sw = ir > aspect ? img.naturalHeight * aspect : img.naturalWidth;
  const sh = ir > aspect ? img.naturalHeight : img.naturalWidth / aspect;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw);
  canvas.height = Math.round(sh);
  canvas
    .getContext("2d")!
    .drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), "image/jpeg", 0.92));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `wallpaper-${place(photo).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const DownloadGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </svg>
);



const InfoGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7.5v.01" />
  </svg>
);

const CloseGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const BackGlyph = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EVERY_WALLPAPER, wallpaperName } from "./PhoneWallpapers";
import type { WallpaperStory } from "../data/wallpaperStories";
import "../styles/WallpaperDetailsForm.scss";

/**
 * /wallpapers/details — a form for the details on the back of each wallpaper:
 * where and when it was taken, the gear, how long it took to get there and
 * the story. Saving writes src/data/wallpaperDetails.json, which the
 * wallpapers page reads.
 *
 * Only on the local dev server (npm run dev): the endpoint it saves through
 * lives in vite.config.ts, and the route isn't in the built site.
 */

type Details = Record<string, WallpaperStory>;

const ENDPOINT = "/__dev/wallpaper-details";
const DEFAULT_GEAR = "Sony a6500";

/** "32.2276, 78.0718" (as Google Maps copies it) → numbers, or nothing. */
const parseCoords = (text: string): { lat?: number; lng?: number } => {
  const m = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/);
  return m ? { lat: Number(m[1]), lng: Number(m[2]) } : {};
};

const WallpaperDetailsForm: React.FC = () => {
  const [details, setDetails] = useState<Details | null>(null);
  // Coordinates as typed, so a half-pasted value isn't thrown away.
  const [coords, setCoords] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetch(ENDPOINT)
      .then((r) => r.json())
      .then((data: Details) => {
        setDetails(data);
        setCoords(
          Object.fromEntries(
            Object.entries(data).map(([n, s]) => [n, s.lat != null && s.lng != null ? `${s.lat}, ${s.lng}` : ""])
          )
        );
      })
      .catch(() => setStatus("error"));
  }, []);

  const update = (n: number, patch: Partial<WallpaperStory>) => {
    setDetails((d) => {
      const prev = d?.[n] ?? { location: "", gear: DEFAULT_GEAR };
      return { ...d, [n]: { ...prev, ...patch } };
    });
    setDirty(true);
    setStatus("idle");
  };

  const save = async () => {
    if (!details) return;
    setStatus("saving");
    // Empty fields are left out, so the card skips their rows.
    const clean: Details = {};
    for (const n of EVERY_WALLPAPER) {
      const s = details[n];
      if (!s) continue;
      const entry = Object.fromEntries(
        Object.entries(s).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
      ) as WallpaperStory;
      if (Object.keys(entry).length) clean[n] = entry;
    }
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clean),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("saved");
      setDirty(false);
    } catch {
      setStatus("error");
    }
  };

  // ⌘S / Ctrl+S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!details) {
    return (
      <div className="wpd">
        <p className="wpd__note">
          {status === "error"
            ? "Couldn't load the details. This form only works on the local dev server (npm run dev)."
            : "Loading…"}
        </p>
      </div>
    );
  }

  return (
    <div className="wpd">
      <header className="wpd__head">
        <h1>Wallpaper details</h1>
        <p className="wpd__note">
          What shows on the back of each wallpaper. Empty fields are left off the card. Saving writes{" "}
          <code>src/data/wallpaperDetails.json</code>; commit and push it to put the details live.
        </p>
      </header>

      <ol className="wpd__list">
        {EVERY_WALLPAPER.map((n) => {
          const s = details[n] ?? { location: "", gear: DEFAULT_GEAR };
          const id = (f: string) => `wpd-${n}-${f}`;
          return (
            <li key={n} className="wpd__item">
              <Link to={`/wallpapers?p=${n}`} className="wpd__photo" title="Open on the wallpapers page">
                <img src={`/gallery/${n}.webp`} alt="" loading="lazy" />
              </Link>
              <div className="wpd__fields">
                <h2>
                  {wallpaperName(n)} <span>#{n}</span>
                </h2>

                <label htmlFor={id("location")}>Location</label>
                <input
                  id={id("location")}
                  value={s.location ?? ""}
                  placeholder="Kaza, Himachal Pradesh, India"
                  onChange={(e) => update(n, { location: e.target.value })}
                />

                <div className="wpd__pair">
                  <div>
                    <label htmlFor={id("date")}>Date of capture</label>
                    <input
                      id={id("date")}
                      value={s.date ?? ""}
                      placeholder="2018-10-14, 2018-10 or 2018"
                      onChange={(e) => update(n, { date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor={id("gear")}>Gear</label>
                    <input
                      id={id("gear")}
                      value={s.gear ?? ""}
                      placeholder={DEFAULT_GEAR}
                      onChange={(e) => update(n, { gear: e.target.value })}
                    />
                  </div>
                </div>

                <div className="wpd__pair">
                  <div>
                    <label htmlFor={id("journey")}>Getting there</label>
                    <input
                      id={id("journey")}
                      value={s.journey ?? ""}
                      placeholder="38 hrs from Delhi"
                      onChange={(e) => update(n, { journey: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor={id("coords")}>Coordinates</label>
                    <input
                      id={id("coords")}
                      value={coords[n] ?? ""}
                      placeholder="32.2276, 78.0718"
                      onChange={(e) => {
                        const text = e.target.value;
                        setCoords((c) => ({ ...c, [n]: text }));
                        const { lat, lng } = parseCoords(text);
                        update(n, { lat, lng });
                      }}
                    />
                  </div>
                </div>

                <label htmlFor={id("story")}>Story</label>
                <textarea
                  id={id("story")}
                  rows={3}
                  value={s.story ?? ""}
                  placeholder="A few lines about the place and the moment."
                  onChange={(e) => update(n, { story: e.target.value })}
                />
              </div>
            </li>
          );
        })}
      </ol>

      <p className="wpd__note wpd__tip">
        Coordinates: right-click the spot in Google Maps and click the numbers at the top of the menu to copy
        them. They set the "Open in Google Maps" link; a place new to the drawn maps needs{" "}
        <code>node scripts/build-wallpaper-maps.mjs</code> run once.
      </p>

      <div className="wpd__bar">
        <span className={`wpd__status wpd__status--${status}`}>
          {status === "saving" && "Saving…"}
          {status === "saved" && "Saved"}
          {status === "error" && "Couldn't save"}
          {status === "idle" && (dirty ? "Unsaved changes" : "")}
        </span>
        <button type="button" onClick={save} disabled={status === "saving"}>
          Save
        </button>
      </div>
    </div>
  );
};

export default WallpaperDetailsForm;

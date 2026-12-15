import DETAILS from "./wallpaperDetails.json";

/**
 * The back of each phone wallpaper: where it was taken and a few lines about
 * it. Shown when a wallpaper is flipped over with the info button.
 *
 * The details live in wallpaperDetails.json, one entry per photo number.
 * Fill them in with the form at /wallpapers/details on the local dev server
 * (npm run dev), which saves straight into that file; or edit it by hand.
 *
 * The card lists them as label and value: Location, Captured, Gear, Getting
 * there, then the story. Leave a detail empty and its row isn't shown.
 *
 * `lat`/`lng` is the spot "Open in Google Maps" goes to, and where the drawn
 * map is centred (scripts/build-wallpaper-maps.mjs).
 */
export type WallpaperStory = {
  lat?: number;
  lng?: number;
  location: string;
  /** When it was taken, as a date (2018-10-14), a month (2018-10) or a year. */
  date?: string;
  gear?: string;
  /** How long it took to get there, e.g. "38 hrs from Delhi". */
  journey?: string;
  story?: string;
};

/** The rows of the card, in order. */
export const DETAIL_ROWS: { key: keyof WallpaperStory; label: string }[] = [
  { key: "location", label: "Location" },
  { key: "date", label: "Captured" },
  { key: "gear", label: "Gear" },
  { key: "journey", label: "Getting there" },
  { key: "story", label: "Story" },
];

/** Every photo with at least a location. */
export const WALLPAPER_STORIES: Record<number, WallpaperStory> = Object.fromEntries(
  Object.entries(DETAILS as Record<string, WallpaperStory>)
    .filter(([, s]) => s.location?.trim())
    .map(([n, s]) => [Number(n), s])
);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** A detail as the card shows it: "2018-10-14" reads "14 Oct 2018". */
export const formatDetail = (key: keyof WallpaperStory, value: unknown): string => {
  const text = String(value ?? "").trim();
  if (key !== "date") return text;
  const m = text.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
  if (!m) return text;
  const [, y, mo, day] = m;
  return [day ? Number(day) : "", mo ? MONTHS[Number(mo) - 1] : "", y].filter(Boolean).join(" ");
};

/** The same spot, opened in Google Maps itself. */
export const mapLinkUrl = (s: WallpaperStory) =>
  s.lat != null && s.lng != null
    ? `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.location)}`;

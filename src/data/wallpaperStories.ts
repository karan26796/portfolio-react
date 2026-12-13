/**
 * The back of each phone wallpaper: where it was taken and a few lines about
 * it. Shown when a wallpaper is flipped over with the info button.
 *
 * The card lists the details as label and value: Location, Year, Camera,
 * Getting there, then the story. Leave a detail out and its row isn't shown.
 *
 * `lat`/`lng` is the spot "Open in Google Maps" goes to. The drawn map on
 * the card is built separately, by scripts/build-wallpaper-maps.mjs.
 *
 * The stories are first drafts about each place: rewrite them in your own
 * words with what actually happened when you took the photo.
 */
export type WallpaperStory = {
  lat: number;
  lng: number;
  location: string;
  year?: string;
  camera?: string;
  /** How long it took to get there, e.g. "38 hrs from Delhi". */
  journey?: string;
  story?: string;
};

/** The rows of the card, in order. */
export const DETAIL_ROWS: { key: keyof WallpaperStory; label: string }[] = [
  { key: "location", label: "Location" },
  { key: "year", label: "Year" },
  { key: "camera", label: "Camera" },
  { key: "journey", label: "Getting there" },
  { key: "story", label: "Story" },
];

export const WALLPAPER_STORIES: Record<number, WallpaperStory> = {
  // Chandratal lake, Himachal
  2: {
    lat: 32.4753,
    lng: 77.6169,
    location: "Chandratal lake, Himachal Pradesh, India",
    story:
      "Meadows below Chandratal, the moon lake, at about 4,300 m in Lahaul–Spiti. In summer the slopes fill with yellow flowers and the herders' horses graze in the open.",
  },
  // Langza, Spiti Valley
  3: {
    lat: 32.2706,
    lng: 78.0786,
    location: "Langza, Himachal Pradesh, India",
    story:
      "Langza, a village of a few dozen homes high above Kaza, known for the marine fossils in its fields and the large Buddha statue that looks over the valley.",
  },
  // Serolsar lake trek, Himachal
  4: {
    lat: 31.5375,
    lng: 77.4167,
    location: "Serolsar lake, Himachal Pradesh, India",
    story:
      "On the trail from Jalori Pass to Serolsar lake, through oak and deodar forest. Clouds roll in over the ridges most afternoons; this was a campsite on the way.",
  },
  // Dhanushkodi, Rameswaram
  5: {
    lat: 9.1797,
    lng: 79.4183,
    location: "Dhanushkodi, Tamil Nadu, India",
    story:
      "Dhanushkodi, at the very tip of Rameswaram island, where the Bay of Bengal meets the Indian Ocean. The town was lost to a cyclone in 1964; the light at sunset is what's left.",
  },
  // Kaza, Spiti Valley
  9: {
    lat: 32.2276,
    lng: 78.0718,
    location: "Kaza, Himachal Pradesh, India",
    // From your example: check these.
    year: "2018",
    camera: "Sony a6500",
    journey: "38 hrs from Delhi",
    story:
      "Prayer flags over a lane in Kaza, the main town of Spiti. Everything in the valley passes through here: buses, supplies and travellers heading further up.",
  },
  // Mt Fuji down Honcho Street, Fujiyoshida
  44: {
    lat: 35.493,
    lng: 138.8041,
    location: "Honcho Street, Fujiyoshida, Japan",
  },
  // Lake Kawaguchi
  45: {
    lat: 35.512,
    lng: 138.755,
    location: "Lake Kawaguchi, Yamanashi, Japan",
  },
  // Fushimi Inari
  46: {
    lat: 34.9671,
    lng: 135.7745,
    location: "Fushimi Inari Taisha, Kyoto, Japan",
  },
  // Palais Garnier
  47: {
    lat: 48.872,
    lng: 2.3317,
    location: "Palais Garnier, Paris, France",
  },
};

/** The same spot, opened in Google Maps itself. */
export const mapLinkUrl = (s: WallpaperStory) =>
  `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`;

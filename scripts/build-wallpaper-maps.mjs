#!/usr/bin/env node
/**
 * Builds the little illustrated maps on the back of each phone wallpaper.
 *
 * For each place it asks OpenStreetMap (through the Overpass API) for the
 * water, rivers, roads, trails, buildings, glaciers and coastline around the
 * spot, projects them into a 360×360 box, and writes the outlines as SVG path
 * data to src/data/maps/<photo>.json, one file per place. The page then draws
 * them in its own colours (src/components/WallpaperMap.tsx), so nothing is
 * fetched from a map service when someone visits.
 *
 *   node scripts/build-wallpaper-maps.mjs          places with no map yet
 *   node scripts/build-wallpaper-maps.mjs 48 49    just these photos
 *   node scripts/build-wallpaper-maps.mjs --all    every place again
 *
 * Places come from PLACES below, then any photo in wallpaperDetails.json with
 * coordinates (filled in on the details form). Map data © OpenStreetMap
 * contributors, ODbL.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(here, "../src/data/maps");
const DETAILS = resolve(here, "../src/data/wallpaperDetails.json");
const SIZE = 360;

/**
 * Photo number → the area to draw. `lat`/`lng` is the middle of the map and
 * `span` its width and height in degrees of latitude. `feature` is the OSM
 * way that gets the dotted outline (the lake itself), if there is one.
 */
const PLACES = {
  2: { name: "Chandratal", lat: 32.481, lng: 77.6146, span: 0.026, feature: "way/40003601" },
  3: { name: "Langza", lat: 32.2756, lng: 78.0858, span: 0.009 },
  4: { name: "Serolsar Lake", lat: 31.5375, lng: 77.4167, span: 0.0028, feature: "way/310175044" },
  5: { name: "Dhanushkodi", lat: 9.175, lng: 79.42, span: 0.1 },
  9: { name: "Kaza", lat: 32.2276, lng: 78.0718, span: 0.014 },
  44: { name: "Honcho Street", lat: 35.493, lng: 138.8041, span: 0.008 },
  45: { name: "Lake Kawaguchi", lat: 35.512, lng: 138.755, span: 0.06, feature: "relation/2313174" },
  46: { name: "Fushimi Inari", lat: 34.9671, lng: 135.7745, span: 0.012 },
  47: { name: "Palais Garnier", lat: 48.872, lng: 2.3317, span: 0.006, feature: "way/54667456" },
};

const ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];

async function overpass(query) {
  for (const url of ENDPOINTS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "portfolio-wallpaper-maps" },
        body: "data=" + encodeURIComponent(query),
      });
      const text = await res.text();
      if (res.ok && text.trim().startsWith("{")) return JSON.parse(text);
      await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)));
    }
  }
  throw new Error("Overpass did not answer");
}

const layerOf = (t = {}) => {
  if (t.natural === "coastline") return "coast";
  if (t.place === "island" || t.place === "islet") return "island";
  if (t.natural === "glacier") return "glacier";
  if (t.natural === "water" || t.waterway === "riverbank" || t.landuse === "reservoir") return "water";
  if (t.natural === "sand" || t.natural === "beach") return "sand";
  if (t.waterway === "river") return "river";
  if (t.waterway === "stream" || t.waterway === "canal") return "stream";
  if (t.building) return "building";
  if (t.highway) {
    if (["path", "footway", "track", "bridleway", "steps"].includes(t.highway)) return "trail";
    return "road";
  }
  if (t.railway) return "road";
  return null;
};

const AREAS = new Set(["island", "glacier", "water", "sand", "building"]);

function build(place, data) {
  const { lat, lng, span } = place;
  const kx = Math.cos((lat * Math.PI) / 180);
  const x = (lon) => ((lon - lng) * kx) / span * SIZE + SIZE / 2;
  const y = (la) => SIZE / 2 - ((la - lat) / span) * SIZE;
  const pt = (p) => [Math.round(x(p.lon) * 10) / 10, Math.round(y(p.lat) * 10) / 10];

  // Keeps the file small in busy towns: shapes wholly outside the square,
  // and areas too small to see (most buildings in a city), are left out,
  // and points closer than STEP to the last one kept are dropped.
  const STEP = 1.2;
  const toPath = (pts, close) => {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    if (x1 < -10 || x0 > SIZE + 10 || y1 < -10 || y0 > SIZE + 10) return "";
    if (close && Math.max(x1 - x0, y1 - y0) < 3) return "";
    const out = [];
    let last = null;
    for (const p of pts) {
      if (last && Math.abs(p[0] - last[0]) < STEP && Math.abs(p[1] - last[1]) < STEP) continue;
      out.push(p);
      last = p;
    }
    if (out.length < 2) return "";
    return "M" + out.map((p) => `${p[0]} ${p[1]}`).join("L") + (close ? "Z" : "");
  };

  // Join a relation's member ways end to end into closed rings.
  const rings = (ways) => {
    const pending = ways.map((w) => w.map(pt)).filter((w) => w.length > 1);
    const done = [];
    const same = (a, b) => a[0] === b[0] && a[1] === b[1];
    while (pending.length) {
      let ring = pending.shift();
      let grew = true;
      while (!same(ring[0], ring[ring.length - 1]) && grew) {
        grew = false;
        for (let i = 0; i < pending.length; i++) {
          const w = pending[i];
          const end = ring[ring.length - 1];
          if (same(w[0], end)) ring = ring.concat(w.slice(1));
          else if (same(w[w.length - 1], end)) ring = ring.concat(w.slice(0, -1).reverse());
          else continue;
          pending.splice(i, 1);
          grew = true;
          break;
        }
      }
      done.push(ring);
    }
    return done;
  };

  const layers = {};
  const add = (layer, d) => {
    if (!d) return;
    (layers[layer] ||= []).push(d);
  };
  let feature = "";

  for (const el of data.elements) {
    const layer = layerOf(el.tags);
    if (!layer) continue;
    const id = `${el.type}/${el.id}`;
    if (el.type === "way" && el.geometry) {
      const d = toPath(el.geometry.map(pt), AREAS.has(layer));
      add(layer, d);
      if (id === place.feature) feature = d;
    } else if (el.type === "relation" && el.members) {
      const outer = el.members.filter((m) => m.type === "way" && m.geometry && m.role !== "inner").map((m) => m.geometry);
      const inner = el.members.filter((m) => m.type === "way" && m.geometry && m.role === "inner").map((m) => m.geometry);
      if (AREAS.has(layer)) {
        // One path with holes, drawn even-odd.
        const d = [...rings(outer), ...rings(inner)].map((r) => toPath(r, true)).join("");
        add(layer, d);
        if (id === place.feature) feature = d;
      } else {
        outer.forEach((g) => add(layer, toPath(g.map(pt), false)));
      }
    }
  }

  // Many small paths of one kind become one long path: fewer elements to draw.
  const joined = {};
  for (const [k, v] of Object.entries(layers)) joined[k] = v.join("");
  // The name goes just below the lake's outline (or above, if there's no
  // room below), never on top of it; with no outline, in the middle.
  let label = [SIZE / 2, SIZE / 2 + 4];
  if (feature) {
    const nums = feature.match(/-?\d+(\.\d+)?/g).map(Number);
    const xs = nums.filter((_, i) => i % 2 === 0);
    const ys = nums.filter((_, i) => i % 2 === 1);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const below = Math.max(...ys) + 20;
    label = [Math.round(cx), Math.round(below < SIZE - 30 ? below : Math.min(...ys) - 10)];
  }
  return { name: place.name, feature, label, layers: joined };
}

// Photos with coordinates on the details form, and no hand-tuned entry
// above: a town-sized square around the spot, named by the first part of
// its location.
const details = JSON.parse(readFileSync(DETAILS, "utf8"));
const places = { ...PLACES };
for (const [photo, d] of Object.entries(details)) {
  if (places[photo] || d.lat == null || d.lng == null) continue;
  places[photo] = { name: (d.location || "").split(",")[0].trim(), lat: d.lat, lng: d.lng, span: 0.012 };
}

const args = process.argv.slice(2);
const wanted = args.includes("--all")
  ? Object.keys(places)
  : args.length
    ? args.filter((a) => places[a])
    : Object.keys(places).filter((p) => !existsSync(resolve(OUT, `${p}.json`)));
if (!wanted.length) console.log("Every place already has a map (--all to redraw them).");
mkdirSync(OUT, { recursive: true });

const out = {};
for (const photo of wanted) {
  const place = places[photo];
  const pad = place.span * 0.75;
  const kx = Math.cos((place.lat * Math.PI) / 180);
  const bbox = [place.lat - pad, place.lng - pad / kx, place.lat + pad, place.lng + pad / kx].map((n) => n.toFixed(5)).join(",");
  const query = `[out:json][timeout:90];
(
  nwr["natural"~"^(water|glacier|coastline|sand|beach)$"](${bbox});
  nwr["waterway"~"^(river|stream|canal|riverbank)$"](${bbox});
  nwr["place"~"^(island|islet)$"](${bbox});
  way["highway"](${bbox});
  way["railway"="rail"](${bbox});
  way["building"](${bbox});
);
out geom;`;
  process.stdout.write(`${place.name}… `);
  const data = await overpass(query);
  out[photo] = build(place, data);
  const sizes = Object.entries(out[photo].layers).map(([k, v]) => `${k} ${(v.length / 1024).toFixed(1)}k`);
  console.log(sizes.join(", ") || "nothing found", out[photo].feature ? "· outline ✓" : "");
  writeFileSync(resolve(OUT, `${photo}.json`), JSON.stringify(out[photo]));
  await new Promise((r) => setTimeout(r, 1500));
}

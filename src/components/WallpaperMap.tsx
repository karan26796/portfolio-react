import React, { useEffect, useState } from "react";
import "../styles/WallpaperMap.scss";

/**
 * A small drawn map of where a wallpaper was taken: the real outlines of the
 * lake, rivers, roads, trails and buildings around it (from OpenStreetMap,
 * built by scripts/build-wallpaper-maps.mjs), in flat illustration colours.
 * The lake itself, where there is one, gets a dotted outline; elsewhere the
 * place's name sits in the middle.
 *
 * Each place's drawing is its own file, fetched only when it's needed. Until
 * it arrives, and for a place with no drawing yet, a plain map pin shows in
 * its place, so the card is never an empty box.
 */
type MapData = { name: string; feature: string; label: number[]; layers: Partial<Record<string, string>> };

const FILES = import.meta.glob<MapData>("../data/maps/*.json", { import: "default" });
const file = (photo: number) => FILES[`../data/maps/${photo}.json`];

const loaded = new Map<number, MapData>();
const pending = new Map<number, Promise<MapData | undefined>>();

/** Starts fetching a place's map, e.g. as its wallpaper comes on screen. */
export const preloadMap = (photo: number): Promise<MapData | undefined> => {
  const load = file(photo);
  if (!load) return Promise.resolve(undefined);
  if (loaded.has(photo)) return Promise.resolve(loaded.get(photo));
  if (!pending.has(photo)) {
    pending.set(
      photo,
      load().then(
        (m) => (loaded.set(photo, m), m),
        () => (pending.delete(photo), undefined)
      )
    );
  }
  return pending.get(photo)!;
};

/** The stand-in: map paper with a pin in the middle. */
const Pin: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={`wmap wmap--pin${className ? ` ${className}` : ""}`}
    viewBox="0 0 360 360"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <rect className="wmap__ground" width="360" height="360" />
    <g className="wmap__grid">
      <path d="M0 120H360M0 250H360M110 0V360M250 0V360" />
    </g>
    <ellipse className="wmap__pin-shadow" cx="180" cy="196" rx="11" ry="4" />
    <path
      className="wmap__pin"
      d="M180 196c-4-14-26-30-26-52a26 26 0 0 1 52 0c0 22-22 38-26 52z"
    />
    <circle className="wmap__pin-dot" cx="180" cy="144" r="9" />
  </svg>
);

const WallpaperMap: React.FC<{ photo: number; className?: string }> = ({ photo, className }) => {
  const [map, setMap] = useState<MapData | undefined>(() => loaded.get(photo));
  useEffect(() => {
    let live = true;
    setMap(loaded.get(photo));
    preloadMap(photo).then((m) => live && setMap(m));
    return () => {
      live = false;
    };
  }, [photo]);

  if (!map) return <Pin className={className} />;
  const L = map.layers;
  // An island is land drawn on the sea; everywhere else the page is land.
  const seaside = Boolean(L.island);
  return (
    <svg
      className={`wmap${seaside ? " wmap--sea" : ""}${className ? ` ${className}` : ""}`}
      viewBox="0 0 360 360"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`Map of ${map.name}`}
    >
      <defs>
        {/* A faint grain so the flat fills read as paper, not a screen. */}
        <filter id={`wmap-grain-${photo}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={photo} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.06 0" />
        </filter>
      </defs>
      <rect className="wmap__ground" width="360" height="360" />
      {L.island && <path className="wmap__island" d={L.island} fillRule="evenodd" />}
      {L.sand && <path className="wmap__sand" d={L.sand} fillRule="evenodd" />}
      {L.glacier && <path className="wmap__glacier" d={L.glacier} fillRule="evenodd" />}
      {L.coast && <path className="wmap__coast" d={L.coast} />}
      {L.stream && <path className="wmap__stream" d={L.stream} />}
      {L.river && <path className="wmap__river" d={L.river} />}
      {L.water && <path className="wmap__water" d={L.water} fillRule="evenodd" />}
      {L.trail && <path className="wmap__trail" d={L.trail} />}
      {L.road && <path className="wmap__road-casing" d={L.road} />}
      {L.road && <path className="wmap__road" d={L.road} />}
      {L.building && <path className="wmap__building" d={L.building} />}
      {map.feature && <path className="wmap__feature" d={map.feature} fillRule="evenodd" />}
      <rect width="360" height="360" filter={`url(#wmap-grain-${photo})`} />
      <text className="wmap__label" x={map.label[0]} y={map.label[1]} textAnchor="middle">
        {map.name}
      </text>
    </svg>
  );
};

export default WallpaperMap;

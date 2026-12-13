import React from "react";
import MAPS from "../data/wallpaperMaps.json";
import "../styles/WallpaperMap.scss";

/**
 * A small drawn map of where a wallpaper was taken: the real outlines of the
 * lake, rivers, roads, trails and buildings around it (from OpenStreetMap,
 * built by scripts/build-wallpaper-maps.mjs), in flat illustration colours.
 * The lake itself, where there is one, gets a dotted outline; elsewhere the
 * place's name sits in the middle.
 */
type MapData = { name: string; feature: string; label: number[]; layers: Partial<Record<string, string>> };

const WallpaperMap: React.FC<{ photo: number; className?: string }> = ({ photo, className }) => {
  const map = (MAPS as Record<string, MapData>)[photo];
  if (!map) return null;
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

// "Find a store": a map search the reader opens themselves, for supermarkets and for Indian and other South Asian
// grocers. Relish does not ask the browser for a location and looks nothing up: the reader may type a postcode or
// town, which stays in this box until they tap a link, and then goes only to the map they chose.
// Why a map search and not our own list: on 2026-12-26 open map data (OpenStreetMap) held 48 of about 51 shops of
// the largest Indian grocery chain in the US, but only 2 of 28 independent Indian grocers in a Greater Boston sample,
// and opening hours for about a third of those it had. A list that thin would hide the shops readers know exist.
import { useState } from "react";
import Icon from "../../ui/Icon.jsx";

const KINDS = [
  ["desi", "Indian and South Asian grocers", "indian grocery store"],
  ["any", "Supermarkets", "supermarket"],
];
const q = (what, place) => encodeURIComponent(place ? `${what} near ${place}` : what);
const MAPS = [
  ["Google Maps", (w, p) => `https://www.google.com/maps/search/?api=1&query=${q(w, p)}`],
  ["Apple Maps", (w, p) => `https://maps.apple.com/search?query=${q(w, p)}`],
  ["OpenStreetMap", (w, p) => `https://www.openstreetmap.org/search?query=${q(w, p)}`],
];

export default function StoreFinder({ wantDesi = true, store, onStore }) {
  const [place, setPlace] = useState("");
  const [name, setName] = useState(store || "");
  const kinds = wantDesi ? KINDS : [KINDS[1], KINDS[0]];
  return (
    <div className="go-store">
      <label className="go-line"><span>Postcode or town <small>(optional; leave it empty and the map uses its own idea of where you are)</small></span>
        <input type="text" value={place} onChange={(e) => setPlace(e.target.value)} maxLength={60} autoComplete="off" placeholder="e.g. 02139 or Leicester" /></label>
      {kinds.map(([id, label, what]) => (
        <div key={id} className={`go-store-row is-${id}`}>
          <p><b>{label}</b></p>
          <div className="go-actions">{MAPS.map(([m, url]) => <a key={m} className="go-mini" href={url(what, place.trim())} target="_blank" rel="noopener noreferrer">{m} <Icon name="external" size={13} /></a>)}</div>
        </div>
      ))}
      {onStore && (
        <label className="go-line"><span>Found one? Put its name on your calendar block <small>(optional)</small></span>
          <input type="text" value={name} onChange={(e) => { setName(e.target.value); onStore(e.target.value.trim() || null); }} maxLength={80} placeholder="Store name" /></label>
      )}
      <details className="go-how">
        <summary>What leaves this page, and why there's no list here</summary>
        <p><b>Nothing, until you tap a map link.</b> Relish doesn't ask for your location and doesn't save what you type. The link opens the map in a new tab with only the search words, and the place if you typed one.</p>
        <p><b>Why no built-in list.</b> We tested open map data on 26 December 2026. It had 48 of about 51 shops of the biggest Indian grocery chain in the US, but only 2 of 28 independent Indian grocers in a Greater Boston sample. A list like that would hide shops you know are there.</p>
        <p><b>Opening hours:</b> check with the shop before you go. Map listings are often out of date.</p>
      </details>
    </div>
  );
}

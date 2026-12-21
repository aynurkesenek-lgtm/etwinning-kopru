import { BRIDGES } from "./config.js";
import { esc, unitName, unitByKey, inUnit, founders, teachers, D } from "./store.js";

// Bir köprü: üç temsilciliği birleştiren turuncu kemer
const arc = `<svg class="arc" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
  <path class="arc-k" d="M20 56 Q150 -24 280 56" vector-effect="non-scaling-stroke"/>
  <path class="arc-d" d="M0 56 H300" vector-effect="non-scaling-stroke"/></svg>`;

const countsOf = unit => D.loaded ? {
  f: founders().filter(p => inUnit(p, unit)).length,
  t: teachers().filter(p => inUnit(p, unit)).length } : null;

// Temsilcinin köprüsü: üç ilçe düğme olarak, sayılarıyla
export function bridgeView(u) {
  if (u.bridge === null) return "";
  return `<figure class="bridge" aria-label="Köprü ${u.bridge + 1}">${arc}
    <ol class="b-stops">${BRIDGES[u.bridge].map(x => {
      const key = unitName(x), unit = unitByKey(key), c = countsOf(unit), here = key === u.key;
      return `<li><button type="button" class="${here ? "here" : ""}" data-unit="${esc(key)}" aria-pressed="${here}">
        <b>${esc(key)}</b>${c ? `<small>${c.t} öğretmen</small><small class="${c.f ? "" : "warn"}">${c.f ? `${c.f} kurucu` : "kurucu yok"}</small>` : ""}</button></li>`;
    }).join("")}</ol>
    <figcaption>Köprü ${u.bridge + 1}</figcaption></figure>`;
}

// Giriş sayfası: sekiz köprü kartı
export const bridgeGrid = () => `<ol class="bridges" aria-label="Destek köprüleri">${BRIDGES.map((b, i) =>
  `<li><span class="bg-no">Köprü ${i + 1}</span>${arc}<span class="bg-names">${b.map(u => `<span>${esc(unitName(u))}</span>`).join("")}</span></li>`).join("")}</ol>`;

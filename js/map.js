import { BRIDGES, LINE_COLORS } from "./config.js";
import { esc, unitName, unitByKey, inUnit, founders, teachers, D } from "./store.js";

// Destek köprülerini metro hattı gibi çizer. Dolu durak: kurucu var. Halka: kurucu yok.
export function renderMap({ selected, counts = true, interactive = true }) {
  const rowH = 84, top = 40, W = 680, xs = [150, 400, 610];
  const H = top + BRIDGES.length * rowH;
  const sel = selected ? unitByKey(selected) : null;
  let s = `<svg class="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Destek köprüleri hattı haritası">`;
  BRIDGES.forEach((b, i) => {
    const y = top + i * rowH, c = LINE_COLORS[i];
    const mine = sel && sel.bridge === i;
    s += `<g class="line ${mine ? "mine" : ""} ${sel ? "" : "neutral"}" style="--c:${c};--i:${i}">
      <text class="lineno" x="12" y="${y + 5}">K${i + 1}</text>
      <path class="track" d="M52 ${y} H${W - 18}" pathLength="1"/>`;
    b.forEach((u, j) => {
      const key = unitName(u), unit = unitByKey(key), x = xs[j];
      const f = counts && D.loaded ? founders().filter(p => inUnit(p, unit)).length : null;
      const t = counts && D.loaded ? teachers().filter(p => inUnit(p, unit)).length : null;
      const isSel = sel && sel.key === key;
      const wide = u.length > 1 ? 26 : 0;
      const hollow = f === 0;
      const tag = interactive ? `role="button" tabindex="0" data-unit="${esc(key)}" aria-label="${esc(key)} temsilciliğini seç"` : "";
      s += `<g class="stop ${isSel ? "sel" : ""} ${hollow ? "hollow" : ""}" ${tag}>
        ${isSel ? `<rect class="halo" x="${x - 17 - wide / 2}" y="${y - 17}" width="${34 + wide}" height="34" rx="17"/>` : ""}
        <rect class="dot" x="${x - 9 - wide / 2}" y="${y - 9}" width="${18 + wide}" height="18" rx="9"/>
        <text class="name" x="${x}" y="${y - 21}">${esc(key)}</text>
        ${t !== null ? `<text class="count" x="${x}" y="${y + 30}">${t ? `${t} öğretmen` : "başvuru yok"}${f ? ` · ${f} kurucu` : ""}</text>` : ""}
      </g>`;
    });
    s += `</g>`;
  });
  return s + `</svg>`;
}

export const mapLegend = () => `<div class="legend">
  <span><i class="lg dot"></i>Proje kurucusu var</span>
  <span><i class="lg ring"></i>Henüz kurucu yok</span>
  <span><i class="lg halo"></i>Seçili temsilcilik</span></div>`;

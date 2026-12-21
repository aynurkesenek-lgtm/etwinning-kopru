import { BRIDGES, LINE_COLORS } from "./config.js";
import { esc, unitName, unitByKey, inUnit, founders, teachers, D } from "./store.js";

// Destek köprülerini metro hattı gibi çizer. Dolu durak: kurucu var. Halka: kurucu yok.
export function renderMap({ selected, counts = true, interactive = true, trains = "none" }) {
  const rowH = 84, top = 40, W = 680, xs = [150, 400, 610];
  const H = top + BRIDGES.length * rowH;
  const sel = selected ? unitByKey(selected) : null;
  let s = `<svg class="map" viewBox="0 0 ${W} ${H}" ${interactive ? `role="group" aria-label="Destek köprüleri haritası: bir temsilcilik seçin"` : `aria-hidden="true"`}>`;
  BRIDGES.forEach((b, i) => {
    const y = top + i * rowH, c = LINE_COLORS[i];
    const mine = sel && sel.bridge === i;
    s += `<g class="line ${mine ? "mine" : ""} ${sel ? "" : "neutral"}" style="--c:${c};--i:${i}">
      <text class="lineno" x="12" y="${y + 5}">K${i + 1}</text>
      <path class="track" d="M52 ${y} H${W - 18}" pathLength="1"/>
      ${trains === "all" || (trains === "mine" && mine) ? `<rect class="train" x="56" y="${y - 4}" width="30" height="8" rx="4"
        style="--dur:${10 + (i % 3) * 2.5}s;--delay:${1.2 + i * .45}s"/>` : ""}`;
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

// Dar ekranlar ve ekran okuyucular için aynı haritanın liste hâli
export function renderMapList({ selected, counts = true, interactive = true }) {
  const sel = selected ? unitByKey(selected) : null;
  const item = (b, i) => `
    <li class="ml ${sel && sel.bridge === i ? "mine" : ""}" style="--c:${LINE_COLORS[i]}">
      <span class="ml-no">Köprü ${i + 1}</span>
      <ul>${b.map(u => {
        const key = unitName(u), unit = unitByKey(key);
        const f = counts && D.loaded ? founders().filter(p => inUnit(p, unit)).length : null;
        const t = counts && D.loaded ? teachers().filter(p => inUnit(p, unit)).length : null;
        const isSel = sel && sel.key === key;
        const inner = `<i class="ml-dot ${f === 0 ? "hollow" : ""}" aria-hidden="true"></i><span class="ml-name">${esc(key)}</span>
          ${t !== null ? `<span class="ml-count ${f === 0 ? "warn" : ""}">${t ? `${t} öğretmen` : "başvuru yok"}${f ? `, ${f} kurucu` : ", kurucu yok"}</span>` : ""}`;
        return `<li class="${isSel ? "sel" : ""}">${interactive
          ? `<button type="button" data-unit="${esc(key)}" aria-pressed="${!!isSel}">${inner}</button>` : `<span class="ml-stop">${inner}</span>`}</li>`;
      }).join("")}</ul></li>`;
  const all = BRIDGES.map((b, i) => [b, i]);
  if (!sel || sel.bridge === null) return `<ol class="map-list" aria-label="Destek köprüleri">${all.map(([b, i]) => item(b, i)).join("")}</ol>`;
  return `<ol class="map-list" aria-label="Destek köprüleri">${item(BRIDGES[sel.bridge], sel.bridge)}
    <li class="ml-more"><details><summary>Diğer 7 köprüyü göster</summary>
      <ol class="map-list sub">${all.filter(([, i]) => i !== sel.bridge).map(([b, i]) => item(b, i)).join("")}</ol></details></li></ol>`;
}

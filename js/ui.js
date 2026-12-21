// Ortak görsel parçalar: simgeler, baş harf rozeti, deneyim çubukları, kalkış tablosu
import { esc } from "./store.js";

const P = {
  projeler: '<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
  ogretmenler: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4"/><path d="M16 4.6a3.2 3.2 0 0 1 0 6.4M18 14.8c1.7.7 2.8 2.5 3 5.2"/>',
  ekip: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8L3.5 9.2l5.9-.9z"/>',
  toplanti: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6"/>',
  basvurular: '<path d="M4 13l2.5-8h11L20 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4.5l1.2 2.4h4.6l1.2-2.4H20"/>',
  yonetim: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14.5 8.5l2 2"/>',
  cikis: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/>',
};
export const icon = (k, cls = "ico") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[k] || ""}</svg>`;

// Adın baş harfleri, köprü renginde bir rozet
export function avatar(name, color) {
  const ini = String(name || "?").trim().split(/\s+/).filter(Boolean);
  const t = ((ini[0] || "?")[0] + (ini.length > 1 ? ini[ini.length - 1][0] : "")).toLocaleUpperCase("tr");
  return `<span class="avatar" style="--c:${color}" aria-hidden="true">${esc(t)}</span>`;
}

// 0–4 arası deneyimi dört çubukla gösterir; metin ekran okuyucu için de yazılır
export function expBars(n, label) {
  return `<span class="bars" title="${esc(label)}">${[1, 2, 3, 4].map(i => `<i class="${n >= i ? "on" : ""}"></i>`).join("")}
    <span class="bars-t">${esc(label)}</span></span>`;
}

// Kalkış tablosu: her karakter ayrı bir pul, ilk açılışta sırayla döner
export function board(tiles) {
  let k = 0;
  return `<div class="board" role="list">${tiles.map(t => `<div class="tile ${t.cls || ""}" role="listitem">
    <span class="tile-l">${esc(t.label)}</span>
    <span class="flaps" aria-label="${esc(t.aria || t.value)}">${[...String(t.value)].map(ch =>
      `<span class="flap ${ch === " " ? "gap" : ""}" style="--k:${k++}" aria-hidden="true">${esc(ch)}</span>`).join("")}</span>
    <span class="tile-s">${esc(t.sub || "")}</span></div>`).join("")}</div>`;
}

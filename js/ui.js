// Ortak görsel parçalar: simgeler, baş harf rozeti, deneyim çubukları, özet kartları
import { esc } from "./store.js";

const P = {
  projeler: '<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
  ogretmenler: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4"/><path d="M16 4.6a3.2 3.2 0 0 1 0 6.4M18 14.8c1.7.7 2.8 2.5 3 5.2"/>',
  ekip: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8L3.5 9.2l5.9-.9z"/>',
  toplanti: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6"/>',
  basvurular: '<path d="M4 13l2.5-8h11L20 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4.5l1.2 2.4h4.6l1.2-2.4H20"/>',
  yonetim: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14.5 8.5l2 2"/>',
  il: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  kilavuz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.8v.2"/>',
  ev: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6"/>',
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

// Özet kartları: büyük sayı, kısa açıklama
export function board(tiles) {
  return `<ul class="stats">${tiles.map(t => `<li class="stat ${t.cls || ""}">
    <span class="stat-l">${esc(t.label)}</span>
    <strong aria-label="${esc(t.aria || t.value)}">${esc(t.value)}</strong>
    <span class="stat-s">${esc(t.sub || "")}</span></li>`).join("")}</ul>`;
}

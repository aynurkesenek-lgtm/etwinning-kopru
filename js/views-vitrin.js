// Proje vitrini: kurucusunun onayıyla yayımlanan projeler. Ad, okul ve telefon bu sayfaya hiç gelmez.
import { esc } from "./store.js";
import { page } from "./views-destek.js";
import { themeIcon, opts } from "./views-public.js";
import { THEMES, themeName, STAGES, PARTNER_STATES, label } from "./config.js";

export const V = { list: null, kademe: "", tema: "", bos: false }; // list null = yükleniyor

const month = v => /^\d{4}-\d{2}$/.test(v || "") ? new Date(v + "-15").toLocaleDateString("tr-TR", { month: "long", year: "numeric" }) : "";
export const left = p => Math.max(0, p.kontenjan - p.dolu);
export const titleOf = p => p.baslik || themeName(p.tema) || "eTwinning projesi";

export function card(p) {
  const l = left(p), info = [p.yas_grubu, p.proje_dili, month(p.baslangic) && `${month(p.baslangic)} başlangıçlı`].filter(Boolean);
  return `<li class="v-card ${p.kademe === "Lise" ? "lise" : ""}">
    <div class="v-top">${themeIcon(p.tema || "fen")}<span>${esc(p.kademe)}<small>${esc(p.ilce)}, ${esc(p.il)}</small></span></div>
    <h3>${esc(titleOf(p))}</h3><p>${esc(p.metin)}</p>
    <p class="v-tags">${p.tema && p.baslik ? `<span class="chip theme">${esc(themeName(p.tema))}</span>` : ""}<span class="chip plain">${esc(label(STAGES, p.asama))}</span>
      ${p.ortak_durum ? `<span class="chip ${p.ortak_durum === "var" ? "ok" : "plain"}">${esc(label(PARTNER_STATES, p.ortak_durum))}</span>` : ""}</p>
    ${info.length ? `<p class="muted">${info.map(esc).join(", ")}</p>` : ""}
    <div class="v-foot"><span class="v-seats" aria-label="${p.kontenjan} okul yerinden ${l} tanesi boş">${Array.from({ length: p.kontenjan }, (_, i) => `<i class="${i < p.dolu ? "on" : ""}"></i>`).join("")}<b>${l ? `${l} okul yeri boş` : "Kontenjan doldu"}</b></span>
      ${l ? `<a class="btn primary sm" href="#basvuru-proje-${encodeURIComponent(p.id)}">Bu projeye başvur</a>` : ""}</div></li>`;
}

export function viewShowcase() {
  const all = V.list || [], l = all.filter(p => (!V.kademe || p.kademe === V.kademe) && (!V.tema || p.tema === V.tema) && (!V.bos || left(p)));
  return page("Proje vitrini", "Köprülerimizde ortak arayan projeler. Beğendiğiniz projeye doğrudan başvurun.", `
    ${V.list === null ? `<p class="muted">Projeler yükleniyor…</p>` : !all.length ? `<div class="empty"><h3>Vitrinde henüz proje yok</h3>
      <p>Kurucular onay verdikçe projeler burada görünecek. O zamana kadar <a href="#basvuru">genel başvuru yapabilir</a> ya da <a href="#basvuru-kurucu">kendi projenizi</a> ekleyebilirsiniz.</p></div>` : `
    <div><div class="tools"><select id="vKademe" aria-label="Kademe"><option value="">Tüm kademeler</option>${opts([["Ortaokul", "Ortaokul"], ["Lise", "Lise"]], V.kademe)}</select>
      <select id="vTema" aria-label="Tema"><option value="">Tüm temalar</option>${opts(THEMES.map(t => [t.key, t.ad]), V.tema)}</select>
      <label class="check"><input type="checkbox" id="vBos" ${V.bos ? "checked" : ""}> Yalnızca yeri olanlar</label><span class="muted">${l.length} proje</span></div>
    ${l.length ? `<ul class="vitrin">${l.map(card).join("")}</ul>` : `<div class="empty"><h3>Bu seçimle proje bulunamadı</h3><p>Kademeyi ya da temayı değiştirin.</p></div>`}</div>`}
    <p class="hint">Projeler kurucularının onayıyla yayımlanır. Kurucunun adı ve iletişim bilgisi başvurunuzdan sonra temsilciniz aracılığıyla paylaşılır.</p>`);
}

// Açılış sayfasında yeri olan ilk üç proje
export const homeShowcase = () => { const l = (V.list || []).filter(left).slice(0, 3);
  return l.length ? `<section aria-labelledby="vitT"><h2 id="vitT" class="sec-t">Ortak arayan projeler</h2><ul class="vitrin">${l.map(card).join("")}</ul>
    <p class="v-all"><a class="btn ghost" href="#vitrin">Tüm projeleri gör</a></p></section>` : ""; };

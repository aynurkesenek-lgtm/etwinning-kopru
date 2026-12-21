import {
  S, D, esc, expTxt, trCmp, units, myUnit, bridgeUnits, inScope, kademeOk, unitOf, inUnit,
  founders, teachers, pending, myTeam, inMyTeam, matchesOf, candidates, isAdmin, byId, teamState, teamSummary,
} from "./store.js";
import { bridgeView } from "./map.js";
import { brand, skip } from "./views-public.js";
import { vMeetings, meetingStatus, longTxt, timeTxt, countdown } from "./views-meet.js";
import { icon, avatar, expBars, board } from "./ui.js";
import { nextBridgeMeeting, finalSlot } from "./store.js";
import { themeName } from "./config.js";

const tel = t => !t ? `<span class="muted">yok</span>` : S.showTel ? `<a class="tel" href="tel:${esc(t)}">${esc(t)}</a>` : `<span class="muted">gizli</span>`;
// Kademe rengi: ortaokul mavi, lise turuncu (eTwinning renkleri)
const lineColor = p => p.kademe === "Lise" ? "#B45309" : "#1F4E9E";
const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v, t]) =>
  `<button data-seg="${key}" data-v="${v}" aria-pressed="${S[key] === v}">${t}</button>`).join("")}</div>`;
const nameOf = uid => { const p = D.profiles.find(x => x.user_id === uid); return p ? (p.ad || p.email) : "bir temsilci"; };

const TITLES = { projeler: ["Eşleştirme", "Kurucu öğretmenler ve projeye katılmak isteyenler. Kademeyi üstteki sekmeden seçin.", "Eşleştir"],
  ekip: ["Mentör ekibim", "Ortaokul ve lise kademesinden ekibinizi kurun, köprü ilçelerinizle ortak bir toplantı yapın. Öncelik listelerdeki öğretmenlerdedir.", "Ekibim"],
  toplanti: ["Toplantılar", "Köprü ilçeleriyle ortak saati oylayın", "Toplantı"],
  basvurular: ["Başvurular", "Formdan gelen başvurular. Onayladığınız kişi listelere eklenir.", "Başvuru"],
  yonetim: ["Temsilciler", "Yeni hesaplar onaylanana kadar hiçbir öğretmen bilgisini göremez.", "Hesaplar"] };

export function viewApp() {
  const u = myUnit();
  const tabs = [["projeler", founders().filter(p => kademeOk(p) && inScope(p)).length + teachers().filter(p => kademeOk(p) && inScope(p)).length],
    ["ekip", myTeam().length],
    ["toplanti", D.meetings.filter(m => m.bridge === u.bridge || m.bridge === null).length],
    ["basvurular", pending().length]];
  if (isAdmin()) tabs.push(["yonetim", D.profiles.filter(p => p.rol === "beklemede").length]);
  const cur = TITLES[S.tab] ? S.tab : "projeler";
  const view = { projeler: vMatch, ekip: vTeam, basvurular: vApplications, yonetim: vAdmin, toplanti: vMeetings }[cur];
  const alert = k => (k === "basvurular" || k === "yonetim");
  const nav = cls => `<nav class="${cls}" aria-label="Bölümler">${tabs.map(([k, n]) =>
    `<button type="button" data-tab="${k}" ${cur === k ? `aria-current="page"` : ""}>${icon(k)}<span class="nl">${TITLES[k][cls === "bottom-nav" ? 2 : 0]}</span>
      ${n ? `<span class="n ${alert(k) ? "alert" : ""}">${n}</span>` : ""}</button>`).join("")}</nav>`;
  return `${skip}<div class="app">
    <aside class="rail">
      ${brand()}
      <div class="rail-unit"><span>Temsilciliğiniz</span><b>${esc(u.key)}</b>${u.bridge !== null ? `<i>Köprü ${u.bridge + 1}</i>` : ""}</div>
      ${nav("side-nav")}
      <div class="rail-foot">${avatar(D.profile.ad || D.profile.email, "#F39200")}
        <span class="rf-name">${esc(D.profile.ad || D.profile.email)}<small>${isAdmin() ? "Yönetici" : "Temsilci"}</small></span>
        <button class="icon-btn" data-nav="logout" aria-label="Çıkış yap" title="Çıkış yap">${icon("cikis")}</button></div>
    </aside>
    <div class="main">
      <header class="topbar mobile-only">${brand()}<button class="btn ghost sm" data-nav="logout">Çıkış</button></header>
      ${hero(u)}
      <div class="page-head">
        <div><h2>${TITLES[cur][0]}</h2><p>${TITLES[cur][1]}</p></div>
        ${cur === "projeler" ? `<div class="filters">${seg("kapsam", [["ilce", "İlçem"], ["kopru", "Köprüm"], ["il", "Tüm il"], ["hepsi", "Herkes"]])}</div>` : ""}
      </div>
      <main class="content" id="icerik" tabindex="-1">${view()}</main>
    </div>
    ${nav("bottom-nav")}
  </div>`;
}

// Köprünün durumunu dört pulda özetler
function stats(u) {
  const bu = bridgeUnits(u);
  const f = founders().filter(p => kademeOk(p) && bu.some(b => inUnit(p, b))).length;
  const t = teachers().filter(p => kademeOk(p) && bu.some(b => inUnit(p, b))).length;
  const team = myTeam(), oo = team.filter(p => p.kademe === "Ortaokul").length;
  const next = u.bridge !== null ? nextBridgeMeeting(u.bridge) : null;
  const at = next && finalSlot(next)?.starts_at;
  return board([
    { label: "Proje kurucusu", value: String(f), aria: `${f} proje kurucusu`, sub: f ? "köprü ilçelerinde" : "kurucu aranıyor", cls: f ? "" : "warn" },
    { label: "Katılmak isteyen", value: String(t), aria: `${t} öğretmen`, sub: "öğretmen başvurusu" },
    { label: "Mentör ekibim", value: String(team.length), aria: `${team.length} kişilik ekip`, sub: `${oo} ortaokul, ${team.length - oo} lise` },
    at ? { label: "Köprü toplantısı", value: timeTxt(at), aria: longTxt(at), sub: `${longTxt(at).split(",")[0]}, ${countdown(at)}`, cls: "go" }
       : { label: "Köprü toplantısı", value: "Yok", aria: "Toplantı planlanmadı", sub: "henüz planlanmadı", cls: "wait" },
  ]);
}

function hero(u) {
  const bu = bridgeUnits(u);
  const f = founders().filter(p => kademeOk(p) && bu.some(b => inUnit(p, b))).length;
  const t = teachers().filter(p => kademeOk(p) && bu.some(b => inUnit(p, b))).length;
  const exp = teachers().filter(p => kademeOk(p) && p.deneyim >= 4 && bu.some(b => inUnit(p, b))).length;
  const kd = S.kademe.toLocaleLowerCase("tr") + " ";
  const summary = u.bridge === null
    ? `${esc(u.il)} için tanımlı bir köprü yok. Bu ildeki tüm başvuruları görüyorsunuz.`
    : f === 0
      ? `Bu köprüde henüz ${kd}proje kurucusu yok. ${t} öğretmen bir projeye katılmak istiyor; aralarında 4 ve daha fazla projede yer almış ${exp} kişi kurucu olabilir.`
      : `Bu köprüde ${f} ${kd}proje kurucusu var ve ${t} öğretmen bir projeye katılmak istiyor. Kurucu başına ${Math.round(t / f)} öğretmen düşüyor.`;
  return `<section class="hero">
    <div class="hero-text">
      <p class="hello">Merhaba ${esc((D.profile.ad || "").split(" ")[0])}, temsilciliğiniz</p>
      <h1 class="unit-title">${esc(u.key)}</h1>
      <label class="unit-pick">Başka bir temsilciliğe bakın
        <select id="unit">${["Ankara", "Diğer iller"].map(g => `<optgroup label="${g}">${units()
          .filter(x => (x.il === "Ankara") === (g === "Ankara")).map(x => `<option ${x.key === u.key ? "selected" : ""}>${esc(x.key)}</option>`).join("")}</optgroup>`).join("")}</select></label>
      <p class="summary">${summary}</p>
      ${meetingStatus(u)}
    </div>
    ${bridgeView(u)}
    ${stats(u)}
    ${todo(u)}
  </section>`;
}

// Temsilcinin bu hafta yapacakları: ekip, toplantı, başvurular
function todo(u) {
  const team = myTeam();
  const oo = team.filter(p => p.kademe === "Ortaokul").length, li = team.filter(p => p.kademe === "Lise").length;
  const next = u.bridge !== null ? nextBridgeMeeting(u.bridge) : null;
  const poll = !next && D.meetings.some(m => m.bridge === u.bridge && !m.final_slot);
  const pend = pending().length;
  const items = [
    { done: teamState("Ortaokul").ready && teamState("Lise").ready, tab: "ekip", title: "Mentör ekibini kur", note: teamSummary() },
    { done: !!next, tab: "toplanti", title: "Köprü toplantısını planla",
      note: next ? longTxt(finalSlot(next).starts_at) : poll ? "Saat oylanıyor" : "Henüz planlanmadı" },
    { done: pend === 0, tab: "basvurular", title: "Başvuruları incele", note: pend ? `${pend} başvuru bekliyor` : "Bekleyen başvuru yok" },
  ];
  const n = items.filter(i => i.done).length;
  return `<div class="todo"><p class="todo-head"><b>Bu haftanın işleri</b><span>${n}/3 tamamlandı</span></p>
    <div class="todo-bar" role="progressbar" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${n}" aria-label="Tamamlanan işler"><i style="width:${n / 3 * 100}%"></i></div>
    <ol>${items.map(i => `<li class="${i.done ? "done" : ""}"><button type="button" data-tab="${i.tab}">
      <span class="tick" aria-hidden="true">${i.done ? "✓" : ""}</span><span><b>${i.title}</b><small>${esc(i.note)}</small></span>
      <span class="sr">${i.done ? "tamamlandı" : "yapılacak"}</span></button></li>`).join("")}</ol></div>`;
}

function empty(title, body) { return `<div class="empty"><svg viewBox="0 0 120 48" aria-hidden="true"><path class="e-k" d="M14 42 Q60 2 106 42"/><path class="e-d" d="M6 42H114"/></svg>
  <h3>${title}</h3><p>${body}</p></div>`; }

// ---------- Projeler ----------
function vProjects() {
  const list = founders().filter(p => kademeOk(p) && inScope(p)).sort((a, b) => trCmp(a.ilce, b.ilce));
  if (!list.length) return empty("Bu kapsamda proje kurucusu yok",
    `Kapsamı genişletin ya da <a href="#" data-goto="potansiyel">kurucu olabilecek deneyimli öğretmenlere</a> bakın.`);
  return `<div class="projects">${list.map(pr => {
    const c = candidates(pr), m = matchesOf(pr.id);
    const ortak = pr.ortak && !/^hayır|henüz/i.test(pr.ortak);
    const pu = unitOf(pr);
    return `<article class="project" style="--c:${lineColor(pr)}">
      <div class="stub"><span class="s-line">${pu && pu.bridge !== null ? `Köprü ${pu.bridge + 1}` : esc(pr.il)}</span>
        <strong>${esc(pr.ilce)}</strong><span class="s-kademe">${esc(pr.kademe)}</span>
        <span class="s-seats"><b>${c.length}</b> uygun öğretmen</span></div>
      <div class="p-body">
      <div class="p-head"><span class="chip ${ortak ? "ok" : "warn"}">${ortak ? `Yabancı ortak: ${esc(pr.ortak.replace(/^evet,?\s*/i, "") || "var")}` : "Yabancı ortak aranıyor"}</span>${pr.tema ? `<span class="chip theme">${esc(themeName(pr.tema))}</span>` : ""}</div>
      <h3>${esc(pr.konu || "Konu belirtilmemiş")}</h3>
      <p class="p-meta"><strong>${esc(pr.ad)}</strong>, ${esc(pr.okul)}<br>
        ${expTxt(pr.deneyim)}, ${pr.kurucu_once ? "daha önce proje kurdu" : "ilk kez proje kuruyor"}. Telefon: ${tel(pr.tel)}
        ${pr.ilce_tahmin ? `<br><em>İlçe, okul adından tahmin edildi.</em>` : ""}</p>
      ${m.length ? `<p class="p-matched">Önerilen öğretmenler: ${m.map(x => esc(byId(x.person_id)?.ad || "")).join(", ")}</p>` : ""}
      <div class="p-actions">
        <button class="btn primary sm" data-cand="${esc(pr.id)}">Öğretmen öner</button>
        ${teamBtn(pr.id)}
      </div></div></article>`;
  }).join("")}</div>`;
}

export function vCandidates(pid) {
  const pr = byId(pid), c = candidates(pr), sel = matchesOf(pid).map(m => m.person_id);
  return `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">
    <div class="sheet-head"><div><h2 id="sheetTitle">Bu projeye uygun öğretmenler</h2>
      <p class="hint">${esc((pr.konu || "").slice(0, 110))}${(pr.konu || "").length > 110 ? "…" : ""}</p>
      <p class="hint">${esc(pr.kademe)} öğretmenleri. Önce kurucunun ilçesindekiler, sonra köprü ilçelerindekiler; deneyime göre sıralı.</p></div>
      <button class="btn ghost sm" data-close>Kapat</button></div>
    ${c.length ? `<ul class="cands">${c.map(({ p, same }) => `<li>
      <div><strong>${esc(p.ad)}</strong> ${same ? `<span class="chip ok">aynı ilçe</span>` : ""}
      <span class="muted">${esc(p.ilce)}, ${esc(p.brans || "")}, ${expTxt(p.deneyim)}</span></div>
      <div class="row">${tel(p.tel)}<button class="btn sm ${sel.includes(p.id) ? "primary" : "ghost"}" data-match="${esc(p.id)}" data-project="${esc(pid)}" aria-pressed="${sel.includes(p.id)}">${sel.includes(p.id) ? "Önerildi" : "Öner"}</button>${teamBtn(p.id)}</div></li>`).join("")}</ul>`
      : empty("Köprüde uygun öğretmen yok", "Bu kademede köprü ilçelerinden başvuru gelmemiş. Başvuru bağlantısını öğretmenlerle paylaşın.")}
  </div>`;
}

// Mentör ekibine ekleme düğmesi (aday, kurucu ya da öneri listesinde)
const teamBtn = id => `<button class="btn sm ${inMyTeam(id) ? "primary" : "ghost"} team-btn" data-team="${esc(id)}" aria-pressed="${inMyTeam(id)}">${inMyTeam(id) ? "✓ Mentör ekibimde" : "Mentör ekibime ekle"}</button>`;

// ---------- Eşleştirme: Ortaokul | Lise sekmeleri ----------
function kademeTabs() {
  return `<div class="kademe-bar"><p class="k-sum"><b>Ekip durumu:</b> ${teamSummary()}</p>
    <div class="ktabs" role="tablist" aria-label="Kademe">${["Ortaokul", "Lise"].map(k => { const st = teamState(k), on = S.kademe === k;
      const n = founders().filter(p => p.kademe === k && inScope(p)).length + teachers().filter(p => p.kademe === k && inScope(p)).length;
      return `<button role="tab" aria-selected="${on}" data-seg="kademe" data-v="${k}" class="${k === "Lise" ? "lise" : ""}">
        <b>${k}</b><small>${n} öğretmen</small><span class="kst ${st.ready ? "ok" : "wait"}">Ekip ${st.state}${st.n ? ` (${st.f} kurucu, ${st.t} katılımcı)` : ""}</span></button>`; }).join("")}</div></div>`;
}
function vMatch() {
  const nf = founders().filter(p => kademeOk(p) && inScope(p)).length, nt = teachers().filter(p => kademeOk(p) && inScope(p)).length;
  const kd = S.kademe.toLocaleLowerCase("tr");
  return `${kademeTabs()}
    <nav class="jump" aria-label="Bu sayfada"><button type="button" data-jump="kurucular">Kurucu öğretmenler <b>${nf}</b></button><button type="button" data-jump="katilimcilar">Projeye katılmak isteyenler <b>${nt}</b></button></nav>
    <section class="msec" id="kurucular" aria-labelledby="kurT"><h3 id="kurT">Kurucu öğretmenler <span class="n">${nf}</span></h3>
      <p class="muted">Proje kuracak ${kd} öğretmenleri. "Öğretmen öner" ile köprüdeki uygun katılımcıları görün.</p>${vProjects()}</section>
    <section class="msec" id="katilimcilar" aria-labelledby="katT"><h3 id="katT">Projeye katılmak isteyenler <span class="n">${nt}</span></h3>
      <p class="muted">Bir projeye katılmak isteyen ${kd} öğretmenleri, deneyime göre sıralı.</p>${vTeachers()}</section>`;
}

// ---------- Öğretmenler ----------
export const F = { q: "", brans: "", pot: false };
function vTeachers() {
  let list = teachers().filter(p => kademeOk(p) && inScope(p));
  const branslar = [...new Set(list.map(p => p.brans).filter(Boolean))].sort(trCmp);
  if (F.brans) list = list.filter(p => p.brans === F.brans);
  if (F.pot) list = list.filter(p => p.deneyim >= 4);
  if (F.q) { const q = F.q.toLocaleLowerCase("tr"); list = list.filter(p => `${p.ad} ${p.okul} ${p.ilce}`.toLocaleLowerCase("tr").includes(q)); }
  list.sort((a, b) => b.deneyim - a.deneyim || trCmp(a.ilce, b.ilce) || trCmp(a.ad, b.ad));
  return `<div class="tools">
    <input id="q" type="search" placeholder="İsim, okul ya da ilçe arayın" value="${esc(F.q)}" aria-label="Öğretmen ara">
    <select id="brans" aria-label="Branş"><option value="">Tüm branşlar</option>${branslar.map(b => `<option ${b === F.brans ? "selected" : ""}>${esc(b)}</option>`).join("")}</select>
    <label class="check"><input type="checkbox" id="pot" ${F.pot ? "checked" : ""}> Kurucu olabilecekler (4+ proje)</label>
    <label class="check"><input type="checkbox" id="showTel" ${S.showTel ? "checked" : ""}> Telefonları göster</label>
    <span class="muted">${list.length} öğretmen</span></div>
  ${list.length ? `<ul class="people">${list.map(p => `<li class="person ${inMyTeam(p.id) ? "picked" : ""}" style="--c:${lineColor(p)}">
      ${avatar(p.ad, lineColor(p))}
      <div class="pp-main"><strong>${esc(p.ad)}</strong><span class="muted">${esc(p.okul)}</span>
        <span class="pp-tags"><span class="chip line">${esc(p.ilce)}${p.il !== "Ankara" ? `, ${esc(p.il)}` : ""}</span><span class="chip">${esc(p.kademe)}</span>
        ${p.brans ? `<span class="chip plain">${esc(p.brans)}</span>` : ""}${p.deneyim >= 4 ? `<span class="chip gold">kurucu olabilir</span>` : ""}${!p.katilim ? `<span class="chip warn">şu an katılmak istemiyor</span>` : ""}</span></div>
      <div class="pp-exp">${expBars(p.deneyim, expTxt(p.deneyim))}</div>
      <div class="pp-tel">${tel(p.tel)}</div>
      ${teamBtn(p.id)}</li>`).join("")}
    </ul>` : empty("Bu filtrelerle öğretmen bulunamadı", "Arama metnini ya da kapsamı değiştirin.")}`;
}

// ---------- Mentör ekibi ----------
function vTeam() {
  const team = myTeam(), u = myUnit();
  const col = k => { const m = team.filter(p => p.kademe === k);
    const st = teamState(k);
    return `<section class="team-col"><h3>${k}<span class="n">${m.length}</span><span class="kst ${st.ready ? "ok" : "wait"}">Ekip ${st.state}</span></h3>${m.length ? `<ul class="members">${m.map(p => `<li>
      ${avatar(p.ad, lineColor(p))}<div><strong>${esc(p.ad)}</strong> ${p.tur === "kurucu" ? `<span class="chip">kurucu</span>` : ""}
      <br><span class="muted">${esc(p.okul)}, ${esc(p.ilce)}</span></div>
      <div class="row">${tel(p.tel)}<button class="btn sm ghost" data-team="${esc(p.id)}">Çıkar</button></div></li>`).join("")}</ul>`
      : `<p class="muted">Eşleştirme bölümünün ${k} sekmesinden öğretmen ekleyin.</p>`}</section>`; };
  const mates = D.profiles.filter(p => ["temsilci", "yonetici"].includes(p.rol) && p.user_id !== D.session.user.id
    && bridgeUnits(u).some(b => b.key === p.birim));
  return `<div class="team-top">
      <div class="meet">${meetingStatus(u)}</div>
    </div>
    <div class="tools"><button class="btn primary sm" data-act="copy" ${team.length ? "" : "disabled"}>WhatsApp için kopyala</button>
      <button class="btn ghost sm" data-act="csv" ${team.length ? "" : "disabled"}>Excel'e indir</button>
      <label class="check"><input type="checkbox" id="showTel" ${S.showTel ? "checked" : ""}> Telefonları göster</label></div>
    <div class="team-grid">${col("Ortaokul")}${col("Lise")}</div>
    ${u.bridge !== null ? `<section class="mates"><h3>Köprüdeki diğer temsilciler</h3>${mates.length ? `<ul>${mates.map(p => {
      const n = D.team.filter(t => t.owner === p.user_id).length;
      return `<li><strong>${esc(p.ad || p.email)}</strong><span class="muted">${esc(p.birim || "")}</span><span>${n} kişilik ekip</span>
        <span>${D.team.filter(t => t.owner === p.user_id && byId(t.person_id)?.kademe === "Lise").length} lise mentörü</span></li>`; }).join("")}</ul>`
      : `<p class="muted">Köprünüzdeki temsilciler henüz hesap açmadı. Site bağlantısını onlarla paylaşın.</p>`}</section>` : ""}`;
}

// ---------- Başvurular ----------
function vApplications() {
  const list = pending().sort((a, b) => b.created_at.localeCompare(a.created_at));
  return `<div class="team-top"><div><p class="hint">Başvuru bağlantısı: <a href="#basvuru" class="copylink" data-act="copylink">${esc(location.origin + location.pathname)}#basvuru</a></p></div></div>
    ${list.length ? `<ul class="apps">${list.map(p => `<li style="--c:${lineColor(p)}">
      <div><span class="chip">${esc(p.kademe)}</span> <span class="chip ${p.tur === "kurucu" ? "gold" : ""}">${p.tur === "kurucu" ? "Proje kurmak istiyor" : "Katılmak istiyor"}</span>${p.tema ? ` <span class="chip theme">${esc(themeName(p.tema))}</span>` : ""}
      <h3>${esc(p.ad)}</h3><p class="muted">${esc(p.okul)}, ${esc(p.ilce)} / ${esc(p.il)}. ${esc(p.brans || "")}. ${expTxt(p.deneyim)}. Telefon: ${tel(p.tel)}</p>
      ${p.konu ? `<p>${esc(p.konu)}</p>` : ""}</div>
      <div class="row"><button class="btn primary sm" data-approve="${esc(p.id)}">Onayla</button>
      ${isAdmin() ? `<button class="btn ghost sm danger" data-delete="${esc(p.id)}">Sil</button>` : ""}</div></li>`).join("")}</ul>`
      : empty("Bekleyen başvuru yok", "Başvuru bağlantısını öğretmenlerle paylaştığınızda yeni başvurular burada görünür.")}`;
}

// ---------- Yönetim ----------
function vAdmin() {
  const roles = [["beklemede", "Onay bekliyor"], ["temsilci", "Temsilci"], ["yonetici", "Yönetici"], ["reddedildi", "Reddedildi"]];
  return `    <div class="table-wrap"><table><thead><tr><th>Temsilci</th><th>Temsilcilik</th><th>Kayıt</th><th>Durum</th></tr></thead><tbody>
    ${D.profiles.map(p => `<tr><td><strong>${esc(p.ad || "")}</strong><br><span class="muted">${esc(p.email)}</span></td><td>${esc(p.birim || "")}</td>
      <td>${new Date(p.created_at).toLocaleDateString("tr-TR")}</td>
      <td>${p.user_id === D.session.user.id ? "Siz (yönetici)" : `<select data-role="${esc(p.user_id)}" aria-label="Durum">${roles.map(([v, t]) =>
        `<option value="${v}" ${p.rol === v ? "selected" : ""}>${t}</option>`).join("")}</select>`}</td></tr>`).join("")}
    </tbody></table></div>`;
}

export { nameOf };

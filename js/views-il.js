// İl paneli: köprülerin karşılaştırması, bekleyen işler, göstergeler, eğitim takvimi, veri talepleri, aylık rapor
import { D, esc, isAdmin, units, inUnit, unitName, founders, teachers, pending, seats, activeReps, nextBridgeMeeting, byId, trCmp } from "./store.js";
import { SUPABASE_URL, BRIDGES, OTHER_CITIES, STAGES, MATCH_STATES } from "./config.js";
import { board } from "./ui.js";
import { eventCard, upcoming } from "./views-destek.js";
import { resCard } from "./views-arac.js";

const DAY = 864e5;
const accepted = m => m.durum === "kabul" || m.durum === "esepte";

// Köprüler ve diğer iller tek listede
export function rows() {
  const groups = [...BRIDGES.map((b, i) => ({ ad: `Köprü ${i + 1}`, alt: b.map(unitName).join(", "), i, us: units().filter(u => u.bridge === i) })),
    ...OTHER_CITIES.map(c => ({ ad: c, alt: "İl temsilciliği", i: null, us: units().filter(u => u.key === c) }))];
  return groups.map(g => {
    const inG = p => g.us.some(u => inUnit(p, u));
    const f = founders().filter(inG), t = teachers().filter(inG);
    const reps = activeReps().filter(r => g.us.some(u => u.key === r.birim)).length;
    const cap = f.reduce((n, p) => n + seats(p).total, 0), left = f.reduce((n, p) => n + seats(p).left, 0);
    const open = t.filter(p => p.katilim && !D.matches.some(m => m.person_id === p.id && accepted(m)));
    return { ...g, f: f.length, t: t.length, pot: t.filter(p => p.deneyim >= 4 && p.kurucu_davet !== "istemiyor").length, reps, repsNeed: g.us.length, cap, left, wait: open.length,
      pend: pending().filter(inG).length, meet: g.i !== null && !!nextBridgeMeeting(g.i) };
  });
}

export function indicators() {
  const forms = D.people.filter(p => p.kaynak === "form");
  const contacted = forms.filter(p => p.ilk_temas_at).map(p => (new Date(p.ilk_temas_at) - new Date(p.created_at)) / DAY);
  const answered = D.matches.filter(m => m.durum === "ret" || accepted(m));
  const placed = new Set(D.matches.filter(accepted).map(m => m.person_id));
  return {
    noFounder: rows().filter(r => !r.f).length,
    late: pending().filter(p => !p.ilk_temas_at && Date.now() - new Date(p.created_at) > 7 * DAY).length,
    avg: contacted.length ? contacted.reduce((a, b) => a + b, 0) / contacted.length : null,
    rate: answered.length ? Math.round(answered.filter(accepted).length / answered.length * 100) : null, answered: answered.length,
    placed: placed.size, first: [...placed].map(byId).filter(p => p && p.deneyim === 0).length,
    stages: STAGES.map(([k, t]) => [t, founders().filter(p => p.asama === k).length]),
    matches: MATCH_STATES.map(([k, t]) => [t, D.matches.filter(m => m.durum === k).length]),
  };
}
const silent = () => units().flatMap(u => u.ilceler || []).filter(i => !D.people.some(p => p.il === "Ankara" && p.ilce === i)).sort(trCmp);
const num = n => n.toLocaleString("tr-TR", { maximumFractionDigits: 1 });

export function vIl() {
  const r = rows(), g = indicators(), left = r.reduce((n, x) => n + x.left, 0), wait = r.reduce((n, x) => n + x.wait, 0);
  const s = silent(), noRep = r.filter(x => x.reps < x.repsNeed);
  const reqs = D.requests.filter(q => q.durum === "yeni"), ev = upcoming(D.events);
  return `${board([
      { label: "Kurucusu olmayan", value: String(g.noFounder), sub: "köprü ya da il, hedef 0", cls: g.noFounder ? "warn" : "" },
      { label: "Boş yer / bekleyen", value: `${left} / ${wait}`, sub: "okul yeri / öğretmen", cls: left < wait ? "warn" : "" },
      { label: "Kabul oranı", value: g.rate === null ? "–" : `%${g.rate}`, sub: g.rate === null ? "henüz yanıt yok" : `${g.answered} yanıt üzerinden` },
      { label: "İlk aramaya kadar", value: g.avg === null ? "–" : `${num(g.avg)} gün`, sub: g.avg === null ? "henüz veri yok" : "ortalama, hedef 7 gün", cls: g.avg > 7 ? "warn" : "" },
    ])}
    <section class="msec"><h3>Köprülerin durumu</h3><p class="muted">Kurucusu olmayan ya da boş yeri yetmeyen satırlar işaretli.</p>
      <div class="table-wrap"><table class="il-table"><thead><tr><th>Köprü</th><th>Kurucu</th><th>Katılımcı</th><th>Boş yer</th><th>Kurucu olabilecek</th><th>Bekleyen başvuru</th><th>Temsilci hesabı</th><th>Toplantı</th></tr></thead>
      <tbody>${r.map(x => `<tr class="${!x.f ? "alarm" : x.left < x.wait ? "dar" : ""}"><td><b>${esc(x.ad)}</b><br><span class="muted">${esc(x.alt)}</span></td>
        <td>${x.f || `<span class="chip warn">yok</span>`}</td><td>${x.t}</td><td>${x.left} / ${x.cap}</td><td>${x.pot}</td><td>${x.pend}</td>
        <td>${x.reps} / ${x.repsNeed}</td><td>${x.i === null ? "–" : x.meet ? `<span class="chip ok">planlı</span>` : `<span class="muted">yok</span>`}</td></tr>`).join("")}</tbody></table></div></section>
    <div class="il-grid">
      <section class="team-col"><h3>Yapılacaklar</h3><ul class="plain">
        ${g.noFounder ? `<li><b>Kurucu bulun:</b> ${r.filter(x => !x.f).map(x => `${esc(x.ad)} (${x.pot} aday)`).join(", ")}</li>` : ""}
        ${g.late ? `<li><b>7 günü geçen başvuru:</b> ${g.late}</li>` : ""}
        ${noRep.length ? `<li><b>Hesabı eksik temsilcilikler:</b> ${noRep.map(x => esc(x.ad)).join(", ")}</li>` : ""}
        ${s.length ? `<li><b>Hiç kayıt gelmeyen ilçeler:</b> ${s.map(esc).join(", ")}</li>` : ""}
        ${reqs.length ? `<li><b>Yanıt bekleyen veri talebi:</b> ${reqs.length}</li>` : ""}
        ${!g.noFounder && !g.late && !noRep.length && !s.length && !reqs.length ? "<li>Bekleyen iş yok.</li>" : ""}</ul></section>
      <section class="team-col"><h3>Süreç</h3>
        <p class="muted">Projeler</p><ul class="flow">${g.stages.map(([t, n]) => `<li><b>${n}</b><span>${t}</span></li>`).join("")}</ul>
        <p class="muted">Öneriler</p><ul class="flow">${g.matches.map(([t, n]) => `<li><b>${n}</b><span>${t}</span></li>`).join("")}</ul>
        <p>Projeye yerleşen öğretmen: <b>${g.placed}</b>, ilk projesi olan: <b>${g.first}</b></p></section>
    </div>
    <div class="tools rapor"><button class="btn primary sm" data-act="report">Aylık raporu kopyala</button><button class="btn ghost sm" data-act="reportcsv">Köprü tablosunu Excel'e indir</button></div>
    <section class="msec"><h3>Eğitim takvimi</h3><p class="muted">Eklediğiniz etkinlikler herkese açık Destek sayfasında görünür. Toplantı parolası yazmayın.</p>
      ${ev.length ? `<ul class="events">${ev.map(e => eventCard(e, isAdmin() || e.created_by === D.session.user.id ? `<button class="btn ghost sm danger" data-event-del="${esc(e.id)}">Sil</button>` : "")).join("")}</ul>` : ""}
      <details class="add"><summary>Etkinlik ekle</summary><form id="eventForm" class="stack">
        <div class="two"><label>Etkinlik adı<input name="baslik" required minlength="3" maxlength="140"></label><label>Tarih ve saat<input name="baslar" type="datetime-local" required></label></div>
        <label>Açıklama<textarea name="aciklama" rows="2" maxlength="600"></textarea></label>
        <div class="two"><label>Yer<input name="yer" maxlength="160" placeholder="Çevrim içi ya da salon adı"></label><label>Bağlantı<input name="baglanti" type="url" pattern="https://.*" maxlength="400" placeholder="https://"></label></div>
        <button class="btn primary" type="submit">Takvime ekle</button></form></details></section>
    ${isAdmin() ? adminParts(reqs) : ""}`;
}
const adminParts = reqs => `${vSources()}${vMail()}
    <section class="msec"><h3>Kişisel veri talepleri <span class="n">${reqs.length}</span></h3>
      ${reqs.length ? `<ul class="apps">${reqs.map(q => `<li style="--c:#B3261E"><div><span class="chip">${{ silme: "Silme", duzeltme: "Düzeltme", bilgi: "Bilgi" }[q.tur] || ""}</span><h3>${esc(q.ad)}</h3>
        <p class="muted">Telefon: ${esc(q.tel)}. ${new Date(q.created_at).toLocaleDateString("tr-TR")}</p>${q.aciklama ? `<p>${esc(q.aciklama)}</p>` : ""}
        ${matching(q).map(p => `<p class="p-matched">Eşleşen kayıt: ${esc(p.ad)}, ${esc(p.okul)}, ${esc(p.ilce)}</p>`).join("") || `<p class="muted">Bu telefonla kayıt bulunamadı.</p>`}</div>
        <div class="row">${q.tur === "silme" ? matching(q).map(p => `<button class="btn ghost sm danger" data-delete="${esc(p.id)}">Kaydı sil</button>`).join("") : ""}<button class="btn primary sm" data-request-done="${esc(q.id)}">Tamamlandı</button></div></li>`).join("")}</ul>` : `<p class="muted">Bekleyen talep yok.</p>`}</section>`;
// Yeni başvuru postası: Google Apps Script üzerinden, yöneticinin Gmail hesabından gider
const randKey = () => [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, "0")).join("");
let draftKey = "";
export const mailKey = () => D.settings?.bildirim_anahtar || (draftKey ||= randKey());
export const scriptText = () => `// eTwinning Destek Köprüsü: başvuru bildirimi ve hesap postaları
const ANAHTAR = "${mailKey()}";
const SITE = "${location.origin + location.pathname}";
const DOGRULA = "${SUPABASE_URL}/auth/v1/verify";

function doPost(e) {
  const v = JSON.parse(e.postData.contents);
  if (v.anahtar !== ANAHTAR) return ContentService.createTextOutput("yetkisiz");
  let konu, metin;
  if (v.deneme) {
    konu = "Deneme: Destek Köprüsü";
    metin = "E-posta gönderimi çalışıyor.";
  } else if (v.hesap) {
    const yenileme = v.hesap === "recovery";
    const link = DOGRULA + "?token=" + encodeURIComponent(v.jeton) + "&type=" + v.hesap + "&redirect_to=" + encodeURIComponent(v.donus || SITE);
    konu = yenileme ? "Destek Köprüsü: şifrenizi yenileyin" : "Destek Köprüsü: e-posta adresinizi doğrulayın";
    metin = "Merhaba,\\n\\n" + (yenileme ? "Yeni şifre belirlemek için bağlantıyı açın:" : "Hesabınızı açmak için bağlantıyı açın:")
      + "\\n" + link + "\\n\\nBağlantı kısa süre geçerlidir ve bir kez kullanılır. Bu isteği siz yapmadıysanız postayı dikkate almayın.";
  } else {
    konu = "Yeni başvuru: " + v.ilce + ", " + v.kademe;
    metin = v.ilce + " (" + v.il + ") ilçesinden " + v.kademe + " kademesinde bir öğretmen " + v.tur + " için başvurdu.\\n"
      + "Bekleyen başvuru: " + v.bekleyen + "\\n\\nİncelemek için giriş yapın: " + SITE + "#giris";
  }
  MailApp.sendEmail({ to: v.alicilar.join(","), subject: konu, body: metin, name: "eTwinning Destek Köprüsü" });
  return ContentService.createTextOutput("tamam");
}

// Kurulumda bir kez çalıştırın: Google izin ister, size bir deneme postası gelir
function izinVer() {
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "Destek Köprüsü: izin verildi", "Betik posta gönderebiliyor.");
}
`;
const vSources = () => `<section class="msec"><h3>Videolar ve iyi örnekler</h3><p class="muted">Eklediğiniz kaynaklar herkese açık Araçlar sayfasında görünür.</p>
  ${D.sources.length ? `<ul class="res-list">${D.sources.map(k => resCard(k, `<button class="btn ghost sm danger" data-source-del="${esc(k.id)}">Sil</button>`)).join("")}</ul>` : ""}
  <details class="add"><summary>Kaynak ekle</summary><form id="sourceForm" class="stack">
    <div class="two"><label>Tür<select name="tur"><option value="video">Video</option><option value="ornek">İyi örnek proje</option></select></label><label>Başlık<input name="baslik" required minlength="3" maxlength="140"></label></div>
    <label>Açıklama<textarea name="aciklama" rows="2" maxlength="600"></textarea></label><label>Bağlantı<input name="baglanti" type="url" maxlength="400" placeholder="https://"></label>
    <button class="btn primary" type="submit">Ekle</button></form></details></section>`;
const HOOKS = `https://supabase.com/dashboard/project/${SUPABASE_URL.split("//")[1].split(".")[0]}/auth/hooks`;
const vMail = () => `<section class="msec"><h3>E-posta gönderimi <span class="chip ${D.settings?.bildirim_url ? "ok" : "warn"}">${D.settings?.bildirim_url ? "adres kayıtlı" : "kurulmadı"}</span></h3>
  <p class="muted">Yeni başvuru bildirimi, temsilci hesabı doğrulama ve şifre yenileme postaları Gmail hesabınızdan gider. Uygulama şifresi gerekmez.</p>
  <details class="add" ${D.settings?.bildirim_url ? "" : "open"}><summary>Kurulum</summary>
  <h4>1. Google betiği</h4><ol class="plain setup"><li><a href="https://script.google.com/create" target="_blank" rel="noopener">Yeni bir Apps Script projesi</a> açın, içindeki kodu silin.</li>
    <li><button type="button" class="btn ghost sm" data-act="copyscript">Kodu kopyala</button> düğmesine basıp yapıştırın ve kaydedin. Kodda gizli anahtar var, kimseyle paylaşmayın.</li>
    <li>Üstteki listeden <b>izinVer</b> işlevini seçip <b>Çalıştır</b>'a basın, izin verin. Size kısa bir posta gelir.</li>
    <li><b>Dağıt → Yeni dağıtım → Web uygulaması</b> seçin. Yürüten: <b>Ben</b>, erişim: <b>Herkes</b>. Çıkan <b>/exec</b> ile biten adresi kopyalayın.</li></ol>
  <h4>2. Adresi kaydedin</h4>
  <form id="settingsForm" class="stack"><label>Web uygulaması adresi<input name="url" type="url" value="${esc(D.settings?.bildirim_url || "")}" placeholder="https://script.google.com/macros/s/…/exec"></label>
    <div class="row"><button class="btn primary" type="submit">Kaydet</button>${D.settings?.bildirim_url ? `<button type="button" class="btn ghost" data-act="testmail">Bana deneme postası gönder</button>` : ""}</div></form>
  <h4>3. Hesap postalarını bağlayın</h4><ol class="plain setup"><li>Deneme postası geldiyse <a href="${HOOKS}" target="_blank" rel="noopener">Supabase'de Auth Hooks</a> sayfasını açın.</li>
    <li><b>Send Email</b> kancasını ekleyin; tür <b>Postgres</b>, şema <b>public</b>, işlev <b>hesap_postasi</b>. Kaydedip etkinleştirin.</li></ol></details></section>`;

const last10 = t => String(t || "").replace(/\D/g, "").slice(-10);
const matching = q => D.people.filter(p => last10(p.tel) && last10(p.tel) === last10(q.tel));

export function reportText() {
  const r = rows(), g = indicators(), since = Date.now() - 30 * DAY;
  const fresh = D.people.filter(p => p.kaynak === "form" && new Date(p.created_at) > since).length, s = silent();
  return [`*eTwinning Destek Köprüleri Raporu*`, new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }), "",
    `Kurucu öğretmen: ${founders().length}`, `Projeye katılmak isteyen: ${teachers().length}`, `Son 30 günde gelen başvuru: ${fresh}`,
    `Projeye yerleşen öğretmen: ${g.placed} (ilk projesi: ${g.first})`, `Kabul oranı: ${g.rate === null ? "henüz yanıt yok" : "%" + g.rate}`,
    `Projelerin aşaması: ${g.stages.map(([t, n]) => `${t} ${n}`).join(", ")}`, "", "*Köprüler*",
    ...r.map(x => `${x.ad} (${x.alt}): ${x.f} kurucu, ${x.t} katılımcı, ${x.left} boş yer`), "",
    s.length ? `Kayıt gelmeyen ilçeler: ${s.join(", ")}` : null].filter(x => x !== null).join("\n");
}
export const reportRows = () => [["Köprü", "İlçeler", "Kurucu", "Katılımcı", "Boş yer", "Toplam yer", "Kurucu olabilecek", "Bekleyen başvuru", "Temsilci hesabı"],
  ...rows().map(x => [x.ad, x.alt, x.f, x.t, x.left, x.cap, x.pot, x.pend, `${x.reps} / ${x.repsNeed}`])];

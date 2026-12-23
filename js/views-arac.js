// Proje araçları: İngilizce ortak arama ilanı, Kalite Etiketi öz değerlendirmesi, veli izin formu,
// web araçları, iyi örnekler, videolar, mentörler. Bu sayfada yazılanlar hiçbir yere kaydedilmez.
import { esc, sb, trCmp } from "./store.js";
import { page } from "./views-destek.js";
import { opts, monthOpts } from "./views-public.js";
import { THEMES } from "./config.js";

export const A = { kaynak: null, mentor: [], izinDil: "tr" };
export async function loadResources() {
  const [k, m] = await Promise.all([sb.from("kaynaklar").select("*").order("sira").order("created_at"), sb.rpc("mentor_listesi")]);
  A.kaynak = k.data || []; A.mentor = m.data || [];
}

// ---------- İngilizce ilan ----------
const THEME_EN = { ai: "Artificial intelligence in education", vatandaslik: "Citizenship education", kriz: "Crisis education and preparedness",
  kapsayicilik: "Equity, inclusion and well-being", surdurulebilirlik: "Sustainability education", fen: "Science education" };
const ACTS = [["Tanışma videoları ve panosu", "Introducing our schools with short videos and a shared board"], ["Karma ülke öğrenci takımları", "Mixed-nationality student teams"],
  ["Ortak e-kitap", "A collaborative e-book written by students"], ["Çevrim içi öğrenci buluşmaları", "Online student meetings"], ["Araştırma ve veri karşılaştırma", "Small research tasks and comparing data between countries"],
  ["Logo ve afiş yarışması", "Logo and poster design with an online vote"], ["Kodlama ve STEM etkinlikleri", "Coding and STEM activities"], ["Sanal sergi", "A virtual exhibition of the final products"]];
const EN_MONTH = v => v ? new Date(v + "-15").toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "";
export function adText(form) {
  const f = new FormData(form), g = k => String(f.get(k) || "").trim();
  const acts = f.getAll("etk").map(i => ACTS[+i][1]);
  return [`Looking for eTwinning partners${g("baslik") ? `: ${g("baslik")}` : ""}`, "",
    "Dear colleagues,", `We are ${g("brans") ? `teachers of ${g("brans")}` : "teachers"} at a ${g("kademe")} school in ${g("il") || "Ankara"}, Türkiye, and we are looking for partner schools for a new eTwinning project.`, "",
    `Theme: ${THEME_EN[g("tema")]}`, g("ozet") ? `Project idea: ${g("ozet")}` : null, `Pupils' age: ${g("yas1")}–${g("yas2")}`, `Project language: English`,
    `Duration: ${g("sure")} months${EN_MONTH(g("ay")) ? `, starting in ${EN_MONTH(g("ay"))}` : ""}`,
    `Partners needed: ${g("ortak")} ${g("ortak") === "1" ? "school" : "schools"} from other countries${f.get("kurucu") ? ", including a co-founder" : ""}`,
    acts.length ? "" : null, acts.length ? "Planned activities:" : null, ...acts.map(a => `- ${a}`), "",
    "We will plan the activities together, so your ideas are very welcome. If you are interested, please write to us with your name, school, country, subject and the age of your pupils.", "",
    "Kind regards,", g("ad") || "[Your name]", `${g("okul") || "[Your school]"}, ${g("il") || "Ankara"}, Türkiye`].filter(x => x !== null).join("\n");
}
const nums = (a, b, s) => Array.from({ length: b - a + 1 }, (_, i) => `<option ${a + i === s ? "selected" : ""}>${a + i}</option>`).join("");
const adTool = () => `<section id="ilan" class="msec"><h2 class="sec-t">İngilizce ortak arama ilanı</h2>
  <p class="hint">Alanları doldurun, ilan kendiliğinden İngilizce yazılır. ESEP'teki ortak bulma forumuna yapıştırın.</p>
  <div class="tool-grid"><form id="ilanForm" class="stack panel-box">
    <label>Proje adı (İngilizce)<input name="baslik" maxlength="100" placeholder="My Green School"></label>
    <label>Proje fikri, bir iki cümle (İngilizce)<textarea name="ozet" rows="3" maxlength="400" placeholder="Pupils explore how much waste their schools produce and design solutions together."></textarea></label>
    <label>Tema<select name="tema">${opts(THEMES.map(t => [t.key, t.ad]))}</select></label>
    <div class="two"><label>Öğrenci yaşı, en küçük<select name="yas1">${nums(6, 18, 11)}</select></label><label>En büyük<select name="yas2">${nums(7, 19, 13)}</select></label></div>
    <div class="two"><label>Başlangıç<select name="ay">${monthOpts()}</select></label><label>Süre (ay)<select name="sure">${nums(2, 10, 5)}</select></label></div>
    <div class="two"><label>Aranan yabancı okul<select name="ortak">${nums(1, 5, 2)}</select></label><label>Okul türünüz<select name="kademe"><option value="lower secondary">Ortaokul</option><option value="upper secondary">Lise</option></select></label></div>
    <label class="consent"><input type="checkbox" name="kurucu" checked><span>Kurucu ortak da arıyorum (Kalite Etiketi için gerekli)</span></label>
    <fieldset class="slots-builder"><legend>Etkinlikler</legend>${ACTS.map(([t], i) => `<label class="consent"><input type="checkbox" name="etk" value="${i}" ${[0, 1, 2].includes(i) ? "checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>
    <div class="two"><label>Adınız<input name="ad" maxlength="80" autocomplete="name"></label><label>Branşınız (İngilizce)<input name="brans" maxlength="60" placeholder="Mathematics"></label></div>
    <div class="two"><label>Okulunuz<input name="okul" maxlength="120"></label><label>İl<input name="il" maxlength="40" value="Ankara"></label></div></form>
  <div class="tool-out"><textarea id="ilanOut" rows="26" aria-label="Hazır ilan" lang="en"></textarea>
    <div class="row"><button class="btn primary" data-act="copyad">İlanı kopyala</button></div><small class="muted">Kopyalamadan önce metinde düzeltme yapabilirsiniz. Herkese açık ilana telefon numarası yazmayın.</small></div></div></section>`;

// ---------- Kalite Etiketi öz değerlendirmesi ----------
const QL = [
  ["Ortak okullar arası iş birliği", ["Öğrenciler karma ülke takımlarında çalışıyor", "Ortak ürünü farklı okulların öğrencileri birlikte üretiyor", "Ortaklar düzenli iletişim kuruyor, görev dağılımı belli"]],
  ["Teknoloji kullanımı", ["Araçlar iş birliğini gerçekten kolaylaştırıyor", "TwinSpace düzenli, sayfalar etkinliklere göre ayrılmış", "E-güvenlik, telif ve kişisel veri kurallarına uyuluyor"]],
  ["Pedagojik yaklaşımlar", ["Hedefler açık ve ölçülebilir", "Öğrenciler araştırıyor, karar veriyor, üretiyor", "Farklı öğrenme gereksinimlerine uygun etkinlik var"]],
  ["Öğretim programıyla bütünleşme", ["Etkinlikler ders programındaki öğrenme çıktılarına bağlı", "Proje ders saatlerinde de yürütülüyor", "Birden fazla ders projeye katkı veriyor"]],
  ["Sonuçlar ve belgeleme", ["Sonuçlar TwinSpace'te görünür", "Ön ve son değerlendirme yapıldı, sonuçları paylaşıldı", "Proje okulda ve çevrede duyuruldu"]],
];
const qlTool = () => `<section id="kalite" class="msec"><h2 class="sec-t">Kalite Etiketi öz değerlendirmesi</h2>
  <p class="hint">Projenizi beş ölçüte göre değerlendirin. Bu bir hazırlık aracıdır; resmî puanlama değildir ve yanıtlarınız kaydedilmez.</p>
  <form id="qlForm" class="ql">${QL.map(([t, items], i) => `<fieldset><legend>${t}</legend>${items.map((q, j) => `<label><span>${q}</span><select name="q${i}_${j}"><option value="">Seçin</option><option value="0">Yok</option><option value="1">Kısmen</option><option value="2">Var</option></select></label>`).join("")}</fieldset>`).join("")}</form>
  <div id="qlOut" class="ql-out" aria-live="polite"></div></section>`;
export function qlResult(form) {
  const f = new FormData(form), ans = QL.map(([t, items], i) => ({ t, v: items.map((q, j) => [q, f.get(`q${i}_${j}`)]) }));
  const n = ans.flatMap(a => a.v).filter(x => x[1] !== "").length, total = QL.length * 3;
  const miss = ans.flatMap(a => a.v.filter(x => x[1] === "0" || x[1] === "1").map(x => [a.t, ...x])).sort((a, b) => a[2] - b[2]);
  if (!n) return `<p class="muted">Maddeleri işaretledikçe sonuç burada görünür.</p>`;
  return `<div class="ql-bars">${ans.map(a => { const p = a.v.reduce((s, x) => s + +(x[1] || 0), 0); return `<div><span>${a.t}</span><i><b style="width:${p / 6 * 100}%"></b></i><strong>${p}/6</strong></div>`; }).join("")}</div>
    <p class="muted">${n}/${total} madde yanıtlandı.</p>
    ${miss.length ? `<h3 class="g-sub">Geliştirilecekler</h3><ul class="checks">${miss.map(([t, q, v]) => `<li>${q} <small class="muted">(${t}, ${v === "0" ? "yok" : "kısmen"})</small></li>`).join("")}</ul>`
      : n === total ? `<p><b>Bütün maddeler tamam.</b> Başvurudan önce güncel kuralları ESEP'ten ve ulusal destek kuruluşunun duyurularından kontrol edin.</p>` : ""}`;
}

// ---------- Veli izin formu ----------
const L = "……………………………………";
const PERM = {
  tr: { t: "eTwinning Projesi Veli İzin Formu", p: "Proje adı", o: "Okul", intro: "Sayın veli, öğrenciniz eTwinning projemize katılacaktır. eTwinning, Avrupa'daki okulların çevrim içi ortak projeler yürüttüğü bir Avrupa Birliği girişimidir. Çalışmalar öğretmen gözetiminde, güvenli proje alanı TwinSpace'te yürütülür.",
    ask: "Her madde için ayrı ayrı işaretleyiniz:", yes: "Evet", no: "Hayır", items: ["Öğrencimin projeye ve TwinSpace çalışmalarına katılmasına izin veriyorum.", "Çalışmalarının (resim, metin, ses, sunum) yalnızca ilk adıyla paylaşılmasına izin veriyorum.",
      "Ortak okullarla yapılacak, öğretmen gözetimindeki çevrim içi görüşmelere katılmasına izin veriyorum.", "Fotoğraf ve videolarının yalnızca proje üyelerinin gördüğü alanda paylaşılmasına izin veriyorum.", "Yüzü tanınmayacak şekilde çekilmiş görüntülerin herkese açık sayfalarda paylaşılmasına izin veriyorum."],
    note: "İzin gönüllüdür; vermemeniz öğrencinizin notunu etkilemez. İzninizi istediğiniz zaman yazılı olarak geri alabilirsiniz.", f: ["Öğrencinin adı soyadı, sınıfı", "Velinin adı soyadı", "Tarih ve imza"] },
  en: { t: "Parental Consent Form for eTwinning", p: "Project", o: "School", intro: "Dear parent or guardian, your child will take part in our eTwinning project. eTwinning is a European Union initiative in which schools across Europe work together online. Activities are supervised by teachers and take place in TwinSpace, a safe project area.",
    ask: "Please tick one box for each statement:", yes: "Yes", no: "No", items: ["I agree that my child takes part in the project and in TwinSpace activities.", "I agree that my child's work (drawings, texts, audio, presentations) is shared with the first name only.",
      "I agree that my child joins online meetings with partner schools under teacher supervision.", "I agree that photos and videos of my child are shared in the area visible to project members only.", "I agree that images in which my child cannot be recognised are shared on public pages."],
    note: "Consent is voluntary and does not affect your child's grades. You can withdraw it in writing at any time.", f: ["Pupil's name and class", "Parent or guardian's name", "Date and signature"] },
};
export const permPaper = (p = "", o = "") => { const c = PERM[A.izinDil];
  return `<div class="paper" data-print="izin" lang="${A.izinDil}"><h3>${c.t}</h3><p><b>${c.p}:</b> ${esc(p) || L}<br><b>${c.o}:</b> ${esc(o) || L}</p><p>${c.intro}</p><p><b>${c.ask}</b></p>
    <table><thead><tr><th></th><th>${c.yes}</th><th>${c.no}</th></tr></thead><tbody>${c.items.map(i => `<tr><td>${i}</td><td>☐</td><td>☐</td></tr>`).join("")}</tbody></table>
    <p>${c.note}</p><div class="sign">${c.f.map(x => `<p>${x}: ${L}${L}</p>`).join("")}</div></div>`; };
const permTool = () => `<section id="izin" class="msec"><div class="guide-head"><div><h2 class="sec-t">Veli izin formu</h2>
  <p class="hint">Proje ve okul adını yazıp yazdırın. Okulunuzun ya da ilçenizin zorunlu bir formu varsa onu kullanın. İmzalı formları siteye ya da TwinSpace'e yüklemeyin, okulda saklayın.</p></div>
  <button class="btn primary" data-act="print" data-what="izin">Formu yazdır</button></div>
  <div class="tools"><select id="izinDil" aria-label="Form dili">${opts([["tr", "Türkçe"], ["en", "İngilizce"]], A.izinDil)}</select>
    <input id="izinProje" placeholder="Proje adı" aria-label="Proje adı" maxlength="100"><input id="izinOkul" placeholder="Okul adı" aria-label="Okul adı" maxlength="120"></div>
  <div id="izinOut">${permPaper()}</div></section>`;

// ---------- Web araçları ----------
const TOOLS = [
  ["Padlet", "Ortak pano: tanışma, fikir toplama, sergi", "Bağlantıyla katılım açılabilir. 13 yaş altında öğrenci hesabı için okul ve veli onayı gerekir."],
  ["Canva Eğitim", "Afiş, logo, sunum, ortak tasarım", "Bireysel hesap 13 yaş ve üzeri. Küçükler öğretmenin davetiyle Canva Eğitim'i kullanabilir."],
  ["Kahoot!", "Ortak bilgi yarışması, tanışma oyunu", "Oyuna katılmak için hesap gerekmez; öğrenciler takma ad kullansın."],
  ["Wordwall", "Eşleştirme, kelime ve tekrar oyunları", "Etkinliği öğretmen hazırlar. Sonuç toplarken öğrenciden soyadı istemeyin."],
  ["Google Formlar", "Ön ve son anket, logo oylaması", "E-posta toplama seçeneğini kapatın."],
  ["Genially", "Etkileşimli sunum, kaçış oyunu, dijital harita", "Öğretmen hazırlar, öğrenciler bağlantıyla görüntüler."],
];
const toolList = () => `<section id="web" class="msec"><h2 class="sec-t">Web araçları</h2>
  <p class="hint">Kullanım koşulları değişebilir. Öğrencilerle kullanmadan önce aracın güncel yaş sınırını ve gizlilik kurallarını okuyun.</p>
  <div class="table-wrap"><table><thead><tr><th>Araç</th><th>Ne için?</th><th>Öğrenciyle kullanırken</th></tr></thead><tbody>${TOOLS.map(t => `<tr><td><b>${t[0]}</b></td><td>${t[1]}</td><td>${t[2]}</td></tr>`).join("")}</tbody></table></div></section>`;

// ---------- Kaynaklar ----------
export const resCard = (k, extra = "") => `<li class="res"><h3>${esc(k.baslik)}</h3>${k.aciklama ? `<p>${esc(k.aciklama)}</p>` : ""}<div class="row">${/^https:\/\//.test(k.baglanti || "") ? `<a class="btn ghost sm" href="${esc(k.baglanti)}" target="_blank" rel="noopener">${k.tur === "video" ? "Videoyu izle" : "Projeyi aç"}</a>` : ""}${extra}</div></li>`;
const resSec = (id, title, hint, tur) => { const l = (A.kaynak || []).filter(k => k.tur === tur);
  return l.length ? `<section id="${id}" class="msec"><h2 class="sec-t">${title}</h2><p class="hint">${hint}</p><ul class="res-list">${l.map(k => resCard(k)).join("")}</ul></section>` : ""; };
const mentors = () => { if (!A.mentor.length) return "";
  const g = [...new Set(A.mentor.map(m => m.birim))].sort(trCmp);
  return `<section id="mentor" class="msec"><h2 class="sec-t">Temsilcilerimiz</h2><p class="hint">Adının görünmesini isteyen ilçe ve il temsilcileri. Başvurduğunuzda sizi arayacak kişiler.</p>
    <ul class="res-list">${g.map(b => `<li class="res"><h3>${esc(b)}</h3><p>${A.mentor.filter(m => m.birim === b).map(m => esc(m.ad)).join(", ")}</p></li>`).join("")}</ul></section>`; };

export function viewTools() {
  const has = t => (A.kaynak || []).some(k => k.tur === t);
  const nav = [["ilan", "İngilizce ilan"], ["kalite", "Kalite Etiketi"], ["izin", "Veli izni"], ["web", "Web araçları"], has("video") && ["video", "Videolar"], has("ornek") && ["ornek", "İyi örnekler"], A.mentor.length && ["mentor", "Temsilciler"]].filter(Boolean);
  return page("Proje araçları", "İlan yazın, projenizi değerlendirin, veli izin formunu yazdırın.", `
  <nav class="jump" aria-label="Bu sayfada">${nav.map(([k, t]) => `<button type="button" data-jump="${k}">${t}</button>`).join("")}</nav>
  ${adTool()}${qlTool()}${permTool()}${toolList()}
  ${resSec("video", "Videolar", "eTwinning'i adım adım anlatan videolar.", "video")}${resSec("ornek", "İyi örnekler", "Kalite Etiketi almış projeler.", "ornek")}${mentors()}`);
}
// Form çıktılarını günceller; sayfa yeniden çizilmez, yazılanlar kaybolmaz
export function updateTools(what) {
  const $ = id => document.getElementById(id);
  if ((!what || what === "ilanForm") && $("ilanForm")) $("ilanOut").value = adText($("ilanForm"));
  if ((!what || what === "qlForm") && $("qlForm")) $("qlOut").innerHTML = qlResult($("qlForm"));
  if (what === "izin") { A.izinDil = $("izinDil").value; $("izinOut").innerHTML = permPaper($("izinProje").value.trim(), $("izinOkul").value.trim()); }
}

// ---------- Başvuru durumu ----------
const STATUS = {
  inceleniyor: ["Başvurunuz inceleniyor", "Temsilciniz sizi arayacak. Telefonunuzun açık olduğundan emin olun.", 1],
  eksik: ["Eksik bilgi var", "Temsilciniz sizden şu bilgiyi bekliyor:", 1],
  reddedildi: ["Başvurunuz olumlu sonuçlanmadı", "Ayrıntı için ilçe temsilcinize ulaşabilir, isterseniz yeniden başvurabilirsiniz.", 1],
  onaylandi: ["Başvurunuz onaylandı", "Temsilciniz size uygun bir proje arıyor.", 2],
  kurucu: ["Kurucu başvurunuz onaylandı", "Temsilciniz projeniz için ortak öğretmen arıyor.", 2],
  onerildi: ["Size bir proje önerildi", "Temsilciniz ayrıntıları konuşmak için sizi arayacak.", 3],
  arandi: ["Size bir proje önerildi", "Temsilcinizle görüştünüz. Kararınızı ona bildirin.", 3],
  kabul: ["Projeye kabul edildiniz", "Kurucunun sizi ESEP'te projeye eklemesini bekleyin. ESEP hesabınızın onaylı olduğundan emin olun.", 4],
  esepte: ["Projeye eklendiniz", "Artık TwinSpace'e girip çalışmaya başlayabilirsiniz.", 5],
  ret: ["Yeni bir proje aranıyor", "Önerilen projeye katılmadınız. Temsilciniz başka bir proje önerebilir.", 2],
};
export const viewStatus = r => page("Başvurum ne durumda?", "Başvuru kodunuzu ve telefonunuzun son dört hanesini yazın.", `<div class="status-grid">
  <form id="durumForm" class="stack panel-box"><label>Başvuru kodu<input name="kod" required maxlength="9" autocapitalize="characters" autocomplete="off" placeholder="ABCD-2345"></label>
    <label>Telefonunuzun son 4 hanesi<input name="son4" required inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off"></label>
    <button class="btn primary" type="submit">Durumu göster</button><small class="muted">Kodu bulamıyorsanız ilçe temsilcinize sorun; başvuru kaydınızda görünür.</small></form>
  <div aria-live="polite">${!r ? "" : !r.durum ? `<div class="empty"><h3>Başvuru bulunamadı</h3><p>Kodu ve telefonunuzun son dört hanesini kontrol edin.</p></div>` : statusCard(r)}</div></div>`);
function statusCard(r) {
  const [t, d, n] = STATUS[r.durum] || STATUS.inceleniyor;
  return `<div class="panel-box status"><h2>${t}</h2><p>${d}</p>${r.notu ? `<p class="flash">${esc(r.notu)}</p>` : ""}${r.konu ? `<p><b>Proje:</b> ${esc(r.konu)}</p>` : ""}
    <ol>${["Alındı", "Onaylandı", "Proje önerildi", "Kabul edildi", "ESEP'te eklendi"].map((s, i) => `<li class="${i < n ? "on" : ""}">${s}</li>`).join("")}</ol>
    <p class="muted">Başvuru tarihi: ${new Date(r.tarih).toLocaleDateString("tr-TR")}</p></div>`;
}

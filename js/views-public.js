import { esc, units, D } from "./store.js";
import { V, titleOf, homeShowcase } from "./views-vitrin.js";
import { bridgeGrid } from "./map.js";
import { THEMES, THEME_TITLE, OTHER_CITIES, ESEP_STATES, PARTNER_STATES, AGE_GROUPS, LANGS, ESEP_URL } from "./config.js";

export const skip = `<a class="skip" href="#icerik" data-skip>İçeriğe geç</a>`;
// Oturum açıksa üst menüdeki giriş bağlantısı panele döndürür
export const loginText = () => D.session ? "Panele dön" : "Temsilci girişi";
export const brand = () => `<a class="brand" href="#anasayfa" data-nav="home" aria-label="Destek Köprüsü ana sayfa">
  <img src="img/logo.jpg" alt="" width="40" height="40"><span>Destek Köprüsü<small>eTwinning Ankara</small></span></a>`;

// Logonun çevresinde, logodaki yıldızları sürdüren on iki yıldızlık halka
const star = (cx, cy, r) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r;
  return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join(" ");
const crest = `<div class="crest"><svg class="orbit" viewBox="-130 -130 260 260" aria-hidden="true">
  ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6;
    return `<polygon style="--i:${i}" points="${star(118 * Math.sin(a), -118 * Math.cos(a), 9)}"/>`; }).join("")}</svg>
  <img src="img/logo.jpg" alt="eTwinning Ankara logosu" width="272" height="272"></div>`;

const TICON = {
  ai: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4zM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  vatandaslik: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20c0-3.6 2.5-6 5.5-6s5.5 2.4 5.5 6M14 14.5c3.5-.6 6.5 1.6 6.5 5.5"/>',
  kriz: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M12 8v5M12 16.5v.5"/>',
  kapsayicilik: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  surdurulebilirlik: '<path d="M5 19c0-8 5-13 15-14-.5 10-6 15-14 14z"/><path d="M5 19l8-8"/>',
  fen: '<path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/>',
};
export const themeIcon = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${TICON[k] || ""}</svg>`;

const themeSection = () => `<section class="theme" aria-labelledby="temaT">
  <div class="theme-head"><p class="theme-year">eTwinning 2026–2027 ve 2027–2028 yıllık teması</p>
    <h2 id="temaT">${THEME_TITLE}</h2>
    <p>Okul topluluklarının geleceğe sağlam temeller atmasını destekleyen iki yıllık tema. Proje kuran öğretmenler başvuruda bu alanlardan birini seçer.</p></div>
  <ul class="themes">${THEMES.map(t => `<li>${themeIcon(t.key)}<b>${esc(t.ad)}</b><span>${esc(t.d)}</span></li>`).join("")}</ul>
  <p class="theme-src"><a href="https://school-education.ec.europa.eu/en/etwinning/future-ready-schools" target="_blank" rel="noopener">Temanın Avrupa Okul Eğitimi Platformu'ndaki sayfası</a></p>
</section>`;

// Önümüzdeki 12 ay; kayıtlı değer listede yoksa başa eklenir
export function monthOpts(val = "") {
  const d = new Date(), l = Array.from({ length: 12 }, (_, i) => { const x = new Date(d.getFullYear(), d.getMonth() + i, 15);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`; });
  if (val && !l.includes(val)) l.unshift(val);
  return `<option value="">Henüz belli değil</option>${opts(l.map(m => [m, new Date(m + "-15").toLocaleDateString("tr-TR", { month: "long", year: "numeric" })]), val)}`;
}
export const opts = (list, val = "") => list.map(([k, t]) => `<option value="${k}" ${k === val ? "selected" : ""}>${esc(t)}</option>`).join("");
const unitOptions = (val = "") => `<optgroup label="Ankara">${units().filter(u => u.il === "Ankara").map(u =>
  `<option ${u.key === val ? "selected" : ""}>${esc(u.key)}</option>`).join("")}</optgroup>
  <optgroup label="Diğer iller">${units().filter(u => u.il !== "Ankara").map(u =>
  `<option ${u.key === val ? "selected" : ""}>${esc(u.key)}</option>`).join("")}</optgroup>`;

const ext = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>`;
export const esepLink = (cls = "") => `<a class="esep ${cls}" href="${ESEP_URL}" target="_blank" rel="noopener">eTwinning ESEP'e git ${ext}<span class="sr"> (yeni sekmede açılır)</span></a>`;

// Üst menü: geniş ekranda satır, dar ekranda açılır menü
const LINKS = [["#anasayfa", "Ana sayfa"], ["#vitrin", "Projeler"], ["#basvuru", "Başvuru"], ["#araclar", "Araçlar"], ["#destek", "Destek"], ["#dogrulama", "ESEP rehberi"]];
export function topbar() {
  const h = location.hash || "#anasayfa", on = l => h === l || (l === "#basvuru" && h.startsWith("#basvuru"));
  const links = [...LINKS, ["#giris", loginText()]].map(([l, t]) => `<a href="${l}" ${on(l) ? `class="on" aria-current="page"` : ""}>${t}</a>`).join("") + esepLink("top");
  return `<header class="topbar">${brand()}<nav class="toplinks" aria-label="Ana menü">${links}</nav>
    <details class="mnav"><summary>Menü</summary><nav aria-label="Ana menü">${links}</nav></details></header>`;
}
export const publicFoot = () => `<footer class="foot"><div class="foot-in">
  <div class="foot-id"><img src="img/logo.jpg" alt="" width="48" height="48"><p><b>Destek Köprüsü</b><br>Ankara, Kırşehir ve Artvin eTwinning destek köprüleri için hazırlanmıştır.</p></div>
  <nav aria-label="Alt menü"><a href="#basvuru">Projeye katıl</a><a href="#basvuru-kurucu">Proje kur</a><a href="#durum">Başvuru durumu</a><a href="#destek">Sık sorulan sorular</a><a href="#kvkk">Kişisel veriler</a>${esepLink()}</nav>
  <p class="foot-mail"><b>İletişim</b><br><a href="mailto:etwinning.ankaramem@gmail.com">etwinning.ankaramem@gmail.com</a><br><a href="mailto:etwinningankara06@gmail.com">etwinningankara06@gmail.com</a></p></div></footer>`;

const howAndWhere = () => `<section aria-labelledby="nasilT"><h2 id="nasilT" class="sec-t">Nasıl çalışır</h2>
        <ol class="steps">
          <li><b>Öğretmen başvurur</b><span>Projeye katılmak ya da proje kurmak için formu doldurur.</span></li>
          <li><b>Temsilci sizi arar</b><span>Kademe, ilçe ve deneyiminize uygun projeyi önerir.</span></li>
          <li><b>Proje ESEP'te başlar</b><span>Kurucu sizi projeye ekler, TwinSpace açılır. Köprünüzdeki mentörler yanınızda olur.</span></li>
        </ol></section>
      <section aria-labelledby="kopruT"><h2 id="kopruT" class="sec-t">Destek köprüleri</h2>
        <h3 class="sub-t">Ankara'daki sekiz köprü</h3>
        ${bridgeGrid()}
        <h3 class="sub-t">Köprülerde yer alan diğer iller</h3>
        <ul class="cities">${OTHER_CITIES.map(c => `<li><b>${esc(c)}</b><span>İl temsilciliği, ortaokul ve lise</span></li>`).join("")}</ul></section>`;

export function publicShell(inner, extra = "", isHome = false) {
  const home = isHome;
  return `<div class="public">
    ${skip}<div class="hero-band">
    ${topbar()}
    <div class="public-grid ${home ? "home" : ""}">
      <section class="intro">
        ${crest}
        <h1>Proje kuran öğretmenle projeye katılmak isteyen öğretmeni buluşturuyoruz.</h1>
        <p class="lede">Ankara, Kırşehir ve Artvin'deki ortaokul ve lise eTwinning destek köprüleri için ortak çalışma alanı.
        Her temsilcilik, köprüdeki iki ilçeyle birlikte mentör ekibini burada kurar.</p>
        ${home ? "" : `<div class="cta">
          <a href="#basvuru" class="cta-card"><b>Bir projeye katılmak istiyorum</b><span>Size uygun bir proje kurucusuyla eşleşin</span></a>
          <a href="#basvuru-kurucu" class="cta-card gold"><b>Proje kurmak istiyorum</b><span>Projenize köprüden ortak öğretmen bulun</span></a>
        </div>`}
        ${home ? "" : `<p class="cta-esep">ESEP hesabınız yok ya da okulunuzu değiştirdiniz mi? <a href="#dogrulama">Hesap rehberi ve okul doğrulama</a></p>`}
      </section>
      <section class="panel" id="icerik" tabindex="-1">${inner}</section>
    </div></div>
    <div class="explain ${extra || home ? "" : "bos"}">
      ${extra}${home ? homeShowcase() + themeSection() + howAndWhere() : ""}
    </div>
    ${publicFoot()}
  </div>`;
}

// Açılış: önce öğretmen
export const viewHome = () => publicShell(`
    <h2>Öğretmen misiniz? Buradan başlayın</h2>
    <p class="hint">Hesap açmanız gerekmez. Size uygun olanı seçin.</p>
    <div class="start">
      <a href="#basvuru" class="start-card"><b>Bir projeye katılmak istiyorum</b><span>İlk projeniz de olabilir. Size uygun bir kurucuyla buluşturalım.</span></a>
      <a href="#basvuru-kurucu" class="start-card gold"><b>Proje kurmak istiyorum</b><span>Köprülerde kurucu öğretmen aranıyor. Ortaklarınızı birlikte bulalım.</span></a>
      <a href="#dogrulama" class="start-card line"><b>ESEP hesabı için yardım istiyorum</b><span>Kayıt, okul ekleme ve okul değişikliği adımları.</span></a>
    </div>
    <p class="aside">Başvurdunuz mu? <a href="#durum">Başvurunuzun durumunu görün</a></p>
    <p class="aside thin">İlçe ya da il temsilcisi misiniz? <a href="#giris">${loginText()}</a></p>`, "", true);

export function viewAuth(mode, msg = "") {
  if (mode === "forgot") return publicShell(`<h2>Şifrenizi yenileyin</h2><p class="hint">Hesabınızın e-posta adresini yazın, size bir bağlantı gönderelim.</p>
    ${msg ? `<p class="flash">${esc(msg)}</p>` : ""}
    <form id="authForm" class="stack" novalidate data-mode="forgot"><label>E-posta<input name="email" type="email" required autocomplete="email"></label>
      <button class="btn primary" type="submit">Bağlantı gönder</button></form><p class="aside"><button class="linklike" data-auth="login">Girişe dön</button></p>`);
  if (mode === "newpass") return publicShell(`<h2>Yeni şifrenizi belirleyin</h2>
    <form id="authForm" class="stack" novalidate data-mode="newpass"><label>Yeni şifre<input name="password" type="password" required minlength="8" autocomplete="new-password"><small>En az 8 karakter</small></label>
      <button class="btn primary" type="submit">Şifreyi kaydet</button></form>`);
  const signup = mode === "signup";
  return publicShell(`
    <div class="switch" role="tablist">
      <button role="tab" aria-selected="${!signup}" data-auth="login">Giriş yap</button>
      <button role="tab" aria-selected="${signup}" data-auth="signup">Hesap oluştur</button></div>
    <h2>${signup ? "Temsilci hesabı oluşturun" : "Tekrar hoş geldiniz"}</h2>
    <p class="hint">${signup ? "Hesabınız yönetici onayından sonra açılır. Öğretmen listelerini sadece onaylı temsilciler görür."
      : "Temsilci hesabınızla giriş yapın."}</p>
    ${msg ? `<p class="flash">${esc(msg)}</p>` : ""}
    <form id="authForm" class="stack" novalidate data-mode="${signup ? "signup" : "login"}">
      ${signup ? `<label>Adınız soyadınız<input name="ad" required minlength="3" autocomplete="name"></label>
      <label>Temsilciliğiniz<select name="birim" required>${unitOptions("Keçiören – Çamlıdere")}<optgroup label="İl koordinatörlüğü">${["Ankara", ...OTHER_CITIES].map(c => `<option>${c} İl Koordinatörlüğü</option>`).join("")}</optgroup></select></label>` : ""}
      <label>E-posta<input name="email" type="email" required autocomplete="email"></label>
      <label>Şifre<input name="password" type="password" required minlength="8" autocomplete="${signup ? "new-password" : "current-password"}">
        ${signup ? `<small>En az 8 karakter</small>` : ""}</label>
      <button class="btn primary" type="submit">${signup ? "Hesap oluştur" : "Giriş yap"}</button>
    </form>
    ${signup ? "" : `<p><button class="linklike" data-auth="forgot">Şifremi unuttum</button></p>`}
    <p class="aside">Öğretmen misiniz? Hesap açmanız gerekmez. <a href="#basvuru">Başvuru formunu doldurun.</a></p>`);
}

export function viewApply(done = false, founder = false, kod = "") {
  if (done) return publicShell(`<div class="done"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="M14 25l7 7 13-15"/></svg>
    <h2>Başvurunuz alındı</h2><p class="hint">İlçe temsilciniz başvurunuzu inceleyip sizinle iletişime geçecek. Bu arada ESEP hesabınızı hazırlayabilirsiniz.</p>
    ${kod ? `<div class="code-box"><span>Başvuru kodunuz</span><b>${esc(kod.slice(0, 4))}-${esc(kod.slice(4))}</b><button class="btn ghost sm" data-act="copycode">Kodu kopyala</button><small>Kodu saklayın. <a href="#durum">Başvurum ne durumda?</a> sayfasında bu kodla sonucu görürsünüz.</small></div>` : ""}
    <a class="btn primary" href="#dogrulama">ESEP hesap rehberi</a>
    <button class="btn ghost" data-nav="apply-again">Yeni başvuru yap</button></div>`);
  const id = decodeURIComponent(location.hash.split("#basvuru-proje-")[1] || ""), wanted = id ? (V.list || []).find(p => p.id === id) : null;
  return publicShell(`
    <h2>eTwinning projelerine katılın</h2>
    <p class="hint">Listelerde adınız yoksa bile başvurabilirsiniz. Bilgilerinizi Ankara, Kırşehir ve Artvin köprülerindeki onaylı temsilciler görür.</p>
    ${wanted ? `<p class="flash">Başvurduğunuz proje: ${esc(titleOf(wanted))} <a href="#basvuru">Değiştir</a></p>` : ""}
    <form id="applyForm" class="stack${founder ? " is-founder" : ""}" novalidate>${wanted ? `<input type="hidden" name="istenen" value="${esc(wanted.id)}">` : ""}
      <fieldset class="choice"><legend>Ne yapmak istiyorsunuz?</legend>
        <label><input type="radio" name="tur" value="katilimci" ${founder ? "" : "checked"}><span>Bir projeye katılmak</span></label>
        <label><input type="radio" name="tur" value="kurucu" ${founder ? "checked" : ""}><span>Proje kurmak</span></label></fieldset>
      <div class="two"><label>Adınız soyadınız<input name="ad" required minlength="3" autocomplete="name"></label>
      <label>Telefon<input name="tel" type="tel" required inputmode="tel" maxlength="14" placeholder="05xx xxx xx xx" autocomplete="tel"></label></div>
      <label>E-posta<input name="eposta" type="email" required maxlength="160" autocomplete="email">
        <small>ESEP hesabınız varsa oradaki adresi yazın.</small></label>
      <div class="two"><label>İl<input name="il" required value="Ankara" list="ilList" autocomplete="off"></label>
      <label>İlçe<input name="ilce" required list="ilceList"></label></div>
      <datalist id="ilList">${["Ankara", ...OTHER_CITIES].map(i => `<option>${i}</option>`).join("")}</datalist>
      <datalist id="ilceList">${units().flatMap(u => u.ilceler || []).map(i => `<option>${esc(i)}</option>`).join("")}</datalist>
      <label>Okulunuz<input name="okul" required minlength="3" maxlength="160"></label>
      <div class="two"><label>Kademe<select name="kademe"><option>Ortaokul</option><option ${wanted?.kademe === "Lise" ? "selected" : ""}>Lise</option></select></label>
      <label>Branşınız<input name="brans" required minlength="2" maxlength="80"></label></div>
      <label>Daha önce kaç eTwinning projesinde yer aldınız?<select name="deneyim">
        <option value="0">Hiç yer almadım</option><option>1</option><option>2</option><option>3</option><option value="4">4 ve daha fazla</option></select></label>
      <label>ESEP (eTwinning) üyeliğiniz<select name="esep" required><option value="">Seçin</option>${opts(ESEP_STATES)}</select>
        <small>Hesabınız yoksa başvurabilirsiniz. <a href="#dogrulama">Kayıt rehberi</a></small></label>
      <div class="founder-only stack">
        <label>Projenizin teması<select name="tema" data-founder-required><option value="">Bir alan seçin</option>
          ${THEMES.map(t => `<option value="${t.key}">${esc(t.ad)}</option>`).join("")}</select>
          <small>eTwinning 2026–2027 teması: ${THEME_TITLE}</small></label>
        <label>Projenizin konusu<textarea name="konu" rows="4" minlength="20" maxlength="1500" data-founder-required placeholder="Projenizi birkaç cümleyle anlatın"></textarea>
          <small class="count" data-count="konu">0 / 1500</small></label>
        <div class="two"><label>Daha önce proje kurdunuz mu?<select name="kurucu_once"><option value="">Hayır</option><option value="1">Evet</option></select></label>
        <label>Ortak durumu<select name="ortak_durum">${opts(PARTNER_STATES)}</select></label></div>
        <label>Yabancı ortağınızın ülkesi<input name="ortak" maxlength="120" placeholder="Henüz yoksa boş bırakın">
          <small>Kalite Etiketi için kurucu ortağınızın başka bir ülkeden olması gerekir.</small></label>
        <div class="two"><label>Öğrencilerin yaş grubu<select name="yas_grubu">${AGE_GROUPS.map(a => `<option>${a}</option>`).join("")}</select></label>
        <label>Proje dili<select name="proje_dili">${LANGS.map(a => `<option>${a}</option>`).join("")}</select></label></div>
        <div class="two"><label>Başlangıç ayı<select name="baslangic">${monthOpts()}</select></label>
        <label>Türkiye'den kaç okul arıyorsunuz?<select name="kontenjan">${[1, 2, 3, 4, 5].map(n => `<option ${n === 4 ? "selected" : ""}>${n}</option>`).join("")}</select>
          <small>Bir projede en fazla 6 okul olabilir.</small></label></div>
        <label class="consent"><input type="checkbox" name="vitrin" value="1"><span>Projem <a href="#vitrin" target="_blank">vitrinde</a> yayımlanabilir (isteğe bağlı). Konu, kademe, il ve ilçe görünür; adım, okulum ve telefonum görünmez.</span></label>
      </div>
      <label class="consent"><input type="checkbox" name="onay" required> <span><a href="#kvkk" target="_blank">Aydınlatma metnini</a> okudum. Bilgilerimin eTwinning destek köprüsü temsilcileriyle paylaşılmasını ve benimle iletişime geçilmesini kabul ediyorum.</span></label>
      <button class="btn primary" type="submit">Başvuruyu gönder</button>
    </form>`);
}

export function viewPending() {
  const p = D.profile || {};
  const rejected = p.rol === "reddedildi";
  return publicShell(`<div class="done wait">
    <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="M24 12v13l8 5"/></svg>
    <h2>${rejected ? "Hesabınız onaylanmadı" : "Hesabınız onay bekliyor"}</h2>
    <p class="hint">${rejected ? "Bir yanlışlık olduğunu düşünüyorsanız il koordinatörüyle iletişime geçin."
      : `${esc(p.ad || p.email || "")} olarak kaydoldunuz${p.birim ? ` (${esc(p.birim)})` : ""}. Yönetici hesabınızı onayladığında bu sayfayı yenileyin.`}</p>
    <div class="row"><button class="btn primary" data-nav="reload">Sayfayı yenile</button><button class="btn ghost" data-nav="logout">Çıkış yap</button></div></div>`);
}

import { esc, units, D } from "./store.js";
import { renderMap, renderMapList } from "./map.js";

export const skip = `<a class="skip" href="#icerik" data-skip>İçeriğe geç</a>`;
export const brand = () => `<a class="brand" href="#" data-nav="home" aria-label="Köprü ana sayfa">
  <svg viewBox="0 0 40 24" aria-hidden="true"><path d="M4 20 Q20 -4 36 20" /><circle cx="4" cy="20" r="3.5"/><circle cx="36" cy="20" r="3.5"/></svg>
  <span>Köprü</span></a>`;

const unitOptions = (val = "") => `<optgroup label="Ankara">${units().filter(u => u.il === "Ankara").map(u =>
  `<option ${u.key === val ? "selected" : ""}>${esc(u.key)}</option>`).join("")}</optgroup>
  <optgroup label="Diğer iller">${units().filter(u => u.il !== "Ankara").map(u =>
  `<option ${u.key === val ? "selected" : ""}>${esc(u.key)}</option>`).join("")}</optgroup>`;

function publicShell(inner) {
  return `<div class="public night">
    ${skip}<header class="topbar">${brand()}<nav class="toplinks">
      <a href="#basvuru" class="${location.hash === "#basvuru" ? "on" : ""}">Öğretmen başvurusu</a>
      <a href="#" class="${location.hash === "#basvuru" ? "" : "on"}">Temsilci girişi</a></nav></header>
    <div class="public-grid">
      <section class="intro">
        <h1>Proje kuranla projeye katılmak isteyen öğretmen, aynı hatta buluşsun.</h1>
        <p class="lede">Ankara'daki ortaokul ve lise eTwinning destek köprüleri için ortak çalışma alanı.
        Her temsilcilik, köprüdeki iki ilçeyle birlikte mentör ekibini burada kurar.</p>
        <div class="map-wrap">${renderMap({ selected: null, counts: false, interactive: false, trains: "all" })}${renderMapList({ selected: null, counts: false, interactive: false })}</div>
        <ol class="steps">
          <li><b>Öğretmen başvurur</b><span>Projeye katılmak ya da proje kurmak için formu doldurur.</span></li>
          <li><b>Temsilci eşleştirir</b><span>Köprüdeki kurucularla deneyim ve ilçeye göre buluşturur.</span></li>
          <li><b>Mentör ekibi toplanır</b><span>Üç ilçe ortak saati oylar, toplantı takvime düşer.</span></li>
        </ol>
      </section>
      <section class="panel" id="icerik" tabindex="-1">${inner}</section>
    </div></div>`;
}

export function viewAuth(mode, msg = "") {
  const signup = mode === "signup";
  return publicShell(`
    <div class="switch" role="tablist">
      <button role="tab" aria-selected="${!signup}" data-auth="login">Giriş yap</button>
      <button role="tab" aria-selected="${signup}" data-auth="signup">Hesap oluştur</button></div>
    <h2>${signup ? "Temsilci hesabı oluşturun" : "Tekrar hoş geldiniz"}</h2>
    <p class="hint">${signup ? "Hesabınız yönetici onayından sonra açılır. Öğretmen listelerini sadece onaylı temsilciler görür."
      : "Temsilci hesabınızla giriş yapın."}</p>
    ${msg ? `<p class="flash">${esc(msg)}</p>` : ""}
    <form id="authForm" class="stack" data-mode="${signup ? "signup" : "login"}">
      ${signup ? `<label>Adınız soyadınız<input name="ad" required minlength="3" autocomplete="name"></label>
      <label>Temsilciliğiniz<select name="birim" required>${unitOptions("Keçiören – Çamlıdere")}</select></label>` : ""}
      <label>E-posta<input name="email" type="email" required autocomplete="email"></label>
      <label>Şifre<input name="password" type="password" required minlength="8" autocomplete="${signup ? "new-password" : "current-password"}">
        ${signup ? `<small>En az 8 karakter</small>` : ""}</label>
      <button class="btn primary" type="submit">${signup ? "Hesap oluştur" : "Giriş yap"}</button>
    </form>
    <p class="aside">Öğretmen misiniz? Hesap açmanız gerekmez. <a href="#basvuru">Başvuru formunu doldurun.</a></p>`);
}

export function viewApply(done = false) {
  if (done) return publicShell(`<div class="done"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="M14 25l7 7 13-15"/></svg>
    <h2>Başvurunuz alındı</h2><p class="hint">İlçe temsilciniz başvurunuzu inceleyip sizinle iletişime geçecek.</p>
    <button class="btn ghost" data-nav="apply-again">Yeni başvuru yap</button></div>`);
  return publicShell(`
    <h2>eTwinning projelerine katılın</h2>
    <p class="hint">Listelerde adınız yoksa bile başvurabilirsiniz. Bilgileriniz sadece ilçe temsilcileriyle paylaşılır.</p>
    <form id="applyForm" class="stack">
      <fieldset class="choice"><legend>Ne yapmak istiyorsunuz?</legend>
        <label><input type="radio" name="tur" value="katilimci" checked><span>Bir projeye katılmak</span></label>
        <label><input type="radio" name="tur" value="kurucu"><span>Proje kurmak</span></label></fieldset>
      <div class="two"><label>Adınız soyadınız<input name="ad" required minlength="3" autocomplete="name"></label>
      <label>Telefon<input name="tel" required inputmode="tel" pattern="[0-9 ]{10,14}" placeholder="05xx xxx xx xx" autocomplete="tel"></label></div>
      <div class="two"><label>İl<input name="il" required value="Ankara"></label>
      <label>İlçe<input name="ilce" required list="ilceList"></label></div>
      <datalist id="ilceList">${units().flatMap(u => u.ilceler || []).map(i => `<option>${esc(i)}</option>`).join("")}</datalist>
      <label>Okulunuz<input name="okul" required></label>
      <div class="two"><label>Kademe<select name="kademe"><option>Ortaokul</option><option>Lise</option></select></label>
      <label>Branşınız<input name="brans" required></label></div>
      <label>Daha önce kaç eTwinning projesinde yer aldınız?<select name="deneyim">
        <option value="0">Hiç yer almadım</option><option>1</option><option>2</option><option>3</option><option value="4">4 ve daha fazla</option></select></label>
      <div class="founder-only stack">
        <label>Projenizin konusu<textarea name="konu" rows="4" maxlength="1500" placeholder="Projenizi birkaç cümleyle anlatın"></textarea></label>
        <div class="two"><label>Daha önce proje kurdunuz mu?<select name="kurucu_once"><option value="">Hayır</option><option value="1">Evet</option></select></label>
        <label>Yabancı ortağınız var mı?<input name="ortak" placeholder="Hayır ya da ülke adı"></label></div>
      </div>
      <label class="consent"><input type="checkbox" required> Bilgilerimin eTwinning destek köprüsü temsilcileriyle paylaşılmasını kabul ediyorum.</label>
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

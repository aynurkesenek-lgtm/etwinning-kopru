// ESEP hesap rehberi ve okul doğrulama formu
import { esc, units } from "./store.js";
import { OTHER_CITIES } from "./config.js";
import { publicShell, esepLink, ESEP_URL } from "./views-public.js";

// Ankara il koordinatörlüğü adresleri; diğer iller kendi koordinatörlüğüne gönderir
export const VERIFY_TO = ["etwinning.ankaramem@gmail.com", "etwinningankara06@gmail.com"];
const toFor = il => il.trim().toLocaleLowerCase("tr") === "ankara" ? VERIFY_TO : [];

const GUIDE = [
  ["EU Login hesabı açın", [`<a href="${ESEP_URL}" target="_blank" rel="noopener">school-education.ec.europa.eu</a> adresine girin.`,
    "<b>Create account</b> ile hesap oluşturun; hesabınız varsa giriş yapın.", "E-postanıza gelen bağlantıyla şifrenizi belirleyin."]],
  ["ESEP'e girin, hesap türünü seçin", ["E-posta adresiniz ve şifrenizle giriş yapın.",
    "Öğretmen ya da okul yöneticisiyseniz eTwinning hesap türünü seçin."]],
  ["eTwinning üyeliğini tamamlayın", ["Okuldaki rolünüzü seçin.", "İl ve okul adıyla ya da okul ID'siyle arayın.",
    "Doğru okulu seçin.", "<b>I want to join eTwinning</b> kutusunu işaretleyip başvurunuzu tamamlayın."]],
  ["Okulunuz listede yoksa", ["Önce okulunuzun ESEP'te kaydı ve ID'si olup olmadığını kontrol edin.",
    "Kayıt yoksa yeni okul kaydı adımlarını izleyin; aynı okulu ikinci kez kaydetmeyin."]],
];

export const verifyGuide = () => `<section class="guide" aria-labelledby="esepT">
  <div class="guide-head"><div><h2 id="esepT">ESEP hesabı oluşturma</h2>
    <p class="hint">Öğretmenler için adım adım kayıt rehberi. Hesabınız açıldıktan sonra okul doğrulama formunu doldurun.</p></div>
    ${esepLink("btn primary")}</div>
  <ol class="guide-steps">${GUIDE.map(([t, items]) => `<li><h3>${t}</h3><ol>${items.map(i => `<li>${i}</li>`).join("")}</ol></li>`).join("")}</ol>
  <p class="guide-last"><b>Son kontrol:</b> Profilinizi, okul bilgilerinizi ve eTwinning üyelik durumunuzu gözden geçirin.</p>
</section>`;

export function mailText(f) {
  const rows = [["İl", f.il], ["İlçe", f.ilce], ["Okul adı", f.okul], ["Okul ID", f.okulid || "-"],
    ["Öğretmenin adı soyadı", f.ad], ["ESEP platformuna kayıtlı e-posta adresi", f.email],
    ["Doğrulanacak okul", f.dogrulanacak], ["Açıklama", [f.durum, f.aciklama].filter(Boolean).join(". ") || "-"]];
  return { il: f.il.trim(), to: toFor(f.il), subject: `ESEP okul doğrulama - ${f.ad.trim()} - ${f.okul.trim()}`,
    body: `Merhaba,\n\nESEP hesabım için okul doğrulaması rica ediyorum.\n\n${rows.map(([k, v], i) => `${i + 1}. ${k}: ${String(v).trim()}`).join("\n")}\n\nTeşekkürler.` };
}
export const mailHref = m => `mailto:${m.to.join(",")}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`;

export function viewVerify(mail = null) {
  if (mail) return publicShell(`<div class="done"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="M14 25l7 7 13-15"/></svg>
    <h2>E-postanız hazır</h2>
    ${mail.to.length ? `<p class="hint">E-posta uygulamanız açıldı. <b>ESEP'e kayıtlı adresinizden</b> gönderdiğinizden emin olun. Uygulama açılmadıysa aşağıdaki metni kopyalayıp bu adreslere kendiniz gönderin:</p>
    <p class="mail-to">${mail.to.map(a => `<a href="mailto:${a}">${a}</a>`).join("")}</p>`
    : `<p class="hint">E-posta uygulamanız alıcısız açıldı. Bu metni <b>ESEP'e kayıtlı adresinizden</b> ${esc(mail.il)} il eTwinning koordinatörlüğünün e-posta adresine gönderin. Adresi il temsilcinizden öğrenebilirsiniz.</p>`}
    <textarea class="mail-body" rows="10" readonly aria-label="E-posta metni">${esc(mail.body)}</textarea>
    <div class="row"><a class="btn primary" href="${esc(mailHref(mail))}">E-postayı yeniden aç</a>
      <button class="btn ghost" data-act="copymail">Metni kopyala</button>
      <button class="btn ghost" data-nav="verify-again">Formu yeniden doldur</button></div></div>`, verifyGuide());
  return publicShell(`
    <h2>ESEP hesap ve okul doğrulama</h2>
    <p class="hint">ESEP'e yeni kayıt olan ya da okulunu değiştiren öğretmenler için. Form, il koordinatörlüğüne gidecek e-postayı sizin için hazırlar; siz ESEP'e kayıtlı adresinizden gönderirsiniz. Ankara'da e-posta il koordinatörlüğünün iki adresine gider; Kırşehir ve Artvin'de kendi il koordinatörlüğünüze gönderirsiniz.</p>
    <form id="verifyForm" class="stack" novalidate>
      <fieldset class="choice"><legend>Durumunuz</legend>
        <label><input type="radio" name="durum" value="ESEP'e yeni kayıt oldum" checked><span>ESEP'e yeni kayıt oldum</span></label>
        <label><input type="radio" name="durum" value="Okulumu değiştirdim"><span>Okulumu değiştirdim</span></label></fieldset>
      <div class="two"><label>İl<select name="il" required>${["Ankara", ...OTHER_CITIES].map(i => `<option>${i}</option>`).join("")}</select></label>
      <label>İlçe<input name="ilce" required list="ilceList" autocomplete="off"></label></div>
      <datalist id="ilceList">${units().filter(u => u.il === "Ankara").flatMap(u => u.ilceler || []).map(i => `<option>${esc(i)}</option>`).join("")}</datalist>
      <label>Okul adı<input name="okul" required maxlength="160"></label>
      <label>Okul ID<input name="okulid" inputmode="numeric" maxlength="20" autocomplete="off">
        <small>Okulunuzun ESEP'teki kimlik numarası. Bilmiyorsanız boş bırakın.</small></label>
      <label>Adınız soyadınız<input name="ad" required autocomplete="name"></label>
      <label>ESEP'e kayıtlı e-posta adresiniz<input name="email" type="email" required autocomplete="email">
        <small>E-postayı bu adresten göndermelisiniz.</small></label>
      <label>Doğrulanacak okul<input name="dogrulanacak" required maxlength="160">
        <small>Yeni kayıtta okulunuz; okul değişikliğinde yeni okulunuz.</small></label>
      <label>Açıklama<textarea name="aciklama" rows="3" maxlength="500" placeholder="Eklemek istediğiniz bir not varsa yazın"></textarea></label>
      <button class="btn primary" type="submit">E-postayı hazırla</button>
    </form>
    <p class="aside">Bilgiler bu sitede saklanmaz; e-posta sizin uygulamanızdan gider.</p>`, verifyGuide());
}

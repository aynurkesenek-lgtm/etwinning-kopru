// Herkese açık destek sayfası (takvim, sık sorulanlar, proje planı şablonu) ve kişisel veriler sayfası
import { esc } from "./store.js";
import { skip, brand, loginText, esepLink, publicFoot } from "./views-public.js";
import { safety, posterTips, logoTips } from "./views-rehber.js";
import { MAX_SCHOOLS, MAX_TEACHERS, VERIFY_TO } from "./config.js";

export const E = { list: null }; // herkese açık etkinlikler; null = yükleniyor

export const page = (title, lede, body) => `<div class="public">${skip}
  <div class="hero-band slim"><header class="topbar">${brand()}<nav class="toplinks" aria-label="Sayfalar">
    <a href="#vitrin" class="${location.hash === "#vitrin" ? "on" : ""}">Projeler</a><a href="#basvuru">Başvuru</a><a href="#araclar" class="${location.hash === "#araclar" ? "on" : ""}">Araçlar</a>
    <a href="#destek" class="${location.hash === "#destek" ? "on" : ""}">Destek</a><a href="#dogrulama">ESEP</a><a href="#giris">${loginText()}</a>${esepLink("top")}</nav></header>
    <div class="slim-head"><h1>${title}</h1><p>${lede}</p></div></div>
  <div class="explain" id="icerik" tabindex="-1">${body}</div>${publicFoot()}</div>`;

const when = iso => new Date(iso).toLocaleString("tr-TR", { day: "numeric", month: "long", weekday: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
export const upcoming = list => list.filter(e => new Date(e.baslar).getTime() > Date.now() - 2 * 36e5);
export const eventCard = (e, extra = "") => `<li class="event"><div class="ev-date">${esc(when(e.baslar))}</div>
  <div><b>${esc(e.baslik)}</b>${e.aciklama ? `<p>${esc(e.aciklama)}</p>` : ""}${e.yer ? `<p class="muted">Yer: ${esc(e.yer)}</p>` : ""}</div>
  <div class="row">${/^https:\/\//.test(e.baglanti || "") ? `<a class="btn ghost sm" href="${esc(e.baglanti)}" target="_blank" rel="noopener">Bağlantıyı aç</a>` : ""}${extra}</div></li>`;

function calendar() {
  if (E.list === null) return `<p class="muted">Takvim yükleniyor…</p>`;
  const l = upcoming(E.list);
  return l.length ? `<ul class="events">${l.map(e => eventCard(e)).join("")}</ul>`
    : `<p class="muted">Şu an duyurulmuş bir eğitim yok. Yeni eğitimler burada yayımlanır.</p>`;
}

const FAQ = [
  ["Daha önce hiç eTwinning projesi yapmadım, başvurabilir miyim?", "Evet. Temsilciniz sizi deneyimli bir kurucuyla buluşturur; köprünüzdeki mentörler süreç boyunca destek olur."],
  ["Başvurmak için ESEP hesabı şart mı?", `Başvuru için değil, projeye eklenmek için şart. <a href="#dogrulama">Kayıt rehberini</a> izleyip okul onayınızı isteyin.`],
  ["Bir projede kaç okul olabilir?", `1 Haziran 2026'dan sonra kurulan projelerde en fazla ${MAX_SCHOOLS} okul, okul başına en fazla ${MAX_TEACHERS} öğretmen yer alabilir.`],
  ["Yabancı ortak bulmak zorunda mıyım?", "Türkiye içindeki okullarla ulusal proje kurabilirsiniz. Kalite Etiketi almak istiyorsanız kurucu ortağınız başka bir ülkeden olmalı. Kurucu ortak sonradan değiştirilemez."],
  ["Proje onayı ne kadar sürer?", "Kurucu ortağınız daveti kabul ettikten sonra ulusal destek kuruluşlarının onayı genellikle yaklaşık bir hafta sürer. Ardından TwinSpace açılır."],
  ["Öğrenci fotoğrafı paylaşabilir miyim?", "Veli izni olmadan paylaşmayın. İzin olsa bile herkese açık sayfalarda öğrencilerin tanınmayacağı kareler seçin, soyadı yazmayın."],
  ["Başvurumu geri çekebilir ya da bilgilerimi sildirebilir miyim?", `Evet. <a href="#kvkk">Kişisel veriler sayfasındaki</a> kısa formu doldurun.`],
];

export const PLAN = `eTwinning PROJE PLANI

1. KÜNYE
Proje adı:
Kurucu ve okulu:
Kurucu ortak, ülkesi ve okulu:
Yaş grubu ve öğrenci sayısı:
Dersler ve öğrenme çıktıları:
Proje dili:
Başlangıç ve bitiş:

2. AMAÇ VE HEDEFLER
Projenin amacı (tek cümle):
Hedef 1:
Hedef 2:
Hedef 3:

3. AYLIK ÇALIŞMA TAKVİMİ
Ay | Etkinlik | Karma takım çalışması | Sorumlu okul | Ortak ürün | Kanıt
1. ay | Tanışma, e-güvenlik kuralları | | | |
2. ay | | | | |
3. ay | | | | |
4. ay | Değerlendirme ve yaygınlaştırma | | | |

4. KALİTE ETİKETİ İÇİN KONTROL
[ ] Ortak okulların öğrencileri aynı ürünü birlikte üretiyor
[ ] Etkinlikler ders programıyla bağlantılı
[ ] Teknoloji iş birliği için kullanılıyor
[ ] Veli izinleri alındı, e-güvenlik ve telif kuralları konuşuldu
[ ] Ön ve son değerlendirme planlandı
[ ] Sonuçlar okulda ve çevrede paylaşılacak
`;

export const viewSupport = () => page("Destek", "Eğitim takvimi, e-güvenlik kuralları, logo ve afiş rehberi, sık sorulan sorular ve proje planı şablonu.", `
  <nav class="jump" aria-label="Bu sayfada">${[["takT", "Takvim"], ["eguvenlik", "E-güvenlik"], ["logo", "Logo rehberi"], ["afis", "Afiş rehberi"], ["sssT", "Sorular"], ["sabT", "Plan şablonu"]].map(([k, t]) => `<button type="button" data-jump="${k}">${t}</button>`).join("")}</nav>
  <section aria-labelledby="takT"><h2 id="takT" class="sec-t">Eğitim takvimi</h2>${calendar()}</section>
  ${safety()}${logoTips()}${posterTips()}
  <section aria-labelledby="sssT"><h2 id="sssT" class="sec-t">Sık sorulan sorular</h2>
    <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
  <section aria-labelledby="sabT"><h2 id="sabT" class="sec-t">Proje planı şablonu</h2>
    <p class="hint">Metni kopyalayıp bir belgeye yapıştırın ve ortaklarınızla birlikte doldurun.</p>
    <pre class="plan" tabindex="0" aria-label="Proje planı şablonu">${esc(PLAN)}</pre>
    <div class="row"><button class="btn primary" data-act="copyplan">Şablonu kopyala</button><button class="btn ghost" data-act="saveplan">Dosya olarak indir</button></div></section>`);

const mails = VERIFY_TO.map(a => `<a href="mailto:${a}">${a}</a>`).join(" ve ");
export const viewKvkk = (sent = false) => page("Kişisel verileriniz", "Başvuruda verdiğiniz bilgileri neden aldığımız, kimlerin gördüğü ve haklarınız.", `
  <section class="prose">
    <h2>Aydınlatma metni</h2>
    <p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (KVKK) 10. maddesi kapsamında, Destek Köprüsü sitesine başvuran öğretmenleri bilgilendirmek için hazırlanmıştır.</p>
    <h3>İletişim</h3><p>Sorularınız için eTwinning Ankara il koordinatörlüğüne ${mails} adreslerinden ulaşabilirsiniz.</p>
    <h3>Hangi bilgileri alıyoruz?</h3><p>Ad soyad, telefon, e-posta, il, ilçe, okul, kademe, branş, eTwinning deneyimi, ESEP üyelik durumu ve proje kuracaksanız proje bilgileri. Öğrenci bilgisi istemiyoruz; lütfen yazmayın.</p>
    <h3>Neden alıyoruz?</h3><p>Proje kuran öğretmenlerle projeye katılmak isteyenleri buluşturmak, sizinle iletişime geçmek ve mentör desteğini planlamak için. Bilgiler formu kendi isteğinizle doldurmanız ve onay vermenizle elektronik ortamda toplanır.</p>
    <h3>Kimler görür?</h3><p>Ankara, Kırşehir ve Artvin köprülerinde görevli, hesabı onaylanmış temsilciler ve site yöneticisi. Eşleştirildiğinizde adınız ve okulunuz proje kurucusuyla da paylaşılabilir. Kişisel bilgileriniz sitede herkese açık yayımlanmaz. Proje kuruyorsanız ve izin verirseniz projenizin konusu, kademesi, ili ve ilçesi vitrinde adınız ve okulunuz olmadan görünür; izninizi istediğiniz zaman geri alabilirsiniz.</p>
    <h3>Nerede tutulur?</h3><p>Bilgiler, Supabase hizmetinin Almanya'daki (Frankfurt) sunucularında saklanır; yani yurt dışında tutulur.</p>
    <h3>Ne kadar saklanır?</h3><p>Kayıtlar her eğitim öğretim yılının sonunda gözden geçirilir, artık gerekmeyenler silinir. Daha önce silinmesini istediğinizde aşağıdaki formu kullanabilirsiniz.</p>
    <h3>Haklarınız</h3><p>KVKK'nın 11. maddesine göre verilerinizin işlenip işlenmediğini öğrenebilir, bilgi isteyebilir, düzeltilmesini ya da silinmesini talep edebilir ve onayınızı geri çekebilirsiniz.</p>
  </section>
  <section class="kvkk-form panel" aria-labelledby="talT">${sent ? `<h2 id="talT">Talebiniz alındı</h2><p class="hint">Site yöneticisi talebinizi inceleyip sizinle iletişime geçecek.</p>` : `
    <h2 id="talT">Silme, düzeltme ya da bilgi talebi</h2>
    <form id="kvkkForm" class="stack" novalidate>
      <label>Talebiniz<select name="tur"><option value="silme">Bilgilerimin silinmesini istiyorum</option><option value="duzeltme">Bilgilerimi düzeltmek istiyorum</option><option value="bilgi">Hangi bilgilerimin tutulduğunu öğrenmek istiyorum</option></select></label>
      <div class="two"><label>Adınız soyadınız<input name="ad" required autocomplete="name"></label>
      <label>Başvurudaki telefonunuz<input name="tel" type="tel" required inputmode="tel" maxlength="14" placeholder="05xx xxx xx xx" autocomplete="tel"></label></div>
      <label>Açıklama<textarea name="aciklama" rows="3" maxlength="600"></textarea></label>
      <button class="btn primary" type="submit">Talebi gönder</button></form>`}</section>`);

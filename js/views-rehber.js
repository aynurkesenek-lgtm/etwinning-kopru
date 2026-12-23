// Destek sayfasındaki iki rehber: e-güvenlik kuralları ve afiş tasarım ipuçları
const RULES = [
  ["Kişisel bilgini paylaşma", "Soyadın, adresin, telefonun ve okul numaran sende kalsın."],
  ["Şifreni kimseye verme", "En yakın arkadaşına bile. Unutursan öğretmenine söyle."],
  ["Fotoğraftan önce izin iste", "Başkasının fotoğrafını izinsiz çekme, paylaşma."],
  ["Nazik yaz", "Yüz yüze söylemeyeceğin bir şeyi ekrana da yazma."],
  ["Farklılıklara saygı göster", "Ortaklarımızın dili, kültürü ve bayramları farklı olabilir."],
  ["Kaynağını belirt", "Görselin, müziğin ve metnin kime ait olduğunu yaz."],
  ["Yapay zekâ kullandıysan söyle", "Kişisel bilgi yazma, verdiği bilgiyi kontrol et."],
  ["Rahatsız olursan anlat", "Yanıt verme, ekran görüntüsü al, öğretmenine ya da ailene söyle."],
];
const TEACHER = ["Veli izin formlarını proje başlamadan toplayın, okulda saklayın.", "Öğrencileri TwinSpace'e takma ad ya da yalnızca ilk adla ekleyin.",
  "Herkese açık sayfalarda yüzü tanınan öğrenci fotoğrafı kullanmayın; uzaktan, arkadan ya da ürün odaklı çekin.", "Web aracının yaş sınırını ve üyelik isteyip istemediğini önceden kontrol edin.",
  "Netiket kurallarını ortak okulların öğrencileriyle birlikte yazın ve TwinSpace'te yayımlayın.", "Sorun olduğunda kime başvurulacağını öğrencilere baştan söyleyin."];

export const safety = () => `<section id="eguvenlik" class="msec" aria-labelledby="eguT"><div class="guide-head"><div><h2 id="eguT" class="sec-t">E-güvenlik kuralları</h2>
    <p class="hint">Öğrencilerle birlikte okuyun, sınıfa asın. Ortak okullarla kendi kurallarınızı da ekleyebilirsiniz.</p></div>
    <button class="btn primary" data-act="print" data-what="kurallar">Afiş olarak yazdır</button></div>
  <div class="rules-poster" data-print="kurallar"><p class="rp-title">İnternette güvendeyiz</p><ol>${RULES.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join("")}</ol><p class="rp-foot">eTwinning Destek Köprüsü</p></div>
  <h3 class="g-sub">Öğretmenler için kontrol listesi</h3><ul class="checks">${TEACHER.map(t => `<li>${t}</li>`).join("")}</ul></section>`;

// Her ipucu: küçük bir yanlış ve doğru afiş çizimi
const p = body => `<svg viewBox="0 0 90 120" aria-hidden="true"><rect width="90" height="120" rx="4" fill="#fff"/>${body}</svg>`;
const r = (x, y, w, h, c = "#9AA7BF") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${c}"/>`;
const N = "#16306E", G = "#F5B400";
const TIPS = [
  ["Tek mesaj seçin", "Üç metreden okunan tek bir başlık olsun. Ayrıntıyı alta küçük yazın.",
    p([10, 24, 38, 52, 66, 80, 94].map((y, i) => r(10, y, i % 2 ? 62 : 70, 8, N)).join("")), p(r(10, 14, 70, 14, N) + r(10, 32, 48, 14, N) + r(10, 60, 40, 4) + r(10, 68, 46, 4) + r(10, 98, 30, 10, G))],
  ["Kontrastı yüksek tutun", "Koyu zemine açık, açık zemine koyu yazı. Fotoğraf üstüne yazarken altına düz renk koyun.",
    p(r(0, 0, 90, 120, "#F7DF9A") + r(12, 40, 66, 12, "#FFF3CC") + r(12, 58, 50, 8, "#FFF3CC")), p(r(0, 0, 90, 120, N) + r(12, 40, 66, 12, "#fff") + r(12, 58, 50, 8, G))],
  ["Boşluk bırakın", "Kenarlardan pay verin, her yeri doldurmayın. Boşluk göze nereye bakacağını söyler.",
    p(r(2, 2, 42, 36, G) + r(46, 2, 42, 36, N) + r(2, 40, 86, 14) + r(2, 56, 42, 40, N) + r(46, 56, 42, 40, G) + r(2, 98, 86, 20)), p(r(14, 16, 50, 10, N) + r(14, 36, 62, 44, G) + r(14, 90, 40, 5))],
  ["Tek hizaya bağlayın", "Başlık, metin ve görsel aynı çizgiden başlasın.",
    p(r(26, 14, 50, 10, N) + r(8, 32, 40, 6) + r(38, 46, 44, 30, G) + r(16, 84, 36, 6) + r(46, 98, 34, 8, N)), p(r(12, 14, 50, 10, N) + r(12, 32, 40, 6) + r(12, 46, 66, 30, G) + r(12, 84, 36, 6) + r(12, 98, 34, 8, N))],
  ["En çok iki yazı tipi, üç renk", "Biri başlık, biri metin için. Renkleri projenizin logosundan alın.",
    p(r(10, 14, 60, 9, "#D33") + r(10, 28, 46, 9, "#2A9D5C") + r(10, 42, 64, 9, "#8E44AD") + r(10, 56, 40, 9, G) + r(10, 70, 58, 9, "#1AA7C9") + r(10, 84, 50, 9, "#E67E22")), p(r(10, 14, 60, 12, N) + r(10, 32, 44, 12, N) + r(10, 56, 64, 5) + r(10, 65, 56, 5) + r(10, 92, 32, 12, G))],
  ["Bir güçlü görsel yeter", "Beş küçük resim yerine tek büyük resim. Kendi çiziminiz ya da serbest lisanslı görsel kullanın.",
    p([[8, 10], [48, 10], [8, 44], [48, 44], [28, 78]].map(([x, y], i) => r(x, y, 34, 28, i % 2 ? N : G)).join("")), p(r(0, 0, 90, 72, G) + `<circle cx="45" cy="38" r="20" fill="${N}"/>` + r(12, 84, 58, 10, N) + r(12, 100, 38, 5))],
];
const LAST = ["Başlık üç metreden okunuyor", "Görsellerin kaynağı ve lisansı belli", "Yapay zekâ ile üretilen görsel belirtildi",
  "Öğrenci soyadı yazmıyor", "QR kod telefonda denendi", "Yazım ve çeviri başka biri tarafından okundu"];

// Dört adımlı rehberler: afiş ve logo
const ic = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const STEPS = [
  ["Boyut ve net mesaj", '<path d="M3 16L16 3l5 5L8 21z"/><path d="M7 12l2 2M10 9l3 3M13 6l2 2"/>',
    ["Dijital: 1080 × 1350 px", "Baskı: A4 ya da A3, 300 DPI", "Proje adı ve konusu 3 saniyede anlaşılsın", "Az metin, bol boşluk"]],
  ["Logo yerleşimi", '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 6l1.2 2.5 2.8.3-2 1.9.5 2.7L12 12l-2.5 1.4.5-2.7-2-1.9 2.8-.3zM7 17.5h2M11 17.5h2M15 17.5h2"/>',
    ["Proje logosu ana odakta olsun", "Kurumsal logolar alt şeritte, hizalı ve dengeli dursun", "Logoları esnetmeyin, kesmeyin, rengini değiştirmeyin"]],
  ["Güvenli görseller", '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    ["Kendi görselinizi ya da kullanım izni olanı seçin", "Öğrenci izinlerini kontrol edin, yüzleri tanınmaz hâle getirin", "3 renk, en fazla 2 okunaklı yazı tipi"]],
  ["Son kontrol", '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M8.5 11l1 1 2-2M8.5 16l1 1 2-2M14 11h2.5M14 16h2.5"/>',
    ["Proje adı, yılı, yaş grubu ve amacı", "Ortak ülkeler ve proje dili", "Dijital için PNG, baskı için PDF", "Varsa TwinSpace ya da blog QR kodu"]],
];
const LOGO_STEPS = [
  ["Özgün kimlik", '<path d="M9 17.5h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.2.9 2v.6h5.2v-.6c0-.8.3-1.5.9-2A6 6 0 0 0 12 3z"/>',
    ["Projenin temasını yansıtan özgün bir sembol tasarlayın", "eTwinning, MEB, okul armaları ve AB bayrağını proje logosuna katmayın"]],
  ["Küçük boyutta netlik", '<rect x="3" y="3" width="18" height="18" rx="3" stroke-dasharray="3 2.5"/><rect x="6" y="12" width="6" height="6" rx="1"/><path d="M13 11l5-5M14 6h4v4"/>',
    ["Kare (1:1) ya da daire biçimini seçin", "TwinSpace profil boyutunda da okunsun", "Fotoğraf kolajı yerine sade vektör ve simge kullanın"]],
  ["Sadelik", '<path d="M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/>',
    ["En fazla 3 renk ve 2 okunaklı yazı tipi", "Yeterli boşluk bırakın", "Proje adı ya da kısaltması yeterli"]],
  ["Doğru dosya", '<path d="M12 3v11M7.5 10l4.5 4.5L16.5 10M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
    ["Uzun cümle, okul ya da şehir adı yazmayın", "Şeffaf arka planlı PNG olarak indirin", "Koyu ve açık zeminde deneyin, beyaz kutu görünmesin"]],
];
const steps = (key, title, sub, list) => `<div class="steps-poster" data-print="${key}"><p class="sp-title">${title} <span>tasarım rehberi</span></p><p class="sp-sub">${sub}</p>
  <ol>${list.map(([t, d, l], i) => `<li><div class="sp-head"><b>${i + 1}</b><h3>${t}</h3>${ic(d)}</div><ul>${l.map(x => `<li>${x}</li>`).join("")}</ul></li>`).join("")}</ol>
  <p class="sp-src">eTwinning Ankara</p></div>`;

export const posterTips = () => `<section id="afis" class="msec" aria-labelledby="afiT"><div class="guide-head"><div><h2 id="afiT" class="sec-t">Afiş ve poster tasarım ipuçları</h2>
  <p class="hint">Canva, Adobe Express ya da kâğıt kalem: hangi araçla yaparsanız yapın önce bu dört adımı izleyin.</p></div>
  <button class="btn primary" data-act="print" data-what="afis">Rehberi yazdır</button></div>
  ${steps("afis", "eTwinning proje afişi", "Dört adımda etkili, güvenli ve kurumsal tasarım", STEPS)}
  <h3 class="g-sub">Örneklerle altı tasarım kuralı</h3>
  <ul class="tips">${TIPS.map(([t, d, bad, good]) => `<li><div class="t-pair"><figure class="no">${bad}<figcaption>Kaçının</figcaption></figure><figure class="yes">${good}<figcaption>Böyle yapın</figcaption></figure></div><h3>${t}</h3><p>${d}</p></li>`).join("")}</ul>
  <h3 class="g-sub">Paylaşmadan önce son kontrol</h3><ul class="checks">${LAST.map(t => `<li>${t}</li>`).join("")}</ul></section>`;

export const logoTips = () => `<section id="logo" class="msec" aria-labelledby="logT"><div class="guide-head"><div><h2 id="logT" class="sec-t">Proje logosu tasarım ipuçları</h2>
  <p class="hint">Logo yarışmasından önce öğrencilerle birlikte okuyun, oylamada ölçüt olarak kullanın.</p></div>
  <button class="btn primary" data-act="print" data-what="logo">Rehberi yazdır</button></div>
  ${steps("logo", "eTwinning proje logosu", "Dört adımda sade, özgün ve güçlü bir logo", LOGO_STEPS)}</section>`;

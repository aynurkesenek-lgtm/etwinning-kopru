// Kullanım kılavuzu: her yetki kendi işini görür
import { D, isAdmin, seesProvince } from "./store.js";

const go = (tab, t) => `<button type="button" class="linklike" data-tab="${tab}">${t}</button>`;
const block = (title, lede, items) => `<section class="msec k-block"><h3>${title}</h3><p class="muted">${lede}</p>
  <ol class="k-steps">${items.map(([t, d, link]) => `<li><b>${t}</b><span>${d}</span>${link || ""}</li>`).join("")}</ol></section>`;

export const vGuide = () => `
  ${seesProvince() ? block("İl koordinatörü için", "Haftada bir kez bakmanız yeterli.", [
    ["Köprülerin durumuna bakın", "Kurucusu olmayan ya da yeri yetmeyen köprüler tabloda etiketle gösterilir.", go("il", "İl panelini aç")],
    ["Kurucu adaylarını belirleyin", "Dört ve daha fazla projede yer almış öğretmenler kurucu olabilir. İl panelindeki \"Adayları gör\" düğmesi listeyi açar."],
    ["Geciken başvuruları izleyin", "Başvuran öğretmenin 7 gün içinde aranması hedeflenir. Geciken varsa ilgili temsilciye hatırlatın.", go("basvurular", "Başvuruları aç")],
    ["Eğitimleri takvime ekleyin", "Eklediğiniz etkinlik herkese açık Destek sayfasında görünür."],
    ["Ay sonunda raporu alın", "İl panelinden yazdırabilir, PDF olarak kaydedebilir ya da WhatsApp metni olarak kopyalayabilirsiniz. Raporda öğretmen adı ve telefonu yer almaz."],
  ]) : ""}
  ${isAdmin() ? block("Yönetici için", "Hesaplar, veri talepleri ve ayarlar sizin sorumluluğunuzda.", [
    ["Yeni hesapları onaylayın", "Kişiyi tanıdığınızdan emin olun, sonra durumunu seçin. Onaydan önce hiçbir öğretmen bilgisi görünmez.", go("yonetim", "Temsilcileri aç")],
    ["Doğru yetkiyi verin", "İlçe temsilcisine Temsilci, il düzeyinde izleyecek kişiye İl koordinatörü seçin. Yönetici yetkisi kayıt silebilir; en az kişiye verin."],
    ["Veri taleplerini yanıtlayın", "Silme ve düzeltme talepleri İl panelinin en altına düşer. KVKK'ya göre en geç 30 gün içinde sonuçlandırın."],
    ["Görevi biten hesabı kapatın", "Durumunu Reddedildi yaptığınızda kişi listeleri artık göremez."],
  ]) : ""}
  ${block("Temsilci için", "Bir başvurunun projeye dönüşmesi beş adım sürer.", [
    ["Başvuruyu inceleyin ve arayın", "Öğretmeni arayın, sonra Onayla'ya basın. Bilgi eksikse Eksik bilgi iste'yi seçin.", go("basvurular", "Başvuruları aç")],
    ["Uygun projeyi önerin", "Kurucunun kartında Öğretmen öner'e basın. Aynı ilçedekiler ve deneyimliler üstte görünür.", go("projeler", "Eşleştirmeyi aç")],
    ["Yanıtı işleyin", "Öğretmen kabul ettiyse durumu güncelleyin; projedeki boş yer sayısı kendiliğinden azalır."],
    ["Mentör ekibinizi kurun", "Ortaokul ve lise için deneyimli öğretmenleri ekibinize ekleyin.", go("ekip", "Mentör ekibini aç")],
    ["Köprü toplantısını planlayın", "Birkaç saat önerin, köprüdeki temsilciler uygun olanı işaretlesin.", go("toplanti", "Toplantıları aç")],
  ])}
  <section class="msec"><h3>Kişisel verileri koruyun</h3><ul class="plain">
    <li>Öğretmen listesini ve telefonları WhatsApp gruplarında ya da herkese açık belgelerde paylaşmayın.</li>
    <li>Projeyi vitrine koymadan önce kurucunun onayını alın.</li>
    <li>Ortak kullanılan bilgisayarda işiniz bitince çıkış yapın.</li>
    <li>Hesabınızı başkasına kullandırmayın; her temsilci kendi hesabını açmalı.</li></ul></section>
  <p class="hint">Sorunuz varsa: <a href="mailto:etwinning.ankaramem@gmail.com">etwinning.ankaramem@gmail.com</a></p>`;

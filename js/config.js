// Supabase bağlantısı. Bu anahtar herkese açık olacak şekilde tasarlanmıştır;
// verileri koruyan şey veritabanındaki satır güvenliği (RLS) kurallarıdır.
export const SUPABASE_URL = "https://mcndevsxktnrmaeujufu.supabase.co";
export const SUPABASE_KEY = "sb_publishable__3t6qsVaoWA3CZAtjX9EAg_iU3iaRA4";

// Ortaokul ve Lise Destek Köprüleri (resmi tablo). Her satır bir köprü,
// her eleman bir temsilcilik (Keçiören ile Çamlıdere tek temsilcilik).
export const BRIDGES = [
  [["Etimesgut"], ["Elmadağ"], ["Ayaş"]],
  [["Yenimahalle"], ["Pursaklar"], ["Akyurt"]],
  [["Çankaya"], ["Şereflikoçhisar"], ["Bala"]],
  [["Mamak"], ["Gölbaşı"], ["Haymana"]],
  [["Sincan"], ["Çubuk"], ["Polatlı"]],
  [["Keçiören", "Çamlıdere"], ["Nallıhan"], ["Güdül"]],
  [["Altındağ"], ["Kalecik"], ["Evren"]],
  [["Kahramankazan"], ["Beypazarı"], ["Kızılcahamam"]],
];

export const LINE_COLORS = Array(8).fill("#1F4E9E"); // eTwinning mavisi: köprüler renkle değil adla ayrılır

export const OTHER_CITIES = ["Kırşehir", "Artvin"];

// eTwinning 2026/27–2027/28 yıllık teması: Geleceğe hazır okullar (Future-ready schools)
export const THEME_TITLE = "Geleceğe hazır okullar";
export const THEMES = [
  { key: "ai", ad: "Eğitimde yapay zekâ", d: "Yapay zekâyı öğrenmede bilinçli ve güvenli kullanmak" },
  { key: "vatandaslik", ad: "Vatandaşlık eğitimi", d: "Toplumsal yaşama etkin ve sorumlu katılım" },
  { key: "kriz", ad: "Kriz eğitimi ve hazırlık", d: "Afet ve acil durumlara hazırlıklı okul topluluğu" },
  { key: "kapsayicilik", ad: "Fırsat eşitliği, kapsayıcılık ve iyi oluş", d: "Her öğrenciye adil erişim ve okulda iyi oluş" },
  { key: "surdurulebilirlik", ad: "Sürdürülebilirlik eğitimi", d: "Çevre bilinci ve yeşil beceriler" },
  { key: "fen", ad: "Fen eğitimi", d: "Sorgulayan, deneyen, bilimsel düşünen öğrenciler" },
];
export const themeName = k => THEMES.find(t => t.key === k)?.ad || "";

// Bir projenin aşamaları: fikirden Kalite Etiketi'ne
export const STAGES = [
  ["fikir", "Fikir"], ["ortak", "Ortak arama"], ["esep", "ESEP onayı"], ["twinspace", "TwinSpace açık"], ["etiket", "Etiket başvurusu"],
];
// Önerilen öğretmenin durumu
export const MATCH_STATES = [
  ["onerildi", "Önerildi"], ["arandi", "Arandı"], ["kabul", "Kabul etti"], ["ret", "Kabul etmedi"], ["esepte", "ESEP'te eklendi"],
];
export const ESEP_STATES = [["uye", "Üyeyim"], ["onay_bekliyor", "Kaydoldum, onay bekliyorum"], ["yok", "Hesabım yok"]];
export const PARTNER_STATES = [["araniyor", "Yabancı ortak aranıyor"], ["var", "Yabancı ortak var"], ["ulusal", "Ulusal proje (Türkiye içi)"]];
export const AGE_GROUPS = ["10–11 yaş", "12–13 yaş", "14–15 yaş", "16–18 yaş", "Karma"];
export const LANGS = ["İngilizce", "Türkçe", "İngilizce ve Türkçe", "Diğer"];
// 1 Haziran 2026'dan sonra kurulan projelerde okul ve öğretmen sınırı
export const MAX_SCHOOLS = 6, MAX_TEACHERS = 4;
export const label = (list, k) => list.find(x => x[0] === k)?.[1] || "";
export const ESEP_URL = "https://school-education.ec.europa.eu/tr/etwinning";
export const VERIFY_TO = ["etwinning.ankaramem@gmail.com", "etwinningankara06@gmail.com"];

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

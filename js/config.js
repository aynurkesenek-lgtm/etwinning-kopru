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

export const LINE_COLORS = ["#2B44D6", "#E0453A", "#0E9F8A", "#E98A00", "#8A4FD8", "#0A86C9", "#D2398F", "#5E8F12"];

export const OTHER_CITIES = ["Kırşehir", "Artvin"];

import { SUPABASE_URL, SUPABASE_KEY, BRIDGES, OTHER_CITIES } from "./config.js";

export const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Uygulama durumu. Kalıcı veriler veritabanında; burada sadece arayüz tercihleri.
const PREF = "kopru-pref-v1";
export const S = Object.assign({
  unit: null, kademe: "Ortaokul", kapsam: "kopru", tab: "projeler", showTel: false, aday: "kopru",
}, JSON.parse(localStorage.getItem(PREF) || "{}"));
// Panel her zaman tek kademeyi gösterir: Ortaokul ya da Lise
if (!["Ortaokul", "Lise"].includes(S.kademe)) S.kademe = "Ortaokul";
if (S.tab === "ogretmenler") S.tab = "projeler";
export const savePref = () => localStorage.setItem(PREF, JSON.stringify(
  { unit: S.unit, kademe: S.kademe, kapsam: S.kapsam, tab: S.tab, showTel: S.showTel, aday: S.aday }));

export const D = { session: null, profile: null, people: [], matches: [], team: [], profiles: [], meetings: [], slots: [], votes: [], events: [], requests: [], sources: [], settings: null, loaded: false };

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const unitName = u => u.join(" – ");
export const expTxt = n => n === 0 ? "İlk projesi olacak" : n >= 4 ? "4+ proje" : `${n} proje`;
export const trCmp = (a, b) => a.localeCompare(b, "tr");

// ---------- temsilcilikler ve köprüler ----------
export function units() {
  const list = [];
  BRIDGES.forEach((b, i) => b.forEach(u =>
    list.push({ key: unitName(u), label: unitName(u), il: "Ankara", ilceler: u, bridge: i })));
  const others = new Set(OTHER_CITIES);
  D.people.forEach(p => { if (p.il !== "Ankara") others.add(p.il); });
  [...others].sort(trCmp).forEach(il => list.push({ key: il, label: il, il, ilceler: null, bridge: null }));
  return list;
}
export const unitByKey = k => units().find(u => u.key === k);
export const myUnit = () => unitByKey(S.unit) || unitByKey(D.profile?.birim) || units()[15];
export const inUnit = (p, u) => p.il === u.il && (!u.ilceler || u.ilceler.includes(p.ilce));
export const unitOf = p => units().find(u => inUnit(p, u));
export const bridgeUnits = u => u.bridge === null ? [u] : BRIDGES[u.bridge].map(x => unitByKey(unitName(x)));

export function inScope(p) {
  const u = myUnit();
  if (S.kapsam === "ilce") return inUnit(p, u);
  if (S.kapsam === "kopru") return bridgeUnits(u).some(b => inUnit(p, b));
  if (S.kapsam === "il") return p.il === u.il;
  return true;
}
export const kademeOk = p => p.kademe === S.kademe;
// Mentör ekibinin bir kademedeki durumu: hazır = en az bir kurucu ve bir katılımcı öğretmen
export function teamState(k) {
  const m = myTeam().filter(p => p.kademe === k), f = m.filter(p => p.tur === "kurucu").length, t = m.length - f;
  const state = !m.length ? "bekliyor" : !f ? "kurucu eksik" : !t ? "katılımcı eksik" : "hazır";
  return { n: m.length, f, t, state, ready: state === "hazır" };
}
export const teamSummary = () => ["Ortaokul", "Lise"].map(k => `${k} ekibi ${teamState(k).state}`).join(", ") + ".";

// ---------- veri ----------
export const approved = () => D.profile && ["temsilci", "koordinator", "yonetici"].includes(D.profile.rol);
export const isAdmin = () => D.profile?.rol === "yonetici";
// İl koordinatörü: il panelini görür; hesap, silme, kişisel veri talebi ve posta ayarı yetkisi yoktur
export const seesProvince = () => ["koordinator", "yonetici"].includes(D.profile?.rol);
export const live = () => D.people.filter(p => p.onayli);
export const founders = () => live().filter(p => p.tur === "kurucu");
export const teachers = () => live().filter(p => p.tur === "katilimci");
export const pending = () => D.people.filter(p => !p.onayli && p.basvuru_durum !== "reddedildi");
export const rejected = () => D.people.filter(p => !p.onayli && p.basvuru_durum === "reddedildi");
export const byId = id => D.people.find(p => p.id === id);
export const myTeam = () => D.team.filter(t => t.owner === D.session?.user.id).map(t => byId(t.person_id)).filter(Boolean);
export const inMyTeam = id => D.team.some(t => t.owner === D.session?.user.id && t.person_id === id);
export const matchesOf = pid => D.matches.filter(m => m.project_id === pid);
export const matchOf = (pid, id) => D.matches.find(m => m.project_id === pid && m.person_id === id);
const accepted = m => m.durum === "kabul" || m.durum === "esepte";
// Öğretmenin kabul ettiği proje (bu proje dışında)
export const placedIn = (id, exceptPid) => D.matches.find(m => m.person_id === id && m.project_id !== exceptPid && accepted(m));

// Kontenjan okul sayısıyla ölçülür: aynı okuldan iki öğretmen tek yer tutar
export function seats(pr) {
  const own = norm(pr.okul), schools = new Set(matchesOf(pr.id).filter(accepted).map(m => byId(m.person_id)).filter(Boolean).map(p => norm(p.okul)));
  schools.delete(own);
  const total = pr.kontenjan || 4;
  return { total, used: schools.size, left: Math.max(0, total - schools.size), teachers: matchesOf(pr.id).filter(accepted).length };
}
const norm = s => String(s || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
export function candidates(pr) {
  const u = unitOf(pr) || { il: pr.il, ilceler: [pr.ilce], bridge: null };
  const scope = S.aday === "il" ? units().filter(x => x.il === pr.il) : S.aday === "hepsi" ? units() : bridgeUnits(u);
  return teachers()
    .filter(p => p.kademe === pr.kademe && p.katilim && norm(p.ad) !== norm(pr.ad) && scope.some(b => inUnit(p, b)))
    .map(p => ({ p, same: inUnit(p, u) }))
    .sort((a, b) => (!!placedIn(a.p.id, pr.id) - !!placedIn(b.p.id, pr.id)) || (b.same - a.same) || (b.p.deneyim - a.p.deneyim) || trCmp(a.p.ad, b.p.ad));
}

async function all(q) {
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function loadProfile() {
  if (!D.session) { D.profile = null; return; }
  const { data } = await sb.from("profiles").select("*").eq("user_id", D.session.user.id).maybeSingle();
  D.profile = data;
}

export async function loadAll() {
  const [people, matches, team, profiles, meetings, slots, votes, events, requests, sources, settings] = await Promise.all([
    all(sb.from("people").select("*").order("ad")),
    all(sb.from("matches").select("*")),
    all(sb.from("team").select("*")),
    all(sb.from("profiles").select("user_id,email,ad,birim,rol,toplanti,listede,created_at").order("created_at")),
    all(sb.from("meetings").select("*").order("created_at", { ascending: false })),
    all(sb.from("meeting_slots").select("*").order("starts_at")),
    all(sb.from("meeting_votes").select("*")),
    all(sb.from("etkinlikler").select("*").order("baslar")),
    isAdmin() ? all(sb.from("kvkk_talepleri").select("*").order("created_at", { ascending: false })) : [],
    isAdmin() ? all(sb.from("kaynaklar").select("*").order("sira").order("created_at")) : [],
    isAdmin() ? all(sb.from("ayarlar").select("*")) : [],
  ]);
  Object.assign(D, { people, matches, team, profiles, meetings, slots, votes, events, requests, sources, settings: settings[0] || null, loaded: true });
}

// ---------- toplantılar ----------
export const activeReps = () => D.profiles.filter(p => ["temsilci", "koordinator", "yonetici"].includes(p.rol));
export function bridgeReps(bridge, il = null) {
  if (il) return activeReps().filter(p => (p.birim ? unitByKey(p.birim)?.il : null) === il);
  if (bridge === null || bridge === undefined) return activeReps();
  const keys = BRIDGES[bridge].map(unitName);
  return activeReps().filter(p => keys.includes(p.birim));
}
export const slotsOf = mid => D.slots.filter(x => x.meeting_id === mid).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
export const voteOf = (sid, uid) => D.votes.find(v => v.slot_id === sid && v.user_id === uid)?.answer || null;
export function slotScore(sid) {
  const v = D.votes.filter(x => x.slot_id === sid);
  const evet = v.filter(x => x.answer === "evet").length, belki = v.filter(x => x.answer === "belki").length;
  return { evet, belki, hayir: v.length - evet - belki, score: evet * 2 + belki };
}
export function finalSlot(m) { return m.final_slot ? D.slots.find(x => x.id === m.final_slot) : null; }
export function nextBridgeMeeting(bridge) {
  const now = new Date().toISOString();
  return D.meetings.filter(m => m.bridge === bridge && finalSlot(m) && finalSlot(m).starts_at >= now)
    .sort((a, b) => finalSlot(a).starts_at.localeCompare(finalSlot(b).starts_at))[0] || null;
}
// Bu toplantı temsilciliği ilgilendiriyor mu: kendi köprüsü, kendi ili ya da üç il geneli
export const meetingForUnit = (m, u) => m.bridge !== null ? m.bridge === u.bridge : !m.il || m.il === u.il;

// Herkese açık proje vitrini: yalnızca onaylı ve yayın izni olan projeler, kişi bilgisi olmadan
export async function loadShowcase() {
  const { data, error } = await sb.rpc("vitrin_projeleri");
  if (error) throw error;
  return data || [];
}

// Herkese açık etkinlik takvimi (giriş gerekmez)
export async function loadPublicEvents() {
  const { data } = await sb.from("etkinlikler").select("id,baslik,aciklama,baslar,yer,baglanti").order("baslar");
  return data || [];
}

import { SUPABASE_URL, SUPABASE_KEY, BRIDGES, OTHER_CITIES } from "./config.js";

export const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Uygulama durumu. Kalıcı veriler veritabanında; burada sadece arayüz tercihleri.
const PREF = "kopru-pref-v1";
export const S = Object.assign({
  unit: null, kademe: "Tümü", kapsam: "kopru", tab: "projeler", showTel: false,
}, JSON.parse(localStorage.getItem(PREF) || "{}"));
export const savePref = () => localStorage.setItem(PREF, JSON.stringify(
  { unit: S.unit, kademe: S.kademe, kapsam: S.kapsam, tab: S.tab, showTel: S.showTel }));

export const D = { session: null, profile: null, people: [], matches: [], team: [], profiles: [], loaded: false };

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
export const kademeOk = p => S.kademe === "Tümü" || p.kademe === S.kademe;

// ---------- veri ----------
export const approved = () => D.profile && ["temsilci", "yonetici"].includes(D.profile.rol);
export const isAdmin = () => D.profile?.rol === "yonetici";
export const live = () => D.people.filter(p => p.onayli);
export const founders = () => live().filter(p => p.tur === "kurucu");
export const teachers = () => live().filter(p => p.tur === "katilimci");
export const pending = () => D.people.filter(p => !p.onayli);
export const byId = id => D.people.find(p => p.id === id);
export const myTeam = () => D.team.filter(t => t.owner === D.session?.user.id).map(t => byId(t.person_id)).filter(Boolean);
export const inMyTeam = id => D.team.some(t => t.owner === D.session?.user.id && t.person_id === id);
export const matchesOf = pid => D.matches.filter(m => m.project_id === pid);

const norm = s => s.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
export function candidates(pr) {
  const u = unitOf(pr) || { il: pr.il, ilceler: [pr.ilce], bridge: null };
  const scope = bridgeUnits(u);
  return teachers()
    .filter(p => p.kademe === pr.kademe && p.katilim && norm(p.ad) !== norm(pr.ad) && scope.some(b => inUnit(p, b)))
    .map(p => ({ p, same: inUnit(p, u) }))
    .sort((a, b) => (b.same - a.same) || (b.p.deneyim - a.p.deneyim) || trCmp(a.p.ad, b.p.ad));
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
  const [people, matches, team, profiles] = await Promise.all([
    all(sb.from("people").select("*").order("ad")),
    all(sb.from("matches").select("*")),
    all(sb.from("team").select("*")),
    all(sb.from("profiles").select("user_id,email,ad,birim,rol,toplanti,created_at").order("created_at")),
  ]);
  Object.assign(D, { people, matches, team, profiles, loaded: true });
}

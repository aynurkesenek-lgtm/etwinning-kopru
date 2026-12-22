import { sb, D, bridgeReps, slotsOf, finalSlot, voteOf } from "./store.js";
import { M, newDraft, longTxt } from "./views-meet.js";
import { BRIDGES } from "./config.js";

const CYCLE = { null: "evet", evet: "belki", belki: "hayir", hayir: null };
const ok = ({ error }) => { if (error) throw error; };

// Tıklamalar: işlenirse true döner; render() çağıran taraf yapar
export async function meetClick(d, toast) {
  if (d.mscope) { M.scope = d.mscope; return true; }
  if (d.meetNew !== undefined) { M.draft = M.draft || newDraft(); M.open = true; return true; }
  if (d.meetClose !== undefined) { M.open = false; return true; }
  if (d.slotAdd !== undefined) {
    const k = `${M.draft.date}T${M.draft.time}`;
    if (!M.draft.date || !M.draft.time) { toast("Önce tarih ve saat seçin", true); return true; }
    if (new Date(k) < new Date()) { toast("Geçmiş bir saat eklenemez", true); return true; }
    if (!M.draft.slots.includes(k)) addSlot(k, toast);
    return true;
  }
  if (d.slotToggle) {
    const k = d.slotToggle, i = M.draft.slots.indexOf(k);
    if (i >= 0) M.draft.slots.splice(i, 1);
    else if (new Date(k) < new Date()) toast("Geçmiş bir saat eklenemez", true);
    else addSlot(k, toast);
    return true;
  }
  if (d.vote) { await vote(d.vote); return true; }
  if (d.final) {
    ok(await sb.from("meetings").update({ final_slot: d.final }).eq("id", d.meeting));
    D.meetings.find(m => m.id === d.meeting).final_slot = d.final; toast("Toplantı zamanı kesinleşti"); return true;
  }
  if (d.reopen) {
    ok(await sb.from("meetings").update({ final_slot: null }).eq("id", d.reopen));
    D.meetings.find(m => m.id === d.reopen).final_slot = null; toast("Oylama yeniden açıldı"); return true;
  }
  if (d.meetDel) {
    if (!confirm("Bu toplantı ve tüm oylar kalıcı olarak silinecek. Emin misiniz?")) return true;
    ok(await sb.from("meetings").delete().eq("id", d.meetDel));
    const sids = slotsOf(d.meetDel).map(s => s.id);
    D.meetings = D.meetings.filter(m => m.id !== d.meetDel);
    D.slots = D.slots.filter(s => s.meeting_id !== d.meetDel);
    D.votes = D.votes.filter(v => !sids.includes(v.slot_id));
    toast("Toplantı silindi"); return true;
  }
  if (d.invite) { await copyInvite(d.invite, toast); return false; }
  if (d.ics) { downloadIcs(d.ics); return false; }
  return false;
}

function addSlot(k, toast) {
  if (M.draft.slots.length >= 10) { toast("En fazla 10 aday saat eklenebilir", true); return; }
  M.draft.slots.push(k);
}

export function meetDraftInput(el) {
  if (!el.dataset.draft || !M.draft) return false;
  const k = el.dataset.draft;
  if (k === "bridge") {
    const il = el.value.startsWith("il:") ? el.value.slice(3) : null;
    M.draft.il = il; M.draft.bridge = il || el.value === "" ? null : +el.value;
  } else M.draft[k] = el.value;
  return k === "date" || k === "bridge"; // bu alanlar formun görünümünü değiştirir
}

export async function submitMeeting() {
  const d = M.draft;
  if (d.slots.length < 1) throw new Error("En az bir aday saat ekleyin.");
  const { data, error } = await sb.from("meetings").insert({
    title: d.title.trim(), bridge: d.bridge, il: d.il || null, place: d.place.trim() || null, agenda: d.agenda.trim() || null,
    duration_min: +d.duration, created_by: D.session.user.id,
  }).select().single();
  if (error) throw error;
  const rows = d.slots.map(k => ({ meeting_id: data.id, starts_at: new Date(k).toISOString() }));
  const res = await sb.from("meeting_slots").insert(rows).select();
  if (res.error) { await sb.from("meetings").delete().eq("id", data.id); throw res.error; }
  D.meetings.unshift(data); D.slots.push(...res.data);
  M.open = false; M.draft = null;
}

async function vote(sid) {
  const uid = D.session.user.id;
  const next = CYCLE[voteOf(sid, uid)];
  if (next) {
    ok(await sb.from("meeting_votes").upsert({ slot_id: sid, user_id: uid, answer: next, updated_at: new Date().toISOString() }));
    const v = D.votes.find(x => x.slot_id === sid && x.user_id === uid);
    if (v) v.answer = next; else D.votes.push({ slot_id: sid, user_id: uid, answer: next });
  } else {
    ok(await sb.from("meeting_votes").delete().match({ slot_id: sid, user_id: uid }));
    D.votes = D.votes.filter(x => !(x.slot_id === sid && x.user_id === uid));
  }
}

function inviteText(m) {
  const s = finalSlot(m);
  const reps = bridgeReps(m.bridge, m.il);
  const lines = reps.map(r => {
    const team = D.team.filter(t => t.owner === r.user_id).map(t => D.people.find(p => p.id === t.person_id)?.ad).filter(Boolean);
    return `• ${r.birim || ""}: ${r.ad || r.email}${team.length ? ` + ${team.join(", ")}` : ""}`;
  });
  return [`*${m.title}*`, `📅 ${longTxt(s.starts_at)} (${Number(m.duration_min) | 0} dk)`, m.place ? `📍 ${m.place}` : null,
    m.bridge !== null ? `🔗 Köprü ${m.bridge + 1}: ${BRIDGES[m.bridge].map(u => u.join(" – ")).join(" + ")}` : null,
    m.agenda ? `\n*Gündem*\n${m.agenda}` : null, lines.length ? `\n*Temsilciler ve mentör ekipleri*\n${lines.join("\n")}` : null]
    .filter(Boolean).join("\n");
}
async function copyInvite(mid, toast) {
  const txt = inviteText(D.meetings.find(m => m.id === mid));
  try { await navigator.clipboard.writeText(txt); toast("Davet metni kopyalandı"); }
  catch { prompt("Davet metnini kopyalayın:", txt); }
}

function downloadIcs(mid) {
  const m = D.meetings.find(x => x.id === mid), s = finalSlot(m);
  const stamp = d => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(new Date(s.starts_at).getTime() + m.duration_min * 6e4);
  const tx = v => String(v || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kopru//eTwinning//TR", "BEGIN:VEVENT",
    `UID:${m.id}@kopru`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(s.starts_at)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${tx(m.title)}`, m.place ? `LOCATION:${tx(m.place)}` : null, m.agenda ? `DESCRIPTION:${tx(m.agenda)}` : null,
    "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:Toplantı 1 saat sonra", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  a.download = "kopru-toplantisi.ics"; a.click();
}

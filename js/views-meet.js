import { BRIDGES, LINE_COLORS, OTHER_CITIES } from "./config.js";
import {
  D, esc, unitName, myUnit, isAdmin, bridgeReps, meetingForUnit, slotsOf, voteOf, slotScore, finalSlot, nextBridgeMeeting,
} from "./store.js";

// Planlayıcı durumu: liste kapsamı ve yeni toplantı taslağı
export const M = { scope: "kopru", open: false, draft: null };

const fmt = (iso, o) => new Date(iso).toLocaleString("tr-TR", o);
export const dayName = iso => fmt(iso, { weekday: "long" });
export const dateTxt = iso => fmt(iso, { day: "numeric", month: "long" });
export const timeTxt = iso => fmt(iso, { hour: "2-digit", minute: "2-digit" });
export const longTxt = iso => `${dateTxt(iso)} ${dayName(iso)}, ${timeTxt(iso)}`;
const meetLabel = m => m.bridge !== null ? `Köprü ${m.bridge + 1}` : m.il ? `${esc(m.il)} geneli` : "Üç il geneli";
const bridgeColor = b => b === null ? "#172036" : LINE_COLORS[b];
const repName = uid => { const p = D.profiles.find(x => x.user_id === uid); return p ? (p.ad || p.email) : "Ayrılmış temsilci"; };
const owns = m => m.created_by === D.session.user.id || isAdmin();

export function countdown(iso) {
  const day = d => new Date(new Date(d).toDateString()).getTime();
  const n = Math.round((day(iso) - day(Date.now())) / 864e5);
  if (new Date(iso) < new Date() && n <= 0) return n === 0 ? "bugün yapıldı" : "yapıldı";
  return n === 0 ? "bugün" : n === 1 ? "yarın" : `${n} gün sonra`;
}

// Hero ve ekip sekmesinde gösterilen kısa durum
export function meetingStatus(u) {
  if (u.bridge === null) return "";
  const next = nextBridgeMeeting(u.bridge);
  if (next) { const s = finalSlot(next);
    return `<a href="#" class="meet-pill done" data-goto="toplanti"><b>Köprü toplantısı:</b> ${esc(longTxt(s.starts_at))} <span>${countdown(s.starts_at)}</span></a>`; }
  const poll = D.meetings.find(m => m.bridge === u.bridge && !m.final_slot);
  if (poll) {
    const reps = bridgeReps(u.bridge), sids = slotsOf(poll.id).map(s => s.id);
    const voted = reps.filter(r => D.votes.some(v => v.user_id === r.user_id && sids.includes(v.slot_id))).length;
    return `<a href="#" class="meet-pill poll" data-goto="toplanti"><b>Toplantı saati oylanıyor:</b> ${voted}/${reps.length} temsilci oy verdi</a>`;
  }
  return `<a href="#" class="meet-pill none" data-goto="toplanti-yeni"><b>Köprü toplantısı planlanmadı.</b> Aday saatleri belirleyin</a>`;
}

export function vMeetings() {
  const u = myUnit();
  const list = D.meetings.filter(m => M.scope === "hepsi" || meetingForUnit(m, u));
  return `<div class="team-top"><div><h2>Toplantılar</h2>
      <p class="hint">Aday saatleri önerin; köprüdeki temsilciler uygun olduklarını işaretlesin. En çok katılımın olduğu saati kesinleştirip davet metnini ve takvim dosyasını paylaşın.</p></div>
      <div class="row"><div class="seg" role="group">
        <button data-mscope="kopru" aria-pressed="${M.scope === "kopru"}">Köprüm</button>
        <button data-mscope="hepsi" aria-pressed="${M.scope === "hepsi"}">Tüm toplantılar</button></div>
      <button class="btn primary" data-meet-new>Yeni toplantı planla</button></div></div>
    ${list.length ? list.map(meetingBlock).join("") : `<div class="empty"><h3>Henüz toplantı yok</h3>
      <p>Köprünüzdeki temsilcilerle buluşmak için birkaç aday saat önerin.</p>
      <p style="margin-top:14px"><button class="btn primary" data-meet-new>Yeni toplantı planla</button></p></div>`}
    ${M.open ? `<div class="scrim">${vMeetingForm()}</div>` : ""}`;
}

function meetingBlock(m) {
  const slots = slotsOf(m.id), fin = finalSlot(m), me = D.session.user.id;
  const reps = bridgeReps(m.bridge, m.il);
  const ids = [...new Set([...reps.map(r => r.user_id), m.created_by,
    ...D.votes.filter(v => slots.some(s => s.id === v.slot_id)).map(v => v.user_id)])];
  if (!ids.includes(me) && ((m.bridge === null && !m.il) || reps.some(r => r.user_id === me))) ids.push(me);
  ids.sort((a, b) => (b === me) - (a === me) || repName(a).localeCompare(repName(b), "tr"));
  const best = slots.length ? slots.reduce((a, b) => slotScore(b.id).score > slotScore(a.id).score ? b : a) : null;
  const bestScore = best ? slotScore(best.id).score : 0;
  const missing = ids.filter(uid => !slots.some(s => voteOf(s.id, uid)));
  const canVote = !fin;
  const cell = (s, uid) => {
    const a = voteOf(s.id, uid);
    const sym = { evet: "✓", belki: "?", hayir: "✕" }[a] || "";
    const label = { evet: "Uygun", belki: "Belki", hayir: "Uygun değil" }[a] || "Oy yok";
    if (uid === me && canVote) return `<td class="v mine ${a || "none"}"><button data-vote="${esc(s.id)}" aria-label="${esc(timeTxt(s.starts_at))}: ${label}. Değiştirmek için basın">${sym || "+"}</button></td>`;
    return `<td class="v ${a || "none"}" title="${label}"><span aria-label="${label}">${sym || "·"}</span></td>`;
  };
  return `<article class="meeting ${fin ? "is-final" : ""}" style="--c:${bridgeColor(m.bridge)}">
    <header class="m-head">
      <div><div class="p-head"><span class="chip line">${meetLabel(m)}</span>
        <span class="chip ${fin ? "ok" : "gold"}">${fin ? "Kesinleşti" : "Oylamada"}</span></div>
        <h3>${esc(m.title)}</h3>
        <p class="muted">${esc(repName(m.created_by))} planladı. ${Number(m.duration_min) | 0} dakika${m.place ? `. Yer: ${esc(m.place)}` : ""}</p></div>
      ${owns(m) ? `<button class="btn ghost sm danger" data-meet-del="${esc(m.id)}">Toplantıyı sil</button>` : ""}
    </header>
    ${fin ? `<div class="ticket">
      <div class="t-date"><span class="t-day">${esc(dayName(fin.starts_at))}</span><strong>${esc(dateTxt(fin.starts_at))}</strong><span class="t-time">${esc(timeTxt(fin.starts_at))}</span></div>
      <div class="t-info"><p class="t-count">${countdown(fin.starts_at)}</p>
        <p>${slotScore(fin.id).evet} temsilci uygun olduğunu bildirdi${slotScore(fin.id).belki ? `, ${slotScore(fin.id).belki} kişi belki dedi` : ""}.</p>
        <div class="row"><button class="btn primary sm" data-invite="${esc(m.id)}">Davet metnini kopyala</button>
        <button class="btn ghost sm" data-ics="${esc(m.id)}">Takvime ekle</button>
        ${owns(m) ? `<button class="btn ghost sm" data-reopen="${esc(m.id)}">Oylamayı yeniden aç</button>` : ""}</div></div></div>` : ""}
    ${m.agenda ? `<div class="agenda"><h4>Gündem</h4><p>${esc(m.agenda).replace(/\n/g, "<br>")}</p></div>` : ""}
    ${slots.length ? `<details class="poll" ${fin ? "" : "open"}><summary>${fin ? "Oylama sonuçlarını göster" : "Uygun olduğunuz saatleri işaretleyin"}</summary>
      ${canVote ? `<p class="hint">Kendi satırınızdaki kutulara basın: bir kez uygun, iki kez belki, üç kez uygun değil.</p>` : ""}
      <div class="table-wrap timetable"><table><thead><tr><th>Temsilci</th>${slots.map(s => {
        const sc = slotScore(s.id), isBest = s === best && bestScore > 0 && !fin;
        return `<th class="slot ${isBest ? "best" : ""} ${fin && s.id === fin.id ? "chosen" : ""}">
          ${isBest ? `<span class="ribbon">En uygun</span>` : ""}${fin && s.id === fin.id ? `<span class="ribbon">Seçilen</span>` : ""}
          <span class="s-day">${esc(dayName(s.starts_at))}</span><span class="s-date">${esc(dateTxt(s.starts_at))}</span><span class="s-time">${esc(timeTxt(s.starts_at))}</span></th>`; }).join("")}</tr></thead>
      <tbody>${ids.map(uid => `<tr class="${uid === me ? "me" : ""}"><th scope="row">${esc(repName(uid))}${uid === me ? ` <span class="muted">(siz)</span>` : ""}</th>${slots.map(s => cell(s, uid)).join("")}</tr>`).join("")}</tbody>
      <tfoot><tr><th>Toplam</th>${slots.map(s => { const sc = slotScore(s.id);
        return `<td><span class="tot">${sc.evet} uygun</span>${sc.belki ? `<span class="muted">${sc.belki} belki</span>` : ""}
        ${owns(m) && !fin ? `<button class="btn sm ghost" data-final="${esc(s.id)}" data-meeting="${esc(m.id)}">Kesinleştir</button>` : ""}</td>`; }).join("")}</tr></tfoot>
      </table></div>
      ${missing.length && !fin ? `<p class="hint">Henüz oy vermeyenler: ${missing.map(uid => esc(repName(uid))).join(", ")}</p>` : ""}
    </details>` : `<p class="muted">Bu toplantıya aday saat eklenmemiş.</p>`}
  </article>`;
}

// ---------- yeni toplantı formu ----------
const QUICK = ["10:00", "13:00", "15:30", "17:30", "19:00", "20:30"];
export function newDraft() {
  const u = myUnit();
  const d = new Date(Date.now() + 864e5);
  const iso = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  return { title: u.bridge !== null ? `${BRIDGES[u.bridge].map(unitName).join(", ")} mentör toplantısı` : `${u.il} mentör toplantısı`,
    bridge: u.bridge, il: u.bridge === null ? u.il : null, place: "", duration: 60, agenda: "Mentör ekiplerinin tanışması\nKurucu adaylarının belirlenmesi\nOrtak proje fikirleri", date: iso, time: "15:30", slots: [] };
}

function vMeetingForm() {
  const d = M.draft;
  const sorted = [...d.slots].sort();
  return `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="mTitle">
    <div class="sheet-head"><h2 id="mTitle">Yeni toplantı planla</h2><button class="btn ghost sm" data-meet-close>Kapat</button></div>
    <form id="meetForm" class="stack">
      <label>Toplantı adı<input data-draft="title" value="${esc(d.title)}" required minlength="3" maxlength="120"></label>
      <div class="two"><label>Kimler için?<select data-draft="bridge">
        ${BRIDGES.map((b, i) => `<option value="${i}" ${d.bridge === i ? "selected" : ""}>Köprü ${i + 1}: ${esc(b.map(unitName).join(", "))}</option>`).join("")}
        ${["Ankara", ...OTHER_CITIES].map(c => `<option value="il:${c}" ${d.bridge === null && d.il === c ? "selected" : ""}>${c} geneli</option>`).join("")}
        <option value="" ${d.bridge === null && !d.il ? "selected" : ""}>Üç il geneli (tüm temsilciler)</option></select></label>
      <label>Süre<select data-draft="duration">${[30, 45, 60, 90, 120].map(n => `<option value="${n}" ${+d.duration === n ? "selected" : ""}>${n} dakika</option>`).join("")}</select></label></div>
      <label>Yer ya da çevrim içi bağlantı<input data-draft="place" value="${esc(d.place)}" maxlength="300" placeholder="Örn. Keçiören RAM toplantı salonu ya da Zoom bağlantısı"></label>
      <label>Gündem<textarea data-draft="agenda" rows="4" maxlength="2000">${esc(d.agenda)}</textarea></label>
      <fieldset class="slots-builder"><legend>Aday saatler <span class="muted">(${d.slots.length}/10)</span></legend>
        <div class="row"><input type="date" data-draft="date" value="${esc(d.date)}" aria-label="Tarih">
          <input type="time" data-draft="time" value="${esc(d.time)}" aria-label="Saat" step="900">
          <button type="button" class="btn ghost sm" data-slot-add>Saati ekle</button></div>
        <div class="quick">${d.date ? QUICK.map(t => { const k = `${d.date}T${t}`; const on = d.slots.includes(k);
          return `<button type="button" class="qt" data-slot-toggle="${k}" aria-pressed="${on}">${t}</button>`; }).join("") : ""}
          <span class="muted">${d.date ? esc(new Date(d.date + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })) + " için hızlı seçim" : ""}</span></div>
        ${sorted.length ? `<ul class="slot-list">${sorted.map(k => `<li><span><b>${esc(dayName(k))}</b> ${esc(dateTxt(k))}, ${esc(timeTxt(k))}</span>
          <button type="button" class="x" data-slot-toggle="${k}" aria-label="${esc(longTxt(k))} saatini kaldır">✕</button></li>`).join("")}</ul>`
          : `<p class="hint">En az iki aday saat ekleyin. Farklı günler seçmek katılımı artırır.</p>`}
      </fieldset>
      <button class="btn primary" type="submit" ${d.slots.length ? "" : "disabled"}>Oylamayı başlat</button>
    </form></div>`;
}

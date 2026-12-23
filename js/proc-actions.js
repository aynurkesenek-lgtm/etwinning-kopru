// Süreç işlemleri: başvuru değerlendirme, öneri durumu, proje aşaması, kurucu daveti, takvim, veri talepleri
import { sb, D, byId, matchOf } from "./store.js";
import { normTel } from "./validate.js";

const ok = ({ error }) => { if (error) throw error; };
const now = () => new Date().toISOString();
async function person(id, patch) {
  ok(await sb.from("people").update(patch).eq("id", id));
  Object.assign(byId(id), patch);
}
const touch = id => byId(id).ilk_temas_at ? {} : { ilk_temas_at: now() };

// İşlenirse true döner; render() çağıran taraf yapar
export async function procClick(d, toast) {
  if (d.contact) { await person(d.contact, touch(d.contact)); toast("Arandı olarak işaretlendi"); return true; }
  if (d.missing) {
    const not = prompt("Hangi bilgi eksik? Bu notu öğretmen de görür ve WhatsApp mesajına eklenir.");
    if (!not?.trim()) return true;
    await person(d.missing, { basvuru_durum: "eksik", durum_notu: not.trim().slice(0, 500), ...touch(d.missing) });
    toast("Kaydedildi. WhatsApp düğmesiyle öğretmene yazabilirsiniz"); return true;
  }
  if (d.reject) {
    const not = prompt("Ret nedenini kısaca yazın. Yalnızca temsilciler görür.");
    if (not === null) return true;
    await person(d.reject, { basvuru_durum: "reddedildi", durum_notu: not.trim().slice(0, 500) || null });
    toast("Başvuru reddedildi. Listenin altından geri alabilirsiniz"); return true;
  }
  if (d.restore) { await person(d.restore, { basvuru_durum: "yeni", durum_notu: null }); toast("Başvuru geri alındı"); return true; }
  if (d.founder) {
    await person(d.founder, { kurucu_davet: d.v || null });
    toast(d.v === "davet" ? "Davet edildi olarak işaretlendi" : "Güncellendi"); return true;
  }
  if (d.eventDel) {
    if (!confirm("Bu etkinlik takvimden silinecek. Emin misiniz?")) return true;
    ok(await sb.from("etkinlikler").delete().eq("id", d.eventDel));
    D.events = D.events.filter(e => e.id !== d.eventDel); toast("Etkinlik silindi"); return true;
  }
  if (d.sourceDel) {
    if (!confirm("Bu kaynak siteden silinecek. Emin misiniz?")) return true;
    ok(await sb.from("kaynaklar").delete().eq("id", d.sourceDel));
    D.sources = D.sources.filter(k => k.id !== d.sourceDel); toast("Kaynak silindi"); return true;
  }
  if (d.act === "testmail") {
    const { data, error } = await sb.rpc("bildirim_dene"); if (error) throw error;
    toast(`Deneme postası istendi: ${data}`); return true;
  }
  if (d.requestDone) {
    ok(await sb.from("kvkk_talepleri").update({ durum: "tamamlandi" }).eq("id", d.requestDone));
    D.requests.find(r => r.id === d.requestDone).durum = "tamamlandi"; toast("Talep tamamlandı"); return true;
  }
  return false;
}

export async function procChange(el, toast) {
  if (el.id === "listede") {
    ok(await sb.from("profiles").update({ listede: el.checked }).eq("user_id", D.profile.user_id));
    D.profile.listede = el.checked; toast(el.checked ? "Listede görünüyorsunuz" : "Listeden çıkarıldınız"); return true;
  }
  if (el.dataset.stage) { await person(el.dataset.stage, { asama: el.value }); toast("Proje aşaması güncellendi"); return true; }
  if (el.dataset.mstate) {
    const key = { project_id: el.dataset.project, person_id: el.dataset.mstate };
    ok(await sb.from("matches").update({ durum: el.value }).match(key));
    matchOf(key.project_id, key.person_id).durum = el.value;
    toast("Durum güncellendi"); return true;
  }
  return false;
}

export async function submitProject(id, f) {
  await person(id, {
    tur: "kurucu", tema: f.tema || null, konu: f.konu.trim() || null, ortak_durum: f.ortak_durum, ortak: f.ortak.trim() || null,
    yas_grubu: f.yas_grubu || null, proje_dili: f.proje_dili || null, baslangic: f.baslangic || null, kontenjan: +f.kontenjan, kurucu_davet: null,
    vitrin: !!f.vitrin, vitrin_baslik: f.vitrin_baslik.trim() || null, vitrin_metin: f.vitrin_metin.trim() || null,
  });
}

export async function submitEvent(f) {
  if (!f.baslik.trim() || !f.baslar) throw new Error("Etkinlik adını ve tarihini yazın.");
  if (f.baglanti && !f.baglanti.startsWith("https://")) throw new Error("Bağlantı https:// ile başlamalı.");
  const { data, error } = await sb.from("etkinlikler").insert({ baslik: f.baslik.trim(), baslar: new Date(f.baslar).toISOString(),
    aciklama: f.aciklama.trim() || null, yer: f.yer.trim() || null, baglanti: f.baglanti.trim() || null }).select().single();
  if (error) throw error;
  D.events = [...D.events, data].sort((a, b) => a.baslar.localeCompare(b.baslar));
}

export async function submitRequest(f) {
  ok(await sb.from("kvkk_talepleri").insert({ ad: f.ad.trim(), tel: normTel(f.tel), tur: f.tur, aciklama: f.aciklama.trim() || null }));
}

export async function submitSource(f) {
  if (f.baglanti && !f.baglanti.startsWith("https://")) throw new Error("Bağlantı https:// ile başlamalı.");
  if (f.tur === "video" && !f.baglanti) throw new Error("Videonun bağlantısını yazın.");
  const { data, error } = await sb.from("kaynaklar").insert({ tur: f.tur, baslik: f.baslik.trim(), aciklama: f.aciklama.trim() || null,
    baglanti: f.baglanti.trim() || null, sira: D.sources.filter(k => k.tur === f.tur).length }).select().single();
  if (error) throw error;
  D.sources.push(data);
}

export async function saveKey(k) {
  if (D.settings?.bildirim_anahtar) return;
  const row = { id: true, bildirim_url: null, bildirim_anahtar: k };
  ok(await sb.from("ayarlar").upsert(row)); D.settings = row;
}

export async function submitSettings(f) {
  const url = f.url.trim();
  if (url && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) throw new Error("Adres script.google.com ile başlamalı ve /exec ile bitmeli.");
  const row = { id: true, bildirim_url: url || null, bildirim_anahtar: D.settings?.bildirim_anahtar };
  if (!row.bildirim_anahtar) throw new Error("Önce \"Kodu kopyala\" düğmesiyle betiği kurun.");
  ok(await sb.from("ayarlar").upsert(row));
  D.settings = row;
}

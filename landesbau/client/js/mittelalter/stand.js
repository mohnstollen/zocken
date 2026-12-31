// Spielstand sichern: im Browser und, wenn die Seite als Claude-Artifact läuft, zusätzlich dort (für andere Geräte)
const KEY = 'landesbau.mittelalter'; let ablage = null, letzte = 0, wartet = null, jetzt = null;
const gut = s => s && s.v === 1 && Array.isArray(s.orte) && Number.isFinite(s.monat) ? s : null, lies = t => { try { return gut(JSON.parse(t)); } catch { return null; } };
export function lade() { let s = jetzt; if (!s) try { s = lies(localStorage.getItem(KEY)); } catch { /* Speicher gesperrt */ } const h = gut(globalThis.claude?.hot?.data?.spiel); return h && (!s || h.wann > s.wann) ? h : s; }
export function sichere(st, gleich) {
  jetzt = st; st.wann = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* dann eben ohne */ }
  if (!ablage || wartet) return; wartet = setTimeout(async () => { wartet = null; letzte = Date.now(); try { await ablage.set({ stand: JSON.stringify(jetzt), wann: jetzt.wann }); } catch { /* später wieder */ } }, gleich ? 300 : Math.max(300, 20000 - (Date.now() - letzte)));
}
/** Neuerer Stand von einem anderen Gerät? Ruft neu(stand) auf, sobald er da ist. */
export async function verbinde(neu) {
  const c = globalThis.claude; if (!c?.use) return; try { c.hot?.snapshot?.(() => ({ spiel: jetzt })); const [db, user] = await Promise.all([c.use('db'), c.use('user')]); const id = await user?.id?.(); if (!db || !id) return; const doc = db.doc(`data/users/${id}/mittelalter`); let s;
    // Ein zwischengespeicherter Stand kann veraltet sein: dann noch einmal fragen, sonst würde ein neuerer überschrieben
    for (let n = 0; n < 6; n++) { s = await doc.get(); if (!s.metadata?.fromCache) break; await new Promise(r => setTimeout(r, 4000)); } if (s.metadata?.fromCache) return;
    if (s.exists) { const d = lies(s.data()?.stand); if (d) await neu(d); } ablage = doc; if (jetzt) sichere(jetzt); } catch { /* ohne Ablage weiterspielen */ }
}

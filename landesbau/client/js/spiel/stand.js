// Spielstand sichern: im Browser und, wenn die Seite als Claude-Artifact läuft, zusätzlich dort (für andere Geräte).
// Jede Epoche jedes Landes hat ihren eigenen Stand; name ist der Schlüssel, heiss der Name im Schnappschuss des Artifacts, kasse der Vorrat, an dem man den Stand der Epoche erkennt.
import { LAND } from '../land.js';
const alle = [];
export class Stand {
  constructor(name, heiss, kasse) { name = LAND.vorsatz + name; heiss = LAND.vorsatz + heiss; Object.assign(this, { name, heiss, kasse, key: 'landesbau.' + name, ablage: null, letzte: 0, wartet: null, jetzt: null }); alle.push(this); }
  gut(s) { return s && s.v === 1 && Array.isArray(s.orte) && Number.isFinite(s.monat) && Number.isFinite(s.gut?.[this.kasse]) ? s : null; }
  lies(t) { try { return this.gut(JSON.parse(t)); } catch { return null; } }
  lade() { let s = this.jetzt; if (!s) try { s = this.lies(localStorage.getItem(this.key)); } catch { /* Speicher gesperrt */ } const h = this.gut(globalThis.claude?.hot?.data?.[this.heiss]); return h && (!s || h.wann > s.wann) ? h : s; }
  sichere(st, gleich) {
    this.jetzt = st; st.wann = Date.now(); try { localStorage.setItem(this.key, JSON.stringify(st)); } catch { /* dann eben ohne */ }
    if (!this.ablage || this.wartet) return; this.wartet = setTimeout(async () => { this.wartet = null; this.letzte = Date.now(); try { await this.ablage.set({ stand: JSON.stringify(this.jetzt), wann: this.jetzt.wann }); } catch { /* später wieder */ } }, gleich ? 300 : Math.max(300, 20000 - (Date.now() - this.letzte)));
  }
  /** Neuerer Stand von einem anderen Gerät? Ruft neu(stand) auf, sobald er da ist. */
  async verbinde(neu) {
    const c = globalThis.claude; if (!c?.use) return; try { c.hot?.snapshot?.(() => Object.fromEntries(alle.filter(s => s.jetzt).map(s => [s.heiss, s.jetzt]))); const [db, user] = await Promise.all([c.use('db'), c.use('user')]); const id = await user?.id?.(); if (!db || !id) return; const doc = db.doc(`data/users/${id}/${this.name}`); let s;
      // Ein zwischengespeicherter Stand kann veraltet sein: dann noch einmal fragen, sonst würde ein neuerer überschrieben
      for (let n = 0; n < 6; n++) { s = await doc.get(); if (!s.metadata?.fromCache) break; await new Promise(r => setTimeout(r, 4000)); } if (s.metadata?.fromCache) return;
      if (s.exists) { const d = this.lies(s.data()?.stand); if (d) await neu(d); } this.ablage = doc; if (this.jetzt) this.sichere(this.jetzt); } catch { /* ohne Ablage weiterspielen */ }
  }
}

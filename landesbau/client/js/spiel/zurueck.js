// Rückgängig: merkt sich den ganzen Spielstand vor jedem Bau und holt ihn zurück. Ohne Grafik, damit die Tests es prüfen können.
// Zurück geht es nur eine Weile (FRIST in Monaten). Wer ein Ereignis entschieden hat, bleibt dabei.
export const FRIST = 24, TIEFE = 12;
export class Zurueck {
  constructor() { this.L = []; }
  leer() { this.L = []; }
  /** Vor dem Handeln aufrufen: gibt den Stand als Text, den merke() nach dem Erfolg ablegt */
  bild(st) { return JSON.stringify(st); }
  merke(text, was, monat, f) { this.L.push({ text, was, monat, f }); if (this.L.length > TIEFE) this.L.shift(); }
  /** Was sich gerade zurücknehmen lässt, oder null */
  letzter(st) { const e = this.L[this.L.length - 1]; if (e && st.monat - e.monat > FRIST) this.L = []; return this.L.length ? e : null; }
  /** Den Stand von vor dem letzten Bau holen: { st, was, f } oder null */
  nimm(st) { const e = this.letzter(st); if (!e) return null; this.L.pop(); const alt = JSON.parse(e.text); delete alt.lehre; return { st: alt, was: e.was, f: e.f }; }
}

// Zeitrechnung der DDR-Epoche: Das Spiel beginnt im Juli 1952
export const AB = 6, START = 1952, jahrzahl = m => START + Math.floor((m + AB) / 12);
/** Spielmonat zu einem Datum, zum Beispiel am(1961, 8) */
export const am = (jahr, monat) => (jahr - START) * 12 + monat - 1 - AB;

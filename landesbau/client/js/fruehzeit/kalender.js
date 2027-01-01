// Zeitrechnung der Frühzeit: Das Spiel beginnt im März 881
export const AB = 2, START = 881, jahrzahl = m => START + Math.floor((m + AB) / 12);
/** Spielmonat zu einem Datum, zum Beispiel am(929, 2) */
export const am = (jahr, monat) => (jahr - START) * 12 + monat - 1 - AB;

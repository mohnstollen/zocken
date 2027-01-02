// Zeitrechnung der Frühzeit in Berlin: Das Spiel beginnt im März 1110
export const AB = 2, START = 1110, jahrzahl = m => START + Math.floor((m + AB) / 12);
/** Spielmonat zu einem Datum, zum Beispiel am(1157, 6) */
export const am = (jahr, monat) => (jahr - START) * 12 + monat - 1 - AB;

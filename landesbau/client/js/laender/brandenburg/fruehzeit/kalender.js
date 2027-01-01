// Zeitrechnung der Frühzeit in Brandenburg: Das Spiel beginnt im März 940
export const AB = 2, START = 940, jahrzahl = m => START + Math.floor((m + AB) / 12);
/** Spielmonat zu einem Datum, zum Beispiel am(983, 7) */
export const am = (jahr, monat) => (jahr - START) * 12 + monat - 1 - AB;

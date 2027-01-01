// Zeitrechnung der Frühzeit in Thüringen: Das Spiel beginnt im März 483
export const AB = 2, START = 483, jahrzahl = m => START + Math.floor((m + AB) / 12);
/** Spielmonat zu einem Datum, zum Beispiel am(531, 9) */
export const am = (jahr, monat) => (jahr - START) * 12 + monat - 1 - AB;

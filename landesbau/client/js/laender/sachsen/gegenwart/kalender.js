// Zeitrechnung der Gegenwart: Das Spiel beginnt im Oktober 1990
export const AB = 9, START = 1990, jahrzahl = m => START + Math.floor((m + AB) / 12);
/** Spielmonat zu einem Datum, zum Beispiel am(2002, 8) */
export const am = (jahr, monat) => (jahr - START) * 12 + monat - 1 - AB;

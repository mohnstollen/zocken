// Was das gewählte Land zur Epoche Frühzeit beiträgt: Gebiete, Startwerte, Aufträge, Ereignisse, Texte. Liegt in laender/<Land>/fruehzeit/.
import { lade } from '../land.js';
export const { AB, START, jahrzahl, am, GEBIETE, QUELLE, FELSEN, STAEDTE, NAMEN, ORTSNAMEN, AUFTRAEGE, EREIGNISSE, TEXTE } = await lade('fruehzeit', ['kalender', 'inhalt', 'namen', 'auftraege', 'ereignisse', 'texte']);

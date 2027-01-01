// Was das gewählte Land zur Epoche Mittelalter beiträgt: Gebiete, Startwerte, Aufträge, Ereignisse, Texte. Liegt in laender/<Land>/mittelalter/.
import { lade } from '../land.js';
export const { GEBIETE, START, ERZ, NAMEN, AUFTRAEGE, EREIGNISSE, TEXTE } = await lade('mittelalter', ['inhalt', 'auftraege', 'ereignisse', 'texte']);

// Frühzeit in Berlin: die Sprewanen in Köpenick, bis 1157 der Markgraf die Burg Spandau nimmt
import './land-berlin.js';
import { pruefe } from './pruefe-fruehzeit.js';

pruefe({ von: 1110, ende: [1157, 6], endzeit: 'Sommer 1157', abseits: 'kaulsdorf', nah: 'koepenick', nachbar: 'koepenick', fern: 'spandau', dorf: 'Glienicke', quelle: [13.633, 52.418], namen: /^[A-ZÄÖÜ][a-zäöüß]+$/, bezirke: 10, anzahl: 12, echt: 1, sitzgebiet: [1, 3], jahre: 60, feste: { pribislaw: 'Frühling 1127', kreuzzug: 'Sommer 1147', petrissa: 'Frühling 1150', jaxa: 'Frühling 1154', schildhorn: 'Sommer 1157' } });

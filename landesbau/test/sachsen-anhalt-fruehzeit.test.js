// Frühzeit in Sachsen-Anhalt: die Zeit der Himmelsscheibe
import './land-sachsen-anhalt.js';
import { pruefe } from './pruefe-fruehzeit.js';

pruefe({ von: 1648, ende: [1600, 9], endzeit: 'Herbst 1600 v. Chr.', abseits: 'querfurt', nah: 'querfurt', nachbar: 'dieskau', fern: 'halberstadt', dorf: 'Brachwitz', quelle: [11.52, 51.2839], namen: /(leben|stedt|städt|ungen|ingen|itz|beck|au|ow|mer|ede)$/, bezirke: 10, anzahl: 400, jahre: 55, feste: { boegen: 'Sommer 1640 v. Chr.', schiff: 'Frühling 1626 v. Chr.', sonne: 'Sommer 1607 v. Chr.', scheibe: 'Herbst 1600 v. Chr.' } });

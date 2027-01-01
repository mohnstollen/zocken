// Industriezeit in Sachsen-Anhalt
import './land-sachsen-anhalt.js';
import { pruefe } from './pruefe-industrie.js';

pruefe({ beginn: 'Sommer 1838', strecke: ['magdeburg', 'schoenebeck', 'koethen', 'halle'], km: [14, 19], luftlinie: 76, abseits: 'haldensleben', ohnekohle: 'koethen', normal: [['blankenburg', 'halberstadt'], ['quedlinburg', 'thale']], fremd: 'stendal', klein: 'wanzleben', gross: 'halle', nachbar: 'koethen', still: ['haldensleben', 'magdeburg'], ohne: 30000, zechen: 12, netz: [['magdeburg', 'schoenebeck'], ['schoenebeck', 'koethen'], ['koethen', 'halle']], ziel: 1.5e6, feste: { turnen: 'Sommer 1842', kali: 'Herbst 1861', chemie: 'Herbst 1893', wurst: 'Sommer 1896', brocken: 'Frühling 1899', deich: 'Winter 1909' } });

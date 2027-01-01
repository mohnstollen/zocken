// Industriezeit in Thüringen
import './land-thueringen.js';
import { pruefe } from './pruefe-industrie.js';

pruefe({ beginn: 'Sommer 1844', strecke: ['weimar', 'erfurt', 'gotha', 'eisenach'], km: [20, 28], luftlinie: 71, abseits: 'arnstadt', ohnekohle: 'gotha', normal: [['suhl', 'meiningen'], ['arnstadt', 'ilmenau']], fremd: 'gera', klein: 'apolda', gross: 'erfurt', nachbar: 'weimar', still: ['arnstadt', 'ohrdruf'], ohne: 28000, zechen: 12, netz: [['weimar', 'erfurt'], ['erfurt', 'gotha'], ['gotha', 'eisenach']], ziel: 1e6, feste: { kindergarten: 'Herbst 1851', schlacht: 'Sommer 1866', duden: 'Herbst 1872', gotha: 'Frühling 1875', denkmal: 'Sommer 1896', auto: 'Herbst 1898' } });

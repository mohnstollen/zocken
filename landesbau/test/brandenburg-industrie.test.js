// Industriezeit in Brandenburg, mit Berlin als großem Nachbarn
import './land-brandenburg.js';
import { pruefe } from './pruefe-industrie.js';

pruefe({ beginn: 'Frühling 1838', strecke: ['berlin', 'potsdam', 'werder', 'brandenburg'], km: [30, 36], winzig: 150, luftlinie: 59, abseits: 'bernau', ohnekohle: 'brandenburg', normal: [['berlin', 'teltow'], ['potsdam', 'beelitz']], fremd: 'cottbus', klein: 'ketzin', gross: 'potsdam', nachbar: 'berlin', still: ['nauen', 'potsdam'], ohne: 25000, zechen: 12, netz: [['berlin', 'potsdam'], ['potsdam', 'werder'], ['werder', 'brandenburg']], ziel: 1e6, feste: { revolution: 'Frühling 1848', bluete: 'Frühling 1879', lilienthal: 'Sommer 1891', nauen: 'Sommer 1906', koepenick: 'Herbst 1906', film: 'Winter 1912' } });

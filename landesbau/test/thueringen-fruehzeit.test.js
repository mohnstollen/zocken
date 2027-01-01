// Frühzeit in Thüringen
import './land-thueringen.js';
import { pruefe } from './pruefe-fruehzeit.js';

pruefe({ von: 483, ende: [531, 9], endzeit: 'Herbst 531', abseits: 'monraburg', nah: 'monraburg', nachbar: 'tretenburg', fern: 'oechsen', dorf: 'Gispersleben', quelle: [10.447, 51.16], namen: /(leben|stedt|städt|ungen|ingen|mar)$/, bezirke: 10, anzahl: 200, jahre: 50, feste: { brief: 'Frühling 507', amalaberga: 'Sommer 510', tisch: 'Herbst 517', unstrut: 'Herbst 531' } });

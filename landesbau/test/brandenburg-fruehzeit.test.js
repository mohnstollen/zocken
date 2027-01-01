// Frühzeit in Brandenburg: die Stämme an Havel und Spree, vom Tribut bis zum Aufstand von 983
import './land-brandenburg.js';
import { pruefe } from './pruefe-fruehzeit.js';

pruefe({ von: 940, ende: [983, 7], endzeit: 'Sommer 983', abseits: 'rathenow', nah: 'rathenow', nachbar: 'brandenburg', fern: 'spandau', dorf: 'Milow', quelle: [12.5453, 52.4178], namen: /(ow|itz|in|itzsch|stein|hain)$/, bezirke: 10, anzahl: 400, jahre: 55, feste: { bistum: 'Herbst 948', recknitz: 'Herbst 955', gero: 'Sommer 963', ibrahim: 'Sommer 965', aufstand: 'Sommer 983' } });

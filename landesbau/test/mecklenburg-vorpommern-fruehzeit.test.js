// Frühzeit in Mecklenburg-Vorpommern: die Ranen auf Rügen, bis die Dänen 1168 Arkona erobern
import './land-mecklenburg-vorpommern.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefe } from './pruefe-fruehzeit.js';

pruefe({ von: 1121, ende: [1168, 6], endzeit: 'Sommer 1168', abseits: 'barth', nah: 'tribsees', nachbar: 'tribsees', fern: 'garz', dorf: 'Rakow', quelle: [13.32, 54.67], namen: /(ow|itz|in|itzsch|stein|hain)$/, bezirke: 10, anzahl: 600, jahre: 60, feste: { otto: 'Frühling 1128', erik: 'Sommer 1136', kreuzzug: 'Sommer 1147', niklot: 'Sommer 1160', arkona: 'Sommer 1168' } });

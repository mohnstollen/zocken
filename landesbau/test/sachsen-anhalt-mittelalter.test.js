// Mittelalter in Sachsen-Anhalt
import './land-sachsen-anhalt.js';
import { pruefe } from './pruefe-mittelalter.js';

pruefe({ gebiet: { magdeburg: 0, halle: 0, halberstadt: 1, zerbst: 2, naumburg: 3, stendal: 4 }, strassen: ['Alte Salzstraße', 'Hellweg', 'Via Regia', 'Straße nach Halle'], abseits: 'burg', gross: 'magdeburg', weg: ['magdeburg', 'haldensleben'], bruecken: 0, weit: ['haldensleben', 'halle'], erz: 'hettstedt', dorf: 'Ottersleben', nachbar: 'magdeburg', staedte: 3, feste: { dombrand: 'Frühling 1207', spiegel: 'Herbst 1224', stifter: 'Frühling 1249' } });

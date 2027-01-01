// Mittelalter in Thüringen
import './land-thueringen.js';
import { pruefe } from './pruefe-mittelalter.js';

pruefe({ gebiet: { erfurt: 0, saalfeld: 1, nordhausen: 2, altenburg: 3, meiningen: 4 }, strassen: ['Via Regia', 'Kupferstraße', 'Via Imperii'], abseits: 'muehlhausen', gross: 'erfurt', weg: ['erfurt', 'weissensee'], bruecken: 1, weit: ['eisenach', 'koelleda'], erz: 'ilmenau', dorf: 'Vieselbach', nachbar: 'erfurt', staedte: 2, feste: { saenger: 'Sommer 1207', elisabeth: 'Frühling 1226', erbe: 'Frühling 1247' } });

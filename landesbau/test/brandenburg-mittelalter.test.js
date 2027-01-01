// Mittelalter in Brandenburg: die Mark der Brüder Johann und Otto
import './land-brandenburg.js';
import { pruefe } from './pruefe-mittelalter.js';

pruefe({ gebiet: { brandenburg: 0, spandau: 0, berlin: 1, jueterbog: 1, perleberg: 2, neuruppin: 2, prenzlau: 3, frankfurt: 4, cottbus: 4 }, strassen: ['Straße von Magdeburg zur Oder', 'Straße nach Leipzig', 'Straße nach Hamburg', 'Straße nach Stettin', 'Niedere Straße'], abseits: 'rathenow', gross: 'brandenburg', weg: ['brandenburg', 'rathenow'], bruecken: 0, weit: ['rathenow', 'treuenbrietzen'], dorf: 'Bagow', nachbar: 'brandenburg', staedte: 3, feste: { tor: 'Sommer 1229', berlin: 'Herbst 1237', mongolen: 'Frühling 1241', frankfurt: 'Sommer 1253', mariensee: 'Herbst 1258' } });

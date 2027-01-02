// Mittelalter in Berlin: zwei kleine Städte an der Spree und viele neue Dörfer
import './land-berlin.js';
import { pruefe } from './pruefe-mittelalter.js';

pruefe({ gebiet: { mitte: 0, spandau: 0, pankow: 0, tempelhof: 0, buch: 1, marzahn: 1, britz: 2, zehlendorf: 2, koepenick: 3, kaulsdorf: 3, gatow: 4, tegel: 4 }, strassen: ['Straße nach Hamburg', 'Straße nach Köpenick', 'Straße nach Frankfurt', 'Straße nach Leipzig', 'Straße nach Stettin', 'Straße nach Potsdam'], abseits: 'pankow', gross: 'mitte', hebe: true, weg: ['mitte', 'pankow'], bruecken: 0, weit: ['staaken', 'mitte'], dorf: 'Pankow', nachbar: 'mitte', staedte: 1, feste: { symeon: 'Winter 1244', teltow: 'Herbst 1245', moenche: 'Frühling 1250', frankfurt: 'Sommer 1253', teilung: 'Sommer 1258', baecker: 'Sommer 1272' } });

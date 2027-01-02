// Karte von Brandenburg
import './land-brandenburg.js';
import { pruefe, zusammen } from './pruefe-karte.js';

pruefe({
  flaeche: 30546, punkte: [[13.0645, 52.3906, 48.3171, 52.5016], [13.405, 52.52, 57.7117, 46.9711], [14.55, 52.342, 88.7373, 55.3309], [11.47, 53.09, 6.454, 19.757]], berg: ['rabenstein', 120], tal: ['schwedt', 12],
  namen: { brandenburg: ['Brennabor', 'Brandenburg', 'Brandenburg', 'Brandenburg', 'Brandenburg an der Havel'], berlin: [false, 'Berlin und Cölln', 'Berlin', 'Berlin (Ost und West)', 'Berlin'], eisenhuettenstadt: [false, 'Fürstenberg', 'Fürstenberg (Oder)', 'Eisenhüttenstadt', 'Eisenhüttenstadt'] }, bleibt: [['potsdam', 'sanssouci', 'sanssouci'], ['schwedt', 'erdoel', 'erdoel'], ['eisenhuettenstadt', 'eko', 'eko']],
  gross: ['cottbus', [1910, 48643], [1990, 125891]], klein: 'lebus', see: 'Cottbuser Ostsee', talsperre: 'Talsperre Spremberg', tagebau: 1, wege: ['Straße von Magdeburg zur Oder', 'Straße nach Leipzig', 'Straße nach Hamburg', 'Straße nach Stettin', 'Niedere Straße'], luecke: false, mehr: 1.1,
  innen: [13.405, 52.52], kanal: [['Finowkanal', 1746], ['Teltowkanal', 1906], ['Oder-Havel-Kanal', 1914], ['Havelkanal', 1952]],
});
zusammen('brandenburg');

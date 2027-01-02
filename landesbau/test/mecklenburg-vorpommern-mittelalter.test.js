// Mittelalter in Mecklenburg und Vorpommern: Heinrich Borwin, Heringe und Koggen
import './land-mecklenburg-vorpommern.js';
import { pruefe } from './pruefe-mittelalter.js';

pruefe({ gebiet: { rostock: 0, wismar: 0, schwerin: 1, boizenburg: 1, guestrow: 2, parchim: 2, stralsund: 3, bergen: 3, greifswald: 4, neubrandenburg: 4 }, strassen: ['Küstenstraße der Hanse', 'Weg nach Brandenburg', 'Landweg durch Stargard'], abseits: 'buetzow', gross: 'rostock', weg: ['rostock', 'buetzow'], bruecken: 0, weit: ['ribnitz', 'gadebusch'], dorf: 'Parkentin', nachbar: 'doberan', staedte: 3, feste: { koenig: 'Frühling 1223', enkel: 'Frühling 1235', fackeln: 'Sommer 1249', bischof: 'Frühling 1255', hanse: 'Herbst 1259' } });

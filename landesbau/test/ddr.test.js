// DDR-Zeit in Sachsen
import assert from 'node:assert/strict';
import * as R from '../client/js/ddr/regeln.js';
import { pruefe } from './pruefe-ddr.js';

pruefe({ gross: 'leipzig', stufe: 1, bloecke: 2, tief: 10, strasse: ['leipzig', 'wurzen'], dorf: 'zwenkau', kohlestadt: 'borna', ohnekohle: [2, 'oschatz'], klein: ['grimma', 'wurzen'], fern: ['freiberg', 'mittweida'], ziel: 5e5, laune: 75, mehr: [
  ['Karl-Marx-Stadt heißt von Mai 1953 bis Juni 1990 so', ({ neu, ort, monate }) => { const { st } = neu(), name = () => ort(st, 'chemnitz').name; assert.equal(name(), 'Chemnitz'); monate(st, R.am(1953, 5)); assert.equal(name(), 'Karl-Marx-Stadt'); st.monat = R.am(1990, 6) - 1; monate(st, 1); assert.equal(name(), 'Chemnitz'); }],
] });

// „Zeig mir“ in Berlin
import './land-berlin.js';
import { pruefe } from './pruefe-rat.js';

pruefe({ abseits: 'kaulsdorf', strecke: ['mitte', 'schoeneberg', 'steglitz', 'zehlendorf'], vorher: { silber: 4 } });

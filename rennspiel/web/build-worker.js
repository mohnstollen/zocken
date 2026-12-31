import { buildTrack } from '../shared/build.js';
onmessage = e => { try { postMessage({ data: buildTrack(e.data.spec, e.data.id) }); } catch (x) { postMessage({ error: x.message }); } };

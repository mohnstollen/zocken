// Mitgelieferte Fantasie-Sponsoren. Eigene legt man im Spiel an (Server: data/sponsors.json).
export const BUILTIN = [['zocken', 'ZOCKEN', '#ffd400', '#15171b'], ['pireifen', 'PI-REIFEN', '#c4122e', '#ffffff'], ['himbeer', 'HIMBEER OIL', '#7a1f4b', '#ffd9ea'], ['bratwurst', 'Bratwurst Ecke', '#ffffff', '#b3261e'], ['lanparty', 'LAN PARTY', '#0b3d91', '#ffffff'], ['kabelsalat', 'KABELSALAT', '#1d7a46', '#ffffff'], ['ohm', 'Ω OHM', '#111111', '#ffd400'], ['ringfrei', 'RING FREI!', '#ffffff', '#111111']].map(([id, text, bg, fg]) => ({ id, text, bg, fg }));
export const AD_MODES = { mix: 'Gemischt', eigene: 'Nur eigene', standard: 'Nur mitgelieferte' }, SLOTS = { seite: 'Seite', haube: 'Haube', heck: 'Heck' };
export const MAX_SPONSORS = 24;
// Welche Sponsoren hängen an der Bande und fahren auf den KI-Autos?
export function activeSponsors(S) { const own = S?.list || []; return S?.mode === 'standard' || !own.length ? BUILTIN : S.mode === 'eigene' ? own : [...own, ...BUILTIN]; }

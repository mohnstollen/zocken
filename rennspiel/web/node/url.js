// Ersatz für node:url: Adressen innerhalb des Spiels werden zu Pfaden ab /
const BASE = new URL('../../', import.meta.url).pathname;
export const fileURLToPath = u => '/' + decodeURIComponent(new URL(u).pathname).slice(BASE.length);

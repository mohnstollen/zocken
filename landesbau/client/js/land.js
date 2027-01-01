// Welches Land gerade dran ist. Auf der Seite steht es im <html>-Tag (data-land), in den Tests in der Umgebungsvariable LANDESBAU.
// Alles, was nur ein Land angeht, liegt in laender/<Land>/. Regeln, Darstellung und Bedienung sind für alle Länder gleich.
const ID = globalThis.document?.documentElement.dataset.land || globalThis.process?.env.LANDESBAU || 'sachsen';
export const { LAND } = await import(`./laender/${ID}/land.js`);
/** Inhalte einer Epoche aus laender/<Land>/<Epoche>/, alle Dateien zusammen */
export const lade = async (epoche, dateien) => Object.assign({}, ...await Promise.all(dateien.map(d => import(`./laender/${ID}/${epoche}/${d}.js`))));
/** Texte zu den Bauwerken, die man antippen kann */
export const sehenswertes = () => import(`./laender/${ID}/sehenswert.js`);

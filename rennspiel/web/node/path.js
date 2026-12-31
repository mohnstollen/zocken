// Ersatz für node:path
const norm = p => { const o = []; for (const s of p.split('/')) if (s === '..') o.pop(); else if (s && s !== '.') o.push(s); return '/' + o.join('/'); };
const join = (...p) => norm(p.join('/'));
export default { join, resolve: join, dirname: p => norm(p + '/..'), extname: p => (/\.[^./]+$/.exec(p) || [''])[0], sep: '/' };

// Ersatz für node:crypto. Der Hash dient nur als Versionsmarke für Plugin-Dateien.
const hex = a => [...a].map(b => b.toString(16).padStart(2, '0')).join('');
export default {
  randomBytes: n => { const a = crypto.getRandomValues(new Uint8Array(n)); return { toString: () => hex(a) }; },
  createHash() { let h = 5381; return { update(s) { for (const c of s) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return this; }, digest: () => h.toString(16).padStart(10, '0') }; },
};

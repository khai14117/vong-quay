/* Pure helpers: parsing, ordering, random pick, share links, CSV export. */
const Feat = (() => {
  const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  const parse = t => t.split(/[\n,;]+/).map(s => s.trim().replace(/^"|"$/g, '').trim()).filter(Boolean);
  function shuffle(a) {                                               // Fisher–Yates with crypto randomness
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const dedupe = a => { const seen = new Set(); return a.filter(e => { const k = e.name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); };
  const sort = a => a.slice().sort((x, y) => x.name.localeCompare(y.name, 'vi', { sensitivity: 'base' }));
  function pick(a) {                                                  // weighted random pick, no animation
    let r = rnd() * a.reduce((s, e) => s + e.w, 0);
    for (const e of a) if ((r -= e.w) < 0) return e;
    return a[a.length - 1];
  }
  const encode = a => btoa(unescape(encodeURIComponent(JSON.stringify(a.map(e => [e.name, e.w])))));
  function decode(h) {
    try { return JSON.parse(decodeURIComponent(escape(atob(h)))).map(([name, w]) => ({ name: String(name), w: w > 0 ? +w : 1 })); }
    catch { return null; }
  }
  const csv = rows => rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  function download(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }));
    a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return { parse, shuffle, dedupe, sort, pick, encode, decode, csv, download };
})();

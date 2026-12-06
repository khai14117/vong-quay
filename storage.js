/* LocalStorage wrapper: one JSON blob, safe against corrupt data or blocked storage. */
const Store = (() => {
  const KEY = 'wheel-of-names.v1';
  const defaults = () => ({
    entries: ['An', 'Bình', 'Chi', 'Dũng', 'Hà'].map((name, i) => ({ id: 'd' + i, name, w: 1 })),
    theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    palette: 'vivid', duration: 6, removeWinner: false, history: []
  });
  function load() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* corrupt: use defaults */ }
    const o = Object.assign(defaults(), saved);
    if (!Array.isArray(o.entries)) o.entries = [];
    if (!Array.isArray(o.history)) o.history = [];
    return o;
  }
  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('Storage unavailable', e); }
  }
  return { load, save, defaults };
})();

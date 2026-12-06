(() => {
  const $ = id => document.getElementById(id);
  const S = Store.load();
  let removed = [], winner = null;                                    // removed = undo stack
  const uid = () => Math.random().toString(36).slice(2, 9);
  const mk = (name, w = 1) => ({ id: uid(), name: String(name).slice(0, 200), w: w > 0 ? +w : 1 });
  const save = () => Store.save(S);
  const plural = n => `${n} name${n === 1 ? '' : 's'}`;

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 2400);
  }
  function sync() { Wheel.set(S.entries, S.palette); renderList(); save(); }

  function renderList() {
    const ul = $('list'); ul.textContent = '';
    S.entries.forEach(e => {
      const li = document.createElement('li');
      const n = document.createElement('input'); n.className = 'n'; n.value = e.name; n.maxLength = 200; n.setAttribute('aria-label', 'Name');
      n.onchange = () => { const v = n.value.trim(); if (!v) { toast('Name cannot be empty'); n.value = e.name; return; } e.name = v; sync(); };
      const w = document.createElement('input'); w.className = 'w'; w.type = 'number'; w.min = '0.1'; w.step = 'any'; w.value = e.w; w.title = 'Weight: higher = bigger slice'; w.setAttribute('aria-label', 'Weight');
      w.onchange = () => { const v = parseFloat(w.value); if (!(v > 0)) { toast('Weight must be greater than 0'); w.value = e.w; return; } e.w = v; sync(); };
      const d = document.createElement('button'); d.textContent = '✕'; d.title = 'Delete'; d.setAttribute('aria-label', 'Delete ' + e.name); d.onclick = () => removeEntry(e.id);
      li.append(n, w, d); ul.append(li);
    });
    $('count').textContent = S.entries.length; $('empty').hidden = S.entries.length > 0;
    $('btnUndo').disabled = !removed.length; $('btnSpin').disabled = !S.entries.length;
  }
  function renderHist() {
    const ul = $('hist'); ul.textContent = '';
    if (!S.history.length) { const li = document.createElement('li'); li.className = 'muted'; li.textContent = 'No winners yet.'; ul.append(li); return; }
    S.history.forEach(h => { const li = document.createElement('li'); li.textContent = `${h.name} · ${new Date(h.t).toLocaleString()}`; ul.append(li); });
  }

  function removeEntry(id) {
    const i = S.entries.findIndex(e => e.id === id); if (i < 0) return;
    removed.push({ e: S.entries[i], i }); S.entries.splice(i, 1); sync();
  }
  function add() {
    const names = Feat.parse($('newName').value);
    if (!names.length) return toast('Type or paste at least one name');
    names.forEach(n => S.entries.push(mk(n))); $('newName').value = ''; sync(); toast('Added ' + plural(names.length));
  }

  function setBusy(b) { document.body.classList.toggle('busy', b); document.querySelectorAll('.panel,#btnSpin').forEach(p => { p.inert = b; }); }
  async function spin() {
    if (document.body.classList.contains('busy')) return;
    if (!S.entries.length) return toast('Add some names first');
    setBusy(true);
    const i = await Wheel.spin(S.duration);
    setBusy(false);
    if (i < 0) return;
    winner = S.entries[i];                                            // index comes from the pointer position
    S.history.unshift({ name: winner.name, t: Date.now() }); S.history.length = Math.min(S.history.length, 200);
    renderHist(); save();
    $('winName').textContent = winner.name; $('modal').hidden = false; $('mClose').focus(); confetti();
  }
  function closeModal(forceRemove) {                                  // winner is removed only after the result was shown
    $('modal').hidden = true;
    if (winner && (forceRemove || S.removeWinner)) removeEntry(winner.id);
    winner = null;
  }
  function confetti() {
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('i'); s.className = 'conf';
      s.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 80% 60%);animation-delay:${Math.random() * .5}s`;
      $('modal').append(s); setTimeout(() => s.remove(), 3200);
    }
  }
  function applyTheme() { document.documentElement.dataset.theme = S.theme; }
  function syncSettings() {
    $('palette').value = S.palette; $('duration').value = S.duration; $('durVal').textContent = S.duration; $('removeWinner').checked = S.removeWinner; applyTheme();
  }

  $('btnAdd').onclick = add;
  $('newName').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); add(); } };
  $('btnShuffle').onclick = () => { S.entries = Feat.shuffle(S.entries); sync(); };
  $('btnSort').onclick = () => { S.entries = Feat.sort(S.entries); sync(); };
  $('btnDedupe').onclick = () => { const n = S.entries.length; S.entries = Feat.dedupe(S.entries); sync(); toast(`Removed ${n - S.entries.length} duplicate(s)`); };
  $('btnUndo').onclick = () => { const r = removed.pop(); if (r) { S.entries.splice(Math.min(r.i, S.entries.length), 0, r.e); sync(); } };
  $('btnClear').onclick = () => { if (S.entries.length && confirm('Remove all names from the wheel?')) { S.entries = []; removed = []; sync(); } };
  $('btnSpin').onclick = spin;
  $('btnQuick').onclick = () => toast(S.entries.length ? '🎲 ' + Feat.pick(S.entries).name : 'Add some names first');
  $('btnShare').onclick = async () => {
    const url = location.href.split('#')[0] + '#' + Feat.encode(S.entries);
    try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { prompt('Copy this link:', url); }
  };
  $('btnFull').onclick = () => {
    const el = $('stage');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => toast('Fullscreen unavailable'));
    else toast('Fullscreen not supported');
  };
  $('btnTheme').onclick = () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; applyTheme(); save(); };
  $('palette').onchange = e => { S.palette = e.target.value; sync(); };
  $('duration').oninput = e => { S.duration = +e.target.value; $('durVal').textContent = S.duration; save(); };
  $('removeWinner').onchange = e => { S.removeWinner = e.target.checked; save(); };
  $('btnReset').onclick = () => {
    if (!confirm('Reset theme, palette, spin time and options? Your names and history are kept.')) return;
    const d = Store.defaults(); Object.assign(S, { theme: d.theme, palette: d.palette, duration: d.duration, removeWinner: d.removeWinner });
    syncSettings(); sync(); toast('Settings reset');
  };
  $('mAgain').onclick = () => { closeModal(); spin(); };
  $('mRemove').onclick = () => closeModal(true);
  $('mClose').onclick = () => closeModal();
  $('modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  $('file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const names = Feat.parse(await f.text()); names.forEach(n => S.entries.push(mk(n)));
    e.target.value = ''; sync(); toast('Imported ' + plural(names.length));
  };
  $('expNames').onclick = () => Feat.download('names.csv', Feat.csv([['name', 'weight'], ...S.entries.map(e => [e.name, e.w])]));
  $('expHist').onclick = () => Feat.download('history.csv', Feat.csv([['winner', 'time'], ...S.history.map(h => [h.name, new Date(h.t).toISOString()])]));
  $('clrHist').onclick = () => { if (S.history.length && confirm('Clear winner history?')) { S.history = []; renderHist(); save(); } };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('modal').hidden) closeModal();
    else if (e.code === 'Space' && $('modal').hidden && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)) { e.preventDefault(); spin(); }
  });

  if (location.hash.length > 1) {                                     // shared list in URL hash
    const d = Feat.decode(location.hash.slice(1));
    if (d && d.length) S.entries = d.map(x => mk(x.name, x.w));
  }
  Wheel.init($('wheel'), document.querySelector('.wheelwrap'));
  syncSettings(); renderHist(); sync();
})();

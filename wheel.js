/* Canvas wheel. The winner is ALWAYS read from the final rotation via indexAt(),
   i.e. from the segment under the fixed pointer, never chosen separately. */
const Wheel = (() => {
  const TAU = Math.PI * 2;
  const PAL = {
    vivid: { c: ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6'], t: '#fff' },
    pastel: { c: ['#fecaca', '#fde68a', '#bbf7d0', '#bfdbfe', '#ddd6fe', '#fbcfe8', '#a7f3d0', '#fed7aa'], t: '#1f2937' },
    ocean: { c: ['#0369a1', '#0e7490', '#0f766e', '#1d4ed8', '#4338ca', '#0284c7'], t: '#fff' },
    rainbow: { c: null, t: '#fff' }
  };
  let cv, ctx, wrap, items = [], pal = 'vivid', rot = 0, busy = false, size = 0, dpr = 1;

  const total = () => items.reduce((s, e) => s + e.w, 0);
  function color(i) {
    const p = PAL[pal] || PAL.vivid;
    if (!p.c) return `hsl(${(i * 137.5) % 360} 65% 45%)`;            // golden-angle hues: neighbours differ
    const n = p.c.length;
    return i && i === items.length - 1 && i % n === 0 ? p.c[n >> 1] : p.c[i % n]; // avoid first/last same colour
  }

  // Pointer is at the top (-90°). In wheel space that is angle (-PI/2 - rot); find which segment contains it.
  function indexAt(r) {
    const a = (((-Math.PI / 2 - r) % TAU) + TAU) % TAU, T = total();
    let acc = 0;
    for (let i = 0; i < items.length; i++) { acc += items[i].w / T * TAU; if (a < acc) return i; }
    return items.length - 1;
  }

  function draw() {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const c = size / 2, r = c - 14, T = total(), p = PAL[pal] || PAL.vivid;
    if (!items.length) {
      ctx.beginPath(); ctx.arc(c, c, r, 0, TAU); ctx.fillStyle = '#9aa0c0'; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `600 ${r * .09}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('Add names to begin', c, c);
    } else {
      ctx.save(); ctx.translate(c, c); ctx.rotate(rot);
      let a = 0;
      items.forEach((e, i) => {
        const sw = e.w / T * TAU;                                     // segment angle is proportional to weight
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a, a + sw); ctx.closePath();
        ctx.fillStyle = color(i); ctx.fill();
        if (items.length < 150) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.stroke(); }
        ctx.save(); ctx.rotate(a + sw / 2);
        const fs = Math.max(6, Math.min(22, sw * r * .5, r * .1));    // fit text to arc height
        ctx.font = `600 ${fs}px "Segoe UI",sans-serif`; ctx.fillStyle = p.t; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        const max = r * .8 - 24; let s = e.name, w = ctx.measureText(s).width;
        if (w > max) {
          s = s.slice(0, Math.max(1, Math.floor(s.length * max / w)));
          while (s.length > 1 && ctx.measureText(s + '…').width > max) s = s.slice(0, -1);
          s += '…';
        }
        ctx.fillText(s, r - 14, 0); ctx.restore();
        a += sw;
      });
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(c, c, r * .09, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#5b5bd6'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c - 15, 1); ctx.lineTo(c + 15, 1); ctx.lineTo(c, 40); ctx.closePath(); // fixed pointer
    ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
  }

  function resize() {
    size = wrap.clientWidth; dpr = window.devicePixelRatio || 1;
    cv.width = cv.height = Math.round(size * dpr);
    draw();
  }

  function spin(seconds) {
    return new Promise(resolve => {
      if (busy || !items.length) return resolve(-1);
      busy = true;
      const f = Array.from(crypto.getRandomValues(new Uint32Array(3)), x => x / 4294967296);
      const start = rot, target = rot + (5 + Math.floor(f[0] * 4)) * TAU + f[1] * TAU; // random final angle
      const dur = seconds * 1000 * (.85 + f[2] * .3), t0 = performance.now();
      const step = now => {
        const t = Math.min(1, (now - t0) / dur);
        rot = start + (target - start) * (1 - Math.pow(1 - t, 4));    // ease-out quartic
        draw();
        if (t < 1) requestAnimationFrame(step);
        else { rot = ((rot % TAU) + TAU) % TAU; busy = false; draw(); resolve(indexAt(rot)); }
      };
      requestAnimationFrame(step);
    });
  }

  function init(canvas, wrapper) {
    cv = canvas; wrap = wrapper; ctx = cv.getContext('2d');
    new ResizeObserver(resize).observe(wrap); resize();
  }
  function set(list, palette) { items = list; pal = palette; draw(); }
  return { init, set, spin, draw };
})();

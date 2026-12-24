// Measures where every taken chess piece really is: on the screen, inside its row, not on the board, the hint or the
// buttons, the two sides apart, and each piece at least 40% visible next to its neighbour. Also checks that the pieces
// that are drawn have the right type and colour and can really be seen. Returns the problems found.
() => {
  const R = e => e.getBoundingClientRect(), bd = R(document.querySelector('.schaak')), tol = 1;
  const hit = (a, b) => a.left < b.right - tol && b.left < a.right - tol && a.top < b.bottom - tol && b.top < a.bottom - tol;
  const inn = q => q.left >= -tol && q.right <= innerWidth + tol && q.top >= -tol && q.bottom <= innerHeight + tol;
  const other = [...document.querySelectorAll('.hint span,.onder button,.bar')].map(R);
  const bad = [], rows = [...document.querySelectorAll('.vang')], st = rows.map(e => [...e.querySelectorAll('svg')].map(R));
  if (!inn(bd) || other.some(o => hit(bd, o))) bad.push('board');
  rows.forEach((e, k) => {
    const box = R(e), s = st[k];
    s.forEach((q, i) => {
      if (!inn(q)) bad.push('off' + k);
      if (hit(q, bd)) bad.push('onboard' + k);
      if (other.some(o => hit(q, o))) bad.push('ontext' + k);
      if (q.left < box.left - tol || q.right > box.right + tol || q.top < box.top - tol || q.bottom > box.bottom + tol) bad.push('outbox' + k);
      if (i) { const v = s[i - 1], z = q.height, step = Math.abs(q.left - v.left) < 1 ? Math.abs(q.top - v.top) : Math.abs(q.top - v.top) < 1 ? Math.abs(q.left - v.left) : z; if (step < z * .4 - .5) bad.push('squeezed' + k); }
      if (q.height < 13.5) bad.push('tiny' + k);
    });
  });
  if (st[0].some(a => st[1].some(b => hit(a, b)))) bad.push('sidestouch');
  // as many pieces drawn as the game really took: the Wiebel's catch first, then yours
  const ch = document.querySelector('.stage').ch, want = [0, 0];
  if (ch) ch.history({ verbose: true }).forEach(m => { if (m.captured) want[m.color === 'b' ? 0 : 1]++; });
  // the right drawings: the type and colour of every piece that was taken (white ones by the Wiebel, blue ones by you)
  const teken = (t, wit) => { const d = document.createElement('div'); d.innerHTML = stuk(t, wit, 1); return d.innerHTML; };
  if (ch) rows.forEach((e, k) => {
    const wil = ch.history({ verbose: true }).filter(m => m.captured && (m.color === 'b') === (k === 0)).map(m => teken(m.captured, k === 0)).sort();
    const is = [...e.querySelectorAll('svg')].map(q => q.outerHTML).sort();
    if (wil.length === is.length && wil.some((w, i) => w !== is[i])) bad.push('wrongpiece' + k);
  });
  // visible: not made invisible, and nothing else on top of the part that sticks out next to its neighbour
  rows.forEach((e, k) => {
    const s = [...e.querySelectorAll('svg')]; s.forEach(q => { q.style.pointerEvents = 'all'; });
    s.forEach((q, i) => {
      for (let n = q; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility !== 'visible' || +c.opacity < .5) { bad.push('hidden' + k); return; } }
      const a = st[k][i]; let raak = 0;
      for (let j = 0; j < 5; j++) for (let l = 0; l < 5; l++) { const t = document.elementFromPoint(a.left + a.width * (j + .5) / 5, a.top + a.height * (l + .5) / 5); if (t && (t === q || q.contains(t))) raak++; }
      if (raak < 8) bad.push('covered' + k);
    });
    s.forEach(q => { q.style.pointerEvents = ''; if (!q.getAttribute('style')) q.removeAttribute('style'); });
  });
  if (!ch || st[0].length !== want[0] || st[1].length !== want[1]) bad.push('count ' + st.map(x => x.length).join('+') + ' instead of ' + want.join('+'));
  return [...new Set(bad)];
}

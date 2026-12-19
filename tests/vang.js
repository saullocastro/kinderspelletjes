// Measures where every taken chess piece really is: on the screen, inside its row, not on the board, the hint or the
// buttons, the two sides apart, and each piece at least 40% visible next to its neighbour. Returns the problems found.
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
  if (!ch || st[0].length !== want[0] || st[1].length !== want[1]) bad.push('count ' + st.map(x => x.length).join('+') + ' instead of ' + want.join('+'));
  return [...new Set(bad)];
}

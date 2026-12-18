// Lists every visible text whose colour is hard to read on its background (contrast below 3:1).
// Text inside drawings (svg, canvas) and in the block editor is left out.
() => {
  const rgb = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(parseFloat); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lum = c => { const f = x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const bgOf = e => { const st = []; for (let n = e; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)) return null; let c = rgb(cs.backgroundColor); if (/gradient/.test(cs.backgroundImage)) { const m = cs.backgroundImage.match(/rgba?\([^)]+\)/g); c = rgb(m[0]); const d = rgb(m[m.length - 1]); c = { r: (c.r + d.r) / 2, g: (c.g + d.g) / 2, b: (c.b + d.b) / 2, a: 1 }; } if (c && c.a > 0) { st.push(c); if (c.a >= .95) break; } } let r = { r: 255, g: 255, b: 255 }; for (let i = st.length - 1; i >= 0; i--) { const c = st[i]; r = { r: c.r * c.a + r.r * (1 - c.a), g: c.g * c.a + r.g * (1 - c.a), b: c.b * c.a + r.b * (1 - c.a) }; } return r; };
  const out = [];
  document.querySelectorAll('body *').forEach(e => {
    if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') return;
    const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' ');
    if (!t) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .6) return;
    if (e.closest('svg,canvas,.blocklyWidgetDiv,.injectionDiv')) return;
    const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) return;
    const c = rgb(cs.color), bg = bgOf(e); if (!bg) return;
    const L1 = lum(c), L2 = lum(bg), k = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    if (k < 3) out.push(t.slice(0, 30) + ' [' + (e.className || e.tagName) + '] ' + k.toFixed(2));
  });
  return out;
}

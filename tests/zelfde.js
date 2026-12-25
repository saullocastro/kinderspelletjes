// Records every text that the page puts on the screen or says, in order. Loaded before the app by zelfde.py.
(() => {
  // Chance is the same in every run
  let s = 1; window.ZAAD = v => { s = v >>> 0 || 1; }; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.LOG = []; const log = (k, t) => { if (t !== undefined && t !== null && t !== '') LOG.push(k + ' ' + t); };
  const zet = (O, naam, k) => { const d = Object.getOwnPropertyDescriptor(O, naam); Object.defineProperty(O, naam, Object.assign({}, d, { set(v) { log(k, v); d.set.call(this, v); } })); };
  zet(Element.prototype, 'innerHTML', 'H'); zet(Node.prototype, 'textContent', 'T'); zet(HTMLInputElement.prototype, 'placeholder', 'P'); zet(HTMLElement.prototype, 'title', 'P'); zet(HTMLElement.prototype, 'innerText', 'T');
  const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { if (/^(aria-|title|alt|placeholder|lang|data-)/.test(n)) log('A ' + n, v); return sa.call(this, n, v); };
  const ih = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (p, h) { log('H', h); return ih.call(this, p, h); };
  const tn = Document.prototype.createTextNode; Document.prototype.createTextNode = function (t) { log('N', t); return tn.call(this, t); };
  const ft = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { log('C', t); return ft.call(this, t, ...r); };
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', Object.assign({}, src, { set(v) { if (/%3Ctext/.test(v)) log('I', decodeURIComponent(v).replace(/^[^<]*/, '')); src.set.call(this, v); } }));
  window.SpeechSynthesisUtterance = function (t) { this.text = t; }; const stem = { cancel() { }, speak(u) { log('Z ' + u.lang, u.text); }, getVoices: () => [{ lang: 'nl-NL', name: 'Test', localService: true }], addEventListener() { }, speaking: false }; Object.defineProperty(window, 'speechSynthesis', { get: () => stem });
  // The clock of the sound is the clock of the test
  if (window.BaseAudioContext) { const P = BaseAudioContext.prototype; Object.defineProperty(P, 'currentTime', { get: () => performance.now() / 1000 }); Object.defineProperty(P, 'state', { get: () => 'running' }); }
  // Taps buttons without looking: wrong answers, menus, hints and everything else the bot does not touch
  window.AAP = () => {
    const b = [...document.querySelectorAll('#app button, #app canvas, #app svg [data-i], .sheet')].filter(x => x.getAttribute('aria-label') !== 'Naar het begin' && !x.closest('.dif') && x.getClientRects().length && !/download/i.test(x.textContent)); if (!b.length) return; const e = b[Math.floor(Math.random() * b.length)], r = e.getBoundingClientRect(), X = r.left + r.width * Math.random(), Y = r.top + r.height * Math.random();
    ['pointerdown', 'pointermove', 'pointerup'].forEach(t => { try { e.dispatchEvent(new PointerEvent(t, { clientX: X + (t === 'pointerdown' ? 0 : 30 * Math.random()), clientY: Y, bubbles: true, pointerId: 1 })); } catch (q) { } }); if (e.click) e.click();
    document.querySelectorAll('#app input').forEach(i => { if (!i.value && i.type !== 'file' && i.type !== 'range') { i.value = ['Noor', 'appel', 'Sam', '12'][Math.floor(Math.random() * 4)]; i.dispatchEvent(new Event('input', { bubbles: true })); } });
  };
})();

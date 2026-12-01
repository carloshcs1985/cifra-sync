/* Cifra Sync — repetir um trecho da música (loop A–B) no Spotify. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const fmt = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  let ctx = null, timer = 0, trackId = '', lastJump = 0;
  const L = { a: null, b: null, on: false, count: 0, open: false };

  /** Decide se é hora de voltar ao ponto A (função pura, testável). */
  function shouldJump(now, a, b, lead) { return a != null && b != null && b > a && now >= b - (lead || 0); }

  function render() {
    const bar = $('#loopbar'); if (!bar) return;
    bar.hidden = !L.open;
    $('#btn-loop').classList.toggle('on', L.on);
    $('#loop-a').textContent = L.a == null ? 'Marcar A' : 'A ' + fmt(L.a);
    $('#loop-b').textContent = L.b == null ? 'Marcar B' : 'B ' + fmt(L.b);
    const ready = L.a != null && L.b != null && L.b > L.a;
    $('#loop-on').disabled = !ready;
    $('#loop-on').textContent = L.on ? `Repetindo · ${L.count}×` : 'Repetir trecho';
    $('#loop-on').classList.toggle('primary', L.on);
    $('#loop-hint').textContent = !ctx?.track() ? 'Toque uma música no Spotify para marcar o trecho.'
      : L.a == null ? 'Toque “Marcar A” no começo do trecho.' : L.b == null ? 'Agora toque “Marcar B” no fim do trecho.' : L.b <= L.a ? 'O ponto B precisa vir depois do A.' : `Trecho de ${fmt(L.b - L.a)}. Ajuste com ±1 s.`;
    // marcas na barra de progresso
    const dur = ctx?.track()?.duration || 0, prog = $('#progress');
    let mark = $('#loop-mark');
    if (!mark && prog) { mark = document.createElement('div'); mark.id = 'loop-mark'; prog.appendChild(mark); }
    if (mark) {
      mark.hidden = !(ready && dur);
      if (ready && dur) { mark.style.left = (L.a / dur * 100) + '%'; mark.style.width = ((L.b - L.a) / dur * 100) + '%'; mark.classList.toggle('on', L.on); }
    }
  }
  function tick() {
    const t = ctx?.track();
    if (!t) return;
    if (t.id !== trackId) { trackId = t.id; Object.assign(L, { a: null, b: null, on: false, count: 0 }); render(); return; }
    if (!L.on || !ctx.isPlaying()) return;
    const now = ctx.time();
    if (shouldJump(now, L.a, L.b, 150) && Date.now() - lastJump > 1200) { lastJump = Date.now(); L.count++; ctx.seek(L.a); render(); }
  }
  function nudge(which, d) { if (L[which] == null) return; L[which] = Math.max(0, L[which] + d); render(); }
  function bind() {
    $('#btn-loop').onclick = () => { L.open = !L.open; render(); };
    $('#loop-a').onclick = () => { if (!ctx.track()) return; L.a = ctx.time(); if (L.b != null && L.b <= L.a) L.b = null; L.count = 0; render(); };
    $('#loop-b').onclick = () => { if (!ctx.track()) return; L.b = ctx.time(); L.count = 0; if (L.a != null && L.b > L.a) { L.on = true; ctx.seek(L.a); } render(); };
    $('#loop-on').onclick = () => { L.on = !L.on; L.count = 0; if (L.on) ctx.seek(L.a); render(); };
    $('#loop-clear').onclick = () => { Object.assign(L, { a: null, b: null, on: false, count: 0 }); render(); };
    document.querySelectorAll('[data-loop-nudge]').forEach((b) => { b.onclick = () => { const [w, d] = b.dataset.loopNudge.split(':'); nudge(w, +d); }; });
  }
  function init(context) { ctx = context; bind(); render(); clearInterval(timer); timer = setInterval(tick, 120); }
  const api = { init, render, shouldJump, state: () => ({ ...L }) };
  if (typeof module === 'object' && module.exports) module.exports = api; else window.CifraLoop = api;
})();

/* Cifra Sync — Mapa do braço (aba "Braço") + treino com metrônomo + tela sempre ligada. */
(function () {
  'use strict';
  const F = window.CifraFretmapCore, $ = (s) => document.querySelector(s);
  const INLAY = [3, 5, 7, 9, 15, 17, 19, 21];
  const DEFAULTS = { solfege: false, flat: false, frets: 12, tuning: 'padrao', showAll: false, nameInDot: true, lefty: false, focus: 9,
    bpm: 60, beats: 2, direction: 'down', trainAll: true, naturals: true, sound: true, reveal: true, songRoots: false };
  let ctx = null, st = null, active = false;
  const T = { revealed: {}, on: false, beat: 0, target: 9, audio: null, nextTime: 0, timer: 0, queue: [], raf: 0, best: {} };

  const save = () => { if (ctx) { ctx.settings().fretmap = st; ctx.save(); } };
  const opts = () => ({ solfege: st.solfege, flat: st.flat });

  /* ---------- tela ligada ---------- */
  // Screen Wake Lock: iOS 16.4+ no Safari; no app da tela de início funciona a partir do iOS 18.4.
  const Wake = (() => {
    let lock = null, want = false;
    async function acquire() {
      if (!want || lock || document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return;
      try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch (e) { lock = null; }
    }
    function release() { try { lock?.release(); } catch (e) {} lock = null; }
    function set(on) { want = !!on; if (want) acquire(); else release(); }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') acquire(); });
    document.addEventListener('pointerdown', () => { if (want && !lock) acquire(); }, { passive: true });
    return { set, supported: () => 'wakeLock' in navigator, active: () => !!lock };
  })();

  /* ---------- desenho do braço ---------- */
  function shownStrings() { const s = [5, 4, 3, 2, 1, 0]; return st.lefty ? s.slice().reverse() : s; } // 1ª corda em cima, como na tablatura
  function render() {
    const host = $('#fretmap-board'); if (!host) return;
    const tuning = (F.TUNINGS[st.tuning] || F.TUNINGS.padrao).strings, frets = st.frets, widths = F.fretWidths(frets);
    const cols = (st.lefty ? widths.slice().reverse() : widths).map((w) => w.toFixed(3) + 'fr').join(' ');
    const fretList = [...Array(frets + 1).keys()]; if (st.lefty) fretList.reverse();
    const roots = st.songRoots ? F.songRoots(ctx?.song()?.sheet, ctx?.song()?.transpose, window.CifraCore) : [];
    const training = T.on, step = training ? F.stepAt(Math.max(0, T.beat - 1), st.beats, st.direction) : null;
    let h = `<div class="fm-nums">` + fretList.map((f) => `<span class="${INLAY.includes(f) || f === 12 ? 'mark' : ''}">${f === 0 ? '' : f}</span>`).join('') + '</div>';
    h += `<div class="fm-neck">`;
    for (const f of fretList) {
      h += `<div class="fm-col${f === 0 ? ' open' : ''}">`;
      if (INLAY.includes(f)) h += '<i class="fm-inlay"></i>';
      if (f === 12) h += '<i class="fm-inlay a"></i><i class="fm-inlay b"></i>';
      for (const s of shownStrings()) {
        const pc = (tuning[s] + f) % 12, w = 1 + (5 - s) * 0.35;
        let cls = '', show = false;
        if (training) {
          const cur = step && step.string === s;
          if (pc === T.target && (T.revealed[s])) { cls = 'hit'; show = true; }
          h += `<div class="fm-cell${cur ? ' cur' : ''}" data-sw="${w}">${show ? `<b class="fm-dot ${cls}">${st.nameInDot ? F.name(pc, opts()) : ''}</b>` : ''}</div>`;
          continue;
        }
        if (pc === st.focus) { cls = 'focus'; show = true; }
        else if (roots.includes(pc)) { cls = 'root'; show = true; }
        else if (st.showAll) { cls = F.NATURAL.includes(pc) ? 'all' : 'all acc'; show = true; }
        h += `<div class="fm-cell" data-sw="${w}">${show ? `<b class="fm-dot ${cls}" data-pc="${pc}">${st.nameInDot || cls !== 'focus' ? F.name(pc, opts()) : ''}</b>` : ''}</div>`;
      }
      h += '</div>';
    }
    h += '</div>';
    host.innerHTML = h;
    // A política de segurança (CSP) bloqueia style= no HTML; aplicamos pelo CSSOM.
    host.querySelectorAll('.fm-nums,.fm-neck').forEach((el) => { el.style.gridTemplateColumns = cols; });
    host.querySelectorAll('[data-sw]').forEach((el) => el.style.setProperty('--sw', el.dataset.sw + 'px'));
    // nomes das cordas à esquerda
    $('#fretmap-strings').innerHTML = shownStrings().map((s) => `<span class="${training && step && step.string === s ? 'cur' : ''}">${6 - s}<small>${F.name(tuning[s], opts())}</small></span>`).join('');
    const count = F.positions(training ? T.target : st.focus, st.tuning, frets).length;
    $('#fretmap-title').innerHTML = training
      ? `<strong>${F.name(T.target, opts())}</strong> <span class="sub">encontre na corda ${step ? 6 - step.string : 6} · ${st.bpm} BPM</span>`
      : `<strong>${F.name(st.focus, opts())}</strong> <span class="sub">${count} posições até a casa ${frets}</span>`;
    renderChips();
  }
  function renderChips() {
    $('#fretmap-chips').innerHTML = [...Array(12).keys()].map((pc) => `<button class="fm-chip${pc === st.focus && !T.on ? ' on' : ''}${F.NATURAL.includes(pc) ? '' : ' acc'}" data-pc="${pc}">${F.name(pc, opts())}</button>`).join('');
  }

  /* ---------- metrônomo / treino ---------- */
  function click(time, accent) {
    if (!st.sound) return;
    const a = T.audio, o = a.createOscillator(), g = a.createGain();
    o.frequency.value = accent ? 1600 : 1000; o.connect(g); g.connect(a.destination);
    g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(accent ? 0.6 : 0.35, time + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
    o.start(time); o.stop(time + 0.07);
  }
  function schedule() {
    const a = T.audio, spb = 60 / st.bpm;
    while (T.nextTime < a.currentTime + 0.12) {
      const s = F.stepAt(T.scheduled, st.beats, st.direction);
      click(T.nextTime, s.firstBeat);
      T.queue.push({ time: T.nextTime, beat: T.scheduled });
      T.scheduled++; T.nextTime += spb;
    }
  }
  function tick() {
    if (!T.on) return;
    const now = T.audio.currentTime;
    while (T.queue.length && T.queue[0].time <= now) onBeat(T.queue.shift().beat);
    T.raf = requestAnimationFrame(tick);
  }
  function onBeat(beat) {
    const s = F.stepAt(beat, st.beats, st.direction);
    if (s.newRound && beat > 0) {
      // terminou as 6 cordas: registra o BPM e escolhe a próxima nota
      const k = String(T.target); T.best[k] = Math.max(T.best[k] || 0, st.bpm); st.best = T.best; save();
      if (st.trainAll) T.target = F.nextTarget(T.target, st.naturals);
      T.revealed = {};
      announce();
    }
    // revela a resposta da corda anterior quando começa a próxima
    if (s.firstBeat && st.reveal && beat > 0) { const prev = F.stepAt(beat - 1, st.beats, st.direction); if (!s.newRound) T.revealed[prev.string] = true; }
    T.beat = beat + 1;
    render();
    $('#fretmap-beat').textContent = '●'.repeat(s.beatInStep + 1) + '○'.repeat(Math.max(0, st.beats - s.beatInStep - 1));
  }
  function announce() { const el = $('#fretmap-target'); el.textContent = F.name(T.target, opts()); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  async function start() {
    try { T.audio = T.audio || new (window.AudioContext || window.webkitAudioContext)(); await T.audio.resume(); } catch (e) { ctx?.toast?.('Não foi possível ligar o som'); }
    T.on = true; T.beat = 0; T.scheduled = 0; T.queue = []; T.revealed = {};
    T.target = st.trainAll ? F.nextTarget(-1, st.naturals) : st.focus;
    T.nextTime = (T.audio?.currentTime || 0) + 0.15;
    announce(); $('#fretmap-train').classList.add('running'); $('#fm-start').textContent = 'Parar';
    T.timer = setInterval(() => T.audio && schedule(), 25); if (T.audio) schedule();
    tick(); render();
  }
  function stop() {
    T.on = false; clearInterval(T.timer); cancelAnimationFrame(T.raf); T.queue = [];
    $('#fretmap-train').classList.remove('running'); $('#fm-start').textContent = 'Iniciar treino'; $('#fretmap-beat').textContent = '';
    render();
  }

  /* ---------- controles ---------- */
  function bindSeg(sel, key, map) {
    document.querySelectorAll(sel + ' button').forEach((b) => {
      const val = map ? map(b.dataset.v) : b.dataset.v;
      b.setAttribute('aria-pressed', String(st[key] === val));
      b.onclick = () => { st[key] = val; save(); syncControls(); render(); };
    });
  }
  function syncControls() {
    bindSeg('#fm-names', 'solfege', (v) => v === '1');
    bindSeg('#fm-acc', 'flat', (v) => v === '1');
    bindSeg('#fm-frets', 'frets', Number);
    bindSeg('#fm-beats', 'beats', Number);
    bindSeg('#fm-dir', 'direction');
    bindSeg('#fm-mode', 'trainAll', (v) => v === '1');
    $('#fm-tuning').value = st.tuning;
    for (const k of ['showAll', 'nameInDot', 'lefty', 'naturals', 'sound', 'reveal', 'songRoots']) { const el = $('#fm-' + k); if (el) el.checked = !!st[k]; }
    $('#fm-bpm').value = st.bpm; $('#fm-bpm-val').textContent = st.bpm + ' BPM';
    const best = st.best || {}, list = Object.keys(best).sort((a, b) => best[b] - best[a]).slice(0, 12);
    $('#fm-best').innerHTML = list.length ? list.map((k) => `<span>${F.name(+k, opts())} <b>${best[k]}</b></span>`).join('') : '<span class="sub">Ainda sem treinos registrados.</span>';
    $('#fm-songroots-row').hidden = !ctx?.song();
  }
  function bind() {
    $('#fretmap-chips').onclick = (e) => { const b = e.target.closest('[data-pc]'); if (!b) return; st.focus = +b.dataset.pc; save(); if (T.on && !st.trainAll) { T.target = st.focus; announce(); } render(); };
    $('#fretmap-board').onclick = (e) => { const b = e.target.closest('[data-pc]'); if (!b || T.on) return; st.focus = +b.dataset.pc; save(); render(); };
    $('#fm-tuning').onchange = (e) => { st.tuning = e.target.value; save(); render(); };
    for (const k of ['showAll', 'nameInDot', 'lefty', 'naturals', 'sound', 'reveal', 'songRoots']) { const el = $('#fm-' + k); if (el) el.onchange = () => { st[k] = el.checked; save(); render(); }; }
    $('#fm-bpm').oninput = (e) => { st.bpm = +e.target.value; $('#fm-bpm-val').textContent = st.bpm + ' BPM'; save(); };
    for (const d of [-4, 4]) $(d < 0 ? '#fm-bpm-down' : '#fm-bpm-up').onclick = () => { st.bpm = Math.max(30, Math.min(220, st.bpm + d)); syncControls(); save(); };
    $('#fm-start').onclick = () => (T.on ? stop() : start());
  }

  function init(context) {
    ctx = context;
    st = Object.assign({}, DEFAULTS, ctx.settings().fretmap || {});
    T.best = st.best || {};
    bind(); syncControls(); render();
    // tela ligada (configuração geral, vale para todo o app)
    const keep = $('#m-keep-awake');
    if (keep) {
      keep.checked = ctx.settings().keepAwake !== false;
      keep.onchange = () => { ctx.settings().keepAwake = keep.checked; ctx.save(); Wake.set(keep.checked); };
    }
    Wake.set(ctx.settings().keepAwake !== false);
  }
  function activate(on) { active = on; if (!on && T.on) stop(); if (on) { syncControls(); render(); } }
  function refresh() { if (active) { syncControls(); render(); } }
  window.CifraFretmap = { init, activate, refresh, wakeSupported: () => Wake.supported() };
})();

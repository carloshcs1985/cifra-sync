/* Cifra Sync — motor de metrônomo (Web Audio, agendamento com antecedência) e tela "Metrônomo". */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);

  /* ---------- motor ----------
     cfg(): { bpm, beats, subdiv, accent, sound }. onTick({ tick, beat, sub, bar, accent }) é chamado no instante do clique. */
  function createEngine(cfg, onTick) {
    let audio = null, on = false, next = 0, tick = 0, timer = 0, raf = 0;
    const queue = [];
    function click(time, kind) {
      const c = cfg(); if (!c.sound) return;
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = kind === 'accent' ? 1700 : kind === 'beat' ? 1150 : 820;
      o.connect(g); g.connect(audio.destination);
      const peak = kind === 'accent' ? 0.7 : kind === 'beat' ? 0.45 : 0.22;
      g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(peak, time + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
      o.start(time); o.stop(time + 0.06);
    }
    function schedule() {
      const c = cfg(), sub = Math.max(1, c.subdiv | 0), beats = Math.max(1, c.beats | 0), spt = 60 / c.bpm / sub;
      while (next < audio.currentTime + 0.12) {
        const s = tick % sub, beat = Math.floor(tick / sub) % beats, bar = Math.floor(tick / sub / beats);
        const kind = s ? 'sub' : beat === 0 && c.accent ? 'accent' : 'beat';
        click(next, kind);
        queue.push({ time: next, info: { tick, beat, sub: s, bar, accent: kind === 'accent', first: s === 0 } });
        tick++; next += spt;
      }
    }
    function loop() {
      if (!on) return;
      while (queue.length && queue[0].time <= audio.currentTime) onTick(queue.shift().info);
      raf = requestAnimationFrame(loop);
    }
    async function start() {
      if (on) return;
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      try { await audio.resume(); } catch (e) {}
      on = true; tick = 0; queue.length = 0; next = audio.currentTime + 0.12;
      timer = setInterval(schedule, 25); schedule(); loop();
    }
    function stop() { on = false; clearInterval(timer); cancelAnimationFrame(raf); queue.length = 0; }
    return { start, stop, running: () => on };
  }

  /* ---------- tela Metrônomo ---------- */
  let ctx = null, st = null, engine = null, taps = [], startedAt = 0, clock = 0, trainerFrom = 0;
  const DEF = { bpm: 80, beats: 4, subdiv: 1, accent: true, sound: true, trainer: false, step: 4, every: 4, max: 140, minutes: 0 };
  const save = () => { ctx.settings().metronome = st; ctx.save(); };
  const SUB = { 1: 'Semínima', 2: 'Colcheia', 3: 'Tercina', 4: 'Semicolcheia' };

  function sync() {
    $('#mt-bpm').textContent = st.bpm; $('#mt-range').value = st.bpm;
    document.querySelectorAll('#mt-beats button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === st.beats)));
    document.querySelectorAll('#mt-sub button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === st.subdiv)));
    $('#mt-accent').checked = st.accent; $('#mt-sound').checked = st.sound; $('#mt-trainer').checked = st.trainer;
    $('#mt-step').value = st.step; $('#mt-every').value = st.every; $('#mt-max').value = st.max; $('#mt-minutes').value = st.minutes;
    $('#mt-trainer-opts').hidden = !st.trainer;
    $('#mt-dots').innerHTML = [...Array(st.beats)].map((_, i) => `<i data-b="${i}" class="${i === 0 && st.accent ? 'acc' : ''}"></i>`).join('');
    $('#mt-subname').textContent = SUB[st.subdiv];
    $('#mt-tempo').textContent = tempoName(st.bpm);
  }
  function tempoName(b) { return b < 60 ? 'Largo' : b < 76 ? 'Adagio' : b < 108 ? 'Andante / Moderato' : b < 120 ? 'Allegretto' : b < 168 ? 'Allegro' : 'Presto'; }
  function setBpm(v) { st.bpm = Math.max(30, Math.min(260, Math.round(v))); save(); sync(); }
  function onTick(i) {
    if (!i.first) return;
    document.querySelectorAll('#mt-dots i').forEach((d) => d.classList.toggle('on', +d.dataset.b === i.beat));
    // treinador de velocidade: sobe o BPM a cada N compassos completos
    if (st.trainer && i.beat === 0 && i.bar > 0 && (i.bar - trainerFrom) % st.every === 0 && st.bpm < st.max) { setBpm(Math.min(st.max, st.bpm + st.step)); }
  }
  function updateClock() {
    if (!engine?.running()) return;
    const s = Math.floor((Date.now() - startedAt) / 1000);
    $('#mt-clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (st.minutes > 0 && s >= st.minutes * 60) { stop(); ctx.notify?.(`Tempo de estudo concluído: ${st.minutes} min.`); }
  }
  function start() { trainerFrom = 0; engine.start(); startedAt = Date.now(); clock = setInterval(updateClock, 500); $('#mt-go').textContent = 'Parar'; $('#mt').classList.add('running'); }
  function stop() { engine.stop(); clearInterval(clock); $('#mt-go').textContent = 'Iniciar'; $('#mt').classList.remove('running'); document.querySelectorAll('#mt-dots i').forEach((d) => d.classList.remove('on')); }
  function bind() {
    $('#mt-go').onclick = () => (engine.running() ? stop() : start());
    document.querySelectorAll('[data-mt-add]').forEach((b) => { b.onclick = () => setBpm(st.bpm + +b.dataset.mtAdd); });
    $('#mt-range').oninput = (e) => setBpm(+e.target.value);
    $('#mt-tap').onclick = () => {
      const now = performance.now(); taps = taps.filter((t) => now - t < 2500); taps.push(now);
      if (taps.length >= 2) { const d = (taps.at(-1) - taps[0]) / (taps.length - 1); setBpm(60000 / d); }
    };
    $('#mt-beats').onclick = (e) => { const b = e.target.closest('button[data-v]'); if (b) { st.beats = +b.dataset.v; save(); sync(); } };
    $('#mt-sub').onclick = (e) => { const b = e.target.closest('button[data-v]'); if (b) { st.subdiv = +b.dataset.v; save(); sync(); } };
    for (const k of ['accent', 'sound', 'trainer']) $('#mt-' + k).onchange = (e) => { st[k] = e.target.checked; save(); sync(); };
    for (const k of ['step', 'every', 'max', 'minutes']) $('#mt-' + k).onchange = (e) => { st[k] = Math.max(0, +e.target.value || 0); save(); sync(); };
  }
  function init(context) {
    ctx = context; st = Object.assign({}, DEF, ctx.settings().metronome || {});
    engine = createEngine(() => st, onTick);
    bind(); sync();
  }
  function hide() { if (engine?.running()) stop(); }
  window.CifraMetronome = { createEngine, init, hide, render: () => st && sync() };
})();

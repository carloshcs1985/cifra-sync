/* Cifra Sync — aba "Braço": afinador pelo microfone e treino de ouvido. */
(function () {
  'use strict';
  const T = window.CifraTunerCore, E = window.CifraEarCore, $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let ctx = null, st = null;
  const DEF = { tuning: 'padrao', auto: true, a4: 440, solfege: false, earLevel: 'same', ear: {} };
  const save = () => { ctx.settings().practice = st; ctx.save(); };
  const instrument = () => window.CifraTabs?.instrument?.() || ctx?.settings().instrument || 'guitarra';
  const insts = () => T.TUNINGS[instrument()] || T.TUNINGS.guitarra;
  const tun = () => T.tuning(instrument(), st.tuning);
  const nm = (m) => T.noteName(m, st.solfege);

  /* ---------------- Afinador ---------------- */
  const M = { stream: null, audio: null, analyser: null, buf: null, raf: 0, lock: null, smooth: T.smoother(5), last: 0, inTuneSince: 0 };
  function renderTuner() {
    const sel = $('#tn-tuning'), list = insts();
    if (!list[st.tuning]) st.tuning = 'padrao';
    sel.innerHTML = Object.keys(list).map((k) => `<option value="${k}">${esc(list[k].name)}</option>`).join('');
    sel.value = st.tuning;
    $('#tn-auto').checked = !!st.auto; $('#tn-a4').value = st.a4;
    const midis = tun().midi, n = midis.length;
    if (M.lock != null && M.lock >= n) M.lock = null;
    $('#tn-strings').innerHTML = midis.map((m, i) => `<button class="tn-str${M.lock === i ? ' lock' : ''}" data-i="${i}" aria-pressed="${M.lock === i}"><b>${esc(nm(m))}</b><small>${n - i}ª corda</small></button>`).join('');
    $('#tn-start').textContent = M.stream ? 'Desligar o microfone' : 'Ligar o microfone';
    $('#tn-start').classList.toggle('primary', !M.stream);
    if (!M.stream) show(null);
  }
  function show(reading) {
    const note = $('#tn-note'), cents = $('#tn-cents'), msg = $('#tn-msg'), needle = $('#tn-needle'), box = $('#fm-tuner');
    document.querySelectorAll('.tn-str').forEach((b) => b.classList.toggle('hit', !!reading && +b.dataset.i === reading.string));
    if (!reading) {
      note.textContent = '–'; cents.textContent = '';
      msg.textContent = M.stream ? 'Toque uma corda solta e deixe soar.' : 'Ligue o microfone e toque uma corda solta.';
      needle.style.transform = 'translateX(-50%) rotate(0deg)'; box.classList.remove('ok', 'near'); return;
    }
    const c = Math.max(-50, Math.min(50, reading.cents)), ok = Math.abs(reading.cents) <= 5;
    note.textContent = nm(reading.target); cents.textContent = `${reading.cents > 0 ? '+' : ''}${reading.cents} cents · ${reading.hz.toFixed(1)} Hz`;
    needle.style.transform = `translateX(-50%) rotate(${(c * 0.9).toFixed(1)}deg)`;
    box.classList.toggle('ok', ok); box.classList.toggle('near', !ok && Math.abs(reading.cents) <= 15);
    msg.textContent = ok ? 'Afinada!' : reading.cents < 0 ? 'Baixa: aperte a tarraxa (suba a nota).' : 'Alta: afrouxe a tarraxa (desça a nota).';
  }
  function frame() {
    M.raf = requestAnimationFrame(frame);
    M.analyser.getFloatTimeDomainData(M.buf);
    const raw = T.detect(M.buf, M.audio.sampleRate, { minFreq: 60, maxFreq: 1400 }), hz = M.smooth(raw), now = performance.now();
    if (!hz) { if (now - M.last > 1200) show(null); return; }
    M.last = now;
    const midis = tun().midi;
    const string = !st.auto && M.lock != null ? M.lock : T.nearestString(hz, midis, st.a4).index;
    show({ string, target: midis[string], cents: T.centsTo(hz, midis[string], st.a4), hz });
  }
  async function startMic() {
    if (!navigator.mediaDevices?.getUserMedia) { $('#tn-msg').textContent = 'Este navegador não libera o microfone para o app.'; return; }
    try {
      M.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      M.stream = null;
      $('#tn-msg').textContent = e && e.name === 'NotAllowedError' ? 'O microfone foi bloqueado. Libere em Ajustes › Safari › Microfone (ou nos ajustes do site) e tente de novo.' : 'Não consegui ligar o microfone.';
      return;
    }
    M.audio = M.audio || new (window.AudioContext || window.webkitAudioContext)();
    try { await M.audio.resume(); } catch (e) {}
    const src = M.audio.createMediaStreamSource(M.stream);
    M.analyser = M.audio.createAnalyser(); M.analyser.fftSize = 4096;
    src.connect(M.analyser);
    M.buf = new Float32Array(M.analyser.fftSize);
    M.smooth = T.smoother(5);
    renderTuner(); frame();
  }
  function stopMic() {
    const was = !!M.stream;
    cancelAnimationFrame(M.raf); M.raf = 0;
    if (M.stream) M.stream.getTracks().forEach((t) => t.stop());
    M.stream = null; M.analyser = null;
    if (was && $('#fm-tuner')) renderTuner();
  }

  /* ---------------- Treino de ouvido ---------------- */
  const R = { round: null, answered: false, played: false };
  function renderEar() {
    const lv = E.level(st.earLevel);
    $('#ear-level').innerHTML = E.LEVELS.map((l, i) => `<button data-v="${l.id}" aria-pressed="${l.id === lv.id}">${i + 1}. ${esc(l.name)}</button>`).join('');
    $('#ear-hint').textContent = lv.hint;
    if (!R.round || R.round.level !== lv.id) { R.round = E.round(lv.id); R.answered = false; R.played = false; }
    $('#ear-options').innerHTML = R.round.options.map((o) => {
      const cls = R.answered ? (o.id === R.round.answer ? ' right' : o.id === R.pick ? ' wrong' : '') : '';
      return `<button class="ear-opt${cls}" data-id="${o.id}"${R.answered ? ' disabled' : ''}>${esc(o.label)}</button>`;
    }).join('');
    $('#ear-play').textContent = R.played ? '▶ Ouvir de novo' : '▶ Ouvir';
    $('#ear-next').hidden = !R.answered;
    const res = $('#ear-result');
    res.className = 'ear-result' + (R.answered ? (R.pick === R.round.answer ? ' right' : ' wrong') : '');
    res.textContent = R.answered ? (R.pick === R.round.answer ? 'Acertou! ' : 'Não foi dessa vez. ') + R.round.reveal : R.played ? 'Qual é a resposta?' : 'Toque em Ouvir para começar.';
    const s = st.ear[lv.id] || {};
    $('#ear-score').innerHTML = `<span>Acertos <b>${s.score || 0}/${s.total || 0}</b></span><span>Sequência <b>${s.streak || 0}</b></span><span>Recorde <b>${s.best || 0}</b></span>`;
  }
  async function playRound() {
    if (!R.round || !window.CifraSound) return;
    R.played = true; renderEar();
    await window.CifraSound.sequence(R.round.play, 1.7);
  }

  /* ---------------- ligação ---------------- */
  function bind() {
    $('#tn-start').onclick = () => (M.stream ? stopMic() : startMic());
    $('#tn-tuning').onchange = (e) => { st.tuning = e.target.value; M.lock = null; save(); renderTuner(); };
    $('#tn-auto').onchange = (e) => { st.auto = e.target.checked; if (st.auto) M.lock = null; save(); renderTuner(); };
    $('#tn-a4').onchange = (e) => { st.a4 = Math.max(430, Math.min(450, +e.target.value || 440)); save(); renderTuner(); };
    $('#tn-strings').onclick = (e) => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const i = +b.dataset.i;
      if (st.auto) { st.auto = false; save(); }
      M.lock = M.lock === i ? null : i;
      if (M.lock == null) { st.auto = true; save(); }
      renderTuner();
    };
    $('#tn-ref').onclick = () => {
      const midis = tun().midi, i = M.lock != null ? M.lock : 0;
      const shift = Math.round(12 * Math.log2(st.a4 / 440) * 100) / 100;
      window.CifraSound?.tone(midis[i] + shift);
      $('#tn-msg').textContent = `Nota de referência: ${nm(midis[i])} (${midis.length - i}ª corda). Toque numa corda acima para escolher outra.`;
    };
    $('#ear-level').onclick = (e) => { const b = e.target.closest('button[data-v]'); if (!b) return; st.earLevel = b.dataset.v; R.round = null; save(); renderEar(); };
    $('#ear-play').onclick = playRound;
    $('#ear-options').onclick = (e) => {
      const b = e.target.closest('[data-id]'); if (!b || R.answered) return;
      R.pick = b.dataset.id; R.answered = true;
      st.ear[st.earLevel] = E.score(st.ear[st.earLevel], R.pick === R.round.answer); save(); renderEar();
    };
    $('#ear-next').onclick = () => { R.round = E.round(st.earLevel); R.answered = false; R.played = false; renderEar(); playRound(); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') stopMic(); });
  }

  function init(context) {
    ctx = context;
    st = Object.assign({}, DEF, ctx.settings().practice || {});
    st.ear = st.ear || {};
    if ($('#fm-tuner')) bind();
  }
  function render(view) {
    if (!st || !$('#fm-tuner')) return;
    if (view === 'tuner') renderTuner(); else stopMic();
    if (view === 'ear') renderEar();
  }
  function hide() { stopMic(); }
  window.CifraPractice = { init, render, hide, listening: () => !!M.stream };
})();

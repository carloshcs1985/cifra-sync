/* Cifra Sync — aba "Hoje": rotina do dia, cronômetro por item e sequência de dias. */
(function () {
  'use strict';
  const R = window.CifraRoutineCore, $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let ctx = null, st = null, active = false, ticker = 0;
  const run = { item: null, left: 0, last: 0, free: false };

  const today = () => R.iso(new Date());
  const save = () => { ctx.settings().routine = st; ctx.save(); };
  const day = (d) => (st.log[d] = st.log[d] || { minutes: 0, done: [] });
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  function beep() {
    try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(0.4, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.8); o.start(); o.stop(a.currentTime + 0.8); } catch (e) {}
  }
  function addMinutes(sec) { if (sec <= 0) return; day(today()).minutes += sec / 60; save(); }
  function step() {
    if (run.item == null && !run.free) return;
    const now = Date.now(), dt = (now - run.last) / 1000; run.last = now;
    addMinutes(dt);
    if (!run.free) {
      run.left -= dt;
      if (run.left <= 0) { const i = run.item; stopTimer(); markDone(i, true); beep(); ctx.notify?.('Item concluído.'); }
    }
    render();
  }
  function startTimer(i, min) { stopTimer(); Object.assign(run, { item: i, left: min * 60, last: Date.now(), free: false }); ticker = setInterval(step, 1000); render(); }
  function startFree() { stopTimer(); Object.assign(run, { item: null, left: 0, last: Date.now(), free: true }); ticker = setInterval(step, 1000); render(); }
  function stopTimer() { if (run.item != null || run.free) step0(); clearInterval(ticker); Object.assign(run, { item: null, left: 0, free: false }); }
  function step0() { const dt = (Date.now() - run.last) / 1000; if (dt > 0) addMinutes(dt); }
  function markDone(i, done) {
    const d = day(today());
    d.done = d.done.filter((x) => x !== i); if (done) d.done.push(i);
    save(); render();
  }

  function render() {
    if (!active) return;
    const t = today(), s = R.sessionFor(t, st.start), d = st.log[t] || { minutes: 0, done: [] };
    const streak = R.streak(st.log, t), wk = R.week(st.log, t), max = Math.max(30, ...wk.map((x) => x.minutes));
    let h = `<div class="reader-heading"><span class="eyebrow">ROTINA DE ESTUDO · JV ACADEMY NÍVEL 1</span><h2>Hoje, ${R.WEEKDAY[new Date().getDay()]}</h2></div>`;
    h += `<div class="rt-stats"><div><b>${streak}</b><span>${streak === 1 ? 'dia seguido' : 'dias seguidos'}</span></div><div><b>${Math.round(d.minutes)}</b><span>min hoje</span></div><div><b>${wk.reduce((a, x) => a + x.minutes, 0)}</b><span>min na semana</span></div></div>`;
    h += `<div class="rt-week">${wk.map((x) => `<div class="${x.date === t ? 'today' : ''}"><i data-h="${Math.round(x.minutes / max * 100)}"></i><small>${x.label}</small></div>`).join('')}</div>`;
    if (s.items) {
      const done = s.items.filter((x) => d.done.includes(x.i)).length;
      h += `<div class="rt-plan"><div class="rt-plan-head"><span class="eyebrow">${esc(s.title)} · DIA ${s.day}</span><span class="sub">${done}/${s.items.length} feitos · ${s.total} min</span></div>`;
      for (const it of s.items) {
        const isDone = d.done.includes(it.i), running = run.item === it.i;
        h += `<div class="rt-item${isDone ? ' done' : ''}${running ? ' running' : ''}">
          <button class="rt-check" data-check="${it.i}" aria-pressed="${isDone}" aria-label="Marcar como feito">${isDone ? '✓' : ''}</button>
          <div class="rt-body"><b>${esc(it.title)}</b> <span class="sub">${it.min} min</span><p>${esc(it.where)}</p>
            ${it.tool ? `<button class="rt-link" data-tool="${it.tool}">${it.tool === 'metro' ? 'Abrir metrônomo' : 'Abrir CAGED no braço'}</button>` : ''}</div>
          <button class="pill rt-timer" data-timer="${it.i}" data-min="${it.min}">${running ? fmt(Math.max(0, run.left)) + ' · Parar' : 'Iniciar'}</button></div>`;
      }
      h += done === s.items.length ? '<p class="rt-ok">Sessão de hoje concluída. Bom trabalho!</p>' : '';
      h += '</div>';
    } else {
      const msg = s.weekend ? 'Fim de semana: o plano da JV não tem aula. Toque o que quiser ou revise a semana.' : s.before ? `O plano começa em ${s.startsIn} ${s.startsIn === 1 ? 'dia' : 'dias'}.` : 'O plano das 5 semanas terminou. Siga com o próximo bloco do curso (Mapeando o Braço e Tríades).';
      h += `<div class="rt-plan"><p>${esc(msg)}</p></div>`;
    }
    h += `<div class="rt-free"><div><b>Estudo livre</b><p class="sub">Conta no total do dia e na sequência.</p></div><button class="btn ${run.free ? 'primary' : ''}" id="rt-free">${run.free ? 'Parar · ' + Math.round(d.minutes) + ' min hoje' : 'Iniciar cronômetro'}</button></div>`;
    h += `<details class="rt-cfg"><summary>Ajustes</summary><label class="fm-row"><span>Data de início do plano (segunda-feira)</span><input type="date" id="rt-start" value="${esc(st.start)}"></label><button class="pill" id="rt-reset-day">Zerar o dia de hoje</button></details>`;
    const host = $('#routine-view'); host.innerHTML = h;
    host.querySelectorAll('.rt-week i').forEach((el) => { el.style.height = Math.max(4, +el.dataset.h) + '%'; });
  }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.check != null) { const i = +b.dataset.check, d = day(today()); markDone(i, !d.done.includes(i)); }
    else if (b.dataset.timer != null) { const i = +b.dataset.timer; run.item === i ? (stopTimer(), render()) : startTimer(i, +b.dataset.min); }
    else if (b.dataset.tool) { ctx.openTool?.(b.dataset.tool); }
    else if (b.id === 'rt-free') { run.free ? (stopTimer(), render()) : startFree(); }
    else if (b.id === 'rt-reset-day') { delete st.log[today()]; save(); render(); }
  }
  function init(context) {
    ctx = context;
    st = Object.assign({ start: R.START, log: {} }, ctx.settings().routine || {});
    const host = $('#routine-view');
    host.addEventListener('click', onClick);
    host.addEventListener('change', (e) => { if (e.target.id === 'rt-start' && e.target.value) { st.start = e.target.value; save(); render(); } });
  }
  function activate(on) { active = on; if (on) render(); }
  window.CifraRoutine = { init, activate, render };
})();

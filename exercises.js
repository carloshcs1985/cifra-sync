/* Cifra Sync — aba "Exercícios": lista por nível e tipo, leitura da tablatura com metrônomo e progresso. */
(function () {
  'use strict';
  const C = window.CifraCore, T = window.CifraTabsCore, DB = window.CifraDB, $ = (s) => document.querySelector(s), esc = C.esc;
  let ctx = null, st = null, list = [], open = null, engine = null, beat = -1, active = false, ticket = 0;
  const DEF = { level: 0, type: '', done: {}, bpm: {}, last: '' };
  const save = () => { ctx.settings().exercises = st; ctx.save(); };
  const instrument = () => window.CifraTabs?.instrument?.() || ctx.settings().instrument || 'guitarra';
  const INST_NAME = { guitarra: 'Guitarra', violao: 'Violão', cavaquinho: 'Cavaquinho' };

  /* "Nível 2 · Técnica · ligados" → { level: 2, type: "Técnica · ligados" } (os nove primeiros não têm nível no gênero) */
  function meta(e) {
    const m = /^Nível (\d) · (.+)$/.exec(e.genre || '');
    return m ? { level: +m[1], type: m[2] } : { level: 1, type: 'Primeiros passos' };
  }
  const title = (e) => String(e.title || '').replace(/^N\d · /, '');
  const TIP = {
    'cromático': 'Um dedo por casa, sem olhar para a mão. Comece devagar e suba 5 BPM quando sair limpo três vezes seguidas.',
    'pentatônica': 'Toque subindo e descendo sem parar. Diga em voz baixa onde está a tônica de cada desenho.',
    'blues': 'A nota ♭5 é de passagem: não pare nela.',
    'maior': 'Três notas por corda: use palhetada alternada o tempo todo.',
    'sequências': 'Conte os grupos em voz alta (1-2-3, 2-3-4…) até ficar automático.',
    'ligados': 'Palheta só a primeira nota de cada grupo; as outras soam pela força dos dedos.',
    'palhetada': 'Baixo, cima, baixo, cima, mesmo ao mudar de corda.',
    'notas': 'Diga o nome de cada nota enquanto toca.',
    'arpejo': 'Deixe as notas soarem juntas, como um acorde aberto.',
    'dedilhado': 'p = polegar (baixo), i = indicador, m = médio, a = anelar.',
    'power chords': 'Abafe as cordas que não tocam com a lateral da mão.',
    'expressão': 'Afine o bend com a nota de referência indicada.',
    'acordes': 'Troque de acorde sem atrasar a próxima nota.',
  };
  const tipFor = (type) => { const k = Object.keys(TIP).find((x) => type.toLowerCase().includes(x)); return k ? TIP[k] : 'Comece devagar, com o metrônomo, e só acelere quando sair sem erro.'; };

  // ordem didática dos tipos dentro de cada nível
  const ORDER = ['Primeiros passos', 'cromático', 'notas', 'palhetada', 'ligados', 'pentatônica', 'blues', 'maior', 'Escalas', 'sequências', 'arpejo', 'dedilhado', 'acordes', 'power chords', 'expressão'];
  const typeRank = (t) => { const i = ORDER.findIndex((k) => t === k || t.endsWith(k)); return i < 0 ? 99 : i; };
  async function load() {
    const n = ++ticket, inst = instrument();
    try { await window.CifraTabs?.seed?.(); } catch (e) { /* sem internet: usa o que já estiver no aparelho */ }
    const rows = (await DB.tabsList(inst)).filter((t) => t.origin === 'exercise');
    if (n !== ticket) return;
    list = rows.map((e) => ({ e, ...meta(e) })).sort((a, b) => a.level - b.level || typeRank(a.type) - typeRank(b.type) || a.type.localeCompare(b.type, 'pt-BR') || a.e.id.localeCompare(b.e.id, 'en', { numeric: true }));
    if (open && !list.some((x) => x.e.id === open.e.id)) open = null;
    render();
  }
  function filtered() { return list.filter((x) => (!st.level || x.level === st.level) && (!st.type || x.type === st.type)); }

  function renderList() {
    const view = $('#exercises-view'), inst = instrument();
    const doneCount = list.filter((x) => st.done[x.e.id]).length;
    const types = [...new Set(list.filter((x) => !st.level || x.level === st.level).map((x) => x.type))].sort((a, b) => typeRank(a) - typeRank(b) || a.localeCompare(b, 'pt-BR'));
    if (st.type && !types.includes(st.type)) st.type = '';
    const rows = filtered(), next = rows.find((x) => !st.done[x.e.id]);
    const last = list.find((x) => x.e.id === st.last);
    view.innerHTML = `<div class="reader-heading"><span class="eyebrow">ESTUDO DIÁRIO</span><h2>Exercícios</h2>
        <p>${esc(INST_NAME[inst] || inst)} · ${doneCount} de ${list.length} feitos</p>
        <div class="ex-progress" aria-hidden="true"><i></i></div></div>
      ${last || next ? `<div class="ex-quick">${last ? `<button class="btn primary" data-open="${esc(last.e.id)}">Continuar: ${esc(title(last.e))}</button>` : ''}${next && (!last || next.e.id !== last.e.id) ? `<button class="btn" data-open="${esc(next.e.id)}">Próximo não feito: ${esc(title(next.e))}</button>` : ''}</div>` : ''}
      <div class="ex-filter" role="group" aria-label="Nível">${[0, 1, 2, 3].map((l) => `<button class="pill${st.level === l ? ' primary' : ''}" data-level="${l}">${l ? 'Nível ' + l : 'Todos'}</button>`).join('')}</div>
      <div class="ex-filter scroll" role="group" aria-label="Tipo"><button class="pill${!st.type ? ' primary' : ''}" data-type="">Todos os tipos</button>${types.map((t) => `<button class="pill${st.type === t ? ' primary' : ''}" data-type="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <div class="ex-list">${rows.length ? rows.map((x) => `<button class="ex-item${st.done[x.e.id] ? ' done' : ''}" data-open="${esc(x.e.id)}">
          <span class="ex-check" aria-hidden="true">${st.done[x.e.id] ? '✓' : ''}</span>
          <span class="ex-text"><b>${esc(title(x.e))}</b><small>Nível ${x.level} · ${esc(x.type)}${st.bpm[x.e.id] ? ' · último: ' + st.bpm[x.e.id] + ' BPM' : ''}</small></span></button>`).join('')
        : '<p class="sub">Nenhum exercício neste filtro.</p>'}</div>`;
    const bar = view.querySelector('.ex-progress i'); if (bar) bar.style.width = (list.length ? (doneCount / list.length) * 100 : 0).toFixed(1) + '%';
  }

  function renderOne() {
    const view = $('#exercises-view'), x = open, e = x.e, rows = filtered(), i = rows.findIndex((r) => r.e.id === e.id);
    const blocks = T.extract(e.body).filter((b) => T.compatible(b, e.instrument)), bpm = st.bpm[e.id] || 60, running = engine?.running();
    view.innerHTML = `<button class="pill" data-act="back">← Lista</button>
      <div class="reader-heading"><span class="eyebrow">NÍVEL ${x.level} · ${esc(x.type.toUpperCase())}</span><h2>${esc(title(e))}</h2>
        <p class="sub">${esc(tipFor(x.type))}</p></div>
      <div class="ex-metro${running ? ' on' : ''}">
        <button class="pill" data-act="slower" aria-label="Mais devagar">−5</button>
        <div class="ex-bpm"><b id="ex-bpm">${bpm}</b><small>BPM</small></div>
        <button class="pill" data-act="faster" aria-label="Mais rápido">+5</button>
        <button class="btn primary ex-play" data-act="metro">${running ? '■ Parar' : '▶ Metrônomo'}</button>
        <div class="ex-dots" aria-hidden="true">${[0, 1, 2, 3].map((k) => `<i data-b="${k}"></i>`).join('')}</div>
      </div>
      ${blocks.map((b, k) => `<section class="tab-block"><div class="tab-block-heading"><strong>${esc(b.section)}</strong><span>${k + 1}/${blocks.length}</span></div><pre tabindex="0">${esc(b.text)}</pre></section>`).join('')}
      <div class="ex-nav">
        <button class="pill" data-act="prev"${i <= 0 ? ' disabled' : ''}>← Anterior</button>
        <button class="btn${st.done[e.id] ? '' : ' primary'} ex-done" data-act="done">${st.done[e.id] ? '✓ Feito (desmarcar)' : 'Marcar como feito'}</button>
        <button class="pill" data-act="next"${i < 0 || i >= rows.length - 1 ? ' disabled' : ''}>Próximo →</button>
      </div>`;
  }
  function render() { if (!active || !st) return; if (open) renderOne(); else renderList(); }

  function tick(info) {
    beat = info.beat;
    document.querySelectorAll('.ex-dots i').forEach((d) => d.classList.toggle('on', +d.dataset.b === beat));
  }
  function stopMetro() { if (engine?.running()) engine.stop(); document.querySelectorAll('.ex-dots i').forEach((d) => d.classList.remove('on')); }
  async function toggleMetro() {
    if (!window.CifraMetronome) return;
    engine = engine || window.CifraMetronome.createEngine(() => ({ bpm: st.bpm[open?.e.id] || 60, beats: 4, subdiv: 1, accent: true, sound: true }), tick);
    if (engine.running()) stopMetro(); else await engine.start();
    const b = $('#exercises-view .ex-play'); if (b) b.textContent = engine.running() ? '■ Parar' : '▶ Metrônomo';
    $('#exercises-view .ex-metro')?.classList.toggle('on', engine.running());
  }
  function go(id) {
    const x = list.find((r) => r.e.id === id); if (!x) return;
    stopMetro(); open = x; st.last = id; save(); render();
    $('#scroller').scrollTop = 0; ctx.resetScroll?.();
  }

  function bind() {
    $('#exercises-view').addEventListener('click', (ev) => {
      const t = ev.target.closest('button'); if (!t) return;
      if (t.dataset.open) return go(t.dataset.open);
      if (t.dataset.level != null) { st.level = +t.dataset.level; save(); return render(); }
      if (t.dataset.type != null) { st.type = t.dataset.type; save(); return render(); }
      const act = t.dataset.act; if (!act || !open) return;
      const rows = filtered(), i = rows.findIndex((r) => r.e.id === open.e.id), id = open.e.id;
      if (act === 'back') { stopMetro(); open = null; render(); $('#scroller').scrollTop = 0; }
      else if (act === 'metro') toggleMetro();
      else if (act === 'slower' || act === 'faster') {
        st.bpm[id] = Math.max(30, Math.min(220, (st.bpm[id] || 60) + (act === 'faster' ? 5 : -5))); save();
        const b = $('#ex-bpm'); if (b) b.textContent = st.bpm[id];
      } else if (act === 'done') {
        if (st.done[id]) delete st.done[id]; else { st.done[id] = Date.now(); st.bpm[id] = st.bpm[id] || 60; }
        save(); render();
        if (st.done[id]) ctx.notify?.('Exercício marcado como feito.');
      } else if (act === 'prev' && i > 0) go(rows[i - 1].e.id);
      else if (act === 'next' && i >= 0 && i < rows.length - 1) go(rows[i + 1].e.id);
    });
  }

  function init(context) {
    ctx = context;
    st = Object.assign({}, DEF, ctx.settings().exercises || {});
    st.done = st.done || {}; st.bpm = st.bpm || {};
    if ($('#exercises-view')) bind();
  }
  function activate(on) { active = on; if (!on) { stopMetro(); return; } load(); }
  function refresh() { if (active) { open = null; load(); } }
  window.CifraExercises = { init, activate, refresh };
})();

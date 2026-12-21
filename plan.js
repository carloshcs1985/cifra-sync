/* Cifra Sync — aba "30 dias": plano visual para aprender a música aberta. */
(function () {
  'use strict';
  const P = window.CifraPlanCore, $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TOOL = { together: 'Tocar junto', loop: 'Loop A–B', metro: 'Metrônomo', chords: 'Ver acordes' };
  let ctx = null, active = false, open = null;
  const store = () => (ctx.settings().plans = ctx.settings().plans || { list: {}, current: null });
  const today = () => P.iso(new Date());
  const keyOf = (t) => (t ? (t.artist + ' — ' + t.title).toLowerCase() : null);

  function current() { const s = store(); return s.current && s.list[s.current] ? s.list[s.current] : null; }
  function create() {
    const t = ctx.track(), s = store();
    if (!t) { ctx.notify?.('Abra uma música no Spotify primeiro.'); return; }
    const k = keyOf(t);
    s.list[k] = { title: t.title, artist: t.artist, start: today(), chords: ctx.chords?.() || [], done: {} };
    s.current = k; open = 1; ctx.save(); render();
  }
  function render() {
    if (!active) return;
    const host = $('#plan-view'), s = store(), p = current(), t = ctx.track();
    let h = '<div class="reader-heading"><span class="eyebrow">PLANO VISUAL · 30 DIAS</span><h2>Aprender uma música em 30 dias</h2></div>';
    if (!p) {
      h += `<div class="rt-plan"><p>Cada dia tem 15 a 20 minutos de tarefas: ouvir, acordes, trocas, partes em loop, tocar junto e gravar. O plano usa os acordes da cifra aberta.</p>
        <button class="btn primary" id="pl-new" ${t ? '' : 'disabled'}>${t ? 'Criar plano para ' + esc(t.title) : 'Abra uma música para começar'}</button></div>`;
    } else {
      const plan = P.build(p.chords), pr = P.progress(plan, p.done), di = P.dayIndex(p.start, today());
      if (open == null) open = Math.min(30, Math.max(1, di));
      h += `<div class="pl-song"><b>${esc(p.title)}</b><span class="sub">${esc(p.artist)} · início ${p.start.split('-').reverse().join('/')}</span></div>`;
      h += `<div class="rt-stats"><div><b>${pr.daysDone}</b><span>de 30 dias</span></div><div><b>${pr.pct}%</b><span>das tarefas</span></div><div><b>${di < 1 ? '–' : Math.min(di, 30)}</b><span>dia de hoje</span></div></div>`;
      h += '<div class="pl-bar"><i data-w="' + pr.pct + '"></i></div>';
      for (const w of P.WEEKS) {
        const ds = plan.days.filter((d) => d.week === w.n);
        h += `<div class="pl-week ${w.color}"><div class="pl-wh"><b>Semana ${w.n} · ${w.name}</b><span class="sub">${esc(w.goal)}</span></div><div class="pl-grid">`;
        for (const d of ds) {
          const n = d.tasks.filter((_, i) => p.done[d.day + '.' + i]).length, full = n === d.tasks.length;
          h += `<button class="pl-day${full ? ' done' : n ? ' part' : ''}${d.day === di ? ' today' : ''}${d.day === open ? ' open' : ''}" data-day="${d.day}"><b>${d.day}</b><small>${full ? '✓' : n ? n + '/' + d.tasks.length : ''}</small></button>`;
        }
        h += '</div></div>';
      }
      const d = plan.days[open - 1];
      h += `<div class="rt-plan pl-detail"><div class="rt-plan-head"><span class="eyebrow">DIA ${d.day} · SEMANA ${d.week}</span><span class="sub">${d.tasks.reduce((a, x) => a + x.min, 0)} min</span></div><h3>${esc(d.focus)}</h3>`;
      d.tasks.forEach((x, i) => {
        const k = d.day + '.' + i, on = !!p.done[k];
        h += `<div class="rt-item${on ? ' done' : ''}"><button class="rt-check" data-task="${k}" aria-pressed="${on}" aria-label="Marcar como feito">${on ? '✓' : ''}</button>
          <div class="rt-body"><b>${esc(x.title)}</b> <span class="sub">${x.min} min</span>${x.note ? `<p>${esc(x.note)}</p>` : ''}${x.tool ? `<button class="rt-link" data-go="${x.tool}">${TOOL[x.tool]}</button>` : ''}</div></div>`;
      });
      h += `<div class="pl-nav"><button class="pill" data-day="${Math.max(1, open - 1)}">← Dia anterior</button><button class="pill" data-day="${Math.min(30, open + 1)}">Próximo dia →</button></div></div>`;
      const others = Object.entries(s.list).filter(([k]) => k !== s.current);
      h += `<details class="rt-cfg"><summary>Planos e ajustes</summary>
        <label class="fm-row"><span>Data de início</span><input type="date" id="pl-start" value="${esc(p.start)}"></label>
        <p class="sub">Acordes usados: ${esc(plan.chords.join(' · '))}</p>
        ${t && keyOf(t) !== s.current ? `<button class="pill" id="pl-new">Novo plano: ${esc(t.title)}</button>` : ''}
        <button class="pill" id="pl-rechords">Atualizar acordes pela cifra aberta</button>
        ${others.map(([k, o]) => `<button class="pill" data-switch="${esc(k)}">Abrir plano: ${esc(o.title)}</button>`).join('')}
        <button class="pill" id="pl-del">Apagar este plano</button></details>`;
    }
    host.innerHTML = h;
    host.querySelectorAll('.pl-bar i').forEach((el) => { el.style.width = el.dataset.w + '%'; });
  }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b) return;
    const s = store(), p = current();
    if (b.id === 'pl-new') create();
    else if (b.dataset.day) { open = +b.dataset.day; render(); }
    else if (b.dataset.task && p) { p.done[b.dataset.task] ? delete p.done[b.dataset.task] : (p.done[b.dataset.task] = today()); ctx.save(); render(); }
    else if (b.dataset.go) ctx.go?.(b.dataset.go);
    else if (b.dataset.switch) { s.current = b.dataset.switch; open = null; ctx.save(); render(); }
    else if (b.id === 'pl-rechords' && p) { const c = ctx.chords?.() || []; if (c.length) { p.chords = c; ctx.save(); render(); } else ctx.notify?.('A cifra aberta não tem acordes.'); }
    else if (b.id === 'pl-del' && p) { delete s.list[s.current]; s.current = Object.keys(s.list)[0] || null; open = null; ctx.save(); render(); }
  }
  function init(context) {
    ctx = context;
    const host = $('#plan-view');
    host.addEventListener('click', onClick);
    host.addEventListener('change', (e) => { const p = current(); if (e.target.id === 'pl-start' && e.target.value && p) { p.start = e.target.value; open = null; ctx.save(); render(); } });
  }
  function activate(on) { active = on; if (on) render(); }
  window.CifraPlan = { init, activate, render };
})();

/* Guitarra do Paulo — telas: início (módulos), lista do módulo, aula, ajustes e certificado. */
(function () {
  'use strict';
  const C = window.PauloCourse, Fg = window.PauloFig, app = document.getElementById('app');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = 'paulo.guitarra.v1';
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  let S = { name: 'Paulo', done: {}, days: [], parent: true, unlockAll: false };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  const doneCount = () => Object.keys(S.done).length;
  const stars = () => Object.values(S.done).reduce((a, x) => a + (x.stars || 0), 0);
  const nextLesson = () => C.LESSONS.find((l) => !S.done[l.id]) || C.LESSONS[C.LESSONS.length - 1];
  const unlocked = (l) => S.unlockAll || l.id === 1 || !!S.done[l.id - 1] || !!S.done[l.id];
  const modDone = (m) => C.LESSONS.filter((l) => l.module === m && S.done[l.id]).length;
  function streak() {
    const set = new Set(S.days); let n = 0; const d = new Date();
    if (!set.has(today())) d.setDate(d.getDate() - 1);
    for (;;) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (!set.has(k)) break; n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const starsHtml = (n, big) => `<span class="stars${big ? ' big' : ''}">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;

  /* ---------- telas ---------- */
  function home() {
    const nx = nextLesson(), dc = doneCount(), m = C.MODULES[nx.module - 1];
    app.innerHTML = `
      <header class="top"><div class="hello">${Fg.mascot(dc ? 'happy' : 'wow', 72)}<div><h1>Oi, ${esc(S.name)}!</h1><p>Vamos tocar guitarra hoje?</p></div></div>
        <button class="icon-btn" data-go="settings" aria-label="Ajustes">⚙︎</button></header>
      <section class="stats">
        <div><b>${dc}</b><span>de 100 aulas</span></div><div><b>${stars()}</b><span>estrelas</span></div><div><b>${streak()}</b><span>${streak() === 1 ? 'dia seguido' : 'dias seguidos'}</span></div>
      </section>
      <div class="bigbar"><i data-w="${dc}"></i></div>
      ${dc < 100 ? `<button class="continue m${nx.module}" data-lesson="${nx.id}"><span class="eyebrow">${dc ? 'CONTINUAR' : 'COMEÇAR'} · AULA ${nx.id}</span><b>${esc(nx.title)}</b><span class="sub">Módulo ${nx.module} · ${esc(m.title)} · ${nx.min} min</span><span class="go">▶</span></button>`
        : `<button class="continue m10" data-go="cert"><span class="eyebrow">CURSO CONCLUÍDO</span><b>Ver o certificado</b><span class="go">🏆</span></button>`}
      <h2 class="h2">Módulos</h2>
      <section class="modules">${C.MODULES.map((mo) => { const d = modDone(mo.n), lockFirst = !unlocked(C.LESSONS[(mo.n - 1) * 10]); return `
        <button class="module m${mo.n}${lockFirst ? ' locked' : ''}${d === 10 ? ' complete' : ''}" data-module="${mo.n}">
          <span class="mnum">${mo.n}</span><span class="micon" aria-hidden="true">${lockFirst ? '🔒' : mo.icon}</span>
          <b>${esc(mo.title)}</b><span class="mbar"><i data-w="${d * 10}"></i></span><span class="sub">${d}/10${d === 10 ? ' · medalha!' : ''}</span></button>`; }).join('')}</section>`;
    paintBars();
  }
  function moduleView(n) {
    const mo = C.MODULES[n - 1], list = C.LESSONS.filter((l) => l.module === n);
    app.innerHTML = `
      <header class="top"><button class="back" data-go="home">‹ Início</button><span class="eyebrow">MÓDULO ${n} DE 10</span></header>
      <div class="mod-head m${n}"><span class="micon big" aria-hidden="true">${mo.icon}</span><div><h1>${esc(mo.title)}</h1><p>${modDone(n)} de 10 aulas feitas</p></div></div>
      <ol class="path">${list.map((l) => { const d = S.done[l.id], lock = !unlocked(l); return `
        <li><button class="step m${n}${d ? ' done' : ''}${lock ? ' locked' : ''}" data-lesson="${l.id}"${lock ? ' aria-disabled="true"' : ''}>
          <span class="snum">${lock ? '🔒' : d ? '✓' : l.id}</span><span class="stext"><b>${esc(l.title)}</b><span class="sub">${l.min} min · ${esc(l.kind)}</span></span>${d ? starsHtml(d.stars) : ''}</button></li>`; }).join('')}</ol>`;
  }
  function lessonView(id) {
    const l = C.LESSONS[id - 1], mo = C.MODULES[l.module - 1], d = S.done[l.id];
    if (!unlocked(l)) { toast('Termine a aula anterior para liberar esta.'); return moduleView(l.module); }
    app.innerHTML = `
      <header class="top"><button class="back" data-module="${l.module}">‹ Módulo ${l.module}</button><span class="pill m${l.module}">AULA ${l.id} / 100</span></header>
      <article class="card m${l.module}">
        <div class="card-top"><span class="eyebrow">MÓDULO ${l.module} · ${esc(mo.title.toUpperCase())}</span><h1>${esc(l.title)}</h1>
          <div class="chips"><span>⏱ ${l.min} min</span><span>${esc(l.level)}</span><span>${esc(l.kind)}</span></div></div>
        <div class="card-grid">
          <div class="col">
            <section class="box goal"><h3>🎯 Objetivo da aula</h3><p>${esc(l.goal)}</p></section>
            ${S.parent ? `<section class="box conduct"><h3>📣 Para o papai: como conduzir</h3><p>${esc(l.conduct)}</p></section>` : ''}
            <section class="box mission"><div class="mission-in">${Fg.mascot('happy', 64)}<div><h3>Missão do ${esc(S.name)}</h3><p>${esc(l.mission)}</p></div></div></section>
          </div>
          <div class="col fig">${Fg.figure(l.fig)}
            ${l.audio ? `<div class="listen"><button class="btn play" id="play">🔊 Ouvir</button><button class="btn ghost" id="slow">🐢 Devagar</button></div>` : ''}
          </div>
        </div>
        <section class="box check"><h3>✅ ${esc(l.check)}</h3>
          <p class="sub">Toque nas estrelas: 1 = consegui com ajuda · 2 = consegui sozinho · 3 = ficou perfeito</p>
          <div class="rate">${[1, 2, 3].map((i) => `<button class="star${d && d.stars >= i ? ' on' : ''}" data-rate="${i}" aria-label="${i} estrela${i > 1 ? 's' : ''}">★</button>`).join('')}</div>
          ${d ? `<p class="ok">Aula concluída! ${d.stars} ${d.stars === 1 ? 'estrela' : 'estrelas'}.</p>` : ''}
        </section>
        <footer class="card-foot"><span>MÉTODO GUITARRA DO PAULO · ${l.id}</span></footer>
      </article>
      <nav class="lesson-nav">
        ${l.id > 1 ? `<button class="btn ghost" data-lesson="${l.id - 1}">‹ Anterior</button>` : '<span></span>'}
        ${l.id < 100 ? `<button class="btn ${d ? 'primary' : 'ghost'}" data-lesson="${l.id + 1}"${!d && !S.unlockAll ? ' disabled' : ''}>Próxima ›</button>` : `<button class="btn primary" data-go="cert">Certificado 🏆</button>`}
      </nav>`;
    window.scrollTo(0, 0);
  }
  function settings() {
    app.innerHTML = `
      <header class="top"><button class="back" data-go="home">‹ Início</button><span class="eyebrow">AJUSTES</span></header>
      <section class="box"><label class="row"><span>Nome do aluno</span><input id="s-name" value="${esc(S.name)}" maxlength="20"></label>
        <label class="row"><span>Mostrar "Para o papai" nas aulas</span><input type="checkbox" id="s-parent"${S.parent ? ' checked' : ''}></label>
        <label class="row"><span>Liberar todas as aulas<br><small class="sub">Sem esperar terminar a anterior</small></span><input type="checkbox" id="s-unlock"${S.unlockAll ? ' checked' : ''}></label></section>
      <section class="box"><h3>Progresso</h3><p>${doneCount()} aulas feitas · ${stars()} estrelas · ${S.days.length} dias de estudo</p>
        <div class="confirm"><button class="btn ghost" id="s-reset">Apagar o progresso</button><span id="s-confirm" hidden><b>Apagar tudo?</b> <button class="btn danger" id="s-yes">Sim, apagar</button> <button class="btn ghost" id="s-no">Cancelar</button></span></div></section>
      <section class="box"><h3>Como instalar no iPad</h3><p>No Safari: botão Compartilhar → "Adicionar à Tela de Início". O app abre em tela cheia e funciona sem internet depois da primeira vez.</p>
        <p class="sub">As músicas de artistas aparecem só como acordes e batidas. Para tocar junto com a gravação, use o Cifra Sync do papai.</p></section>`;
  }
  function cert() {
    const dc = doneCount();
    app.innerHTML = `
      <header class="top"><button class="back" data-go="home">‹ Início</button></header>
      <section class="cert">${Fg.mascot('wow', 120)}
        <span class="eyebrow">CERTIFICADO</span><h1>${esc(S.name)}</h1>
        <p>${dc >= 100 ? 'concluiu as 100 aulas do curso Guitarra do Paulo' : `já concluiu ${dc} das 100 aulas. Falta pouco!`}</p>
        ${starsHtml(3, true)}<p class="sub">${stars()} estrelas · ${new Date().toLocaleDateString('pt-BR')}</p></section>`;
  }
  function paintBars() { app.querySelectorAll('[data-w]').forEach((el) => { el.style.width = Math.min(100, +el.dataset.w) + '%'; }); }

  /* ---------- ações ---------- */
  let toastT = 0;
  function toast(msg) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
  function celebrate(n) {
    const c = document.createElement('div'); c.className = 'confetti'; c.innerHTML = [...Array(24)].map((_, i) => `<i class="c${i % 5}"></i>`).join('');
    document.body.appendChild(c); c.querySelectorAll('i').forEach((el) => { el.style.left = Math.random() * 100 + '%'; el.style.animationDelay = Math.random() * 0.4 + 's'; });
    setTimeout(() => c.remove(), 2200); toast(n === 3 ? 'Perfeito! ★★★' : n === 2 ? 'Muito bem! ★★' : 'Boa! Com prática vira 3 estrelas.');
  }
  function route() {
    Fg.stop();
    const h = location.hash.replace('#', '');
    if (/^aula\d+$/.test(h)) return lessonView(+h.slice(4));
    if (/^modulo\d+$/.test(h)) return moduleView(+h.slice(6));
    if (h === 'ajustes') return settings();
    if (h === 'certificado') return cert();
    home();
  }
  const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };
  app.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.lesson) { const l = C.LESSONS[+b.dataset.lesson - 1]; if (!unlocked(l)) return toast('Termine a aula anterior para liberar esta.'); return go('aula' + b.dataset.lesson); }
    if (b.dataset.module) return go('modulo' + b.dataset.module);
    if (b.dataset.go) return go({ home: '', settings: 'ajustes', cert: 'certificado' }[b.dataset.go]);
    if (b.id === 'play' || b.id === 'slow') {
      const l = C.LESSONS[+location.hash.slice(5) - 1]; Fg.stop();
      const dur = await Fg.play(l.audio, b.id === 'slow' ? 0.6 : 1); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), dur * 1000);
      return;
    }
    if (b.dataset.rate) {
      const id = +location.hash.slice(5), n = +b.dataset.rate, first = !S.done[id];
      S.done[id] = { stars: n, at: today() }; if (!S.days.includes(today())) S.days.push(today()); save();
      lessonView(id); celebrate(n);
      const l = C.LESSONS[id - 1];
      if (first && l.inModule === 10) setTimeout(() => toast(`Medalha do Módulo ${l.module}! 🏅`), 2700);
      return;
    }
    if (b.id === 's-reset') { document.getElementById('s-confirm').hidden = false; return; }
    if (b.id === 's-no') { document.getElementById('s-confirm').hidden = true; return; }
    if (b.id === 's-yes') { S.done = {}; S.days = []; save(); toast('Progresso apagado.'); return settings(); }
  });
  app.addEventListener('change', (e) => {
    if (e.target.id === 's-name') { S.name = e.target.value.trim() || 'Paulo'; save(); }
    if (e.target.id === 's-parent') { S.parent = e.target.checked; save(); }
    if (e.target.id === 's-unlock') { S.unlockAll = e.target.checked; save(); }
  });
  window.addEventListener('hashchange', route);
  route();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

/* Cifra Sync — aba "Braço": mapa das notas, treino com metrônomo, jogos do CAGED e tela sempre ligada. */
(function () {
  'use strict';
  const F = window.CifraFretmapCore, $ = (s) => document.querySelector(s);
  const INLAY = [3, 5, 7, 9, 15, 17, 19, 21];
  const DEFAULTS = { view: 'notes', solfege: false, flat: false, frets: 12, tuning: 'padrao', showAll: false, nameInDot: true, lefty: false, focus: 9,
    bpm: 60, beats: 2, direction: 'down', trainAll: true, naturals: true, sound: true, reveal: true, songRoots: false,
    scaleRoot: 9, scaleId: 'penta_m', scaleBox: 'all', scaleLabels: 'degree', scaleBpm: 70, scaleSub: 2,
    cagedRoot: 4, cagedQuality: 'maior', cagedShape: 'all', cagedGame: 'explore', cagedRandom: false, cagedLabels: 'role', cagedBest: {} };
  let ctx = null, st = null, active = false;
  const T = { revealed: {}, on: false, beat: 0, target: 9, audio: null, nextTime: 0, timer: 0, queue: [], raf: 0, best: {} };
  const G = { round: null, picks: new Set(), result: null, score: 0, streak: 0, answered: false, guess: null };

  const save = () => { if (ctx) { ctx.settings().fretmap = st; ctx.save(); } };
  const opts = () => ({ solfege: st.solfege, flat: st.flat });
  const instrument = () => window.CifraTabs?.instrument?.() || ctx?.settings().instrument || 'guitarra';
  const inst = () => F.INSTRUMENTS[instrument()] || F.INSTRUMENTS.guitarra;
  const tuning = () => F.tuningOf(instrument(), st.tuning);
  const strings = () => tuning().length;
  const maxFrets = () => Math.min(st.frets, inst().frets);
  const cagedOk = () => instrument() !== 'cavaquinho' && (st.tuning === 'padrao' || !inst().tunings[st.tuning]);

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

  /* ---------- desenho genérico do braço ----------
     cell(s, f, pc) → null | { cls, label, cur, tap }                              */
  function shownStrings() { const n = strings(), s = [...Array(n).keys()].reverse(); return st.lefty ? s.reverse() : s; } // corda mais aguda em cima
  function drawBoard(cell, curString) {
    const host = $('#fretmap-board'); if (!host) return;
    const tun = tuning(), n = tun.length, frets = maxFrets(), widths = F.fretWidths(frets);
    const cols = (st.lefty ? widths.slice().reverse() : widths).map((w) => w.toFixed(3) + 'fr').join(' ');
    const fretList = [...Array(frets + 1).keys()]; if (st.lefty) fretList.reverse();
    let h = '<div class="fm-nums">' + fretList.map((f) => `<span class="${INLAY.includes(f) || f === 12 ? 'mark' : ''}">${f === 0 ? '' : f}</span>`).join('') + '</div><div class="fm-neck">';
    for (const f of fretList) {
      h += `<div class="fm-col${f === 0 ? ' open' : ''}">`;
      if (INLAY.includes(f)) h += '<i class="fm-inlay"></i>';
      if (f === 12) h += '<i class="fm-inlay a"></i><i class="fm-inlay b"></i>';
      for (const s of shownStrings()) {
        const pc = (tun[s] + f) % 12, w = 1 + (n - 1 - s) * (n === 4 ? 0.3 : 0.35), c = cell(s, f, pc);
        h += `<div class="fm-cell${curString === s ? ' cur' : ''}${c && c.tap ? ' tap' : ''}" data-sw="${w}" data-s="${s}" data-f="${f}">${c && c.cls ? `<b class="fm-dot ${c.cls}" data-pc="${pc}">${c.label || ''}</b>` : ''}</div>`;
      }
      h += '</div>';
    }
    host.innerHTML = h + '</div>';
    host.classList.toggle('four', n === 4);
    // A política de segurança (CSP) bloqueia style= no HTML; aplicamos pelo CSSOM.
    host.querySelectorAll('.fm-nums,.fm-neck').forEach((el) => { el.style.gridTemplateColumns = cols; });
    host.querySelectorAll('[data-sw]').forEach((el) => el.style.setProperty('--sw', el.dataset.sw + 'px'));
    $('#fretmap-strings').innerHTML = shownStrings().map((s) => `<span class="${curString === s ? 'cur' : ''}">${n - s}<small>${F.name(tun[s], opts())}</small></span>`).join('');
  }

  function render() {
    if (!st) return;
    $('#fretmap-view').dataset.view = st.view;
    document.querySelectorAll('#fm-view button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.view)));
    if (st.view === 'caged') return renderCaged();
    if (st.view === 'dict' || st.view === 'field') return window.CifraHarmony?.render(st.view);
    if (st.view === 'scales') return renderScales();
    if (st.view === 'metro') return window.CifraMetronome?.render();
    window.CifraPractice?.render(st.view);
    if (st.view === 'tuner' || st.view === 'ear') return;
    const roots = st.songRoots ? F.songRoots(ctx?.song()?.sheet, ctx?.song()?.transpose, window.CifraCore) : [];
    const training = T.on, step = training ? F.stepAt(Math.max(0, T.beat - 1), st.beats, st.direction, strings()) : null;
    drawBoard((s, f, pc) => {
      if (training) return pc === T.target && T.revealed[s] ? { cls: 'hit', label: st.nameInDot ? F.name(pc, opts()) : '' } : null;
      if (pc === st.focus) return { cls: 'focus', label: st.nameInDot ? F.name(pc, opts()) : '' };
      if (roots.includes(pc)) return { cls: 'root', label: F.name(pc, opts()) };
      if (st.showAll) return { cls: F.NATURAL.includes(pc) ? 'all' : 'all acc', label: F.name(pc, opts()) };
      return null;
    }, training && step ? step.string : null);
    const count = F.positions(training ? T.target : st.focus, tuning(), maxFrets()).length, n = strings();
    $('#fretmap-title').innerHTML = training
      ? `<strong>${F.name(T.target, opts())}</strong> <span class="sub">encontre na corda ${step ? n - step.string : n} · ${st.bpm} BPM</span>`
      : `<strong>${F.name(st.focus, opts())}</strong> <span class="sub">${count} posições até a casa ${maxFrets()} · ${inst().name}</span>`;
    renderChips();
  }
  function renderChips() {
    const sel = st.view === 'caged' ? st.cagedRoot : st.view === 'scales' ? st.scaleRoot : st.focus;
    $('#fretmap-chips').innerHTML = [...Array(12).keys()].map((pc) => `<button class="fm-chip${pc === sel && !T.on ? ' on' : ''}${F.NATURAL.includes(pc) ? '' : ' acc'}" data-pc="${pc}">${F.name(pc, opts())}</button>`).join('');
  }

  /* ---------- CAGED ---------- */
  const chordName = (root, q) => F.name(root, opts()) + (q === 'menor' ? 'm' : '');
  const SHAPE_NAME = { C: 'Dó', A: 'Lá', G: 'Sol', E: 'Mi', D: 'Ré' };
  function shapesNow(root, q) { return F.cagedShapes(root, q, maxFrets()); }
  function label(note) { return st.cagedLabels === 'role' ? note.role : st.cagedLabels === 'note' ? F.name(note.pc, opts()) : ''; }
  function newRound() {
    const q = st.cagedQuality, pool = st.cagedRandom ? [...Array(12).keys()] : [st.cagedRoot];
    let shape = null, tries = 0;
    while (!shape && tries++ < 30) {
      const root = pool[Math.floor(Math.random() * pool.length)], list = shapesNow(root, q);
      const choices = st.cagedShape === 'all' ? list : list.filter((x) => x.shape === st.cagedShape);
      const prev = G.round && G.round.shape;
      const fresh = choices.filter((x) => !prev || x.shape !== prev.shape || x.root !== prev.root);
      shape = (fresh.length ? fresh : choices)[Math.floor(Math.random() * (fresh.length || choices.length))] || null;
    }
    G.round = shape ? { shape } : null; G.picks = new Set(); G.result = null; G.answered = false; G.guess = null;
  }
  function renderCaged() {
    renderChips();
    const ok = cagedOk(), host = $('#fm-caged-body');
    $('#fm-caged-off').hidden = ok; host.hidden = !ok;
    if (!ok) { drawBoard(() => null); $('#fretmap-title').innerHTML = '<strong>CAGED</strong> <span class="sub">guitarra ou violão, afinação padrão</span>'; return; }
    document.querySelectorAll('#fm-cq button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.cagedQuality)));
    document.querySelectorAll('#fm-cgame button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.cagedGame)));
    document.querySelectorAll('#fm-clabels button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.cagedLabels)));
    $('#fm-crandom').checked = !!st.cagedRandom;
    const list = shapesNow(st.cagedRoot, st.cagedQuality), names = list.map((x) => x.shape);
    // abas de desenho (só os que existem para esta qualidade)
    $('#fm-cshape').innerHTML = '<button data-v="all">Todos</button>' + F.CAGED_ORDER.filter((x) => st.cagedQuality === 'maior' || ['A', 'E', 'D'].includes(x)).map((x) => `<button data-v="${x}" class="sh-${x}">${x}</button>`).join('');
    if (st.cagedShape !== 'all' && !F.CAGED_ORDER.includes(st.cagedShape)) st.cagedShape = 'all';
    document.querySelectorAll('#fm-cshape button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.cagedShape)));
    const game = st.cagedGame;
    $('#fm-cplay').hidden = game === 'explore';
    $('#fm-cguess').hidden = game !== 'guess';
    $('#fm-ccheck').hidden = game !== 'build';
    const bestKey = game + '|' + st.cagedQuality;
    $('#fm-cscore').innerHTML = game === 'explore' ? '' : `<span>Acertos <b>${G.score}</b></span><span>Sequência <b>${G.streak}</b></span><span>Recorde <b>${(st.cagedBest || {})[bestKey] || 0}</b></span>`;

    if (game === 'explore') {
      const visible = st.cagedShape === 'all' ? list : list.filter((x) => x.shape === st.cagedShape);
      // a mesma casa pode pertencer a dois desenhos vizinhos: pinta metade de cada cor
      const map = new Map(); visible.forEach((sh) => sh.notes.forEach((n) => { const k = n.string + '-' + n.fret; if (!map.has(k)) map.set(k, { n, list: [] }); map.get(k).list.push(sh.shape); }));
      drawBoard((s, f) => { const v = map.get(s + '-' + f); if (!v) return null; const [a, b] = v.list; return { cls: `sh sh-${a}${b ? ' two sh2-' + b : ''}${v.n.role === 'T' ? ' tonic' : ''}`, label: label(v.n) }; });
      const order = list.map((x) => `<b class="sh-${x.shape}">${x.shape}</b> casa ${x.low}${x.low !== x.high ? '–' + x.high : ''}`).join(' · ');
      $('#fretmap-title').innerHTML = `<strong>${chordName(st.cagedRoot, st.cagedQuality)}</strong> <span class="sub">${names.length} desenhos no braço</span>`;
      $('#fm-cprompt').innerHTML = `<p class="fm-order">${order}</p><p class="sub">Desenhos vizinhos dividem notas: bolinha com duas cores é uma casa que pertence aos dois. Para estudar, toque um desenho por vez (botões C A G E D) e use “Todos” para ver como eles se encaixam. T = tônica · 3 / ♭3 = terça · 5 = quinta.</p>`;
      return;
    }
    if (!G.round || G.round.shape.quality !== st.cagedQuality) newRound();
    if (!G.round) { drawBoard(() => null); $('#fm-cprompt').textContent = 'Nenhum desenho cabe nas casas visíveis. Mostre as 22 casas.'; return; }
    const sh = G.round.shape;
    if (game === 'guess') {
      drawBoard((s, f) => { const n = sh.notes.find((x) => x.string === s && x.fret === f); return n ? { cls: `sh ${G.answered ? 'sh-' + sh.shape : 'mystery'}${n.role === 'T' ? ' tonic' : ''}`, label: label(n) } : null; });
      $('#fretmap-title').innerHTML = `<strong>${chordName(sh.root, sh.quality)}</strong> <span class="sub">qual desenho do CAGED é este?</span>`;
      $('#fm-cguess').innerHTML = F.CAGED_ORDER.filter((x) => sh.quality === 'maior' || ['A', 'E', 'D'].includes(x)).map((x) => `<button class="pill sh-${x}${G.answered && x === sh.shape ? ' right' : ''}${G.answered && x === G.guess && x !== sh.shape ? ' wrong' : ''}" data-g="${x}"${G.answered ? ' disabled' : ''}>${x}</button>`).join('');
      $('#fm-cprompt').innerHTML = G.answered ? (G.guess === sh.shape ? `<p class="ok">Isso! Desenho de <b>${sh.shape}</b>, casas ${sh.low}–${sh.high}.</p>` : `<p class="bad">Era o desenho de <b>${sh.shape}</b> (${SHAPE_NAME[sh.shape]}). Repare onde está a tônica.</p>`) + '<button class="btn primary" id="fm-cnext">Próximo</button>' : '<p class="sub">Dica: procure a tônica (T) mais grave e em qual corda ela está.</p>';
      return;
    }
    // build: o aluno toca nas casas para montar o desenho
    const res = G.result, want = new Map(sh.notes.map((n) => [n.string + '-' + n.fret, n]));
    drawBoard((s, f) => {
      const k = s + '-' + f;
      if (res) {
        if (res.right.includes(k)) return { cls: 'sh hit', label: label(want.get(k)) };
        if (res.wrong.includes(k)) return { cls: 'sh wrong', label: '×' };
        if (res.missed.includes(k)) return { cls: 'sh missed', label: label(want.get(k)) };
        return null;
      }
      return G.picks.has(k) ? { cls: 'sh pick', label: '●', tap: true } : { tap: true };
    });
    $('#fretmap-title').innerHTML = `<strong>${chordName(sh.root, sh.quality)}</strong> <span class="sub">no desenho de <b class="sh-${sh.shape}">${sh.shape}</b></span>`;
    $('#fm-ccheck').textContent = res ? 'Próximo' : `Conferir (${G.picks.size} ${G.picks.size === 1 ? 'casa' : 'casas'})`;
    $('#fm-cprompt').innerHTML = res
      ? (res.perfect ? `<p class="ok">Perfeito! ${chordName(sh.root, sh.quality)} no desenho de ${sh.shape}, casas ${sh.low}–${sh.high}.</p>` : `<p class="bad">${res.right.length} certas · ${res.wrong.length} a mais · ${res.missed.length} faltando. As que faltavam estão contornadas.</p>`)
      : `<p class="sub">Toque nas casas para montar o acorde. Toque de novo para desmarcar. Cordas que não soam ficam vazias.</p>`;
  }
  function scorePoint(right) {
    if (right) { G.score++; G.streak++; } else G.streak = 0;
    const key = st.cagedGame + '|' + st.cagedQuality; st.cagedBest = st.cagedBest || {};
    if (G.streak > (st.cagedBest[key] || 0)) { st.cagedBest[key] = G.streak; save(); }
  }


  /* ---------- Escalas ---------- */
  const R = { engine: null, seq: [], i: -1 };
  function scaleBoxesNow() { return F.scaleBoxes(st.scaleRoot, st.scaleId, tuning(), maxFrets()); }
  function currentBox() { if (st.scaleBox === 'all') return null; return scaleBoxesNow().find((b) => String(b.number) === String(st.scaleBox)) || null; }
  function renderScales() {
    renderChips();
    const sc = F.SCALES[st.scaleId] || F.SCALES.penta_m, boxes = scaleBoxesNow(), box = currentBox();
    if (st.scaleBox !== 'all' && !box) st.scaleBox = 'all';
    $('#fm-sid').value = st.scaleId;
    $('#fm-sbox').innerHTML = '<button data-v="all">Braço todo</button>' + boxes.slice().sort((a, b) => a.number - b.number).map((b) => `<button data-v="${b.number}">${b.number}</button>`).join('');
    document.querySelectorAll('#fm-sbox button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(st.scaleBox))));
    document.querySelectorAll('#fm-slabels button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st.scaleLabels)));
    document.querySelectorAll('#fm-ssub button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === st.scaleSub)));
    $('#fm-sbpm').textContent = st.scaleBpm + ' BPM';
    const notes = box ? box.notes : F.scaleNotes(st.scaleRoot, st.scaleId, tuning(), maxFrets());
    const map = new Map(notes.map((n) => [n.string + '-' + n.fret, n])), cur = R.i >= 0 ? R.seq[R.i] : null;
    const lab = (n) => st.scaleLabels === 'degree' ? n.degree : st.scaleLabels === 'note' ? F.name(n.pc, opts()) : '';
    drawBoard((s, f) => {
      const n = map.get(s + '-' + f); if (!n) return null;
      const playing = cur && cur.string === s && cur.fret === f;
      return { cls: `sc${n.degree === 'T' ? ' tonic' : ''}${n.extra || n.degree === '♭5' && st.scaleId === 'blues' ? ' blue' : ''}${cur ? (playing ? ' play' : ' dim') : ''}`, label: lab(n) };
    }, cur ? cur.string : null);
    // leva a rolagem do braço até o desenho escolhido (só quando o desenho muda)
    const boxKey = box ? st.scaleRoot + st.scaleId + box.number + maxFrets() : '';
    if (box && boxKey !== R.scrolled) { R.scrolled = boxKey; const col = document.querySelectorAll('#fretmap-board .fm-col')[st.lefty ? maxFrets() - box.high : Math.max(0, box.low - 1)]; const sc2 = document.querySelector('.fm-scroll'); if (col && sc2) sc2.scrollLeft = Math.max(0, col.offsetLeft - 8); }
    if (!box) R.scrolled = '';
    $('#fretmap-title').innerHTML = `<strong>${F.name(st.scaleRoot, opts())}</strong> <span class="sub">${sc.name}${box ? ` · desenho ${box.number} (casas ${box.low}–${box.high})` : ''}</span>`;
    $('#fm-sinfo').innerHTML = `Fórmula: <b>${sc.iv.map((i) => ['T', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'][i]).join(' – ')}</b> · notas: ${sc.iv.map((i) => F.name((st.scaleRoot + i) % 12, opts())).join(' ')}`;
    $('#fm-srun').disabled = !box; $('#fm-srun').textContent = R.engine?.running() ? 'Parar' : box ? 'Tocar junto com o metrônomo' : 'Escolha um desenho (1, 2, 3…) para tocar junto';
  }
  function stopRun() { if (R.engine?.running()) R.engine.stop(); R.i = -1; const b = $('#fm-srun'); if (b && st?.view === 'scales') render(); }
  function startRun() {
    const box = currentBox(); if (!box) return;
    R.seq = F.scaleRun(box, tuning()); R.i = -1;
    R.engine = R.engine || window.CifraMetronome.createEngine(() => ({ bpm: st.scaleBpm, beats: 4, subdiv: st.scaleSub, accent: true, sound: st.sound }), () => { R.i = (R.i + 1) % R.seq.length; render(); });
    R.engine.start(); render();
  }
  function bindScales() {
    $('#fm-sid').innerHTML = Object.keys(F.SCALES).map((k) => `<option value="${k}">${F.SCALES[k].name}</option>`).join('');
    $('#fm-sid').onchange = (e) => { st.scaleId = e.target.value; st.scaleBox = 'all'; save(); stopRun(); render(); };
    const seg = (sel, key, num) => { $(sel).onclick = (e) => { const b = e.target.closest('button[data-v]'); if (!b) return; st[key] = num ? +b.dataset.v : b.dataset.v; save(); if (key !== 'scaleLabels') stopRun(); render(); }; };
    seg('#fm-sbox', 'scaleBox'); seg('#fm-slabels', 'scaleLabels'); seg('#fm-ssub', 'scaleSub', true);
    document.querySelectorAll('[data-sbpm]').forEach((b) => { b.onclick = () => { st.scaleBpm = Math.max(30, Math.min(240, st.scaleBpm + +b.dataset.sbpm)); save(); render(); }; });
    $('#fm-srun').onclick = () => (R.engine?.running() ? stopRun() : startRun());
  }

  /* ---------- metrônomo / treino de notas ---------- */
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
      const s = F.stepAt(T.scheduled, st.beats, st.direction, strings());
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
    const n = strings(), s = F.stepAt(beat, st.beats, st.direction, n);
    if (s.newRound && beat > 0) {
      const k = String(T.target); T.best[k] = Math.max(T.best[k] || 0, st.bpm); st.best = T.best; save();
      if (st.trainAll) T.target = F.nextTarget(T.target, st.naturals);
      T.revealed = {};
      announce();
    }
    if (s.firstBeat && st.reveal && beat > 0) { const prev = F.stepAt(beat - 1, st.beats, st.direction, n); if (!s.newRound) T.revealed[prev.string] = true; }
    T.beat = beat + 1;
    render();
    $('#fretmap-beat').textContent = '●'.repeat(s.beatInStep + 1) + '○'.repeat(Math.max(0, st.beats - s.beatInStep - 1));
  }
  function announce() { const el = $('#fretmap-target'); el.textContent = F.name(T.target, opts()); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  async function start() {
    try { T.audio = T.audio || new (window.AudioContext || window.webkitAudioContext)(); await T.audio.resume(); } catch (e) { ctx?.notify?.('Não foi possível ligar o som'); }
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
    // afinações do instrumento atual
    const tsel = $('#fm-tuning'), list = inst().tunings;
    tsel.innerHTML = Object.keys(list).map((k) => `<option value="${k}">${list[k].name}</option>`).join('');
    if (!list[st.tuning]) st.tuning = 'padrao';
    tsel.value = st.tuning;
    const fullBtn = document.querySelector('#fm-frets button[data-v="22"]'); if (fullBtn) fullBtn.textContent = `todas (${inst().frets})`;
    for (const k of ['showAll', 'nameInDot', 'lefty', 'naturals', 'sound', 'reveal', 'songRoots']) { const el = $('#fm-' + k); if (el) el.checked = !!st[k]; }
    $('#fm-bpm').value = st.bpm; $('#fm-bpm-val').textContent = st.bpm + ' BPM';
    const best = st.best || {}, top = Object.keys(best).sort((a, b) => best[b] - best[a]).slice(0, 12);
    $('#fm-best').innerHTML = top.length ? top.map((k) => `<span>${F.name(+k, opts())} <b>${best[k]}</b></span>`).join('') : '<span class="sub">Ainda sem treinos registrados.</span>';
    $('#fm-songroots-row').hidden = !ctx?.song();
    const dir = document.querySelectorAll('#fm-dir button'), n = strings();
    if (dir.length === 2) { dir[0].textContent = `${n}ª → 1ª`; dir[1].textContent = `1ª → ${n}ª`; }
  }
  function bind() {
    document.querySelectorAll('#fm-view button').forEach((b) => { b.onclick = () => { if (T.on) stop(); stopRun(); if (b.dataset.v !== 'metro') window.CifraMetronome?.hide(); if (b.dataset.v !== 'tuner') window.CifraPractice?.hide(); st.view = b.dataset.v; save(); render(); }; });
    bindScales();
    $('#fretmap-chips').onclick = (e) => {
      const b = e.target.closest('[data-pc]'); if (!b) return;
      if (st.view === 'caged') { st.cagedRoot = +b.dataset.pc; save(); if (st.cagedGame !== 'explore') newRound(); return render(); }
      if (st.view === 'scales') { st.scaleRoot = +b.dataset.pc; save(); stopRun(); return render(); }
      st.focus = +b.dataset.pc; save(); if (T.on && !st.trainAll) { T.target = st.focus; announce(); } render();
    };
    $('#fretmap-board').onclick = (e) => {
      if (st.view === 'caged') {
        if (st.cagedGame !== 'build' || G.result) return;
        const c = e.target.closest('.fm-cell'); if (!c) return;
        const k = c.dataset.s + '-' + c.dataset.f;
        // uma casa por corda: marcar outra casa na mesma corda troca a marcação
        for (const p of [...G.picks]) if (p.split('-')[0] === c.dataset.s && p !== k) G.picks.delete(p);
        G.picks.has(k) ? G.picks.delete(k) : G.picks.add(k);
        return render();
      }
      const b = e.target.closest('[data-pc]'); if (!b || T.on) return; st.focus = +b.dataset.pc; save(); render();
    };
    $('#fm-tuning').onchange = (e) => { st.tuning = e.target.value; save(); render(); };
    for (const k of ['showAll', 'nameInDot', 'lefty', 'naturals', 'sound', 'reveal', 'songRoots']) { const el = $('#fm-' + k); if (el) el.onchange = () => { st[k] = el.checked; save(); render(); }; }
    $('#fm-bpm').oninput = (e) => { st.bpm = +e.target.value; $('#fm-bpm-val').textContent = st.bpm + ' BPM'; save(); };
    for (const d of [-4, 4]) $(d < 0 ? '#fm-bpm-down' : '#fm-bpm-up').onclick = () => { st.bpm = Math.max(30, Math.min(220, st.bpm + d)); syncControls(); save(); };
    $('#fm-start').onclick = () => (T.on ? stop() : start());
    // CAGED
    const seg = (sel, key, after) => { $(sel).onclick = (e) => { const b = e.target.closest('button[data-v]'); if (!b) return; st[key] = b.dataset.v; save(); after?.(); render(); }; };
    seg('#fm-cq', 'cagedQuality', () => { if (st.cagedQuality === 'menor' && !['all', 'A', 'E', 'D'].includes(st.cagedShape)) st.cagedShape = 'all'; newRound(); });
    seg('#fm-cshape', 'cagedShape', () => newRound());
    seg('#fm-cgame', 'cagedGame', () => { G.score = 0; G.streak = 0; newRound(); });
    seg('#fm-clabels', 'cagedLabels');
    $('#fm-crandom').onchange = (e) => { st.cagedRandom = e.target.checked; save(); newRound(); render(); };
    $('#fm-cguess').onclick = (e) => { const b = e.target.closest('[data-g]'); if (!b || G.answered) return; G.guess = b.dataset.g; G.answered = true; scorePoint(G.guess === G.round.shape.shape); render(); };
    $('#fm-cprompt').onclick = (e) => { if (e.target.id === 'fm-cnext') { newRound(); render(); } };
    $('#fm-ccheck').onclick = () => {
      if (G.result) { newRound(); return render(); }
      G.result = F.checkShape(G.round.shape, [...G.picks]); scorePoint(G.result.perfect); render();
    };
  }

  function init(context) {
    ctx = context;
    st = Object.assign({}, DEFAULTS, ctx.settings().fretmap || {});
    T.best = st.best || {};
    window.CifraHarmony?.init(ctx, (view) => { if (T.on) stop(); st.view = view; save(); render(); document.querySelector('#fretmap-view')?.scrollIntoView?.({ block: 'start' }); });
    window.CifraMetronome?.init(ctx);
    window.CifraPractice?.init(ctx);
    bind(); syncControls(); render();
    const keep = $('#m-keep-awake');
    if (keep) {
      keep.checked = ctx.settings().keepAwake !== false;
      keep.onchange = () => { ctx.settings().keepAwake = keep.checked; ctx.save(); Wake.set(keep.checked); };
    }
    Wake.set(ctx.settings().keepAwake !== false);
  }
  function activate(on) { active = on; if (!on) { stopRun(); window.CifraMetronome?.hide(); window.CifraPractice?.hide(); } if (!on && T.on) stop(); if (on) { syncControls(); render(); } }
  function refresh() { if (!st) return; if (T.on) stop(); G.round = null; syncControls(); if (active) render(); }
  function show(view) { if (T.on) stop(); st.view = view; save(); render(); }
  window.CifraFretmap = { init, activate, refresh, show, wakeSupported: () => Wake.supported() };
})();

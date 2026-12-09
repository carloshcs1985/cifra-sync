/* Cifra Sync — aba "Braço": dicionário de acordes e roda do campo harmônico. */
(function () {
  'use strict';
  const H = window.CifraHarmonyCore, $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let ctx = null, st = null, onView = null;
  const save = () => { ctx.settings().harmony = st; ctx.save(); };
  const name = (pc) => H.pretty(H.ROOTS[pc]);

  /* ---------------- Dicionário ---------------- */
  async function renderDict() {
    const host = $('#fm-dict'); if (!host) return;
    const t = H.typeById(st.type), chord = H.chordText(st.root, st.type, st.bass);
    $('#hd-roots').innerHTML = H.ROOTS.map((r, pc) => `<button class="fm-chip${pc === st.root ? ' on' : ''}${r.length > 1 ? ' acc' : ''}" data-root="${pc}">${H.pretty(r)}</button>`).join('');
    $('#hd-types').innerHTML = H.TYPES.map((x) => `<button class="hd-type${x.id === st.type ? ' on' : ''}" data-type="${x.id}">${x.label}</button>`).join('');
    const notes = H.notes(st.root, st.type);
    $('#hd-card').innerHTML = `<div><span class="sub">${esc(t.name)}${st.bass != null && st.bass !== st.root ? ' com baixo em ' + name(st.bass) : ''}</span><h2>${esc(H.pretty(chord))}</h2>
      <div class="hd-notes">${notes.map((n) => `<span><b>${name(n.pc)}</b><small>${n.role}</small></span>`).join('')}</div></div>
      <button class="pill hd-play" data-play="voicing" aria-label="Ouvir ${esc(H.pretty(chord))}">▶ Ouvir</button>`;
    renderVariations();
    lastEntry = null;
    const list = $('#hd-shapes'); list.innerHTML = '<p class="sub">Carregando diagramas…</p>';
    try { await ctx.shapes?.(); } catch (e) { list.innerHTML = `<p class="sub">${esc(e.message)}</p>`; return; }
    const entry = ctx.entry?.(chord);
    if (!entry || !entry.positions?.length) {
      list.innerHTML = '<p class="sub">Não há diagrama deste acorde para o instrumento escolhido. As notas acima continuam valendo: monte no braço pela aba “Notas no braço”.</p>';
      $('#hd-count').textContent = '';
      return;
    }
    $('#hd-count').textContent = `${entry.positions.length} ${entry.positions.length === 1 ? 'posição' : 'posições'}`;
    lastEntry = entry;
    list.innerHTML = entry.positions.map((p, i) => `<figure class="hd-shape"><div class="hd-svg">${ctx.svg(chord, i)}</div><figcaption>${i + 1}ª · casa ${p.baseFret} <button class="hd-mini" data-play="${i}" aria-label="Ouvir a ${i + 1}ª posição">▶</button></figcaption></figure>`).join('');
  }
  /* ---------------- Variações e som ---------------- */
  let lastEntry = null;
  const OPEN = [40, 45, 50, 55, 59, 64];
  /** Tom da música aberta (para marcar as variações que cabem no tom). */
  function songKey() {
    const song = ctx.song?.(); if (!song) return null;
    const C = window.CifraCore, k = C.transposeSheet(song.sheet, song.transpose || 0).key;
    const pc = H.keyPcOf(song.tonic ? C.transposeSheet(song.tonic, song.transpose || 0).text : k, C);
    return pc == null ? null : { pc, name: k };
  }
  function renderVariations() {
    const host = $('#hd-vars'); if (!host) return;
    const key = songKey(), vars = H.variations(st.root, st.type, key ? key.pc : null);
    if (!vars.length) { host.innerHTML = ''; return; }
    host.innerHTML = `<span class="eyebrow">VARIAÇÕES · TROQUE ${esc(H.pretty(H.chordText(st.root, st.type, st.bass)))} POR</span>
      ${key ? `<p class="sub">✓ marca as que ficam dentro do tom da música aberta (${esc(H.pretty(key.name || ''))}).</p>` : ''}
      <div class="hd-vars">${vars.map((v) => `<button class="hd-var" data-root="${v.root}" data-type="${v.type}" data-bass="${v.bass == null ? '' : v.bass}">
        <b>${esc(H.pretty(v.text))}${v.inKey ? ' <i class="hd-in">✓</i>' : ''}</b><small>${esc(v.feel)}</small></button>`).join('')}</div>`;
  }
  function play(kind) {
    const S = window.CifraSound; if (!S) return;
    if (kind === 'voicing' || !lastEntry) return S.chord(H.voicing(st.root, st.type, st.bass));
    const p = lastEntry.positions[+kind]; if (p) S.chord(H.shapeMidi(p, OPEN));
  }
  function searchChord(text) {
    const p = H.parse(text, window.CifraCore);
    const msg = $('#hd-msg');
    if (!p || !p.type) { msg.textContent = text.trim() ? 'Não reconheci esse acorde. Exemplos: D, Bm7, F#m7(b5), G/B, Cº, A7sus4.' : ''; return false; }
    st.root = p.root; st.type = p.type.id; st.bass = p.bass; msg.textContent = ''; save(); renderDict(); return true;
  }
  /** Abre o dicionário num acorde (usado pela roda e pelo campo harmônico). */
  function openChord(rootPc, typeId) { st.root = rootPc; st.type = typeId; st.bass = null; $('#hd-search').value = ''; save(); onView?.('dict'); }

  /* ---------------- Roda do campo harmônico ---------------- */
  function arc(cx, cy, r1, r2, a0, a1) {
    const p = (r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)].map((v) => v.toFixed(2)).join(' ');
    return `M${p(r2, a0)} A${r2} ${r2} 0 0 1 ${p(r2, a1)} L${p(r1, a1)} A${r1} ${r1} 0 0 0 ${p(r1, a0)} Z`;
  }
  function renderWheel() {
    const W = H.wheel(), sel = H.CIRCLE.indexOf(st.key), hi = H.wheelHighlight(st.key);
    const cx = 160, cy = 160, step = Math.PI / 6, rings = [[118, 156, 'major'], [84, 118, 'minor'], [58, 84, 'dim']];
    let svg = `<svg viewBox="0 0 320 320" class="hw-svg" role="img" aria-label="Roda do campo harmônico, tom de ${esc(name(st.key))}">`;
    for (const w of W) {
      const a = (w.index - sel) * step, a0 = a - step / 2, a1 = a + step / 2;
      for (const [r1, r2, ring] of rings) {
        const deg = hi[ring][w.index], text = ring === 'major' ? w.majorText : ring === 'minor' ? w.minorText : w.dimText;
        const pc = ring === 'major' ? w.major : ring === 'minor' ? w.minor : w.dim;
        const fn = deg ? ({ I: 'repouso', vi: 'repouso', iii: 'repouso', ii: 'preparacao', IV: 'preparacao', V: 'tensao', 'viiº': 'tensao' })[deg] : '';
        svg += `<path d="${arc(cx, cy, r1, r2, a0, a1)}" class="hw-seg ${ring}${deg ? ' in fn-' + fn : ''}${ring === 'major' && w.index === sel ? ' key' : ''}" data-ring="${ring}" data-pc="${pc}"/>`;
        const r = (r1 + r2) / 2, x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
        svg += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" class="hw-txt ${ring}${deg ? ' in' : ''}">${esc(H.pretty(text))}</text>`;
        if (deg && ring !== 'dim') svg += `<text x="${x.toFixed(1)}" y="${(y + (ring === 'major' ? 16 : 14)).toFixed(1)}" class="hw-deg">${deg}</text>`;
      }
    }
    svg += `<circle cx="${cx}" cy="${cy}" r="54" class="hw-center"/><text x="${cx}" y="${cy + 10}" class="hw-key">${esc(name(st.key))}</text><text x="${cx}" y="${cy + 30}" class="hw-maior">MAIOR</text>`;
    svg += `<path d="M${cx - 8} 2 L${cx + 8} 2 L${cx} 12 Z" class="hw-pointer"/></svg>`;
    $('#hw-wheel').innerHTML = svg;
    $('#hw-title').innerHTML = `Tom de <b>${esc(name(st.key))}</b> <span class="sub">relativa: ${esc(name(hi.relative))}m</span>`;
    document.querySelectorAll('#hw-kind button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v === '7') === !!st.sevenths)));
    const field = H.field(st.key, st.sevenths);
    $('#hw-field').innerHTML = field.map((c) => `<button class="hw-card fn-${c.fn}" data-root="${c.root}" data-type="${c.type}"><small>${c.degree}</small><b>${esc(H.pretty(c.text))}</b></button>`).join('');
    $('#hw-tip').innerHTML = `Gire a roda tocando num acorde de fora. No tom de ${esc(name(st.key))}, os acordes do campo ficam juntos: <b>IV – I – V</b> por fora, <b>ii – vi – iii</b> no meio e <b>viiº</b> dentro. Toque num acorde abaixo para ver como montar.`;
  }

  function bind() {
    $('#hd-search').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); searchChord(e.target.value); e.target.blur(); } });
    $('#hd-search').addEventListener('change', (e) => searchChord(e.target.value));
    $('#hd-roots').onclick = (e) => { const b = e.target.closest('[data-root]'); if (!b) return; st.root = +b.dataset.root; st.bass = null; $('#hd-search').value = ''; save(); renderDict(); };
    $('#hd-types').onclick = (e) => { const b = e.target.closest('[data-type]'); if (!b) return; st.type = b.dataset.type; st.bass = null; $('#hd-search').value = ''; save(); renderDict(); };
    $('#fm-dict').addEventListener('click', (e) => {
      const b = e.target.closest('[data-play]'); if (b) { play(b.dataset.play); return; }
      const v = e.target.closest('.hd-var'); if (!v) return;
      st.root = +v.dataset.root; st.type = v.dataset.type; st.bass = v.dataset.bass === '' ? null : +v.dataset.bass;
      $('#hd-search').value = ''; save(); renderDict(); play('voicing');
      $('#hd-card')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    });
    $('#hd-field').onclick = () => { st.key = st.type === 'm' || st.type === 'm7' ? (st.root + 3) % 12 : st.root; save(); onView?.('field'); };
    $('#hw-wheel').onclick = (e) => {
      const seg = e.target.closest('.hw-seg'); if (!seg) return;
      const pc = +seg.dataset.pc, ring = seg.dataset.ring;
      st.key = ring === 'major' ? pc : ring === 'minor' ? (pc + 3) % 12 : (pc + 1) % 12; // menor → tom da relativa maior; diminuto → tom em que ele é viiº
      save(); renderWheel();
    };
    $('#hw-kind').onclick = (e) => { const b = e.target.closest('button[data-v]'); if (!b) return; st.sevenths = b.dataset.v === '7'; save(); renderWheel(); };
    $('#hw-field').onclick = (e) => { const b = e.target.closest('[data-root]'); if (b) openChord(+b.dataset.root, b.dataset.type); };
  }

  function init(context, setView) {
    ctx = context; onView = setView;
    st = Object.assign({ root: 2, type: 'maior', bass: null, key: 7, sevenths: false }, ctx.settings().harmony || {});
    bind();
  }
  function render(view) { if (!st) return; if (view === 'dict') renderDict(); if (view === 'field') renderWheel(); }
  window.CifraHarmony = { init, render, openChord };
})();

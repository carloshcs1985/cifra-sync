/* Cifra Sync — Mapa do braço e CAGED: código puro (sem DOM), roda no navegador e no Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CifraFretmapCore = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';
  const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const SOLF = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' };
  const NATURAL = [0, 2, 4, 5, 7, 9, 11];
  const ASCII = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  // Afinações por instrumento: lista da corda mais grave para a mais aguda, em classes de altura.
  const INSTRUMENTS = {
    guitarra: { name: 'Guitarra', frets: 22, tunings: {
      padrao: { name: 'Padrão (E A D G B E)', strings: [4, 9, 2, 7, 11, 4] },
      meio: { name: 'Meio tom abaixo (E♭)', strings: [3, 8, 1, 6, 10, 3] },
      dropd: { name: 'Drop D (D A D G B E)', strings: [2, 9, 2, 7, 11, 4] } } },
    violao: { name: 'Violão', frets: 19, tunings: {
      padrao: { name: 'Padrão (E A D G B E)', strings: [4, 9, 2, 7, 11, 4] },
      meio: { name: 'Meio tom abaixo (E♭)', strings: [3, 8, 1, 6, 10, 3] },
      dropd: { name: 'Drop D (D A D G B E)', strings: [2, 9, 2, 7, 11, 4] } } },
    cavaquinho: { name: 'Cavaquinho', frets: 17, tunings: {
      padrao: { name: 'Padrão (D G B D)', strings: [2, 7, 11, 2] },
      natural: { name: 'Natural (D G B E)', strings: [2, 7, 11, 4] } } },
  };
  /** Afinação escolhida (ou a padrão) de um instrumento. */
  function tuningOf(instrument, tuning) {
    const inst = INSTRUMENTS[instrument] || INSTRUMENTS.guitarra;
    return (inst.tunings[tuning] || inst.tunings.padrao).strings;
  }
  // Compatibilidade com a v17: TUNINGS = afinações da guitarra.
  const TUNINGS = INSTRUMENTS.guitarra.tunings;

  function name(pc, opts) {
    const o = opts || {};
    const raw = (o.flat ? FLAT : SHARP)[((pc % 12) + 12) % 12];
    return o.solfege ? SOLF[raw[0]] + raw.slice(1) : raw;
  }
  /** Raiz de um acorde em texto (C#, Bb, ...) → classe de altura. */
  function pcOf(root) {
    const m = /^([A-G])([#b♯♭]?)$/.exec(String(root || ''));
    if (!m) return null;
    let v = ASCII[m[1]];
    if (m[2] === '#' || m[2] === '♯') v += 1;
    if (m[2] === 'b' || m[2] === '♭') v -= 1;
    return (v + 12) % 12;
  }
  /** Lista de cordas: aceita um array de afinação ou o nome de uma afinação da guitarra. */
  function stringsOf(tuning) { return Array.isArray(tuning) ? tuning : (TUNINGS[tuning] || TUNINGS.padrao).strings; }
  /** Todas as posições de uma nota. string 0 = corda mais grave. */
  function positions(pc, tuning, frets) {
    const out = [];
    stringsOf(tuning).forEach((open, s) => { for (let f = 0; f <= frets; f++) if ((open + f) % 12 === pc) out.push({ string: s, fret: f }); });
    return out;
  }
  /** Ordem das cordas no treino. 'down' = da mais grave para a mais aguda. */
  function stringOrder(direction, count) {
    const n = count || 6, list = [...Array(n).keys()];
    return direction === 'up' ? list.reverse() : list;
  }
  /** Próxima nota-alvo, evitando repetir a anterior. rand ∈ [0,1). */
  function nextTarget(prev, naturalsOnly, rand) {
    const pool = (naturalsOnly ? NATURAL : [...Array(12).keys()]).filter((p) => p !== prev);
    return pool[Math.floor((rand == null ? Math.random() : rand) * pool.length) % pool.length];
  }
  /** Passo do treino a partir da batida global (0, 1, 2…). */
  function stepAt(beat, beatsPerString, direction, count) {
    const n = count || 6, order = stringOrder(direction, n), bps = Math.max(1, beatsPerString | 0);
    const stepIndex = Math.floor(beat / bps), round = Math.floor(stepIndex / n);
    return { round, string: order[stepIndex % n], beatInStep: beat % bps, firstBeat: beat % bps === 0, lastBeat: beat % bps === bps - 1, newRound: beat % (bps * n) === 0 };
  }
  /** Raízes (classes de altura) dos acordes de uma cifra, na ordem em que aparecem. */
  function songRoots(sheet, transpose, core) {
    const seen = [], C = core;
    if (!C || !sheet) return seen;
    for (const line of String(sheet).split('\n')) {
      if (C.classifyLine(line) !== 'chords') continue;
      for (const t of C.tokenize(line)) {
        const p = C.parseChordToken(t.text);
        if (!p) continue;
        const pc = pcOf(p.root);
        if (pc == null) continue;
        const v = (pc + (transpose | 0) + 120) % 12;
        if (!seen.includes(v)) seen.push(v);
      }
    }
    return seen;
  }
  /** Largura relativa das casas (proporção real, suavizada para caber na tela). */
  function fretWidths(frets) {
    const w = [0.6];
    for (let f = 1; f <= frets; f++) w.push(Math.pow(Math.pow(2, -(f - 1) / 12) - Math.pow(2, -f / 12), 0.6) * 10);
    return w;
  }

  /* ---------------- CAGED (guitarra/violão, afinação padrão) ----------------
     Cada desenho é escrito em relação à casa R da tônica na sua corda-base
     (6ª = 0, 5ª = 1, 4ª = 2). null = corda não tocada. Ordem: 6ª → 1ª.          */
  const SHAPES = {
    maior: {
      C: { base: 1, frets: [null, 0, -1, -3, -2, -3] },
      A: { base: 1, frets: [null, 0, 2, 2, 2, 0] },
      G: { base: 0, frets: [0, -1, -3, -3, -3, 0] },
      E: { base: 0, frets: [0, 2, 2, 1, 0, 0] },
      D: { base: 2, frets: [null, null, 0, 2, 3, 2] },
    },
    menor: { // a apostila trabalha os desenhos menores de Am, Em e Dm (pág. 24)
      A: { base: 1, frets: [null, 0, 2, 2, 1, 0] },
      E: { base: 0, frets: [0, 2, 2, 0, 0, 0] },
      D: { base: 2, frets: [null, null, 0, 2, 3, 1] },
    },
  };
  const CAGED_ORDER = ['C', 'A', 'G', 'E', 'D'];
  const STANDARD = [4, 9, 2, 7, 11, 4];
  function role(interval, quality) {
    if (interval === 0) return 'T';
    if (interval === 7) return '5';
    if (interval === 4) return '3';
    if (interval === 3) return '♭3';
    return '?';
  }
  /** Os desenhos do CAGED de um acorde, ordenados ao longo do braço. */
  function cagedShapes(rootPc, quality, maxFret) {
    const q = SHAPES[quality] ? quality : 'maior', max = maxFret == null ? 22 : maxFret, out = [];
    for (const shape of CAGED_ORDER) {
      const def = SHAPES[q][shape]; if (!def) continue;
      let R = ((rootPc - STANDARD[def.base]) % 12 + 12) % 12;
      const span = def.frets.filter((x) => x != null);
      if (R + Math.min(...span) < 0) R += 12;
      if (R + Math.max(...span) > max && R - 12 + Math.min(...span) >= 0) R -= 12;
      if (R + Math.max(...span) > max) continue;
      const notes = [];
      def.frets.forEach((d, s) => {
        if (d == null) return;
        const fret = R + d, pc = (STANDARD[s] + fret) % 12;
        notes.push({ string: s, fret, pc, role: role((pc - rootPc + 12) % 12, q) });
      });
      const frets = notes.map((n) => n.fret);
      out.push({ shape, quality: q, root: rootPc, rootFret: R, baseString: def.base, notes, low: Math.min(...frets), high: Math.max(...frets) });
    }
    return out.sort((a, b) => a.low - b.low || a.high - b.high);
  }
  /** Confere uma resposta do jogo "Monte o desenho". picks = ['s-f', ...] */
  function checkShape(shape, picks) {
    const want = new Set(shape.notes.map((n) => n.string + '-' + n.fret)), got = new Set(picks);
    const right = [...got].filter((k) => want.has(k)), wrong = [...got].filter((k) => !want.has(k)), missed = [...want].filter((k) => !got.has(k));
    return { right, wrong, missed, perfect: !wrong.length && !missed.length };
  }

  /* ---------------- Escalas ---------------- */
  const SCALES = {
    penta_m: { name: 'Pentatônica menor', iv: [0, 3, 5, 7, 10], nps: 2 },
    penta_M: { name: 'Pentatônica maior', iv: [0, 2, 4, 7, 9], nps: 2 },
    blues: { name: 'Blues (penta menor + ♭5)', iv: [0, 3, 5, 6, 7, 10], base: 'penta_m' },
    maior: { name: 'Maior (jônio)', iv: [0, 2, 4, 5, 7, 9, 11], nps: 3 },
    eolio: { name: 'Menor natural (eólio)', iv: [0, 2, 3, 5, 7, 8, 10], nps: 3 },
    dorico: { name: 'Dórico', iv: [0, 2, 3, 5, 7, 9, 10], nps: 3 },
    frigio: { name: 'Frígio', iv: [0, 1, 3, 5, 7, 8, 10], nps: 3 },
    lidio: { name: 'Lídio', iv: [0, 2, 4, 6, 7, 9, 11], nps: 3 },
    mixolidio: { name: 'Mixolídio', iv: [0, 2, 4, 5, 7, 9, 10], nps: 3 },
    locrio: { name: 'Lócrio', iv: [0, 1, 3, 5, 6, 8, 10], nps: 3 },
    harmonica: { name: 'Menor harmônica', iv: [0, 2, 3, 5, 7, 8, 11], nps: 3 },
  };
  const DEGREE = ['T', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
  /** Altura (MIDI relativo) das cordas soltas, da mais grave para a mais aguda. */
  function openMidi(strings) {
    const out = [36 + strings[0]];
    for (let i = 1; i < strings.length; i++) { let m = out[i - 1] + 1; while ((m % 12) !== strings[i]) m++; out.push(m); }
    return out;
  }
  /** Todas as notas da escala no braço. */
  function scaleNotes(rootPc, scaleId, strings, frets) {
    const sc = SCALES[scaleId] || SCALES.penta_m, out = [];
    strings.forEach((open, s) => { for (let f = 0; f <= frets; f++) { const pc = (open + f) % 12, iv = (pc - rootPc + 12) % 12; if (sc.iv.includes(iv)) out.push({ string: s, fret: f, pc, degree: DEGREE[iv] }); } });
    return out;
  }
  /** Desenhos (caixas) da escala: 2 notas por corda nas pentatônicas, 3 nas escalas de 7 notas. */
  function scaleBoxes(rootPc, scaleId, strings, frets) {
    const sc = SCALES[scaleId] || SCALES.penta_m;
    if (sc.base) {
      const extra = sc.iv.filter((i) => !SCALES[sc.base].iv.includes(i));
      return scaleBoxes(rootPc, sc.base, strings, frets).map((box) => {
        const notes = box.notes.slice();
        strings.forEach((open, s) => { for (let f = box.low; f <= box.high; f++) { const pc = (open + f) % 12, iv = (pc - rootPc + 12) % 12; if (extra.includes(iv)) notes.push({ string: s, fret: f, pc, degree: DEGREE[iv], extra: true }); } });
        return { ...box, notes: sortNotes(notes, strings) };
      });
    }
    const open = openMidi(strings), top = open[open.length - 1] + frets + 1, pitches = [];
    for (let m = open[0]; m <= top + 24; m++) if (sc.iv.includes(((m % 12) - rootPc + 12) % 12)) pitches.push(m);
    const boxes = [], seen = new Set();
    pitches.filter((m) => m - open[0] <= 12).forEach((start) => {
      let p = pitches.indexOf(start); const notes = [];
      for (let s = 0; s < strings.length; s++) for (let k = 0; k < sc.nps; k++) { const m = pitches[p++], fret = m - open[s]; notes.push({ string: s, fret, pc: m % 12, degree: DEGREE[((m % 12) - rootPc + 12) % 12], midi: m }); }
      const fs = notes.map((n) => n.fret);
      if (Math.min(...fs) < 0 || Math.max(...fs) > frets) return;
      const key = notes.map((n) => n.string + '-' + n.fret).join(',');
      if (seen.has(key)) return; seen.add(key);
      boxes.push({ notes, low: Math.min(...fs), high: Math.max(...fs) });
    });
    boxes.sort((a, b) => a.low - b.low || a.high - b.high);
    // numera os desenhos pela ordem da tônica mais grave (desenho 1 = tônica na corda mais grave, 1º dedo)
    const list = boxes.slice(0, sc.iv.length), n = list.length;
    let i0 = list.findIndex((b) => b.notes[0].pc === rootPc); if (i0 < 0) i0 = 0;
    return list.map((b, i) => ({ ...b, number: ((i - i0 + n) % n) + 1 }));
  }
  function sortNotes(notes, strings) { const open = openMidi(strings); return notes.slice().sort((a, b) => (open[a.string] + a.fret) - (open[b.string] + b.fret)); }
  /** Sequência para tocar junto: sobe e desce o desenho. */
  function scaleRun(box, strings) { const up = sortNotes(box.notes, strings); return up.concat(up.slice(0, -1).reverse().slice(0, -1)); }
  return { SCALES, scaleNotes, scaleBoxes, scaleRun, openMidi, SHARP, FLAT, NATURAL, TUNINGS, INSTRUMENTS, CAGED_ORDER, tuningOf, name, pcOf, positions, stringOrder, nextTarget, stepAt, songRoots, fretWidths, cagedShapes, checkShape };
});

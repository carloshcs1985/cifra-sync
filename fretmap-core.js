/* Cifra Sync — Mapa do braço: código puro (sem DOM), roda no navegador e no Node. */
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
  // Afinações: lista da 6ª corda (grave) para a 1ª (aguda), em classes de altura.
  const TUNINGS = {
    padrao: { name: 'Padrão (E A D G B E)', strings: [4, 9, 2, 7, 11, 4] },
    meio: { name: 'Meio tom abaixo (E♭)', strings: [3, 8, 1, 6, 10, 3] },
    dropd: { name: 'Drop D (D A D G B E)', strings: [2, 9, 2, 7, 11, 4] },
  };
  const STRING_NAMES = ['Mi', 'Lá', 'Ré', 'Sol', 'Si', 'Mi'];

  function name(pc, opts) {
    const o = opts || {};
    const raw = (o.flat ? FLAT : SHARP)[((pc % 12) + 12) % 12];
    return o.solfege ? SOLF[raw[0]] + raw.slice(1) : raw;
  }
  /** Raiz de um acorde em texto ASCII (C#, Bb, ...) → classe de altura. */
  function pcOf(root) {
    const m = /^([A-G])([#b♯♭]?)$/.exec(String(root || ''));
    if (!m) return null;
    let v = ASCII[m[1]];
    if (m[2] === '#' || m[2] === '♯') v += 1;
    if (m[2] === 'b' || m[2] === '♭') v -= 1;
    return (v + 12) % 12;
  }
  /** Todas as posições de uma nota. stringIdx 0 = 6ª corda. */
  function positions(pc, tuning, frets) {
    const t = (TUNINGS[tuning] || TUNINGS.padrao).strings, out = [];
    t.forEach((open, s) => { for (let f = 0; f <= frets; f++) if ((open + f) % 12 === pc) out.push({ string: s, fret: f }); });
    return out;
  }
  /** Ordem das cordas no treino. 'down' = 6ª→1ª. */
  function stringOrder(direction) { return direction === 'up' ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5]; }
  /** Próxima nota-alvo, evitando repetir a anterior. rand ∈ [0,1). */
  function nextTarget(prev, naturalsOnly, rand) {
    const pool = (naturalsOnly ? NATURAL : [...Array(12).keys()]).filter((p) => p !== prev);
    return pool[Math.floor((rand == null ? Math.random() : rand) * pool.length) % pool.length];
  }
  /** Passo do treino a partir da batida global (0, 1, 2…). */
  function stepAt(beat, beatsPerString, direction) {
    const order = stringOrder(direction), bps = Math.max(1, beatsPerString | 0);
    const stepIndex = Math.floor(beat / bps), round = Math.floor(stepIndex / 6);
    return { round, string: order[stepIndex % 6], beatInStep: beat % bps, firstBeat: beat % bps === 0, lastBeat: beat % bps === bps - 1, newRound: beat % (bps * 6) === 0 };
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
  return { SHARP, FLAT, NATURAL, TUNINGS, STRING_NAMES, name, pcOf, positions, stringOrder, nextTarget, stepAt, songRoots, fretWidths };
});

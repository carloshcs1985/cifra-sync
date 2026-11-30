/* Cifra Sync — dicionário de acordes e campo harmônico: código puro (sem DOM). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CifraHarmonyCore = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';
  // Grafia usada nas cifras brasileiras (acordes com ♭ quando é o costume).
  const ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11, 'B#': 0, Fb: 4, 'E#': 5 };
  const pretty = (s) => String(s).replace(/#/g, '♯').replace(/b(?=$|\/|\d|m|º|\+|7|\()/g, '♭');

  /* Tipos do dicionário: rótulo, sufixo na cifra e intervalos (semitons a partir da tônica). */
  const TYPES = [
    { id: 'maior', label: 'Maior', suffix: '', formula: [0, 4, 7], name: 'maior' },
    { id: 'm', label: 'm', suffix: 'm', formula: [0, 3, 7], name: 'menor' },
    { id: '7', label: '7', suffix: '7', formula: [0, 4, 7, 10], name: 'com sétima (dominante)' },
    { id: 'm7', label: 'm7', suffix: 'm7', formula: [0, 3, 7, 10], name: 'menor com sétima' },
    { id: '7M', label: '7M', suffix: '7M', formula: [0, 4, 7, 11], name: 'com sétima maior' },
    { id: 'm7b5', label: 'm7(♭5)', suffix: 'm7(b5)', formula: [0, 3, 6, 10], name: 'meio diminuto' },
    { id: 'dim', label: 'º', suffix: 'º', formula: [0, 3, 6], name: 'diminuto' },
    { id: 'dim7', label: 'º7', suffix: 'º7', formula: [0, 3, 6, 9], name: 'diminuto com sétima' },
    { id: '6', label: '6', suffix: '6', formula: [0, 4, 7, 9], name: 'com sexta' },
    { id: 'm6', label: 'm6', suffix: 'm6', formula: [0, 3, 7, 9], name: 'menor com sexta' },
    { id: '9', label: '9', suffix: '9', formula: [0, 4, 7, 10, 2], name: 'com nona' },
    { id: 'add9', label: 'add9', suffix: 'add9', formula: [0, 4, 7, 2], name: 'com nona adicionada' },
    { id: 'sus2', label: 'sus2', suffix: 'sus2', formula: [0, 2, 7], name: 'suspenso com segunda' },
    { id: 'sus4', label: 'sus4', suffix: 'sus4', formula: [0, 5, 7], name: 'suspenso com quarta' },
    { id: '7sus4', label: '7sus4', suffix: '7sus4', formula: [0, 5, 7, 10], name: 'com sétima e quarta' },
    { id: 'aug', label: '+', suffix: '+', formula: [0, 4, 8], name: 'aumentado' },
    { id: '5', label: '5 (power)', suffix: '5', formula: [0, 7], name: 'power chord' },
  ];
  const ROLE = { 0: 'T', 1: '♭9', 2: '9', 3: '♭3', 4: '3', 5: '4', 6: '♭5', 7: '5', 8: '♯5', 9: '6', 10: '7', 11: '7M' };
  function role(interval, type) {
    if (type && (type.id === 'dim7') && interval === 9) return 'º7';
    return ROLE[interval];
  }
  const typeById = (id) => TYPES.find((t) => t.id === id) || TYPES[0];
  /** Identifica tônica e tipo a partir de um sufixo de cifra (ex.: "m7(b5)", "º"). */
  function typeFromSuffix(suffix) {
    const s = String(suffix || '');
    const alias = { '': 'maior', M: 'maior', m: 'm', min: 'm', 7: '7', m7: 'm7', '7M': '7M', M7: '7M', maj7: '7M', 'm7(b5)': 'm7b5', 'm7(5-)': 'm7b5', m7b5: 'm7b5', ø: 'm7b5',
      'º': 'dim', '°': 'dim', dim: 'dim', 'º7': 'dim7', '°7': 'dim7', dim7: 'dim7', 6: '6', m6: 'm6', 9: '9', '7(9)': '9', add9: 'add9', 2: 'sus2', sus2: 'sus2', 4: 'sus4', sus4: 'sus4', sus: 'sus4', '7sus4': '7sus4', '7(4)': '7sus4', '+': 'aug', aug: 'aug', 5: '5' };
    return Object.hasOwn(alias, s) ? typeById(alias[s]) : null;
  }
  /** Lê um acorde digitado (ex.: "D/F#", "bbm7") usando o parser da cifra. */
  function parse(text, core) {
    const raw = String(text || '').trim().replace(/^([a-g])/, (m) => m.toUpperCase()).replace(/\/([a-g])/, (m) => m.toUpperCase());
    const p = core && core.parseChordToken(raw);
    if (!p || PC[p.root] == null) return null;
    const type = typeFromSuffix(p.suffix);
    return { root: PC[p.root], rootText: p.root, suffix: p.suffix, type, bass: p.bass ? PC[p.bass] : null, bassText: p.bass || '', text: p.root + p.suffix + (p.bass ? '/' + p.bass : '') };
  }
  function chordText(rootPc, typeId, bassPc) {
    const t = typeById(typeId);
    return ROOTS[rootPc] + t.suffix + (bassPc != null && bassPc !== rootPc ? '/' + ROOTS[bassPc] : '');
  }
  function notes(rootPc, typeId) {
    const t = typeById(typeId);
    return t.formula.map((i) => ({ pc: (rootPc + i) % 12, interval: i, role: role(i, t) }));
  }

  /* ---------------- Campo harmônico ---------------- */
  const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];
  const FIELD = {
    triad: ['maior', 'm', 'm', 'maior', 'maior', 'm', 'dim'],
    seventh: ['7M', 'm7', 'm7', '7M', '7', 'm7', 'm7b5'],
  };
  const DEGREES = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'viiº'];
  // Função harmônica (como no app de referência): repouso = tônica, preparação = subdominante, tensão = dominante.
  const FUNCTION = ['repouso', 'preparacao', 'repouso', 'preparacao', 'tensao', 'repouso', 'tensao'];
  const FUNCTION_NAME = { repouso: 'Repouso', preparacao: 'Preparação', tensao: 'Tensão' };
  /** Campo harmônico maior de uma tonalidade. */
  function field(keyPc, sevenths) {
    const kinds = sevenths ? FIELD.seventh : FIELD.triad;
    return MAJOR_SCALE.map((iv, i) => {
      const root = (keyPc + iv) % 12;
      return { degree: DEGREES[i], root, type: kinds[i], text: chordText(root, kinds[i]), fn: FUNCTION[i] };
    });
  }
  /** Ciclo das quintas: anel de fora (maiores), do meio (relativas menores) e de dentro (diminutos). */
  const CIRCLE = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
  const WHEEL_NAMES = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  const MINOR_NAMES = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];
  const DIM_NAMES = ['Bº', 'F#º', 'C#º', 'G#º', 'D#º', 'A#º', 'Fº', 'Cº', 'Gº', 'Dº', 'Aº', 'Eº'];
  function wheel() {
    return CIRCLE.map((pc, i) => ({ index: i, major: pc, majorText: WHEEL_NAMES[i], minor: (pc + 9) % 12, minorText: MINOR_NAMES[i], dim: (pc + 11) % 12, dimText: DIM_NAMES[i] }));
  }
  /** Quais casas da roda acendem para uma tonalidade: IV–I–V por fora, ii–vi–iii no meio, viiº dentro. */
  function wheelHighlight(keyPc) {
    const i = CIRCLE.indexOf(keyPc), at = (k) => (i + k + 12) % 12;
    return {
      major: { [at(-1)]: 'IV', [at(0)]: 'I', [at(1)]: 'V' },
      minor: { [at(-1)]: 'ii', [at(0)]: 'vi', [at(1)]: 'iii' },
      dim: { [at(0)]: 'viiº' },
      relative: (keyPc + 9) % 12,
    };
  }
  return { ROOTS, PC, TYPES, typeById, typeFromSuffix, parse, chordText, notes, pretty, field, FUNCTION_NAME, wheel, wheelHighlight, CIRCLE };
});

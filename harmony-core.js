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
  const pretty = (s) => String(s).replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭').replace(/\(b/g, '(♭');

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
  /* ---------------- Som dos acordes ---------------- */
  /** Notas MIDI para tocar um acorde: baixo entre E2 e D#3 e as demais notas logo acima. */
  function voicing(rootPc, typeId, bassPc) {
    const t = typeById(typeId), bass = 40 + (((bassPc != null ? bassPc : rootPc) - 4 + 12) % 12);
    const out = [bass];
    let floor = bass + 7;
    for (const iv of t.formula) {
      let m = 48 + ((rootPc + iv) % 12);
      while (m <= floor) m += 12;
      out.push(m);
    }
    return [...new Set(out)].sort((a, b) => a - b);
  }
  /** Notas MIDI de uma posição desenhada (formato do dicionário: casas relativas a baseFret). */
  function shapeMidi(position, openMidis) {
    if (!position) return [];
    if (Array.isArray(position.midi) && position.midi.length) return position.midi.slice();
    const base = position.baseFret || 1, out = [];
    (position.frets || []).forEach((f, s) => { if (f >= 0 && openMidis[s] != null) out.push(openMidis[s] + (f > 0 ? f + base - 1 : 0)); });
    return out;
  }

  /* ---------------- Variações (substituições) ---------------- */
  const FEEL = {
    maior: 'Versão simples e estável.', m: 'Mais triste e introspectivo.', 7: 'Mais tenso: pede para resolver.', m7: 'Mais macio que o menor.',
    '7M': 'Suave e sofisticado, clima de bossa nova e MPB.', m7b5: 'Tenso e melancólico.', dim: 'Curto e tenso.', dim7: 'Dramático, acorde de passagem.',
    6: 'Doce e retrô.', m6: 'Misterioso, clima de tango e bossa.', 9: 'Mais rico; som de soul, funk e MPB.', add9: 'Mais aberto e brilhante.',
    sus2: 'Aberto e “flutuante”, sem soar maior nem menor.', sus4: 'Cria expectativa; volte ao acorde original depois.', '7sus4': 'Tensão suspensa antes de resolver.',
    aug: 'Estranho e instável; bom de passagem.', 5: 'Seco e pesado, sem 3ª: som de rock.',
  };
  // [deslocamento da tônica, tipo, baixo (intervalo) ou null, descrição própria ou null]
  const SUBS = {
    maior: [[0, 'add9'], [0, '7M'], [0, '6', null, 'Doce e retrô; bom para terminar a música.'], [0, 'sus2'], [0, 'sus4'],
      [9, 'm', null, 'Relativa menor: mesma função de repouso, mais melancólica.'], [0, 'maior', 4, 'Inversão com a 3ª no baixo: o baixo caminha e o som fica mais leve.'],
      [0, '7', null, 'Vira dominante: pede para ir ao acorde uma quarta acima.']],
    m: [[0, 'm7', null, 'Mais macio; funciona quase sempre no lugar do menor.'], [0, 'm6'], [0, 'sus2', null, 'Aberto e ambíguo, tira o peso do menor.'],
      [3, 'maior', null, 'Relativa maior: mesma família de notas, som mais luminoso.'], [0, 'sus4'], [0, 'm', 3, 'Inversão com a 3ª no baixo, para linhas de baixo que caminham.']],
    7: [[0, '9'], [0, '7sus4', null, 'Tensão suspensa; toque antes do 7 ou no lugar dele.'], [6, '7', null, 'Substituto trítono: resolve meio tom abaixo no acorde seguinte (jazz e bossa).'],
      [1, 'dim7', null, 'Diminuto de passagem: mesma função de tensão, mais dramático.'], [0, 'maior', null, 'Versão simples, sem a tensão da sétima.']],
    '7M': [[0, 'maior', null, 'Versão simples.'], [0, '6', null, 'Parecido, um pouco mais doce.'], [0, 'add9'], [4, 'm7', null, 'Quase as mesmas notas, sem a tônica no baixo: som mais leve.']],
    m7: [[0, 'm', null, 'Versão mais seca e simples.'], [0, 'm6'], [3, '6', null, 'Mesmas notas (ex.: Am7 = C6): mesma cor, outro baixo.'], [0, '7sus4', null, 'Mais aberto; bom antes do V.']],
    m7b5: [[3, 'm6', null, 'Mesmas notas (ex.: Bm7(♭5) = Dm6) e às vezes mais fácil de montar.'], [0, 'dim', null, 'Versão mais curta e tensa.'], [0, 'm7', null, 'Menos tensão, som mais comum.']],
    dim: [[0, 'dim7', null, 'Versão completa; acorde de passagem clássico.'], [8, '7', null, 'O diminuto faz papel de dominante: ex.: Bº ≈ G7 sem a tônica.']],
    dim7: [[3, 'dim7', null, 'Simétrico: o mesmo acorde se repete a cada 3 casas.'], [8, '7', null, 'Funciona como dominante: ex.: Bº7 ≈ G7(♭9).'], [0, 'm7b5', null, 'Menos tenso.']],
    6: [[0, '7M'], [9, 'm7', null, 'Mesmas notas (ex.: C6 = Am7).'], [0, 'add9'], [0, 'maior']],
    m6: [[9, 'm7b5', null, 'Mesmas notas (ex.: Dm6 = Bm7(♭5)).'], [0, 'm7'], [0, 'm']],
    9: [[0, '7', null, 'Versão mais simples.'], [0, '7sus4'], [6, '7', null, 'Substituto trítono: resolve meio tom abaixo.']],
    add9: [[0, 'maior'], [0, 'sus2', null, 'Sem a 3ª: ainda mais aberto.'], [0, '7M']],
    sus2: [[0, 'maior'], [0, 'm'], [0, 'add9', null, 'Com a 3ª de volta, mantendo o brilho.'], [0, 'sus4']],
    sus4: [[0, 'maior', null, 'Resolve a suspensão.'], [0, '7sus4'], [0, 'sus2']],
    '7sus4': [[0, '7', null, 'Resolve a suspensão, mantendo a tensão do 7.'], [0, 'sus4'], [0, '9']],
    aug: [[0, 'maior'], [4, 'aug', null, 'Simétrico: o mesmo acorde se repete a cada 4 casas.'], [0, '7']],
    5: [[0, 'maior'], [0, 'm'], [0, 'sus2'], [0, 'sus4']],
  };
  const MAJOR_SET = (keyPc) => MAJOR_SCALE.map((i) => (keyPc + i) % 12);
  /** Acordes que podem substituir o acorde dado, com a sensação de cada um. keyPc (opcional): tom maior da música. */
  function variations(rootPc, typeId, keyPc) {
    const list = SUBS[typeById(typeId).id] || [];
    return list.map(([shift, type, bassIv, feel]) => {
      const root = (rootPc + shift) % 12, bass = bassIv == null ? null : (root + bassIv) % 12;
      const pcs = notes(root, type).map((n) => n.pc).concat(bass == null ? [] : [bass]);
      return { root, type, bass, text: chordText(root, type, bass), feel: feel || FEEL[type] || '',
        inKey: keyPc == null ? null : pcs.every((pc) => MAJOR_SET(keyPc).includes(pc)) };
    });
  }
  /** Tom maior de referência a partir do nome do tom ("Em" → G). */
  function keyPcOf(keyName, core) {
    const p = core && keyName ? core.parseChordToken(String(keyName)) : null;
    if (!p || PC[p.root] == null) return null;
    return /^m(?!aj)/.test(p.suffix) ? (PC[p.root] + 3) % 12 : PC[p.root];
  }

  /* ---------------- Capotraste ---------------- */
  const EASY_MAJOR = [7, 0, 2, 9, 4]; // G, C, D, A, E
  const EASY_MINOR = [4, 9, 2]; // Em, Am, Dm
  /** Para tocar no tom pedido usando desenhos fáceis: [{ capo, shape }] (no máximo 3). */
  function capoOptions(keyName, core) {
    const p = core && keyName ? core.parseChordToken(String(keyName)) : null;
    if (!p || PC[p.root] == null) return { easy: false, options: [] };
    const minor = /^m(?!aj)/.test(p.suffix), k = PC[p.root], easySet = minor ? EASY_MINOR : EASY_MAJOR;
    const options = [];
    for (let capo = 1; capo <= 7; capo++) {
      const shape = (k - capo + 12) % 12;
      if (easySet.includes(shape)) options.push({ capo, shape: ROOTS[shape] + (minor ? 'm' : ''), rank: easySet.indexOf(shape) });
    }
    options.sort((a, b) => a.capo - b.capo);
    return { easy: easySet.includes(k), minor, options: options.slice(0, 3).map(({ capo, shape }) => ({ capo, shape })) };
  }

  return { ROOTS, PC, TYPES, typeById, typeFromSuffix, parse, chordText, notes, pretty, field, FUNCTION_NAME, wheel, wheelHighlight, CIRCLE,
    voicing, shapeMidi, variations, keyPcOf, capoOptions };
});

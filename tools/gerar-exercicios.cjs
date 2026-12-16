#!/usr/bin/env node
/* Gera assets/tab-exercises.json: exercícios ORIGINAIS de técnica, escalas e dedilhado.
   Nada aqui reproduz música de terceiros: são padrões de estudo montados por regra.
   Uso: node tools/gerar-exercicios.cjs            (escreve o arquivo)
        node tools/gerar-exercicios.cjs --check    (só confere e mostra a contagem) */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const F = require(path.join(ROOT, 'fretmap-core.js'));
const T = require(path.join(ROOT, 'tabs-core.js'));
const C = require(path.join(ROOT, 'core.js'));

const VERSION = 2;
const ARTIST = 'Cifra Sync · exercício original';
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const NOTE_PT = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si', 'C#': 'Dó♯', 'F#': 'Fá♯', Bb: 'Si♭', Eb: 'Mi♭' };
const keyName = (k, minor) => `${NOTE_PT[k] || k}${minor ? ' menor' : ' maior'} (${k}${minor ? 'm' : ''})`;

/* ---------- instrumentos (cordas da mais grave para a mais aguda) ---------- */
const GUITAR = { id: 'guitarra', pcs: [4, 9, 2, 7, 11, 4], midi: [40, 45, 50, 55, 59, 64], labels: ['E', 'A', 'D', 'G', 'B', 'e'], frets: 15 };
const VIOLAO = { ...GUITAR, id: 'violao', frets: 12 };
const CAVAQ = { id: 'cavaquinho', pcs: [2, 7, 11, 2], midi: [50, 55, 59, 62], labels: ['D', 'G', 'B', 'D'], frets: 12 };

/* ---------- desenho da tablatura ----------
   Um evento é { notes: [{ s, t }] } (s = corda 0 = mais grave; t = texto: "5", "5h7", "7b9", "5/7")
   ou { bar: true } para a barra de compasso. */
const ev = (...notes) => ({ notes: notes.map(([s, t]) => ({ s, t: String(t) })) });
const bar = { bar: true };
function render(inst, events, label) {
  const n = inst.labels.length, rows = [...Array(n)].map(() => '');
  for (const e of events) {
    if (e.bar) { for (let s = 0; s < n; s++) rows[s] += '-|'; continue; }
    const w = Math.max(...e.notes.map((x) => x.t.length)) + 1;
    for (let s = 0; s < n; s++) {
      const hit = e.notes.find((x) => x.s === s);
      rows[s] += '-' + (hit ? hit.t.padEnd(w - 1, '-') : '-'.repeat(w - 1));
    }
  }
  const out = [];
  const end = events.length && events[events.length - 1].bar ? '' : '-|';
  for (let s = n - 1; s >= 0; s--) out.push(`${inst.labels[s]}|${rows[s]}${end}`);
  return `[${label}]\n${out.join('\n')}`;
}
/* Quebra uma sequência longa em blocos de até `per` eventos (cabe na tela do celular). */
function blocks(inst, events, label, per = 12) {
  const out = [], only = events.filter((e) => !e.bar);
  const parts = Math.ceil(only.length / per);
  for (let i = 0; i < parts; i++) out.push(render(inst, only.slice(i * per, (i + 1) * per), parts > 1 ? `${label} · ${i + 1}/${parts}` : label));
  return out.join('\n\n');
}

const tabs = [];
const counters = {};
function add(inst, level, family, title, body, extra = {}) {
  counters[inst.id] = (counters[inst.id] || 0) + 1;
  const n = String(counters[inst.id]).padStart(3, '0');
  tabs.push({
    id: `exercise:${inst.id}:v2:${n}`, instrument: inst.id, title: `N${level} · ${title}`, artist: ARTIST, body,
    origin: 'exercise', source: 'Exercício original', genre: `Nível ${level} · ${family}`, updatedAt: 2, ...extra,
  });
}

/* ---------- 1. Cromático (“aranha”) ---------- */
const FINGERS = [['1-2-3-4', [0, 1, 2, 3]], ['1-3-2-4', [0, 2, 1, 3]], ['4-3-2-1', [3, 2, 1, 0]], ['1-2-4-3', [0, 1, 3, 2]]];
function chromatic(inst, positions) {
  const n = inst.labels.length;
  for (const pos of positions) for (const [name, off] of FINGERS) {
    const up = [], down = [];
    for (let s = 0; s < n; s++) for (const o of off) up.push(ev([s, pos + o]));
    for (let s = n - 1; s >= 0; s--) for (const o of off.slice().reverse()) down.push(ev([s, pos + o]));
    const level = name === '1-2-3-4' ? 1 : 2;
    add(inst, level, 'Técnica · cromático', `Cromático ${name} na casa ${pos}`,
      blocks(inst, up, `Subindo · um dedo por casa · comece a 60 BPM`, n === 4 ? 8 : 12) + '\n\n' + blocks(inst, down, 'Descendo', n === 4 ? 8 : 12));
  }
}

/* ---------- 2. Escalas pelos desenhos do app ---------- */
function scales(inst, scaleId, keys, minor, family, levelOf, maxBoxes = 9) {
  const sc = F.SCALES[scaleId];
  for (const k of keys) {
    const boxes = F.scaleBoxes(PC[k], scaleId, inst.pcs, inst.frets).filter((b) => b.high <= inst.frets).slice(0, maxBoxes);
    for (const b of boxes) {
      const run = F.scaleRun(b, inst.pcs).map((x) => ev([x.string, x.fret]));
      const label = b.number ? `Desenho ${b.number}` : `Casas ${b.low}–${b.high}`;
      add(inst, levelOf(b), family, `${sc.name} em ${keyName(k, minor)} · ${label}`,
        blocks(inst, run, `${label} · casas ${b.low}–${b.high} · subindo e descendo`, 12));
    }
  }
}
/* Escala numa posição fixa (janela de 5 casas), sem repetir alturas. */
function positionScale(inst, rootPc, iv, lo) {
  const out = []; let last = -1;
  inst.midi.forEach((open, s) => {
    for (let f = lo; f <= lo + 4; f++) {
      const m = open + f;
      if (m > last && iv.includes(((m - rootPc) % 12 + 12) % 12)) { out.push({ s, f, m }); last = m; }
    }
  });
  return out;
}
function sequences(inst, keys) {
  for (const k of keys) {
    const b = F.scaleBoxes(PC[k], 'penta_m', inst.pcs, inst.frets).find((x) => x.number === 1);
    if (!b) continue;
    const up = F.scaleRun(b, inst.pcs).slice(0, b.notes.length);
    const g3 = [], g4 = [];
    for (let i = 0; i + 2 < up.length; i++) g3.push(...up.slice(i, i + 3));
    for (let i = 0; i + 3 < up.length; i++) g4.push(...up.slice(i, i + 4));
    const toEv = (l) => l.map((x) => ev([x.string, x.fret]));
    add(inst, 3, 'Escalas · sequências', `Pentatônica de ${keyName(k, true)} em grupos de 3`, blocks(inst, toEv(g3), 'Desenho 1 · 1-2-3, 2-3-4, 3-4-5…', 12));
    add(inst, 3, 'Escalas · sequências', `Pentatônica de ${keyName(k, true)} em grupos de 4`, blocks(inst, toEv(g4), 'Desenho 1 · 1-2-3-4, 2-3-4-5…', 12));
  }
}

/* ---------- 3. Ligados ---------- */
const PAIRS = [['1 e 2', 0, 1], ['1 e 3', 0, 2], ['1 e 4', 0, 3], ['2 e 3', 1, 2], ['2 e 4', 1, 3], ['3 e 4', 2, 3]];
function legato(inst, base) {
  const n = inst.labels.length;
  for (const [name, a, b] of PAIRS) {
    const evs = [];
    for (let s = n - 1; s >= 0; s--) { evs.push(ev([s, `${base + a}h${base + b}p${base + a}`])); evs.push(ev([s, `${base + a}h${base + b}p${base + a}`])); }
    add(inst, a === 0 && b <= 2 ? 1 : 2, 'Técnica · ligados', `Ligados com os dedos ${name}`,
      blocks(inst, evs, `Palheta só na 1ª nota de cada grupo · casa ${base}`, n === 4 ? 8 : 6));
  }
}

/* ---------- 4. Troca de cordas (palhetada alternada) ---------- */
function crossing(inst) {
  const n = inst.labels.length;
  const kinds = n === 4 ? [['cordas vizinhas', 1]] : [['cordas vizinhas', 1], ['pulando uma corda', 2], ['pulando duas cordas', 3]];
  for (const [name, gap] of kinds) for (const pos of [5, 7]) {
    const evs = [];
    for (let s = 0; s + gap < n; s++) for (const f of [0, 2]) { evs.push(ev([s, pos + f])); evs.push(ev([s + gap, pos + f])); }
    add(inst, gap === 1 ? 1 : gap === 2 ? 2 : 3, 'Técnica · palhetada', `Troca de cordas: ${name} (casa ${pos})`,
      blocks(inst, evs, 'Palhetada alternada: baixo, cima, baixo, cima', 12));
  }
}

/* ---------- 5. Notas naturais numa corda ---------- */
function naturals(inst, strings) {
  for (const s of strings) {
    const evs = [], names = [];
    for (let f = 0; f <= 12; f++) { const pc = (inst.pcs[s] + f) % 12; if (F.NATURAL.includes(pc)) { evs.push(ev([s, f])); names.push(F.name(pc, {})); } }
    const sname = F.name(inst.pcs[s], { solfege: true });
    add(inst, 1, 'Braço · notas', `Notas naturais na corda ${sname} (${inst.labels.length - s}ª)`,
      blocks(inst, evs.concat(evs.slice(0, -1).reverse()), `Diga o nome de cada nota: ${names.join(' ')}`, 14));
  }
}

/* ---------- 6. Acordes: dedilhado e arpejo ----------
   Formas: [frets da corda grave à aguda] (-1 = não tocar), baixo e baixo alternado [corda, casa]. */
const SHAPES = {
  C: { f: [-1, 3, 2, 0, 1, 0], b: [1, 3], alt: [0, 3] }, G: { f: [3, 2, 0, 0, 0, 3], b: [0, 3], alt: [2, 0] },
  D: { f: [-1, -1, 0, 2, 3, 2], b: [2, 0], alt: [1, 0] }, A: { f: [-1, 0, 2, 2, 2, 0], b: [1, 0], alt: [0, 0] },
  E: { f: [0, 2, 2, 1, 0, 0], b: [0, 0], alt: [1, 2] }, Am: { f: [-1, 0, 2, 2, 1, 0], b: [1, 0], alt: [0, 0] },
  Em: { f: [0, 2, 2, 0, 0, 0], b: [0, 0], alt: [1, 2] }, Dm: { f: [-1, -1, 0, 2, 3, 1], b: [2, 0], alt: [1, 0] },
  F: { f: [1, 3, 3, 2, 1, 1], b: [0, 1], alt: [1, 3] }, Bm: { f: [-1, 2, 4, 4, 3, 2], b: [1, 2], alt: [0, 2] },
  E7: { f: [0, 2, 0, 1, 0, 0], b: [0, 0], alt: [1, 2] }, A7: { f: [-1, 0, 2, 0, 2, 0], b: [1, 0], alt: [0, 0] },
  D7: { f: [-1, -1, 0, 2, 1, 2], b: [2, 0], alt: [1, 0] }, G7: { f: [3, 2, 0, 0, 0, 1], b: [0, 3], alt: [2, 0] },
};
const PROGS6 = [['G', 'D', 'Em', 'C'], ['C', 'Am', 'F', 'G'], ['Am', 'Dm', 'E7', 'Am'], ['D', 'A', 'Bm', 'G'], ['A', 'D', 'E7', 'A']];
// p = polegar (baixo), i/m/a = cordas 3ª, 2ª e 1ª (índices 3, 4, 5)
const PATTERNS = [
  ['p-i-m-a', ['p', 3, 4, 5], 1], ['p-i-m-i', ['p', 3, 4, 3], 1], ['p-a-m-i', ['p', 5, 4, 3], 2],
  ['baixo alternado', ['p', 3, 4, 3, 'alt', 3, 4, 3], 2], ['p-i-m-a-m-i', ['p', 3, 4, 5, 4, 3], 2],
];
function picking(inst, progs, pats) {
  for (const prog of progs) for (const [pname, pat, level] of pats) {
    const evs = [];
    for (const c of prog) {
      const sh = SHAPES[c];
      for (const step of pat) {
        if (step === 'p') evs.push(ev(sh.b)); else if (step === 'alt') evs.push(ev(sh.alt));
        else evs.push(ev([step, sh.f[step]]));
      }
      evs.push(bar);
    }
    // dois acordes por bloco
    const per = pat.length;
    const chunks = [];
    const only = evs.filter((e) => !e.bar);
    for (let i = 0; i < prog.length; i += 2) {
      const part = only.slice(i * per, (i + 2) * per);
      const withBar = part.slice(0, per).concat([bar], part.slice(per));
      chunks.push(render(inst, withBar, `${prog[i]} → ${prog[i + 1]} · dedilhado ${pname}`));
    }
    add(inst, level, 'Acordes · dedilhado', `Dedilhado ${pname}: ${prog.join(' – ')}`, chunks.join('\n\n'));
  }
}
function arpeggios(inst, progs) {
  for (const prog of progs) {
    const out = [];
    for (let i = 0; i < prog.length; i += 2) {
      const evs = [];
      for (const c of prog.slice(i, i + 2)) {
        const f = SHAPES[c].f, strings = f.map((x, s) => (x >= 0 ? s : -1)).filter((s) => s >= 0);
        for (const s of strings) evs.push(ev([s, f[s]]));
        for (const s of strings.slice(0, -1).reverse().slice(0, -1)) evs.push(ev([s, f[s]]));
        evs.push(bar);
      }
      out.push(render(inst, evs, `${prog.slice(i, i + 2).join(' → ')} · arpejo subindo e descendo`));
    }
    add(inst, 1, 'Acordes · arpejo', `Arpejo de acordes: ${prog.join(' – ')}`, out.join('\n\n'));
  }
}

/* ---------- 7. Power chords (guitarra) ---------- */
const POWER_PROGS = [['E', 'C', 'D', 'A'], ['A', 'F', 'G', 'E'], ['D', 'F', 'C', 'G'], ['G', 'E', 'C', 'D'], ['A', 'C', 'D', 'F'], ['C', 'A', 'F', 'G'], ['E', 'D', 'A', 'B'], ['F', 'G', 'A', 'C']];
function power(inst) {
  POWER_PROGS.forEach((prog, idx) => {
    const out = [];
    for (let i = 0; i < prog.length; i += 2) {
      const evs = [];
      for (const r of prog.slice(i, i + 2)) {
        const pc = PC[r];
        let s = 0, f = (pc - 4 + 12) % 12;
        if (f > 7) { s = 1; f = (pc - 9 + 12) % 12; }
        const chord = ev([s, f], [s + 1, f + 2]);
        for (let k = 0; k < (idx < 4 ? 4 : 6); k++) evs.push(chord);
        evs.push(bar);
      }
      out.push(render(inst, evs, `${prog.slice(i, i + 2).map((x) => x + '5').join(' → ')} · ${idx < 4 ? 'semínimas' : 'colcheias com abafado (P.M.)'}`));
    }
    add(inst, idx < 4 ? 1 : 2, 'Guitarra · power chords', `Power chords: ${prog.map((x) => x + '5').join(' – ')}`, out.join('\n\n'));
  });
}

/* ---------- 8. Bends, slides e vibrato (guitarra, pentatônica de Lá menor, desenho 1) ---------- */
function expressive(inst) {
  const items = [
    [2, 'Bend de um tom na corda Sol', [[3, '7b9'], [3, '7b9r7'], [3, '5'], [2, '7'], [3, '7b9'], [3, '5']], 'Confira a afinação do bend com a nota da casa 9'],
    [2, 'Bend de meio tom na corda Si', [[4, '8b9'], [4, '5'], [4, '8b9r8'], [3, '7'], [4, '8b9'], [4, '5']], 'Meio tom = uma casa acima'],
    [2, 'Slides entre desenhos', [[3, '5/7'], [3, '9'], [3, '9\\7'], [3, '5'], [2, '5/7'], [2, '7\\5'], [1, '5/7'], [1, '7\\5']], 'Deslize sem tirar o dedo da corda'],
    [2, 'Vibrato controlado', [[5, '5~'], [5, '8~'], [4, '8~'], [4, '5~'], [3, '7~'], [3, '5~']], 'Mantenha a nota e balance a corda no tempo'],
    [3, 'Bend com retorno e ligado', [[3, '7b9r7p5'], [2, '7'], [3, '5h7'], [3, '7b9'], [4, '5'], [4, '8b10r8p5']], 'Junte bend, retorno e pull-off'],
    [3, 'Frase com slide e bend', [[2, '5/7'], [3, '5'], [3, '7b9'], [4, '5'], [4, '8b10'], [5, '5'], [5, '8~']], 'Frase original para treinar expressão'],
  ];
  for (const [level, title, notes, hint] of items) add(inst, level, 'Guitarra · expressão', title, render(inst, notes.map((x) => ev(x)), `${hint} · Lá menor, desenho 1`));
}

/* ---------- 9. Cavaquinho: escalas na posição, arpejos de pagode ---------- */
function cavaqScales(inst) {
  const sets = [['D', [0, 2, 4, 5, 7, 9, 11], 'Escala maior', 0, 1], ['G', [0, 2, 4, 5, 7, 9, 11], 'Escala maior', 0, 1], ['C', [0, 2, 4, 5, 7, 9, 11], 'Escala maior', 2, 2],
    ['A', [0, 2, 4, 5, 7, 9, 11], 'Escala maior', 2, 2], ['D', [0, 2, 4, 7, 9], 'Pentatônica maior', 0, 1], ['G', [0, 2, 4, 7, 9], 'Pentatônica maior', 0, 1],
    ['D', [0, 2, 4, 5, 7, 9, 11], 'Escala maior', 5, 2], ['G', [0, 2, 4, 5, 7, 9, 11], 'Escala maior', 5, 2], ['B', [0, 2, 3, 5, 7, 8, 10], 'Escala menor natural', 2, 2],
    ['E', [0, 2, 3, 5, 7, 8, 10], 'Escala menor natural', 0, 2]];
  for (const [k, iv, name, lo, level] of sets) {
    const pc = PC[k], notes = positionScale(inst, pc, iv, lo);
    const evs = notes.map((x) => ev([x.s, x.f]));
    add(inst, level, 'Escalas', `${name} de ${keyName(k, /menor/.test(name))} · casas ${lo}–${lo + 4}`,
      blocks(inst, evs.concat(evs.slice(0, -1).reverse()), `Um dedo por casa · subindo e descendo`, 12));
  }
}
const CAV_PROGS = [['D', 'Bm', 'Em', 'A7'], ['G', 'Em', 'Am', 'D7'], ['C', 'Am', 'Dm', 'G7'], ['A', 'F#m', 'Bm', 'E7']];
function cavaqShape(chord) {
  const e = T.cavaquinho(chord, C.parseChordToken);
  if (!e) throw new Error('Sem forma de cavaquinho para ' + chord);
  return e.positions[0].midi.map((m, i) => m - [50, 55, 59, 62][i]);
}
function cavaqPicking(inst) {
  const pats = [['arpejo 4-3-2-1 cordas', [0, 1, 2, 3, 2, 1], 1], ['batida de pagode em notas', [0, 2, 1, 3, 1, 2], 2]];
  for (const prog of CAV_PROGS) for (const [pname, pat, level] of pats) {
    const out = [];
    for (let i = 0; i < prog.length; i += 2) {
      const evs = [];
      for (const c of prog.slice(i, i + 2)) { const f = cavaqShape(c); for (const s of pat) evs.push(ev([s, f[s]])); evs.push(bar); }
      out.push(render(inst, evs, `${prog.slice(i, i + 2).join(' → ')} · ${pname}`));
    }
    add(inst, level, 'Cavaquinho · acordes', `${pname[0].toUpperCase() + pname.slice(1)}: ${prog.join(' – ')}`, out.join('\n\n'));
  }
}

/* ---------- montagem ---------- */
const original = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/tab-exercises.json'), 'utf8')).tabs.filter((t) => !/:v2:/.test(t.id));

// Guitarra
chromatic(GUITAR, [1, 3, 5, 7, 9]);
scales(GUITAR, 'penta_m', ['A', 'E', 'G', 'D', 'C'], true, 'Escalas · pentatônica', (b) => (b.number === 1 ? 1 : 2));
scales(GUITAR, 'penta_M', ['C', 'G'], false, 'Escalas · pentatônica', () => 2);
scales(GUITAR, 'blues', ['A', 'E'], true, 'Escalas · blues', () => 2);
scales(GUITAR, 'maior', ['G', 'C'], false, 'Escalas · maior', () => 3, 3);
sequences(GUITAR, ['A', 'E']);
legato(GUITAR, 5);
crossing(GUITAR);
naturals(GUITAR, [0, 1]);
arpeggios(GUITAR, PROGS6.slice(0, 4));
picking(GUITAR, PROGS6.slice(0, 2), PATTERNS.slice(0, 2));
power(GUITAR);
expressive(GUITAR);
// Violão
chromatic(VIOLAO, [1, 3, 5, 7]);
scales(VIOLAO, 'penta_m', ['A', 'E'], true, 'Escalas · pentatônica', (b) => (b.number === 1 ? 1 : 2));
scales(VIOLAO, 'penta_M', ['G'], false, 'Escalas · pentatônica', () => 2);
scales(VIOLAO, 'maior', ['C'], false, 'Escalas · maior', () => 3, 3);
sequences(VIOLAO, ['A']);
legato(VIOLAO, 5);
crossing(VIOLAO);
naturals(VIOLAO, [0, 1]);
arpeggios(VIOLAO, PROGS6.slice(0, 4));
picking(VIOLAO, PROGS6, PATTERNS);
// Cavaquinho
chromatic(CAVAQ, [1, 3, 5, 7]);
cavaqScales(CAVAQ);
legato(CAVAQ, 3);
crossing(CAVAQ);
naturals(CAVAQ, [0, 1]);
cavaqPicking(CAVAQ);

/* ---------- conferência: cada exercício precisa ser lido pelo app ---------- */
const all = original.concat(tabs);
const ids = new Set();
for (const t of all) {
  if (ids.has(t.id)) throw new Error('ID repetido: ' + t.id);
  ids.add(t.id);
  const v = T.normalize(t);
  if (!v) throw new Error('O app não lê: ' + t.title);
  const blocksOk = T.extract(t.body).filter((b) => T.compatible(b, t.instrument));
  if (!blocksOk.length) throw new Error('Sem bloco compatível: ' + t.title);
  for (const b of blocksOk) for (const line of b.text.split('\n')) if (line.length > 60) throw new Error(`Linha longa (${line.length}) em ${t.title}`);
}
const byInst = all.reduce((m, t) => ((m[t.instrument] = (m[t.instrument] || 0) + 1), m), {});
console.log('Exercícios:', all.length, byInst);
if (!process.argv.includes('--check')) {
  fs.writeFileSync(path.join(ROOT, 'assets/tab-exercises.json'), JSON.stringify({ version: VERSION, tabs: all }, null, 1) + '\n');
  console.log('Gravado em assets/tab-exercises.json');
}

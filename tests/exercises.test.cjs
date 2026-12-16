const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../tabs-core.js');
const data = require('../assets/tab-exercises.json');
const OPEN = { guitarra: [40, 45, 50, 55, 59, 64], violao: [40, 45, 50, 55, 59, 64], cavaquinho: [50, 55, 59, 62] };

/** Notas (MIDI) de um exercício, lendo a tablatura como o app lê. */
function pitches(tab) {
  const out = [];
  for (const b of T.extract(tab.body).filter((x) => T.compatible(x, tab.instrument))) {
    const rows = b.text.split('\n'), n = rows.length;
    rows.forEach((row, i) => {
      const s = n - 1 - i; // primeira linha = corda mais aguda
      for (const m of row.slice(2).matchAll(/\d+/g)) out.push(OPEN[tab.instrument][s] + Number(m[0]));
    });
  }
  return out;
}

test('every exercise is readable by the app, with unique ids', () => {
  assert.equal(data.version, 2);
  assert.ok(data.tabs.length >= 200, String(data.tabs.length));
  const ids = new Set();
  for (const t of data.tabs) {
    assert.ok(!ids.has(t.id), t.id); ids.add(t.id);
    assert.ok(T.normalize(t), t.title);
    assert.equal(t.origin, 'exercise');
  }
  for (const inst of ['guitarra', 'violao', 'cavaquinho']) assert.ok(data.tabs.filter((t) => t.instrument === inst).length >= 40, inst);
});
test('scale exercises only use notes of their scale', () => {
  const check = (title, rootPc, iv) => {
    const t = data.tabs.find((x) => x.title.includes(title)); assert.ok(t, title);
    for (const m of pitches(t)) assert.ok(iv.includes(((m - rootPc) % 12 + 12) % 12), `${title}: nota fora da escala (${m})`);
  };
  check('Pentatônica menor em Lá menor (Am) · Desenho 1', 9, [0, 3, 5, 7, 10]);
  check('Pentatônica menor em Mi menor (Em) · Desenho 3', 4, [0, 3, 5, 7, 10]);
  check('Maior (jônio) em Sol maior (G)', 7, [0, 2, 4, 5, 7, 9, 11]);
  check('Escala maior de Ré maior (D) · casas 0–4', 2, [0, 2, 4, 5, 7, 9, 11]);
  check('Blues (penta menor + ♭5) em Lá menor', 9, [0, 3, 5, 6, 7, 10]);
});
test('chord exercises play the notes of their chords', () => {
  const t = data.tabs.find((x) => x.instrument === 'violao' && x.title.includes('Dedilhado p-i-m-a: C – Am – F – G'));
  const first = pitches({ ...t, body: t.body.split('\n\n')[0] }).map((m) => m % 12);
  for (const pc of first) assert.ok([0, 4, 7, 9].includes(pc), String(pc)); // C e Am
  const cav = data.tabs.find((x) => x.instrument === 'cavaquinho' && x.title.includes('D – Bm – Em – A7'));
  assert.ok(cav);
});

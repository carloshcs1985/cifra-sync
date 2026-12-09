const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../tuner-core.js'), H = require('../harmony-core.js'), E = require('../ear-core.js'), C = require('../core.js');

/* sinal de violão simulado: fundamental + harmônicos, com ruído leve */
function pluck(freq, sr = 48000, n = 4096, seed = 1) {
  const buf = new Float32Array(n);
  let x = seed;
  const noise = () => { x = (x * 16807) % 2147483647; return (x / 2147483647 - 0.5) * 0.02; };
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    buf[i] = 0.5 * Math.sin(2 * Math.PI * freq * t) + 0.35 * Math.sin(2 * Math.PI * 2 * freq * t) + 0.2 * Math.sin(2 * Math.PI * 3 * freq * t) + noise();
  }
  return buf;
}

test('tuner detects every open string of guitar and cavaquinho within 3 cents', () => {
  for (const inst of ['guitarra', 'cavaquinho']) {
    for (const m of T.tuning(inst, 'padrao').midi) {
      const f = T.midiToFreq(m), got = T.detect(pluck(f), 48000);
      assert.ok(got > 0, `sem leitura para MIDI ${m}`);
      assert.ok(Math.abs(T.centsTo(got, m)) <= 3, `MIDI ${m}: ${got.toFixed(2)} Hz`);
    }
  }
});
test('tuner measures an out-of-tune string and finds the nearest string', () => {
  const f = T.midiToFreq(45) * Math.pow(2, -20 / 1200); // A 20 cents abaixo
  const got = T.detect(pluck(f, 44100), 44100);
  const near = T.nearestString(got, T.tuning('guitarra', 'padrao').midi);
  assert.equal(near.index, 1);
  assert.ok(Math.abs(near.cents + 20) <= 3, String(near.cents));
  assert.equal(T.noteName(T.noteInfo(got).midi), 'A');
  assert.equal(T.noteName(T.noteInfo(got).midi, true), 'Lá');
});
test('tuner stays silent on silence and ignores octave when comparing to a chosen string', () => {
  assert.equal(T.detect(new Float32Array(4096), 48000), 0);
  assert.equal(T.centsTo(T.midiToFreq(52), 40), 0); // E3 contra a corda E2
  assert.equal(T.tuning('violao', 'dropd').midi[0], 38);
  const sm = T.smoother(5); sm(110); sm(110.5); assert.ok(Math.abs(sm(109.8) - 110) < 0.6);
});

test('chord voicing: bass at the bottom, chord tones above', () => {
  assert.deepEqual(H.voicing(0, 'maior'), [48, 60, 64, 67]);
  assert.deepEqual(H.voicing(4, 'm'), [40, 52, 55, 59]);
  const dSlash = H.voicing(2, 'maior', 6); assert.equal(dSlash[0] % 12, 6);
  assert.deepEqual(H.shapeMidi({ frets: [-1, 3, 2, 0, 1, 0], baseFret: 1 }, [40, 45, 50, 55, 59, 64]), [48, 52, 55, 60, 64]);
  assert.deepEqual(H.shapeMidi({ frets: [1, 3, 3, 2, 1, 1], baseFret: 5 }, [40, 45, 50, 55, 59, 64]), [45, 52, 57, 61, 64, 69]);
});
test('variations: substitutions keep the right notes', () => {
  const g = H.variations(7, 'maior', 7).map((v) => v.text);
  assert.ok(g.includes('Gadd9') && g.includes('G7M') && g.includes('Em') && g.includes('G/B'), g.join());
  const em = H.variations(7, 'maior', 7).find((v) => v.text === 'Em'); assert.equal(em.inKey, true);
  assert.equal(H.variations(7, 'maior', 7).find((v) => v.text === 'G7').inKey, false); // F natural não está em G
  assert.ok(H.variations(7, '7').some((v) => v.text === 'C#7'), 'trítono de G7 é C#7');
  assert.ok(H.variations(7, '7').some((v) => v.text === 'Abº7'));
  assert.ok(H.variations(11, 'm7b5').some((v) => v.text === 'Dm6'));
  assert.ok(H.variations(9, 'm7').some((v) => v.text === 'C6'));
  for (const t of H.TYPES) assert.ok(H.variations(0, t.id).length >= 2, t.id);
  assert.equal(H.keyPcOf('Em', C), 7); assert.equal(H.keyPcOf('Bb', C), 10); assert.equal(H.keyPcOf('', C), null);
});
test('capo options use easy shapes', () => {
  const a = H.capoOptions('A', C); // A: capo 2 com G, capo 5 com E
  assert.equal(a.easy, true);
  assert.deepEqual(a.options[0], { capo: 2, shape: 'G' });
  const bb = H.capoOptions('Bb', C);
  assert.equal(bb.easy, false);
  assert.deepEqual(bb.options.map((o) => o.capo + o.shape), ['1A', '3G', '6E']);
  const fsm = H.capoOptions('F#m', C);
  assert.deepEqual(fsm.options.map((o) => o.capo + o.shape), ['2Em', '4Dm']);
  assert.deepEqual(H.capoOptions('xyz', C).options, []);
});

test('ear training rounds are coherent and reproducible', () => {
  let s = 7; const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  for (const lv of E.LEVELS) {
    for (let i = 0; i < 40; i++) {
      const r = E.round(lv.id, rnd);
      assert.ok(r.options.some((o) => o.id === r.answer), lv.id);
      assert.equal(r.play.length, lv.id === 'same' ? 2 : 1);
      if (lv.id === 'same' && r.answer === 'igual') assert.deepEqual(r.play[0], r.play[1]);
      if (lv.id === 'same' && r.answer === 'diferente') assert.notDeepEqual(r.play[0], r.play[1]);
      assert.ok(r.reveal.startsWith('Era') || r.reveal.startsWith('Os dois'));
    }
  }
  let sc = E.score(null, true); sc = E.score(sc, true); sc = E.score(sc, false);
  assert.deepEqual(sc, { score: 2, streak: 0, best: 2, total: 3 });
});

/* Cifra Sync — afinador: detecção de altura (YIN) e comparação com as cordas. Código puro (sem DOM). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CifraTunerCore = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const SOLFEGE = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'];

  /* Afinações com a altura real de cada corda (MIDI), da mais grave para a mais aguda. */
  const TUNINGS = {
    guitarra: {
      padrao: { name: 'Padrão (E A D G B E)', midi: [40, 45, 50, 55, 59, 64] },
      meio: { name: 'Meio tom abaixo (E♭)', midi: [39, 44, 49, 54, 58, 63] },
      dropd: { name: 'Drop D (D A D G B E)', midi: [38, 45, 50, 55, 59, 64] },
    },
    cavaquinho: {
      padrao: { name: 'Padrão (D G B D)', midi: [62, 67, 71, 74] },
      natural: { name: 'Natural (D G B E)', midi: [62, 67, 71, 76] },
    },
  };
  TUNINGS.violao = TUNINGS.guitarra;
  function tuning(instrument, id) {
    const inst = TUNINGS[instrument] || TUNINGS.guitarra;
    return inst[id] || inst.padrao;
  }

  const midiToFreq = (m, a4 = 440) => a4 * Math.pow(2, (m - 69) / 12);
  const freqToMidi = (f, a4 = 440) => 69 + 12 * Math.log2(f / a4);
  function noteName(midi, solfege) {
    const n = ((Math.round(midi) % 12) + 12) % 12;
    return (solfege ? SOLFEGE : NAMES)[n];
  }
  /** Nota mais próxima e o desvio em cents (−50 a +50). */
  function noteInfo(freq, a4 = 440) {
    const m = freqToMidi(freq, a4), near = Math.round(m);
    return { midi: near, octave: Math.floor(near / 12) - 1, cents: Math.round((m - near) * 100), exact: m };
  }
  /** Corda mais próxima da frequência, entre as cordas da afinação. */
  function nearestString(freq, midis, a4 = 440) {
    const m = freqToMidi(freq, a4);
    let best = 0;
    midis.forEach((t, i) => { if (Math.abs(m - t) < Math.abs(m - midis[best])) best = i; });
    return { index: best, cents: Math.round((m - midis[best]) * 100) };
  }
  /** Desvio em cents em relação a uma corda escolhida (ignora a oitava, que o microfone às vezes confunde). */
  function centsTo(freq, targetMidi, a4 = 440) {
    let d = (freqToMidi(freq, a4) - targetMidi) * 100;
    while (d > 600) d -= 1200;
    while (d < -600) d += 1200;
    return Math.round(d);
  }
  function rms(buf) { let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / buf.length); }

  /** YIN (de Cheveigné e Kawahara, 2002). Devolve a frequência em Hz ou 0 se não houver nota clara. */
  function detect(buf, sampleRate, opts = {}) {
    const minF = opts.minFreq || 60, maxF = opts.maxFreq || 1400, threshold = opts.threshold || 0.12;
    if (rms(buf) < (opts.minRms || 0.008)) return 0;
    const half = Math.floor(buf.length / 2);
    const maxTau = Math.min(half - 1, Math.floor(sampleRate / minF)), minTau = Math.max(2, Math.floor(sampleRate / maxF));
    const d = new Float32Array(maxTau + 1);
    for (let tau = 1; tau <= maxTau; tau++) {
      let sum = 0;
      for (let i = 0; i < half; i++) { const x = buf[i] - buf[i + tau]; sum += x * x; }
      d[tau] = sum;
    }
    // diferença normalizada cumulativa
    d[0] = 1;
    let running = 0;
    for (let tau = 1; tau <= maxTau; tau++) { running += d[tau]; d[tau] = running ? (d[tau] * tau) / running : 1; }
    let tau = -1;
    for (let t = minTau; t <= maxTau; t++) {
      if (d[t] < threshold) { while (t + 1 <= maxTau && d[t + 1] < d[t]) t++; tau = t; break; }
    }
    if (tau < 0) return 0;
    // interpolação parabólica para precisão abaixo de uma amostra
    const a = d[tau - 1], b = d[tau], c = tau + 1 <= maxTau ? d[tau + 1] : b;
    const den = a + c - 2 * b, shift = den ? (a - c) / (2 * den) : 0;
    return sampleRate / (tau + (Math.abs(shift) < 1 ? shift : 0));
  }

  /** Suaviza as leituras: mediana das últimas leituras parecidas; descarta saltos isolados. */
  function smoother(size = 5) {
    const hist = [];
    return function push(freq) {
      if (!freq) { hist.length = 0; return 0; }
      if (hist.length && Math.abs(freqToMidi(freq) - freqToMidi(hist[hist.length - 1])) > 0.7) hist.length = 0;
      hist.push(freq); if (hist.length > size) hist.shift();
      const s = hist.slice().sort((x, y) => x - y);
      return s[Math.floor(s.length / 2)];
    };
  }
  return { NAMES, SOLFEGE, TUNINGS, tuning, midiToFreq, freqToMidi, noteName, noteInfo, nearestString, centsTo, detect, rms, smoother };
});

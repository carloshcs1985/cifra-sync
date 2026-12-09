/* Cifra Sync — som de violão sintetizado (Web Audio) para ouvir acordes e notas. Nada é baixado. */
(function () {
  'use strict';
  let audio = null, master = null;
  async function ready() {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      master = audio.createDynamicsCompressor();
      master.connect(audio.destination);
    }
    try { await audio.resume(); } catch (e) {}
    return audio;
  }
  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);
  /** Uma corda dedilhada: dente de serra filtrado que vai escurecendo e sumindo. */
  function pluck(midi, at, dur, gain) {
    const o = audio.createOscillator(), o2 = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain();
    o.type = 'sawtooth'; o2.type = 'triangle';
    o.frequency.value = freq(midi); o2.frequency.value = freq(midi) * 1.002;
    f.type = 'lowpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(Math.min(9000, freq(midi) * 10), at);
    f.frequency.exponentialRampToValueAtTime(Math.max(300, freq(midi) * 1.5), at + dur * 0.6);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + 0.006);
    g.gain.exponentialRampToValueAtTime(gain * 0.35, at + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(master);
    o.start(at); o2.start(at); o.stop(at + dur + 0.05); o2.stop(at + dur + 0.05);
  }
  /** Toca as notas como uma batida para baixo (do grave para o agudo). */
  async function chord(midis, opts = {}) {
    if (!midis || !midis.length) return 0;
    await ready();
    const at = audio.currentTime + (opts.delay || 0.03), strum = opts.strum == null ? 0.028 : opts.strum, dur = opts.dur || 2.2;
    const list = midis.slice().sort((a, b) => a - b), gain = Math.min(0.32, 0.9 / list.length);
    list.forEach((m, i) => pluck(m, at + i * strum, dur, gain));
    return at + list.length * strum + dur;
  }
  /** Vários acordes em sequência (usado pelo treino de ouvido). */
  async function sequence(list, gap = 1.6) {
    await ready();
    let t = 0.03;
    for (const midis of list) { await chord(midis, { delay: t }); t += gap; }
  }
  /** Nota de referência longa e limpa (afinador). */
  async function tone(midi, dur = 2.5) {
    await ready();
    const at = audio.currentTime + 0.02, o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle'; o.frequency.value = freq(midi);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.35, at + 0.03);
    g.gain.setValueAtTime(0.35, at + dur - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(master); o.start(at); o.stop(at + dur + 0.05);
  }
  window.CifraSound = { ready, chord, sequence, tone };
})();

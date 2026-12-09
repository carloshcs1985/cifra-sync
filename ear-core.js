/* Cifra Sync — treino de ouvido: sorteio das rodadas e conferência. Código puro (sem DOM). */
(function (root, factory) {
  const api = factory(root.CifraHarmonyCore || (typeof require === 'function' ? require('./harmony-core.js') : null));
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CifraEarCore = api;
})(typeof self !== 'undefined' ? self : globalThis, function (H) {
  'use strict';
  const LABEL = { maior: 'Maior', m: 'Menor', 7: 'Com 7 (dominante)', '7M': 'Com 7M', m7: 'Menor com 7' };
  const LEVELS = [
    { id: 'same', name: 'Igual ou diferente?', hint: 'Ouça dois acordes. Eles são o mesmo acorde ou não?' },
    { id: 'quality', name: 'Maior ou menor?', hint: 'Maior costuma soar alegre e aberto; menor, triste ou introspectivo.', types: ['maior', 'm'] },
    { id: 'seventh', name: 'Maior, menor ou com 7?', hint: 'O acorde com 7 soa tenso, como se pedisse para ir a outro acorde.', types: ['maior', 'm', '7'] },
    { id: 'sevenths', name: 'Acordes com sétima', hint: '7M é suave e sofisticado; m7 é macio; 7 é tenso.', types: ['maior', 'm', '7', '7M', 'm7'] },
  ];
  const level = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];
  const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length) % arr.length];

  /** Uma rodada: { level, play: [[midi...], ...], answer, options: [{ id, label }], reveal } */
  function round(levelId, rnd = Math.random) {
    const lv = level(levelId), root = Math.floor(rnd() * 12) % 12;
    if (lv.id === 'same') {
      const a = { root, type: pick(['maior', 'm'], rnd) };
      let b = { ...a };
      const same = rnd() < 0.5;
      if (!same) {
        // diferença na qualidade (maior × menor) ou na tônica (um tom acima ou abaixo)
        if (rnd() < 0.5) b.type = a.type === 'maior' ? 'm' : 'maior';
        else b.root = (a.root + pick([2, 10, 5, 7], rnd)) % 12;
      }
      const txt = (c) => H.chordText(c.root, c.type);
      return { level: lv.id, play: [H.voicing(a.root, a.type), H.voicing(b.root, b.type)], answer: same ? 'igual' : 'diferente',
        options: [{ id: 'igual', label: 'Igual' }, { id: 'diferente', label: 'Diferente' }],
        reveal: same ? `Os dois eram ${txt(a)}.` : `Era ${txt(a)} e depois ${txt(b)}.` };
    }
    const type = pick(lv.types, rnd);
    return { level: lv.id, play: [H.voicing(root, type)], answer: type,
      options: lv.types.map((t) => ({ id: t, label: LABEL[t] })),
      reveal: `Era ${H.chordText(root, type)} (${LABEL[type].toLowerCase()}).` };
  }
  /** Atualiza o placar: { score, streak, best, total } */
  function score(prev, ok) {
    const s = Object.assign({ score: 0, streak: 0, best: 0, total: 0 }, prev || {});
    s.total++;
    if (ok) { s.score++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
    return s;
  }
  return { LEVELS, LABEL, level, round, score };
});

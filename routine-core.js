/* Cifra Sync — rotina de estudo (plano da JV Academy) e sequência de dias: código puro. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CifraRoutineCore = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';
  const M = '“Materiais das Aulas”', A = 'Apostila Nível 1';
  // Cada item: [minutos, título, onde estudar, ferramenta do app]
  const AQ = (min) => [min, 'Aquecimento', M + ', pág. 59 · 50 BPM', 'metro'];
  const RV = (pages, what) => [10, what || 'Revisão', pages, ''];
  const CG = (pages, title) => [20, title || 'CAGED', pages, 'caged'];
  const IV = (pages) => [20, 'Intervalos', A + ', ' + pages, ''];
  const WEEKS = [
    { title: 'Semana 1 · Aprender: Sistema CAGED', days: [
      [AQ(10), CG(A + ', págs. 8 a 11 (o que é o CAGED e os 5 desenhos)')],
      [AQ(5), RV(A + ', págs. 8 a 11')],
      [AQ(5), RV(A + ', págs. 8 a 11'), CG(A + ', págs. 12 a 15 (desenhos pelo braço + resumo)')],
      [RV(A + ', págs. 12 a 15')],
      [AQ(10), RV(A + ', págs. 12 a 15'), CG(A + ', págs. 16 a 19 (maiores de Ré a Si + mobilidade)')] ] },
    { title: 'Semana 2 · Aprender: Sistema CAGED', days: [
      [AQ(10), CG(A + ', págs. 24 a 26 (CAGED nos menores)')],
      [AQ(5), RV(A + ', págs. 24 a 26')],
      [AQ(5), RV(A + ', págs. 24 a 26'), CG(A + ', págs. 27 a 29 (menores de Mi a Si)')],
      [RV(A + ', págs. 27 a 29')],
      [AQ(10), RV(A + ', págs. 16 a 19 e 27 a 29'), CG(A + ', págs. 32 e 33 (Pulo do Gato)')] ] },
    { title: 'Semana 3 · Exercícios de CAGED', days: [
      [AQ(10), CG(A + ', pág. 20 (Exercício 1: a tônica nos shapes)', 'Exercícios CAGED')],
      [AQ(5), RV(A + ', pág. 20')],
      [AQ(5), RV(A + ', pág. 20'), CG(A + ', pág. 21 (Exercício 2: subindo e descendo com a tônica)', 'Exercícios CAGED')],
      [RV(A + ', pág. 21')],
      [AQ(10), RV(A + ', págs. 20 e 21'), CG(A + ', págs. 22 e 23 (notas nas 5ª e 6ª cordas)', 'Exercícios CAGED')] ] },
    { title: 'Semana 4 · Exercícios de CAGED', days: [
      [AQ(10), CG(A + ', pág. 31 (sequência D – A – Bm – G)', 'Exercícios CAGED')],
      [AQ(5), RV(A + ', págs. 31 a 33')],
      [AQ(5), RV(A + ', pág. 31'), CG(A + ', pág. 34 (Exercício 5: criatividade)', 'Exercícios CAGED')],
      [RV(A + ', pág. 34')],
      [AQ(10), RV(A + ', págs. 20 a 23'), CG(M + ', págs. 81 e 82', 'Desafio CAGED')] ] },
    { title: 'Semana 5 · Aprender: Intervalos · Revisar: CAGED', days: [
      [AQ(10), IV('págs. 38 a 43 (tons, semitons e notas no braço)')],
      [AQ(5), RV(A + ', págs. 15 e 19', 'Revisão CAGED')],
      [AQ(5), RV(A + ', págs. 32 e 33', 'Revisão CAGED'), IV('págs. 44 a 53 (contagem, aberturas e classificação)')],
      [RV(A + ', págs. 44 a 53')],
      [AQ(10), RV(M + ', págs. 81 e 82 (Desafio CAGED)', 'Revisão CAGED'), IV('págs. 54 a 57 (justos e nova nomenclatura)')] ] },
  ];
  const START = '2026-11-30'; // segunda-feira em que o plano começa (agenda das 20h)

  const pad = (n) => String(n).padStart(2, '0');
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); }
  function addDays(s, n) { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  const WEEKDAY = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  /** Sessão do plano para uma data (null em fim de semana ou fora do plano). */
  function sessionFor(date, start) {
    const n = daysBetween(start || START, date);
    if (n < 0) return { before: true, startsIn: -n };
    const week = Math.floor(n / 7), wd = n % 7;
    if (week >= WEEKS.length) return { after: true };
    if (wd > 4) return { weekend: true, week: week + 1, title: WEEKS[week].title };
    const items = WEEKS[week].days[wd].map(([min, title, where, tool], i) => ({ i, min, title, where, tool }));
    return { week: week + 1, day: wd + 1, title: WEEKS[week].title, items, total: items.reduce((s, x) => s + x.min, 0) };
  }
  /** Dias seguidos com estudo. Fim de semana sem estudo não quebra a sequência; hoje ainda não feito também não. */
  function streak(log, today) {
    let n = 0, d = today;
    const studied = (x) => (log[x]?.minutes || 0) > 0 || (log[x]?.done || []).length > 0;
    if (!studied(d)) d = addDays(d, -1);
    for (let k = 0; k < 400; k++) {
      const wd = parse(d).getDay();
      if (studied(d)) n++;
      else if (wd !== 0 && wd !== 6) break;
      d = addDays(d, -1);
    }
    return n;
  }
  /** Minutos dos últimos 7 dias, do mais antigo para hoje. */
  function week(log, today) {
    return [...Array(7).keys()].map((k) => { const d = addDays(today, k - 6); return { date: d, label: WEEKDAY[parse(d).getDay()].slice(0, 3), minutes: Math.round(log[d]?.minutes || 0) }; });
  }
  return { WEEKS, START, WEEKDAY, iso, addDays, daysBetween, sessionFor, streak, week };
});

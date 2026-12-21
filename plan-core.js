/* Cifra Sync — Plano visual de 30 dias para aprender uma música (lógica pura). */
(function (root, factory) { const m = factory(); if (typeof module === 'object' && module.exports) module.exports = m; else root.CifraPlanCore = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const WEEKS = [
    { n: 1, name: 'Conhecer', color: 'w1', goal: 'Ouvir, entender a estrutura e deixar cada acorde limpo.' },
    { n: 2, name: 'Trocas e ritmo', color: 'w2', goal: 'Trocar de acorde sem parar a mão direita.' },
    { n: 3, name: 'Partes da música', color: 'w3', goal: 'Tocar intro, verso e refrão em loop, cada vez mais perto do tempo real.' },
    { n: 4, name: 'Tocar junto', color: 'w4', goal: 'Música inteira com o Spotify, depois gravar e corrigir.' },
  ];
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dayIndex = (start, today) => Math.round((parse(today) - parse(start)) / 86400000) + 1;
  function pairs(chords) {
    const out = [];
    for (let i = 0; i < chords.length; i++) for (let j = i + 1; j < chords.length; j++) out.push([chords[i], chords[j]]);
    return out.length ? out : [[chords[0] || 'G', chords[0] || 'G']];
  }
  function build(chords) {
    const ch = [...new Set((chords || []).filter(Boolean))].slice(0, 12), list = ch.length ? ch : ['G', 'C', 'D', 'Em'];
    const pr = pairs(list), pick = (i) => pr[i % pr.length], c = (i) => list[i % list.length];
    const T = (title, min, tool, note) => ({ title, min, tool: tool || null, note: note || '' });
    const days = [];
    const add = (week, focus, tasks) => days.push({ day: days.length + 1, week, focus, tasks });
    // Semana 1 (dias 1–7)
    add(1, 'Ouvir e mapear', [T('Ouça a música inteira 2 vezes sem tocar', 8, 'together', 'Anote onde começam intro, verso, refrão e solo.'), T('Liste os acordes da música', 5, 'chords', list.join(' · ')), T('Afine e aqueça (aranha 1-2-3-4)', 5, 'metro', '60 BPM')]);
    for (let k = 0; k < 4; k++) { const a = c(k * 2), b = c(k * 2 + 1); add(1, `Acordes ${a} e ${b}`, [T('Aquecimento', 3, 'metro', '60 BPM, uma nota por clique'), T(`Monte ${a} e ${b} e toque corda por corda`, 8, 'chords', 'Toda corda tem que soar. Se abafar, ajuste o dedo.'), T(`Tire e coloque a mão: ${a} → solta → ${a}`, 6, null, '10 vezes cada acorde, sem olhar no fim.')]); }
    add(1, 'Ritmo base', [T('Batida para baixo em semínimas', 8, 'metro', '70 BPM, só no acorde ' + c(0)), T('Ouça e imite a batida da gravação', 8, 'together', 'Só a mão direita, cordas abafadas.')]);
    add(1, 'Revisão da semana', [T('Todos os acordes, 4 batidas cada', 10, 'metro', '60 BPM'), T('Marque os acordes que ainda soam sujos', 5, 'chords', 'Esses voltam no início da semana 2.')]);
    // Semana 2 (dias 8–14)
    for (let k = 0; k < 5; k++) { const [a, b] = pick(k); add(2, `Troca ${a} ↔ ${b}`, [T('Aquecimento + acordes sujos da semana 1', 4, 'chords'), T(`Troca de 1 minuto: ${a} ↔ ${b}`, 6, 'metro', 'Conte quantas trocas limpas faz em 1 minuto e anote.'), T(`${a} ↔ ${b} com batida, 4 tempos cada`, 8, 'metro', 'Comece a 60 BPM; suba 5 BPM quando não errar.')]); }
    add(2, 'Batida da música', [T('Batida completa da música num só acorde', 10, 'metro', 'Devagar, sem parar a mão direita.'), T('Mesma batida trocando acordes', 8, 'metro')]);
    add(2, 'Revisão da semana', [T('Repita o teste de 1 minuto em todas as trocas', 10, 'metro', 'Compare com o primeiro dia.'), T('Toque junto com a música sem se preocupar com erros', 8, 'together')]);
    // Semana 3 (dias 15–21)
    const parts = [['Introdução', 'intro'], ['Verso', 'verso'], ['Refrão', 'refrão'], ['Ponte / parte que falta', 'ponte']];
    parts.forEach(([nm, w], k) => add(3, nm, [T('Aquecimento: trocas da semana 2', 4, 'metro'), T(`Marque o ${w} com o loop A–B`, 3, 'loop', 'No Juntos: toque em A no início e em B no fim do trecho.'), T(`${nm} em loop, velocidade reduzida`, 10, 'loop', k === 0 ? 'Comece em 75%.' : 'Comece em 80% e suba quando acertar 3 vezes seguidas.')]));
    add(3, 'Verso + refrão', [T('Ligue verso e refrão sem parar', 10, 'loop', 'O ponto crítico é a troca entre as partes.'), T('Toque junto o trecho em 90%', 8, 'loop')]);
    add(3, 'Música inteira devagar', [T('Do começo ao fim em 80%', 12, 'loop', 'Erro? Não pare: siga na próxima batida.')]);
    add(3, 'Revisão da semana', [T('Partes que ainda travam, em loop', 10, 'loop'), T('Música inteira em 90%', 8, 'together')]);
    // Semana 4 (dias 22–30)
    add(4, 'Primeira vez em 100%', [T('Música inteira junto com o Spotify', 10, 'together'), T('Anote os 2 trechos onde mais errou', 5, null)]);
    add(4, 'Trecho difícil 1', [T('Trecho difícil 1 em loop, de 85% até 100%', 12, 'loop'), T('Música inteira', 6, 'together')]);
    add(4, 'Trecho difícil 2', [T('Trecho difícil 2 em loop, de 85% até 100%', 12, 'loop'), T('Música inteira', 6, 'together')]);
    add(4, 'Dinâmica', [T('Verso mais suave, refrão mais forte', 10, 'together', 'Mesma batida, só muda a força da palheta.'), T('Música inteira', 6, 'together')]);
    add(4, 'Gravação 1', [T('Grave um vídeo tocando junto', 8, 'together', 'Celular apoiado, sem repetir.'), T('Assista e anote 3 coisas para melhorar', 8, null)]);
    add(4, 'Correções', [T('Corrija as 3 coisas da gravação, em loop', 15, 'loop')]);
    add(4, 'Sem a gravação', [T('Toque sem o Spotify, só com metrônomo', 10, 'metro', 'Mesmo andamento da música.'), T('Cante ou cantarole enquanto toca', 8, null)]);
    add(4, 'Ensaio geral', [T('Música inteira 3 vezes seguidas', 15, 'together', 'Sem parar entre as vezes.')]);
    add(4, 'Dia 30: apresentação', [T('Toque para alguém (ou grave a versão final)', 10, 'together', 'Compare com a gravação do dia 26.'), T('Escolha a próxima música e crie um novo plano', 3, null)]);
    return { days, chords: list };
  }
  function progress(plan, done) {
    const total = plan.days.reduce((a, d) => a + d.tasks.length, 0);
    let n = 0; for (const d of plan.days) d.tasks.forEach((_, i) => { if (done[d.day + '.' + i]) n++; });
    const daysDone = plan.days.filter((d) => d.tasks.every((_, i) => done[d.day + '.' + i])).length;
    return { total, done: n, daysDone, pct: total ? Math.round((n / total) * 100) : 0 };
  }
  return { WEEKS, build, progress, iso, dayIndex };
});

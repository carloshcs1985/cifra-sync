/* Guitarra do Paulo — ilustrações (SVG) e sons sintetizados das aulas. */
(function () {
  'use strict';
  const C = window.PauloCourse;
  const OPEN = [64, 59, 55, 50, 45, 40]; // corda 1..6
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- mascote: a Palhetinha (personagem original do app) ---------- */
  function mascot(mood, size) {
    const s = size || 96, smile = mood === 'wow' ? '<ellipse cx="50" cy="66" rx="8" ry="9" fill="#5a2a12"/>' : '<path d="M36 60 Q50 76 64 60" fill="none" stroke="#5a2a12" stroke-width="5" stroke-linecap="round"/>';
    return `<svg class="mascot" width="${s}" height="${s}" viewBox="0 0 100 110" aria-hidden="true">
      <path d="M50 104 C30 90 8 62 8 36 C8 16 26 6 50 6 C74 6 92 16 92 36 C92 62 70 90 50 104 Z" fill="#ff8a3d" stroke="#5a2a12" stroke-width="4"/>
      <path d="M22 30 C26 20 36 15 46 15" fill="none" stroke="#ffd7b5" stroke-width="5" stroke-linecap="round"/>
      <circle cx="36" cy="44" r="8" fill="#fff" stroke="#5a2a12" stroke-width="3"/><circle cx="64" cy="44" r="8" fill="#fff" stroke="#5a2a12" stroke-width="3"/>
      <circle cx="38" cy="45" r="4" fill="#5a2a12"/><circle cx="66" cy="45" r="4" fill="#5a2a12"/>
      <circle cx="26" cy="58" r="5" fill="#ff5d73" opacity=".55"/><circle cx="74" cy="58" r="5" fill="#ff5d73" opacity=".55"/>${smile}</svg>`;
  }

  /* ---------- braço (horizontal) ---------- */
  function fretboard(fig) {
    const from = fig.from || 0, to = fig.to || 5, n = to - from + 1, W = 560, H = 210, x0 = 46, x1 = W - 14, y0 = 26, gap = 30;
    const fw = (x1 - x0) / n, xs = (f) => x0 + (f - from + 0.5) * fw, ys = (s) => y0 + (s - 1) * gap;
    let g = `<svg viewBox="0 0 ${W} ${H}" class="fig-svg" role="img" aria-label="Braço da guitarra">`;
    g += `<rect x="${x0}" y="${y0 - 10}" width="${x1 - x0}" height="${gap * 5 + 20}" rx="8" class="wood"/>`;
    for (let f = from; f <= to + 1; f++) { const x = x0 + (f - from) * fw; g += `<line x1="${x}" y1="${y0 - 10}" x2="${x}" y2="${y0 + gap * 5 + 10}" class="${f === 0 ? 'nut' : 'fretline'}"/>`; }
    for (const m of [3, 5, 7, 9, 15, 17]) if (m >= from && m <= to) g += `<circle cx="${xs(m)}" cy="${y0 + gap * 2.5}" r="7" class="inlay"/>`;
    if (12 >= from && 12 <= to) { g += `<circle cx="${xs(12)}" cy="${y0 + gap * 1.5}" r="7" class="inlay"/><circle cx="${xs(12)}" cy="${y0 + gap * 3.5}" r="7" class="inlay"/>`; }
    for (let s = 1; s <= 6; s++) g += `<line x1="${x0}" y1="${ys(s)}" x2="${x1}" y2="${ys(s)}" class="str" stroke-width="${1 + s * 0.45}"/><text x="${x0 - 12}" y="${ys(s) + 5}" class="lbl">${s}</text>`;
    for (let f = Math.max(from, 1); f <= to; f++) g += `<text x="${xs(f)}" y="${H - 4}" class="lbl">${f}</text>`;
    (fig.dots || []).forEach(([s, f, label]) => {
      const x = f === 0 ? x0 - 0 + fw * 0.15 + (from === 0 ? 0 : 0) : xs(f);
      g += `<circle cx="${f === 0 && from === 0 ? x0 + fw * 0.5 : x}" cy="${ys(s)}" r="13" class="dot"/><text x="${f === 0 && from === 0 ? x0 + fw * 0.5 : x}" y="${ys(s) + 5}" class="dot-t">${esc(label || '')}</text>`;
    });
    return g + '</svg>';
  }
  /* ---------- tablatura ---------- */
  function tab(fig) {
    const seq = fig.seq || [], W = Math.max(360, 60 + seq.length * 38), H = 190, x0 = 40, gap = 26, y0 = 26;
    let g = `<svg viewBox="0 0 ${W} ${H}" class="fig-svg tab" role="img" aria-label="Tablatura">`;
    g += `<text x="10" y="${y0 + gap * 1.2}" class="tab-t">T</text><text x="10" y="${y0 + gap * 2.6}" class="tab-t">A</text><text x="10" y="${y0 + gap * 4}" class="tab-t">B</text>`;
    for (let s = 1; s <= 6; s++) g += `<line x1="${x0 - 8}" y1="${y0 + (s - 1) * gap}" x2="${W - 10}" y2="${y0 + (s - 1) * gap}" class="tabline"/>`;
    seq.forEach(([s, f], i) => { const x = x0 + 18 + i * 38, y = y0 + (s - 1) * gap; g += `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="6" class="tab-bg"/><text x="${x}" y="${y + 6}" class="tab-n">${f}</text>`; });
    return `<div class="tab-scroll">${g}</svg></div>`;
  }
  /* ---------- diagrama de acorde ---------- */
  function chordBox(name) {
    const fr = C.CH[name], fg = C.FINGERS[name] || [], played = fr.filter((x) => x > 0), lo = Math.min(...(played.length ? played : [1])), hi = Math.max(...(played.length ? played : [1]));
    const start = hi > 4 ? lo : 1, rows = 4, W = 130, H = 170, x0 = 22, sx = 17, y0 = 40, sy = 28;
    let g = `<svg viewBox="0 0 ${W} ${H}" class="chord-svg" role="img" aria-label="Acorde ${esc(name)}"><text x="${W / 2}" y="20" class="ch-name">${esc(name)}</text>`;
    if (start > 1) g += `<text x="${x0 + sx * 5 + 10}" y="${y0 + sy * 0.65}" class="ch-pos">${start}ª</text>`;
    for (let r = 0; r <= rows; r++) g += `<line x1="${x0}" y1="${y0 + r * sy}" x2="${x0 + sx * 5}" y2="${y0 + r * sy}" class="${r === 0 && start === 1 ? 'nut' : 'fretline'}"/>`;
    for (let i = 0; i < 6; i++) g += `<line x1="${x0 + i * sx}" y1="${y0}" x2="${x0 + i * sx}" y2="${y0 + rows * sy}" class="str-v"/>`;
    fr.forEach((f, i) => {
      const x = x0 + i * sx;
      if (f < 0) g += `<text x="${x}" y="${y0 - 8}" class="ch-x">×</text>`;
      else if (f === 0) g += `<circle cx="${x}" cy="${y0 - 12}" r="5" class="ch-o"/>`;
      else { const y = y0 + (f - start + 0.5) * sy; g += `<circle cx="${x}" cy="${y}" r="8.5" class="dot"/>${fg[i] ? `<text x="${x}" y="${y + 4}" class="dot-t sm">${fg[i]}</text>` : ''}`; }
    });
    return g + '</svg>';
  }
  /* ---------- batida ---------- */
  function strum(fig) {
    return `<div class="strum">${fig.p.map((a) => `<span class="${a === '↓' ? 'd' : a === '↑' ? 'u' : a === 'B' ? 'b' : 'r'}">${a === ' ' ? '·' : a === 'B' ? 'baixo' : a}</span>`).join('')}</div>${fig.label ? `<p class="fig-cap">${esc(fig.label)}</p>` : ''}`;
  }
  function pulse(fig) {
    const n = fig.n || 4, rests = fig.rests || [];
    return `<div class="pulse">${[...Array(n)].map((_, i) => `<span class="${i === 0 && fig.accent ? 'acc' : ''}${rests.length && !rests.includes(i + 1) ? ' rest' : ''}">${i + 1}</span>`).join('')}</div><p class="fig-cap">${rests.length ? 'toca nos números cheios · silêncio nos vazios' : 'um, dois, três, quatro'}</p>`;
  }
  /* ---------- ilustrações temáticas ---------- */
  function guitarParts() {
    return `<svg viewBox="0 0 560 230" class="fig-svg" role="img" aria-label="Partes da guitarra">
      <path d="M40 120 C40 70 80 50 120 62 C150 70 160 60 190 60 C230 60 250 80 250 120 C250 160 230 180 190 180 C160 180 150 170 120 178 C80 190 40 170 40 120Z" class="body"/>
      <rect x="230" y="108" width="250" height="24" rx="4" class="wood"/>
      ${[270, 305, 338, 368, 396, 422, 446].map((x) => `<line x1="${x}" y1="108" x2="${x}" y2="132" class="fretline"/>`).join('')}
      <path d="M478 100 L540 92 L548 148 L478 140 Z" class="head"/>
      ${[0, 1, 2].map((i) => `<circle cx="${495 + i * 16}" cy="96" r="5" class="peg"/><circle cx="${495 + i * 16}" cy="144" r="5" class="peg"/>`).join('')}
      <rect x="120" y="98" width="14" height="44" rx="3" class="pickup"/><rect x="160" y="98" width="14" height="44" rx="3" class="pickup"/>
      <rect x="92" y="104" width="10" height="32" rx="2" class="bridge"/>
      <circle cx="200" cy="160" r="8" class="knob"/><circle cx="222" cy="150" r="8" class="knob"/>
      ${[[120, 40, 'Corpo'], [150, 214, 'Captadores'], [212, 194, 'Volume e tom'], [350, 92, 'Braço e casas'], [510, 78, 'Cabeça e tarraxas'], [90, 214, 'Ponte']].map(([x, y, t]) => `<text x="${x}" y="${y}" class="part-t">${t}</text>`).join('')}
    </svg>`;
  }
  function hand() {
    return `<svg viewBox="0 0 300 220" class="fig-svg" role="img" aria-label="Dedos da mão esquerda">
      <rect x="70" y="120" width="160" height="90" rx="40" class="skin"/>
      ${[[92, 34, 1], [132, 20, 2], [172, 26, 3], [208, 50, 4]].map(([x, y, n]) => `<rect x="${x - 17}" y="${y}" width="34" height="${140 - y}" rx="17" class="skin"/><circle cx="${x}" cy="${y + 24}" r="15" class="dot"/><text x="${x}" y="${y + 30}" class="dot-t">${n}</text>`).join('')}
      <rect x="22" y="128" width="62" height="30" rx="15" transform="rotate(-25 52 143)" class="skin"/><text x="40" y="200" class="part-t">polegar atrás do braço</text>
    </svg>`;
  }
  function strings() {
    const names = ['Mi (agudo)', 'Si', 'Sol', 'Ré', 'Lá', 'Mi (grave)'];
    return `<svg viewBox="0 0 560 220" class="fig-svg" role="img" aria-label="As seis cordas">${names.map((n, i) => `<line x1="140" y1="${28 + i * 32}" x2="540" y2="${28 + i * 32}" class="str" stroke-width="${1.4 + i * 0.8}"/><circle cx="30" cy="${28 + i * 32}" r="14" class="dot"/><text x="30" y="${33 + i * 32}" class="dot-t">${i + 1}</text><text x="56" y="${33 + i * 32}" class="part-t left">${n}</text>`).join('')}</svg><p class="fig-cap">"Eu Ainda Danço Gostoso Bem Elegante" = E A D G B E, da 6 para a 1</p>`;
  }
  function tiles(items) { return `<div class="tiles">${items.map(([ico, t]) => `<div class="tile"><span class="ico">${ico}</span><span>${t}</span></div>`).join('')}</div>`; }
  const THEMES = {
    amp: () => tiles([['1', 'Volume da caixa no zero'], ['2', 'Liga o cabo na guitarra e na caixa'], ['3', 'Liga a caixa'], ['4', 'Sobe o volume devagar']]),
    posture: () => tiles([['🪑', 'Cadeira sem braço'], ['🧍', 'Costas retas, ombros soltos'], ['🎸', 'Guitarra na perna direita'], ['↗️', 'Braço da guitarra um pouco para cima']]),
    pick: () => tiles([['👍', 'Polegar em cima'], ['☝️', 'Lado do indicador embaixo'], ['🔺', 'Só a pontinha para fora'], ['🪶', 'Movimento pequeno do pulso']]),
    mute: () => tiles([['✋', 'Lateral da mão na ponte'], ['🤏', 'Encosta, não aperta'], ['🔊', 'Som curto: tchuc tchuc']]),
    ear: () => tiles([['👂', 'Escute sem olhar'], ['🔁', 'Repita igual'], ['🔄', 'Troquem de papel']]),
    speed: () => tiles([['🐢', 'Começa em 60 BPM'], ['➕', '+4 a cada 4 compassos'], ['🐇', 'Para em 90 BPM']]),
    dynamics: () => tiles([['🤫', 'Suave: palheta leve'], ['💪', 'Forte: palheta firme'], ['🎭', 'Música tem emoção']]),
    compose: () => tiles([['✏️', 'Invente'], ['📝', 'Escreva'], ['🏷️', 'Dê um nome'], ['🎥', 'Grave um vídeo']]),
    chart: () => tiles([['📱', 'Abra o Cifra Sync'], ['🎵', 'Escolha a música'], ['🔤', 'Acordes em cima da letra'], ['🔁', 'A–B repete o trecho']]),
    'quiz-notes': () => tiles([['Dó', 'corda 2, casa 1'], ['Ré', 'corda 2, casa 3'], ['Mi', 'corda 1 solta'], ['Fá', 'corda 1, casa 1'], ['Sol', 'corda 1, casa 3 ou corda 3 solta'], ['Lá', 'corda 3, casa 2'], ['Si', 'corda 2 solta']]),
    badge: (f) => `<div class="badge-fig">${mascot('wow', 110)}<div><span class="badge-t">${esc(f.text)}</span><p>Missão especial! Ganhe a medalha.</p></div></div>`,
  };
  function figure(fig) {
    if (!fig) return '';
    if (fig.t === 'fret') return fretboard(fig);
    if (fig.t === 'tab') return tab(fig);
    if (fig.t === 'chords') return `<div class="chords">${fig.names.map(chordBox).join('')}</div>`;
    if (fig.t === 'strum') return strum(fig);
    if (fig.t === 'pulse') return pulse(fig);
    if (fig.t === 'parts') return guitarParts();
    if (fig.t === 'hand') return hand();
    if (fig.t === 'strings') return strings();
    return (THEMES[fig.t] || (() => ''))(fig);
  }

  /* ---------- som ---------- */
  let ac = null, stopAt = 0;
  const midiOf = (s, f) => OPEN[s - 1] + f, hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function pluck(t, m, len, vol) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = hz(m); o2.frequency.value = hz(m) * 1.002;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(6000, hz(m) * 8), t); lp.frequency.exponentialRampToValueAtTime(hz(m) * 1.5, t + Math.min(1.5, len));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.22, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.25, len));
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(ac.destination);
    o.start(t); o2.start(t); o.stop(t + len + 0.05); o2.stop(t + len + 0.05);
  }
  function click(t, acc) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = acc ? 1600 : 1000; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(acc ? 0.5 : 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.start(t); o.stop(t + 0.06); }
  /** Toca o áudio da aula. Devolve a duração em segundos. */
  async function play(audio, rate) {
    if (!audio) return 0;
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    try { await ac.resume(); } catch (e) {}
    const spb = 60 / ((audio.bpm || 80) * (rate || 1)); let t = ac.currentTime + 0.1; const t0 = t;
    if (audio.seq) for (const [s, f, beats] of audio.seq) { pluck(t, midiOf(s, f), spb * beats * 0.95); t += spb * beats; }
    else if (audio.chords) for (const name of audio.chords) {
      const fr = C.CH[name];
      for (let rep = 0; rep < 4; rep++) { fr.map((f, i) => (f < 0 ? null : midiOf(6 - i, f))).filter((m) => m != null).forEach((m, k) => pluck(t + k * 0.018, m, spb * 0.95, 0.12)); t += spb; }
    } else if (audio.click) { const sub = audio.sub || 1; for (let i = 0; i < audio.click * sub; i++) { click(t, i % (4 * sub) === 0); t += spb / sub; } }
    stopAt = t; return t - t0;
  }
  function stop() { if (ac) { ac.close(); ac = null; } }
  window.PauloFig = { figure, mascot, play, stop, chordBox };
})();

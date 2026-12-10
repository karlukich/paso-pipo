// ¡Paso, Pipo!: tablero, arrastre y toques. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
let st, svgEl, colors = [], hist = [], undos = 0, usedUndo = false, busy = false, sel = -1, drag = null;

// tablero en unidades de casilla: viewBox (-.5, -.5, n+1, n+1); la casilla (fila r, col c) ocupa [c, c+1] × [r, r+1]
const V = () => st.n + 1;
function toBoard(e) {
  const r = svgEl.getBoundingClientRect(), s = Math.min(r.width, r.height) / V();
  return [(e.clientX - r.left - (r.width - V() * s) / 2) / s - .5, (e.clientY - r.top - (r.height - V() * s) / 2) / s - .5];
}
const xy = (i, p = st.pos[i]) => st.boats[i].o === 'h' ? [p, st.boats[i].line] : [st.boats[i].line, p];
const boatEl = i => svgEl.querySelector(`[data-i="${i}"]`);
function setT(i, p, dragging) { const el = boatEl(i), [x, y] = xy(i, p); el.style.transform = `translate(${x}px, ${y}px)`; el.classList.toggle('drag', !!dragging) }
const hull = L => `M.12 .14 H${L - .45} Q${L - .05} .14 ${L - .05} .5 Q${L - .05} .86 ${L - .45} .86 H.12 Q.05 .86 .05 .78 V.22 Q.05 .14 .12 .14Z`;
function boatSVG(b, i) {
  const L = b.len, c = b.hero === 1 ? colors[0] : b.hero === 2 ? colors[1] : colors[2 + i % (colors.length - 2)], [x, y] = xy(i), [cx, cy] = b.o === 'h' ? [L / 2, .5] : [.5, L / 2];
  const deck = b.hero ? '' : L === 3 ? [0, 1].map(k => `<rect class="cargo" x="${.35 + k * .8}" y=".3" width=".6" height=".4" rx=".06"/>`).join('') : `<rect class="cabin" x=".32" y=".3" width=".7" height=".4" rx=".1"/>`;
  const face = b.hero ? `<g class="face" transform="translate(${cx} ${cy})"><circle cx="-.16" cy="-.06" r=".07"/><circle cx=".16" cy="-.06" r=".07"/><path d="M-.11 .1 q.11 .1 .22 0"/></g>` : '';
  const anc = b.anchor && !free(st, i) ? `<g class="anc" transform="translate(${cx} ${cy})"><circle r=".26"/><text y=".1">${b.anchor - st.moves}</text><path d="M0 -.47 V-.29 M-.09 -.34 q.09 .08 .18 0 M-.05 -.43 H.05"/></g>` : '';
  return `<g class="boat${b.hero ? ' hero' : ''}${i === sel ? ' sel' : ''}" data-i="${i}" style="--c:${c};transform:translate(${x}px, ${y}px)">` +
    `<g${b.o === 'v' ? ' transform="matrix(0 1 1 0 0 0)"' : ''}><path class="hull" d="${hull(L)}"/>${deck}</g>${face}${anc}</g>`;
}
function draw() {
  const n = st.n, R = st.row, C = st.col;
  svgEl.setAttribute('viewBox', `-.5 -.5 ${V()} ${V()}`);
  svgEl.innerHTML = `<rect class="quay" x="-.25" y="-.25" width="${n + .5}" height="${n + .5}" rx=".35"/><rect class="water" x="0" y="0" width="${n}" height="${n}" rx=".2"/>` +
    Array.from({ length: n * n }, (_, k) => `<circle class="dot" cx="${k % n + .5}" cy="${Math.floor(k / n) + .5}" r=".04"/>`).join('') +
    `<rect class="water" x="${n - .1}" y="${R + .06}" width=".4" height=".88"/><path class="arrow" d="M${n + .05} ${R + .3} l.15 .2 l-.15 .2"/>` +
    (C >= 0 ? `<rect class="water" x="${C + .06}" y="${n - .1}" width=".88" height=".4"/><path class="arrow" d="M${C + .3} ${n + .05} l.2 .15 l.2 -.15"/>` : '') +
    st.rocks.map(([r, c]) => `<path class="rock" transform="translate(${c + .5} ${r + .5})" d="M-.38 .3 Q-.45 -.1 -.15 -.3 Q.2 -.45 .38 -.08 Q.46 .22 .3 .3z"/>`).join('') +
    st.boats.map(boatSVG).join('');
}
function hud() {
  const H = heroes(st), prog = H.reduce((a, i) => a + st.pos[i] / (st.n - st.boats[i].len), 0) / H.length;
  S.hud({ progress: prog, count: `${st.moves} mov.`, badge: undos, actionOff: !undos || !hist.length || busy,
    meter: st.maxMoves ? `<span aria-label="Movimientos restantes"><svg viewBox="0 0 24 24"><path d="M4 12h16M15 7l5 5-5 5M9 7l-5 5 5 5"/></svg>${st.maxMoves - st.moves}</span>` : '',
    low: st.maxMoves && st.maxMoves - st.moves <= 3 });
}
// mover la barca i a p (misma función slide() que usa el solucionador)
// la barca se dibuja donde estaba (o donde se soltó) y se desliza hasta su sitio
function glide(i, from, to) { setT(i, from, true); boatEl(i).getBoundingClientRect(); setT(i, to) }
function doMove(i, p, from = st.pos[i]) {
  const before = { pos: st.pos.slice(), moves: st.moves }, locked = st.boats.map((_, k) => !free(st, k));
  if (!slide(st, i, p)) return false;
  hist.push(before); sel = -1; S.stat('slides'); S.sfx('go'); S.buzz(8);
  if (locked.some((l, k) => l && free(st, k))) { S.sfx('crack'); S.tip('¡Una barca ha levado anclas!') }
  draw(); glide(i, from, p); hud();
  if (won(st)) { S.stat('home', heroes(st).length); S.sfx('clear');
    heroes(st).forEach(h => { const el = boatEl(h); el.classList.add('gone'); glide(h, st.pos[h], st.n + .4) });
    // al menos 1: el armazón convierte 0 estrellas en 3 (o.stars || 3)
    const n0 = st.min, stars = Math.max(1, (st.moves <= n0 ? 3 : st.moves <= Math.ceil(n0 * 1.5) ? 2 : 1) - (usedUndo ? 1 : 0));
    // fin en el acto (el armazón ya espera antes de abrir la ventana y la salida sigue por CSS): así el reloj no gana la carrera
    S.end(true, { stars, sub: `Lo has hecho en ${st.moves} ${st.moves === 1 ? 'movimiento' : 'movimientos'} (el mínimo era ${n0}).` });
  } else if (st.maxMoves && st.moves >= st.maxMoves) S.end(false, { why: 'moves', title: '¡Sin movimientos!', sub: 'Se han acabado los movimientos. Reintenta pensando el camino antes de mover, y usa Deshacer si te equivocas.' });
  return true;
}
function down(e) {
  if (S.done || busy) return;
  const g = e.target.closest && e.target.closest('.boat'); if (!g) return;
  const i = +g.dataset.i, b = st.boats[i];
  if (!free(st, i)) { S.sfx('bump'); S.buzz(30); S.shake(); S.tip(`Esta barca tiene el ancla echada: se suelta dentro de ${b.anchor - st.moves} ${b.anchor - st.moves === 1 ? 'movimiento' : 'movimientos'}.`); return }
  drag = { i, start: toBoard(e), p0: st.pos[i], off: st.pos[i], moved: false };
  svgEl.setPointerCapture && e.pointerId != null && svgEl.setPointerCapture(e.pointerId);
}
function move(e) {
  if (!drag) return;
  const pt = toBoard(e), d = st.boats[drag.i].o === 'h' ? pt[0] - drag.start[0] : pt[1] - drag.start[1];
  if (Math.abs(d) > .2) drag.moved = true;
  drag.off = dragPos(st, drag.i, drag.p0, d); setT(drag.i, drag.off, true);
}
function up(e) {
  if (S.done || busy) return;
  if (drag) { const { i, p0, off, moved } = drag; drag = null;
    if (moved) { const p = Math.round(off); if (p === p0 || !doMove(i, p, off)) { setT(i, p0); S.sfx('soft') } return }
    sel = sel === i ? -1 : i; S.sfx(sel < 0 ? 'tap' : 'pick'); return draw() }
  // toque en una casilla libre con una barca elegida: la barca va hasta allí si puede
  if (sel < 0) return;
  const [x, y] = toBoard(e), p = tapTarget(st, sel, Math.floor(y), Math.floor(x));
  if (p >= 0) doMove(sel, p); else { sel = -1; S.sfx('soft'); draw() }
}
function undo() {
  if (!undos || !hist.length || busy) return;
  const prev = hist.pop(); st.pos = prev.pos; st.moves = prev.moves; undos--; usedUndo = true; sel = -1;
  S.sfx('spin'); draw(); hud(); S.tip('');
}

return {
  key: 'atasco', title: '¡Paso, Pipo!', logo: '¡Paso,<br>Pipo!', tagline: 'Abre camino entre las barcas y lleva a Pipo a casa',
  worldLen: WORLD_LEN, dailyLevel: 140, firstTip: 'Arrastra las barcas hacia delante o hacia atrás para abrir paso. Saca a Pipo, el amarillo con cara, por la flecha.',
  modeInfo: { facil: 'hasta 5 deshacer', medio: 'hasta 3 deshacer', dificil: '1 deshacer o ninguno' },
  actionLabel: 'Deshacer', actionIcon: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  stats: [{ key: 'slides', label: 'barcas movidas' }, { key: 'home', label: 'barquitos a puerto' }],
  medals: [
    { id: 'm1k', name: 'Mil empujones', desc: 'Mueve 1.000 barcas', ok: s => s.slides >= 1000 },
    { id: 'm10k', name: 'Capitana del puerto', desc: 'Mueve 10.000 barcas', ok: s => s.slides >= 10000 },
    { id: 'h100', name: 'Buena guía', desc: 'Lleva 100 barquitos a puerto', ok: s => s.home >= 100 },
    { id: 'h1k', name: 'Faro de la costa', desc: 'Lleva 1.000 barquitos a puerto', ok: s => s.home >= 1000 },
  ],
  // colors[0] = Pipo, colors[1] = Pipa, el resto para las demás barcas
  skins: [
    { id: 'puerto', name: 'Puerto', colors: ['#FFD43B', '#F783AC', '#FF6B6B', '#4C8DFF', '#51CF66', '#845EF7', '#FF922B', '#22B8CF', '#A0522D', '#868E96'], need: null },
    { id: 'pastel', name: 'Pastel', colors: ['#FFE066', '#F7A8C8', '#F28C8C', '#8FB3F0', '#8FD19E', '#B39DDB', '#F7B27A', '#7CCAD6', '#C49A7A', '#ADB5BD'], need: { stars: 30 } },
    { id: 'atardecer', name: 'Atardecer', colors: ['#FFC94D', '#FF8FB1', '#E8590C', '#C2255C', '#F08C00', '#862E9C', '#D9480F', '#5F3DC4', '#7A4E2D', '#495057'], need: { stars: 100 } },
    { id: 'regata', name: 'Regata', colors: ['#FCC419', '#FF4FD8', '#E03131', '#1971C2', '#2B8A3E', '#FFFFFF', '#F76707', '#0B7285', '#343A40', '#ADB5BD'], need: { medal: 'd7' } },
    { id: 'caramelo', name: 'Caramelo', colors: ['#FFE14D', '#FF85C0', '#FF5C8A', '#7C9CFF', '#7BE495', '#C77DFF', '#FFB347', '#5CE1E6', '#D4915D', '#B8C0CC'], need: { medal: 'w5' } },
    { id: 'madera', name: 'Madera', colors: ['#F2C94C', '#E6A4B4', '#A0522D', '#6B4430', '#8B5A2B', '#C49A7A', '#7A4E2D', '#B08968', '#5C3D2E', '#9C6644'], need: { medal: 'w10' } },
  ],
  introSprite: c => `<svg viewBox="0 0 40 40"><path d="M14 8 V22" stroke="#6B4430" stroke-width="2"/><path d="M15 9 L27 20 H15z" fill="#fff"/><path d="M4 22 H36 Q34 32 26 34 H12 Q6 32 4 22z" fill="${c}"/></svg>`,
  build(ctx) {
    st = makeLevel(ctx.level, ctx.mode, ctx.seed); hist = []; usedUndo = false; busy = false; sel = -1; drag = null;
    undos = ctx.daily ? 3 : st.spec.undos;
    ctx.el.innerHTML = '<svg id="harbor" role="img" aria-label="Puerto con barcas"></svg>'; svgEl = ctx.el.firstChild;
    svgEl.addEventListener('pointerdown', down); svgEl.addEventListener('pointermove', move);
    svgEl.addEventListener('pointerup', up); svgEl.addEventListener('pointercancel', () => { if (drag) { setT(drag.i, drag.p0); drag = null } });
    colors = S.skin().colors; draw(); hud();
    // el armazón dice «Más grande de lo normal» en el último nivel, pero aquí el tablero es igual: lo que cambia es la dificultad
    return { seconds: st.seconds, tip: st.spec.boss && !ctx.daily && st.spec.world < 10 ? '¡Nivel final del mundo! Más difícil de lo normal.' : undefined };
  },
  action: undo, dbg: () => st,
  skin(k) { colors = k.colors; if (st && svgEl) draw() },
  leave() { busy = false; drag = null },
};
})();

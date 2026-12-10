// Motor de ¡Paso, Pipo!: reglas, solucionador (BFS) y generador, sin DOM (se prueba con node test.js).
// Estado: n = lado del tablero, boats = [{ o: 'h'|'v', len, line (fila si 'h', columna si 'v'), hero (0, 1 = Pipo, 2 = Pipa), anchor (0 o nº de movimientos que tarda en levar anclas) }],
// pos = [posición de cada barca a lo largo de su línea], rocks = [[fila, col]] (no se mueven), moves = movimientos hechos.
// Pipo sale por la derecha de su fila; Pipa (si la hay) por abajo de su columna. Se gana cuando todos los héroes están en su salida.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

const cellsOf = (b, p) => Array.from({ length: b.len }, (_, k) => b.o === 'h' ? [b.line, p + k] : [p + k, b.line]);
function grid(st, pos = st.pos, buf = null) {
  const n = st.n, g = buf ? buf.fill(0, 0, n * n) : new Uint8Array(n * n);
  for (const [r, c] of st.rocks) g[r * n + c] = 1;
  st.boats.forEach((b, i) => { for (let k = 0; k < b.len; k++) g[b.o === 'h' ? b.line * n + pos[i] + k : (pos[i] + k) * n + b.line] = 1 });
  return g;
}
// una barca anclada no se mueve hasta que se han hecho `anchor` movimientos
const free = (st, i, moves = st.moves) => !st.boats[i].anchor || moves >= st.boats[i].anchor;
// [lo, hi]: entre qué posiciones puede deslizarse la barca i (se para en barcas, rocas y bordes)
function reachG(st, g, pos, i, moves) {
  const b = st.boats[i], n = st.n, p = pos[i];
  if (!free(st, i, moves)) return [p, p];
  const at = q => b.o === 'h' ? b.line * n + q : q * n + b.line;
  let lo = p, hi = p;
  while (lo > 0 && !g[at(lo - 1)]) lo--;
  while (hi + b.len < n && !g[at(hi + b.len)]) hi++;
  return [lo, hi];
}
const reach = (st, i) => reachG(st, grid(st), st.pos, i, st.moves);
// mover la barca i a la posición p (un movimiento, da igual la distancia). Es la única función que cambia el tablero.
function slide(st, i, p) {
  const [lo, hi] = reach(st, i);
  if (p === st.pos[i] || p < lo || p > hi) return false;
  st.pos[i] = p; st.moves++; return true;
}
// arrastre: desplazamiento continuo (en casillas) limitado a lo que se puede mover; al soltar se redondea
const dragPos = (st, i, p0, delta) => { const [lo, hi] = reach(st, i); return Math.max(lo, Math.min(hi, p0 + delta)) };
// toque en la casilla (r, c) con la barca i elegida: posición a la que iría para cubrirla, o -1
function tapTarget(st, i, r, c) {
  const b = st.boats[i], on = b.o === 'h' ? r === b.line : c === b.line, q = b.o === 'h' ? c : r, p = st.pos[i];
  if (!on || (q >= p && q < p + b.len)) return -1;
  const t = q < p ? q : q - b.len + 1, [lo, hi] = reach(st, i);
  return t >= lo && t <= hi ? t : -1;
}
const heroes = st => st.boats.map((b, i) => b.hero ? i : -1).filter(i => i >= 0);
const atExit = (st, i, pos = st.pos) => pos[i] === st.n - st.boats[i].len;
const won = (st, pos = st.pos) => heroes(st).every(i => atExit(st, i, pos));
const clone = st => ({ ...st, boats: st.boats.map(b => ({ ...b })), pos: st.pos.slice(), rocks: st.rocks.map(r => r.slice()) });

// estados como número: pos[i] en base n (17 piezas en 7×7, por 5 de las anclas, caben en un double sin perder precisión)
const encode = (pos, n) => { let k = 0; for (let i = pos.length - 1; i >= 0; i--) k = k * n + pos[i]; return k };
const decode = (k, n, m) => { const p = new Array(m); for (let i = 0; i < m; i++) { p[i] = k % n; k = Math.floor(k / n) } return p };
const BUF = new Uint8Array(64); // tablero de trabajo reutilizado en las búsquedas (sin reservar memoria por estado)
function eachMove(st, pos, moves, f) {
  const g = grid(st, pos, BUF);
  for (let i = 0; i < pos.length; i++) { const [lo, hi] = reachG(st, g, pos, i, moves); for (let p = lo; p <= hi; p++) if (p !== pos[i]) f(i, p) }
}

// BFS desde el estado actual (con anclas): la lista más corta de movimientos [barca, posición], o null
function solve(st0, cap = 400000) {
  const n = st0.n, m = st0.boats.length, A = Math.max(0, ...st0.boats.map(b => b.anchor || 0));
  const cnt = mv => Math.min(mv, A), K = (pos, c) => encode(pos, n) * (A + 1) + c;
  const k0 = K(st0.pos, cnt(st0.moves)), prev = new Map([[k0, null]]), q = [k0];
  for (let h = 0; h < q.length; h++) {
    const k = q[h], c = k % (A + 1), pos = decode(Math.floor(k / (A + 1)), n, m);
    if (won(st0, pos)) { const path = []; for (let x = k; prev.get(x); x = prev.get(x)[0]) path.push(prev.get(x).slice(1)); return path.reverse() }
    if (prev.size > cap) return null;
    eachMove(st0, pos, c >= A ? Infinity : c, (i, p) => { const o = pos[i]; pos[i] = p; const nk = K(pos, cnt(c + 1)); pos[i] = o;
      if (!prev.has(nk)) { prev.set(nk, [k, i, p]); q.push(nk) } });
  }
  return null;
}

// colocación al azar: Pipo en la fila de salida, Pipa (si hay) en su columna, rocas y barcas donde quepan.
// Nada se coloca atravesado en la fila o columna de salida (bloquearía para siempre).
function place(p, r) {
  const n = p.n, R = Math.floor((n - 1) / 2), g = new Uint8Array(n * n), boats = [], pos = [], rocks = [];
  const fits = (b, q) => cellsOf(b, q).every(([y, x]) => !g[y * n + x]);
  const put = (b, q) => { cellsOf(b, q).forEach(([y, x]) => g[y * n + x] = 1); boats.push(b); pos.push(q) };
  put({ o: 'h', len: 2, line: R, hero: 1, anchor: 0 }, Math.floor(r() * (n - 3)));
  let C = -1;
  if (p.twin) { C = Math.floor(r() * n); const b = { o: 'v', len: 2, line: C, hero: 2, anchor: 0 }, q = Math.floor(r() * (n - 3)); if (!fits(b, q)) return null; put(b, q) }
  for (let k = 0, t = 0; k < p.rocks && t < 50; t++) { const y = Math.floor(r() * n), x = Math.floor(r() * n);
    if (y !== R && x !== C && !g[y * n + x]) { g[y * n + x] = 1; rocks.push([y, x]); k++ } }
  const want = boats.length + p.boats;
  for (let t = 0; boats.length < want && t < 300; t++) {
    const o = r() < .5 ? 'h' : 'v', len = p.long && r() < .3 ? 3 : 2, line = Math.floor(r() * n), q = Math.floor(r() * (n - len + 1));
    if ((o === 'h' && line === R) || (o === 'v' && line === C)) continue;
    const b = { o, len, line, hero: 0, anchor: 0 }; if (fits(b, q)) put(b, q);
  }
  return { n, row: R, col: C, boats, pos, rocks, moves: 0 };
}
// filtro rápido: cada casilla del carril de un héroe hasta su salida tiene que poder quedar libre
// (las barcas y rocas de la línea que lo cruza deben caber a un lado y a otro). Si no, el tablero no tiene salida.
function laneOk(st) {
  const n = st.n;
  const fit = (list, at) => { list.sort((a, b) => a[0] - b[0]); const tot = list.reduce((s, x) => s + x[1], 0);
    for (let k = 0, pre = 0; k <= list.length; pre += k < list.length ? list[k][1] : 0, k++) if (pre <= at && tot - pre <= n - 1 - at) return true;
    return false };
  return heroes(st).every(h => { const b = st.boats[h], o = b.o === 'h' ? 'v' : 'h';
    for (let q = st.pos[h] + b.len; q < n; q++) {
      const list = st.boats.map((c, i) => c.o === o && c.line === q ? [st.pos[i], c.len] : null).filter(Boolean)
        .concat(st.rocks.filter(([y, x]) => (o === 'v' ? x : y) === q).map(([y, x]) => [o === 'v' ? y : x, 1]));
      if (!fit(list, b.line)) return false;
    }
    return true });
}
// todo el grupo de estados alcanzables (sin anclas: los movimientos son reversibles) y, desde las salidas, la distancia de cada uno.
// Devuelve el estado cuya distancia mínima a ganar es la más cercana al objetivo (sin pasarse) y los estados gastados (used).
function pickState(st, target, r, cap) {
  const n = st.n, m = st.boats.length, POW = Array.from({ length: m }, (_, i) => n ** i), H = heroes(st).map(i => [i, n - st.boats[i].len]);
  const isWon = pos => H.every(([i, e]) => pos[i] === e);
  // vecinos de k por clave incremental: k + (p - pos[i]) · n^i
  const around = (k, f) => { const pos = decode(k, n, m); eachMove(st, pos, Infinity, (i, p) => f(k + (p - pos[i]) * POW[i])); return pos };
  const seen = new Set([encode(st.pos, n)]), q = [...seen], goals = [];
  for (let h = 0; h < q.length; h++) {
    if (isWon(around(q[h], k => { if (!seen.has(k)) { seen.add(k); q.push(k) } }))) goals.push(q[h]);
    if (q.length > cap) return { used: q.length };
  }
  if (!goals.length) return { used: q.length };
  const dist = new Map(goals.map(k => [k, 0])), d = [...goals];
  for (let h = 0; h < d.length; h++) { const dd = dist.get(d[h]) + 1; around(d[h], k => { if (!dist.has(k)) { dist.set(k, dd); d.push(k) } }) }
  const best = Math.min(target, dist.get(d[d.length - 1])), opts = d.filter(k => dist.get(k) === best), used = 2 * q.length;
  return best ? { pos: decode(opts[Math.floor(r() * opts.length)], n, m), min: best, used } : { used };
}
// p: { n, boats, rocks, long, twin, anchor, target }. Un solo bucle con presupuesto de estados (determinista: misma semilla, mismo nivel).
// Se queda con el tablero más difícil encontrado; si no sale ninguno, va quitando barcas, nunca la regla del mundo.
const BUDGET = 80000, CAP = 8000;
function generate(p, seed) {
  let best = null, used = 0, boats = p.boats;
  for (let tries = 0, budget = p.n > 6 ? BUDGET * .5 : BUDGET; tries < 3000 && (used < budget || !best || (best.min * 2 < p.target && used < budget * 2)); tries++) {
    if (!best && tries && tries % 30 === 0 && boats > 2) boats--;
    // con seed = nivel·7919, el intento t+31 del nivel l era el intento t del nivel l+1 (niveles seguidos idénticos):
    // a partir del intento 31 se usa otra semilla mezclada; los primeros 31 intentos no cambian (niveles ya jugados iguales)
    const r = rng(tries < 31 ? seed * 31 + tries * 7919 : Math.imul(seed ^ 0x5BD1E995, 0x9E3779B1) + tries), st = place({ ...p, boats }, r); if (!st || !laneOk(st)) continue;
    const got = pickState(st, p.target, r, CAP); used += got.used; if (!got.pos) continue;
    st.pos = got.pos;
    if (!best || got.min > best.min) best = { st, min: got.min, r };
    if (got.min >= p.target) break;
  }
  const { st, r } = best;
  let sol = solve(st);
  if (p.anchor) { // se ancla una barca que la solución mueve, para que el ancla importe; el mínimo se recalcula con ella
    const ids = [...new Set(sol.map(([i]) => i))].filter(i => !st.boats[i].hero), N = 2 + Math.floor(r() * 3);
    for (const i of ids) { st.boats[i].anchor = N; const s2 = solve(st); if (s2) { sol = s2; break } st.boats[i].anchor = 0 }
  }
  st.solution = sol; return st;
}

// Curva de dificultad: el mundo decide qué reglas hay; el modo desplaza la dificultad y fija ayudas y márgenes.
const WORLD_LEN = 30;
const MECH_AT = { long: 1, rocks: 2, anchor: 3, moveLimit: 4, big: 5, timer: 6, twin: 7, all: 8, finale: 9 };
const MODE_TUNE = { facil: { off: 0, undos: 5, slack: .6, sec: 9 }, medio: { off: 20, undos: 3, slack: .35, sec: 7 }, dificil: { off: 45, undos: 1, slack: .2, sec: 5 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.floor((l - 1) / WORLD_LEN), boss = (l - 1) % WORLD_LEN === WORLD_LEN - 1, d = l + M.off;
  const has = m => w >= MECH_AT[m], own = m => w === MECH_AT[m], all = has('all'), endless = w >= 10;
  // cada regla sale en todos los niveles de su mundo; después, en algunos (y todas juntas en los mundos 9 y 10)
  const often = (m, k) => has(m) && (own(m) || (all && !endless) || l % k === 0 || boss);
  // 7×7 solo en su mundo, en los niveles impares del gran final y en los jefes sin fin (en 7×7 salen pocos tableros difíciles
  // y con dos héroes casi ninguno: allí no hay Pipa)
  const n = own('big') || (w === 9 && l % 2) || (endless && boss) ? 7 : 6, twin = often('twin', 2) && n === 6;
  const target = Math.min(n === 7 ? 12 : 15, 2 + Math.floor(d / 16)) + (boss ? 2 : 0);
  // más barcas cuanto más difícil (los tableros llenos dan rompecabezas más largos); como mucho 17 piezas (claves < 2^53)
  const boats = n === 7 ? 16 : (target <= 4 ? 6 : target <= 6 ? 8 : target <= 9 ? 10 : 11) - (twin ? 2 : 0);
  return { n, boats, long: has('long'), rocks: n === 7 ? 4 : has('rocks') ? (own('rocks') || all ? 2 : 1) : 0, anchor: often('anchor', 3), twin, target,
    moveLimit: has('moveLimit'), timer: has('timer'), undos: Math.max(0, M.undos - Math.floor(w / 4)), slack: M.slack, sec: M.sec, world: w, boss };
}
function makeLevel(l, mode, seed) {
  const p = levelSpec(l, mode), st = generate(p, seed), n = st.solution.length;
  st.spec = p; st.min = n; st.maxMoves = p.moveLimit ? Math.ceil(n * (1 + p.slack)) + 2 : 0; st.seconds = p.timer ? Math.ceil(n * p.sec) + 20 : 0;
  return st;
}
if (typeof module !== 'undefined') module.exports = { rng, grid, free, reach, slide, dragPos, tapTarget, heroes, atExit, won, clone, solve, place, laneOk, pickState, generate, levelSpec, makeLevel, WORLD_LEN, MECH_AT, MODE_TUNE };

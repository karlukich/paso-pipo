// node test.js: todos los niveles muestreados se pueden ganar con las reglas reales (slide) y caben en los límites;
// cada regla de mundo existe de verdad; y la generación es rápida.
const E = require('./engine.js'), W = require('./worlds.js');
let fails = 0, worst = 0, worstAt = '';
const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const levels = [...Array.from({ length: 52 }, (_, i) => 1 + i * 7), ...Array.from({ length: 10 }, (_, i) => 30 * (i + 1)), 301, 330, 360, 450];
const seen = {}; // por mundo: qué reglas aparecen de verdad en los tableros generados
for (const mode of ['facil', 'medio', 'dificil'])
  for (const l of levels) {
    const t = Date.now(), st = E.makeLevel(l, mode, l * 7919), ms = Date.now() - t, w = Math.min(10, st.spec.world);
    if (ms > worst) { worst = ms; worstAt = `${mode} nivel ${l}` }
    // reproducir la solución con slide() (la misma función que usa la interfaz)
    const s = E.clone(st); let ok = !E.won(s);
    for (const [i, p] of st.solution) if (!E.slide(s, i, p)) { ok = false; break }
    chk(ok && E.won(s), `${mode} ${l}: la solución no gana`);
    chk(st.min === st.solution.length && st.min >= 1, `${mode} ${l}: mínimo`);
    chk(!st.maxMoves || st.min <= st.maxMoves, `${mode} ${l}: límite de movimientos`);
    chk(!st.spec.timer || st.seconds > 0, `${mode} ${l}: reloj`);
    chk(st.boats.length <= 17, `${mode} ${l}: demasiadas piezas para las claves`);
    // el mínimo es de verdad mínimo: el BFS desde el principio no encuentra nada más corto
    if (l % 4 === 1) chk(E.solve(E.clone(st)).length === st.min, `${mode} ${l}: mínimo no óptimo`);
    const f = seen[w] = seen[w] || { long: 0, rocks: 0, anchor: 0, twin: 0, n7: 0, moves: 0, timer: 0, all: 0, total: 0 };
    const has = { long: st.boats.some(b => b.len === 3), rocks: st.rocks.length > 0, anchor: st.boats.some(b => b.anchor), twin: st.boats.some(b => b.hero === 2) };
    f.total++; f.n7 += st.n === 7; f.moves += !!st.maxMoves; f.timer += !!st.seconds;
    for (const k in has) f[k] += has[k];
    f.all += has.rocks && has.anchor && has.twin && !!st.maxMoves;
    // cada regla, en su mundo, sale en todos los niveles
    if (w === E.MECH_AT.rocks) chk(has.rocks, `${l}: sin rocas en su mundo`);
    if (w === E.MECH_AT.anchor) chk(has.anchor, `${l}: sin ancla en su mundo`);
    if (w === E.MECH_AT.big) chk(st.n === 7, `${l}: sin bahía grande en su mundo`);
    if (w === E.MECH_AT.twin) chk(has.twin, `${l}: sin Pipa en su mundo`);
    if (w === E.MECH_AT.all) chk(has.rocks && has.anchor && has.twin && st.maxMoves && st.seconds, `${l}: no está todo junto`);
    if (w === E.MECH_AT.finale) chk(st.seconds && st.maxMoves && has.anchor && (st.n === 7 || has.twin), `${l}: gran final incompleto`);
    if (w < E.MECH_AT.moveLimit) chk(!st.maxMoves && !st.seconds, `${l}: límites antes de tiempo`);
  }
// reglas por mundo: ninguna aparece antes de su mundo y todas a partir de él
for (let w = 0; w <= 10; w++) { const f = seen[w];
  chk(!f.long === w < E.MECH_AT.long, `mundo ${w + 1}: gabarras`); chk(!f.rocks === w < E.MECH_AT.rocks, `mundo ${w + 1}: rocas`);
  chk(!f.anchor === w < E.MECH_AT.anchor, `mundo ${w + 1}: anclas`); chk(!f.moves === w < E.MECH_AT.moveLimit, `mundo ${w + 1}: movimientos`);
  chk(!f.timer === w < E.MECH_AT.timer, `mundo ${w + 1}: reloj`); chk(!f.twin === w < E.MECH_AT.twin, `mundo ${w + 1}: Pipa`);
  chk(!f.n7 === (w !== E.MECH_AT.big && w < E.MECH_AT.finale), `mundo ${w + 1}: bahía grande`);
  console.log(`${w < 10 ? `mundo ${w + 1} (${W.WORLD_DATA[w].news})` : 'sin fin'}: ` + Object.entries(f).filter(([k]) => k !== 'total').map(([k, v]) => `${k} ${v}/${f.total}`).join(', ')) }
// ancla: no se mueve hasta hacer los movimientos que marca, y después sí
{ let st = null; for (let l = 91; !st; l++) { const s = E.makeLevel(l, 'facil', l * 7919); if (s.boats.some((b, i) => b.anchor && E.reach(s, i)[0] === E.reach(s, i)[1])) st = s }
  const a = st.boats.findIndex(b => b.anchor), s = E.clone(st), N = st.boats[a].anchor;
  chk(!E.free(s, a) && !E.slide(s, a, s.pos[a] + 1) && !E.slide(s, a, s.pos[a] - 1), 'el ancla sujeta');
  for (let k = 0; k < N; k++) { const i = s.boats.findIndex((b, j) => j !== a && E.free(s, j) && E.reach(s, j)[0] !== E.reach(s, j)[1]), [lo, hi] = E.reach(s, i); E.slide(s, i, s.pos[i] === lo ? hi : lo) }
  chk(E.free(s, a), 'el ancla se suelta tras N movimientos') }
// rocas: una barca no atraviesa una roca
{ const st = { n: 6, row: 2, col: -1, rocks: [[0, 3]], moves: 0, boats: [{ o: 'h', len: 2, line: 2, hero: 1 }, { o: 'h', len: 2, line: 0, hero: 0 }], pos: [0, 0] };
  chk(E.reach(st, 1)[1] === 1 && !E.slide(st, 1, 4), 'la roca para las barcas') }
// dos héroes: no se gana con uno solo
{ const st = { n: 6, row: 2, col: 1, rocks: [], moves: 0, boats: [{ o: 'h', len: 2, line: 2, hero: 1 }, { o: 'v', len: 2, line: 1, hero: 2 }], pos: [4, 0] };
  chk(!E.won(st), 'Pipa también tiene que salir'); chk(E.slide(st, 1, 4) && E.won(st), 'ganan los dos') }
// arrastre y toque: funciones puras que usa la interfaz
{ const st = { n: 6, row: 2, col: -1, rocks: [], moves: 0, boats: [{ o: 'h', len: 2, line: 2, hero: 1 }, { o: 'v', len: 3, line: 4, hero: 0 }], pos: [0, 1] };
  chk(E.dragPos(st, 0, 0, 5) === 2, 'el arrastre se para en la barca'); chk(E.dragPos(st, 0, 0, -3) === 0, 'el arrastre se para en el borde');
  chk(E.tapTarget(st, 0, 2, 3) === 2 && E.tapTarget(st, 0, 2, 5) === -1 && E.tapTarget(st, 1, 5, 4) === 3 && E.tapTarget(st, 1, 0, 4) === 0, 'toque en casilla') }
// el mismo nivel sale igual con la misma semilla (reiniciar, diario, deshacer)
chk(JSON.stringify(E.makeLevel(200, 'medio', 5).pos) === JSON.stringify(E.makeLevel(200, 'medio', 5).pos), 'determinista');
chk(W.WORLD_DATA.length === 11 && W.WORLD_DATA.every(d => d.name && d.intro && d.scene && d.decos.length === 4), 'mundos');
console.log(`fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
chk(worst < 300, 'generación lenta');
process.exit(fails ? 1 : 0);

// node uitest.js: el juego completo (armazón + juego) en un simulador de página: arrastrar, tocar, ganar, deshacer,
// anclas, perder por movimientos y por tiempo, reto diario, medallas y almacenamiento propio.
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('atasco'));
const svg = () => H.$('board').firstChild, st = () => H.GAME.dbg();
// el simulador da al tablero 360×520: el SVG (viewBox n+1) queda centrado en vertical
const pt = (bx, by) => { const s = 360 / (st().n + 1); return { clientX: (bx + .5) * s, clientY: 80 + (by + .5) * s } };
const onBoat = i => ({ closest: sel => sel === '.boat' ? { dataset: { i } } : null }), onWater = { closest: () => null };
const center = i => { const s = st(), b = s.boats[i]; return b.o === 'h' ? [s.pos[i] + .5, b.line + .5] : [b.line + .5, s.pos[i] + .5] };
// arrastrar la barca i hasta la posición p (pointerdown en la barca, pointermove, pointerup)
function dragBoat(i, p) {
  const s = st(), b = s.boats[i], [x, y] = center(i), d = p - s.pos[i], [x2, y2] = b.o === 'h' ? [x + d, y] : [x, y + d];
  svg().dispatch('pointerdown', { target: onBoat(i), pointerId: 1, ...pt(x, y) });
  svg().dispatch('pointermove', { target: onWater, ...pt((x + x2) / 2, (y + y2) / 2) });
  svg().dispatch('pointermove', { target: onWater, ...pt(x2, y2) });
  svg().dispatch('pointerup', { target: onWater, ...pt(x2, y2) });
}
// tocar la barca i (elegirla) y luego la casilla a la que debe ir
function tapBoat(i, p) {
  const s = st(), b = s.boats[i], [x, y] = center(i);
  svg().dispatch('pointerdown', { target: onBoat(i), ...pt(x, y) }); svg().dispatch('pointerup', { target: onBoat(i), ...pt(x, y) });
  const q = p > s.pos[i] ? p + b.len - 1 : p, [cx, cy] = b.o === 'h' ? [q + .5, b.line + .5] : [b.line + .5, q + .5];
  svg().dispatch('pointerdown', { target: onWater, ...pt(cx, cy) }); svg().dispatch('pointerup', { target: onWater, ...pt(cx, cy) });
}
const solveNow = () => H.eval('solve(GAME.dbg())');
function win(level, daily = false, how = dragBoat) {
  H.play(level, daily); const sol = solveNow(); chk(sol, 'sin solución ' + level);
  for (const [i, p] of sol || []) how(i, p);
  return H.ended() && H.endTitle();
}
// ganar en todos los mundos (y en el sin fin), arrastrando
for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301, 350]) { const t = win(l); chk(t && !/Casi|Sin|tiempo/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['atasco.p.Ana.max']) === 351, 'max avanza');
// ganar tocando barca y casilla
{ const t = win(2, false, tapBoat); chk(t && !/Casi|Sin/.test(t), 'ganar tocando: ' + t) }
// soltar a medio camino se redondea a la casilla más cercana; contra un obstáculo, se para
H.play(3); { const s = st(), i = s.boats.findIndex((b, k) => { const [lo, hi] = H.eval(`reach(GAME.dbg(), ${k})`); return hi > s.pos[k] }), [, hi] = H.eval(`reach(GAME.dbg(), ${i})`);
  dragBoat(i, hi + 3); chk(st().pos[i] === hi && st().moves === 1, 'el arrastre se para en el obstáculo') }
// deshacer
H.play(5); { const [i, p] = st().solution[0]; dragBoat(i, p); const before = +H.$('hints').textContent; H.click('bAction');
  chk(+H.$('hints').textContent === before - 1, 'deshacer gasta uno');
  chk(JSON.stringify(st().pos) === JSON.stringify(H.eval('makeLevel(5, "facil", 5 * 7919)').pos) && st().moves === 0, 'deshacer restaura') }
// ganar despacio y con deshacer: 1 estrella (no 0, que el armazón convertiría en 3)
H.play(6); { const s = st(), i = s.boats.findIndex((b, k) => !b.hero && H.eval(`reach(GAME.dbg(), ${k})[0] !== reach(GAME.dbg(), ${k})[1]`)), [lo, hi] = H.eval(`reach(GAME.dbg(), ${i})`);
  for (let k = 0; k < 2 * s.min + 4; k++) dragBoat(i, st().pos[i] === lo ? hi : lo);
  H.click('bAction'); for (const [j, p] of solveNow()) dragBoat(j, p);
  chk(H.ended() && (H.$('endStars').innerHTML.match(/#star"/g) || []).length === 1, 'estrellas tras deshacer: ' + H.$('endStars').innerHTML) }
// ancla (mundo 4): la barca anclada no se mueve al arrastrarla
H.play(92); { const s = st(), a = s.boats.findIndex(b => b.anchor), p0 = s.pos[a]; chk(a >= 0, 'hay ancla');
  const [lo, hi] = [0, s.n - s.boats[a].len]; dragBoat(a, p0 > lo ? lo : hi); chk(st().pos[a] === p0 && st().moves === 0, 'el ancla sujeta la barca') }
// perder por movimientos (mundo 5): mover una barca adelante y atrás
H.play(130); { const s = st(), i = s.boats.findIndex((b, k) => !b.hero && H.eval(`free(GAME.dbg(), ${k}) && reach(GAME.dbg(), ${k})[0] !== reach(GAME.dbg(), ${k})[1]`));
  const [lo, hi] = H.eval(`reach(GAME.dbg(), ${i})`);
  for (let k = 0; k < 200 && !H.ended(); k++) dragBoat(i, st().pos[i] === lo ? hi : lo);
  chk(H.endTitle() === '¡Sin movimientos!', 'perder por movimientos: ' + H.endTitle()) }
// perder por tiempo (mundo 7)
H.play(190); H.tick(2000); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle());
// reto diario y medallas
{ const t = win(10, true); chk(t && !/Casi|Sin/.test(t), 'reto diario: ' + t) }
chk(JSON.parse(H.store['atasco.p.Ana.days']).length === 1, 'racha diaria');
chk(JSON.parse(H.store['atasco.p.Ana.medals']).includes('first'), 'medallas');
chk(JSON.parse(H.store['atasco.p.Ana.stats']).slides > 0, 'estadísticas propias');
chk(Object.keys(H.store).every(k => (k.startsWith('atasco.') || k === 'juegos.current')), 'solo claves atasco.*: ' + Object.keys(H.store).filter(k => !(k.startsWith('atasco.') || k === 'juegos.current')));
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);

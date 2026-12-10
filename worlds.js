// Historia de ¡Paso, Pipo!: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (debe existir en engine.js: MECH_AT), tip = cómo se juega esa regla.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const BOAT = c => `<path d="M-14 -2 H14 L9 8 H-10z" fill="${c}"/><rect x="-6" y="-9" width="10" height="7" rx="2" fill="#fff"/><path d="M-14 -2 H14" stroke="#fff" stroke-width="1.5" opacity=".6"/>`;
const SAIL = c => `<path d="M0 -16 V6" stroke="#6B4430" stroke-width="2"/><path d="M1 -15 L13 4 H1z" fill="#fff"/><path d="M-1 -11 L-10 4 H-1z" fill="${c}"/><path d="M-13 6 H13 L9 12 H-9z" fill="#8B5A2B"/>`;
const BUOY = c => `<path d="M-6 8 L-4 -6 H4 L6 8z" fill="${c}"/><rect x="-5" y="-1" width="10" height="3" fill="#fff"/><circle cy="-9" r="3" fill="#FFD43B"/>`;
const GULL = `<path d="M-10 0 q5 -6 10 0 q5 -6 10 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const FISH = c => `<path d="M-8 0 q8 -8 14 0 q-6 8 -14 0z M6 0 l6 -5 v10z" fill="${c}"/><circle cx="-3" cy="-1" r="1.2" fill="#1B1F3B"/>`;
const ROCK = `<path d="M-12 8 Q-14 -4 -4 -8 Q6 -12 12 -2 Q15 6 10 8z" fill="#8F9AA5"/><path d="M-6 -4 q4 -3 8 -1" stroke="#fff" stroke-width="1.5" fill="none" opacity=".5"/>`;
const ANCHOR = `<g stroke="#495057" stroke-width="2.4" fill="none" stroke-linecap="round"><circle cy="-11" r="3"/><path d="M0 -8 V10 M-6 -3 H6 M-10 3 q2 8 10 7 q8 1 10 -7"/></g>`;
const LIGHT = (b, s = 1) => `<g transform="scale(${s})"><path d="M-7 18 L-4 -12 H4 L7 18z" fill="#fff"/><path d="M-6 8 H6 M-5 -2 H5" stroke="${b}" stroke-width="4"/><rect x="-5" y="-19" width="10" height="7" fill="#FFE066"/><path d="M-7 -19 L0 -26 L7 -19z" fill="${b}"/></g>`;
const sea = (a, b) => `<path d="M0 112 Q50 104 100 112 T200 112 T300 112 T400 112 V160 H0Z" fill="${a}"/><path d="M0 132 Q60 124 120 132 T240 132 T360 132 T480 132 V160 H0Z" fill="${b}"/>`;
const shore = c => `<path d="M0 96 Q60 70 130 92 Q170 104 200 112 H0Z" fill="${c}"/>`;

const WORLD_DATA = [
  { name: 'La Cala Revuelta', c: '#22B8CF', theme: ['#4DABF7', '#FFD43B', '#FF8787'], news: 'lo básico',
    intro: 'Esta noche hubo tormenta y Pipo, un barquito amarillo muy curioso, se soltó de su boya. Ha amanecido lejísimos de casa, en una cala llena de barcas mal amarradas. Cada barca solo se mueve hacia delante o hacia atrás, en su línea. Arrástralas para abrir paso y que Pipo, el barquito amarillo con cara, salga por la flecha de la derecha.',
    tip: 'Si arrastrar cuesta, toca una barca y luego la casilla adonde quieres llevarla.',
    mid: 'Un pescador mira a Pipo y se ríe: «¡Qué lejos estás de Puerto Lucero, pequeñajo! Sigue la costa hacia el norte y verás su faro».',
    outro: 'La cala queda despejada. Pipo saluda a todos y pone rumbo a la desembocadura de un río.',
    scene: () => sea('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #0b3d66)') + shore('#F2D49B') + range(4, i => `<g transform="translate(${170 + i * 60} ${118 + (i % 2) * 8}) scale(1.3)">${BOAT(['#FF8787', '#69DB7C', '#B197FC', '#FFA94D'][i])}</g>`),
    decos: [BOAT('#FF8787'), BUOY('#FF6B6B'), GULL, FISH('#FFA94D')],
    landmark: ['La caseta del barquero', `<rect x="-16" y="-4" width="32" height="20" fill="#FFF3E0"/><path d="M-20 -2 L0 -18 L20 -2z" fill="var(--t3)"/><rect x="-4" y="6" width="8" height="10" fill="#8B5A2B"/><path d="M-22 16 H22" stroke="#8B5A2B" stroke-width="3"/>`] },
  { name: 'El Río de las Gabarras', c: '#37B24D', theme: ['#69DB7C', '#4DABF7', '#8B5A2B'], news: 'gabarras largas',
    intro: 'Río arriba navegan las gabarras: barcazas largas que ocupan tres casillas. Pesan mucho, pero se deslizan igual que las demás, siempre en línea recta.',
    mid: 'Una gabarra cargada de melones le cuenta a Pipo que en el río nadie tiene prisa. «Pero tú sí, ¿verdad? Tu abuela Marina te estará esperando».',
    outro: 'Al final del río, las aguas se vuelven saladas y aparecen rocas por todas partes.',
    tip: 'Las gabarras largas ocupan tres casillas, pero se mueven igual.',
    scene: () => `<path d="M0 90 Q100 70 200 90 T400 86 V160 H0Z" fill="var(--t1)"/><path d="M0 120 Q100 108 200 118 T400 116 V160 H0Z" fill="var(--t2)"/>` + range(5, i => `<g transform="translate(${30 + i * 85} ${84 - (i % 2) * 6})"><path d="M0 0 V-26" stroke="#6B4430" stroke-width="4"/><circle cy="-30" r="14" fill="color-mix(in srgb, var(--t1) 60%, #1b4d1b)"/></g>`) + `<g transform="translate(200 128) scale(1.6)"><path d="M-30 -2 H30 L26 7 H-26z" fill="#8B5A2B"/><circle cx="-14" cy="-6" r="5" fill="#69DB7C"/><circle cx="0" cy="-6" r="5" fill="#69DB7C"/><circle cx="14" cy="-6" r="5" fill="#69DB7C"/></g>`,
    decos: [`<path d="M-18 -2 H18 L14 6 H-14z" fill="#8B5A2B"/>`, FISH('#74C0FC'), `<path d="M0 12 V-6" stroke="#2F9E44" stroke-width="2"/><ellipse cy="-10" rx="3" ry="7" fill="#8B5A2B"/>`, GULL],
    landmark: ['El puente de piedra', `<path d="M-26 14 V-2 H26 V14 H16 a16 14 0 0 0 -32 0z" fill="#ADB5BD"/><path d="M-26 -2 H26" stroke="#868E96" stroke-width="3"/>`] },
  { name: 'La Ría de las Rocas', c: '#748FFC', theme: ['#91A7FF', '#ADB5BD', '#FFFFFF'], news: 'rocas',
    intro: 'En esta ría asoman rocas entre las olas. Las rocas no se mueven nunca: hay que buscar el camino alrededor.',
    mid: 'Un cormorán posado en una roca abre un ojo: «Las rocas llevan aquí más tiempo que nadie. Rodéalas y no te enfades con ellas».',
    outro: 'Pasadas las rocas, se oye el bullicio de un puerto pesquero.',
    tip: 'Las rocas grises no se mueven: rodéalas.',
    scene: () => sea('var(--t1)', 'color-mix(in srgb, var(--t1) 65%, #1c2a5a)') + range(6, i => `<g transform="translate(${30 + i * 68} ${116 + (i % 3) * 8}) scale(${1.6 + (i % 2) * .6})">${ROCK}</g>`),
    decos: [ROCK, GULL, `<path d="M-6 6 q0 -12 6 -14 q6 2 6 14z" fill="#343A40"/><circle cx="2" cy="-5" r="1.2" fill="#fff"/><path d="M6 -6 l6 1 l-6 2z" fill="#FFA94D"/>`, FISH('#B197FC')],
    landmark: ['La roca del cormorán', `<g transform="scale(1.6)">${ROCK}</g><path d="M-4 -12 q0 -10 5 -12 q5 2 5 12z" fill="#343A40"/><path d="M6 -20 l6 1 l-6 2z" fill="#FFA94D"/>`] },
  { name: 'El Puerto de los Pescadores', c: '#F76707', theme: ['#FFA94D', '#4DABF7', '#FFFFFF'], news: 'barcas ancladas',
    intro: 'En el puerto pesquero algunas barcas tienen el ancla echada. No se pueden mover: llevan un ancla con un número que baja con cada movimiento que haces. Al llegar a cero, levan anclas y ya se mueven.',
    mid: 'En la lonja, una pescadera le regala a Pipo una sardina de la suerte. «Vuelve a casa por el canal, que es lo más corto».',
    outro: 'Las barcas salen a faenar y Pipo se cuela detrás de ellas hacia el canal de las esclusas.',
    tip: 'Las barcas con ancla esperan: mueve otras hasta que su número llegue a cero.',
    scene: () => sea('var(--t1)', 'color-mix(in srgb, var(--t2) 70%, #0b3d66)') + `<rect x="0" y="86" width="400" height="12" fill="#8B5A2B"/>` + range(8, i => `<rect x="${12 + i * 52}" y="86" width="6" height="30" fill="#6B4430"/>`) + range(3, i => `<g transform="translate(${80 + i * 120} 124) scale(1.4)">${BOAT(['#FF6B6B', '#4C8DFF', '#51CF66'][i])}</g>`),
    decos: [ANCHOR, FISH('#ADB5BD'), BOAT('#4C8DFF'), GULL],
    landmark: ['La lonja', `<rect x="-20" y="-4" width="40" height="20" fill="#fff"/><path d="M-24 -4 L0 -18 L24 -4z" fill="var(--t1)"/>${range(3, i => `<rect x="${-14 + i * 11}" y="2" width="6" height="14" fill="var(--t2)"/>`)}`] },
  { name: 'El Canal de las Esclusas', c: '#0CA678', theme: ['#38D9A9', '#868E96', '#FFE066'], news: 'movimientos contados',
    intro: 'El guarda de las esclusas apunta cada movimiento en su libreta. Aquí los movimientos están contados (el número de arriba). Mover una barca cuenta uno, da igual lo lejos que vaya. Si se acaban antes de que Pipo salga, se repite el nivel.',
    mid: 'El guarda se ajusta las gafas: «Muy bien, muy bien. Pocas barcas pasan con tan pocos movimientos».',
    outro: 'Se abre la última compuerta y Pipo sale a una bahía enorme.',
    tip: 'Movimientos contados: el número de arriba dice cuántos te quedan. Deshacer te devuelve el movimiento.',
    scene: () => `<rect x="0" y="70" width="400" height="90" fill="#ADB5BD"/><rect x="0" y="96" width="400" height="64" fill="var(--t1)"/>` + range(3, i => `<g transform="translate(${70 + i * 130} 70)"><rect x="-6" y="0" width="12" height="60" fill="#6B4430"/><rect x="-10" y="-8" width="20" height="10" fill="var(--t3)"/></g>`) + `<g transform="translate(200 120) scale(1.4)">${BOAT('#FFD43B')}</g>`,
    decos: [`<rect x="-8" y="-10" width="16" height="20" rx="2" fill="#fff"/><path d="M-4 -4 H4 M-4 0 H4 M-4 4 H2" stroke="#868E96" stroke-width="1.5"/>`, BUOY('#FFD43B'), FISH('#38D9A9'), GULL],
    landmark: ['La esclusa', `<rect x="-22" y="-8" width="44" height="26" fill="#ADB5BD"/><rect x="-16" y="0" width="32" height="18" fill="var(--t1)"/><rect x="-3" y="-14" width="6" height="32" fill="#6B4430"/>`] },
  { name: 'La Bahía Grande', c: '#1971C2', theme: ['#339AF0', '#FFD8A8', '#FFFFFF'], news: 'bahía grande',
    intro: 'La bahía es tan grande que el tablero crece: siete casillas por lado. Hay más barcas, más rocas y más sitio para pensar.',
    mid: 'Desde lo alto de una ola, Pipo ve a lo lejos un destello. ¿Será el faro de Puerto Lucero?',
    outro: 'Pipo cruza la bahía, pero la marea empieza a bajar. ¡Hay que darse prisa!',
    tip: 'La bahía es más grande: siete casillas por lado.',
    scene: () => sea('var(--t1)', 'color-mix(in srgb, var(--t1) 65%, #0b2a55)') + shore('var(--t2)') + `<g transform="translate(360 80)">${LIGHT('#FF6B6B', .9)}</g>` + range(5, i => `<g transform="translate(${150 + i * 45} ${128 + (i % 2) * 10})">${SAIL(['#FF8787', '#FFD43B', '#69DB7C', '#B197FC', '#4DABF7'][i])}</g>`),
    decos: [SAIL('#FF8787'), BUOY('#4DABF7'), GULL, FISH('#FFD8A8')],
    landmark: ['El gran muelle', `<rect x="-24" y="2" width="48" height="8" fill="#8B5A2B"/>${range(5, i => `<rect x="${-22 + i * 10}" y="10" width="4" height="10" fill="#6B4430"/>`)}<g transform="translate(14 -6) scale(.7)">${SAIL('#FF8787')}</g>`] },
  { name: 'La Marea Baja', c: '#E8590C', theme: ['#FFC078', '#4DABF7', '#E8590C'], news: 'reloj',
    intro: 'La marea se va y deja la arena al aire. Cada nivel tiene una cuenta atrás: saca a Pipo antes de que el agua se vaya del todo.',
    mid: 'Un cangrejo saluda con la pinza: «Corre, corre, que el mar no espera. ¡Yo me quedo aquí, que me encanta la arena!».',
    outro: 'Justo a tiempo. En una isla cercana, alguien llama a Pipo desde lejos…',
    tip: 'Hay cuenta atrás: saca a Pipo antes de que llegue a cero.',
    scene: () => `<rect x="0" y="96" width="400" height="64" fill="var(--t1)"/><path d="M0 120 Q100 112 200 122 T400 118 V160 H0Z" fill="var(--t2)"/><circle cx="320" cy="44" r="24" fill="#FFE066"/>` + range(6, i => `<circle cx="${30 + i * 60}" cy="${104 + (i % 2) * 6}" r="3" fill="#fff" opacity=".7"/>`),
    decos: [`<ellipse rx="9" ry="6" fill="var(--t3)"/><path d="M-9 -2 l-6 -6 M9 -2 l6 -6" stroke="var(--t3)" stroke-width="3" stroke-linecap="round"/><circle cx="-3" cy="-6" r="1.5" fill="#1B1F3B"/><circle cx="3" cy="-6" r="1.5" fill="#1B1F3B"/>`, `<path d="M-10 6 q10 -18 20 0z" fill="#fff" opacity=".8"/>`, GULL, `<path d="M0 -10 L3 -3 L10 -3 L4 2 L6 9 L0 5 L-6 9 L-4 2 L-10 -3 L-3 -3z" fill="#FF922B"/>`],
    landmark: ['El reloj de arena', `<path d="M-12 -20 H12 L2 0 L12 20 H-12 L-2 0z" fill="#fff" stroke="#8B5A2B" stroke-width="3"/><path d="M-6 14 H6 L0 6z" fill="var(--t1)"/>`] },
  { name: 'Las Islas Gemelas', c: '#D6336C', theme: ['#F783AC', '#4DABF7', '#FFFFFF'], news: 'dos barquitos',
    intro: 'En las Islas Gemelas, Pipo encuentra a Pipa, una barquita rosa que también se perdió en la tormenta. Pipo sale por la derecha y Pipa por abajo: el nivel se gana cuando los dos están en su salida a la vez.',
    mid: 'Pipa le cuenta a Pipo que vive al lado del faro. «¡Somos vecinos y no nos conocíamos!».',
    outro: 'Juntos, los dos barquitos se adentran en un estrecho cubierto de niebla.',
    tip: 'Pipo sale por la derecha y Pipa por abajo: los dos a la vez.',
    scene: () => sea('var(--t2)', 'color-mix(in srgb, var(--t2) 65%, #0b2a55)') + `<path d="M40 112 Q90 60 140 112z M260 112 Q310 60 360 112z" fill="#F2D49B"/>` + `<g transform="translate(90 80)"><path d="M0 30 V0" stroke="#8B5A2B" stroke-width="4"/><path d="M0 0 q-14 -2 -18 8 M0 0 q14 -2 18 8 M0 0 q-4 -12 -14 -12 M0 0 q4 -12 14 -12" stroke="#2F9E44" stroke-width="4" fill="none"/></g><g transform="translate(310 80)"><path d="M0 30 V0" stroke="#8B5A2B" stroke-width="4"/><path d="M0 0 q-14 -2 -18 8 M0 0 q14 -2 18 8 M0 0 q-4 -12 -14 -12 M0 0 q4 -12 14 -12" stroke="#2F9E44" stroke-width="4" fill="none"/></g>`,
    decos: [BOAT('#F783AC'), BOAT('#FFD43B'), GULL, `<path d="M0 -8 C4 -14 12 -10 0 2 C-12 -10 -4 -14 0 -8z" fill="#F783AC"/>`],
    landmark: ['Las dos palmeras', `<path d="M-30 18 Q0 0 30 18z" fill="#F2D49B"/>${[-10, 10].map(x => `<g transform="translate(${x} 10)"><path d="M0 0 V-22" stroke="#8B5A2B" stroke-width="3"/><path d="M0 -22 q-10 -2 -13 6 M0 -22 q10 -2 13 6" stroke="#2F9E44" stroke-width="3" fill="none"/></g>`).join('')}`] },
  { name: 'El Estrecho de la Niebla', c: '#5F3DC4', theme: ['#9775FA', '#CED4DA', '#FFFFFF'], news: 'todo junto',
    intro: 'En el estrecho hay tanta niebla que se juntan todas las sorpresas: gabarras, rocas, anclas, dos barquitos, movimientos contados y reloj.',
    mid: 'Entre la niebla suena una sirena lejana: ¡tuuu, tuuu! Pipa da un brinco: «¡Es la sirena del faro de casa!».',
    outro: 'La niebla se levanta y, por fin, aparece el faro de Puerto Lucero brillando en la punta.',
    tip: 'Aquí se junta todo lo aprendido. ¡Con calma!',
    scene: () => sea('var(--t1)', 'color-mix(in srgb, var(--t1) 60%, #20124d)') + `<path d="M0 100 Q30 40 70 100z M330 100 Q370 40 400 100z" fill="#495057"/>` + range(6, i => `<ellipse cx="${(i * 83) % 400}" cy="${60 + (i % 3) * 18}" rx="${60 + (i % 2) * 30}" ry="14" fill="#fff" opacity=".55"/>`),
    decos: [`<ellipse rx="16" ry="6" fill="#fff" opacity=".7"/>`, ANCHOR, ROCK, BUOY('#9775FA')],
    landmark: ['El faro viejo', `${LIGHT('#868E96', 1)}`] },
  { name: 'Puerto Lucero', c: '#F59F00', theme: ['#FFD43B', '#4DABF7', '#FF6B6B'], news: 'el gran final',
    intro: '¡Puerto Lucero! Pero hoy es día de fiesta y el puerto está a rebosar de barcas engalanadas. Unos niveles en la bahía grande y otros con Pipa, todos con anclas, reloj y movimientos contados. ¡El último esfuerzo!',
    mid: 'Desde el muelle, la abuela Marina agita un pañuelo. Pipo y Pipa tocan la bocina de alegría.',
    outro: 'Pipo entra en su amarre y la abuela Marina lo abraza con su cabo más suave. Pipa amarra justo al lado. Esa noche, el faro brilla más que nunca. ¡Fin de la historia!',
    scene: () => sea('var(--t2)', 'color-mix(in srgb, var(--t2) 65%, #0b2a55)') + shore('#F2D49B') + `<g transform="translate(60 60)">${LIGHT('#FF6B6B', 1.4)}</g>` + range(10, i => `<rect x="${120 + i * 26}" y="${30 + (i % 3) * 8}" width="8" height="10" fill="${['#FF6B6B', '#FFD43B', '#51CF66', '#4C8DFF'][i % 4]}" transform="rotate(${(i % 2 ? 1 : -1) * 15} ${124 + i * 26} ${35 + (i % 3) * 8})"/>`) + `<path d="M120 30 Q250 50 380 30" stroke="#495057" fill="none"/>`,
    decos: [`<path d="M-10 -10 H10 L0 8z" fill="var(--t3)"/>`, BOAT('#FFD43B'), BUOY('#FF6B6B'), GULL],
    landmark: ['El faro de casa', `${LIGHT('#FF6B6B', 1.1)}<path d="M-26 -22 l-10 -4 M26 -22 l10 -4" stroke="#FFE066" stroke-width="3" stroke-linecap="round"/>`] },
  { name: 'Mares sin Fin', c: '#1098AD', theme: ['#3BC9DB', '#364FC7', '#FFF3BF'],
    intro: 'Pipo y Pipa ya están en casa… pero les han cogido el gusto a las aventuras. Mares sin fin, con todas las reglas mezcladas.',
    scene: () => range(24, i => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 90 + 6}" r="${1.5 + i % 3}" fill="#fff" opacity=".8"/>`) + sea('var(--t1)', 'var(--t2)'),
    decos: [BOAT('#FFD43B'), BOAT('#F783AC'), BUOY('#FF6B6B'), FISH('#FFA94D')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Pipo: la mascota, un barquito amarillo con cara (misma estructura que usan las animaciones del armazón)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g><path d="M-6 -24 V-8" stroke="#6B4430" stroke-width="2.5"/><path d="M-5 -23 L8 -12 H-5z" fill="#FF6B6B"/>` +
  `<path d="M-22 -8 H22 Q20 8 10 12 H-12 Q-20 8 -22 -8z" fill="#FFD43B" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` +
  `<circle cx="-6" cy="0" r="2.8" fill="#1B1F3B"/><circle cx="6" cy="0" r="2.8" fill="#1B1F3B"/><path d="M-4 5 q4 4 8 0" stroke="#1B1F3B" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
  `<circle cx="-12" cy="4" r="2.6" fill="#FF8FAB" opacity=".7"/><circle cx="12" cy="4" r="2.6" fill="#FF8FAB" opacity=".7"/></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };

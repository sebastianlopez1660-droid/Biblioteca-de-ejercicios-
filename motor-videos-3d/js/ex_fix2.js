// Correcciones de técnica (29 dic 2026): 13 ejercicios con piezas que se atravesaban o manos fuera del implemento.
import { EXERCISES } from './exercises.js';
import { plankKey, handsFloor } from './ts_common.js';
const D = Math.PI / 180;
const mx = (v) => [-v[0], v[1], v[2]];
const fix = (c, o, freeO, cfgO) => { const d = EXERCISES[c]; EXERCISES[c] = { ...d, ...o, cfg: { ...d.cfg, ...cfgO, free: d.cfg.free ? { ...structuredClone(d.cfg.free), _norm: false, _fixed: false, _thumb: undefined, _probe: false, ...freeO } : undefined } }; };

// Plancha con los dedos del pie apoyados: el pie gira sobre los metatarsos y los dedos quedan planos
function plank(th, { w = 0.10, y0 = 0.008, zM = -0.77 } = {}) {
  const fp = 82 - th, a = fp * D, my = y0 + 0.019;
  const ankleY = my + 0.062 * Math.cos(a) + 0.15 * Math.sin(a), zA = zM + 0.062 * Math.sin(a) - 0.15 * Math.cos(a);
  const k = plankKey(th, { ankleY, zA });
  k.L = [w, ankleY, zA, fp, 6, fp]; k.R = [-w, ankleY, zA, fp, -6, fp];
  return { k, o: { ankleY, zA } };
}
const TOP = 15.6;
{ const top = plank(TOP), bot = plank(3), H = handsFloor(TOP, { ...top.o, handW: 0.06, handY: 0.040 });
  const h = { ...H, eL: [0.75, 0.25, -1], eR: [-0.75, 0.25, -1], pL: [0, -1, 0, -0.6, 0, 0.8], pR: [0, -1, 0, 0.6, 0, 0.8] };
  fix('TS-PEC-013', {}, { keys: [{ u: 0, ...top.k, ...h }, { u: 1, ...bot.k, ...h }] }); }
{ const p = plank(TOP, { w: 0.18 }), H = handsFloor(TOP, { ...p.o, handY: 0.040 }), old = EXERCISES['CO-AEX-003'].cfg.free.keys[1];
  const t = TOP * D, SY = p.k.P[1] + 0.48 * Math.sin(t), SZ = p.k.P[2] + 0.48 * Math.cos(t);
  fix('CO-AEX-003', {}, { keys: [{ u: 0, ...p.k, ...H }, { u: 1, ...p.k, ...H, rot: [90 - TOP, 0, -2], hL: [-0.16, SY - 0.05, SZ + 0.06], eL: old.eL, pL: old.pL }] }); }
{ const p = plank(TOP, { w: 0.12 }), H = handsFloor(TOP, { ...p.o, handY: 0.040 });
  fix('CO-CDI-010', {}, { keys: [{ u: 0, ...p.k, ...H }, { u: 1, ...p.k, ...H, rot: [90 - TOP, 0, -6], sp: [4, -10, 0], L: [-0.10, 0.26, -0.14, 30, -30, 0], kL: [-1, -0.6, 0.3] }] }); }
// Pies elevados: dedos sobre el cajón y codos por encima del suelo, antebrazos casi verticales
{ const top = plank(-3.9, { y0: 0.45, zM: -0.80 }), bot = plank(-16, { y0: 0.45, zM: -0.80 });
  const z = top.k.P[2] + 0.48 - 0.10, h = { hL: [0.31, 0.035, z], hR: [-0.31, 0.035, z], eL: [0.8, 0.35, -0.8], eR: [-0.8, 0.35, -0.8], pL: [0, -1, 0, 0.05, 0, 1], pR: [0, -1, 0, -0.05, 0, 1] };
  fix('TS-EMP-003', {}, { keys: [{ u: 0, ...top.k, ...h }, { u: 1, ...bot.k, ...h }] }); }

// Clamshell: brazo de abajo estirado sobre la colchoneta, bajo la cabeza
fix('TI-PRE-003', {}, { armFix: true, bend: 6 }, { hands: ['open', 'open'], items: [{ kind: 'mat', z: 0.0, x: 0.0, l: 2.2, ry: Math.PI / 2 }] });

// Remo invertido: la barra pasa por las manos y el pecho llega hasta ella
{ const B = [0.34, 0.894, 0.097];
  const inv = (phi, u, e) => { const t = phi * D; return { u, P: [0, 0.091 + 0.87 * Math.sin(t), 1 - 0.87 * Math.cos(t)], rot: [phi - 90, 0, 0], nk: [-4, 0], L: [0.10, 0.091, 1.0, -20, 6], R: [-0.10, 0.091, 1.0, -20, -6], kL: [0, 1, 0], kR: [0, 1, 0],
    hL: B, hR: mx(B), eL: e, eR: mx(e), pL: [0, 0, 1, 1, 0, 0], pR: [0, 0, 1, -1, 0, 0] }; };
  const d = EXERCISES['TS-TRA-009'];
  fix('TS-TRA-009', { views: { ...d.views, side: { az: -72, el: 7 } } }, { keys: [inv(14, 0, [0.7, -1, 0.3]), inv(35, 1, [0.7, -1, 0.3])], noReach: true }, { items: [{ kind: 'pullupBar', h: B[1], w: 0.75, z: B[2] }] }); }

// Tríceps en polea: poste más lejos, barra corta y brazos algo adelantados; el cable queda delante del cuerpo
{ const f = EXERCISES['TS-TRI-001'].cfg.free, up = (k) => { const o = structuredClone(k); for (const s of ['L', 'R']) o['a' + s] = [20, 6, Math.min(88, k['a' + s][2])]; return o; };
  fix('TS-TRI-001', {}, { barOpts: { short: 0.27 }, keys: f.keys.map(up), rods: [{ from: [0, 2.10, 0.66], to: 'bar', r: 0.006, color: 0xb9bec4 }] }, { items: [{ kind: 'post', h: 2.18, z: 0.70 }] }); }

// Pájaros: brazos casi estirados, la mancuerna describe un arco amplio
{ const base = EXERCISES['TS-DEL-003'].cfg.free.keys[0];
  const N = 6, keys = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, a = (4 + 82 * u) * D, r = 0.635, c = Math.cos(a), s = Math.sin(a);
    return { ...base, u, ease: 'lin', armDir: [r * s, -r * c, 0.02 * u], eL: [c, s, -0.35], eR: [-c, s, -0.35], pL: [-c, -s, 0, 0, 0, 1], pR: [c, -s, 0, 0, 0, 1] }; });
  for (const k of keys) { delete k.hL; delete k.hR; }
  fix('TS-DEL-003', {}, { keys, gripFix: true, noReach: true }); }

// Giro ruso: el balón pasa por encima de los muslos y las palmas lo sujetan por los lados
{ const N = 8, keys = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, sd = 1 - 2 * u, q = sd * Math.PI / 2, a = sd * 40 * D, s = Math.sin(a), c = Math.cos(a);
    const b = [0.29 * Math.sin(q), 0.425 + 0.08 * Math.cos(q), 0.10], W = 0.122, K = 0.075;
    const w = (sx) => [b[0] + sx * W * c - K * s, b[1] + 0.01, b[2] - sx * W * s - K * c];
    return { u, ease: 'lin', P: [0, 0.13, -0.10], rot: [-36, 0, 0], sp: [6, sd * 40, 0], nk: [12, sd * 10], L: [0.13, 0.08, 0.52, 0, 8], R: [-0.13, 0.08, 0.52, 0, -8], kL: [0.2, 1, 0.3], kR: [-0.2, 1, 0.3],
      bp: b, hL: w(1), hR: w(-1), eL: [0.7, -1 + 0.8 * Math.max(0, -sd), 0.2], eR: [-0.7, -1 + 0.8 * Math.max(0, sd), 0.2], pL: [-c, 0, s, s, -0.1, c], pR: [c, 0, -s, s, -0.1, c] }; });
  fix('CO-ROT-001', {}, { keys }); }

// Kettlebell a dos manos: brazos por delante del tronco, sin atravesarlo
fix('TI-PMU-009', {}, {}, { holdFwd: 0.17, holdSlack: 0.022 });
fix('TI-BIS-004', { frame: { tz: 0.12, dist: 4.7, distLow: 4.7, tyLow: 0.86 } }, {}, { swingRest: 26, swingBack: -25, holdSlack: 0.02 });

// Patada con mancuerna: la mancuerna va atravesada en el pliegue de la rodilla
fix('TI-PAT-003', { frame: { dist: 4.9, ty: 0.60, tz: 0.05, distLow: 4.8, tyLow: 0.62 } }, { dbFold: true, kneeT: 96 });

// Elevación de piernas: espalda y cabeza apoyadas todo el tiempo y encuadre que no tapa el título
{ const d = EXERCISES['CO-FLE-008'], [a] = d.cfg.free.keys, arms = { aL: [-3, 14, 4], aR: [-3, 14, 4] };
  fix('CO-FLE-008', { frame: { dist: 5.0, ty: 0.50, tz: 0.0, distLow: 5.0, tyLow: 0.50 } }, { keys: [{ ...a, ...arms }, { ...a, ...arms, u: 1, lL: [88, 4, 30, 0], lR: [88, 4, 30, 0] }] }); }

// Planchas, flexiones y apoyos de rodilla (29 dic 2026, segunda tanda): dedos del pie planos sobre la superficie en vez de atravesarla
for (const c of ['TS-EMP-001', 'TS-EMP-004', 'TS-PEC-007', 'TS-ESC-001', 'TS-ESC-005', 'TS-ESC-009', 'TS-ESC-010', 'TS-ESC-012', 'TS-PRV-003', 'TS-PRV-008',
  'CO-AEX-001', 'CO-AEX-002', 'CO-AEX-006', 'CO-AEX-007', 'CO-AEX-008', 'CO-AEX-009', 'CO-AEX-010', 'CO-ARO-006', 'CO-CFU-004', 'CO-CFU-006', 'CO-CDI-001', 'CO-CDI-002',
  'CO-CDI-004', 'CO-CDI-007', 'CO-CDI-009', 'CO-CES-001', 'CO-CES-007', 'CO-CES-010', 'MO-ESC-007', 'MO-ESC-010', 'MO-DIN-008', 'MO-DIN-010', 'PR-PUB-002', 'PR-MRO-009',
  'PR-LUM-014', 'PR-EST-005', 'PR-EST-006', 'TI-MOV-008', 'MO-TOB-002', 'MO-TOB-003', 'MO-CAD-006']) fix(c, {}, { toeFix: 0.008 });
for (const c of ['TS-HOR-004', 'TS-HOR-010']) fix(c, {}, { toeFix: 0 });
// Pierna elevada estirada (antes se doblaba la rodilla)
for (const c of ['CO-AEX-002', 'CO-CES-010']) { const k = EXERCISES[c].cfg.free.keys[1]; k.L = [0.10, 0.46, -1.02, 80, 6]; k.kL = [0, -1, 0.2]; }
// Rodilla trasera sobre la colchoneta, no dentro
for (const k of EXERCISES['MO-DIN-010'].cfg.free.keys) k.P = [k.P[0], k.P[1] + 0.035, k.P[2]];
// Cabeza en línea con la columna (cuello neutro) con el tronco inclinado o en cuadrupedia. Criterio de Sebastian, 29 dic 2026
const neutral = (c, n = -3) => fix(c, {}, { keys: structuredClone(EXERCISES[c].cfg.free.keys).map((k) => ({ ...k, nk: [n, (k.nk || [0, 0])[1]] })) });
for (const c of ['TS-TRA-006', 'TS-ESP-001', 'TS-TRA-005', 'CO-ARO-005']) neutral(c);
fix('TI-PMU-001', {}, {}, { neckK: 0.12 });
// Mismo criterio en las planchas, osos y burpees de la tanda anterior
for (const c of ['CO-CFU-006', 'MO-ESC-010', 'CO-CDI-002', 'CO-CDI-007', 'CO-CDI-009', 'MO-DIN-008', 'MO-DIN-010'])
  for (const k of EXERCISES[c].cfg.free.keys) if (k.nk && k.nk[0] < -4) k.nk = [-4, k.nk[1] ?? 0];
// Remo a una mano: espalda casi paralela al suelo y mano de apoyo sobre el banco
for (const c of ['TS-TRA-006', 'TS-ESP-001']) for (const k of EXERCISES[c].cfg.free.keys) { k.rot = [k.u ? 82 : 83, k.rot[1], 0]; k.hL = [0.20, 0.462, 0.40]; k.P = [0.02, 0.865, -0.16]; k.L = [0.20, 0.515, -0.80, 150, 0]; k.hR = [k.hR[0], k.u ? 0.77 : 0.335, k.hR[2]]; }
// Bird dog: rodillas y manos sobre la colchoneta y empeines apoyados
for (const k of EXERCISES['CO-ARO-005'].cfg.free.keys) { k.P = [0, 0.512, -0.05]; k.rot = [84, 0, 0]; k.lR = [84, 86, 78, 0]; if (!k.u) k.lL = [84, 86, 78, 0]; else { k.lL = [-4, 4, 40, 0]; k.hR = [-0.20, 0.60, 1.08]; } }
// Escaladores: la rodilla va hacia el pecho por delante de la cadera, con el pie en el aire
{ const K = EXERCISES['CO-CDI-001'].cfg.free.keys, b = K[K.length - 1]; b.L = [0.12, 0.23, 0.0, 40, 6]; b.kL = [0.1, 0.2, 1];
  K.splice(K.length - 1, 0, { ...structuredClone(b), u: 0.5, L: [0.12, 0.28, -0.34, 50, 6], kL: [0.1, -0.25, 1] }); }
// Arrastre de kettlebell: la pesa se apoya en la colchoneta y no se hunde
for (const k of EXERCISES['CO-CFU-004'].cfg.free.keys) k.hL = [k.hL[0], 0.293, k.hL[2]];
// Cabeza en línea con la columna: remos, elevaciones posteriores, pesos muertos, bisagras, nórdicos, patada en máquina y rueda abdominal (29 dic 2026)
for (const c of ['TS-HOR-013', 'TS-ESP-005', 'TS-ESP-006', 'TS-ESP-010', 'TS-DEL-003', 'TS-DEL-009', 'TS-DEL-012', 'TS-MRO-004', 'TS-TPZ-009', 'TS-MRO-013', 'CO-AEX-004']) neutral(c);
for (const c of ['TI-PMU-002', 'TI-PMU-003', 'TI-PMU-004', 'TI-PMU-005', 'TI-PMU-006', 'TI-PMU-007', 'TI-PMU-008', 'TI-PMU-009', 'TI-PMU-010', 'TI-BIL-003', 'TI-BIL-010', 'TI-UNI-003', 'TI-EST-003', 'PR-LUM-013', 'PR-LUM-015', 'PR-ISQ-004', 'PR-PUB-010', 'CO-AFL-008', 'TI-BIS-001', 'TI-BIS-002', 'TI-BIS-003', 'TI-BIS-004', 'TI-BIS-005', 'TI-BIS-007', 'TI-BIS-008', 'TI-BIS-009', 'TI-BIS-010', 'TS-ESP-007', 'PR-LUM-008', 'CO-EXT-003', 'CO-EXT-005', 'CO-AFL-002', 'CO-AFL-003', 'CO-CFU-010']) fix(c, {}, {}, { neckK: 0.12 });
for (const c of ['TI-CFE-003', 'TI-CFE-004', 'TI-CFE-009', 'TI-PRE-007', 'PR-ISQ-001', 'PR-ISQ-002']) fix(c, {}, { flatNeck: true });
fix('TI-PAT-001', {}, { neckK: -0.1 });
{ const F = EXERCISES['TS-MRO-004'].cfg.free; F.repKeys = F.repKeys.map((K) => structuredClone(K).map((k) => ({ ...k, nk: [-3, (k.nk || [0, 0])[1]] }))); }
// Swing de Core: misma corrección de brazos que TI-BIS-004
fix('CO-CFU-010', { frame: { ...EXERCISES['TI-BIS-004'].frame } }, {}, { swingRest: 26, swingBack: -25, holdSlack: 0.02 });
// Oruga: piernas casi estiradas durante todo el recorrido, sin pasar por la posición de rodillas
{ const K = EXERCISES['MO-DIN-008'].cfg.free.keys, a = K[0], b = K[K.length - 1], mid = (x, y, t) => x.map((v, i) => v + ((y[i] ?? 0) - v) * t);
  a.P = [0, 0.945, -0.14]; a.rot = [131, 0, 0]; a.hL[2] = a.hR[2] = 0.36;
  const L0 = [...a.L], L1 = [...b.L]; while (L0.length < 5) L0.push(0);
  const m = (u, P, rx, hz, t) => ({ ...structuredClone(a), u, P, rot: [rx, 0, 0], sp: mid(a.sp, b.sp || [0, 0, 0], u), nk: [-4, 0], L: [mid(L0, L1, t)[0], ...mid(L0, L1, t).slice(1, 5)], R: [-mid(L0, L1, t)[0], ...mid(L0, L1, t).slice(1, 4), -mid(L0, L1, t)[4]], hL: [0.165, 0.035, hz], hR: [-0.165, 0.035, hz] });
  K.splice(1, 0, m(0.35, [0, 0.94, 0.17], 127, 0.62, 0.35), m(0.65, [0, 0.80, 0.50], 111, 0.98, 0.7), m(0.84, [0, 0.64, 0.68], 94, 1.14, 0.9)); }

// Movilidad y rehabilitación (29 dic 2026): rodillas, manos y empeines apoyados en la colchoneta, sin flotar ni atravesarla
{ const KY = 0.072, AY = 0.045, LT = 0.44, LS = 0.429;
  const hipY = (z, kx, kz) => KY + Math.sqrt(LT * LT - (kx - 0.09) ** 2 - (z - kz) ** 2);
  // clave en cuadrupedia: la rodilla queda fija en (±kx, kz) y la altura de la cadera sale de la longitud del muslo
  const quad = (k, { z = k.P[2], kx = 0.09, kz = -0.05, ax = kx, rot = [k.rot[0] - 6, k.rot[1], k.rot[2]], yaw = 0 } = {}) => {
    const { lL, lR, ...r } = k;
    return { ...r, P: [0, hipY(z, kx, kz), z], rot, nk: k.nk,
      L: [ax, AY, kz - LS, 168, yaw], R: [-ax, AY, kz - LS, 168, -yaw], kL: [(kx - 0.09) * 4, -1, 0.6], kR: [-(kx - 0.09) * 4, -1, 0.6] }; };
  const keysOf = (c) => structuredClone(EXERCISES[c].cfg.free.keys);
  const kfMid = (a, b) => { const o = { u: 0.5, ease: 'lin' }; for (const k of Object.keys(b)) if (Array.isArray(b[k])) o[k] = b[k].map((v, j) => (v + ((a[k] ?? b[k])[j] ?? v)) / 2); return o; };
  // recorrido largo: claves intermedias para que la rodilla no se mueva
  const path = (a, b, o, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, f = u * u * (3 - 2 * u), m = (x, y) => x.map((v, j) => v + ((y[j] ?? v) - v) * f), q = {};
    for (const k of Object.keys(a)) q[k] = Array.isArray(a[k]) ? m(a[k], b[k] ?? a[k]) : a[k];
    return { ...quad(q, { ...o, z: q.P[2], rot: q.rot }), u, ease: 'lin' }; });
  // Bird dog y elevación de brazo o de pierna
  for (const c of ['CO-AFL-007', 'PR-LUM-002', 'PR-EST-012', 'CO-CES-009']) fix(c, {}, { keys: keysOf('CO-ARO-005') });
  // Cuadrupedia con las rodillas quietas
  const RX = { 'TS-ESC-007': [79, 88], 'MO-ESC-001': [79, 88], 'MO-COL-002': [95, 65], 'PR-LUM-006': [95, 65], 'MO-COL-005': [95, 80, 64] };
  for (const c of ['TS-ESC-007', 'TS-ESC-011', 'MO-ESC-001', 'PR-LUM-007', 'MO-COL-002', 'MO-COL-005', 'PR-LUM-006']) fix(c, {}, { keys: keysOf(c).map((k, i) => quad(k, { z: -0.05, rot: [RX[c]?.[i] ?? 84, 0, k.rot[2]] })) });
  for (const c of ['TS-MHO-005', 'MO-COL-001', 'MO-HOM-009']) fix(c, {}, { keys: keysOf(c).map((k) => quad(k.u ? { ...k, hL: [-0.40, 0.05, 0.36], pL: [0, -1, 0, -1, 0, 0.3] } : { ...k, sp: [0, 0, 0] }, { rot: k.u ? [103, -6, 0] : [84, 0, 0] })) });
  for (const c of ['TS-MHO-005', 'MO-COL-001', 'MO-HOM-009']) { const K = EXERCISES[c].cfg.free.keys, m = kfMid(K[0], K[1]); m.hL = [-0.02, 0.14, 0.40]; m.pL = [0, -1, 0, -0.5, 0, 0.8]; K.splice(1, 0, m); }
  // Balanceos sobre las muñecas
  for (const c of ['MO-MUN-005', 'MO-MUN-009', 'MO-MUN-010']) { const [a, b] = keysOf(c), hy = a.hL[1], hz = c === 'MO-MUN-010' ? 0.50 : 0.46;
    for (const k of [a, b]) { k.hL = [0.17, hy, hz]; k.hR = [-0.17, hy, hz]; k.nk = [-3, 0]; }
    fix(c, {}, { keys: path({ ...a, P: [0, 0, -0.07], rot: [c === 'MO-MUN-009' ? 81 : 84, 0, 0] }, { ...b, P: [0, 0, 0.07], rot: [c === 'MO-MUN-009' ? 81 : 83, 0, 0] }) }); }
  // Cadera a los talones y postura del niño
  for (const [c, z, rx, sp, hz] of [['MO-ROD-002', -0.34, 74, 6, 0.44], ['MO-COL-007', -0.42, 82, 14, 0.48], ['MO-HOM-004', -0.42, 84, 4, 0.50]]) { const [a, b] = keysOf(c);
    for (const k of [a, b]) { k.hL = [0.17, 0.035, hz]; k.hR = [-0.17, 0.035, hz]; }
    fix(c, {}, { keys: path({ ...a, P: [0, 0, -0.05], rot: [84, 0, 0], sp: [0, 0, 0], nk: [-3, 0] }, { ...b, P: [0, 0, z], rot: [rx, 0, 0], sp: [sp, 0, 0], nk: [0, 0] }, { kx: 0.15, ax: 0.10 }) }); }
  // Rana: rodillas separadas y fijas
  for (const c of ['MO-CAD-005', 'PR-ADU-011']) { const [a, b] = keysOf(c);
    fix(c, {}, { keys: path({ ...a, P: [0, 0, 0.05], rot: [74, 0, 0], nk: [-3, 0] }, { ...b, P: [0, 0, -0.12], rot: [70, 0, 0], nk: [-3, 0] }, { kx: 0.40, kz: 0.03, ax: 0.42 }) }); }
  // Esfinge: antebrazos y empeines sobre la colchoneta
  for (const c of ['MO-COL-010', 'PR-LUM-005']) fix(c, {}, { keys: keysOf(c).map((k) => ({ ...k, lL: [k.u ? -2 : 2, 2, 76, 0], lR: [k.u ? -2 : 2, 2, 76, 0], eL: k.u ? [0.25, -1, -0.6] : [1, 1.2, -0.3], eR: k.u ? [-0.25, -1, -0.6] : [-1, 1.2, -0.3], sp: k.sp ? [-31, 0, 0] : [0, 0, 0], hL: [k.u ? 0.19 : 0.16, 0.035, k.u ? 0.645 : 0.58], hR: [k.u ? -0.19 : -0.16, 0.035, k.u ? 0.645 : 0.58] })) });
}
// Báscula pélvica: la espalda alta, la cabeza y los pies no se mueven; solo bascula la pelvis
for (const c of ['PR-PUB-004', 'PR-LUM-001']) { const [a, b] = structuredClone(EXERCISES[c].cfg.free.keys), ft = { L: [0.12, 0.08, 0.50, 0, 5], R: [-0.12, 0.08, 0.50, 0, -5], kL: [0.1, 1, 0.3], kR: [-0.1, 1, 0.3] };
  for (const k of [a, b]) { delete k.lL; delete k.lR; Object.assign(k, ft); }
  fix(c, {}, { keys: [{ ...a, P: [0, 0.124, 0], rot: [-84, 0, 0], sp: [-6, 0, 0] }, { ...b, P: [0, 0.137, 0], rot: [-95, 0, 0], sp: [5, 0, 0] }] }); }
// Turkish get-up: la pierna estirada sigue apoyada mientras sube el tronco
fix('CO-CFU-003', {}, { keys: structuredClone(EXERCISES['CO-CFU-003'].cfg.free.keys).map(({ lL, ...k }, i) => ({ ...k, sp: k.sp ?? [0, 0, 0], P: [0, k.P[1] + 0.012, k.P[2]], hL: [[0.42, 0.04, -0.05], [0.36, 0.04, -0.14], [0.25, 0.04, -0.24]][i], L: [0.24, 0.088, 0.885, -72, 8], kL: [0.1, 1, 0.1] })) });
// Extensión inversa: banco más alto para que las piernas cuelguen sin tocar el suelo
for (const c of ['CO-EXT-009', 'CO-EXT-010']) { const up = 0.22;
  fix(c, {}, { keys: structuredClone(EXERCISES[c].cfg.free.keys).map((k) => { for (const s of ['P', 'hL', 'hR']) k[s] = [k[s][0], k[s][1] + up, k[s][2]]; k.nk = [-3, 0]; for (const s of ['lL', 'lR']) if (k[s][0] > 40) k[s] = [43, 4, 20, 0]; return k; }) }, { items: EXERCISES[c].cfg.items.map((i) => ({ ...i, h: i.h + up, z: i.z + 0.40 })) }); }
// Sentadilla en rampa: la pierna libre va extendida por delante de la tabla
for (const c of ['PR-TRO-004', 'PR-TRO-016']) fix(c, {}, { keys: structuredClone(EXERCISES[c].cfg.free.keys).map((k) => ({ ...k, lR: k.u ? [84, 14, 5, 2] : [32, 10, 5, 2] })) });
// 90/90: los pies descansan sobre la colchoneta
for (const c of ['TI-MOV-001', 'MO-CAD-001']) fix(c, {}, { keys: structuredClone(EXERCISES[c].cfg.free.keys).map((k) => { for (const s of ['L', 'R']) { k[s][1] = 0.082; k[s][3] = 0; } return k; }) });

// Movimiento continuo: antes el tronco o los brazos saltaban de golpe al empezar y terminar la repetición (29 dic 2026)
for (const c of ['TS-TRA-008', 'TS-TRA-012', 'TS-HOR-008', 'TS-ESP-003', 'TS-ESP-008', 'TS-TPZ-013', 'TS-MRO-001', 'TS-MRO-006', 'TS-ESC-006', 'TS-MHO-003', 'TS-MHO-009', 'TS-MHO-010', 'TS-MHO-012', 'TS-PRV-002', 'TS-PRV-004', 'TS-PRV-011', 'CO-AIN-003', 'CO-AIN-007', 'CO-AIN-008', 'CO-FLE-007', 'CO-FLE-009', 'CO-CFU-002', 'CO-CFU-007', 'CO-CDI-002', 'CO-CDI-003', 'CO-CDI-004', 'CO-CDI-007', 'CO-CDI-009', 'CO-CDI-010', 'MO-HOM-001', 'MO-HOM-008', 'MO-HOM-010', 'MO-DIN-002', 'MO-DIN-010', 'MO-ACT-006', 'MO-PAS-003', 'MO-PAS-005', 'MO-PAS-006', 'MO-PAS-009', 'PR-MRO-001', 'PR-MRO-002', 'PR-MRO-004', 'PR-MRO-006', 'PR-MRO-007', 'PR-MRO-015', 'TI-MOV-009', 'MO-ROD-008']) { const F = EXERCISES[c].cfg.free; fix(c, {}, { cont: true, keys: structuredClone(F.keys), ...(F.up ? { up: structuredClone(F.up) } : {}) }); }
// Remos sentados con banda: talones sobre la colchoneta
for (const c of ['TS-TRA-012', 'TS-ESC-006']) fix(c, {}, { keys: structuredClone(EXERCISES[c].cfg.free.keys).map((k) => { const h = k.u ? 90 : 102; return { ...k, lL: [h, 6, 10, 0], lR: [h, 6, 10, 0] }; }) });
// Plancha lateral: el antebrazo se apoya en la colchoneta y no se hunde
for (const [c, d] of [['CO-AIN-003', [0.022, 0.022]], ['CO-AIN-008', [0.022, 0.085]]]) fix(c, {}, { keys: structuredClone(EXERCISES[c].cfg.free.keys).map((k, i) => ({ ...k, P: [k.P[0], k.P[1] + d[i], k.P[2]] })) });
// Burpee: las rodillas no atraviesan la colchoneta al llevar los pies atrás
for (const k of EXERCISES['CO-CDI-002'].cfg.free.keys) if (k.u === 1) k.arc = 0.12;
for (const k of EXERCISES['CO-CDI-009'].cfg.free.keys) if (k.u === 1) k.arc = 0.12;
if (EXERCISES['CO-CDI-002'].cfg.free.up?.[1]) EXERCISES['CO-CDI-002'].cfg.free.up[1].arc = 0.12;
// Salto a cajón a una pierna: al pasar la pierna libre de ángulos a apoyo no se mezclan las dos formas (daba un destello de dos fotogramas)
{ const F = structuredClone(EXERCISES['TI-PLI-010'].cfg.free), U = F.up, i = U.findIndex((k) => k.u === 0.34), j = U.findIndex((k) => k.u === 0.92);
  U.splice(j + 1, 0, { ...U[j], u: 0.9201, free: 'R', R: [0, 5, 2, 2] }); U.splice(i, 0, { ...U[i], u: 0.3399, free: 'R', R: [0, 6, 2, 4] });
  for (const k of U) if (k.u === 0.34 || k.u === 0.92) k.px = 0.09;
  fix('TI-PLI-010', {}, { up: U }); }
// Banda anclada en pared: pared estrecha para que no tape al maniquí en la vista frontal
for (const c of ['TS-MHO-009', 'MO-HOM-001', 'MO-PAS-006', 'PR-MRO-006']) fix(c, {}, {}, { items: [{ kind: 'wall', flip: true, x: 0.27, z: 1.06, w: 0.42, h: 2.2 }] });
// Rodilla al pecho desde la plancha: recorrido del muslo y la pierna calculado para que la rodilla libre el suelo sin saltos
{ const sm = (x) => x * x * (3 - 2 * x), lp = (a, b, f) => a + (b - a) * f;
  const leg = (sx, H, phi, ax, psi) => { const z = Math.sin(phi), x = sx * ax, y = -Math.sqrt(Math.max(1 - x * x - z * z, 0)), K = [H[0] + 0.44 * x, H[1] + 0.44 * y, H[2] + 0.44 * z];
    const inx = (sx * 0.12 - K[0]), h = Math.cos(psi) * 0.43, A = [sx * 0.12, K[1] + Math.sin(psi) * 0.43, K[2] - Math.sqrt(Math.max(h * h - inx * inx, 0))];
    return { A, k: K.map((v, i) => v - (H[i] + A[i]) / 2) }; };
  const tuck = (c, legs, { yMid, zEnd, yEnd, p1, abd, psiM, psiE, foot }) => { const K = structuredClone(EXERCISES[c].cfg.free.keys), a = K[0], b = K[K.length - 1], N = 12, out = [a];
    for (let i = 1; i <= N; i++) { const u = i / N, f = sm(u), g = Math.sin(Math.PI * f), y = lp(a.P[1], yEnd, f) + yMid * g, z = lp(a.P[2], zEnd, f), phi = lp(-68, p1, f) * D;
      const o = { ...structuredClone(a), u, ease: 'lin', P: [0, y, z] };
      for (const f2 of ['rot', 'sp', 'nk']) if (a[f2] || b[f2]) { const A0 = a[f2] || b[f2].map(() => 0), B0 = b[f2] || A0.map(() => 0); o[f2] = A0.map((v, j) => lp(v, B0[j] ?? 0, f)); }
      for (const sd of legs) { const sx = sd === 'L' ? 1 : -1, r = leg(sx, [sx * 0.09, y, z], phi, 0.04 + abd * g * g, (f < 0.5 ? lp(-14, psiM, Math.sin(Math.PI * f)) : lp(psiE, psiM, Math.sin(Math.PI * f))) * D);
        o[sd] = [...r.A, lp(61, foot, f), sx * 6]; o['k' + sd] = r.k; }
      out.push(o); }
    fix(c, {}, { keys: out }); };
  tuck('CO-CDI-001', ['L'], { yMid: 0.055, yEnd: 0.4118, zEnd: 0.0322, p1: 66, abd: 0.56, psiM: 36, psiE: 2, foot: 40 });
  tuck('CO-CDI-007', ['L', 'R'], { yMid: 0.10, yEnd: 0.50, zEnd: 0.12, p1: 32, abd: 0.10, psiM: 30, psiE: 6, foot: 50 });
}
// Burpee con giro: la rodilla apunta siempre hacia donde mira el cuerpo
{ const K = EXERCISES['CO-CDI-009'].cfg.free.keys, dir = [[0, 0, 1], [1, 0, 0], [0, 0, -1]]; for (let i = 0; i < 3; i++) K[i].kL = K[i].kR = dir[i]; }
// Muñeca continua en agarres: antes la mano saltaba entre dos posiciones a mitad del recorrido
for (const c of ['TS-TPZ-005', 'TS-TPZ-011', 'TS-ANT-006', 'CO-AEX-009', 'TS-EMP-012', 'TS-TRA-003', 'TS-TRA-010', 'TS-VER-006', 'TS-VER-011', 'TS-DEL-014', 'TS-TPZ-004', 'TS-TRI-001', 'TS-MRO-005', 'TS-MRO-012', 'MO-HOM-005', 'PR-MRO-014']) fix(c, {}, { gripLerp: true, _gt: undefined, _gprobe: false });
for (const k of EXERCISES['TS-MRO-012'].cfg.free.keys) if (k.u === 1) k.eL = [1, 0.15, 0];
// la clave inicial sin `shr` usaba el hombro automático y el resto no: el brazo saltaba 2-8 cm justo al empezar y al terminar
for (const c of ['TS-TPZ-005', 'TS-TPZ-011', 'MO-ESC-004']) for (const k of EXERCISES[c].cfg.free.keys) { k.shr ??= 0; k.shz ??= 0; }
// press y aperturas en banco plano: la cabeza atravesaba el banco; ahora reposa encima con el cuello neutro
export const BANCO = ['TS-EMP-005', 'TS-EMP-006', 'TS-HOR-009', 'TS-HOR-012', 'TS-PEC-001', 'TS-PEC-008', 'TS-PEC-010', 'TS-PEC-012', 'TS-TRI-003', 'TS-TRI-008', 'TS-TRI-012'];
for (const c of BANCO) for (const k of EXERCISES[c].cfg.free.keys) k.nk = [({ 'TS-TRI-003': 10, 'TS-PEC-001': 14, 'TS-PEC-008': 24 })[c] ?? 18, 0];
// arrastre de cuerda/trineo y saco: la posición inicial es simétrica para que al cambiar de lado el cuerpo no salte
for (const c of ['CO-CFU-002', 'CO-CFU-007']) {
  const B = EXERCISES[c].cfg.free, ft = { L: [0.20, 0.08, 0.02, 0, 10], R: [-0.20, 0.08, 0.02, 0, -10] };
  EXERCISES[c] = { ...EXERCISES[c], cfg: { ...EXERCISES[c].cfg, free: { ...B, rods: [{ ...B.rods[0], to: 'K:r' }], holdSides: ['L', 'R'], keys: [
    { ...B.keys[0], ...ft, P: [0, -0.14, -0.14], rot: [22, 0, 0], nk: [-10, 0], aR: undefined, hL: [0.035, 1.06, 0.50], hR: [-0.035, 1.06, 0.50], eL: [0.6, -1, 0], eR: [-0.6, -1, 0], pL: [-1, 0, 0, 0, 0, 1], pR: [1, 0, 0, 0, 0, 1], r: [0, 1.06, 0.50] },
    { ...B.keys[1], ...ft, P: [0, -0.14, -0.14], rot: [18, 20, 0], aR: undefined, hL: [0.26, 0.98, -0.10], hR: [0.14, 0.79, 0.48], eL: [0.6, 0.2, -1], eR: [-0.6, -1, 0], pL: [-1, 0, 0, 0, 0, 1], pR: [1, 0, 0, 0, 0, 1], r: [0.25, 0.98, -0.10] }] } } };
}
{ const k = EXERCISES['CO-CFU-008'].cfg.free.keys;
  Object.assign(k[0], { rot: [48, 0, 0], sp: [6, 0, 0], nk: [-20, 0], hL: [0.17, 0.25, 0.30], hR: [-0.17, 0.25, 0.30], s0: [0.26, 0.13, 0.32], s1: [-0.26, 0.13, 0.32] });
  Object.assign(k[1], { rot: [18, 2, 0], sp: [0, 2, 0], hL: [0.17, 1.02, 0.30], hR: [-0.15, 1.00, 0.30], s0: [0.26, 1.10, 0.32], s1: [-0.24, 1.08, 0.32] });
  const d = EXERCISES['CO-CFU-008'], r = d.captions.reps; EXERCISES['CO-CFU-008'] = { ...d, captions: { ...d.captions, intro: 'Saco de arena en el suelo delante de los pies, agarrado por los extremos', reps: [['Levántalo con las piernas y llévalo a un hombro girando', r[0][1]], r[1], r[2]] } }; }
{ const d = EXERCISES['TI-PUE-006'], r = d.captions.reps; EXERCISES['TI-PUE-006'] = { ...d, captions: { ...d.captions, intro: 'Boca arriba con los dos pies apoyados: en cada repetición se estira una pierna distinta', reps: [['Sube con el talón derecho y estira la pierna izquierda', 'Baja y apoya los dos pies'], ['Cambia: estira la otra pierna y sube', r[1][1]], r[2]] } }; }
{ const d = EXERCISES['PR-ISQ-011']; EXERCISES['PR-ISQ-011'] = { ...d, cfg: { ...d.cfg, free: { ...d.cfg.free, single: 'L' } }, captions: { ...d.captions, intro: 'Espalda en un banco y un solo pie sobre una superficie inestable', reps: [['Eleva la cadera con el pie de apoyo', 'Mantén arriba sin que la pelvis caiga'], ['Pelvis nivelada: no dejes que gire', 'La otra pierna va estirada, en línea con el tronco'], d.captions.reps[2]] } }; }
// giro de la mano interpolado entre claves: la muñeca ya no salta en mitad del movimiento
for (const c of ['CO-ARO-004', 'TS-DEL-013', 'TS-PRV-001', 'TS-EMP-010', 'TS-VER-003', 'TS-MHO-002', 'MO-HOM-002', 'MO-ESC-006', 'PR-MRO-005', 'TS-VER-008']) { const d = EXERCISES[c]; EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: { ...d.cfg.free, gripLerp: true } } }; }
{ const d = EXERCISES['TS-VER-008'], f = d.cfg.free; EXERCISES['TS-VER-008'] = { ...d, cfg: { ...d.cfg, free: { ...f, wrist: 8, keys: f.keys.map((k) => ({ ...k, pL: [0, -1, 0, 1, 0, 0] })) } } }; }
{ const d = EXERCISES['TS-MHO-007'], f = d.cfg.free; EXERCISES['TS-MHO-007'] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: f.keys.map((k, i) => ({ ...k, eL: [[0.4, 1, 0], [1, 0.3, 0], [1, 0.3, 0]][i] })) } } }; }
{ const d = EXERCISES['MO-DIN-006']; EXERCISES['MO-DIN-006'] = { ...d, cfg: { ...d.cfg, arms: 'claspFloor', floorAt: [0.40, 0.185, 0.27], leanBot: 80, neckK: 0, lunge: { ...d.cfg.lunge, pxBot: 0.32, pzBot: -0.26 } } }; }
// plancha lateral con alcance: el brazo pasa por delante del pecho y por debajo del tronco (antes iba por la espalda)
{ const d = EXERCISES['CO-AIN-007'], f = d.cfg.free, [a, b] = f.keys; EXERCISES['CO-AIN-007'] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: [{ ...a, sp: [0, 0, 0] },
  { ...a, u: 0.5, rot: [8, 0, 60], sp: [0, -18, 0], nk: [0, -8], hL: [-0.36, 0.86, 0.50], eL: [1, 0.2, 0], pL: [0, -1, 0, 0, 0, 1] },
  { ...b, rot: [20, 0, 60], sp: [0, -40, 0], nk: [0, -16], hL: [-0.26, 0.34, 0.16], eL: [0.6, 0, 1], pL: [0, 1, 0, 0, 0, -1] }] } } }; }
// YTWL: todas las letras empiezan con los brazos al frente; antes las manos saltaban al cambiar de letra
{ const d = EXERCISES['TS-PRV-001'], f = d.cfg.free, z = f.repKeys[0][0]; EXERCISES['TS-PRV-001'] = { ...d, cfg: { ...d.cfg, free: { ...f, repKeys: f.repKeys.map(([a, ...r]) => [{ ...z }, ...r]) } } }; }
// postoperatorio temprano: boca arriba, bastón siempre por delante y brazos solo hasta ~80° de flexión (antes pasaba por encima y por detrás del cuerpo)
{ const d = EXERCISES['PR-MRO-005'], b = EXERCISES['MO-ESC-004'], k = { P: [0, 0.115, 0], rot: [-88, 0, 0], sp: [0, 0, 0], nk: [12, 0], L: [0.12, 0.08, 0.55, 0, 5], R: [-0.12, 0.08, 0.55, 0, -5], kL: [0.08, 1, 0.2], kR: [-0.08, 1, 0.2], eL: [1, -0.2, 0], eR: [-1, -0.2, 0] };
  EXERCISES['PR-MRO-005'] = { ...d, views: b.views, frame: b.frame, phaseNames: { BAJADA: 'SUBE CON AYUDA', SUBIDA: 'BAJA DESPACIO', ARRIBA: 'BASTÓN ABAJO' }, holdLabel: 'NO PASES DE AQUÍ',
    cfg: { items: b.cfg.items, free: { type: 'kfPose', hold: 'bar', barOpts: { half: 0.48, plates: 0 }, gripFix: true, gripLerp: true, keys: [
      { u: 0, ...k, hL: [0.22, 0.34, 0.10], hR: [-0.22, 0.34, 0.10], pL: [0, -1, 0, 1, 0, 0], pR: [0, -1, 0, -1, 0, 0] },
      { u: 1, ...k, hL: [0.22, 0.70, -0.30], hR: [-0.22, 0.70, -0.30], pL: [0, 0, 1, 1, 0, 0], pR: [0, 0, 1, -1, 0, 0] }] } },
    captions: { intro: 'Boca arriba, rodillas flexionadas y bastón agarrado con las dos manos',
      reps: [['El brazo sano empuja el bastón y sube al operado', 'Baja lento, sin soltar el control'], ['Como máximo, brazos hacia el techo; nunca hacia atrás', 'El brazo operado va relajado'], ['Detente antes si hay dolor', 'Usa solo el rango que autorice tu cirujano']],
      orbit: ['Sube con ayuda', 'Manguito rotador: músculos implicados', 'Baja despacio'] } }; }
// crunch inverso: cabeza, hombros y brazos quietos sobre la colchoneta; solo se mueven piernas y pelvis
{ const d = EXERCISES['CO-FLE-009'], f = d.cfg.free, [a, b] = f.keys, arm = { hL: [0.34, 0.045, 0.10], hR: [-0.34, 0.045, 0.10], eL: [1, 0.2, 0], eR: [-1, 0.2, 0], pL: [0, -1, 0, 0, 0, 1], pR: [0, -1, 0, 0, 0, 1], aL: undefined, aR: undefined };
  const cl = (o) => { const q = { ...o, ...arm }; delete q.aL; delete q.aR; return q; };
  EXERCISES['CO-FLE-009'] = { ...d, cfg: { ...d.cfg, free: { ...f, cont: false, pinChest: true, keys: [cl({ ...a, sp: [0, 0, 0], nk: [1.5, 0] }), cl({ ...b, P: a.P, rot: [-122, 0, 0], sp: [32, 0, 0], nk: [1.5, 0] })] } } }; }
for (const c of BANCO) EXERCISES[c].cfg.free.keys.forEach((k, i) => { k.nk = [c === 'TS-PEC-008' ? [22, 30][i] : k.nk[0] + ({ 'TS-TRI-003': 2.5, 'TS-PEC-001': 3.5 }[c] ?? 5), 0]; }); // la cabeza se apoya sobre el banco, sin hundirse
// press de banca con mancuernas: codos a 45° del torso en toda la bajada (antes llegaban a 65°) y antebrazos verticales
{ const d = EXERCISES['TS-EMP-006'], f = d.cfg.free, [a, b] = f.keys, r = d.captions.reps; EXERCISES['TS-EMP-006'] = { ...d,
  cfg: { ...d.cfg, free: { ...f, keys: [{ ...a, eL: [0.571, -1.246, 0.763], eR: [-0.571, -1.246, 0.763] }, { ...b, hL: [0.4, 0.711, -0.222], hR: [-0.4, 0.711, -0.222], eL: [0.204, -1.905, 0.202], eR: [-0.204, -1.905, 0.202] }] } },
  captions: { ...d.captions, reps: [r[0], [r[1][0], 'Codos a 45° del torso'], r[2]] } }; }
// los demás presses de banca: codos a 45° del torso abajo (antes 50-73°); en barra las manos no cambian de ancho y en la Smith el carril queda sobre la parte baja del pecho
for (const [c, [x, y, z, ex, ey, ez, tx, ty, tz]] of Object.entries({"TS-EMP-005": [0.383, 0.692, -0.231, 0.814, -2.053, 0.774, -0.089, -1.721, 0.333], "TS-HOR-009": [0.406, 0.693, -0.235, 0.83, -1.827, 0.928, 1.575, -1.444, 1.337], "TS-HOR-012": [0.392, 0.691, -0.283, 0.426, -1.947, 0.652, 0.466, -2.463, 0.399], "TS-HOR-002": [0.388, 0.757, -0.157, 1.06, -1.546, 1.062, 0.713, -2.554, 0.902], "TS-HOR-001": [0.381, 0.951, -0.154, -0.437, -1.634, -0.77, 0.382, -0.738, 1.395], "TS-PEC-010": [0.424, 0.772, -0.225, 0.497, -1.173, 0.536, 0.433, -0.909, 0.193]})) {
  const d = EXERCISES[c], f = d.cfg.free, [a, b] = f.keys, bar = f.hold === 'bar', sm = c === 'TS-HOR-012', h = [bar ? x : a.hL[0], a.hL[1], sm ? z : a.hL[2]];
  EXERCISES[c] = { ...d, cfg: { ...d.cfg, items: d.cfg.items.map((i) => (i.kind === 'smithMachine' ? { ...i, z } : i)), free: { ...f, keys: [
    { ...a, hL: h, hR: [-h[0], h[1], h[2]], eL: [tx, ty, tz], eR: [-tx, ty, tz] },
    { ...b, hL: [x, y, z], hR: [-x, y, z], eL: [ex, ey, ez], eR: [-ex, ey, ez] }] } },
    captions: { ...d.captions, reps: d.captions.reps.map((r) => r.map((t) => t.replace('Codos a 45–60° del cuerpo', 'Codos a 45° del torso'))) } };
}
// bancos inclinado y declinado: la cabeza atravesaba el respaldo; en el inclinado la espalda flotaba 5 cm y en el declinado las piernas no estaban sujetas
for (const c of ['TS-HOR-001', 'TS-PEC-002']) { const d = EXERCISES[c], f = d.cfg.free, mv = (v) => [v[0], v[1] - 0.01, v[2] - 0.09];
  EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: f.keys.map((k) => ({ ...k, P: mv(k.P), nk: [20, 0], hL: mv(k.hL), hR: mv(k.hR) })) } } }; }
for (const c of ['TS-HOR-002', 'TS-PEC-009']) { const d = EXERCISES[c], f = d.cfg.free;
  EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: f.keys.map((k) => ({ ...k, nk: [21, 0], lL: [-5, 90, 0, 3], lR: [-5, 90, 0, 3] })) } } }; }
// presses con mancuernas: rotación externa. El mango sigue la línea del brazo (45°, pulgares hacia la cabeza) en vez de quedar cruzado con el antebrazo en pronación
for (const c of ['TS-EMP-006', 'TS-HOR-009', 'TS-PEC-010']) { const d = EXERCISES[c], f = d.cfg.free, q = Math.SQRT1_2, p = [-0.35 * q, 1, 0.35 * q];
  EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: f.keys.map((k) => { const m = k.u ? 0.03 : 0; return { ...k, hL: [k.hL[0] - m, k.hL[1], k.hL[2] - m], hR: [k.hR[0] + m, k.hR[1], k.hR[2] - m], pL: [...p, q, 0, q], pR: [-p[0], p[1], p[2], -q, 0, q] }; }) } } }; }
// y las mancuernas bajan a los lados del pectoral (antes quedaban unos 8 cm hacia el abdomen): el antebrazo se inclina ~17° hacia la cabeza para conservar los codos a 45°
for (const [c, [x, y, ex, ey, ez, tx, ty, tz]] of Object.entries({"TS-EMP-006": [0.396, 0.682, 2.584, -0.886, 2.522, 0.635, -0.594, 1.27], "TS-HOR-009": [0.396, 0.682, 2.584, -0.886, 2.522, 0.635, -0.594, 1.27], "TS-PEC-010": [0.418, 0.771, 2.509, -0.933, 2.695, 1.14, -1.234, 1.78]})) { const d = EXERCISES[c], f = d.cfg.free, [a, b] = f.keys;
  EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: [{ ...a, eL: [tx, ty, tz], eR: [-tx, ty, tz] }, { ...b, hL: [x, y, -0.37], hR: [-x, y, -0.37], eL: [ex, ey, ez], eR: [-ex, ey, ez] }] } },
    captions: { ...d.captions, reps: d.captions.reps.map((r) => r.map((t) => t.replace('Antebrazos verticales en todo el recorrido', 'Baja las mancuernas a la altura del pectoral').replace('Antebrazos verticales', 'Mancuernas a la altura del pectoral'))) } }; }
// hip thrust sin barra: brazos cruzados sobre el pecho (Sebastian: a los costados sobre el banco se veían raros); con banda, las manos la sujetan en la cadera
for (const c of ['TI-HIP-001', 'TI-HIP-003']) { const d = EXERCISES[c]; EXERCISES[c] = { ...d, cfg: { ...d.cfg, hands: ['open', 'open'], free: { ...d.cfg.free, arms: 'cross' } } }; }
{ const d = EXERCISES['TI-HIP-004']; EXERCISES['TI-HIP-004'] = { ...d, cfg: { ...d.cfg, hands: ['grip', 'grip'], free: { ...d.cfg.free, arms: 'bandHold' } } }; }
// remo con barra: tronco más inclinado (unos 37° del suelo) y quieto, cadera atrás, y la barra sube hasta la parte baja del pecho, no al abdomen
{ const d = EXERCISES['TS-TRA-005'], f = d.cfg.free, [a, b] = f.keys, base = { P: [0, -0.075, -0.20], rot: [61, 0, 0], sp: [-4, 0, 0], nk: [-3, 0] };
  EXERCISES['TS-TRA-005'] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: [
    { ...a, ...base, hL: [0.25, 0.505, 0.215], hR: [-0.25, 0.505, 0.215], eL: [0.35, 0, -1], eR: [-0.35, 0, -1] },
    { ...b, ...base, hL: [0.25, 0.915, 0.187], hR: [-0.25, 0.915, 0.187], eL: [0.35, 0.6, -0.8], eR: [-0.35, 0.6, -0.8] }] } },
    captions: { ...d.captions, intro: 'Tronco bien inclinado, rodillas flexionadas y barra colgando' } }; }
// remo con barra: el tirón termina con el codo cerca de 90° y el antebrazo casi vertical (Sebastian: más flexión se ve forzada); la barra llega a la parte alta del abdomen
{ const d = EXERCISES['TS-TRA-005'], f = d.cfg.free, [a, b] = f.keys, tx = (t) => t.replace('Tira de la barra hacia la parte baja del pecho', 'Tira de la barra hacia la parte alta del abdomen').replace('Tira hacia el pecho', 'Tira hacia el abdomen');
  EXERCISES['TS-TRA-005'] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: [{ ...a, hL: [0.29, 0.505, 0.215], hR: [-0.29, 0.505, 0.215] }, { ...b, hL: [0.29, 0.768, 0.025], hR: [-0.29, 0.768, 0.025], eL: [0.5, 0.6, -0.8], eR: [-0.5, 0.6, -0.8] }] } },
    captions: { ...d.captions, reps: d.captions.reps.map((r) => r.map(tx)), orbit: d.captions.orbit.map(tx) } }; }
// remo con barra: la barra termina pegada a la parte alta del abdomen (bajo las costillas, no en la pelvis) sin cerrar el codo: agarre algo más abierto y escápulas juntas arriba
{ const d = EXERCISES['TS-TRA-005'], f = d.cfg.free, [a, b] = f.keys;
  EXERCISES['TS-TRA-005'] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: [{ ...a, hL: [0.35, 0.527, 0.205], hR: [-0.35, 0.527, 0.205], shr: 0, shz: 0 }, { ...b, hL: [0.35, 0.833, 0.066], hR: [-0.35, 0.833, 0.066], eL: [0.6, 0.5, -0.8], eR: [-0.6, 0.5, -0.8], shr: 0, shz: -0.03 }] } } }; }
// cámara a la altura de la barra: vista desde arriba, la barra se proyectaba más abajo (parecía llegar a la pelvis)
{ const d = EXERCISES['TS-TRA-005']; EXERCISES['TS-TRA-005'] = { ...d, frame: { ...d.frame, ty: 0.88, tyLow: 0.88 }, views: { ...d.views, f34: { az: -55, el: 3 }, side: { az: -90, el: 0 }, front: { az: -25, el: 4 }, back34: { az: -150, el: 8 } } }; }
{ const d = EXERCISES['TS-TRA-005'], f = d.cfg.free, [a, b] = f.keys, base = { rot: [55, 0, 0], P: [0, -0.075, -0.185] };
  EXERCISES['TS-TRA-005'] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: [{ ...a, ...base, hL: [0.35, 0.565, 0.19], hR: [-0.35, 0.565, 0.19] }, { ...b, ...base, hL: [0.35, 0.876, 0.096], hR: [-0.35, 0.876, 0.096], eL: [0.6, 0.5, -0.8], eR: [-0.6, 0.5, -0.8] }] } } }; }
// REGLA (Sebastian, 31-dic): el músculo principal se tiene que ver en todo el tramo del Reel (vistas f34 y side).
// Músculos de la parte de atrás: las dos primeras vistas van desde atrás (POST) o, boca arriba, bajas y desde los pies (SUPG).
const verPrincipal = (c, views, grow) => { const d = EXERCISES[c]; EXERCISES[c] = { ...d, views: { ...d.views, ...views }, grow: { ...d.grow, ...grow } }; };
const POST = { f34: { az: -142, el: 7 }, side: { az: -112, el: 5 } }, SUPG = { f34: { az: -46, el: 1.5 }, side: { az: -72, el: 1.5 } }, GL = { gluteo_mayor: 1.35, gluteo_medio: 1.2 };
for (const c of ['TS-TRA-004', 'TI-PMU-001', 'TS-TRI-005']) verPrincipal(c, POST, {});
for (const c of ['TI-HIP-002', 'TI-PUE-006']) verPrincipal(c, SUPG, GL);
verPrincipal('TI-HIP-002', { side: { az: -84, el: 1.5 } }); // de lado exacto los discos se vuelven transparentes
verPrincipal('TI-PMU-001', { front: { az: -160, el: 7 } }); // repeticiones cortas: la tercera vista también entra en el Reel
verPrincipal('TS-TRI-005', {}, { triceps: 1.45 });
verPrincipal('TS-TRA-005', { f34: { az: -140, el: 7 } }); // el lateral queda igual: ahí se ve la barra en la parte alta del abdomen
verPrincipal('TI-PUE-006', { f34: { az: -46, el: 5 }, side: { az: -74, el: 5 } });
// jalón al pecho (Sebastian, 31-dic): la barra baja hasta la clavícula y los codos terminan un poco por detrás del tronco
{ const d = EXERCISES['TS-TRA-004'], f = d.cfg.free, [a, b] = f.keys, X = 0.43, h = (y, z) => ({ hL: [X, y, z], hR: [-X, y, z], pL: [0, 0, 1, -1, 0, 0], pR: [0, 0, 1, 1, 0, 0] });
  const B = { ...b, shz: -0.02, shr: -0.01, ...h(1.03, -0.017), eL: [1, -1, 0.05], eR: [-1, -1, 0.05] };
  EXERCISES['TS-TRA-004'] = { ...d, cfg: { ...d.cfg, fist: true, free: { ...f, keys: [
    { ...a, shz: 0, shr: 0, ...h(1.6, 0.06) },
    { ...a, u: 0.6, rot: [-10.5, 0, 0], nk: [-4, 0], shz: -0.012, shr: -0.006, ...h(1.235, 0.065), eL: [1, -0.6, 0], eR: [-1, -0.6, 0] }, B] } },
    captions: { ...d.captions, intro: 'Muslos fijos y agarre prono: palmas al frente, manos algo más abiertas que los hombros', reps: [['Agarre prono: tira de la barra hasta la clavícula', d.captions.reps[0][1]], [d.captions.reps[1][0], 'Lleva los codos abajo y un poco atrás'], d.captions.reps[2]] } }; }
verPrincipal('TS-TRA-004', { side: { az: -118, el: 5 } });
EXERCISES['TS-TRA-004'].frame = { dist: 4.15, ty: 1.12, tz: 0.05, distLow: 4.0, tyLow: 1.10 };
// fondos en banco (Sebastian, 31-dic): las manos quedaban en el aire (el brazo no alcanzaba); ahora toda la palma apoya en el banco
{ const d = EXERCISES['TS-TRI-005'], f = d.cfg.free, [a, b] = f.keys, W = [0.235, 0.482, -0.35], g = [0.72, 0, 0.69], ft = { L: [0.12, 0.08, 0.595, -10, 8], R: [-0.12, 0.08, 0.595, -10, -8] };
  const h = { hL: W, hR: [-W[0], W[1], W[2]], pL: [0, -1, 0, ...g], pR: [0, -1, 0, -g[0], g[1], g[2]] };
  EXERCISES['TS-TRI-005'] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: [{ ...a, P: [0, 0.535, -0.12], ...ft, ...h }, { ...b, P: [0, 0.33, -0.095], ...ft, ...h }] }, items: [{ kind: 'box', h: 0.45, w: 0.95, d: 0.40, z: -0.45 }] }, frame: { dist: 4.2, ty: 0.75, tz: 0.06, distLow: 3.9, tyLow: 0.62 }, captions: { ...d.captions, intro: 'Palmas apoyadas en el borde de un banco y pies apoyados delante' } }; }
// remo con barra: agarre prono (dorso de la mano al frente, pulgares hacia dentro)
{ const d = EXERCISES['TS-TRA-005'], f = d.cfg.free; EXERCISES['TS-TRA-005'] = { ...d, cfg: { ...d.cfg, fist: true, free: { ...f, keys: f.keys.map((k, i) => ({ ...k, hL: i ? [0.36, 0.852, 0.112] : [0.36, 0.527, 0.19], hR: i ? [-0.36, 0.852, 0.112] : [-0.36, 0.527, 0.19], pL: [k.pL[0], k.pL[1], k.pL[2], -1, 0, 0], pR: [k.pR[0], k.pR[1], k.pR[2], 1, 0, 0] })) } } }; }
EXERCISES['TS-TRA-005'].frame = { ...EXERCISES['TS-TRA-005'].frame, dist: 3.95, distLow: 3.95, ty: 0.84, tyLow: 0.84 };
{ const d = EXERCISES['TS-TRA-005'], r = d.captions.reps; EXERCISES['TS-TRA-005'] = { ...d, captions: { ...d.captions, reps: [['Agarre prono: tira hacia la parte alta del abdomen', r[0][1]], ...r.slice(1)] } }; }
// agarre prono en el resto (31-dic): gripFix giraba la mano media vuelta alrededor de la barra y quedaba en supino, con los pulgares hacia fuera
export const PRONO = ['TS-EMP-005', 'TS-EMP-007', 'TS-TRA-003', 'TS-TRA-013', 'TS-HOR-001', 'TS-HOR-002', 'TS-HOR-012', 'TS-VER-004', 'TS-VER-006', 'TS-VER-011', 'TS-ESP-002', 'TS-TPZ-001', 'TS-TPZ-003', 'TS-TPZ-005', 'TS-TPZ-008', 'TS-TPZ-010', 'TS-TPZ-012', 'TS-TPZ-013', 'TS-TRI-001', 'TS-TRI-003', 'TS-TRI-008', 'TS-TRI-009', 'TS-TRI-012', 'TS-ANT-010', 'TS-ESC-008', 'PR-MRO-014', 'TS-ANT-002', 'TS-ANT-006', 'TS-ANT-009', 'MO-ESC-006', 'TS-MHO-002'];
for (const c of PRONO) { const d = EXERCISES[c], f = d.cfg.free; if (!f) { console.warn('sin free', c); continue; }
  EXERCISES[c] = { ...d, cfg: { ...d.cfg, fist: true, free: { ...f, thumb: { L: -1, R: -1 }, _thumb: undefined, _fixed: false, _gts: undefined } } }; }
{ // manos por detrás o antebrazo como motor: la muñeca queda fija y la barra gira alrededor (a = grados)
  const G = (W, py, pz, k) => { const F = [0, pz, -py], g = [W[0], W[1] + 0.098 * F[1] + 0.006 * py, W[2] + 0.098 * F[2] + 0.006 * pz], s = k === 'L' ? 1 : -1; return { ['h' + k]: [g[0] * s, g[1], g[2]], ['p' + k]: [0, py, pz, s, 0, 0] }; };
  const D = Math.PI / 180, both = (W, py, pz) => ({ ...G(W, py, pz, 'L'), ...G(W, py, pz, 'R') });
  const set = (c, fn) => { const d = EXERCISES[c], f = d.cfg.free; EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: f.keys.map(fn), _norm: false } } }; };
  set('TS-TPZ-010', (k, i) => ({ ...k, hL: [0.24, i ? 0.838 : 0.763, -0.13], hR: [-0.24, i ? 0.838 : 0.763, -0.13], pL: [0, 0, -1, 1, 0, 0], pR: [0, 0, -1, -1, 0, 0] }));
  { const d = EXERCISES['TS-ANT-006'], f = d.cfg.free, [k0] = f.keys; EXERCISES['TS-ANT-006'] = { ...d, cfg: { ...d.cfg, free: { ...f, keys: [0, 0.25, 0.5, 0.75, 1].map((u) => { const a = (-12 + 67 * u) * D; return { ...k0, u, ...both([0.235, 0.856, -0.105], Math.sin(a), -Math.cos(a)) }; }), _norm: false } } }; }
  set('TS-ANT-002', (k, i) => { const a = (i ? 40 : -45) * D; return { ...k, ...both([0.16, 0.6, 0.46], -Math.cos(a), Math.sin(a)) }; });
  const roll = (a, k) => G([0.12, 1.33, 0.52], -Math.cos(a * D), Math.sin(a * D), k);
  set('TS-ANT-009', (k, i) => ({ ...k, ...roll(i % 2 ? 28 : -18, 'L'), ...roll(i % 2 ? -18 : 28, 'R') }));
}
{ // jalón agarre ancho: mismo criterio de Sebastian que el jalón al pecho (barra a la clavícula, codos un poco atrás)
  const d = EXERCISES['TS-VER-004'], f = d.cfg.free, [a, b] = f.keys, J = EXERCISES['TS-TRA-004'].cfg.free.keys, W = (k, x) => ({ ...k, hL: [x, k.hL[1], k.hL[2]], hR: [-x, k.hR[1], k.hR[2]], shr: k.shr, shz: k.shz });
  EXERCISES['TS-VER-004'] = { ...d, cfg: { ...d.cfg, free: { ...f, thumb: undefined, keys: J.map((k) => W(k, 0.48)), _norm: false } } }; }
{ const d = EXERCISES['TS-VER-004'], r = d.captions.reps; EXERCISES['TS-VER-004'] = { ...d, captions: { ...d.captions, intro: 'Sentado con los muslos fijos y agarre prono ancho en la barra', reps: [['Tira de la barra hasta la clavícula', r[0][1]], ...r.slice(1)] } }; }
{ // movilidad con bastón (Sebastian, 31-dic: parecía una luxación): brazos estirados en un arco alrededor del hombro, sin pasar el bastón hasta abajo por detrás
  const D = Math.PI / 180;
  const arc = (c, { X, a0, a1, R = 0.637 }, o) => { const d = EXERCISES[c], f = d.cfg.free, k0 = f.keys[0];
    const dx = X - 0.185, r = Math.sqrt(R ** 2 - dx * dx);
    // giro rígido alrededor del hombro: distancia y codo constantes, sin temblor
    const fn = (u) => { const a = (a0 + (a1 - a0) * u) * D, y = 1.4044 - r * Math.cos(a), z = -0.0232 + r * Math.sin(a), p = [0, -Math.sin(a), -Math.cos(a)];
      return { hL: [X, y, z], hR: [-X, y, z], eL: [0.8, 0.6 * p[1], 0.6 * p[2]], eR: [-0.8, 0.6 * p[1], 0.6 * p[2]], pL: [...p, 1, 0, 0], pR: [...p, -1, 0, 0], shr: 0, shz: 0 }; };
    EXERCISES[c] = { ...d, ...o, cfg: { ...d.cfg, free: { ...f, fn, keys: [{ ...k0, ...fn(0), u: 0 }, { ...k0, ...fn(1), u: 1 }], gripFix: false, gripLerp: false, _norm: false, _fixed: false, _thumb: undefined, _gts: undefined } } }; };
  arc('TS-MHO-002', { X: 0.5, a0: 22, a1: 192 });
  arc('MO-ESC-006', { X: 0.42, a0: 18, a1: 178, R: 0.643 });
}
{ const ph = { phaseNames: { BAJADA: 'ELEVACIÓN', SUBIDA: 'BAJADA', ARRIBA: 'BASTÓN DELANTE' }, holdLabel: 'BASTÓN ARRIBA' }, orb = (d, a) => ({ ...d.captions.orbit && {}, orbit: [a, 'Movilidad: zona que trabaja', 'Vuelve al frente despacio'] });
  let d = EXERCISES['TS-MHO-002'];
  EXERCISES['TS-MHO-002'] = { ...d, ...ph, captions: { ...d.captions, intro: 'De pie, bastón delante de los muslos con agarre prono muy abierto', reps: [
    ['Eleva el bastón con los brazos estirados', 'Baja al frente por el mismo camino'],
    ['Arriba, llévalo apenas detrás de la cabeza', 'Sin forzar: para donde el hombro llegue cómodo'],
    ['Movimiento lento y sin dolor', 'Abdomen firme: la espalda no se arquea']], ...orb(d, 'Bastón arriba') } };
  d = EXERCISES['MO-ESC-006'];
  EXERCISES['MO-ESC-006'] = { ...d, ...ph, captions: { ...d.captions, intro: 'De pie, bastón delante de los muslos con agarre prono abierto', ...orb(d, 'Bastón arriba') } };
  verPrincipal('MO-ESC-006', POST); }
for (const c of ['TS-MHO-002', 'MO-ESC-006']) EXERCISES[c].frame = { dist: 5.1, ty: 1.28, tz: 0.12, distLow: 4.9, tyLow: 1.25 };
// recorrido continuo por varias claves: sin la parada que hacía la interpolación al llegar a cada clave intermedia
const flow = (c) => { const d = EXERCISES[c], f = d.cfg.free, K = f.keys, sm = (x) => x * x * (3 - 2 * x), T = K.map((k) => sm(k.u));
  const L = (t) => T.map((a, i) => T.reduce((m, b, j) => (j === i ? m : m * (t - b) / (a - b)), 1));
  const fn = (s) => { const w = L(sm(s)), o = {}; for (const k of Object.keys(K[0])) { const v = K.map((q) => q[k] ?? K[0][k]); if (k === 'u') continue;
    if (Array.isArray(v[0])) o[k] = v[0].map((_, j) => v.reduce((m, q, i) => m + q[j] * w[i], 0)); else if (typeof v[0] === 'number') o[k] = v.reduce((m, q, i) => m + q * w[i], 0); } return o; };
  EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: { ...f, fn, _norm: false, _fixed: false, _thumb: undefined, _gts: undefined } } }; };
for (const c of ['TS-TRA-004', 'TS-VER-004', 'TS-ANT-006']) flow(c);
// Reels del 1-ene: musculo principal a la vista
for (const c of ['TI-HIP-008', 'TI-PUE-009']) verPrincipal(c, { f34: { az: -46, el: 4 }, side: { az: -74, el: 4 }, front: { az: -46, el: 4 } }, GL);
verPrincipal('TS-HOR-008', { f34: { az: -138, el: 10 }, side: { az: -105, el: 6 } }, {});
for (const c of ['TI-HIP-008', 'TI-PUE-009']) { const d = EXERCISES[c]; EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: { ...d.cfg.free, dbY: 0.04, dbZ: 0.118 } } }; } // mancuerna apoyada en la cadera, ni flotando ni hundida
verPrincipal('TI-PAT-003', { f34: { az: -125, el: 22 }, side: { az: -98, el: 16 } }, GL);
verPrincipal('TS-EMP-011', { side: { az: -52, el: 4 } }, {});
// ---- correcciones de Sebastian (31-dic, 11:14 p. m.) ----
{ // fondos en paralelas: el codo queda encima de la mano (no detrás) y el cuerpo baja adelantándose un poco
  const d = EXERCISES['TS-EMP-011'], [a, b] = d.cfg.free.keys;
  EXERCISES['TS-EMP-011'] = { ...d, cfg: { ...d.cfg, free: { ...d.cfg.free, _norm: false, keys: [
    { ...a, P: [0, 1.275, -0.06], rot: [14, 0, 0], eL: [0.9, 0, -1], eR: [-0.9, 0, -1] },
    { ...b, P: [0, 1.145, -0.03], rot: [40, 0, 0], eL: [0.35, 0.8, -1], eR: [-0.35, 0.8, -1] }] } } }; }
{ // giro ruso: el balón pasa por encima de los muslos y no los toca
  const N = 8, D = Math.PI / 180, keys = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, sd = 1 - 2 * u, q = sd * Math.PI / 2, a = sd * 62 * D, s = Math.sin(a), c = Math.cos(a);
    const b = [0.36 * Math.sin(q), 0.52 + 0.08 * Math.cos(q), -0.02 + 0.15 * Math.cos(q)], W = 0.122, K = 0.075;
    const w = (sx) => [b[0] + sx * W * c - K * s, b[1] + 0.01, b[2] - sx * W * s - K * c];
    return { u, ease: 'lin', P: [0, 0.13, -0.10], rot: [-36, 0, 0], sp: [6, sd * 66, 0], nk: [12, sd * 8], L: [0.13, 0.08, 0.60, 0, 8], R: [-0.13, 0.08, 0.60, 0, -8], kL: [0.2, 1, 0.3], kR: [-0.2, 1, 0.3],
      bp: b, hL: w(1), hR: w(-1), eL: [0.7, -1, 0], eR: [-0.7, -1, 0], pL: [-c, 0, s, s, 0.55, c], pR: [c, 0, -s, s, 0.55, c] }; });
  const d = EXERCISES['CO-ROT-001']; EXERCISES['CO-ROT-001'] = { ...d, cfg: { ...d.cfg, free: { ...d.cfg.free, _norm: false, keys } } }; }
{ // curl femoral tumbado: antebrazos al lado del banco, muñeca recta y asas delante
  const d = EXERCISES['TI-CFE-001'], G = { h: [0.25, 0.56, 0.80], ax: [0, 1, 0.2], e: [0.5, -1, -0.2] };
  EXERCISES['TI-CFE-001'] = { ...d, cfg: { ...d.cfg, fist: true, free: { ...d.cfg.free, grab: G }, items: [{ kind: 'curlBench', padY: 0.62, grab: G.h, tilt: 0.2 }] } }; }
{ // remo Gironda: agarre neutro (palmas enfrentadas, pulgares arriba), tirón hasta el ombligo y rodillas semiflexionadas
  const d = EXERCISES['TS-HOR-008'], f = d.cfg.free, C = 0xb9bec4;
  const leg = { L: [0.13, 0.40, 0.775, -72, 6], R: [-0.13, 0.40, 0.775, -72, -6], kL: [0.12, 1, 0.2], kR: [-0.12, 1, 0.2] };
  const g = { pL: [-1, 0, 0, 0, 1, -0.1], pR: [1, 0, 0, 0, 1, -0.1] };
  EXERCISES['TS-HOR-008'] = { ...d, cfg: { ...d.cfg, fist: true, free: { ...f, _norm: false, _thumb: undefined, _fixed: false, gripFix: false, thumb: { L: 1, R: 1 },
    rods: [{ from: [0, 0.70, 1.45], to: 'K:ap', r: 0.006, color: C }, { from: 'K:ap', to: 'hL', r: 0.008, color: 0x2a2d31 }, { from: 'K:ap', to: 'hR', r: 0.008, color: 0x2a2d31 }],
    keys: [
      { u: 0, P: [0, 0.48, -0.05], rot: [12, 0, 0], nk: [-4, 0], ...leg, ...g, hL: [0.055, 0.71, 0.57], hR: [-0.055, 0.71, 0.57], ap: [0, 0.70, 0.70], eL: [0.4, -1, 0], eR: [-0.4, -1, 0] },
      { u: 1, P: [0, 0.48, -0.05], rot: [-3, 0, 0], sp: [-6, 0, 0], nk: [4, 0], ...leg, ...g, hL: [0.055, 0.70, 0.14], hR: [-0.055, 0.70, 0.14], ap: [0, 0.69, 0.28], eL: [0.25, -0.3, -1], eR: [-0.25, -0.3, -1] }] },
    items: [{ kind: 'box', h: 0.38, w: 0.36, d: 0.90, z: 0.10 }, { kind: 'box', h: 0.66, w: 0.17, d: 0.05, x: 0.15, z: 0.90 }, { kind: 'box', h: 0.66, w: 0.17, d: 0.05, x: -0.15, z: 0.90 }, { kind: 'post', h: 0.78, z: 1.48 }] } }; }
{ // puente con peso: manos a los lados de la mancuerna y codos pegados al cuerpo, cerca del suelo
  for (const [c, e] of [['TI-PUE-009', [0.35, -1, -0.1]], ['TI-HIP-008', [0.45, -1, 0]]]) { const d = EXERCISES[c];
  EXERCISES[c] = { ...d, cfg: { ...d.cfg, hands: ['open', 'open'], free: { ...d.cfg.free, ...(c === 'TI-PUE-009' ? { rise: 0.045 } : {}), dbSide: { x: 0.155, y: 0.015, z: c === 'TI-PUE-009' ? 0.02 : 0.05, e, ...(c === 'TI-PUE-009' ? { S: [0.185, 0.085, -0.085], E: [0.262, 0.053, 0.18], lift: 0.055 } : {}) } } } }; } }
// textos de los cinco acordes con la técnica corregida
{ const cambia = (c, pares) => { const d = EXERCISES[c]; let t = JSON.stringify(d.captions); for (const [a, b] of pares) { if (!t.includes(a)) throw new Error(c + ': ' + a); t = t.split(a).join(b); } EXERCISES[c] = { ...d, captions: JSON.parse(t) }; };
  cambia('TS-EMP-011', [['Codos hacia atrás, sin abrirlos', 'Codos sobre las manos, sin irse atrás'], ['Baja hasta que los hombros queden a la altura de los codos', 'Baja hasta doblar los codos cerca de 90°']]);
  cambia('TS-HOR-008', [['Tira del agarre hacia el abdomen', 'Tira del agarre hacia el ombligo'], ['Agarre al abdomen', 'Agarre al ombligo']]);
  cambia('CO-ROT-001', [['llevando el balón junto a la cadera', 'con el balón por encima de las piernas']]); }

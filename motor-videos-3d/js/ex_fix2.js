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

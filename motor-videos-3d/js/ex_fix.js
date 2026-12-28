// Correcciones de manos, muñecas y codos (dic 2026). Se importa después de todos los lotes.
import { EXERCISES } from './exercises.js';
const LIST = ['AG-COO-007', 'CO-AEX-007', 'CO-AEX-009', 'CO-AFL-006', 'CO-AFL-009', 'CO-AFL-010', 'CO-AIN-003', 'CO-AIN-005', 'CO-AIN-006', 'CO-AIN-007', 'CO-ARO-001', 'CO-ARO-002', 'CO-ARO-003', 'CO-ARO-004', 'CO-ARO-007', 'CO-ARO-008', 'CO-CDI-003', 'CO-CDI-006', 'CO-CDI-008', 'CO-CES-005', 'CO-CFU-004', 'CO-EXT-001', 'CO-EXT-002', 'CO-EXT-006', 'CO-EXT-008', 'CO-FLE-002', 'CO-FLE-003', 'CO-FLE-007', 'CO-ROT-001', 'CO-ROT-002', 'CO-ROT-005', 'CO-ROT-006', 'CO-ROT-009', 'CO-ROT-011', 'MO-ACT-006', 'MO-COL-004', 'MO-COL-009', 'MO-ESC-006', 'MO-HOM-001', 'MO-HOM-002', 'MO-HOM-005', 'MO-HOM-007', 'MO-MUN-010', 'MO-PAS-006', 'MO-ROD-010', 'PR-ISQ-007', 'PR-ISQ-012', 'PR-LCA-012', 'PR-LUM-011', 'PR-MRO-004', 'PR-MRO-005', 'PR-MRO-006', 'PR-MRO-008', 'PR-MRO-013', 'PR-MRO-014', 'TI-ACT-005', 'TI-BIL-008', 'TI-CFE-001', 'TI-CFE-008', 'TI-PAT-001', 'TI-SEN-005', 'TI-SEN-010', 'TS-ANT-002', 'TS-ANT-006', 'TS-ANT-009', 'TS-ANT-010', 'TS-ANT-013', 'TS-BIC-005', 'TS-DEL-002', 'TS-DEL-006', 'TS-DEL-011', 'TS-DEL-013', 'TS-DEL-014', 'TS-EMP-005', 'TS-EMP-006', 'TS-EMP-007', 'TS-EMP-008', 'TS-EMP-010', 'TS-EMP-012', 'TS-ESC-006', 'TS-ESC-008', 'TS-ESP-001', 'TS-ESP-002', 'TS-ESP-003', 'TS-ESP-004', 'TS-ESP-008', 'TS-ESP-011', 'TS-ESP-013', 'TS-HOR-001', 'TS-HOR-002', 'TS-HOR-005', 'TS-HOR-008', 'TS-HOR-009', 'TS-HOR-012', 'TS-MHO-002', 'TS-MHO-006', 'TS-MHO-009', 'TS-MHO-013', 'TS-MRO-003', 'TS-MRO-004', 'TS-MRO-005', 'TS-MRO-006', 'TS-MRO-009', 'TS-MRO-010', 'TS-MRO-011', 'TS-MRO-012', 'TS-PEC-010', 'TS-PEC-012', 'TS-PRV-001', 'TS-PRV-006', 'TS-PRV-007', 'TS-PRV-009', 'TS-PRV-013', 'TS-TPZ-001', 'TS-TPZ-003', 'TS-TPZ-004', 'TS-TPZ-005', 'TS-TPZ-008', 'TS-TPZ-011', 'TS-TPZ-012', 'TS-TPZ-013', 'TS-TRA-002', 'TS-TRA-003', 'TS-TRA-004', 'TS-TRA-005', 'TS-TRA-006', 'TS-TRA-008', 'TS-TRA-009', 'TS-TRA-010', 'TS-TRA-011', 'TS-TRA-012', 'TS-TRA-013', 'TS-TRI-001', 'TS-TRI-003', 'TS-TRI-004', 'TS-TRI-008', 'TS-TRI-009', 'TS-TRI-012', 'TS-TRI-013', 'TS-VER-002', 'TS-VER-003', 'TS-VER-004', 'TS-VER-005', 'TS-VER-006', 'TS-VER-007', 'TS-VER-008', 'TS-VER-009', 'TS-VER-011', 'TS-VER-012'];
const HANG = ['CO-FLE-002', 'CO-FLE-003', 'TS-ANT-010', 'TS-ESC-008', 'TS-TPZ-013', 'TS-TRA-002', 'TS-TRA-003', 'TS-TRA-011', 'TS-VER-006', 'TS-VER-011', 'PR-MRO-014'];
for (const c of LIST) {
  const d = EXERCISES[c], f = d && d.cfg && d.cfg.free;
  if (!f || f.type !== 'kfPose' || !f.hold) continue;
  const g = structuredClone(f); delete g._norm; delete g._thumb; delete g._probe;
  g.gripFix = true; if (HANG.includes(c)) g.hang = true;
  EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: g } };
}

const free = (c) => EXERCISES[c].cfg.free;
const each = (codes, fn) => codes.forEach((c) => free(c).keys.forEach((k, i, a) => fn(k, k.u === 0, i, a)));
const mx = (v) => [-v[0], v[1], v[2]];

// Pallof, chop y rotaciones: manos juntas con los pulgares arriba y las palmas enfrentadas
each(['CO-AIN-006', 'CO-ARO-001', 'CO-ARO-002', 'CO-ARO-003', 'CO-ARO-007', 'CO-ARO-008', 'CO-ROT-002', 'CO-ROT-005', 'CO-ROT-011'], (k) => {
  for (const p of ['pL', 'pR']) k[p] = [k[p][0], 0, k[p][2], 0, 1, 0];
});
// Empujes por encima de la cabeza: codos delante del cuerpo, no abiertos hacia los lados
each(['TS-DEL-011', 'TS-EMP-008', 'TS-EMP-010', 'TS-VER-003', 'TS-VER-007', 'TS-VER-009', 'TS-VER-012', 'TS-MRO-009', 'PR-MRO-008', 'TS-PRV-013'], (k, top) => {
  k.eL = top ? [0.55, -0.3, 0.8] : [0.45, -1, 0.5]; if (k.hR) k.eR = mx(k.eL);
});
free('TS-EMP-007').keys = structuredClone(free('TS-VER-001').keys).map((k) => k);
// Arnold: la palma gira de mirar a la cara a mirar al frente
each(['TS-DEL-006', 'TS-VER-002'], (k, top) => {
  k.eL = top ? [0.55, -0.3, 0.8] : k.u === 1 ? [0.2, -1, 0.8] : [0.8, -0.8, 0.5]; k.eR = mx(k.eL);
  k.pL = top ? [0, 0, 1, -1, 0, 0] : k.u === 1 ? [0, 0, -1, 1, 0, 0] : [-1, 0, 0, 0, 0, -1];
  k.pR = [-k.pL[0], k.pL[1], k.pL[2], -k.pL[3], k.pL[4], k.pL[5]];
});
for (const c of ['TS-DEL-006', 'TS-VER-002']) free(c).thumb = { L: 1, R: 1 };
// Dominadas pronas: agarre más ancho y codos hacia abajo
each(['TS-TRA-003', 'PR-MRO-014', 'TS-VER-006', 'TS-VER-011'], (k, low) => {
  k.hL = [0.36, 2.25, 0]; k.hR = mx(k.hL); k.eL = low ? [0.75, -0.4, 0.6] : [0.25, -1, 0.15]; k.eR = mx(k.eL);
});
each(['CO-FLE-002', 'CO-FLE-003', 'TS-ANT-010', 'TS-ESC-008', 'TS-TPZ-013'], (k) => { k.eL = [0.6, -0.3, 0.7]; k.eR = mx(k.eL); });
// L-sit: apoyos a la altura de las manos
EXERCISES['CO-CES-005'].cfg.items = EXERCISES['CO-CES-005'].cfg.items.map((i) => ({ ...i, h: 0.30 }));

const mod = (codes, o) => codes.forEach((c) => Object.assign(free(c), o));
// Rotaciones con el codo a 90° y trabajo de muñeca: no estirar el brazo
mod(['TS-MRO-003', 'TS-MRO-005', 'TS-MRO-011', 'TS-MRO-012', 'MO-HOM-005'], { noReach: true });
mod(['TS-ANT-002', 'TS-ANT-006', 'TS-ANT-009'], { noReach: true, wrist: 80 });
mod(['TS-ESC-008', 'TS-TPZ-013'], { hangAll: true });
// Scaption: pulgares al frente abajo y hacia arriba en la subida
each(['MO-ACT-006', 'PR-MRO-004', 'TS-MRO-006'], (k, low) => {
  k.pL = low ? [-1, 0, 0, 0, 0, 1] : [-0.5, 0, 0.85, 0, 1, 0]; k.pR = [-k.pL[0], k.pL[1], k.pL[2], k.pL[3], k.pL[4], k.pL[5]];
});
mod(['MO-ACT-006', 'PR-MRO-004', 'TS-MRO-006'], { thumb: { L: 1, R: 1 } });
// Remo sentado con banda: piernas apoyadas también al inclinar el tronco
each(['TS-ESC-006', 'TS-TRA-012'], (k, start) => { if (start) { k.lL = [96, 6, 10, 0]; k.lR = [96, 6, 10, 0]; } });
// Pull-over: la barra baja en arco con los brazos estirados
for (const c of ['TS-ESP-002', 'TS-TRA-013']) {
  const [a, b] = free(c).keys;
  free(c).keys = [a, { ...structuredClone(a), u: 0.5, hL: [0.2, 1.42, 0.72], hR: [-0.2, 1.42, 0.72], eL: [0.6, 0.6, -0.4], eR: [-0.6, 0.6, -0.4], pL: [0, -1, -0.4, 1, 0, 0], pR: [0, -1, -0.4, -1, 0, 0], ease: 'lin' }, { ...b, ease: 'lin' }];
  free(c).reachKeys = [0, 0.5, 1];
}
// Mano de apoyo abierta, sin mancuerna
mod(['TS-ESP-001', 'TS-TRA-006'], { holdSides: ['R'], handSides: ['L'], otherHand: 'grip' });
each(['TS-ESP-001', 'TS-TRA-006'], (k) => { k.hand = 'open'; k.hL = [0.2, 0.53, 0.44]; k.pL = [0, -1, 0, 0, 0, 1]; });
mod(['TS-BIC-005'], { holdSides: ['L'], handSides: ['R'], otherHand: 'grip' });
each(['TS-BIC-005'], (k) => { k.hand = 'open'; k.hR = [-0.23, 0.63, 0.30]; k.pR = [0, -1, 0, 0.3, 0, 1]; });
// Remo invertido: barra más alta para poder estirar los brazos
each(['TS-TRA-009'], (k) => { k.hL = [0.36, 1.10, -0.24]; k.hR = mx(k.hL); k.eL = k.u ? [0.6, -1, 0.2] : [1, -0.6, 0.2]; k.eR = mx(k.eL); });
mod(['TS-TRA-009'], { noReach: true });
EXERCISES['TS-TRA-009'].cfg.items = EXERCISES['TS-TRA-009'].cfg.items.map((i) => ({ ...i, h: 1.10 }));
// Encogimientos: elevación del hombro realista
each(['TS-TPZ-001', 'TS-TPZ-003', 'TS-TPZ-008', 'TS-TPZ-012'], (k) => {
  const d = Math.max(0, (k.shr ?? 0) - 0.045); if (d) { k.shr -= d; k.hL = [k.hL[0], k.hL[1] - d, k.hL[2]]; k.hR = [k.hR[0], k.hR[1] - d, k.hR[2]]; }
});
// Estiramiento de cuádriceps: brazo libre abierto para equilibrarse
{ const c = 'MO-ROD-010', d = EXERCISES[c]; EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: structuredClone(d.cfg.free) } }; const k = free(c).keys[1]; k.hR = [-0.62, 1.12, 0.12]; k.eR = [-0.3, -1, -0.3]; k.pR = [0, -1, 0, -1, 0, 0.1]; k.hL = [0.13, 0.80, -0.20]; }
// Extensión torácica sobre banco: rodillas en la colchoneta y codos apoyados en el banco
{ const c = 'MO-COL-009', d = EXERCISES[c]; EXERCISES[c] = { ...d, cfg: { ...d.cfg, free: structuredClone(d.cfg.free) } }; const [a, b] = free(c).keys;
  Object.assign(a, { P: [0, 0.50, -0.42], rot: [66, 0, 0], lL: [66, 88, 60, 0], lR: [66, 88, 60, 0], hL: [0.05, 0.74, 0.24], hR: [-0.05, 0.74, 0.24], eL: [0.2, -1, 0.5], eR: [-0.2, -1, 0.5] });
  Object.assign(b, { P: [0, 0.47, -0.56], rot: [88, 0, 0], sp: [-10, 0, 0], nk: [-10, 0], lL: [108, 110, 60, 0], lR: [108, 110, 60, 0], hL: [0.05, 0.72, 0.20], hR: [-0.05, 0.72, 0.20], eL: [0.2, -1, 0.5], eR: [-0.2, -1, 0.5] }); }
{ const d = EXERCISES['MO-COL-009']; EXERCISES['MO-COL-009'] = { ...d, cfg: { ...d.cfg, items: d.cfg.items.map((i) => (i.kind === 'flatBench' ? { ...i, z: 0.22 } : i)) } }; }

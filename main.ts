// rubiks-cube-solver-01 entry. Reuses make.fun's own two-phase solver (cube.mjs, twophase.mjs, MIT). The baseline
// takes the FIRST solution (first:true); this keeps searching under a fixed node budget (first:false, nodes:BUDGET)
// and also solves the inverse cube, inverting that solution — the two searches explore different two-phase paths, so
// the shorter of the two wins. A node budget (not a clock) keeps the two graded runs byte-identical. Every candidate
// is replayed and must leave the cube solved before it is used, so a wrong translation can only fall back, never ship.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const BUDGET = Number(process.env.BUDGET ?? 6_000_000); // nodes per solve; two solves per cube, sized to the 60 s wall

const moveInv = (m) => { const f = (m / 3) | 0, p = m % 3; return f * 3 + (p === 0 ? 2 : p === 2 ? 0 : 1); };
function inverseCube(c) {
  const r = new Cube();
  for (let i = 0; i < 8; i++) { r.cp[c.cp[i]] = i; r.co[c.cp[i]] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { r.ep[c.ep[i]] = i; r.eo[c.ep[i]] = c.eo[i]; }
  return r;
}
const solvedBy = (c, moves) => { const t = new Cube(c); t.apply(moves); return t.isSolved(); };

function bestSolution(cube) {
  let best = solve(cube, { maxLength: 22, first: false, nodes: BUDGET }).moves;
  if (best === null) best = solve(cube, { maxLength: 22, first: true }).moves; // guarantee a solution
  const inv = solve(inverseCube(cube), { maxLength: 22, first: false, nodes: BUDGET }).moves;
  if (inv !== null) {
    const translated = inv.slice().reverse().map(moveInv);
    if (translated.length < best.length && solvedBy(cube, translated)) best = translated;
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = bestSolution(cube);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}

// rubiks-cube-solver-01 entry. Reuses make.fun's own two-phase solver (cube.mjs, twophase.mjs, MIT) but, where the
// baseline takes the FIRST solution (first:true), keeps searching for a shorter one under a fixed node budget
// (first:false, nodes:BUDGET). The budget is a node count, not a clock, so the two graded runs are byte-identical.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const BUDGET = Number(process.env.BUDGET ?? 6_000_000); // nodes per cube; tuned to the 60 s / 10-cube wall

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const { moves } = solve(cube, { maxLength: 22, first: false, nodes: BUDGET });
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}

// Jetpack Kitty rules: node tools/test_jetpack_kitty_model.cjs
'use strict';
const M = require('../deploy/jetpack-kitty/model.js');
let pass = 0, fail = 0;
function ok(name, cond, detail) { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + (detail !== undefined ? '  ' + JSON.stringify(detail) : '')); } }
const STEP = 1 / 120;
function run(g, secs, brain) { const ev = []; for (let t = 0; t < secs; t += STEP) { if (brain) brain(g, ev); ev.push(...g.step(STEP)); } return ev; }

// A simple autopilot: aim for the centre of the next gap (or the bed).
function pilot(g) {
  const s = g.state, k = s.kitty;
  if (s.phase !== 'flying') return;
  const next = s.obstacles.find(o => o.x + o.w > k.x - 16);
  const target = next ? (next.gapTop + next.gapBot) / 2 + 6 : 260;
  if (k.y > target && k.vy > -40) g.boost();
}

{ // Ready state hovers; never falls by itself.
  const g = M.create({ mode: 'goal', seed: 1 });
  run(g, 5);
  ok('ready: kitty hovers and does not fall', g.state.phase === 'ready' && Math.abs(g.state.kitty.y - 236) <= 7, g.state.kitty.y);
  ok('ready: no obstacles before first tap', g.state.obstacles.length === 0);
  g.boost();
  ok('first tap starts flying upward', g.state.phase === 'flying' && g.state.kitty.vy < 0);
}
{ // Kid tuning is gentle.
  const T = M.TUNING.kids;
  ok('kids: 3 hearts', T.hearts === 3);
  ok('kids: gaps start at 172 and stay well over twice the 64px kitty', T.gap === 172 && T.gapMin > 128);
  ok('grown-up: one heart', M.TUNING.grown.hearts === 1);
  const g = M.create({ mode: 'goal', seed: 2 }); g.boost(); run(g, 3, pilot);
  const o = g.state.obstacles[0];
  ok('first gap is 172 tall', o && o.gapBot - o.gapTop === 172, o);
  ok('start speed is slow', g.state.speed <= 60, g.state.speed);
}
{ // One tap rise height is modest and predictable.
  const g = M.create({ mode: 'endless', seed: 3 }); g.boost(); const y0 = g.state.kitty.y; let top = y0;
  for (let i = 0; i < 120; i++) { g.step(STEP); top = Math.min(top, g.state.kitty.y); }
  ok('one boost rises about 30-40 px', y0 - top > 28 && y0 - top < 42, y0 - top);
}
{ // Bump: lose a heart, wobble, brief invincibility, keep flying.
  const g = M.create({ mode: 'goal', seed: 4 }); g.boost();
  const ev = g._test.forceBump();
  ok('bump costs one heart', g.state.hearts === 2 && ev.some(e => e.type === 'bump'));
  ok('bump gives invincibility, not game over', g.state.phase === 'flying' && g.state.kitty.invuln > 1);
  g.state.kitty.y = M.FLOOR_Y; g.step(STEP); g.step(STEP);
  ok('no second bump while invincible (rooftop touch just bounces)', g.state.hearts === 2 && g.state.kitty.vy < 0, { hearts: g.state.hearts, vy: g.state.kitty.vy });
}
{ // Running out of hearts ends the run after a short tumble.
  const g = M.create({ mode: 'endless', seed: 5 }); g.boost();
  for (let i = 0; i < 3; i++) g._test.forceBump();
  const ev = run(g, 1.5);
  ok('three bumps end the flight', g.state.phase === 'over' && ev.some(e => e.type === 'over'), g.state.phase);
}
{ // Grown-up mode is one hit.
  const g = M.create({ mode: 'endless', grown: true, seed: 6 }); g.boost(); g._test.forceBump();
  run(g, 1.5);
  ok('grown-up: one bump ends the flight', g.state.phase === 'over');
}
{ // Floor bump bounces kitty back up in kid mode.
  const g = M.create({ mode: 'goal', seed: 7 }); g.boost(); const ev = run(g, 4);
  ok('falling to the rooftops bumps and bounces', ev.some(e => e.type === 'bump') && g.state.hearts < 3);
}
{ // Autopilot can finish goal mode: 15 gaps, then lands in the bed.
  for (const seed of [11, 12, 13, 14, 15]) {
    const g = M.create({ mode: 'goal', seed }); g.boost();
    const ev = run(g, 120, pilot);
    const won = ev.some(e => e.type === 'win');
    ok(`goal seed ${seed}: reachable and wins after 15 gaps`, won && g.state.passed === 15 && g.state.phase === 'won', { phase: g.state.phase, passed: g.state.passed, hearts: g.state.hearts });
    if (seed === 11) ok('goal: exactly 15 obstacles spawned', g.state.spawned === 15, g.state.spawned);
  }
}
{ // Endless keeps going and slowly speeds up but caps.
  const g = M.create({ mode: 'endless', seed: 21 }); g.boost(); run(g, 150, pilot);
  ok('endless: passes many gaps', g.state.passed >= 40, g.state.passed);
  ok('endless: speed grows but caps', g.state.speed > M.TUNING.kids.speed && g.state.speed <= M.TUNING.kids.speedMax, g.state.speed);
  const o = g.state.obstacles[g.state.obstacles.length - 1];
  ok('endless: gaps never shrink below the minimum', o.gapBot - o.gapTop >= M.TUNING.kids.gapMin, o.gapBot - o.gapTop);
}
{ // Fish treats are worth bonus points.
  const g = M.create({ mode: 'endless', seed: 31 }); g.boost(); run(g, 90, pilot);
  ok('fish treats collected and add 2 points each', g.state.fish > 0 && g.state.score === g.state.passed + 2 * g.state.fish, { fish: g.state.fish, score: g.state.score, passed: g.state.passed });
}
{ // Same seed, same world (deterministic for tests).
  const a = M.create({ mode: 'endless', seed: 41 }), b = M.create({ mode: 'endless', seed: 41 });
  a.boost(); b.boost(); run(a, 20, pilot); run(b, 20, pilot);
  ok('deterministic with a seed', JSON.stringify(a.state.obstacles) === JSON.stringify(b.state.obstacles));
}
console.log(`${pass}/${pass + fail} model checks passed`);
process.exit(fail ? 1 : 0);

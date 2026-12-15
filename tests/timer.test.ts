/*! Pleno · © 2026 Elías Martín. Todos los derechos reservados (ver LICENSE). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addTime, endingThreshold, idle, isEnding, overtime, pause, progress, remainingAt, settle, start, toggle } from '../src/core/timer.ts';

const MIN = 60_000;
const RULES = { ratio: 0.1, min: 5_000, max: 60_000 };

test('arranca, pausa y sigue sin perder tiempo', () => {
  let s = start(idle(5 * MIN), 1_000);
  assert.equal(s.status, 'running');
  assert.equal(remainingAt(s, 61_000), 4 * MIN);
  s = pause(s, 61_000);
  assert.equal(s.status, 'paused');
  assert.equal(remainingAt(s, 999_999), 4 * MIN);
  s = toggle(s, 200_000);
  assert.equal(remainingAt(s, 200_000 + MIN), 3 * MIN);
});

test('termina a su hora aunque la pestaña estuviera dormida', () => {
  const s = settle(start(idle(MIN), 0), 10 * MIN);
  assert.equal(s.status, 'done');
  assert.equal(s.doneAt, MIN);
  assert.equal(overtime(s, MIN + 12_000), 12_000);
  assert.equal(progress(s, 10 * MIN), 1);
});

test('+1 min: suma en marcha y en pausa; tras terminar, prórroga', () => {
  const run = addTime(start(idle(MIN), 0), MIN, 30_000);
  assert.equal(remainingAt(run, 30_000), 90_000);
  assert.equal(run.total, 2 * MIN);
  const paused = addTime(pause(start(idle(MIN), 0), 30_000), MIN, 40_000);
  assert.equal(remainingAt(paused, 99_999), 90_000);
  const extra = addTime(settle(start(idle(MIN), 0), 2 * MIN), MIN, 2 * MIN);
  assert.equal(extra.status, 'running');
  assert.equal(remainingAt(extra, 2 * MIN), MIN);
});

test('reiniciar tras terminar vuelve al total', () => {
  const done = settle(start(idle(3 * MIN), 0), 3 * MIN);
  const again = start(done, 5 * MIN);
  assert.equal(remainingAt(again, 5 * MIN), 3 * MIN);
});

test('recta final: 10 % del total, entre 5 s y 60 s', () => {
  assert.equal(endingThreshold(20_000, RULES), 5_000);
  assert.equal(endingThreshold(5 * MIN, RULES), 30_000);
  assert.equal(endingThreshold(60 * MIN, RULES), 60_000);
  const s = start(idle(5 * MIN), 0);
  assert.equal(isEnding(s, 4 * MIN, RULES), false);
  assert.equal(isEnding(s, 4.6 * MIN, RULES), true);
  assert.equal(isEnding(settle(s, 6 * MIN), 6 * MIN, RULES), false);
});

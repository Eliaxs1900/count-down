/*! Pleno · © 2026 Elías Martín. Todos los derechos reservados (ver LICENSE). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseLayout, DEFAULT_METRICS as M, fitSize, textBox } from '../src/core/fit.ts';

test('a escala 1 el texto llena el lado que limita', () => {
  const area = { w: 1000, h: 400 };
  const box = textBox(['25', '00'], 'line', M);
  const size = fitSize(box, area, 1);
  assert.ok(Math.abs(Math.max((box.w * size) / area.w, (box.h * size) / area.h) - 1) < 1e-9);
  assert.ok(fitSize(box, area, 0.5) === size / 2);
});

test('en vertical apila minutos y segundos; en horizontal, una línea', () => {
  assert.equal(chooseLayout(['25', '00'], { w: 390, h: 760 }, M, true), 'stacked');
  assert.equal(chooseLayout(['25', '00'], { w: 1200, h: 700 }, M, true), 'line');
  assert.equal(chooseLayout(['25', '00'], { w: 390, h: 760 }, M, false), 'line');
});

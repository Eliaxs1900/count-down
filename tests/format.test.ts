/*! Pleno · © 2026 Elías Martín. Todos los derechos reservados (ver LICENSE). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clockText, digitsToMs, durationLabel, fromHms, MAX_MS, msToDigits, toHms } from '../src/core/format.ts';

test('reloj: sin horas si no hacen falta; redondeo hacia arriba', () => {
  assert.equal(clockText(25 * 60_000), '25:00');
  assert.equal(clockText(59_001), '01:00');
  assert.equal(clockText(3_661_000), '1:01:01');
  assert.equal(clockText(0), '00:00');
  assert.deepEqual(toHms(3_599_999, 'floor'), { h: 0, m: 59, s: 59 });
});

test('entrada de microondas', () => {
  assert.equal(digitsToMs('130'), 90_000);
  assert.equal(digitsToMs('1500'), 15 * 60_000);
  assert.equal(digitsToMs('90'), 90_000);
  assert.equal(digitsToMs('10000'), 3_600_000);
  assert.equal(digitsToMs('999999'), MAX_MS);
  assert.equal(msToDigits(15 * 60_000), '1500');
  assert.equal(digitsToMs(msToDigits(fromHms({ h: 2, m: 5, s: 9 }))), fromHms({ h: 2, m: 5, s: 9 }));
});

test('duración en palabras', () => {
  const es = durationLabel(35 * 60_000, 'es');
  assert.match(es, /35/);
  assert.match(es, /min/);
  assert.match(durationLabel(3_900_000, 'en', 'short'), /1.*5/);
});

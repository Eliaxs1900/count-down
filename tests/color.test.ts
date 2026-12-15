/*! Pleno · © 2026 Elías Martín. Todos los derechos reservados (ver LICENSE). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BLACK, contrast, contrastOnBlack, fromSpectrum, hexToRgb, inGamut, meetsRules, minLightness,
  oklchToRgb, rgbToHex, rgbToOklch, toSpectrum, type SpectrumRules,
} from '../src/core/color.ts';
import { PALETTE, RULES } from '../src/core/tokens.gen.ts';

const SPECTRUM: SpectrumRules = {
  minContrastOnBlack: RULES.minContrastOnBlack,
  lightnessMin: RULES.lightnessMin,
  lightnessMax: RULES.lightnessMax,
  chromaMax: RULES.chromaMax,
};

test('hex ⇄ rgb', () => {
  assert.deepEqual(hexToRgb('#ff5a52').map((v) => Math.round(v * 255)), [255, 90, 82]);
  assert.deepEqual(hexToRgb('#FFF'), [1, 1, 1]);
  assert.equal(rgbToHex([1, 90 / 255, 82 / 255]), '#ff5a52');
});

test('contraste WCAG', () => {
  assert.equal(contrast([1, 1, 1], BLACK), 21);
  assert.equal(contrast(BLACK, BLACK), 1);
  assert.ok(Math.abs(contrast(hexToRgb('#767676'), [1, 1, 1]) - 4.54) < 0.01);
});

test('sRGB ⇄ OKLCH ida y vuelta', () => {
  for (const c of PALETTE) {
    const rgb = hexToRgb(c.hex);
    assert.equal(rgbToHex(oklchToRgb(rgbToOklch(rgb))), c.hex, c.id);
  }
  assert.ok(inGamut([0.7, 0.1, 30]));
  assert.ok(!inGamut([0.7, 0.37, 140]));
});

test('toda la paleta se lee sobre negro (≥ 4.5:1)', () => {
  for (const c of PALETTE) assert.ok(contrastOnBlack(hexToRgb(c.hex)) >= RULES.minContrastOnBlack, `${c.id}`);
});

test('cualquier combinación del editor da un color válido', () => {
  const lMin = minLightness(SPECTRUM);
  assert.ok(lMin >= SPECTRUM.lightnessMin && lMin < SPECTRUM.lightnessMax);
  let n = 0;
  for (let hue = 0; hue < 360; hue += 2.5) {
    for (let light = 0; light <= 1; light += 0.0625) {
      for (let intensity = 0; intensity <= 1; intensity += 0.125) {
        const c = fromSpectrum({ hue, light, intensity }, SPECTRUM);
        // El color se guarda como hex: la regla ha de cumplirse también redondeado.
        assert.ok(meetsRules(hexToRgb(c.hex), SPECTRUM), `${hue}/${light}/${intensity} → ${c.hex} (${c.contrast.toFixed(3)})`);
        n++;
      }
    }
  }
  assert.ok(n > 20_000);
});

test('toSpectrum recupera los valores del editor', () => {
  for (const pick of [{ hue: 20, light: 0.5, intensity: 0.8 }, { hue: 250, light: 0.2, intensity: 1 }, { hue: 140, light: 0.9, intensity: 0.4 }]) {
    const c = fromSpectrum(pick, SPECTRUM);
    const back = toSpectrum(c.hex, SPECTRUM);
    assert.ok(Math.abs(back.light - pick.light) < 0.02, `light ${back.light}`);
    assert.ok(Math.abs(back.intensity - pick.intensity) < 0.05, `intensity ${back.intensity}`);
    assert.ok(Math.abs(((back.hue - pick.hue + 540) % 360) - 180) < 2, `hue ${back.hue}`);
  }
});

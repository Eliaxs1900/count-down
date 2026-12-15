/*!
 * Pleno · scripts/icons.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Dibuja los iconos de la app (SVG y PNG) sin dependencias: las formas se
 * describen con distancias (SDF), se rasterizan con suavizado y se guardan
 * como PNG con node:zlib. El mismo dibujo sirve de base para iOS y Android.
 *
 * Uso: node scripts/icons.ts   (escribe en src/icons/)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'icons');
mkdirSync(out, { recursive: true });

// La marca, en una rejilla de 32 × 32: fondo tinta, aro claro y un cuarto de tiempo en color.
const INK = '#14302a';
const PAPER = '#f6f5f1';
const ACCENT = '#ff5a52';
const RING_R = 8.4;
const RING_W = 2.2;
const PIE_R = 6.4;

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;

/** Distancia con signo a un rectángulo redondeado centrado (negativa dentro). */
function roundRect(x: number, y: number, half: number, r: number) {
  const qx = Math.abs(x) - half + r;
  const qy = Math.abs(y) - half + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function draw(size: number, corner: number, mark = 1) {
  const S = 4; // 4 × 4 muestras por píxel
  const px = new Uint8Array(size * size * 4);
  const [bg, ring, pie] = [rgb(INK), rgb(PAPER), rgb(ACCENT)];
  const k = 32 / size;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let a = 0;
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          const x = (i + (sx + 0.5) / S) * k - 16;
          const y = (j + (sy + 0.5) / S) * k - 16;
          if (roundRect(x, y, 16, corner) > 0) continue;
          let c = bg;
          const mx = x / mark;
          const my = y / mark;
          const d = Math.hypot(mx, my);
          if (Math.abs(d - RING_R) <= RING_W / 2) c = ring;
          else if (d <= PIE_R && mx >= 0 && my <= 0) c = pie;
          a++;
          r += c[0];
          g += c[1];
          b += c[2];
        }
      }
      const o = (j * size + i) * 4;
      if (a) {
        px[o] = Math.round(r / a);
        px[o + 1] = Math.round(g / a);
        px[o + 2] = Math.round(b / a);
        px[o + 3] = Math.round((255 * a) / (S * S));
      }
    }
  }
  return png(size, px);
}

function png(size: number, rgba: Uint8Array) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    Buffer.from(rgba.buffer, y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1);
  }
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8); // 8 bits, RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9.5" fill="${INK}"/><circle cx="16" cy="16" r="${RING_R}" fill="none" stroke="${PAPER}" stroke-width="${RING_W}"/><path d="M16 16V${16 - PIE_R}A${PIE_R} ${PIE_R} 0 0 1 ${16 + PIE_R} 16Z" fill="${ACCENT}"/></svg>\n`;

const files: [string, Buffer | string][] = [
  ['icon.svg', svg],
  ['icon-192.png', draw(192, 7)], // «any»: esquinas redondeadas
  ['icon-512.png', draw(512, 7)],
  ['icon-maskable-512.png', draw(512, 0)], // a sangre; la marca ya cae dentro de la zona segura (40 %)
  ['apple-touch-icon.png', draw(180, 0)], // iOS redondea por su cuenta
];
for (const [name, data] of files) writeFileSync(join(out, name), data);
console.log(`✓ ${files.length} iconos en src/icons/`);

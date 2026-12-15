/*!
 * Pleno · visuals/sdk/glsl.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · trozos de shader comunes (GLSL ES 3.0) para pintar con campos
 * de distancia: unión suave entre formas y borde suavizado de un píxel.
 */const a=`
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}`,t=`
float cover(float d, float px) { return clamp(0.5 - d / px, 0.0, 1.0); }`;export{t as COVER,a as SMIN};
//# sourceMappingURL=glsl.js.map

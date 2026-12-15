/*!
 * Pleno · visuals/hourglass/gl.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * La clepsidra pintada por la GPU (WebGL2). Un solo triángulo cubre el
 * lienzo y un shader decide cada píxel con campos de distancia: el vaso, las
 * dos superficies con su oleaje, la gota que se forma y las que caen. Las
 * gotas se funden entre sí y con el fondo con una unión suave, como un
 * líquido de verdad, y los bordes salen suavizados sin multimuestreo.
 */import{rgba as L}from"../sdk/color.js";import{glFor as F}from"../sdk/gl.js";import{COVER as j,SMIN as Y}from"../sdk/glsl.js";import{fitScale as k}from"./draw.js";import{bottomLevel as O,COLS as i,EXIT_Y as A,halfTable as T,halfWidth as y,NECK as B,NECK_Y as I,topLevel as M}from"./sim.js";const t=256,n=36,f=Math.ceil(i/4),R=`#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_center;            // centro del vaso, en píxeles del búfer
uniform float u_scale;            // píxeles del búfer por unidad del vaso
uniform float u_angle;            // giro al repetir
uniform float u_line;             // grosor del cristal, en píxeles del búfer
uniform vec4 u_ink;               // color, de 0 a 1
uniform vec4 u_half[${t+4>>2}]; // medio ancho del bulbo, ${t+1} muestras
uniform vec4 u_upper[${f}];
uniform vec4 u_lower[${f}];
uniform vec4 u_levels;            // y arriba, y abajo, medio ancho arriba, medio ancho abajo
uniform vec2 u_pendant;           // radio y centro de la gota que cuelga (radio 0: no hay)
uniform vec4 u_drops[${n}];        // y, radio, vaivén
uniform int u_count;

out vec4 o_color;

const float NECK_Y = ${I.toFixed(4)};
const float NECK = ${B.toFixed(4)};
const float COLS_1 = ${(i-1).toFixed(1)};

float at(int i) { return u_half[i >> 2][i & 3]; }

float halfS(float s) {
  float f = clamp(s, 0.0, NECK_Y) / NECK_Y * ${t.toFixed(1)};
  int i = min(int(f), ${t-1});
  return mix(at(i), at(i + 1), f - float(i));
}

// Distancia con signo al interior del vaso (negativa dentro).
float vessel(vec2 p) {
  float s = p.y <= NECK_Y ? p.y : 1.0 - p.y;
  float h = halfS(s);
  float e = 0.002;
  float slope = (halfS(s + e) - halfS(max(s - e, 0.0))) / (2.0 * e);
  float side = (abs(p.x) - h) / sqrt(1.0 + slope * slope);
  float caps = max(-p.y, p.y - 1.0);
  return max(side, caps);
}

float waveU(float t) {
  float f = clamp(t, 0.0, COLS_1);
  int i = min(int(f), ${i-2});
  int j = i + 1;
  return mix(u_upper[i >> 2][i & 3], u_upper[j >> 2][j & 3], f - float(i));
}

float waveL(float t) {
  float f = clamp(t, 0.0, COLS_1);
  int i = min(int(f), ${i-2});
  int j = i + 1;
  return mix(u_lower[i >> 2][i & 3], u_lower[j >> 2][j & 3], f - float(i));
}

${Y}
${j}

// Cono redondeado vertical: de (0, 0) con radio r1 a (0, h) con radio r2.
float roundCone(vec2 p, float r1, float r2, float h) {
  vec2 q = vec2(abs(p.x), p.y);
  float b = (r1 - r2) / h;
  float a = sqrt(max(1.0 - b * b, 0.0));
  float k = dot(q, vec2(-b, a));
  if (k < 0.0) return length(q) - r1;
  if (k > a * h) return length(q - vec2(0.0, h)) - r2;
  return dot(q, vec2(a, b)) - r1;
}

void main() {
  // Del píxel a unidades del vaso (y hacia abajo, cuello en y = 0,5).
  vec2 q = gl_FragCoord.xy - u_center;
  q.y = -q.y;
  float c = cos(u_angle), s = sin(u_angle);
  vec2 p = vec2(q.x * c + q.y * s, -q.x * s + q.y * c) / u_scale + vec2(0.0, NECK_Y);
  float px = 1.0 / u_scale;

  float glass = vessel(p);

  // Líquido de arriba: bajo su superficie y sobre el cuello.
  float liquid = 1e3;
  if (u_levels.x < 1.0) {
    float w = max(u_levels.z, 1e-4);
    float surf = u_levels.x - waveU((p.x + w) / (2.0 * w) * COLS_1);
    liquid = max(max(surf - p.y, p.y - (NECK_Y + 0.002)), glass);
  }

  // Abajo: el fondo, la gota que cuelga y las que caen, fundidos.
  float lower = 1e3;
  if (u_levels.y < 1.5) {
    float w = max(u_levels.w, 1e-4);
    lower = u_levels.y - waveL((p.x + w) / (2.0 * w) * COLS_1) - p.y;
  }
  if (u_pendant.x > 0.0) {
    float r = u_pendant.x;
    float h = max(u_pendant.y - NECK_Y, abs(r - NECK) + 1e-4);
    lower = smin(lower, roundCone(p - vec2(0.0, NECK_Y), NECK * 0.95, r, h), 0.012);
  }
  for (int i = 0; i < ${n}; i++) {
    if (i >= u_count) break;
    vec4 d = u_drops[i];
    vec2 radii = d.y * vec2(1.05 + d.z, 0.95 - d.z);
    vec2 e = (p - vec2(0.0, d.x)) / radii;
    float dist = (length(e) - 1.0) * min(radii.x, radii.y);
    lower = smin(lower, dist, 0.014);
  }
  lower = max(max(lower, glass), NECK_Y - 0.002 - p.y);
  liquid = min(liquid, lower);

  // Capas, todas del mismo color: velo (el otro líquido), líquido y cristal.
  float veil = 0.08 * cover(glass, px);
  float body = cover(liquid, px);
  float edge = 0.3 * clamp(u_line * 0.5 - abs(glass) / px + 0.5, 0.0, 1.0);
  float a = veil;
  a = body + a * (1.0 - body);
  a = edge + a * (1.0 - edge);
  a *= u_ink.a;
  o_color = vec4(u_ink.rgb * a, a);
}`,D=(()=>{const e=T(t),r=new Float32Array((t+4>>2)*4);return r.set(e),r})(),w=new Float32Array(f*4),x=new Float32Array(f*4),g=new Float32Array(n*4),b=new WeakSet;function P(e,{canvas:r,width:C,height:q,dpr:d,ink:E}){const p=F(r,R);if(!p)return!1;const{gl:o,uniform:a,program:_}=p;b.has(_)||(o.uniform4fv(a("u_half"),D),b.add(_)),o.viewport(0,0,r.width,r.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT);const m=e.angle,v=k(C,q,m)*d;if(!(v>0))return!0;w.set(e.upper.h),x.set(e.lower.h);let l=0;for(const c of e.drops){if(l>=n)break;g.set([c.y,c.r,Math.sin(c.phase)*.07,0],l*4),l++}const u=e.shownTop>1e-7?M(e.shownTop):2,s=e.shownBottom>1e-7?O(e.shownBottom):2,h=e.pendant>1e-8?Math.sqrt(e.pendant/Math.PI):0,[S,N,$,K]=L(E);return o.uniform2f(a("u_center"),r.width/2,r.height/2),o.uniform1f(a("u_scale"),v),o.uniform1f(a("u_angle"),m),o.uniform1f(a("u_line"),1.5*d),o.uniform4f(a("u_ink"),S,N,$,K),o.uniform4fv(a("u_upper"),w),o.uniform4fv(a("u_lower"),x),o.uniform4f(a("u_levels"),u,s,u<1?y(u):0,s<1.5?y(s):0),o.uniform2f(a("u_pendant"),h,A+h*.85),o.uniform4fv(a("u_drops"),g),o.uniform1i(a("u_count"),l),o.drawArrays(o.TRIANGLES,0,3),!0}export{P as drawHourglassGL};
//# sourceMappingURL=gl.js.map

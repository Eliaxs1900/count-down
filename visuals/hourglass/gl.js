/*!
 * Pleno · visuals/hourglass/gl.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * La clepsidra pintada por la GPU (WebGL2). Un solo triángulo cubre el
 * lienzo y un shader decide cada píxel con campos de distancia: el vaso, las
 * dos superficies con su oleaje, la gota colgante con su perfil de
 * equilibrio, la que se suelta, las que caen y el hilo de la miel. Al
 * fundirse, la gota y el fondo se unen con un puente suave, como un líquido
 * de verdad, y los bordes salen suavizados sin multimuestreo.
 */import{rgba as K}from"../sdk/color.js";import{glFor as O}from"../sdk/gl.js";import{COVER as W,SMIN as Y}from"../sdk/glsl.js";import{fitScale as B}from"./draw.js";import{bottomLevel as P,COLS as f,dropBlend as T,halfTable as M,halfWidth as v,NECK as R,NECK_Y as b,pinchWidth as I,PROFILE_N as n,topLevel as D}from"./sim.js";const r=256,s=24,p=Math.ceil(f/4),c=Math.ceil((n+1)/4),U=`#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_center;            // centro del vaso, en píxeles del búfer
uniform float u_scale;            // píxeles del búfer por unidad del vaso
uniform float u_angle;            // giro al repetir
uniform float u_line;             // grosor del cristal, en píxeles del búfer
uniform vec4 u_ink;               // color, de 0 a 1
uniform vec4 u_half[${r+4>>2}]; // medio ancho del bulbo, ${r+1} muestras
uniform vec4 u_upper[${p}];
uniform vec4 u_lower[${p}];
uniform vec4 u_levels;            // y arriba, y abajo, medio ancho arriba, medio ancho abajo
uniform vec4 u_hang[${c}];    // gota colgante: medio ancho² del cuello al ápice
uniform float u_hangH;            // su alto (0: no hay)
uniform vec4 u_bulb;              // estrangulándose: y del bulbo, radio, alargamiento, medio ancho del hilo
uniform vec2 u_neck;              // el hilo que la une: de y a y
uniform vec4 u_thread[${c}];  // hilo de miel: medio ancho² de arriba abajo
uniform vec2 u_span;              // y de arriba y de abajo del hilo (iguales: no hay)
uniform vec4 u_drops[${s}];        // y, radio, alargamiento, radio de la unión suave
uniform int u_count;

out vec4 o_color;

const float NECK_Y = ${b.toFixed(4)};
const float NECK = ${R.toFixed(4)};
const float COLS_1 = ${(f-1).toFixed(1)};
const float SHAPE_N = ${n.toFixed(1)};

float at(int i) { return u_half[i >> 2][i & 3]; }

float halfS(float s) {
  float f = clamp(s, 0.0, NECK_Y) / NECK_Y * ${r.toFixed(1)};
  int i = min(int(f), ${r-1});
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
  int i = min(int(f), ${f-2});
  int j = i + 1;
  return mix(u_upper[i >> 2][i & 3], u_upper[j >> 2][j & 3], f - float(i));
}

float waveL(float t) {
  float f = clamp(t, 0.0, COLS_1);
  int i = min(int(f), ${f-2});
  int j = i + 1;
  return mix(u_lower[i >> 2][i & 3], u_lower[j >> 2][j & 3], f - float(i));
}

// Medio ancho de un perfil en t (muestras). Se interpola el cuadrado: cerca
// del ápice el perfil es un arco (ancho² lineal en la altura) y no sale en pico.
float hangW(float t) {
  float f = clamp(t, 0.0, SHAPE_N);
  int i = min(int(f), ${n-1});
  int j = i + 1;
  return sqrt(max(mix(u_hang[i >> 2][i & 3], u_hang[j >> 2][j & 3], f - float(i)), 0.0));
}

float threadW(float t) {
  float f = clamp(t, 0.0, SHAPE_N);
  int i = min(int(f), ${n-1});
  int j = i + 1;
  return sqrt(max(mix(u_thread[i >> 2][i & 3], u_thread[j >> 2][j & 3], f - float(i)), 0.0));
}

// Un cuerpo de perfil w(y) entre y0 e y1, con la distancia corregida por la pendiente.
float hanging(vec2 p) {
  float h = u_hangH;
  float y = p.y - NECK_Y;
  float dt = h / SHAPE_N;
  float t = y / dt;
  float slope = (hangW(t + 0.5) - hangW(t - 0.5)) / dt;
  float side = (abs(p.x) - hangW(t)) / sqrt(1.0 + slope * slope);
  // Sube un poco por el cuello para unirse al líquido de arriba.
  return max(side, max(-y - 0.006, y - h));
}

float thread(vec2 p, float px) {
  float top = u_span.x;
  float bottom = u_span.y;
  float dt = (bottom - top) / SHAPE_N;
  float t = (p.y - top) / dt;
  // Más fino que un píxel se pinta como una línea de medio píxel: se sigue viendo.
  float w = max(threadW(t), 0.35 * px);
  return max(abs(p.x) - w, max(top - p.y, p.y - bottom));
}

// Elipse de área πr²: alargada en vertical si e > 0.
float drop(vec2 p, float y, float r, float e) {
  vec2 radii = r * vec2(inversesqrt(1.0 + e), sqrt(1.0 + e));
  vec2 q = (p - vec2(0.0, y)) / radii;
  return (length(q) - 1.0) * min(radii.x, radii.y);
}

${Y}
${W}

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

  // Abajo: el fondo, la gota que cuelga, la que se suelta, las que caen y el hilo.
  float lower = 1e3;
  if (u_levels.y < 1.5) {
    float w = max(u_levels.w, 1e-4);
    lower = u_levels.y - waveL((p.x + w) / (2.0 * w) * COLS_1) - p.y;
  }
  if (u_hangH > 0.0) lower = smin(lower, hanging(p), 0.004);
  if (u_bulb.y > 0.0) {
    float b = drop(p, u_bulb.x, u_bulb.y, u_bulb.z);
    if (u_bulb.w > 0.0) {
      float seg = length(p - vec2(0.0, clamp(p.y, u_neck.x, u_neck.y))) - u_bulb.w;
      b = smin(b, seg, 0.008);
    }
    lower = smin(lower, b, 0.006);
  }
  if (u_span.y > u_span.x) lower = smin(lower, thread(p, px), 0.008);
  for (int i = 0; i < ${s}; i++) {
    if (i >= u_count) break;
    vec4 d = u_drops[i];
    lower = smin(lower, drop(p, d.x, d.y, d.z), d.w);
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
}`,V=(()=>{const o=M(r),t=new Float32Array((r+4>>2)*4);return t.set(o),t})(),x=new Float32Array(p*4),w=new Float32Array(p*4),q=new Float32Array(c*4),S=new Float32Array(c*4),E=new Float32Array(s*4),C=new WeakSet;function Z(o,{canvas:t,width:N,height:$,dpr:m,ink:j}){const h=O(t,U);if(!h)return!1;const{gl:e,uniform:a,program:y}=h;C.has(y)||(e.uniform4fv(a("u_half"),V),C.add(y)),e.viewport(0,0,t.width,t.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT);const A=o.angle,g=B(N,$)*m;if(!(g>0))return!0;x.set(o.upper.h),w.set(o.lower.h);for(let l=0;l<=n;l++)q[l]=o.pendantShape[l]**2,S[l]=o.threadShape[l]**2;let u=0;for(const l of o.drops){if(u>=s)break;E.set([l.y,l.r,l.e,T(l)],u*4),u++}const d=o.shownTop>1e-7?D(o.shownTop):2,_=o.shownBottom>1e-7?P(o.shownBottom):2,[F,L,H,k]=K(j);e.uniform2f(a("u_center"),t.width/2,t.height/2),e.uniform1f(a("u_scale"),g),e.uniform1f(a("u_angle"),A),e.uniform1f(a("u_line"),1.5*m),e.uniform4f(a("u_ink"),F,L,H,k),e.uniform4fv(a("u_upper"),x),e.uniform4fv(a("u_lower"),w),e.uniform4f(a("u_levels"),d,_,d<1?v(d):0,_<1.5?v(_):0),e.uniform4fv(a("u_hang"),q),e.uniform1f(a("u_hangH"),o.pendant>1e-9?o.pendantHeight:0);const i=o.pinch;return i?(e.uniform4f(a("u_bulb"),i.y,i.r,.3,I(i)),e.uniform2f(a("u_neck"),b+o.pendantHeight*.5,i.y)):e.uniform4f(a("u_bulb"),0,0,0,0),e.uniform4fv(a("u_thread"),S),e.uniform2f(a("u_span"),o.threadTop,o.threadBottom),e.uniform4fv(a("u_drops"),E),e.uniform1i(a("u_count"),u),e.drawArrays(e.TRIANGLES,0,3),!0}export{Z as drawHourglassGL};
//# sourceMappingURL=gl.js.map

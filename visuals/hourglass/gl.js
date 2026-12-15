/*!
 * Pleno · visuals/hourglass/gl.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * La clepsidra pintada por la GPU (WebGL2). Un solo triángulo cubre el
 * lienzo y un shader decide cada píxel con campos de distancia: el vaso, las
 * dos superficies con su oleaje, la gota colgante con su perfil de
 * equilibrio, la que se suelta, las que caen y el chorro. Al fundirse, la
 * gota y el fondo se unen con un puente suave, como un líquido de verdad, y
 * los bordes salen suavizados sin multimuestreo. La gota que cae deja la
 * estela de lo que recorre con el obturador abierto.
 *
 * Solo pinta: todo lo que hay en el instante le llega en la escena (sim.ts).
 */import{rgba as D}from"../sdk/color.js";import{glFor as M}from"../sdk/gl.js";import{COVER as S,SMIN as U}from"../sdk/glsl.js";import{fitScale as K}from"./draw.js";import{COLS as c,DOME as $,PROFILE_N as d}from"./sim.js";import{NECK as O,NECK_Y as P}from"./vessel.js";const u=24,p=Math.ceil(c/4),m=Math.ceil((d+1)/4),k=`#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_center;            // centro del vaso, en píxeles del búfer
uniform float u_scale;            // píxeles del búfer por unidad del vaso
uniform float u_angle;            // giro al repetir
uniform vec4 u_surface;           // «abajo» de las superficies (x, y) y el centro de sus cuerdas, arriba y abajo
uniform vec2 u_fall;              // «abajo» de lo que cuelga y cae: la gravedad, en el marco del vaso
uniform float u_line;             // grosor del cristal, en píxeles del búfer
uniform vec4 u_ink;               // color, de 0 a 1
uniform sampler2D u_glass;        // distancia con signo al cristal, en un cuarto del vaso (vessel.ts)
uniform vec3 u_glassMap;          // x e y de su primera muestra, y muestras por unidad
uniform sampler2D u_glassFrom;    // la del vaso de antes, mientras cambia de forma
uniform vec3 u_glassMapFrom;
uniform float u_morph;            // de 0 (el de antes) a 1 (el de ahora)
uniform vec4 u_upper[${p}];
uniform vec4 u_lower[${p}];
uniform vec4 u_levels;            // y arriba, y abajo, medio ancho arriba, medio ancho abajo
uniform float u_topDome;          // lo que se abomba arriba en el centro
uniform vec4 u_hang[${m}];    // gota colgante: medio ancho² del cuello al ápice
uniform float u_hangH;            // su alto (0: no hay)
uniform vec4 u_bridge;            // el cuello que se rompe: y y medio ancho arriba, y y medio ancho abajo
uniform float u_bridgeBlend;
uniform vec4 u_thread[${m}];  // el chorro: medio ancho² de arriba abajo
uniform vec2 u_span;              // y de arriba y de abajo del chorro (iguales: no hay)
uniform vec4 u_drops[${u}];        // y, radio, alargamiento, radio de la unión suave
uniform float u_trail[${u}];       // lo que baja cada una con el obturador abierto (0: sin estela)
uniform int u_count;

out vec4 o_color;

const float NECK_Y = ${P.toFixed(4)};
const float NECK = ${O.toFixed(4)};
const float DOME = ${$.toFixed(5)};
const float COLS_1 = ${(c-1).toFixed(1)};
const float SHAPE_N = ${d.toFixed(1)};

// La distancia de un campo en q (dentro de su rejilla, interpolada; fuera, la del borde más lo que falte).
float field(sampler2D tex, vec3 map, vec2 q) {
  vec2 size = vec2(textureSize(tex, 0));
  vec2 f = (q - map.xy) * map.z;
  vec2 c = clamp(f, vec2(0.0), size - 1.0);
  return texture(tex, (c + 0.5) / size).r + length(f - c) / map.z;
}

// Distancia con signo al interior del vaso (negativa dentro). Es simétrico a
// los lados y entre los dos bulbos: basta un cuarto. Mientras cambia de
// forma se mezclan las distancias de los dos vasos.
float vessel(vec2 p) {
  vec2 q = vec2(abs(p.x), p.y <= NECK_Y ? p.y : 2.0 * NECK_Y - p.y);
  float d = field(u_glass, u_glassMap, q);
  if (u_morph < 1.0) d = mix(field(u_glassFrom, u_glassMapFrom, q), d, u_morph);
  return d;
}

float waveU(float t) {
  float f = clamp(t, 0.0, COLS_1);
  int i = min(int(f), ${c-2});
  int j = i + 1;
  return mix(u_upper[i >> 2][i & 3], u_upper[j >> 2][j & 3], f - float(i));
}

float waveL(float t) {
  float f = clamp(t, 0.0, COLS_1);
  int i = min(int(f), ${c-2});
  int j = i + 1;
  return mix(u_lower[i >> 2][i & 3], u_lower[j >> 2][j & 3], f - float(i));
}

// Medio ancho de un perfil en t (muestras). Se interpola el cuadrado: cerca
// del ápice el perfil es un arco (ancho² lineal en la altura) y no sale en pico.
float hangW(float t) {
  float f = clamp(t, 0.0, SHAPE_N);
  int i = min(int(f), ${d-1});
  int j = i + 1;
  return sqrt(max(mix(u_hang[i >> 2][i & 3], u_hang[j >> 2][j & 3], f - float(i)), 0.0));
}

float threadW(float t) {
  float f = clamp(t, 0.0, SHAPE_N);
  int i = min(int(f), ${d-1});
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
  // Sube un poco por el cuello para unirse al líquido de arriba (o abombarse en la boca).
  return max(side, max(-y - 0.008, y - h));
}

// El chorro: un perfil de arriba abajo.
float thread(vec2 p, float px) {
  float top = u_span.x;
  float bottom = u_span.y;
  float dt = (bottom - top) / SHAPE_N;
  float t = (p.y - top) / dt;
  // Más fino que un píxel se pinta como una línea de medio píxel: se sigue viendo.
  float w = max(threadW(t), 0.35 * px);
  float slope = (threadW(t + 0.5) - threadW(t - 0.5)) / dt;
  return max((abs(p.x) - w) / sqrt(1.0 + slope * slope), max(top - p.y, p.y - bottom));
}

// Cono redondeado vertical: de (0, 0) con radio r1 a (0, h) con radio r2.
float roundCone(vec2 p, float r1, float r2, float h) {
  vec2 q = vec2(abs(p.x), p.y);
  float b = clamp((r1 - r2) / h, -0.99, 0.99);
  float a = sqrt(max(1.0 - b * b, 0.0));
  float k = dot(q, vec2(-b, a));
  if (k < 0.0) return length(q) - r1;
  if (k > a * h) return length(q - vec2(0.0, h)) - r2;
  return dot(q, vec2(a, b)) - r1;
}

// Elipse de área πr²: alargada en vertical si e > 0.
float drop(vec2 p, float y, float r, float e) {
  vec2 radii = r * vec2(inversesqrt(1.0 + e), sqrt(1.0 + e));
  vec2 q = (p - vec2(0.0, y)) / radii;
  return (length(q) - 1.0) * min(radii.x, radii.y);
}

${U}
${S}

// Lo que cubre una gota que baja L mientras el obturador está abierto: la
// media de su cobertura en posiciones repartidas por el recorrido, una cada
// medio píxel para que no se vean copias (como un búfer de acumulación,
// solo cerca de la gota).
float smear(vec2 p, vec4 d, float L, float px) {
  float reach = d.y * 1.5 + px;
  if (abs(p.x) > reach || p.y < d.x - L - reach || p.y > d.x + reach) return 0.0;
  int n = int(clamp(ceil(2.0 * L / px), 2.0, 64.0));
  float c = 0.0;
  for (int k = 0; k < 64; k++) {
    if (k >= n) break;
    c += cover(drop(p, d.x - L * (1.0 - (float(k) + 0.5) / float(n)), d.y, d.z), px);
  }
  return c / float(n);
}

void main() {
  // Del píxel a unidades del vaso (y hacia abajo, cuello en y = 0,5).
  vec2 q = gl_FragCoord.xy - u_center;
  q.y = -q.y;
  float c = cos(u_angle), s = sin(u_angle);
  vec2 p = vec2(q.x * c + q.y * s, -q.x * s + q.y * c) / u_scale + vec2(0.0, NECK_Y);
  float px = 1.0 / u_scale;

  float glass = vessel(p);

  // Las superficies van según su «abajo» (horizontales en el mundo aunque el
  // vaso gire o el móvil se incline), con la distancia al cuello y el lado;
  // lo que cuelga y cae, según la gravedad (pf: como p, pero con ella hacia
  // abajo). Derecho, down = p.y − NECK_Y, side = p.x y pf = p.
  vec2 r = p - vec2(0.0, NECK_Y);
  float down = dot(r, u_surface.xy);
  float side = dot(r, vec2(u_surface.y, -u_surface.x));
  vec2 pf = vec2(dot(r, vec2(u_fall.y, -u_fall.x)), dot(r, u_fall) + NECK_Y);

  // Líquido de arriba: bajo su superficie y sobre el cuello.
  float liquid = 1e3;
  if (u_levels.x < 1.0) {
    float w = max(u_levels.z, 1e-4);
    float sx = side - u_surface.z;
    float surf = (u_levels.x - NECK_Y) - waveU((sx + w) / (2.0 * w) * COLS_1) - u_topDome * max(1.0 - (sx * sx) / (w * w), 0.0);
    liquid = max(max(surf - down, p.y - (NECK_Y + 0.002)), glass);
  }

  // Abajo: el fondo, la gota que cuelga, el cuello que se rompe, el chorro y las que caen.
  float lower = 1e3;
  if (u_levels.y < 1.5) {
    float w = max(u_levels.w, 1e-4);
    float sx = side - u_surface.w;
    lower = (u_levels.y - NECK_Y) - waveL((sx + w) / (2.0 * w) * COLS_1) - down;
  }
  if (u_hangH > 0.0) lower = smin(lower, hanging(pf), 0.004);
  if (u_bridge.y > 0.0) {
    float h = u_bridge.z - u_bridge.x;
    if (h > 0.0) lower = smin(lower, roundCone(pf - vec2(0.0, u_bridge.x), u_bridge.y, max(u_bridge.w, 1e-6), h), u_bridgeBlend);
  }
  if (u_span.y > u_span.x) lower = smin(lower, thread(pf, px), 0.006);
  // Las que caen deprisa, con estela (lejos de todo: no se unen a nada).
  float trail = 0.0;
  for (int i = 0; i < ${u}; i++) {
    if (i >= u_count) break;
    vec4 d = u_drops[i];
    float L = u_trail[i];
    if (L > 0.5 * px) trail = 1.0 - (1.0 - trail) * (1.0 - smear(pf, d, L, px));
    else lower = smin(lower, drop(pf, d.x, d.y, d.z), d.w);
  }
  // Arriba acaba en la boca del cuello, abombado (boca abajo, al girar, sin bulto).
  float dome = DOME * smoothstep(0.0, 0.5, u_fall.y);
  lower = max(max(lower, glass), NECK_Y - 0.002 - dome * max(1.0 - (p.x * p.x) / (NECK * NECK), 0.0) - p.y);
  liquid = min(liquid, lower);

  // Capas, todas del mismo color: velo (el otro líquido), líquido y cristal.
  float veil = 0.08 * cover(glass, px);
  float body = 1.0 - (1.0 - cover(liquid, px)) * (1.0 - trail * cover(glass, px));
  float edge = 0.3 * clamp(u_line * 0.5 - abs(glass) / px + 0.5, 0.0, 1.0);
  float a = veil;
  a = body + a * (1.0 - body);
  a = edge + a * (1.0 - edge);
  a *= u_ink.a;
  o_color = vec4(u_ink.rgb * a, a);
}`,g=new Float32Array(p*4),E=new Float32Array(p*4),w=new Float32Array(m*4),q=new Float32Array(m*4),T=new Float32Array(u*4),C=new Float32Array(u),L=new WeakMap;function j(e,l,n){let i=L.get(l);i||L.set(l,i=new Map);let t=i.get(n);if(t)return t;const f=n.field;return t=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R16F,f.width,f.height,0,e.RED,e.FLOAT,f.data),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),i.set(n,t),t}function B(e,{canvas:l,width:n,height:i,dpr:t,ink:f}){const x=M(l,k);if(!x)return!1;const{gl:a,uniform:o,program:b}=x,_=e.vessel,v=e.from??_;a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,j(a,b,v)),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,j(a,b,_)),a.viewport(0,0,l.width,l.height),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT);const h=K(n,i)*t;if(!(h>0))return!0;g.set(e.upper),E.set(e.lower);for(let r=0;r<=d;r++)w[r]=e.hang[r]**2,q[r]=e.thread[r]**2;let s=0;for(const r of e.drops){if(s>=u)break;T.set([r.y,r.r,r.e,r.blend],s*4),C[s]=r.trail,s++}const[N,A,R,F]=D(f),y=r=>[r.field.x0,r.field.y0,1/r.field.step];return a.uniform1i(o("u_glass"),0),a.uniform1i(o("u_glassFrom"),1),a.uniform3f(o("u_glassMap"),...y(_)),a.uniform3f(o("u_glassMapFrom"),...y(v)),a.uniform1f(o("u_morph"),e.from?e.morph:1),a.uniform2f(o("u_center"),l.width/2,l.height/2),a.uniform1f(o("u_scale"),h),a.uniform1f(o("u_angle"),e.angle),a.uniform4f(o("u_surface"),e.surface[0],e.surface[1],e.topMid,e.bottomMid),a.uniform2f(o("u_fall"),e.fall[0],e.fall[1]),a.uniform1f(o("u_line"),1.5*t),a.uniform4f(o("u_ink"),N,A,R,F),a.uniform4fv(o("u_upper"),g),a.uniform4fv(o("u_lower"),E),a.uniform4f(o("u_levels"),e.top,e.bottom,e.topHalf,e.bottomHalf),a.uniform1f(o("u_topDome"),e.topDome),a.uniform4fv(o("u_hang"),w),a.uniform1f(o("u_hangH"),e.hangH),a.uniform4fv(o("u_bridge"),e.bridge),a.uniform1f(o("u_bridgeBlend"),e.bridgeBlend),a.uniform4fv(o("u_thread"),q),a.uniform2f(o("u_span"),e.threadTop,e.threadBottom),a.uniform4fv(o("u_drops"),T),a.uniform1fv(o("u_trail"),C),a.uniform1i(o("u_count"),s),a.drawArrays(a.TRIANGLES,0,3),!0}export{B as drawHourglassGL};
//# sourceMappingURL=gl.js.map

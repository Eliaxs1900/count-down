/*!
 * Pleno · visuals/curtain/index.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Cortina: el color cruza la pantalla de izquierda a derecha y marca el
 * porcentaje del tiempo pasado, con una marca fina en cada 10 % (más larga en
 * el 50 %). Va sobre toda la pantalla mezclada por diferencia: donde pasa,
 * primario y negro se intercambian, así que los números siguen leyéndose
 * enteros, mitad de un color y mitad del otro.
 */import{swapColor as h}from"../sdk/color.js";import{glFor as m}from"../sdk/gl.js";class p{shown=0;#e=0;#t=0;#o=!1;settle(t){this.shown=this.#e=Math.min(1,Math.max(0,t)),this.#t=0,this.#o=!0}step({progress:t,status:l,dt:i}){const r=Math.min(1,Math.max(0,t));this.#o||this.settle(r),i>0&&(this.#t+=((r-this.#e)/i-this.#t)*Math.min(1,i/.5)),this.#e=r;const s=r-this.shown;return Math.abs(s)<.01?this.shown=r:this.shown+=s*(1-Math.exp(-i/.18)),Math.abs(r-this.shown)>1e-4||l==="running"&&Math.abs(this.#t)>.003}}const g=`#version 300 es
precision highp float;
uniform vec2 u_size;      // píxeles del búfer
uniform float u_edge;     // borde de la cortina, en píxeles del búfer
uniform float u_tick;     // largo de la marca, en píxeles del búfer
uniform float u_line;     // grosor de la marca
uniform vec4 u_color;
out vec4 o_color;

void main() {
  vec2 p = vec2(gl_FragCoord.x, u_size.y - gl_FragCoord.y);
  float curtain = clamp(u_edge - p.x + 0.5, 0.0, 1.0);
  // Marcas cada 10 %: finas, arriba; la del 50 % es más larga.
  float step = u_size.x / 10.0;
  float k = floor(p.x / step + 0.5);
  float dx = abs(p.x - k * step);
  float len = (k == 5.0 ? 2.0 : 1.0) * u_tick;
  float tick = (k > 0.0 && k < 10.0) ? clamp(u_line * 0.5 - dx + 0.5, 0.0, 1.0) * clamp(len - p.y + 0.5, 0.0, 1.0) : 0.0;
  // Dentro de la cortina la marca se recorta: sigue viéndose, en el otro color.
  float a = abs(curtain - tick * 0.55);
  o_color = vec4(u_color.rgb * a, a);
}`;function d(a,{canvas:t,dpr:l,ink:i,ground:r}){const s=m(t,g);if(!s)return!1;const{gl:o,uniform:e}=s;o.viewport(0,0,t.width,t.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT);const[c,f,u]=h(i,r);return o.uniform2f(e("u_size"),t.width,t.height),o.uniform1f(e("u_edge"),a.shown*t.width),o.uniform1f(e("u_tick"),7*l),o.uniform1f(e("u_line"),1.25*l),o.uniform4f(e("u_color"),c,f,u,1),o.drawArrays(o.TRIANGLES,0,3),!0}function _(a,{canvas:t,width:l,height:i,dpr:r,ink:s,ground:o}){const e=t.getContext("2d");if(!e)return;e.setTransform(r,0,0,r,0,0),e.clearRect(0,0,l,i);const[c,f,u]=h(s,o).map(n=>Math.round(n*255));e.fillStyle=`rgb(${c} ${f} ${u})`,e.fillRect(0,0,a.shown*l,i),e.globalAlpha=.55,e.globalCompositeOperation="xor";for(let n=1;n<10;n++)e.fillRect(n*l/10-.625,0,1.25,n===5?14:7);e.globalCompositeOperation="source-over",e.globalAlpha=1}const w={id:"curtain",name:{es:"Cortina",en:"Curtain"},layout:"cover",aspect:1,icon:"M4.5 6.5h15v11h-15zM11.5 6.5v11M6.5 6.5v11M9 6.5v11",create(){const a=new p;return{step:t=>a.step(t),draw:t=>{d(a,t)||_(a,t)},settle:t=>a.settle(t)}}};export{p as CurtainSim,w as curtain};
//# sourceMappingURL=index.js.map

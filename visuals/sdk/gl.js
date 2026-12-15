/*!
 * Pleno · visuals/sdk/gl.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · GPU: un contexto WebGL2 por lienzo y, dentro, un programa por
 * shader, que cubre toda la caja con un triángulo. Varias visuales pueden
 * turnarse en el mismo lienzo: cada una recibe el suyo. Se rehacen si el
 * sistema pierde el contexto. Devuelve null si no hay GPU (y la visual pinta en 2D).
 */const i=new WeakMap;function u(e,n,r){const t=e.createShader(n);return t?(e.shaderSource(t,r),e.compileShader(t),e.getShaderParameter(t,e.COMPILE_STATUS)?t:(console.warn("[pleno] shader:",e.getShaderInfoLog(t)),e.deleteShader(t),null)):null}const c=`#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;function l(e){const n=i.get(e);if(n!==void 0&&(n===null||!n.gl.isContextLost()))return n;const r=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(!r)return i.set(e,null),null;n===void 0&&e.addEventListener("webglcontextlost",o=>{o.preventDefault(),i.delete(e)}),r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,2,r.FLOAT,!1,0,0);const t={gl:r,programs:new Map};return i.set(e,t),t}function f(e,n){const r=u(e,e.VERTEX_SHADER,c),t=u(e,e.FRAGMENT_SHADER,n),o=e.createProgram();if(!r||!t||!o)return null;if(e.attachShader(o,r),e.attachShader(o,t),e.bindAttribLocation(o,0,"a_pos"),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))return console.warn("[pleno] programa:",e.getProgramInfoLog(o)),null;const s=new Map;return{gl:e,program:o,uniform:a=>(s.has(a)||s.set(a,e.getUniformLocation(o,a)),s.get(a)??null)}}function d(e,n){const r=l(e);if(!r)return null;let t=r.programs.get(n);return t===void 0&&(t=f(r.gl,n),r.programs.set(n,t)),t&&r.gl.useProgram(t.program),t}export{c as FULLSCREEN_VS,d as glFor};
//# sourceMappingURL=gl.js.map

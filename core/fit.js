/*!
 * Pleno · core/fit.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Tamaño de los números: cuánto pueden crecer para llenar la pantalla.
 * Todo en «em» (múltiplos del tamaño de letra), así que vale para cualquier
 * fuente: solo hace falta medir el ancho de una cifra y el de los dos puntos.
 */const s={digit:.6,colon:.3,line:.74,gap:.12};function l(t,e,n){return e==="stacked"?{w:Math.max(...t.map(c=>c.length))*n.digit*1.06,h:(t.length*n.line+(t.length-1)*n.gap)*1.06}:{w:(t.reduce((i,c)=>i+c.length,0)*n.digit+(t.length-1)*n.colon)*1.06,h:n.line*1.06}}const h=(t,e,n)=>n*Math.min(e.w/t.w,e.h/t.h);function a(t,e,n,d){if(!d||e.h<e.w*1.15)return"line";const o=h(l(t,"line",n),e,1);return h(l(t,"stacked",n),e,1)>o*1.25?"stacked":"line"}export{s as DEFAULT_METRICS,a as chooseLayout,h as fitSize,l as textBox};
//# sourceMappingURL=fit.js.map

/*!
 * Pleno · core/input.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Lo que llega del ratón o del trackpad, pasado a números. Puro (sin DOM):
 * se prueba con node.
 */const X=16,_=.01,c=.1;function o(t,n,P){const s=n===1?t*16:n===2?t*P:t;return Math.min(.1,Math.max(-.1,-s*.01))||0}export{o as wheelStep};
//# sourceMappingURL=input.js.map

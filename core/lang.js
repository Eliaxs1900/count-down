/*!
 * Pleno · core/lang.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 */function a(n,e,s,i){const r=t=>s.includes(t);if(r(n))return n;for(const t of e){const o=t.toLowerCase().split("-")[0]??"";if(r(o))return o}return i}export{a as pickLang};
//# sourceMappingURL=lang.js.map

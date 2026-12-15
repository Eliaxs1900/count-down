/*!
 * Pleno · visuals/index.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * El catálogo de visuales. «Plano» no es una visual: es la pantalla sin nada
 * más que los números. Para añadir una, se crea su carpeta con un index.ts que
 * cumpla el contrato de visual.ts y se añade aquí.
 */import{curtain as t}from"./curtain/index.js";import{hourglass as n}from"./hourglass/index.js";const l="flat",i=[n,t];function p(o){return i.find(r=>r.id===o)??null}export{l as FLAT,i as VISUALS,p as findVisual};
//# sourceMappingURL=index.js.map

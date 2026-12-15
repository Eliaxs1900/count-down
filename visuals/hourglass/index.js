/*!
 * Pleno · visuals/hourglass/index.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Clepsidra: un reloj de arena de líquido. El color baja gota a gota (o en un
 * hilo, si es miel) y al repetir el vaso da media vuelta. Sus variantes son
 * los fluidos (fluids.ts): aceite, agua y miel, cada uno con su física.
 */import{ASPECT as o,drawHourglass2D as t,FLIP_BLEED as a}from"./draw.js";import{drawHourglassGL as i}from"./gl.js";import{FLUIDS as l}from"./fluids.js";import{HourglassSim as m}from"./sim.js";const n={id:"hourglass",name:{es:"Clepsidra",en:"Hourglass"},layout:"beside",aspect:o,icon:"M7 3.5h10M7 20.5h10M8 3.5c0 4.2 4 5.3 4 8.5s-4 4.3-4 8.5M16 3.5c0 4.2-4 5.3-4 8.5s4 4.3 4 8.5",variants:l,create(e){const r=new m(e);return{step:s=>r.step(s),draw:s=>{i(r,s)||t(r,s)},settle:s=>r.settle(s),bleed:()=>r.flip>=0?a:0}}};export{n as hourglass};
//# sourceMappingURL=index.js.map

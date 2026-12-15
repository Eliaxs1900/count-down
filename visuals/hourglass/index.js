/*!
 * Pleno · visuals/hourglass/index.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Clepsidra: un reloj de arena de líquido. El color baja gota a gota a través
 * de otro líquido, como agua y aceite, y al repetir el vaso da media vuelta.
 */import{ASPECT as e,drawHourglass2D as o}from"./draw.js";import{drawHourglassGL as t}from"./gl.js";import{HourglassSim as a}from"./sim.js";const u={id:"hourglass",name:{es:"Clepsidra",en:"Hourglass"},layout:"beside",aspect:e,icon:"M7 3.5h10M7 20.5h10M8 3.5c0 4.2 4 5.3 4 8.5s-4 4.3-4 8.5M16 3.5c0 4.2-4 5.3-4 8.5s4 4.3 4 8.5",create(){const r=new a;return{step:s=>r.step(s),draw:s=>{t(r,s)||o(r,s)},settle:s=>r.settle(s)}}};export{u as hourglass};
//# sourceMappingURL=index.js.map

/*!
 * Pleno · visuals/hourglass/index.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Clepsidra: un reloj de arena de líquido. El color baja gota a gota y al
 * repetir el vaso da media vuelta: el líquido se vuelca, con la superficie
 * horizontal, y va y viene. El vaso cambia de forma con la duración. Con el
 * móvil inclinado, el líquido sigue horizontal y las gotas caen rectas. Sus
 * variantes son los fluidos (fluids.ts): aceite, agua y miel, cada uno con
 * su física.
 */import{ASPECT as t,drawHourglass2D as a,FLIP_BLEED as i}from"./draw.js";import{drawHourglassGL as l}from"./gl.js";import{OFFERED as m}from"./fluids.js";import{HourglassSim as p}from"./sim.js";const d={id:"hourglass",name:{es:"Clepsidra",en:"Hourglass"},layout:"beside",aspect:t,icon:"M7 3.5h10M7 20.5h10M8 3.5c0 4.2 4 5.3 4 8.5s-4 4.3-4 8.5M16 3.5c0 4.2-4 5.3-4 8.5s4 4.3 4 8.5",variants:m,tilt:!0,create(o){const s=new p(o);return{step:e=>s.step(e),frameRate:()=>s.frameRate(),draw:e=>{const r=s.scene(e.exposure);l(r,e)||a(r,e)},settle:(e,r)=>s.settle(e,r),pour:()=>s.pour(),bleed:()=>s.flipping?i:0}}};export{d as hourglass};
//# sourceMappingURL=index.js.map

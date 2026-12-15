/*!
 * Pleno · visuals/hourglass/fluids.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Los fluidos de la clepsidra (sus variantes): propiedades físicas reales,
 * en unidades del SI, del líquido que cae y del que lo rodea. Todo lo demás
 * (tamaño de la gota, velocidad de caída, ondas) se deduce de ellas en sim.ts.
 */const s=.1,o=9.81,e=[{id:"oil",name:{es:"Aceite",en:"Oil"},rho:1150,mu:.004,rhoHost:860,muHost:.05,gamma:.035,law:"viscous",stream:"drops",partial:!0,remnant:.12,satellite:!1},{id:"water",name:{es:"Agua",en:"Water"},rho:998,mu:.001,rhoHost:1.2,muHost:18e-6,gamma:.072,law:"inertial",stream:"drops",partial:!1,remnant:.15,satellite:!0},{id:"honey",name:{es:"Miel",en:"Honey"},rho:1420,mu:6,rhoHost:1.2,muHost:18e-6,gamma:.065,law:"viscous",stream:"thread",partial:!1,remnant:0,satellite:!1}],r=a=>e.find(t=>t.id===a)??e[0];export{e as FLUIDS,o as G,s as HEIGHT_M,r as fluidById};
//# sourceMappingURL=fluids.js.map

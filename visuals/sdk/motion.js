/*!
 * Pleno · visuals/sdk/motion.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · tiempo de la física. Sin DOM: se prueba con node.
 *
 * Para que una simulación dé lo mismo a cualquier ritmo de pantalla:
 * - el anfitrión parte cada fotograma en pasos iguales que no pasan de
 *   maxStep (stepsFor), como el paso fijo de los motores de juegos;
 * - lo que pasa en un instante (algo que cae llega al suelo) se calcula en
 *   su instante exacto dentro del paso (hitTime), y lo siguiente empieza
 *   con el tiempo que sobra, en vez de esperar al paso siguiente.
 */function s(n,t){return!(t>0)||!(n>0)?1:Math.max(1,Math.ceil(n/t-1e-9))}function h(n,t,e,c,f){let r=c-n;if(r<0&&(r=-r,t=-t,e=-e),r===0)return 0;const i=t*t+2*e*r;if(i<0)return-1;const o=t+Math.sqrt(i);if(!(o>0))return-1;const u=2*r/o;return u<=f?u:-1}export{h as hitTime,s as stepsFor};
//# sourceMappingURL=motion.js.map

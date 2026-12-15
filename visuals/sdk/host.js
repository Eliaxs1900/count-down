/*!
 * Pleno · visuals/sdk/host.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · anfitrión: da a una visual su lienzo, los colores y el reloj,
 * y lleva el bucle de fotogramas. Una visual no sabe nada más. La app solo
 * le pasa la visual elegida y un reloj (progreso y estado).
 *
 * - Solo anima con la pantalla visible y una visual elegida.
 * - Con movimiento rápido pinta cada fotograma; en calma, 4 veces por segundo.
 * - En pausa y en calma se duerme hasta el siguiente cambio.
 * - Con «reducir movimiento» no anima: coloca y pinta una vez por segundo.
 * - El lienzo no tiene contexto propio: cada visual pinta con la GPU (WebGL2)
 *   si la hay, y si no con 2D.
 */const r=matchMedia("(prefers-reduced-motion: reduce)"),a=250;class c{#l;#d;#h;#i;#o=null;#t=null;#s=0;#c=0;#m=0;#n=0;#r=1;#a=0;#u=!1;#f=0;constructor(t,e,s=t){this.#l=t,this.#d=s,this.#i=e,this.#h=t.querySelector("canvas")??t.appendChild(document.createElement("canvas")),new ResizeObserver(([h])=>{const i=h?.contentBoxSize[0];i&&(this.#n=i.inlineSize,this.#a=i.blockSize,this.#r=Math.min(2,devicePixelRatio||1),this.#h.width=Math.max(1,Math.round(this.#n*this.#r)),this.#h.height=Math.max(1,Math.round(this.#a*this.#r)),this.#e())}).observe(t),r.addEventListener("change",()=>this.sync())}get visual(){return this.#o}use(t){return t!==this.#o&&(this.#o=t,this.#t=t?.create()??null,this.#t?.settle(this.#i.progress())),this.#t||this.stop(),this.#t!==null}reset(){this.#t?.settle(this.#i.progress()),this.#e()}sync(){if(this.#u=!0,!!this.#t){if(r.matches){cancelAnimationFrame(this.#s),this.#s=0,this.#t.settle(this.#i.progress()),this.#e();return}!this.#s&&!document.hidden&&(this.#c=performance.now(),this.#s=requestAnimationFrame(this.#p))}}follow(t=700){this.#f=performance.now()+t,this.sync()}stop(){this.#u=!1,cancelAnimationFrame(this.#s),this.#s=0}#p=t=>{if(this.#s=0,!this.#t||!this.#u||document.hidden)return;const e=Math.min(.05,Math.max(0,(t-this.#c)/1e3));this.#c=t;const s=this.#i.status(),h={progress:this.#i.progress(),status:s,dt:e},i=this.#t.step(h),n=t<this.#f;if((i||n||t-this.#m>=a)&&this.#e(t),!i&&!n&&s!=="running"){this.#e(t);return}this.#s=requestAnimationFrame(this.#p)};#e(t=performance.now()){if(!this.#t||!this.#n||!this.#a)return;this.#m=t;const e=getComputedStyle(this.#l).color,s=getComputedStyle(this.#d).backgroundColor;this.#t.draw({canvas:this.#h,width:this.#n,height:this.#a,dpr:this.#r,ink:e,ground:s})}}export{c as VisualHost};
//# sourceMappingURL=host.js.map

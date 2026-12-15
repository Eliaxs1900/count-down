/*!
 * Pleno · visuals/sdk/host.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · anfitrión: da a una visual su lienzo, los colores y el reloj,
 * y lleva el bucle de fotogramas. Una visual no sabe nada más. La app solo
 * le pasa la visual elegida (con su variante) y un reloj (progreso y estado).
 *
 * - Solo anima con la pantalla visible y una visual elegida.
 * - Con movimiento rápido pinta cada fotograma; en calma, 4 veces por segundo.
 * - En pausa y en calma se duerme hasta el siguiente cambio.
 * - Con «reducir movimiento» no anima: coloca y pinta una vez por segundo.
 * - El lienzo no tiene contexto propio: cada visual pinta con la GPU (WebGL2)
 *   si la hay, y si no con 2D.
 */const r=matchMedia("(prefers-reduced-motion: reduce)"),a=250;class c{#m;#f;#n;#i;#o=null;#p=void 0;#t=null;#s=0;#c=0;#g=0;#e=0;#a=1;#h=0;#u=0;#l=!1;#M=0;constructor(t,s,i=t){this.#m=t,this.#f=i,this.#i=s,this.#n=t.querySelector("canvas")??t.appendChild(document.createElement("canvas")),new ResizeObserver(([h])=>{const e=h?.contentBoxSize[0];e&&(this.#e=e.inlineSize,this.#h=e.blockSize,this.#a=Math.min(2,devicePixelRatio||1),this.#d(),this.#r())}).observe(t),r.addEventListener("change",()=>this.sync())}get visual(){return this.#o}use(t,s){return(t!==this.#o||s!==this.#p)&&(this.#o=t,this.#p=s,this.#t=t?.create(s)??null,this.#t?.settle(this.#i.progress()),this.#d()),this.#t||this.stop(),this.#t!==null}reset(){this.#t?.settle(this.#i.progress()),this.#r()}sync(){if(this.#l=!0,!!this.#t){if(r.matches){cancelAnimationFrame(this.#s),this.#s=0,this.#t.settle(this.#i.progress()),this.#r();return}!this.#s&&!document.hidden&&(this.#c=performance.now(),this.#s=requestAnimationFrame(this.#v))}}follow(t=700){this.#M=performance.now()+t,this.sync()}stop(){this.#l=!1,cancelAnimationFrame(this.#s),this.#s=0}#v=t=>{if(this.#s=0,!this.#t||!this.#l||document.hidden)return;const s=Math.min(.05,Math.max(0,(t-this.#c)/1e3));this.#c=t;const i=this.#i.status(),h={progress:this.#i.progress(),status:i,dt:s},e=this.#t.step(h);this.#y()!==this.#u&&this.#d();const n=t<this.#M;if((e||n||t-this.#g>=a)&&this.#r(t),!e&&!n&&i!=="running"){this.#r(t);return}this.#s=requestAnimationFrame(this.#v)};#y(){const t=this.#t?.bleed?.()??0;return t>0?Math.ceil(t*Math.max(this.#e,this.#h)):0}#d(){const t=this.#y();this.#u=t;const s=this.#n.style;s.left=s.top=`${-t}px`,s.width=`${this.#e+2*t}px`,s.height=`${this.#h+2*t}px`,this.#n.width=Math.max(1,Math.round((this.#e+2*t)*this.#a)),this.#n.height=Math.max(1,Math.round((this.#h+2*t)*this.#a))}#r(t=performance.now()){if(!this.#t||!this.#e||!this.#h)return;this.#g=t;const s=getComputedStyle(this.#m).color,i=getComputedStyle(this.#f).backgroundColor;this.#t.draw({canvas:this.#n,width:this.#e,height:this.#h,bleed:this.#u,dpr:this.#a,ink:s,ground:i})}}export{c as VisualHost};
//# sourceMappingURL=host.js.map

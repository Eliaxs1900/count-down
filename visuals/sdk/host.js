/*!
 * Pleno · visuals/sdk/host.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · anfitrión: da a una visual su lienzo, los colores y el reloj,
 * y lleva el bucle de fotogramas. Una visual no sabe nada más. La app solo
 * le pasa la visual elegida (con su variante) y un reloj (progreso y estado).
 *
 * - Solo anima con la pantalla visible y una visual elegida.
 * - Con movimiento pinta al ritmo que pida la visual (pace.ts: el de la
 *   pantalla o uno de sus divisores); en calma, 4 veces por segundo. Se
 *   pueden fijar los fps (lockRate).
 * - La física no depende de los fps: cada fotograma se parte en pasos que
 *   no pasan del maxStep de la visual (motion.ts).
 * - Da a la visual la exposición del fotograma (la mitad de su duración,
 *   como un obturador de 180°), para la estela de lo rápido.
 * - En pausa y en calma se duerme hasta el siguiente cambio.
 * - Con «reducir movimiento» no anima: coloca y pinta una vez por segundo.
 * - Si la visual lo pide, le da la inclinación del móvil (tilt.ts) mientras
 *   está en marcha, y cada cambio la despierta.
 * - Le pasa hacia dónde va la cuenta (Frame.flow) y, si la visual sabe con
 *   pour() si pasa líquido, avisa a la app (onPour) cada vez que cambia. Sin
 *   pour(), sin visual o parado, avisa de «restar»: girar solo manda con la
 *   visual en pantalla.
 * - El lienzo no tiene contexto propio: cada visual pinta con la GPU (WebGL2)
 *   si la hay, y si no con 2D.
 */import{stepsFor as p}from"./motion.js";import{FULL as r,Pacer as f}from"./pace.js";import{tilt as a}from"./tilt.js";const l=matchMedia("(prefers-reduced-motion: reduce)"),g={min:1,max:4,preferred:4},w=.25,y=.5;class b{#v;#k;#a;#t;#l=null;#S=void 0;#s=null;#i=0;#p=0;#h=0;#n=new f;#f=r;#r=0;#u=1;#o=0;#g=0;#c=!1;#b=0;#e=null;#w="down";onPour=null;constructor(t,s,e=t){this.#v=t,this.#k=e,this.#t=s,this.#a=t.querySelector("canvas")??t.appendChild(document.createElement("canvas")),new ResizeObserver(([h])=>{const i=h?.contentBoxSize[0];i&&(this.#r=i.inlineSize,this.#o=i.blockSize,this.#u=Math.min(2,devicePixelRatio||1),this.#M(),this.#m())}).observe(t),l.addEventListener("change",()=>this.sync())}get visual(){return this.#l}get pour(){return this.#w}get rate(){return{now:this.#n.rate,display:this.#n.display}}lockRate(t){this.#n.lock=t&&t>0?t:null,this.sync()}use(t,s){return(t!==this.#l||s!==this.#S)&&(this.#l=t,this.#S=s,this.#s=t?.create(s)??null,this.#h=this.#t.progress(),this.#s?.settle(this.#h,this.#t.duration?.()),this.#M(),this.#d("down")),this.#s||this.stop(),this.#s!==null}reset(){this.#h=this.#t.progress(),this.#s?.settle(this.#h,this.#t.duration?.()),this.#m()}sync(){if(this.#c=!0,!!this.#s){if(this.#A(),l.matches){cancelAnimationFrame(this.#i),this.#i=0,this.#d("down"),this.#s.settle(this.#t.progress(),this.#t.duration?.()),this.#m();return}this.#i?this.#n.poke():document.hidden||(this.#p=performance.now(),this.#h=this.#t.progress(),this.#f=r,this.#n.rest(),this.#i=requestAnimationFrame(this.#y))}}follow(t=700){this.#b=performance.now()+t,this.sync()}stop(){this.#c=!1,cancelAnimationFrame(this.#i),this.#i=0,this.#e?.(),this.#e=null,this.#d("down")}allowTilt(t=this.#l){t?.tilt&&a.allow()}#d(t){t!==this.#w&&(this.#w=t,queueMicrotask(()=>this.onPour?.(t)))}#A(){const t=this.#l?.tilt===!0&&!l.matches;t&&!this.#e?this.#e=a.use(()=>this.#c&&this.sync()):!t&&this.#e&&(this.#e(),this.#e=null)}#y=t=>{this.#i=0;const s=this.#s;if(!s||!this.#c||document.hidden)return;this.#n.vsync(t);const e=t<this.#b;if(!this.#n.due(t,e?r:this.#f)){this.#i=requestAnimationFrame(this.#y);return}const h=Math.min(w,Math.max(0,(t-this.#p)/1e3));this.#p=t;const i=this.#t.status(),n=this.#F(s,h,i);this.#d(this.#e?s.pour?.()??"down":"down"),this.#f=n?s.frameRate?.()??r:g,this.#x()!==this.#g&&this.#M(),this.#m(y*h),!(!n&&!e&&i!=="running")&&(this.#i=requestAnimationFrame(this.#y))};#F(t,s,e){const h=this.#h,i=this.#t.progress(),n=p(s,t.maxStep),c=this.#t.duration?.()??0,d=this.#t.flow?.()??"down",m=this.#e?a.angle:0;let u=!1;for(let o=1;o<=n;o++)t.step({progress:h+(i-h)*o/n,status:e,dt:s/n,duration:c,tilt:m,flow:d})&&(u=!0);return this.#h=i,u}#x(){const t=this.#s?.bleed?.()??0;return t>0?Math.ceil(t*Math.max(this.#r,this.#o)):0}#M(){const t=this.#x();this.#g=t;const s=this.#a.style;s.left=s.top=`${-t}px`,s.width=`${this.#r+2*t}px`,s.height=`${this.#o+2*t}px`,this.#a.width=Math.max(1,Math.round((this.#r+2*t)*this.#u)),this.#a.height=Math.max(1,Math.round((this.#o+2*t)*this.#u))}#m(t=0){if(!this.#s||!this.#r||!this.#o)return;const s=getComputedStyle(this.#v).color,e=getComputedStyle(this.#k).backgroundColor;this.#s.draw({canvas:this.#a,width:this.#r,height:this.#o,bleed:this.#g,dpr:this.#u,ink:s,ground:e,exposure:t})}}export{b as VisualHost};
//# sourceMappingURL=host.js.map

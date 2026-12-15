/*!
 * Pleno · visuals/sdk/pace.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · ritmo: en qué vsync se pinta. Sin DOM: se prueba con node.
 *
 * Como en las pantallas ProMotion de Apple (CAFrameRateRange) o con las
 * categorías de ritmo de Android, cada visual pide un rango (mínimo, máximo
 * y preferido). Aquí se elige, entre los ritmos que la pantalla da con una
 * cadencia regular (sus divisores: a 120 Hz, 120, 60, 40, 30…), el más
 * cercano al preferido. Sube en cuanto hace falta y baja solo tras un rato
 * pidiendo menos, para no oscilar entre dos ritmos.
 *
 * Con los fps fijos, el divisor más cercano al fijado (en proporción): 60
 * en una pantalla de 144 Hz son 72, y 120 en una de 60, 60. Nunca se
 * alternan intervalos distintos para dar una media: eso se ve a tirones.
 *
 * Los navegadores no dejan pedir un ritmo: este es el que dan a la página,
 * que puede ser menor que el de la pantalla (Safari se queda cerca de 60 Hz
 * en las pantallas ProMotion, y Chrome en Android también por encima de
 * 108 Hz; en modo de bajo consumo, 30).
 */const m={min:0,max:1e3,preferred:1e3},c=60,l=31,M=300;function u(e,t){const s=e/t,i=Math.max(1,Math.floor(s)),h=Math.max(1,Math.ceil(s));return Math.abs(Math.log(e/h/t))<Math.abs(Math.log(e/i/t))-1e-9?h:i}function x(e,t){const s=Math.max(1,Math.ceil(e/t.max-1e-6)),i=t.min>0?Math.max(1,Math.floor(e/t.min+1e-6)):1/0;if(s>i)return i;const h=e/t.preferred;let r=s,n=1/0;for(const f of[Math.floor(h),Math.ceil(h)]){const o=Math.min(i,Math.max(s,f)),a=Math.abs(e/o-t.preferred);(a<n-1e-9||Math.abs(a-n)<=1e-9&&o<r)&&(r=o,n=a)}return r}class g{lock=null;#s=[];#e=-1;#t=c;#r=c;#h=-1;#i=-1/0;#n=-1;get display(){return this.#t}get rate(){return this.lock?this.#t/u(this.#t,this.lock):Math.min(this.#r,this.#t)}get next(){return this.#i}vsync(t){const s=t-this.#e;if(this.#e=t,!(s>2.5&&s<50)||(this.#s.push(s),this.#s.length>l&&this.#s.shift(),this.#s.length<5))return;const i=[...this.#s].sort((h,r)=>h-r);this.#t=1e3/i[i.length>>1]}rest(){this.#e=-1,this.poke()}poke(){this.#i=-1/0}due(t,s){const i=this.rate;this.lock||this.#o(t,s);const h=1e3/this.rate;this.rate!==i&&this.#n>=0&&this.#i>-1/0&&(this.#i=this.#n+h);const r=500/this.#t;return t<this.#i-r?!1:(this.#i=t-this.#i>h?t+h:this.#i+h,this.#n=t,!0)}#o(t,s){const i=this.#t/x(this.#t,s);if(i>=this.rate-1e-6){this.#r=i,this.#h=-1;return}this.#h<0&&(this.#h=t),t-this.#h>=M&&(this.#r=i,this.#h=-1)}}export{m as FULL,g as Pacer,x as divisorFor,u as lockDivisor};
//# sourceMappingURL=pace.js.map

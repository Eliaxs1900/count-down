/*!
 * Pleno · visuals/sdk/tilt.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · inclinación (contracts/tilt.ts): cuánto está girada la
 * pantalla respecto a la gravedad, con el acelerómetro del móvil. Con ella
 * lo que pesa en una visual (el líquido de la clepsidra, sus gotas) sigue la
 * gravedad real y, con la clepsidra, girar el móvil controla el tiempo.
 * - Lee devicemotion (aceleración con la gravedad), no deviceorientation:
 *   sus ángulos se bloquean justo con el móvil de pie.
 * - Solo escucha mientras alguien la usa (una visual en marcha que la pide)
 *   y con el ajuste «Giroscopio» encendido (enabled).
 * - Donde hace falta permiso (requestPermission) se pide al empezar a
 *   escuchar: Chrome lo da sin preguntar; en iPhone hay que pedirlo en un
 *   gesto, allow(): al empezar la cuenta o al tocar la visual. Sin
 *   permiso, sin sensor, con el ajuste apagado o con «reducir movimiento», 0.
 * - Plano sobre la mesa no hay «abajo» en la pantalla: tiende a 0.
 */const v=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"),w=9.81,y=.08,T=.004,u=e=>e-2*Math.PI*Math.ceil((e-Math.PI)/(2*Math.PI)),I=(e,s,t)=>[e*Math.cos(t)-s*Math.sin(t),e*Math.sin(t)+s*Math.cos(t)];function r(e,s,t,h){const[o,n]=I(-e*h,s*h,-t*Math.PI/180),a=Math.min(1,Math.hypot(o,n)/w);return[Math.atan2(o,n),a]}function S(e,s,t,h,o,n){const a=g(e,s,t);if(a!==null)return a;const[i,l]=t?[90,270]:[0,180];return Math.abs(r(h,o,i,n||1)[0])<=Math.abs(r(h,o,l,n||1)[0])?i:l}function g(e,s,t){const h=i=>i==null||!Number.isFinite(i)?null:(Math.round(i/90)*90%360+360)%360,o=i=>i!==null&&i%180===90===t,n=h(e);if(o(n))return n;const a=h(s);return o(a)?a:null}const E=globalThis.matchMedia?.("(orientation: landscape)");class k{#n=0;#o=0;#a=0;#t=0;#r=null;#i=null;#c=null;#e=!1;#s=!0;#h=new Set;get angle(){return this.#s&&!v?.matches?this.#o:0}get enabled(){return this.#s}get readout(){return this.#c}set enabled(s){s!==this.#s&&(this.#s=s,s?this.#l():this.#f(),this.#M())}use(s){return this.#h.add(s),!this.#e&&this.#s&&this.#u(),this.#l(),()=>{this.#h.delete(s),this.#h.size||this.#f()}}allow(){!this.#e&&this.#s&&this.#u()}#u(){const s=globalThis.DeviceMotionEvent;if(s){if(typeof s.requestPermission!="function"){this.#e=!0;return}s.requestPermission().then(t=>{t==="granted"&&(this.#e=!0,this.#l())},()=>{})}}#l(){this.#e&&this.#s&&this.#h.size&&"DeviceMotionEvent"in globalThis&&addEventListener("devicemotion",this.#d)}#f(){removeEventListener("devicemotion",this.#d),this.#n=this.#o=0,this.#a=0}#M(){for(const s of[...this.#h])s()}#d=s=>{const t=s.accelerationIncludingGravity;if(t?.x==null||t.y==null)return;const h=screen.orientation?.angle??null,o=globalThis.orientation??null,n=E?.matches??!1;n!==this.#r&&(this.#r=n,this.#i=null);const a=g(h,o,n),i=a??S(null,null,n,t.x,t.y,this.#t);if(!this.#t||this.#i===null){const[m,P]=r(t.x,t.y,i,this.#t||1);if(P<.7||Math.abs(Math.abs(m)-Math.PI/2)<Math.PI/6)return;const b=Math.abs(m)<Math.PI/2;this.#t?this.#i=b||a===null?0:180:(this.#t=b?1:-1,this.#i=0)}const l=a===null?0:this.#i,[f,M]=r(t.x,t.y,i+l,this.#t);this.#c={x:t.x,y:t.y,z:t.z??0,reported:h,legacy:o,landscape:n,turn:i,fix:l,sign:this.#t,raw:f,inPlane:M};const c=Math.min(1,Math.max(0,(M-.3)/.3)),x=f*c*c*(3-2*c),d=s.timeStamp/1e3,p=this.#a?Math.min(.2,Math.max(0,d-this.#a)):.016;this.#a=d,this.#n=u(this.#n+u(x-this.#n)*(1-Math.exp(-p/y))),!(Math.abs(u(this.#n-this.#o))<T)&&(this.#o=this.#n,this.#M())}}const z=new k;export{S as screenTurnOf,z as tilt,r as tiltOf,g as trustedTurn,u as wrap};
//# sourceMappingURL=tilt.js.map

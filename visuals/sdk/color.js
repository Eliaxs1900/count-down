/*!
 * Pleno · visuals/sdk/color.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · color: un color CSS a RGBA y el color que intercambia los dos
 * de la pantalla al mezclarse por diferencia.
 */const s=new Map;let r;function l(a){const o=s.get(a);if(o)return o;let t=[0,0,0,1];const e=a.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);if(e){const n=e[4]===void 0?1:e[4].endsWith("%")?Number.parseFloat(e[4])/100:Number(e[4]);t=[Number(e[1])/255,Number(e[2])/255,Number(e[3])/255,n]}else if(r??=typeof OffscreenCanvas=="function"?new OffscreenCanvas(1,1).getContext("2d",{willReadFrequently:!0}):null,r){r.clearRect(0,0,1,1),r.fillStyle=a,r.fillRect(0,0,1,1);const n=r.getImageData(0,0,1,1).data;t=[n[0]/255,n[1]/255,n[2]/255,n[3]/255]}return s.size>64&&s.clear(),s.set(a,t),t}function u(a,o){const t=l(a),e=l(o);return[Math.abs(t[0]-e[0]),Math.abs(t[1]-e[1]),Math.abs(t[2]-e[2]),1]}export{l as rgba,u as swapColor};
//# sourceMappingURL=color.js.map

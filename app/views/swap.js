/*!
 * Pleno · app/views/swap.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * El color primario (el fondo) y el secundario (los números), en dos
 * círculos del mismo tamaño, con un botón que los intercambia: se cruzan en
 * un giro, el de la izquierda por arriba y el de la derecha por abajo, los
 * dos con el mismo zoom (crecen a medio camino y vuelven) y con entrada y
 * salida suaves. Con menos animaciones, sin giro.
 */import{reducedMotion as y}from"../dom.js";import{t as E}from"../i18n.js";import{store as o}from"../store.js";const z=560,C="cubic-bezier(0.65, 0, 0.35, 1)",g=16,I=.14;function L(e,x){const a=[...e.querySelectorAll(".swap-dot")];let i=null;const l=()=>{const n=o.settings.inverted;if(n===i)return;const h=i!==null&&!y.matches&&e.isConnected&&e.offsetParent!==null,p=a.map(t=>t.getBoundingClientRect().left);e.dataset.inverted=String(n),x.textContent=E(n?"mode.blackLong":"mode.colorLong"),i=n,h&&a.forEach((t,u)=>{const s=p[u]-t.getBoundingClientRect().left;if(!s)return;const d=s<0,f=Math.abs(s)/2*.9,m=[];for(let r=0;r<=g;r++){const c=Math.PI*r/g,M=s*(1+Math.cos(c))/2,v=(d?-f:f)*Math.sin(c),S=1+I*Math.sin(c);m.push({transform:`translate(${M.toFixed(2)}px, ${v.toFixed(2)}px) scale(${S.toFixed(3)})`})}t.style.zIndex=d?"2":"1",t.animate(m,{duration:z,easing:C}).finished.then(()=>t.style.zIndex="",()=>t.style.zIndex="")})};l(),e.addEventListener("click",()=>o.setting("inverted",!o.settings.inverted)),o.on(["settings"],l)}export{L as initSwap};
//# sourceMappingURL=swap.js.map

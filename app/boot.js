/*!
 * Pleno · app/boot.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Arranque, antes del primer pintado: pone el color, el tamaño y el modo de
 * la última vez para que la página no se vea un instante con los de serie
 * (el rojo) hasta que llega main.js, que es un módulo y se ejecuta después.
 *
 * Es un script clásico, sin import ni export, que se carga en el <head> sin
 * defer: bloquea lo justo (lee una clave y pone tres valores). Lee la copia
 * que guarda main.ts (rememberPaint en store.ts) y no se fía de ella: lo que
 * no tenga la forma esperada se ignora.
 */try{const c=localStorage.getItem("pleno:v1:paint"),e=c?JSON.parse(c):null;if(e&&typeof e=="object"){const{timer:o,scale:t,mode:r}=e,s=document.documentElement;typeof o=="string"&&/^#[0-9a-f]{6}$/i.test(o)&&s.style.setProperty("--timer",o),typeof t=="number"&&t>0&&t<=4&&s.style.setProperty("--scale",String(t)),(r==="color"||r==="black")&&(s.dataset.mode=r)}}catch{}
//# sourceMappingURL=boot.js.map

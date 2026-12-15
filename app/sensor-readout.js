/*!
 * Pleno · app/sensor-readout.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Lectura cruda del sensor de inclinación, para mirarla en un aparato de
 * verdad: se abre con ?sensor en la dirección. Muestra lo que da el
 * navegador (la gravedad, beta y gamma, el giro de la pantalla) y lo que
 * calcula Pleno. Tocarla pide los permisos (iPhone, iPad). No es para el
 * uso normal: no se anuncia ni se guarda nada.
 */import{tilt as t}from"../visuals/sdk/tilt.js";const d=n=>`${(n*180/Math.PI).toFixed(0)}°`,a=(n,o=2)=>n==null?"—":n.toFixed(o);function c(){const n=document.createElement("pre");n.setAttribute("aria-hidden","true"),Object.assign(n.style,{position:"fixed",left:"8px",top:"8px",zIndex:"1000",margin:"0",padding:"8px 10px",font:"12px/1.4 ui-monospace, Menlo, monospace",color:"#fff",background:"rgba(0, 0, 0, 0.82)",borderRadius:"8px",whiteSpace:"pre"}),document.body.append(n);let o=null,r=null;addEventListener("deviceorientation",e=>{o=e.beta,r=e.gamma}),n.addEventListener("click",()=>{t.allow(),globalThis.DeviceOrientationEvent?.requestPermission?.().catch(()=>{})}),t.use(()=>{});const s=()=>{const e=t.readout,i=["Pleno · sensor (toca para dar permiso)",`giroscopio: ${t.enabled?"encendido":"apagado"}`,`pantalla: ${innerWidth}×${innerHeight}, ${matchMedia("(orientation: landscape)").matches?"apaisada":"vertical"}`,`screen.orientation.angle: ${screen.orientation?.angle??"—"}`,`window.orientation: ${globalThis.orientation??"—"}`,`beta ${a(o,0)}  gamma ${a(r,0)}`];e?i.push(`gravedad x ${a(e.x)}  y ${a(e.y)}  z ${a(e.z)}`,`giro usado ${e.turn}°  corrección ${e.fix}°  signo ${e.sign}`,`en pantalla ${(e.inPlane*100).toFixed(0)} %`,`inclinación ${d(e.raw)}  mostrada ${d(t.angle)}`):i.push("sin datos del sensor"),n.textContent=i.join(`
`)};s(),setInterval(s,100)}export{c as showSensorReadout};
//# sourceMappingURL=sensor-readout.js.map

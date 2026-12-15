/*!
 * Pleno · core/session.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * La cuenta atrás abierta tal como se guarda (clave `session`) y la lectura
 * de lo guardado por versiones anteriores. Puro (sin DOM): se prueba con node.
 */import{fromState as u}from"./countdown.js";const s=["idle","running","paused","done"],l=["start","pause","resume","extend","shift","finish"],t=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),e=n=>typeof n=="number"&&Number.isFinite(n)&&n>=0;function o(n){return t(n)&&s.includes(n.status)&&e(n.total)&&e(n.remaining)&&e(n.endsAt)&&e(n.doneAt)}function f(n){return!t(n)||!l.includes(n.type)||!Number.isFinite(n.at)?!1:n.type==="extend"||n.type==="shift"?Number.isFinite(n.ms):n.type==="finish"?(n.reason==="time"||n.reason==="stopped")&&Number.isFinite(n.left):!0}function c(n){return t(n)&&n.v===1&&o(n)&&e(n.runs)&&Number.isInteger(n.runs)&&Array.isArray(n.log)&&n.log.every(f)}function d(n){if(!t(n)||typeof n.colorId!="string"||n.name!==null&&typeof n.name!="string")return null;const i=n.colorId,r=n.name;return"countdown"in n?c(n.countdown)?{countdown:n.countdown,colorId:i,name:r}:null:"timer"in n&&o(n.timer)?{countdown:u(n.timer),colorId:i,name:r}:null}export{d as migrateSession};
//# sourceMappingURL=session.js.map

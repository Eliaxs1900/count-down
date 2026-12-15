/*!
 * Pleno · core/session.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * La cuenta atrás abierta tal como se guarda (clave `session`) y la lectura
 * de lo guardado por versiones anteriores. Puro (sin DOM): se prueba con node.
 */import{fromState as s}from"./countdown.js";const l=["idle","running","paused","done"],r=["down","held","up"],f=["start","pause","resume","extend","shift","flow","finish"],t=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),e=n=>typeof n=="number"&&Number.isFinite(n)&&n>=0;function u(n){return t(n)&&l.includes(n.status)&&e(n.total)&&e(n.remaining)&&e(n.endsAt)&&e(n.doneAt)&&(n.flow===void 0||r.includes(n.flow))&&(n.fullAt===void 0||e(n.fullAt))}function d(n){return!t(n)||!f.includes(n.type)||!Number.isFinite(n.at)?!1:n.type==="extend"||n.type==="shift"?Number.isFinite(n.ms):n.type==="flow"?r.includes(n.flow):n.type==="finish"?(n.reason==="time"||n.reason==="stopped")&&Number.isFinite(n.left):!0}function c(n){return t(n)&&n.v===1&&u(n)&&e(n.runs)&&Number.isInteger(n.runs)&&Array.isArray(n.log)&&n.log.every(d)}function p(n){if(!t(n)||typeof n.colorId!="string"||n.name!==null&&typeof n.name!="string")return null;const i=n.colorId,o=n.name;return"countdown"in n?c(n.countdown)?{countdown:n.countdown,colorId:i,name:o}:null:"timer"in n&&u(n.timer)?{countdown:s(n.timer),colorId:i,name:o}:null}export{p as migrateSession};
//# sourceMappingURL=session.js.map

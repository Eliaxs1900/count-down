/*!
 * Pleno · core/timer.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Motor del temporizador: una máquina de estados pura y serializable.
 * Nunca cuenta «ticks»: guarda la hora de fin, así que sobrevive a pestañas
 * en segundo plano, a recargas y a la suspensión del equipo.
 */const d=t=>({status:"idle",total:t,remaining:t,endsAt:0,doneAt:0});function i(t,n){if(t.status==="running")return t;const e=t.status==="done"?t.total:t.remaining;return e<=0?t:{...t,status:"running",remaining:e,endsAt:n+e,doneAt:0}}function u(t,n){return t.status!=="running"?t:{...t,status:"paused",remaining:Math.max(0,t.endsAt-n),endsAt:0}}const s=(t,n)=>t.status==="running"?u(t,n):i(t,n);function g(t,n,e){switch(t.status){case"running":return{...t,total:t.total+n,endsAt:t.endsAt+n};case"paused":case"idle":return{...t,total:t.total+n,remaining:t.remaining+n};case"done":return{status:"running",total:n,remaining:n,endsAt:e+n,doneAt:0}}}function a(t,n){return t.status==="running"?Math.max(0,t.endsAt-n):t.status==="done"?0:t.remaining}function c(t,n){return t.status==="running"&&n>=t.endsAt?{...t,status:"done",remaining:0,doneAt:t.endsAt,endsAt:0}:t}const f=(t,n)=>t.status==="done"?Math.max(0,n-t.doneAt):0;function x(t,n){return t.total<=0?0:Math.min(1,Math.max(0,1-a(t,n)/t.total))}const o=(t,n)=>Math.min(n.max,Math.max(n.min,t*n.ratio));function A(t,n,e){if(t.status!=="running"&&t.status!=="paused")return!1;const r=a(t,n);return r>0&&r<=o(t.total,e)}export{g as addTime,o as endingThreshold,d as idle,A as isEnding,f as overtime,u as pause,x as progress,a as remainingAt,c as settle,i as start,s as toggle};
//# sourceMappingURL=timer.js.map

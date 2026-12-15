/*!
 * Pleno · visuals/hourglass/pendant.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * La gota que cuelga del cuello, en 2D: su forma de equilibrio es la de la
 * ecuación de Young-Laplace, donde la curvatura de la superficie equilibra
 * la diferencia de presión hidrostática:
 *
 *   κ(z) = κ0 − z      (longitudes en unidades de longitud capilar
 *                       lc = √(γ / (Δρ·g)), z hacia arriba desde el ápice)
 *
 * Con el perfil por longitud de arco: x' = cos φ, z' = sin φ, φ' = κ0 − z.
 * La gota cuelga de un cuello de medio ancho a: cada perfil que llega a
 * x = a es una gota posible. Ordenadas por altura forman una sola rama; su
 * área crece hasta un máximo y, pasado ese volumen, no hay equilibrio: la
 * gota se estrangula y cae (el criterio de Tate en volumen controlado).
 * Puro (sin DOM): se prueba con node.
 */const S=.004,p=9;function k(i,[r,n,t,o],e){const h=(g,l,u)=>[Math.cos(l),Math.sin(l),i-g,2*u*Math.sin(l)],a=h(n,t,r),c=h(n+e/2*a[1],t+e/2*a[2],r+e/2*a[0]),s=h(n+e/2*c[1],t+e/2*c[2],r+e/2*c[0]),f=h(n+e*s[1],t+e*s[2],r+e*s[0]);return[r+e/6*(a[0]+2*c[0]+2*s[0]+f[0]),n+e/6*(a[1]+2*c[1]+2*s[1]+f[1]),t+e/6*(a[2]+2*c[2]+2*s[2]+f[2]),o+e/6*(a[3]+2*c[3]+2*s[3]+f[3])]}function M(i,r){const n=[];let t=[0,0,0,0];for(let o=0;o<9;o+=.004){const e=k(i,t,.004);if(o>0&&(t[0]-r)*(e[0]-r)<=0&&e[0]!==t[0]){const h=(r-t[0])/(e[0]-t[0]);n.push({k0:i,height:t[1]+h*(e[1]-t[1]),area:t[3]+h*(e[3]-t[3])})}if(t=e,t[0]<0||t[2]>Math.PI||t[2]<-Math.PI/2)break}return n}function A(i){const r=[];for(let t=.005;t<=6;t+=.005)r.push(...M(t,i));r.sort((t,o)=>t.height-o.height);const n=[{k0:0,height:0,area:0}];for(const t of r){const o=n[n.length-1];if(t.area<o.area-.001)break;t.area>o.area&&n.push(t)}return{a:i,shapes:n,maxArea:n[n.length-1].area}}function D(i,r){const n=i.shapes;if(r<=0)return n[0];let t=0,o=n.length-1;if(r>=n[o].area)return n[o];for(;o-t>1;){const c=t+o>>1;n[c].area<r?t=c:o=c}const e=n[t],h=n[o],a=(r-e.area)/(h.area-e.area);return{k0:e.k0+a*(h.k0-e.k0),height:e.height+a*(h.height-e.height),area:r}}function b(i,r,n=new Float32Array(r+1)){if(n.fill(0),i.height<=0)return n;let t=[0,0,0,0],o=r;for(let e=0;e<9&&o>=0;e+=.004/2){const h=k(i.k0,t,.002);for(;o>=0;){const a=(r-o)/r*i.height;if(h[1]<a)break;const c=h[1]>t[1]?(a-t[1])/(h[1]-t[1]):0;n[o]=Math.max(0,t[0]+c*(h[0]-t[0])),o--}if(t=h,t[0]<0||t[2]>Math.PI)break}return n}export{A as pendantBranch,b as profile,D as shapeFor};
//# sourceMappingURL=pendant.js.map

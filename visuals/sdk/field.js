/*!
 * Pleno · visuals/sdk/field.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * SDK visual · campo de distancias: la distancia con signo a un contorno en
 * una rejilla, calculada una vez. La GPU la lee como textura (con
 * interpolación) en vez de aproximarla en cada píxel, que falla donde el
 * contorno se tuerce mucho. Vale para cualquier forma (un vaso, una piscina)
 * que se pueda dar como una línea de puntos: de unas curvas o de un SVG.
 *
 * Sin DOM: se puede calcular y probar fuera del navegador.
 */function K({line:t,inside:y,x0:r,y0:e,x1:w,y1:g,step:o,band:n}){const a=Math.floor((w-r)/o)+1,s=Math.floor((g-e)/o)+1,l=new Float32Array(a*s).fill(1/0),M=new Float32Array(a*s),m=Math.ceil(n/o)+1;for(let h=0;h+1<t.length;h++){const[c,i]=t[h],[x,q]=t[h+1],d=x-c,u=q-i,I=d*d+u*u;if(I===0)continue;const D=Math.max(0,Math.floor((Math.min(c,x)-r)/o)-m),E=Math.min(a-1,Math.ceil((Math.max(c,x)-r)/o)+m),G=Math.max(0,Math.floor((Math.min(i,q)-e)/o)-m),H=Math.min(s-1,Math.ceil((Math.max(i,q)-e)/o)+m);for(let j=G;j<=H;j++){const A=e+j*o;for(let F=D;F<=E;F++){const k=r+F*o,z=Math.min(1,Math.max(0,((k-c)*d+(A-i)*u)/I)),B=k-(c+z*d),C=A-(i+z*u),f=B*B+C*C,v=j*a+F;if(f>=l[v])continue;l[v]=f;const J=d*(A-i)-u*(k-c)>0;M[v]=J?-Math.sqrt(f):Math.sqrt(f)}}}for(let h=0;h<s;h++)for(let c=0;c<a;c++){const i=h*a+c,x=M[i];l[i]<=n*n?M[i]=Math.max(-n,Math.min(n,x)):M[i]=y(r+c*o,e+h*o)?-n:n}return{data:M,width:a,height:s,x0:r,y0:e,step:o,band:n}}function L(t,y,r){const e=Math.min(t.x0+(t.width-1)*t.step,Math.max(t.x0,y)),w=Math.min(t.y0+(t.height-1)*t.step,Math.max(t.y0,r)),g=(e-t.x0)/t.step,o=(w-t.y0)/t.step,n=Math.min(t.width-2,Math.floor(g)),a=Math.min(t.height-2,Math.floor(o)),s=g-n,l=o-a,M=(h,c)=>t.data[c*t.width+h];return(M(n,a)*(1-s)+M(n+1,a)*s)*(1-l)+(M(n,a+1)*(1-s)+M(n+1,a+1)*s)*l+Math.hypot(y-e,r-w)}export{K as distanceField,L as sampleField};
//# sourceMappingURL=field.js.map

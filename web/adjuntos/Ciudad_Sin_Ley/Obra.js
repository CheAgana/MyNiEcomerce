/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import*as T from'/web/js/lib/Three/three.module.min.js';
const{sin,cos,PI,hypot}=Math;
export class OB{
  constructor(){this.P=[];this.N=[];this.C=[];this.X=[];this.f=0;}
  tri(a,b,c,n,col,f=0){this.P.push(...a,...b,...c);if(!n){const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=hypot(...n)||1;n=n.map(x=>x/l);}const k=Array.isArray(n[0])?n:[n,n,n];for(let i=0;i<3;i++){this.N.push(...k[i]);this.C.push(...col);this.X.push(0,f);}}
  cara(a,b,c,d,col,f,n){this.tri(a,b,c,n,col,f);this.tri(a,c,d,n,col,f);}
  caja(x,y,z,w,h,d,col,f=0,ry=0){const C=cos(ry),S=sin(ry),q=(a,b,c)=>[x+(a*w*C+c*d*S)/2,y+b*h/2,z+(c*d*C-a*w*S)/2],v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(a=>q(...a));for(const[a,b,c,e]of[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]])this.cara(v[a],v[b],v[c],v[e],col,f);return this;}
  cil(x,y,z,r,h,n,col,f=0,eje=1,r2=r){const p=(a,s,R)=>{const c=cos(a)*R,q=sin(a)*R,t=s*h/2;return eje===1?[x+c,y+t,z-q]:eje===0?[x+t,y+c,z+q]:[x+c,y+q,z+t];},nn=a=>eje===1?[cos(a),0,-sin(a)]:eje===0?[0,cos(a),sin(a)]:[cos(a),sin(a),0],e=eje===1?[0,1,0]:eje===0?[1,0,0]:[0,0,1];
    for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=p(a,-1,r),B=p(b,-1,r),D=p(b,1,r2),E=p(a,1,r2);this.tri(A,B,D,[nn(a),nn(b),nn(b)],col,f);this.tri(A,D,E,[nn(a),nn(b),nn(a)],col,f);if(i>1||1){this.tri(p(0,1,0),E,D,e,col,f);this.tri(p(0,-1,0),B,A,e.map(v=>-v),col,f);}}return this;}
  perfil(L,w,col,f=0,w2){const n=L.length,q=(i,s)=>{const[z,y,k=1]=L[i%n];return[s*w/2*k,y,z];};for(let i=0;i<n;i++){const g=L[i][3]??f,c=L[i][4]||col;this.cara(q(i,-1),q(i+1,-1),q(i+1,1),q(i,1),c,g);}const ce=[L.reduce((a,p)=>a+p[0],0)/n,L.reduce((a,p)=>a+p[1],0)/n];for(let i=0;i<n;i++){const c=[w/2*(L[i][2]??1),ce[1],ce[0]];this.tri(c,q(i,1),q(i+1,1),[1,0,0],col,w2??f);this.tri([-c[0],c[1],c[2]],q(i+1,-1),q(i,-1),[-1,0,0],col,w2??f);}return this;}
  geo(){const g=new T.BufferGeometry(),n=this.P.length/3;g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(this.N),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(this.C,v=>v**.5*255),3,true));g.setAttribute('x',new T.BufferAttribute(Uint8Array.from(this.X),2));g.computeBoundingSphere();return g;}
}
const NE=[.02,.02,.022],GR=[.3,.3,.31],VI=[.03,.04,.05],BL=[1,1,1],FA=[1,.95,.8],RO=[1,.05,.03];
export function civiles(){
  const R={},rue=(r,w)=>{const o=new OB();o.cil(0,0,0,r,w,16,NE,0,0);o.cil(0,0,0,r*.62,w*1.04,10,[.42,.42,.44],8,0);o.cil(0,0,0,r*.2,w*1.1,6,[.1,.1,.1],0,0);return o.geo();};
  const arma=(id,{l,w,y0=.32,h1,h2,ca,r=.33,ej,vi,ex,col})=>{const o=new OB(),b=-l/2,f=l/2,k=h1;
    o.perfil([[b,y0+.12,.94],[f,y0+.12,.92],[f+.02,y0+.34,.95],[f-.05,k-.12,.96],[f-.5,k-.03,.98],[ca[3]+.12,k+.02,1],[ca[0]-.1,k+.03,1],[b+.06,k-.02,.97],[b-.02,y0+.45,.96]],w,BL,1);
    o.perfil([[b+.05,y0,.86],[f-.08,y0,.86],[f-.02,y0+.16,.9],[b,y0+.16,.9]],w,NE);
    o.perfil([[ca[0],k,.96],[ca[3],k,.96],[ca[2],h2-.05,.82],[ca[1],h2-.05,.82]],w,VI,4);
    o.perfil([[ca[1]-.05,h2-.07,.83],[ca[2]+.05,h2-.07,.83],[ca[2]-.05,h2,.78],[ca[1]+.05,h2,.78]],w,BL,1);
    for(const s of[-1,1]){const pi=(z0,z1,y1)=>{const a=s*w*.482,c=s*w*.413;o.cara([a,k,z0-.045],[a,k,z0+.045],[c,y1,z1+.045],[c,y1,z1-.045],BL,1);o.cara([c,y1,z1-.045],[c,y1,z1+.045],[a,k,z0+.045],[a,k,z0-.045],BL,1);};pi(ca[0]+.03,ca[1]+.03,h2-.04);pi(ca[3]-.03,ca[2]-.03,h2-.04);for(const z of vi)pi(z,z,h2-.04);
      o.caja(s*w*.36,k-.24,f-.03,w*.2,.13,.09,FA,2);o.caja(s*w*.38,k-.2,b+.01,w*.17,.16,.07,RO,2);o.caja(s*(w/2+.07),k+.08,ca[3]-.35,.14,.1,.09,BL,1);o.caja(s*w*.487,k-.2,(ca[1]+ca[2])/2,.012,.03,.14,GR,8);
      for(const z of ej)o.cil(s*(w/2-.12),r+.02,z,r+.07,.23,14,NE,0,0);}
    o.caja(0,y0+.24,f+.01,w*.5,.14,.05,NE);o.caja(0,y0+.42,b-.02,.42,.12,.03,[.8,.8,.75]);ex&&ex(o,{b,f,k,w,h2});
    R[id]={g:o.geo(),r:ej.flatMap(z=>[[w/2-.12,r,z,r],[-w/2+.12,r,z,r]]),ru:rue(r,.2),d:[w,h2,l],col};};
  arma('sedan',{l:4.5,w:1.76,h1:.92,h2:1.44,ca:[-1.75,-1.15,.35,1.05],ej:[1.38,-1.36],vi:[-.32]});
  arma('hatch',{l:3.7,w:1.64,h1:.94,h2:1.5,ca:[-1.75,-1.45,.4,1.05],ej:[1.18,-1.16],vi:[-.28],r:.3});
  arma('taxi',{l:4.5,w:1.76,h1:.92,h2:1.44,ca:[-1.75,-1.15,.35,1.05],ej:[1.38,-1.36],vi:[-.32],col:'#f2c21a',ex:(o,{h2})=>{o.caja(0,h2+.1,-.3,.55,.18,.2,[1,.9,.5],2);for(const s of[-1,1])o.caja(s*.885,.72,0,.012,.1,3,NE);}});
  arma('suv',{l:4.7,w:1.9,h1:1.12,h2:1.78,ca:[-2.2,-1.95,.35,1],ej:[1.42,-1.4],vi:[-1.2,-.35],r:.38,y0:.4});
  arma('van',{l:5.2,w:2,h1:1.25,h2:2.25,ca:[-2.5,-2.42,1.25,1.95],ej:[1.75,-1.6],vi:[-1.3,0,.9],r:.36,y0:.38});
  {const o=new OB(),AM=[1,1,1];o.perfil([[-5.6,.42,.97],[5.55,.42,.97],[5.7,.9,1],[5.62,3,.96],[5.3,3.2,.92],[-5.5,3.2,.92],[-5.65,2.9,.97]],2.5,AM,1);for(const s of[-1,1]){for(let i=0;i<8;i++)o.caja(s*1.235,2.05,-4.7+i*1.28,.05,.95,1.1,VI,4);o.caja(s*.9,.95,5.7,.35,.2,.05,FA,2);o.caja(s*.95,1.1,-5.68,.25,.3,.05,RO,2);for(const z of[3.7,-3.5])o.cil(s*1.14,.55,z,.58,.24,16,NE,0,0);}o.caja(0,2.05,5.68,2.2,1.4,.06,VI,4);o.caja(0,3,5.72,1.5,.26,.05,[1,.7,.2],2);o.caja(0,2.1,-5.66,1.9,.9,.06,VI,4);o.caja(0,3.3,-1,1.6,.2,3,[.7,.7,.7]);o.caja(1.252,1.9,4.75,.03,2.4,.95,VI,4);
    R.bus={g:o.geo(),r:[[1.13,.5,3.7,.5],[-1.13,.5,3.7,.5],[1.13,.5,-3.5,.5],[-1.13,.5,-3.5,.5]],ru:rue(.5,.28),d:[2.5,3.3,11.4]};}
  {const o=new OB();o.perfil([[1.7,.6,.95],[3.55,.6,.95],[3.6,1.5,1],[3.2,2.5,.92],[1.75,2.55,.92]],2.2,BL,1);o.caja(0,1.95,3.42,1.85,.75,.4,VI,4);for(const s of[-1,1]){o.caja(s*1.06,1.95,2.55,.06,.7,.9,VI,4);o.caja(s*.8,.95,3.6,.3,.2,.06,FA,2);o.caja(s*.9,.8,-3.5,.25,.16,.05,RO,2);}o.caja(0,.72,-.5,1.1,.24,6.2,NE);o.caja(0,2.05,-.95,2.3,2.4,5,[.85,.85,.82]);o.caja(0,2.05,-3.47,2.1,2.2,.04,[.7,.7,.68]);
    R.camion={g:o.geo(),r:[[.98,.45,2.7,.45],[-.98,.45,2.7,.45],[.98,.45,-2.3,.45],[-.98,.45,-2.3,.45]],ru:rue(.45,.3),d:[2.3,3.3,7.2]};}
  return R;
}

const CO=[.78,.76,.7],PI2=[.55,.53,.5],MA=[.3,.19,.1],AZ=[.05,.12,.42],SI=[.24,.24,.26];
const pared=(o,x,z,w,d,y0,h,col,ab)=>{const L=w>d?w:d,e=w>d,A=(ab||[]).slice().sort((a,b)=>a[0]-b[0]);let c=-L/2;const pz=(a,b,y,k)=>{if(b-a<.02||k<.02)return;const m=(a+b)/2;o.caja(x+(e?m:0),y0+y+k/2,z+(e?0:m),e?b-a:w,k,e?d:b-a,col);};for(const[p,an,b0,b1]of A){pz(c,p-an/2,0,h);pz(p-an/2,p+an/2,0,b0);pz(p-an/2,p+an/2,b1,h-b1);if(b0>.3)o.caja(x+(e?p:0),y0+(b0+b1)/2,z+(e?0:p),e?an:.05,b1-b0,e?.05:an,VI,4);c=p+an/2;}pz(c,L/2,0,h);};
const LE={P:['11110','10001','11110','10000','10000'],O:['01110','10001','10001','10001','01110'],L:['10000','10000','10000','10000','11111'],I:['111','010','010','010','111'],C:['01111','10000','10000','10000','01111'],A:['01110','10001','11111','10001','10001'],H:['10001','10001','11111','10001','10001'],S:['01111','10000','01110','00001','11110'],T:['11111','00100','00100','00100','00100'],E:['11111','10000','11110','10000','11111'],R:['11110','10001','11110','10010','10001'],M:['10001','11011','10101','10001','10001']};
export const letras=(o,t,x,y,z,s,col,nz=1)=>{let w=0;for(const c of t)w+=(LE[c]?.[0].length||3)+1;let p=-w/2*s;for(const c of t){const g=LE[c];if(g)g.forEach((f,j)=>[...f].forEach((v,i)=>v==='1'&&o.caja(x+(p+(i+.5)*s)*nz,y+(4-j)*s,z,s*.94,s*.94,.1,col,2)));p+=((g?.[0].length||3)+1)*s;}};
const mesa=(o,x,y,z,w,d,c=MA)=>{o.caja(x,y+.74,z,w,.06,d,c);for(const a of[-1,1])for(const b of[-1,1])o.caja(x+a*(w/2-.06),y+.36,z+b*(d/2-.06),.06,.72,.06,c);},silla=(o,x,y,z,c=SI,r=1)=>{o.caja(x,y+.44,z,.46,.07,.46,c);o.caja(x,y+.75,z+r*.21,.46,.55,.06,c);o.caja(x,y+.2,z,.08,.4,.08,NE);};
const base=(x,y,z,w,d,h,col,puerta)=>{const o=new OB();o.caja(0,.02,0,w,.08,d,[.5,.48,.44]);o.caja(0,h+.1,0,w+.5,.24,d+.5,SI);pared(o,0,d/2,w,.25,0,h,col,puerta);pared(o,0,-d/2,w,.25,0,h,col,[[-w/3,1.6,1.1,2.4],[0,1.6,1.1,2.4],[w/3,1.6,1.1,2.4]]);for(const s of[-1,1])pared(o,s*w/2,0,.25,d,0,h,col,[[-d/4,1.8,1.1,2.4],[d/4,1.8,1.1,2.4]]);return o;},mueve=(o,x,y,z)=>{for(let i=0;i<o.P.length;i+=3){o.P[i]+=x;o.P[i+1]+=y;o.P[i+2]+=z;}return o;};
export function comisaria(x,y,z){const o=base(0,0,0,24,14,5,CO,[[-8,2.4,1,2.5],[0,4.8,0,4.2],[8,2.4,1,2.5]]);o.caja(0,4.6,7.2,24.3,.5,.3,AZ);letras(o,'POLICIA',0,5.4,7.1,.32,[.3,.5,1]);mesa(o,-4,.06,1,5,1.1);for(const i of[-5.5,-4,-2.5])silla(o,i,.06,-.2,AZ,-1);pared(o,4,-2.5,.2,8,.06,4.9,CO,[[2.4,1.3,0,2.3]]);for(let i=0;i<14;i++)o.cil(4.6+i*.5,1.4,-1.5,.03,2.8,5,GR,8);for(let i=0;i<2;i++)o.caja(6+i*3,.4,-6,1.9,.2,.8,GR);for(let i=0;i<4;i++)o.caja(-11,1,-5+i*1.1,.7,1.9,1,[.25,.3,.4]);o.caja(0,.03,13,26,.05,11,[.16,.16,.17]);return mueve(o,x,y,z);}
export function hospital(x,y,z){const W=[.86,.87,.86],o=base(0,0,0,28,16,3.8,W,[[-9,3,1,2.6],[0,3.4,0,2.6],[9,3,1,2.6]]);o.caja(0,3.3,8.2,28.3,.4,.3,[.75,.05,.05]);letras(o,'HOSPITAL',0,4.3,8.1,.34,[1,.15,.12]);o.caja(-11,5.4,8.1,2.4,.7,.12,[1,.1,.1],2);o.caja(-11,5.4,8.1,.7,2.4,.12,[1,.1,.1],2);mesa(o,0,.06,0,4.5,1);for(let i=0;i<5;i++){o.caja(-11+i*5.5,.45,-6,1,.25,2,[.8,.85,.9]);o.caja(-11+i*5.5,.65,-6.75,.8,.14,.4,[1,1,1]);o.caja(-11+i*5.5+.9,1.1,-6.8,.06,2,.06,GR);}for(let i=0;i<4;i++)silla(o,8+i*1.1,.06,2,[.2,.45,.5]);return mueve(o,x,y,z);}
export function taller(x,y,z){const o=base(0,0,0,18,14,4.4,[.72,.5,.16],[[-4.4,5,0,3.8],[4.4,5,0,3.8]]);o.caja(0,4,7.2,18.3,.6,.3,NE);letras(o,'TALLER',0,4.9,7.1,.34,[1,.75,.2]);for(const i of[-1,1]){o.caja(i*4.4-1.6,.14,0,.5,.12,6,[.8,.65,.1]);o.caja(i*4.4+1.6,.14,0,.5,.12,6,[.8,.65,.1]);}mesa(o,0,.06,-6,6,1,GR);for(let i=0;i<5;i++)o.cil(-8,.25+i*.24,-5.6,.36,.22,10,NE);o.caja(8,1,-5.5,1,2,1.2,[.7,.1,.08]);return mueve(o,x,y,z);}
export function interior(b){
  const w=b[4]-.12,d=b[6]-.12,c=cos(b[3]),s=sin(b[3]),o=new OB(),p=b.pt,pi=min4(4,Math.max(1,Math.round((b[5]-.1)/3.1))),hh=pi>1?Math.min(3.1,(b[5]-.1)/pi):Math.min(3.1,b[5]-.05),t=b[7]*97%1,ran=k=>{const v=sin(b[7]*913.7+k*37.7)*4375.8;return v-Math.floor(v);};
  const HU=pi>1,ex=p.nx?-p.nx:1,ez=p.nz?-p.nz:1,sx=ex*(w/2-.75),sz=ez*(d/2-2.9),hx0=sx-.7,hx1=sx+.7,hz0=sz-2.5,hz1=sz+2.5,pc=[[.24,.15,.08],[.3,.27,.23],[.28,.12,.08],[.17,.19,.21]][b[7]*41%4|0];
  for(let i=0;i<=pi;i++){const y=i*hh+(i?0:b.ba||.05);if(y>b[5]-.2&&i===pi&&pi>1){}const L=i&&i<pi&&HU?[[-w/2,hx0,-d/2,d/2],[hx1,w/2,-d/2,d/2],[hx0,hx1,-d/2,hz0],[hx0,hx1,hz1,d/2]]:i===pi&&pi*hh>b[5]-.06?[]:[[-w/2,w/2,-d/2,d/2]];for(const[a,e,f,g]of L)if(e-a>.05&&g-f>.05)o.caja((a+e)/2,y-.06,(f+g)/2,e-a,.12,g-f,i<pi?pc:[.42,.4,.37]);}
  for(let i=0;i<pi;i++){const y=i*hh+(i?0:(b.ba||.05)-.05),PA=[[.46,.41,.33],[.34,.42,.42],[.48,.36,.3],[.4,.42,.33]][b[7]*77%4|0],door=k=>i===0?[[0,1.5,0,2.3]]:null;
    for(const[nx,nz,l,an]of[[0,1,d/2,w],[0,-1,d/2,w],[1,0,w/2,d],[-1,0,w/2,d]]){const es=p.nx===nx&&p.nz===nz&&!i,q=(a,h)=>nx?[nx*l,y+h,a]:[a,y+h,nz*l];const pl=(a,e,h0,h1)=>{const m=[q(a,h0),q(e,h0),q(e,h1),q(a,h1)],k=o.P.length/3;o.cara(...m,PA);o.oc=o.oc||[];o.oc.push([k,o.P.length/3]);};if(es){pl(-an/2,-.75,0,hh);pl(.75,an/2,0,hh);pl(-.75,.75,2.3,hh);}else pl(-an/2,an/2,0,hh);}
    if(HU&&i<pi-1)for(let k=0;k<12;k++)o.caja(sx,y+(k+1)*hh/12-.09+.05,sz+ez*(-2.3+k*.4),1.3,.18,.42,MA);
    const cx=-ex*w*.22,cz=-ez*d*.1,ti=(t*5+i)|0;
    if(ti%4===0){o.caja(cx,y+.32,cz-ez*0,1.6,.4,2,[.7,.7,.74]);o.caja(cx,y+.58,cz+.75,1.4,.14,.4,[.95,.95,.95]);o.caja(-ex*(w/2-.4),y+.9,cz,.55,1.8,1.6,MA);mesa(o,cx+ex*1.5,y+.05,cz,.6,.5);}
    else if(ti%4===1){o.caja(cx,y+.28,cz,2.2,.4,.9,[.3,.1,.08]);o.caja(cx,y+.65,cz+.4,2.2,.5,.2,[.3,.1,.08]);o.caja(cx,y+.8,cz-2.2,1.3,.75,.08,NE);o.caja(cx,y+.8,cz-2.15,1.2,.66,.05,[.15,.4,.7],2);mesa(o,cx,y+.05,cz-1,1.1,.5);}
    else if(ti%4===2){for(let k=0;k<3;k++){const z=-d/2+1+k*Math.min(1.9,(d-2)/3);o.caja(cx,y+.95,z,Math.min(3,w*.35),1.8,.4,MA);for(let e=0;e<7;e++)o.caja(cx-1+e*.32,y+.5+(e%3)*.5,z+.22,.22,.24,.16,[ran(e+k),ran(e+k+9)*.7,ran(e*3+k)*.6]);}mesa(o,cx+ex*1,y+.05,d*.2*-ez,1.8,.6);}
    else{for(let k=0;k<Math.min(4,w*d/30|0);k++){const X=cx+(k%2-.5)*2.6,Z=cz+(k>>1)*2.2-1;mesa(o,X,y+.05,Z,1.5,.7,[.6,.55,.5]);silla(o,X,y+.05,Z+.7);o.caja(X,y+1.02,Z-.1,.5,.32,.04,NE);o.caja(X,y+1.02,Z-.075,.46,.28,.02,[.3,.6,.8],2);}}
    o.caja(0,y+hh-.16,0,.9,.05,.3,[1,.95,.85],2);
  }
  for(let i=0;i<o.P.length;i+=3){const x=o.P[i],z=o.P[i+2],nx=o.N[i],nz=o.N[i+2];o.P[i]=x*c-z*s+b[0];o.P[i+1]+=b[1];o.P[i+2]=x*s+z*c+b[2];o.N[i]=nx*c-nz*s;o.N[i+2]=nx*s+nz*c;}
  const ge=o.geo.bind(o);o.geo=()=>{const k=new Uint8Array(o.P.length/3);(o.oc||[]).forEach(([a,e])=>k.fill(1,a,e));const f=n=>v=>v.filter((_,i)=>!k[i/n|0]);const S={P:o.P,N:o.N,C:o.C,X:o.X};o.P=f(3)(S.P);o.N=f(3)(S.N);o.C=f(3)(S.C);o.X=f(2)(S.X);const g=ge();Object.assign(o,S);return g;};
  return o;
}
const min4=(a,b)=>a<b?a:b;

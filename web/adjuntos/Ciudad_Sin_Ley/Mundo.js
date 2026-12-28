/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import*as T from'/web/js/lib/Three/three.module.min.js';
import{CI1}from'../Guerra_Jets/Ciudad.js';
import{OL}from'../Guerra_Lanchas/Mundo.js';
import{PK1,material,LUZ,SAL}from'./Pack.js';
import{CL1}from'./Calles.js';
import{FR1}from'./Frente.js';
import{VE1}from'./Vereda.js';
import{CH}from'./Choque.js';
import{OB,comisaria,hospital,taller,interior}from'./Obra.js';
const{sin,cos,PI,abs,min,max,hypot,floor,ceil}=Math,B='/web/adjuntos/Ciudad_Sin_Ley/',SZ=23000;
export const LU=[
  ['aeropuerto','l_base',-1900,-2900,1,.7,860,260,1],['miami','l_miami',-2770,-3655,0,1.9,820,950,1],
  ['tokio','l_centro',-85,-675,0,5.3,175,135,1],['habana','l_centro',195,100,0,.35,53,46,1],['armeria','l_centro',175,-145,0,.05,16,14],['banco','l_centro',-205,-15,0,.3,19,20],['hogar','l_centro',125,295,0,0,18,18],['casa','l_centro',425,-125,0,.1,15,15],['oficina','l_centro',-285,160,0,.4,17,13],['deptos','l_centro',285,300,0,.1,19,12],['cafe','l_centro',-110,-120,0,.15,14,12],
  ['villa','l_barrio',555,-725,0,2.3,100,98,1],['ruina','l_barrio',-760,330,0,2.75,68,84,1],['fabrica','l_barrio',2020,-300,0,.1,30,46,1],['deposito','l_barrio',1360,-725,0,.15,50,75,1],['torre','l_barrio',-500,-90,0,.5,14,9],['ruso','l_barrio',1080,390,0,.8,95,95,1],['horror','l_barrio',-1560,1355,0,.2,66,115,1],
  ['metro','l_barrio',495,610,0,-260,0,0,2],['backrooms','l_barrio',-110,-60,0,-300,0,0,2],['sala','l_barrio',1100,340,0,-240,0,0,2],['sotano','l_barrio',-1540,1290,0,-240,0,0,2],
  ['rocas','l_chaco',-5185,-1580,0,.35,820,850,1],['ruinas','l_chaco',-4305,-700,0,1.5,39,51,1],['columnas','l_chaco',-4305,-500,0,.05,37,42,1],['arco','l_chaco',-3200,-2700,0,5.25,172,255,1],['pueblo','l_chaco',-3600,-2005,0,10.6,85,74,1],['bodega','l_chaco',-3705,-1705,0,.4,18,21],['japon','l_chaco',-1075,-350,0,.7,37,22],['proc','l_chaco',-3500,-3005,0,.6,266,256,1]
];
const PD={l_base:4500,l_miami:3600,l_centro:850,l_barrio:750,l_chaco:1100},PLA={miami:1,tokio:1,proc:1};
export const OBR=[['comis0',-10,-110,0],['comis1',1570,320,0],['comis2',-1060,490,0],['hospital0',600,125,0],['hospital1',-1900,950,0],['taller0',330,-330,0],['taller1',1250,560,0],['armeria2',1515,515,0]];
const EX=[
  {w:14,p:[[-1444,-1141],[-1500,-1260,0],[-1560,-1360,13],[-1640,-1560,17],[-1780,-2010,17],[-1850,-2190,12],[-1890,-2310,0],[-1890,-2420]]},
  {w:12,s:1,p:[[-1890,-2420],[-1890,-2755]]},{w:12,p:[[-1890,-2420],[-1350,-2560],[-1290,-3000],[-1100,-3280]]},{w:12,s:1,p:[[-1350,-2560],[-1290,-3000]]},
  {w:10,s:1,p:[[-1890,-2420],[-2600,-2380],[-3300,-2330],[-3480,-2060],[-3520,-1900],[-4100,-1800],[-4745,-1600]]},{w:10,s:1,p:[[-3300,-2330],[-3345,-2600],[-3345,-3170],[-3215,-3200],[-3205,-3700]]},{w:8,s:1,p:[[-4100,-1800],[-4200,-1000],[-4250,-600]]},{w:10,s:1,p:[[-1290,-3000],[-1440,-3110],[-2340,-3110],[-2340,-3170]]}
];
export async function MD1(u,R,nivel,av){
  const q=LU.filter(l=>l[6]).map(l=>[l[2],l[3],l[6]+8,l[7]+8]),ob=OBR.map(o=>[o[1],o[2],44,40]),fuera0=(x,z)=>[...q,...ob].some(a=>abs(x-a[0])<a[2]/2+2&&abs(z-a[1])<a[3]/2+2);
  const G=new T.Group(),C=await CI1(u,Math.min(4,R.capabilities.getMaxAnisotropy()),nivel,{luz:LUZ,calle:1,quita:[...q,...ob],llano:LU.filter(l=>l[8]===1).map(l=>[l[2],l[3],l[6],l[7]])});av(.35);G.add(C.g);
  const M={G,C,u,LG:new Map(),IN:new Map()};
  const im=await new Promise((r,n)=>{const i=new Image();i.onload=()=>r(i);i.onerror=n;i.src='/web/adjuntos/Guerra_Jets/suelo.webp';}),K=1024,c=document.createElement('canvas');c.width=c.height=K;const x2=c.getContext('2d',{willReadFrequently:true});x2.drawImage(im,0,0,K,K);const px=x2.getImageData(0,0,K,K).data,MA=new Float32Array(K*K);
  {const t=new Uint8Array(K*K);for(let i=0;i<K*K;i++)t[i]=px[i*4+2]/(px[i*4]+1)>1.7?1:0;for(let j=1;j<K-1;j++)for(let i=1;i<K-1;i++){let s=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)s+=t[(j+a)*K+i+b];MA[j*K+i]=s/9;}}
  const mj=(x,z)=>{x=(x/SZ+.5)*K-.5;z=(z/SZ+.5)*K-.5;const i=floor(x),j=floor(z);if(i<0||j<0||i>K-2||j>K-2)return 0;x-=i;z-=j;const k=j*K+i;return(MA[k]*(1-x)+MA[k+1]*x)*(1-z)+(MA[k+K]*(1-x)+MA[k+K+1]*x)*z;};
  const hondo=M.hondo=(x,z)=>{const m=mj(x,z);return m<.45?C.alto(x,z):.6-9*(m-.45)*1.6;};M.mj=mj;
  let ol=.5,tw=0;const FA=new Float32Array(8);M.mar=(t,o,rv)=>{ol=o;tw=t;OL.forEach((w,i)=>FA[i]=w.w*(t%600)%(2*PI));M.rv=rv;};
  M.agua=(x,z)=>{const m=mj(x,z);if(m<.3)return-1e6;const k=.1+.9*min(1,max(0,(m-.4)*1.7));let y=0;for(let i=0;i<8;i++){const w=OL[i];y+=(w.e?w.h*(M.rv||0):w.h)*sin(x*w.x+z*w.z-FA[i]);}return .35+y*ol*k*.75;};
  M.C=C;M.u=u;M.fuera=fuera0;const ex=EX.map(e=>({...e,p:e.p.map(p=>p[2]===0?[p[0],p[1],C.alto(p[0],p[1])+.15]:p)}));
  const cal=M.cal=CL1(await C.calles(),M,ex);G.add(cal.g);
  const PU=[];for(const e of ex)for(let i=0;i<e.p.length-1;i++)if(e.p[i][2]!==undefined&&e.p[i+1][2]!==undefined)PU.push([...e.p[i],...e.p[i+1],e.w]);
  const puente=(x,y,z,su)=>{let r=-1e9;for(const p of PU){const dx=p[3]-p[0],dz=p[4]-p[1],t=((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz);if(t<-.02||t>1.02)continue;if(abs((x-p[0])*dz-(z-p[1])*dx)/hypot(dx,dz)>p[6]/2+.6)continue;const h=p[2]+(p[5]-p[2])*t+.1;if(h<y+su)r=max(r,h);}return r;};
  const DT1=new T.DataArrayTexture(new Uint8Array(4).fill(255),1,1,1);DT1.needsUpdate=true;const MO=M.liso=material(u,DT1,{doble:1});M.tl=DT1;
  {const o=new OB();for(const p of PU){const dx=p[3]-p[0],dz=p[4]-p[1],L=hypot(dx,dz),ry=Math.atan2(dx,dz),n=max(1,ceil(L/30)),ux=dz/L,uz=-dx/L;for(let i=0;i<n;i++){const t=(i+.5)/n,x=p[0]+dx*t,z=p[1]+dz*t,h=p[2]+(p[5]-p[2])*t,l=L/n+.2,sl=(p[5]-p[2])/n/2;
      const q=(s,e,y)=>[x+ux*s*p[6]/2+dx/L*e*l/2,h+y+sl*e,z+uz*s*p[6]/2+dz/L*e*l/2],K=[.42,.42,.4];o.cara(q(-1,-1,-.9),q(1,-1,-.9),q(1,1,-.9),q(-1,1,-.9),K);for(const s of[-1,1]){o.cara(q(s*1.04,-1,-.9),q(s*1.04,1,-.9),q(s*1.04,1,.85),q(s*1.04,-1,.85),K);o.cara(q(s*.99,-1,0),q(s*.99,1,0),q(s*.99,1,.85),q(s*.99,-1,.85),[.6,.6,.57]);o.cara(q(s*1.04,-1,.85),q(s*1.04,1,.85),q(s*.99,1,.85),q(s*.99,-1,.85),[.75,.2,.15]);}
      if(h>7){const b=-9;for(const s of[-.6,.6])o.caja(x+ux*s*p[6]/2,(h+b)/2-.4,z+uz*s*p[6]/2,1.5,h-b-1,2,K,0,ry);}if(p[2]===p[5]&&i%5===2){for(const s of[-1,1]){o.caja(x+ux*s*(p[6]/2+.5),h+11,z+uz*s*(p[6]/2+.5),1,24,1.2,[.85,.85,.82],0,ry);}o.caja(x,h+20,z,p[6]+2,1,1,[.85,.85,.82],0,ry);}}}
    M.pu=new T.Mesh(o.geo(),MO);M.pu.layers.enable(1);G.add(M.pu);M.puc=new CH(o.P,null,12);}

  const pon=(it,P,x,y,z,g,id)=>{const e=new T.Group(),[co,s]=[[1,0],[0,1],[-1,0],[0,-1]][g];for(const[n,p]of Object.entries(it.p)){if(n==='hojasL')continue;const m=new T.Mesh(P.geo(p.L[0]),PLA[id]?(P.mp=P.mp||material(u,P.tx,{doble:1,plano:1})):(P.mt=P.mt||material(u,P.tx,{doble:1})));m.layers.enable(1);e.add(m);}const es=id==='sotano'?1.8:1;e.position.set(x,y,z);e.scale.setScalar(es);e.rotation.y=g*PI/2;e.updateMatrixWorld();
    const q=it.p.cuerpo.L[0],ge=P.geo(q),v=ge.attributes.position.array,w=new Float32Array(v.length),fl=ge.attributes.x.array,I=ge.index.array,J=[];for(let i=0;i<v.length;i+=3){w[i]=(v[i]*co+v[i+2]*s)*es+x;w[i+1]=v[i+1]*es+y;w[i+2]=(v[i+2]*co-v[i]*s)*es+z;}let hj=0;for(let i=0;i<I.length;i+=3)hj+=fl[I[i]*2+1]&16?1:0;const fh=hj<I.length/3*.55;for(let i=0;i<I.length;i+=3)if(!fh||!(fl[I[i]*2+1]&16))J.push(I[i],I[i+1],I[i+2]);return{e,c:new CH(w,J,id==='miami'||id==='rocas'||id==='aeropuerto'?8:4)};};
  const altL=(x,z,w,d)=>{let h=-9;for(const a of[-1,-.5,0,.5,1])for(const b of[-1,-.5,0,.5,1])h=max(h,C.alto(x+a*w/2,z+b*d/2));return h;};
  const zocalo=(x,z,w,d,y)=>{const o=new OB(),e=[.36,.35,.32],a=w/2+.6,b=d/2+.6,f=5,h=4,p=(s,t,k)=>[x+s*(a+k*f),y-k*h-.04,z+t*(b+k*f)];o.cara(p(-1,1,0),p(1,1,0),p(1,-1,0),p(-1,-1,0),e);for(const[s,t,q,r]of[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])o.cara(p(s,t,1),p(q,r,1),p(q,r,0),p(s,t,0),e);return o;};
  const suma=(o,m=MO)=>{const e=new T.Mesh(o.geo(),m);e.layers.enable(1);return{e,c:new CH(o.P,null,4)};};
  M.sitio=id=>{const l=LU.find(l=>l[0]===id);if(l)return[l[2],yL(l),l[3]];const o=OBR.find(o=>o[0]===id);return o&&[o[1],altL(o[1],o[2],30,26)+.12,o[2]];};
  const yL=l=>l[8]===2?C.alto(l[2],l[3])+l[5]:l[8]?C.alto(l[2],l[3])+.12:altL(l[2],l[3],l[6],l[7])+.1;M.yL=yL;
  const PK=new Map(),NG=id=>{const g=M.LG.get(id);if(g){G.remove(g.e);g.z&&(G.remove(g.z.e),g.z.e.geometry.dispose());M.LG.delete(id);}};
  const paquete=n=>{const P={n,l:LU.filter(l=>l[1]===n)};PK.set(n,P);PK1(B+n+'.bin',{gl:R,lado:nivel>1?512:nivel?256:128,ani:nivel?4:1}).then(async p=>{if(M.fin1)return p.libre();P.p=p;for(const l of P.l){if(PK.get(n)!==P)return;const it=p.it[l[0]];if(!it)continue;const y=yL(l),g=pon(it,p,l[2],y-(l[8]===2?0:l[5]),l[3],l[4],l[0]);g.i=l[8]===2;if(!l[8]){g.z=suma(zocalo(l[2],l[3],l[6],l[7],y));G.add(g.z.e);}G.add(g.e);M.LG.set(l[0],g);await new Promise(r=>setTimeout(r,20));}
      if(n==='l_centro'){const a=OBR.at(-1),y=altL(a[1],a[2],16,14)+.1,g=pon(p.it.armeria,p,a[1],y,a[2],0,'armeria');g.z=suma(zocalo(a[1],a[2],16,14,y));G.add(g.z.e,g.e);M.LG.set('armeria2',g);}P.ok=1;}).catch(()=>{PK.delete(n);});return P;};
  M.faltan=()=>[...PK.values()].some(p=>!p.ok);
  for(const o of OBR){const k=o[0].slice(0,-1);if(k==='armeria')continue;const y=altL(o[1],o[2],30,26)+.12,b=({comis:comisaria,hospital,taller})[k](o[1],y,o[2]),z=zocalo(o[1],o[2],32,28,y);const g=suma(b);g.z=suma(z);G.add(g.e,g.z.e);M.LG.set(o[0],g);}
  av(.5);

  const RE=C.RE,edi=(x,z)=>RE.get(floor(x/80)*4096+floor(z/80))||[],cerca=(x,z,m=0)=>{const o=[];for(const g of M.LG.values())for(const c of g.z?[g.c,g.z.c]:[g.c])if(x>c.a[0]-m&&x<c.b[0]+m&&z>c.a[2]-m&&z<c.b[2]+m)o.push(c);for(const g of M.IN.values())if(x>g.c.a[0]-m&&x<g.c.b[0]+m&&z>g.c.a[2]-m&&z<g.c.b[2]+m)o.push(g.c);return o;};
  M.piso=(x,y,z,su=.65)=>{let h=hondo(x,z);if(y<h-20)h=-1e9;h=max(h,puente(x,y,z,su));for(const c of cerca(x,z))h=max(h,c.piso(x,y,z,su));for(const b of edi(x,z)){const t=b[1]+b[5];if(t>y+su||t<h||b.ab&&y<t-.5)continue;const c=cos(b[3]),s=sin(b[3]),X=x-b[0],Z=z-b[2];if(abs(X*c+Z*s)<b[4]/2&&abs(Z*c-X*s)<b[6]/2)h=t;}return h;};
  const pe={x:0,z:0};
  let VER=null;
  M.empuja=(o,y,h,r,v)=>{let k=0;if(y>-60&&VER&&VER.choca(o,y,r,v))k=2;const y0=y+.55,y1=max(y0+.1,y+h);M.hx=M.hz=0;
    if(y>-60)for(const b of edi(o.x,o.z)){if(b.ab||y0>b[1]+b[5])continue;const c=cos(b[3]),s=sin(b[3]),X=o.x-b[0],Z=o.z-b[2],a=X*c+Z*s,e=Z*c-X*s,p=b[4]/2+r-abs(a),q=b[6]/2+r-abs(e);if(p<=0||q<=0)continue;let nx=0,nz=0;if(p<q){const g=a<0?-1:1;nx=c*g;nz=s*g;o.x+=nx*p;o.z+=nz*p;}else{const g=e<0?-1:1;nx=-s*g;nz=c*g;o.x+=nx*q;o.z+=nz*q;}M.hx=nx;M.hz=nz;k=1;}
    for(const c of cerca(o.x,o.z,r))if(c.empuja(o,y0,y1,r)){M.hx=c.hx;M.hz=c.hz;k=1;}
    if(M.puc.empuja(o,y0,y1,r)){M.hx=M.puc.hx;M.hz=M.puc.hz;k=1;}
    if(y>-60)for(const t of C.arb(o.x,o.z,r+.5)){if(y>t[1]+t[3])continue;const dx=o.x-t[0],dz=o.z-t[2],d=hypot(dx,dz)||.01,q=r+.28-d;if(q>0){o.x+=dx/d*q;o.z+=dz/d*q;M.hx=dx/d;M.hz=dz/d;k=k||2;}}
    return k;};
  M.rayo=(x,y,z,dx,dy,dz,L)=>{let r=L;for(const g of M.LG.values()){r=g.c.rayo(x,y,z,dx,dy,dz,r);if(g.z)r=g.z.c.rayo(x,y,z,dx,dy,dz,r);}for(const g of M.IN.values())r=g.c.rayo(x,y,z,dx,dy,dz,r);r=M.puc.rayo(x,y,z,dx,dy,dz,r);
    if(y>-60){const V=new Set();for(let t=0;t<=r+40;t+=40){const a=min(t,r);for(const b of edi(x+dx*a,z+dz*a)){if(V.has(b)||b.ab)continue;V.add(b);const c=cos(b[3]),s=sin(b[3]),X=x-b[0],Z=z-b[2];let u=0,v=r;for(const[o,d,l,h]of[[X*c+Z*s,dx*c+dz*s,-b[4]/2,b[4]/2],[Z*c-X*s,dz*c-dx*s,-b[6]/2,b[6]/2],[y,dy,b[1]-4,b[1]+b[5]]]){if(abs(d)<1e-9){if(o<l||o>h){v=-1;break;}continue;}let e=(l-o)/d,f=(h-o)/d;if(e>f)[e,f]=[f,e];u=max(u,e);v=min(v,f);}if(u<=v&&u>.01)r=min(r,u);}}
      for(let t=0,p=0;t<r;){p=t;t=min(r,t+max(2,t*.06));if(y+dy*t<C.alto(x+dx*t,z+dz*t)){for(let i=0;i<7;i++){const m=(p+t)/2;if(y+dy*m<C.alto(x+dx*m,z+dz*m))t=m;else p=m;}r=t;break;}}}
    return r;};
  M.ve=(a,b,h=1.5)=>{const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=hypot(dx,dy,dz)||1;return M.rayo(a.x,a.y+h,a.z,dx/l,dy/l,dz/l,l)>=l-.8;};

  const PLN={g:new T.Group(),m:[]};G.add(PLN.g);let PP=null,puy=0,pux=1e9,puz=1e9;
  if(nivel)PK1(B+'plantas.bin',{gl:R,lado:nivel>1?512:256}).then(p=>{if(M.fin1)return p.libre();PP=p;const ID=['arbol','verde','coco','coco2','cerezo','cerezo2'].filter(i=>p.it[i]);M.pl=ID;for(const id of ID)for(const[n,q]of Object.entries(p.it[id].p))for(const lv of n==='hojas'?[0]:n==='hojasL'?[1]:[0,1]){const g0=p.geo(q.L[min(lv,q.L.length-1)]),g=new T.InstancedBufferGeometry();g.index=g0.index;for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setAttribute('iP',new T.InstancedBufferAttribute(new Float32Array(160*4),4));g.instanceCount=0;const m=new T.Mesh(g,PLN.mt=PLN.mt||material(u,p.tx,{inst:1,planta:1,doble:1}));m.frustumCulled=m.visible=false;m.layers.enable(1);m.id1=id+lv;PLN.g.add(m);PLN.m.push(m);}pux=1e9;}).catch(()=>{});
  const EL={0:['arbol','verde','coco','arbol','coco2','verde','arbol'],1:['cerezo','cerezo2'],2:['cerezo2','cerezo']},HM={arbol:11,verde:8,coco:9,coco2:8,cerezo:7,cerezo2:5,seco:9};
  const plantas=(x,z)=>{const r=nivel>1?150:95;u.uAr.value=PP?r:0;const cy=M.cy||0;if(!PP||hypot(x-pux,z-puz)<8&&abs(Math.atan2(sin(cy-puy),cos(cy-puy)))<.18)return;pux=x;puz=z;puy=cy;const cs=cos((M.cf||.9)+.24),sx=sin(cy),sz=cos(cy),Rn=nivel>1?34:15;const N={};for(const m of PLN.m)m.geometry.instanceCount=0;const L=C.arb(x,z,r+14).sort((a,b)=>hypot(a[0]-x,a[2]-z)-hypot(b[0]-x,b[2]-z)).slice(0,nivel>1?300:140);
    for(const t of L){const dx=t[0]-x,dz=t[2]-z,d=hypot(dx,dz);if(d>30&&(dx*sx+dz*sz)/d<cs)continue;const h=abs(t[0]*7.31+t[2]*3.77)|0,l=EL[t[4]>1?2:t[4]|0]||EL[0],id=l[h%l.length];(N[id+(d<Rn?0:1)]=N[id+(d<Rn?0:1)]||[]).push(t[0],t[1]+.1,t[2],Math.round(min(1.6,max(.45,t[3]/HM[id]*1.05))*100)+(h%97)/97*.99);}
    for(const m of PLN.m){const a=N[m.id1];m.visible=!!a;if(!a)continue;const n=min(160,a.length/4),b=m.geometry.attributes.iP;b.array.set(a.slice(0,n*4));b.needsUpdate=true;m.geometry.instanceCount=n;}};
  M.puerta=b=>{if(b.pt!==undefined)return b.pt;if(b[4]<7.5||b[6]<7.5||b[4]>60||b[6]>60||b[5]<3.2)return b.pt=null;const c=cos(b[3]),s=sin(b[3]);let ba=.05;for(let i=0;i<25;i++){const X=(i%5/4-.5)*b[4],Z=((i/5|0)/4-.5)*b[6];ba=max(ba,C.alto(b[0]+X*c-Z*s,b[2]+X*s+Z*c)-b[1]+.04);if(ba>.42)return b.pt=null;}b.ba=ba;let m=null,d=1e9;for(const[nx,nz,l,an]of[[0,1,b[6]/2,b[4]],[0,-1,b[6]/2,b[4]],[1,0,b[4]/2,b[6]],[-1,0,b[4]/2,b[6]]]){const wx=nx*c-nz*s,wz=nx*s+nz*c,x=b[0]+wx*(l+1.2),z=b[2]+wz*(l+1.2);if(edi(x,z).some(o=>{if(o===b)return 0;const c=cos(o[3]),s=sin(o[3]),X=x-o[0],Z=z-o[2];return abs(X*c+Z*s)<o[4]/2+.6&&abs(Z*c-X*s)<o[6]/2+.6;}))continue;const q=cal.calle(x,z),e=(q?q.d:60)+abs(C.alto(x,z)-b[1])*9;if(e<d){d=e;m={nx,nz,wx,wz,x,z,l,an};}}return b.pt=m;};
  let ti=0;const interiores=(p,dt)=>{if((ti-=dt)>0)return;ti=.35;const L=[];if(p.y>-60)for(const i of[-1,0,1])for(const j of[-1,0,1])for(const b of edi(p.x+i*60,p.z+j*60))if(b[1]>-100&&!L.includes(b)&&hypot(b[0]-p.x,b[2]-p.z)<hypot(b[4],b[6])/2+26&&abs(p.y-b[1])<b[5]+20&&!M.frente?.(b)&&M.puerta(b))L.push(b);
    L.sort((a,b)=>hypot(a.pt.x-p.x,a.pt.z-p.z)-hypot(b.pt.x-p.x,b.pt.z-p.z));const S=new Set(L.slice(0,nivel>1?5:nivel?3:2));for(const[b,g]of M.IN)if(!S.has(b)){g.f();G.remove(g.e);g.e.geometry.dispose();b.ab=0;M.IN.delete(b);}
    for(const b of S)if(!M.IN.has(b)){const o=interior(b),g=suma(o);g.f=C.abre(b,new T.Vector4(b.pt.wx,b.pt.wz,0,0),new T.Vector4());G.add(g.e);b.ab=1;M.IN.set(b,g);break;}};
  M.dentro=p=>{for(const[b]of M.IN){const c=cos(b[3]),s=sin(b[3]),X=p.x-b[0],Z=p.z-b[2];if(abs(X*c+Z*s)<b[4]/2&&abs(Z*c-X*s)<b[6]/2&&p.y<b[1]+b[5]-.5)return b;}return null;};

  const ag=(()=>{const n=nivel>1?150:nivel?100:60,L=640,P=[],I=[];const f=t=>Math.sign(t)*Math.pow(abs(t),1.9)*L;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)P.push(f(i/n*2-1),0,f(j/n*2-1));for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
    const tm=new T.DataTexture(Uint8Array.from(MA,v=>v*255),K,K,T.RedFormat);tm.minFilter=tm.magFilter=T.LinearFilter;tm.needsUpdate=true;
    const m=new T.ShaderMaterial({uniforms:{...u,uFa:{value:FA},uOl:{value:.5},uRv:{value:0},uMa:{value:tm},uO:{value:new T.Vector2()}},vertexShader:`uniform float uFa[8],uOl,uRv;uniform sampler2D uMa;uniform vec2 uO;varying vec3 vW,vN;varying float vM;void main(){vec3 p=position;p.xz+=uO;float m=texture2D(uMa,p.xz/${SZ}.+.5).r,k=.1+.9*clamp((m-.4)*1.7,0.,1.);k*=uOl*.75;float y=0.,s;vec2 d=vec2(0.);${OL.map((w,i)=>`s=p.x*${w.x.toFixed(6)}+p.z*${w.z.toFixed(6)}-uFa[${i}];y+=${w.h.toFixed(4)}${w.e?'*uRv':''}*sin(s);d+=${w.h.toFixed(4)}${w.e?'*uRv':''}*cos(s)*vec2(${w.x.toFixed(6)},${w.z.toFixed(6)});`).join('')}p.y=.35+y*k;vN=vec3(-d.x*k,1.,-d.y*k);vM=m;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform float uOl;varying vec3 vN;varying float vM;${LUZ}void main(){if(vM<.28)discard;SOMBRA float d=distance(vW,cameraPosition),e=exp(-d*.006);vec2 p=vW.xz;vec2 o=vec2(no(p*.55+uT*.8)-no(p*.6-uT*.7+9.),no(p*.5-uT*.75+30.)-no(p*.62+uT*.65+50.))*.34+vec2(no(p*2.1+uT*1.7)-.5,no(p*2.3-uT*1.6+7.)-.5)*.22*e;vec3 n=normalize(vN+vec3(o.x,0.,o.y)*(.35+.65*e)*(.6+uOl*.5)),v=normalize(cameraPosition-vW),r=reflect(-v,n);r.y=abs(r.y);
float f=.03+.97*pow(1.-max(0.,dot(n,v)),5.);vec3 a=mix(vec3(.1,.085,.05),vec3(.03,.055,.05),smoothstep(.35,.95,vM))*(uC*.35+uH*.55);vec3 s=mix(uN,uH*.85,smoothstep(0.,.5,r.y));vec3 c=mix(a,s,f)+uC*pow(max(0.,dot(r,uS)),220.)*3.;
float w=smoothstep(.62,.36,vM)*smoothstep(.45,.75,no(p*.9+uT*.3)*.6+no(p*3.+uT*.5)*.5)+smoothstep(.55,.9,uOl*.4*(vW.y-.35)+no(p*1.7)*.35);c=mix(c,vec3(.75)*(uC*.35+uH*.5),clamp(w,0.,1.)*.55*e);gl_FragColor=vec4(ve(c),1.);${SAL}`});
    const e=new T.Mesh(g,m);e.frustumCulled=false;e.renderOrder=-.3;G.add(e);return e;})();
  let FRE=null;PK1(B+'frentes.bin',{gl:R,lado:nivel?1024:512,ani:nivel?4:1}).then(p=>{if(M.fin1)return p.libre();FRE=FR1(M,p,u,nivel);G.add(FRE.g);M.FRE=FRE;}).catch(()=>{});
  PK1(B+'calle.bin',{gl:R,lado:64}).then(p=>{if(M.fin1)return p.libre();VER=M.VER=VE1(M,p,u,nivel);G.add(VER.g);}).catch(()=>{});
  M.nivel=nivel;let tp=0;
  M.paso=(p,dt)=>{if(p.y>-60){cal.pon(p.x,p.z,nivel>1?640:nivel?480:320);plantas(p.x,p.z);}FRE?.paso(p);VER?.paso(p,dt);interiores(p,dt);const m=ag.material.uniforms,s=8;m.uO.value.set(floor(p.x/s)*s,floor(p.z/s)*s);m.uOl.value=ol;m.uRv.value=M.rv||0;u.uAg.value=560;
    if((tp-=dt)<0){tp=.8;for(const n in PD){const L=LU.filter(l=>l[1]===n),d=min(...L.map(l=>hypot(max(0,abs(l[2]-p.x)-l[6]/2),max(0,abs(l[3]-p.z)-l[7]/2)))),k=PD[n]*(nivel?1:.75),P=PK.get(n);if(!P&&d<k)paquete(n);else if(P&&P.ok&&d>k+350){P.l.forEach(l=>NG(l[0]));if(n==='l_centro')NG('armeria2');P.p.libre();PK.delete(n);}}}};
  M.libera=()=>{M.fin1=1;PK.forEach(P=>P.p?.libre());PP?.libre();FRE?.libera();VER?.libera();cal.libera();G.traverse(m=>{m.geometry?.dispose();for(const x of[].concat(m.material||[]))x.dispose();});C.s?.dispose?.();};
  return M;
}

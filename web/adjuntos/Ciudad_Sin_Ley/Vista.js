/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import*as T from'/web/js/lib/Three/three.module.min.js';
import{atmosphere}from'/web/js/lib/Cielo.js';
import{CM1}from'../Guerra_Jets/Clima.js';
import{MD1 as LM,LA1}from'../Guerra_Lanchas/Modelos.js';
import{PK1,material,NH,PADRE}from'./Pack.js';
import{MD1}from'./Mundo.js';
import{civiles}from'./Obra.js';
import{AR,VT}from'./Datos.js';
const{sin,cos,PI,abs,min,max,hypot,random:RN}=Math,B='/web/adjuntos/Ciudad_Sin_Ley/',CL=(x,a,b)=>x<a?a:x>b?b:x;
const RU={sedan:.33,hatch:.3,taxi:.33,suv:.38,van:.36,bus:.5,camion:.45};
export async function VI1(cv,context,nivel,av){
  const R=new T.WebGLRenderer({canvas:cv,context}),ES=new T.Scene(),CA=new T.PerspectiveCamera(65,1,.2,22000),sol=new T.Vector3(.55,.62,.42).normalize();R.toneMapping=T.ACESFilmicToneMapping;ES.add(CA);
  const u={uS:{value:sol},uC:{value:new T.Color(2.15,1.98,1.7)},uH:{value:new T.Color(.62,.78,1)},uG:{value:new T.Color(.34,.33,.28)},uT:{value:0},uK:{value:0},uL:{value:0},uP:{value:new T.Vector3()},uW:{value:new T.Vector3()}},ci=atmosphere(sol,nivel<2);ES.add(ci);
  const lado=nivel>1?512:nivel?256:128,ani=nivel?4:1;let na=0;const X={nivel,escala:1,sa:0,ES,CA,R,u},op={gl:R,ani};
  const pa=(n,l)=>PK1(B+n+'.bin',{...op,lado:l}).then(p=>(av(.55+.1*++na),p));
  const[M,PG,PA,PV,PB,MD]=await Promise.all([MD1(u,R,nivel,av),pa('gente',nivel>1?512:256),pa('armas',nivel?256:128),pa('autos',lado),pa('bichos',lado),LM()]);X.M=M;ES.add(M.G);
  const ds=new T.DirectionalLight(0xfff2dc,4.2),hm=new T.HemisphereLight(0xbcd4ff,0x8d8672,3.4);ES.add(ds,hm);
  const rd=new Uint8Array(64*64*4);for(let i=0;i<rd.length;i++)rd[i]=RN()*256;const ru=new T.DataTexture(rd,64,64);ru.wrapS=ru.wrapT=T.RepeatWrapping;ru.magFilter=T.LinearFilter;ru.needsUpdate=true;const LA=LA1(MD,ru,u.uT);
  const CV=civiles(),q0=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ'),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),mx=new T.Matrix4(),z1=new T.Vector3(0,0,1);X.PG=PG;

  const RO=Array.from({length:NH},()=>[0,0,0]),MZ=Array.from({length:NH},()=>new T.Matrix4()),mt=new T.Matrix4();
  const arma=(j,U)=>{for(let i=0;i<NH;i++){const[a,b,c]=RO[i],p=j[i];mt.makeRotationFromEuler(eu.set(a,b,c));const e=mt.elements;e[12]=p[0]-e[0]*p[0]-e[4]*p[1]-e[8]*p[2];e[13]=p[1]-e[1]*p[0]-e[5]*p[1]-e[9]*p[2];e[14]=p[2]-e[2]*p[0]-e[6]*p[1]-e[10]*p[2];if(PADRE[i]<0)U[i].copy(mt);else U[i].multiplyMatrices(U[PADRE[i]],mt);}};
  const P0=(i,a,b=0,c=0)=>{const r=RO[i];r[0]=a;r[1]=b;r[2]=c;};
  const pose=(p,dt)=>{
    const v=p.vp=(p.vp||0)+((p.vel||0)-(p.vp||0))*min(1,dt*9),it=PG.it[p.m],pr=it.k==='p',me=it.k==='m';for(const r of RO)r.fill(0);p.fa=(p.fa||RN()*6)+dt*(pr?v*4.2:me?v*1.15:v<2.4?v*3.1:4.6+v*1.25);
    const f=p.fa,A=min(1,v*(me?.09:.27)),s=sin(f),c=cos(f),t=performance.now()/1e3+(p.ra||(p.ra=RN()*9));
    if(pr){const a=min(.75,v*.22);P0(4,-s*a);P0(13,-s*a);P0(7,s*a);P0(10,s*a);P0(5,max(0,c)*a);P0(14,max(0,c)*a);P0(8,max(0,-c)*a);P0(11,max(0,-c)*a);P0(16,0,sin(t*7)*.5);P0(3,sin(t*1.3)*.1+(p.gol>0?sin(p.gol*9)*.5:0),sin(t*.7)*.25);if(p.muerto)for(const i of[4,7,10,13])P0(i,.5*(i%2?1:-1));return arma(it.j,p.vi.U);}
    P0(10,-s*A);P0(13,s*A);P0(11,max(0,c)*A*1.55+A*.12);P0(14,max(0,-c)*A*1.55+A*.12);P0(12,-max(0,c)*A*.3);P0(15,-max(0,-c)*A*.3);
    P0(4,s*A*.75,0,.06);P0(7,-s*A*.75,0,-.06);P0(5,-A*(v>3?1.25:.45)-.08);P0(8,-A*(v>3?1.25:.45)-.08);P0(2,(v>3?.14:.02)+sin(t*1.7)*.012,s*A*.12);P0(0,0,-s*A*.08);P0(3,0,sin(t*.43)*.18*(v<1));
    if(me){P0(2,0,0);P0(3,0,0);P0(4,-.05);P0(7,-.05);P0(5,0);P0(8,0);}
    const g=AR[p.ar]?.g||0;
    if(p.sen){const mo=p.sen==='m';P0(0,0);P0(10,mo?-1.15:-1.45,.14);P0(13,mo?-1.15:-1.45,-.14);P0(11,mo?1.5:.55);P0(14,mo?1.5:.6);P0(12,0);P0(15,0);P0(4,mo?-1.05:-1.05,-.12);P0(7,mo?-1.05:-1.05,.12);P0(5,-.35);P0(8,-.35);P0(2,mo?.42:-.06);P0(1,0);P0(3,mo?-.3:0,p.mi?CL(p.mi,-1,1)*.7:0);}
    else if(p.nad){P0(0,1.25);P0(4,-1.5+sin(t*4)*1.4);P0(7,-1.5-sin(t*4)*1.4);P0(10,sin(t*7)*.35);P0(13,-sin(t*7)*.35);P0(3,-.8);P0(5,-.2);P0(8,-.2);}
    else if(p.muerto){const k=min(1,(performance.now()-p.muerto)/420);P0(4,-.6*k,0,1.1*k);P0(7,-.4*k,0,-.9*k);P0(10,-.35*k,.2);P0(13,.1*k,-.3);P0(11,.6*k);P0(3,.2*k,.4*k);}
    else if(p.aire){P0(10,-.55);P0(13,.15);P0(11,.9);P0(14,.6);P0(4,-.5,0,.6);P0(7,-.5,0,-.6);}
    else if(p.aga){P0(10,RO[10][0]*.6-1.15);P0(13,RO[13][0]*.6-1.0);P0(11,1.95);P0(14,1.85);P0(12,-.75);P0(15,-.75);P0(2,.32);}
    if(p.manos&&!p.muerto){P0(4,-2.7,0,.25);P0(7,-2.7,0,-.25);P0(5,-.5);P0(8,-.5);}
    const ap=p.ap&&!p.muerto&&!p.nad,pi=p.pit||0;
    if(p.cb>0){const k=1-p.cb,a=k<.35?-2.6*k/.35:-2.6+(k-.35)/.65*2.6;if(g===8||g===1||p.ma2){P0(7,a);P0(8,-.4);P0(2,.15,-.5+k);}else{P0(7,k<.4?-1.5*k/.4:-1.5*(1-k)/.6,.25);P0(8,k<.4?-1.6*(1-k/.4):-1.6*(k-.4)/.6);P0(4,-.9);P0(5,-1.9);P0(2,.08,.45*sin(k*PI));}}
    else if(ap&&g>1&&g<8){const r=p.rec||0,k=g===2;P0(2,RO[2][0]*.4-pi*.35,k?0:-.35);P0(7,-1.5-pi*.65-r*.18,k?.05:.45);P0(8,k?-.05:-.25);P0(4,k?-1.42-pi*.65:-1.35-pi*.65,k?-.42:-.32);P0(5,k?-.2:-.35);P0(3,-pi*.35,k?0:.3);}
    else if(g>3&&g<8&&!p.sen&&!p.manos&&!p.muerto){P0(7,-.55,.2);P0(8,-.85);P0(4,-.75,-.55);P0(5,-.75);}
    if(p.car>0){P0(4,-1.2,-.5);P0(5,-1.1+sin(t*9)*.4);}
    if(p.bai){P0(4,-1.4+sin(t*8)*.7,0,.5);P0(7,-1.4-sin(t*8)*.7,0,-.5);P0(0,0,sin(t*4)*.5,sin(t*8)*.08);P0(10,-abs(sin(t*4))*.5);P0(13,-abs(cos(t*4))*.5);P0(11,.6);P0(14,.6);}
    arma(it.j,p.vi.U);
  };
  const gm=new Map(),geoA=id=>{if(!gm.has(id)){const q=PA.it[id].p.cuerpo,b=q.b,g=AR[id].g,e=PA.geo(q.L[0]).clone(),[z,y]=g===1?[.13,.5]:g===2?[.16,.4]:g===8?[.5,.5]:[.32,.42];e.translate(-(b[0]+b[3])/2,-(b[1]+(b[4]-b[1])*y),-(b[2]+(b[5]-b[2])*z));gm.set(id,e);}return gm.get(id);},mA=material(u,PA.tx,{doble:1});
  const LIB=new Map();X.saca=p=>{const o=p.vi;if(!o)return;ES.remove(o.g);p.vi=null;const l=LIB.get(o.m)||LIB.set(o.m,[]).get(o.m);if(l.length<6)l.push(o);else o.c.material.dispose();};
  const crea=m=>{const l=LIB.get(m);if(l?.length)return l.pop();const it=PG.it[m],g=new T.Group(),mt=material(u,PG.tx,{piel:1,doble:1}),L=it.p.cuerpo.L.map(PG.geo),c=new T.Mesh(L[0],mt),a=new T.Mesh(undefined,mA);c.frustumCulled=false;a.visible=false;g.add(c,a);g.rotation.order='YXZ';return{m,g,c,a,L,U:mt.uniforms.uM.value};};
  const fru=new T.Frustum(),es=new T.Sphere();
  X.persona=(p,dt)=>{
    const d=hypot(p.x-CA.position.x,p.y-CA.position.y,p.z-CA.position.z);p.dc=d;if(d>(nivel?170:110)||p.oc){if(p.vi)X.saca(p);return;}
    if(p.vi&&p.vi.m!==p.m)X.saca(p);if(!p.vi){p.vi=crea(p.m);ES.add(p.vi.g);}const o=p.vi,it=PG.it[p.m];
    es.center.set(p.x,p.y+1,p.z);es.radius=2.4;const ve=fru.intersectsSphere(es);o.g.visible=ve&&!(p.fp);if(!ve&&d>8)return;
    o.c.geometry=o.L[d>(nivel>1?26:nivel?16:9)?1:0]||o.L[0];p.sk=(p.sk||0)+1;if(d<34||p.sk%(d>80?4:2)===0)pose(p,d<34?dt:dt*(d>80?4:2));
    o.g.position.set(p.x,p.y,p.z);o.g.rotation.set(p.inX||0,p.yaw,p.inZ||0);
    if(p.muerto){const k=min(1,(performance.now()-p.muerto)/520);o.g.rotation.x=-(PI/2)*k*k*(p.cae||1);o.g.position.y+=(it.k==='p'?.1:.14)*k;if(it.k==='p'){o.g.rotation.x=0;o.g.rotation.z=PI/2*k;}}else if(p.aga&&!p.sen)o.g.position.y-=.42*(it.j[10][1]/.95);
    const w=PA.it[p.ar],s=w&&(d<70||p.yo)&&!p.muerto&&(!p.sen||p.ap)&&it.k!=='p'&&it.k!=='m';o.a.visible=!!s;if(s){o.a.geometry=geoA(p.ar);const h=it.j[9],g=AR[p.ar].g;v1.set(h[0],h[1]-.07,h[2]).applyMatrix4(o.U[9]);o.a.position.copy(v1);if(g===1){mt.copy(o.U[9]);o.a.quaternion.setFromRotationMatrix(mt);o.a.rotateX(-PI*.02);}else if(p.ap||p.cb>0){o.a.rotation.set(-(p.pit||0),0,0);o.a.position.y+=.05;}else if(g>3&&g<8)o.a.rotation.set(-.35,.75,0);else o.a.rotation.set(1.15,0,0);}
  };
  X.boca=p=>{const q=p.ar&&PA.it[p.ar],l=q?q.d[2]*.6:.4,y=(p.yaw||0),c=cos(p.pit||0);if(p.vi&&p.vi.g.visible&&p.vi.a.visible){v1.copy(p.vi.a.position).applyMatrix4(p.vi.g.matrixWorld);return[v1.x+sin(y)*c*l,v1.y+sin(p.pit||0)*l+.05,v1.z+cos(y)*c*l];}const h=p.sen?1:1.42;return[p.x+sin(y)*c*(l+.4)-cos(y)*.15,p.y+h+sin(p.pit||0)*l,p.z+cos(y)*c*(l+.4)+sin(y)*.15];};
  X.tex=new Map();

  const AU={},pieza=t=>{if(AU[t])return AU[t];const a={c:[],r:[],x:{}};
    if(CV[t]){const c=CV[t];a.c=[c.g];a.liso=1;a.r=c.r.map(q=>[q[0],q[1],q[2],c.ru,q[0]<0]);a.col=c.col;}
    else if(t==='jefe'||t==='lancha')a.es=1;
    else{const P=t==='tirano'?PB:PV,it=P.it[t],f=n=>it.p[n].L.map(P.geo);a.P=P;a.c=f('cuerpo');for(const n in it.p)if(/^r\d$/.test(n)){const b=it.p[n].b,g=P.geo(it.p[n].L[0]).clone(),x=(b[0]+b[3])/2,y=(b[1]+b[4])/2,z=(b[2]+b[5])/2;g.translate(-x,-y,-z);a.r.push([x,y,z,g,0]);}else if(n!=='cuerpo'){const e={rotor:[0,4.2,-.08],cola:[0,3.65,-10.67],torre:[0,1.9,.1]}[n]||[0,0,0],g=f(n)[0].clone();g.translate(-e[0],-e[1],-e[2]);a.x[n]=[g,e];}}
    return AU[t]=a;};
  const mR=new Map(),MR=P=>{if(!mR.has(P))mR.set(P,P?material(u,P.tx,{doble:1}):material(u,M.tl,{doble:1}));return mR.get(P);};
  const cS=new T.MeshBasicMaterial({color:new T.Color(6,.3,.2)}),cT=new T.MeshBasicMaterial({color:new T.Color(.3,.6,7)}),gS=new T.BoxGeometry(.34,.12,.2);
  X.sacaV=v=>{const o=v.vi;if(!o)return;ES.remove(o.g);o.m?.dispose();v.vi=null;if(v.pe)X.saca(v.pe);};
  X.auto=(v,dt)=>{
    const d=hypot(v.x-CA.position.x,v.y-CA.position.y,v.z-CA.position.z),t=VT[v.t];v.dc=d;if(d>(t.k==='a'||t.k==='h'?3500:nivel?420:260)){if(v.vi)X.sacaV(v);return;}
    if(t.k==='r'){const p=v.pe||(v.pe={m:'jefe',ra:1});Object.assign(p,{x:v.x,y:v.y,z:v.z,yaw:v.yaw,vel:v.vel||0,muerto:v.roto||0,fp:0});X.persona(p,dt);return;}
    const a=pieza(v.t);if(!v.vi){const g=new T.Group(),o=v.vi={g,r:[],x:{}};g.rotation.order='YXZ';
      if(v.t==='lancha'){const b={col:v.col,id:'yo'};LA.nueva(b);g.add(b.m);o.l=b;}
      else{o.m=material(u,a.liso?M.tl:a.P.tx,{doble:1});o.c=new T.Mesh(a.c[0],o.m);g.add(o.c);for(const[x,y,z,gg,k]of a.r){const e=new T.Group(),w=new T.Mesh(gg,MR(a.liso?null:a.P));e.position.set(x,y,z);e.rotation.order='YXZ';e.add(w);if(k)w.rotation.y=PI;g.add(e);o.r.push([e,w,z>0,y]);}for(const n in a.x){const w=new T.Mesh(a.x[n][0],n==='torre'?o.m:MR(a.P));w.position.set(...a.x[n][1]);g.add(w);o.x[n]=w;}
        if(t.po&&t.k==='c'){o.s=[new T.Mesh(gS,cS),new T.Mesh(gS,cT)];o.s.forEach((m,i)=>{m.position.set(i?-.4:.4,2.37,.15);g.add(m);});}}
      ES.add(g);}
    const o=v.vi,m=o.m;o.g.position.set(v.x,v.y,v.z);if(v.q)o.g.quaternion.set(...v.q);else o.g.rotation.set(-(v.pi||0),v.yaw,-(v.ro||0));
    es.center.set(v.x,v.y+1,v.z);es.radius=t.d[2]*.7+2;const ve=fru.intersectsSphere(es);o.g.visible=ve;if(!ve&&!v.yo)return;
    if(o.c){o.c.geometry=a.c[d>(nivel>1?55:nivel?32:16)?a.c.length-1:0];m.uniforms.uPi.value.set(a.col||v.col||'#d8d8d8');m.uniforms.uDa.value=v.roto?1.4:CL(1.1-v.hp/t.hp*1.4,0,.8);m.uniforms.uLu.value=v.luz&&!v.roto?2.2:0;if(v.roto)m.uniforms.uPi.value.setRGB(.06,.055,.05);}
    if(o.r.length){const ce=d<95;v.gr=(v.gr||0)+(v.v||0)*dt/.36;for(const[e,w,del,y]of o.r){e.visible=ce;if(!ce)continue;w.rotation.x=(a.liso&&w.rotation.y?-1:1)*(v.gr%(2*PI));e.rotation.y=del?(v.s||0)*.55:0;e.position.y=y+(v.sus||0);}}
    if(o.x.rotor){const k=v.mo||0;o.x.rotor.rotation.y+=dt*k*28;o.x.cola.rotation.x+=dt*k*34;}if(o.x.torre)o.x.torre.rotation.y=v.ty||0;
    if(o.l){o.l.gt.rotation.y=v.ty||0;o.l.gc.rotation.x=-(v.tp||0);}
    if(o.s){const f=v.sir&&!v.roto?(performance.now()/140|0)%2:9;o.s.forEach((m,i)=>m.visible=f===i);}
  };

  const N=nivel?900:420,pp=new Float32Array(N*3).fill(1e9),pc=new Float32Array(N*4),ps=new Float32Array(N),PT=Array.from({length:N},()=>null),pg=new T.BufferGeometry();let pn=0;pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('c',new T.BufferAttribute(pc,4));pg.setAttribute('s',new T.BufferAttribute(ps,1));
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:700},b:{value:1}},vertexShader:'attribute vec4 c;attribute float s;uniform float h;varying vec4 v;void main(){v=c;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_PointSize=min(h*.7,h*s/gl_Position.w);}',fragmentShader:`varying vec4 v;uniform float b;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;float n=.75+.25*sin(p.x*17.+v.r*9.)*sin(p.y*15.+v.a*20.);gl_FragColor=vec4(v.rgb*(v.r>1.?1.:b),v.a*smoothstep(1.,.25,d)*n);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),pt=new T.Points(pg,pm);pt.frustumCulled=false;pt.renderOrder=98;ES.add(pt);
  X.humo=(p,v,t,s,c,a=1,cr=0,fr=1,gv=0)=>{PT[pn]={p:[...p],v:[...v],t,T:t,s,c,a,cr,fr,gv};pn=(pn+1)%N;};const r1=n=>(RN()-.5)*n;
  X.explota=(x,y,z,k=1)=>{const p=[x,y+.5,z];for(let i=0;i<(nivel?16:8);i++)X.humo(p,[r1(16*k),RN()*9*k,r1(16*k)],.45+RN()*.45,(1.6+RN()*2)*k,[4,1.5+RN(),.35],.9,5*k,2);for(let i=0;i<(nivel?14:7);i++)X.humo(p,[r1(9*k),2+RN()*6*k,r1(9*k)],1.6+RN()*2,(2+RN()*2.4)*k,[.13,.12,.11],.75,2.6*k,1.4);for(let i=0;i<8;i++)X.humo(p,[r1(26*k),6+RN()*12*k,r1(26*k)],1+RN(),.18,[4,2,.5],1,0,.4,14);X.humo(p,[0,0,0],.14,13*k,[7,5,3],1);};
  X.sangre=(x,y,z,k=6)=>{for(let i=0;i<k;i++)X.humo([x,y,z],[r1(3.4),RN()*2.6,r1(3.4)],.45+RN()*.3,.09+RN()*.1,[.32,.012,.01],.95,0,1,9);};
  X.chispa=(x,y,z,k=5,c=[4,2.6,.9])=>{for(let i=0;i<k;i++)X.humo([x,y,z],[r1(6),RN()*4,r1(6)],.18+RN()*.25,.05+RN()*.05,c,1,0,1,9);X.humo([x,y,z],[0,.5,0],.5,.25,[.5,.47,.42],.5,1);};
  X.salpica=(x,y,z,k=1)=>{for(let i=0;i<7*k;i++)X.humo([x+r1(k),y,z+r1(k)],[r1(3*k),2+RN()*3.4*k,r1(3*k)],.5+RN()*.6,.3+RN()*.45*k,[.8,.88,.92],.6,.9,.6,9);};
  const bm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:new T.Color(5,3.4,1.2)}),120),TZ=[];bm.frustumCulled=false;bm.count=0;ES.add(bm);
  X.traza=(a,b)=>{const d=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(d>3)TZ.push({a,b,d,t:0});if(TZ.length>110)TZ.shift();};X.boca2=(p,k=1)=>{X.humo(p,[0,0,0],.05,.55*k,[5,3.4,1.2],1);};
  const so=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-8,vertexShader:'varying vec2 v;varying float k;void main(){v=uv-.5;k=length(instanceMatrix[1].xyz);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;varying float k;void main(){float d=length(v)*2.;if(k>1.5){float a=smoothstep(1.,.1,d);gl_FragColor=vec4(1.,.92,.7,a*a*.34);}else gl_FragColor=vec4(0.,0.,0.,smoothstep(1.,.35,d)*.5*k);}'}),160);so.frustumCulled=false;so.count=0;so.renderOrder=90;ES.add(so);let sn=0;
  const som=(x,y,z,yaw,w,l,k)=>{if(sn<160)so.setMatrixAt(sn++,mx.compose(v1.set(x,y,z),q0.setFromEuler(eu.set(0,yaw,0)),v2.set(w,k,l)));};
  let mB=null;const IT=new Map();X.cosa=(k,id,x,y,z,g)=>{let m=IT.get(k);if(!m){m=PA.it[id]?new T.Mesh(PA.geo(PA.it[id].p.cuerpo.L[0]),mA):new T.Mesh(PB.geo(PB.it[id].p.cuerpo.L[0]),mB=mB||material(u,PB.tx,{doble:1}));IT.set(k,m);ES.add(m);}m.position.set(x,y,z);m.rotation.y=g||0;return m;};X.quita=k=>{const m=IT.get(k);if(m){ES.remove(m);IT.delete(k);}};X.cosas=IT;
  const LQ=nivel?900:380,lp=new Float32Array(LQ*6),lk=new Float32Array(LQ*2);for(let i=0;i<LQ;i++){const a=[RN()*40,RN()*26,RN()*40];lp.set([...a,...a],i*6);lk[i*2+1]=1;}const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(lp,3));lg.setAttribute('k',new T.BufferAttribute(lk,1));
  const llu=new T.LineSegments(lg,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:'attribute float k;uniform float uT;uniform vec3 uP;varying float v;void main(){vec3 b=vec3(40.,26.,40.),p=position+vec3(3.,-22.,4.)*uT;p=mod(p-uP+b*.5,b)-b*.5+uP;p-=vec3(3.,-22.,4.)*k*.026;v=k;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:`uniform float uL;uniform vec3 uH;varying float v;void main(){gl_FragColor=vec4(uH*1.3+.1,min(.6,uL*.5)*(1.-v*.7));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));llu.frustumCulled=false;llu.renderOrder=99;ES.add(llu);
  const K1=new T.Color(),cu=ci.material.uniforms,tn=(c,a,w,s,k,W,S,K)=>c.setRGB(...a).lerp(K1.setRGB(...W),w).lerp(K1.setRGB(...S),s).lerp(K1.setRGB(...K),k),cm=CM1(ES,u,nivel);
  X.clima=(cl,y,t)=>{const[s,l,w,k]=cl;cm.pon(t,cl,y,CA.aspect,R.domElement.height*.8,nivel);sol.set(.55,.62-.42*w,.42).normalize();ds.position.copy(sol).multiplyScalar(10);
    tn(u.uC.value,[2.15,1.98,1.7],w,s,k,[2.5,1.3,.65],[.4,.43,.47],[.1,.14,.24]);tn(u.uH.value,[.62,.78,1],w,s,k,[.8,.58,.56],[.27,.33,.39],[.055,.085,.17]).addScalar(y*.9);tn(u.uG.value,[.34,.33,.28],w,s,k,[.32,.25,.22],[.2,.21,.21],[.075,.07,.07]);tn(u.uN.value,[.6,.72,.88],w,s,k,[.82,.56,.5],[.27,.33,.385],[.012,.02,.042]);
    u.uV.value=3e-5+4e-4*l*l;u.uK.value=k;u.uL.value=l;ds.color.copy(u.uC.value).multiplyScalar(.5);ds.intensity=4.2-1.2*k;hm.intensity=(3.4-1.3*s)*(1-.6*k)+y*4;pm.uniforms.b.value=(1-.45*s)*(1-.8*k);cu.clock.value=t%7200;cu.warm.value=Math.round(w*50)/50;cu.storm.value=Math.round(s*50)/50;cu.night.value=k;R.toneMappingExposure=1.05+.25*k+y*.6;ci.visible=cm.g.visible=!X.ab;llu.visible=l>.02&&!X.ab;if(X.ab){u.uC.value.setRGB(.25,.24,.22);u.uH.value.setRGB(.8,.78,.72);u.uG.value.setRGB(.42,.4,.36);u.uN.value.setRGB(.012,.012,.014);u.uV.value=.02;u.uL.value=0;}};
  X.rayo=h=>cm.rayo(h,CA.position.toArray());X.sacude=k=>{X.sa=min(1.2,max(X.sa,k));};
  X.dibuja=(dt,cam,P,V)=>{
    u.uT.value=(u.uT.value+dt)%3600;CA.position.set(...cam.p);if(X.sa>0){X.sa=max(0,X.sa-dt*1.8);CA.position.add(v1.set(RN()-.5,RN()-.5,RN()-.5).multiplyScalar(X.sa*X.sa*.5));}CA.up.set(...(cam.u||[0,1,0]));CA.lookAt(v1.set(...cam.a));if(abs(CA.fov-cam.fov)>.01||CA.near!==cam.n){CA.fov=cam.fov;CA.near=cam.n||.2;CA.updateProjectionMatrix();}CA.updateMatrixWorld();ci.position.copy(CA.position);u.uP.value.copy(CA.position);
    fru.setFromProjectionMatrix(mx.multiplyMatrices(CA.projectionMatrix,CA.matrixWorldInverse));sn=0;
    for(const p of P){X.persona(p,dt);if(p.vi?.g.visible&&!p.sen&&!p.nad&&p.dc<70)som(p.x,(p.piso??p.y)+.03,p.z,0,.85,.85,p.muerto?.6:1);}
    for(const v of V){X.auto(v,dt);const t=VT[v.t];if(v.dc<150&&t.k!=='b'&&(v.vi?.g.visible||t.k==='r')){som(v.x,(v.piso??v.y)+.05,v.z,v.yaw,t.d[0]*1.35,t.d[2]*1.12,CL(1-(v.y-(v.piso??v.y))/30,0,1));if(u.uK.value>.3&&v.luz&&!v.roto&&t.k!=='r')som(v.x+sin(v.yaw)*(t.d[2]/2+6),(v.piso??v.y)+.12,v.z+cos(v.yaw)*(t.d[2]/2+6),v.yaw,6,14,2);}}
    so.count=sn;so.instanceMatrix.needsUpdate=true;
    let n=0;for(let i=TZ.length-1;i>=0;i--){const q=TZ[i];q.t+=dt*260;if(q.t>q.d){TZ.splice(i,1);continue;}const f=q.t/q.d,l=min(7,q.d*.5);v1.set(q.b[0]-q.a[0],q.b[1]-q.a[1],q.b[2]-q.a[2]).normalize();q0.setFromUnitVectors(z1,v1);bm.setMatrixAt(n++,mx.compose(v2.set(q.a[0]+(q.b[0]-q.a[0])*f,q.a[1]+(q.b[1]-q.a[1])*f,q.a[2]+(q.b[2]-q.a[2])*f),q0,v3.set(.028,.028,l)));}bm.count=n;bm.instanceMatrix.needsUpdate=true;
    for(let i=0;i<N;i++){const q=PT[i];if(!q)continue;q.t-=dt;if(q.t<=0){PT[i]=null;pp[i*3]=pp[i*3+1]=pp[i*3+2]=1e9;continue;}const f=Math.exp(-q.fr*dt);q.s+=q.cr*dt;q.v[1]-=q.gv*dt;for(let k=0;k<3;k++){q.v[k]*=f;q.p[k]+=q.v[k]*dt;pp[i*3+k]=q.p[k];pc[i*4+k]=q.c[k];}pc[i*4+3]=q.a*min(1,q.t/q.T*1.5);ps[i]=q.s;}for(const k in pg.attributes)pg.attributes[k].needsUpdate=true;
    M.C.ver(CA.position,X.escala<.7?.75:1);R.render(ES,CA);
  };
  X.pantalla=(p,s)=>{v1.set(...p).project(CA);v2.set(...p).sub(CA.position);s.a=v2.dot(CA.getWorldDirection(v3))>0;s.x=(v1.x*.5+.5)*W;s.y=(.5-v1.y*.5)*H;s.v=s.a&&abs(v1.x)<1&&abs(v1.y)<1;return s;};
  let W=1,H=1;X.medida=(w=W,h=H)=>{W=w;H=h;R.setPixelRatio(min(devicePixelRatio,[1,1.25,1.75][nivel])*X.escala);R.setSize(w,h,false);CA.aspect=w/h;CA.updateProjectionMatrix();pm.uniforms.h.value=R.domElement.height*.8;};
  X.fin=()=>{M.libera();cm.fin?.();[PG,PA,PV,PB].forEach(p=>p.libre());ES.traverse(m=>{m.geometry?.dispose();for(const x of[].concat(m.material||[]))x.dispose();});ru.dispose();R.dispose();};
  return X;
}

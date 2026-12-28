/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import*as T from'/web/js/lib/Three/three.module.min.js';
import{material}from'./Pack.js';
import{OB}from'./Obra.js';
const{cos,sin,min,max,abs,hypot,floor,ceil,PI,atan2}=Math,CH=160,K2=(i,j)=>(i+500)*1000+j+500,TP=['farol','hidrante','tacho','basura','semaforo','poste','luz'],MX={farol:70,hidrante:24,tacho:24,basura:24,semaforo:48,poste:70,luz:144},RA={farol:.2,hidrante:.22,tacho:.3,basura:.3,semaforo:.12,poste:.2},LUZ1=[[1,.06,.03],[1,.55,.02],[.03,1,.35]];
export function VE1(M,P,u,nivel){
  const g=new T.Group(),K=M.cal,{NX,NZ,AD,SG}=K,mi=material(u,P.tx,{inst:1}),L={},CE=new Map(),caidos=[];
  const po=new OB();po.cil(0,4.4,0,.17,8.8,8,[.42,.41,.38],0,1,.11);po.caja(0,8.1,0,1.9,.11,.11,[.3,.24,.18]);po.caja(0,7.4,0,1.3,.1,.1,[.3,.24,.18]);for(const x of[-.85,-.4,.4,.85])po.cil(x,8.24,0,.045,.16,6,[.75,.72,.62]);po.cil(.34,6.4,0,.24,.75,10,[.45,.47,.46]);
  const lu=new OB();lu.cil(0,0,0,.115,.04,10,[1,1,1],3,2);
  const geo={poste:[po.geo()],luz:[lu.geo()]};for(const k of TP)L[k]=[0,1].map(l=>{const a=geo[k]?geo[k][0]:P.geo(P.it[k].p.cuerpo.L[l]);if(geo[k]&&l)return null;const e=new T.InstancedBufferGeometry();e.index=a.index;for(const n in a.attributes)e.setAttribute(n,a.attributes[n]);for(const[n,c]of[['iP',4],['iC',3]])e.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(MX[k]*c).fill(1),c));e.instanceCount=0;const m=new T.Mesh(e,mi);m.frustumCulled=false;if(k!=='luz')m.layers.enable(1);g.add(m);return m;});
  const mc=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying float a;void main(){vec4 p=viewMatrix*vec4(position,1.);a=.85*smoothstep(130.,35.,-p.z);gl_Position=projectionMatrix*p;}',fragmentShader:'varying float a;void main(){if(a<.02)discard;gl_FragColor=vec4(.006,.007,.01,a);}'}),libre=(x,z)=>!M.C.RE.get(floor(x/80)*4096+floor(z/80))?.some(o=>{if(o[1]<-100)return 0;const c=cos(o[3]),s=sin(o[3]),X=x-o[0],Z=z-o[2];return abs(X*c+Z*s)<o[4]/2+.35&&abs(Z*c-X*s)<o[6]/2+.35;})&&!M.fuera(x,z);
  const fase=(n,dx,dz,t)=>{const q=(t+n*7.3%28)%28,e=abs(dx)>abs(dz)?q:(q+14)%28;return e<11?2:e<13?1:0;};
  const arma=k=>{const S=SG.get(k),I=[],ca=[];if(!S)return{I,c:null};const vi=new Set();
    for(const[a,b,w]of S){if(w<5||K.alt(a)>M.C.alto(NX[a],NZ[a])+1)continue;const x0=NX[a],z0=NZ[a],dx=NX[b]-x0,dz=NZ[b]-z0,l=hypot(dx,dz),ux=dx/l,uz=dz/l,h=abs(x0*7.13+z0*3.77)|0,ry=atan2(ux,uz);if(l<14)continue;
      const pon=(t,o,s,r)=>{const f=w/2+o,x=x0+ux*t-uz*f*s,z=z0+uz*t+ux*f*s,q=K.calle(x,z);if(!libre(x,z)||q&&q.d<.35)return null;const e={k:0,x,z,y:M.C.alto(x,z)+.03,r};return e;};
      const n0=AD[a].length>2?9:3,n1=AD[b].length>2?9:3,la=h%2?1:-1;let i=0,ul=null;
      for(let t=n0+4;t<l-n1;t+=26,i++){if(w>=7){const s=i%2?la:-la,e=pon(t,1.05,s,atan2(ux,uz)+(s>0?0:PI));if(e){e.k='farol';I.push(e);}}
        const e=pon(t+9,1.5,la,ry);if(e){e.k='poste';I.push(e);if(ul)for(const[p,y]of[[-.85,8.3],[-.4,8.3],[.4,8.3],[.85,8.3],[-.6,7.42],[.6,7.42],[0,6.9]]){let A=null;for(let q=0;q<=6;q++){const f=q/6,B=[ul.x+(e.x-ul.x)*f+uz*p,ul.y+(e.y-ul.y)*f+y-(y<8?1.1:.75)*4*f*(1-f),ul.z+(e.z-ul.z)*f-ux*p];if(A)ca.push(...A,...B);A=B;}}ul=e;}else ul=null;
        if((h+i*7)%3===0){const e=pon(t+16,.8,-la,ry+(la>0?-PI/2:PI/2));if(e){e.k=['hidrante','basura','tacho'][(h+i)%3];I.push(e);}}}
      for(const[n,ox,oz]of[[a,-ux,-uz],[b,ux,uz]])if(AD[n].length>2&&w>=8.5&&l>22){const D=max(...AD[n].map(e=>e.w))/2+2.4,px=NX[n]-ox*D-oz*(w/2+.9),pz=NZ[n]-oz*D+ox*(w/2+.9);if(libre(px,pz))I.push({k:'semaforo',x:px,z:pz,y:M.C.alto(px,pz)+3.3,r:atan2(-ox,-oz),n,ox,oz});}}
    let c=null;if(ca.length&&nivel){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(ca,3));c=new T.LineSegments(q,mc);g.add(c);}return{I,c};};
  const cM=(()=>{const o=new OB();o.cil(0,-1.65,-.3,.055,3.4,8,[.12,.12,.12]);return o.geo();})();const pal=new T.InstancedMesh(cM,M.liso,MX.semaforo);pal.frustumCulled=false;pal.layers.enable(1);pal.count=0;g.add(pal);
  let px=1e9,pz=1e9,CA=[],SE=[],tl=0;const mt=new T.Matrix4(),R=nivel>1?210:nivel?150:85,Rn=nivel>1?38:nivel?24:0;
  const cae=(e,vx,vz)=>{const o=new T.Group(),m=new T.Mesh(geo[e.k]?geo[e.k][0]:P.geo(P.it[e.k].p.cuerpo.L[0]),M.liso);m.rotation.y=e.r;m.layers.enable(1);if(e.k==='semaforo'){m.position.y=3.3;const p=new T.Mesh(cM,M.liso);p.position.y=3.3;p.rotation.y=e.r;o.add(p);}o.add(m);o.position.set(e.x,e.k==='semaforo'?e.y-3.3:e.y,e.z);const h=hypot(vx,vz)||1;g.add(o);caidos.push({o,e,eje:new T.Vector3(vz/h,0,-vx/h),a:0,w:min(4,.4+h*.09),vx:vx*.3,vz:vz*.3,t:0,y:o.position.y});if(caidos.length>12){const c=caidos.shift();g.remove(c.o);}};
  const O={g,fase,rojo:(n,ox,oz)=>AD[n].length>2&&max(...AD[n].map(e=>e.w))>=8.5&&fase(n,ox,oz,O.t)!==2,t:0,
    faroles:[],
    choca(o,y,r,v){let k=0;for(const e of CA){if(e.f||!RA[e.k]||e.k==='semaforo'&&y>e.y)continue;const b=e.k==='semaforo'?e.y-3.3:e.y;if(y>b+2||y<b-1.5)continue;let ex=e.x,ez=e.z;if(e.k==='semaforo'){ex-=sin(e.r)*.3;ez-=cos(e.r)*.3;}const dx=o.x-ex,dz=o.z-ez,d=hypot(dx,dz)||.01,q=r+RA[e.k]-d;if(q<=0)continue;if(v&&hypot(v.vx,v.vz)>(e.k==='poste'?13:6)){e.f=1;cae(e,v.vx,v.vz);v.vx*=.84;v.vz*=.84;v.im=max(v.im||0,3);px=1e9;M.golpeP?.(e);continue;}o.x+=dx/d*q;o.z+=dz/d*q;M.hx=dx/d;M.hz=dz/d;k=1;}return k;},
    paso(p,dt){if(p.y<-60){g.visible=false;return;}g.visible=true;O.t+=dt;
      const mu=hypot(p.x-px,p.z-pz)>6;if(mu){px=p.x;pz=p.z;const i=floor(px/CH),j=floor(pz/CH),q=ceil(R/CH);let h=0;for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++){const k=K2(i+a,j+b);if(CE.has(k))continue;if(h>1&&max(abs(a),abs(b))>1){px=1e9;continue;}CE.set(k,arma(k));h++;}
        for(const[k,c]of CE){const a=floor(k/1000)-500-i,b=k%1000-500-j;if(max(abs(a),abs(b))>q+1){if(c.c){g.remove(c.c);c.c.geometry.dispose();}CE.delete(k);}}
        CA=[];SE=[];O.faroles=[];const T1=[];for(const c of CE.values())for(const e of c.I){const d=hypot(e.x-p.x,e.z-p.z);if(d>R)continue;T1.push([d,e]);if(d<60)CA.push(e);}T1.sort((a,b)=>a[0]-b[0]);
        for(const k of TP)for(const m of L[k])if(m)m.geometry.instanceCount=0;pal.count=0;
        for(const[d,e]of T1){if(e.f)continue;const l=L[e.k][1]?d<Rn?0:1:0,m=L[e.k][l].geometry,n=m.instanceCount;if(n>=MX[e.k]||(e.k==='hidrante'||e.k==='basura'||e.k==='tacho')&&d>90)continue;m.attributes.iP.setXYZW(n,e.x,e.y,e.z,e.r);m.instanceCount=n+1;if(e.k==='farol'&&O.faroles.length<14)O.faroles.push(e);if(e.k==='semaforo'){pal.setMatrixAt(pal.count++,mt.makeRotationY(e.r).setPosition(e.x,e.y,e.z));SE.push(e);}}
        for(const k of TP)for(const m of L[k])if(m){m.visible=m.geometry.instanceCount>0;m.geometry.attributes.iP.needsUpdate=true;}pal.instanceMatrix.needsUpdate=true;tl=0;}
      for(const c of caidos)if(c.t<6){c.t+=dt;if(c.a<1.52){c.w+=sin(c.a+.05)*5*dt;c.a=min(1.52,c.a+c.w*dt);if(c.a>=1.52&&c.w>.8){c.a=1.519;c.w*=-.22;}}const f=Math.exp(-2.4*dt);c.vx*=f;c.vz*=f;c.o.position.x+=c.vx*dt;c.o.position.z+=c.vz*dt;c.o.position.y=M.C.alto(c.o.position.x,c.o.position.z)+.03+sin(c.a)*.1;c.o.quaternion.setFromAxisAngle(c.eje,c.a);}
      if((tl-=dt)<0){tl=.4;const m=L.luz[0],e=m.geometry;let n=0;for(const s of SE){if(n+3>MX.luz)break;const f=fase(s.n,s.ox,s.oz,O.t),S=sin(s.r),C=cos(s.r);for(let q=0;q<3;q++){const o=f===q,c=LUZ1[q].map(v=>v*(o?1:.07));e.attributes.iP.setXYZW(n,s.x+S*.21,s.y+.34*(1-q),s.z+C*.21,s.r);e.attributes.iC.setXYZ(n++,...c);}}e.instanceCount=n;m.visible=n>0;e.attributes.iP.needsUpdate=e.attributes.iC.needsUpdate=true;}},
    caidos,libera(){CE.forEach(c=>c.c?.geometry.dispose());P.libre();mi.dispose();mc.dispose();}};
  return O;
}

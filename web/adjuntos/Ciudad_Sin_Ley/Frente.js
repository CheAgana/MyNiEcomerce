/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import*as T from'/web/js/lib/Three/three.module.min.js';
import{material}from'./Pack.js';
const{cos,sin,min,max,abs,hypot,log,round,floor,ceil,PI}=Math,CA=[[0,1,0],[1,0,1],[0,-1,2],[-1,0,3]],MX=40;
export function FR1(M,P,u,nivel){
  const g=new T.Group(),K=Object.keys(P.it).filter(k=>P.it[k].p.cuerpo.b[1]<.1&&k[0]==='f'),mc=material(u,P.tx,{inst:1,frente:1,doble:1}),mv=material(u,P.tx,{inst:1,frente:1,vidrio:1}),L=[];
  for(const k of K)for(const[p,l]of[['cuerpo',0],['cuerpo',1],['vidrio',0]]){const q=P.it[k].p[p]?.L[l];if(!q)continue;const a=P.geo(q),e=new T.InstancedBufferGeometry();e.index=a.index;for(const n in a.attributes)e.setAttribute(n,a.attributes[n]);for(const[n,c]of[['iP',4],['iE',3],['iC',3]])e.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(MX*c),c));e.instanceCount=0;const m=new T.Mesh(e,p==='vidrio'?mv:mc);m.frustumCulled=false;if(p!=='vidrio')m.layers.enable(1);m.f=k;m.l=l;m.v=p==='vidrio';g.add(m);L.push(m);}
  const edi=(x,z)=>M.C.RE.get(floor(x/80)*4096+floor(z/80))||[],R0=nivel>1?70:nivel?42:0,R1=nivel>1?330:nivel?220:110;
  const tapa=(x,z,b)=>edi(x,z).some(o=>{if(o===b||o[1]<-100)return 0;const c=cos(o[3]),s=sin(o[3]),X=x-o[0],Z=z-o[2];return abs(X*c+Z*s)<o[4]/2+.3&&abs(Z*c-X*s)<o[6]/2+.3;});
  M.frente=b=>{if(b.fr!==undefined)return b.fr;b.fr=null;const H=b[5],s=b[7];if(!b.i||H<6.2||H>58||b[1]<-100||H>19&&s*11.7%1<.34||H<11&&s*53.3%1<.45)return null;const c=cos(b[3]),n=sin(b[3]),O=[];
    for(const[nx,nz,i]of CA){const W=nz?b[4]:b[6],l=(nz?b[6]:b[4])/2;if(W<5.6)continue;const wx=nx*c-nz*n,wz=nx*n+nz*c,cx=b[0]+wx*l,cz=b[2]+wz*l,tx=wz,tz=-wx;let t=0,lo=1e9,hi=-1e9;for(let q=-2;q<=2;q++){const x=cx+tx*q*W*.22,z=cz+tz*q*W*.22;if(tapa(x+wx*1.6,z+wz*1.6,b))t++;const a=M.C.alto(x+wx,z+wz);lo=min(lo,a);hi=max(hi,a);}if(t>1||hi-lo>1.5)continue;const v=M.cal.calle(cx+wx*3,cz+wz*3);if(!v||v.d>(H>16?34:17))continue;
      const y=max(b[1]-.6,hi+.04),h=b[1]+H-y;let m=null,d=.55;for(const k of K){const[w,e]=P.it[k].d,q=max(1,round(W/w)),r=(s*97+i*.31+k.slice(1)*.618)%1,z=abs(log(W/(q*w)))+abs(log(h/e))*1.1+r*.16;if(z<d){d=z;m=[k,q,W/(q*w),h/e];}}if(!m)continue;
      const T1=[.86+.2*(s*31%1),.86+.2*(s*37%1),.84+.2*(s*41%1)];for(let q=0;q<m[1];q++){const f=(q+.5)/m[1]-.5;O.push({k:m[0],i,x:cx+wx*.5+tx*f*W,y,z:cz+wz*.5+tz*f*W,r:Math.atan2(wx,wz),e:[m[2],m[3],1],c:T1});}}
    if(!O.length)return null;b.pt=null;return b.fr=O;};
  let px=1e9,pz=1e9,AN=new Set(),li=[],lx=1e9,lz=1e9;const marca=(b,k)=>{const[ib,i]=b.i;ib.array[i*8+3]=b[3]+10*k;ib.needsUpdate=true;};
  return{g,paso(p){if(p.y<-60){g.visible=false;return;}g.visible=true;if(hypot(p.x-px,p.z-pz)<5)return;px=p.x;pz=p.z;
      if(hypot(px-lx,pz-lz)>30){lx=px;lz=pz;li=[];const S=new Set(),q=ceil(R1/80);for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)for(const b of edi(px+i*80,pz+j*80)){if(S.has(b))continue;S.add(b);if(hypot(b[0]-px,b[2]-pz)<R1+40&&M.frente(b))li.push(b);}}
      for(const m of L)m.geometry.instanceCount=0;const N=new Map(),Q=[];for(const b of li)for(const f of b.fr)Q.push([hypot(f.x-px,f.z-pz),f,b]);Q.sort((a,b)=>a[0]-b[0]);const NA=new Map();
      for(const[d,f,b]of Q){if(d>R1)break;const l=d<R0?0:1;for(const m of L){if(m.f!==f.k||m.l!==l)continue;const e=m.geometry,n=e.instanceCount;if(n>=MX)continue;e.attributes.iP.setXYZW(n,f.x,f.y,f.z,f.r);e.attributes.iE.setXYZ(n,...f.e);e.attributes.iC.setXYZ(n,...f.c);e.instanceCount=n+1;if(!l&&!m.v)NA.set(b,(NA.get(b)||0)|1<<f.i);}}
      for(const m of L){m.visible=m.geometry.instanceCount>0;if(m.visible)for(const a of['iP','iE','iC'])m.geometry.attributes[a].needsUpdate=true;}
      for(const b of AN)if(!NA.has(b))marca(b,0);for(const[b,k]of NA)marca(b,k);AN=new Set(NA.keys());},
    libera(){P.libre();L.forEach(m=>m.geometry.dispose());mc.dispose();mv.dispose();}};
}

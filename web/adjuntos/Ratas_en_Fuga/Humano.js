/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
const{floor,abs,min,max,hypot,sin,cos,PI,atan2,random:RN}=Math,CL=(v,a,b)=>max(a,min(b,v)),AN=a=>atan2(sin(a),cos(a));
export const HT={av:.75,fin:1.35,r:1.75};
export function HU1(L,so,ini){
  const{W,D}=L,mr=L.pl?1:2,N=W*D,h=new Int16Array(N),ok=new Uint8Array(N),ds=new Int32Array(N),Q=new Int32Array(N);let su=1,tq=0;
  const mapa=()=>{su=0;for(let z=0;z<D;z++)for(let x=0;x<W;x++){let r=-1;for(let y=1;y<14&&r<0;y++)if(so(x,y-1,z)&&!so(x,y,z)&&y>L.ag+1){let f=1;while(f<13&&!so(x,y+f,z))f++;if(f>=13)r=y;}h[x+W*z]=r;}
    for(let z=0;z<D;z++)for(let x=0;x<W;x++){const k=x+W*z;let v=h[k]>=0?1:0;for(let j=-mr;v&&j<=mr;j++)for(let i=-mr;i<=mr;i++){const X=x+i,Z=z+j;if(X<0||Z<0||X>=W||Z>=D||h[X+W*Z]<0||abs(h[X+W*Z]-h[k])>3){v=0;break;}}ok[k]=v;}};
  const cer=(x,z)=>{x=CL(floor(x),0,W-1);z=CL(floor(z),0,D-1);for(let r=0;r<14;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(max(abs(i),abs(j))!==r)continue;const X=x+i,Z=z+j;if(X>=0&&Z>=0&&X<W&&Z<D&&ok[X+W*Z])return X+W*Z;}return -1;};
  const paso=(a,b)=>abs(h[a]-h[b])<=2;
  const ruta=(q,gx,gz)=>{const a=cer(q.x,q.z),b=cer(gx,gz);q.ru=[];if(a<0||b<0)return false;ds.fill(-1);let n=0,t=0;Q[n++]=b;ds[b]=0;while(t<n&&ds[a]<0){const k=Q[t++],x=k%W;for(const d of[x?-1:0,x<W-1?1:0,-W,W]){const e=k+d;if(!d||e<0||e>=N||!ok[e]||ds[e]>=0||!paso(e,k))continue;ds[e]=ds[k]+1;Q[n++]=e;}}
    if(ds[a]<0)return false;for(let k=a;k!==b;){const x=k%W;let m=k;for(const d of[x?-1:0,x<W-1?1:0,-W,W,x?-W-1:0,x<W-1?-W+1:0,x?W-1:0,x<W-1?W+1:0]){const e=k+d;if(d&&e>=0&&e<N&&ds[e]>=0&&ds[e]<ds[m]&&paso(e,k))m=e;}if(m===k)break;k=m;q.ru.push(k);}return true;};
  const ve=(q,t)=>{const dx=t.x-q.x,dy=t.y+.9-q.y-11,dz=t.z-q.z,d=hypot(dx,dz);if(d>38||d>8&&abs(AN(atan2(dx,dz)-q.a))>1.15)return 0;const n=Math.ceil(hypot(d,dy)/.8);for(let i=2;i<n-1;i++)if(so(floor(q.x+dx*i/n),floor(q.y+11+dy*i/n),floor(q.z+dz*i/n)))return 0;return d+.01;};
  const M={H:[],get su(){return su;},ensucia(){su=1;},ruta,ok:(x,z)=>ok[floor(x)+W*floor(z)],alto:(x,z)=>h[floor(x)+W*floor(z)],
    oye(x,z){for(const q of M.H)if(q.e!==2&&hypot(x-q.x,z-q.z)<46&&ruta(q,x,z)){q.e=3;q.t=6;q.gr=1;}},
    paso(dt,R,pisa){
      if(su&&(tq-=dt)<=0){mapa();tq=2;}
      M.H.forEach((q,i)=>{
        q.t-=dt;q.rt-=dt;let b=null,bd=99;for(const r of R){const d=ve(q,r);if(d&&d<bd){bd=d;b=r;}}
        if(q.e===2){q.v=0;if(q.t<=0){q.e=b?1:3;q.t=b?0:3;q.rt=0;}return;}
        if(b){if(q.e!==1){q.e=1;q.gr=1;}q.vi=2.2;q.ux=b.x;q.uz=b.z;}else if(q.e===1){q.vi-=dt;if(q.vi<0){q.e=3;q.t=4;ruta(q,q.ux,q.uz);}}
        if(q.e===1&&b&&bd<6.5&&abs(b.y-q.y)<4&&q.rt<0){const vx=CL((b.vx||0)*.42,-3,3),vz=CL((b.vz||0)*.42,-3,3);q.px=b.x+vx;q.pz=b.z+vz;q.e=2;q.t=HT.fin;q.rt=.5;q.a=atan2(q.px-q.x,q.pz-q.z);q.v=0;pisa(i,q.px,q.pz);return;}
        if(q.e===1&&(q.cr=(q.cr||0)-dt)<=0){q.cr=.45;if(!ruta(q,q.ux,q.uz))q.ru=[];}
        if(!q.e&&!q.ru.length&&q.t<=0){q.t=1+RN()*2.5;for(let n=0;n<8;n++){const k=cer(q.x0+(RN()-.5)*84,q.z0+(RN()-.5)*84);if(k>=0&&ruta(q,k%W,floor(k/W))&&q.ru.length>12)break;}if(q.ru.length>140)q.ru.length=140;}
        if(q.e===3&&!q.ru.length){q.a+=sin(q.t*1.7)*dt*1.6;if(q.t<=0){q.e=0;q.t=.5;}}else if(q.e===3&&q.t<1)q.t=3;
        let v=0;if(q.ru.length){const k=q.ru[min(3,q.ru.length-1)],x=k%W+.5,z=floor(k/W)+.5,dx=x-q.x,dz=z-q.z,d=hypot(dx,dz),g=AN(atan2(dx,dz)-q.a);q.a+=CL(g,-dt*7,dt*7);v=(q.e===1?L.ve||8.6:q.e===3?6.2:4.6)*CL(1.25-abs(g),.1,1);if(d<1.6)q.ru.splice(0,min(4,q.ru.length));else{q.x+=dx/d*min(d,v*dt);q.z+=dz/d*min(d,v*dt);}}
        q.v=v;const y=h[CL(floor(q.x),0,W-1)+W*CL(floor(q.z),0,D-1)];if(y>=0)q.y+=(y-q.y)*min(1,dt*9);
      });
    }};
  mapa();for(const[i,[x,z,k]]of(L.hu||[]).entries()){const c=cer(x,z),X=c<0?x:c%W+.5,Z=c<0?z:floor(c/W)+.5,o=ini?.[i];M.H.push({k,x0:X,z0:Z,x:o?.x??X,z:o?.z??Z,y:c<0?1:h[c],a:o?.a??0,e:o?.e===1?3:0,t:2,rt:0,vi:0,v:0,ru:[],px:0,pz:0});}
  return M;
}

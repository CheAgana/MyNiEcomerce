/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
const{floor,min,max,hypot,abs}=Math;
export class CH{
  constructor(P,I,q=4){
    const n=(I?I.length:P.length/3)/3|0,V=new Float32Array(n*9),N=new Float32Array(n*3);let k=0,a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];
    for(let t=0;t<n;t++){const o=k*9;for(let v=0;v<3;v++){const s=(I?I[t*3+v]:t*3+v)*3;for(let c=0;c<3;c++)V[o+v*3+c]=P[s+c];}
      const ux=V[o+3]-V[o],uy=V[o+4]-V[o+1],uz=V[o+5]-V[o+2],wx=V[o+6]-V[o],wy=V[o+7]-V[o+1],wz=V[o+8]-V[o+2],x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx,l=hypot(x,y,z);if(l<1e-7)continue;N[k*3]=x/l;N[k*3+1]=y/l;N[k*3+2]=z/l;for(let i=0;i<9;i++){const c=i%3;a[c]=min(a[c],V[o+i]);b[c]=max(b[c],V[o+i]);}k++;}
    this.V=V;this.N=N;this.n=k;this.a=a;this.b=b;this.q=q;const W=this.W=max(1,floor((b[0]-a[0])/q)+1),H=this.H=max(1,floor((b[2]-a[2])/q)+1),C=this.C=new Uint32Array(W*H+1);
    const re=f=>{for(let t=0;t<k;t++){const o=t*9,x0=floor((min(V[o],V[o+3],V[o+6])-a[0])/q),x1=floor((max(V[o],V[o+3],V[o+6])-a[0])/q),z0=floor((min(V[o+2],V[o+5],V[o+8])-a[2])/q),z1=floor((max(V[o+2],V[o+5],V[o+8])-a[2])/q);
      for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){if((x1-x0)*(z1-z0)>3){const cx=a[0]+(i+.5)*q,cz=a[2]+(j+.5)*q;let s=0,e=0;for(let v=0;v<3;v++){const p=o+v*3,r=o+(v+1)%3*3,ex=V[r]-V[p],ez=V[r+2]-V[p+2],d=(cx-V[p])*ez-(cz-V[p+2])*ex,m=q*.51*(abs(ex)+abs(ez));if(d>m)s=1;if(d<-m)e=1;}if(s&&e)continue;}f(j*W+i,t);}}};
    re(c=>C[c+1]++);for(let i=0;i<W*H;i++)C[i+1]+=C[i];const L=this.L=new Uint32Array(C[W*H]),p=C.slice();re((c,t)=>L[p[c]++]=t);this.m=new Uint32Array(k);this.s=0;
  }
  piso(x,y,z,su=.65){const{a,b,q,V,N,L,C,W}=this;if(x<a[0]||z<a[2]||x>b[0]||z>b[2])return-1e9;const c=floor((z-a[2])/q)*W+floor((x-a[0])/q);let r=-1e9;this.nx=this.nz=0;
    for(let i=C[c];i<C[c+1];i++){const t=L[i],o=t*9,ny=N[t*3+1];if(abs(ny)<.45)continue;const h=V[o+1]-(N[t*3]*(x-V[o])+N[t*3+2]*(z-V[o+2]))/ny;if(h>y+su||h<=r)continue;let s=0,e=0;for(let v=0;v<9;v+=3){const g=(v+3)%9,d=(x-V[o+v])*(V[o+g+2]-V[o+v+2])-(z-V[o+v+2])*(V[o+g]-V[o+v]);if(d>1e-4)s=1;if(d<-1e-4)e=1;}if(s&&e)continue;r=h;}return r;}
  empuja(p,y0,y1,r){const{a,b,q,V,N,L,C,W,H,m}=this;if(p.x+r<a[0]||p.z+r<a[2]||p.x-r>b[0]||p.z-r>b[2]||y0>b[1]||y1<a[1])return 0;const s=++this.s;let k=0;
    const i0=max(0,floor((p.x-r-a[0])/q)),i1=min(W-1,floor((p.x+r-a[0])/q)),j0=max(0,floor((p.z-r-a[2])/q)),j1=min(H-1,floor((p.z+r-a[2])/q));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*W+i;for(let e=C[c];e<C[c+1];e++){const t=L[e];if(m[t]===s)continue;m[t]=s;if(abs(N[t*3+1])>.72)continue;const o=t*9,lo=min(V[o+1],V[o+4],V[o+7]),hi=max(V[o+1],V[o+4],V[o+7]);if(lo>y1||hi<y0)continue;
      const y=min(max((max(lo,y0)+min(hi,y1))/2,y0),y1);this.cp(o,p.x,y,p.z);const dx=p.x-this.x,dz=p.z-this.z,d=hypot(dx,dz);if(d>=r||abs(this.y-y)>max(.35,r))continue;if(d>1e-4){p.x+=dx/d*(r-d);p.z+=dz/d*(r-d);this.hx=dx/d;this.hz=dz/d;}else{p.x+=N[t*3]*r;p.z+=N[t*3+2]*r;this.hx=N[t*3];this.hz=N[t*3+2];}k=1;}}
    return k;}
  cp(o,x,y,z){const V=this.V,ax=V[o],ay=V[o+1],az=V[o+2],bx=V[o+3]-ax,by=V[o+4]-ay,bz=V[o+5]-az,cx=V[o+6]-ax,cy=V[o+7]-ay,cz=V[o+8]-az,px=x-ax,py=y-ay,pz=z-az,d1=bx*px+by*py+bz*pz,d2=cx*px+cy*py+cz*pz;let u=0,v=0;
    if(d1<=0&&d2<=0){}else{const ex=px-bx,ey=py-by,ez=pz-bz,d3=bx*ex+by*ey+bz*ez,d4=cx*ex+cy*ey+cz*ez;if(d3>=0&&d4<=d3)u=1;else{const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)u=d1/(d1-d3);else{const fx=px-cx,fy=py-cy,fz=pz-cz,d5=bx*fx+by*fy+bz*fz,d6=cx*fx+cy*fy+cz*fz;if(d6>=0&&d5<=d6)v=1;else{const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)v=d2/(d2-d6);else{const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){v=(d4-d3)/(d4-d3+d5-d6);u=1-v;}else{const k=1/(va+vb+vc);u=vb*k;v=vc*k;}}}}}}
    this.x=ax+bx*u+cx*v;this.y=ay+by*u+cy*v;this.z=az+bz*u+cz*v;}
  rayo(x,y,z,dx,dy,dz,L0){const{a,b,q,V,L,C,W,H,m}=this;let t0=0,t1=L0;for(const[o,d,lo,hi]of[[x,dx,a[0],b[0]],[y,dy,a[1],b[1]],[z,dz,a[2],b[2]]]){if(abs(d)<1e-9){if(o<lo||o>hi)return L0;continue;}let u=(lo-o)/d,v=(hi-o)/d;if(u>v)[u,v]=[v,u];t0=max(t0,u);t1=min(t1,v);}if(t0>t1)return L0;
    const s=++this.s;let i=min(W-1,max(0,floor((x+dx*t0-a[0])/q))),j=min(H-1,max(0,floor((z+dz*t0-a[2])/q))),r=L0;const si=dx>0?1:-1,sj=dz>0?1:-1,ti=abs(dx)>1e-9?q/abs(dx):1e9,tj=abs(dz)>1e-9?q/abs(dz):1e9;let ni=abs(dx)>1e-9?(a[0]+(i+(dx>0))*q-x)/dx:1e9,nj=abs(dz)>1e-9?(a[2]+(j+(dz>0))*q-z)/dz:1e9;
    for(;;){const c=j*W+i;for(let e=C[c];e<C[c+1];e++){const t=L[e];if(m[t]===s)continue;m[t]=s;const o=t*9,ax=V[o],ay=V[o+1],az=V[o+2],bx=V[o+3]-ax,by=V[o+4]-ay,bz=V[o+5]-az,cx=V[o+6]-ax,cy=V[o+7]-ay,cz=V[o+8]-az,px=dy*cz-dz*cy,py=dz*cx-dx*cz,pz=dx*cy-dy*cx,de=bx*px+by*py+bz*pz;if(abs(de)<1e-9)continue;const f=1/de,tx=x-ax,ty=y-ay,tz=z-az,u=(tx*px+ty*py+tz*pz)*f;if(u<0||u>1)continue;const qx=ty*bz-tz*by,qy=tz*bx-tx*bz,qz=tx*by-ty*bx,v=(dx*qx+dy*qy+dz*qz)*f;if(v<0||u+v>1)continue;const g=(cx*qx+cy*qy+cz*qz)*f;if(g>.01&&g<r)r=g;}
      const n=min(ni,nj);if(r<n||n>t1)return r;if(ni<nj){i+=si;ni+=ti;if(i<0||i>=W)return r;}else{j+=sj;nj+=tj;if(j<0||j>=H)return r;}}}
}

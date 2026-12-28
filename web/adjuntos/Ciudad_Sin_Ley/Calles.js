/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import*as T from'/web/js/lib/Three/three.module.min.js';
import{LUZ,SAL}from'./Pack.js';
const{hypot,floor,min,max,abs,ceil}=Math,CH=160,K2=(i,j)=>(i+500)*1000+j+500;
export function CL1(C,M,extra){
  const NX=[],NZ=[],NY=[],AD=[],ID=new Map(),W=[],GR=new Map(),SG=new Map();
  const nodo=(x,z,y)=>{const k=Math.round(x*5)+','+Math.round(z*5);let i=ID.get(k);if(i==null){ID.set(k,i=NX.length);NX.push(x);NZ.push(z);NY.push(y??-99);AD.push([]);const g=K2(floor(x/CH),floor(z/CH));(GR.get(g)||GR.set(g,[]).get(g)).push(i);}return i;};
  const une=(a,b,w)=>{if(a===b||AD[a].some(e=>e.b===b))return;const L=hypot(NX[a]-NX[b],NZ[a]-NZ[b]);AD[a].push({b,w,L});AD[b].push({b:a,w,L});};
  for(let i=0;i<C.length;){const n=C[i++],w=C[i++];let a=-1;for(let k=0;k<n;k++){const x=C[i++]/5-6550,z=C[i++]/5-6550;if(M.fuera(x,z)){a=-1;continue;}const b=nodo(x,z);if(a>=0)une(a,b,w);a=b;}}
  const cerca=(x,z,r=300)=>{let m=-1,d=r;const q=ceil(r/CH);for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)for(const n of GR.get(K2(floor(x/CH)+i,floor(z/CH)+j))||[]){const e=hypot(NX[n]-x,NZ[n]-z);if(e<d&&AD[n].length){d=e;m=n;}}return m;};
  for(const e of extra){let a=-1;e.p.forEach((q,i)=>{let b=q[2]===undefined&&(i===0||i===e.p.length-1)&&!e.s?cerca(q[0],q[1],260):-1;if(b<0)b=nodo(...q);if(a>=0)une(a,b,e.w);a=b;});}
  {const E=[],Q=new Map();for(let i=0;i<NX.length;i++)for(const e of AD[i])if(e.b>i&&NY[i]<-90&&NY[e.b]<-90)E.push({a:i,b:e.b,w:e.w,L:e.L,c:[]});
    E.forEach((e,i)=>{const n=ceil(e.L/20)+1,S=new Set();for(let k=0;k<=n;k++){const t=k/n;S.add(K2(floor((NX[e.a]+(NX[e.b]-NX[e.a])*t)/40),floor((NZ[e.a]+(NZ[e.b]-NZ[e.a])*t)/40)));}for(const k of S)(Q.get(k)||Q.set(k,[]).get(k)).push(i);});
    for(const q of Q.values())for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){const e=E[q[i]],f=E[q[j]];if(e.a===f.a||e.a===f.b||e.b===f.a||e.b===f.b)continue;const x=NX[e.a],z=NZ[e.a],X=NX[f.a],Z=NZ[f.a],ux=NX[e.b]-x,uz=NZ[e.b]-z,vx=NX[f.b]-X,vz=NZ[f.b]-Z,d=ux*vz-uz*vx;if(abs(d)<e.L*f.L*.12)continue;const t=((X-x)*vz-(Z-z)*vx)/d,u=((X-x)*uz-(Z-z)*ux)/d,te=t*e.L,uf=u*f.L,m=3;if(te<-m||uf<-m||te>e.L+m||uf>f.L+m)continue;
      const n=te<m?e.a:te>e.L-m?e.b:uf<m?f.a:uf>f.L-m?f.b:nodo(x+ux*t,z+uz*t);e.c.push([te,n]);f.c.push([uf,n]);}
    for(const e of E){const y=NX[e.b]-NX[e.a],h=NZ[e.b]-NZ[e.a];if(!e.c.length&&e.L<130)continue;AD[e.a]=AD[e.a].filter(q=>q.b!==e.b);AD[e.b]=AD[e.b].filter(q=>q.b!==e.a);e.c.push([e.L,e.b]);e.c.sort((p,q)=>p[0]-q[0]);let a=e.a,t=0;for(const[u,n]of e.c){const k=ceil((u-t)/110);for(let i=1;i<k;i++){const v=(t+(u-t)*i/k)/e.L,q=nodo(NX[e.a]+y*v,NZ[e.a]+h*v);une(a,q,e.w);a=q;}une(a,n,e.w);a=n;t=max(t,u);}}}
  const dc=new Float32Array(NX.length).fill(99),alt=i=>max(NY[i],M.C.alto(NX[i],NZ[i]));
  for(let a=0;a<NX.length;a++){const x0=NX[a],z0=NZ[a];for(const e of AD[a])if(e.b>a){const q=K2(floor((x0+NX[e.b])/2/CH),floor((z0+NZ[e.b])/2/CH));(SG.get(q)||SG.set(q,[]).get(q)).push([a,e.b,e.w]);}}
  const mat=new T.ShaderMaterial({uniforms:M.u,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,vertexShader:'attribute vec4 q;varying vec3 vW;varying vec4 vQ;void main(){vW=position;vQ=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`${LUZ}varying vec4 vQ;void main(){vec2 p=vW.xz;float d=distance(vW,cameraPosition),n=no(p*.7)*.5+no(p*3.1)*.5,fi=no(p*13.)*exp(-d*.05),w=vQ.z,x=vQ.x,a=fwidth(x)+.01;vec3 c;
if(vQ.w<.5){vec2 f=fract(p*.8);float j=smoothstep(.05,.02,min(f.x,f.y))*exp(-d*.03);c=vec3(.3,.29,.265)*(.75+.35*n+.2*fi)*(1.-.4*j)*(.86+.28*ha(floor(p*.8)));c=mix(c,vec3(.4,.39,.36),smoothstep(.42,.3,abs(x)-w*.5)*step(w*.5,abs(x)));}
else if(vQ.w>2.5){c=vec3(.3,.3,.3)*(.8+.3*n);}
else{float gr=step(w,8.5);c=mix(vec3(.085,.085,.09),vec3(.2,.17,.14),gr*.75)*(.75+.5*n+.25*fi);c*=1.-.18*smoothstep(.8,.2,abs(abs(x)-w*.25))*(1.-gr);
if(gr<.5&&vQ.w<1.5){float l=step(.45,fract(vQ.y/9.)),s=.09;if(w>13.)c=mix(c,vec3(.75,.58,.12),smoothstep(s+a,s,abs(abs(x)-.16)));else c=mix(c,vec3(.72,.7,.62),smoothstep(s+a,s,abs(x))*l);if(w>13.)c=mix(c,vec3(.72,.7,.64),smoothstep(s+a,s,abs(abs(x)-w*.25))*l);c=mix(c,vec3(.7),smoothstep(s+a,s,abs(abs(x)-w*.5+.3))*.7);}
c=mix(c,c*.7,smoothstep(.62,.7,no(p*.13+9.))*.5);}
vec3 v=normalize(cameraPosition-vW),n1=vec3(0.,1.,0.);gl_FragColor=vec4(ve(mojo(c*(1.-.42*uMo)*lz(n1)+uH*pow(1.-max(0.,v.y),5.)*.1,n1,v,1.)),1.);${SAL}`});
  const g=new T.Group(),HE=new Map();
  const arma=k=>{const S=SG.get(k);if(!S)return null;const P=[],Q=[],I=[],YA=new Set(),y=(x,z,e)=>max(M.C.alto(x,z),e);
    const cinta=(a,b,w,an,h,t)=>{const x0=NX[a],z0=NZ[a],dx=NX[b]-x0,dz=NZ[b]-z0,L=hypot(dx,dz),n=max(1,ceil(L/9)),ux=-dz/L,uz=dx/L,e0=NY[a],e1=NY[b],pu=e0>-90&&e1>-90;for(let i=0;i<=n;i++){const f=i/n,x=x0+dx*f,z=z0+dz*f,e=pu?e0+(e1-e0)*f:-99;for(const s of[-1,0,1]){const X=x+ux*s*an/2,Z=z+uz*s*an/2;P.push(X,y(X,Z,e)+h,Z);Q.push(s*an/2,L*f,w,t);}if(i){const m=P.length/3-6;for(const o of[0,1])I.push(m+o,m+o+1,m+o+3,m+o+1,m+o+4,m+o+3);}}};
    const disco=(a,w,r,h,t)=>{const x=NX[a],z=NZ[a],m=P.length/3,e=NY[a];P.push(x,y(x,z,e)+h,z);Q.push(0,0,w,t);for(let i=0;i<=10;i++){const q=i/10*6.2832,X=x+Math.cos(q)*r,Z=z+Math.sin(q)*r;P.push(X,y(X,Z,e)+h,Z);Q.push(t?0:r,0,w,t);if(i)I.push(m,m+i+1,m+i);}};
    for(const[a,b,w]of S){const pu=NY[a]>-90&&NY[b]>-90;cinta(a,b,w,w+(pu?1:4.4),.04,pu?3:0);}for(const[a,b,w]of S)for(const n of[a,b])if(!YA.has(n)&&NY[n]<-90){YA.add(n);disco(n,w,max(...AD[n].map(e=>e.w))/2+2.1,.045,0);}
    for(const[a,b,w]of S)cinta(a,b,w,w,.08,1);YA.clear();for(const[a,b,w]of S)for(const n of[a,b])if(!YA.has(n)&&AD[n].length!==1){YA.add(n);const W=max(...AD[n].map(e=>e.w));disco(n,W,W/2*(AD[n].length>2?1.15:1),AD[n].length>2?.1:.07,2);}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('q',new T.Float32BufferAttribute(Q,4));q.setIndex(I);q.computeBoundingSphere();const m=new T.Mesh(q,mat);m.renderOrder=-.4;return m;};
  return{g,NX,NZ,AD,alt,cerca,SG,n:NX.length,
    pon(x,z,r){const i=floor(x/CH),j=floor(z/CH),q=ceil(r/CH);let h=0;for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++){const k=K2(i+a,j+b);if(HE.has(k)||h>1&&max(abs(a),abs(b))>1)continue;const m=arma(k);HE.set(k,m);if(m){g.add(m);h++;}}for(const[k,m]of HE){const a=floor(k/1000)-500-i,b=k%1000-500-j;if(max(abs(a),abs(b))>q+1){if(m){g.remove(m);m.geometry.dispose();}HE.delete(k);}}},
    calle(x,z){let m=null,d=40;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const s of SG.get(K2(floor(x/CH)+i,floor(z/CH)+j))||[]){const x0=NX[s[0]],z0=NZ[s[0]],dx=NX[s[1]]-x0,dz=NZ[s[1]]-z0,L=dx*dx+dz*dz||1,t=min(1,max(0,((x-x0)*dx+(z-z0)*dz)/L)),e=hypot(x-x0-dx*t,z-z0-dz*t);if(e-s[2]/2<d){d=e-s[2]/2;m={s,t,d,x:x0+dx*t,z:z0+dz*t,dx:dx/L**.5,dz:dz/L**.5,w:s[2]};}}return m;},
    libera(){HE.forEach(m=>m&&m.geometry.dispose());mat.dispose();}};
}

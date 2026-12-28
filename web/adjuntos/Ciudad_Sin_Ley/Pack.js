/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import*as T from'/web/js/lib/Three/three.module.min.js';
export const NLU=8,LUZ=`uniform vec3 uS,uC,uH,uG,uN;uniform float uV,uK,uT,uSo,uMo;uniform highp sampler2DShadow uZ1,uZ2;uniform mat4 uM1,uM2;uniform vec4 uNs;uniform int uNl;uniform vec4 uLa[8],uLd[8];uniform vec3 uLc[8];varying vec3 vW;
#ifdef SM
#define SOMBRA {gl_FragColor=vec4(1.);return;}
#else
#define SOMBRA
#endif
float ha(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract(p.x*p.y*17.);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}
float pc(highp sampler2DShadow z,vec3 p,float t,float g){float a=ha(gl_FragCoord.xy)*1.57,c=cos(a)*t*g,s=sin(a)*t*g;float r=texture(z,p);r+=texture(z,p+vec3(c,s,0.))+texture(z,p+vec3(-s,c,0.))+texture(z,p+vec3(-c,-s,0.))+texture(z,p+vec3(s,-c,0.));return r*.2;}
float som(vec3 n){if(uNs.x<.5||dot(n,uS)<=0.)return 1.;vec3 a=(uM1*vec4(vW+n*uNs.y*1.6,1.)).xyz,m=abs(a*2.-1.);float k=max(m.x,m.y);if(k<.96)return pc(uZ1,a-vec3(0.,0.,.0004),1./uNs.w,1.5);a=(uM2*vec4(vW+n*uNs.z*1.8,1.)).xyz;m=abs(a*2.-1.);k=max(m.x,m.y);if(k>.99||m.z>1.)return 1.;return mix(pc(uZ2,a-vec3(0.,0.,.0008),1./uNs.w,1.3),1.,smoothstep(.85,.99,k));}
vec3 LE=vec3(0.);
vec3 lam(vec3 n,vec3 r,float p){vec3 s=vec3(0.);for(int i=0;i<8;i++){vec3 L=uLa[i].xyz-vW;float d=dot(L,L)+.001,R=uLa[i].w,q=max(0.,1.-d/(R*R+.001)),w=uLd[i].w;vec3 l=L*inversesqrt(d);float z=dot(n,l),a=q*q/(1.+d*.035)*(w>0.?smoothstep(w,w+.13,dot(-l,uLd[i].xyz)):1.);s+=uLc[i]*a*max(z,w>0.?.3*smoothstep(-.1,.05,z):0.);LE+=uLc[i]*a*pow(max(.001,dot(l,r)),p);}return s;}
vec3 lz(vec3 n){return uC*max(0.,dot(n,uS))*som(n)+mix(uG,uH,n.y*.5+.5)+(uNl>0?lam(n,reflect(normalize(vW-cameraPosition),n),50.):vec3(0.));}
vec3 cie(vec3 r,float ro){float s=.05+.2*no(vec2(atan(r.z,r.x)*7.+20.,3.))*step(.0,1.-ro);vec3 a=mix(uN,uH*1.05,smoothstep(0.,.6,r.y)),g=mix(uG*.6+uC*.05,uN*.5,smoothstep(-.3,s,r.y));return mix(g,a,smoothstep(s-.02-ro*.35,s+.02+ro*.35,r.y));}
vec3 mojo(vec3 c,vec3 n,vec3 v,float k){float p=smoothstep(.42,.62,no(vW.xz*.22)*.7+no(vW.xz*1.1)*.3)*step(.9,n.y);vec3 m=normalize(n+vec3(no(vW.xz*3.+uT*6.)-.5,0.,no(vW.zx*3.1-uT*6.)-.5)*.05*uMo);float f=.03+.97*pow(1.-max(0.,dot(m,v)),5.);return c+uMo*k*(mix(uN,uH*1.05,smoothstep(0.,.6,reflect(-v,m).y))*f*(.35+.65*p)+LE*(.1+f));}
vec3 ve(vec3 c){float d=distance(vW,cameraPosition);vec3 q=normalize(vW-cameraPosition);return mix(uN+uC*.16*pow(max(0.,dot(q,uS)),6.)*(1.-uK),c,exp(-d*uV));}
`,SAL=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export const LU0=()=>({uSo:{value:0},uMo:{value:0},uZ1:{value:null},uZ2:{value:null},uM1:{value:new T.Matrix4()},uM2:{value:new T.Matrix4()},uNs:{value:new T.Vector4(0,.05,.25,2048)},uNl:{value:0},uLa:{value:Array.from({length:8},()=>new T.Vector4())},uLd:{value:Array.from({length:8},()=>new T.Vector4())},uLc:{value:Array.from({length:8},()=>new T.Vector3())}});
export const NH=17,PADRE=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14,0];
const CB=`attribute vec4 x;attribute vec3 color;varying vec3 vN,vC;varying vec2 vU,vQ;varying float vL,vF;`;
const FR=`precision highp sampler2DArray;uniform sampler2DArray uX;varying vec3 vN,vC;varying vec2 vU,vQ;varying float vL,vF;`;
const CUE=`void main(){float l=floor(vL+.5),f=floor(vF+.5);vec4 t=vec4(1.);if(l>.5)t=texture(uX,vec3(vU,l-1.));float hj=step(16.,f);f=mod(f,16.);float br=step(8.,f);f=mod(f,8.);float vi=step(4.,f);f=mod(f,4.);float em=step(2.,f),pi=mod(f,2.);
if(hj>.5&&t.a<.45)discard;SOMBRA
vec3 c=vC*vC*t.rgb;`;
export function material(u,tx,o={}){
  const d={};if(o.inst)d.IN=1;if(o.piel)d.PI=1;if(o.planta)d.PL=1;if(o.vidrio)d.VI=1;if(o.plano)d.PLA=1;if(o.frente)d.FT=1;
  const m=new T.ShaderMaterial({defines:d,side:o.doble?T.DoubleSide:T.FrontSide,transparent:!!o.vidrio,depthWrite:!o.vidrio,uniforms:{...u,uX:{value:tx},uM:{value:o.piel?Array.from({length:NH},()=>new T.Matrix4()):null},uPi:{value:new T.Color(1,1,1)},uDa:{value:0},uLu:{value:0},uTi:{value:new T.Color(1,1,1)}},
    vertexShader:`${CB}varying vec3 vW;
#ifdef PI
attribute vec4 hi,hw;uniform mat4 uM[${NH}];
#endif
#ifdef PL
uniform float uT;
#endif
#ifdef IN
attribute vec4 iP;varying vec3 vP;
#ifndef PL
attribute vec3 iC;
#endif
#ifdef FT
attribute vec3 iE;varying vec3 vO;
#endif
#endif
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef PI
mat4 s=uM[int(hi.x)]*hw.x+uM[int(hi.y)]*hw.y+uM[int(hi.z)]*hw.z+uM[int(hi.w)]*hw.w;p=s*p;n=mat3(s)*n;
#endif
#ifdef PL
float k=smoothstep(.5,8.,position.y);p.x+=sin(uT*1.3+iP.x*.7+position.y*.5)*.12*k;p.z+=cos(uT*1.1+iP.z*.7+position.x)*.09*k;
#endif
#ifdef IN
float r=iP.w,e=1.;
#ifdef PL
e=floor(r)*.01;r=fract(r)*6.2832;
#else
vP=iC;
#ifdef FT
p.xyz*=iE;n/=iE;vO=vec3(p.x,p.y,floor(fract(iP.x*.137+iP.z*.071)*61.)/61.);
#endif
#endif
float c=cos(r),z=sin(r);p.xyz=vec3(p.x*c+p.z*z,p.y,p.z*c-p.x*z)*e+iP.xyz;n=vec3(n.x*c+n.z*z,n.y,n.z*c-n.x*z);vec4 w=p;
#else
vec4 w=modelMatrix*p;n=mat3(modelMatrix)*n;
#endif
vW=w.xyz;vN=n;vC=color;vU=uv;vL=x.x;vF=x.y;vQ=vec2(x.z,x.z>.5?x.w:0.)/255.;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`${LUZ}${FR}uniform vec3 uPi,uTi;uniform float uDa,uLu;
#if defined(IN)&&!defined(PL)
varying vec3 vP;
#ifdef FT
varying vec3 vO;
#endif
#define PIN vP
#else
#define PIN uPi
#endif
${CUE}
#ifdef FT
c*=vP;float lu=0.;if(vi>.5){vec2 k=floor(vec2(vO.x/2.3,vO.y/3.7));float a=ha(k+floor(vO.z*61.+.5));lu=step(.55,a)*uK;vi=0.;c=mix(c*.35,vec3(.3,.27,.22),step(.7,fract(a*7.))*.5);}
if(br>.5){vec2 q=vec2(vO.x*4.6,vO.y*13.);q.x+=step(.5,fract(q.y*.5))*.5;vec2 f=abs(fract(q)-.5),w=fwidth(q);float j=max(smoothstep(.44-w.x,.5,f.x),smoothstep(.36-w.y,.48,f.y));c*=mix(.8+.4*ha(floor(q)+3.),.93,min(1.,max(w.x,w.y)));c=mix(c,vec3(.33,.31,.28),j*.45*(1.-min(1.,max(w.x,w.y)*1.4)));br=0.;}
c*=.88+.2*no(vec2(vO.x*.8+vO.z*50.,vO.y*.14));
#endif

#ifdef PLA
vec3 n=normalize(cross(dFdx(vW),dFdy(vW)))
#else
vec3 n=normalize(vN)
#endif
,v=normalize(cameraPosition-vW);
#ifdef DOUBLE_SIDED
if(dot(n,v)<0.)n=-n;
#endif
#ifdef PL
n=normalize(n+vec3(0.,.7,0.));
#endif
#if !defined(PI)&&!defined(IN)
if(n.y>.93&&max(c.r,max(c.g,c.b))<.035&&vi<.5)c=vec3(.08,.08,.085)*(.65+.5*no(vW.xz*.9)+.35*no(vW.xz*7.));
#endif
c=mix(c,c*PIN,pi)*uTi;c=mix(c,vec3(.05,.045,.04)*(.6+no(vW.xz*3.+vW.y*4.)),uDa*(.35+.65*step(.45,no(vW.xy*2.+vW.z*2.))));
float ro=vQ.x>0.?vQ.x:mix(.8,.38,br),me=vQ.y;if(pi>.5){ro=max(.2,min(ro,.34));me=max(me,.12);}ro=mix(ro,.9,uDa);if(vi>.5){ro=.06;me=0.;c*=.25;}
float mo=uMo*step(-60.,vW.y);ro=mix(ro,ro*.55,mo*.6*step(.2,n.y));c*=1.-.25*mo*max(0.,n.y)*(1.-me);
#ifdef PL
ro=.85;
#endif
float nv=max(.02,dot(n,v)),A=ro*ro,sm=som(n),nl=max(0.,dot(n,uS));vec3 h=normalize(uS+v),f0=mix(vec3(.04),c,me);if(vi>.5)f0=vec3(.09);float w=max(0.,dot(n,h));w=w*w*(A*A-1.)+1.;float lh=max(.1,dot(uS,h)),D=A*A/(w*w*lh*lh*(ro+.5)*4.);
vec4 e4=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(e4.x*e4.x,exp2(-9.28*nv))*e4.x+e4.y;vec2 ab=vec2(-1.04,1.04)*a4+e4.zw;vec3 E=f0*ab.x+ab.y;
vec3 q=c*(1.-me)*(uC*nl*sm+mix(uG,uH,n.y*.5+.5))+uC*nl*sm*min(12.,D)*f0+cie(reflect(-v,n),ro)*E*(1.-.5*ro);if(pi>.5){float fc=.04+.96*pow(1.-nv,5.);q=q*(1.-fc*.6)+cie(reflect(-v,n),.03)*fc+uC*sm*pow(max(0.,dot(reflect(-v,n),uS)),420.)*3.;}
if(uNl>0){q+=lam(n,reflect(-v,n),mix(140.,5.,ro))*c*(1.-vi);q+=LE*(.04+.5*me+.35*pi+.25*vi)*(1.05-ro);}
#ifdef PI
q+=c*uC*sm*.12*pow(1.-nv,3.);
#endif
q+=c*em*(.35+uK*1.6+uLu);
#ifdef FT
q+=vec3(1.25,.82,.42)*lu*(.55+.45*fract(vO.y/3.7));
#endif
if(mo>0.&&n.y>.93)q=mojo(q,n,v,mo*.7);
#ifdef VI
gl_FragColor=vec4(ve(q),clamp(.5+pow(1.-nv,3.)+dot(q,vec3(.2)),0.,1.));
#else
gl_FragColor=vec4(ve(q),1.);
#endif${SAL}`});
  return m;
}
export async function PK1(url,{lado=512,ani=4,gl,av}={}){
  const r=await fetch(url+'?v=2');if(!r.ok)throw Error(url);const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o0=4+n,L=Math.min(lado,j.L),D=j.ly.length||1,px=new Uint8Array(L*L*4*D);
  const c=document.createElement('canvas');c.width=c.height=L;const x=c.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<j.ly.length;i++){const[o,l]=j.ly[i],im=await createImageBitmap(new Blob([new Uint8Array(b,o0+o,l)],{type:'image/webp'}),{resizeWidth:L,resizeHeight:L,premultiplyAlpha:'none'});x.clearRect(0,0,L,L);x.drawImage(im,0,0);im.close();px.set(x.getImageData(0,0,L,L).data,i*L*L*4);if(i%8===7)await new Promise(r=>setTimeout(r));av&&av(i/j.ly.length);}
  const tx=new T.DataArrayTexture(px,L,L,D);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;tx.generateMipmaps=true;tx.anisotropy=ani;tx.needsUpdate=true;if(gl)gl.initTexture(tx);
  const GE=new Map(),de=(q,C,o,n)=>new C(b,o0+o,n);
  const geo=q=>{let g=GE.get(q);if(g)return g;g=new T.BufferGeometry();const p=de(q,Uint16Array,q.p,q.c*3),P=new Float32Array(q.c*3),u=q.u!=null?de(q,Uint16Array,q.u,q.c*2):new Uint16Array(q.c*2),U=new Float32Array(q.c*2);for(let i=0;i<q.c*3;i++)P[i]=q.m[i%3]+p[i]/65535*q.s[i%3];for(let i=0;i<q.c*2;i++)U[i]=q.um[i%2]+u[i]/65535*q.us[i%2];
    g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(de(q,Int8Array,q.n,q.c*3),3,true));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(de(q,Uint8Array,q.k,q.c*3),3,true));g.setAttribute('x',new T.BufferAttribute(de(q,Uint8Array,q.x,q.c*(q.xn||2)),q.xn||2));
    if(q.sk!=null){const s=new T.InterleavedBuffer(de(q,Uint8Array,q.sk,q.c*8),8);g.setAttribute('hi',new T.InterleavedBufferAttribute(s,4,0,false));g.setAttribute('hw',new T.InterleavedBufferAttribute(s,4,4,true));}
    g.setIndex(new T.BufferAttribute(q.w===4?de(q,Uint32Array,q.i,q.t):de(q,Uint16Array,q.i,q.t),1));g.boundingSphere=new T.Sphere(new T.Vector3(...q.m.map((v,i)=>v+q.s[i]/2)),Math.hypot(...q.s)/2);GE.set(q,g);return g;};
  return{it:j.it,tx,geo,libre(){GE.forEach(g=>g.dispose());GE.clear();tx.dispose();}};
}

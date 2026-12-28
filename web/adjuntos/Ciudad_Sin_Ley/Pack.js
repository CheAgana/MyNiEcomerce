/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import*as T from'/web/js/lib/Three/three.module.min.js';
export const LUZ=`uniform vec3 uS,uC,uH,uG,uN;uniform float uV,uK,uT;varying vec3 vW;vec3 lz(vec3 n){return uC*max(0.,dot(n,uS))+mix(uG,uH,n.y*.5+.5);}vec3 ve(vec3 c){return mix(uN,c,exp(-distance(vW,cameraPosition)*uV));}
float ha(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract(p.x*p.y*17.);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}
`,SAL=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export const NH=17,PADRE=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14,0];
const CB=`attribute vec2 x;attribute vec3 color;varying vec3 vN,vC;varying vec2 vU;varying float vL,vF;`;
const FR=`precision highp sampler2DArray;uniform sampler2DArray uX;varying vec3 vN,vC;varying vec2 vU;varying float vL,vF;`;
const CUE=`void main(){float l=floor(vL+.5),f=floor(vF+.5);vec4 t=vec4(1.);if(l>.5)t=texture(uX,vec3(vU,l-1.));float hj=step(16.,f);f=mod(f,16.);float br=step(8.,f);f=mod(f,8.);float vi=step(4.,f);f=mod(f,4.);float em=step(2.,f),pi=mod(f,2.);
if(hj>.5&&t.a<.45)discard;vec3 c=vC*vC*t.rgb;`;
export function material(u,tx,o={}){
  const d={};if(o.inst)d.IN=1;if(o.piel)d.PI=1;if(o.planta)d.PL=1;if(o.vidrio)d.VI=1;if(o.plano)d.PLA=1;
  const m=new T.ShaderMaterial({defines:d,side:o.doble?T.DoubleSide:T.FrontSide,uniforms:{...u,uX:{value:tx},uM:{value:o.piel?Array.from({length:NH},()=>new T.Matrix4()):null},uPi:{value:new T.Color(1,1,1)},uDa:{value:0},uLu:{value:0},uTi:{value:new T.Color(1,1,1)}},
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
#endif
float c=cos(r),z=sin(r);p.xyz=vec3(p.x*c+p.z*z,p.y,p.z*c-p.x*z)*e+iP.xyz;n=vec3(n.x*c+n.z*z,n.y,n.z*c-n.x*z);vec4 w=p;
#else
vec4 w=modelMatrix*p;n=mat3(modelMatrix)*n;
#endif
vW=w.xyz;vN=n;vC=color;vU=uv;vL=x.x;vF=x.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`${LUZ}${FR}uniform vec3 uPi,uTi;uniform float uDa,uLu;
#if defined(IN)&&!defined(PL)
varying vec3 vP;
#define PIN vP
#else
#define PIN uPi
#endif
${CUE}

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
float fr=pow(1.-max(0.,dot(n,v)),4.);vec3 q=c*lz(n)+uC*pow(max(0.,dot(reflect(-v,n),uS)),60.)*(.06+.5*br+.5*pi)+uH*fr*(.08+.35*br+.3*pi);
vec3 g=mix(vec3(.02,.028,.034),uH*.8,.22+.6*fr)+uC*pow(max(0.,dot(reflect(-v,n),uS)),120.);
q=mix(q,g,vi);q+=c*em*(.35+uK*1.6+uLu);
gl_FragColor=vec4(ve(q),1.);${SAL}`});
  return m;
}
export async function PK1(url,{lado=512,ani=4,gl,av}={}){
  const r=await fetch(url);if(!r.ok)throw Error(url);const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o0=4+n,L=Math.min(lado,j.L),D=j.ly.length||1,px=new Uint8Array(L*L*4*D);
  const c=document.createElement('canvas');c.width=c.height=L;const x=c.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<j.ly.length;i++){const[o,l]=j.ly[i],im=await createImageBitmap(new Blob([new Uint8Array(b,o0+o,l)],{type:'image/webp'}),{resizeWidth:L,resizeHeight:L,premultiplyAlpha:'none'});x.clearRect(0,0,L,L);x.drawImage(im,0,0);im.close();px.set(x.getImageData(0,0,L,L).data,i*L*L*4);if(i%8===7)await new Promise(r=>setTimeout(r));av&&av(i/j.ly.length);}
  const tx=new T.DataArrayTexture(px,L,L,D);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;tx.generateMipmaps=true;tx.anisotropy=ani;tx.needsUpdate=true;if(gl)gl.initTexture(tx);
  const GE=new Map(),de=(q,C,o,n)=>new C(b,o0+o,n);
  const geo=q=>{let g=GE.get(q);if(g)return g;g=new T.BufferGeometry();const p=de(q,Uint16Array,q.p,q.c*3),P=new Float32Array(q.c*3),u=de(q,Uint16Array,q.u,q.c*2),U=new Float32Array(q.c*2);for(let i=0;i<q.c*3;i++)P[i]=q.m[i%3]+p[i]/65535*q.s[i%3];for(let i=0;i<q.c*2;i++)U[i]=q.um[i%2]+u[i]/65535*q.us[i%2];
    g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(de(q,Int8Array,q.n,q.c*3),3,true));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(de(q,Uint8Array,q.k,q.c*3),3,true));g.setAttribute('x',new T.BufferAttribute(de(q,Uint8Array,q.x,q.c*2),2));
    if(q.sk!=null){const s=new T.InterleavedBuffer(de(q,Uint8Array,q.sk,q.c*8),8);g.setAttribute('hi',new T.InterleavedBufferAttribute(s,4,0,false));g.setAttribute('hw',new T.InterleavedBufferAttribute(s,4,4,true));}
    g.setIndex(new T.BufferAttribute(q.w===4?de(q,Uint32Array,q.i,q.t):de(q,Uint16Array,q.i,q.t),1));g.boundingSphere=new T.Sphere(new T.Vector3(...q.m.map((v,i)=>v+q.s[i]/2)),Math.hypot(...q.s)/2);GE.set(q,g);return g;};
  return{it:j.it,tx,geo,libre(){GE.forEach(g=>g.dispose());GE.clear();tx.dispose();}};
}

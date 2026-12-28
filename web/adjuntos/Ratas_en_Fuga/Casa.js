/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import{HT}from'./Humano.js';
const{sin,cos,PI,min,max,hypot,floor}=Math,CL=(v,a,b)=>max(a,min(b,v)),ES=8,CI={1:[0x131d30,1.9,1.7,0xa9bce6,40,170],2:[0x9fb9c9,1.35,2.5,0xfff0d0,60,190],3:[0x8d7f5c,1.2,2.1,0xffd9a0,40,160]};
export function CS1({T,es,so,he,re,ca,niv}){
  const TX=new Map(),GE1=new Map(),MT=new Map(),PT=[],HV=[],X1=new T.Vector3(0,-1,0);let fl=null,gr=null,L=null,LB=null,vz=0,pr=[],mj={};
  const pide=(k,f)=>mj[k]??=f().catch(e=>{delete mj[k];throw e;}),lib=()=>pide('lib',()=>import('../Nadie_Sale/Vista.js')),NS=new URL('../Nadie_Sale/',import.meta.url),MI=new URL('./',import.meta.url);
  const caja=(k,u)=>pide(k,async()=>{const l=await lib(),b=await l.abre(u);return[b,...l.cabe(b)];});
  const tx=(b,n,s)=>{if(!n)return null;const k=b+n;if(!TX.has(k)){const t=new T.TextureLoader().load(b+n+'.webp');t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(s)t.colorSpace=T.SRGBColorSpace;TX.set(k,t);}return TX.get(k);};
  const mat=(b,m,c=1)=>{const k=b+m.n+m.map+niv();if(MT.has(k))return MT.get(k);const o={map:tx(b,m.map,1),color:new T.Color(...(m.col||[1,1,1])).multiplyScalar(c),side:m.al?2:0};if(m.al===2){o.transparent=true;o.opacity=m.col?.[3]??1;o.depthWrite=false;}if(m.al===1||/Foliage|Cicek/.test(m.n)){o.alphaTest=.4;o.side=2;}if(m.emi){o.emissive=new T.Color(...m.emi);o.emissiveMap=o.map;}if(/Ceiling_Lamp|^Lamp$|Lamp_Glow/.test(m.n)){o.emissive=new T.Color(1,.85,.6);o.emissiveIntensity=.9;}if(/^baked_|^Material_2147/.test(m.n))o.side=2;if(niv())o.normalMap=tx(b,m.nor);const r=new T.MeshLambertMaterial(o);MT.set(k,r);return r;};
  const suela=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const q=c.getContext('2d');q.filter='blur(3px)';q.fillStyle='#000';q.beginPath();q.ellipse(33,40,22,34,0,0,7);q.ellipse(30,98,16,22,0,0,7);q.fill();return new T.CanvasTexture(c);})();
  for(let i=0;i<4;i++){const p=new T.PointLight(0xffffff,0,60,1.1);p.visible=false;es.add(p);PT.push(p);}
  const malla=(l,b,o,h,m,k)=>{let g=GE1.get(k);if(!g){g=l.geo(b,o,h);g.computeBoundingSphere();GE1.set(k,g);}const x=new T.Mesh(g,m);x.receiveShadow=true;return x;};
  const persona=async k=>{
    const l=await lib(),[b,c,o]=await caja('gente',NS+'gente.bin?v=2'),p=c.pe[k%c.pe.length],g=new T.Group(),h=p.hu.map(()=>new T.Bone()),I={},ib=new Float32Array(b.slice(o+p.ib,o+p.ib+h.length*64)),L1=[[],[]];
    p.hu.forEach((q,i)=>{h[i].position.set(q.m[12],q.m[13],q.m[14]);q.p<0?g.add(h[i]):h[q.p].add(h[i]);I[q.n]=h[i];h[i].y0=q.m[13];});
    const sk=new T.Skeleton(h,h.map((_,i)=>new T.Matrix4().fromArray(ib,i*16)));p.L.forEach((q,i)=>{const e='g'+k+'_'+i,m=GE1.get(e)||l.geo(b,o,q);GE1.set(e,m);const x=new T.SkinnedMesh(m,mat(NS.href,p.ma[q.ma]||p.ma[0],1.25));x.bind(sk,new T.Matrix4());x.frustumCulled=false;x.castShadow=x.receiveShadow=true;g.add(x);L1[q.l].push(x);});
    for(const s of['L','R'])for(const[a,z]of[['UpperArm','Forearm'],['Forearm','Hand']])I[s+'_'+a].re=I[s+'_'+z].position.clone().normalize();
    const s=new T.Mesh(new T.PlaneGeometry(1.5,3.2),new T.MeshBasicMaterial({map:suela,transparent:true,depthWrite:false}));s.rotation.order='YXZ';s.rotation.x=-PI/2;s.visible=false;s.renderOrder=3;g.scale.setScalar(ES);return{g,I,L1,s,ph:0,co:0};
  };
  const v0=new T.Vector3(),bra=(b,x,y,z)=>b.quaternion.setFromUnitVectors(b.re,v0.set(x,y,z).normalize());
  const C={
    quita(){vz++;if(gr){es.remove(gr);gr=null;}for(const p of HV)if(p){es.remove(p.g,p.s);p.s.geometry.dispose();}HV.length=0;L=null;pr=[];for(const p of PT)p.visible=false;if(LB){es.fog.color.set(0x07090c);es.fog.near=60;es.fog.far=170;re.setClearColor(0x07090c,1);so.intensity=1.5;so.color.set(0xfff0dd);he.intensity=1.25;LB=null;}},
    async pon(l){
      C.quita();if(!l.hu)return;const q=vz;L=l;LB=1;const c=CI[l.ci]||[0x07090c,1.05,.85,0xffe6c4,60,220];es.fog.color.set(c[0]);re.setClearColor(c[0],1);he.intensity=c[1];so.intensity=c[2];so.color.set(c[3]);es.fog.near=c[4];es.fog.far=c[5];
      const li=await lib(),G=new T.Group(),K=l.zo;
      const[a,b]=await Promise.all([K&&caja('mapa',NS+'mapa.bin?v=2'),l.ob.length&&caja('cosas',MI+'cosas.bin'),...l.hu.map(async(h,i)=>{const p=await persona(h[2]);if(q===vz){HV[i]=p;es.add(p.g,p.s);}})]);if(q!==vz)return;
      if(K){const[B,c,o]=a,M=new T.Group(),x1=K[0]+l.W/ES,z1=K[1]+l.D/ES;M.scale.setScalar(ES);M.position.set(-K[0]*ES,1-K[2]*ES,-K[1]*ES);for(const z in c.zo)c.zo[z].forEach((h,i)=>{if(h.m[0]>x1+3||h.m[0]+h.s[0]<K[0]-3||h.m[2]>z1+3||h.m[2]+h.s[2]<K[1]-3)return;const m=malla(li,B,o,h,mat(NS.href,c.ma[h.mt]),z+i);m.castShadow=h.m[1]+h.s[1]<1.7;M.add(m);});G.add(M);}
      if(b){const[B,c,o]=b,U=new Map();for(const e of l.ob){const k=e[0];U.has(k)?U.get(k).push(e):U.set(k,[e]);}const O=new T.Object3D();for(const[k,E]of U)c.co[k].forEach((h,i)=>{const m=c.ma[h.mt],g=GE1.get('c'+k+i)||li.geo(B,o,h);GE1.set('c'+k+i,g);const N=niv()||!m.al?E:E.filter((_,i)=>i%2),x=new T.InstancedMesh(g,mat(MI.href,m,1.5),N.length);N.forEach(([,X,Y,Z,r,s],i)=>{O.position.set(X,Y,Z);O.rotation.set(0,r,0);O.scale.setScalar(s*ES);O.updateMatrix();x.setMatrixAt(i,O.matrix);});x.computeBoundingSphere();x.castShadow=k!=='banco'&&(!m.al||k==='banyan');x.receiveShadow=true;G.add(x);});}
      for(const[x0,z0,x1,z1]of l.ho||[]){const X=x1-x0<z1-z0,f=(r,e)=>{const s=new T.Shape();s.moveTo(-r,0);s.lineTo(-r,1.4);s.absarc(0,1.4,r,PI,0,true);s.lineTo(r,0);const g=new T.ExtrudeGeometry(s,{depth:e,bevelEnabled:false,curveSegments:8});g.translate(0,0,-e/2);return g;},e=(X?x1-x0:z1-z0)+1;for(const[r,d,c]of[[1.55,e+.5,0x050403],[1.9,e+.25,0x5a3d26]]){const m=new T.Mesh(f(r,d),r<1.8?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}));m.position.set((x0+x1+1)/2,1,(z0+z1+1)/2);m.rotation.y=X?PI/2:0;G.add(m);}}
      if(l.pl){const g=new T.PlaneGeometry(l.W,l.D),u=g.attributes.uv,m=new T.Mesh(g,new T.MeshLambertMaterial({map:tx(MI.href,'zadoq',1)}));for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*l.W/10,u.getY(i)*l.D/10);m.rotation.x=-PI/2;m.position.set(l.W/2,.99,l.D/2);m.receiveShadow=true;G.add(m);}
      fl=null;if(l.gu?.length){const s=new T.Shape([[0,1],[.8,0],[.8,-.6],[0,.4],[-.8,-.6],[-.8,0]].map(p=>new T.Vector2(...p))),g=new T.ShapeGeometry(s).rotateX(-PI/2).rotateY(PI),O=new T.Object3D();fl=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xff9500,transparent:true,depthWrite:false,side:2,toneMapped:false,fog:false}),l.gu.length);l.gu.forEach(([x,y,z,a],i)=>{O.position.set(x+.5,y+.1,z+.5);O.rotation.y=a;O.updateMatrix();fl.setMatrixAt(i,O.matrix);});fl.computeBoundingSphere();fl.renderOrder=2;G.add(fl);}
      G.updateMatrixWorld(true);G.traverse(o=>o.matrixAutoUpdate=false);gr=G;es.add(G);for(const p of PT)p.visible=!!l.lu.length;
    },
    luces(){if(fl)fl.material.opacity=.75+.2*sin(performance.now()/300);if(!L?.lu.length||!gr)return;const c=ca.position;pr=L.lu.map(q=>[hypot(q[0]-c.x,(q[1]-c.y)*.5,q[3]-c.z),q]).sort((a,b)=>a[0]-b[0]);PT.forEach((p,i)=>{const q=pr[i];if(!q||i>1&&!niv()){p.intensity=0;return;}p.position.set(q[1][0],q[1][1]-1.5,q[1][3]);p.color.setRGB(...q[1][2]);p.intensity=34*CL(1.6-q[0]/60,0,1);});},
    humanos(H,dt,al,paso){
      H.forEach((q,i)=>{const p=HV[i];if(!p)return;const{I}=p,lj=hypot(q.x-ca.position.x,q.z-ca.position.z),l=niv()&&lj<60?0:1;if(p.l!==l){p.l=l;p.L1.forEach((x,k)=>x.forEach(m=>m.visible=k===l));}
        const v=q.v||0,cr=p.co+=((v>7?1:0)-p.co)*min(1,dt*5),w=p.w=(p.w||0)+(min(1,v/4)-(p.w||0))*min(1,dt*8),a0=p.ph;p.ph+=v*dt*2*PI/(9.5+cr*4);if(floor(a0/PI)!==floor(p.ph/PI)&&v>1)paso(q,lj);
        const A=(.42+.3*cr)*w,s=sin(p.ph);let e=0,kd=0,av=0;if(q.pi){const u=q.te/HT.av;if(u<.82){e=1-(1-min(1,u/.5))**2;}else if(u<1)e=1-((u-.82)/.18)**2;kd=u<.82?0:u<1?(u-.82)/.18:CL(1-(q.te-HT.av-.15)/.4,0,1);av=max(0,hypot(q.px-q.x,q.pz-q.z)-2.6)*kd;}
        I.L_Thigh.rotation.x=-A*s;I.R_Thigh.rotation.x=A*s*(1-e)-1.35*e-.32*kd*(1-e);I.L_Calf.rotation.x=(.12+.75*max(0,cos(p.ph))*(1+.4*cr))*w+.15*kd;I.R_Calf.rotation.x=(.12+.75*max(0,-cos(p.ph))*(1+.4*cr))*w*(1-e)+1.25*e;I.L_Foot.rotation.x=.1*A*s;I.R_Foot.rotation.x=-.25*e;
        I.Spine.rotation.x=.05+.13*cr+.22*e+.2*kd;I.Spine2.rotation.y=.16*s*w;I.Pelvis.rotation.y=-.08*s*w;I.Neck.rotation.x=q.e===1||q.pi?.35:.1;I.Head.rotation.set(q.e===1||q.pi?.35:.05,q.e===3?sin(al*2.1+i)*.7:sin(al*.7+i*2)*.25,0);
        for(const[k,x,o]of[['L',1,1],['R',-1,-1]]){const g=s*o*w;bra(I[k+'_UpperArm'],x*(.22+.5*e),-1+.35*e,g*(.4+.3*cr)+.1);bra(I[k+'_Forearm'],x*(.06+.3*e),-1+.9*cr*w+.6*e,.3+g*.3+.5*cr*w);}
        p.g.position.set(q.x+sin(q.a)*av,q.y+(-.1*w+.12*w*Math.abs(cos(p.ph))-.35*kd),q.z+cos(q.a)*av);p.g.rotation.y=q.a;
        p.s.visible=!!q.pi&&q.te<HT.av+.25;if(p.s.visible){const u=min(1,q.te/HT.av);p.s.position.set(q.px,(q.py??q.y)+.12,q.pz);p.s.rotation.y=q.a;p.s.scale.setScalar(1.7-.65*u);p.s.material.opacity=.25+.65*u;}
      });
    }
  };return C;
}

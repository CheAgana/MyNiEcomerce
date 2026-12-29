// parts/plants.js
;;window.parts.plants=function plants(k){
 const it=window.parts.plants.steps(k)
 while(!it.next().done){}
}
window.parts.plants.steps=function* plantStreet(k){
 // Advance only between complete primitives or image scanlines, retaining
 // each canvas until its original deterministic random sequence finishes.
 function* paint(w,h,draw){
   let task
   const texture=k.tex(w,h,ctx=>{task=draw(ctx,w,h)})
   yield* task
   return texture
 }
 const eco=!!k.eco,small=[]
 const T=k.T, r=k.rng(271576), tau=2*Math.PI, {cos,sin}=Math
 const foliage=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.86})
 const pick=a=>a[Math.floor(r()*a.length)]
 const colors=a=>a.map(c=>new T.Color(c))
 const bay=colors([0x476231,0x344d2c,0x587338,0x486338,0x759244,0x354924,0x899e46])
 const olive=colors([0x768352,0x586433,0x60794c,0x889c67,0x838945])
 const dry=colors([0x9f7d42,0xcfa15a,0x735a35,0xbc8646,0x746c39,0x916031])
 const bark=k.mat(0x534334),earth=k.mat(0x2d241d),rim=k.mat(0x242823,.6,.45)
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const polar=(p,a,d,h)=>V(p.x+d*cos(a),p.y+h,p.z+d*sin(a))
 const branch=(p,q,radius)=>k.rod(p.x,p.y,p.z,q.x,q.y,q.z,radius,bark,6)
 const P=[],C=[]
 function put(p,c,s){P.push(p.x,p.y,p.z);C.push(s*c.r,s*c.g,s*c.b)}
 function bake(name,shadows=true){
   if(!P.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.computeVertexNormals();g.computeBoundingSphere()
   const m=new T.Mesh(g,foliage)
   m.name=name;m.castShadow=shadows;m.receiveShadow=true
   small.push([m,shadows?117:48]);(k.district||k.scene).add(m);P.length=C.length=0
 }
 // A folded lamina with a shadowed midrib and paler tips.
 function leaf(p,a,l,w,h,c,s){
   const tip=polar(p,a,l,h),m=polar(p,a,l*.47,h*.53+l*.057)
   const left=polar(m,a+1.571,w,l*.059),right=polar(m,a-1.571,w,l*.078)
   for(const side of [left,right]){
     put(p,c,.53*s);put(side,c,s);put(m,c,.76*s)
     put(m,c,.76*s);put(side,c,s);put(tip,c,1.23*s)
   }
 }
 const ao=k.tex(128,128,ctx=>{
   const g=ctx.createRadialGradient(64,64,1,64,64,64)
   for(const [t,a] of [[0,1],[.33,.78],[.55,.39],[.81,.09],[1,0]])g.addColorStop(t,'rgba(20,15,12,'+a+')')
   ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 })
 const shadow=new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false,opacity:.82})
 // Mineral blooms along the base, dry cast rings, rain streaks and chips.
 // UV v follows the lathe profile rather than the absolute vessel height.
 yield
 const patina=yield* paint(512,128,function*(ctx,w,h){
   const rand=k.rng(2034),a=ctx.createImageData(w,h),f=a.data
   const streak=Array.from({length:w},()=>rand()**5)
   const rings=Array.from({length:h},()=>rand()**2)
   for(let j=0;j<h;j++){
     if(!(j%12))yield
     const v=j/h
     for(let i=0;i<w;i++){
       const u=i*tau/w,offset=4*(j*w+i)
       const edge=.79+.016*sin(11*u)+.007*sin(33*u)
       const chalk=23*Math.exp(-Math.abs(v-edge)*48)
       const drip=streak[i]+streak[(i+1)%w]*.4
       const pit=rand()<.01?rand()*74:0
       const pigment=229+chalk-pit+24*(rand()-.5)-11*rings[j]-14*drip+8*cos(u*4+v*10)
       const value=pigment*(.65+.35*Math.min(1,4-4*v))
       f[offset]=value;f[offset+1]=value;f[offset+2]=value*.99;f[offset+3]=255
     }
   }
   ctx.putImageData(a,0,0)
 })
 const clay=new T.MeshStandardMaterial({color:0xac684b,map:patina,bumpMap:patina,bumpScale:.0014,roughness:.89})
 const zinc=new T.MeshStandardMaterial({color:0x444743,map:patina,bumpMap:patina,bumpScale:.0009,roughness:.6,metalness:.14})
 function contact(x,z,size){
   const m=new T.Mesh(new T.PlaneGeometry(size,size),shadow)
   m.rotation.x=-Math.PI/2;m.position.set(x,.005,z);m.name='Planter contact';small.push([m,35]);(k.district||k.scene).add(m)
 }
 function vessel(x,z,h,w,ceramic,fluted=false){
   const profile=[[.72,0],[.72,.05],[.8,.06],[.8,.09],[.98,.88],[1,.89],[1,.975],[.97,1],[.89,1],[.885,.88]]
   const g=new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(w*u,v*h)),fluted?48:28)
   if(fluted){
     const p=g.attributes.position
     for(let i=0;i<=48;i++)for(const j of [3,4]){
       const n=i*profile.length+j,relief=.961+.037*cos(i*tau/4)
       p.setX(n,p.getX(n)*relief);p.setZ(n,p.getZ(n)*relief)
     }
     g.computeVertexNormals()
   }
   g.translate(x,0,z)
   const m=ceramic?clay:zinc
   k.add(g,m)
   k.rod(x,h*.855,z,x,h*.93,z,w*.89,earth,24)
   k.rod(x,h*.857,z,x,h*.875,z,w*.987,ceramic?k.mat(0x864530):rim,28)
   contact(x,z,w*4)
   k.block(x,z,fluted?w:w*.88)
   return V(x,h*.93,z)
 }
 function bayTree(x,z,scale,terra,p=vessel(x,z,.53*scale,.274*scale,terra)){
   const fork=polar(p,tau*r(),.029,.48*scale)
   branch(p,fork,.022*scale)
   const radius=.34*scale
   const stems=eco?9:14
   for(let i=0;i<stems;i++){
     const a=i*2.4,stem=polar(fork,a,radius*(.19+.39*r()),(.17+.3*i/stems)*scale)
     branch(fork,stem,.012*scale)
     for(let j=0;j<5;j++){
       const angle=a+(r()-.5)*1.4,t=2*r()-1
       const q=polar(fork,angle,radius*Math.sqrt(1-t*t)*(.76+.25*r()),radius*(1.11+t*.96))
       branch(stem,q,.0035*scale)
       for(let l=0;l<(eco?8:13);l++){
         const f=.48+r()*.52,m=stem.clone().lerp(q,f)
         const s=(.83+t*.32)*(.34+.76*f)
         leaf(m,angle+4*r()-2,(.055+.048*r())*scale,.016+.012*r(),(.09*r()-.04)*scale,pick(terra?olive:bay),s)
       }
     }
   }
   grass(p,.17,scale*.14,68)
 }
 // Narrow, arching sedge blades set below the standards and in two urns.
 function grass(p,spread,height,n,noise=r,arch=.74){
   if(eco)n=Math.ceil(n*.43)
   for(let i=0;i<n;i++){
     const a=noise()*tau,c=olive[Math.floor(noise()*olive.length)],j=noise(),s=.6+.55*noise()
     const start=polar(p,a,j*spread,0),h=height*(1.45-.59*j)*(.6+noise()*.53)
     let prev=start,side=polar(start,a+1.57,.011,0)
     for(let t=.25;t<=1;t+=.25){
       const end=polar(start,a,h*(.2*t+arch*t*t*j),h*(t-.77*j*t*t*t))
       const wing=polar(end,a+1.57,.013*(1-t*t),0)
       put(prev,c,s*t*.59);put(side,c,s*t*.69);put(end,c,s*t)
       if(t<1){put(side,c,s*t*.69);put(wing,c,s*t);put(end,c,s*t)}
       prev=end;side=wing
     }
   }
 }
 const front=n=>k.buildings.find(b=>+b.num===n&&Math.abs(Math.abs(b.x)-7.7)<.4)
 for(const [n,d,scale,terra] of [[58,-1,.95,true],[65,1,1.07,false],[65,-1,1.04,false],[72,1,.96,false],[72,-1,.97,false],[80,1,.93,true],[69,-1,.94,true],[42,1,.92,false],[47,-1,1.03,true],[52,1,.88,true],[93,-1,.87,true],[100,-1,.96,false],[104,1,.98,false],[113,1,1.03,true]]){
   yield
   const b=front(n);if(!b)continue
   const z=b.z+d*(b.w*.5-.73),x=b.side*6.94
   if(k.blocks.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<.49+R))continue
   if([69,80,52,93,113].includes(n))grass(vessel(x,z,.47,.276,terra),.18,.52,284)
   else bayTree(x,z,scale,terra)
   bake('Greene '+n+' · storefront planter')
 }
 // A narrow zinc pot in the joint between 68 and 70. The tall grass
 // turns inward before it can touch the ironwork or pedestrian route.
 // Its own sequence keeps the other beds and street trees unchanged.
 const sx=7.22,sz=-76.5
 if(!k.blocks.some(([X,Z,R])=>Math.hypot(sx-X,sz-Z)<.293+R)){
   yield
   const seed=k.rng(6870),soil=vessel(sx,sz,.641,.218,false,true)
   grass(soil,.102,.627,217,seed,.193)
   for(let i=0;i<(eco?6:13);i++){
     const a=i*2.399+seed()*.413,c=olive[(i+2)%olive.length]
     const root=polar(soil,a,.028+.05*seed(),0)
     const tip=polar(root,a,.072+.072*seed(),.721+.31*seed())
     const rib=polar(root,a+1.571,.006,0)
     put(root,c,.47);put(rib,c,.66);put(tip,c,1.33)
     const tuft=dry[(i+1)%dry.length]
     for(let j=0;j<4;j++)leaf(tip,a+j*1.57,.023+.018*seed(),.009,.058+.061*seed(),tuft,.93+.39*seed())
   }
   bake('Greene 68–70 · feather reed grass')
 }
 // Curb planters in the Greene Street LPC site study. Leave gaps around
 // parking signs and bike racks if a different fixture set is enabled.
 for(const [num,x,z] of [[95,-5.1,-210.25],[114,5.28,-278.375],[114,5.28,-283.475]]){
   yield
   if(k.blocks.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<.56+R))continue
   k.block(x,z,.425)
   k.box(x,.05,z,.645,.1,.645,0x191919)
   k.box(x,.356,z,.739,.56,.739,0x282827)
   k.box(x,.64,z,.715,.017,.715,earth)
   for(const side of [-1,1]){
     k.box(x+side*.361,.646,z,.026,.05,.75,0x363633)
     k.box(x,.646,z+side*.361,.715,.05,.026,0x363633)
   }
   const soil=V(x,.65,z)
   contact(x,z,1.51)
   bayTree(x,z,num===95?1.1:1.17,false,soil)
   grass(soil,.315,.25,102)
   bake('Greene '+num+' · curb planter')
 }
 // Parks street-tree inventory. See research/plants.md for source,
 // projection and conventions. Negative DBH denotes a recorded stump.
 const rows=[
[150051,"P-",-111.8,13,"Zelkova"],
  [4633169,"P-",-105.73,13,"Prunus"],
  [2126057,"P-",-94.81,7,"Ginkgo"],
  [2128238,"P-",13.04,6,"Ginkgo"],
  [2128239,"P-",25.84,-9,"Pyrus"],
  [15200201,"P+",-135.92,3,"Amelanchier"],
  [15200205,"P+",-127.66,3,"Cercis"],
  [15200203,"P+",-143.72,3,"Amelanchier"],
  [15200204,"P+",-139.3,3,"Amelanchier"],
  [15200200,"P+",-131.95,3,"Cercis"],
  [15200202,"P+",-124.9,3,"Cercis"],
  [1387274,"P+",-85.89,6,"Pyrus"],
  [1387276,"P+",-107.51,6,"Zelkova"],
  [15884759,"P+",-98.12,2,"Celtis"],
  [2128240,"P+",17.59,10,"Quercus"],
  [2133333,"B+",-300.14,12,"Gleditsia"],
  [2128471,"W-",-299.65,12,"Zelkova"],
  [2128241,"G-",-294.98,11,"Ulmus"],
  [2128470,"W-",-292.34,10,"Eucommia"],
  [2133332,"B+",-291.24,8,"Gleditsia"],
  [2128469,"W-",-284.72,8,"Eucommia"],
  [2133331,"B+",-283.5,12,"Ginkgo"],
  [2133330,"B+",-276.24,-11,"Styphnolobium"],
  [10236666,"W+",-264.69,4,"Carpinus"],
  [10407731,"W+",-258.97,3,"Metasequoia"],
  [10234562,"W+",-253.38,3,"Carpinus"],
  [2133329,"B+",-241.37,4,"Quercus"],
  [2133328,"B+",-229.97,12,"Gleditsia"],
  [2133327,"B+",-211.44,12,"Gleditsia"],
  [2128468,"W-",-192.05,7,"Ginkgo"],
  [2128228,"M-",-175.4,9,"Quercus"],
  [2128467,"W-",-172.54,9,"Gleditsia"],
  [2128466,"W-",-165.22,11,"Gleditsia"],
  [2146807,"S-",63.08,8,"Ginkgo"],
  [2133402,"S+",-89.22,12,"Ginkgo"],
  [2133388,"S+",30.31,8,"Ginkgo"],
  [2133403,"S+",-96.17,8,"Ginkgo"],
  [2133404,"S+",-113.9,15,"Zelkova"],
  [2133405,"S+",-133.17,6,"Ginkgo"],
  [2133326,"B+",-124.48,5,"Prunus"],
  [2133325,"B+",-115.89,7,"Quercus"],
  [5784943,"B+",-109.79,7,"Styphnolobium"],
  [13377129,"W-",-104.58,3,"Zelkova"],
  [15972153,"W-",-96.96,3,"Ulmus"],
  [16383077,"B+",-89.06,3,"Ulmus"],
  [2133411,"W-",-86.59,8,"Gleditsia"],
  [2133410,"W-",-76.66,10,"Gleditsia"],
  [2133322,"B+",-75.35,5,"Pyrus"],
  [2133409,"W-",-67.88,14,"Tilia"],
  [2133321,"B+",-67.72,7,"Acer"],
  [4804084,"B+",-61.78,3,"Acer"],
  [15971211,"W-",-60.13,3,"Celtis"],
  [4804086,"W-",-50.93,-3,"Tilia"],
  [2133407,"W-",-43.49,10,"Styphnolobium"],
  [2133319,"B+",-36.75,11,"Gleditsia"],
  [2133406,"W-",-34.77,3,"Gymnocladus"],
  [2133318,"B+",-27.97,6,"Quercus"],
  [2133317,"B+",-19.32,8,"Quercus"],
  [2133316,"B+",-6.7,6,"Prunus"],
  [4652875,"R-",126.14,7,"Quercus"],
  [2123254,"R+",94.22,4,"Tilia"],
  [2123253,"R+",97.82,4,"Tilia"],
  [2123252,"R+",102.15,4,"Tilia"],
  [2123251,"R+",107.94,7,"Ulmus"],
  [2123250,"R+",113.12,5,"Ulmus"],
  [2123249,"R+",118.3,5,"Ulmus"],
  [2123248,"R+",122.33,5,"Ulmus"],
  [2123247,"R+",127.63,5,"Tilia"],
  [2123246,"R+",132.81,5,"Tilia"],
  [2123245,"R+",138.79,5,"Tilia"],
  [4804085,"B+",24.94,17,"Gleditsia"],
  [2133401,"W-",35.36,15,"Platanus"],
  [14788295,"W+",47.04,3,"Celtis"],
  [2133400,"W-",48.16,11,"Pyrus"],
  [2132936,"B+",55.85,13,"Ginkgo"],
  [2132935,"B+",62.01,7,"Quercus"],
  [2133363,"W+",65.33,3,"Zelkova"],
  [2132934,"B+",68.84,6,"Quercus"],
  [2132933,"B+",80.79,12,"Quercus"],
  [2132931,"B+",108.59,7,"Quercus"],
  [2132930,"B+",117.37,7,"Quercus"]
 ]
 const corridors={G:[0,0],M:[0,75],W:[0,-75],B:[0,-150],P:[1,-315],S:[1,-154],R:[1,10],D:[1,135]}
 const closest=(p,roads)=>Math.min(...roads.map(v=>Math.abs(v-p)))
 const streetX=[-150,-75,0,75,160],streetZ=[-315,-154,10,135]
 const inventory=[],chunks=new Map(),lod=[]
 // Positive 2015 guard observations matched by coordinates, not by ID
 // (the current ForMS IDs differ from census IDs). Interpret missing styles.
 // The 130 Prince corner photo shows the west-side zelkova enclosed.
 const guarded=new Set([2128471,2126057,4633169,150051,1387276,1387274,15884759,2128469,2128470,2132931,2132930,2132934,2132935,2133333,2133331,2133332,13377129,15972153,2133325,2133321,15971211,5784943,2133409,2123246,2123247])
 function rail(site){
   const {x,z,sign,cross,id}=site
   const iron=id%2===0?0x343733:0x242722
   const foot=.027,high=.45
   k.group(x,0,z,cross?(sign>0?0:Math.PI):sign*Math.PI*.5,()=>{
     for(const i of [-1,1]){
       for(const j of [-1,1]){
         k.box(i*.81,.231,j*.5,.034,.46,.034,iron)
         if(!eco)k.box(i*.81,.467,j*.5,.046,.016,.046,iron)
       }
       for(const y of [high,.116])k.box(i*.81,y,0,foot,.024,1,iron)
       for(let j=-2;j<=2;j++)k.box(i*.81,.283,j*.166,.013,.33,.013,iron)
     }
     for(const y of [high,.116])k.box(0,y,.5,1.62,.024,foot,iron)
     if(!eco&&princeCorner.has(id)){
       for(let j=-2;j<=2;j++){
         const u=.321*j
         k.box(u,.283,.5,.016,.33,.016,iron)
         for(const d of [-1,1]){
           k.rod(u,.164,.5,u+.127*d,.29,.5,.009,iron,5)
           k.rod(u+.127*d,.29,.5,u,.422,.5,.009,iron,5)
         }
       }
     }else for(let j=-4;j<=4;j++)k.box(j*.162,.283,.5,.013,.33,.013,iron)
   })
   for(const d of [-.41,.41])k.block(cross?x+d:x,cross?z:z+d,.49)
 }
 const material=(spec)=>new T.MeshLambertMaterial({vertexColors:true,...spec})
 // Four leaf silhouettes (oval / fan / compound / lobed), each in four
 // distinct sprays. Draw these once, no network or on-disk texture needed.
 yield
 const atlas=yield* paint(eco?512:1024,eco?512:1024,function*(ctx){
   if(eco)ctx.scale(.5,.5)
   const random=k.rng(661)
   function petal(x,y,rad,len,width,kind,light){
     ctx.save();ctx.translate(x,y);ctx.rotate(rad)
     ctx.scale(width,len)
     const tilt=.76*sin(x*.21+y*.187+rad*.77),u=cos(rad),v=sin(rad)
     // Preserve a neutral pigment in G. R and B encode the two folded
     // halves of each leaf. Their slopes disappear into the lower mips.
     const shade=(d)=>{
       const a=(d>0?.872:1.014)*light*212
       const rise=u*d*.62+v*tilt,roll=u*tilt-v*d*.62
       return 'rgb('+[.941+.143*rise,1.027,.848+.176*roll].map(q=>Math.round(q*a)).join(',')+')'
     }
     for(const d of [1,-1]){
       ctx.beginPath();ctx.moveTo(0,0)
       if(kind===1){
         ctx.quadraticCurveTo(d*.2,-.4,d,-.72)
         ctx.quadraticCurveTo(d*.82,-1.07,d*.12,-1)
         ctx.lineTo(0,-.79)
       }else if(kind===3){
         ctx.lineTo(d*.92,-.25);ctx.lineTo(d*.62,-.37)
         ctx.lineTo(d,-.65);ctx.lineTo(d*.36,-.60);ctx.lineTo(0,-1)
       }else ctx.bezierCurveTo(d*1.18,-.18,d*.91,-.72,0,-1)
       ctx.closePath()
       ctx.fillStyle=shade(d);ctx.fill()
     }
     if(!eco&&len>13){
       ctx.strokeStyle='rgba(246,237,187,.42)'
       ctx.lineWidth=.053
       ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(.041,-.78);ctx.stroke()
     }
     ctx.restore()
   }
   function line(x,y,X,Y,w){
     ctx.strokeStyle='#a37c58';ctx.lineWidth=w;ctx.beginPath()
     ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
   }
   for(let cell=0;cell<16;cell++){
     yield
     const kind=cell%4
     ctx.save();ctx.translate(256*kind,256*(cell>>2))
     ctx.beginPath();ctx.rect(3,3,250,250);ctx.clip()
     let X=128,Y=252
     for(let i=0;i<5;i++){
       const x=X,y=Y
       X+=19*(random()-.5);Y-=33+random()*10
       line(x,y,X,Y,4.13-i*.585)
       for(const dir of [-1,1]){
         const u=X+dir*(random()*48+49)*(1-.093*i),v=Y-(11+random()*44)
         line(X,Y,u,v,1.66)
         const n=kind===2?11:6
         for(let j=1;j<=n;j++){
           const t=j/n,q=X+(u-X)*t,w=Y+(v-Y)*t
           for(const d of [1,-1]){
             const len=(kind===2?15.1:22.4)*(.463+.714*random())
             const half=len*[.45,.71,.39,.58][kind]
             const angle=dir*(1.05+d*.9+(random()-.5)*.76)
             const rx=q+sin(angle)*len*.136,ry=w-cos(angle)*len*.136
             line(q,w,rx,ry,.96)
             petal(rx,ry,angle,len,half,kind,.655+.506*random())
           }
         }
       }
     }
     for(let i=0;i<8;i++)petal(X,Y,tau*i/8,20+12*random(),10,kind,.8+.31*random())
     ctx.restore()
   }
 })
 atlas.anisotropy=eco?2:4
 const season=window.CityCrownLayout?.season
 const pigments={Ginkgo:2,Gleditsia:2,Gymnocladus:2,Cercis:2,Celtis:3,Tilia:3,Ulmus:3,Quercus:4,
   Platanus:4,Metasequoia:4,Zelkova:5,Carpinus:5,Acer:5,Prunus:5,Pyrus:6,Amelanchier:6}
 const leaves=material({map:atlas,side:T.DoubleSide,alphaTest:eco?.34:.28,alphaToCoverage:!eco})
 const gust={value:0}
 const shadowLeaves=new T.MeshDepthMaterial({map:atlas,side:T.DoubleSide,alphaTest:.41,depthPacking:T.RGBADepthPacking})
 function drift(p){
   if(eco)return
   p.uniforms.sohoGust=gust
   p.uniforms.sohoWind=k.wind||{value:1}
   p.vertexShader=(season?.wind||'')+'uniform float sohoGust,sohoWind;\n'+p.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     // Flex the leaves about their own attached end. No motion at the twig.
     float tip=fract(uv.y*4.);
     float phase=dot(position,vec3(.63,.43,.27));
     float gust=sin(sohoGust*2.21-phase)*.011+${season?'forestGust(position.xz,sohoGust)*.022':'sin(sohoGust*.93-phase*.69)*.009'};
     transformed+=vec3(gust,.36*gust,.444*gust)*tip*clamp(sohoWind,0.,2.35);
   `)
 }
 shadowLeaves.onBeforeCompile=drift
 shadowLeaves.customProgramCacheKey=()=> 'SoHo canopy depth 3'+eco
 // Normals follow each spray’s volume instead of the two sides of its card.
 // A small transmitted component keeps backlit shoots from becoming black.
 leaves.onBeforeCompile=p=>{
   drift(p)
   p.uniforms.sohoAutumn=k.autumn||{value:0}
   p.uniforms.sohoSpring=k.spring||{value:0}
   p.uniforms.sohoWeather=k.weather?.uniforms?.wxState||{value:new T.Vector4(0,0,0,0)}
   p.uniforms.sohoSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
   const calendar='varying vec3 sohoLeaf;\n'
   p.vertexShader=calendar+p.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     sohoLeaf=vec3(mod(floor(uv.x*65535.+.5),8.),sin(dot(position,vec3(.31,.36,-.19))),position.y);
   `)
   p.fragmentShader=calendar+(season?.pigment||'')+'uniform float sohoAutumn,sohoSpring;uniform vec4 sohoWeather;uniform vec3 sohoSky;\n'+p.fragmentShader
   const light=T.ShaderChunk.lights_lambert_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`
     float back=saturate(-dot(geometryNormal,directLight.direction));
     float viewSun=saturate(-dot(geometryViewDir,directLight.direction));
     float gloss=saturate(2.*dotNL*dot(geometryNormal,geometryViewDir)-dot(geometryViewDir,directLight.direction));
     gloss*=gloss;gloss*=gloss;
     vec3 irradiance=directLight.color*(vec3(.136+.746*dotNL+.118*back)+
       vec3(1.,.866,.439)*(.191*viewSun*viewSun+(.084+.115*viewSun)*back)+
       vec3(.106,.094,.127)*dotNL*gloss*gloss);
     float bead=gloss*gloss;
     reflectedLight.directDiffuse+=directLight.color*(.037*sohoWeather.x*bead*bead*dotNL);
   `)
   p.fragmentShader=p.fragmentShader.replace('#include <lights_lambert_pars_fragment>',light)
     .replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
       vec2 dU=dFdx(vMapUv),dV=dFdy(vMapUv);
       vec3 P=-dFdx(vViewPosition),Q=-dFdy(vViewPosition);
       float footprint=max(dot(dU,dU),dot(dV,dV));
       float gain=1.-smoothstep(.000006,.00005,footprint);
       vec2 tint=sampledDiffuseColor.rb/max(.01,sampledDiffuseColor.g);
       vec2 slopes=clamp((tint-vec2(.829,.665))*vec2(2.97,2.84),vec2(-1.),vec2(1.));
       gain*=1.-smoothstep(.93,1.32,tint.x);
       vec3 U=P*dV.y-Q*dU.y,V=Q*dU.x-P*dV.x;
       float norm=inversesqrt(1.e-19+max(dot(U,U),dot(V,V)));
       float direction=sign(dU.x*dV.y-dU.y*dV.x);
       normal=normalize(normal+.592*gain*direction*norm*(slopes.x*U+slopes.y*V));
       diffuseColor.rb=mix(diffuseColor.rb,vec2(.829,.665)*sampledDiffuseColor.g*vColor.rb,.73*gain);
       diffuseColor.rgb*=1.+.777*(1.-diffuseColor.a);
       ${season?`
       if(sohoAutumn>.001)diffuseColor.rgb=forestColour(diffuseColor.rgb,sohoLeaf.x,
          sohoAutumn,.382*sohoLeaf.y,smoothstep(3.,12.,sohoLeaf.z)-.49);
       if(sohoSpring>.001)diffuseColor.rgb=mix(diffuseColor.rgb,
          forestSpring(diffuseColor.rgb,sohoLeaf.x,0.,.382*sohoLeaf.y,smoothstep(3.,12.,sohoLeaf.z)-.49,vec4(-1.)),sohoSpring);`:''}
       diffuseColor.rgb*=1.-.109*sohoWeather.x;
       totalEmissiveRadiance+=diffuseColor.rgb*vec3(.219,.201,.179)*sohoSky;
     `)
   if(!eco)p.fragmentShader=p.fragmentShader.replace('#include <opaque_fragment>',`
      float cover=.338+.662*smoothstep(.249,.584,diffuseColor.a);
      #include <opaque_fragment>
      gl_FragColor.a=cover;
   `)
 }
 leaves.customProgramCacheKey=()=> 'SoHo canopy v5'+eco
 yield
 const furrows=yield* paint(256,512,function*(ctx,w,h){
   const rand=k.rng(5301),image=ctx.createImageData(w,h),pix=image.data
   const streaks=Array.from({length:w},()=>rand()**2)
   const seed=k.rng(7551),cells=Float32Array.from({length:4096},()=>seed())
   function grain(x,y,n){
     const i=x|0,j=y|0,u=x-i,v=y-j,a=(j%n)*64,b=((j+1)%n)*64
     const left=i%n,right=(i+1)%n
     return (1-v)*(cells[a+left]*(1-u)+cells[a+right]*u)+v*(cells[b+left]*(1-u)+cells[b+right]*u)
   }
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     if(i===0&&!(j%32))yield
     const t=j*tau/h,u=i*tau/w,ds=2.1*sin(2*t+u*4)+1.15*sin(t*11-u*5)+3*sin(u*6+t*4)
     const ix=Math.floor(i+ds+w),phase=cos((u+ds*.02454)*18.0)
     const crease=(.68*streaks[ix%w]+.32*streaks[(ix+1)%w])*(1+.26*cos(t*9+u*18))
     const q=181-80*crease+28*phase+44*(rand()-.5)+12*cos(u*7+t*4)+13*sin(31*u+5*t)
     const n=(j*w+i)*4
     const fine=grain(64*i/w,64*j/h,64),mid=grain(24*i/w,24*j/h,24)
     const plate=grain(8*i/w+.244*mid,8*j/h+.231*fine,8)
     pix[n]=q;pix[n+1]=q*.96;pix[n+2]=q*.91
     pix[n+3]=39+216*(.551*plate+.307*mid+.142*fine)
   }
   ctx.putImageData(image,0,0)
 })
 furrows.wrapS=furrows.wrapT=T.RepeatWrapping
 const wood=material({map:furrows})
 const scan=k.world?.motion?.t?.bark
 if(scan?.shader){
   // The integer part of 'v' tags London plane trunks. Only repeat
   // the furrow map at that offset, so fallback bark still wraps.
   wood.customProgramCacheKey=()=> 'SoHo bark relief v1'+eco
   wood.onBeforeCompile=shader=>{
     shader.uniforms.barkScan={value:scan.map}
     shader.uniforms.hasScan=scan.ready
     shader.fragmentShader='uniform bool hasScan;uniform sampler2D barkScan;\n'+
       shader.fragmentShader.replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         vec2 barkST=vMapUv;
         vec2 dx=dFdx(barkST),dy=dFdy(barkST);
         vec3 dp=-dFdx(vViewPosition),dq=-dFdy(vViewPosition);
         if(hasScan&&vViewPosition.z<${eco?'17.':'32.'}){
           float plane=step(25.,barkST.y);
           ${scan.shader}
           // Patches of cream underbark break up older grey scales,
           // most strongly on the London plane. Preserve normal relief.
           float plate=smoothstep(.535,.591,diffuseColor.a);
           float rim=plate*(1.-smoothstep(.596,.63,diffuseColor.a));
           float calico=mix(.081,.447,plane)*(.19+plate-.41*rim)*range;
           diffuseColor.rgb+=calico*vec3(.661,.624,.505)*vColor.rgb;
           diffuseColor.rgb*=1.-.117*rim*range;
         }
       `)
   }
 }
 yield
 const soilTex=yield* paint(256,256,function*(ctx,w,h){
   const rand=k.rng(772),image=ctx.createImageData(w,h),pix=image.data
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     if(i===0&&!(j%32))yield
     const a=4*(j*w+i),t=Math.hypot(i-w*.5,j-h*.5)
     const q=(92+59*rand()+62*rand()**15+16*cos(i*.21+j*.51)+29*sin(i*.121-j*.04))*Math.min(1,.48+t*.018)
     pix[a]=q;pix[a+1]=q*.9;pix[a+2]=q*.8;pix[a+3]=255
   }
   ctx.putImageData(image,0,0)
   for(let i=0;i<3400;i++){
     if(!(i%512))yield
     const q=45+122*rand()
     ctx.fillStyle='rgb('+q+','+q*.84+','+q*.67+')'
     ctx.beginPath();ctx.ellipse(w*rand(),h*rand(),1+5*rand(),.75+1.5*rand(),tau*rand(),0,tau);ctx.fill()
   }
 })
 const mulch=material({map:soilTex,bumpMap:eco?null:soilTex,bumpScale:.0083})
 const buffer=()=>({p:[],u:[],n:[],c:[],i:[]})
 function vertex(g,p,n,u,v,c,s){
   g.p.push(p.x,p.y,p.z);g.n.push(n.x,n.y,n.z);g.u.push(u,v)
   g.c.push(c.r*s,c.g*s,c.b*s)
 }
 function joinQuad(g,a,b,c,d){g.i.push(a,b,d,b,c,d)}
 function emit(data,material,name){
   if(!data.i.length)return
   const geo=new T.BufferGeometry()
   // Spend a few more vertices on folded shoots. Keep the shared
   // district buffers small with normalised pigment, normals and UVs.
   const packed=(key,array,Type,scale,n=3)=>{
     const a=new Type(array.length)
     for(let j=0;j<array.length;j++)a[j]=Math.round(array[j]*scale)
     geo.setAttribute(key,new T.BufferAttribute(a,n,true))
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   packed('normal',data.n,Int8Array,127)
   if(material===wood)geo.setAttribute('uv',new T.Float32BufferAttribute(data.u,2))
   else packed('uv',data.u,Uint16Array,65535,2)
   if(data.c.some(v=>v>1))geo.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
   else packed('color',data.c,Uint8Array,255)
   geo.setIndex(data.i);geo.computeBoundingSphere()
   const m=new T.Mesh(geo,material);m.name=name;m.castShadow=material!==mulch;m.receiveShadow=true
   if(material===leaves)m.customDepthMaterial=shadowLeaves
   m.matrixAutoUpdate=false;(k.district||k.scene).add(m)
   return m
 }
 const yAxis=V(0,1,0),xAxis=V(1,0,0)
 // Tubular, tapered branch runs with a fluted base. Vertex rings are shared
 // along a limb, so the silhouettes survive close inspection without seams.
 function limb(g,points,radii,c,n=5){
   let length=0,tangent
   const plane=c.r>.63,stem=points.length>6
   const repeat=stem?maxLoops(radii[2]):1
   const offset=plane?32:0
   function maxLoops(r){return Math.max(1,Math.min(3,Math.round(6.28*r/.91)))}
   for(let j=0;j<points.length;j++){
     const p=points[j],nd=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(0,j-1)]).normalize()
     if(!j)tangent=(Math.abs(nd.y)>.8?xAxis:yAxis).clone()
     else length+=p.distanceTo(points[j-1])
     tangent.addScaledVector(nd,-nd.dot(tangent)).normalize()
     const bitangent=V().crossVectors(nd,tangent)
     const start=g.p.length/3
     for(let l=0;l<=n;l++){
       const a=l*tau/n
       const normal=tangent.clone().multiplyScalar(cos(a)).addScaledVector(bitangent,sin(a))
       const flute=stem&&j<4?[1,.61,.22,.063][j]:0
       const rib=(.17*cos(a*5+.38)+.095*sin(a*3-.7))*flute
       const d=radii[j]*(1+.072*cos(a*3+j*.48)+.06*sin(a*7)+rib)
       const loc=p.clone().addScaledVector(normal,d)
       normal.y+=.17*flute+Math.max(0,rib)*.74
       normal.normalize()
       const exposure=.54+.46*Math.min(1,Math.max(0,p.y/1.26))
       vertex(g,loc,normal,l/n*repeat+.037*sin(4.61*length),offset+length/1.12+.051*cos(a),
           c,(.93+.10*cos(a*3)+.27*rib)*exposure)
       if(j&&l){const i=start+l;joinQuad(g,i-n-2,i-n-1,i,i-1)}
     }
   }
 }
 function bed(g,x,z,cross,color){
   const halfW=cross?.85:.54,halfD=cross?.54:.85
   const offset=g.p.length/3
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]])vertex(g,V(x+(2*u-1)*halfW,.009,z-(2*v-1)*halfD),yAxis,u,v,color,1)
   joinQuad(g,offset,offset+1,offset+2,offset+3)
   for(const d of [-1,1]){
     k.box(x+d*halfW,.019,z,.033,.037,halfD*2+.028,0x47413b)
     k.box(x,.019,z+d*halfD,halfW*2,.037,.033,0x49433e)
   }
 }
 // Wooster at Prince. The mature west-side zelkova spreads above
 // three storeys. Shorter upright eucommias recede down the block.
 // Keep IDs, diameters and root positions from the Parks inventory.
 const princeCorner=new Map([
   [2128471,[1.192,1.65,1.31,0xb2a94f]],
   [2128470,[1.164,1.266,1.217,0x90a75a]],
   [2128469,[1.071,1.063,1.121,0x829d55]],
   [1387274,[1.011,.786,1.04,0x899255]]
 ])
 function model(ch,t){
   const {x,z,id,dbh,genus,cross,sign}=t,random=k.rng(id)
   const base=V(x,.006,z),radius=.0127*Math.abs(dbh)
   const plane=genus==='Platanus',ginkgo=genus==='Ginkgo',pyramidal=genus==='Metasequoia'
   const fine=['Gleditsia','Styphnolobium','Gymnocladus','Metasequoia'].includes(genus)
   const leafClass=fine?2:ginkgo?1:plane||genus==='Acer'?3:0
   const pigment=pigments[genus]??1
   const c=new T.Color(plane?0xe0dbcf:ginkgo?0xd4beab:princeCorner.has(id)?0xc9b493:0xbab09e)
   const root=ch.wood
   bed(ch.soil,x,z,cross,new T.Color(0xc7b49c))
   const [extension,spanFactor,clear,tone]=princeCorner.get(id)||[1,1,1,0]
   const tall=(4.3+.47*dbh+.6*random())*extension,begin=(2.26+.27*random())*clear
   const spread=spanFactor*(.54+.151*dbh)*(fine?1.17:ginkgo?.88:pyramidal?.67:1)
   // Constrain outward shoots near the sandstone and shop glass without
   // moving the tree pit or cutting a square notch into the canopy.
   const axisKey=cross?'z':'x',toward=base[axisKey]
   function prune(p){
     const excess=(p[axisKey]-toward)*sign-1.476
     if(excess>0)p[axisKey]-=sign*excess*excess/(excess+.639)
     return p
   }
   const thick=radius*1.04
   for(let l=0;l<6;l++){
     const a=l*tau/6+random()*.35
     limb(root,[polar(base,a,0,.14),polar(base,a,thick*1.5,.026),polar(base,a,.43,-.006)],[thick*.42,thick*.31,.006],c,4)
   }
   if(dbh<0){
     const y=.14+random()*.05
     limb(root,[base,polar(base,0,0,y)],[thick*1.55,thick],c,10)
     k.rod(x,y-.016,z,x,y+.008,z,thick,0x855e39,12)
     return
   }
   const crown=new T.Color(plane?0x97af62:ginkgo?0xb2c954:fine?0x95b457:genus==='Tilia'?0x799345:genus==='Pyrus'?0x658047:0x86a658)
   if(tone)crown.set(tone)
   const maturity=Math.min(1,Math.max(0,(dbh-5)/9))
   const Q=polar(base,random()*tau,.071+.143*maturity,begin),drift=(random()-.5)*.61
   const section=t=>{
     const a=polar(Q,1.6,t*drift+.11*sin(t*9),t*(tall-begin))
     a.x+=.1*sin(15*t);return a
   }
   const trunk=[base,polar(base,.0,.009,.3),Q.clone().lerp(base,.45),Q],radii=[thick*1.58,thick*1.15,radius,.9*radius]
   for(let i=1;i<=7;i++){trunk.push(section(i/7));radii.push(radius*(.95-.9*i/7))}
   limb(root,trunk,radii,c,10)
   // Branches grow toward the road and run along the sidewalk. Shorten the
   // wall-facing tips, and lift the sprays above pedestrians at the base.
   const tiltHeight=.63+Math.min(dbh*.029,.43)
   function spray(p,d,l,repeat){
     const normal=p.clone().sub(base);normal.y=(p.y-begin)/(tall-begin)*1.4+.23
     normal.normalize()
     const shade=(.715+.419*random()+normal.y*.146)*(.748+.157*normal.y+.212*Math.min(1,p.distanceTo(Q)/spread))
     const roll=random()*tau
     for(let h=0;h<repeat;h++){
       const target=ch.crown,index=target.p.length/3
       const a=roll+h*2.35,angle=d+(random()-.5)*1.27
       const axis=V(cos(angle),random()*1.58-(ginkgo?.486:fine?.777:.603),sin(angle)).normalize()
       const right=V().crossVectors(axis,yAxis).normalize().applyAxisAngle(axis,a)
       const cellX=leafClass*.25,cellY=Math.floor(random()*4)*.25
       const q=(h?l*(.78+.25*random()):l)*(id===1387274?.72:id===2128471?1.119:1)
       const iColor=crown.clone().multiplyScalar(.89+.24*random())
       if(h===2&&(eco||id===1387274))continue
       const group=sin(p.x*1.17+p.y*.95+.35*p.z)+.65*cos(p.z*1.41+p.y*2.107)
       const tip=sin(a*3.49+.783*p.y)
       const warm=group*.45+.131*tip
       iColor.r*=1.+warm*.329;iColor.g*=1.+warm*.054;iColor.b*=1.-warm*.261
       if(tone&&group>.565)iColor.lerp(new T.Color(0xb57442),.507*(group-.565))
       const face=V().crossVectors(axis,right).normalize()
       const bucket=target.tiers[h]
       function bud(u,v,ridge){
         const offset=(u-.5)*q*(1.-.087*v)
         const pv=p.clone().addScaledVector(axis,v*q).addScaledVector(right,offset+.096*tip*v*q)
         pv.addScaledVector(face,ridge*q)
         pv.y-=q*v*v*(.085+.053*sin(p.x+roll))
         if(pv.y<2.32)pv.y=2.32-(2.32-pv.y)*.124
         const n=normal.clone().addScaledVector(right,offset*.987)
           .addScaledVector(axis,v*.625).addScaledVector(face,.862*ridge).normalize()
         // Three low U bits identify the surveyed genus's autumn colour.
         // The texture moves by less than 0.12 texel within its gutter.
         const leafU=(8*Math.floor((cellX+.001+u*.248)*65535/8)+pigment)/65535
         vertex(target,prune(pv),n,leafU,cellY+.001+v*.248,iColor,
           shade*(.63+.532*v+.104*tip*offset-.38*ridge))
       }
       if(!eco&&h===2){
         // Fold the closest sprays along their midrib. Each wing
         // remains attached to its bud as it curls down.
         bud(.5,0,0);bud(0,.031,.054)
         bud(0,1,.163+.081*tip);bud(.5,1,-.056)
         bud(1,1,.21-.078*tip);bud(1,.031,.039)
         for(let j=1;j<5;j++)bucket.push(index,index+j,index+j+1)
       }else{
         bud(0,0,-.061*tip);bud(1,0,.061*tip)
         bud(1,1,-.062+.137*tip);bud(0,1,.058-.076*tip)
         bucket.push(index,index+1,index+3,index+1,index+2,index+3)
       }
     }
   }
   const arms=Math.round(8+dbh*.43),offset=random()*tau
   for(let i=0;i<arms;i++){
     const a=offset+i*2.39996+.34*random(),t0=(i+.08*random())/arms
     const v=t0*7,ia=3+Math.floor(v)
     const foot=trunk[ia].clone().lerp(trunk[ia+1],v%1)
     const side=(cross?sin(a):cos(a))*sign
     const span=pyramidal?1-t0*.78:ginkgo?.79-.35*t0:Math.sqrt(1-t0)*(.88+.65*t0)
     const reach=Math.min(spread*span*(.83+random()*.34),side>.05?1.73/side:10)
     const rise=(tall-begin)*(1-t0)*(.17+random()*.31)
     const mid=prune(polar(foot,a+.36*(random()-.5),reach*.48,rise*.607))
     const tip=prune(polar(mid,a+random()*.79-.395,reach*.57,rise*.392))
     const rootR=thick*(.50-.32*t0)
     const bend=polar(foot,a+(random()-.5)*.61,reach*.206,rise*.351)
     bend.lerp(foot.clone().lerp(mid,.505),.406)
     limb(root,[foot,bend,mid,tip],[rootR,rootR*.81,rootR*.64,Math.min(.014,rootR*.47)],c,eco?4:6)
     const count=4+Math.ceil(dbh*.33)
     for(let j=0;j<count;j++){
       const q=j/count,s=j===0?bend.clone().lerp(mid,.61):mid.clone().lerp(tip,q)
       const dir=a+(j%2?-1:1)*(.72+random()*.72),D=(.29+.63*random())*tiltHeight
       const end=prune(polar(s,dir,D,(.73*random()-.19)*tiltHeight))
       end.y=Math.max(begin+.38,end.y)
       limb(root,[s,end],[.0138,.007],c,3)
       const width=tiltHeight*(.88+.21*random())
       spray(end,dir,width,3)
       if(j%2===0)spray(s,a,width,2)
     }
   }
   for(let j=0;j<6;j++)spray(section(.93+.09*random()),j*tau/6,tiltHeight,2)
 }
 function buildChunk(ch){
   const {wood:w,soil,crown}=ch
   const woodMesh=emit(w,wood,'SoHo • trunks and twigs')
   const soilMesh=emit(soil,mulch,'SoHo • tree beds')
   const levels=[]
   for(const indices of crown.tiers){
     for(let i=0;i<indices.length;i++)crown.i.push(indices[i])
     levels.push(crown.i.length)
   }
   const canopy=emit(crown,leaves,'SoHo • canopy')
   if(canopy){
     const bounds=canopy.geometry.boundingSphere
     lod.push({canopy,woodMesh,soilMesh,bounds,levels})
   }
 }
 function plant([id,lane,distance,dbh,genus]){
   const [cross,center]=corridors[lane[0]],sign=lane[1]==='-'?-1:1
   const margin=cross?(lane[0]==='R'?7.44:6.44):lane[0]==='B'?9.64:5.09
   const point=center+sign*margin
   let site=null
   const circle=Math.max(.105,.0127*Math.abs(dbh)*1.38)
   // These three serviceberries share the south curb by Prince and West
   // Broadway. The reconstructed corner extends farther east. Keep the
   // transverse pedestrian strip clear and retain the surveyed distances
   // below for inventory comparison and canopy chunk keys.
   const station=id===15200203?-137.45:id===15200201?-135.50:id===15200204?-133.49:distance
   // Preserve the longitudinal survey position where possible. Do not place
   // pits on ramps, in the road or underneath a bike rack or cabinet.
   outer:for(let j=0;j<=38;j++){
     const d=station+(j%2===0?-1:1)*Math.ceil(j/2)*.24
     if(cross?closest(d,streetX)<9.06||d< -139.92||d>149.92:streetZ.some(v=>Math.abs(d-v)<(v===10?11:10.36)))continue
     const x=cross?d:point,z=cross?point:d
     if(inventory.some(o=>Math.abs(o.x-x)<(cross?1.79:1.21)&&Math.abs(o.z-z)<(cross?1.21:1.79)))continue
     for(const [X,Z,R] of k.blocks){
       if(Math.abs(X-x)>(cross?.92:.63)+R||Math.abs(Z-z)>(cross?.63:.92)+R)continue
       continue outer
     }
     site={x,z,id,lane,genus,dbh,cross,sign,distance,offset:d-distance}
     break
   }
   if(!site)return null
   const {x,z}=site
   inventory.push(site)
   if(guarded.has(id))rail(site)
   else k.block(x,z,circle)
   const key=lane[0]+'-'+Math.floor(distance/35)
   let ch=chunks.get(key)
   if(!ch)chunks.set(key,ch={wood:buffer(),soil:buffer(),crown:{...buffer(),tiers:[[],[],[]]}})
   model(ch,site)
   return site
 }
 function commit(){
   for(const ch of chunks.values())buildChunk(ch)
   chunks.clear()
 }
 function update(time){
   if(!eco&&Number.isFinite(time))gust.value=time
   const eye=k.eye||k.camera?.position
   if(!eye)return
   for(const [o,limit] of small){
     const bounds=o.geometry.boundingSphere,center=o.material===shadow?o.position:bounds.center
     o.visible=Math.hypot(eye.x-center.x,eye.z-center.z)<limit*(eco?.5:1)+(bounds?.radius||1)
   }
   for(const row of lod){
     const {center,radius}=row.bounds
     const d=Math.hypot(eye.x-center.x,eye.z-center.z)-radius
     row.canopy.geometry.setDrawRange(0,row.levels[eco?(d<39?1:0):(d<48?2:d<117?1:0)])
     row.soilMesh.visible=d<(eco?58:105)
     row.woodMesh.visible=d<(eco?154:420)
     row.canopy.visible=d<(eco?154:420)
   }
 }
 const unavailable=[]
 for(const row of rows){
   yield
   if(!plant(row))unavailable.push(row[0])
 }
 for(const ch of chunks.values()){
   yield
   buildChunk(ch)
 }
 chunks.clear()
 yield
 k.animate(update)
 k.planting={inventory,unavailable,update,add(records){
   for(const row of records)if(!inventory.some(t=>t.id===row[0])&&!plant(row))unavailable.push(row[0])
   commit()
 }}
 // A few taller ornamental grasses just above the parapet on two lower
 // roofs. Troughs and plants on private property are illustrative.
 for(const n of [70,79]){
   const b=front(n)
   if(!b)continue
   const x=b.side*9.07,z=b.z+(n===70?.52:-.28)
   k.box(x,b.h+.38,z,.68,.70,3.3,rim)
   k.box(x,b.h+.729,z,.61,.02,3.22,earth)
   for(let i=-2;i<=2;i++){
     const p=V(x+.25*(r()-.5),b.h+.736,z+i*.59)
     grass(p,.24,1.08+r()*.52,112)
   }
   bake('Greene '+n+' · rooftop grasses')
 }
 // Individual fallen leaves, scattered by curb position. Keep the sparse
 // litter aligned with actual curb segments, never mid-intersection.
 const paper=colors([0xc7c4b7,0xc7bfa4,0x817555,0xd1c5b4])
 function windrow(cross,along,center,side,edge,nearTree=false){
   const road=r()<.62,amount=nearTree?11:1+Math.floor(r()*5)
   for(let j=0;j<amount;j++){
     const d=along+(r()-.5)*2.3,v=center+side*(road?edge-.11-.25*r():edge+.10+r()*(nearTree?1.26:.52))
     const x=cross?d:v,z=cross?v:d
     const p=V(x,road?-.137:.005,z)
     if(!nearTree&&r()<.067){
       const a=r()*tau,b=polar(p,a,.067,.004),c=polar(p,a+1.57,.038,.006)
       const d=polar(c,a,.069,.009),q=pick(paper)
       put(p,q,.84);put(c,q,1);put(b,q,1)
       put(b,q,.78);put(d,q,.84);put(c,q,.75)
     }else leaf(p,r()*tau,.032+.051*r(),.013+.019*r(),r()*.012,pick(dry),.64+.46*r())
   }
 }
 // Low ground cover in the same curbside batch as the windblown
 // leaves. A separate seed leaves the furniture and survey unchanged.
 function fillBed(t){
   const pick=k.rng(t.id^962081)
   const {x,z,cross}=t
   const point=(u,v)=>cross?V(x+u,.014,z+v):V(x+v,.014,z+u)
   const rosette=princeCorner.has(t.id)||pick()<.366
   if(rosette)for(let d of [-1,1]){
     const p=point(d*(.503+.137*pick()),.523*(pick()-.5))
     const size=.079+pick()*.085
     const count=7+Math.floor(pick()*6)
     for(let j=0;j<count;j++){
       const f=(j+1)/count,l=size*(.22+.69*f)
       leaf(p,2.39996*j+pick()*.291,l,.01+.018*pick(),size*(1.27-1.1*f),bay[j%bay.length],.751+pick()*.515)
     }
   }
   const n=4+Math.floor(11*pick())
   for(let j=0;j<n;j++){
     const u=(pick()<.5?1:-1)*(.163+.502*pick())
     const v=(pick()-.5)*.754
     const p=point(u,v)
     leaf(p,tau*pick(),.046+pick()*.05,.021+.015*pick(),pick()*.023,dry[j%dry.length],.737+.456*pick())
   }
 }
 for(const [name,[cross,center]] of Object.entries(corridors)){
   yield
   if(eco)continue
   const edge=cross?(name==='R'?6.7:5.7):name==='B'?8.9:4.35
   const stops=cross?streetX:streetZ
   for(let i=1;i<stops.length;i++){
     const a=stops[i-1]+(cross?(i===1?12.5:9):11.6),b=stops[i]-(cross?(i===stops.length-1?12.5:9):11.6)
     for(let j=a;j<b;j+=2+6*r())windrow(cross,j,center,r()<.5?-1:1,edge)
   }
   for(const t of inventory)if(t.lane[0]===name){
     windrow(cross,cross?t.x:t.z,center,t.sign,edge,true)
     fillBed(t)
   }
   bake(name+' · windblown leaves',false)
 }
}

;
// parts/props.js
;// DOT nfid-uabd and qt6m-xctn, DEP 5bgh-vtsn, DSNY 8znf-7b2c, DOT 592z-n7dk.
// Distances reconciled to the snapped street grid. See PLAN and research/props.md.
window.parts.props=function(k){
 const it=window.parts.props.steps(k)
 while(!it.next().done){}
}
window.parts.props.steps=function* props(k){
 const {T,box,rod,sphere,add,group,block}=k, P=Math.PI, h=P*.5
 const iron=k.mat(0x282c2b,.51,.37),raised=0x454846,zinc=k.mat(0x92928c,.45,.45)
 const silver=0xc3c4bf,tire=0x201f1e,black=0x0d1010,gold=0xd9962b
 const mat=(hex,intensity)=>new T.MeshStandardMaterial({color:hex,emissive:hex,emissiveIntensity:intensity})
 const poles=[[-75,'Wooster',1],[0,'Greene',-1],[75,'Mercer',1]]
 const streets=[[-315,'Prince',-1,5.7],[-154,'Spring',1,5.7],[10,'Broome',-1,6.7],[135,'Grand',1,5.7]]
 const shadeTrees=[[-80.09,[35.36,48.16,-35,-43.5,-51,-60,-68,-76,-86,-97,-105,-165,-173,-192,-285,-292,-300]],[-69.91,[-265,-259,-253,47,65]],[-5.09,[-295]],[69.91,[-175.4]]]
 const obstacles=[]
 for(const [x,places] of shadeTrees)for(const z of places)obstacles.push([x,z,.50])
 obstacles.push(...[[30.31,-147.56],[63.08,-160.44],[13,-321.44],[26,-321.44],[17.6,-308.56]].map(a=>[...a,.50]))
 const place=(x,z,r)=>{obstacles.push([x,z,r]);block(x,z,r)}
 function locate(x,z,r,across,limit,cap=4.8){
   // Nudge fixtures only along their own curb to clear trees, bike stands and other posts.
   for(let j=0;j<=Math.ceil(cap/.14);j++)for(let s of [1,-1]){
     const d=s*j*.14,X=x+(across?d:0),Z=z+(across?0:d)
     if(limit&&(across?X:Z)<limit[0]||limit&&(across?X:Z)>limit[1])continue
     if(obstacles.every(([a,b,v])=>(X-a)**2+(Z-b)**2>(r+v+.16)**2))return [X,Z]
   }
 }
 // Contact darkening below standing metalwork where penumbra filtering
 // would otherwise soften away the footing.
 const shade=new T.MeshBasicMaterial({map:k.tex(128,128,c=>{
   const g=c.createRadialGradient(64,64,1,64,64,64)
   g.addColorStop(0,'#18110cf8');g.addColorStop(.42,'#21181096')
   g.addColorStop(.62,'#20191236');g.addColorStop(1,'#20181200')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 shade.userData.noShadow=true
 function contact(a,d=a,x=0,z=0){
   add(new T.PlaneGeometry(a,d),shade,new T.Matrix4().makeRotationX(-h).setPosition(x,.005,z))
 }
 function revolve(data,m,n=16){
   let points=[];for(let i=0;i<data.length;i+=2)points.push(new T.Vector2(data[i],data[i+1]))
   add(new T.LatheGeometry(points,n),m)
 }
 function arc(x,y,z,r,a,b,width,m,steps=12,seg=6){
   let q;for(let i=0;i<=steps;i++){
     const t=a+(b-a)*i/steps,p=[x+r*Math.cos(t),y+r*Math.sin(t),z]
     if(q)rod(...q,...p,width,m,seg);q=p
   }
 }
 function ring(x,y,z,r,width,m,n=24,s=6,rx=0){
   add(new T.TorusGeometry(r,width,s,n),m,new T.Matrix4().makeRotationX(rx).setPosition(x,y,z))
 }
 // Street plates use a shared UV atlas; all typography and reflectors drawn locally.
 const labels={}
 const rand=k.rng(128)
 // Store each panel as a closure so glyphs, wear and the panel's RNG
 // can be completed in order over several frames. The canvas is private.
 let ctx
 const tex=k.tex(2048,1536,c=>{ctx=c})
 {
   const c=ctx,panels=[]
   const text=(s,x,y,w,size,col='#f3f0df',weight=700)=>{
     c.font=weight+' '+size+'px Arial';c.textAlign='center';c.fillStyle=col;c.fillText(s,x,y,w)
   }
   const panel=(...args)=>panels.push(args)
   function* drawPanel(name,x,y,w,t,color,fn){
     labels[name]=[x,y,w,t];c.save();c.translate(x,y)
     c.fillStyle=color;c.fillRect(0,0,w,t);fn()
     for(let i=0;i<w*t*.025;i++){
       if(i%1536===0)yield
       c.fillStyle=rand()<.5?'#33200f26':'#fffbef15'
       c.fillRect(rand()*w,rand()*t,rand()*2,rand()*3)
     }
     c.restore()
   }
   for(let [i,name] of ['Greene','Spring','Broome'].entries())
     panel(name,4,i*218+4,636,207,'#704331',()=>{
       if(window.CityBlades){
          c.save();c.scale(636/256,207/64)
          window.CityBlades.draw(c,name+' St','SoHo-Cast Iron');c.restore();return
       }
       c.strokeStyle='#f3f0df';c.lineWidth=4;c.strokeRect(6,6,624,195)
       text(name,263,131,477,139);text('St',562,111,92,96)
       text('SoHo – Cast Iron Historic District',318,183,589,38)
     })
   for(let i=0;i<2;i++)panel('one'+i,648,4+i*221,640,211,'#161716',()=>{
     c.strokeStyle='#eceade';c.lineWidth=5;c.strokeRect(5,5,630,201)
     c.save();if(i){c.translate(640,0);c.scale(-1,1)}
     c.beginPath();for(let a of [[24,48],[467,48],[467,16],[612,105],[467,195],[467,163],[24,163]])c.lineTo(...a)
     c.closePath();c.fillStyle='#f6f6ec';c.fill();c.restore()
     text('ONE WAY',i?375:265,143,402,104,'#151714',900)
   })
   panel('parking',1296,4,532,400,'#f8f4ee',()=>{
     const r='#ba1c25';c.strokeStyle=r;c.lineWidth=7;c.strokeRect(7,7,518,386)
     text('NO PARKING',266,99,482,92,r,900);text('MONDAY – FRIDAY',266,188,453,68,r,900)
     text('8AM – 6PM',266,277,426,92,r,900)
     c.fillStyle=r;c.fillRect(72,322,388,17)
     for(let side of [0,1]){c.save();if(side){c.translate(532,0);c.scale(-1,1)}
       c.beginPath();c.moveTo(26,330);c.lineTo(106,292);c.lineTo(106,369);c.fill();c.restore()}
     c.fillStyle='#7f7462';for(let y of [24,372]){c.beginPath();c.arc(266,y,7,0,2*P);c.fill()}
   })
   panel('box',1296,412,532,380,'#efefe6',()=>{
     c.strokeStyle='#262824';c.lineWidth=8;c.strokeRect(7,7,518,366)
     text("DON'T",266,87,360,83,'#121311',900)
     text("BLOCK",266,175,320,103,'#121311',900)
     text("THE BOX",266,263,450,96,'#121311',900)
     text("FINE + 2 POINTS",266,345,460,64,'#b02a22',900)
   })
   panel('trash',645,451,637,137,'#254d42',()=>{text('Keep New York City Clean',319,92,606,57)})
   for(let [i,name] of ['Prince','Grand','Mercer','Wooster'].entries())
     panel(name,4,661+i*218,636,207,'#704331',()=>{
       if(window.CityBlades){
          c.save();c.scale(636/256,207/64)
          window.CityBlades.draw(c,name+' St','SoHo-Cast Iron');c.restore();return
       }
       c.strokeStyle='#f3f0df';c.lineWidth=4;c.strokeRect(6,6,624,195)
       text(name,263,131,477,139);text('St',562,111,92,96)
       text('SoHo – Cast Iron Historic District',318,183,589,38)
     })
   for(const [i,l] of ['STOPPING','STANDING','PARKING'].entries())panel(l,661+i*454,1026,440,301,'#a41f29',()=>{
     c.strokeStyle='#f9efdd';c.lineWidth=5;c.strokeRect(7,7,426,287)
     text('NO '+l,220,99,406,76);text('ANYTIME',220,192,402,96)
     text('⇠──────⇢',220,265,357,74)
   })
   panel('truck',660,603,594,185,'#e8e8e1',()=>{
     c.fillStyle='#9f211e';c.fillRect(0,0,153,185);text('3',76,118,122,126)
     text('HOURS',76,164,140,42);text('COMMERCIAL VEHICLES',370,55,398,46,'#a22326')
     text('METERED PARKING',370,107,375,46,'#a22326');text('9AM–7PM  EXCEPT SUNDAY',370,161,412,34,'#242623')
   })
   panel('night',660,1337,550,182,'#b02628',()=>{
     text('NO STANDING',275,77,501,76);text('MIDNIGHT – 7AM',275,154,500,69)
   })
   panel('cycle',1220,1337,644,182,'#275348',()=>{
     text('Manhattan Bridge   →',322,119,582,68)
   })
   for(let i=0;i<6;i++)panel('tag'+i,700+i*184,804,175,206,['#edd657','#dcdace','#db7a76','#e7ddd5','#82a9b6','#e5dbcf'][i],()=>{
     text(['LOST','JAZZ','PRINT','NYC','SOHO','SALE'][i],88,61,162,64,'#1c2124',900)
     c.fillStyle='#282419';for(let j=0;j<8;j++)c.fillRect(12,80+j*11,114+rand()*36,5)
     text('•••   212   •••',88,191,140,19,'#182022')
   })
   for(const panel of panels)yield* drawPanel(...panel)
 }
 yield
 tex.anisotropy=12
 const print=new T.MeshStandardMaterial({map:tex,roughness:.48,metalness:.07,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 print.userData.noShadow=true
 function decal(name,x,y,z,w,d){
   const [u,v,a,b]=labels[name],g=new T.PlaneGeometry(w,d),uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(u+3+(a-6)*uv.getX(i))/2048,1-(v+3+(b-6)*(1-uv.getY(i)))/1536)
   add(g,print,new T.Matrix4().makeTranslation(x,y,z))
 }
 function sign(label,x,y,z,w,d,angle,two=false){
   group(x,y,z,angle,()=>{
     box(0,0,0,w+.008,d+.008,.018,zinc)
     decal(label,0,0,.010,w,d)
     if(two)group(0,0,0,P,()=>decal(label,0,0,.010,w,d))
     else for(let s of [-1,1])box(0,d*.31*s,-.025,w*.88,.028,.032,zinc)
   })
 }
 function stickers(d){
   for(let i=0;i<4;i++)group(0,.46+i*.26+.09*rand(),0,rand()*6.28,()=>decal('tag'+Math.floor(rand()*6),0,0,d+.002,.082,.105))
 }
 function lamp(x,z,angle){
   place(x,z,.235)
   group(x,0,z,angle+h,()=>{
     contact(1.055)
     revolve([.237,0,.237,.055,.2,.077,.2,.15,.17,.18,.161,.64,.174,.649,.174,.71,.128,.765,.113,.85,.115,.9,.087,.923,.062,4.89,.082,4.93,.08,4.99,.052,5.03,.052,5.25,0,5.31],iron,20)
     for(let i=0;i<12;i++)group(0,0,0,i*P/6,()=>rod(0,.18,.16,0,.633,.153,.016,raised,6))
     for(let y of [.08,.68,.9,4.94])ring(0,y,0,y<.9?.183:y<1?.112:.078,.013,raised,18,5,h)
     for(let i=0;i<6;i++)group(0,0,0,i*P/3,()=>rod(0,.96,.085,0,4.78,.06,.009,raised,5))
     arc(-.765,5.24,0,.765,0,P,.051,iron,19,10)
     arc(-.68,5.15,0,.529,-.11,P+.11,.023,iron,19)
     ring(-.295,5.26,0,.195,.024,iron,16)
     ring(-1.19,5.26,0,.10,.021,iron,14)
     rod(-1.54,5.12,0,0,5.01,0,.034,iron)
     rod(-1.53,5.27,0,-1.53,4.98,0,.055,iron)
     sphere(-.765,6.13,0,.07,.12,.07,iron)
     group(-1.53,0,0,0,()=>{
       revolve([.32,4.72,.32,4.76,.26,4.79,.18,4.9,.168,4.975,.192,4.98,.164,5.016,.077,5.05,.073,5.12,0,5.13],iron,20)
       revolve([0,4.354,.079,4.38,.146,4.43,.205,4.54,.224,4.65,.215,4.73],matteGlobe,18)
       k.night?.light(0,4.571,0,0xffd69c,.92,'globe')
       for(let i=0;i<4;i++)group(0,0,0,i*h,()=>{rod(0,4.37,.068,0,4.563,.222,.012,iron,5);rod(0,4.56,.222,0,4.74,.231,.012,iron,5)})
       ring(0,4.576,0,.225,.012,iron,20,6,h)
       sphere(0,4.34,0,.066,.08,.066,iron)
     })
     stickers(.095)
   })
 }
 const matteGlobe=mat(0xe0ded0,.19)
 k.night?.tint(matteGlobe,'lantern',1.24)
 // Reuse the borough's signal sheet, traffic clock and hardware animation.
 // Keep a standalone fallback for builds without the city module.
 // All 12 junctions share one 88-second cycle with the circulating vehicles.
 k.signalPhase??=t=>{const u=(t%88+88)%88;return u<38?'X':u<42?'x':u<44?'-':u<82?'Z':u<86?'z':'-'}
 const sharedHeads=k.shared?.signalHeads
 const leds=sharedHeads?null:k.tex(512,512,()=>{})
 const led=sharedHeads?.material||new T.MeshBasicMaterial({map:leds,color:new T.Color(2.6,2.6,2.6)})
 led.userData.noShadow=true
 let oldPhase,oldStep
 function setHeads(t){
   const next=k.signalPhase(t)
   const u=(t%88+88)%88,left=42-u%44
   const step=left>0&&left<=14?Math.ceil(2*left):left<=0&&left> -1?-1:0
   if(next===oldPhase&&step===oldStep)return
   oldPhase=next;oldStep=step
   const c=leds.image.getContext('2d')
   c.fillStyle='#080c0d';c.fillRect(0,0,512,512)
   for(const [j,axis] of ['X','Z'].entries()){
     const go=next===axis,slow=next===axis.toLowerCase()
     const y=128+256*j
     for(let i=0;i<3;i++){
       const x=40+i*82,on=i===(go?2:slow?1:0)
       c.fillStyle=(on?['#ed2008','#ff9d0a','#0affab']:['#29110f','#241e11','#0d1f1d'])[i]
       c.beginPath();c.arc(x,y,37,0,P*2);c.fill()
       if(on){
         c.fillStyle='#fffbf788'
         for(let a=-31;a<33;a+=5)for(let b=-31;b<33;b+=5)if(a*a+b*b<1100)c.fillRect(x+a,y+b,1.4,1.4)
       }
     }
     c.save();c.translate(256,256*j);c.scale(.75,.75)
     c.lineWidth=32;c.lineCap='round';c.lineJoin='round'
     c.fillStyle=c.strokeStyle=go&&!step?'#eefff2':'#fd4614'
     if(go&&!step){
       c.beginPath();c.arc(179,54,31,0,2*P);c.fill()
       for(let p of [[[84,181],[115,132],[178,104],[182,183],[141,240],[97,291]],[[180,176],[206,225],[242,288]],[[177,103],[223,142],[234,197]]]){
         c.beginPath();for(let q of p)c.lineTo(...q);c.stroke()
       }
     }else{
       const ticks=step>0&&(go||slow)||step===-1&&axis===(u<44?'X':'Z')
       if(ticks){
         c.font='bold 154px monospace'
         c.textAlign='center';c.fillText(String(Math.ceil(step/2)),245,222,159)
         c.translate(0,69);c.scale(.54,.58)
       }
       if(!ticks||step===-1||step%2===0){
         c.fillRect(91,140,184,117);c.fillRect(117,230,135,68)
         for(let [x,y] of [[108,77],[158,45],[209,56],[258,88],[47,142]]){
           c.beginPath();c.moveTo(x,y);c.lineTo(x===47?126:x,229);c.stroke()
         }
       }
     }
     c.restore()
   }
   leds.needsUpdate=true
 }
 if(!sharedHeads){setHeads(0);k.animate(setHeads)}
 function lens(axis,i,x,y,z){
   if(sharedHeads){
     for(let j=0;j<(i===3?2:1);j++){
       const g=i===3?new T.PlaneGeometry(.211,.4):new T.CircleGeometry(.13,14)
       const [u,v,w,h]=sharedHeads.slot(axis==='X'?0:1,i+j),uv=g.attributes.uv
       for(let n=0;n<uv.count;n++)uv.setXY(n,u+uv.getX(n)*w,v+uv.getY(n)*h)
       add(g,led,new T.Matrix4().makeTranslation(x+(i===3?(j-.5)*.211:0),y,z))
     }
     return
   }
   const ped=i===3,g=ped?new T.PlaneGeometry(.422,.403):new T.CircleGeometry(.13,14),uv=g.attributes.uv
   const X=ped?384:40+82*i,Y=axis==='X'?128:384,r=ped?125:38
   for(let n=0;n<uv.count;n++)uv.setXY(n,(X+(uv.getX(n)*2-1)*r)/512,1-(Y-(uv.getY(n)*2-1)*r)/512)
   add(g,led,new T.Matrix4().makeTranslation(x,y,z))
 }
 function traffic(axis,x,y,z,angle){
   group(x,y,z,angle,()=>{
     if(sharedHeads)k.night?.signal(k.parent,k.frame(),0,0,.34,axis==='X'?0:1)
     for(let s of [-1,1])rod(0,.55*s,-.26,0,.55*s,.016,.034,iron)
     box(0,0,0,.346,1.072,.244,gold)
     box(0,0,-.13,.204,.888,.026,gold)
     for(let i=0;i<3;i++){
       let pos=.339*(1-i)
       box(0,pos,.132,.343,.328,.052,gold)
       rod(0,pos,.154,0,pos,.175,.146,black,12)
       lens(axis,i,0,pos,.18)
       const visor=new T.CylinderGeometry(.157,.157,.212,10,1,true,0,P)
       visor.rotateX(h);visor.rotateZ(h)
       add(visor,iron,new T.Matrix4().makeTranslation(0,pos,.264))
     }
   })
 }
 function corner([cx,road,dz],[cz,cross,dx,r],side,row){
   // The southwest post is set back along Prince past the curb ramp.
   // Keep the lights, sign heads, contact and collision at the same point.
   const swPrince=road==='Wooster'&&cross==='Prince'&&side===-1&&row===1
   const x=swPrince?-82.62:cx+4.94*side,z=cz+row*(r+.71),angle=-side*h,across=row<0?0:P
   const a=(cross==='Grand'?road==='Greene':road==='Mercer')?1:-1
   const marked=side*row===a
   place(x,z,.20)
   group(x,0,z,0,()=>{
     contact(.847)
     revolve([.186,0,.186,.22,.164,.27,.113,.33,.105,4.36,.094,4.47,.061,4.54,0,4.57],zinc,10)
     for(let y of [.28,3.17,4.33])ring(0,y,0,y<.3?.152:.108,.012,raised,10,4,h)
     stickers(.107)
     if(marked){
       sign(road,-.138*side,4.207,0,.61,.229,angle,true)
       sign(cross,0,3.91,-.138*row,.61,.229,across,true)
       for(const y of [4.207,3.91])ring(0,y,0,.112,.014,raised,10,4,h)
     }
     sign(side*dz>0?'one0':'one1',-.139*side,3.535,0,.914,.305,angle)
     sign(-row*dx>0?'one0':'one1',0,3.193,-row*.14,.914,.305,across)
     if(cross==='Broome'&&(marked||cx===-75&&row===-1))sign('box',.148*side,2.605,0,1.067,.762,-angle)
     if(cross==='Grand'&&cx===-75&&side===-1&&row===1)sign('cycle',-.15,2.875,0,.824,.239,-angle)
     for(let a of [across,angle]){
       group(0,0,0,a,()=>{
         const b=row*side*.4
         for(let y of [2.246,2.678])rod(0,y,.052,b,y,.119,.035,zinc,5)
         box(b,2.46,.14,.481,.456,.21,gold)
         box(b,2.46,.257,.452,.428,.044,black)
         lens(a===angle?'X':'Z',3,b,2.46,.285)
         box(b,2.694,.31,.49,.023,.27,iron)
         for(let s of [-1,1])box(b+.227*s,2.47,.315,.014,.445,.175,iron)
       })
     }
     // Far-side repeaters, suspended on the traffic side of each post.
     if(row===dz){
       rod(-side*.075,3.07,0,-side*.855,3.07,0,.042,zinc)
       rod(-side*.85,3.07,0,-side*.85,4.17,0,.042,zinc)
       traffic('Z',-side*.85,3.62,-row*.23,across)
     }
     if(side===dx){
       rod(0,3.07,0,0,3.07,-.822*row,.04,zinc)
       rod(0,3.07,-.822*row,0,4.17,-.822*row,.04,zinc)
       traffic('X',-.23*side,3.62,-.822*row,angle)
     }
     if(row<0&&side===-1){
       box(-.34,1.42,0,.56,1.23,.59,zinc)
       box(-.34,2.05,0,.636,.059,.653,raised)
       for(let i=0;i<6;i++)box(-.34,1.83-i*.031,.297,.364,.013,.03,iron)
       decal('tag2',-.33,1.54,.299,.166,.19)
     }
   })
 }
 for(let street of streets)for(let pole of poles)for(let s of [-1,1])for(let row of [-1,1]){
   yield
   corner(pole,street,s,row)
 }
 function hydrant(x,z,dir,light){
   place(x,z,.21)
   group(x,0,z,dir+.085*rand(),()=>{
     contact(.924)
     revolve([.208,0,.214,.061,.167,.085,.16,.151,.185,.169,.184,.207,.15,.213,.137,.49,.145,.604,.183,.625,.183,.661,.137,.667],iron,18)
     revolve([.178,.663,.173,.729,.147,.796,.118,.838,.057,.856,0,.874],zinc,16)
     rod(0,.858,0,0,.917,0,.055,raised,5)
     for(let j=0;j<8;j++)group(0,0,0,P*j/4,()=>{
       rod(0,.646,.162,0,.68,.162,.0145,silver,6)
       rod(0,.65,.171,0,.817,.124,.013,raised,5)
       rod(0,.20,.164,0,.227,.164,.017,raised,6)
     })
     for(let s of [0,h,-h])group(0,0,0,s,()=>{
       rod(0,.422,.101,0,.422,.209,.084,iron,12)
       rod(0,.422,.208,0,.422,.243,.097,raised,12)
       rod(0,.422,.241,0,.422,.269,.068,iron,12)
       rod(0,.422,.265,0,.422,.302,.034,zinc,5)
       if(!light)for(let n=0;n<9;n++)ring(.052+.103*n/8,.364-.065*Math.sin(n*P/8),.23-.155*n/8,.014,.0036,raised,7,3,n%2?h:0)
     })
   })
 }
 // NYC DEP hydrants projected into the street frame. A few points near
 // intersections are assigned to one of the two curbs to avoid the crosswalk.
 for(const [cx,side,zs] of [
   [0,-1,[-285.4,-117.61,-59.9,-3.5]],[0,1,[-229,46.7,97]],
   [-75,-1,[-249.9,-188.9,-66.8,84,122]],[-75,1,[-303,-171.9,-142.5,-4.5,35.2]],
   [75,-1,[-262.8,-168.8,-71.7,-2,63.8,148.5]],[75,1,[-1.6,95.9]]
 ]){
   yield
   for(const z of zs){
     const q=locate(cx+4.9*side,z,.215,false)
     if(q)hydrant(...q,-h*side,cx!==0)
   }
 }
 for(const [ix,side,xs] of [[0,-1,[-67,9.1]],[0,1,[-52.8]],[1,-1,[9.4]],[1,1,[27.6,-18.7]],[2,-1,[-84.5]],[2,1,[-61.6]],[3,-1,[-44.3,9.3]],[3,1,[51]]]){
   yield
   for(let x of xs){
     const q=locate(x,streets[ix][0]+side*(streets[ix][3]+.55),.22,true)
     if(q)hydrant(...q,side>0?P:0,true)
   }
 }
 const binGreen=k.mat(0x27463b,.64,.26)
 function litterBasket(x,z,angle){
   place(x,z,.33)
   group(x,0,z,angle,()=>{
     contact(.994)
     for(let i=0;i<20;i++)group(0,0,0,i*P/10,()=>rod(0,.048,.211,0,.87,.331,.012,binGreen,5))
     for(let y of [.04,.205,.65,.827,.876])ring(0,y,0,.206+.142*y,.018,binGreen,20,5,h)
     rod(0,.041,0,0,.83,0,.207,black,18)
     revolve([.191,.03,.31,.775,.337,.847,.303,.887,.271,.815],tire,15)
     box(0,.758,.326,.468,.123,.031,binGreen)
     decal('trash',0,.758,.343,.463,.116)
     for(let i=0;i<7;i++)box(rand()*.26-.13,.817+.018*rand(),rand()*.25-.131,.14,.061,.087,[0xc8bbab,0x877263,0x4b4856][i%3],i,.35*i)
   })
 }
 // DSNY's point records are clustered around the corners. Adapt them
 // to the actual sidewalk in the walk and reserve a through line.
 function waste(x,z,kind,angle){
   place(x,z,.317)
   group(x,0,z,angle,()=>{
     contact(.984)
     const coat=kind===2?binGreen:iron
     revolve([.23,0,.29,.084,.29,.74,.315,.803,.309,.927,.267,.97,.214,.97,.203,.821],coat,15)
     rod(0,.802,0,0,.826,0,.22,black,13)
     ring(0,.747,0,.294,.011,kind===2?0x5387ab:zinc,15,4,h)
     ring(0,.932,0,.301,.012,raised,15,4,h)
     for(let n=0;n<15;n++)group(0,0,0,n*P*2/15,()=>{
       box(0,.392,.291,.012,.615,.014,kind===1?zinc:raised)
     })
     for(const a of [0,P])group(0,0,0,a,()=>{
       box(0,.657,.306,.337,.086,.034,iron)
       decal('trash',0,.657,.324,.332,.079)
       if(kind===2){
         box(0,.46,.298,.214,.235,.018,0x305478)
         ring(0,.463,.308,.071,.0075,0xe8e5d8,14,3)
         for(let b=0;b<3;b++){
           const r=b*P*2/3
           box(.03*Math.cos(r),.464+.03*Math.sin(r),.311,.012,.058,.008,0xe4e0db,0,0,r)
         }
       }
     })
     for(let i=0;i<4;i++)box(rand()*.22-.11,.831+rand()*.05,rand()*.16-.08,.09,.03,.068,[0xc9bda4,0xa9a29d,0xddd8ca][i%3],i,.26*i)
   })
 }
 // longitudinal street, cross-street, corner east/west, north/south, type
 for(let [i,j,s,d,type] of [
   [0,3,1,-1,0],[2,2,-1,1,2],[1,2,1,-1,1],[1,3,1,1,2],
   [1,1,-1,1,0],[1,2,-1,1,1],[0,2,1,1,1],[1,1,-1,-1,1],
   [1,1,1,-1,2],[1,2,-1,-1,3],[1,3,1,-1,2],[0,2,1,-1,2],
   [1,3,-1,1,2],[0,0,1,1,2],[1,2,1,1,2],[2,2,-1,-1,2],
   [0,0,1,-1,2],[1,3,-1,-1,1],[2,3,-1,-1,1],[0,1,1,1,2],
   [2,0,-1,-1,2],[1,0,1,-1,2],[1,0,-1,1,2],[1,0,1,1,2],
   [2,0,-1,1,2],[2,1,-1,1,1],[2,1,-1,-1,1]
 ]){
   yield
   let x=poles[i][0]+s*4.94,z=streets[j][0]+d*(streets[j][3]+5.58)
   const at=locate(x,z,.374,false,undefined,2.6)
   if(!at)continue
   if(type===0)litterBasket(...at,-s*h);else waste(...at,type,-s*h)
 }


 // Single hoop New York racks with mixed commuters locked between the rims.
 function cycle(x,z,body,rot,u){
   place(x,z,.206);for(let t of [-.61,.61])place(x+t*Math.cos(rot),z-t*Math.sin(rot),.148)
   group(x,0,z,rot,()=>{
     contact(.574,.366)
     if(u){
       for(let t of [-.37,.37]){rod(t,.016,0,t,.689,0,.035,zinc);box(t,.016,0,.132,.032,.207,zinc)}
       arc(0,.689,0,.37,0,P,.035,zinc,14,8)
     }else{
     ring(0,.445,0,.39,.031,zinc,28,8)
     box(0,.037,0,.272,.074,.158,raised)
     box(0,.425,0,.148,.148,.064,zinc)
     for(let i of [-1,1])rod(.105*i,.064,0,.105*i,.09,0,.019,silver,6)
     }
     group(0,0,.126,.051,()=>{
       for(let side of [-1,1]){
         const X=side*.526
         contact(.486,.167,X)
         ring(X,.34,0,.319,.021,tire,32,6)
         ring(X,.34,0,.291,.009,silver,28,5)
         for(let j=0;j<16;j++){const a=j*P/8;rod(X,.34,j%2?.022:-.022,X+.294*Math.cos(a),.34+.294*Math.sin(a),0,.0026,zinc,3)}
         rod(X,.34,-.067,X,.34,.067,.023,raised,8)
         for(let i of [-1,1])rod(X,.34,i*.056,side<0?-.245:.366,side<0?.783:.754,i*.013,.012,body,6)
       }
       rod(-.126,.29,0,.365,.74,0,.023,body)
       rod(-.249,.794,0,.322,.842,0,.018,body)
       rod(-.126,.29,0,-.252,.815,0,.02,body)
       for(let i of [-1,1])rod(-.526,.34,.058*i,-.125,.29,.028*i,.011,body,6)
       rod(-.247,.778,0,-.28,.934,0,.017,silver)
       sphere(-.294,.951,0,.123,.034,.078,black)
       rod(.368,.713,0,.312,.898,0,.02,body)
       rod(.332,.853,0,.302,1.01,0,.017,zinc)
       rod(.302,1.01,0,.412,1.02,0,.02,zinc)
       rod(.412,1.02,-.24,.412,1.02,.24,.014,silver)
       ring(-.126,.29,.042,.085,.009,iron,18,4)
       rod(-.126,.29,-.07,-.126,.29,.07,.023,raised)
       for(let i of [-1,1]){
         rod(.412,1.02,.143*i,.412,1.02,.264*i,.022,tire)
         rod(-.126,.29,.057*i,-.159*i-.126,.29+.044*i,.057*i,.011,zinc,6)
         box(-.159*i-.126,.29+.044*i,.104*i,.068,.019,.093,tire)
         rod(-.526,.34+.034*i,.063,-.128,.29+.085*i,.063,.005,iron,4)
       }
       ring(.096,.434,-.081,.11,.013,black,16,4,h)
       box(.183,.434,-.082,.045,.039,.144,gold)
     })
   })
 }
 // Original artist-placed bikes retained in the central walk as locked bikes.
 // Measured CityRacks at 97 Greene, 101 Wooster, 138/106 Spring.
 for(let [x,z,paint,rot,u] of [
   [-4.882,-213.3,0x744737,-h,true],[-79.91,-206.7,0x375154,h,false],
   [-52.4,-147.8,0x65524a,P,true],[56.1,-147.8,0x294d65,0,true],
   [4.936,-35.69,0x884733,h,false],[-4.88,-90.22,0x3b5156,-h,false],
   [-4.905,-92.34,0x292628,h,false],[4.863,-107.8,0x5a6955,h,false],
   [4.91,-180.7,0x325366,h,false],[-4.88,56.6,0x512a1e,-h,false],[4.91,85.2,0x544843,-h,false]
 ]){
   yield
   const q=locate(x,z,.93,Math.sin(rot)===0||rot===P)
   if(q)cycle(...q,paint,rot,u)
 }
 // DOT PS-15G etc. Distances in feet along each signed block face from
 // the source intersection in nfid-uabd. Negative entries mark LP supports.
 // Extra annotations represent other combinations of posted regulations.
 function signpost(x,z,angle,label,lp,seed,hero){
   if(lp&&hero)lamp(x,z,angle)
   else if(lp){
     place(x,z,.186)
     group(x,0,z,angle+h,()=>{
       contact(.803)
       revolve([.192,0,.192,.117,.15,.181,.149,.59,.174,.667,.117,.712,.078,.86,.06,5.28,.089,5.35,0,5.4],iron,10)
       arc(-.743,5.22,0,.75,0,P,.041,iron,11,6)
       rod(-1.496,5.38,0,-1.496,5.03,0,.05,iron)
       rod(-1.49,5.16,0,0,5.07,0,.037,iron)
       ring(-.432,5.388,0,.274,.023,iron,12,4)
       ring(-1.113,5.325,0,.156,.018,iron,11,4)
       group(-1.496,0,0,0,()=>{
         revolve([.325,4.8,.325,4.86,.186,4.97,.18,5.05,.078,5.089,.062,5.17],iron,11)
         revolve([0,4.404,.121,4.439,.212,4.59,.234,4.73,.225,4.81],matteGlobe,10)
         k.night?.light(0,4.63,0,0xffd69c,.92,'globe')
         rod(0,4.36,0,0,4.45,0,.055,iron,6)
       })
     })
   }else{
     place(x,z,.064)
     group(x,0,z,angle,()=>{
       contact(.31)
       const ht=label==='truck'?2.99:2.66
       box(0,ht/2,0,.057,ht,.04,raised)
       for(let s of [-1,1])box(s*.038,ht/2,.016,.022,ht,.011,iron)
       if(hero)for(let i=0;i<29;i++)box(0,.11+i*.072,.021,.013,.014,.003,black)
       decal('tag'+(seed%6),0,.98,.023,.049,.065)
     })
   }
   group(x,0,z,angle,()=>{
     const d=lp?.122:.064
     if(label==='truck'){
       sign(label,0,2.836,d,.574,.218,0)
       sign('night',0,2.599,d,.574,.218,0)
     }else sign(label,0,2.46,d,.51,.384,0)
   })
 }
 const posts=[
   // [north-south street id, origin z, direction, east, west]
   [1,-163,-1,[155,-261,472],[-112,180,-328,-422]],
   [1,0,-1,[23,-161,-263,436],[-111,235,-389]],
   [1,126,-1,[45,-101,-186,311],[20,156,-260]],
   [0,-306,1,[34,-254,448],[-112,215,320,-416]],
   [0,-145,1,[35,214,362],[-87,-242,-384]],
   [0,20,1,[-107,159,-360],[45,-264,334]],
   [2,-306,1,[50,200,254,-340,430],[20,-114,277,-417]],
   [2,-145,1,[70,212,354,464],[-76,-202,-331,-429]],
   [2,20,1,[30,-105,230,328],[25,127,-245,332]]
 ]
 for(let [street,base,dir,east,west] of posts){
   yield
   const cx=poles[street][0],range=base<-160?[-305,-164]:base<2?[-144,-1]:[21,125]
   for(let side of [-1,1])for(let ft of side<0?west:east){
     const z=base+dir*.3048*Math.abs(ft)
     const at=locate(cx+4.83*side,z,ft<0?.245:.12,false,range)
     if(!at)continue
     const rule=street===2&&ft===-417?'STANDING':street===0&&ft===-107?'PARKING':'parking'
     signpost(...at,-side*h,rule,ft<0,Math.abs(ft),street===1)
   }
 }
 // Cross-street curb signs at each half-block, with the short corner
 // posts offset away from signal masts. Truck signs combine loading rules.
 for(let [ix,base,north,south] of [
    [0,-4.35,[14,141,188],[31,-113]],[0,70.65,[-10,118,184],[22,199]],
    [1,-70.65,[10,210],[9,-213]],[1,4.35,[31,-209],[9,80,176]],
    [2,-4.35,[8,-212],[-9,162]],[2,70.65,[7,125,213],[8,213]],
    [3,-70.65,[35,-97,189],[103,196]],[3,4.35,[46,161],[90]]
 ]){
   yield
   const [cz,,dir,r]=streets[ix],range=base<0?[-67.59,-7.41]:[7.41,67.59]
   for(const side of [-1,1])for(const ft of side<0?north:south){
     const x=base+dir*Math.abs(ft)*.3048
     const at=locate(x,cz+side*(r+.48),ft<0?.28:.135,true,range)
     if(!at)continue
     const rule=ix===3?(side<0?'truck':base<0?'STANDING':'PARKING'):ix===0&&side<0?'STOPPING':'parking'
     signpost(...at,side<0?0:P,rule,ft<0,Math.abs(ft),false)
   }
 }
}

;
// parts/retail.js
;// Greene Street at eye level. Historic and recent tenancies are combined here.
// Entries run from left to right as seen from the street. In particular 72
// shows the earlier Patagonia tenancy, which relocated in early 2025.
// Reference addresses: Acadia Realty 69–73, L3 Capital 72–76, NYC CB2 470
// Broome sidewalk filing, and the shop directories of the individual brands.
window.parts.retail=function(k){
 const {T,box,rod,plane,mat,finish}=k
 const shops=k.shopWindows=new Map()
 const frames={
 // paint, piers, lettering, letters on glass or fascia or projecting canopy
  55:['#263930','limestone','#fff5d8','canopy',[4,2,'Francesco','cafe'],[3,1,'','art'],[3,1,'','art']],
  56:['#2f3031','limestone','#fffbeb','fascia',[4,1,'aflalo','fashion'],[3,1,'KINHOUSE','salon'],[3,1,'','art']],
  57:['#272524','redbrick','#fffdf3','glass',[3,1,'MOOSE KNUCKLES','sport'],[3,1,'LAFAYETTE 148','fashion'],[3,1,'','art']],
  58:['#203537','white','#fff7dc','fascia',[6,2,'WATCHES OF SWITZERLAND','watches']],
  62:['#d7d2c4','cream','#282121','fascia',[6,3,'Reformation','fashion']],
  65:['#3c403d','iron','#f7f3e9','glass',[3,1,'','fashion']],
  66:['#332a26','sandstone','#faf4e8','fascia',[3,1,'SILL 66','art']],
  67:['#282b28','charcoal','#ffffff','fascia',[3,1,'Norrøna','sport']],
  68:['#52433b','sandstone','#fffdf0','glass',[4,2,'INTERIOR DEFINE','home']],
  69:['#292726','limestone','#fffdf5','fascia',[5,2,'BURTON','sport']],
  70:['#252621','charcoal','#fcf9dc','fascia',[3,1,'STONE ISLAND','sport']],
  72:['#354037','cream','#fff7df','fascia',[4,1,'OFFICINE GÉNÉRALE','fashion'],[2,0,'','art'],[4,2,'patagonia','sport']],
  73:['#221f1b','cream','#fffffd','fascia',[5,2,'AMIRI','fashion']],
  75:['#d8d2c4','limestone','#272620','canopy',[3,1,'ANINE BING','fashion']],
  77:['#32312d','iron','#fffaef','glass',[3,1,'ami','fashion']],
  78:['#b8b1a0','limestone','#222723','fascia',[3,1,'','home']],
  79:['#5e4330','limestone','#fff8f1','fascia',[3,1,'LOEWE','fashion']],
  80:['#1e1e1f','white','#fafafa','fascia',[6,3,'SAINT LAURENT','fashion']],
  81:['#24201e','iron','#fffbf3','canopy',[3,1,'GUIZIO','fashion']],
  83:['#162d45','limestone','#fffced','fascia',[6,2,'LONGINES','watches']],
  84:['#2b3031','redbrick','#f3f3ee','glass',[5,2,'BIRKENSTOCK','shoes']]
 }
 const brass=mat(0xc89a5a,.3,.71),nickel=mat(0xc5c5bf,.23,.73),joint=mat(0x141619),bronze=mat(0x52412f,.38,.45)
 const glass=finish('shopglass'),stone=finish('concrete'),iron=finish('iron')
 const fonts={Francesco:'italic 600 96px Georgia',LOEWE:'normal 96px Georgia','patagonia':'900 94px Georgia',Reformation:'normal 100px Georgia',ami:'bold 102px Arial','OFFICINE GÉNÉRALE':'bold 84px Georgia',aflalo:'normal 94px Georgia',LONGINES:'bold 85px Georgia'}
 const entries=Object.keys(frames).flatMap(num=>frames[num].slice(4).filter(v=>v[2]).map(v=>[v[2],frames[num][3]==='glass'?'#fff':frames[num][2]]))
 const ids=[...Object.keys(frames).map(Number),59,61,76],uv=new Map()
 // A single alpha atlas is shared by fascia letters, door plaques, window
 // vinyl and printed hours. Height and width are kept proportional on site.
 let c
 const atlas=k.tex(2048,2048,ctx=>{c=ctx})
 c.textAlign='center';c.textBaseline='middle'
 function label([title,color],i){
     const x=i%2*1024,y=Math.floor(i/2)*128
     c.font=fonts[title]||'600 89px Arial'
     c.fillStyle=color
     c.letterSpacing=title===title.toUpperCase()?'8px':'0px'
     let w=Math.ceil(c.measureText(title).width+25),size=Math.min(w,980)
     c.fillText(title,x+512,y+67,size)
     uv.set(title,[x+512-size/2,y+3,size,122,w/122])
 }
 function addresses(){
   c.letterSpacing='0px'
   ids.forEach((num,i)=>{
     const x=(i%12)*168,y=1420+Math.floor(i/12)*162
     c.font='bold 96px Georgia';c.fillStyle='#ffebbf'
     c.fillText(String(num),x+84,y+80)
     uv.set(num,[x+6,y+16,156,128,1.22])
   })
   c.font='600 40px Arial';c.letterSpacing='5px';c.fillStyle='#f7f4e8'
   c.fillText('OPEN DAILY',360,1790)
   c.font='32px Arial';c.letterSpacing='3px'
   c.fillText('MON — SAT    11 AM   –   7 PM',360,1860)
   c.fillText('SUNDAY    12 PM   –   6 PM',360,1915)
   c.fillRect(122,1824,476,2)
   uv.set('hours',[80,1750,560,210,2.67])
   // Six original pieces of shop stationery fit under the door numbers.
   // Keep paint inside the gutters so the next sheet cannot bleed into it.
   const print=(i,name,paper,fg,draw)=>{
     const x=676+226*i,y=1754
     c.save();c.translate(x,y)
     c.fillStyle=paper;c.fillRect(0,0,218,286)
     c.beginPath();c.rect(0,0,218,286);c.clip()
     c.fillStyle=c.strokeStyle=fg;c.letterSpacing='1px'
     draw((label,Y,size=26,font='Arial')=>{
       c.font='700 '+size+'px '+font;c.fillText(label,109,Y,194)
     })
     c.restore()
     uv.set(name,[x+4,y+4,210,278,210/278])
   }
   print(0,'boards','#1d2528','#fafaf1',title=>{
     title('BURTON',75,48)
     title('N E W   Y O R K',110,14)
     for(let j=0;j<9;j++){
       c.beginPath();c.moveTo(-1,217+j*11)
       for(let i=0;i<=6;i++)c.lineTo(40*i,183+Math.sin(i*1.4+j*.036)*24-j*i*.54+j*14)
       c.lineWidth=j===0?6:2;c.stroke()
     }
   })
   print(1,'field','#393e30','#faf2d4',title=>{
     c.lineWidth=3;c.strokeRect(19,18,180,250)
     title('STONE',103,50);title('ISLAND',150,45)
     c.fillRect(44,192,130,3)
     title('7 0   G R E E N E',224,13)
   })
   print(2,'loft','#a75839','#fff7e3',title=>{
     title('INTERIOR',113,33,'Georgia')
     title('DEFINE',148,33,'Georgia')
     title('S O H O',230,18)
   })
   print(3,'service','#aa2820','#fffcef',title=>{
     title('F.D.N.Y.',48,32);title('AUTO',113,38)
     title('SPKR',155,39);title('CONNECTION',218,20)
     c.lineWidth=4;c.strokeRect(15,15,188,256)
   })
   print(4,'fitting','#ebe5ce','#192630',title=>{
     title('BOOT',49,42);title('FITTING',91,42)
     c.fillRect(31,122,156,5)
     title('TUNE SHOP',167,21)
     title('WAX  /  REPAIR',202,21)
     title('LOWER LEVEL',252,15)
   })
   print(5,'sample','#d8c6a1','#302522',title=>{
     title('Design',64,42,'Georgia');title('Studio',108,40,'Georgia')
     c.fillRect(32,146,154,3)
     title('FABRIC SWATCHES',202,17)
     title('AVAILABLE INSIDE',228,16)
   })
 }
 if(k.phases)k.phases(...entries.map((entry,i)=>()=>label(entry,i)),addresses)
 else {entries.forEach(label);addresses()}
 atlas.anisotropy=8
 const ink=new T.MeshStandardMaterial({map:atlas,roughness:.56,alphaTest:.30,emissiveMap:atlas,emissive:0x686868})
 ink.userData.noShadow=true
 k.night?.tint(ink,'sign',.88)
 function lettering(title,x,y,z,height,limit,ry=0){
   let [u,v,w,h,ratio]=uv.get(title)
   let p=new T.PlaneGeometry(Math.min(limit,ratio*height),height)
   let coords=p.attributes.uv
   for(let i=0;i<coords.count;i++)coords.setXY(i,(u+coords.getX(i)*w)/2048,1-(v+(1-coords.getY(i))*h)/2048)
   p.rotateY(ry);p.translate(x,y,z); k.add(p,ink)
 }
 function portico(w){
   for(const f of [-.10,-.018,.018,.10]){
     const x=w*f,m=finish('cream')
     box(x,.36,.83,.485,.72,.49,m)
     box(x,4.43,.83,.52,.44,.52,m)
     rod(x,.72,.83,x,4.25,.83,.17,m,16)
     for(const [y,r,h] of [[.08,.29,.09],[.65,.245,.07],[.76,.237,.09],[.86,.202,.07],[3.92,.19,.04],[4,.21,.07],[4.12,.226,.18],[4.23,.259,.06]]){
       rod(x,y-h/2,.83,x,y+h/2,.83,r,m,12)
     }
   }
   box(0,4.48,.5,w*.2+.65,.34,1.32,finish('cream'))
   box(0,4.29,.49,w*.2+.72,.055,1.38,finish('cream'))
   box(0,.05,.4,w*.2+.62,.1,1.56,stone)
   box(0,.028,1.25,w*.2+.71,.056,.23,stone)
   for(const x of [-w*.10,-w*.018,w*.018,w*.10])k.block(7.7-.83,k.buildings.find(b=>b.num===72).z+x,.245)
 }
 function awning(cx,w,title,num,tint){
   const sail=mat(num===55?0x284238:num===75?0xe1dccc:0x242020,.91)
   // Side rods meet the leading spar directly below the fabric.
   box(cx,3.61,.67,w,.048,1.48,sail,0,.435)
   box(cx,3.145,1.332,w,.32,.043,sail)
   box(cx,2.99,1.33,w,.02,.05,tint)
   for(const s of [-1,1]){
     const x=cx+s*(w/2-.055)
     rod(x,3.84,.013,x,3.259,1.31,.025,iron)
     rod(x,3.20,.013,x,3.259,1.31,.024,iron)
     rod(x,3.14,.1,x,3.085,1.26,.012,iron)
   }
   if(title)lettering(title,cx,3.14,1.358,.225,w*.7)
 }
 // The cloth has a taut header, free lower corners and separately readable
 // faces. The hem drops towards the free end of the cantilever.
 function flag(x,y,width,id,offset){
   const l=.293+offset,h=width*1.32,r=l+width
   box(x,y,.189,.112,.326,.087,iron)
   rod(x,y,.219,x,y,r+.109,.022,iron,10)
   rod(x,y+.147,.226,x,y,.591,.012,nickel,5)
   rod(x,y,r+.077,x,y,r+.127,.038,brass,8)
   for(const z of [l+.048,r-.048])rod(x,y,z,x,y-.103,z,.011,iron,5)
   const [a,b,w,t]=uv.get(id)
   for(const side of [-1,1]){
     const positions=[],tex=[],indices=[]
     const columns=k.eco?5:9,rows=k.eco?3:5
     for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
       const u=i/columns,v=j/rows
       const swing=v*Math.sin(u*9.3+v*.72)
       positions.push(x+side*.0016+.062*swing,y-.068-h*v-u*.037*v,l+u*width-.022*swing*v)
       tex.push((a+w*(side>0?1-u:u))/2048,1-(b+t*v)/2048)
       if(!i||!j)continue
       const p=positions.length/3-1,q=p-columns-1
       if(side>0)indices.push(q-1,q,p,q-1,p,p-1)
       else indices.push(q-1,p,q,q-1,p-1,p)
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
     g.setIndex(indices);g.computeVertexNormals();k.add(g,ink)
   }
 }
 function service(x){
   const y=.714
   // Flush Siamese connection, back plate, retaining chains and twin caps.
   box(x,y,.139,.211,.293,.089,iron)
   rod(x,y,.161,x,y,.264,.092,bronze,10)
   for(const s of [-1,1]){
     rod(x,y,.233,x+.084*s,y,.295,.064,brass,8)
     rod(x+.084*s,y,.284,x+.103*s,y,.34,.066,0x9e3828,8)
     rod(x+.103*s,y,.339,x+.109*s,y,.358,.053,0xc34931,8)
     box(x+.109*s,y,.361,.046,.037,.034,bronze)
     if(!k.eco){
       rod(x+.093*s,y-.045,.322,x+.06*s,y-.17,.254,.005,nickel,4)
       rod(x+.06*s,y-.17,.254,x+.046*s,y-.026,.21,.005,nickel,4)
     }
   }
   box(x,1.109,.158,.174,.22,.026,joint)
   lettering('service',x,1.109,.175,.206,.169)
   const at=new T.Vector3(x,0,.231).applyMatrix4(k.frame())
   k.block(at.x,at.z,.177)
 }
 function front(b){
  const num=b.num
  if(!frames[num])return
  const [paint,pier,letter,style,...spans]=frames[num]
  const bays=[],count=spans.reduce((sum,a)=>sum+a[0],0),step=b.w/count
  const metal=mat(paint,.48,.17),ribs=finish(pier),pull=[55,58,62,72,77,79,83].includes(num)?brass:nickel
  const king=num===72,windowShop=style==='glass',solid=pier.includes('brick')
  k.front(b,()=>{
   if(num===70)flag(step*.5,3.917,.777,'field',.058)
   if(num===69)flag(-step*.5,3.921,.872,'boards',.033)
   if(num===68)flag(.5*b.w-.278,3.963,.662,'loft',.032)
   box(0,4.255,-.176,b.w,.55,.66,metal)
   box(0,4.58,-.108,b.w,.15,.79,ribs)
   box(0,4.517,.22,b.w,.048,.27,ribs)
   box(0,4.466,.16,b.w,.034,.12,metal)
   box(0,4.027,.143,b.w,.068,.145,metal)
   box(0,3.976,.14,b.w,.029,.121,joint)
   // Recessed joints on the shop-bay lines below the cast-iron entablature.
   const split=new Set([0,count])
   let off=0
   for(let [n,door,brand,type] of spans){
    let cx=-b.w/2+(off+n*.5)*step,width=n*step
    const lamps=Math.max(1,Math.round(width/5.27))
    for(let j=0;j<lamps;j++){
      const tint=type==='sport'?0xffeac6:type==='art'?0xffe3b2:0xffce91
      k.night?.light(cx+((j+.5)/lamps-.5)*width,2.54,style==='canopy'?.941:.594,tint,.976,'store')
    }
    split.add(off)
    if(brand&&style==='fascia'){
      lettering(brand,cx,4.254,.161,num===72?.348:num===80?.292:.314,width*.69)
    }
    // Swan necks and flared shades over selected surviving iron fronts.
    if(brand&&[55,66,67,72,77].includes(num))for(const sign of [-1,1]){
      const x=cx+sign*(width/2-.67)
      rod(x,4.418,.153,x,4.418,.245,.066,metal)
      rod(x,4.418,.19,x,4.53,.402,.018,iron)
      rod(x,4.53,.402,x,4.53,.519,.018,iron)
      rod(x,4.53,.519,x,4.406,.603,.018,iron)
      const shade=new T.CylinderGeometry(.045,.141,.134,12)
      shade.translate(x,4.37,.603);k.add(shade,metal)
      rod(x,4.302,.603,x,4.29,.603,.142,iron,12)
      rod(x,4.291,.603,x,4.281,.603,.106,0xc7b897,12)
    }
    if(brand&&style==='canopy')awning(cx,width-.43,brand,num,pull)
    if(brand&&[55,58,67,72,77,81].includes(num)&&!(king&&off===0)){
      const sx=cx+width*.50-.32
      rod(sx,3.84,.10,sx,3.84,1.08,.022,bronze)
      rod(sx,4.21,.15,sx,3.84,.74,.016,bronze)
      for(const z of [.43,.90])rod(sx,3.65,z,sx,3.84,z,.011,bronze)
      box(sx,3.44,.665,.065,.46,.77,metal)
      for(const side of [-1,1])lettering(brand,sx+side*.036,3.44,.665,.116,.67,side*Math.PI*.5)
    }
    for(let i=0;i<n;i++){
     const j=off+i,x=-b.w/2+(j+.5)*step,entry=i===door||(king&&off===4)
     const W=step-.22
     bays.push({x,w:W,door:entry,brand,type})
     // Transom band, including paired panes over historic openings.
     plane(x,3.61,-.049,W,.78,glass)
     box(x,3.226,-.016,W,.099,.16,metal)
     box(x,3.177,.036,W,.032,.093,metal)
     if(!(entry&&windowShop&&brand)){
       if(![62,73,79,80].includes(num))box(x,3.609,-.01,.035,.739,.092,metal)
       if([55,58,72,77].includes(num))for(const f of [-.25,.25])box(x+f*W,3.609,-.011,.029,.739,.081,metal)
     }
     for(let sign of [-1,1]){
       const u=x+sign*(W/2-.023)
       box(u,1.999,-.048,.055,4,.16,metal)
       box(u-sign*.031,1.67,-.046,.018,2.99,.039,joint)
     }
     if(!entry){
       const base=([55,66,72,78].includes(num)?.403:.226)
       plane(x,(3.2+base)*.5,-.043,W-.044,3.2-base,glass)
       box(x,base*.5,-.214,W,base,.616,metal)
       box(x,base-.019,.04,W,.046,.203,metal)
       box(x,.06,.101,W,.12,.049,joint)
       if(base>.33){
         box(x,.206,.1,W-.18,.17,.023,joint)
         box(x,.206,.119,W-.23,.135,.023,metal)
       }
       if(brand&&windowShop&&i===(door?0:n-1))lettering(brand,x,2.454,-.031,.255,W*.79)
       if((num===69&&i===1)||(num===68&&i===3)){
         const u=x+(num===68?-.272:.268)*W
         box(u,1.317,-.128,.356,.472,.034,bronze)
         lettering(num===68?'sample':'fitting',u,1.317,-.106,.447,.339)
         for(const s of [-1,1])rod(u+.124*s,1.55,-.132,u+.124*s,3.165,-.082,.0037,iron,4)
       }
       continue
     }
     const leaf=Math.min(.99,(W-.098)/2)
     if(num===66){
       // A pair of iron-framed glass leaves held open into the room.
       const rw=.912;
       bays[bays.length-1].openWidth=1.72;
       box(x,.009,-.075,W,.018,.67,stone);
       box(x,.021,-.274,1.767,.008,.097,brass);
       box(x,3.131,-.207,W,.055,.374,metal);
       plane(x,2.90,-.31,W-.042,.439,glass);
       box(x,2.691,-.249,W,.09,.217,metal);
       box(x,2.896,-.278,.394,.277,.056,metal);
       lettering(66,x,2.894,-.243,.245,.349);
       for(const s of [-1,1]){
         box(x+s*rw,1.58,-.179,.099,3.16,.37,metal);
         box(x+s*(rw-.041),1.33,-.286,.02,2.641,.037,brass);
         for(const y of [.28,1.34,2.45])rod(x+s*rw,y-.074,-.376,x+s*rw,y+.074,-.376,.023,bronze,10);
         k.group(x+s*rw,0,-.379,-s*Math.PI/2,()=>{
           const center=-s*.445;
           for(const z of [0,Math.PI])plane(center,1.395,0,.767,2.323,glass,z);
           for(const edge of [.042,.849])box(-s*edge,1.345,0,.078,2.586,.068,metal);
           box(center,.158,0,.818,.218,.062,metal);
           box(center,2.572,0,.844,.13,.067,metal);
           for(const j of [-1,1]){
             box(center,.158,.035*j,.76,.146,.008,bronze);
             const u=-s*.802;
             rod(u,.841,j*.108,u,1.558,j*.108,.016,brass,12);
             for(const y of [.902,1.5])rod(u,y,0,u,y,.108*j,.012,brass);
           }
         });
       }
       continue
     }
     box(x,.056,-.07,W,.112,.788,stone)
     box(x,.115,-.25,leaf*2,.013,.195,nickel)
     box(x,.12,.066,leaf*1.89,.013,.394,joint)
     box(x,3.131,-.207,W,.055,.374,metal)
     plane(x,2.90,-.31,W-.042,.439,glass)
     box(x,2.691,-.249,W,.09,.217,metal)
     for(let s of [-1,1]){
       const u=x+s*(W/2-.066)
       box(u,1.608,-.185,.05,3.177,.36,metal)
       const delta=W/2-leaf
       if(delta>.12)plane(x+s*(leaf+delta/2),1.378,-.318,delta,2.56,glass)
       const edge=x+s*(leaf-.036)
       box(edge,1.392,-.291,.073,2.58,.11,metal)
       box(x+s*.036,1.392,-.291,.068,2.58,.11,metal)
       plane(x+s*leaf*.5,1.412,-.317,leaf-.07,2.427,glass)
       box(x+s*leaf*.5,.205,-.291,leaf,.193,.113,metal)
       box(x+s*leaf*.5,.178,-.226,leaf-.061,.091,.017,pull)
       box(x+s*leaf*.5,2.606,-.291,leaf,.094,.108,metal)
       const handle=x+s*.101
       rod(handle,.808,-.160,handle,1.574,-.160,.019,pull)
       for(let y of [.878,1.507])rod(x+s*.043,y,-.245,handle,y,-.16,.016,pull)
     }
     box(x,2.896,-.278,.394,.277,.056,metal)
     lettering(king&&x<0?76:num===57?57+2*(off/3):num,x,2.894,-.243,.245,.349)
     lettering('hours',x+leaf*.50,1.625,-.298,.144,leaf*.71)
     box(x+W*.5-.069,1.35,.029,.095,.235,.052,bronze)
     box(x+W*.5-.069,1.378,.057,.078,.121,.01,joint)
     rod(x+W*.5-.069,1.278,.055,x+W*.5-.069,1.278,.071,.022,brass)
     if(brand&&windowShop)lettering(brand,x,3.603,-.021,.238,W*.88)
    }
    off+=n
   }
   for(let j=0;j<=count;j++){
     const edge=j===0||j===count,f=edge||split.has(j)
     const w=edge?.239:f||solid?.374:.22
     const x=-b.w*.5+j*step+(j===0?w*.5:j===count?-w*.5:0)
     const m=solid||f||king?ribs:metal
     const deep=solid||f?.146:.091
     const half=edge?.003:.038
     box(x,2,-.113,w,4,.38,m)
     box(x,2.01,.061,w*.78,3.8,deep,m)
     box(x,2.14,.06+deep*.50,w*.43,3.207,.031,m)
     box(x,.226,-.041,w+half,.452,.46,m)
     box(x,.085,-.03,w+half*2,.17,.52,stone)
     box(x,.456,.117,w+half*2,.066,.212,m)
     box(x,3.861,.073,w+half,.217,.31,m)
     box(x,3.755,.069,w+half*2,.051,.356,m)
     if(!solid)box(x,3.939,.121,w+half*3,.079,.274,m)
     if(j===1&&[57,65,68,70,73,78,83].includes(num)||j===3&&[62,69].includes(num))service(x)
   }
   if(king)portico(b.w)
  })
  shops.set(num,{type:spans[0][3],bays,glassBottom:.3})
 }
 for(const b of k.buildings){
   if(k.phases)k.phases(()=>front(b))
   else front(b)
 }
}


;
// parts/southGreene.js
;// South Greene, Grand to Broome. 1973 LPC designation report pp. 57–61,
// 84–87 and 94–96. Survey and interpretation notes in research/king.md.
;(()=>{
const moduleCache=new WeakMap(),sides=[-1,1],radians=Math.PI
// Upper story count, Greene bays, surface, primary finish, sash,
// typical opening ratio, sill height, top recess and main cornice height.
const profile={
  33:[4,8,'stone','limestone',0x3a3834,.66,.56,.52,.75],
  37:[5,5,'berger','green',0x272e29,.82,.24,.41,.47],
  41:[5,5,'berger','green',0x272e29,.82,.24,.41,.47],
  45:[5,3,'slade','white',0xaca99b,.84,.27,.42,.82],
  47:[5,6,'tile','redbrick',0x2d2926,.59,.65,.49,.88],
  51:[5,4,'tile','sootbrick',0x373634,.58,.69,.53,.66],
  53:[5,4,'arc','pale',0x473e38,.61,.53,.56,.68],
  55:[5,5,'gunther','white',0x575b59,.81,.26,.41,.88],
  38:[4,11,'thomas','limestone',0x423d37,.73,.44,.48,.79],
  42:[4,6,'appleton','sandstone',0x484039,.68,.35,.49,.82],
  46:[4,6,'howard','pink',0x292829,.575,.48,.6,1.14],
  52:[2,3,'arch','redbrick',0x2e2b25,.68,.38,.59,.41],
  54:[5,9,'tile','redbrick',0x27211d,.50,.66,.585,.79]
}
// Auxiliary faces in the brick returns of Green Street shops.
const returns={33:[12,'stone','limestone'],38:[9,'thomas','limestone'],54:[6,'townsend','white'],55:[10,'gunther','white']}
function cache(k){
 if(moduleCache.has(k))return moduleCache.get(k)
 const paints={},letters=new Map(),T=k.T
 // Preserve the triplanar cast iron wear and brick bond of the shared materials.
 function finish(name){
   if(paints[name])return paints[name]
   const paint={green:['iron',0x3d554b],pink:['redbrick',0xa35e62],pale:['buffbrick',0xd7c5a9]}[name]
   if(!paint)return k.finish(name)
   const src=k.finish(paint[0]),mat=src.clone()
   mat.onBeforeCompile=src.onBeforeCompile;mat.customProgramCacheKey=src.customProgramCacheKey
   mat.color.set(paint[1]);mat.name='Greene | '+name
   return paints[name]=mat
 }
 function sign(text,light=false){
   if(letters.has(text))return letters.get(text)
   const map=k.tex(512,96,(c,w,h)=>{
      c.clearRect(0,0,w,h);c.fillStyle=light?'#fff4e3':'#423b35'
      c.font=(text==='1860'?'bold 85px Georgia':text==='GUNTHER BUILDING'?'bold 63px Georgia':'bold 58px Arial')
      c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h*.52,w*.94)
   })
   const m=new T.MeshStandardMaterial({map,alphaTest:.35,roughness:.63})
   m.userData.noShadow=true;letters.set(text,m);return m
 }
 // Thin mouldings, stone returns and sash strips sit against a wall. Their
 // reverse faces are never visible. Trim unreferenced vertices as well as
 // indices before feeding the static batcher.
 const stripGeo=new T.BoxGeometry()
 for(const attr of Object.keys(stripGeo.attributes)){
   const a=stripGeo.attributes[attr]
   stripGeo.setAttribute(attr,new T.BufferAttribute(a.array.slice(0,20*a.itemSize),a.itemSize))
 }
 stripGeo.setIndex(Array.from(stripGeo.index.array.slice(0,30)))
 stripGeo.clearGroups()
 const ret={finish,sign,stripGeo,scale:new T.Matrix4()}
 moduleCache.set(k,ret)
 return ret
}
window.parts.southGreene=function(k,b){
 const num=b.num,spec=profile[num]
 if(!spec)return
 if(num===55){b.cutCorner=2.1;b.returnWidth=30.7}
 if(num===45||num===53){b.streetH=Math.min(b.h,num===45?26.6:26.1);b.setback=4}
 const [F,N,style,kind,sash,opening,sill,head,cap]=spec
 const H=b.streetH||b.h,span=H-4.65-cap
 const {finish,sign,stripGeo,scale}=cache(k)
 const T=k.T,B=k.box,P=k.plane,R=k.rod,g=finish('glass'),random=k.rng(81007+num)
 const dark=0x4b453e,ink=0x302d28,light=0xe3d9c5,shade=0x958677
 function label(x,y,z,w,h,text,pale){
   const geo=new T.PlaneGeometry(w,h)
   geo.translate(x,y,z)
   k.add(geo,sign(text,pale))
 }
 const levels=[4.65],dip=span/F*.035
 for(let i=0;i<F;i++)levels.push(levels[i]+span/F+dip*(F-1-i*2))
 b.hardwareLevels=levels.slice(0,-1).map((h,i)=>h+.194+(i===0&&[55,45].includes(num)?.366:0))
 b.hardwareBays=N
 const strip=(x,y,z,w,h,d,m)=>k.add(stripGeo,m,scale.makeScale(w,h,d).setPosition(x,y,z-d/2))
 const line=(x,y,u,v,z,h,d,m)=>B((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),h,d,m,0,0,Math.atan2(v-y,u-x))
 function field(x,y,z,w,h,d,m){
   if(h>.001&&w>.001)strip(x,y+h/2,z,w,h,d,m)
 }
 // Small polychrome tympanum inserts. Triangle faces, a back and true returns.
 function shape(points,x,y,z,d,m){
   const s=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)))
   const geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,steps:1})
   geo.clearGroups();geo.translate(x,y,z-d);k.add(geo,m)
 }
 function peak(x,y,z,w,h,m,edge,large=false){
   shape([[-w/2,0],[w/2,0],[0,h]],x,y,z,.125,m)
   strip(x,y,z+.037,w+.09,.056,.23,edge)
   for(let s of sides){
     line(x+s*w*.52,y-.04*h,x,y+h+.011,z+.018,large?.112:.053,large?.276:.098,edge)
     if(large)line(x+s*w*.514,y+.081,x,y+h+.139,z+.096,.051,.232,light)
   }
 }
 function flowers(x,y,z,r,m){
   R(x,y,z-.009,x,y,z+.035,r,dark,10)
   for(let i=0;i<4;i++)B(x,y,z+.038,r*1.69,r*.217,.028,m,0,0,radians*i/4)
   R(x,y,z+.054,x,y,z+.069,r*.329,m,7)
 }
 // One arc profile for semicircular openings, segmental heads and Italianate hoods.
 // The open arch is recessed into the actual spandrel, never printed on glass.
 function arch(x,y,z,w,r,m,border,stone=false){
   const a=w/2,pts=[[-a,.086],[a,.086]],n=stone?12:8
   for(let j=0;j<=n;j++){
     const t=j*radians/n
     pts.push([a*Math.cos(t),r*(Math.sin(t)-1)])
   }
   shape(pts,x,y,z,.34+z,m)
   const outer=[],inner=[]
   const t=stone?.128:.079
   for(let j=0;j<=n;j++){
     const angle=j*radians/n,cos=Math.cos(angle),sin=Math.sin(angle)
     outer.push([(a+t)*cos,(r+t)*sin-r])
     inner.unshift([(a-.006)*cos,(r-.006)*sin-r])
   }
   shape([...outer,...inner],x,y,z+.063,.111,border)
 }
 function sillTrim(x,y,z,w,trim){
   strip(x,y-.042,z+.113,w+.211,.099,.461+z,trim)
   P(x,y-.11,z+.008,w+.166,.043,shade)
 }
 function glazing(x,lo,hi,w,z,m,split=1,rounded=0){
   const h=hi-lo,mid=(hi+lo)*.5
   P(x,mid,z-.043,w,h,ink)
   P(x,mid,z,w-.069,h-.058,g)
   for(let s of sides){
     strip(x+s*(w-.054)*.5,mid,z+.052,.058,h,.083,m)
     strip(x,mid+s*(h-.048)*.5,z+.048,w,.05,.07,m)
   }
   // Individual light divisions, meeting rails and angled jamb beads.
   const bar=lo+h*(.435+random()*.073)
   strip(x,bar,z+.062,w-.068,.053,.081,m)
   P(x,bar+.021,z+.064,w-.081,.011,0x958875)
   if(split>1)for(let a=1;a<split;a++){
     const u=x+w*(a/split-.5)
     strip(u,mid,z+.03,.032,h-.03,.055,m)
   }
   if(random()<.38&&h>1.89){
     const drop=Math.max(rounded,.156)+random()*Math.min(1.36,h*.39)
     const color=[0xa79e8f,0x787977,0xbdb5a6,0x68625a,0x555451,0x4f5654][Math.floor(random()*6)]
     P(x,hi-drop*.5-.04,z+.008,w-.101,drop,color)
     P(x,hi-drop-.044,z+.016,w-.098,.036,dark)
   }
 }
 function dentils(x,y,z,width,m,step=.29,size=.095){
   const n=Math.floor(width/step)
   for(let i=0;i<n;i++){
     const u=x+((i+.5)/n-.5)*width
     strip(u,y,z,size,size*1.31,.176,m)
   }
 }
 function bracket(x,y,z,w,h,m){
   strip(x,y,z,w,h*.56,.336,m)
   B(x,y-h*.314,z-.154,w*.81,h*.236,.41,m,0,-.685)
   R(x-w*.553,y-h*.126,z-.027,x+w*.553,y-h*.126,z-.027,w*.468,m,7)
 }
 function caps(x,lo,hi,z,w,m,ornate=false){
   strip(x,lo+.053,z+.08,w+.158,.106,.296,m)
   strip(x,hi-.132,z+.047,w+.114,.113,.194,m)
   strip(x,hi-.037,z+.106,w+.162,.074,.289,m)
   if(ornate){
     for(let s of sides){
       R(x+s*w*.44,hi-.123,z+.02,x+s*w*.44,hi-.123,z+.109,.067,m,7)
       R(x+s*w*.44,hi-.123,z+.11,x+s*w*.44,hi-.123,z+.117,.029,shade,6)
     }
     for(let j=-1;j<=1;j++)B(x+j*.075,hi-.183,z+.031,.036,.158,.053,m,0,.211,-.27*j)
   }else P(x,hi-.216,z+.004,w,.034,shade)
 }
 function quoin(x,lo,hi,z,w,m){
   const n=Math.max(1,Math.round((hi-lo)/.48)),dy=(hi-lo)/n
   for(let j=0;j<n;j++)strip(x,lo+(j+.5)*dy,z+.068,w,dy-.038,.149,m)
 }
 // Segmented cast iron rails with real apertures in front of the window base.
 function balusters(x,lo,z,w,m,n){
   const bottom=lo+.082
   strip(x,bottom,z+.056,w,.089,.239,m)
   strip(x,bottom+.416,z+.079,w,.078,.219,m)
   for(let i=0;i<n;i++){
     const X=x+w*((i+.5)/n-.5)
     B(X,bottom+.197,z,.065,.376,.066,m)
     B(X,bottom+.139,z,.105,.112,.109,m,0,.092)
     B(X,bottom+.311,z,.082,.059,.082,m)
   }
 }
 function crown(w,mode,n,trim,fieldColor,ret,course){
   const y=H-cap,mid=y+cap*.5,flags=mode==='berger'||mode==='howard'
   const stripe=mode==='berger'?finish('redbrick'):mode==='howard'?0xb5a898:trim
   field(0,y,.04,w,cap+.046,.565,stripe)
   if(flags){
     strip(0,H+.036,.137,w,.118,.616,finish('limestone'))
     if(mode==='howard'){
       for(let i=-2;i<=2;i++)strip(i*w/5.1,mid,.103,.133,cap-.09,.111,stripe)
       label(0,mid+.064,.121,.94,.388,'1860')
     }
     return
   }
   course(y+.068,.16,.128,.496,trim)
   course(H-.107,.408,.182,.87,trim)
   course(H+.016,.473,.094,.911,trim)
   course(H+.079,.476,.037,.92,mode==='tile'?dark:shade,.056)
   dentils(0,H-.257,.321,w,trim,.367,.114)
   for(let i=0;i<=n;i++){
     const x=(i/n-.5)*(w-.306)
     if(i===0||i===n||mode!=='slade')bracket(x,H-.327,.4,i===0||i===n?.238:.15,cap*.73,trim)
   }
   if(mode==='appleton'||(mode==='thomas'&&ret)){
     peak(0,H+.092,.428,w*(mode==='appleton'?.426:.72),mode==='appleton'?.903:1.216,fieldColor,trim,true)
   }
 }
 function elevation(w,n,mode,paint,ret=false){
   const wall=finish(paint),iron=['berger','slade','gunther','townsend'].includes(mode)
   const archway=['arch','arc','thomas'].includes(mode),panel=mode==='gunther',green=mode==='berger'
   const doric=mode==='thomas',howard=mode==='howard',appl=mode==='appleton',tile=mode==='tile'
   const trim=green?wall:howard?finish('limestone'):appl?0xc6a370:
     iron?wall:num===47?0x342b27:mode==='arch'?0x775340:finish('cream')
   const edge=num===47?0xb48c67:num===51?0x988479:num===54&&tile?0xe6dcc5:trim
   const spacing=w/n,ratio=ret?({33:.66,38:.712,54:.787,55:.815})[num]:opening
   const width=spacing*ratio,pier=spacing-width
   const inkSash=ret&&num===54?0x292222:green?0x23332d:sash
   // At an exposed end the projecting stone courses need a lip on the
   // side as well as the front. Keep the party-wall end exactly in place.
   const openEnd=ret||!returns[num]||num===55?0:num===54?-b.side:b.side
   function course(y,z,h,d,m,lip=z*.1){
     strip(openEnd*lip*.5,y,z,w+Math.abs(openEnd)*lip,h,d,m)
   }
   // High iron water-table and drip line above the street-level glazing.
   course(4.703,.239,.126,.696,trim)
   course(4.777,.275,.039,.734,num===47||green?dark:light)
   if(mode==='slade'||panel||appl||howard)dentils(0,4.697,.285,w,trim,.306,.082)
   for(let f=0;f<F;f++){
     const a=levels[f],u=levels[f+1]
     const btm=iron?(f===0&&(panel||mode==='slade'||mode==='townsend')?.722:.278):doric&&f===0?.729:sill
     const lo=a+btm,hi=u-head,mid=(lo+hi)/2
     const low=f===0
     const radius=mode==='arch'?width*.5:mode==='arc'?.229:doric?.174:0
     const finishBand=iron||appl||doric||howard&&f<3||num===47
     const currTrim=num===47?edge:trim
     field(0,a,-.021,w,btm,.496,wall)
     field(0,hi+(archway?.06:0),-.018,w,head-(archway?.06:0),.481,wall)
     if(low&&(panel||mode==='slade'||mode==='townsend'||doric)){
         course(lo-.056,.141,.107,.283,currTrim)
         course(lo-.124,.093,.041,.248,currTrim)
     }
     if(finishBand){
       const heavy=iron||doric||appl
         course(u-.051,heavy?.227:.133,.104,.419,currTrim)
         course(u-.156,heavy?.115:.067,heavy?.116:.058,.25,green?0x364438:currTrim)
       if(heavy){
           course(u-.024,.291,.045,.354,green?0x567060:currTrim)
         P(0,u-.116,.122,w,.026,green?0x1c2423:shade)
           course(u-.261,.076,.034,.176,currTrim)
       }
     }
     // Shafts, columns, cast terminal blocks, and rusticated end piers.
     for(let i=0;i<=n;i++){
       const end=i===0||i===n,t=(i-n*.5)*spacing
       const x=end?t-Math.sign(t)*pier*.25:t
       const cornerX=end?t-Math.sign(t)*Math.max(.153,pier*.21):t
       const wt=end?pier*.5:pier
       const column=mode==='slade'&&!end||mode==='townsend'&&!end||panel&&ret&&Math.abs(t)<spacing*1.1||green&&!end
       const central=(appl||howard)&&Math.abs(t)<=spacing*1.05
       const z=central?.087:iron?.061:0
       field(x,lo,z-.043*(+column),wt,hi-lo,z+.496,wall)
       if(iron||doric||appl){
         const w0=Math.min(.324,wt-.053),base=low&&btm>.5?lo:a+.084,top=u-.273
         const shaftH=top-base
         if(column){
           const r=Math.min(.151,wt*.33)
           R(cornerX,base,.048,cornerX,top,.048,r,wall,10)
           if(green&&i%2===1){
             for(let s of sides)strip(cornerX+s*.086,base+.181,.156,.051,.36,.18,wall)
           }
         }else{
           strip(cornerX,base+shaftH*.5,z+.053,w0,shaftH,z+.156,wall)
           if(end&&(panel||green||mode==='townsend'||doric&&ret)){
             quoin(cornerX,base,top,z+.023,w0+.016,wall)
           }else if(panel||appl&&end||mode==='slade'){
             strip(cornerX,base+shaftH*.49,z+.063,w0*.705,shaftH-.554,.045,shade)
             strip(cornerX,base+shaftH*.49,z+.08,w0*.583,shaftH-.62,.031,wall)
           }
         }
         caps(cornerX,base,top,z+.083,w0,wall,mode==='slade'||(panel||mode==='townsend')&&f<3)
         if(low&&btm>.5){
           strip(cornerX,a+.414,.175,w0+.109,.514,.298,wall)
           strip(cornerX,a+.39,.195,w0+.011,.29,.067,midTone(mode))
           strip(cornerX,a+.399,.208,w0-.041,.234,.061,wall)
         }
       }else if(howard&&low){
         strip(cornerX,mid,.036,wt*.77,hi-lo,.263,edge)
         caps(cornerX,lo-.103,hi+.011,.037,wt*.765,edge)
         strip(cornerX,lo-.095,.115,wt*.869,.274,.168,edge)
       }
     }
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*spacing,central=Math.abs(x)<spacing*1.3
       const z=(appl||howard)&&central?.082:0
       const faceZ=iron?-.074:z
       const split=num===47||num===51||green||mode==='slade'||panel||mode==='townsend'||appl?2:1
       if(archway)arch(x,hi,faceZ,width,radius,wall,mode==='arch'?wall:edge,mode==='arch')
       // Shadow return strips and rebate proud of the sash.
       const inset=green?-.224:iron?-.205:-.263
       glazing(x,lo,hi,width,inset,inkSash,split,radius)
       for(let s of sides){
           // Rebate overlaps the jamb, with 19 mm of sash showing inside.
           const side=x+s*(width-.031)/2
           strip(side,mid,inset+.117,.043,hi-lo,.16,green?0x344534:shade)
       }
       sillTrim(x,lo,Math.max(.005,faceZ),width,edge)
       if(low&&(panel||mode==='townsend')){
          balusters(x,a+.133,.144,width-.038,trim,Math.max(6,Math.round(width/.256)))
       }else if(low&&(doric||mode==='slade'||appl)){
          strip(x,a+.424,.041,width-.078,.349,.209,shade)
          strip(x,a+.424,.068,width-.165,.277,.103,trim)
          if(doric)for(let q=-3;q<=3;q++)P(x+q*width/8,a+.424,.074,.044,.209,shade)
       }
       if(mode==='slade'){
          strip(x,hi+.022,.095,width,.076,.171,trim)
          for(let a=-6;a<=6;a++)B(x+a*width/13,hi+.046,.111,.051,.063,.056,light,0,0,.57)
       }else if(panel){
          strip(x,hi+.033,.047,width,.053,.123,wall)
          if(f===1&&(j===0||j===n-1||ret&&j===Math.floor(n/2))){
            strip(x,u-.007,.625,spacing,.107,.762,wall)
            for(let s of sides)bracket(x+s*spacing*.385,u-.209,.512,.16,.49,wall)
          }
       }else if(howard||appl){
          const z0=z+.089
          for(let s of sides)strip(x+s*(width/2+.057),mid,z0,.132,hi-lo+.087,.215,trim)
          strip(x,hi+.05,z0,width+.235,.126,.238,trim)
          if(howard&&f<3){
            if(low){
               strip(x,hi+.149,z+.151,width+.317,.082,.274,edge)
               for(let s of sides)bracket(x+s*.376*width,hi+.17,z+.196,.125,.197,edge)
               peak(x,hi+.256,z+.143,width+.316,.211,edge,light)
            }else{
               for(let s of sides){
                 line(x+s*(width*.49),hi+.157,x,hi+.374,z+.112,.055,.084,trim)
                 R(x+s*width*.398,hi+.186,z+.077,x+s*width*.398,hi+.186,z+.156,.077,trim,7)
               }
               B(x,hi+.372,z+.112,.093,.108,.138,trim,0,0,.72)
            }
          }else if(appl){
             for(let s of sides)B(x+s*(width/2+.061),hi-.028,z+.129,.22,.232,.153,trim)
             strip(x,hi+.156,z+.157,width+.395,.074,.251,trim)
          }
       }else if(tile){
          strip(x,hi+.063,.046,width+.269,.131,.27,edge)
          strip(x,hi+.147,.088,width+.357,.047,.192,edge)
          if(num===54)shape([[-.147,0],[.147,0],[.196,.179],[-.196,.179]],x,hi,.106,.115,edge)
       }else if(mode==='stone'){
          strip(x,hi+.112,.107,width+.285,.178,.274,edge)
          for(let s of sides)strip(x+s*width*.528,mid,.05,.093,hi-lo+.069,.14,edge)
       }else if(green){
          strip(x,hi+.029,.111,width+.118,.077,.26,wall)
          P(x,hi+.136,.046,width-.188,.078,0x233d31)
       }
     }
   }
   crown(w,mode,n,trim,wall,ret,course)
 }
 function midTone(mode){return mode==='slade'?0xa89f8f:0xb9afa1}
 // Folded garment sweeps. Irregular hem, ridge at collar, outward shoulder
 // creases, two denser cuffs. All fabric is opaque and shares the colour batch.
 function garment(x,y,z,h,color){
   const pos=[],idx=[],n=12,twist=(random()-.5)*.45
   const tiers=[[0,.072,.115],[.088,.224,.081],[.217,.247,.073],[.64,.227,.049],[1,.241,.064]]
   for(let j=0;j<tiers.length;j++){
     const [t,w,d]=tiers[j],ca=Math.cos(twist*t+.27),sa=Math.sin(twist*t+.27)
     for(let i=0;i<n;i++){
       const a=i*2*radians/n+.049*t
       const dx=d*Math.sin(a)*(1+.24*Math.cos(6*a)),dz=w*Math.cos(a)
       pos.push(x+dx*ca+dz*sa,y-h*t+t*t*.036*Math.sin(a*4),z+dz*ca-dx*sa)
       const u=i+j*n,v=(i+1)%n+j*n
       if(j>0)idx.push(u-n,u,v,v,v-n,u-n)
     }
   }
   for(let i=2;i<n;i++)idx.push(0,i-1,i)
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setIndex(idx);geo.computeVertexNormals()
   k.add(geo,color)
   R(x,y,z,x,y+.107,z,.011,0xc4aa87,5)
   B(x,y-.026,z,.149,.074,.127,color)
 }
 function bags(x,z,w,seed){
   const palette=[0xbc5831,0xba8742,0x657258,0xa3352d,0x35424e,0x275c61,0x787066]
   for(let j=0;j<2;j++){
      const y=.936+.627*j
      B(x,y,z,w,.049,.527,0xb88150)
      for(let i=-1;i<=1;i++){
        const tone=palette[(seed+i+1+j*3)%palette.length],u=x+w*.318*i
        B(u,y+.239,z,.339,.441,.178,tone)
        B(u,y+.187,z+.123,.289,.204,.086,tone)
        B(u,y+.281,z+.164,.28,.016,.011,0x7b6451)
        P(u,y+.374,z+.091,.081,.077,0xd1bca1)
        B(u,y+.536,z,.156,.023,.021,tone)
        for(const s of sides)B(u+s*.072,y+.49,z,.02,.1,.021,tone)
      }
   }
   for(const s of sides)B(x+s*w*.467,1.457,z-.187,.035,1.19,.037,0xa0754c)
 }
 // Side-street shops. The first four metres by Greene are an L-shaped
 // return of the main shop, so keep their two sightlines completely clear.
 function shop(w,n){
   const d=w/n,glass=finish('shopglass'),metal=num===55?0x262624:num===33?0xeee7db:0x243936
   const pier=finish(({33:'white',38:'sandstone',54:'cream',55:'limestone'})[num])
   const name=({33:'Acne Studios',38:'FJÄLLRÄVEN',54:'SAVOIR',55:'ISABEL MARANT'})[num]
   const door=({33:8,38:3,54:2,55:3})[num]
   const reverse=num===33||num===54,corner=i=>reverse?w-(i+.5)*d:(i+.5)*d
   const open=w-(num===55?2.1:4.04)
   const warm=k.mat(0xefdeb3)
   warm.emissive.setHex(0xffdb97);warm.emissiveIntensity=.73
   const mainBay=reverse?1:-1
   if(open>0){
     B(-mainBay*(w-open)/2,.012,-1.837,open,.055,3.67,0x70614e)
     B(-mainBay*(w-open)/2,4.119,-1.827,open,.134,3.65,0x4a413a)
     B(-mainBay*(w-open)/2,2.059,-3.588,open,4.1,.061,num===33?0x9b9186:0x53463b)
   }
   strip(0,4.268,.057,w,.764,.536,metal)
   strip(0,4.575,.194,w,.144,.557,pier)
   strip(0,4.471,.187,w,.043,.563,0x857f73)
   strip(0,3.918,.117,w,.105,.473,metal)
   for(let j=0;j<=n;j++){
     const x=(j-n*.5)*d-(j===0?-.144:j===n?.144:0)
     if((num===54||num===38)&&j!==0&&j!==n){
       R(x,.45,.022,x,3.808,.022,.149,pier,10)
     }else strip(x,2.176,.141,.282,3.516,.561,pier)
     strip(x,.277,.206,.362,.539,.609,pier)
     strip(x,.066,.245,.4,.13,.634,0x7e7872)
     caps(x,.523,3.93,.098,.277,pier,true)
   }
   for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*d,isDoor=j===door||(num===55&&j===8)
     const wd=d-.242
     strip(x,1.945,-.171,wd,3.882,.036,glass)
     strip(x,3.087,-.092,wd,.118,.125,metal)
     for(let s of sides)strip(x+s*(wd-.047)*.5,1.947,-.11,.078,3.87,.195,metal)
     strip(x,isDoor?.077:.242,-.054,wd,isDoor?.155:.485,.325,metal)
     strip(x,.079,.055,wd,.144,.386,0x958d84)
     if(isDoor){
        const span=Math.min(wd,1.97)
        for(let s of sides){
          strip(x+s*(span-.063)*.5,1.514,-.051,.094,3.016,.209,metal)
          strip(x+s*.049,1.514,-.053,.081,3.016,.208,metal)
          R(x+s*.149,.845,.029,x+s*.149,1.65,.029,.018,0xbf9c6a)
        }
        strip(x,.094,.184,wd,.058,.673,pier)
        B(x,.057,-1.073,span,.027,1.593,0x342e29)
        for(let s of sides)for(let a of [.852,1.644])R(x+s*.149,a,-.068,x+s*.149,a,.028,.014,0xbf9c6a)
        strip(x,3.86,.105,wd,.039,.355,warm)
        label(x,4.235,.062,Math.min(wd+.35,2.56),.329,num===55&&j===8?'RE/DONE':name,num!==33)
     }else{
        strip(x,.497,.016,wd,.047,.336,metal)
        strip(x,3.484,-.102,.053,.749,.184,metal)
        if(corner(j)-.5*d>(num===55?2.09:4.03)){
          // Recessed merchandise plinths, lighting track and racks. Rear
          // returns facing the galleries share the reflection atlas.
          B(x,3.711,-1.194,d-.239,.045,.078,0x161718)
          B(x,3.682,-1.194,d-.343,.028,.071,warm)
          B(x,.437,-1.178,d-.503,.87,1.15,num===33?0x8d8075:num===38?0x876442:0xbbae98)
          B(x,.879,-1.178,d-.43,.034,1.22,0xd3c8ad)
          B(x,2.164,-3.424,wd*.7,2.556,.084,num===54?0x846946:num===38?0xb5946d:0x927e67)
          if(num===38){
            bags(x,-1.199,wd*.87,j)
            continue
          }
          if(num===54){
            B(x,.998,-1.242,wd*.88,.248,1.131,0xe1dac8)
            B(x,1.13,-.908,wd*.835,.086,.437,[0x543232,0x59695a,0x846557][j%3])
            for(let s of sides){
              k.sphere(x+s*wd*.196,1.228,-1.577,wd*.197,.131,.235,0xe1d4bf)
              B(x+s*wd*.253,1.347,-1.744,wd*.48,.509,.117,0x544135,0,-.168)
            }
            continue
          }
          if(j%3===0){
            for(let i=0;i<3;i++){
              const u=x+(i-1)*wd*.247,p=.922+[.222,.558,.088][i]
              const bag=[0x6d3f2b,0x2a2827,0xad906b][i]
              B(u,(.889+p)/2,-1.31,.472,p-.889,.418,num===33?0xe9e2d5:0x907f6c)
              B(u,p+.137,-1.31,.394,.274,.174,bag)
              B(u,p+.217,-1.216,.39,.115,.036,bag)
              B(u,p+.16,-1.194,.045,.061,.024,0xbf9c6a)
              for(const s of sides)B(u+.1*s,p+.367,-1.312,.014,.207,.022,bag,0,0,s*.213)
              B(u,p+.47,-1.31,.169,.016,.022,bag)
            }
            continue
          }
          for(let s of sides)R(x+s*wd*.354,.903,-1.47,x+s*wd*.354,2.44,-1.47,.019,0xa99276)
          R(x-wd*.377,2.44,-1.47,x+wd*.377,2.44,-1.47,.021,0xa99276)
          for(let i=-2;i<=2;i++){
             const p=x+wd*.133*i
             const tone=[0x543629,0x70675e,0x343331,0x997359,0xdac9ae,0x474c46][Math.floor(random()*6)]
             garment(p,2.345,-1.47,.621+.482*random(),tone)
          }
        }
     }
   }
 }
 // Quarter-cylinder corner of the Gunther Building. The rotating profiles
 // produce correct tangents at both street lines and true three-dimensional
 // returns on every cornice, rather than a square corner behind a curved sign.
 function gunther(){
   const radius=2.1,angle=radians/2,stone=finish('white')
   const C=(a,r,d,fn)=>k.group(r*Math.sin(a),d,r*Math.cos(a),a,fn)
   // Shell cross section, radius offset + vertical level. Sweep open through
   // 90 degrees, including the undersides of cap mouldings and reveals.
   function ring(bottom,tall,outer,inner,m){
     const xyz=[],n=17,vtx=(j,r,y)=>[(radius+r)*Math.sin(j*angle/n),y,(radius+r)*Math.cos(j*angle/n)]
     for(let i=0;i<n;i++){
       const a=vtx(i,outer,bottom),d=vtx(i,outer,bottom+tall),A=vtx(i,inner,bottom),D=vtx(i,inner,bottom+tall)
       const e=vtx(i+1,outer,bottom),f=vtx(i+1,outer,bottom+tall),E=vtx(i+1,inner,bottom),F=vtx(i+1,inner,bottom+tall)
       xyz.push(...a,...e,...f,...a,...f,...d,...d,...f,...F,...d,...F,...D,...a,...A,...E,...a,...E,...e)
     }
     const geom=new T.BufferGeometry()
     geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
     geom.computeVertexNormals()
     k.add(geom,m)
   }
   ring(.013,.154,.194,-.614,shade)
   ring(.154,.362,.088,-.267,stone)
   ring(.514,3.387,-.112,-.181,g)
   ring(3.036,.068,-.033,-.131,ink)
   ring(3.842,.792,.078,-.473,stone)
   ring(4.349,.142,.158,-.179,stone)
   ring(4.529,.153,.281,-.455,stone)
   for(let i=1;i<=3;i++)C(angle*i/4,radius-.061,0,()=>strip(0,2.147,.077,.047,3.379,.148,ink))
   for(let f=0;f<F;f++){
     const lo=levels[f],hi=levels[f+1],bh=f===0?.723:.286
     ring(lo,bh,.079,-.493,stone)
     ring(lo+bh-.091,.108,.135,-.228,stone)
     ring(lo+bh,hi-lo-bh-.406,-.13,-.223,g)
     ring(hi-.432,.351,.023,-.546,stone)
     ring(hi-.292,.053,.107,-.15,shade)
     ring(hi-.206,.133,.145,-.293,stone)
     ring(hi-.117,.153,.241,-.374,stone)
     ring(hi-.045,.062,.319,-.291,stone)
     ring((lo+bh+hi)*.5-.237,.069,-.054,-.161,0x69635b)
     for(let i=1;i<=3;i++)C(angle*i/4,radius-.092,0,()=>field(0,lo+bh,.031,.051,hi-lo-bh-.398,.094,0x686660))
     for(let s of sides)C(s>0?angle-.035:.035,radius,0,()=>{
       field(0,lo+.064,.071,.218,hi-lo-.162,.515,stone)
       quoin(0,lo+.064,hi-.156,.073,.281,stone)
     })
     if(!f){
       for(let j=0;j<12;j++)C((j+.5)*angle/12,radius+.153,0,()=>{
         B(0,lo+.405,0,.064,.426,.073,stone)
         B(0,lo+.337,0,.121,.145,.112,stone)
       })
       ring(lo+.175,.084,.213,-.268,stone)
       ring(lo+.591,.084,.241,-.273,stone)
       // Curved projecting namepiece, scroll shoulders and fluted terminal urns.
       const y=hi+.016
       ring(y,.363,.431,-.193,stone)
       ring(y+.347,.058,.49,.131,shade)
       ring(y+.41,.061,.526,.039,stone)
       C(angle*.5,radius+.329,0,()=>{
         peak(0,y+.393,.113,2.317,.377,stone,light)
         flowers(0,y+.919,.101,.138,stone)
         for(let s of sides){
           flowers(s*1.032,y+.621,-.039,.112,stone)
           line(s*.836,y+.513,s*.517,y+.734,.056,.076,.125,stone)
         }
       })
       const title=sign('GUNTHER BUILDING')
       for(let i=0;i<10;i++)C(angle*(.5+(i-4.5)*.057),radius+.446,y+.189,()=>{
         const p=new T.PlaneGeometry(.23,.257),uv=p.attributes.uv
         for(let q=0;q<uv.count;q++)uv.setX(q,(i+uv.getX(q))/10)
         k.add(p,title)
       })
       for(let s of sides)C(s>0?angle-.135:.135,radius+.266,y+.42,()=>{
         B(0,.114,0,.263,.228,.27,stone)
         k.sphere(0,.309,0,.126,.153,.126,stone)
         R(0,.413,0,0,.567,0,.036,stone)
       })
     }
   }
   ring(H-cap,cap,.086,-.62,stone)
   ring(H-cap,.121,.211,-.469,stone)
   ring(H-.235,.214,.391,-.549,stone)
   ring(H-.026,.121,.463,-.534,stone)
   for(let j=0;j<8;j++)C((j+.5)*angle/8,radius,0,()=>bracket(0,H-.373,.397,.153,.672,stone))
   ring(H+.042,.024,0,-radius,shade)
 }
 k.front(b,()=>{
   if(num===55){
     k.group(-1.05,0,0,0,()=>elevation(b.w-2.1,N,style,kind))
     k.group(b.w/2-2.1,0,-2.1,0,gunther)
   }else elevation(b.w,N,style,kind)
 })
 if(returns[num]){
   const [n,mode,paint]=returns[num]
   const end=num===54||num===55
   // Tuck square Broome/Grand returns behind Greene's recessed (-21 mm)
   // masonry. At 54 the exposed white end cap otherwise shares the red
   // pier's plane. Stagger horizontal ledges too, preserving the far end,
   // storefront datum, and Gunther's curved junction.
   const round=num===55,cut=round?2.1:.032
   const w=(b.returnWidth||b.depth)-cut
   k.group(b.side*(7.7+cut+w*.5),0,end?20:126,end?radians:0,()=>{
     k.group(0,round?0:.007,end?0:.009,0,()=>elevation(w,n,mode,paint,true))
     shop(w,n)
   })
 }
}
})()

;
// parts/street.js
;// SoHo sidewalks and carriageways. Use SI units in the local road frame.
// Pavement and covers are interpretations, not contemporary surveys.
// Designation report, pp. 206–208 (material by address, existing in 1973):
// https://sohobroadway.org/wp-content/uploads/2018/08/LPC-SoHo-CastIron-Historic-District-Designation-Report_1973.pdf#page=210
// Setts through asphalt: https://glassian.org/Prism/CastIron/soho_walking_tour_jpg.pdf#page=28
// CC0 scans: https://polyhaven.com/a/cobblestone_square and
// https://polyhaven.com/a/gravel_concrete. aoh = AO, roughness, height.
;(()=>{
const roadAssets=new WeakMap(), pi=Math.PI
// The road material and a car's light projection use the same block
// layout, profile and derivatives. Keep the stagger even through turns.
const settCourse=`
        vec2 p=roadUV;
        // Direction magnitude carries distance to the asphalt seam. This
        // also works on rotated strips and at both ends of a short road.
        float reach=length(roadAxis.xy);
        vec3 across=vec3(roadAxis.x,0.,-roadAxis.y)/reach;
        vec3 along=vec3(-roadAxis.y,0.,-roadAxis.x)/reach;
        vec4 region=snowise(p*vec2(.8,.28)),blockN=snowise(p*vec2(2.,1.12));
        vec4 grain=snowise(p*36.);
        float curb=abs(roadAxis.z)-abs(p.x);
        float wheel=abs(abs(p.x-.31*sin(.21*p.y))-.87);
        float tracks=exp(-wheel*wheel*10.);
        vec2 warp=vec2(.052,.021)*(blockN.zw-.5)+vec2(.238,.123)*(region.xy-.5)+.0037*(grain.xy-.5);
        // Long granite setts across the lane, turned back along the gutter.
        // The captured tile contains 12 courses. Put each course on a
        // fresh stretcher bond with varying lengths. Keep screen gradients
        // continuous either side of the stagger for anisotropic filtering.
        float endD=reach-1.;
        float verge=curb+.027*(blockN.x-.5)+.008*(grain.z-.5);
        float ax=step(verge,.286);
        vec2 scaleB=vec2(.244,.596);
        vec2 bed=mix(p+warp,vec2(p.y+warp.x,verge+.078),ax);
        vec2 st=bed*scaleB;
        vec2 dx=dFdx(p),dy=dFdy(p);
        float detail=1.-smoothstep(.035,.097,max(length(dx),length(dy)));
        dx=mix(dx,dx.yx,ax)*scaleB;
        dy=mix(dy,dy.yx,ax)*scaleB;
        float row=st.y*12.+.5+.049*(grain.r-.5)+.028*(grain.g-.5);
        float idx=floor(row), hatch=abs(fract(row)-.5);
        vec2 sizeJitter=fract(idx*vec2(.71821,.32459));
        float stretch=.846+.294*sizeJitter.x;
        st.x=st.x*stretch+sizeJitter.y+.042*mod(idx,2.);
        dx.x*=stretch;dy.x*=stretch;
        float split=1.-smoothstep(.0,.018,abs(verge-.286));
        float joint=max(smoothstep(.437,.498,hatch),split)*detail;
        vec3 viewRay=cameraPosition-sp;
        float dist=length(viewRay);
        float above=clamp(viewRay.y,.65,9.);
        vec2 sight=vec2(dot(viewRay,across),dot(viewRay,along));
        vec2 stride=mix(sight,sight.yx,ax)/above*scaleB*.032*(1.-smoothstep(5.,10.,dist))*(1.-joint);
        vec2 at=st;`
const settCuts=`
        float tarBase=.62*region.a+.27*blockN.y+.12*grain.r+.11*(scratch.r-.26);
        float work=max(max(0.,.138-.115*abs(p.x+1.58)),.24*(1.-smoothstep(.0,.27,curb)));
        // Irregular asphalt remnants and recent, straighter utility patches.
        p.y=mod(p.y,145.);
        float cut=min(max(abs(p.x-.45)-1.36,abs(p.y-39.1)-.54),max(abs(p.x+1.50)-.23,abs(p.y-110.6)-5.28));
        cut=min(cut,max(abs(p.x-2.08)-.46,abs(p.y-62.2)-1.63));
        if(roadAxis.z<0.){
          cut=min(cut,max(abs(p.x+.47)-.612,abs(p.y-86.94)-.62));
          cut=min(cut,max(abs(p.x-1.255)-.55,abs(p.y-76.44)-.59));
          cut=min(cut,max(abs(p.x-1.27)-.167,abs(p.y-77.29)-.83));
        }
        cut=min(cut,endD-.41+.15*(blockN.z-.5)+.032*(grain.w-.5));
        float infill=smoothstep(.786,.882,tarBase+work+.21*(.6-arm.b));
        infill=max(infill,1.-smoothstep(-.032,.023,cut+.071*(grain.a-.5)+.092*(blockN.y-.5)));`
function assets(k){
  const {T}=k, random=k.rng(721858)
  const loader=new T.TextureLoader()
  function scan(name,color=false){
    const t=loader.load('./data/greene-street-'+name+'.jpg')
    if(color)t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=8
    return t
  }
  // The district can stream in after the rest of Manhattan. Reuse the
  // exact same granite and concrete scans when they are already resident.
  const setts=k.shared?.citySettMap||scan('pave',true),normals=scan('normal')
  const surface=k.shared?.citySettProfile?.()||scan('aoh'),slab=k.shared?.citySlabMap||scan('slab',true)
  function floorMaterial(opts){
    const m=new T.MeshStandardMaterial(opts)
    m.userData.noShadow=true
    return m
  }
  // Different frequencies of the aggregate account for traffic polish,
  // oil, surface buckling and asphalt bedding re-emerging between stones.
  const rand=new Uint8Array(256*256*4)
  for(let i=0;i<rand.length;i++)rand[i]=random()*256
  const noise=new T.DataTexture(rand,256,256,T.RGBAFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter
  noise.generateMipmaps=true;noise.needsUpdate=true
  function streetSpace(s){
    s.uniforms.streetNoise={value:noise}
    s.vertexShader='varying vec3 sp;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    sp=(modelMatrix*vec4(position,1.)).xyz;
    `)
    s.fragmentShader=`
      varying vec3 sp;
      uniform sampler2D streetNoise;
      vec4 snowise(vec2 p){return texture2D(streetNoise,p/256.);}
    `+s.fragmentShader
  }

  // Mesh colors transport the local frame and carriageway half width.
  // This lets a single program and shared materials render arbitrary turns.
  function roadSpace(s){
    streetSpace(s)
    s.vertexShader='varying vec2 roadUV; varying vec3 roadAxis;\n'+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      roadUV=uv;
      roadAxis=color.rgb;
    `)
    s.fragmentShader='varying vec2 roadUV; varying vec3 roadAxis;\n'+s.fragmentShader.replace('#include <color_fragment>','')
  }
  const street=floorMaterial({color:0xffffff,roughness:.74,map:setts,vertexColors:true})
  street.customProgramCacheKey=()=> 'Greene-1870-setts-3'+(k.eco?'-eco':'')
  street.onBeforeCompile=s=>{
    roadSpace(s)
    Object.assign(s.uniforms,{pebble:{value:slab},settARM:{value:surface},settN:{value:normals}})
    s.fragmentShader='uniform sampler2D pebble,settARM,settN;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        ${settCourse}
        vec2 scratch=texture2D(pebble,p*.52).rg;
        if(dist<10.&&${k.eco?'false':'true'}){
          at+=.31*stride;
          float lastZ=1.;
          for(int i=0;i<7;i++){
            float gap=1.-float(i)/7.-textureGrad(settARM,at,dx,dy).b;
            if(gap<0.){
              at+=stride*(-gap/(7.*max(.001,lastZ-gap)));
              break;
            }
            lastZ=gap;
            at-=stride/7.;
          }
        }
        vec3 bas=textureGrad(map,at,dx,dy).rgb;
        vec3 arm=textureGrad(settARM,at,dx,dy).rgb;
        float warm=clamp(.48+3.1*(bas.r-bas.b)+.27*(blockN.r-.5),.04,.93);
        vec3 granite=mix(bas,vec3(dot(bas,vec3(.34,.48,.18))),.57)*mix(vec3(.655,.765,.882),vec3(.852,.793,.777),warm);
        granite*=smoothstep(-.29,.955,arm.r)*(.725+.30*arm.b);
        granite=mix(granite,vec3(.057,.049,.042)*(.71+.57*grain.g),.813*joint);
        float patina=.73+.25*region.z+.15*blockN.y-.081*tracks;
        float oil=clamp(1.3-abs(curb-1.)*.89,0.,1.)*smoothstep(.46,.88,.45*blockN.x+.55*region.z);
        ${settCuts}
        vec4 fines=snowise(p*131.);
        vec3 pitch=vec3(.073,.071,.068)*(.19+scratch.r*1.35+grain.r*.25+fines.x*.47+blockN.y*.20);
        pitch+=vec3(.11)*smoothstep(.82,.99,fines.z);
        pitch*=.82+.23*arm.r;
        pitch+=vec3(.014,.012,.01)*region.g;
        vec3 ground=mix(granite,pitch,infill)*patina*(1.-.53*oil);
        ground*=mix(.42,1.,smoothstep(.0,.37,curb))*(1.-.26*(1.-smoothstep(.0,.07,abs(cut))));
        // Salt remnants and grit collect along the vertical face of the curb.
        float inlet=1.-smoothstep(.25,.89,abs(endD-5.4)+.117*(grain.w-.5));
        float dirt=exp(-max(curb,0.)*4.1)*(.4+.85*blockN.w);
        ground*=1.-.443*inlet*(1.-smoothstep(.52,.863,curb));
        ground+=vec3(1.,.806,.593)*(.18*smoothstep(.56,.88,grain.z)+.24*smoothstep(.72,.92,fines.g))*dirt;
        ground*=1.-.457*dirt*smoothstep(.52,.84,grain.x);
        ground*=1.+.23*(fines.r-.5)*detail;
        diffuseColor.rgb*=ground;
      `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=clamp(mix(.25+.57*arm.g-.24*arm.b,.83,infill)-.18*oil-.117*tracks+.068*joint,.30,.91);
      `)
      .replace('#include <normal_fragment_maps>',`
        vec3 settNormal=textureGrad(settN,at,dx,dy).xyz*2.-1.;
        settNormal.xy*=vec2(.715,1.278)*(1.-.86*infill)*(1.-.82*joint);
        settNormal.xy=mix(settNormal.xy,settNormal.yx*vec2(-sign(p.x),1.),ax);
        settNormal.xy+=(.20*(grain.xy-.5)+.40*(fines.wz-.5))*infill+.116*(blockN.zw-.5)+.056*detail*(fines.xy-.5);
        normal=normalize(mat3(viewMatrix)*(across*settNormal.x+along*settNormal.y+vec3(0.,settNormal.z,0.)));
      `)
    k.shared?.shopLight?.bind(s)
    k.weather?.bind(s,'setts')
    k.night?.ground(s)
  }

  const asphalt=floorMaterial({color:0xffffff,roughness:.82,map:slab,vertexColors:true})
  asphalt.customProgramCacheKey=()=> 'Soho-asphalt-3'
  asphalt.onBeforeCompile=s=>{
    roadSpace(s)
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=roadUV;
      vec4 speck=snowise(p*192.), stones=snowise(p*48.);
      vec4 broad=snowise(p*vec2(.83,.34)), middle=snowise(p*vec2(1.87,1.13));
      vec3 grains=texture2D(map,p*.57).rgb;
      vec3 grit=texture2D(map,p.yx*1.28).rgb;
      float curb=roadAxis.z-abs(p.x);
      float slope=p.x-.14*sin(.53*p.y)+.07*(middle.z-.5);
      float t=abs(mod(slope+1.63,3.26)-1.63)-.89;
      float wheels=exp(-9.*t*t)*smoothstep(1.24,2.,curb)*(.37+.7*broad.w);
      float fuel=smoothstep(.62,.92,middle.r*.52+.48*broad.r)*(1.-smoothstep(.26,.81,abs(curb-1.22)));
      float patchY=mod(p.y,24.)-11.;
      vec2 patchRand=fract(vec2(.6354,.7912)*(floor(p.y/24.)+1.));
      float cut=max(abs(p.x+1.67+1.2*patchRand.x)-.29-.28*patchRand.y,abs(patchY)-1.4-3.1*patchRand.y);
      cut=min(cut,max(abs(p.x-2.1)-.55-2.1*patchRand.y,abs(patchY+6.75)-.34-.47*patchRand.x));
      float crackZ=p.y+.26*middle.x+.052*stones.y+.017*speck.w+.59*broad.y;
      float fissure=abs(mod(crackZ,4.86)-2.43);
      float breakup=smoothstep(.29,.67,broad.z);
      float repairs=1.-smoothstep(-.03,.016,cut+.045*(stones.r-.5));
      float seam=1.-smoothstep(.003,.04,abs(cut));
      float crack=(1.-smoothstep(.0,.015,fissure))*breakup;
      float halo=(1.-smoothstep(.0,.084,fissure))*breakup;
      float scar=p.x+.49*broad.g-.14*middle.r+.058*stones.r;
      float split=abs(mod(scar,3.24)-1.32);
      crack+=.60*(1.-smoothstep(.0,.022,split))*smoothstep(.43,.63,broad.r);
      float rugosity=.18*grit.g+.42*grains.g+.142*speck.z+.10*stones.r;
      float scarWidth=abs(slope+1.64+.046*(middle.r-.5)+.015*stones.r);
      float edgeWear=1.-smoothstep(.0,.73,curb);
      float seal=(1.-smoothstep(.007,.033,scarWidth))*(.41+.47*broad.g);
      float baseTone=.63+.278*broad.z+.21*middle.z+.4*(rugosity-.25);
      baseTone*=1.-.177*wheels-.36*fuel-.206*repairs-.09*step(-1.64,slope)*(.57+.47*broad.z);
      baseTone*=1.-.47*crack-.48*seam-.26*seal-.109*halo;
      baseTone*=1.-edgeWear*(.274+.456*middle.w);
      vec3 ground=mix(vec3(.101,.096,.092),vec3(.058,.062,.068),.24+.34*repairs+.096*middle.x);
      ground*=baseTone*(.22+2.87*rugosity);
      ground+=.101*vec3(1.,.79,.602)*smoothstep(.54,.83,stones.w)*exp(-max(curb,0.)*3.);
      ground+=.126*smoothstep(.84,.995,speck.r);
      ground*=1.+.39*(speck.g-.5)+.26*(stones.r-.5);
      // Short asphalt repairs at the Wooster and Prince stone return.
      vec2 offsetW=sp.xz-vec2(-75.,-309.3);
      if(abs(offsetW.x)<4.33&&offsetW.y> -4.1&&offsetW.y<0.){
         float seamW=offsetW.y+.47+.76*(middle.g-.5)+.052*(stones.y-.5);
         float patchW=max(abs(offsetW.x-.35)-1.216,abs(offsetW.y+1.61)-1.36);
         patchW+=.171*(middle.b-.5)+.037*(speck.w-.5);
         float aged=smoothstep(-.23,.10,seamW);
         float score=min(abs(patchW),abs(seamW));
         float edge=(1.-smoothstep(.003,.038,score))*(.29+.57*middle.w);
         ground*=1.-.141*aged-.337*edge-.194*(1.-smoothstep(-.032,.021,patchW));
         ground+=.057*aged*smoothstep(.692,.871,.33*middle.b+.67*stones.w);
      }
      diffuseColor.rgb*=max(ground,vec3(.008));
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=clamp(.754-.149*wheels-.34*fuel-.054*repairs+.13*(middle.w-.5)-.19*seal,.36,.88);
    `).replace('#include <normal_fragment_maps>',`
      vec2 n=.26*(speck.xz-.5)+.12*(stones.xz-.5)+.06*(middle.yz-.5);
      normal=normalize(normal+mat3(viewMatrix)*vec3(n.x,0.,n.y));
    `)
    k.shared?.shopLight?.bind(s)
    k.weather?.bind(s,'road')
    k.night?.ground(s)
  }
  // Tinted granite slabs, bluestone and cast-in-place replacement flags.
  // Per-coordinate noise breaks up joints, darkens traffic edges, adds grit.
  function stone(color,roughness=.81){
    const m=floorMaterial({color,roughness,map:slab,vertexColors:true})
    m.customProgramCacheKey=()=> 'Greene-flagstones-3'
    m.onBeforeCompile=s=>{
      streetSpace(s)
      s.vertexShader='varying vec2 slabUv;\n'+s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        slabUv=uv;
      `)
      s.fragmentShader='varying vec2 slabUv;\n'+s.fragmentShader
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
        vec3 planeN=normalize(cross(dFdx(sp),dFdy(sp)));
        vec2 p=sp.xz+sp.y*planeN.xz;
        vec4 macro=snowise(p*.77), stain=snowise(p*3.54), speck=snowise(p*150.);
        vec3 s0=texture2D(map,p*.59).rgb;
        float stainMask=smoothstep(.55,.77,stain.x*.4+macro.y*.5+.10*speck.r);
        float joint=max(0.,slabUv.y-.018*(speck.z-.5));
        float crease=exp(-abs(slabUv.x-.23)*85.);
        vec4 sand=snowise(p*64.);
        float drip=stain.r*.67+macro.g*.23+sand.r*.1;
        float lip=slabUv.x-.09*drip;
        float dripwet=1.-smoothstep(-.06,.092,lip);
        float weather=1.-smoothstep(.0,.414,abs(slabUv.x-.242));
        float baseShade=.637+.363*smoothstep(0.,.51,3.3-slabUv.x);
        baseShade*=1.-.25*dripwet-.19*crease-.34*stainMask-.141*weather*(.27+drip);
        float fleck=sand.y;
        float dirt=(weather+.52*dripwet)*smoothstep(.46,.81,.56*drip+.3*sand.g+.14*speck.x);
        float wear=abs(slabUv.x-1.256+.14*(macro.y-.5));
        vec3 mixCol=mix(vec3(s0.g),s0,.23);
        diffuseColor.rgb*=mixCol*(.761+.373*macro.x+.136*stain.z)*baseShade;
        diffuseColor.rgb*=1.-.6*smoothstep(.90,.98,fleck);
        diffuseColor.rgb*=.55+.45*smoothstep(0.,.032,joint);
        diffuseColor.rgb*=1.-min(.52,dirt*.46)-.058*(1.-smoothstep(.17,.68,wear));
        float gum=smoothstep(.85,.94,snowise(p*29.).z+.17*(speck.x-.5));
        diffuseColor.rgb*=1.-gum*.46;
        diffuseColor.rgb+=.111*(speck.rrr-.5)+.044*(sand.xxx-.5);
        diffuseColor.rgb=max(vec3(.013),diffuseColor.rgb);
      `).replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=clamp(.79+.085*(macro.b-.5)-.14*stainMask-.149*dripwet+.062*weather,.45,.9);
      `).replace('#include <normal_fragment_maps>',`
        vec3 surfaceN=mix(normal,mat3(viewMatrix)*planeN,.94-.86*abs(planeN.y));
        normal=normalize(surfaceN+mat3(viewMatrix)*(.095*(speck.rgb-.5)+.046*(stain.rgb-.5)+.027*(sand.rgb-.5)));
      `)
      k.shared?.shopLight?.bind(s)
      k.weather?.bind(s,'walk')
      k.night?.ground(s)
    }
    return m
  }

  const flags=stone(0xffffff)
  const dark=floorMaterial({color:0x3e3a36})
  // A common iron frame carries three distinct foundry patterns. Relief,
  // pick holes and rust are all drawn once, keeping covers to a single
  // disk plus the irregular annulus of the cut. No stacked coplanar disks.
  const iron=floorMaterial({color:0x504942,roughness:.56,metalness:.36})
  iron.customProgramCacheKey=()=> 'Greene-grates-1'
  iron.onBeforeCompile=s=>{
    streetSpace(s)
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=sp.xz+sp.y*.72;
      vec4 rust=snowise(p*11.),chip=snowise(p*116.);
      float oxide=smoothstep(.40,.94,rust.y*.57+chip.x*.43);
      diffuseColor.rgb*=.68+.49*chip.rrr+.47*rust.bbb;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.130,.054,.027),oxide*.78);
      diffuseColor.rgb+=.275*smoothstep(.763,.976,chip.w);
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=.47+.29*oxide+.112*chip.z;
    `)
    k.shared?.shopLight?.bind(s)
    k.weather?.bind(s,'iron')
    k.night?.ground(s)
  }
  const seam=floorMaterial({color:0x201f1e})
  function lid(c,label,index){
      c.save();c.translate(192+index*384,192)
      c.beginPath();c.rect(-192,-192,384,384);c.clip()
      function circle(r,col,width=0,x=0,y=0){
        c.beginPath();c.arc(x,y,r,0,2*pi)
        if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
        else{c.fillStyle=col;c.fill()}
      }
      circle(194,'#423d38');circle(187,'#736152',8)
      circle(184,'#a18e7c',2);circle(179,'#211f1d',8)
      circle(175,'#675e58');circle(171,'#9b8a76',3)
      for(let i=0;i<108;i++){
        const a=random()*pi*2,r=161*Math.sqrt(random())
        circle(6+random()*40,random()<.39?'#8a37222e':'#130f0d19',0,r*Math.sin(a),r*Math.cos(a))
      }
      c.lineCap='round';c.lineJoin='round';c.textBaseline='middle';c.textAlign='center'
      function cast(draw){
        for(const [y,w,col] of [[2,7,'#1d1916'],[-1,5,'#aa9c8c'],[.5,4,'#87796a']]){
          c.save();c.translate(0,y);c.fillStyle=c.strokeStyle=col;c.lineWidth=w;draw();c.restore()
        }
      }
      if(label==='ELECTRIC'){
        cast(()=>{
          c.beginPath()
          for(let i=0;i<20;i++){
            const a=pi*i/10,X=Math.sin(a),Y=Math.cos(a)
            c.moveTo(X*(i%2?51:17),Y*(i%2?51:17))
            c.lineTo(X*(Y<-.74?104:167),Y*(Y<-.74?104:167))
          }
          for(let radius of [17,53,104,145]){
            const begin=radius>130?-.273*pi:0,end=radius>130?1.273*pi:pi*2
            c.moveTo(radius*Math.cos(begin),radius*Math.sin(begin));c.arc(0,0,radius,begin,end)
          }
          c.stroke()
          c.font='bold 31px Arial'
          for(let i=0;i<4;i++){c.save();c.rotate((i-1.5)*.281);c.fillText('CECo'[i],0,-135);c.restore()}
        })
      }else{
        cast(()=>{
          c.beginPath()
          for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
            if(!j||Math.hypot(i,j)>5.89)continue
            const X=i*25.8,Y=j*25.8
            for(let d of [-1,1]){
              if((i+j)%2){c.moveTo(X-7,Y+d*6);c.lineTo(X+7,Y+d*6)}
              else{c.moveTo(X+d*6,Y-7);c.lineTo(X+d*6,Y+7)}
            }
          }
          c.stroke()
          c.font='bold 28px Arial';c.fillText('N.Y.C.  '+label,0,1,262)
        })
        for(let d of [-1,1]){
          circle(10,'#917c68',0,150*d,2);circle(8,'#15130f',0,150*d,0)
        }
      }
      for(let j=0;j<9900;j++){
        c.fillStyle=random()<.5?'#160c0944':'#e6bb9339';c.fillRect(random()*384-192,random()*384-192,1.5,1.5)
      }
      c.restore()
  }
  // Share the three plates in a horizontal atlas. The smaller pavement
  // valves share the water artwork but have fewer silhouette vertices.
  const labels=['SEWER','WATER','ELECTRIC']
  // The street material library is requested only by the SoHo pass.
  // Its queued paint steps execute in order before the first road flush.
  const phase=fn=>k.phases?k.phases(fn):fn()
  const paint=(w,h,draw)=>k.tex(w,h,c=>phase(()=>draw(c)))
  const lidTex=k.tex(384*labels.length,384,c=>labels.forEach((l,i)=>phase(()=>lid(c,l,i))))
  const lids=floorMaterial({map:lidTex,roughness:.54,metalness:.32,bumpMap:lidTex,bumpScale:.0027})
  const disk=[...labels,'WATER'].map((label,j)=>{
    const g=new T.CircleGeometry(1,j===3?18:48),uv=g.attributes.uv
    const stripe=labels.indexOf(label)
    for(let i=0;i<uv.count;i++)uv.setX(i,(stripe+.003+.994*uv.getX(i))/3)
    return g
  })

  // Resurfaced iron cellar doors with diamond plate tops and worn edges.
  function ironSheet(glazed){
    const tex=paint(256,256,c=>{
      c.fillStyle=glazed?'#262624':'#3c3937';c.fillRect(0,0,256,256)
      for(let i=-1;i<9;i++)for(let j=-1;j<9;j++){
        c.save();c.translate(32*i+16,32*j+16)
        if(glazed){
          const disk=(r,col,dx=0,dy=0)=>{c.fillStyle=col;c.beginPath();c.arc(dx,dy,r,0,2*pi);c.fill()}
          disk(11,'#5f5958');disk(9,'#181515');disk(7,random()<.8?'#645468':'#4c5250');disk(3,'#8c828b',1,-3)
          for(let n=0;n<6;n++){c.rotate(pi/3);disk(1.6,'#999181',14)}
        }else{
          c.rotate((i+j)%2?pi/4:-pi/4)
          c.fillStyle='#181715';c.fillRect(-14,-3,30,8)
          c.fillStyle='#8c8274';c.fillRect(-15,-4,30,6)
          c.fillStyle='#5d5753';c.fillRect(-15,-2,30,5)
        }
        c.restore()
      }
      // Tarnish, worn edges and pits in the plate. Wrap on both axes.
      for(let i=0;i<4400;i++){
        const x=random()*256,y=random()*256,sz=random()*1.7+.4
        c.fillStyle=i%3?'#150f0a59':'#dcb5925a'
        c.fillRect(x,y,sz,sz*.54)
      }
      for(let i=0;i<27;i++){
        c.fillStyle=i%3?'#531d0c24':'#0e0d0a31'
        c.beginPath();c.arc(16+random()*224,16+random()*224,3+random()*12,0,pi*2);c.fill()
      }
    })
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.repeat.setScalar(glazed?2.15:3.7)
    return floorMaterial({map:tex,bumpMap:tex,bumpScale:.0016,roughness:.61,metalness:.28})
  }
  const plate=[ironSheet(false),ironSheet(true)]
  for(const m of [lids,...plate])m.onBeforeCompile=s=>{
    k.shared?.shopLight?.bind(s)
    k.weather?.bind(s,'iron')
    k.night?.ground(s)
  }

  // Chipped joints fracture near the curb. Paint and high-water marks
  // are small isolated transparent patches, never a repeated road tile.
  const faultMap=paint(512,512,c=>{
    c.lineJoin='round'
    c.lineCap='round'
    function crack(x,y,a,n,w){
      const pts=[[x,y]]
      for(let i=0;i<n;i++){
        const theta=a+1.9*(random()-.5)+.32*Math.sin(i*.28)
        const length=3+random()*8
        x+=length*Math.cos(theta);y+=length*Math.sin(theta)
        if(x<9||x>502||y<9||y>502)break
        pts.push([x,y])
        if(n>38&&i>4&&random()<.052)crack(x,y,a+1.75*(random()<.5?-1:1),14+24*random(),w*.65)
      }
      for(const [off,t,col] of [[1.8,w*1.6,'#dbd2c661'],[0,w*2.9,'#332d2635'],[0,w,'#282523ae']]){
        c.strokeStyle=col;c.lineWidth=t;c.beginPath()
        for(const [x,y] of pts)c.lineTo(x,y+off)
        c.stroke()
      }
    }
    crack(9,401,-.53,105,1.37)
  })
  const faults=floorMaterial({map:faultMap,transparent:true,depthWrite:false,roughness:.96})
  const decal=new T.PlaneGeometry()

  const repairs=paint(256,256,c=>{
    c.strokeStyle='#f1a259';c.lineWidth=6;c.shadowBlur=4;c.shadowColor='#ecc082'
    c.beginPath();c.moveTo(9,7);c.lineTo(9,216);c.lineTo(118,218);c.lineTo(118,109)
    c.moveTo(55,51);c.lineTo(56,185);c.moveTo(41,66);c.lineTo(54,48);c.lineTo(76,66)
    c.moveTo(148,48);c.lineTo(229,48);c.moveTo(148,62);c.lineTo(229,62)
    c.stroke()
    c.font='30px monospace';c.fillStyle='#e59c54';c.fillText('12’',139,171)
    c.shadowBlur=0
    for(let i=0;i<8400;i++)c.clearRect(random()*256,random()*256,random()*2,random()*3)
  })
  const locate=floorMaterial({map:repairs,transparent:true,opacity:.62,roughness:.91,depthWrite:false})

  return {street,asphalt,flags,dark,plate,faults,decal,locate,disk,lids,iron,seam,
          settProfile:surface,settNoise:noise,settSlab:slab,settRuns:[]}
}

// Historical material shifts follow the frontages. Modern concrete repairs
// and non-Greene sites are approximated using independently seeded runs.
const granite=[0xfff8ee,0xddd9d5,0xf6efe8,0xe3dacf],blue=[0xb8bbc3,0xbebfc1,0x999fab]
const cement=[0xffffff,0xf9f8f5,0xfaf5f0],curbM=[0xc7c4be,0xa9adae,0xcccac0]
const greeneBlue=new Set([51,53,77,81,83,85,87,89,90,91,96,98,100,102,103,105])
const greeneCement=new Set([43,47,49,70,78,79,101,104,106,107,108,109,110,111,115,117,119,121,122,123,125])
const vaultLights=new Set([37,45,56,75,87,90,114])

window.parts.street=function(k,road={}){
  const {T,box,rod,plane,add}=k
  const {street:name='Greene Street',x:X=0,z:Z=0,ry=0,length:L=145,half:H=7.7,asphalt:A=4.35,stone=true,seed=721858}=road
  // DOT repaired the Wooster granite roadbed. Retain the concrete-heavy
  // sidewalk palette stored with these three blocks. The intersections
  // keep the asphalt crossing mesh. See research/pavementWear.md.
  const paved=stone||name==='Wooster Street'
  if(!(L>0&&A>0&&H>A+.3))return
  const random=k.rng(seed>>>0), c=Math.cos(ry), s=Math.sin(ry)
  if(!roadAssets.has(k))roadAssets.set(k,assets(k))
  k.roadAssets=roadAssets.get(k)
  const {street,asphalt,flags,dark,plate,faults,decal,locate,disk,lids,iron,seam}=roadAssets.get(k)
  const greene=/^Greene( Street| St)?$/i.test(name)
  const hero=greene&&Math.abs(L-145)<.2&&Math.abs(X)+Math.abs(Z)<.1
  const choose=a=>a[Math.floor(random()*a.length)]
  const lots=[]
  for(const b of k.buildings||[]){
    if(!Number.isFinite(b.x+b.z+b.w)||b.w<=0)continue
    const across=(b.x-X)*c-(b.z-Z)*s, station=-(b.x-X)*s-(b.z-Z)*c
    if(Math.abs(Math.abs(across)-H)>.72||station<0||station>L)continue
    const side=across<0?-1:1
    const mat=greene?(greeneBlue.has(b.num)?blue:greeneCement.has(b.num)?cement:granite):null
    lots.push({b,side,station,mat})
  }
  lots.sort((a,b)=>a.station-b.station||a.side-b.side)
  k.group(X,0,Z,ry,()=>{
    const shift=hero?0:random()*238
    const covers=paved?[]:null
    if(paved)k.roadAssets.settRuns.push({x:X,z:Z,c,s,length:L,half:A,shift,covers})
    const geo=new T.PlaneGeometry(A*2,L+6.6,1,paved?2:1)
    const meta=[]
    for(let i=0;i<geo.attributes.position.count;i++){
      const pos=geo.attributes.position
      geo.attributes.uv.setXY(i,pos.getX(i),pos.getY(i)+L/2+shift)
      const reach=paved&&i>=2&&i<4?1+L/2+3.3:1
      meta.push(c*reach,s*reach,hero&&paved?-A:A)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(meta,3))
    add(geo,paved?street:asphalt,new T.Matrix4().makeRotationX(-pi/2).setPosition(0,-.145,-L/2))

    // A single shader draws all flags, including bevels, lips and curbs.
    // The kit copies scratch geometry on submission. Only the outer curb
    // has a deep face. The dark subbase closes all joints.
    const tile=new T.BufferGeometry(), tint=new T.Color(), move=new T.Matrix4()
    const attr=(key,n)=>{const a=new T.BufferAttribute(new Float32Array(12*n),n);tile.setAttribute(key,a);return a}
    const pos=attr('position',3),uv=attr('uv',2),colors=attr('color',3),normal=attr('normal',3)
    const faces=[0,1,2,0,2,3]
    for(let ring=0;ring<8;ring++){
      const a=ring,b=(ring&4)+((ring+1)&3)
      faces.push(b,a,a+4,b,a+4,b+4)
    }
    tile.setIndex(faces)
    function flag(side,offset,w,lo,hi,palette,isCurb){
      const d=hi-lo
      if(d<=.012)return
      const x=side*(A+offset+w/2),r=isCurb?.012:.007
      const y=.0028*(random()-.5),gap=.003+random()*.002
      tint.set(choose(palette))
      const tilt=(random()-.5)*.002
      for(let i=0;i<12;i++){
        const sx=[-1,1,1,-1][i&3],sz=[1,1,-1,-1][i&3]
        const chip=i<4?(isCurb?.009:.004)*chips()**3:0
        const xx=sx*(w/2-gap-(i<4?r:0)-chip), zz=sz*(d/2-gap-(i<4?r:0)-chip)
        const yy=i<4?y+tilt*sz:i<8?y+tilt*sz-r*.57:isCurb?-.16:-.017
        pos.setXYZ(i,xx,yy,zz)
        const f=i<4?0:i<8?.25:.707
        normal.setXYZ(i,sx*f,Math.sqrt(Math.max(0,1.-2*f*f)),sz*f)
        uv.setXY(i,offset+w/2+side*xx,i<4?.03:0)
        colors.setXYZ(i,tint.r,tint.g,tint.b)
      }
      add(tile,flags,move.makeTranslation(x,0,-(lo+hi)*.5))
    }
    function row(side,a,b,offset,w,depth,palette,isCurb=false){
      const n=Math.max(1,Math.round((b-a)/depth))
      for(let i=0,t=a;i<n;i++){
        const next=i===n-1?b:a+(b-a)*(i+1)/n+(random()-.5)*.22
        flag(side,offset,w,t,next,palette,isCurb)
        t=next
      }
    }
    const walkWidth=H-A,chips=k.rng(seed+5351)
    for(const side of [-1,1]){
      box(side*((A+H)*.5+.005),-.095,-L/2,walkWidth-.01,.164,L,dark)
      row(side,0,L,0,.23,1.58,curbM,true)
      const parcels=lots.filter(q=>q.side===side)
      let t=0
      for(let i=0;t<L;i++){
        const lot=parcels[i]
        const next=lot?Math.min(L,Math.max(t,lot.station+lot.b.w/2)):Math.min(L,t+8+random()*12)
        const m=lot?.mat||choose(stone?[granite,blue,granite,cement]:[cement,cement,granite])
        const mid=.23+(walkWidth-.23)*(.49+.062*random())
        row(side,t,next,.23,mid-.23,m===cement?1.6:2.05,m)
        row(side,t,next,mid,walkWidth-mid,m===cement?1.6:1.96,m)
        if(next===t&&!lot)break
        t=next
      }
    }
    // A varied saw cut prevents perfectly circular silhouettes against
    // the rough sett bond, while a smaller cover fits the valve plates.
    const ring=new T.CircleGeometry(1,32), valve=new T.CircleGeometry(1,18)
    const pad=ring.attributes.position,rag=k.rng(3503+seed)
    const turn=new T.Matrix4(),sc=new T.Vector3()
    function cover(x,z,r,y,label){
      const small=r<.2
      if(covers&&!small&&y<-.11)covers.push([X+x*c+z*s,Z-x*s+z*c,r+.049])
      turn.makeRotationY(random()*2*pi).multiply(new T.Matrix4().makeRotationX(-pi/2))
      function layer(geometry,radius,top,material){
        const tf=turn.clone().scale(sc.set(radius,radius,1)).setPosition(x,y+top,z)
        add(geometry,material,tf)
      }
      if(!small)for(let i=0;i<32;i++){
        const a=pi*i/16,R=.973+rag()*.077
        pad.setXY(1+i,R*Math.cos(a),R*Math.sin(a))
        if(!i)pad.setXY(33,R,0)
      }
      layer(small?valve:ring,r+(small?.029:.066),small?.003:.002,seam)
      layer(disk[small?3:label],r+(small?.013:.037),.006,lids)
    }
    if(hero){
      for(const [x,z,r,j] of [[-.5,-7.5,.31,0],[1.7,-20,.36,2],[.4,-42,.35,0],[-2.7,-66,.33,1],[1.255,-76.44,.309,2],[-.56,-87,.36,0],[1.8,-106,.31,2],[.4,-126,.35,0],[-.85,-139,.32,1]])cover(x,z,r,-.145,j)
    }else{
      for(let z=5+random()*6;z<L-4;z+=12+random()*10){
        const j=choose([0,0,1,2])
        cover((random()-.5)*(j?A*1.34:1.64),-z,.31+random()*.064,-.145,j)
      }
    }
    for(const side of [-1,1]){
      for(let n=4+random()*9;n<L-3;n+=15+random()*12)cover(side*(A+.60+random()*.33),-n,.128,0,1)
      const sections=Math.max(1,Math.round(L/50)),inset=Math.min(L*.25,2.1)
      if(L>2.1)for(let i=0;i<=sections;i++){
        const z=-inset-i*(L-2*inset)/sections
        const x=(A-.295)*side
        box(x,-.142,z,.585,.012,.958,seam)
        box(side*(A-.005),-.086,z,.018,.11,.82,seam)
        if(greene)box(side*(A+.015),-.022,z,.086,.029,.879,iron)
        for(const d of [-1,1]){
          box(x+d*.275,-.133,z,.031,.019,.96,iron)
          box(x,-.133,z+.457*d,.54,.019,.041,iron)
          box(side*(A-.014),-.088,z+d*.399,.027,.115,.03,iron)
        }
        for(let j=-7;j<=7;j++)box(x,-.133,z+j*.059,.533,.016,.023,iron)
        box(x,-.132,z,.032,.017,.90,iron)
      }
    }
    if(walkWidth>1.4)for(const {b,side,station} of lots){
      if(greene&&[33,43,53,70,79,81,83,78,84,101].includes(b.num))continue
      if(b.w<3||!greene&&random()>.45)continue
      const span=b.w>10?2:1
      for(let i=0;i<span;i++){
        const x=side*(H-.755),z=-station+(span===1?Math.min(b.w*.25,b.w*.5-1.1):b.w*(i-.5)*.58)
        if(z>-.95||z<.95-L)continue
        const m=plate[+(greene&&vaultLights.has(b.num))]
        box(x,.002,z,1.145,.011,1.80,seam)
        for(const d of [-1,1]){
          const mid=z+d*.438
          box(x,.008,mid,1.107,.014,.853,iron)
          plane(x,.0166,mid,1.056,.814,m,0,-pi/2)
          box(x,.017,mid-d*.31,.157,.006,.044,seam)
          for(const h of [-1,1])box(x+side*.532,.017,mid+.29*h,.052,.029,.11,iron)
        }
      }
    }
    // Broken joints and utility markings. A single decal mesh is shared.
    function decalAt(x,y,z,size,angle,m){
      const tr=new T.Matrix4().makeRotationY(angle)
      tr.multiply(new T.Matrix4().makeRotationX(-pi/2)).scale(sc.set(size,size,1))
      add(decal,m,tr.setPosition(x,y,z))
    }
    for(const side of [-1,1])for(let pos=2+random()*2;pos<L-1.5;pos+=3+4*random()){
      const r=Math.min(.63+.93*random(),walkWidth*.45)
      decalAt(side*(A+walkWidth*(.335+.17*random())),.0038,-pos,r,pi*random(),faults)
    }
    if(hero){
      for(const [x,z] of [[1.86,-62.67],[-1.77,-105.4],[-3.67,-38.8]])decalAt(x,-.143,z,.70,random()*.27,locate)
    }else for(let z=7+random()*25;z<L-5;z+=34+random()*50){
      decalAt((random()-.5)*(A*1.5),-.143,-z,.42+random()*.37,random()*pi,locate)
    }
  })
}
window.parts.street.settCourse=settCourse
window.parts.street.settCuts=settCuts
})()




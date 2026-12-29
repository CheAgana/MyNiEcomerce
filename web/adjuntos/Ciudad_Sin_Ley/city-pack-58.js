// districts/pennWalk.js
;;(()=>{
'use strict'
// West 34th Street. Local drawing coordinates match penn.js, the streaming
// centre is shifted by (150, -115). Dimensions and elevations are metres.
;(()=>{
 const {sin,cos,abs,hypot,PI:pi,round,min,max,floor,ceil}=Math,half=pi/2,tau=2*pi,both=[-1,1]
 const bins=[1014387,1014384,1088970,1088971,1014385,1088205,1015191,
    1015217,1015218,1087308,1015193,1015192,1015214,1015211,1015209,1015208,1015207,1015206,1015205,1015203,1015201,1015200,
    1014407,1014408,1014406,1086701,1014402,1014401,1014398,1014392,1013561,1013547].map(String)
 const walls=[]
 const wall=(x,z,X,Z)=>walls.push([x,z,X,Z])
 // Open facade at both street portals. The footprint survey includes
 // two low wings, higher setback walls and a setback plaza on the west.
 wall(-24.06,-129.39,-14.8,-107.04);wall(-14.91,-133.97,21.92,-102.41)
 wall(21.66,-139.78,22.34,-96.45);wall(57.38,-139.78,58.42,-96.45)
 wall(58.19,-147.98,113.98,-88.5)
 const D=12.532,U=D+4.275
 for(let [z,w] of [[-139.78,39.94],[-96.46,31.83]]){
   wall(22,z-.225,w-1.405,z+.225);wall(w+1.405,z-.225,58.24,z+.225)
 }
 wall(35.74,-142.46,36.11,-139.74);wall(43.76,-142.46,44.13,-139.74)
 const colX=[22.61,34.17,45.73,57.29]
 for(let x of colX){
    wall(x-.56,-146.31,x+.56,-145.18)
    wall(x-.56,-91.99,x+.56,-90.84)
 }
 for(let x of [28.39,51.51])wall(x-5.303,-145.884,x+5.303,-143.846)
 for(let x of [25.46,54.47])wall(x-2.25,-139,x+2.25,-136.6)
 wall(22.2,-127.212,42.56,-110.28);wall(47.8,-127.24,57.58,-110.26)
 wall(42.46,-125.46,43.08,-111.51);wall(47.24,-125.46,47.88,-111.51)
 wall(31.97,-125.24,40.97,-120.31)
 wall(27.14,-108.12,37.24,-106.98)
 wall(33.365,-108.823,33.954,-108.096)
 wall(24.28,-102.55,28.56,-99.63)
 wall(46.23,-103.65,55.46,-99.24)
 // Stair and seating obstacles. The open transverse walk remains at x=45.
 wall(40.86,-129.33,51.25,-128.97);wall(40.86,-135.27,51.25,-134.86)
 wall(50.163,-135.31,50.49,-134.723)
 wall(50.128,-136.22,57.55,-135.65)
 wall(50.092,-136.22,50.49,-135.1)

 wall(55.9,-135.62,57.64,-129.33)
 wall(49.832,-129.32,57.58,-128.58)
 // The display fixture rows in the Target entrance hall.
 const TY=14.373,TX=354.616
 for(let s of both){
    wall(TX+3.25*s-.93,-144.58,TX+3.25*s+.93,-139.84)
    wall(TX+2.83*s-1.066,-138.281,TX+2.83*s+1.066,-136.873)
 }
 wall(349,-148.39,TX-1.45,-148.093);wall(TX+1.45,-148.39,392.58,-118.18)
 wall(348.81,-148.415,349.52,-118.171);wall(348.9,-135.345,392.58,-118.06)
 wall(325.76,-115.18,394.54,-88.46);wall(349.2,-118.33,394.55,-115.08)
 wall(-60.3,-143.53,-47.68,-135.37);wall(-60.3,-101.98,-47.68,-93.51)
 for(let z of [-143,-130,-116,-101])wall(118.061,z-3.7,121.91,z+3.7)
 for(let z of [-134.14,-107.25])wall(-41.04,z-2.145,-31.1,z+2.145)
 function block(u,v,y){
   let x=u+150,z=v-115
   if(z< -149||z> -88||x< -62||x>395)return false
   for(let i=0;i<walls.length;i++){
      const p=walls[i]
      if(x>=p[0]&&x<=p[2]&&z>=p[1]&&z<=p[3])return true
   }
   return false
 }
 const nsteps=25,dx=.35,rise=(U-D)/nsteps,start=41.117,end=start+nsteps*dx
 const stair=x=>D+rise*min(nsteps,max(0,ceil((x-start)/dx)))
 function walk(u,v){
    let x=u+150,z=v-115
    if(z< -149||z> -91)return null
    if(x>349&&x<360&&z>=-148.57&&z<=-135.24)return TY
    if(x<22.12||x>57.87)return null
    if(z>=-139.886&&z<=-96.333){
       if(x>=start&&z> -134.976&&z< -129.204)return stair(x)
       return D
    }
    if(abs(x-39.94)<4.112&&z< -139.78&&z>=-142.358)return D-.1505*min(4,max(0,ceil((-141.022-z)/.334)))
    if(abs(x-31.83)<4.016&&z> -96.46&&z<=-93.298)return D-.1505*min(4,max(0,ceil((z+94.634)/.334)))
    return null
 }
 const black=0x181a1b,ink=0x283138,coal=0x35383a,pale=0xe2dacc,cream=0xfaf2dc,white=0xfffdf3,
       red=0xbd1627,navy=0x122c50,blue=0x133c77,cyan=0x018bb0,brass=0xc99c58,silver=0xa9a9a5,
       dark=0x11171e,stone=0xb8b1a5,smoke=0x585750,orange=0xf28226,sage=0x3a5038,green=0x37744a
 const names=['PENN 1','OFFICE HOURS','THE LANDING','1 PENN PLAZA','BLUE RIBBON','Blue Bottle Coffee','LIFE TIME','THE PENN DISTRICT',
  'NEW YORK','WORKLIFE','GUEST SERVICES','01    —    14','15    —    28','29    —    43','44    —    55','LOBBY',
  'ANITA  GELATO','LOS TACOS No. 1','Roberta’s','ROOFTOP DINING','PENN STATION','DUANEreade','CVS  pharmacy','34 ST',
  'PRIMARK','crocs','SUBWAY','34th Street    1  2  3','Bourbon & Branch','DUNKIN’','JIMMY JOHN’S','421',
  'S E P H O R A','Foot Locker','112','SIX : 02','Order Pickup','Checkout','New & now','FOOD AND BEVERAGE DEPT.',
  'CITIBANK','AT&T','450','DSW','DESIGNER SHOE WAREHOUSE','planet fitness','Capital One','Chick-fil-A',
  '225','MADMAN','W 34','SKECHERS','S W A R O V S K I','FAMOUS FOOTWEAR','P A N D O R A','140',
  'THE NEW YORKER','TICK TOCK','D I N E R','TRATTORIA BIANCA','FIVE PENN PLAZA','PNC BANK','WELLS FARGO','NEW YORKER',
  'RETAIL','FIFTEEN','PENN','SEVENTH AVENUE','AVAILABLE','330','SPRING','PENN DISTRICT',
  'Office Hours','Coffee & Pastries','The Landing','The Coffee Bar','MUGS     /     TEA     /     COFFEE','COFFEE','FRESH','33RD STREET',...'NEW YORKER',
  'ROOFTOP BAR','PIZZA + PASTA','LA MAMMA DEL GELATO','A N I T A','ASADA      POLLO','ADOBADA      NOPAL']
 function materials(k,phase,texture,raster){
   const T=k.T,r=k.rng(19090330),C=new T.Color()
   const basic=(map,extra={})=>{
      const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true,...extra})
      m.userData.noShadow=true
      return m
   }
   function tex(w,h,draw,tile=true){
      const m=texture(w,h,c=>draw(c,w,h),true)
      if(tile)m.wrapS=m.wrapT=T.RepeatWrapping
      return m
   }
   function speck(c,w,h,n){
      for(let start=0;start<n;start+=1600)phase(function patina(){
       for(let j=start;j<min(n,start+1600);j++){
          c.fillStyle=r()<.5?'#271e151b':'#fffaee29'
          c.fillRect(w*r(),h*r(),1+r()*4,.477+r()*1.23)
       }
       raster(c)
      })
   }

   const times=window.Landmarks?.timesPlaza,campaign=times?.primeCampaigns?.(k)
   // The 34th Street signs share one small page. The foreground products
   // reuse two original campaigns already decoded for Broadway.
   const northSigns=()=>tex(768,512,c=>{
      phase(function signPainting(){
         const type=(s,x,y,w,font,col='#f8f8f3')=>{
            c.fillStyle=col;c.font=font;c.fillText(s,x,y,w)
         }
         const disc=(x,y,r,col)=>{
            c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
         }
         c.textAlign='center';c.textBaseline='middle'
         c.fillStyle='#13191c';c.fillRect(0,0,768,512)
         c.fillStyle='#11686b';c.fillRect(0,0,432,432)
         disc(216,215,163,'#278482')
         type('DSW',216,228,318,'98px Georgia')
         type('D E S I G N E R   S H O E   W A R E H O U S E',216,474,397,'bold 22px Arial')
         c.fillStyle='#113e68';c.fillRect(432,0,336,336)
         type('LIFE TIME',600,159,294,'bold 49px Arial')
         type('P E N N   1',600,197,167,'bold 26px Arial')
         // Helvetica platform bar with the Seventh Avenue service bullets.
         c.fillStyle='#eeeef0';c.fillRect(439,345,322,2.3)
         type('34 St-Penn Station',539,380,196,'bold 26px Arial')
         for(let j=0;j<3;j++){
            const x=664+38*j
            c.fillStyle='#25525b';c.fillRect(x-16,363,32,32)
            type(String(j+1),x,380,24,'bold 23px Arial')
         }
         c.fillStyle='#32204b';c.fillRect(432,414,336,98)
         for(let j=0;j<12;j++){
            c.save();c.translate(485,462);c.rotate(j*pi/6)
            c.fillStyle='#f9c635';c.fillRect(-5,-41,10,14);c.restore()
         }
         disc(485,462,34,'#f9c635');disc(485,462,29,'#6b438b')
         type('pf',485,462,43,'bold 34px Arial','#ffe363')
         type('planet fitness',639,466,221,'bold 36px Arial')
         raster(c)
      })
      phase(function signsAfterDecode(){
         if(!campaign)return
         times.onCampaign(k,out.station.map,()=>{
            c.save()
            c.drawImage(campaign.img,1027,515,506,506,0,0,432,432)
            c.drawImage(campaign.img,1027,3,506,506,432,0,336,336)
            c.restore()
         })
      })
   },false)
   // The vertical pitch of each name is 64px. The bottom 192px hold
   // four different full-width kitchen walls, a plate and menu artwork.
   const pictures=window.CityCafeStrip?.(k),backgrounds=window.CityRetailWalls?.(k)
   function counterDetails(c){
      phase(function beforeOpening(){
         c.save()
         c.translate(0,768)
         // Full opaque backing even without an image decoder.
         for(let i=0;i<4;i++){
            const x=i*384
            c.fillStyle=['#7b4224','#d3af73','#473428','#bfa985'][i]
            c.fillRect(x,0,384,192)
            for(let j=0;j<4;j++){
               c.fillStyle='#2c2420';c.fillRect(x,39+j*47,384,9)
               for(let q=0;q<17;q++){
                  c.fillStyle=['#c43625','#d99c48','#968057','#c5ae88','#709446'][(q+j+i)%5]
                  c.fillRect(x+q*22+6,16+j*47,15,22)
               }
            }
         }
         c.fillStyle='#942816';c.fillRect(1536,0,192,192)
         c.fillStyle='#fff2df';c.font='900 41px Arial'
         c.fillText('TACOS',1632,75,159);c.fillText('No. 1',1632,123,149)
         c.restore();raster(c)
      })
      phase(function chalkboards(){
         c.save()
         c.translate(1728,768)
         c.textAlign='center';c.textBaseline='middle'
         for(let i=0;i<2;i++){
            c.fillStyle=i?'#15382e':'#fff8e4';c.fillRect(126*i,0,126,192)
            c.fillStyle=i?'#e8c795':'#8f2117'
            c.font=i?'bold italic 29px Georgia':'900 24px Arial'
            c.fillText(i?'Gelato':'LOS TACOS',126*i+63,24,109)
            c.fillRect(i*126+8,42,110,2)
            c.fillStyle=i?'#fff1cd':'#382122'
            const list=i?['PISTACCHIO','STRACCIATELLA','VANIGLIA','NOCCIOLA','CIOCCOLATO','FRAGOLA','LIMONE']:['TACO       5.75','QUESO       6.25','MULA       7.00','TOSTADA       5.75','ASADA       5.75','ADOBADA       5.75','HORCHATA       4.00']
            c.font=i?'14px Georgia':'bold 14px Arial'
            for(let j=0;j<list.length;j++)c.fillText(list[j],126*i+63,60+j*19,111)
         }
         c.translate(286,35)
         c.fillStyle='#d92716';c.beginPath();c.arc(0,0,31,0,tau);c.fill()
         c.strokeStyle='#fdeede';c.lineWidth=1.5;c.beginPath();c.arc(0,0,28,0,tau);c.stroke()
         c.fillStyle='#fff9e5';c.font='italic bold 23px Georgia'
         c.rotate(-.213);c.fillText('Cola',0,0,51)
         c.restore();raster(c)
      })
      phase(function kitchens(){
         pictures?.print(out.title.map,[[2,1536,768,192,192]])
         backgrounds?.print(out.title.map,[[2,0,768,384,192],[1,384,768,384,192],[5,768,768,384,192],[9,1152,768,384,192]])
      })
   }
   function entryGlass(){
      const glass=basic(null,{transparent:true,opacity:.16,depthWrite:false})
      glass.forceSinglePass=true
      glass.customProgramCacheKey=()=>'Penn plaza 33 casements 2'
      glass.onBeforeCompile=s=>{
         window.CityLocalGlass?.(k,s,true)
         const head='varying vec3 pNormal; varying vec3 pPosition; varying vec3 pSight;\n'
         s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            pPosition=(modelMatrix*vec4(position,1.)).xyz;
            pSight=(modelViewMatrix*vec4(position,1.)).xyz*mat3(viewMatrix);
            pNormal=mat3(modelMatrix)*normal;`)
         s.fragmentShader=head+s.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 eye=normalize(pSight),n=normalize(pNormal);
            if(dot(eye,n)>0.)n=-n;
            vec3 rr=reflect(eye,n);
            float slope=clamp(abs(dot(eye,n)),.013,1.);
            float sheen=pow(1.-slope,3.22);
            float up=smoothstep(.144,.732,rr.y);
            vec3 sky=mix(vec3(.104,.127,.153),vec3(.41,.532,.657),up),image=sky;
            #ifdef CITY_LOCAL_GLASS
            if(abs(n.y)<.204){
               vec2 proj=vec2(dot(rr.xz,vec2(n.z,-n.x)),rr.y)/max(.143,slope);
               image=mirrorVista(pPosition,n,proj,sky,sky,.967);
            }
            #endif
            diffuseColor.a=.18+.208*up+.446*sheen;
            outgoingLight=image*vec3(.85,.918,.931)+vec3(.017,.019,.016);
            #include <opaque_fragment>`)
      }
      return glass
   }
   const title=()=>tex(2048,960,c=>{
     c.save();c.scale(1,.8)
     c.textAlign='center';c.textBaseline='middle'
     for(let start=0;start<names.length;start+=6)phase(function lettering(){
      for(let i=start;i<min(start+6,names.length);i++){
       const s=names[i]
        let x=128+256*(i%8),y=40+80*floor(i/8)
        c.fillStyle='#fff'
        c.font=([18,47,72,73].includes(i)?'italic bold 65px Georgia':[4,24,32,43,52,54,60].includes(i)?'54px Georgia':[0,1,7,16,31,37,40,46,56].includes(i)?'57px Arial':'900 58px Arial')
        if(i===24)c.font='56px Arial'
        if(i===25)c.font='bold 77px Arial'
        if(i===93||i===92)c.font='58px Georgia'
        if(i<80||i>=90)c.fillText(s,x,y,247)
        else{c.save();c.translate(x,y);c.scale(4.275,1);c.fillText(s,0,0);c.restore()}
      }
      raster(c)
     })
     phase(function pitch(){c.restore()})
     counterDetails(c)
   },false)
   // Eight bays by eight floors in each swatch. Mullions and sunshades
   // at street level are separate solids. Upper office light is baked.
   const tower=()=>tex(1024,1024,c=>{
     for(let j=0;j<8;j++)phase(function towerFloor(){
      for(let i=0;i<8;i++){
        let x=i*128,y=j*128,v=r(),q=r()
        c.fillStyle='#20282e';c.fillRect(x,y,128,128)
        c.fillStyle='#38434a';c.fillRect(x+1,y+1,127,2)
        for(let a=0;a<2;a++){
           let u=x+a*64
           c.fillStyle=C.set([0x445863,0x304755,0x314553,0x47616a][floor(r()*4)]).getStyle()
           c.fillRect(u+4,y+6,59,91)
           c.fillStyle=q>.65?'#90a2a51f':'#1a1c2043'
           c.fillRect(u+5,y+6,58,4+floor(v*64))
           if(q<.47){
             c.fillStyle=q<.28?'#ffeaba':'#d2eeff'
             c.fillRect(u+8,y+18,49,2)
             c.fillRect(u+8,y+32,43,1.634)
           }
           c.fillStyle='#131b2282';c.fillRect(u+2,y+89,60,7)
           c.fillStyle='#7997a999';c.fillRect(u+2,y+4,1.5,122)
           c.fillStyle='#111b26';c.fillRect(u+59,y+2,5,124)
        }
        c.fillStyle='#b0bcc366';c.fillRect(x+1,y+98,126,1.764)
      }
      raster(c)
     })
   })
   const brick=()=>tex(1024,1024,c=>{
     for(let j=0;j<6;j++)phase(function brickFloor(){
      for(let i=0;i<6;i++){
         let x=i*1024/6,y=j*1024/6
         c.fillStyle='#f6e7d5';c.fillRect(x,y,171,171)
         for(let q=0;q<42;q++)for(let k=0;k<10;k++){
            c.fillStyle=r()<.5?'#77594517':'#29180516';c.fillRect(x+k*18,y+q*4,17,3.42)
         }
         c.fillStyle='#624e3f';c.fillRect(x+31,y+24,112,124)
         c.fillStyle='#293137';c.fillRect(x+34,y+27,106,117)
         for(let q=0;q<2;q++){
            let u=x+38+q*51,t=r()
            c.fillStyle=C.set(0x283d47).multiplyScalar(.83+t*.99).getStyle()
            c.fillRect(u,y+31,46,109)
            c.fillStyle=t<.16?'#f0cd8bcb':'#b9bab5a3';c.fillRect(u,y+31,46,t<.38?64*r():4)
            c.fillStyle='#191f20';c.fillRect(u,y+80,46,4)
         }
         c.fillStyle='#e0d6c5';c.fillRect(x+25,y+147,120,6)
         c.fillStyle='#544438';c.fillRect(x+25,y+153,120,4)
         c.fillStyle='#16151547';c.fillRect(x+31,y+22,111,7)
      }
      raster(c)
     })
     speck(c,1024,1024,33034)
   })
   const panel=()=>tex(1024,512,c=>{
      for(let i=0;i<4;i++)phase(function poster(){
        let x=i*256
        c.save();c.beginPath();c.rect(x,0,256,512);c.clip()
        c.fillStyle=['#225654','#da7d47','#44568c','#c1293e'][i];c.fillRect(x,0,256,512)
        for(let j=0;j<18;j++){
           c.fillStyle=i===1?'#fffaf227':i===3?'#f8ecec1d':'#36b7d41d'
           c.beginPath();c.arc(x+280*sin(i*2+j*.047),360+180*cos(j*.11),310-j*14,0,tau);c.fill()
        }
        c.fillStyle='#141219e0'
        c.beginPath();c.arc(x+147,136,45,0,tau);c.fill()
        c.beginPath();c.moveTo(x+64,528);c.lineTo(x+87,237);c.quadraticCurveTo(x+160,104,x+207,217);c.lineTo(x+286,551);c.closePath();c.fill()
        c.font='bold 44px Arial';c.fillStyle='#fff';c.fillText(['MIDTOWN','S P R I N G','STREET','NYC'][i],x+12,355,222)
        c.font='16px Arial';c.fillText('N E W   Y O R K',x+14,381)
        c.restore()
        raster(c)
      })
   },false)
   // Most of the vertical flutes are narrower than a pixel at the other
   // curb. Mip the pressings together and model just the folded sheet edges.
   const rain=()=>tex(256,256,c=>phase(function pressedAluminium(){
      const noise=k.rng(15034)
      for(let j=0;j<8;j++){
         const x=j*32
         c.fillStyle=j%2?'#1588a0':'#13839b';c.fillRect(x,0,32,256)
         c.fillStyle='#0d6e85';c.fillRect(x+2,0,8,256)
         c.fillStyle='#219bb0';c.fillRect(x+10,0,14,256)
         c.fillStyle='#47aab8';c.fillRect(x+10,0,2,256)
         c.fillStyle='#1b90aa';c.fillRect(x+24,0,3,256)
      }
      c.fillStyle='#084457';c.fillRect(0,0,256,1.15)
      c.fillStyle='#68adb4';c.fillRect(0,1.3,256,.84)
      for(let j=0;j<296;j++){
         c.fillStyle=noise()<.54?'#fffff812':'#202f3d10'
         c.fillRect(noise()*256,noise()*256,.272+1.724*noise(),.484+67*noise())
      }
      raster(c)
   }))
   const deck=()=>tex(512,512,c=>{
      phase(function platform(){
        c.fillStyle='#ae9378';c.fillRect(0,0,512,512)
        for(let y=0;y<8;y++)for(let x=0;x<5;x++){
          c.fillStyle=C.set(0xf9e4cb).multiplyScalar(.81+.18*r()).getStyle();c.fillRect(x*128-64*(y%2),y*64,127.56,63.55)
        }
        for(let i=0;i<1804;i++){
           c.fillStyle=r()<.5?'#45291b14':'#fffbe81a'
           c.fillRect(512*r(),512*r(),r()*63,.19+r()*.922)
        }
        raster(c)
      })
      speck(c,512,512,5002)
   })
   const market=()=>tex(512,256,c=>{
      phase(function marketStalls(){
        for(let j=0;j<5;j++){
          let y=51*j
          c.fillStyle='#66483a';c.fillRect(0,y,512,54)
          for(let x=0;x<512;x+=16){
             let h=25+16*r()
             c.fillStyle=['#e9cb95','#9a3852','#a2d8db','#ed725a','#fec046','#ddf0e2','#637a89'][floor(r()*7)]
             c.fillRect(x,y+43-h,15,h)
             c.fillStyle='#ffeeeaad';c.fillRect(x+2,y+45-h,11,7);c.fillRect(x+1,y+46-h,2,h-6)
             c.fillStyle='#44261886';c.fillRect(x+2,y+54-h,9,2);c.fillRect(x+11,y+55-h,3,h-15)
          }
          c.fillStyle='#ecdccc';c.fillRect(0,y+43,512,6);c.fillStyle='#c22622';for(let i=0;i<13;i++)c.fillRect(i*40,y+44,10,4)
        }
        raster(c)
      })
   })
   // Back-lit displays in the three storefront types. The optical depth
   // comes from a counter and individual glass bays in front of this strip.
   const rooms=()=>tex(1024,768,c=>{
      const fill=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)}
      for(let i=0;i<3;i++)phase(function interior(){
         let y=i*256
         let grad=c.createLinearGradient(0,y,0,y+256)
         grad.addColorStop(0,i===0?'#261712':'#3d362c')
         grad.addColorStop(.34,i===1?'#7ea5b1':'#ba8554')
         grad.addColorStop(.67,i===1?'#345462':'#976948')
         grad.addColorStop(1,'#231f20');fill(0,y,1024,256,grad)
         for(let j=0;j<44;j++)fill(j*24,y,2,256,'#20161644')
         for(let j=0;j<18;j++)fill(j*59+7,y+30,28,3,'#fff9bf')
         if(i===0){
            for(let j=0;j<8;j++){
               let x=3+j*128
               fill(x,y+54,121,53,j%3===1?'#c73f22':'#1a1e1e')
               for(let p=0;p<4;p++){
                  fill(x+11,y+66+11*p,45+39*r(),3,'#faf0c3')
                  fill(x+94,y+66+11*p,18,2,'#faf0c3')
               }
               if(j%2)fill(x,y+128,114,47,'#515859')
               for(let n=0;n<6;n++)fill(x+17*n,y+154-r()*16,12,25,r()<.5?'#e3c79a':'#9b452a')
               fill(x,y+172,128,8,'#eddbcb')
               fill(x,y+181,128,37,'#995232')
               for(let n=0;n<28;n++)fill(x+4*n,y+181,1,37,'#4b261e')
            }
            for(let j=0;j<6;j++){
               let x=78+166*j
               fill(x,y,2,52,'#231f19')
               c.fillStyle='#161515';c.beginPath();c.arc(x,y+60,20,pi,tau);c.fill()
               fill(x-17,y+60,34,3,'#ffebb9')
            }
         }
         if(i===1){
            for(let j=0;j<9;j++){
               let x=15+114*j
               fill(x,y+62,107,103,j%3?'#3e5563':'#93a6a5')
               fill(x+2,y+63,103,7,'#edeee5')
               fill(x+42,y+63,2,97,'#1a1f1f')
               fill(x+12,y+127,55,19,'#1f292f')
               fill(x+3,y+148,94,26,'#896549')
               fill(x+7,y+145,93,5,'#f9f3e9')
               fill(x+69,y+157,35,32,'#27282b')
            }
         }
         if(i===2){
            for(let j=0;j<16;j++){
               let x=j*65
               fill(x,y+51,59,81,j%2?'#d3c6ac':'#43332e')
               for(let h=0;h<3;h++)fill(x,y+65+25*h,59,3,'#f3dfbf')
               fill(x,y+157,64,4,'#d7c3aa')
               for(let n=0;n<9;n++){
                 fill(x+7*n,y+168,7,24+r()*28,['#6c7893','#d3cfbd','#20252b','#a56c3a','#c59778'][floor(r()*5)])
                 fill(x+7*n,y+157,1.3,12,'#27231c')
               }
            }
         }
         for(let j=0;j<6;j++)fill(j*191,y,9,256,'#231e1e55')
        raster(c)
      })
      speck(c,1024,768,5461)
   })
   const led=()=>tex(512,256,c=>{
     // Raster the 2px LED cells in one write. Same sRGB rounding as
     // Color.getStyle, without 65,536 CSS parses and canvas commands.
     const pixels=c.createImageData(512,256),bytes=pixels.data
     let row=0
     function strip(){
       const stop=row+16
       for(let i=row;i<stop;i++)for(let j=0;j<512;j+=2){
         const a=.5+.5*sin(j*.019+i*.038+2*sin(i*.054-j*.012)),b=.5+.5*cos(i*.057-j*.022)
         const rgb=C.setRGB(.034+.31*b*b,.069+.46*a,.144+.636*a*a).getHex(),p=4*(512*i+j)
         bytes[p]=bytes[p+4]=rgb>>>16
         bytes[p+1]=bytes[p+5]=(rgb>>>8)&255
         bytes[p+2]=bytes[p+6]=rgb&255
         bytes[p+3]=bytes[p+7]=255
       }
       row=stop
       if(stop===256)c.putImageData(pixels,0,0)
     }
     for(let i=0;i<16;i++)phase(strip)
   })
   const leaf=()=>tex(256,256,c=>phase(function foliage(){
      for(let j=0;j<480;j++){
         let x=128+106*cos(j*.53)*sqrt0(r()),y=128+103*sin(j*1.18)*sqrt0(r())
         if((x-128)**2+(y-128)**2>120**2)continue
         c.fillStyle=C.set(0x87a656).multiplyScalar(.21+.73*r()+.16*(256-y)/256).getStyle()
         c.beginPath();c.ellipse(x,y,4+3*r(),7+6*r(),tau*r(),0,tau);c.fill()
      }
      function sqrt0(v){return Math.sqrt(v)}
   }),false)
   function paving(map){
   const marble=basic(map)
   marble.onBeforeCompile=s=>{
     s.fragmentShader='varying vec3 pp;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 d=(cameraPosition.xz-pp.xz);
       vec2 off=pp.xz+vec2(960.997216,3091.081998);
       vec2 xp=vec2(.9980321,-.0627054),zp=vec2(.0627054,.9980321);
       vec2 p=vec2(dot(xp,off),dot(zp,off))+vec2(150.,-115.);
       vec2 r=p-vec2(dot(xp,d),dot(zp,d))*1.31/max(.5,cameraPosition.y-pp.y);
       float q=abs(mod(r.x-22.61,11.56)-5.78);
       float doors=exp(-.021*pow(abs(r.y+140.),2.))*smoothstep(.34,.98,5.78-q);
       float ceiling=.76*exp(-.17*pow(abs(r.y+128.3),2.));
       float edge=smoothstep(0.,2.4,min(abs(p.y+139.78),abs(p.y+96.46)));
       diffuseColor.rgb*=.63+.19*edge;
       diffuseColor.rgb+=vec3(.291,.353,.395)*doors+vec3(.42,.288,.131)*ceiling;
     `)
     s.vertexShader='varying vec3 pp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       pp=(modelMatrix*vec4(position,1.)).xyz;`)
   }
   return marble
   }
   // Preserve atlas paint order, including the single seeded random
   // stream. A cancelled job must never publish a partial material set.
   const out={}
   const paint=[
     function lettering(){out.title=basic(title(),{alphaTest:.33});out.entry=entryGlass()},
     function windows(){
        out.tower=new T.MeshStandardMaterial({map:tower(),roughness:.34,metalness:.15,vertexColors:true})
        // PENN 1's old two-light office bays have a 1.53 m pitch. Use the
        // dark metal curtain, with separate shades and ceiling reflections.
        out.office=window.CityParkCurtain?.(k,1)
     },
     function masonry(){out.brick=new T.MeshStandardMaterial({map:brick(),roughness:.79,vertexColors:true})},
     function posters(){
        out.flute=new T.MeshStandardMaterial({map:rain(),metalness:.172,roughness:.437})
        out.retail=backgrounds
        out.campaign=window.CityFashionStrip?.(k)
        if(out.campaign)out.paper=out.campaign.lightbox()
        else out.paper=basic(panel())
     },
     function concourse(){const floor=deck();out.deck=paving(floor);out.oak=basic(floor)},
     function stock(){out.stock=basic(market())},
     function interiors(){out.rooms=basic(rooms())},
     function display(){out.led=basic(led())},
     function station(){out.station=basic(northSigns())},
     function foliage(){out.leaf=basic(leaf(),{alphaTest:.404});out.lit=basic(null)}
   ]
   for(const step of paint)phase(step)
   return out
 }
 function build(k,b,lod=0){
   const {T,box:B,group:G,plane:F,rod:R}=k,near=!lod,far=lod>=2,mat=(name,c)=>far?c:k.finish(name)
   if(!far&&!k.shared.pennWalk)return k.sharedSheets('pennWalk',materials,()=>build(k,b,lod))
   const height=(x,z)=>k.height?.(b.x+(x-150)*cos(b.ry)+(z+115)*sin(b.ry),b.z-(x-150)*sin(b.ry)+(z+115)*cos(b.ry))||11.93
   const blackGlass=mat('smoke',0x243542),glass=mat('glass',0x395263),clear=mat('shopglass',0x486576),ash=mat('ashlar',stone)
   const m=far?{}:k.shared.pennWalk,r=k.rng(19090330),M=new T.Matrix4(),C=new T.Color()
   const Q=new T.PlaneGeometry(),jewel=new T.IcosahedronGeometry(1,0)
   Q.setIndex([0,1,2,0,2,3]);Q.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
   function quad(a,b,c,d,col,MAT,U=1,Y=1,u=0,v=0,right=v){
      const A=Q.attributes
      C.set(col)
      for(let j=0;j<4;j++){
         A.position.setXYZ(j,...[a,b,c,d][j])
         const f=[a,b,c,d][j][3]??1
         A.color.setXYZ(j,C.r*f,C.g*f,C.b*f)
      }
      A.uv.array.set([u,v,U,right,U,Y,u,Y]);Q.computeVertexNormals()
      k.add(Q,MAT||col)
   }
   const tile=(x,y,z,w,h,col,M,u=0,v=0,U=w/5.418,H=h/4.336)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,M,U,H,u,v)

   function sign(i,x,y,z,w,h,c=white){
      if(far)return
      const u=(i%8)/8,v=1-(floor(i/8)+1)/15
      tile(x,y,z,w,h,c,m.title,u+.0006,v+.001,u+.1244,v+.0656)
   }
   function board(index,x,y,z,w,h){
      const [u,v,U,V]=[[0,0,432,432],[432,0,768,336],[432,336,768,414],[432,414,768,512],[0,432,432,512]][index]
      tile(x,y,z,w,h,white,m.station,(u+1.5)/768,1-(V-1.5)/512,(U-1.5)/768,1-(v+1.5)/512)
   }
   function print(i,x,y,z,w,h){
      if(far)return
      if(m.campaign)return tile(x,y,z,w,h,white,m.paper,...m.campaign.uv([1,2,0,3,4,5][i],w/h))
      const j=i%4
      tile(x,y,z,w,h,white,m.paper,j*.25+.001,.001,(j+1)*.25-.001,.999)
   }
   const face=(x,y,z,w,h,c)=>tile(x,y,z,w,h,c,m.lit)
   const floorTile=(x,y,z,w,d,c,map=m.oak)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,map,w/4.16,d/4.12)
   const put=(g,x,y,z,c)=>{k.add(g,c,M.makeTranslation(x,y,z));g.dispose()}
   const gem=(x,y,z,w,h,d,c)=>k.add(jewel,c,M.makeScale(w,h,d).setPosition(x,y,z))
   const beam=([x,y,z],[a,b,c],w,d,C)=>B((x+a)/2,(y+b)/2,(z+c)/2,hypot(a-x,b-y,c-z),w,d,C,Math.atan2(z-c,a-x),0,Math.atan2(b-y,hypot(a-x,c-z)))
   function arch(x,y,z,W,H,d,color,t=16){
      let p=[x+W,y,z]
      for(let j=1;j<=t;j++){
        const a=j*pi/t,q=[x+W*cos(a),y+H*sin(a),z]
        beam(p,q,d,d,color);p=q
      }
   }
   const line=(x,y,z,w,h,d)=>B(x,y,z,w,h,d,m.lit)
   const rect=(x,z,X,Z,base,top,c)=>B((x+X)/2,(base+top)/2,(z+Z)/2,X-x,top-base,Z-z,c)
   const plaque=(i,x,y,z,w,h,c,f=white)=>{B(x,y,z,w,h,.192,c);sign(i,x,y,z+.103,w*.862,h*.884,f)}
   function planter(x,y,z,w,d,tree=false){
      B(x,y+.174,z,w,1.072,d,ash)
      if(!near)return
      B(x,y+.71,z,w-.192,.065,d-.192,0x342a1f)
      B(x,y+.676,z,w+.112,.118,d+.126,stone)
      for(let i=0;i<14;i++){
         const X=x+(w-.77)*(r()-.5),Y=y+.803+r()*.224,Z=z+(d-.732)*(r()-.5),H=.61+.377*r(),C=r()<.6?0x9cb286:0xf1eac9
         for(let j=0;j<3;j++)G(X,Y,Z,i*2.4+j*pi/3,()=>tile(0,0,0,1.172,H,C,m.leaf,0,0,1,1))
      }
      for(let j=0;j<ceil(w/.54);j++)for(let s of both)G(x-w/2+.38+j*.504,y+.876,z+s*(d*.5-.39),sin(2.37*j+s)*.493,()=>{
         tile(0,0,0,.922,.61+.131*cos(j+s),0xabc19e,m.leaf,0,0,1,1)
      })
      if(tree){
         R(x,y+.643,z,x+.065,y+3.663,z,.068,0x584337,6)
         for(let i=0;i<6;i++){
           let t=i*tau/6,X=x+.754*cos(t),Z=z+.77*sin(t),Y=y+2.97+.92*r()
           R(x,y+1.694,z,X,Y,Z,.031,0x534438,5)
           for(let j=0;j<3;j++)G(X,Y,Z,t+j*pi/3,()=>tile(0,0,0,2.023,2.041,cream,m.leaf,0,0,1,1))
         }
         for(let j=0;j<4;j++)G(x,y+4.067,z,j*pi/4,()=>tile(0,0,0,2.074,2.572,cream,m.leaf,0,0,1,1))
      }
   }
   // Procedural curtain-wall atlas over real setbacks. Keep near solids
   // at the low levels, but one face per plane at upper-window scale.
   function tower(x,z,X,Z,y,h,col,office=false,exposed=15,rib=false){
      rect(x,z,X,Z,y,h,col)
      if(far)return
      const tall=h-y
      for(let [i,a,u,v,w] of [[1,pi,(x+X)/2,z,X-x],[2,0,(x+X)/2,Z,X-x],[4,half,X,(z+Z)/2,Z-z],[8,-half,x,(z+Z)/2,Z-z]]){
        if(!(exposed&i))continue
        G(u,y,v,a,()=>{
           const n=max(1,round(w/(office?3.057:3.21))),l=max(1,round(tall/(office?3.814:3.689))),bw=(w-.262)/n,dh=tall/l
           if(office&&m.office)tile(0,tall/2,.087,w-.231,tall-.085,white,m.office,0,0,n/4,l/8)
           else tile(0,tall/2,.087,w-.231,tall-.085,office?0xffffff:col,office?m.tower:m.brick,0,0,n/(office?8:6),l/(office?8:6))
           if(near&&rib){
              for(let j=0;j<=n;j++){
                 const x=(j-n/2)*bw
                 B(x,tall/2,.117,office?.122:.364,tall-.08,.313,office?ink:col)
                 if(office)B(x+bw*.5,tall/2,.098,.053,tall-.075,.135,ink)
              }
              for(let f=0;f<l;f++)B(0,(f+.15)*dh,.128,w-.117,.18,.171,office?ink:col)
           }
        })
      }
   }
   function front(x,z,a,w,id,c=black,h=4.9,opts={}){
      const {hi=height(x,z),paper,offset=0,farColor=ink}=opts
      G(x,hi,z,a,()=>shop(w,id,c,h,paper,offset,farColor))
   }
   function shop(w,id,c=black,h=4.9,paper,offset=0,farColor=ink){
      B(0,h/2-.24,-.118,w-.037,h+.54,.253,far?farColor:blackGlass)
      if(far)return
      const band=h*.215
      B(0,h-band*.5,.197,w-.069,band,.192,c)
      if(id!==24&&id!==25)sign(id,0,h-band*.5,.302,min(w*.828,max(1.916,names[id].length*band*.508)),band*.83)
      if(!near)return
      const n=max(2,round((w-2.51)/2.365)),bw=(w-2.504)/n,L=round(n/2)
      const food=[1,4,5,28,29,30,47,49,57,58,59].includes(id)
      const retail=[24,25,32,33,43,44,51,52,53,54].includes(id)
      const type=food?0:retail?2:1
      // One surveyed lease, one continuous room. Windows, doors and fanlight
      // share the same register and aisle layout from every approach.
      const j=({1:37,4:21,5:15,21:4,22:4,28:18,29:34,30:11,47:20,49:9,57:21,58:21,59:17})[id]
         ??(retail?[1,25,33][id%3]:12)
      const room={x:offset,w:w-.046,h:h*.77,j,seed:round(w*700)+id*1273,entrySide:0}
      const bay=(x,y,z,w,H,lo=0)=>window.CityShopDepth?.bay?.(k,x,y,z,w,H,room,lo)
      for(let i=0;i<n;i++){
         let x=-w/2+(i+.5)*bw+(i>=L?2.504:0)
         const U=(i%4)/4,V=1-(type+1)/3
         const depth=bay(x,h*.386,.037,bw-.028,h*.769)
         if(!depth)tile(x,h*.386,.037,bw-.028,h*.769,0xe6ded5,m.rooms,U,V+.001,U+.25,V+.331)
         let display=false
         if(retail&&paper!==undefined&&i%4===1&&id!==25){
            const H=h*.48,W=bw-.333
            B(x,h*.397,.078,W+.094,H+.105,.047,ink)
            print((paper+i+2)%6,x,h*.397,.118,W,H)
            for(let s of both)B(x+s*W*.354,h*.7,.064,.015,h*.132,.022,steelTone)
            display=true
         }
         else if(!depth&&(id===21||id===22))tile(x,h*.342,.076,bw-.146,h*.57,pale,m.stock,0,0,bw*.4,1)
         else if((id===20||id===26)&&i%3===0){
            face(x,h*.452,.097,bw-.197,h*.258,ink)
            sign(id,x,h*.486,.112,bw-.364,.462)
            face(x,h*.377,.119,bw-.286,.059,red)
            display=true
         }
         if(!depth||display)F(x,h*.379,.237,bw-.082,h*.728,m.entry)
         B(x-bw*.5,h*.39,.164,.086,h*.804,.226,ink)
      }
      const u=-w/2+L*bw
      for(let s of both){
         B(u+s*1.226,h*.39,.164,.104,h*.808,.217,ink)
         B(u+s*.066,1.541,.086,.048,3.101,.117,silver)
         B(u+s*.214,1.313,.219,.036,.782,.065,silver)
         B(s*(w/2-.052),h*.381,.158,.139,h*.825,.291,coal)
      }
      const high=h*.77
      if(bay(u,1.524,.046,2.411,3.048)){
         if(high>3.208)bay(u,(3.127+high)*.5,.047,2.419,high-3.127,3.127)
         for(let s of both)for(let y of [.976,1.647])B(u+s*.214,y,.172,.057,.045,.112,silver)
         for(let y of [1.066,1.143])B(u,y,.101,2.309,.021,.027,0xacb4ae)
      }else F(u,1.525,.092,2.384,3.036,clear)
      B(u,3.102,.147,2.412,.071,.216,silver)
      B(0,.087,.108,w-.096,.205,.286,coal)
      B(0,h-band-.04,.317,w-.073,.085,.358,coal)
      B(0,h-band-.102,.427,w-.264,.024,.055,m.lit)
   }
   // Leave the existing open passage between the jambs. Two fixed revolving-door
   // assemblies flank the walk-in opening within the solid side panels.
   const steelTone=0x888780
   function revolving(side){
      const rho=1.011,center=side*2.682
      G(center,0,.035,0,()=>{
         put(new T.CylinderGeometry(1.14,1.141,.207,24),0,3.004,0,silver)
         put(new T.CylinderGeometry(1.096,1.096,.042,24),0,2.889,0,ink)
         put(new T.CylinderGeometry(1.092,1.092,.066,24),0,.034,0,coal)
         R(0,.05,0,0,2.937,0,.081,steelTone,8)
         for(let i=0;i<3;i++){
            const a=2*pi*i/3+side*.462
            G(0,0,0,a,()=>{
               tile(.535,1.464,0,.93,2.704,pale,m.entry)
               B(.986,1.47,0,.043,2.739,.035,silver)
               B(.533,.147,0,.921,.148,.071,steelTone)
               B(.531,2.808,0,.935,.067,.086,coal)
               for(let j of both)B(.599,1.024,j*.077,.68,.045,.044,silver)
            })
         }
         const at=(r,a,y)=>[r*sin(a),y,r*cos(a)]
         for(let d of both){
            for(let j=0;j<7;j++){
               const a=d*(.79+j*.223),b=d*(.79+(j+1)*.223)
               quad(at(rho,a,.053),at(rho,b,.053),at(rho,b,2.898),at(rho,a,2.898),white,m.entry)
               for(let y of [.137,2.773])beam(at(rho,a,y),at(rho,b,y),.069,.054,steelTone)
               beam(at(rho+.033,a,1.217),at(rho+.033,b,1.217),.019,.016,cream)
               if(j%3===0)B(rho*sin(a),1.466,rho*cos(a),.044,2.811,.044,silver)
            }
         }
         for(let j=-2;j<=2;j++)line(.36*j,2.858,.407,.124,.018,.095)
      })
   }
   function doorHead(d){
      // A mat inset in the top tread, with satin walking strips.
      B(0,.028,.539,2.773,.054,.981,ink)
      for(let i=-6;i<=6;i++)B(0,.058,.531+i*.069,2.616,.01,.021,smoke)
      B(0,3.312,.693,7.922,.184,1.095,ink)
      B(0,3.316,1.224,7.903,.084,.066,steelTone)
      B(0,3.435,.498,7.773,.047,1.12,silver)
      for(let j=-4;j<=4;j++)line(.819*j,3.212,1.023,.478,.023,.079)
      for(let s of both){
         B(s*1.574,1.628,.101,.137,3.24,.241,ink)
         B(s*1.49,1.592,.184,.034,3.148,.058,brass)
         B(s*1.568,1.253,.346,.214,.353,.094,coal)
         line(s*1.568,1.374,.402,.116,.032,.013)
         sign(15,s*1.562,1.162,.404,.144,.058,white)
         const x=2.677*s
         B(x,3.808,.082,1.717,.647,.168,ink)
         sign(s<0?1:2,x,3.832,.184,1.554,.305,cream)
         for(let i=0;i<(d>0&&s<0?2:5);i++){
            const q=d>0?.002:.013
            B(s*(4.004+i*2.653),3.257,.142+q,2.51,.044,.039,0x4c5359)
         }
      }
      for(let j=-2;j<=2;j++)line(1.361*j,3.192,.806,.71,.025,.064)
   }
   function floweringBed(x,y,z,w,d){
      const rng=k.rng(35733+round(139*x))
      // Tufts follow the exposed face of the long planter. The flower
      // heads and their stems share a small cut of the existing leaf map.
      for(let s of both){
        B(x,y+.258,z+s*(d/2+.006),w+.026,.626,.019,0xa39887)
        B(x,y+.134,z+s*(d/2+.013),w-.046,.067,.032,0x504943)
        B(x,y+.601,z+s*(d/2+.022),w+.009,.057,.053,0x706354)
        B(x,y+.723,z+s*(d/2+.076),w+.193,.128,.142,pale)
        for(let j=1;j<7;j++){
           const X=x+w*(j/7-.5)
           B(X,y+.368,z+s*(d/2+.025),.022,.482,.017,0x716858)
        }
      }
      for(let i=0;i<44;i++){
        const u=x+(rng()-.5)*(w-.526),v=z-.801+rng()*.463
        const h=y+1.019+rng()*.481+.094*sin(i*.54),a=i*1.724
        for(let j=-1;j<=1;j++){
           const t=a+j*1.63,l=.133+rng()*.167
           const p=[u+l*cos(t),h-.102+rng()*.092,v+l*sin(t)]
           quad([u-.036,y+.76,v],[u+.031,y+.76,v],p,[p[0]-.008,p[1],p[2]+.011],
             [0x496927,0x63813d,0x647739][i%3],m.lit)
        }
        for(let j=0;j<3;j++){
           const t=a+j*2.094,r=.063+rng()*.041
           const X=u+r*cos(t),Y=h+.031*rng(),Z=v+r*sin(t)
           const c=[0xebb74d,0xfae4b4,0xd66054,0x9469b5,0xd6899c][(i/5|0)%5]
           for(let p=0;p<3;p++){
              const g=t+p*2.094,a=cos(g)*.039,b=sin(g)*.039
              quad([X,Y-.021,Z],[X+a-b*.723,Y+.018,Z+b+a*.723],[X+a*1.368,Y+.037,Z+b*1.368],
                [X+a+b*.639,Y+.018,Z+b-a*.639],c,m.lit)
           }
        }
      }
   }
   function entry(x,z,d){
     // d is -1 at 34th and +1 at Plaza 33.
     G(x,D,z,d>0?0:pi,()=>{
       let w=d>0?3.994:4.1,t=d>0?1.826:1.242
       for(let j=0;j<4;j++){
          B(0,-.495-j*.1505,t+j*.334+.167,w*2,.69,.334,coal)
          B(0,-.144-j*.1505,t+j*.334+.334,w*2-.011,.021,.017,silver)
       }
       B(0,-.485,t/2,w*2,.97,t,coal)
       for(let s of both){
          let q=s*(w-.216)
          R(q,0,.432,q,.974,.432,.031,silver)
          R(q,.974,.432,q,.974,t,.033,silver)
          R(q,.974,t,q,.401,t+1.356,.033,silver)
          R(q,-.551,t+1.319,q,.427,t+1.319,.032,silver)
       }
       for(let side of both){
          const w=(side<0)===(d>0)?x-22.2:57.79-x
          let count=round((w-3.846)/1.734)
          const edge=side*(w+3.846)/2
          tile(edge,4.743,.018,w-3.846,9.49,white,m.entry)
          tile(side*2.678,6.332,.017,2.297,6.356,white,m.entry)
          for(let j=0;j<=count;j++){
             const X=side*(3.846+j*(w-3.846)/count)
             B(X,4.716,.008,.092,9.558,.209,ink)
             B(X-.024,4.763,.116,.021,9.392,.022,0x52565b)
          }
          B(edge,.092,0,w-3.846,.192,.24,coal)
          B(side*1.494,6.342,.014,.099,6.349,.235,ink)
          for(let y of [.178,1.132,1.218])B(edge,y,.057,w-3.885,.017,.026,0x9e9d93)
          revolving(side)
       }
       B((39.964-x)*d,3.256,.004,35.493,.179,.286,ink)
       plaque(0,0,3.872,.104,3.622,.939,black,0xffe8b3)
       tile(0,6.965,0,2.97,5.122,white,m.entry)
       doorHead(d)
     })
   }
   function lobby(){
      // An open floor through the core, not a 2D door overlay.
      if(!near){rect(21.694,-139.78,58.11,-96.45,10.82,D+10.92,far?coal:glass);return}
      rect(21.614,-139.78,22.215,-96.45,10.22,D+11.1,ash)
      rect(57.654,-139.78,58.294,-96.45,10.21,D+11.12,ash)
      rect(22.18,-139.783,57.733,-96.45,10.83,D-.011,coal)
      floorTile(39.968,D,-118.12,35.674,43.343,pale,m.deck)
      entry(39.94,-139.78,-1);entry(31.83,-96.46,1)
      for(let [x,z] of [[25.46,-137.8],[54.47,-137.8],[26.44,-101.12]])planter(x,D,z,4.438,2.154,true)
      B(39.947,D+9.652,-118.12,35.718,.51,43.338,black)
      for(let j=0;j<7;j++){
         let x=23.117+5.567*j
         B(x,D+9.158,-118.12,.488,.616,43.299,ink)
         if(j<6)for(let z of [-134.215,-102.364]){
            B(x+2.777,D+9.302,z,5.143,.192,10.723,0x604638)
            for(let i=-5;i<=5;i++)B(x+2.777+i*.449,D+9.164,z,.211,.138,10.674,0xa67547)
            line(x+2.541,D+9.011,z,.061,.044,10.618)
         }
         for(let f of [-138.172,-135.219,-132.217,-129.278,-108.319,-104.273,-100.624,-98.11])
            line(x+.113,D+8.821,f,.111,.046,.113)
      }
      for(let z of [-136.49,-128.32,-109.61,-101.14]){
         for(let x of [23.32,56.57]){
            B(x,D+4.631,z,1.336,9.303,1.307,ink)
            B(x,D+4.631,z-.667,1.239,9.293,.032,coal)
         }
      }
      G(22.256,D,-132.423,half,()=>{
         B(0,4.368,0,9.724,8.793,.165,ink)
         tile(0,4.338,.092,9.425,8.108,0xf6d5a6,m.rooms,0,.668,1,.996)
         for(let i=-2;i<=2;i++)B(i*1.84,4.387,.117,.102,8.739,.165,coal)
         plaque(1,0,3.717,.297,8.762,.942,ink)
      })
      // Two elevator cores around the pedestrian route and oak soffits.
      for(let [x,X] of [[22.236,42.421],[47.916,57.714]]){
         rect(x,-127.182,X,-110.29,D,D+9.644,ash)
         for(let side of both){
            let W=X-x+.4,z=side<0?-127.18:-110.292
            G((x+X)/2,D,z,side<0?pi:0,()=>{
               B(0,4.161,1.21,W,.76,2.73,0x93592f)
               B(0,3.717,1.114,W-.141,.113,2.423,m.lit)
               for(let j=0;j<23;j++)B(0,3.614,.056+.107*j,W-.278,.139,.066,0xb1713e)
               tile(0,2.001,.027,W-.499,3.973,cream,m.oak)
               for(let j=0;j<floor(W/4.98);j++){
                 let u=(j+.5-floor(W/4.98)/2)*4.642
                 B(u,1.514,.087,2.376,3.042,.088,black)
                 B(u,1.444,.192,.024,2.84,.026,coal)
                 for(let t of both)B(u+t*.562,1.444,.149,1.102,2.888,.063,silver)
                 sign(11+j%4,u,3.321,.084,1.774,.339,black)
                 B(u+1.353,1.446,.092,.139,.45,.073,coal)
               }
               B(0,4.434,2.427,W-.044,.782,.476,0xc18750)
               tile(0,4.434,2.675,W-.056,.767,0xc59166,m.oak)
               tile(0,6.776,0,W-.532,3.548,0xbda08b,m.rooms,0,.335,W/15,.665)
               for(let i=1;i<W;i+=2)B(i-W/2,6.912,.024,.082,4.234,.091,black)
               B(0,4.886,2.384,W-.044,.059,.059,black)
               F(0,5.367,2.387,W-.08,1.102,clear)
            })
         }
      }
      for(let s of both){
        for(let i=0;i<6;i++){
           let x=45.196+s*2.452,z=-124.729+i*2.567
           B(x,D+1.863,z,.121,3.731,2.541,i%2?0x99735a:0x8f6a4b)
           line(x-s*.108,D+1.762,z-1.001,.039,3.286,.04)
        }
      }
      B(45.195,D+3.967,-118.721,5.755,.332,17.166,coal)
      for(let s of both)G(45.195,D,-118.721+s*8.627,s>0?0:pi,()=>{
         B(0,6.719,0,5.338,5.44,.115,ink)
         tile(0,6.487,.073,5.168,4.666,stone,m.rooms,0,.335,.555,.665)
         for(let j of [-1,0,1])B(1.711*j,6.541,.129,.072,5.08,.169,black)
      })
      for(let i=0;i<12;i++)line(45.173,D+3.79,-126.637+1.42*i,3.711,.073,.059)
   }
   function socialStair(){
      if(!near)return
      // Existing near group owns these seats. All positions are within
      // the built-in seating or staff side of the counter, off the aisle.
      function occupant(x,y,z,a,role,seat=0,talk=true){
        if(!k.frame||!k.parent?.userData)return
        const f=k.frame().elements,queue=k.parent.userData.diners??=[]
        queue.push([f[12]+x*f[0]+z*f[8],f[14]+x*f[2]+z*f[10],Math.atan2(f[8],f[10])+a,
          f[13]+y,seat,false,.157,talk,role])
      }
      // Ascending illuminated risers, framed video wall and upper seating.
      for(let i=0;i<nsteps;i++){
        let x=start+i*dx,y=D+(i+1)*rise
        B(x+dx*.5,y-.197,-132.091,dx,.394,5.682,stone)
        G(x-.012,y-.083,-132.092,-half,()=>{
           let v=i/nsteps
           tile(0,0,0,5.616,.146,white,m.led,0,v,1,v+1/nsteps)
        })
      }
      B(53.73,U-.34,-132.079,7.756,.678,6.128,0x9e6646)
      floorTile(53.745,U,-132.084,7.79,6.168,0xbe7f4d)
      for(let s of both){
         let z=-132.073+2.761*s
         R(start,D+.896,z,end,U+.896,z,.04,brass)
         R(end,U+.896,z,55.87,U+.896,z,.039,brass)
         for(let i of [0,5,10,15,20,25])R(start+i*dx,D+i*rise,z,start+i*dx,D+.902+i*rise,z,.032,ink,6)
         for(let x of [51.24,53.14,55.79])R(x,U,z,x,U+.909,z,.031,ink,6)
         B(53.671,U+.223,z,7.511,.442,.117,coal)
      }
      B(45.619,D+6.417,-135.187,10.112,5.627,.323,ink)
      face(45.486,D+6.58,-135.014,9.223,4.85,0x152d3b)
      tile(42.894,D+6.58,-134.993,3.643,4.838,white,m.led,0,0,.739,1)
      sign(7,47.362,D+6.934,-134.989,4.579,.918)
      sign(1,47.316,D+6.182,-134.988,3.483,.456,0xd9ad79)
      G(57.348,U,-132.076,-half,()=>{
          B(0,1.88,-.212,6.154,3.751,.338,black)
          for(let j=0;j<3;j++){
             const y=.349+j*.392,z=1.067-j*.464
             B(0,y*.5,z,5.513,y,.481,stone)
             B(0,y-.047,z+.243,5.493,.053,.018,brass)
             for(let t=-2;t<=2;t++)B(t*1.082,y+.041,z,1.019,.087,.448,navy)
          }
          occupant(-1.082,0,1.036,.093,null,.433)
          occupant(0,0,1.033,-.171,null,.433)
          occupant(1.082,.392,.585,-.088,null,.433,false)
          plaque(2,0,2.524,.048,4.667,.826,black,0xffdf97)
      })
      for(let t of both){
         const z=-132.098+t*2.887
         beam([start,D-.108,z],[end,U-.116,z],.223,.146,ink)
         beam([start,D-.225,z],[end,U-.231,z],.073,.156,m.lit)
         beam([start,D+.47,z],[end,U+.47,z],.77,.046,clear)
      }
      // The landing is on piers, with a slatted oak wall and a graphic
      // on each side rather than a blank solid divider.
      for(let i=0;i<18;i++){
          B(50.196,D+1.954,-134.914+i*.331,.13,3.893,.147,0xa67342)
      }
      B(50.349,D+1.965,-132.092,.189,3.941,5.775,ink)
      G(50.054,D,-132.091,-half,()=>{
        face(0,2.121,.11,4.064,2.317,ink)
        sign(2,0,2.326,.125,3.132,.548,white)
        sign(1,0,1.817,.127,2.671,.294,brass)
      })
      B(51.346,D+1.829,-129.176,1.588,3.682,.51,ink)
      G(51.538,D,-129.18,pi,()=>plaque(15,0,2.031,.374,1.239,.491,black))
      // Coffee and concierge toward the Plaza 33 door.
      G(50.841,D,-101.08,pi,()=>{
        occupant(-1.774,0,.949,-.117,'clerk',0,false)
        occupant(.664,0,.932,.086,'register')
        B(0,1.972,0,9.163,3.93,.454,0x724729)
        tile(0,1.863,.242,8.831,2.013,stone,m.stock,0,0,2,1)
        B(0,.489,1.856,8.96,.979,1.133,cream)
        B(0,1.005,1.854,9.119,.091,1.231,ink)
        B(0,.47,2.411,8.832,.899,.076,0x975831)
        tile(0,.454,2.454,8.669,.687,0xe49c64,m.oak)
        for(let j=0;j<69;j++)B(-4.337+j*.127,.471,2.468,.028,.879,.024,0x663717)
        line(0,.91,2.451,8.946,.024,.027)
        // Tapered pendants over the customer side, with baffles and brass collars.
        B(0,3.941,1.449,9.255,.205,2.61,ink)
        for(let j=-2;j<=2;j++){
           const x=j*1.75
           R(x,2.824,1.976,x,3.907,1.976,.011,ink,5)
           R(x,2.714,1.976,x,2.856,1.976,.058,brass,8)
           put(new T.CylinderGeometry(.077,.247,.191,10),x,2.649,1.976,black)
           R(x,2.531,1.976,x,2.558,1.976,.199,m.lit,10)
        }
        // Espresso bar with grinder hoppers, takeaway cups and a glass
        // refrigerated case. The fixtures stay within the old counter.
        for(let x of [-3.54,-3.083]){
          B(x,1.277,1.688,.344,.452,.437,silver)
          R(x,1.499,1.688,x,1.814,1.688,.124,0x4c3326,9)
          R(x,1.805,1.688,x,1.84,1.688,.142,ink,9)
        }
        B(-2.159,1.314,1.79,1.196,.51,.608,silver)
        B(-2.159,1.378,2.102,1.106,.267,.073,black)
        sign(77,-2.159,1.392,2.146,.714,.16,cream)
        for(let j=0;j<5;j++){
           let x=-.984+j*.192
           R(x,1.051,1.88,x,1.264+.063*(j%3),1.88,.066,cream,7)
           R(x,1.182,1.88,x,1.249,1.88,.072,0xa96b36,7)
        }
        B(.37,1.213,1.737,.083,.334,.088,silver)
        B(.37,1.423,1.748,.453,.294,.067,coal)
        tile(.37,1.423,1.786,.418,.261,0xb5c7d9,m.led)
        for(let h of [1.118,1.406,1.695]){
           B(2.697,h,1.881,3.013,.042,.835,h>1.56?black:silver)
           line(2.704,h-.026,2.213,2.96,.021,.026)
           if(h>1.56)continue
           for(let j=0;j<10;j++){
              let x=1.414+j*.284
              gem(x,h+.103,2.016,.119,.081,.123,j%3?0xc78847:0x93562d)
              B(x,h+.079,2.238,.143,.051,.019,cream)
           }
        }
        for(let d of both)B(2.697+d*1.474,1.402,2.271,.044,.62,.044,black)
        F(2.691,1.404,2.289,2.903,.557,clear)
        plaque(72,0,3.353,.319,5.132,.828,coal)
        plaque(76,2.991,2.565,.297,2.497,.39,black,cream)
        plaque(73,-2.993,2.565,.297,2.497,.39,black,cream)
      })
      // The street-facing side of the island has a backlit menu and a
      // glazed display, visible directly from Plaza 33.
      G(50.841,D,-100.833,0,()=>{
         tile(0,1.955,0,9.131,3.88,0xc18655,m.oak)
         for(let i=-24;i<=24;i++)B(.185*i,1.925,.026,.046,3.843,.059,0x694329)
         B(0,1.911,.082,8.327,2.892,.061,black)
         tile(-2.781,1.938,.122,2.581,2.516,white,m.stock,0,0,.493,1)
         tile(2.781,1.938,.121,2.581,2.516,white,m.stock,.501,0,1,1)
         sign(72,0,2.151,.131,2.53,.581,cream)
         sign(73,0,1.674,.131,2.088,.331,0xffcc86)
         B(0,3.486,.207,8.642,.083,.323,black)
         line(0,3.442,.257,8.516,.037,.108)
      })
      G(57.583,D,-101.982,-half,()=>{
        B(0,5.878,0,7.392,4.843,.117,coal)
        tile(0,5.71,.074,7.152,4.262,0xffc99d,m.rooms,0,.666,1,.998)
        for(let j=-2;j<=2;j++)B(j*1.374,5.933,.107,.092,4.663,.093,ink)
        for(let x of [-2.527,2.527])B(x,3.77,.944,.086,.094,1.792,ink)
        plaque(9,0,3.497,1.853,6.642,1.128,black)
        line(0,2.915,1.855,6.643,.044,.107)
      })
      for(let x of [29.79,34.213]){
         const z=-107.317
         B(x,D+1.28,z,.271,.171,.186,black)
         B(x,D+1.426,z,.033,.392,.043,brass)
         B(x,D+1.592,z,.511,.286,.043,coal)
         tile(x,D+1.592,z+.027,.468,.244,0xf9dfbb,m.led)
      }

      B(32.013,D+.554,-107.564,10.092,1.113,1.278,ash)
      B(32.013,D+1.157,-107.564,10.283,.102,1.462,silver)
      occupant(33.661,D,-108.586,.162,'desk')
      sign(10,32.014,D+.593,-106.908,4.293,.476,ink)
      for(let i of [-2,2])B(32.013+i,D+1.478,-107.562,.763,.464,.163,black)
   }
   // Four actual counter rooms. Entry returns are set behind the original
   // property line. The walkable edge and the approach to Penn are unchanged.
   const serve=(i,x,y,z,w,h,c=white)=>{
      const a=[0,384,768,1152,1536,1728,1854,1980,2048]
      tile(x,y,z,w,h,c,m.title,(a[i]+1.5)/2048,i===7?125/960:1.5/960,(a[i+1]-1.5)/2048,190.5/960)
   }
   const gelato=0x153d34,honey=0xd8b88b
   function bulb(x,y,z,drop,col){
      B(x,y-drop*.5,z,.023,drop,.023,black)
      B(x,y-drop-.044,z,.063,.093,.067,col)
      face(x,y-drop-.134,z,.156,.125,0xffd89c)
   }
   function cases(w,x,taco,variant){
      const base=taco?0x904425:gelato
      // Toe recess, fluted cabinetry and a deep, lit counter top.
      B(x,.15,-1.155,w-.122,.262,.716,ink)
      B(x,.499,-1.127,w,.647,.807,base)
      tile(x,.51,-.705,w-.064,.58,taco?0xd69353:0x316556,m.oak,.011,.03,w*.288,.551)
      for(let i=0;i<=floor(w*2);i++)face(x+w*(i/floor(w*2)-.5),.51,-.691,.012,.588,taco?0x663c22:0x152c22)
      B(x,.86,-1.12,w+.08,.09,.894,taco?silver:cream)
      face(x,.814,-.656,w-.035,.025,0xffdaa1)
      // Brushed-steel serving bins or two cooled gelato runs.
      const palette=taco?[0x8ca039,0xb73e16,0xdbb077,0x8f3011,0xf5ecda,0x3b733d]:
          [0xf6dcb3,0xb69060,0xd87b79,0x805b40,0xc5c284,0x632d14,0xe4944b,0xeee2cc]
      const n=max(3,round(w/(taco?.53:.391))),dx=(w-.13)/n
      for(let i=0;i<n;i++){
         const q=x+dx*(i-(n-1)/2),c=palette[(i+variant)%palette.length]
         face(q,.946,-.799,dx-.026,.102,0x898780)
         const yy=taco?.998:1.044
         gem(q,yy,-.991,dx*.51,taco?.065:.126,.247,c)
         if(!taco)gem(q+.041,yy+.02,-1.257,dx*.443,.126,.173,palette[(i+4+variant)%palette.length])
         if(i%2)B(q+.053,yy+.123,-1.038,.021,.195,.026,cream,0,-.327,-.18)
      }
      const edge=taco?silver:brass
      for(let s of both)B(x+s*(w*.5-.032),1.169,-.757,.041,.544,.04,edge)
      B(x,1.431,-.834,w,.036,.263,edge)
      F(x,1.168,-.729,w-.061,.488,m.entry)
      const q=x+(variant%2?-1:1)*(w*.5-.556)
      if(taco){
         for(let j=0;j<3;j++){
            let u=q+(j-1)*.183
            B(u,1.554,-.861,.106,.221,.107,[red,cream,green][j])
            B(u,1.706,-.861,.037,.091,.038,cream)
         }
      }else{
         B(q,1.478,-.842,.874,.064,.166,honey)
         for(let j=0;j<4;j++){
            const u=q+(j-1.5)*.187
            const v=1.737+.037*(j%3)
            // Stacked waffle cones with differently exposed rolled rims.
            quad([u-.019,1.49,-.775],[u+.019,1.49,-.775],[u+.073,v,-.775],[u-.073,v,-.775],0xd89847,m.lit)
            for(let l=0;l<3;l++)face(u,v-l*.049,-.767,.15-l*.016,.013,0xf7c672)
         }
      }
   }
   function servery(u,w,taco,side,east){
      if(w<2.912)return
      const id=taco?side<0?3:0:side<0?1:2
      const wide=w>5.52
      serve(id,u,2.091,-2.694,w,3.813,taco?0xe2d2c2:0xe6d4b8)
      face(u,3.876,-2.579,w,.135,0x352d29)
      face(u,3.777,-2.527,w-.188,.042,0xffdea9)
      for(let x of both)B(u+x*(w*.5-.106),2.134,-2.469,.179,4.285,.425,taco?0x994732:0x9a7e51)
      const len=min(5.341,w-.412),sidePos=u+side*(w-len)*.423
      cases(len,sidePos,taco,(east?3:0)+(side<0?0:1))
      const trim=taco?silver:brass,wall=taco?0xb54426:gelato
      if(taco&&side===1){
         const q=u+(wide?.58:0)
         // Flue to the kitchen hood with baffles over the hot plate.
         B(q,3.221,-2.14,1.047,1.863,.421,silver)
         B(q,2.547,-2.127,2.34,.44,.574,smoke)
         for(let j=0;j<13;j++)face(q+(j-6)*.165,2.535,-1.824,.079,.314,0xb1a69a)
         face(q,2.294,-1.845,2.266,.041,0xffe1bd)
      }
      if(wide){
         const q=u-side*(w*.5-.635)
         B(q,1.101,-1.178,.957,2.173,.757,wall)
         face(q,1.207,-.787,.887,1.778,0x2d2b2a)
         for(let j=0;j<5;j++){
            face(q,.426+j*.342,-.727,.839,.023,0xffe2ba)
            for(let i=0;i<4;i++){
               const x=q+(i-1.5)*.189
               face(x,.555+j*.342,-.767,.122,.204,[0xbd2612,0x5f7b37,0xff9d3d,0xe5cc7b][(i+j)%4])
               face(x,.551+j*.342,-.756,.118,.047,0xffe0ae)
            }
         }
         F(q,1.194,-.711,.866,1.794,m.entry)
      }
      const menuX=u+side*(w*.5-.812)
      B(menuX,2.574,-.584,.993,1.456,.068,wall)
      serve(taco?5:6,menuX,2.575,-.539,.928,1.38)
      if(taco&&side===-1&&!east){
         B(menuX,1.297,-.562,.97,.994,.072,red)
         serve(4,menuX,1.299,-.514,.916,.919)
      }
      if(!taco){
         sign(92,u,3.161,-.568,w*.489,.241,0xffe1a3)
         for(let s of both){
            const x=u+s*w*.372
            B(x,2.264,-1.529,.055,2.53,.052,trim)
         }
         arch(u,2.688,-1.532,w*.372,.854,.046,trim,12)
      }
      const n=round(w/1.59)
      for(let j=0;j<n;j++){
         const x=u+w*((j+.5)/n-.5)
         const drop=taco?.882:.887+.46*(j%2)
         bulb(x,4.168,-1.305,drop,trim)
         if(taco)B(x,4.103-drop,-1.306,.371,.108,.364,wall)
         else gem(x,4.004-drop,-1.33,.192,.187,.199,honey)
      }
   }
   function plazaFront(x,z,a,w,taco){
      const y=height(x,z),e=19.05-y,east=!!a,trim=taco?black:gelato,edge=taco?silver:brass
      G(x,y,z,a,()=>{
         // The actual street slopes down Seventh Ave. Keep the fascia level
         // and let the lower edge of the stone plinth absorb the grade.
         B(0,e-.226,-1.408,w-.025,.446,3.135,ink)
         B(0,4.321,-1.423,w-.021,.196,3.159,trim)
         const h=e-4.81
         B(0,4.373+h*.5,.121,w-.06,h,.274,trim)
         B(0,4.376+h*.5,-1.422,w-.041,h,2.774,trim)
         const cy=4.373+h*.5
         if(taco){
            face(0,cy,.275,w-.178,h-.116,0xfff6e3)
            sign(17,0,cy,.29,min(6.11,w*.483),min(.947,h*.811),0x191512)
            for(let s of both){
               serve(7,s*(w*.5-.649),cy,.291,.737,.737)
               sign(s<0?94:95,s*w*.317,cy,.296,w*.147,.339,0x1e1813)
            }
         }else{
            face(0,cy,.276,w-.149,h-.117,0x122e28)
            sign(93,0,cy+.12,.29,4.196,.613,0xffdd99)
            sign(92,0,cy-.297,.29,3.657,.231,0xf5deb2)
            for(let s of both)face(s*(w*.25+1.115),cy,.291,w*.5-3.405,.023,honey)
         }
         B(0,4.305,.224,w-.052,.104,.691,trim)
         face(0,4.273,.58,w-.161,.032,taco?white:honey)
         B(0,-.234,-1.278,w-.061,.566,2.929,coal)
         if(!near){serve(taco?3:1,0,2.247,.068,w-.066,3.926);return}
         const rooms=[]
         const width=2.193,door=(east?-1:1)*(w>12?1.187:.219),post=width*.5
         B(0,.066,-1.197,w-.11,.028,2.338,taco?stone:pale)
         for(let s of both){
            const left=door+s*post,u=(left+s*w*.5)*.5,nw=w*.5-post-door*s
            const n=round(nw/1.58)
            B(s*(w*.5-.073),2.176,-1.343,.138,4.329,3.143,trim)
            B(u,.139,.041,nw,.513,.358,trim)
            face(u,.412,.227,nw-.153,.045,edge)
            F(u,2.296,.138,nw-.13,3.796,m.entry)
            for(let j=0;j<=n;j++){
               const q=left+s*j*(nw-.071)/n
               B(q,2.318,.129,.079,3.943,.255,trim)
               if(!taco)face(q,2.309,.273,.018,3.793,honey)
               if(j===n||j===0)continue
               B(q,4.057,.313,.226,.051,.398,trim)
               face(q,4.018,.514,.124,.046,0xffdeb2)
            }
            B(left,1.668,-.158,.144,3.583,.563,trim)
            B(left-s*.166,1.598,-.183,.051,3.039,.131,edge)
            // Keep door meeting rails behind the property line. Fine handrails
            // on the street side sit in front of the reflected image.
            B(door+s*.053,1.527,-.173,.081,3.127,.099,trim)
            B(door+s*.203,1.352,-.012,.041,1.051,.052,edge)
            for(let l of both)B(door+s*.207,1.352+l*.418,-.082,.029,.038,.177,edge)
            rooms.push(function counterRoom(){servery(u,nw-.164,taco,s,east)})
         }
         F(door,1.7,-.173,width-.164,2.841,m.entry)
         F(door,3.742,.129,width-.127,.88,m.entry)
         B(door,3.183,-.021,width+.085,.125,.546,trim)
         B(door,1.561,-2.581,width,3.329,.094,smoke)
         serve(taco?2:1,door,1.681,-2.521,width-.094,3.123,0xb59c86)
         face(door,.742,-.103,width-.193,.056,taco?white:brass)
         sign(taco?17:93,door,2.512,-.097,1.672,.219,taco?white:honey)
         face(door,3.167,.26,width-.021,.018,0xffdba5)
         B(0,3.578,.148,w-.146,.139,.221,trim)
         // Fine joint between the customer line and the stone threshold.
         for(let j=0;j<round(w/.913);j++){
            const X=w*((j+.5)/round(w/.913)-.5)
            face(X,.222,.238,.014,.278,taco?0x282827:0x2c4638)
         }
         for(let j=-2;j<=2;j+=2)face(door+j*.286,3.151,.256,.419,.019,0xffc783)
         if(k.phases)k.phases(...rooms)
         else for(let fn of rooms)fn()
      })
   }
   function gardenTable(x,z,j){
      // Folded striped fabric, with a short hanging hem and an actual
      // daylight gap under the vent. No texture or per-frame animation.
      const y=2.871+.037*(j%3),radius=j%2?1.688:1.851
      const edge=(a,h,r)=>[x+r*cos(a),y+h,z+r*sin(a)]
      B(x,1.416,z,.057,2.951,.059,0x775537)
      for(let i=0;i<16;i++){
         const a=i*tau/16,b=(i+1)*tau/16,col=i%2?cream:0x136748
         const u=edge(a,-.529,radius),v=edge(b,-.529,radius)
         quad(u,v,edge(b,-.038,.109),edge(a,-.038,.109),col,m.lit)
         quad(u,edge(a,-.664,radius),edge(b,-.664,radius),v,i%2?0xd8cdae:0x17432e,m.lit)
      }
      gem(x,y+.011,z,.161,.131,.163,0x3f5437)
      B(x,.817,z,2.291,.116,.941,0xbd8150)
      for(let s of both){
         B(x,.479,z+s*.852,2.294,.089,.346,0xac784c)
         B(x+.766*s,.409,z,.071,.844,1.826,ink)
      }
      for(let r of [-.69,.732]){
         B(x+r,.947,z,.121,.184,.121,0xb97847)
         gem(x+r,1.084,z,.205,.139,.168,green)
      }
   }
   function roofGarden(x,z,a,w,number){
      G(x,19.114,z,a,()=>{
         B(0,-.143,-2.513,w,.297,5.238,ink)
         B(0,1.155,.018,w,.079,.121,black)
         B(0,.163,-.016,w,.102,.113,black)
         if(!near){F(0,.626,0,w,1.142,clear);return}
         const n=round(w/1.636),step=w/n
         F(0,.657,-.008,w,1.047,m.entry)
         for(let i=0;i<=n;i++)B((i-n*.5)*step,.62,.023,.048,1.154,.097,ink)
         const d=w/number
         for(let j=0;j<number;j++){
            const q=d*(j-(number-1)*.5)
            gardenTable(q,-2.364-j%2*.303,j)
            B(q,.369,-.35,d*.681,.552,.476,0x4e4134)
            for(let v=0;v<7;v++){
               const X=q+(v-3)*d*.092,t=.813+.157*sin(v*12.69+j)
               gem(X,t,-.348,d*.098,.346,.271,[0x648937,0x526d29,0x33532c][(v+j)%3])
               if(v%3)gem(X+.091,t+.131,-.137,.078,.076,.079,v%2?0xd65143:0xf4c366)
            }
         }
         const span=w/max(1,round(w/5.783))
         for(let i=0;i<=round(w/span);i++){
            const x=i*span-w*.5
            B(x,1.811,-.461,.069,3.542,.069,black)
            if(!i)continue
            // String lights follow the sag of a stretched cable.
            const at=t=>[x-span+t*span,3.542-.91*t*(1-t),-.46]
            for(let j=1;j<=7;j++){
               beam(at((j-1)/7),at(j/7),.018,.022,black)
               const [X,Y,Z]=at(j/7)
               bulb(X,Y,Z,.059,black)
            }
         }
      })
   }
   function robertas(x,z,a,w){
      G(x,19.087,z,a,()=>{
         B(0,.22,-1.581,w-.048,.477,3.451,ink)
         B(0,6.504,-1.512,w-.034,.263,3.47,black)
         B(0,6.263,.099,w+.115,.191,.629,coal)
         B(0,3.316,-3.064,w-.026,6.242,.111,ink)
         if(near){
            const count=3,d=(w-.189)/count
            for(let i=0;i<count;i++){
               const q=d*(i-(count-1)*.5)
               serve([0,2,3][i],q,2.173,-2.985,d-.056,3.579,0xd1b296)
               B(q,1.156,-1.586,d-.167,1.443,.618,0x765134)
               face(q,1.851,-1.259,d-.169,.056,0xffc380)
               for(let s of both){
                  const v=q+s*d*.246
                  bulb(v,6.317,-1.914,2.872,brass)
                  B(v,3.386,-1.932,.48,.114,.48,0xba7846)
                  B(v,2.964,-1.152,.048,5.873,.051,black)
                  B(v,5.947,-1.288,.176,.264,3.057,coal)
               }
               face(q,4.068,-2.914,d-.193,.052,0xffae70)
               B(q,5.319,-2.639,d-.17,.67,.628,smoke)
               face(q,5.169,-2.303,d-.34,.101,0x635f59)
            }
         }
         const n=round(w/1.573),bw=w/n
         F(0,3.297,.114,w-.066,5.895,near?m.entry:glass)
         for(let i=0;i<=n;i++)B((i-n*.5)*bw,3.315,.125,.086,5.958,.242,ink)
         B(0,4.778,.176,w-.079,.103,.174,black)
         B(0,1.282,.168,w-.074,.096,.174,black)
         // Raised letters on two horizontal rails in front of the glass.
         const size=a?8.277:9.562
         for(let y of [2.972,3.791])B(0,y,.278,size,.061,.087,black)
         sign(18,.026,3.321,.346,size,2.146,0x852b1a)
         sign(18,0,3.384,.391,size,2.146,0xff633d)
         sign(19,0,2.216,.37,size*.747,.633,0xff9662)
         if(near){
            if(!a)for(let s of both)sign(s<0?91:90,s*(w*.25+size*.25),3.22,.327,(w-size)*.395,.671,0xff7f48)
            face(0,5.983,.281,w-.231,.017,0x7f5c46)
         }
      })
   }
   function plazaDining(){
      if(far)return
      const stages=[
         function taqueria(){plazaFront(132.198,-88.409,0,10.83,true)},
         function gelateria(){plazaFront(146.411,-88.411,0,17.381,false)},
         function seventhSouth(){plazaFront(165.982,-101.09,half,14.646,false)},
         function seventhNorth(){plazaFront(165.982,-117.56,half,18.106,true)},
         function roofBar(){robertas(147.376,-88.389,0,19.413);robertas(166.012,-100.698,half,13.771)},
         function terrace(){
            roofGarden(132.208,-88.434,0,10.845,2)
            G(132.194,19.151,-93.657,0,()=>{
               for(let s of both)B(s*5.326,3.214,.059,.22,6.611,.299,black)
               B(0,6.436,.177,10.738,.217,.481,black)
               if(!near)return
               for(let j=0;j<6;j++){
                  const x=1.767*(j-2.5)
                  if(j<5)B(x+.88,3.214,.182,.087,6.481,.224,ink)
                  tile(x,5.098,.094,1.699,2.324,0xd2c8ae,m.tower,j*.125,.754,(j+1)*.125,.871)
                  face(x,4.054,.193,1.656,.056,0xffdb95)
               }
               B(0,3.734,.126,10.618,.327,.333,ink)
               for(let j=0;j<2;j++)serve(j?0:2,j?2.62:-2.62,1.849,.144,5.217,3.383)
               F(0,1.85,.193,10.49,3.317,m.entry)
            })
            roofGarden(165.977,-125.119,half,34.423,6)
         }
      ]
      if(k.phases)k.phases(...stages)
      else for(let fn of stages)fn()
   }
   function portico(z,s){
      // Limestone reveal and drained metal kick at both ends of each pier.
      // Set light channels into the soffit directly over the three openings.
      for(let x of colX){
         B(x,11.943,z,1.089,.731,1.091,0x655f56)
         B(x,12.283,z,1.127,.117,1.137,0x9c917d)
         B(x,12.378,z,1.056,.052,1.061,0x554e42)
         B(x,21.499,z,1.133,.254,1.128,0xb8aa98)
         B(x,21.666,z,1.201,.131,1.209,steelTone)
         for(let j of both)B(x+j*.471,16.935,z+s*.51,.014,9.011,.029,0xa79d8f)
      }
      for(let y of [21.774,22.719])B(39.934,y,z+s*.704,36.119,.121,.092,0x877866)
      B(39.934,21.831,z+s*.751,36.137,.142,.049,0xc6bdad)
      B(39.934,21.673,z+s*.522,36.108,.188,.186,0x655748)
      for(let i=0;i<3;i++){
         const X=28.39+i*11.56
         for(let j=0;j<8;j++){
            const x=X+(j-3.5)*1.445
            B(x,21.736,z-s*2.65,1.414,.061,6.137,(j+i)%2?0xafa290:0xb4a998)
         }
         for(let j=0;j<3;j++){
            const v=z-(.793+1.944*j)*s
            B(X,21.677,v,11.55,.079,.152,0x544c40)
            B(X,21.646,v,11.52,.044,.107,0x302a24)
            for(let q=-3;q<=3;q++){
               const x=X+q*1.445
               B(x,21.598,v,.963,.066,.113,0x9c8e74)
               line(x,21.554,v,.838,.024,.082)
            }
         }
         for(let j of both){
            const x=X+j*5.314
            B(x,21.594,z-s*3.091,.067,.121,5.236,0x827360)
            for(let t=1;t<=3;t++)B(x,21.506,z-s*1.51*t,.116,.081,.172,0xa6957b)
         }
      }
      for(let j=0;j<=18;j++){
         const x=21.997+j*1.993
         B(x,22.321,z+s*.716,.022,.786,.064,0x988974)
      }
   }
   function one(){
      const Y=11.99
      for(let [x,z,X,Z,h] of [[-24.03,-129.36,-14.859,-107.01,46.29],[-14.855,-133.94,21.668,-102.41,46.29],[21.671,-139.78,58.173,-96.45,46.29],[58.175,-148,114,-88.525,25.1]]){
         if(x>58&&near){
            rect(x,z,111.209,Z,9.72,Y+10.91,blackGlass)
            rect(111.217,-138.139,X,Z,9.72,Y+10.91,blackGlass)
            rect(111.217,z,X,-138.155,17.728,Y+10.91,blackGlass)
         }else if(x<21||x>58)rect(x,z,X,Z,9.72,Y+10.91,far?ink:blackGlass)
         tower(x,z,X,Z,Y+10.945,Y+h,ink,true,x< -20?11:x>58?7:3,true)
      }
      tower(58.178,-139.818,95.64,-96.52,Y+25.125,Y+46.294,ink,true,7,true)
      rect(74.491,-133.12,88.466,-102.857,Y+46.295,Y+53.61,ink)
      tower(-14.872,-134.182,59.126,-102.441,Y+46.317,Y+210.214,ink,true,15,true)
      for(let [x,X,t] of [[-24.064,-14.875,11],[59.13,68.244,7]])tower(x,-129.581,X,-107.204,Y+46.331,Y+210.186,ink,true,t,true)
      rect(-24.08,-129.564,68.222,-107.126,Y+210.229,Y+222.927,ink)
      rect(31.1,-119.331,40.25,-114.886,Y+222.928,Y+225.41,coal)
      // Seventh Avenue's separate upper dining terrace and circulation gap.
      rect(126.784,-148.338,156.677,far?-88.493:-91.523,10.223,19.032,coal)
      rect(156.682,-142.665,far?165.91:162.806,-93.656,10.233,19.061,ink)
      if(!far){
         rect(155.071,-91.518,156.659,-88.506,10.228,19.049,ink)
         rect(162.812,-142.661,165.931,-126.771,10.234,19.054,ink)
      }
      rect(135.842,-148.346,147.532,-133.536,19.078,30.663,ash)
      rect(126.722,-107.635,far?165.931:162.741,-93.709,19.073,25.727,blackGlass)
      rect(far?126.734:137.662,-93.705,157.091,far?-88.54:-91.668,19.066,25.755,blackGlass)
      rect(-77.927,-139.831,-62.007,-96.367,9.458,17.883,stone)
      rect(-60.317,-143.528,-47.679,-135.37,10.256,16.436,coal)
      rect(-60.317,-101.98,-47.679,-93.517,10.256,18.423,coal)
   }
   function officeFronts(){
      if(far)return
      front(-78.008,-118.079,-half,42.95,21,navy,5.929)
      front(-69.945,-139.89,pi,15.843,21,navy,5.832)
      front(-70.015,-96.325,0,15.527,5,coal,4.71)
      front(-47.609,-139.442,half,7.83,20,navy,4.565)
      front(-47.623,-97.683,half,8.138,20,navy,4.684)
      for(let [x,z,w,c,i] of [[2.05,-133.999,33.5,black,5],[-19.516,-129.414,8.78,coal,5],[71.388,-148.052,25.914,ink,1],[98.921,-148.052,29.022,black,6]]){
         front(x,z,pi,w,i,c,5.426)
         G(x,0,z-.063,pi,()=>{
            F(0,20.267,0,w,5.291,glass)
            for(let j=0;j<=round(w/2.35);j++)B((j/round(w/2.35)-.5)*w,20.267,.114,.113,5.471,.223,ink)
         })
      }
      front(-24.089,-118.142,-half,21.962,20,navy,4.846)
      front(3.212,-102.372,0,35.937,6,black,5.37)
      front(72.159,-88.462,0,27.388,4,black,5.513,{paper:3})
      front(99.997,-88.464,0,27.049,1,coal,5.527)
   }
   function officeCorner(){
      if(!near)return
      G(98.921,11.807,-148.052,pi,()=>{
         B(-9.453,2.269,.322,4.198,3.945,.125,ink)
         board(1,-9.453,2.269,.407,4.077,3.849)
         sign(6,-9.453,1.086,.45,3.311,.654)
         // A black standoff box and lit blade are visible at a grazing angle.
         G(-13.736,5.911,1.305,half,()=>{
            B(0,.107,0,2.224,1.524,.172,ink)
            for(let d of both)G(0,0,.098*d,d<0?pi:0,()=>{
               sign(6,0,.318,0,2.017,.54)
               sign(0,0,-.201,0,1.326,.342,stone)
            })
            for(let j of both)B(.412,j*.493,0,1.832,.065,.22,ink)
         })
         B(-4.21,5.363,.677,20.364,.209,1.523,ink)
         line(-4.21,5.241,1.201,19.903,.054,.061)
      })
      G(114.043,11.914,-143.026,half,()=>{
         const w=9.731
         B(0,-.31,-1.394,9.843,.607,2.818,ink)
         B(0,5.673,-1.351,9.839,.334,2.859,coal)
         floorTile(0,.002,-1.436,9.74,2.9,pale)
         B(0,2.685,-2.728,9.8,5.524,.113,0x5c432f)
         if(m.retail){
            tile(1.697,1.647,-2.649,6.118,3.234,white,m.retail.lightbox(),...m.retail.uv(0,1.891))
            tile(-3.107,1.669,-2.648,3.281,3.303,white,m.retail.lightbox(),...m.retail.uv(1,.991))
         }
         B(0,3.593,-2.498,9.65,.654,.384,0x5d483d)
         sign(39,0,3.636,-2.275,6.226,.637,cream)
         line(0,3.242,-2.301,9.571,.041,.109)
         for(let j=-4;j<=4;j++){
            B(j*1.056,4.981,-1.278,.151,1.016,2.746,0xa48667)
            line(j*1.056,4.429,-1.294,.097,.026,2.513)
            if(j%2)bulb(j*1.056,4.41,-1.059,1.422,brass)
         }
         B(.56,.491,-1.148,7.606,.914,.832,0x8f774f)
         tile(.56,.472,-.708,7.556,.837,0xf6cb99,m.oak)
         B(.56,.897,-1.15,7.746,.083,.936,stone)
         face(.56,.793,-.682,7.53,.028,0xffd397)
         for(let j=0;j<3;j++){
            const y=1.034+.254*j
            B(.84,y,-1.124,3.263,.046,.603,silver)
            for(let p=0;p<13;p++){
               const X=.838+(p-6)*.235
               gem(X,y+.071,-.988,.109,.081,.154,(p+j)%2?0xd1934f:0xb97336)
               for(let s of both)gem(X+.092*s,y+.054,-.942,.041,.038,.069,0xe4a459)
            }
         }
         F(.84,1.354,-.777,3.264,.776,m.entry)
         for(let s of both)B(.84+s*1.62,1.318,-.794,.046,.823,.263,brass)
         B(.84,1.741,-1.027,3.346,.052,.573,brass)
         line(.84,1.696,-.799,3.228,.051,.079)
         B(-2.342,1.288,-1.174,.961,.677,.492,coal)
         for(let j=-1;j<=1;j++){
            const x=-2.335+j*.285
            B(x,1.191,-.919,.079,.141,.114,silver)
            B(x,1.657,-1.108,.216,.119,.207,cream)
         }
         B(3.157,1.108,-1.128,.115,.335,.13,ink)
         B(3.157,1.324,-1.111,.523,.296,.058,ink)
         face(3.157,1.327,-1.066,.452,.216,0x839091)
         tile(0,2.234,.043,w,4.565,white,m.entry)
         for(let j=-3;j<=3;j++){
            const x=1.628*j
            B(x,2.751,.131,.096,5.537,.223,black)
            B(x-.031,2.317,.239,.013,4.382,.033,0x70757b)
         }
         B(0,4.952,.126,9.842,1.477,.227,ink)
         B(0,4.332,.511,9.889,.138,1.274,black)
         B(0,.091,.13,w,.318,.133,coal)
         line(0,4.227,.928,w,.042,.064)
         sign(1,1.442,5.117,.278,5.879,1.171)
         B(4.783,4.547,1.572,.222,1.233,2.433,black)
         for(let d of both)G(4.783+.131*d,4.584,1.572,d*half,()=>{
            sign(1,0,.134,0,2.082,.472)
            sign(39,0,-.233,0,1.8,.199,stone)
         })
         B(0,5.769,.212,w,.164,.433,ink)
      })
   }
   function officePorticos(){
      if(far)return
      for(let s of both){
         const z=s<0?-145.711:-91.417
         B(39.934,22.299,z-2.648*s,36.113,1.067,6.715,pale)
         for(let x of colX){
            B(x,16.713,z,1.006,10.453,1.004,ash)
            if(s<0&&(x===22.61||x===45.73)){
               planter(x+5.78,11.956,-144.815,10.441,1.943)
               if(near)floweringBed(x+5.78,11.956,-144.815,10.441,1.943)
            }
         }
         F(39.925,23.533,z+.536*s,35.952,1.395,clear,s>0?0:pi)
         B(39.925,24.218,z+.536*s,36.084,.053,.082,silver)
         if(near)portico(z,s)
         if(near)for(let j=0;j<24;j++){
            let x=23.286+j*1.451
            B(x,23.493,z+.536*s,.046,1.353,.065,coal)
         }
      }
      G(28.39,11.932,-145.941,pi,()=>{
         B(0,.618,.048,6.424,1.387,.271,ash)
         B(0,.896,.163,6.169,1.052,.096,0x4e4842)
         B(0,1.459,.011,6.501,.114,.448,stone)
         B(0,.213,.134,6.431,.159,.157,0x7d705e)
         sign(0,0,.951,.234,4.776,1.102,white)
         if(near){
            line(0,1.366,.228,6.083,.021,.016)
            for(let s of both)B(3.114*s,.916,.168,.041,.921,.108,0x9f9081)
         }
      })
   }
   function passage(){
      if(far)return
      for(let [x,z,w,d] of [[118.061,-143,3.31,7.242],[118.061,-130,3.31,7.242],[118.061,-116,3.31,7.242],[118.061,-101,3.31,7.242],[-36.023,-134.14,9.716,4.003],[-36.023,-107.25,9.716,4.003]]){
         let u=x>0?x+1.766:x
         planter(u,height(u,z),z,w,d,true)
         B(u,height(u,z)+.615,z,w+.23,.104,d+.21,0xa76a3e)
      }
      front(165.982,-134.736,half,15.925,20,navy,5.423)
      // Angled side bays face the recessed pedestrian corner at 33rd.
      for(let [x,z,a,w] of [[161.593,-93.585,0,8.577],[157.241,-91.124,half,4.961],[156.26,-88.396,0,1.422],[161.292,-142.736,pi,9.008],[156.781,-145.512,half,5.111]]){
         G(x,12.796,z,a,()=>{
            let north=z< -133
            B(0,3.219,0,w,6.558,.11,ink)
            tile(0,2.386,.064,w-.137,4.449,cream,m.rooms,.054,.668,.657,.996)
            F(0,2.396,.082,w-.116,4.441,clear)
            const n=round(w/1.52)
            for(let j=0;j<=n;j++)B(w*(j/n-.5),2.365,.118,.105,4.876,.133,black)
            if(!north){
               F(0,9.762,.079,w,6.574,glass)
               for(let j=0;j<=n;j++)B(w*(j/n-.5),9.792,.111,.124,6.584,.178,black)
               B(0,12.978,.115,w,.231,.414,ink)
            }
            B(0,6.193,.109,w+.033,.26,.453,silver)
            B(0,4.635,.309,w,.193,1.083,ink)
            if(w>3)sign(north?20:16,0,5.426,.134,min(5.8,w*.82),.923,north?white:0xffd373)
         })
      }
      for(let [x,z,w,id] of [[131.244,-148.412,8.709,20],[141.674,-148.426,11.614,23],[152.141,-148.457,8.904,20]])front(x,z,pi,w,id,navy,5.837)
      for(let [x,z,w,a] of [[114.043,-118.323,59.33,half],[126.698,-118.365,59.516,-half]]){
         G(x,12.149,z,a,()=>{
            if(a>0)F(0,8.106,.077,w-.178,4.941,glass)
            for(let i=0;i<6;i++){
               const xx=(i-2.5)*w/6
               if(near&&a>0&&i===5)continue
               const type=a<0?12:i<2?21:i<4?12:15
               const depth=near&&window.CityShopDepth?.bay?.(k,xx,2.509,.145,w/6-.151,5.146,
                  {x:xx,w:w/6-.134,h:5.146,seed:2117+i+(a>0?12:0),j:type,entrySide:0})
               if(!depth){
                  tile(xx,2.827,.162,w/6-.148,5.432,cream,m.rooms,0,a>0?.335:.666,.913,a>0?.664:.998)
                  F(xx,2.819,.198,w/6-.151,5.523,clear)
               }
               if(!near)continue
               B(xx,5.487,.28,w/6,.223,.488,ink)
               for(let j=-2;j<=2;j++)B(xx+j*w/30,2.692,.248,.09,5.816,.178,coal)
               B(xx,4.915,.223,w/6,.72,.149,ink)
               if(a>0||i%2===0)sign(a>0?(i<2?4:i<4?6:39):7,xx,4.915,.325,w/9.85,.592)
            }
         })
      }
   }
   function stationHead(){
      if(!near)return
      // A steel-and-glass canopy carries the Seventh Avenue service bar.
      // All hangers terminate above the original sidewalk headroom.
      G(141.674,12.126,-148.426,pi,()=>{
         B(0,5.191,.416,11.589,1.422,.194,black)
         board(2,0,5.194,.542,6.129,1.357)
         for(let s of both){
            B(s*5.519,3.27,.37,.197,6.653,.235,ink)
            B(s*5.512,3.281,.502,.132,6.592,.063,steelTone)
            B(s*3.153,2.445,.303,.968,1.222,.067,ink)
            face(s*3.153,2.498,.351,.788,.938,0xe6e1ce)
            for(let j=0;j<4;j++)face(s*3.177,2.739-.169*j,.373,.517,.063,j%2?navy:red)
         }
         B(0,4.307,.43,29.671,.213,.221,ink)
         B(0,4.206,2.073,29.692,.187,.173,ink)
         B(0,4.227,2.166,29.706,.074,.049,steelTone)
         line(0,4.089,2.076,29.424,.064,.073)
         for(let j=-6;j<=6;j++){
            const x=j*2.45
            B(x,4.23,1.25,.082,.134,1.627,ink,0,.061)
            if(j<6)quad([x+.041,4.248,2.068],[x+2.409,4.248,2.068],
               [x+2.409,4.338,.438],[x+.041,4.338,.438],white,clear)
            if(j%2===0&&j!==0){
               R(x,4.265,2.044,x,6.617,.089,.024,silver,6)
               B(x,6.641,.086,.093,.188,.116,coal)
               B(x,4.248,2.073,.092,.153,.241,steelTone)
            }
         }
         // Recessed intake above the transport frontage. A narrow shadow
         // between each sash distinguishes the louvres on a moving approach.
         B(0,12.713,.093,11.647,11.572,.231,0x655e54)
         B(0,13.102,.241,10.58,8.176,.124,0x22282d)
         for(let i=-2;i<=2;i++){
            B(2.501*i,13.128,.323,.137,8.127,.153,steelTone)
            for(let s of both)B(2.501*i+s*.101,13.128,.334,.031,8.12,.083,0x413c37)
         }
         for(let j=0;j<28;j++){
            const y=9.37+j*.275
            B(0,y,.318,10.442,.124,.158,j%2?0x575956:0x53544f,0,.383)
         }
         B(0,18.362,.134,11.826,.209,.588,stone)
         B(0,7.875,.211,10.641,1.219,.282,ink)
         sign(20,0,7.951,.392,7.157,1.109)
      })
   }
   function crown(){
      if(!near)return
      const Y=11.99
      for(let [x,z,w] of [[22.111,-134.33,74.249],[22.111,-102.257,74.249]]){
         G(x,Y+210.31,z,z< -120?pi:0,()=>{
           B(0,-.616,0,w,1.439,.397,black)
           face(0,-.373,.21,w,.299,0x7ed1f5)
         })
      }
      for(let d of both){
         const x=22.071+d*46.203
         for(let j=-5;j<=5;j++)B(x,Y+216.416,-118.205+j*1.944,.14,12.246,.183,coal)
         for(let z of [-128.977,-115.217,-107.81]){
            B(x,Y+223.141,z,.475,.439,.529,stone)
            R(x,Y+223.339,z,x,Y+224.174,z,.052,silver,6)
            R(x,Y+224.112,z,x,Y+224.406,z,.098,red,6)
         }
      }
      for(let j=0;j<75;j++)B(-23.524+j*1.228,Y+216.624,-129.572,.299,12.364,.251,coal)
      for(let x of [49.917,60.413])for(let z of [-122.641,-113.76]){
         put(new T.CylinderGeometry(4.117,4.044,1.285,16),x,Y+223.482,z,silver)
         put(new T.CylinderGeometry(3.61,3.61,.13,16),x,Y+224.154,z,black)
         for(let i=0;i<7;i++)B(x,Y+224.26,z,7.245,.074,.054,stone,i*pi/7)
      }
   }
   function target(){
      // North elevation of 112. The broad red arch surrounds an open shop.
      const x=TX,y=TY
      tower(348.904,-148.362,392.464,-118.205,24.618,72.087,silver,true,13,true)
      tower(325.788,-115.199,394.419,-88.53,21.068,54.323,silver,true,14)
      rect(349.224,-118.186,394.474,-115.206,10.734,54.311,silver)
      for(let [X,z,Z,y,H] of [[326,-111.56,-94.991,54.332,69.26],[349.112,-145.8,-99.287,72.098,78.936],[349.133,-142.87,-102.107,78.947,86.48],[349.178,-140.162,-102.143,86.486,92.523],[368.144,-137.181,-102.178,92.529,107.63],[368.162,-118.122,-102.239,107.644,116.402]])
        tower(X,z,392.449,Z,y,H,silver,true)
      rect(348.916,-135.274,392.45,-118.206,11.329,24.613,coal)
      rect(325.777,-115.167,394.476,-88.479,10.331,21.057,coal)
      rect(359.946,-148.341,392.45,-135.282,11.263,24.597,black)
      rect(349.02,-148.374,349.491,-135.213,11.546,24.592,ink)
      rect(349.472,-148.377,360.105,-135.242,19.719,24.583,black)
      if(far)return
      front(366.777,-148.414,pi,13.441,32,black,4.601)
      front(378.961,-148.418,pi,10.688,33,red,4.624)
      front(388.054,-148.411,pi,7.131,34,ink,5.075)
      front(360.184,-88.417,0,52.533,34,black,5.068)
      G(x,y,-148.414,pi,()=>{
         B(0,5.206,0,10.184,1.275,.982,red)
         for(let t of both){
            B(4.444*t,2.187,0,1.311,4.833,.984,red)
            B(t*1.517,2.206,0,.113,4.554,.167,silver)
            F(t*2.674,2.225,0,2.176,4.463,clear)
         }
         for(let [u,v,d,s] of [[0,7.632,.148,1.454],[4.446,3.304,.546,.471],[-4.446,3.304,.546,.471]]){
            for(let j=0;j<3;j++){
               const r=s*(1-j*.337)
               for(let i=0;i<24;i++){
                  const a=tau*i/24,b=tau*(i+1)/24
                  quad([u,v,d+j*.013],[u+r*cos(a),v+r*sin(a),d+j*.013],[u+r*cos(b),v+r*sin(b),d+j*.013],[u,v,d+j*.013],j===1?red:white,m.lit)
               }
            }
         }
      })
      for(let i=0;i<11;i++)B(366.697,19.261+i*.461,-148.641,13.453,.233,.355,i%2?ink:white)
      G(376.136,20.678,-148.937,pi,()=>{
         plaque(32,9.51,0,0,10.774,1.614,black)
         plaque(33,1.156,2.296,0,14.875,2.137,red)
      })
      if(!near)return
      rect(349.287,-148.463,360.128,-135.239,11.442,y-.017,pale)
      floorTile(x,y,-141.876,10.503,13.212,white)
      floorTile(x,y+.012,-146.614,4.342,2.883,0x684a42)
      floorTile(x,y+5.294,-141.792,10.281,13.094,stone)
      for(let s of both){
         let u=x+s*3.251
         G(x+s*5.051,y,-141.909,-half*s,()=>{
            tile(0,2.613,0,12.727,5.222,pale,m.rooms,0,0,1,.332)
            for(let j=-2;j<=2;j++)B(j*2.813,2.592,.075,.091,5.204,.164,coal)
            plaque(38,0,3.645,.238,11.917,.904,red)
         })
         B(u,y+.892,-142.203,1.659,1.75,4.697,red)
         for(let q of both)G(u+q*.851,y,-142.203,q*half,()=>tile(0,.931,0,4.632,1.629,white,m.stock,0,0,1.694,1))
         B(u,y+.426,-137.533,1.997,.859,1.317,pale)
         B(u,y+1.212,-137.526,.641,.519,.192,black)
         G(u,y,-137.51,pi,()=>{face(0,1.207,.102,.568,.436,red);sign(37,0,1.208,.117,.467,.111)})
         G(u,y,-144.614,pi,()=>{sign(38,0,1.413,0,1.263,.316);print(s<0?0:3,0,.736,.024,.711,.873)})
         line(x+s*2.391,y+5.217,-141.953,.283,.121,12.863)
         for(let j=0;j<4;j++)line(x+s*4.303,y+5.262,-146.673+j*2.96,.084,.111,2.691)
      }
      G(x,y,-135.356,pi,()=>{
         face(0,2.156,0,10.175,4.219,red)
         sign(36,0,3.717,.043,6.877,.784)
         tile(0,1.712,.061,9.876,2.962,pale,m.stock,0,0,2.151,1)
      })
   }
   // 150 West 34th. A room three metres deep replaces the painted arch at
   // walking range. The surveyed shop line, lane and play boundary are fixed.
   function flagship(){
      const radius=7.461,spring=8.113,sill=4.617,top=20.16,shopFloor=.538
      const arc=x=>spring+Math.sqrt(max(0,radius*radius-x*x))
      const ocean=0x07889f,teal=0x1caabb,metal=0x264650
      const Atelier=window.CityFifthAtelier?.(k)
      function fluting(){
         const N=48
         const sheet=(x,y,X,Y)=>quad([x,y,.1385],[X,Y,.1385],[X,top,.1385],[x,top,.1385],
            white,m.flute,X/1.96,top/3.776,x/1.96,y/3.776,Y/3.776)
         // Deep sides close the reveal from both oblique approaches.
         B(0,20.062,-1.508,22.704,.247,3.474,metal)
         B(0,-.04,-1.515,22.695,1.159,3.455,coal)
         for(let s of both){
            B(s*11.232,9.934,-1.533,.208,20.334,3.481,metal)
            B(s*9.395,12.342,-.117,3.872,15.636,.393,ocean)
            sheet(s*9.395-1.932,4.524,s*9.395+1.932,4.524)
            B(s*radius,6.34,.018,.212,3.776,.557,metal)
            B(s*radius,6.34,.326,.169,3.776,.114,cream)
            B(s*11.152,12.309,.186,.155,15.65,.304,teal)
         }
         // Sample the arch by angle, to avoid facets at the springing.
         for(let j=0;j<N;j++){
            const x=-radius*cos(j*pi/N),X=-radius*cos((j+1)*pi/N),y=arc(x),Y=arc(X)
            sheet(x,y,X,Y)
            quad([x,y,.139],[x,y,-.269],[X,Y,-.269],[X,Y,.139],metal)
            quad([x,sill,.053],[X,sill,.053],[X,Y,.053],[x,y,.053],white,m.entry)
         }
         for(let i=-11;i<=11;i++){
            const x=i*.98+.128,y=abs(x)>radius?sill:arc(x)+.036
            B(x,(top+y)*.5,.161,.051,top-y,.087,i%2?0x268ca3:0x187e96)
         }
         arch(0,spring,.182,radius,radius,.331,metal,N)
         arch(0,spring,.361,radius,radius,.177,cream,N)
         B(0,20.084,.223,22.61,.177,.312,metal)
         for(let j=-5;j<=5;j++){
            const x=j*1.326,y=arc(x)
            B(x,(sill+y)*.5,.127,.079,y-sill,.229,0x233137)
            B(x-.021,(sill+y)*.5,.248,.014,y-sill,.024,0x858e88)
         }
         for(let y of [6.591,8.808,11.017,13.224]){
            let w=2*Math.sqrt(radius*radius-max(0,y-spring)**2)
            B(0,y,.119,w,.076,.152,ink)
            B(0,y+.011,.207,w,.024,.021,0x65706c)
         }
         // The letters and their narrow backing rails stand clear of the
         // window grid. A second, dark impression gives them a return.
         for(let y of [8.846,9.739])B(0,y,.299,12.161,.087,.092,0x34464c)
         sign(24,.047,9.483,.378,12.591,2.487,0x253738)
         sign(24,0,9.541,.506,12.56,2.465)
      }
      function displayWall(x,y,z,w,h,i=8){
         B(x,y,z-.119,w+.164,h+.164,.176,0x996d48)
         if(m.retail)tile(x,y,z,w,h,white,m.retail.lightbox(),...m.retail.uv(i,w/h))
         else tile(x,y,z,w,h,pale,m.rooms,0,.003,.74,.33)
         for(let d of both)B(x+d*(w*.5+.017),y,z+.015,.075,h+.091,.172,0x875c38)
         B(x,y+h*.5+.069,z+.042,w+.105,.121,.312,0x4a3424)
         line(x,y+h*.5-.031,z+.17,w-.081,.039,.062)
      }
      function tracks(y,l,r){
         const span=r-l
         // Near and far tracks produce two different parallax speeds.
         for(let z of [-.674,-2.427]){
            const C=(l+r)*.5,n=Math.ceil(span/2.167)
            B(C,y,z,span,.116,.117,coal)
            for(let j=0;j<n;j++){
               let x=l+span*(j+.5)/n
               B(x,y-.093,z,.173,.168,.167,0x494944)
               line(x,y-.189,z,.128,.033,.134)
               line(x+.411,y-.067,z,.436,.028,.064)
            }
         }
      }
      function rail(x,y,z,w,palette){
         const n=round(w/.147),step=(w-.171)/n
         const hue=[[0x933f24,0x425464,0xc89e7c,cream],[0x976f54,0x26272a,0xe4c39c,0x744740],
            [0x487087,0xc8dde1,0xc2ac8d,0x3a4551]][palette]
         for(let s of both){
            B(x+s*w*.5,y+.873,z,.027,1.746,.043,brass)
            B(x+s*w*.5,y+.043,z,.067,.086,.537,ink)
         }
         B(x,y+1.741,z,w+.117,.035,.046,silver)
         for(let i=0;i<n;i++){
            const X=x-w*.5+.085+(i+.5)*step,d=.072+.036*sin(i*.492)
            const h=1.021+.16*sin(.549*i),c=hue[(i*4/n)|0],Y=y+1.622
            B(X,Y+.051,z,.014,.154,.021,steelTone)
            // A crease, a rolled shoulder and a short sleeve per garment.
            quad([X-step*.392,Y-h,z+.154,.62],[X+step*.53,Y-h,z+.167,.78],[X+step*.869,Y-.129,z+d],
               [X-step*.299,Y-.108,z+d,.74],c,m.lit)
            quad([X-step*.299,Y-.108,z+d,.74],[X+step*.869,Y-.129,z+d],
               [X+step*.39,Y,z-.065,.93],[X-step*.391,Y,z-.06,.61],c,m.lit)
            quad([X,Y-.592,z+.231,.71],[X+step*.508,Y-.561,z+.237,.61],[X+step*.841,Y-.147,z+d+.01],
               [X+step*.114,Y-.127,z+d+.01,.893],c,m.lit)
         }
      }
      function folded(x,y,z,w){
         B(x,y+.369,z,w-.156,.749,.714,0x977254)
         B(x,y+.746,z,w,.092,.847,pale)
         const n=round(w/.394)
         for(let i=0;i<n;i++)for(let j=0;j<3+(i%3);j++){
            const X=x+w*((i+.5)/n-.5)+.018*sin(j*i),Z=z+.132+.042*cos(j*4.49)
            const c=[0x395366,0xc4a478,0xac542c,0xeddfca,0x34332d][i%5]
            B(X,y+.824+j*.067,Z,.326,.059,.383,c,.047*sin(j*1.86))
            face(X,y+.834+j*.067,Z+.217,.293,.043,c)
         }
      }
      function mezzanine(){
         B(0,4.642,-1.514,22.543,.335,3.134,0x6c5c53)
         B(0,4.705,.005,14.792,.177,.065,stone)
         B(0,9.199,-1.614,16.762,.297,2.816,0x9b907f)
         B(0,9.113,-.203,15.585,.13,.092,0xc6a778)
         B(0,15.969,-1.613,16.312,.402,2.993,0x9e9485)
         line(0,9.021,-.254,14.997,.047,.074)
         for(let s of both){
            B(s*7.611,10.243,-1.612,.247,10.89,3.127,0xb3a392)
            B(s*5.177,11.822,-1.684,.217,4.934,.273,pale)
         }
         displayWall(-3.613,6.428,-2.928,7.115,3.243)
         displayWall(4.742,6.427,-2.912,5.293,3.241)
         displayWall(2.547,10.847,-2.957,6.117,2.961)
         B(-2.879,12.379,-2.749,4.493,6.112,.221,0x664830)
         print(5,-2.879,12.379,-2.586,4.353,6.034)
         B(.997,6.846,-2.776,2.273,3.869,.147,cream)
         print(4,.997,6.846,-2.682,2.108,3.718)
         for(let y of [5.847,10.449]){
            B(0,y,-.248,15.034,.044,.074,silver)
            F(0,y-.506,-.247,15.031,.981,clear)
         }
         tracks(8.71,-7.268,7.267)
         tracks(14.963,-4.627,4.672)
         folded(-.664,4.813,-1.154,2.14)
         rail(-4.842,4.818,-1.117,3.315,1)
         rail(4.856,4.816,-1.224,3.493,0)
         folded(-.994,9.351,-1.233,1.882)
         rail(2.523,9.355,-1.246,3.21,2)
         Atelier?.outfit(1.519,5.028,-1.086,-.117,'lounge',0x7d8e92,0x45495a,1.073)
         B(1.519,4.906,-1.074,.958,.235,.782,pale)
      }
      function entrance(){
         // The shopfront has distinct vestibule and display glazing, so
         // views from the pavement can see around the plinths and racks.
         floorTile(0,shopFloor+.013,-1.504,22.396,3.27,pale)
         B(0,4.437,.839,18.294,.365,2.519,ink)
         B(0,4.459,2.113,18.335,.326,.097,black)
         B(0,4.589,2.182,18.307,.047,.065,0x705e51)
         B(0,4.279,2.165,18.317,.041,.047,0xa89981)
         B(0,4.182,1.082,18.177,.16,1.951,0x654236)
         for(let j=-8;j<=8;j++){
            const x=j*1.041
            B(x,4.071,1.694,.151,.093,.165,black)
            line(x,4.013,1.694,.121,.025,.134)
         }
         line(0,4.062,.373,16.762,.039,.081)
         B(0,3.756,-.071,5.636,1.079,.378,0x107c92)
         sign(24,0,3.837,.156,4.602,1.096,white)
         B(0,3.21,.083,5.742,.147,.49,metal)
         tile(0,1.861,.065,5.384,2.814,white,m.entry)
         for(let j=-2;j<=2;j++)B(j*1.317,1.824,.173,.064,2.687,.106,silver)
         for(let j of both)for(let d of both){
            const x=1.321*j+d*.172
            B(x,1.699,.304,.038,.832,.062,steelTone)
            for(let y of [1.365,2.007])B(x,y,.239,.035,.061,.141,steelTone)
         }
         B(0,.546,.183,5.593,.082,.677,0x5a5552)
         for(let y of [1.701,1.768])face(0,y,.145,5.215,.015,pale)
         for(let s of both){
            const u=6.987*s
            B(s*2.721,2.298,.159,.146,3.947,.34,metal)
            B(s*11.17,2.271,.121,.206,4.561,.381,metal)
            tile(u,2.42,.022,8.319,3.809,white,m.entry)
            B(u,.613,.084,8.352,.148,.259,0x6a6256)
            B(u,4.323,.124,8.352,.272,.227,ocean)
            B(u,2.308,-.019,8.316,.028,.021,steelTone)
            for(let j=1;j<4;j++){
               const x=(2.741+j*2.104)*s
               B(x,2.381,.064,.046,3.597,.103,ink)
            }
            for(let z of [-1.492,-2.865])B(s*2.731,2.244,z,.123,3.622,.147,0x8c7e6a)
         }
         displayWall(0,1.979,-2.986,5.608,2.881)
         line(0,3.574,-2.807,5.287,.043,.063)
         B(0,3.937,-2.868,5.694,.619,.361,teal)
         sign(24,0,3.962,-2.641,2.57,.581)
         tracks(4.312,-10.884,10.884)
      }
      function cases(s){
         const x=s*5.523
         displayWall(s*7.529,2.058,-2.949,6.994,3.029)
         B(s*9.863,2.372,-1.29,2.008,3.522,.193,ink)
         print(s<0?3:0,s*9.863,2.372,-1.143,1.948,3.437)
         B(x,.68,-1.064,5.336,.274,1.405,stone)
         B(x,.814,-1.059,5.249,.073,1.386,pale)
         B(s*5.711,.994,-1.233,1.173,.382,.881,0xa58767)
         B(s*7.183,1.228,-.948,.699,.81,.713,0xe2c691)
         Atelier?.outfit(s*4.173,.852,-.942,s*.277,s<0?'trench':'lounge',
                     s<0?0xc6976e:0x435869,s<0?0x4d2f29:0xc2d5df,.979)
         Atelier?.outfit(s*5.718,1.186,-1.269,-s*.197,s<0?'cocktail':'suit',
                     s<0?0x852331:0x333839,0x302f34,1.024)
         Atelier?.bag(s*7.161,1.635,-.908,-s*.29,s<0?0x4d2f20:0x7f3621,brass,.439,.287,.184)
         rail(s*8.239,shopFloor+.018,-1.836,1.974,s<0?2:1)
      }
      const jobs=[fluting,mezzanine,entrance,function women(){cases(-1)},function men(){cases(1)}]
      if(k.phases)k.phases(...jobs)
      else for(const job of jobs)job()
   }
   function footwear(){
      // Contrasting ACM panels, an undulating black edge and recessed
      // backlit ports. The cut follows the sheet above each pane.
      const w=11.368
      B(0,8.267,-1.301,w,8.327,3.012,0x576b27)
      B(0,.027,-1.333,w,.536,3.157,coal)
      for(let s of both){
         B(s*5.603,2.402,-1.322,.163,4.31,3.195,ink)
         B(s*5.595,8.338,.147,.158,8.211,.223,black)
      }
      const edge=x=>10.381+.591*sin(x*.694)+.221*x
      for(let i=-4;i<4;i++){
         const x=i*1.371+.008,X=x+1.355,y=edge(x),Y=edge(X)
         quad([x,4.261,.263],[X,4.261,.263],[X,Y,.263],[x,y,.263],i%2?0x90bf29:0x95c029)
         quad([x,y,.252],[X,Y,.252],[X,12.358,.252],[x,12.358,.252],i%2?0xbdd336:0xc6d939)
         beam([x,y,.274],[X,Y,.274],.111,.085,ink)
      }
      B(0,4.277,.285,11.369,.124,.141,black)
      B(0,12.325,.25,11.367,.144,.192,ink)
      sign(25,.068,5.982,.291,7.948,2.917,0x344621)
      sign(25,0,6.073,.395,7.918,2.871)
      const disk=new T.CircleGeometry(1,12),rim=new T.RingGeometry(.663,1,12)
      const pixels=new Float32Array(3*disk.attributes.position.count)
      for(let j=0;j<pixels.length;j+=3)pixels.set(j?[.254,.662,1]:[.961,.993,1],j)
      disk.setAttribute('color',new T.BufferAttribute(pixels,3))
      for(let j=-5;j<=5;j++)for(let q=0;q<4;q++){
         const x=j*.916+(q%2?-.108:.079),y=edge(x)-.537-.814*q
         if(y<7.569)continue
         k.add(rim,0x445222,M.makeScale(.259,.259,1).setPosition(x,y,.287))
         k.add(disk,m.lit,M.makeScale(.196,.196,1).setPosition(x,y,.314))
      }
      disk.dispose();rim.dispose()
      B(0,2.283,-2.685,11.113,3.97,.211,0x745446)
      tile(0,2.293,-2.558,10.943,3.704,0xb39c82,m.oak)
      // A shallow moulded upper over the same profile as the foam sole.
      const colours=[0xc8b6df,cream,0x2ba5b8,0xeb836f,0xffc643,0x6dba85,0xdb5c88,0x415069]
      function pair(x,y,z,c){
         const pts=[[-.161,.007],[-.156,.042],[-.108,.061],[-.066,.052],[-.035,.096],
            [.024,.092],[.117,.078],[.153,.055],[.163,.029],[.168,.01]]
         for(let n=1;n<pts.length;n++){
            const [u,v]=pts[n-1],[U,V]=pts[n]
            quad([x+u,y,z,.62],[x+U,y,z,.654],[x+U,y+V,z,n%3?.879:.935],
               [x+u,y+v,z,.89],c,m.lit)
         }
         quad([x-.126,y+.049,z+.016],[x-.118,y+.087,z+.016],[x-.06,y+.124,z+.017],[x-.043,y+.084,z+.017],c,m.lit)
         face(x,y+.015,z+.012,.284,.018,0xdcdad2)
      }
      for(let s of both){
         const u=s*3.445
         B(u,2.105,-1.961,3.952,3.58,.303,0xc8ab8b)
         for(let j=0;j<17;j++)B(u+(j-8)*.229,2.097,-1.788,.11,3.362,.061,0xa6825e)
         for(let j=0;j<6;j++){
            let y=.662+j*.392
            B(u,y,-1.529,3.771,.094,.503,pale)
            line(u,y-.058,-1.318,3.593,.02,.066)
            for(let p=0;p<8;p++)pair(u+(p-3.5)*.444,y+.049,-1.368,colours[(j+(s>0?p:7-p))%8])
         }
         B(u,3.359,-1.672,3.808,.703,.247,0x729830)
         sign(25,u,3.438,-1.526,2.117,.612)
         B(u,.657,-.754,2.32,.691,.786,0x9a7863)
         B(u,1.016,-.763,2.416,.127,.833,pale)
         for(let j=0;j<5;j++)pair(u+(j-2)*.433,1.086,-.452,colours[(j+2)%8])
         tile(u,2.218,.026,4.156,3.788,white,m.entry)
         for(let x of [1.293,3.398,5.49])B(s*x,2.174,.087,.077,3.965,.167,ink)
         B(u,.344,.092,4.171,.134,.231,ink)
         B(u,3.992,.1,4.244,.236,.13,ink)
         B(s*1.331,1.856,-.947,.188,3.198,1.858,ink)
         tile(s*1.292,1.987,-.067,.152,3.303,0x55c8ed,m.led,0,.009,.304,.994)
         for(let j=0;j<8;j++)B(u+(j-3.5)*.469,3.943,-1.181,.139,.126,2.443,0x866d58)
         line(u,3.87,-.412,3.871,.044,.047)
      }
      tile(0,3.706,.072,2.746,.721,0x75ebfc,m.led,0,.139,.993,.651)
      tile(0,1.807,-.084,2.462,2.964,white,m.entry)
      B(0,1.825,.02,.081,3.076,.108,ink)
      for(let d of both)B(d*.137,1.571,.104,.031,.569,.048,silver)
      B(0,2.177,-2.516,2.377,3.518,.142,0x282623)
      tile(0,2.179,-2.425,2.232,3.385,white,m.led,0,.009,.97,.995)
      sign(25,0,2.312,-2.395,1.919,.812)
   }
   function street(){
      // Seventh Avenue corner with subway canopy, former Forever 21 wrap.
      rect(196.586,-148.155,238.005,-126.134,10.242,30.361,blackGlass)
      rect(227.119,-126.123,238.005,-118.321,10.368,30.329,coal)
      rect(196.59,-125.974,226.011,-118.353,10.103,24.786,ink)
      rect(196.634,-112.053,215.048,-105.967,10.002,24.943,ink)
      rect(196.626,-105.86,215.057,-99.927,10.002,23.777,coal)
      rect(196.632,-99.82,226.693,-88.461,10.169,18.619,coal)
      rect(215.188,-112.04,226.686,-99.825,10.222,18.617,ink)
      tower(196.671,-99.776,221.019,-88.468,18.628,65.461,0xbda899,false,10,true)
      tower(215.238,-111.974,221.027,-99.781,18.637,65.429,0xbda899,false,5)
      rect(208.993,-98.101,220.955,-89.631,65.495,69.39,stone)
      front(196.516,-122.186,-half,7.562,23,black,4.434)
      front(196.518,-109.144,-half,5.973,29,orange,4.241)
      front(196.501,-102.938,-half,5.704,30,red,4.278)
      front(196.484,-94.138,-half,11.194,28,0x573222,5.195)
      front(211.636,-88.408,0,29.814,29,orange,5.423)
      rect(238.067,near?-145.446:-148.22,249.501,-118.333,10.204,27.024,black)
      rect(249.622,near?-145.119:-148.253,272.345,-118.362,10.202,34.612,coal)
      rect(234.768,-118.25,272.369,-88.508,10.207,34.477,ash)
      for(let [u,v] of [[234.78,251.66],[251.72,272.36]])front((u+v)/2,-88.452,0,v-u,24,cyan,4.514)
      for(let [x,X,h,id,col] of [[280.243,287.798,17.31,55,ink],[287.93,295.675,17.07,68,0x6d644f],[295.816,303.176,16.33,51,blue],[303.323,310.698,16.58,54,0x2a3946],[310.812,326.169,22.62,53,black],[333.679,340.991,21.15,52,0x635343],[392.586,406.471,46.75,68,0x4c463d]]){
         let z=-148.209-x*.00041,X1=(X+x)/2,w=X-x,H=height(X1,z),Y=H+h
         tower(x,z,X,x>380?-121.277:x<281?-121.549:-115.365,H+4.587,Y,pale,false,15,near)
         rect(x,z,X,x>380?-121.277:x<281?-121.549:-115.365,H-2.397,H+4.581,ink)
         front(X1,z-.126,pi,w-.074,id,col,4.491,{paper:id%4})
         if(near)G(X1,H,z-.191,pi,()=>{
           B(0,h,.232,w+.061,.371,.871,stone)
           B(0,h-.633,.199,w-.01,.149,.415,ash)
           if(id!==68){
             B(0,9.517,.221,w-.51,9.998,.196,col)
             if(id===53)print(0,0,10.65,.327,w-.814,6.711)
             else tile(0,10.65,.327,w-.814,6.711,pale,id===54?m.led:m.rooms,0,0,.728,id===54?1:.333)
             sign(id,0,6.045,.349,w-.571,1.33)
           }
         })
      }
   }
   function southFronts(){
      if(far)return
      for(let [x,z,w,a] of [[217.25,-148.238,41.301,pi],[196.508,-137.073,21.822,-half]]){
         G(x,14.195,z,a,()=>{
           B(0,9.455,.06,w-.039,13.447,.17,0x74848c)
           F(0,9.456,.165,w-.21,13.189,glass)
           for(let j=0;j<=round(w/2.156);j++)B((j/round(w/2.156)-.5)*w,8.037,.234,.107,16.086,.243,silver)
           for(let j=0;j<7;j++)B(0,j*1.976+4.149,.255,w,.111,.181,silver)
           plaque(7,0,11.022,.547,w*.666,5.719,black)
           B(0,4.461,.643,w,.274,1.434,ink)
           F(0,2.091,.038,w,4.111,glass)
           if(a===pi){
              B(w*.342,4.271,.987,10.682,.312,2.915,ink)
              plaque(26,w*.342,5.181,2.377,7.584,1.645,black,0xff5547)
              B(w*.342,3.54,.754,6.772,.981,.161,black)
              board(2,w*.342,3.54,.862,4.379,.936)
              print(1,-w*.412,10.147,.672,6.261,8.815)
           }else print(2,0,9.641,.673,13.646,9.311)
         })
      }
      G(243.792,14.542,-148.341,pi,()=>{
         if(near)return footwear()
         shop(11.379,25,0x65941e,4.319,2)
         B(0,8.213,.078,11.397,8.209,.199,0x79a123)
         sign(25,0,6.369,.196,7.331,1.935)
      })
      G(261.014,14.432,-148.386,pi,()=>{
         if(near)return flagship()
         shop(22.66,24,cyan,4.179,2)
         B(0,12.298,.021,22.627,15.726,.271,0x117493)
         const w=7.461
         for(let i=0;i<32;i++){
            let x=(i/32-.5)*2*w,X=((i+1)/32-.5)*2*w,Y=8.113+Math.sqrt(max(0,w*w-X*X)),y=8.113+Math.sqrt(max(0,w*w-x*x))
            quad([x,4.321,.236],[X,4.321,.236],[X,Y,.236],[x,y,.236],pale,m.rooms,(i+1)/32,.332,i/32,.003)
         }
         arch(0,8.114,.36,w,w,.185,cream,32)
         for(let t of both)B(t*w,6.175,.356,.183,4.102,.211,pale)
         for(let j=-4;j<=4;j++){
            let x=j*1.529,H=3.83+Math.sqrt(w*w-x*x)
            B(x,4.317+H/2,.293,.095,H,.102,ink)
         }
         for(let j=0;j<4;j++){
            let y=6.105+j*2.354,H=2*Math.sqrt(w*w-max(y-8.114,0)**2)
            B(0,y,.309,H,.105,.1,ink)
         }
         sign(24,0,9.014,.419,12.38,2.71)
         B(0,4.491,.653,17.877,.585,2.467,black)
         line(0,4.137,1.367,15.133,.051,.066)
         plaque(24,0,3.417,1.829,7.277,1.57,cyan)
      })
   }
   // The stepped north side of 34th, looking west from Seventh. The
   // full-width upper showrooms share glass in front of three actual floors.
   function northGallery(){
      if(far)return
      G(98.633,11.633,-179.083,0,()=>{
         const x=-7.142,w=28.661
         if(near){
            B(-21.572,13.296,-1.915,.151,17.363,3.671,ink)
            B(7.147,13.299,-1.94,.169,17.354,3.655,coal)
            B(14.439,13.24,-1.915,14.44,17.557,3.705,navy)
            B(x,21.894,-1.766,w,.263,3.877,ink)
            B(x,13.271,-3.638,w,17.358,.173,0x584838)
            for(let j=0;j<4;j++){
               const y=5.227+j*4.834
               B(x,y,-1.793,w,.39,3.512,0x775a45)
               B(x,y+.172,-.153,w,.116,.331,0x978a7a)
               line(x,y-.251,-.629,w-.414,.038,.058)
               if(j===3)continue
               const side=j%2?-1:1
               for(let q=0;q<5;q++){
                  const u=x+(q-2)*5.677
                  // The open nosing carries the strip light. Solid walls
                  // are set back so the display cabinets have real reveals.
                  B(u,y+2.209,-3.478,5.591,3.881,.078,j===2?0x514769:0x997859)
                  if(j<2&&m.retail)tile(u,y+1.762,-3.392,5.542,2.851,pale,
                     m.retail.lightbox(),...m.retail.uv(8,1.937))
                  B(u+2.841,y+2.371,-3.169,.182,4.727,.596,stone)
                  for(let d=0;d<2;d++){
                     let z=-.817-d*1.723
                     B(u,y+4.255,z,5.59,.106,.181,coal)
                     line(u,y+4.171,z,4.499,.079,.165)
                     for(let s of both)line(u+2.456*s,y+4.162,z,.173,.06,.16)
                  }
               }
               for(let q=-4;q<=4;q++){
                  const u=x+3.003*q
                  B(u,y+2.472,-2.735,.186,4.581,.208,0xd2c5a6)
                  if(j===2){
                     // Inclined console, drive cover and aluminum grip of
                     // the exercise machines above the violet level band.
                     B(u,y+.472,-1.458,1.787,.165,.811,ink)
                     B(u+.803,y+.634,-1.457,.312,.233,.841,0x554e50)
                     for(let s of both){
                        beam([u+.683,y+.501,-1.453+s*.321],[u+.49,y+1.521,-1.453+s*.321],.061,.058,0x776f71)
                        B(u+.311,y+1.434,-1.453+s*.321,.577,.078,.089,black)
                     }
                     B(u+.527,y+1.638,-1.447,.157,.361,.669,ink,0,0,-.371)
                     if(q%2)line(u+.538,y+1.716,-1.423,.142,.039,.584)
                     continue
                  }
                  // Deliberate gap through the display pods for the stair.
                  if(q*side<-1)continue
                  const l=y+.308
                  B(u,l+.619,-1.077,2.477,1.281,.714,0x81674d)
                  for(let i=0;i<4;i++){
                     B(u,l+.063+i*.327,-1.043,2.554,.049,.822,pale)
                     for(let p=0;p<5;p++){
                        let X=u+(p-2)*.469,Y=l+.111+i*.327
                        const c=[0xb54e35,0x908374,0xb5b09d,0x35383c,0x6d5552][(i+p+j)%5]
                        face(X,Y+.091,-.631,.421,.185,c)
                        face(X-.108,Y+.096,-.61,.139,.079,cream)
                     }
                  }
               }
               if(j<2){
                  const a=x-side*13.72,u=x-side*4.697
                  for(let q of both){
                     const z=-1.434+.557*q
                     beam([a,y+.286,z],[u,y+5.201,z],.281,.132,steelTone)
                     beam([a,y+1.271,z],[u,y+6.181,z],.08,.089,ink)
                     beam([a,y+.615,z],[u,y+5.522,z],.039,.042,pale)
                     for(let p=1;p<12;p++){
                        const X=a+(u-a)*p/12,d=y+.303+p*.407
                        B(X,d+.469,z,.038,.966,.035,silver)
                     }
                  }
               }
            }
            tile(x,13.244,.047,w-.122,17.012,white,m.entry)
         }else F(x,12.774,0,w,17.927,glass)
         for(let j=0;j<=20;j++)B(x+(j-10)*1.423,13.276,.118,.087,17.298,.183,steelTone)
         for(let j=0;j<4;j++){
            const Y=5.229+j*4.834
            B(x,Y,.114,w,.548,.247,0x262b31)
            B(x,Y+.267,.239,w+.037,.053,.071,steelTone)
            B(x,Y-.213,.257,w+.039,.033,.071,0x615f62)
         }
         B(x,21.89,.143,w+.089,.207,.369,ink)
         const X=14.396
         B(X,13.239,.063,14.432,17.363,.267,0x182e52)
         B(X,14.382,.226,12.115,11.123,.168,ink)
         board(0,X,14.382,.338,11.864,10.87)
         B(X,20.934,.259,7.371,1.831,.176,ink)
         sign(43,X,21.245,.376,4.994,1.481)
         B(X,7.001,.238,10.827,2.949,.228,0x111f32)
         board(3,X,7.001,.377,10.604,2.772)
         if(near){
            // Pressed blue metal joints run behind the two illuminated faces.
            for(let i=-6;i<=6;i++){
               B(X+i*1.097,13.264,.212,.023,17.241,.024,0x607691)
               B(X+i*.831,4.991,.37,.124,.117,.314,steelTone)
            }
            for(let s of both){
               B(X+s*6.066,14.362,.311,.116,11.229,.134,steelTone)
               B(X,14.381+s*5.551,.308,12.132,.117,.124,steelTone)
               B(X+s*7.009,13.255,.204,.177,17.264,.231,ink)
            }
            board(4,X,20.291,.422,6.043,.431)
            B(X,4.146,.718,11.143,.159,1.491,ink)
            B(X,4.165,1.47,11.166,.118,.074,steelTone)
            for(let j=-4;j<=4;j++)line(X+1.117*j,4.023,1.146,.733,.037,.104)
            for(let z of [.24,1.07])for(let s of both){
               B(X+6.303*s,4.283,z,.104,.092,z===.24?.93:.239,steelTone)
            }
         }
         for(let [u,v]of [[-14.411,6.81]]){
            B(u,v,.291,8.428,1.878,.116,0x1b1a1d)
            sign(43,u,v+.099,.368,4.686,1.566)
         }
      })
      // Vacant restaurant at 211. Two dark floors behind the surviving
      // striped panels and a narrower, papered lower shop.
      G(123.761,11.71,-179.157,0,()=>{
         B(0,8.374,.087,6.381,7.316,.091,0x483e37)
         for(let j=0;j<2;j++){
            const y=6.472+j*3.392
            B(0,y,.132,5.854,2.847,.126,0x1f2225)
            F(0,y,.227,5.729,2.688,near?m.entry:clear)
            for(let n=-3;n<=3;n++){
               B(n*.933,y,.254,.079,2.887,.144,0x39302a)
               B(n*.927,y-1.574,.307,.912,.348,.314,n%2?0xa63833:0xcac1ab)
            }
            B(0,y+.576,.268,5.815,.059,.139,0x625349)
            B(0,y+1.479,.254,6.415,.162,.387,stone)
         }
         for(let s of both)B(s*3.107,8.417,.219,.376,7.004,.248,0x7f6f66)
         B(0,12.187,.252,6.69,.393,.729,stone)
         B(0,3.729,.399,5.746,.201,.415,ink)
         face(0,1.557,.258,2.054,.963,0x253340)
         sign(64,0,1.807,.287,1.656,.393,cream)
         sign(68,0,1.386,.287,1.719,.416,white)
      })
   }
   function north(){
      // Nelson Tower's progressively narrower shoulders and site notch.
      rect(127.272,-208.772,147.399,-179.268,10.079,18.077,ash)
      rect(147.576,-191.094,165.168,-179.277,10.075,33.151,pale)
      front(156.372,-179.179,0,17.438,40,blue,5.639)
      front(165.249,-185.273,half,11.711,40,blue,5.788)
      front(137.318,-179.166,0,19.619,41,black,5.55)
      front(165.267,-207.457,half,31.855,42,black,5.443)
      tower(127.276,-208.764,147.41,-179.271,18.093,74.668,0xd2c4ad,false,11,true)
      tower(147.419,-223.667,165.182,-191.267,10.63,74.671,0xd2c4ad,false,7,true)
      rect(143.436,-238.631,150.395,-208.777,10.218,74.674,stone)
      for(let [x,z,X,Z,h,H] of [[127.322,-222.761,162.276,-182.993,74.692,88.992],[127.397,-219.036,159.312,-186.299,89.009,103.109],[127.445,-215.842,155.796,-191.214,103.132,116.601],[132.234,-210.664,155.767,-191.257,116.618,175.823],[132.374,-209.244,154.413,-192.601,175.841,183.516]]){
         tower(x,z,X,Z,h,H,0xd1c4b3,false,15,true)
         if(near)B((x+X)/2,H,(z+Z)/2,X-x+.482,.661,Z-z+.482,pale)
      }
      rect(120.433,-208.729,127.121,-179.231,10.135,23.978,stone)
      front(123.761,-179.171,0,6.511,68,black,4.848)
      rect(76.985,-202.631,120.312,near?-182.927:-179.241,10.099,33.617,blackGlass)
      if(near)rect(76.985,-182.925,120.312,-179.241,10.099,16.435,blackGlass)
      front(83.377,-179.178,0,12.658,47,red,4.385)
      front(96.554,-179.179,0,13.36,46,blue,4.487)
      front(111.873,-179.174,0,16.142,44,ink,4.522)
      rect(30.311,-208.94,76.831,-179.198,9.772,21.976,ash)
      tower(30.342,-208.932,76.798,-179.193,21.984,90.462,0xb58e73,false,15,true)
      tower(44.217,-235.634,66.616,-208.938,9.698,69.592,0xb89478,false,13)
      tower(44.263,-229.563,66.53,-208.953,69.611,95.168,0xb89478,false,13)
      rect(44.277,-223.921,66.5,-205.256,95.187,101.503,stone)
      front(55.39,-235.727,pi,22.141,49,ink,4.733)
      for(let [x,w,c,id] of [[39.844,18.327,black,64],[53.831,8.633,black,48],[67.522,17.997,ink,68]])front(x,-179.118,0,w,id,c,4.947)
      for(let [x,X,z,Z,h,c] of [[23.581,29.866,-204.597,-179.06,24.677,stone],[2.299,8.892,-208.87,-179.16,36.225,ash],[-46.957,-34.668,-208.883,-178.067,33.51,ink]]){
        rect(x,z,X,Z,9.813,16.115,c)
        tower(x,z,X,Z,16.129,h,0xb3a081,false,15,true)
        front((x+X)/2,Z+.097,0,X-x-.094,68,black,4.874)
      }
      if(far)return
      G(53.618,11.013,-178.98,0,()=>{
         for(let i=-7;i<=7;i++){
            B(i*3.091,7.721,.028,2.599,4.529,.221,glass)
            B(i*3.091,10.549,.095,.78,1.151,.413,pale)
         }
         B(0,10.942,.201,46.844,.493,.946,ash)
         plaque(48,0,6.377,.247,6.212,2.133,black)
         B(0,4.446,1.276,6.891,.443,3.519,black)
         sign(48,0,4.464,3.051,2.199,.453)
      })
      for(let [x,z,w,a] of [[156.335,-179.106,17.258,0],[165.297,-185.184,11.69,half]]){
         G(x,13.067,z,a,()=>{
            F(0,12.512,.079,w,13.661,glass)
            for(let i=0;i<6;i++)B((i-2.5)*w/6,12.073,.126,.163,13.484,.229,stone)
            for(let i=0;i<4;i++)B(0,5.633+4.441*i,.124,w,.233,.294,stone)
         })
      }
      // The corner and midblock lots have been cleared in the city feed.
      for(let [x,X] of [[-77.611,-47.729],[-34.331,2.153],[9.081,23.445]]){
         B((x+X)/2,11.149,-179.411,X-x,4.951,.224,coal)
         for(let j=0;j<floor((X-x)/6);j++)plaque(7,x+3.031+j*6,12.365,-179.21,5.715,1.83,black)
      }
   }
   function west(){
      // 5 Penn Plaza, the Printing Crafts Building. Long fluted piers and
      // gilt ornamental panels on the recessed, east-facing main entrance.
      rect(-144.665,-148.123,-108.534,-88.469,10.351,28.21,ash)
      tower(-144.662,-148.148,-108.538,-88.478,28.224,105.994,0xdbd7cf,false,7,true)
      tower(-144.643,-143.66,-115.797,-92.738,106.012,114.056,stone,false)
      rect(-140.677,-138.715,-115.847,-102.754,114.072,116.87,smoke)
      // New Yorker stepped shaft and paired rooftop lettering.
      rect(-161.372,-238.916,-108.536,-179.121,10.145,25.674,ash)
      for(let [x,z,X,Z,h,H] of [
         [-161.347,-238.901,-108.535,-179.089,25.698,73.927],
         [-161.304,-238.876,-111.738,-179.109,73.944,87.419],
         [-161.263,-235.813,-114.907,-182.019,87.44,100.083],
         [-155.432,-232.593,-114.946,-184.981,100.109,111.979],
         [-153.872,-229.579,-119.451,-188.17,111.995,123.889],
         [-147.794,-225.592,-122.413,-192.559,123.91,140.079],
         [-143.742,-219.293,-127.004,-198.453,140.1,146.973]
      ])tower(x,z,X,Z,h,H,0xdfc7a7,false,15,near)
      if(far)return
      for(let [x,y,w,d] of [[-126.593,28.303,36.55,60.161],[-126.592,89.171,37.078,60.736],[-126.59,105.867,37.645,61.119]]){
         B(x,y,-118.31,w,.665,d,stone);B(x,y+.484,-118.31,w+.362,.297,d+.363,pale)
      }
      G(-108.415,11.921,-118.283,half,()=>{
         for(let j=-5;j<=5;j++){
            let x=j*5.398
            F(x,7.659,.043,4.728,15.798,blackGlass)
            for(let q of [3.641,7.61,11.737])B(x,q,.098,4.809,1.015,.176,q>4?0x766965:coal)
            if(near){
               for(let q of [-1,0,1])B(x+q*1.122,8.425,.173,.088,15.557,.193,ink)
               for(let s of both){
                  B(x+s*2.579,7.652,.281,.223,16.448,.487,stone)
                  for(let i=0;i<3;i++)B(x+s*(2.472+.119*i),7.244,.563,.059,15.527,.131,pale)
                  B(x+s*2.577,.769,.379,.403,2.149,.521,stone)
                  for(let h of [7.616,11.756]){
                     arch(x+s*.958,h,.251,.852,.361,.07,brass,5)
                     gem(x+s*.901,h-.087,.247,.149,.181,.077,brass)
                     gem(x+s*1.831,h,.247,.19,.32,.053,brass)
                  }
               }
            }
         }
         F(0,3.678,.376,4.817,7.152,glass)
         for(let i=-2;i<=2;i++){
            B(i*1.095,1.618,.547,.062,3.575,.084,silver)
            if(near)B(i*1.095,1.292,.688,.032,.981,.261,silver)
         }
         B(0,3.279,.789,4.837,.131,1.243,silver)
         sign(60,0,4.048,.419,4.244,.42,cream)
         if(near)for(let s of both)for(let i=0;i<20;i++){
            let a=tau*i/20
            gem(2.692*s+.372*sin(a),4.116+.372*cos(a),.642,.117,.116,.079,coal)
         }
      })
      front(-126.69,-148.221,pi,35.736,60,coal,4.824)
      front(-126.617,-88.398,0,35.927,60,coal,5.068)
      front(-108.423,-188.971,half,19.377,57,red,4.422)
      front(-108.431,-224.949,half,27.454,59,coal,4.511)
      front(-134.663,-178.999,0,52.141,58,ink,4.489)
      G(-108.426,10.891,-205.219,half,()=>{
         B(0,5.664,.096,13.031,11.416,.189,glass)
         for(let i=-4;i<=4;i++)B(i*1.288,1.674,.223,.113,3.662,.227,brass)
         B(0,3.641,2.038,13.422,1.016,4.947,brass)
         plaque(56,0,3.608,4.495,11.951,.813,0x66b6b2,0xffde91)
         if(near)for(let i=-5;i<=5;i++){
             const x=i*1.122
             line(x,3.038,2.08,.168,.041,.166)
             R(x,4.166,3.391,x,6.896,4.372,.038,silver,5)
             const col=i%3===0?red:i%3===1?blue:cream
             quad([x,6.895,4.37],[x+.838,6.843,4.678],[x+.744,5.479,4.263],[x,5.569,3.89],col,m.lit)
         }
      })
      for(let [x,z,a,w] of [[-108.373,-208.991,half,59.631],[-134.849,-179.016,0,52.611]]){
         G(x,11.226,z,a,()=>{
            B(0,14.023,.094,w,.468,.393,stone)
            B(0,13.672,.12,w,.192,.587,pale)
            B(0,5.527,.1,w,.483,.471,pale)
            const n=round(w/4.274)
            for(let i=0;i<n;i++){
               let u=(i+.5-n/2)*w/n
               if(a!==0&&abs(u-4)<7)continue
               F(u,9.447,.052,2.566,4.711,blackGlass)
               if(near){
                  for(let t of [-1,0,1])B(u+t*1.299,9.449,.114,.085,4.751,.131,ink)
                  for(let t of both)B(u,9.449+t*2.477,.148,2.863,.205,.317,stone)
                  B(u,10.22,.106,2.655,.072,.124,silver)
               }
            }
         })
      }
      for(let s of both){
         G(-135.087,145.613,-208.942+17.203*s,s<0?pi:0,()=>{
            sign(63,0,0,0,24.808,4.988,0xff4741)
            for(let i=-6;i<=6;i++)B(i*1.881,-.919,-.091,.063,5.971,.078,ink)
            B(0,-1.209,-.182,25.262,.093,.106,ink)
         })
         G(-107.65,11.081,-205.418+s*23.188,half,()=>{
            B(0,10.171,.616,.816,12.284,2.944,navy)

            G(0,10.172,.811,-s*half,()=>{
               B(0,0,.422,2.466,12.147,.033,blue)
               for(let i=0;i<10;i++){
                  if(i===3)continue
                  sign(80+i,0,5.214-i*1.157,.459,1.42,1.316,white)
               }
            })
         })
      }
   }
   // One near-only sheet for the field-painted plywood, site notice, latch
   // plates and service doors. Its seed is independent of the PENN 1 sheets.
   function fenceSheets(k,phase,texture,raster){
      const out={},rand=k.rng(4010733)
      const map=texture(1024,512,c=>{
         const bar=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
         const type=(word,x,y,size,color,width)=>{
            c.font='bold '+size+'px Arial, sans-serif';c.fillStyle=color;c.fillText(word,x,y,width)
         }
         bar('#343931',0,0,1024,512)
         for(let i=0;i<8;i++)phase(function plywood(){
            const x=i*128
            c.save();c.translate(x,0);c.beginPath();c.rect(0,0,128,384);c.clip()
            const fade=c.createLinearGradient(0,0,0,384)
            for(const [p,color] of [[0,'#979489'],[.04,'#dcdad5'],[.34,'#f7f6f3'],[.77,'#e8e9e7'],[.95,'#d2cdc1'],[1,'#736c64']])fade.addColorStop(p,color)
            bar(fade,0,0,128,384)
            for(let j=0;j<72;j++)bar(rand()<.65?'#3a322507':'#ffffff18',rand()*128,rand()*320,rand()*4,21+rand()*207)
            for(let j=0;j<280;j++){
               const y=rand()<.5?rand()*382:380-83*rand()**2
               bar(rand()<.63?'#392f2440':'#ffffffac',rand()*128,y,rand()*3,.4+rand()*1.1)
            }
            bar('#403f39ad',0,0,4,384);bar('#ffffffc0',4,1,1,380);bar('#403e367c',124,0,4,384)
            for(let y=12;y<377;y+=58)for(let u of [8,119]){
               const q=y+3*rand()
               bar('#74553728',u-1,q,1.8,rand()*16)
               bar('#514e46',u-1,q-1,2.4,2.4);bar('#fff',u,q-1,1,.8)
            }
            c.restore();raster(c)
         })
         phase(function siteNotices(){
            bar('#d5ccba',2,387,332,122);bar('#1f312c',7,392,322,25)
            type('401 SEVENTH AVENUE',13,412,21,'#fffae8',278)
            type('SITE ACCESS',15,433,11,'#26352e',130)
            bar('#8e9188',15,441,138,57)
            for(let j=0;j<9;j++)bar('#bdbeb6',19+j*15,445,12,49)
            for(let y of [446,466,488])bar('#7f8986',16,y,135,4)
            bar('#ba6e40',52,470,57,18);bar('#30423c',169,427,150,12)
            type('KEEP THIS GATE CLEAR',176,436,9,'#faf7e9',136)
            for(let j=0;j<10;j++)bar('#737671',169,445+j*5,85+rand()*65,1.8)
            bar('#e9e9e1',344,388,158,120);bar('#951f19',348,392,150,30)
            type('DANGER',362,416,26,'#fff',127);type('NO ENTRY',354,455,28,'#242725',138)
            type('AUTHORIZED',361,477,15,'#272a27',132);type('PERSONNEL ONLY',356,496,15,'#272a27',139)
            bar('#c9c5b8',513,391,157,114);bar('#38433f',519,397,145,102)
            for(let j=0;j<10;j++){
               bar('#82847c',523,400+j*9.7,137,4);bar('#abab9c',523,400+j*9.7,137,1.3)
            }
            bar('#d7caa8',679,388,342,53);type('401   SEVENTH  AVENUE',691,426,31,'#27312d',317)
            for(let i=0;i<2;i++){
               bar('#c2b694',679+172*i,451,168,54)
               type(i?'W 32 ST':'W 33 ST',688+172*i,490,34,'#27312d',148)
            }
            raster(c)
         })
      },true)
      out.paint=new T.MeshStandardMaterial({map,roughness:.84,vertexColors:true})
      out.paint.userData.noShadow=true
      return out
   }
   function hotelLot(){
      if(near&&!k.shared.pennFence)return k.sharedSheets('pennFence',fenceSheets,hotelLot)
      const paint=k.shared.pennFence?.paint
      const panel=(u,y,z,w,h,x,v,W,H,color=0xffffff)=>
         tile(u,y,z,w,h,color,paint,x/1024,1-(v+H)/512,(x+W)/1024,1-v/512)
      // The former hotel lot wraps around three sloping sidewalks. The
      // flashing stays level while the individual sheets meet the grade.
      const runs=[
         [200.144,-39.562,60.436,-half,[-26,-9,11,23],[-17.4,16.6],.6],
         [259.332,-69.912,117.99,pi,[-54,-30,-17,9,31,54],[-42,21,43],-4.8],
         [259.313,-9.363,118.009,0,[-54,-32,-8,15,30,53],[-43,3,42],-19.7],
         [318.32,-39.713,60.177,half,[-22,-4,23],[-13,14],5.3]
      ]
      const tops=[.49,.72,.94,.86,.79,.51,.34,.17]
      const jobs=runs.map(([x,z,w,a,art,legends,gate],side)=>function pennFence(){
         G(x,0,z,a,()=>{
            const grade=u=>height(x+cos(a)*u+sin(a)*.16,z-sin(a)*u+cos(a)*.16)
            const top=15.417,count=round(w/1.22),span=(w-.065)/count
            B(0,12.479,0,w,5.903,.142,0x303831)
            if(far)return
            B(0,15.443,0,w-.105,.048,.223,0x8d8a7e)
            if(near)for(let j=0;j<count;j++){
               const u=(j-count*.5)*span,v=u+span,l=grade(u)-.072,h=grade(v)-.072
               const s=(j*5+floor(j/3)+side*3)%8
               const col=[0x354039,0x383e35,0x394039,0x373e35,0x37423b][(s+j)%5]
               quad([u,l,.083],[v,h,.083],[v,top,.083],[u,top,.083],col,paint,(128*s+125)/1024,.996,(128*s+3)/1024,.255)
               if(j%5===0&&j)B(u,(l+top)*.5,.089,.025,top-l,.026,0x252a25)
            }
            // A stepped field of overlapping warm-grey bars, broken by the
            // few unpainted service gates. No added footprint at the curb.
            for(const [i,center] of art.entries()){
               const flip=(i+side)%2?-1:1
               for(const [j,ratio] of tops.entries()){
                  const u=center+flip*(j-3.5)*.529,l=grade(u)-.048,h=(top-l)*ratio
                  const tone=[0x9b917f,0x8f8472,0xb2a793,0xa49b8b][(j+i)%4]
                  if(near)panel(u,l+h*.5,.103,.494,h,128*((i+j)%8)+10,5,109,376,tone)
                  else tile(u,l+h*.5,.102,.494,h,tone)
               }
            }
            for(let u of legends)sign(7,u,grade(u)+1.68,.139,5.726,.678,0xe3d7c0)
            if(!near)return
            for(let j=0;j<count;j+=5){
               const u=(j-count*.5)*span,v=min(w*.5-.063,u+5*span-.009)
               beam([u,grade(u)+.046,.117],[v,grade(v)+.046,.117],.149,.057,0x48463f)
            }
            const y=grade(gate),freight=side===1||side===2,radius=freight?2.58:.639
            const heightGate=freight?top-y-.212:2.238
            for(let s of both){
               const jamb=gate+s*radius,mid=gate+s*radius*.5
               B(jamb,y+heightGate*.5,.137,.083,heightGate+.06,.103,0x2c322c)
               if(freight||s>0){
                  const leaf=freight?mid:gate,width=(freight?radius:radius*2)-.061
                  B(leaf,y+heightGate*.5,.133,width,heightGate-.04,.047,0x38433d)
                  panel(leaf,y+heightGate*.5,.162,width-.016,heightGate-.047,128*(side+s+2)+6,4,116,376,0x3c4841)
                  for(let h of [.224,heightGate-.21]){
                     B(jamb-s*.139,y+h,.188,.351,.069,.035,0x747972)
                     B(jamb,y+h,.209,.045,.143,.041,0xa5a298)
                  }
                  B(leaf,y+.091,.175,width,.116,.021,0x6c736e)
               }
               if(freight)for(let h of [.486,1.973])B(jamb-s*.186,y+h,.176,.112,.051,.013,0xd59043)
            }
            const latch=gate-(freight?0:.521)
            B(gate,y+heightGate,.136,2*radius+.14,.071,.112,0x232c26)
            B(latch,y+1.075,.204,.318,.074,.052,0x84877c)
            B(latch+.03,y+1.021,.238,.028,.094,.038,0xa7aaa4)
            B(latch+.03,y+.977,.248,.076,.071,.044,0xac8851)
            if(freight){
               B(gate,y+heightGate*.5,.178,.045,heightGate-.088,.027,0x242b27)
               panel(gate-1.18,y+1.573,.181,.514,.389,345,389,156,118)
               panel(gate+1.17,y+1.579,.182,1.021,.341,681+172*(side-1),453,164,50)
            }else{
               panel(gate,y+1.641,.184,.448,.345,345,389,156,118)
               panel(gate,y+.427,.186,.426,.312,515,393,153,110)
            }
            const notice=gate+radius+1.009
            B(notice,y+1.515,.142,1.429,.557,.057,0x1d211b)
            panel(notice,y+1.515,.179,1.394,.518,4,389,328,118)
            if(!side)panel(gate,y+2.422,.139,1.561,.239,681,390,338,49)
         })
      })
      // Two freestanding advertising boards left after demolition.
      rect(200.393,-69.701,318.017,-9.543,10.348,13.496,0x897e70)
      if(near)for(let i=0;i<14;i++)for(let j=0;j<7;j++){
         const x=205.144+i*8.245,z=-64.721+j*8.141
         B(x,13.927,z,1.236,.889,1.217,0x96734b)
         B(x,14.379,z,1.369,.053,1.341,0xcba375)
      }
      for(let [z,p] of [[-56.404,0],[-24.291,1]])G(202.514,13.459,z,-half,()=>{
         for(let s of both){
            B(s*6.117,8.779,-.224,.483,17.787,.473,coal)
            if(!far)B(0,3.766,0,13.714,.157,.212,coal,0,0,s*.447)
         }
         B(0,12.512,0,20.627,11.816,.634,black)
         if(!far){
           print(p,-5.631,12.472,.324,9.13,11.222)
           sign(p?8:7,4.661,13.385,.328,9.9,1.553)
           sign(67,4.661,11.694,.326,7.396,.757,0xdeb991)
         }
      })
      // Submit the display groups after the two boards in either path.
      if(k.phases)k.phases(...jobs)
      else for(const job of jobs)job()
   }
   G(b.x,0,b.z,b.ry,()=>G(-150,0,115,0,()=>{
      function finish(){Q.dispose();jewel.dispose()}
      const jobs=far?[lobby,one,target,street,north,west,hotelLot,finish]:
         [lobby,socialStair,one,officeFronts,officeCorner,officePorticos,passage,stationHead,crown,
          plazaDining,target,street,southFronts,north,northGallery,west,hotelLot,finish]
      if(k.phases)k.phases(...jobs)
      else for(const job of jobs)job()
   }))
 }
 window.Landmarks ||= {}
 // Staff use the established stationary actor budget. The standing level is
 // the interior finish floor 80 mm above the surveyed grade at each door.
 const exteriorVendors=[
    [129.84,13.309,-90.299,.042],[134.525,13.309,-90.299,-.149],
    [141.57,13.309,-90.301,.103,1],[151.421,13.309,-90.301,-.092,1],
    [164.092,12.798,-104.73,half+.041,1],[164.092,12.478,-121.48,half-.081],
    [112.131,11.916,-146.189,half+.048]
 ].map(([x,y,z,yaw,g])=>({x:x-150,y,z:z+115,yaw,counter:.871,reach:.34,indoor:true,apron:g?'forest':'canvas'}))
 // Small waiting groups stand beside the two station thresholds. Local y
 // follows the apron grade, including the slope east toward Sixth Avenue.
 const exteriorGuests=[
    [25.126,11.93,-148.527,-0.99,'phone'],
    [26.385,11.93,-148.98,-0.968,'view',true],
    [33.183,11.93,-148.821,1.117,'coffee'],
    [34.487,11.93,-148.201,-2.416,'browse'],
    [48.163,11.93,-148.732,-1.881,'view',-1],
    [54.989,11.93,-148.179,-0.172,'coffee'],
    [31.891,12.532,-133.499,-0.712,'view'],
    [29.464,12.532,-129.817,1.142,'phone'],
    [38.228,12.532,-131.117,2.941,'view',true],
    [107.783,11.827,-149.875,0.481,'phone'],
    [110.549,11.847,-149.71,-0.127,'coffee'],
    [113.244,11.866,-149.573,0.415,'view',-1],
    [115.152,11.901,-147.109,-1.442,'coffee'],
    [115.347,11.91,-145.96,-1.816,'browse'],
    [81.773,11.388,-177.783,2.8,'phone'],
    [99.473,11.489,-177.323,-3.091,'view'],
    [107.424,11.539,-177.587,-2.416,'shopping'],
    [115.917,11.624,-177.484,-2.76,'shopping'],
    [117.819,11.637,-177.957,1.629,'phone'],
    [132.262,12.027,-149.722,1.182,'phone'],
    [133.477,12.039,-149.441,-1.762,'view',-1],
    [144.103,12.155,-149.867,-0.447,'browse'],
    [152.021,12.229,-149.882,-1.919,'coffee'],
    [241.409,14.676,-149.236,0.714,'shopping'],
    [247.593,14.792,-149.39,-0.491,'browse'],
    [251.887,14.864,-149.52,0.351,'shopping'],
    [253.344,14.902,-149.896,-0.786,'phone'],
    [257.115,14.903,-149.665,0.228,'view'],
    [263.45,14.961,-149.897,0.595,'shopping'],
    [267.454,14.961,-149.454,-0.081,'browse']
 ].map(([x,y,z,yaw,role,roller])=>({x:x-150,y,z:z+115,yaw,role,roller}))
 window.Landmarks.pennWalk={exteriorGuests,exteriorVendors,label:'West 34th Street',bins,phased:true,phaseMid:true,north:29,lon:-73.99122523659783,lat:40.75075470293597,
  w:584,depth:241,h:244,absoluteY:true,ignoreBins:['1014387','1088970','1088971','1015201'],walk,block,build}
})()

})()
;
// districts/perry.js
;;(()=>{
'use strict'
// Van Nest block and Bleecker corner. Local X follows Perry to West Fourth.
// See research/perry.md for footprint provenance and interpretation.
;(()=>{
 const pi=Math.PI,tau=pi*2,{cos,sin,abs,min,max}=Math,sides=[-1,1],cache=new WeakMap()
 const chalk=0xe4dccc,buff=0xc9b89e,iron=0x242426,soot=0x14181b,gold=0xb88c47,glass=0x344149
 // Address, BIN, surveyed height, storeys, bays, masonry, trim, sash,
 // steps, entry bay, return bay count (signed), footprint clockwise.
 const rows=[
   [60,1011261,13.5,3,3,0x947567,0x896a5b,0x202124,1,0,0,[112.08,8.99,105.91,9.01,105.97,24.51,109.52,24.5,109.54,27.83,112.15,27.82]],
   [62,1011260,13.5,3,3,0xa28372,0x997a6b,0x2d2520,11,0,0,[105.91,9.01,99.55,9.04,99.61,24.53,105.97,24.51]],
   [64,1011259,13.5,3,3,0x997f70,0x8b7163,0x1c2322,11,0,0,[99.55,9.67,93.47,9.7,93.54,27.53,99.62,27.5]],
   [66,1011258,13.89,3,3,0x867267,0x80675c,0x222120,11,0,0,[93.47,9.06,87.39,9.08,87.46,27.55,93.54,27.53]],
   [68,1011257,17.17,4,3,0xc7957d,0xaf725a,0x342723,2,2,0,[87.39,9.08,81.3,9.11,81.37,27.57,87.46,27.55]],
   [70,1011256,17.32,4,3,0xe2d5bd,0xd9ccb2,0x413a37,6,0,0,[81.3,9.11,75.4,9.13,75.46,24.9,81.36,24.88]],
   [72,1011255,16.62,4,3,0x886b5e,0x73564b,0x292021,1,0,0,[75.4,9.13,69.04,9.15,69.1,24.2,73.03,24.18,73.05,28.12,75.48,28.11]],
   [74,1011254,14.28,3,3,0xa68978,0x907366,0x252520,1,0,0,[69.04,9.15,62.78,9.18,62.84,24.22,69.1,24.2]],
   [76,1011253,14.02,3,3,0x82685a,0x74584c,0x2b2020,11,0,0,[62.78,9.18,57,9.2,57.06,24.25,62.84,24.22]],
   [78,1011252,14.9,3,3,0xa3583e,0xc0af9c,0x282324,1,0,0,[57,9.2,50.99,9.22,51.05,24.27,57.06,24.25]],
   [80,1011251,18.62,5,6,0x984932,0xbf9880,0x302825,3,2.5,0,[50.99,9.22,38.53,9.27,38.58,24.32,40.66,24.31,39.89,25.32,39.91,30.17,50.33,30.13,50.31,25.28,49.34,24.27,51.05,24.27]],
   [84,1011250,14.47,3,3,0x937e73,0x6f564a,0x222322,10,2,0,[38.53,9.27,32.38,9.3,32.45,27.81,38.6,27.79]],
   [86,1011249,16.16,4,3,0xac5941,0xc8b99f,0x252320,2,0,0,[32.37,7.01,26.26,7.04,26.3,18.75,32.41,18.73]],
   [61,1078191,12.99,3,4,0xa55442,0xd9cab1,0xe8e3d8,5,1,0,[99.06,-6.55,107.26,-6.69,106.94,-24.65,98.74,-24.51]],
   [63,1011318,21.44,6,6,0xba9269,0xe0cdb2,0x45372f,2,2.5,0,[84.14,-7.07,99.04,-7.33,98.91,-14.75,95.25,-14.68,95.11,-22.52,95.81,-22.53,95.76,-25.26,98.72,-25.31,98.6,-32.45,83.69,-32.19,83.82,-25.05,86.83,-25.1,86.85,-23.51,87.87,-23.52,88.02,-14.9,84,-14.83]],
   [67,1078193,18.17,5,1,0x9e8472,0x7a5e53,0x252324,3,0,0,[78.05,-8.06,80.33,-8.1,82.27,-7.03,84.15,-7.06,83.79,-27.22,81.75,-27.18,81.66,-32.09,77.62,-32.02]],
   [69,1078194,18.18,5,3,0x9e8472,0x7a5e53,0x252324,3,2,0,[72.66,-7.97,78.05,-8.06,77.62,-32.02,73.96,-31.95,74.05,-27.05,72.32,-27.02]],
   [71,1011319,12.97,3,3,0x846b5e,0x6c5348,0x211f22,10,0,0,[66.97,-7.87,72.65,-7.97,72.37,-23.73,66.69,-23.63]],
   [73,1011320,16.9,4,3,0x877369,0x6c594e,0x181c1d,1,0,0,[61.24,-7.77,66.97,-7.87,66.69,-23.63,60.96,-23.53]],
   [75,1011321,14.32,3,4,0xa65944,0x977261,0x38353a,1,0,0,[52.94,-7.62,61.24,-7.77,60.96,-23.53,52.66,-23.38]],
   [77,1011322,25.02,6,4,0xad7a57,0xe1ccac,0x242629,8,1.5,0,[45.69,-7.5,52.94,-7.62,52.83,-13.46,51.94,-14.62,51.82,-21.09,50.81,-21.08,50.78,-22.76,51.79,-22.77,51.74,-25.91,52.59,-27.16,52.49,-32.66,45.24,-32.54,45.34,-27.04,46.26,-25.81,46.31,-22.68,47.48,-22.7,46.92,-21.56,46.97,-18.4,47.57,-17.88,46.4,-17.86,46.46,-14.52,45.58,-13.33]],
   [79,1011323,18.47,5,4,0x914931,0xb68d79,0x403832,5,2.5,0,[38.36,-7.37,45.69,-7.5,45.24,-32.54,37.91,-32.41,38.02,-26.37,40.57,-26.42,40.64,-22.6,38.09,-22.56,38.16,-18.7,40.71,-18.74,40.79,-14.45,38.23,-14.41]],
   [81,1011324,18.16,5,4,0x914931,0xb68d79,0x403832,5,.5,0,[30.56,-7.23,38.36,-7.37,38.23,-14.41,37.35,-15.47,37.31,-18.01,38.16,-18.7,38.09,-22.56,36.67,-22.53,36.65,-23.87,37.2,-23.88,37.04,-32.87,29.75,-32.74,29.84,-28.06,30.52,-28.07,30.57,-25.39,31.73,-25.41,31.78,-22.45,30.29,-22.42,30.36,-18.61,30.94,-17.94,30.99,-15.36,30.43,-14.27]],
   [83,1067711,8.53,3,3,0x954b3c,0xbdaf97,0x232426,1,2,0,[23.91,-7.69,30.55,-7.81,30.33,-20.24,23.69,-20.12]],
   [85,1011326,12.9,3,3,0xa84e38,0xe0d2b9,0x2b2c27,3,0,0,[17.34,-7.58,23.91,-7.69,23.69,-20.12,17.12,-20]],
   [381,1011247,17.85,5,3,0xb15e4a,0xbe8874,0x292323,0,0,0,[8.09,15.19,8.12,22.04,25.52,21.98,25.49,15.12]],
   [383,1011248,17.22,5,3,0xb7584c,0xb48070,0x322725,0,0,-7,[8.06,7.11,8.09,15.19,26.29,15.12,26.26,7.04]],
   [384,1011232,20.34,6,5,0xe6d8c1,0xd4b49c,0x26221e,0,0,7,[-7.72,20.38,-7.71,7.47,-26.74,7.45,-26.75,20.21,-22.45,20.22,-22.44,16.21,-18.33,16.22,-18.33,20.36]],
   [385,1011327,9.88,3,3,0xbbb9b2,0xe8e2d4,0x383936,0,0,4,[7.39,-14.63,7.52,-7.4,17.34,-7.58,17.19,-15.85,15.29,-15.82,15.31,-14.77]],
   [386,1011293,9.67,3,3,0xc0bcb3,0xd6cdbc,0x242222,0,0,-6,[-7.78,-7.56,-7.74,-13.42,-23.23,-13.51,-23.26,-7.65]],
   [387,1011329,9.58,3,2,0xc0bdb6,0xe5ded3,0x312c2c,0,0,0,[7.31,-19.36,7.39,-14.63,15.31,-14.77,15.29,-15.82,17.19,-15.85,17.13,-19.54]],
   [388,1011292,13.62,4,3,0xa75f46,0xe3d3b0,0x392c29,0,0,0,[-7.74,-13.42,-7.71,-19.39,-20.48,-19.47,-20.51,-13.49]]
 ].map(([id,bin,h,floors,n,c,t,f,steps,bay,end,flat])=>{
    const p=[]
    for(let i=0;i<flat.length;i+=2)p.push([flat[i],flat[i+1]])
    return {id,bin:String(bin),h,floors,n,c,t,f,steps,bay,end,p}
 })
 const bins=rows.map(o=>o.bin),walls=[],stairs=[]
 const angle=(a,b)=>Math.atan2(a[1]-b[1],b[0]-a[0])
 function line(a,b){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,w=Math.hypot(a[0]-b[0],a[1]-b[1]),A=angle(a,b)
    const C=cos(A),S=sin(A),at=(u,v)=>[x+u*C+v*S,z-u*S+v*C]
    const rect=(u,v,W,D)=>walls.push([at(u,v),at(u+W,v),at(u+W,v+D),at(u,v+D)])
    return {x,z,w,A,C,S,at,rect}
 }
 function init(k,b){
    const C=cos(b.ry),S=sin(b.ry)
    const level=(x,z)=>k.height?.(b.x+x*C+z*S,b.z-x*S+z*C)||0
    walls.length=stairs.length=0
    for(const o of rows){
       const {id,p,n,bay,end,steps}=o,a=line(p[0],p[1]),{w,rect}=a
       const y=level(a.x,a.z),Y=y+steps*.186
       o.front=a;o.y=y
       o.ret=end?end>0?line(p[1],p[2]):line(p.at(-1),p[0]):null
       if(id>300){
          const base=p.map(q=>q.slice())
          for(const i of [0,1])base[i]=a.at(w*(i-.5),-.88)
          if(end){
             let i=end>0?1:0,j=end>0?2:p.length-1
             base[i]=o.ret.at(-Math.sign(end)*(o.ret.w/2-.88),-.88)
             base[j]=o.ret.at(Math.sign(end)*o.ret.w/2,-.88)
          }
          o.base=base;walls.push(base)
          rect(-w/2,-.91,w,1.04)
          o.ret?.rect(-o.ret.w/2,-.91,o.ret.w,1.04)
          continue
       }
       walls.push(p)
       const deep=id%2===0&&id<=84
       const width=id===70?2.02:id===77?1.96:steps>6?1.76:1.57
       const half=width/2,X=(bay-(n-1)/2)*(w-.36)/n,land=steps>=8 ? .87:.652
       const step=steps>7&&id%2===1 ? .23:.279,run=land+steps*step
       const fence=deep?min(3.72,a.z-5.21):id===71?2.12:abs(a.z)>7.52?1.59:.98
       const gardens=[]
       if(id===79||id===81){
          // These two tenements have side flights. Local +Z of the
          // step frame runs parallel to the storefronts.
          const side=id===79?1:-1,z=.912
          const start=a.at(X-side*half,z),end=a.at(X+side*half,z),edge=line(start,end)
          const yaw=a.A-side*pi/2
          const off=X-side*(half+steps*step),x0=min(X-half,off),x1=max(X+half,off)
          const left=side>0?-w/2:x1+1.317,right=side>0?x0-1.317:w/2
          gardens.push({x:(left+right)/2,w:right-left})
          rect(left,.01,right-left,1.693)
          rect(x0,.01,x1-x0,.228)
          rect(x0,1.622,x1-x0,.162)
          rect(side>0?x1-.09:x0,.01,.09,1.67)
          const s={...a,X,width,half,run,land,y,Y,step,steps,fence:1.693,gardens,side}
          o.s=s
          stairs.push({...s,x:edge.x,z:edge.z,X:0,run:half+steps*step,land:half,C:cos(yaw),S:sin(yaw),side})
          continue
       }
       for(const s of sides){
          const left=s<0?-w/2:X+half+.06,right=s<0?X-half-.06:w/2
          if(right-left<.36)continue
          gardens.push({x:(left+right)/2,w:right-left})
          rect(left,.01,right-left,fence)
       }
       const chain=id===66
       o.s={...a,X,half,width,step,land,run,y,Y,steps,chain,fence,gardens}
       if(chain)rect(X-half,.01,width,run)
       else{
          rect(X-half,.01,.089,run);rect(X+half-.089,.01,.089,run)
          stairs.push(o.s)
       }
       rect(-w/2,-.16,w,.39)
    }
    line([91,4.46],[91.2,4.46]).rect(-.146,-.15,.292,.30)
 }
 function walk(x,z){
    for(const {x:X,z:Z,C,S,X:cx,half,run,step,steps,y,side} of stairs){
       if(abs(x-X)>7||abs(z-Z)>5)continue
       const u=(x-X)*C-(z-Z)*S,v=(x-X)*S+(z-Z)*C
       if(v>=(side?-half:0)&&v<=run&&abs(u-cx)<=half)
          return y+.186*min(steps,1+Math.floor((run-v)/step))
    }
    return null
 }
 const shops={
    381:['IL BISONTE',0x443834],383:['Brooklinen',0x253649],384:['D Ô E N',0x202126],
    385:['ana luisa',0x952c24],386:['ROBERT MARC NYC',0x232323],387:['LELE SADOUGHI',0x36302d],388:['BOYAR GIFTS',0x27433c]
 }
 const labels=rows.map(o=>String(o.id)).concat(Object.values(shops).map(s=>s[0]),['PRIVATE','PROPERTY','NO TRESPASSING','88','92','87','91','NEW YORK','FLORENCE','WEST VILLAGE'])
 function textures(k){
    if(cache.has(k.shared))return cache.get(k.shared)
    const {T}=k,r=k.rng(1007017),widths=[]
    const letters=k.tex(1536,1024,c=>{
       c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
       labels.forEach((s,i)=>{
          c.font=([31,32,33,34,35,36,37,38,39,40,41].includes(i)?'bold 45px Arial':[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30].includes(i)?'47px Georgia':'500 43px Arial')
          const w=Math.min(369,Math.ceil(c.measureText(s).width)+4)
          widths.push(w)
          c.fillText(s,192+384*(i%4),32+64*(i>>2),w-2)
       })
    })
    const brick=k.tex(768,512,c=>{
       const line=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
       line(0,0,768,512,'#c5baac')
       for(let j=0;j<40;j++)for(let i=-1;i<24;i++){
          const x=(i+j%2*.5)*32,y=j*12.8
          const w=31.21-r()*.7,h=11.98-r()*.45,v=172+r()*82|0
          line(x,y,w,h,'rgb('+[v,v-.5-r()*9,v-1-r()*11].join(',')+')')
          line(x,y,w,1,'#2c17133c');line(x,y+h-.89,w,1,'#fff6e441')
          for(let m=0;m<8;m++)line(x+r()*24,y+r()*10,r()*7,1.15,'#503d321e')
       }
    })
    brick.wrapS=brick.wrapT=T.RepeatWrapping
    const panes=k.tex(1536,768,c=>{
       for(let j=0;j<12;j++){
          c.save();c.translate((j%6)*256,Math.floor(j/6)*384);c.beginPath();c.rect(0,0,256,384);c.clip()
          const shade=[0,0,0,0,70,114,178,64,277,0,338,11][j]
          const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
          const g=c.createLinearGradient(0,0,0,384)
          g.addColorStop(0,'#14151a');g.addColorStop(.73,j===1?'#664630':'#252428');g.addColorStop(1,'#171618')
          rect(0,0,256,384,g)
          for(let i of sides){
             let w=22+46*r(),x=i===1?256-w:0
             rect(x,0,w,384,j%2?'#f2e6c728':'#fff4e308')
             for(let u=0;u<w;u+=5+r()*7)rect(x+u,0,3,384,i===1?'#ffffff12':'#1313152c')
          }
          if(j%3===1)rect(44,122,138,3,'#f5d593ad')
          if(shade){
            rect(0,0,256,shade,j%2?'#a79a84':'#c1bcae')
            for(let y=0;y<shade;y+=5)rect(0,y,256,1.3,'#251d1d5b')
            rect(0,shade,256,4,'#8a806c')
          }
          rect(0,0,256,12,'#100c1070');rect(247,0,9,384,'#13121660')
          c.restore()
       }
    })
    const lace=k.tex(96,416,c=>{
       c.strokeStyle='#181a1b';c.fillStyle='#191b1c';c.lineWidth=7
       c.fillRect(43,0,10,416)
       for(let i of [67,108,283,327])c.fillRect(38,i,20,12)
       c.beginPath();c.ellipse(48,202,32,84,0,0,tau);c.stroke()
       for(let i of [35,374]){
          c.beginPath();c.ellipse(0,i,42,28,0,0,tau);c.stroke()
          c.beginPath();c.ellipse(96,i,42,28,0,0,tau);c.stroke()
       }
    })
    lace.wrapS=lace.wrapT=T.RepeatWrapping
    const rock=k.tex(512,512,c=>{
       c.fillStyle='#f0eeed';c.fillRect(0,0,512,512)
       for(let i=0;i<15490;i++){
          c.fillStyle=i%3?'rgba(57,35,26,.074)':'rgba(255,255,247,.38)'
          c.fillRect(r()*512,r()*512,.5+r()*r()*9,.5+r()*2.2)
       }
       for(let i=0;i<8;i++){
          const y=i*64
          c.fillStyle='#281c1844';c.fillRect(0,y,512,.93)
          c.fillRect((128*i)%512,y,.87,64);c.fillRect((128*i+256)%512,y,.87,64)
          c.fillStyle='#ffffee91';c.fillRect(0,y+1,512,.91)
       }
    })
    rock.wrapS=rock.wrapT=T.RepeatWrapping
    const blades=k.tex(256,256,c=>{
       for(let j=0;j<15;j++){
          const x=43+r()*171
          for(let i=0;i<49;i++){
             let a=r()*tau,d=r()*38
             const v=136+r()*109|0
             c.fillStyle='rgb('+[v,v,v-15].join(',')+')'
             c.beginPath();c.ellipse(x+d*cos(a),222-i*3.75+sin(a)*d,4+r()*6,2+r()*3,a,0,tau);c.fill()
          }
       }
    })
    const m={
       iron:new T.MeshStandardMaterial({map:lace,side:T.DoubleSide,alphaTest:.45}),
       stone:new T.MeshStandardMaterial({map:rock,vertexColors:true,bumpMap:rock,bumpScale:.046,roughness:.83}),
       leaves:new T.MeshStandardMaterial({map:blades,vertexColors:true,side:T.DoubleSide,alphaTest:.44}),
       print:new T.MeshBasicMaterial({map:letters,vertexColors:true,alphaTest:.25,side:T.DoubleSide}),
       brick:new T.MeshStandardMaterial({map:brick,vertexColors:true,bumpMap:brick,bumpScale:.019,roughness:.91}),
       window:new T.MeshBasicMaterial({map:panes}),
       glass:new T.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false}),
       light:new T.MeshBasicMaterial({color:0xffde99,toneMapped:false}),
       room:new T.MeshStandardMaterial({vertexColors:true,emissive:0x422d20,roughness:.79,side:T.DoubleSide}),
       detail:new T.MeshStandardMaterial({vertexColors:true,roughness:.57,side:T.DoubleSide}),
       widths
    }
    for(const mat of [m.light,m.print,m.glass])mat.userData.noShadow=true
    for(const mat of [m.glass,m.window]){
       const see=mat===m.glass
       mat.customProgramCacheKey=()=>see?'py-shop':'py-loft'
       mat.onBeforeCompile=s=>{
          const a='varying vec3 perryPt; varying vec3 perryN;\n'
          s.vertexShader=a+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            perryPt=(modelMatrix*vec4(position,1.)).xyz;
            perryN=mat3(modelMatrix)*normal;`)
          s.fragmentShader=a+s.fragmentShader.replace('#include <map_fragment>',`
            #include <map_fragment>
            vec3 sight=normalize(cameraPosition-perryPt),n=normalize(perryN);
            vec3 r=reflect(-sight,n);
            float f=clamp(dot(n,sight),.08,1.);
            vec3 pt=perryPt+r*mix(20.,13.6,abs(n.x))/f;
            vec2 q=vec2(pt.x*n.z-pt.z*n.x,pt.y);
            float lot=fract(sin(floor(q.x/8.6)*47.41)*709.2);
            vec2 win=vec2(q.x*.36,q.y*.237);
            vec2 v=abs(fract(win)-.5);
            vec2 a=min(fwidth(win)+.021,vec2(.22));
            vec2 light=1.-smoothstep(vec2(.278,.342)-a,vec2(.278,.342)+a,v);
            vec3 facade=mix(vec3(.28,.114,.067),vec3(.39,.361,.311),lot);
            facade*=1.-.21*smoothstep(.41,.485,v.y);
            facade=mix(facade,vec3(.063,.087,.102),light.x*light.y);
            vec3 sky=mix(vec3(.92,1.,1.11),vec3(.19,.444,.765),smoothstep(.05,.94,r.y));
            vec3 view=mix(vec3(.112,.107,.103),mix(facade,sky,smoothstep(10.+lot*10.,11.+lot*10.,q.y)),smoothstep(-.4,1.4,q.y));
            float l=sin(q.x*.68+r.z)*cos(q.y*.31)+.47*sin(q.x*7.)*cos(q.y*7.)+.27*cos(q.y*16.+q.x*13.);
            view=mix(view,vec3(.106,.155,.053),.8*smoothstep(-.58,.22,l)*smoothstep(2.,6.,q.y)*(1.-smoothstep(11.,18.,q.y)));
            float strength=.16+.58*pow(1.-f,2.31);
            ${see?'diffuseColor=vec4(view,strength);':'diffuseColor.rgb=mix(diffuseColor.rgb,view,strength+.076);'}
          `)
       }
    }
    cache.set(k.shared,m);return m
 }
 function build(k,anchor,lod=0){
   const {T,box:B,group:G,plane:F,rod}=k,near=!lod,far=lod===2,m=far?{}:textures(k),r=k.rng(426)
   const q=new T.PlaneGeometry(),tint=new T.Color(),D=near?window.UptownDetail(k):null
   q.setIndex([0,1,2,0,2,3])
   q.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
   function patch(p,mat,uv,color=0xffffff){
      if(typeof mat==='number'){color=mat;mat=m.detail||color}
      const a=q.attributes;tint.set(color)
      for(let i=0;i<4;i++){
        a.position.setXYZ(i,...p[i]);a.color.setXYZ(i,tint.r,tint.g,tint.b)
      }
      a.uv.array.set(uv||[0,0,1,0,1,1,0,1]);q.computeVertexNormals()
      k.add(q,mat)
   }
   const tile=(x,y,z,w,h,material,u,v,U,V,color)=>patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],material,[u,v,U,v,U,V,u,V],color)
   function sign(j,x,y,z,w,h,color=chalk){
      j=labels.indexOf(String(j));const a=(j%4+.5)/4,d=m.widths[j]/3072,v=(15-(j>>2))/16
      tile(x,y,z,w,h,m.print,a-d,v,a+d,v+.0625,color)
   }
   const brick=(x,y,z,w,h,c)=>tile(x,y,z,w,h,m.brick,0,0,w/5.13,h/3.21,c)
   function pane(x,y,z,w,h){
     const j=r()*12|0,a=(j%6)/6,b=j<6 ? .5:0
     if(near)D.glass(x,y,z,w,h,j+Math.round(x*11+y*7),false)
     else tile(x,y,z,w,h,m.window,a+.002,b+.002,a+.164,b+.498)
   }
   function bar(x,y,X,Y,z,d,c){
      const a=Math.atan2(Y-y,X-x),l=Math.hypot(Y-y,X-x)
      F((x+X)/2,(y+Y)/2,z,l,d,c,0,0,a)
   }
   function slope(x,y,X,Y,z,d,depth,c){
      B((x+X)/2,(y+Y)/2,z,Math.hypot(Y-y,X-x),d,depth,c,0,0,Math.atan2(Y-y,X-x))
   }
   function arch(x,y,z,w,h,thick,c,fill){
      const n=near?10:4
      for(let j=0;j<n;j++){
         const point=(i,t)=>[x+(w/2+t)*cos(i*pi/n),y+(h+t)*sin(i*pi/n),z]
         const a=point(j,0),b=point(j+1,0)
         patch([a,b,point(j+1,thick),point(j,thick)],c)
         if(fill)patch([[a[0],y-.013,z-.065],[b[0],y-.013,z-.065],[b[0],b[1],z-.065],[a[0],a[1],z-.065]],fill)
         if(fill&&near&&h>.51&&j%3===1)bar(x,y,a[0],a[1],z-.035,.034,iron)
      }
   }
   function outline(p,lo,h,c){
     const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
     const g=new T.ExtrudeGeometry(shape,{depth:h-lo,bevelEnabled:false})
     g.rotateX(-pi/2).translate(0,lo,0);k.add(g,c);g.dispose()
     if(!far){
       const roof=new T.ShapeGeometry(shape)
       roof.rotateX(-pi/2).translate(0,h+.024,0);k.add(roof,0x635f59);roof.dispose()
     }
   }
   function along(a,b,fn){
     const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
     G(x,0,z,angle(a,b),()=>fn(Math.hypot(a[0]-b[0],a[1]-b[1])))
   }
   function ladder(x,w,start,dy,count,c){
      for(let i=0;i<count;i++){
         const y=start+i*dy,run=.59*w
         B(x,y,.701,w,.086,1.296,c)
         if(!near)continue
         B(x,y+.959,1.321,w,.049,.052,c)
         F(x,y+.236,1.336,w,.034,c)
         for(let j=0;j<=20;j++)F(x+w*(j/20-.5),y+.502,1.348,.024,.906,c)
         for(let s of sides){
           B(x+s*w*.494,y+.955,.699,.046,.046,1.277,c)
           B(x+s*w*.418,y-.431,.694,.072,.074,1.401,c,0,-.587)
           B(x+s*w*.492,y+.498,.706,.034,.954,.044,c)
         }
         if(i>0){
            const a=x-run/2,b=x+run/2
            for(let z of [.172,.793])slope(a,y-dy,b,y,z,.121,.045,c)
            for(let j=1;j<14;j++){
               const X=a+j*run/14,Y=y-dy+j*dy/14
               patch([[X-.14,Y,.181],[X+.14,Y,.181],[X+.14,Y,.785],[X-.14,Y,.785]],c)
               F(X,Y+.414,.796,.025,.911,c)
            }
            bar(a,y-dy+.847,b,y+.847,.804,.042,c)
         }else{
            for(let s of sides)B(x-.52+s*.226,y-.378,1.396,.032,2.859,.048,c)
            for(let j=0;j<10;j++)F(x-.52,y+.927-.291*j,1.42,.476,.038,c)
         }
      }
   }
   const mid=lod===1,tr=(x,y,z,w,h,c)=>tile(x,y,z,w,h,m.stone,0,0,w/3.28,h/3.23,c)
   const shade=(c,s)=>tint.set(c).multiplyScalar(s).getHex()
   const orb=new T.IcosahedronGeometry(1,0),M=new T.Matrix4()
   const gem=(x,y,z,a,b,d,c)=>k.add(orb,c,M.makeScale(a,b,d).setPosition(x,y,z))
   function sprig(x,y,z,w,h=1,color=0x57783a,leaves=4){
      for(let i=0;i<leaves;i++){
         const a=pi*i/leaves,D=w*.611*cos(a),Z=w*.611*sin(a),D2=D+.12*w*(r()-.5)
         const y0=y+h*(r()*.17-.14),Y=y0+h
         patch([[x-D,y0,z-Z],[x+D,y0,z+Z],[x+D2,Y,z+Z],[x-D2,Y,z-Z]],m.leaves,null,shade(color,.65+r()*.85))
      }
   }
   // Arches are separate soffit, fascia, reveal and keystone surfaces.
   function vault(x,y,z,w,rise,d,c,border=.105,n=12){
      const P=(a,t,D)=>[x+(w/2+t)*cos(a),y+(rise+t)*sin(a),z+D]
      for(let j=0;j<n;j++){
         const a=j*pi/n,b=(j+1)*pi/n
         const ring=(t,D,u,U,col)=>patch([P(a,t,D),P(b,t,D),P(b,u,U),P(a,u,U)],col)
         ring(0,0,border,0,c)
         ring(0,0,0,-d,shade(c,.52))
         ring(border,0,border,-d,c)
         ring(.015,.015,.032,.015,shade(c,1.36))
      }
      B(x,y+rise+border*.43,z-.29*d,.136,border*1.48,d*.86,shade(c,1.19))
   }
   function windowSash(x,y,w,h,o,level,z=.112){
      const {id,t,f}=o,block=id<=85&&id>=60&&!(id%2)&&![68,78,80].includes(id)
      const tall=level===0&&block,l=y-h/2,u=l+h
      if(mid){F(x,y,z,w,h,glass);F(x,l,z+.028,w+.28,.139,t);return}
      const pointed=id===70&&level===0||(id===81||id===79)&&level===2||id===80&&level===0
      const archRise=pointed?w*.475:(tall||[72,74,76,62,66,71,73].includes(id)) ? .154:0
      F(x,y,z-.041,w+.144,h+.169,0x332b29)
      pane(x,y,z,w,h)
      if(archRise){
         arch(x,u,z+.035,w,archRise,.082,t,glass)
         if(pointed||tall||id===66)vault(x,u,z+.116,w+.02,archRise,.106,t,.092,10)
         if(id===64&&level===0){
            B(x,u+.23,z+.084,w+.43,.119,.315,t)
            B(x,u+.319,z+.099,w+.51,.071,.349,t)
         }
      }else{
         D.face(x,u+.129,z+.048,w+.214,.196,t)
         B(x,u+.206,z+.038,w+.31,.079,.278,t)
      }
      for(let s of sides){
         const X=x+s*(w/2+.024)
         F(X,y,z+.031,.069,h+.066,f)
         patch([[X,l,z+.021],[X,u,z+.021],[X,u,z+.123],[X,l,z+.123]],shade(t,.47))
         if(block||id===73||id===71||id===63)F(X+s*.074,y,z+.12,.118,h+.025,t)
      }
      D.block(x,l-.062,z+.222,w+.309,.115,.269,t)
      if(block){
         D.face(x,l-.032,z+.23,w+.344,.049,t,1.162,1.366)
         if(level<2)for(let s of sides){
            D.block(x+s*(w*.5-.071),l-.174,z+.138,.119,.126,.127,t)
            F(x+s*(w*.5-.071),l-.152,z+.146,.094,.025,shade(t,.573))
         }
      }
      F(x,l-.143,z+.044,w+.18,.069,shade(t,.64))
      F(x,y+.026,z+.038,w,.058,f)
      F(x,l+.03,z+.039,w,.071,f)
      if(id===61||id===85||id===73||id===386||id===385||id===86){
         for(let s of sides)F(x+s*w/6,y,z+.029,.025,h,f)
         for(let i=1;i<4;i++)if(i!==2)F(x,l+h*i/4,z+.031,w,.025,f)
      }
      if((id===85||id===61||id===387)&&level===1){
         for(let s of sides){
            const X=x+s*(w/2+.275),color=id===61?0x253632:0x38423c
            B(X,y,z+.061,.356,h,.092,color)
            for(let i=0;i<20;i++)F(X,l+h*(i+.5)/20,z+.112,.282,.022,shade(color,.42))
         }
      }
      if((id>78||id===63||id===73)&&level>0&&r()<.125){
         B(x,l+.235,z+.153,.682,.421,.504,0xb9b6ab)
         for(let i=-2;i<=2;i++)F(x,l+.236+i*.062,z+.409,.562,.042,0x5b5a58)
         for(let s of sides)rod(x+s*.266,l-.375,z,x+s*.266,l-.02,z+.334,.017,iron,4)
      }
      if(tall&&r()>.31){
         B(x,l+.078,z+.26,w*.837,.169,.233,r()<.5?0x77422d:0x3a3531)
         B(x,l+.146,z+.256,w*.867,.046,.273,0x604432)
         for(let i=-1;i<=1;i++)sprig(x+i*w*.247,l+.123,z+.262,.367,.233+r()*.266,0x486235,3)
      }
   }
   function casing(x,y,z,w,h,c){
      const hi=shade(c,1.52),lo=shade(c,.54)
      F(x,y,z,w,h,lo)
      F(x,y,z+.006,w-.054,h-.055,hi)
      F(x,y,z+.012,w-.081,h-.085,c)
   }
   function doorway(x,Y,o,level,z=.145){
      const {id,t}=o,ornate=[62,64,66,70,71,76,84].includes(id)
      const span=id===70?1.35:id===71?1.08:ornate?1.176:1.09,height=min(level-Y-.36,ornate?2.311:2.412)
      const y=Y+height/2,top=Y+height,half=span/2
      if(mid){F(x,y,z,span,height,iron);return}
      const c=id===66?0x31211f:id===64?0x301d17:id===70?0x56382b:id===85?0x233931:0x292529
      F(x,y,z,span,height,soot)
      for(let s of sides){
         const X=x+s*span/4
         F(X,y,z+.02,span/2-.021,height,c)
         if(ornate||id===61||id===73){
            casing(X,Y+.434,z+.028,half-.155,.47,c)
            casing(X,Y+height*.655,z+.028,half-.161,height*.611,c)
            B(X,Y+.092,z+.028,half-.045,.152,.032,0xb79959)
            const ring=id===64||id===66||id===70
            gem(X,Y+1.107,z+.052,.086,.091,.035,ring?0x7b5836:shade(c,1.6))
            if(ring){
               for(let i=0;i<10;i++){
                  const a=pi*i*.2,b=a+pi*.2
                  rod(X+.064*cos(a),Y+1.039+.082*sin(a),z+.106,X+.064*cos(b),Y+1.039+.082*sin(b),z+.106,.012,i<5?0x926737:0xc79b59,5)
               }
               B(X,Y+1.125,z+.091,.036,.039,.079,0xcd9d55)
               F(X,Y+.698,z+.073,half*.475,.068,gold)
               F(X,Y+.698,z+.079,half*.415,.028,soot)
            }
         }else{
            pane(X,Y+height*.597,z+.04,half-.122,height*.657)
            F(X,Y+height*.619,z+.053,half-.094,.048,c)
            F(X,Y+.437,z+.044,half-.103,.173,shade(c,.65))
         }
         B(x+s*.076,Y+1.021,z+.073,.056,.267,.041,gold)
         rod(x+s*.076,Y+.949,z+.115,x+s*.076,Y+1.079,z+.115,.022,0xe9cc82,6)
         const A=x+s*(half+.097)
         D.block(A,y,z+.241,.187,height+.041,.304,t)
         if(ornate){
            casing(A,y,z+.247,.165,height-.159,t)
            gem(A,Y+.824,z+.264,.105,.105,.062,shade(t,1.14))
            B(A,Y+.077,z+.103,.247,.212,.358,t)
            const J=A+s*.087
            for(let j=0;j<5;j++)B(J,top+.155+j*.118,z+.145+j*.019,.246+j*.018,.128,.324+.037*j,t)
            gem(J,top+.326,z+.453,.131,.161,.079,shade(t,.70))
            gem(J,top+.326,z+.517,.099,.121,.032,shade(t,1.19))
            B(J,top+.725,z+.201,.403,.106,.601,t)
         }
      }
      if(ornate){
         arch(x,top,z+.097,span,.542,.077,c,0x514134)
         vault(x,top,z+.27,span+.062,.546,.223,t,.114,14)
         D.block(x,top+.793,z+.489,span+.803,.107,.592,t)
         vault(x,top+.852,z+.519,span+.758,.357,.553,t,.115,14)
         vault(x,top+.931,z+.565,span+.89,.351,.104,shade(t,1.12),.039,14)
         for(let i=-2;i<=2;i++){
            const a=pi/2+i*.531
            bar(x,top,x+half*.94*cos(a),top+.527*sin(a),z+.067,.019,gold)
         }
         rod(x,top+.502,z+.165,x,top+.334,z+.165,.019,iron,5)
         k.sphere(x,top+.264,z+.165,.074,.112,.073,m.light)
      }else{
         const d=id===79||id===81||id===67||id===69 ? .58:.23
         B(x,top+.166,z+.151,span+.62,.255,.362,t)
         B(x,top+.339,z+d/2,span+.786,.107,d+.296,t)
         F(x,top+.171,z+.337,.475,.221,iron)
      }
      if(ornate){
         B(x+half+.117,Y+1.407,z+.267,.161,.209,.054,0x544632)
         sign(id,x+half+.117,Y+1.407,z+.298,.121,.101,0xf0d598)
      }else sign(id,x,top+.17,z+.346,.242,.213)
   }
   function grill(x,y,z,w,h,up=0){
      patch([[x-w/2,y,z],[x+w/2,y+up,z],[x+w/2,y+up+h,z],[x-w/2,y+h,z]],m.iron,[0,0,w/.187,0,w/.187,1,0,1])
   }
   function newel(x,y,z,c,ball){
      rod(x,y,z,x,y+.872,z,.078,c,7)
      B(x,y+.083,z,.197,.165,.204,c)
      for(let j of [.17,.768,.888])B(x,y+j,z,.183,.044,.184,shade(c,1.26))
      if(ball)gem(x,y+.986,z,.102,.107,.102,shade(c,1.43))
   }
   function garden(o){
      const {id,t}=o,s=o.s
      const {X,width,half,run,step,land,steps,fence,chain}=s,H=steps*.186
      const stone=id===70?0xcabda9:id===66?0x866c5a:t
      const ironwork=[70,76].includes(id)?0x343332:soot
      if(mid){B(X,H/2,run/2,width,H,run,t);return}
      if(s.side){
         const d=s.side,z=.912
         B(X,H/2-.1,z,width,H+.2,width,t)
         B(X,H,z,width+.019,.062,width+.019,t)
         for(let i=0;i<steps;i++){
            const x=X-d*(half+(steps-i-.5)*step),h=(i+1)*.186
            B(x,h/2-.079,z,step,h+.158,width,shade(t,.793))
            G(x,0,z,-pi*d/2,()=>D.step(0,h,step*.5+.016,width+.026,.186,step,t,id+i,i?0:.187))
         }
         G(X,0,z,-pi*d/2,()=>{
            const a=half+(steps-.5)*step,b=half-.5*step
            for(let i of sides){
               const x=i*(half-.039)
               rod(x,1.012,a,x,H+.83,b,.034,iron,6)
               if(i===d)rod(x,H+.83,b,x,H+.83,-half,.034,iron,6)
               G(x,0,(a+b)/2,pi/2,()=>grill(0,.234,0,a-b,.748,H-.186))
               if(i===d)G(x,0,(b-half)/2,pi/2,()=>grill(0,H+.043,0,b+half,.766))
               newel(x,.194,a,soot,true)
            }
            B(0,H+.841,-half,width,.042,.052,iron)
            grill(0,H,-half,width,.836)
         })
      }else{
      for(let i=0;i<steps;i++){
         const d=i===steps-1?step+land:step
         const z=run-i*step-d/2,h=(i+1)*.186
         B(X,h/2-.147,z-.012,width-.019,h+.242,d,shade(stone,.722))
         D.step(X,h,z+d/2,width+.018,.186,d,stone,7*id+i,i?0:.309)
      }
      for(let side of sides){
         const x=X+(half-.044)*side
         const a=run-step*.495,b=land+step*.506,l=a-b,J=H+.835
         if(steps>1){
            for(let i of [0,-.063,-.723])rod(x,.18+.835+i,a,x,J+i,b,i===0 ? .037:.021,ironwork,6)
            G(x,0,(a+b)/2,pi/2,()=>grill(0,.282,0,l,.727,H-.186))
         }
         rod(x,J,b,x,J,.207,.034,ironwork,6)
         G(x,0,(b+.204)/2,pi/2,()=>grill(0,H+.047,0,b-.203,.777))
         newel(x,.174,a,ironwork,!chain)
         if(id===70){
            B(x,.051,(a+fence)/2,.133,.197,fence-a,stone)
            rod(x,.983,a,x,.983,fence,.036,iron,6)
            G(x,0,(a+fence)/2,pi/2,()=>grill(0,.161,0,fence-a,.791))
            newel(x,.114,fence,iron,true)
         }
         if(id===66||id===76||id===64){
            for(let j=0;j<steps;j++){
               const v=.193+j*.186,u=a-step*j
               rod(x,v,u,x,v+.805,u,.019,ironwork,5)
               gem(x,v+.533,u,.045,.081,.048,0x343030)
            }
         }
      }
      if(chain){
         for(let i=-7;i<7;i++)rod(X+i*.12,.664+i*i*.0047,run-.09,X+(i+1)*.12,.664+(i+1)**2*.0047,run-.09,.011,0x594532,5)
         B(X,.533,run-.078,.333,.219,.02,0xf0ede1)
         sign('PRIVATE',X,.579,run-.064,.263,.059,iron)
         sign('PROPERTY',X,.502,run-.064,.271,.066,iron)
         for(let side of sides){
            const x=X+side*.628
            rod(x,H,land-.167,x,H+.286,land-.167,.12,0x463532,9)
            sprig(x,H+.224,land-.167,.53,.445,0x5c742a,5)
         }
         for(let j=0;j<11;j++)sprig(X-half-.029,1+j*.176,run-j*step,.308,.238,0x5c7143,3)
      }
      }
      for(const g of s.gardens){
         const x=g.x,w=g.w
         B(x,-.019,fence/2,w,.194,fence,0x65584d)
         B(x,.086,fence,w,.184,.17,shade(t,.83))
         B(x,1.122,fence,w,.039,.064,iron)
         B(x,.924,fence,w,.022,.052,iron)
         grill(x,.181,fence,w,.92)
         const N=max(1,Math.floor(w/.665))
         for(let j=0;j<=N;j++){
            const X=x+w*(j/N-.5)
            B(X,.659,fence,.037,.999,.041,soot)
            gem(X,1.192,fence,.047,.086,.047,soot)
         }
         for(const side of sides){
            const X=x+side*w/2
            G(X,0,fence/2,pi/2,()=>grill(0,.165,0,fence,.927))
            B(X,1.101,fence/2,.057,.048,fence,iron)
         }
         if(id===70){
            for(const side of sides)newel(x+side*w*.48,.16,fence,iron,true)
         }
         if(w>1.28){
            for(let j=0;j<w/.56;j++){
               const X=x-w*.44+.522*j,z=fence-.31-r()*.358,h=.212+r()*.441
               sprig(X,.088,z,.68,h,j%2?0x526632:0x6a8041)
               if(r()>.44){
                  const color=r()<.5?0xedc1c0:0xfff8d5
                  for(let k=0;k<6;k++)gem(X+.127*cos(k*2.4),h-.042+r()*.097,z+.155*sin(k*2.4),.049,.047,.056,color)
               }
            }
            if([62,64,70,74,80,85,73,75].includes(id)){
               const X=x+w*.25,z=fence*.641
               rod(X,0,z,X-.159,1.734,z,.043,0x4d3a30,6)
               for(let i=0;i<6;i++){
                  const A=i*2.461,u=X+.546*sin(A),v=z+.47*cos(A),Y=1.712+r()*1.446
                  rod(X-.122,1.402,z,u,Y,v,.019,0x4d3a30,5)
                  sprig(u,Y-.243,v,.811+r()*.613,.747+r()*.665,0x617a36)
               }
            }
         }
      }
   }
   function cornice(w,h,c,id){
      B(0,h-.124,.168,w,.236,.524,c)
      if(!near)return
      B(0,h-.373,.116,w,.286,.343,shade(c,.836))
      B(0,h-.529,.105,w,.081,.349,c)
      B(0,h-.192,.227,w,.067,.517,shade(c,1.23))
      const n=Math.ceil(w/.79)
      for(let i=0;i<n;i++){
         const x=w*((i+.5)/n-.5)
         B(x,h-.348,.32,.136,.303,.233,c)
         B(x,h-.466,.278,.097,.259,.184,shade(c,.784))
         for(let s of sides)F(x+s*.214,h-.241,.385,.082,.061,c)
      }
   }
   function mansard(o,w,H){
      const roof=0x494b4c
      const top=o.h
      patch([[-w/2,H,.092],[w/2,H,.092],[w/2,top,-.892],[-w/2,top,-.892]],roof)
      B(0,H+.066,-3.86,w,.142,7.26,roof)
      for(let s of sides)patch([[w/2*s,H,.092],[w/2*s,H,-1.013],[w/2*s,top,-1.013],[w/2*s,top,-.892]],o.c)
      B(0,top,-.895,w,.191,.364,0x4b4541)
      if(!near)return
      for(let i=-4;i<=4;i++)rod(i*.623,H,.126,i*.623,top,-.844,.018,iron,4)
      for(let x of [-1.708,.285,1.598]){
         B(x,H+1.293,-.374,1.108,2.472,1.224,0x545450)
         windowSash(x,H+1.442,.86,1.616,o,3,.396)
         vault(x,H+2.438,.613,1.211,.273,.947,0x4d4846)
         B(x,H+2.382,.342,1.397,.127,.663,0x4c4947)
      }
   }
   function house(o){
      const {id,h,floors,n,c,t,f,steps,bay,front:{w}}=o
      const roof=[70,72].includes(id),H=roof?h-3.37:h
      const br=[61,63,75,77,78,79,80,81,83,85,86].includes(id)
      const art=[60,62,64,66,70,71,72,73,74,76,78,84].includes(id)
      const base=art?1.991:steps*.186
      const dy=(H-base-.486)/(floors-(roof?1:0))
      const dx=(w-.36)/n,bayX=i=>(i-(n-1)/2)*dx
      if(br)brick(0,H/2,.039,w,H,shade(c,1.38));else if(near){
         const tone=[62,64,66,72,74,76].includes(id)?shade(c,.782):c
         D.face(0,H/2,.039,w,H,tone,.704,1.173)
         const h=dy/7
         for(let u=base+h;u<H;u+=h)F(0,u,.047,w,.012,shade(tone,.597))
      }else tr(0,H/2,.039,w,H,c)
      if(near&&(art||id===80||id===63||id===77)){
         const high=art&&id!==70?base:dy+base
         D.face(0,high/2-.06,.061,w,high+.15,t,.511,.938)
         for(let j=0;j<high/.498;j++)F(0,j*.498,.07,w,.017,shade(t,.51))
         if(art&&steps<=6){
            const X=o.s.X,L=-w/2,R=w/2
            for(let [a,b] of [[L,X-1],[X+1,R]])if(b-a>.01)B((a+b)/2,high,.077,b-a,.135,.239,shade(t,1.17))
         }else B(0,high,.077,w,.135,.239,shade(t,1.17))
      }
      const E=steps*.186
      for(let j=0;j<floors-(roof?1:0);j++){
         const y=base+j*dy
         if(id===70&&near){
            if(j>0)B(0,y,.089,w,.113,.267,t)
            for(let s of sides)for(let k=0;k<6;k++)B(s*(w/2-.179),y+(k+.5)*dy/6,.09,.346,dy/6-.022,.209,t)
         }
         for(let i=0;i<n;i++){
            let x=bayX(i)
            const a=id===70&&i>0
            if(a)x=i===1 ? .291:1.643
            const opening=j===0&&(abs(bay-i)<.6&&(!art||steps>5))
            if(opening)continue
            const hh=min(dy*(j===0 ? .686:.609),j===0?2.634:2.125)
            const ww=min(dx*.62,a?1.018:id===63?1.281:1.112)
            const yW=y+dy*(j===0 ? .483:.477)
            const out=(id===63&&j>0&&(i<2||i>=4))||(id===80&&i>=2&&i<4)
            const oriel=id===73&&j===0&&i===0
            if(near&&out){
               B(x,y+dy*.5,.241,dx,dy-.003,.462,id===63?t:c)
               B(x,y,.264,dx,.108,.564,t)
            }
            if(oriel&&near){
               B(x,y+dy/2,.448,1.713,dy,.869,iron)
               for(let u=-1;u<=1;u++){
                  pane(x+u*.525,y+dy*.52,.901,.468,dy*.767)
                  F(x+u*.525,y+dy*.51,.918,.478,.071,iron)
                  F(x+u*.525,y+dy*.52,.921,.025,dy*.767,iron)
               }
               B(x,y+dy-.04,.516,1.858,.091,1.051,iron)
            }else windowSash(x,yW,ww,hh,o,j,out&&near ? .549:.122)
         }
      }
      if(near&&id===61)F(bayX(0),1.493,.192,1.074,2.92,soot)
      if(art&&near){
         for(let i=0;i<n;i++)if(i!==bay){
            const x=bayX(i)
            pane(x,.834,.145,.964,1.451)
            arch(x,1.553,.21,.962,.13,.048,t,glass)
            for(let j=-2;j<=2;j++)F(x+j*.192,.837,.173,.024,1.486,iron)
         }
      }
      doorway(o.s.X,E,o,base+dy)
      garden(o)
      if(near){
         if([63,77,79,81,86].includes(id))ladder(w*.178,2.453,base+dy+.256,dy,floors-1,iron)
         if(id===83||id===69||id===67){
            const y=id===83?base+2*dy:dy+.733
            B(0,y,.42,w-.407,.119,.955,0x3c3836)
            grill(0,y,.844,w-.553,.89)
            B(0,y+.895,.845,w-.443,.052,.048,iron)
         }
      }
      cornice(w,H,id===70?t:id===64||id===66||id===76||id===71||id>77?0x393233:shade(t,.64),id)
      if(roof)mansard(o,w,H)
   }
   function frontage(o,a,ret){
      const {id,h,floors,c,t,f}=o,{w}=a,[name,color]=shops[id]
      const gh=id===384?3.683:id>=385&&id<=387?3.24:3.677
      const n=ret?abs(o.end):o.n,dy=(h-gh-.337)/(floors-1)
      const dx=(w-.605)/n
      if(id>=385&&id<=387)tr(0,(gh+h)/2,.043,w,h-gh,c)
      else brick(0,(gh+h)/2,.043,w,h-gh,shade(c,1.34))
      for(let j=1;j<floors;j++){
         const y=gh+(j-.5)*dy
         if(near&&id===384)F(0,y-.797,.049,w,.142,t)
         for(let i=0;i<n;i++){
            const x=(i-(n-1)/2)*dx
            if(ret&&((id===386&&i===2)||(id===383&&i===5&&!near)))continue
            windowSash(x,y,min(dx*.553,1.095),min(dy*.618,1.84),o,j)
         }
      }
      cornice(w,h,id>=384?shade(t,.877):0x412f31,id)
      if(near&&((ret&&id===383)||(!ret&&[384,388,381].includes(id))))ladder(w*(ret?-.042:-.19),2.751,gh+dy*.186,dy,floors-1,iron)
      if(mid){F(0,gh*.5,.063,w,gh,color);return}
      const span=w-.64,N=Math.max(2,Math.round(span/2.384)),d=span/N
      const door=ret?(o.end>0?N-1:0):(id===385?N-1:0)
      B(0,gh-.353,.012,w,.704,.424,color)
      B(0,gh-.012,.138,w+.11,.098,.469,shade(color,1.42))
      B(0,gh-.612,.185,w,.067,.157,shade(color,1.47))
      const met=ret&&id!==385&&id!==384&&id!==383
      for(let j=0;j<N;j++){
         const x=d*(j-(N-1)/2),W=d-.135,H=gh-.68,entry=j===door
         const home=ret&&(entry||met&&id===386&&j<3)
         const Z=entry?-.163:.127
         const room=id===385?0xe3dace:id===384?0xa37655:0xab936e
         B(x,H/2,-.814,d,H,.116,home?c:room)
         B(x,H-.048,-.305,d,.116,.939,0xc4b39e)
         for(let s of sides){
            B(x+s*d/2,H/2-.08,-.346,.115,H+.195,.957,color)
            B(x+s*d/2,H/2,.155,.132,H,.095,shade(color,1.136))
         }
         if(home){
            B(x,H/2-.043,.009,d-.111,H+.143,.201,id===383?c:id===384?0xd5c39d:0xbfbab3)
            if(entry)doorway(x,.04,{...o,id:({383:88,384:92,385:87,386:91})[id],t:color},H,.17)
            else windowSash(x,H*.508,d*.596,H*.577,o,0,.227)
            continue
         }
         const sill=entry ? .059:.341
         B(x,sill/2-.088,-.316,d-.111,sill+.183,.978,color)
         B(x,sill,-.297,d,.086,1.016,shade(color,1.352))
         if(!entry){
            B(x,sill+.028,-.313,W,.064,.842,0xc9bfa8)
            if(id===384){
               rod(x-W*.439,2.047,-.438,x+W*.439,2.047,-.438,.019,gold,6)
               for(let u=-4;u<=4;u++){
                  const X=x+u*W/11,L=.849+r()*.577
                  rod(X,1.929,-.369,X,2.059,-.441,.009,0x473627,4)
                  const c=[0xefe4c8,0xcaa4a0,0x652d2b,0x405b61,0xdfbb82,0xe5d8c6][r()*6|0]
                  patch([[X-.091,.582,-.209],[X+.092,.619,-.238],[X+.083,1.895,-.378],[X-.083,1.896,-.423]],m.room,null,c)
                  patch([[X-.054,1.926-L,-.201],[X+.074,1.926-L,-.246],[X+.043,1.89,-.378],[X-.071,1.898,-.409]],m.room,null,shade(c,.64))
               }
            }else{
               if(id===383){
                  // Low stacked bedding and rolls of textiles.
                  B(x,.533,-.357,W*.817,.277,.499,0xe4d4bd)
                  B(x,.711,-.353,W*.775,.115,.473,0x879297)
                  for(let u of sides){
                     B(x+u*W*.202,.859,-.369,W*.364,.161,.398,0xebe4db,0,.1,u*.063)
                     rod(x+u*W*.32,.999,-.373,x+u*W*.054,.999,-.353,.101,0xd5c4ae,10)
                  }
                  B(x,1.628,-.532,W*.576,.059,.231,0xb59069)
                  for(let u=-1;u<=1;u++)rod(x+u*.254,1.757,-.513,x+u*.254,1.757,-.311,.113,u===0?0x8e9eac:0xf4eadf,10)
               }else if(id===386){
                  for(let l=0;l<5;l++){
                     const y=.681+l*.275
                     B(x,y,-.407,W*.749,.029,.246,0xd9be97)
                     for(let u=-2;u<=2;u++){
                        const X=x+u*W*.146
                        B(X,y+.07,-.322,.149,.009,.026,gold)
                        for(let s of sides)gem(X+s*.041,y+.061,-.318,.036,.029,.016,l%2===0?0x292223:0x725f50)
                     }
                  }
               }else for(let l=0;l<(id===385?1:3);l++){
                  const y=.701+l*.49
                  B(x,y,-.39,W*.769,.048,.361,0xd9be97)
                  for(let u=-2;u<=2;u++){
                     const X=x+u*W*.156,h=.105+r()*.226
                     B(X,y+.021+h/2,-.401,W*.127,h,.254,[0xe2d3b8,0x754335,0x2d3638,0xefe9da,0xaa7251][r()*5|0])
                     if(id===385)gem(X,y+h+.061,-.38,.051,.052,.052,gold)
                  }
               }
            }
            for(let s of sides){
               const X=x+s*W*.245
               rod(X,H,-.426,X,H-.338,-.422,.008,iron,4)
               gem(X,H-.379,-.423,.091,.117,.097,m.light)
            }
         }else{
            for(let s of sides)B(x+s*.104,1.097,Z+.073,.024,.454,.032,gold)
            B(x,H/2,Z+.024,.074,H,.048,color)
            B(x,2.247,Z+.029,W,.079,.123,color)
            sign(id,x,2.411,Z+.049,.332,.176)
         }
         F(x,(H+sill)/2,Z,W,H-sill,m.glass)
         if(!entry&&(id===384||id===383))casing(x,.162,.189,d-.217,.247,color)
      }
      for(let s of sides)B(s*(w/2-.126),gh/2-.091,-.119,.39,gh+.166,.598,color)
      if([385,386,387].includes(id)){
         const canvas=id===385?0xb42e29:0x2a2927,top=gh-.294
         B(0,top-.329,.704,w-.593,.061,1.43,canvas,0,.457)
         B(0,top-.746,1.329,w-.561,.215,.056,canvas)
         for(let s of sides)rod(s*(w/2-.327),top-.732,.113,s*(w/2-.327),top-.615,1.323,.024,iron,5)
         sign(name,0,top-.741,1.364,min(2.4,name.length*.118),.189)
      }else sign(name,0,gh-.325,.234,min(w*.76,name.length*.219),.401)
   }
   function lamp(y){
      const x=91.1,z=4.46
      G(x,y,z,0,()=>{
         rod(0,0,0,0,4.967,0,.082,iron,10)
         rod(0,0,0,0,1.24,0,.131,iron,12)
         for(let i=0;i<9;i++){
            const a=i*tau/9
            rod(.13*cos(a),.174,.13*sin(a),.13*cos(a),1.26,.13*sin(a),.012,iron,4)
         }
         for(let [a,r,h] of [[0,.21,.14],[.14,.168,.114],[1.149,.173,.065],[1.274,.152,.051],[1.351,.113,.132],[2.488,.106,.061],[3.965,.134,.103],[4.083,.122,.107],[4.882,.141,.144]])rod(0,a,0,0,a+h,0,r,iron,12)
         for(let i=0;i<12;i++){
            const point=j=>[0,4.302+.624*sin(j*pi/12),-.623+.623*cos(j*pi/12)]
            rod(...point(i),...point(i+1),.036,iron,7)
         }
         k.sphere(0,4.987,0,.117,.22,.114,iron)
         k.sphere(0,4.203,-1.246,.225,.071,.228,iron)
         rod(0,4.302,-1.246,0,4.193,-1.246,.102,iron,10)
         k.sphere(0,4.015,-1.246,.181,.224,.181,m.light)
         for(let s of sides)rod(s*.154,4.17,-1.246,s*.082,3.786,-1.246,.013,iron,5)
         gem(0,3.749,-1.246,.079,.108,.075,iron)
      })
   }
   if(!rows[0].front)init(k,anchor)
   G(anchor.x,0,anchor.z,anchor.ry,()=>{
      for(const o of rows)G(0,o.y,0,0,()=>{
         const {id,h,p,front,ret,c}=o
         const H=(id===70||id===72)&&!far?h-3.37:h
         if(far){outline(p,-.39,h,c);return}
         if(o.base&&near){
            const gh=id===384?3.683:id>=385&&id<=387?3.24:3.677
            outline(o.base,-.417,gh-.291,c)
            outline(p,gh-.29,h,c)
         }else outline(p,-.456,H,c)
         if(H<h){
            const back=p.map(q=>q.slice())
            back[0]=front.at(-front.w/2,-1.018);back[1]=front.at(front.w/2,-1.018)
            outline(back,H,h,c)
         }
         G(front.x,0,front.z,front.A,()=>{
            if(id>300)frontage(o,front,false)
            else house(o)
            const u=front.w/2-.51
            B(u,h+.436,-5.385,.718,1.01,1.176,c)
            B(u,h+.936,-5.385,.791,.109,1.268,tint.set(c).multiplyScalar(.74).getHex())
            if(near){
               for(let i of sides)rod(u,h+.974,-5.383+i*.261,u,h+1.203,-5.383+i*.261,.141,0x733c2b,6)
               if(h>=16)B(-.582,h+.543,-9.096,2.157,1.578,2.816,0x736b63)
            }
         })
         if(ret)G(ret.x,0,ret.z,ret.A,()=>frontage(o,ret,true))
         if(id===67)for(let i=1;i<3;i++){
            const {x,z,A,w}=line(p[i],p[i+1])
            G(x,0,z,A,()=>{
               tr(0,h/2,.043,w,h,c)
               for(let j=0;j<5;j++)windowSash(0,2.252+j*3.437,1.09,2.084,o,j)
               cornice(w,h,0x423a35,id)
            })
         }
      })
      if(near){
         const C=cos(anchor.ry),S=sin(anchor.ry)
         lamp(k.height?.(anchor.x+91.1*C+4.46*S,anchor.z-91.1*S+4.46*C)||0)
      }
   })
   orb.dispose();q.dispose()
 }
 window.Landmarks ||= {}
 window.Landmarks.perry={label:'Perry Street',bins,ignoreBins:bins,walls,init,walk,absoluteY:true,north:-11.004478254075085,lon:-74.004932519016,lat:40.735311932782,w:264,depth:74,h:25,build}
})()

})()
;
// districts/pershingCafe.js
;// Pershing Square · summer 2025. The former Central Café is set up for
// breakfast beneath the Park Avenue Viaduct. See research/pershing.md.
;(()=>{
'use strict'
const {abs,min,max,sin,cos,atan2,hypot,sqrt,PI}=Math,S=[-1,1],P=PI*.5,tau=2*PI
const red=0x9a251f,bright=0xc23226,ox=0x782e26,fawn=0xc48745,teak=0x65351f,walnut=0x3b1c13,oak=0x80421e,
 pewter=0x5a5248,tin=0x93938a,steel=0x424137,gilt=0xdeac5a,bronze=0xa6753d,black=0x241a15,glass=0x6c807d,
 brass=0xc09a61,cherry=0x542719,amber=0xffd18c,linen=0xfff4dd,marble=0xd3beb1,chalk=0xddd2c0,stone=0xa7998a,
 burgundy=0x813129,cream=0xffebbc,forest=0x274333,base=-.011
const chairs=[],tables=[],stools=[],circles=[],bench=[]
for(let j=0;j<9;j++){
   const z=-21.607+j*2.447
   tables.push([-3.476,z,-1],[-.59,z,0])
   if(j>=7)tables.push([3.462,z,1])
}
for(let j=0;j<4;j++){
   const z=3.119+j*2.402
   tables.push([-3.476,z,-1],[-.951,z,0],[1.117,z,0],[3.461,z,1])
}
for(const [x,z,s] of tables){
   circles.push([x,z,.608])
   if(s){
      chairs.push([x-.76*s,z,s*P])
      bench.push([x+.821*s,z,-s*P])
   }else for(const t of S)chairs.push([x,z+t*.699,t>0?PI:0])
}
for(let j=0;j<14;j++)stools.push([1.961,-20.573+j*1.048,P])
for(const [x,z] of chairs)circles.push([x,z,.373])
for(const [x,z] of stools)circles.push([x,z,.335])
window.PershingCafe={
 chairs,tables,stools,bench,
 walk(x,z,grade){
   if(x< -4.902&&z>-.084&&z<1.574)return base
   if(z< -28.725&&abs(x)<4.282)return grade+(base-grade)*min(1,max(0,(z+30.823)/2.098))
   if(abs(x)<4.96&&z<28.029&&z>= -28.725)return base
   return null
 },
 block(x,z){
   const a=abs(x)
   if(z>27.955)return false
   if(z< -28.616){
      if(z> -29.837&&a<2.349)return true
      return a>4.064&&a<4.497&&z> -29.541
   }
   if(z>11.713)return a<5.067
   if(z< -27.286)return a<2.402||a>3.906&&a<5.028
   if(x< -4.686||x>4.691)return a<5.089&&!(x<0&&z>-.043&&z<1.403)
   if(z< -24.627&&a<2.373)return true
   if(z> -25.31&&z< -23.927&&a<.717)return true
   if(x>2.395&&z> -22.415&&z< -5.295)return true
   if(x< -3.884&&((z> -22.62&&z< -1.024)||z>2.109))return true
   if(x>3.831&&z> -5.25)return true
   for(let j=0;j<circles.length;j++){
      const [u,v,r]=circles[j]
      if(abs(x-u)<r&&abs(z-v)<r&&(x-u)**2+(z-v)**2<r*r)return true
   }
   return false
 },
 build(k,b,set,g,lod,phase){
   const {T}=k
   if(lod){
      const {box:B}=k
      B(0,2.104,.137,9.958,7.267,55.819,stone)
      for(const s of S){
         B(4.995*s,1.733,-6.11,.149,3.79,41.057,0x343e38)
         B(4.976*s,3.623,-6.11,.129,2.506,33.079,0x5a584f)
      }
      B(0,1.529,-28.072,8.474,3.074,.945,red)
      B(0,2.011,-28.623,6.061,1.621,.176,black)
      return
   }
   phase(function cafeAtlas(){
      set.cafeArt ||= artwork(k)
      set.cafeShade ||= occlusion(k)
   })
   phase(function ironArch(){
      const H=window.PlazaLobby.kit(k,b,set,0,set.cafeArt,finish)
      shell(k,H,b,set,g,phase)
   })
 }
}
function arcY(z){let u=(z+6.793)/19.615;return 2.584+2.312*max(.0,1.-u*u)}
function artwork(k){
   const rng=k.rng(409070)
   return k.tex(1024,1024,(c,w,h)=>{
      c.textAlign='center';c.textBaseline='middle'
      // Lettering and rows of green incandescent bulbs. The fascia sits
      // behind these shapes as separate geometry.
      c.font='900 94px Arial';c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#01291d'
      c.strokeText('PERSHING SQUARE',512,63,983)
      c.fillStyle='#009750';c.fillText('PERSHING SQUARE',512,63,983)
      c.save()
      c.globalCompositeOperation='source-atop'
      for(let j=0;j<13;j++)for(let i=0;i<119;i++){
         const x=i*8.7,y=j*9.6,v=1.871+rng()*.876
         c.fillStyle='#22ff88';c.beginPath();c.arc(x,y,v,0,tau);c.fill()
         c.fillStyle='#61ffab';c.beginPath();c.arc(x+.37,y-.45,v*.522,0,tau);c.fill()
      }
      c.restore()
      c.strokeStyle='#b50304';c.lineWidth=4;c.shadowColor='#ff320a';c.shadowBlur=11
      function neon(word,x,y,font){
         c.font=font+'px Georgia'
         c.strokeStyle='#f21805';c.lineWidth=5.6;c.strokeText(word,x,y)
         c.strokeStyle='#ffd2aa';c.lineWidth=1.65;c.strokeText(word,x,y)
      }
      for(let j=0;j<7;j++){
         const a=(j-3)*.228
         c.save();c.translate(218+195*sin(a),389-192*cos(a));c.rotate(a)
         neon('CENTRAL'[j],0,0,43);c.restore()
      }
      neon('CAFE',218,314,97);c.shadowBlur=0
      c.fillStyle='#1e392a';c.fillRect(443,142,581,174)
      c.lineWidth=2;c.strokeStyle='#ac996e';c.strokeRect(451,151,565,155)
      c.fillStyle='#ded6ab';c.font='31px Georgia';c.fillText('P A R K    A V E N U E',731,193)
      c.font='bold 44px Georgia';c.fillText('V I A D U C T',731,256)
      c.fillStyle='#ffdf93';c.font='60px Georgia';c.fillText('90',538,376)
      for(const [j,name] of ['BREAKFAST','LUNCH','CENTRAL CAFE'].entries()){
         c.font='23px Georgia';c.fillText(name,812,343+29*j)
      }
      // Sepia advertising panels, starburst window roundel, painting and
      // back bar mirror. Graphic content is drawn locally for this room.
      c.fillStyle='#6d472a';c.fillRect(0,435,1024,266)
      const grad=c.createLinearGradient(0,449,0,693)
      grad.addColorStop(0,'#94735b');grad.addColorStop(.34,'#b69266');grad.addColorStop(.68,'#8a6042');grad.addColorStop(1,'#503528')
      c.fillStyle=grad;c.fillRect(7,442,1010,252)
      for(let i=0;i<1600;i++){
         const x=11+rng()*998,y=448+rng()*234
         c.fillStyle=['#35211616','#cfad7d0c','#c2633112'][i%3]
         c.fillRect(x,y,5+rng()*93,1+rng()*4)
      }
      for(let j=0;j<72;j++){
         const x=13+j*14,h=36+rng()*49+(j===39||j===37?57:0)
         c.fillStyle='#3d312acc';c.fillRect(x,673-h,14,h)
         c.fillRect(x+4,673-h*1.21,5,h*.338)
         for(let i=0;i<12;i++){
            c.fillStyle=rng()>.78?'#e4bc85a9':'#201b1536';c.fillRect(x+3+rng()*6,666-h*rng()*.86,2,4)
         }
      }
      c.fillStyle='#4b3226';c.font='italic 49px Georgia';c.fillText('Grand Central',490,505)
      c.font='26px Georgia';c.fillText('N E W     Y O R K',497,552)
      for(let j=0;j<2;j++){
         const x=166+j*337
         c.fillStyle=j?'#ac805a':'#decda9';c.fillRect(x-151,712,302,298)
         c.fillStyle=j?'#733f2a':'#5f4a34'
         for(let t=0;t<37;t++){
            const a=x-141+t*7.64,h=59+rng()*70+(t===27?56:0)
            c.fillRect(a,960-h,7.47,h)
         }
         c.font='bold 21px Georgia';c.fillText(j?'CENTRAL TERMINAL':'PARK AVENUE',x,748,260)
         c.font='16px Georgia';c.fillText('NEW YORK CITY',x,987)
      }
      c.save();c.translate(850,865)
      c.strokeStyle='#d6b079'
      for(let j=0;j<44;j++){c.rotate(tau/44);c.lineWidth=3;c.beginPath();c.moveTo(0,-120);c.lineTo(0,-142);c.stroke()}
      c.lineWidth=6;c.beginPath();c.arc(0,0,110,0,tau);c.stroke()
      c.fillStyle='#e1c595';c.font='bold 51px Georgia';c.fillText('P S',0,0);c.restore()
   },true)
}
function occlusion(k){
   const m=k.tex(256,1024,c=>{
      c.fillStyle='white';c.fillRect(0,0,256,1024)
      c.translate(128,512);c.scale(25.6,1024/44);c.translate(0,9.264)
      const w=c.createRadialGradient(0,0,0,0,0,1)
      w.addColorStop(0,'#000f');w.addColorStop(.481,'#0c0a077d');w.addColorStop(1,'#0000')
      c.fillStyle=w
      for(const [x,z,r] of circles){
         c.save();c.translate(x,z);c.scale(r*1.618,r*1.773);c.globalAlpha=r>.5?.693:.873;c.fillRect(-1,-1,2,2);c.restore()
      }
      for(let j=-20;j<12;j++){
         for(const x of [-4.191,j < -5?3.373:4.219]){
            c.save();c.translate(x,j);c.scale(x>0&&j< -5?1.413:1.047,2.737);c.fillRect(-1,-1,2,2);c.restore()
         }
      }
   })
   if(k.T.NoColorSpace!=null)m.colorSpace=k.T.NoColorSpace
   return m
}


const shade=`
  float pcHash(vec2 p){
     vec3 v=fract(vec3(p.xyx)*vec3(.1019,.1073,.1031));
     v+=dot(v,v.zyx+31.31);return fract((v.x+v.y)*v.z);
  }
  float pcWave(vec2 p){vec2 t=fract(p),q=floor(p);t=t*t*(3.-2.*t);
    return mix(mix(pcHash(q),pcHash(q+vec2(1.,0)),t.x),mix(pcHash(q+vec2(0,1)),pcHash(q+vec2(1)),t.x),t.y);}
  float pcFall(vec2 p){return 1./(1.+dot(p,p));}
  float pcPulse(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
  float pcRound(float a){return abs(fract(a+.5)-.5);}
  vec3 pcGlow(vec3 p,vec3 n,vec3 ray){
     float h=p.y;
     float t=clamp(h*.2,0.,1.);
     float side=abs(p.x);
     float cool=pcPulse(side-4.86,3.82)*(.77-.55*max(0.,n.x*sign(p.x)));
     float door=pcPulse(p.z+28.53,5.1)*max(0.,.63-n.z*.35);
     vec2 chain=vec2(p.x*1.031,pcRound((p.z+21.52)/5.91)*5.91);
     float spot=pcFall(chain*.61)*(.493+max(0.,n.y)*.896);
     float spill=pcFall(vec2((p.x-3.83)*.61,max(0.,abs(p.z+13.981)-6.9)))*(.89+n.x*.159);
     float floor=clamp(.51+.46*h,.32,1.);
     vec3 focus=vec3(.812,.442,.185);
     return (.313+.062*n.x+.171*n.y)*vec3(1.05,.82,.67)
         +vec3(.734,.769,.794)*(cool+door)*.49
         +focus*(spot*(.726+t*.774)+spill*.718)*floor;
  }
  vec3 pcRoom(vec3 p,vec3 r){
     float d=(4.78-sign(r.x)*p.x)/max(abs(r.x),.011);
     vec2 a=p.zy+d*r.zy;
     float open=step(abs(a.x+7.),18.7)*smoothstep(.6,1.1,a.y)*(1.-smoothstep(3.5,4.8,a.y));
     float g=smoothstep(.013,.044,pcRound((a.x+7.)/1.98));
     float hot=pcPulse(pcRound((p.z+r.z*2.81+21.51)/5.91),.074)*pcPulse(r.y-.426,.303);
     return vec3(.147,.076,.031)*(.5+.5*max(0.,r.y))+
         open*g*vec3(.514,.53,.52)+vec3(1.41,.832,.304)*hot;
  }
  vec3 pcShade(vec3 p,vec3 n,vec3 v,vec3 color,float finish){
     vec3 r=reflect(-v,n);float fres=1.-abs(dot(n,v));
     vec2 st=abs(n.y)>.625?p.xz:vec2(abs(n.z)>.58?p.x:p.z,p.y);
     vec3 light=pcGlow(p,n,r),outColor=color*light;
     float grain=pcHash(floor(st*227.))-.5;
     if(finish<.5){
        outColor*=1.+grain*.103;
     }else if(finish<1.5){
        vec2 uv=mat2(.7071,.7071,-.7071,.7071)*p.xz/.251;
        vec2 e=abs(fract(uv)-.5);
        float a=pcHash(floor(uv));
        float seam=smoothstep(.478,.499,max(e.x,e.y));
        float speck=pcWave(p.xz*31.)-.5;
        float edge=smoothstep(.62,.72,e.x+e.y);
        vec3 tile=mix(color,vec3(.104,.039,.014),edge*.772);
        tile*=1.-.21*seam+grain*.163+speck*.181+(a-.5)*.122;
        outColor=tile*light+pcRoom(p,r)*(.031+fres*fres*.164);
     }else if(finish<2.5){
        float dark=pcWave(st*vec2(3.1,113.)+pcWave(st*2.463)*5.);
        float grain2=pcWave(st*vec2(2.21,64.));
        outColor*=.735+.248*dark+.221*grain2+.077*grain;
        outColor+=pcRoom(p,r)*(.048+.143*fres*fres);
     }else if(finish<3.5){
        outColor*=.873+.237*pcWave(st*118.);outColor+=vec3(.091,.045,.024)*fres;
     }else if(finish<4.5){
        outColor+=color*(.264+pcRoom(p,r)*1.442+pcPulse(r.y-.13,.084)*.632+fres*fres*.478);
     }else if(finish<5.5){
        outColor=color*(2.183+.264*pcWave(st*13.));
     }else if(finish<6.5){
        float stipple=pcWave(st*9.542);
        outColor=color*(.713+.22*n.y+.097*n.z)*(.839+.219*stipple+.136*grain);
     }else if(finish<7.5){
        outColor=.123*color+pcRoom(p,r)*(.773+.136*fres);
     }else if(finish<8.5){
        outColor+=pcRoom(p,r)*(.211+.422*fres*fres);
     }else if(finish<9.5){
        outColor=color*(1.581+.281*pcPulse(v.x,.52));
     }else{
        outColor=color*(.971+.151*fres)+pcRoom(p,r)*.042;
     }
     float contact=texture2D(pcShadeMap,vec2(p.x/10.+.5,.5-(p.z+9.264)/44.)).r;
     if(p.z<12.&&p.z>-30.)outColor*=mix(max(contact,.178),1.,smoothstep(.0,.65,p.y));
     return outColor;
  }
`
function finish(k,b,set,room,map){
   const key=map?'cafeMap':'cafeSurface'
   if(set[key])return set[key]
   const {T}=k
   const m=new T.MeshBasicMaterial({map:map||null,side:T.DoubleSide,vertexColors:true,alphaTest:map?.284:0})
   m.userData.localOrigin=true
   m.customProgramCacheKey=()=>map?'central-cafe-letter':'central-cafe-grain'
   m.onBeforeCompile=s=>{
      s.uniforms.pcFrame={value:set.inv}
      s.uniforms.pcShadeMap={value:set.cafeShade}
      const vars='uniform mat4 pcFrame;varying vec3 pcRoomP;varying vec3 pcNormal;varying float pcFinish;\n'
      s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        mat4 pcObject=pcFrame*modelMatrix;
        #ifdef USE_INSTANCING
           pcObject=pcObject*instanceMatrix;
        #endif
        pcRoomP=(pcObject*vec4(position,1.)).xyz;
        pcNormal=mat3(pcObject)*normal;
        #ifdef USE_MAP
           pcFinish=color.r;
        #else
           pcFinish=uv.x;
        #endif
      `)
      s.fragmentShader='uniform sampler2D pcShadeMap;\n'+vars+shade+s.fragmentShader
         .replace('#include <color_fragment>',map?'':'#include <color_fragment>')
         .replace('#include <opaque_fragment>',`
           vec3 pcView=normalize((pcFrame*vec4(cameraPosition,1.)).xyz-pcRoomP);
           outgoingLight=pcShade(pcRoomP,normalize(pcNormal)*(gl_FrontFacing?1.:-1.),pcView,diffuseColor.rgb,pcFinish);
           #include <opaque_fragment>
         `)
   }
   return set[key]=m
}
function glazing(k,set){
   if(set.cafeWindows)return set.cafeWindows
   const m=new k.T.MeshBasicMaterial({color:0xb1aea1,side:k.T.DoubleSide,transparent:true,depthWrite:false,opacity:.173})
   m.forceSinglePass=true;m.userData.localOrigin=true
   m.customProgramCacheKey=()=> 'pershing-window-2'
   m.onBeforeCompile=s=>{
      s.uniforms.pcFrame={value:set.inv}
      window.CityLocalGlass?.(k,s)
      const vars='uniform mat4 pcFrame;varying vec3 pcRoomP;varying vec3 pcNormal;varying vec3 pcPoint;varying vec3 pcFace;\n'
      s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         pcPoint=(modelMatrix*vec4(position,1.)).xyz;pcFace=mat3(modelMatrix)*normal;
         pcRoomP=(pcFrame*vec4(pcPoint,1.)).xyz;pcNormal=mat3(pcFrame)*pcFace;
      `)
      s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 v=normalize((pcFrame*vec4(cameraPosition,1.)).xyz-pcRoomP);
         vec3 n=normalize(pcNormal);vec3 r=reflect(-v,n);
         float d=abs(r.x)>.18?(18.-pcRoomP.x*sign(r.x))/abs(r.x):33.;
         vec3 p=pcRoomP+d*r;
         vec2 f=abs(fract(vec2(p.x+p.z,p.y)*vec2(.412,.227))-.5);
         float cell=(1.-smoothstep(.314,.371,f.x))*(1.-smoothstep(.324,.35,f.y));
         vec3 blocks=mix(vec3(.274,.264,.224),vec3(.073,.078,.079),cell);
         float fres=pow(1.-clamp(abs(dot(v,n)),.0,1.),2.53);
         vec3 sky=vec3(.363,.518,.678);
         vec3 street=mix(vec3(.098,.112,.124),blocks*.704,smoothstep(0.,4.,p.y));
         #ifdef CITY_LOCAL_GLASS
            if(gl_FrontFacing&&abs(n.x)>.89){
               vec3 N=normalize(pcFace);
               vec3 bounce=reflect(normalize(pcPoint-cameraPosition),N);
               vec2 tilt=vec2(dot(bounce.xz,vec2(N.z,-N.x)),bounce.y)/max(.081,dot(bounce,N));
               street=mirrorVista(pcPoint,N,tilt,street,sky,.86);
            }
         #endif
         // Nearby umbrellas span the terrace. Reflect their timber posts
         // and alternating canvas on the plate-glass side of the café.
         if(pcRoomP.x< -4.736&&r.x<-.083){
            vec2 hit=pcRoomP.zy+r.zy*(-8.98-pcRoomP.x)/r.x;
            float bay=floor((hit.x+13.94)/2.926+.5);
            float edge=abs((hit.x+13.94)-bay*2.926);
            if(bay>=0.&&bay<=10.&&abs(bay-5.)>.53){
               float awning=1.-smoothstep(.038,.074,abs(hit.y-(2.768-.378*edge)));
               awning*=1.-smoothstep(1.281,1.374,edge);
               awning=max(awning,(1.-smoothstep(.031,.108,abs(hit.y-2.114)))*step(1.146,edge)*step(edge,1.319));
               float post=(1.-smoothstep(.018,.052,edge))*step(.754,hit.y)*step(hit.y,2.76);
               vec3 cloth=mix(vec3(.472,.398,.322),vec3(.42,.037,.028),step(5.4,bay));
               street=mix(street,cloth,awning*.764);
               street=mix(street,vec3(.115,.061,.032),post*.712);
            }
         }
         float grime=1.-smoothstep(.38,.78,pcRoomP.y);
         outgoingLight=street*vec3(.873,.957,.982)+.174*sky*smoothstep(.167,.461,r.y);
         diffuseColor.a=gl_FrontFacing?.322+fres*.429+grime*.073:.131+fres*.263;
         #include <opaque_fragment>
      `)
   }
   return set.cafeWindows=m
}


function shell(k,H,b,set,g,phase){
   const {T,B,G,F,R,sphere,panel,strip,frame}=H
   const windowGlass=glazing(k,set),panelGeo=new T.PlaneGeometry(),pose=new T.Matrix4(),scale=new T.Vector3()
   const pane=(x,y,z,w,h,a=0)=>k.add(panelGeo,windowGlass,pose.makeRotationY(a).scale(scale.set(w,h,1)).setPosition(x,y,z))
   // The opening of the restaurant is under the north arch. The upper
   // deck and end piers continue to be part of the terminal structure.
   B(0,-.2495,-8.041,9.774,.477,41.368,0x978778,1)
   B(0,-.953,-7.083,9.951,1.131,39.139,stone,6)
   B(0,1.963,20.192,9.923,7.341,15.447,stone,6)
   B(0,5.367,-7.746,9.969,.612,39.226,pewter,6)
   for(const s of S){
      const x=s*4.996
      for(const [a,d] of s<0?[[-26.408,-.329],[1.453,12.44]]:[[-26.408,12.44]]){
         const z=(a+d)*.5
         B(x,-.576,z,.097,1.831,d-a,0x918377,6)
         B(x,.337,z,.174,.137,d-a+.009,stone,6)
         B(x,.452,z,.151,.127,d-a+.011,steel,6)
      }
      B(x,3.562,12.559,.318,4.061,1.421,0xab9e86,6)
      B(x,2.191,20.426,.12,6.716,14.224,0xb19e83,6)
      for(let j=-1;j<8;j++){
         const y=.428+.612*j
         B(x+s*.046,y,20.667,.053,.027,13.87,0x70655a,6)
         for(let t=0;t<7;t++)B(x+s*.049,y+.311,14.321+t*1.941+(j%2)*.521,.032,.571,.022,pewter,6)
      }
      G(x+s*.089,0,21.121,s*P,()=>{
         B(0,1.157,.019,5.796,3.544,.151,steel,6)
         for(let j=0;j<21;j++)B(0,-.398+j*.153,.142,5.699,.122,.078,0x767269,6,0,.287)
         for(let j=-2;j<=2;j++)B(1.319*j,1.182,.181,.078,3.399,.121,0x47483f,6)
         frame(0,1.189,.229,5.726,3.314,.103,.156,pewter,6)
      })
      // Each long arch has slim dark verticals, broad plate girders,
      // bolted splices and three projecting flange runs.
      for(let i=0;i<40;i++){
         const a=-26.408+i*39.23/40,c=a+39.23/40,h=arcY(a),q=arcY(c)
         const point=(z,t,d=0)=>[x+s*d,t,z]
         F(point(a,h),point(c,q),point(c,5.849),point(a,5.849),0x989076,6)
         for(const [u,v,d,tint] of [[0,.146,.243,pewter],[.143,.48,.189,0xb1a788],[.478,.609,.221,0x756d5a]]){
            F(point(a,h+u,d),point(c,q+u,d),point(c,q+v,d),point(a,h+v,d),tint,6)
            F(point(a,h+u),point(c,q+u),point(c,q+u,d),point(a,h+u,d),steel,6)
         }
         if(i%4===0){
            B(x+s*.063,(h+6.135)*.5,a,.178,5.406-h,.121,pewter,6)
            for(let j=0;j<5;j++)sphere(x+s*.217,h+.199,a+j*.107,.027,.027,.027,steel,4)
         }
         if(i%4===0&&i>0&&i<39){
            const u=x+s*.22
            // Riveted steel returns and a low pair of polished stops,
            // with cast brass lights clear of the through routes.
            for(let y of [.678,h-.212]){
               B(u-s*.062,y,a,.087,.182,.154,steel,6)
               for(let v of S)sphere(u-s*.006,y+.044*v,a,.018,.018,.018,tin,4)
            }
            if(i%8===0||s<0&&i===12){
               const y=2.653
               B(u-s*.033,y+.171,a,.129,.534,.166,steel,6)
               R(u,y+.331,a,u+s*.369,y+.331,a,.029,gilt,4,8)
               R(u,y+.162,a,u+s*.219,y+.323,a,.016,bronze,4,6)
               R(u+s*.354,y+.182,a,u+s*.354,y+.337,a,.023,brass,4,9)
               G(u+s*.354,y,a,s*P,()=>{
                  R(0,.117,0,0,.22,0,.151,brass,4,10,.053)
                  R(0,-.129,0,0,.129,0,.117,amber,5,10,.109)
                  for(let n=0;n<4;n++){
                     let t=n*P
                     R(.116*sin(t),-.148,.116*cos(t),.112*sin(t),.129,.112*cos(t),.012,steel,4,5)
                  }
                  R(0,-.173,0,0,-.129,0,.117,bronze,4,10,.134)
                  R(0,-.212,0,0,-.172,0,.039,gilt,4,7,.077)
               })
            }
         }
         const opening=s<0&&i>=26&&i<29
         if(!opening){
            pane(x-s*.083,(.312+(h+q)*.5)*.5,(a+c)/2,c-a+.004,(h+q)*.5-.31,s*P)
         }
         if(!(s<0&&(i===27||i===28))){
            B(x-s*.069,(h+.338)*.5,a,.184,h-.17,.073,steel,4)
            B(x+s*.034,(h+.39)*.5,a,.039,h-.312,.026,0x837b67,4)
         }
      }
      panel(x+s*.26,5.067,-6.793,1.769,.572,[446,144,571,168,10],s*P)
      B(x+s*.211,5.067,-6.793,.097,.678,1.858,brass,6)
      for(let z of [-15.673,3.72])panel(x+s*.062,2.559,z,1.222,1.222,[687,709,322,310,9],s*P)
   }
   // South wall to the covered crossing at 41st Street.
   B(0,1.92,27.933,8.825,7.027,.237,0x988773,6)
   B(0,1.063,28.087,4.16,3.419,.159,steel,6)
   for(let i=0;i<15;i++)B(0,-.489+i*.215,28.194,4.058,.087,.098,0x574e3e,6,0,.194)
   B(0,1.837,11.983,9.611,4.036,.362,walnut,2)
   B(0,4.188,12.023,9.796,1.775,.223,ox,3)
   panel(0,2.335,11.772,7.619,1.766,[8,444,1004,248,0],PI)
   G(0,2.335,11.771,PI,()=>{
      frame(0,0,0,7.673,1.827,.049,.07,gilt,4)
   })
   B(0,.952,11.573,9.463,.879,.259,burgundy,3)
   B(0,1.415,11.563,9.463,.086,.32,teak,2)
   // The side door opens flush onto the raised patio, between two
   // regular dining bays in the broad western plate arch.
   phase(function terraceDoors(){
      G(-4.992,0,.562,-P,()=>{
         for(const s of S){
            B(s*.932,1.482,.029,.128,3.206,.239,teak,2)
            B(s*1.042,1.582,.065,.041,3.166,.184,brass,4)
            G(s*.821,0,-.388,-s*1.571,()=>{
               frame(0,1.27,.009,.799,2.531,.078,.087,red,2)
               pane(0,1.472,.017,.719,1.951)
               B(0,.271,.011,.789,.528,.13,red,2)
               R(.268,.814,.076,.268,1.188,.076,.018,gilt,4)
            })
         }
         B(0,2.589,.021,1.961,.164,.19,teak,2)
         pane(0,3.481,-.056,1.89,1.741)
         for(const s of S){
            pane(s*1.195,2.439,-.078,.551,4.133)
            B(s*1.204,.316,.019,.499,.569,.157,teak,2)
         }
      })
   })
   phase(function marquee(){portal(H,pane,g)})
   phase(function rivetedCeiling(){ceiling(H)})
   phase(function mahoganyBar(){bar(k,H)})
   phase(function diningRoom(){dining(H)})
}
function portal(H,pane,g){
   const {B,F,G,R,panel,frame,sphere}=H
   const left=-4.233,right=4.234
   for(let j=0;j<18;j++){
      const x=left+(right-left)*j/18,u=left+(right-left)*(j+1)/18
      const y=g(x,-30.823),v=g(u,-30.823)
      F([x,y+.003,-30.823],[x,base,-28.725],[u,base,-28.725],[u,v+.003,-30.823],0x978e83,6)
      if(j===0||j===17){
         const q=j?u:x
         F([q,y,-30.823],[q,base,-28.725],[q,y-.219,-28.725],null,stone,6)
      }
   }
   B(0,4.375,-27.545,9.476,2.473,1.399,0x9d743c,6)
   for(let i=-7;i<=7;i++)B(i*.574,4.328,-28.262,.572,2.147,.11,i%2?0xbd4627:0xe3a43e,6)
   B(0,3.138,-28.46,6.714,.197,3.561,teak,2)
   B(0,3.232,-30.192,6.762,.084,.222,bronze,4)
   B(0,3.194,-30.318,6.812,.119,.098,red,2)
   B(0,3.586,-30.096,5.779,.618,.118,forest)
   panel(0,3.586,-30.162,5.737,.671,[4,4,1017,117,5],PI)
   for(const s of S){
      for(let i=0;i<5;i++)sphere(s*(2.955+.106*i),3.362,-30.213,.037,.037,.037,amber,5)
      B(s*3.045,3.044,-28.228,1.998,.169,.968,red,2)
      B(s*3.283,2.672,-28.158,1.795,.492,.307,red,2)
      panel(s*3.293,2.672,-28.32,1.056,.298,[657,321,337,95,9],PI)
      for(const x of [2.206,4.038]){
         B(x*s,1.543,-28.246,.128,3.126,.168,red,2)
         B(x*s,1.503,-28.342,.031,2.99,.029,brass,4)
      }
      G(s*3.933,0,-27.748,s*1.56,()=>{
         frame(0,1.192,0,.956,2.406,.072,.124,red,2)
         pane(0,1.389,.034,.831,1.812)
         B(0,.254,0,.941,.519,.143,red,2)
         R(.284,.91,-.12,.284,1.342,-.12,.02,brass,4)
      })
      B(s*4.486,1.582,-27.858,.754,3.449,.387,teak,2)
      B(s*4.674,4.324,-27.072,.434,2.521,1.508,pewter,6)
      B(s*4.74,.837,-26.716,.393,2.523,1.527,teak,2)
      B(s*4.921,2.418,-26.718,.073,1.051,1.515,steel)
   }
   // Curved display bay projecting under the striped canopy.
   const path=[[-2.202,-28.046],[-2.197,-29.149],[-2.022,-29.557],[-1.671,-29.737],[-.917,-29.737],[.917,-29.737],[1.671,-29.737],[2.022,-29.557],[2.197,-29.149],[2.202,-28.046]]
   for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j],d=hypot(x-u,z-v),a=atan2(v-z,x-u)
      G((x+u)*.5,0,(z+v)*.5,a,()=>{
         B(0,.245,.003,d+.009,.651,.103,red,2)
         B(0,.542,.056,d+.011,.058,.085,bronze,4)
         B(0,.021,.031,d+.008,.077,.059,walnut,2)
         B(0,2.559,.048,d+.006,.089,.071,teak,2)
         B(d*.5,1.512,.034,.066,3.089,.069,red,2)
         pane(0,1.814,.014,d,2.486)
         if(j===4||j===6)panel(0,.316,.067,d*.582,.251,[479,342,122,68,9])
      })
   }
   for(let j=-2;j<=2;j++)R(j*1.23,3.036,-29.646,j*1.23,2.997,-29.646,.087,amber,5,10)
   B(0,1.491,-28.532,3.642,.164,.661,walnut,2)
   B(0,1.501,-28.859,3.649,.054,.048,brass,4)
   panel(0,1.657,-29.688,1.85,1.141,[2,129,427,264,5],PI)
   for(let j=-2;j<=2;j++){
      const x=j*.577
      R(x,1.578,-28.574,x,1.863,-28.574,.087,0x538681,8,10,.047)
      for(let i=0;i<8;i++){
         const a=i*2.399,X=x+sin(a)*.139,Y=2.081+.183*cos(a),D=-28.541+cos(a)*.138
         R(x,1.84,-28.562,X,Y,D,.007,forest,0,4)
         sphere(X,Y,D,.053,.039,.052,i%2?bright:linen)
      }
   }
   B(0,1.182,-25.969,4.314,2.684,1.86,teak,2)
   B(0,3.573,-25.948,4.397,2.353,1.934,ox,2)
   B(0,1.617,-24.961,3.568,1.273,.219,brass,4)
   panel(0,1.637,-24.841,3.403,1.196,[9,441,1007,247,0])
   B(0,.531,-24.473,1.279,1.093,.833,walnut,2)
   B(0,1.091,-24.474,1.341,.097,.857,marble,8)
   B(.184,1.157,-24.396,.422,.035,.325,linen,0,.024)
}


function ceiling(H){
   const {B,R,F,G,instances}=H
   // The deck girders have deep painted-red infill bays with narrower
   // riveted plates, bronze returns and darkened web members.
   B(0,4.834,-7.273,9.728,.444,39.421,0x8d3025,3)
   B(0,4.722,-26.677,9.731,.182,1.11,0x68271b,3)
   const heads=[]
   for(let j=0;j<14;j++){
      const z=-26.276+j*2.932
      B(0,4.352,z,9.828,.521,.126,pewter,4)
      B(0,4.086,z,9.907,.118,.342,steel,4)
      B(0,4.613,z,9.882,.093,.324,steel,4)
      for(const s of S){
         B(s*3.041,4.342,z+.094,.346,.418,.072,steel,4)
         B(s*4.475,3.874,z,.325,1.393,.199,steel,4,0,0,-s*.763)
         B(s*4.714,3.445,z,.282,.719,.231,pewter,4)
         for(let i=0;i<10;i++)R(s*(.177+i*.473),4.187,z-.077,s*(.177+i*.473),4.187,z+.077,.029,bronze,4,5)
      }
      if(j%2===0&&j>0)heads.push([0,3.117,z,0])
   }
   for(const t of [-3,-1,1,3]){
      B(t*1.219,4.465,-7.257,.167,.309,38.924,pewter,4)
      B(t*1.219,4.274,-7.253,.221,.117,39.046,steel,4)
   }
   // The radial branches are cast once and instanced along the axis.
   instances('Pershing · chandeliers',heads,({R,lathe,sphere})=>{
      R(0,.129,0,0,.934,0,.021,gilt,4)
      lathe(0,0,0,[[.009,-.21],[.061,-.169],[.033,-.122],[.147,-.069],[.161,.039],[.101,.092],[.035,.124],[.031,.226],[.086,.242],[.029,.297]],brass,4,12)
      for(let i=0;i<8;i++){
         const a=i*PI/4,x=sin(a),z=cos(a)
         R(.065*x,-.04,.065*z,.288*x,-.044,.288*z,.013,gilt,4,5)
         R(.288*x,-.044,.288*z,.437*x,.044,.437*z,.014,gilt,4,5)
         R(.437*x,.044,.437*z,.437*x,.121,.437*z,.019,gilt,4,6)
         R(.437*x,.115,.437*z,.437*x,.174,.437*z,.057,brass,4,8,.041)
         R(.437*x,.169,.437*z,.437*x,.337,.437*z,.094,amber,5,8,.051)
         R(.437*x,.341,.437*z,.437*x,.355,.437*z,.058,gilt,4,7)
      }
   })
}
function bar(k,H){
   const {B,G,R,F,sphere,lathe,panel,frame,instances}=H
   const r=k.rng(20722)
   // Amber island counter, brass rail, paneled return and reflected
   // diamond pattern across the glass behind the bottles.
   B(3.302,.384,-13.922,.941,.875,16.172,cherry,2)
   B(2.731,.627,-13.946,.124,.869,16.326,oak,2)
   for(let j=0;j<14;j++){
      const z=-21.466+j*1.156
      B(2.658,.558,z,.072,.676,.937,walnut,2)
      B(2.613,.584,z,.031,.55,.822,teak,2)
      R(2.642,.176,z,2.365,.186,z,.02,brass,4)
   }
   B(2.989,1.034,-13.958,1.208,.115,16.484,walnut,2)
   B(2.889,1.116,-13.966,1.15,.068,16.475,0x985231,2)
   R(2.357,.175,-22.026,2.357,.175,-5.863,.036,gilt,4)
   R(2.314,1.107,-22.031,2.314,1.107,-5.898,.038,brass,4)
   for(const z of [-22.163,-5.837]){
      B(3.663,.504,z,2.515,1.071,.267,cherry,2)
      B(3.659,1.102,z,2.603,.117,.356,teak,2)
   }
   B(4.522,.634,-13.951,.709,1.556,16.063,teak,2)
   for(const z of [-20.151,-17.116,-14.081,-11.046,-8.011]){
      G(4.653,2.491,z,-P,()=>{
         B(0,0,0,2.994,2.471,.193,walnut,2)
         panel(0,0,.111,2.851,2.341,0xe6dfbc,0,7)
         frame(0,0,.126,2.894,2.399,.042,.041,brass,4)
         for(let i=-6;i<=6;i++)for(const s of S){
            const lo=max(-1.124,(-1.364-i*.321)/.593),hi=min(1.124,(1.364-i*.321)/.593)
            if(hi<=lo)continue
            R(i*.321+lo*.593,lo*s,.136,i*.321+hi*.593,hi*s,.136,.008,bronze,4,4)
         }
         B(0,1.078,.154,2.922,.083,.292,amber,5)
         B(-1.472,0,.187,.089,2.488,.176,teak,2)
         for(const y of [-1.071,-.492,.129]){
            B(0,y,.317,2.964,.059,.411,teak,2)
            B(0,y+.031,.511,2.933,.029,.037,brass,4)
         }
      })
   }
   const bottles=[]
   for(let i=0;i<77;i++){
      const z=-21.552+i*.198
      for(let j=0;j<3;j++){
         if(r()>.826||i%15===0)continue
         const colors=[0xb08134,0x275439,0x72431d,0x38705a,0x462314,0x8e4123,0xb3b591]
         const scale=.787+r()*.364
         bottles.push([4.304,1.464+j*.597,z,0,.97,scale,1,colors[Math.floor(r()*colors.length)]])
      }
   }
   instances('Pershing · back bar',bottles,({R,lathe})=>{
      lathe(0,0,0,[[.046,0],[.057,.022],[.055,.268],[.023,.303],[.023,.397],[.024,.409],[0,.41]],0xffffff,8,7)
      R(0,.082,0,0,.203,0,.057,0xf8ecd6,10,7)
      R(0,.385,0,0,.421,0,.026,0xffffbc,4,7)
   })
   instances('Pershing · swivel stools',stools.map(([x,z,a])=>[x,base,z,a]),({lathe,R})=>{
      lathe(0,0,0,[[.224,-.022],[.239,.035],[.108,.073],[.056,.131],[.044,.628],[.094,.651],[.184,.689],[.233,.701],[.233,.737],[0,.737]],bronze,4,9)
      lathe(0,0,0,[[.208,.733],[.22,.754],[.224,.796],[.177,.811],[0,.818]],ox,3,12)
      for(let i=0;i<8;i++){
         const a=i*PI/4,b=a+PI/4
         R(.189*cos(a),.303,.189*sin(a),.189*cos(b),.303,.189*sin(b),.013,gilt,4,4)
      }
   })
   for(let j=0;j<10;j++){
      let z=-20.823+j*1.535
      B(2.743,1.153,z,.313,.012,.299,linen,0,j*.008)
      R(2.681,1.164,z,2.681,1.313,z,.034,0xc6c9bc,8,8,.044)
      R(2.901,1.162,z+.132,2.901,1.491,z+.132,.019,brass,4)
      R(2.901,1.466,z+.132,2.901,1.583,z+.132,.094,amber,5,8,.04)
   }
}
function dining(H){
   const {B,G,R,panel,instances}=H
   for(const [x,z0,z1] of [[-4.267,-22.543,-.979],[-4.267,1.984,11.472],[4.262,-5.185,11.518]]){
      const z=(z0+z1)*.5,d=z1-z0,a=Math.sign(x)
      B(x,.159,z,.767,.446,d,cherry,2)
      B(x,.418,z,.731,.142,d,burgundy,3)
      B(x+a*.284,.808,z,.174,.892,d-.045,ox,3)
      B(x+a*.29,1.263,z,.224,.066,d+.026,teak,2)
      R(x+a*.194,1.157,z0,x+a*.194,1.157,z1,.023,brass,4)
      const n=Math.floor(d/.486)
      for(let j=0;j<n;j++){
         const p=z0+(j+.5)*d/n
         B(x+a*.193,.809,p,.084,.618,d/n-.018,burgundy,3)
         R(x+a*.152,.833,p,x+a*.145,.833,p,.024,cherry,4,6)
      }
   }
   const seat=chairs.map(([x,z,a],j)=>[x,base,z,a+sin(j*1.189)*.052])
   instances('Pershing · dining chairs',seat,({B,R})=>{
      for(const s of S){
         B(s*.214,.223,.191,.041,.463,.044,walnut,2)
         B(s*.211,.437,-.207,.051,.892,.053,walnut,2,0,-.035)
         R(s*.213,.232,-.193,s*.213,.232,.206,.017,teak,2,5)
      }
      B(0,.411,0,.487,.069,.461,oak,2)
      B(0,.461,0,.45,.067,.431,burgundy,3)
      B(0,.772,-.211,.383,.147,.047,0x743024,3)
      B(0,.86,-.218,.486,.059,.078,teak,2)
      B(0,.674,-.213,.436,.027,.049,bronze,4)
   })
   const leaves=[],settings=[]
   for(let j=0;j<tables.length;j++){
      const [x,z,s]=tables[j]
      leaves.push([x,base,z,s?P:0])
      for(const t of S)settings.push([x+(s?.208*t:0),base+.792,z+(s?0:.209*t),s?t*P:t>0?0:PI])
   }
   instances('Pershing · marble dining tops',leaves,({B,R,lathe})=>{
      lathe(0,0,0,[[.297,-.018],[.327,.031],[.179,.051],[.094,.131],[.079,.625],[.138,.685],[.284,.706]],steel,4,9)
      B(0,.722,0,.823,.076,.837,cherry,2)
      B(0,.767,0,.867,.042,.889,marble,8)
      B(.345,.819,0,.038,.135,.132,walnut,2)
      B(.345,.881,0,.044,.11,.094,linen,0)
   })
   instances('Pershing · place settings',settings,({B,F,R,lathe})=>{
      B(0,.001,.01,.522,.007,.349,linen)
      lathe(0,.006,0,[[.115,0],[.14,.013],[.133,.021],[.095,.012],[0,.011]],0xfdf8eb,8,11)
      F([-.113,.028,.061],[.099,.027,.061],[.036,.179,-.027],null,linen)
      F([.098,.026,.059],[.071,.029,-.064],[.036,.179,-.027],null,0xe7decb)
      F([-.112,.027,.057],[.036,.179,-.027],[-.084,.022,-.078],null,linen)
      for(const s of S)B(s*.171,.01,.013,.014,.009,.218,tin,4)
      B(.186,.01,.027,.018,.009,.195,steel,4)
      R(.216,.008,-.091,.216,.129,-.091,.027,0xbbc6b3,8,7,.032)
      R(-.228,.012,-.095,-.228,.084,-.095,.041,linen,8,8,.043)
      R(-.228,.082,-.095,-.228,.086,-.095,.038,walnut,0,8)
   })
}
})()


;
// districts/pershingPlaza.js
;// The two pedestrian plazas beside the Park Avenue Viaduct as completed in
// May 2025. Centre on the bridge, 121.27 m south and .37 m east of GCT.
;(()=>{
'use strict'
const {PI,abs,sin,cos,max,min,floor,hypot,atan2}=Math,tau=2*PI,half=PI/2,S=[-1,1]
const X=-83.56285855,Z=-3912.32478862
const granite=0x928d83,river=0xa19c92,stone=0xc8c2b5,brass=0xc19455,oak=0xa26738,deep=0x232722,
  linen=0xffefd2,metal=0x514d45,tin=0xa5a5a0,iron=0x383831,jade=0x203a32,vermilion=0xbf3321,
  chrome=0xc7c7be,dark=0x211e1a,bark=0x625542,leaf=0x577432
const L=window.Landmarks||={}
const clip=x=>max(0,min(1,x))
// The front edge at 42nd is 1.5 m in front of the former curb.
// Keep a real opening for the city's five warning panels and their
// side slopes. A short bevel rises the last 4 cm to the granite.
const front=-36.064,top=front+1.83,landing=top+.615,throat=4.58
function lip(x,z){
   if(z<front||z>=landing||abs(x)>throat)return .041
   if(z>=top)return .0038+.0372*(z-top)/(landing-top)
   return -.1415*clip(min((top-z)/1.7,(4.435-abs(x))/.745))
}
// Shared geometry, walking and contact shadows all use this layout. Keep
// both through routes and the mouths of both terrace ramps unobstructed.
const round=[],chairs=[],stands=[],beds=[],grove=[],awnings=[]
const counters=[],bounds=[],bistro=[]
function table(x,z,phase,setback=false){
   const d=setback?.573:.62
   ;(setback?bistro:round).push([x,z,phase])
   for(const t of S)chairs.push([x+sin(phase)*d*t,z+cos(phase)*d*t,phase+(t>0?PI:0),setback])
}
for(let i=0;i<13;i++){
   const z=-26.48+i*4.333
   table(i%3===1?-15.245:-13.974,z,.124+sin(i*1.296)*.749)
}
for(let j=0;j<6;j++){
   const z=-22.01+j*8.281
   for(let i=0;i<3;i++)table(i===1?11.954:13.265,z+2.657*(i-1),.083+sin(j*5.555+i)*.659)
}
for(let j=0;j<5;j++)grove.push([13.304,-26.517+j*8.281,.952+j%2*.095])
// Keep the central cross-aisle clear and place the fifth well by 41st.
grove[4][1]=23.515
for(let j=0;j<11;j++){
   const z=-13.94+j*2.926
   if(j===5)continue
   for(const x of [-6.068,-8.982])table(x,z,0,true)
   awnings.push([-8.98,z,j<6?0:1])
}
for(let j=0;j<9;j++)beds.push([-10.084,-14.63+j*3.75,.585,3.478,0])
for(const s of S){
   const z=s>0?17.41:-15.99
   for(let i=0;i<4;i++)beds.push([-5.971-.322*sin(i*1.029),z+s*(1.164+i*3.028),1.349,2.994,1])
   for(let j=0;j<3;j++)stands.push([s>0?-10.481:-10.503,z+s*(3.551+j*3.171),.641])
}
for(const [x,z,r] of [[13.05,28.14,.681],[11.743,-28.29,.629],[-13.654,-29.997,.727],[-14.771,28.732,.692]])stands.push([x,z,r])
const terrace=-.011
function platform(x,z,base){
   if(x< -10.41||x> -4.887||z< -23.757||z>24.896)return null
   if(z< -16.047||z>17.41){
      if(x< -9.678||x> -7.69)return null
      const f=z<0?(z+23.757)/7.71:(24.896-z)/7.486
      return base+max(.011,terrace-base)*f
   }
   return terrace
}
const circle=(x,z,r)=>bounds.push([x,z,r*r])
for(const [x,z] of round.concat(bistro))circle(x,z,.486)
for(const [x,z] of chairs)circle(x,z,.346)
for(const [x,z,r] of stands)circle(x,z,r+.082)
for(const [x,z] of grove)circle(x,z,.228)
for(const s of S){
   const z=s<0?-34.754:32.429
   for(let j=0;j<17;j++)counters.push([j<4?[.643,1.507,2.417,3.961][j]:.883+j*.972,z])
   for(const x of [-.643,-1.507,-2.417,-3.961])counters.push([x,z])
   for(let j=0;j<10;j++)counters.push([-5.251-j*1.054,z+.048])
}
for(let i=0;i<19;i++)counters.push([15.761,-31.801+i*3.421])
for(const [x,z] of counters)circle(x,z,.183)
function blocked(x,z){
   if(z< -35.21||z>33.27||x< -17.129||x>16.96)return false
   if(window.PershingCafe&&x> -5.292&&x<5.292&&z> -30.039&&z<28.731)return window.PershingCafe.block(x,z)
   if(x> -10.611&&x< -4.901&&z> -16.217&&z<17.57){
      if(x< -9.558||(z< -15.573||z>16.963)&&(x< -9.442||x> -7.91))return true
   }
   if(x> -9.892&&x< -4.994&&((z> -27.981&&z< -15.713)||(z<29.517&&z>17.126))){
      if(x> -7.926||x< -9.442&&abs(z)<(z>0?24.885:23.796))return true
   }
   // A single broad phase before checking the small seats.
   if(x> -4.902&&x<9.211&&abs(z)<31.3)return false
   for(let j=0;j<bounds.length;j++){
      const q=bounds[j],v=z-q[1]
      if(v*v<q[2]&&(x-q[0])**2+v*v<q[2])return true
   }
   return false
}
const ot=window.PershingPlaza=L.pershingPlaza={
 label:'Pershing Square Plaza',lon:-73.977930793796,lat:40.751770140308,north:29,w:42,depth:72,h:11,
 bins:[],nearRange:126,midRange:367,phased:true,phaseMid:true,
 init(k,b){
   const h=k.height||(()=>0),Y=h(X,Z),c=cos(b.ry),s=sin(b.ry)
   this.offset=Y-h(b.x,b.z)
   this.grade=(x,z)=>h(b.x+x*c+z*s,b.z-x*s+z*c)-Y+lip(x,z)
 },
 walk(x,z){
   if(z<front||z>33.751||x< -17.753||x>16.937)return null
   const base=this.grade(x,z)
   if(window.PershingCafe&&abs(x)<5.248&&z>=-30.825&&z<=28.278)return (window.PershingCafe.walk(x,z,base)??base)+this.offset
   return (platform(x,z,base)??base)+this.offset
 },
 block:blocked,round,chairs,bistro,
 build(k,b,lod){
   if(lod>1)return
   const y=this.offset,g=this.grade
   k.group(b.x,y,b.z,b.ry,()=>{
      const shared=k.shared.pershing||={}
      shared.inv ||= new k.T.Matrix4().makeRotationY(b.ry).setPosition(b.x,k.height?.(X,Z)||0,b.z).invert()
      const phase=k.phases||((f)=>f())
      phase(function squareArt(){
         if(!lod&&!shared.art){
            const sheet=artwork(k)
            phase(function finishedGarden(){shared.art=sheet})
         }
         shared.occlusion ||= shadow(k)
      })
      phase(function graniteSquare(){
         const kit=window.PlazaLobby.kit(k,b,shared,0,shared.art,paint)
         build(k,b,lod,kit,g,phase,shared)
      })
      if(window.PershingCafe)phase(function centralCafe(){
         window.PershingCafe.build(k,b,shared,g,lod,phase)
      })
   })
 }
}


function artwork(k){
   return k.paintSteps(1024,1024,function* plazaSheets(c){
      const r=k.rng(5172)
      c.fillStyle='#e6e1d2';c.fillRect(0,0,256,368)
      c.fillStyle='#36524a';c.fillRect(3,3,250,81)
      c.fillStyle='#f7f3e2';c.textAlign='center';c.font='bold 22px Georgia'
      c.fillText('Pershing Square',128,36,219)
      c.font='17px Arial';c.fillText('PUBLIC   PLAZA',128,64)
      c.fillStyle='#2e332b';c.font='bold 14px Arial';c.fillText('Welcome to East Midtown',128,119)
      c.font='12px Arial'
      for(const [j,line] of ['Open daily','Please keep the path clear','Seating is free for everyone','No smoking or open flames','Help keep our plaza clean'].entries())c.fillText(line,128,157+j*21)
      for(let i=0;i<4;i++){
         const x=38+i*60
         c.lineWidth=3;c.strokeStyle='#9a4931'
         c.beginPath();c.arc(x,287,17,0,tau);c.moveTo(x-12,275);c.lineTo(x+12,299);c.stroke()
         c.fillStyle='#332d2a';c.font='bold 14px Georgia';c.fillText(['P','S','B','F'][i],x,292)
      }
      c.fillStyle='#254235';c.fillRect(0,333,256,36);c.fillStyle='#fff';c.font='bold 13px Arial'
      c.fillText('Grand Central Partnership',128,354)
      // Menus and a raised emerald dedication plate.
      c.fillStyle='#20352c';c.fillRect(259,0,508,141);c.strokeStyle='#928572';c.lineWidth=2;c.strokeRect(264,6,498,129)
      c.fillStyle='#dfc999';c.textAlign='center';c.font='23px Georgia';c.fillText('P A R K   A V E N U E',513,54)
      c.font='bold 34px Georgia';c.fillText('V I A D U C T',513,101)
      c.fillStyle='#efe8d8';c.fillRect(260,148,244,332);c.fillStyle='#922d1e';c.font='bold 24px Georgia';c.fillText('PERSHING',382,190)
      c.font='bold 15px Georgia';c.fillText('S Q U A R E',382,212)
      c.fillStyle='#24211f'
      c.font='12px Arial'
      const lines=['BREAKFAST','Buttermilk pancakes','Toast & preserves','Brioche French toast','Eggs Benedict','Granola & fresh berries','LUNCH','House salad','Smoked salmon','Soup of the day','Grilled cheese','CAFÉ','Filter coffee','Cappuccino','Orange juice']
      for(const [j,name] of lines.entries()){
         c.textAlign='left'
         const section=j===0||j===6||j===11
         c.font=section?'bold 12px Georgia':'11px Arial'
         c.fillStyle=section?'#922d1e':'#37332d'
         c.fillText(name,278,238+j*14,169)
         if(!section)c.fillText(String([0,18,8,22,19,13,0,14,22,12,17,0,5,6,8][j]),464,238+j*14)
         else c.fillRect(274,242+j*14,213,1)
      }
      c.fillStyle='#473832';c.textAlign='center';c.font='bold 10px Georgia';c.fillText('90 EAST 42ND STREET',382,466,186)
      yield
      const blade=(x,y,d,a,hue,sat,lit)=>{
         c.save();c.translate(x,y);c.rotate(a);c.fillStyle='hsl('+hue+','+sat+'%,'+lit+'%)'
         c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-d*.29,-d*.3,-d*.29,-d*.71,0,-d)
         c.bezierCurveTo(d*.29,-d*.71,d*.29,-d*.3,0,0);c.fill()
         c.strokeStyle='#e8ebad52';c.lineWidth=.56;c.beginPath();c.moveTo(0,0);c.lineTo(0,-d*.88);c.stroke();c.restore()
      }
      // Low flower fan and fresh honeylocust spray. Use transparent edges
      // between leaves so the street is visible through the canopy.
      for(let i=0;i<143;i++){
         const x=636+(r()-.5)*121,a=(x-636)*.008+r()*.769-.361
         blade(x,494,37+r()*59,a,76+r()*38,23+r()*27,8+r()*22)
      }
      for(let i=0;i<37;i++){
         const x=636+(r()-.5)*184,y=344+r()*95
         c.strokeStyle='#436124';c.lineWidth=1.82;c.beginPath();c.moveTo(636+(x-636)*.782,487);c.lineTo(x,y);c.stroke()
         for(let j=0;j<7;j++)blade(x,y+7,13+4*r(),tau*j/7,79+r()*15,51,21+r()*13)
         for(let j=0;j<9;j++)blade(x,y,7+6*r(),tau*j/9,355+r()*12,54+r()*19,34+r()*15)
         c.fillStyle='#cc8a2d';c.beginPath();c.arc(x,y,2.4,0,tau);c.fill()
      }
      yield
      // Two broad sprays cut against the sky with transparent margins,
      // plus a lower border of nodding white blooms and cool green leaves.
      for(let form=0;form<2;form++){
         const X=256+form*512,Y=826
         for(let i=0;i<9;i++){
            const a=(i-4)*.257+(r()-.5)*.174
            const U=X+sin(a)*(116+68*r()),V=Y-cos(a)*(151+106*r())
            c.strokeStyle='#64553c';c.lineWidth=2.19;c.beginPath();c.moveTo(X,Y);c.lineTo(U,V);c.stroke()
            for(let j=0;j<12;j++){
               const s=.18+.072*j,u=X+(U-X)*s,v=Y+(V-Y)*s
               const t=a+(j%2?1:-1)*(.632+r()*.357),d=(54+r()*49)*(1.241-.648*s)
               const dx=sin(t)*d,dz=-cos(t)*d
               c.strokeStyle='#5d5d36';c.lineWidth=1.03;c.beginPath();c.moveTo(u,v);c.lineTo(u+dx,v+dz);c.stroke()
               for(let l=0;l<12;l++){
                  const k=.114+l*.076,m=t+(l%2?1:-1)*(.762+r()*.47)
                  blade(u+dx*k,v+dz*k,(10+r()*7)*(1.019-.262*k),m,72+r()*35,29+r()*22,15+r()*28)
               }
            }
            if(i%3===0)yield
         }
      }
      for(let i=0;i<2;i++){
         const x=129+i*256
         for(let j=0;j<186;j++){
            const u=x+(r()-.5)*143,v=1006-r()*99,t=(u-x)*.011+(r()-.5)*2.188
            blade(u,v,26+r()*29,t,74+r()*39,37+r()*18,11+r()*23)
         }
         if(i)for(let j=0;j<23;j++){
            const u=x+(r()-.5)*197,v=877+r()*76,t=r()*tau
            for(let l=0;l<7;l++)blade(u,v,5+4*r(),t+l*tau/7,55+r()*18,26,68+r()*21)
         }
         yield
      }
      c.fillStyle='#395445';c.fillRect(523,846,497,89)
      c.strokeStyle='#d8af71';c.lineWidth=3;c.strokeRect(529,852,485,76)
      c.fillStyle='#fce3b5';c.font='bold 41px Georgia';c.textAlign='center';c.fillText('PERSHING SQUARE',772,904,455)
      c.fillStyle='#a53925';c.fillRect(523,944,497,76)
      c.fillStyle='#fef0cb';c.font='bold 32px Georgia';c.fillText('AMERICAN   BISTRO',772,994,452)
      // A fan of long ornamental grass blades.
      for(let i=0;i<65;i++){
         const x=901+(r()-.5)*74,t=(x-901)*1.231+(r()-.5)*58
         c.strokeStyle='hsl('+(63+36*r())+',33%,'+(14+r()*23)+'%)'
         c.lineWidth=.67+r()*3.41;c.beginPath();c.moveTo(x,503);c.quadraticCurveTo(x+t*.377,299+r()*128,x+t,316+r()*128);c.stroke()
      }
   },true)
}
function shadow(k){
   const map=k.tex(512,1024,c=>{
      c.fillStyle='white';c.fillRect(0,0,512,1024)
      c.translate(256,512);c.scale(512/36,512/36)
      const wash=c.createRadialGradient(0,0,0,0,0,1)
      wash.addColorStop(0,'#000d');wash.addColorStop(.32,'#100e0b77');wash.addColorStop(1,'#25231d00')
      c.fillStyle=wash
      function pool(x,z,a,b=a,strength=1){
         c.save();c.translate(x,z);c.scale(a,b);c.globalAlpha=strength;c.fillRect(-1,-1,2,2);c.restore()
      }
      for(const [x,z] of round.concat(bistro)){pool(x,z,1.272,1.163,.779);pool(x,z,.459,.456,.964)}
      for(const [x,z,a] of chairs){
         pool(x,z,.645,.534,.823)
         for(let u of S)for(let v of S){
            pool(x+.198*cos(a)*u+.213*sin(a)*v,z-.198*sin(a)*u+.213*cos(a)*v,.126,.122,.858)
         }
      }
      for(const [x,z] of awnings)pool(x,z,2.358,2.399,.712)
      for(const [x,z,r] of stands){pool(x,z,r*1.73,r*1.73,.997);pool(x,z,r*.963)}
      for(const [x,z] of counters)pool(x,z,.443,.412,.811)
      const r=k.rng(214339)
      for(const [x,z] of grove.concat(stands)){
         pool(x,z,.893);pool(x,z,2.371,2.557,.356)
         for(let q=0;q<63;q++){
            const a=tau*r(),d=1.979*r()
            pool(x+d*sin(a)+.389,z+d*cos(a)-.512,.324+r()*.644,.344+r()*.61,.067+r()*.154)
         }
      }
      for(let j=-26;j<=26;j+=2.673){pool(-10.238,j,1.624,4.196,.628);pool(-5.028,j,1.197,4.132,.73)}
   })
   if(k.T.NoColorSpace!=null)map.colorSpace=k.T.NoColorSpace
   return map
}
const shader=`
float psRand(vec2 p){
   vec3 v=fract(vec3(p.xyx)*vec3(.1019,.1073,.1031));
   v+=dot(v,v.zyx+31.31);return fract((v.x+v.y)*v.z);
}
float psDither(vec2 p){
   vec2 t=fract(p),q=floor(p);t=t*t*(3.-2.*t);
   return mix(mix(psRand(q),psRand(q+vec2(1,0)),t.x),mix(psRand(q+vec2(0,1)),psRand(q+vec2(1)),t.x),t.y);
}
vec3 psGneiss(vec3 p,vec3 dye){
   vec2 q=mat2(.70710678,.70710678,-.70710678,.70710678)*p.xz/.176;
   float d=mod(floor(q.x)+floor(q.y),4.);
   if(d>=2.)q=q.yx;
   q=vec2(q.x+floor(q.y),q.y)*vec2(.5,1.);
   if(d>=2.)q.x-=1.;
   vec2 v=min(fract(q),1.-fract(q))*vec2(2.,1.);
   float edge=min(v.x,v.y);
   float grit=psRand(floor(q));
   float dirt=psDither(p.xz*4.76)+psDither(p.xz*1.21)*.97;
   vec2 aa=fwidth(q);
   float crisp=1.-smoothstep(.107,.563,max(aa.x,aa.y));
   float joint=1.-smoothstep(.003,.016+min(.078,fwidth(edge)),edge);
   float lip=smoothstep(.004,.019,edge)*(1.-smoothstep(.017,.053,edge));
   float g=.958+(grit-.5)*.287*crisp+dirt*.105-.109;
   g*=1.+(.084*lip-.413*joint)*crisp;
   g+=.158*(psRand(floor(p.xz*233.))-.5)*crisp;
   vec2 stamp=p.xz*vec2(4.71,5.019);
   float speck=psRand(floor(stamp));
   float bleed=1.-smoothstep(.032,.118,length(fract(stamp)-.5));
   g*=1.-bleed*step(.969,speck)*(.431+.196*speck);
   g*=.921+.123*psDither(p.xz*vec2(.44,.289));
   float track=abs(abs(p.x)-5.21);
   float side=abs(p.x-14.887);
   float street=abs(p.z+.82);
   if(min(track,side)<.127||abs(street-32.411)<.147)g*=.714;
   float border=mix(.568,1.,smoothstep(.034,.386,track));
   return dye*g*border;
}
`
function paint(k,b,set,room,map){
   const key=map?'psAtlas':'psShell'
   if(set[key])return set[key]
   const {T}=k
   const m=new T.MeshStandardMaterial({vertexColors:!map,map:map||null,roughness:.732,side:T.DoubleSide,alphaTest:map?.396:0})
   m.userData.localOrigin=true
   m.customProgramCacheKey=()=>map?'pershing-ink-3':'pershing-stone-2'
   if(map)m.onBeforeCompile=s=>{
      const vars='varying vec3 peLeaf; varying float peGarden;\n'
      s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         peLeaf=position;
         peGarden=step(uv.y,.501)+step(.503,uv.x)*step(.505,uv.y)*step(uv.y,.716);
         peGarden*=1.-step(.513,uv.x)*step(uv.y,.171);
         #ifdef USE_INSTANCING
           peLeaf=mat3(instanceMatrix)*position;
           peGarden*=.883+.288*fract(dot(instanceMatrix[3].xz,vec2(.4712,.6241)));
         #endif
      `)
      s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         if(peGarden>.57)diffuseColor.rgb*=peGarden*(.714+.383*smoothstep(-.483,.495,peLeaf.y));
      `).replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         if(peGarden>.57){
            vec3 influence=normalize(vec3(peLeaf.x*.844,.681+peLeaf.y*.224,peLeaf.z*.872));
            normal=normalize(normal*.214+mat3(viewMatrix)*influence*.86);
         }
      `)
   }
   else m.onBeforeCompile=s=>{
      s.uniforms.psFrame={value:set.inv}
      s.uniforms.psOcclusion={value:set.occlusion}
      const vars='varying vec3 psLocal;varying vec3 psNormal;varying float psClass;\n'
      s.vertexShader='uniform mat4 psFrame;\n'+vars+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        mat4 psObject=psFrame*modelMatrix;
        #ifdef USE_INSTANCING
          psObject=psObject*instanceMatrix;
        #endif
        psLocal=(psObject*vec4(position,1.)).xyz;
        psNormal=mat3(psObject)*normal;psClass=uv.x;
      `)
      s.fragmentShader='uniform mat4 psFrame;uniform sampler2D psOcclusion;\n'+vars+shader+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(psClass>.5&&psClass<1.5){
          diffuseColor.rgb=psGneiss(psLocal,diffuseColor.rgb)*texture2D(psOcclusion,vec2(psLocal.x/36.+.5,.5-psLocal.z/72.)).r;
        }else if(psClass>1.5&&psClass<2.5){
          vec2 st=vec2(psLocal.x+psLocal.z*.021,psLocal.z);
          diffuseColor.rgb*=.912+.148*psDither(st*vec2(53.,2.7))+.059*psRand(floor(st*180.));
        }else if(psClass>2.5&&psClass<3.5){
          float stitch=cos(length(psLocal.xz)*57.);
          float wear=psDither(psLocal.xz*6.843);
          float hem=1.-smoothstep(.004,.017,abs(psLocal.y-2.193));
          diffuseColor.rgb*=.847+.041*stitch+.086*psRand(floor(psLocal.xz*243.))+.116*wear-.147*hem;
        }else if(psClass>3.5&&psClass<4.5){
          vec3 view=normalize((psFrame*vec4(cameraPosition,1.)).xyz-psLocal);
          float fr=1.-abs(dot(view,normalize(psNormal)));
          diffuseColor.rgb*=.825+.22*psRand(floor(psLocal.xz*107.))+fr*fr*.51;
        }
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if(psClass>3.5)roughnessFactor=.316;
      `)
   }
   return set[key]=m
}


function build(k,b,lod,H,g,phase,set){
   const {T,B,F,R,G,panel,sphere,strip,frame,lathe,instances}=H
   const near=lod===0,r=k.rng(152025),floorAt=(x,z)=>platform(x,z,g(x,z))??g(x,z)
   // Match the sampled cross slope, especially at the low point of Park
   // Avenue East. Curbs around the two plazas return to the city roadway.
   function area(l,a,q,c,f,step,tint,all=false){
      const verts=[],uv=[],idx=[],rgb=[]
      const samples=(x,y,extra)=>{
         const n=Math.ceil((y-x)/step),v=[]
         for(let j=0;j<=n;j++)v.push(x+(y-x)*j/n)
         if(!all){
            for(const e of extra){
               const i=v.findIndex(t=>abs(e-t)<.024)
               if(i<0)v.push(e);else v[i]=e
            }
            v.sort((a,b)=>a-b)
         }
         return v
      }
      const xs=samples(l,q,[-throat,-3.69,-2.214,-.738,.738,2.214,3.69,throat])
      const zs=samples(a,c,[top,landing])
      const n=xs.length-1,m=zs.length-1
      const C=new T.Color(tint)
      for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
         const x=xs[j],z=zs[i],id=i*(n+1)+j
         const y=!all&&z<top&&abs(x)<=throat?f(x,z)+.041-lip(x,z):f(x,z)
         verts.push(x,y,z);rgb.push(C.r,C.g,C.b);uv.push(1,1)
         if(i&&j&&(all||z>top||x<=-throat||x>throat))idx.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(idx);geo.computeVertexNormals();k.add(geo,H.paint)
      for(const s of S){
         const x=s<0?l:q
         for(let j=0;j<n;j++){
           const X=xs[j],Q=xs[j+1],inlet=!all&&s<0&&X>=-throat&&Q<=throat
           const z=s>0?c:inlet?top:a
           const Y=verts[3*((s>0?m:inlet?zs.indexOf(top):0)*(n+1)+j)+1]
           const V=verts[3*((s>0?m:inlet?zs.indexOf(top):0)*(n+1)+j+1)+1]
           F([X,Y,z],[Q,V,z],[Q,all?g(Q,z)-.09:V-.375,z],[X,all?g(X,z)-.09:Y-.375,z],granite)
         }
         for(let j=0;j<m;j++){
           const A=zs[j],Q=zs[j+1],Y=f(x,A),V=f(x,Q)
           F([x,Y,A],[x,V,Q],[x,all?g(x,Q)-.09:V-.236,Q],[x,all?g(x,A)-.09:Y-.236,A],river)
           if(!all&&Q<=top){
              const side=s*throat,i=3*(j*(n+1)+xs.indexOf(side))+1
              const u=verts[i],v=verts[i+3*(n+1)]
              F([side,u,A],[side,v,Q],[side,v-.224,Q],[side,u-.224,A],granite)
           }
         }
      }
   }
   phase(function crossSlope(){area(-17.753,front,16.937,33.751,g,near?1.128:4.032,0xb8b3a9)})
   phase(function patioBed(){area(-10.41,-16.047,-4.887,17.41,()=>terrace,3.3,0xa8a194,true)})
   for(const s of S)phase(function terraceRamp(){
      const z=s<0?-16.047:17.41,lo=s<0?-23.757:24.896
      // Stop the ramp cheeks just short of the terrace skirt to avoid
      // opposite polygons on the same plane.
      area(-9.678,s<0?lo:z+.003,-7.69,s<0?z-.003:lo,floorAt,1.232,0xb8b1a4,true)
      for(const x of [-9.652,-7.718]){
         let p
         for(let j=0;j<=6;j++){
            const a=z+(lo-z)*j/6,y=floorAt(x,a)+.941
            if(near&&j%2===0)R(x,y-.945,a,x,y,a,.024,tin,4,7)
            if(p){
               R(...p,x,y,a,.027,chrome,4,near?8:4)
               if(near)R(p[0],p[1]-.321,p[2],x,y-.321,a,.018,tin,4,6)
            }
            p=[x,y,a]
         }
         if(near)for(const t of S){
            const q=t<0?z:lo,y=floorAt(x,q)+.934
            R(x,y,q,x,y,q+t*s*.177,.028,chrome,4)
            R(x,y,q+t*s*.177,x,y-.181,q+t*s*.177,.028,tin,4)
         }
      }
   })
   for(const [x,z,w,d,a] of beds)phase(function flowerBed(){
      const y=a?g(x,z):terrace
      B(x,y+(a?.058:.186),z,w,a?.34:.442,d,a?granite:jade)
      B(x,y+(a?.231:.41),z,w*.938,.036,d*.984,dark)
      if(!a)for(const s of S)B(x+s*(w*.5-.01),y+.394,z,.04,.079,d+.021,oak,2)
      if(near){
         const bank=(a?.221:.412)+y
         for(let i=-5;i<=5;i++){
            const X=x+(r()-.5)*w*.413,Z=z+i*d*.083,H=.421+r()*.141
            panel(X,bank+.177,Z,.619,H,[516,314,244,188],-half+r()*.724-.362)
            panel(x+(r()-.5)*w*.533,bank+.166,Z,.619,H*1.122,[779,287,237,219],-half+r()*1.479-.691)
            if(a)panel(X+.203,bank+.141,Z-.037,.617,H,[261,842,246,171],r()*1.922)
            const dx=a?.458:.216
            for(let t of S)F([x+t*.024,bank-.037,Z-.223],[x+t*.046,bank-.053,Z+.257],
              [x+t*dx,bank+.296,Z+.226],[x+t*(dx+.123),bank+.128,Z-.236],[(i%3?3:258),842,247,171])
         }
         if(!a){
            for(let t of S){
               B(x+t*.288,y+.176,z,.032,.344,d-.032,0x34463e)
               B(x+t*.301,y+.344,z,.041,.028,d-.053,brass,4)
               for(let i=-2;i<=2;i++)B(x+t*.304,y+.174,z+i*d*.212,.048,.329,.026,0x182b24)
            }
         }
      }
   })
   // Benches wrap around both rain gardens on the viaduct side of the
   // ramps. Their curved concrete bases follow the local pavement.
   for(const s of S)phase(function curvedSeat(){
      const z0=s<0?-16.407:17.767,n=near?29:10,L=s<0?10.65:11.011
      const point=t=>{
         let a=t*PI,x=-6.565-.284*sin(a*2)-.712*sin(a),z=z0+s*t*L
         return [x,g(x,z),z]
      }
      let prev=point(0)
      for(let i=1;i<=n;i++){
         const next=point(i/n),[x,y,z]=prev,[X,Y,Q]=next
         F([x-.288,y-.039,z],[X-.288,Y-.039,Q],[X-.288,Y+.387,Q],[x-.288,y+.387,z],river)
         F([x+.288,y-.039,z],[X+.288,Y-.039,Q],[X+.288,Y+.387,Q],[x+.288,y+.387,z],granite)
         F([x-.288,y+.387,z],[X-.288,Y+.387,Q],[X+.288,Y+.387,Q],[x+.288,y+.387,z],stone)
         if(i===1||i===n){
            const [u,v,w]=i===1?prev:next
            F([u-.288,v-.033,w],[u+.288,v-.033,w],[u+.288,v+.389,w],[u-.288,v+.389,w],granite)
         }
         if(near){
            for(const u of [-.271,-.137,0,.137,.271]){
               F([x+u-.06,y+.452,z],[X+u-.06,Y+.452,Q],[X+u+.06,Y+.452,Q],[x+u+.06,y+.452,z],u?oak:0x94522f,2)
               F([x+u-.06,y+.388,z],[X+u-.06,Y+.388,Q],[X+u-.06,Y+.452,Q],[x+u-.06,y+.452,z],0x895130,2)
            }
            if(i%4===0){
               R(x+.218,y+.341,z,x+.218,y+.695,z,.023,iron,4)
               R(x-.285,y+.42,z,x-.285,y+.668,z,.023,iron,4)
               R(x-.285,y+.668,z,x+.218,y+.695,z,.028,iron,4)
            }
         }
         prev=next
      }
   })
   phase(function securityPosts(){
      if(!near)return
      instances('Pershing · bollards',counters.map(([x,z])=>[x,g(x,z),z,0]),({lathe})=>{
         lathe(0,0,0,[[.119,-.034],[.121,.021],[.095,.039],[.094,.727],[.088,.746],[.09,.913],[.081,.926],[0,.953]],metal,4,10)
         lathe(0,0,0,[[.096,.754],[.096,.826],[.091,.837]],tin,4,10)
      })
      for(const s of S){
         const z=s<0?-33.718:31.521
         for(const x of [-13.607,11.262]){
            const y=g(x,z)
            G(x,y,z,s<0?PI:0,()=>{
               for(const t of S){
                  B(0,.487,t*.113,.614,.917,.025,iron,0,0,t*.212)
                  R(t*.294,.98,0,t*.294,0,.216,.021,metal,4)
                  R(t*.294,.98,0,t*.294,0,-.216,.021,metal,4)
               }
               G(0,.491,0,0,()=>{
                  for(const t of S)F([-t*.277,-.394,t*.212],[t*.277,-.394,t*.212],[t*.277,.394,t*.046],[-t*.277,.394,t*.046],[1,1,253,364])
               })
            })
         }
      }
      for(const [x,z] of [[-11.261,-31.172],[-10.157,29.913],[9.186,27.018],[9.254,-26.141]]){
         const y=g(x,z)
         lathe(x,y,z,[[.241,-.06],[.271,.074],[.296,.865],[.335,.887],[.328,.974],[.261,1.032],[.142,1.033],[.142,.873],[0,.867]],jade,4,15)
         for(let j=0;j<16;j++){
            const a=j*PI/8
            R(x+.267*sin(a),y+.126,z+.267*cos(a),x+.302*sin(a),y+.855,z+.302*cos(a),.012,0x396054,0,4)
         }
      }
   })
   phase(function greens(){greenery(k,H,g,near,r,phase)})
   phase(function linenAndShade(){umbrellas(H,near)})
   if(!near)return
   phase(function cafeTables(){bistroTables(H,g)})
}


function greenery(k,H,g,near,r,phase){
   const {G,R,F,B,lathe,panel,instances}=H
   const sprays=[]
   for(const [x,z,scale] of grove)phase(function streetTree(){
      const y=g(x,z)
      B(x,y+.008,z,1.222,.03,1.281,metal)
      if(near)for(let i=0;i<17;i++){
         for(const s of S)B(x+s*.379,y+.027,z-.56+i*.07,.419,.014,.031,0x77776e)
      }
      R(x,y-.012,z,x+.046,y+3.03*scale,z,.093,bark,2,8,.065)
      R(x+.046,y+3.03*scale,z,x+.19,y+4.253*scale,z+.164,.067,bark,2,6,.021)
      for(let j=0;j<9;j++){
         const a=j*2.399+r()*.514,d=(.732+r()*.536)*scale
         const X=x+d*sin(a),D=z+d*cos(a),h=y+(2.41+j*.217)*scale
         R(x+.035,h-.775,z,X,h,D,.038,bark,0,5,.019)
         R(X,h,D,X+.197*sin(a),h+.766,D+.22*cos(a),.024,bark,0,4,.011)
         if(near){
            for(let i=0;i<4;i++){
               const b=a+i*2.17,t=.594+r()*.789,u=h+t*.475
               const X0=X+.418*sin(b),Z0=D+.412*cos(b)
               R(X+.063*sin(a),h+.177,D+.061*cos(a),X0,u,Z0,.017,0x62523e,2,4,.004)
               sprays.push([X0,u+.408,Z0,b,1.013+t*.381,.84+.397*t,.944+t*.371])
            }
         }else panel(X,h+.618,D,1.774,1.629,0x6c913b,a)
      }
      if(near)for(let i=0;i<11;i++)sprays.push([x+.494*sin(i*2.11),y+(4.297+.389*sin(i*1.201))*scale,z+.441*cos(i*2.374),i*1.837,1.527,1.681,1.471])
   })
   for(const [x,z,R0] of stands)phase(function treePot(){
      const y=g(x,z)
      lathe(x,y,z,[[R0*.42,-.036],[R0*.486,.083],[R0*.72,.158],[R0*.883,.279],[R0,.522],[R0*.993,.617],[R0-.047,.628],[R0-.068,.499],[0,.5]],0x777473,4,near?16:8)
      if(!near)return
      lathe(x,y,z,[[R0-.072,.505],[R0-.091,.542],[.071,.554]],0x2b281d,2,18)
      for(let j=0;j<19;j++){
         const a=j*2.399,u=x+.307*sin(a),v=z+.307*cos(a)
         panel(u,y+.742,v,.533+r()*.182,.449+r()*.133,j%3?[518,314,244,188]:[777,286,239,219],a)
         G(x,y,z,a,()=>{
            F([-.217,.533,.212],[.195,.516,.21],[.234,.716,R0+.06],[-.186,.662,R0+.041],j%3?[3,842,248,171]:[259,842,249,171])
         })
      }
      R(x,y+.467,z,x-.133,y+2.418,z+.053,.062,bark,2,7,.038)
      R(x-.133,y+2.418,z+.053,x-.032,y+3.036,z+.126,.038,bark,2,5,.009)
      for(let j=0;j<8;j++){
         const a=j*2.399+(r()-.5)*.452,h=y+1.568+j*.196,d=.276+r()*.232
         const X=x+d*cos(a),Z=z+d*sin(a)
         R(x-.074,h-.481,z+.036,X,h,Z,.021,bark,2,5,.012)
         for(let q=0;q<3;q++){
            const t=a+q*1.669,b=.183+r()*.109,u=X+b*cos(t),v=Z+b*sin(t),H=h+.255+r()*.193
            R(X,h,Z,u,H,v,.012,bark,2,4,.004)
            sprays.push([u,H+.191,v,t,.467+r()*.218,.546+r()*.249,.483+r()*.23])
         }
      }
      sprays.push([x,y+3.374,z,r()*tau,.734,.821,.726])
   })
   // Branchlets bend away from the supporting twig. Fold in both axes so
   // their undersides remain visible when walking past a pot at arm’s length.
   if(near)phase(function locusts(){instances('Pershing · honeylocust sprays',sprays,({F})=>{
      for(let j=0;j<3;j++){
         const a=2.095*j+.227,c=cos(a),s=sin(a),rise=[.876,.594,.36][j]
         const page=j===1?516:3
         function point(i,k){
            const u=i-1,v=k*.5
            const x=(.484+.219*v)*u+.164*v
            const y=-.337+v*rise+.132*sin(v*PI)-.099*u*u
            const z=.326*u*u+v*(1.058-rise)+.181*sin(v*PI)
            return [x*c+z*s,y,z*c-x*s]
         }
         for(let i=0;i<2;i++)for(let k=0;k<2;k++)
            F(point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1),[page+251*i,516+156*(1-k),251,156])
      }
   })})
}
function umbrellas(H,near){
   const {B,F,R,panel,instances}=H
   const poses=awnings.map(([x,z,key],j)=>[x,terrace,z,j*.143,1,1,1,key?0xcd392d:0xfff5df])
   instances('Pershing · summer umbrellas',poses,({R,F})=>{
      for(let i=0;i<8;i++){
         const a=i*PI/4,b=a+PI/4,q=a+PI/8
         const dot=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
         const A=dot(a,.108,2.757),B=dot(b,.108,2.757),E=dot(a,1.362,2.237),D=dot(b,1.362,2.237)
         const U=dot(a,.711,2.542),V=dot(b,.711,2.542),W=dot(q,.679,2.489)
         F(A,U,W,null,0xf7f4e8,3)
         F(A,W,V,B,0xebe7da,3)
         F(U,E,W,null,0xf9f5e9,3)
         F(E,D,V,W,0xfffdf8,3)
         if(near){
            F(E,[E[0],E[1]-.168,E[2]],[D[0],D[1]-.168,D[2]],D,0xeae0d3,3)
            R(E[0],E[1]-.167,E[2],D[0],D[1]-.167,D[2],.009,0x7c5840,0,4)
            R(A[0],A[1]+.005,A[2],U[0],U[1]+.006,U[2],.005,0xe3cda8,3,3)
            R(U[0],U[1]+.005,U[2],E[0],E[1]+.004,E[2],.005,0xc6af83,3,3)
            R(0,2.711,0,E[0],E[1]-.031,E[2],.011,0xb3a791,0,4)
            R(0,2.082,0,U[0],U[1]-.073,U[2],.013,0xb5ac9f,0,4)
         }
      }
      R(0,2.744,0,0,2.825,0,.114,0xeee3ce,3,8,.022)
   })
   for(const [j,[x,z]] of awnings.entries()){
      R(x,terrace+.762,z,x,2.873,z,.026,oak,2)
      if(near){
         R(x,2.011,z,x,2.168,z,.042,brass,4)
         for(let m of [0,2,4,6]){
            const t=j*.143+PI/8+PI*m/4
            const art=m%4?[524,945,494,72]:[524,847,494,86]
            panel(x+sin(t)*1.271,terrace+2.155,z+cos(t)*1.271,.744,.128,art,t)
         }
      }
   }
}
function bistroTables(H,g){
   const {B,F,G,R,instances}=H
   const poses=round.map(([x,z,a])=>[x,g(x,z),z,a])
   for(const [x,z,a] of bistro)poses.push([x,terrace,z,a])
   instances('Pershing · public tables and terrace',poses,({lathe,R})=>{
      lathe(0,0,0,[[.294,-.046],[.292,.031],[.24,.043],[.1,.05],[.072,.123],[.055,.169],[.055,.694],[.101,.709],[.173,.724],[0,.729]],iron,4,10)
      R(0,.722,0,0,.759,0,.364,tin,4,16)
      R(0,.757,0,0,.771,0,.342,0xc5bca8,4,16)
   })
   const seats=chairs.map(([x,z,a,t])=>[x,t?terrace:g(x,z),z,a+sin(z*11.37)*.067])
   instances('Pershing · slatted bistro chairs',seats,({B,R})=>{
      for(const s of S){
         const u=s*.192
         R(u,-.029,-.216,u,.436,.156,.014,iron,4,5)
         R(u,-.029,.213,u,.44,-.161,.014,metal,4,5)
         R(u,.424,-.138,u,.804,-.218,.015,iron,4,5)
         R(u,.424,-.199,u,.424,.18,.015,iron,4,5)
         R(-.201,.026,s*.197,.201,.026,s*.197,.017,iron,4,5)
      }
      for(let j=-2;j<=2;j++)B(0,.446+j*j*.0023,j*.082,.421,.024,.071,0x775643,2)
      for(let j=0;j<3;j++)B(0,.616+j*.081,-.184-j*.017,.427,.065,.031,0x725641,2,0,-.148)
   })
   // The occupied tables match the fixed diner seats. Leave the middle
   // clear of plates where an umbrella pole passes through the tabletop.
   const paper=0xf1e5ca,china=0xeee6df,tea=0x512618
   const used=new Set([0,1,3,7,8,12,13,14,17,19])
   const pair=new Set([0,1,8,12,13])
   const chinaPos=[],orange=[],hot=[],plates=[],pastry=[],extras=[]
   const visit=(x,y,z,a)=>[x,y,z,a]
   for(let [i,[x,z]] of bistro.entries()){
      const y=terrace+.772
      chinaPos.push(visit(x,y,z,0))
      const active=used.has(i)
      for(let s of S){
         const a=s>0?0:PI
         if(active&&(s<0||pair.has(i))){
            const d=visit(x+s*.015,y,z+s*.172,a)
            if((i+3*s+12)%3)pastry.push(d)
            else plates.push(d)
            const cup=visit(x+s*.154,y,z+s*.071,a)
            ;((i+s)%2?hot:orange).push(cup)
         }else if(s<0||i%4===0){
            const pose=visit(x+s*.069,y+.028,z+s*.174,a)
            extras.push(pose)
         }
      }
   }
   instances('Pershing · patio tables',chinaPos,({B,R,lathe})=>{
      for(const s of S){
         lathe(.015*s,.004,s*.172,[[.088,0],[.127,.011],[.132,.018],[.126,.022],[.09,.013],[0,.013]],china,0,12)
         B(-s*.156,.012,s*.173,.041,.012,.164,linen)
         B(-s*.156,.019,s*.172,.012,.007,.151,tin,4)
         B(-s*.174,.021,s*.171,.011,.005,.15,tin,4)
         for(let j=-1;j<=1;j++)B(-s*.173+j*.004,.022,s*.112,.003,.006,.029,chrome,4)
         lathe(s*.225,.002,s*.116,[[.028,.0],[.027,.079],[.033,.126],[.031,.13],[.027,.128],[.023,.052]],0x91acac,4,8)
      }
   })
   instances('Pershing · fresh orange',orange,({R,lathe})=>{
      lathe(0,.004,0,[[.027,0],[.037,.122],[.033,.13],[0,.128]],0xe78319,0,9)
      R(0,.132,0,.009,.196,-.009,.004,linen,0,4)
   })
   instances('Pershing · coffee',hot,({R,lathe})=>{
      R(0,.002,0,0,.008,0,.059,china,0,11)
      lathe(0,.009,0,[[.026,0],[.039,.018],[.047,.067],[.044,.072],[.04,.069],[.038,.052]],china,0,11)
      R(0,.064,0,0,.071,0,.039,tea,0,11)
      for(let i=0;i<6;i++){
         const u=PI*i/6,v=PI*(i+1)/6
         R(-.038-.024*sin(u),.048+.021*cos(u),0,-.038-.024*sin(v),.048+.021*cos(v),0,.005,china,0,4)
      }
   })
   instances('Pershing · pancakes and berries',pastry,({B,R})=>{
      for(let j=0;j<3;j++)R(0,.018+j*.012,0,0,.031+j*.012,0,.072-j*.003,j%2?0xb96b2d:0xd5904a,0,10)
      B(.01,.059,-.004,.032,.008,.019,0xffdd7b,.173)
      for(let j=0;j<7;j++){
         const t=j*.476,x=.082*sin(t),z=.08*cos(t)
         R(x,.021,z,x+.002,.038,z,.011,j%2?0x343449:0xba2730,0,6,.008)
      }
   })
   instances('Pershing · eggs and toast',plates,({R,B})=>{
      B(-.024,.033,.009,.104,.024,.09,0xbe7031,.216)
      B(-.023,.046,.01,.096,.009,.079,0xe8ba7f,.218)
      for(let s of S){
         const x=.012+s*.031
         R(x,.055,.016,x,.061,.016,.036,china,0,9)
         R(x,.062,.016,x,.073,.016,.017,0xffb228,0,8)
      }
   })
   instances('Pershing · folded napkins',extras,({B})=>{
      B(0,.001,0,.053,.014,.129,0xb03a2d,.146)
      B(.005,.008,-.002,.036,.01,.124,0x963426,.146)
      B(.003,.016,.012,.057,.005,.019,0xe2c8a4,.163)
   })
   for(const j of [0,2,3,5,8,9,14,18,25,27]){
      const [x,z]=round[j],y=g(x,z)+.773
      R(x+.144,y,z,x+.144,y+.112,z,.034,j%2?linen:0x377069,0,7,.041)
      R(x+.144,y+.112,z,x+.144,y+.123,z,.041,dark,0,7)
      B(x-.135,y+.002,z+.082,.107,.012,.185,j%3?0x696965:0x242423,4,j*.331)
      if(j%2){
         B(x-.096,y+.008,z-.126,.118,.014,.169,paper,0,.164)
         B(x-.088,y+.019,z-.101,.09,.004,.059,0x488894,0,.162)
      }
   }
}
})()


;
// districts/plaza.js
;;(()=>{
'use strict'
// Grand Army Plaza. Coordinates in metres, north along Fifth is local -Z.
const {cos,sin,abs,PI:pi,min,max,floor}=Math,tau=pi*2
const stone=0xd0ccbe,trim=0xebe6d9,shade=0x939187,cream=0xe3ded0,clay=0xbcb4a3
const zinc=0x568276,copper=0x7e9f8b,slate=0x3b6057,iron=0x242628,ink=0x20262d
const bronze=0x5c4a32,brass=0xab8241,red=0x8c1012
const hotelX=-92.94,hotelZ=-15.43,hotelA=.0152
const cubeX=52.95,cubeZ=-15.45,FX=-6.15,FZ=-7.5
// The north sidewalk ends 20–84 cm shy of the stair. The south walk
// spans a second recessed strip past the small raised paving polygon.
const stairEnd=29.766,northLanding=.927,southLanding=1.927,skyPitch=2.79
function room(k,lod){
 const {T,box,plane,rod}=k,cache=k.shared.plaza||={},near=!lod,far=lod===2
 const rand=k.rng(1907)
 function mat(name,create){return cache[name]??=create()}
 function paint(name,w,h,draw,width,height,props={}){
    return mat(name,()=>{
       const map=k.tex(w,h,draw)
       map.wrapS=map.wrapT=T.RepeatWrapping
       map.repeat.set(1/width,1/height)
       return new T.MeshStandardMaterial({map,roughness:.76,...props})
    })
 }
 const face=(points,m,uv)=>{
   const g=new T.BufferGeometry(),idx=[]
   for(let i=1;i<points.length-1;i++)idx.push(0,i,i+1)
   g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
   if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
   k.add(g,m)
 }
 const card=(x,y,z,w,h,m,u=0,v=0,U=1,V=1)=>face([[x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z]],m,[[u,v],[U,v],[U,V],[u,V]])
 const cylinder=(x,y,z,r,R,h,m,n=12,start=0)=>k.add(new T.CylinderGeometry(R,r,h,n,1,false,start).translate(x,y+h*.5,z),m)
 const lathe=(x,y,z,rows,m,n=12)=>k.add(new T.LatheGeometry(rows.map(([a,b])=>new T.Vector2(a,b)),n).translate(x,y,z),m)
 const disk=(x,y,z,r,m,n=24)=>k.add(new T.CircleGeometry(r,n).rotateX(-pi/2).translate(x,y,z),m)
 function curb(points,y,w,h,m){
    for(let j=1;j<points.length;j++){
       const [x,z]=points[j-1],[a,b]=points[j]
       box((x+a)*.5,y+h*.5,(z+b)*.5,w,h,Math.hypot(a-x,b-z)+.147*w,m,Math.atan2(a-x,b-z))
    }
 }
 const glow=mat('glow',()=>new T.MeshBasicMaterial({color:0xffddb1,toneMapped:false}))
 function courses(name,bw,bh,base,variance,grain,dark){
   if(cache[name])return cache[name]
   // Preserve the exact seeded order without retaining an incomplete
   // texture when a streaming request is cancelled.
   const r=k.rng(572),w=384,h=384
   const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16))
   const [R,G,B]=rgb(base),[D,E,F]=rgb(dark)
   const shift=Array.from({length:bh*bw},()=>r()*variance)
   let ctx
   const map=k.tex(w,h,g=>{ctx=g})
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.repeat.set(1/5.4,1/5.4)
   const material=new T.MeshStandardMaterial({map,roughness:.76})
   for(let first=0;first<h;first+=64)k.phases(function surfaceStripe(){
      const p=ctx.createImageData(w,64),a=p.data
      for(let y=first;y<first+64;y++)for(let x=0;x<w;x++){
         const i=((y-first)*w+x)*4,v=y*bh/h,row=floor(v),u=x*bw/w+(row%2)*.5
         const t=shift[row*bw+floor(u)%bw]
         const seam=min((u-floor(u))*w/bw,(v-row)*h/bh)
         const d=grain*(r()-.5)+(seam<2.03?9:0)
         a[i]=(seam<1.08?D:R-t*(R-44))+d
         a[i+1]=(seam<1.08?E:G-t*(G-39))+d
         a[i+2]=(seam<1.08?F:B-t*(B-31))+d
         a[i+3]=255
      }
      ctx.putImageData(p,0,first)
      if(first+64===h){cache[name]=material;map.needsUpdate=true}
   })
   return material
 }
 const marble=near?courses('ashlar',4,10,'#dad5ca',.08,11,'#938c7f'):stone
 const pavers=near?courses('pavers',5,7,'#b4afa9',.15,19,'#716e67'):0xb8b3aa
 return {T,cache,near,far,rand,mat,paint,face,card,cylinder,lathe,disk,curb,glow,courses,marble,pavers,
   open:near&&!!window.PlazaLobby}
}

function hotel(k,c){
 const {T,near,far,rand,paint,card,face,cylinder,lathe,marble,courses}=c,{box,plane,rod}=k
 const brick=near?courses('brick',15,32,'#e5e1d6',.055,8,'#c3bfb4'):cream
 const tile=far?zinc:courses('slates',15,20,'#537a6a',.25,11,'#36574f')
 const glass=far?ink:paint('rooms',768,512,(g,w,h)=>{
   const rand=k.rng(1909)
   for(let row=0;row<2;row++)for(let j=0;j<6;j++){
      g.save();g.translate(128*j,256*row)
      const gl=g.createLinearGradient(0,0,40,256)
      gl.addColorStop(0,'#667277');gl.addColorStop(.67,'#3d494e');gl.addColorStop(1,'#252b2c')
      g.fillStyle=gl;g.fillRect(0,0,128,256)
      for(let a=0;a<6;a++){
         g.fillStyle='#16141360';g.fillRect(a*24,35+rand()*146,23,216)
      }
      g.fillStyle='#f9e7c79e'
      const f=2+36*rand()
      for(let s of [1,-1]){
         g.save()
         if(s<0){g.translate(128,0);g.scale(-1,1)}
         g.beginPath();g.moveTo(8,10);g.lineTo(17+f,10);g.quadraticCurveTo(14+f*.6,119,11+f*.55,246);g.lineTo(8,246);g.fill()
         g.restore()
      }
      g.fillStyle=j===2?'#efd6a1bb':'#c9bdaba0';g.fillRect(9,8,110,j===2?237:rand()*149)
      g.strokeStyle='#171a1c';g.lineWidth=12;g.strokeRect(5,5,118,246)
      g.strokeStyle='#aba58e';g.lineWidth=5;g.strokeRect(14,15,100,226)
      g.fillStyle='#2c2c2b'
      for(let yy of [91,97,178])g.fillRect(8,yy,111,4)
      g.fillStyle='#b9b6a2';g.fillRect(15,94,99,4)
      g.fillRect(62,13,4,229)
      g.strokeStyle='#fff9e9';g.lineWidth=6;g.strokeRect(2,2,124,252)
      g.restore()
   }
 },1,1,{roughness:.34})
 const window=(x,y,z,w,h)=>{
    const u=floor(rand()*6)/6,v=rand()>.5?.5:0
    card(x,y,z,w,h,glass,u,v,u+1/6,v+.5)
 }
 function arch(x,y,z,r,thick,m,n=10){
   for(let i=0;i<n;i++){
     const p=(j,R)=>[x+R*cos(pi*j/n),y+R*sin(pi*j/n),z]
     face([p(i,r),p(i,r+thick),p(i+1,r+thick),p(i+1,r)],m)
   }
 }
 function row(span,y,h,z,m,depth=.46){
   box(0,y,z,span-.018,h,depth,m)
 }
 function floorBand(span,y){
   row(span,y-.12,.31,.12,shade,.551)
   row(span,y+.13,.23,.23,trim,.678)
   if(near)row(span,y+.32,.121,.31,stone,.721)
 }
 const fence=far?shade:paint('rails',128,96,(g,w,h)=>{
   g.fillStyle='#b6afa1';g.fillRect(0,0,w,11);g.fillRect(0,h-12,w,12)
   for(let j=0;j<4;j++){
      g.fillStyle='#eee9de';g.fillRect(10+j*32,8,9,83)
      g.beginPath();g.ellipse(14+j*32,43,10,21,0,0,tau);g.fill()
      g.fillRect(4+j*32,7,21,11);g.fillRect(4+j*32,73,21,14)
   }
 },1.55,.98,{alphaTest:.4,side:T.DoubleSide})
 // The lower Fifth Avenue windows sit just beyond the red carpets.
 // Tall arched fanlights mark the two ends of the loggia. The flanking
 // restaurant windows have a silk transom and a deep bronze return.
 function french(x,w,side){
    const frame=0x47392a,oldGold=0x957245
    const glow=c.glow
    const silk=paint('silk',512,384,(g,W,H)=>{
       const r=k.rng(190709)
       for(let i=0;i<4;i++){
          const z=128*i
          const grad=g.createLinearGradient(0,0,0,H)
          grad.addColorStop(0,'#563a23');grad.addColorStop(.17,'#ffbd6e')
          grad.addColorStop(.315,'#daa051');grad.addColorStop(.324,'#251d18')
          grad.addColorStop(.519,'#71523b');grad.addColorStop(.832,'#473c33')
          grad.addColorStop(1,'#211b16')
          g.fillStyle=grad;g.fillRect(z,0,128,H)
          for(let j=0;j<43;j++){
             g.fillStyle='rgba(65,32,17,'+(r()*.232+.077)+')'
             g.fillRect(z+j*3,2,.519+r()*1.362,120)
          }
          for(let j=0;j<10;j++){
             const x=z+3+j*12
             g.fillStyle=r()<.5?'#19140f82':'#5b382742'
             g.fillRect(x,129+r()*123,10,96)
          }
          for(let j=0;j<9;j++){
             const u=z+10+r()*108,y=126+r()*82
             g.fillStyle='#f2c7889f';g.beginPath();g.ellipse(u,y,2+r()*4,3,0,0,tau);g.fill()
          }
          for(let j=0;j<2;j++){
             g.save();g.translate(z+128*j,0)
             if(j)g.scale(-1,1)
             for(let h=0;h<9;h++){
                const a=32+r()*24-h*3.2
                g.fillStyle=h%2?'#dfbd899e':'#66422fbc'
                g.beginPath();g.moveTo(0,119);g.lineTo(a,119)
                g.quadraticCurveTo(a*.613,241,12,269);g.lineTo(a*.817,381)
                g.lineTo(0,381);g.fill()
             }
             g.restore()
          }
       }
    },1,1,{emissive:0x714720,roughness:.492})
    silk.emissiveMap=silk.map
    const variant=((floor(abs(x)*2)+4+(x>0))%4)/4
    const h=side?3.466:5.591,y=side?3.431:4.425
    const Y=side?5.172:5.547,half=w*.5
    card(x,y,.075,w,h,silk,variant+.003,side?.016:.002,variant+.247,side?.687:.996)
    if(!side){
       const salonHeight=3.858
       if(!globalThis.CityShopDepth?.bay?.(k,x,3.578,.094,w-.076,salonHeight,
          {x,w:w-.076,h:salonHeight,salon:10,seed:190700+floor((x+8.11)*9),office:true,entrySide:0})){
          card(x,3.581,.102,w-.076,salonHeight,silk,variant+.004,.006,variant+.246,.666)
       }
    }
    for(let s of [-1,1]){
       box(x+half*s,y,.143,.13,h+.051,.226,frame)
       box(x+(half+.143)*s,y,.132,.151,h+.223,.315,marble)
       box(x+(half-.096)*s,y,.207,.026,h,.052,oldGold)
       box(x+half*s,1.642,.174,.336,.217,.393,clay)
    }
    box(x,Y,.158,w,.109,.158,frame)
    box(x,Y-.083,.16,w,.021,.093,brass)
    box(x,1.552,.193,w+.538,.168,.49,trim)
    box(x,1.414,.211,w+.614,.086,.563,clay)
    for(let i of [-1,0,1])box(x+w*.257*i,(Y+1.64)*.5,.168,.041,Y-1.641,.086,iron)
    box(x,2.369,.157,w,.049,.091,iron)
    if(side){
       k.add(new T.CircleGeometry(half,20,0,pi).translate(x,Y,.14),frame)
       arch(x,Y,.181,half*.407,half*.528,oldGold,18)
       arch(x,Y,.201,half*.944,.122,frame,18)
       arch(x,Y,.216,half*1.088,.152,marble,18)
       for(let i=0;i<9;i++){
          const a=pi*i/8
          rod(x+cos(a)*half*.34,Y+sin(a)*half*.34,.198,
              x+cos(a)*half*.971,Y+sin(a)*half*.971,.198,.032,iron,5)
       }
       box(x,Y+half+.123,.216,.246,.337,.313,cream)
       box(x,7.271,.143,w+.603,.231,.427,stone)
       return
    }
    box(x,7.273,.147,w+.45,.273,.428,stone)
    box(x,7.429,.182,w+.51,.047,.495,trim)
    const q=x+(w*.5+.586)*(x>0?1:-1)
    box(q,4.282,.159,.231,.551,.234,bronze)
    rod(q,3.977,.166,q,4.224,.531,.048,frame,6)
    cylinder(q,4.059,.491,.139,.168,.563,glow,6)
    cylinder(q,4.606,.491,.223,.051,.152,oldGold,6)
    cylinder(q,3.981,.491,.081,.186,.121,oldGold,6)
    for(let i=0;i<4;i++){
       const a=pi*.5*(i+.5)
       rod(q+.142*cos(a),4.036,.491+.142*sin(a),
           q+.183*cos(a),4.629,.491+.183*sin(a),.017,frame,4)
    }
    // Thin recessed courses catch the light across the rusticated piers.
    for(let i=0;i<11;i++){
       const h=1.835+.518*i
       box(q,h,.047,.729,.017,.129,clay)
       box(q,h-.037,.068,.726,.049,.083,cream)
    }
 }
 function elevation(span,n,isMain,center=false,porch=false,centralPark=false,inner=false){
    // Preserve the actual jambs between all three bays. Cutting the whole
    // plinth away would look through the stone beside the revolving doors.
    const well=inner&&c.open
    if(well)box(0,15.08,-.51,span,4.28,.99,marble)
    else if(porch&&c.open){
       const stride=centralPark?4.6:4.66,head=centralPark?5.117:4.514
       const half=1.32,outer=span*.5-stride-half
       box(0,(17.22+head)*.5,-.51,span,17.22-head,.99,marble)
       for(const s of [-1,1]){
          box(s*stride*.5,head*.5,-.51,stride-2*half,head,.99,marble)
          box(s*(span-outer)*.5,head*.5,-.51,outer,head,.99,marble)
       }
    }else box(0,8.61,-.51,span,17.22,.99,marble)
    box(0,37.8,-.51,span,41.04,.99,brick)
    if(far)return
    if(!near&&!isMain&&span>36.5)return
    const bay=span/n,top=isMain&&!center
    for(let y of [8.36,16.99,49.15,52.8,58.28]){
      if(well&&y<12.8)continue
      if(near)floorBand(span,y)
      else plane(0,y,.158,span,.29,stone)
    }
    if(near){
       if(porch){
          const strip=span*.5-7.94
          for(let s of [-1,1])box(s*(7.94+strip/2),1.12,.1,strip,.58,.46,clay)
       }else if(!well)row(span,1.12,.58,.1,clay)
       row(span,12.67,.31,.167,trim)
       row(span,48.57,.18,.237,cream)
       row(span,58.98,.172,.60,trim,.22)
       plane(0,58.65,.586,span,.98,fence)
       plane(0,49.75,.612,span,.98,fence)
       row(span,50.21,.151,.633,trim,.224)
       for(let j=0;j<=n;j++){
          const x=(j-n/2)*bay
          box(x,49.72,.57,.38,.94,.47,cream)
          box(x,58.63,.56,.28,.975,.27,cream)
          if(j===0||j===n){
             box(x,33.04,.12,.33,31.72,.32,marble)
             box(x,54.34,.097,.62,7.64,.57,stone)
          }
       }
    }
    for(let i=0;i<n;i++){
       const x=(i+.5-n/2)*bay,archway=center&&centralPark&&abs(i-(n-1)/2)<2.45
       const count=center&&bay>3.78?2:1,w=min(2.03,bay*.65/count)
       const arrival=near&&isMain&&!centralPark&&(span===17.38||span===20.34)
       if(arrival){
          if(porch){
             if(abs(x)>8.1)french(Math.sign(x)*8.847,2.048,true)
          }else french(x,bay*.656,false)
       }else if(!well&&(!porch||abs(x)>8.1)){
          const big=bay*.72
          window(x,4.33,.061,big,5.98)
          if(near){
             box(x,7.28,.13,big+.36,.27,.46,stone)
             box(x,1.61,.13,big+.36,.224,.29,trim)
             plane(x,5.63,.15,big,.14,bronze)
             for(let s of [-1,1])box(x+big*.5*s,4.38,.126,.124,5.87,.24,clay)
             if(!center&&isMain){
                box(x,5.82,.475,big+.13,.138,1.06,0x282d2f,0,.194)
                box(x,5.64,.97,big+.13,.24,.07,iron)
             }
          }
       }
       for(let j=0;j<2;j++){
          if(!j&&well)continue
          const y=10.5+j*4.36
          window(x,y,.051,min(bay*.635,2.45),j?2.31:3.21)
          if(near){
             box(x,y-(j?1.22:1.68),.142,bay*.695,.156,.36,trim)
             if(center){
                for(let s of [-1,1])box(x+(bay*.5-.266)*s,12.69,.111,.391,7.96,.407,trim)
                box(x+bay*.5,16.63,.205,1.12,.361,.571,cream)
             }
          }
       }
       for(let j=0;j<11;j++){
          const y=j<8?19.21+j*3.895:50.77+(j-8)*3.02
          for(let t=0;t<count;t++){
             const X=x+(t-(count-1)/2)*(w+.13)
             window(X,y,.061,w,j>=8?1.84:2.377)
          }
          if(near){
             const length=w*count+.18
             if(isMain||j===7||j===9)box(x,y-(j<8?1.241:1.012),.093,length,.147,.26,cream)
             if(j===7||j>=9){
                box(x,y+1.237,.12,length+.16,.21,.375,trim)
                box(x,y-1.378,.075,length-.12,.156,.201,clay)
             }
          }
       }
       if((top||archway)&&near){
          const y=archway?47.21:57.07
          const r=min(1.196,bay*.37)
          k.add(new T.CircleGeometry(r,12,0,pi).translate(x,y,.119),0x444442)
          arch(x,y,.142,r,.181,trim)
          for(let s of [-1,1])box(x+s*(r+.1),y-2.582,.14,.167,5.14,.316,trim)
          box(x,y+r,.179,.27,.362,.338,stone)
       }
    }
 }
 function mount(x,z,yaw,w,n,isMain=true,center=false,porch=false,centralPark=false,inner=false){
    k.group(x,0,z,yaw,()=>k.phases(function elevationRun(){elevation(w,n,isMain,center,porch,centralPark,inner)}))
 }
 let serial=0
 function wing(x,y,z,w,h,d,m){
    const base=c.open?12.81+.011*serial++:0
    box(x,y+base*.5,z,w,h-base,d,m)
 }
 // The light well opens behind the central pavilion, between the 1907 wings.
 wing(34.76,29.09,0,19.48,58.18,63.38,brick)
 wing(-2.97,29.06,-24.19,73.32,58.12,15.01,brick)
 wing(-7.05,29.04,23.51,75.28,58.08,17.21,brick)
 wing(-36.77,29.02,1,14.02,58.04,30.33,brick)
 wing(-2.24,9.01,-1.62,59.98,18.02,33,stone)
 wing(-6.47,29.075,9.481,47.83,58.15,11,brick)
 wing(21.86,29.05,13.83,9.37,58.1,3.47,brick)
 const halves=[-1,1]
 for(let t of halves){
    mount(45.18,18.86*t,pi/2,17.38,4)
    mount(-.34+t*27.68,-32.58,pi,23.76,6,true,false,false,true)
    mount(-.34+t*29,32.74,0,25.93,7,false)
 }
 mount(44.9,0,pi/2,20.34,5,true,true,true)
 mount(-.34,-32.14,pi,31.6,7,true,true,true,true)
 mount(-.34,32.37,0,32.07,8,false,true)
 mount(-45.37,16.15,-pi/2,31.69,9,false)
 mount(-33.03,-15.87,-pi/2,32,8,false)
 if(near){
    k.phases(function cornerSpirals(){
    for(let s of halves){
       k.group(-.34,0,32.37*s,s>0?0:pi,()=>{
          for(let j of [-1,1]){
             const x=j*28.31
             for(let d of [-1,1]){
                box(x+d*3.09,61.32,.093,.63,5.77,.995,marble)
                cylinder(x+d*3.09,64.09,.093,.538,.51,.504,trim,7)
                cylinder(x+d*3.09,64.58,.093,.322,.02,2.37,stone,7)
             }
             face([[x-3.52,63.91,.253],[x+3.52,63.91,.253],[x,68.31,.253]],cream)
             for(let d of [-1,1])box(x+d*1.713,66.02,.302,5.74,.298,.619,trim,0,0,-d*.899)
             window(x,64.24,.362,1.714,2.29)
             arch(x,65.36,.416,.832,.186,stone)
             cylinder(x,68.29,.22,.328,.084,1.96,slate,7)
          }
       })
    }
    })
    mount(-.51,-16.61,0,54.01,15,false,false,false,false,true)
    mount(24.98,-2.28,-pi/2,28.51,8,false,false,false,false,true)
    mount(-6.47,3.92,pi,47.85,12,false,false,false,false,true)
 }
 function mansard(x,z,w,d,y,h,shrinkX,shrinkZ){
   const path=(Y,a,b)=>[[x-a,Y,z-b],[x-a,Y,z+b],[x+a,Y,z+b],[x+a,Y,z-b]]
   const p=path(y,w/2,d/2),q=path(y+h,w/2-shrinkX,d/2-shrinkZ)
   for(let j=0;j<4;j++){
      const length=j%2?w:d
      face([p[j],p[(j+1)%4],q[(j+1)%4],q[j]],tile,[[0,0],[length,0],[length-shrinkX,h],[shrinkX,h]])
   }
   face(q,copper)
   if(!far)box(x,y+h+.17,z,w-2*shrinkX+.24,.37,d-2*shrinkZ+.24,copper)
 }
 k.phases(function caps(){
 mansard(-.45,-24.27,79.28,16.68,58.09,11.24,4.64,5.13)
 mansard(-1.28,23.32,82.64,18.19,58.07,11.12,4.23,5.63)
 mansard(35.44,0,19.76,60,58.04,11.48,4.32,3.51)
 for(let s of halves){
    mansard(36.29,18.97*s,17.78,17.13,58.01,15.16,5.07,6.21)
    mansard(21.43,24.38*s,15.69,16.26,58.01,12.8,5.37,5.61)
    mansard(-30.11,24.19*s,18.82,16.57,58.01,11.98,4.73,5.91)
 }
 // Circular returns and the high pavilion caps link both street elevations.
 for(let t of halves){
    const X=40.89,Z=28.36*t,R=4.27,N=near?16:10
    cylinder(X,0,Z,R,R,58.68,stone,N)
    lathe(X,58.2,Z,[[4.54,0],[4.33,1.74],[3.69,3.81],[2.17,5.73],[.58,6.49],[.03,7.36]],slate,N)
    if(far)continue
    for(let y of [1.21,8.29,16.89,48.97,52.71,57.66,58.58,59.08])cylinder(X,y,Z,R+.35,R+.37,.34,cream,N)
    for(let j=0;j<4;j++)k.group(X,0,Z,t>0?(j-.38)*pi/6:pi-(j-.38)*pi/6,()=>{
       for(let i=0;i<13;i++){
          const y=i===0?4.49:i===1?10.51:i===2?14.64:19.06+3.92*(i-3)
          window(0,y,R+.09,1.69,i?2.24:5.67)
          if(near)box(0,y-(i?1.19:2.85),R+.085,1.83,.21,.23,cream)
       }
       if(near)rod(0,59.38,R+.13,0,64.52,.97,.067,copper,5)
    })
    cylinder(X,64.66,Z,.49,.17,1.813,copper,7)
 }
 })
 if(far)return
 k.phases(function finials(){
 for(let s of halves){
    const z=s*18.97,x=36.29
    box(x,73.82,z,7.74,.145,4.364,slate)
    for(let t of halves){
       for(let a of halves){
          const X=x+3.77*t,Z=z+2.09*a
          cylinder(X,73.25,Z,.243,.183,1.406,slate,6)
          cylinder(X,74.62,Z,.34,.061,1.18,copper,6)
          cylinder(X,75.81,Z,.069,.033,.89,brass,4)
       }
       if(near)for(let j=-6;j<=6;j++){
          const X=x+.566*j,Z=z+2.073*t
          cylinder(X,73.283,Z,.091,.046,.737,copper,5)
          cylinder(X,74.01,Z,.114,.015,.266,slate,5)
       }
    }
 }
 })
 function dormers(w,n,slope,rows=2){
    const stride=w/n
    for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*stride
       for(let i=0;i<rows;i++){
          const y=60.69+i*3.36,z=-(1.04+i*3.36)*slope
          if(near)box(x,y,z-.72,1.86,2.509,1.511,i?copper:cream)
          window(x,y,z+.07,1.374,1.98)
          if(i===0&&near){
             box(x,y+1.203,z-.366,2.13,.142,1.276,trim)
             face([[x-1.05,y+1.26,z+.262],[x+1.05,y+1.26,z+.262],[x,y+2.07,z+.262]],stone)
             for(let t of halves)box(x+t*.517,y+1.681,z-.168,1.34,.119,.87,cream,0,0,-t*.657)
          }
          if(near&&i)box(x,y+1.19,z-.11,2,.223,1.06,slate)
       }
    }
 }
 function gable(){
    const y=58.57
    const tri=(w,h,z,m)=>face([[-w,y,z],[w,y,z],[0,y+h,z]],m)
    tri(6.36,12.81,.11,stone);tri(5.39,10.92,.165,clay);tri(5.04,10.22,.196,cream)
    for(let t of halves){
       box(3.103*t,64.72,.246,14.11,.411,.61,trim,0,0,-t*1.096)
       box(2.76*t,63.82,.28,12.21,.131,.57,shade,0,0,-t*1.096)
       window(t*1.43,61.72,.287,2.32,3.75)
       if(near){
          box(t*2.83,61.89,.289,.36,5.47,.513,stone)
          for(let j=0;j<9;j++)box(t*(j*.657+.63),70.67-j*1.31,.413,.408,.536,.42,cream,0,0,.413*t)
       }
    }
    box(0,59.59,.66,7.02,.43,1.37,trim)
    box(0,64.11,.52,5.23,.443,1.18,stone)
    window(0,66.14,.263,1.619,2.79)
    cylinder(0,70.72,.051,.36,.056,2.48,copper)
    if(near){
       arch(0,67.01,.36,.766,.281,trim)
       plane(0,60.19,1.23,6.93,.98,fence)
       box(0,60.65,1.24,7.04,.123,.18,trim)
    }
 }
 k.phases(function attic(){
 k.group(45.07,0,0,pi/2,()=>dormers(21.62,7,.41))
 for(let s of halves){
    k.group(45.14,0,s*18.86,pi/2,gable)
    k.group(-.34,0,32.39*s,s>0?0:pi,()=>dormers(43.25,12,.46))
    for(let t of halves){
       k.group(t*29.26,0,32.381*s,s>0?0:pi,()=>dormers(16.21,4,.48))
       const x=t<0?-29.66:35.39,z=22.24*s
       rod(x,69.17,z,x,82.23,z,.076,iron,6)
       box(x,70.61,z,.911,1.62,.941,slate)
    }
 }
 })
 k.phases(function entranceCanopies(){
 if(near){
    for(let j=0;j<12;j++){
       const x=-30+4.4*j
       box(x,59.27,8.6,2.72,2.49,4.18,shade)
       cylinder(x,60.57,8.66,.991,.93,.19,iron,10)
       box(x,59.27,8.6,2.762,.41,4.225,stone)
    }
    for(let j=0;j<13;j++){
       const x=-33+j*5.32
       cylinder(x,69.08,-23,.109,.109,1.183,copper,6)
       box(x,70.22,-23,.32,.193,.32,copper)
    }
    k.group(44.87,0,0,pi/2,()=>canopy(k,c,true))
    k.group(-.34,0,-32.14,pi,()=>{
       for(let j=0;j<4;j++)box(0,.077*(j+1),1.943-j*.32,15.72,.154*(1+j),.321,marble)
       box(0,.31,.418,15.72,.62,.881,marble)
       for(let i of [-1,0,1]){
          if(c.open)continue
          window(i*4.6,3.107,.154,3.61,4.974)
          for(let t of [-1,1])box(i*4.6+t*.963,3.13,.25,.127,4.92,.195,brass)
          box(i*4.6,5.176,.314,3.51,.131,.218,brass)
          box(i*4.6,2.871,.276,.088,4.41,.162,bronze)
       }
       box(0,5.657,1.263,14.72,.361,2.58,iron)
       box(0,5.864,1.263,14.91,.122,2.74,brass)
       for(let x of [-6.91,-2.32,2.32,6.91]){
          cylinder(x,.64,.842,.453,.414,4.922,trim)
          cylinder(x,5.241,.842,.51,.58,.32,stone)
          cylinder(x,.613,.842,.531,.466,.417,stone)
       }
       for(let j=-18;j<=18;j++)k.add(new T.CircleGeometry(.091,8).translate(j*.39,5.65,2.567),c.glow)
    })
 }else{
    box(46.67,5.93,0,4.6,.61,16,iron)
    box(0,5.93,-33.39,16,.61,2.51,iron)
 }
 })
}


function canopy(k,c,main){
 const {T,paint,card,face,cylinder,lathe,marble,glow}=c,{box,rod,plane}=k
 function revolving(g,w,h){
    const grad=g.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#482817');grad.addColorStop(.25,'#cd8c42')
    grad.addColorStop(.34,'#ffc56e');grad.addColorStop(.67,'#704628')
    grad.addColorStop(1,'#3c2a24');g.fillStyle=grad;g.fillRect(0,0,w,h)
    for(let i=0;i<6;i++){
       g.fillStyle='#2c201fbb';g.fillRect(i*44,72,11,184)
       g.fillStyle='#fed194';g.fillRect(i*44,67,11,12)
    }
    g.strokeStyle='#2c221b';g.lineWidth=6
    for(let j=0;j<3;j++)g.strokeRect(5+j*82,6,82,248)
    g.fillStyle='#ffe8b280';g.fillRect(0,119,w,12)
 }
 // Three glazed lights behind the marquee. The lead lozenges span
 // all three bays, the painted and gilded cartouche only the central one.
 function lights(g,w,h){
    let glow=g.createLinearGradient(0,0,0,h)
    const stops=['#654527','#d3a157','#fbe1a7','#fabf62','#ac7039','#513826']
    for(let i=0;i<6;i++)glow.addColorStop(i/5,stops[i])
    g.fillStyle=glow;g.fillRect(0,0,w,h)
    for(let x of [64,448]){
       const wash=g.createRadialGradient(x,57,4,x,57,174)
       wash.addColorStop(0,'#fffde3');wash.addColorStop(1,'#fff3b100')
       g.fillStyle=wash;g.fillRect(0,0,w,h)
    }
    for(let j=-7;j<14;j++)for(let s of [-1,1]){
       const x=j*45
       g.lineWidth=2.9;g.strokeStyle='#3a261d';g.beginPath()
       g.moveTo(x,0);g.lineTo(x+s*6*45,h);g.stroke()
       g.lineWidth=1.12;g.strokeStyle='#976036';g.beginPath()
       g.moveTo(x+7,0);g.lineTo(x+s*6*45+7,h);g.stroke()
    }
    for(let j=0;j<13;j++)for(let i=0;i<12;i++){
       const v=j*h/12,u=(i+.5*(j%2))*45
       g.fillStyle='#5b3e27';g.beginPath();g.arc(u,v,4,0,tau);g.fill()
       g.fillStyle='#dbad5f';g.fillRect(u-1.7,v-2.6,2.91,3.17)
    }
    for(let y of [0,h*.5,h])for(let d of [-5,0,5]){
       g.fillStyle=d?'#986340':'#31251f'
       g.fillRect(0,y+d+1,w,d?2:5)
    }
    g.strokeStyle='#251d19';g.lineWidth=24;g.strokeRect(0,0,w,h)
 }
 function mark(g,w,h){
    g.translate(w/2,h/2)
    const oval=(x,y,a,b,col)=>{
       g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()
    }
    const wire=(w,col,points)=>{
       g.strokeStyle=col;g.lineWidth=w;g.beginPath()
       g.moveTo(points[0],points[1])
       for(let i=2;i<points.length;i+=6)g.bezierCurveTo(...points.slice(i,i+6))
       g.stroke()
    }
    const gold=g.createLinearGradient(-114,-120,93,83)
    for(let [t,col] of [[0,'#542d1e'],[.27,'#ce8f34'],[.48,'#fff5c2'],[.66,'#bd7432'],[.83,'#f7d87f'],[1,'#835127']])gold.addColorStop(t,col)
    const dark='#161e1c'
    for(let s of [-1,1]){
       g.save();g.scale(s,1)
       const scroll=[52,123,113,74,179,76,178,-54,177,-119,116,-127,119,-64,123,-27,169,-44,148,-72]
       wire(27,dark,scroll);wire(13,gold,scroll);wire(4,'#604322',scroll)
       wire(14,dark,[82,-4,151,42,210,-44,215,-102])
       wire(7,gold,[82,-4,151,42,210,-44,215,-102])
       wire(12,dark,[42,94,165,161,109,85,208,49])
       wire(5,gold,[42,94,165,161,109,85,208,49])
       for(let i=0;i<9;i++){
          g.save()
          const a=i*.269
          g.translate(63+113*Math.sin(a),121-19*i-94*Math.sin(.556*a))
          g.rotate(.803-a*.637)
          for(let k of [-1,1]){
             g.beginPath();g.moveTo(0,4)
             g.quadraticCurveTo(15*k,-31,42*k,-35)
             g.quadraticCurveTo(27*k,8,0,4)
             g.fillStyle=i%2?'#173829':'#234935';g.fill()
             g.strokeStyle='#152221';g.lineWidth=5;g.stroke()
             g.beginPath();g.moveTo(1,0);g.lineTo(k*36,-29);g.strokeStyle=gold;g.lineWidth=3;g.stroke()
          }
          g.restore()
       }
       for(let i=0;i<5;i++){
          const a=i*.426,u=54+98*Math.sin(a),v=125-39*i
          oval(u,v,7,9,dark);oval(u-1,v-2,4,6,gold)
       }
       g.restore()
    }
    for(let [r,col] of [[135,dark],[123,gold],[115,'#362620'],[103,gold],[96,'#212629'],[90,'#edcc82']]){
       oval(0,-4,.822*r,r,col)
    }
    for(let s of [-1,1]){
       g.save();g.scale(s,1)
       wire(11,'#31221f',[-9,54,-12,-153,91,-19,17,-16])
       wire(3,'#77421e',[-10,55,-12,-156,94,-18,17,-17])
       g.restore()
    }
    g.fillStyle='#322422';g.fillRect(-5,-69,10,134);g.fillRect(-22,56,44,10)
    for(let i=-2;i<=2;i++){
       const x=i*19,y=-149+abs(i)*4
       oval(x,y,7,10,dark);oval(x-1,y-1,4,7,gold)
    }
 }
 function transom(g){
    g.fillStyle='#402b22';g.fillRect(0,0,512,128)
    for(let i=0;i<8;i++){
       const x=(i+.5)*64
       for(let j=0;j<4;j++){
          const a=j*pi*.5
          g.beginPath();g.ellipse(x+14*cos(a),64+22*sin(a),15,23,0,0,tau)
          g.strokeStyle='#d3a453';g.lineWidth=5;g.stroke()
       }
       g.fillStyle='#ffe0a2';g.beginPath();g.arc(x,64,6.3,0,tau);g.fill()
    }
    g.strokeStyle='#ffdf8c';g.lineWidth=8;g.strokeRect(0,9,512,110)
 }
 function lettering(g,w,h){
    g.fillStyle='#171a19';g.fillRect(0,0,w,h)
    g.fillStyle='#f8d98d';g.font='bold 51px Georgia,serif';g.textAlign='center'
    g.fillText('T H E   P L A Z A',256,63,429)
    g.font='bold 23px Georgia,serif';g.fillText('N E W    Y O R K',256,99,290)
    for(let j of [4,10]){
       g.strokeStyle=j===4?'#b28b53':'#966029';g.lineWidth=j===4?5:2;g.strokeRect(j,j,w-j*2,h-j*2)
    }
 }
 const panel=paint('entry',1024,512,g=>{
    g.save()
    g.beginPath();g.rect(0,0,512,384);g.clip()
    lights(g,512,384);g.restore()
    g.save();g.translate(512,0);mark(g,512,384);g.restore()
    g.save();g.translate(0,384);transom(g);g.restore()
    g.save();g.translate(512,384);lettering(g,512,128);g.restore()
 },1,1,{roughness:.34,alphaTest:.398})
 panel.emissiveMap=panel.map;panel.emissive.setHex(0xb89957)
 const closed=c.open?null:paint('revolvingDoor',256,256,g=>revolving(g,256,256),1,1)
 const plate=(x,y,z,w,h,section)=>{
    const a=section%2?.5:0,b=section>1?0:.25,H=section>1?.25:.75
    card(x,y,z,w,h,panel,a+.003,b+.006,a+.497,b+H-.006)
 }
 const runner=paint('runner',128,128,(g,w,h)=>{
    const r=k.rng(190718)
    g.fillStyle='#8f0e16';g.fillRect(0,0,w,h)
    for(let j=0;j<2000;j++){
       g.fillStyle=r()>.5?'#ca624532':'#26030841'
       g.fillRect(r()*w,r()*h,1+r(),2)
    }
 },.58,.73,{roughness:.956,emissive:0x400707})
 const step=(i,z,d,landing=false)=>{
    box(0,(i+1)*.077,z,16.29,.154*(i+1),d,marble)
    for(let j of [-1,0,1]){
       box(4.66*j,(i+1)*.154+.009,z+(landing?0:.012),3.393,.024,d+(landing?0:.027),runner)
       if(!landing){
          box(4.66*j,(i+.5)*.154,z+d/2+.008,3.393,.153,.033,0x690609)
          box(4.66*j,(i+1)*.154,z+d/2+.023,3.39,.028,.026,0xad2223)
          for(let s of [-1,1]){
             const x=4.66*j+s*1.645
             box(x,(i+1)*.154+.023,z+.012,.015,.008,d+.02,0x9d5140)
             box(x,(i+.5)*.154,z+d/2+.026,.015,.138,.009,0x7f281f)
          }
       }
    }
 }
 for(let i=0;i<6;i++)step(i,3.95-(i+.5)*.327,.327)
 step(5,.9925,1.991,true)
 for(let s of [-1,0,1]){
    let x=s*4.66
    box(x,6.923,3.197,3.72,2.811,.111,bronze)
    plate(x,6.926,3.271,3.696,2.741,0)
    for(let t of [-1,1]){
       const z=3.313
       box(x+1.747*t,6.926,z,.066,2.731,.083,iron)
       box(x+1.707*t,6.926,z+.022,.017,2.711,.037,brass)
       box(x,6.926+t*1.288,z,3.46,.071,.075,iron)
    }
    if(!s)plate(x,7.257,3.371,2.951,2.283,1)
    if(!c.open)card(x,3.146,.151,3.94,4.416,closed)
    for(let t of [-1,1]){
       box(x+1.61*t,3.018,.249,.17,4.17,.17,brass)
       rod(x+t*1.743,1.83,1.607,x+t*1.743,.956,4.09,.031,brass)
       for(let z of [2.02,3.87])rod(x+t*1.743,z>3?.15:.86,z,x+t*1.743,z>3?1.036:1.739,z,.031,brass)
    }
    if(!c.open)for(let j of [-1,0,1])box(x+j*1.103,2.897,.222,.092,3.943,.119,bronze)
    box(x,4.863,.22,3.42,.179,.216,brass)
    // Three brass-framed revolving entrance bays.
    const R=1.172
    for(let t of [-1,1]){
       if(c.open)continue
       const bar=x+t*.531
       box(bar,2.874,.32,1.028,3.624,.076,0x413124)
       card(bar,2.868,.366,.94,3.46,closed,t<0?.025:.51,.012,t<0?.49:.975,.978)
       box(bar,2.352,.424,.965,.107,.127,brass)
       rod(bar+t*.339,2.29,.471,bar+t*.339,2.936,.471,.029,brass)
       for(let dx of [-1,1])box(bar+dx*.497,2.874,.429,.067,3.656,.119,brass)
       for(let j=0;j<=4;j++){
          let a=(.87+j*.172)*t
          box(x+R*sin(a),2.877,.307+R*cos(a),.065,3.74,.071,brass,a)
       }
    }
    cylinder(x,4.546,.321,1.271,1.277,.278,brass,24)
    cylinder(x,4.87,.321,1.289,1.289,.094,bronze,24)
    for(let j=-3;j<=3;j++)k.add(new T.CircleGeometry(.101,8).translate(x+j*.279,4.661,1.648-.043*j*j),glow)
    plate(x,5.036,.359,3.391,.413,2)
    for(let t of [-1,1]){
       const u=x+t*1.743
       for(let z of [2.02,3.87]){
          const y=z>3?.15:.86
          cylinder(u,y+.04,z,.091,.068,.083,brass,8)
          cylinder(u,y+.137,z,.044,.043,.069,bronze,8)
          cylinder(u,y+.787,z,.049,.049,.081,brass,8)
          k.sphere(u,z>3?1.04:1.741,z,.068,.078,.068,brass)
       }
       rod(u,1.822,1.607,u,1.875,.739,.029,brass)
       rod(u,1.875,.739,u,.949,.739,.029,brass)
       box(x+1.462*t,2.511,.408,.146,1.581,.043,bronze)
       box(x+1.462*t,2.493,.432,.094,1.426,.025,brass)
       box(x+1.462*t,1.263,.375,.199,.443,.111,0x8c5d2c)
    }
 }
 const hotelPlants=window.CityBotanical?.(k,{name:'Plaza • Fifth Avenue urns',seed:190716,fine:false})
 const limestone=c.mat('porteCochere',()=>{
    const m=new T.MeshStandardMaterial({color:0xefe2c9,roughness:.52,emissive:0x633713,emissiveIntensity:.426})
    m.name='Plaza • reflected marquee glow'
    return m
 })
 for(let n=-1.5;n<2;n++){
    const x=n*4.66
    // The loggia opens between the round supports. The previous solid
    // partitions hid two brass doors when arriving from either side.
    box(x,2.45,.319,1.036,4.891,.601,marble)
    box(x,1.151,1.887,1.036,.689,3.011,marble)
    box(x,1.497,1.795,1.142,.117,2.782,limestone)
    box(x,1.31,3.081,1.18,.741,1.13,clay)
    lathe(x,1.402,3.26,[[.494,0],[.581,.323],[.582,.449],[.551,.483],
      [.534,.529],[.456,.566],[.429,3.261],[.486,3.283],[.489,3.382],
      [.521,3.411],[.544,3.51],[.574,3.593],[.608,3.697],[.571,3.732],
      [.621,3.793],[.621,3.936]],limestone,16)
    cylinder(x,5.084,3.26,.614,.641,.061,brass,16)
    cylinder(x,5.487,3.26,.542,.542,2.91,trim)
    box(x,1.681,3.312,1.111,.193,1.064,cream)
    box(x,5.403,3.282,1.202,.132,1.082,stone)
    box(x,8.38,3.282,1.27,.297,1.317,stone)
    box(x,8.45,1.647,1.16,.346,3.19,cream)
    for(let s of [-1,1]){
       box(x+s*.546,3.016,.365,.043,2.119,.496,clay)
       box(x+s*.572,2.913,.376,.042,1.734,.408,limestone)
    }
    const lamp=(z,y)=>{
       rod(x,y-.331,z-.284,x,y-.331,z,.042,bronze,6)
       rod(x,y-.398,z,x,y+.048,z,.058,brass,6)
       cylinder(x,y-.043,z,.084,.136,.084,bronze,8)
       k.add(new T.SphereGeometry(.137,10,8).translate(x,y+.146,z),glow)
       cylinder(x,y+.252,z,.092,.052,.081,brass,8)
    }
    lamp(3.879,3.486)
    if(abs(n)<1){
       lathe(x,.048,4.208,[[.474,0],[.485,.097],[.469,.166],[.329,.221],
          [.312,.271],[.446,.659],[.538,.769],[.594,.773],[.597,.882],[.503,.888]],marble,14)
       cylinder(x,.829,4.208,.518,.518,.082,0x453827,12)
       if(hotelPlants){
          hotelPlants.add('laurel',x,.856,4.208,1.126,.913,0xd4dcbc)
          for(let j=0;j<7;j++){
             const a=j*tau/7
             hotelPlants.add('annual',x+.381*cos(a),.912,4.208+.381*sin(a),.392,.378,j%2?0xff8a65:0xfce6bb)
          }
       }else k.sphere(x,1.133,4.208,.562,.513,.562,0x365239)
    }else{
       for(let s of [-1,1]){
          const u=x+.236*s
          rod(x,3.254,3.821,u,3.367,3.853,.029,brass,5)
          k.add(new T.SphereGeometry(.106,8,6).translate(u,3.469,3.854),glow)
       }
    }
 }
 hotelPlants?.flush()
 const length=main?15.6:14.86,depth=main?5.212:4.776
 const gilt=c.mat('entranceBronze',()=>{
    const m=new T.MeshStandardMaterial({color:0xd4a25c,metalness:.643,roughness:.209,emissive:0x623309,emissiveIntensity:.317})
    m.name='Plaza • cast canopy bronze'
    m.onBeforeCompile=s=>{
       k.night?.emission(s)
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 eye=normalize(vViewPosition);
          vec3 R=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
          float edge=1.-clamp(abs(dot(eye,normal)),0.,1.);
          float high=smoothstep(.132,.28,R.y);
          float col=sin(atan(R.z,R.x)*23.+R.y*2.19);
          float light=.087+.239*high+.15*edge*edge+.151*smoothstep(.562,.901,col);
          #ifdef CITY_INTERIOR
            light*=1.-.492*nxCycle.y;
          #endif
          outgoingLight+=vec3(1.,.627,.211)*light;
          #include <opaque_fragment>`)
    }
    return m
 })
 box(0,5.351,depth/2,length,.212,depth,iron)
 box(0,5.49,depth/2,length+.123,.076,depth+.068,brass)
 // Lead roof, folded ribs, a deep row of opal globes and a double
 // bronze bead support the projection above the three red carpets.
 box(0,5.621,depth/2,length+.082,.113,depth+.046,0x393331,0,.052)
 for(let i=-14;i<=14;i++){
    const x=i*length/29
    rod(x-.041,5.825,.114,x,5.576,depth,.039,gilt,5)
    box(x,5.153,depth/2,.073,.163,depth,bronze)
    if(i%2===0)box(x,5.078,depth/2,.116,.033,depth-.051,gilt)
 }
 for(let i=0;i<8;i++)box(0,5.194,.392+i*.61,length,.073,.09,brass)
 const bead=new T.SphereGeometry(1,10,6),M=new T.Matrix4()
 function globes(w,n){
    const stride=w/n
    box(0,5.397,.023,w,.442,.163,iron)
    box(0,5.154,.042,w,.068,.227,bronze)
    box(0,5.649,.049,w,.081,.229,bronze)
    for(let s of [-1,1])box(0,5.397+s*.252,.159,w,.028,.058,gilt)
    for(let j=0;j<n;j++){
       const x=(j+.5)*stride-w*.5
       box(x,5.386,.108,.325,.325,.109,brass,0,0,pi*.25)
       k.add(bead,gilt,M.makeScale(.239,.242,.113).setPosition(x,5.384,.163))
       k.add(bead,glow,M.makeScale(.178,.183,.099).setPosition(x,5.388,.222))
       const u=x+stride*.5
       rod(u,5.354,.125,u,5.741,.125,.024,gilt,5)
       box(u,5.726,.125,.093,.098,.087,gilt,0,0,.785)
       k.add(bead,brass,M.makeScale(.043,.063,.043).setPosition(u,5.83,.123))
    }
 }
 k.group(0,0,depth,0,()=>globes(length,29))
 for(let s of [-1,1]){
    k.group(s*length*.5,0,depth*.5,s*pi*.5,()=>globes(depth,10))
    // Metal side cheeks and decorative tie-rod mounts hug the two
    // outer piers. Keep the entire curb apron free of freestanding posts.
    for(let x of [2.33*s,6.99*s]){
       rod(x,7.709,3.637,x,5.674,5.101,.041,iron,8)
       rod(x,7.74,3.621,x,7.348,3.893,.073,bronze,7)
       rod(x,6.528,4.494,x,6.207,4.723,.058,gilt,7)
       k.add(bead,bronze,M.makeScale(.138,.143,.071).setPosition(x,7.711,3.789))
       k.add(bead,gilt,M.makeScale(.086,.093,.055).setPosition(x,7.711,3.841))
       box(x,5.761,5.036,.157,.157,.128,gilt,0,0,pi*.25)
    }
    const x=s*7.277
    k.group(x,0,1.689,s*pi*.5,()=>{
       plate(0,6.951,0,3.136,2.696,0)
       for(let i=-1;i<=1;i++)box(i*1.486,6.916,.065,.052,2.646,.075,iron)
       box(0,6.947,.076,3.099,.04,.021,gilt)
    })
 }
 // Turned balusters, decorated newels and the limestone cornice.
 box(0,8.411,3.228,15.78,.477,1.597,marble)
 box(0,8.153,3.519,15.81,.093,.911,cream)
 box(0,8.718,3.243,15.93,.181,1.719,trim)
 box(0,8.826,3.523,16.158,.049,1.356,clay)
 box(0,8.901,3.79,15.934,.091,.59,stone)
 const marblePost=new T.LatheGeometry([[.106,0],[.119,.071],[.079,.105],[.104,.175],
    [.11,.258],[.063,.363],[.049,.434],[.069,.526],[.097,.568],[.102,.627]].map(([x,y])=>new T.Vector2(x,y)),7)
 for(let i=0;i<4;i++)for(let t=0;t<10;t++){
    const x=-7.746+i*3.873+.467+t*.325
    k.add(marblePost,trim,M.makeTranslation(x,8.916,3.941))
 }
 for(let i=-2;i<=2;i++){
    const x=i*3.873
    box(x,9.222,3.864,.426,.73,.519,stone)
    box(x,9.498,3.855,.534,.147,.615,trim)
    box(x,9.209,4.147,.236,.238,.056,clay,0,0,.785)
    box(x,9.211,4.19,.152,.15,.038,cream,0,0,.785)
    k.add(bead,clay,M.makeScale(.118,.112,.074).setPosition(x,8.404,4.049))
 }
 box(0,9.593,3.881,16.094,.119,.603,trim)
 box(0,9.667,3.88,16.158,.043,.677,clay)
 // Small engraved nameplates stay below the central armorial glass.
 for(let j of [-1,0,1]){
    const x=j*4.66
    box(x,4.861,1.619,1.799,.296,.106,bronze)
    plate(x,4.861,1.678,1.776,.28,3)
 }
 const cloth=paint('flags',512,192,(g,W,h)=>{
    const w=W/2
    for(let i=0;i<2;i++){
       g.save();g.translate(w*i,0)
       g.fillStyle=i?'#f1e5c8':'#fffaf1';g.fillRect(0,0,w,h)
       if(i===0){
          g.fillStyle='#b9363b';for(let t=0;t<7;t++)g.fillRect(0,t*h*2/13,w,h/13)
          g.fillStyle='#223461';g.fillRect(0,0,109,h*7/13)
          g.fillStyle='#fff'
          for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
             const x=9.1+18*i+9*(j%2),y=6.9+j*11.2
             g.beginPath()
             for(let v=0;v<10;v++){
                const a=v*pi/5,r=v%2?1.69:3.97
                g.lineTo(x+sin(a)*r,y-cos(a)*r)
             }
             g.closePath();g.fill()
          }
       }else{
          g.save();g.translate(45,4);g.scale(.322,.322);mark(g,512,384);g.restore()
          g.fillStyle='#35281c';g.textAlign='center'
          g.font='bold 17px Georgia,serif';g.fillText('THE PLAZA',w/2,139)
          g.font='12px Georgia,serif';g.fillText('N E W   Y O R K',w/2,159)
       }
       g.restore()
    }
 },1,1,{side:T.DoubleSide})
 for(let i=0;i<5;i++){
    const x=(i-2)*3.723
    rod(x,8.487,3.917,x,13.546,7.17,.036,iron,7)
    rod(x,8.621,4.002,x,9.043,4.276,.064,gilt,7)
    k.add(bead,gilt,M.makeScale(.088,.116,.088).setPosition(x,13.575,7.188))
    const pos=(u,v)=>{
       const wave=sin(u*10.122+v*2.227+i*.537)
       return [x+u*(-1.36-.417*wave)+.053*sin(u*22+v*.614),
               13.36-2.228*v-3.413*u+.123*wave*u,
               7.058-1.442*v-.726*u+.37*sin(u*6.143-v*1.73+i*.49)*u]
    }
    for(let a=0;a<13;a++)for(let b=0;b<5;b++){
       const uv=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]].map(([u,v])=>[u/13,v/5])
       face(uv.map(([u,v])=>pos(u,v)),cloth,uv.map(([u,v])=>[(i%2+.009+.982*u)*.5,1-v]))
    }
 }
}

function portal(x,z){
 const dx=x-hotelX,dz=z-hotelZ,X=dx*cos(hotelA)-dz*sin(hotelA),Z=dx*sin(hotelA)+dz*cos(hotelA)
 if(abs(Z)<8.136&&X>44.78&&X<48.842)return [-Z,X-44.87]
 if(abs(X+.34)<7.86&&Z< -32.026&&Z> -34.243)return [-X-.34,-Z-32.14,true]
 return null
}
// At 767 Fifth the tax outline includes the 7.33 m projection of the
// tower. At pavement level this projection is a covered pedestrian way.
// Keep the surveyed return corners and only cut back the western nose.
const gmZ=-15.55,gmFace=75.472,gmPitch=30.13/10
const gmFootprint=[[75.471,-45.976],[111.819,-45.972],[124.105,-45.971],
    [148.552,-45.967],[150.911,-45.967],[168.258,-45.964],
    [168.23,14.887],[100.702,14.878],[75.444,14.875],[75.451,-.466],
    [75.464,-30.39],[75.471,-45.287]]
function gmBlock(x,z){
   if(x<67.418||x>75.478)return false
   const t=abs(z-gmZ)
   if(x<68.995&&t<15.86&&abs(t-gmPitch*Math.round(t/gmPitch))<.712)return true
   if(x>72.99&&t<7.389){
      const d=t<2.97?t:t-5.94
      if((x-74.487)**2+d*d<1.36**2)return true
   }
   return x>75.322&&t<30.53
}
function gmWalk(x,z){
   if(x<68.091||x>75.481)return null
   const v=abs(z-gmZ)-15.072
   if(v<=0)return .656
   if(v>2.171+Math.sign(z-gmZ)*.1)return null
   // Each stair turns into the matching four risers beside the two
   // Apple side entrances. There is no drop at the corner joint.
   const d=min(x-68.094,v)
   return .014+.1605*min(4,max(0,Math.ceil(4-d/.412)))
}
function onFoot(x,z,y){
  if(x>68){const g=gmWalk(x,z);if(g!==null)return g}
  if(x>37&&window.AppleFifth){
     const h=window.AppleFifth.walk(x-cubeX,z-cubeZ,y)
     if(h!=null)return h
  }
  if(window.PlazaLobby&&x< -42){
     const h=window.PlazaLobby.walk(x,z)
     if(h!=null)return h
  }
  const p=portal(x,z)
  if(p?.[2])return .154*max(0,min(4,Math.ceil((2.103-p[1])/.32)))
  if(p)return .154*max(0,min(6,Math.ceil((3.95-p[1])/.327)))
  const back=stairEnd-abs(z-cubeZ)
  if(x>=39.585&&x<=68.095&&back<=0&&back>=-(z<cubeZ?northLanding:southLanding))return .023
  if(x>=38.17&&x<=68.10&&back>0){
     if(back<1.416&&x<39.586)return null
     return min(.616,.154*max(0,(min(x-38.17,back)+.147)/.354))+.04
  }
  if(!window.Landmarks?.pulitzer&&x> -28.84&&x<16.35&&z> -48&&z<14.32)return .097
  return null
}
function blocked(x,z,y){
  if(x>67&&gmBlock(x,z))return true
  if(x>37&&window.AppleFifth){
     const solid=window.AppleFifth.block(x-cubeX,z-cubeZ,y)
     if(solid!=null)return solid
  }
  if(window.PlazaLobby&&x< -42)return window.PlazaLobby.block(x,z)
  const p=portal(x,z)
  if(p){
     const a=abs(p[0])
     if(p[2])return p[1]<.58||p[1]<1.419&&(abs(a-2.32)<.479||abs(a-6.91)<.479)
     return p[1]<.36||p[1]<3.88&&(abs(a-2.33)<.573||abs(a-6.99)<.573)
  }
  if(!window.AppleFifth&&abs(x-cubeX)<4.56&&abs(z-cubeZ)<4.56)return true
  const dx=abs(x-FX)
  if(!window.Landmarks?.pulitzer&&dx<11.17&&z>FZ-15.98-max(0,Math.sqrt(max(0,8.3*8.3-.95*dx*dx))-5.38)&&z<2.54)return true
  if(abs(z-cubeZ)>20.73&&abs(z-cubeZ)<26.81&&x>41.21&&x<62.98){
     if(!window.AppleFifth?.sideAccess||abs(z-cubeZ)<22.404||x<58.78)return true
  }
  if(abs(x-cubeX)<4.21&&abs(z-cubeZ)>9.7&&abs(z-cubeZ)<18.2){
     const i=Math.round((x-cubeX)/skyPitch),j=Math.round(abs(z-cubeZ)/skyPitch)
     const u=x-cubeX-i*skyPitch,v=abs(z-cubeZ)-j*skyPitch
     if(abs(i)<=1&&j>=4&&j<=6&&u*u+v*v<1.68)return true
  }
  if(!window.Landmarks?.pulitzer){
     if(abs(dx-10.83)<3.47&&abs(z+37.04)<6.26)return true
     if(abs(dx-15.184)<.836&&abs(z+15.41)<9.71)return true
  }
  return false
}
window.Landmarks ||= {}
window.Landmarks.plaza={
  bins:['1035253','1036082'],north:29,lon:-73.9736,lat:40.76395,w:337,depth:98,h:215,
  phased:true,phaseMid:true,nearRange:121,
  walls:[gmFootprint],
  init(){
     this.ignoreBins=window.PlazaLobby?['1035253','1036082']:['1036082']
     if(window.AppleFifth)this.lifts=window.AppleFifth.lifts(cubeX,cubeZ)
  },
  walk:onFoot,block:blocked,
  prepareView(group,eye,site){window.PlazaLobby?.prepareView(group,eye,site);window.AppleFifth?.prepareView(group,eye,site)},
  build(k,b,lod=0){
     const c=room(k,lod)
     k.group(b.x,0,b.z,b.ry,()=>{
        k.group(hotelX,0,hotelZ,hotelA,()=>{
           k.phases(function facade(){hotel(k,c)})
           if(c.open)k.phases(function lobby(){window.PlazaLobby.build(k,b)})
        })
        k.phases(function gm(){general(k,c,b.ry)},function plazaTrees(){
           if(!c.far)k.sharedSheets('plazaLeaves',leafSheet,()=>{})
        },function cube(){apple(k,c,b)},function gardens(){pulitzer(k,c,b.ry)})
     })
  }
}

function gmShops(k,c,glass,cherokee){
 const {box:B,plane:P,rod:R,group:G}=k,{paint,glow,card,T,mat}=c
 const span=15.298,mid=22.737,H=10.268
 const ink=0x171719,steel=0x6a7376,rim=0x887563
 const white=mat('GM coves',()=>{
    const m=new T.MeshBasicMaterial({color:0xf7f4ea})
    m.name='GM Building • plenum'
    m.userData.noShadow=true
    return m
 })
 const floor=paint('Moncler floor',256,256,(g,w,h)=>{
    const r=k.rng(20260910)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
       g.fillStyle=(i+j)%2?'#252322':'#a5a3a0'
       g.fillRect(64*i,64*j,64,64)
       g.fillStyle='#c1b7a0';g.fillRect(64*i,64*j,63,.891);g.fillRect(64*i,64*j,.891,63)
    }
    for(let i=0;i<1790;i++){
       g.fillStyle=i%3?'#f5eeec22':'#0e121122'
       g.fillRect(r()*w,r()*h,2+r(),1+r())
    }
 },1.619,1.619,{roughness:.211})
 const monogram=paint('GM house',512,128,(g,W,h)=>{
    g.textBaseline='middle';g.textAlign='center'
    g.fillStyle='#fffdfc';g.font='bold 78px Arial';g.fillText('MONCLER',256,56,479)
    g.font='14px Arial';g.fillText('N  E  W      Y  O  R  K',256,109)
 },1,1,{alphaTest:.272,roughness:.213,emissive:0xc6bbaa})
 monogram.emissiveMap=monogram.map
 const atelier=globalThis.CityFifthAtelier?.(k)
 // The 59th Street return is between retail tenants. Leave the frosted
 // temporary panels and recessed entry unbranded, as in the plaza photos.
 G(-mid,0,0,0,()=>{
    B(0,5.087,-1.486,span,10.351,.161,0x504c47)
    B(0,.011,-.532,span,.196,1.42,0xb0ad9e)
    B(0,1.949,-1.361,4.715,3.49,.194,bronze)
    for(let j=-2;j<=2;j++){
       B(j*.789,1.911,-1.227,.699,3.413,.057,0x9b7549)
       B(j*.789,1.911,-1.161,.638,3.331,.071,0x42372e)
       B(j*.789,3.446,-1.099,.526,.068,.06,glow)
    }
    for(let j=0;j<8;j++){
       const x=(j-3.5)*span/8,low=j===3||j===4?2:0
       for(let i=low;i<5;i++){
          const y=1.073+2.019*i
          B(x,y,-.202,span/8-.029,1.991,.139,(i+3*j)%7?0xd2cfc7:0xc4c8c8)
          P(x,y,-.083,span/8-.053,1.952,glass)
       }
    }
    for(let j=-2;j<=2;j++){
       const x=j*.924
       B(x,2.052,-.083,.057,4.044,.093,ink)
       if(j!==2){
          P(x+.461,1.996,-.129,.857,3.867,glass)
          B(x+.461,.181,-.035,.869,.196,.072,bronze)
          R(x+.723,1.034,.036,x+.723,1.768,.036,.026,rim,6)
       }
    }
    B(0,4.116,.071,4.507,.271,.538,ink)
    B(0,3.991,.267,4.311,.052,.082,bronze)
    B(0,.124,-.101,span,.192,.323,0xb0aaa2)
    B(span*.5-.051,5.222,-2.141,.149,10.226,4.182,cherokee)
    B(-span*.5+.037,5.112,-2.126,.119,10.251,4.121,0xbbb8af)
 })
 // East 58th. The double-height dark granite front and pale strip-lit
 // checks continue into the black-and-white runway behind the displays.
 G(mid,0,0,0,()=>{
    B(0,-.141,-2.004,span,.411,4.163,floor)
    B(0,9.566,-2.146,span,1.471,4.161,ink)
    B(0,4.402,-4.056,span,8.884,.139,0x282526)
    B(0,4.964,.037,span,.211,.182,0x2a2a2d)
    B(0,9.571,-.117,span,1.54,.367,ink)
    B(0,8.811,.083,span,.093,.069,steel)
    B(0,.243,-.021,span,.381,.241,0x28272a)
    B(0,.444,.071,span,.039,.061,rim)
    const gap=span/6
    for(let j=-3;j<=3;j++){
       const x=gap*j
       B(x,4.401,-.168,.228,8.82,.467,ink)
       B(x,5.242,.061,.082,6.964,.074,0x735f50)
       if(j===3)break
       const u=x+gap*.5
       P(u,4.592,.028,gap-.205,8.378,glass)
       B(u,8.556,-.266,gap-.29,.119,.184,0x5a5755)
       B(u,8.493,-.252,gap-.418,.031,.098,white)
       for(let d=0;d<7;d++){
          const z=-.479-.554*d
          B(u,8.642,z,gap-.119,.088,.169,white)
          B(u,8.548,z-.124,gap-.132,.041,.029,steel)
       }
       // Thin black joinery at the high mezzanine. The ceiling reflection
       // stays continuous over the front row of lit bays.
       B(u,4.784,-3.423,gap-.041,.183,1.238,0x594d42)
       B(u,4.656,-2.886,gap-.226,.056,.076,white)
       for(let d of [-1,1]){
          B(u+d*.872,5.079,-3.749,.102,7.315,.191,steel)
          B(u+d*.872,5.129,-3.64,.052,6.818,.038,white)
       }
       if(j===0||j===-1){
          B(u,.095,-1.996,gap-.035,.033,3.919,0x877362)
          B(u,3.547,-.063,gap,.241,.319,ink)
          B(u,1.832,-.051,.071,3.313,.096,0x434341)
          for(let s of [-1,1])R(u+.126*s,1.059,.131,u+.126*s,1.912,.131,.024,steel,6)
          if(!globalThis.CityShopDepth?.bay?.(k,u,2.296,-3.58,gap-.151,4.252,
             {x:u,w:gap-.151,h:4.252,salon:8,entrySide:0,seed:8222+j})){
             B(u,2.278,-3.629,gap-.151,4.232,.042,0xb39371)
          }
          continue
       }
       B(u,1.931,-2.822,gap-.432,3.683,.319,0x393634)
       for(let s of [-1,1]){
          B(u+s*.914,2.167,-2.573,.092,3.674,.267,steel)
          B(u+s*.914,2.216,-2.427,.041,3.504,.03,white)
       }
       B(u,.4,-1.269,1.865,.586,1.492,0x272626)
       B(u,.701,-1.269,1.928,.084,1.574,0x948a7f)
       B(u,.742,-1.269,1.911,.018,1.552,floor)
       B(u,2.046,-2.623,1.578,3.337,.013,0xa2a19e)
       B(u,3.804,-1.742,1.756,.113,1.98,ink)
       for(let i=-1;i<=1;i++)B(u+.544*i,3.719,-1.632,.089,.059,1.691,white)
       const skin=[0x22282b,0x9d7442,0xc3b299,0xe4ddd3,0x77573e,0x5a1c17]
       const dark=[0x44342c,0x282923,0x4a1819,0x292422,0x1c2435,0x644122]
       atelier?.outfit(u-.071,.751,-1.235,-.232*j,'puffer',skin[j+3],dark[j+3],1.097,0xd6d3ce)
       atelier?.bag(u+.579,.752,-.863,-.613,dark[j+3],0x9c8254,.346,.286,.136)
       for(let i=0;i<3;i++)B(u-.618,.811+i*.104,-.831,.418,.099,.291,[0x7d7567,0x17191e,0x68392b][i])
    }
    card(0,9.519,.106,5.854,1.244,monogram)
    B(-span*.5+.091,5.021,-2.038,.137,10.241,4.195,cherokee)
    G(span*.5,0,-2.036,pi*.5,()=>{
       P(0,4.541,0,4.083,8.543,glass)
       B(0,9.487,-.122,4.119,1.666,.174,ink)
       B(0,4.499,-.063,.146,8.638,.138,ink)
       B(0,.201,-.053,4.09,.389,.113,ink)
    })
    k.night?.light(0,3.965,.35,0xffe6bf,1.417,'store')
 })
}
// General Motors Building looking west toward the cube. Positive x
// runs along the colonnade towards East 58th, positive z is outside.
function gmArcade(k,c,angle){
 const {box:B,plane:P,rod:R,group:G}=k
 const {near,paint,cylinder,glow,pavers}=c
 const onyx=0x29272a,brown=0x655046,steel=0x858c8b
 const width=30.144,depth=gmFace-68.094
 const cap=0xe2dfd9
 const cherokee=near?paint('Cherokee',512,512,(g,W,h)=>{
    const r=k.rng(7671998)
    g.fillStyle='#ddd9d1';g.fillRect(0,0,W,h)
    // Grey, hairline inclusions instead of the masonry coursing in
    // nearby buildings. The shafts have their own stone panel joints.
    for(let i=0;i<79;i++){
       const dx=r()-.53,x=r()*W,y=r()*h
       const b=g.createRadialGradient(x,y,0,x,y,23+r()*127)
       b.addColorStop(0,i%3?'#fff7ef21':'#77798016');b.addColorStop(1,'#dfddd700')
       g.fillStyle=b;g.fillRect(x-165,y-165,330,330)
       if(i%3)continue
       g.lineJoin='round'
       for(let j=0;j<5;j++){
          g.strokeStyle=j%2?'#fffef22a':'#60636515';g.lineWidth=j===4?1.259:r()*3.264
          g.beginPath();g.moveTo(x,y)
          let u=x,v=y
          for(let q=0;q<14;q++){
             u+=5.3+(r()-.5)*14.31
             v+=dx*14.337+(r()-.52)*9.732
             g.lineTo(u,v)
          }
          g.stroke()
       }
    }
    for(let j=0;j<5252;j++){
       g.fillStyle=j%2?'#fdfafa24':'#736d6a25'
       g.fillRect(r()*W,r()*h,.667+r()*1.321,.801+r())
    }
 },1.887,2.489,{roughness:.321}):cap
 const coffer=near?paint('GM soffit',256,256,(g,w,h)=>{
    g.fillStyle='#ece7df';g.fillRect(0,0,w,h)
    g.strokeStyle='#807971';g.lineWidth=1.84
    g.beginPath()
    for(let v of [[0,0],[84,0],[128,39],[172,0],[256,0],[256,96],[214,128],[256,160],[256,256],
                  [172,256],[128,217],[84,256],[0,256],[0,160],[42,128],[0,96]])g.lineTo(...v)
    g.closePath();g.stroke()
    g.beginPath()
    for(let v of [[128,39],[214,128],[128,217],[42,128]])g.lineTo(...v)
    g.closePath();g.stroke()
    g.fillStyle='#1b2429';g.beginPath();g.arc(128,128,6.2,0,tau);g.fill()
    g.fillStyle='#deceaa';g.beginPath();g.arc(128,128,3.92,0,tau);g.fill()
 },gmPitch,depth*.5,{emissive:0x574637,emissiveIntensity:.278}):cap
 B(0,.297,depth*.5,width,.718,depth,pavers)
 B(0,10.318,depth*.5,width,.121,depth,coffer)
 for(let s of [-1,1]){
    // Return each stair corner into the existing side stair. The heights
    // here and in gmWalk are the same treads measured from the street.
    const span=17.243+s*.1
    for(let j=0;j<4;j++){
       const h=.014+.1605*(4-j),side=15.072+j*.412,d=depth-j*.412
       B(s*(side+.206),h*.5,d*.5,.412,h,d,pavers)
       const w=span-side-.412
       B(s*(side+.412+w*.5),h*.5,d-.206,w,h,.412,pavers)
       if(near){
          B(s*(side+.404),h-.043,d*.5,.028,.053,d-.089,cap)
          B(s*(side+.449+w*.5),h-.043,d-.397,w-.078,.053,.037,cap)
       }
    }
 }
 for(let i=-5;i<=5;i++){
    const x=i*gmPitch
    if(!near){
       B(x,5.461,7.119,1.18,9.726,1.272,cap)
       continue
    }
    B(x,5.476,7.168,1.157,9.652,1.263,0x9b978e)
    for(let j=0;j<6;j++){
       const lo=.668+1.607*j
       B(x,lo+.804,7.169,1.197,1.593,1.302,cherokee)
    }
    B(x,.69,7.164,1.219,.057,1.328,0xb6afa0)
    B(x,10.287,7.177,1.322,.169,1.339,cherokee)
    if(i<5)for(let j of [1,3]){
       const u=x+gmPitch*.5,z=depth*j*.25
       cylinder(u,10.195,z,.083,.087,.087,onyx,7)
       cylinder(u,10.183,z,.061,.061,.017,glow,7)
    }
 }
 if(!near){
    B(0,5.38,.033,width,9.543,.099,0x525655)
    for(let i=-2;i<=2;i++)B(i*5.94,5.484,.132,1.107,9.516,.134,stone)
    return
 }
 const glass=reflective(k,c,0,angle)
 B(0,.308,-2.018,width,.688,4.039,pavers)
 B(0,10.161,-1.912,width,.158,4.21,cap)
 B(0,5.349,-4.101,width,9.727,.109,0xbfaf97)
 const atm=0x59493c
 for(let i=-5;i<=5;i++){
    const x=i*gmPitch
    B(x,5.402,-3.868,.38,9.53,.357,brown)
    B(x,5.369,-3.672,.073,9.159,.084,glow)
    B(x,5.461,-.193,.094,9.646,.136,steel)
    if(i===5)break
    const u=x+gmPitch*.5
    B(u,3.711,-.157,gmPitch-.057,.089,.083,steel)
    B(u,7.182,-.158,gmPitch-.057,.034,.086,steel)
    B(u,8.041,-3.912,gmPitch-.383,4.082,.197,cherokee)
    B(u,5.971,-3.79,gmPitch-.471,.104,.113,brass)
    if(!globalThis.CityShopDepth?.bay?.(k,u,3.225,-3.688,gmPitch-.376,5.124,
         {x:u,w:gmPitch-.376,h:5.124,seed:767+17*i,office:true,entrySide:0})){
       B(u,3.225,-3.74,gmPitch-.41,5.124,.046,atm)
    }
    B(u,9.966,-1.693,.061,.056,3.371,glow)
    const door=abs(u)<7.66
    P(u,door?6.938:5.414,-.046,gmPitch-.024,door?6.343:9.443,glass)
    if(door)P(u,2.121,-.068,gmPitch-.032,2.814,glass)
    if(i%2)B(u,4.637,-2.723,.838,1.837,.247,0xbca884)
 }
 for(let i of [-1,0,1]){
    const x=i*5.94
    B(x,.678,1.873,3.422,.036,2.54,0x493f3c)
    for(let j=-4;j<=4;j++)B(x+j*.341,.698,1.919,.012,.009,2.322,0x72665a)
    const Z=gmFace-74.487
    cylinder(x,3.612,Z,1.241,1.246,.094,onyx,20)
    cylinder(x,3.694,Z,1.291,1.291,.287,steel,24)
    cylinder(x,3.986,Z,1.297,1.302,.061,0xe4ded2,24)
    cylinder(x,.695,Z,.074,.076,2.961,brown,8)
    for(let q=0;q<4;q++){
       const theta=q*pi*.5+.164*i
       G(x,0,Z,theta,()=>{
          P(.552,2.146,0,1.089,2.793,glass)
          for(let y of [.794,1.721,3.48])B(.553,y,0,1.106,.054,.061,steel)
          B(1.113,2.132,0,.052,2.753,.065,steel)
       })
    }
    for(let s of [-1,1]){
       for(let q=0;q<6;q++){
          const a=(q-3)*pi/12,b=a+pi/12
          const u=x+s*1.197*cos(a),v=Z+1.197*sin(a)
          const U=x+s*1.197*cos(b),V=Z+1.197*sin(b)
          c.face([[u,.72,v],[U,.72,V],[U,3.625,V],[u,3.625,v]],glass)
          R(u,.721,v,u,3.631,v,.019,steel,5)
          R(u,.751,v,U,.751,V,.036,steel,5)
       }
    }
    for(let j of [-1,1])B(x+j*1.926,5.369,-.166,.169,9.529,.262,bronze)
 }
 k.phases(function flankWindows(){gmShops(k,c,glass,cherokee)})
}
function general(k,c,angle){
 const {near,far,paint,marble,card,cylinder}=c,{box,plane}=k
 const glass=far?0x334048:paint('gm',512,1024,(g,w,h)=>{
    const r=k.rng(1968)
    g.fillStyle='#1e282e';g.fillRect(0,0,w,h)
    for(let i=0;i<4;i++)for(let j=0;j<8;j++){
       let x=i*128,y=j*128
       const grad=g.createLinearGradient(x,y,x+116,y+98)
       grad.addColorStop(0,'#50626e');grad.addColorStop(.56,'#39464f');grad.addColorStop(1,'#3f505a')
       g.fillStyle=grad;g.fillRect(x+3,y+11,122,110)
       for(let a=0;a<4;a++){
          g.fillStyle=r()>.67?'#17202944':'#bfc6bc15';g.fillRect(x+2+a*31,y+11,30,110)
       }
       if(r()>.78){g.fillStyle='#d3ccab81';g.fillRect(x+6,y+14,116,r()*77)}
       if(r()>.79){g.fillStyle='#d7c7a095';g.fillRect(x+41,y+23,44,3)}
       g.fillStyle='#181f25';g.fillRect(x+62,y+10,4,114);g.fillRect(x,y+86,128,3)
       g.fillStyle='#847c6b';g.fillRect(x,y+4,128,2)
    }
 },12.06,33.01,{roughness:.28})
 const white=near?c.courses('GM marble bands',1,4,'#e3dfd7',.061,5,'#b3afa3'):0xe4dfd3
 function wall(x,z,yaw,span,n,outer=false){
    k.group(x,0,z,yaw,()=>{
       const w=span/n
       if(far){
          c.face([[-span/2,0,.01],[span/2,0,.01],[span/2,211.3,.01],[-span/2,211.3,.01]],0x989fa1)
          for(let i=0;i<n;i++)plane((i+.5)*w-span/2,103,.033,w*.46,205.8,white)
          return
       }
       // The marble western colonnade supports the tower above head
       // height. Do not carry the vertical glass wall through that passage.
       const front=outer&&yaw<0
       const along=!outer&&x<94&&span===27.46
       const retreat=along?7.344:0,center=retreat*.5*cos(yaw)
       plane(0,109.87,.025,span,198.04,glass)
       if(!front)plane(center,5.34,.061,span-retreat,10.59,glass)
       for(let i=0;i<=n;i++){
          const u=(i-n/2)*w,high=front||along&&x+u*cos(yaw)<75.53
          const lift=high?10.326:0
          if(!near)plane(u,105.18+.5*lift,.616,i===0||i===n?.853:1.31,210.36-lift,white)
          else box(u,105.18+.5*lift,.31,i===0||i===n?.853:1.31,210.36-lift,.91,white)
          if(near){
             box(u,104.91+.5*lift,.811,.423,209.81-lift,.181,cream)
             if(!high)for(let t of [-1,1])box(u+t*.492,5.474,.642,.145,10.89,.297,clay)
          }
       }
       box(0,11.05,.449,span,1.25,.968,stone)
       box(0,209.25,.481,span,2.29,.972,stone)
       if(near){
          if(!front)for(let y of [2.38,6.91,10.09])box(center,y,.249,span-retreat,.124,.327,bronze)
          for(let y of [105.46,109.61,205.39])box(0,y,.249,span,.34,.327,bronze)
          if(outer&&!front)for(let i=-1;i<=1;i++){
             const x=i*5.94
             cylinder(x,.06,.925,1.319,1.319,3.57,0x344249,16)
             cylinder(x,3.56,.925,1.37,1.37,.312,brass,16)
             for(let j=0;j<10;j++)box(x+sin(j*tau/10)*1.32,1.841,.925+cos(j*tau/10)*1.32,.064,3.58,.084,brass)
          }
          if(outer&&!front){
             box(0,4.036,1.339,16.71,.119,2.747,stone)
             box(0,3.956,2.651,16.82,.123,.147,brass)
             for(let j=-4;j<=4;j++)box(j*1.813,3.938,1.376,1.362,.089,.328,c.glow)
          }
       }
    })
 }
 // The tall slab is offset westward on its full-block two-story plinth.
 const x=113.95,z=-15.55
 const base=far?0:10.321
 box(x,105.12+base*.5,z,91.47,210.24-base,30.12,ink)
 box(x,105.13,z,36.59,210.26,36.16,ink)
 const salon=near?4.163:0
 box(121.85+salon*.5,5.18,z,92.61-salon,10.36,60.77,glass)
 box(121.85,10.36,z,92.86,.53,60.91,stone)
 for(let s of [-1,1]){
    wall(x+s*45.75,z,s*pi/2,30.13,10,true)
    wall(x,z+s*18.09,s>0?0:pi,36.59,12)
    for(let t of [-1,1]){
       wall(x+t*32.02,z+s*15.08,s>0?0:pi,27.46,9)
       wall(x+t*18.31,z+s*16.55,t*pi/2,3.05,1)
    }
 }
 box(x,212.47,z,83.54,5.03,25.28,0x8e9190)
 box(x,214.78,z,83.69,.643,25.67,stone)
 if(far)return
 for(let s of [-1,1]){
    box(x,210.74,z+s*14.96,91.71,1.16,.44,cream)
    box(x+s*45.75,210.74,z,.42,1.16,30.41,cream)
    box(121.86,6.05,z+30.461*s,92.57,.244,.216,stone)
    if(near)for(let j=0;j<30;j++)box(76.65+j*3.079,5.17,z+30.404*s,.183,10.28,.204,stone)
    if(near&&s>0)for(let j=0;j<20;j++)box(121.86+46.367*s,5.17,z-29.191+j*3.072,.157,10.28,.271,stone)
 }
 k.group(gmFace,0,gmZ,-pi*.5,()=>k.phases(function marbleArcade(){gmArcade(k,c,angle)}))
 if(near)k.phases(function gmMechanical(){
   for(let s of [-1,1]){
      for(let j=0;j<5;j++)box(122.04,10.629,z+s*(20.44+j*1.985),91.06,.064,.057,shade)
      for(let j=0;j<14;j++)box(78.2+6.71*j,10.638,z+s*24.218,.052,.082,11.52,shade)
      box(121.83,10.961,z+s*30.31,91.637,.68,.251,clay)
   }
   box(136.7,215.31,z,23.28,.42,17.21,shade)
   for(let j=-1;j<=1;j++)for(let t of [-1,1]){
      const X=136.62+j*7.27,Z=z+t*4.09
      cylinder(X,215.6,Z,3.33,3.17,.697,stone,16)
      cylinder(X,216.291,Z,2.94,2.94,.117,iron,16)
      for(let q=0;q<4;q++)box(X,216.395,Z,5.95,.068,.071,shade,q*pi/4)
   }
   for(let j=0;j<8;j++)box(82+j*4.68,215.83,z,3.85,1.82,11.07,j%2?cream:shade)
 })
}

function reflective(k,c,mode,angle){
 // Small analytic urban reflection in the enclosure and the steel skylenses.
 const m=c.mat('mirror'+mode,()=>new k.T.ShaderMaterial({
   side:k.T.DoubleSide,transparent:mode===0,depthWrite:mode!==0,
   uniforms:{time:k.time||{value:0},yaw:{value:angle}},
   vertexShader:`
   #include <common>
   #include <logdepthbuf_pars_vertex>
   varying vec3 vN,vP;
   void main(){
     vP=(modelMatrix*vec4(position,1.)).xyz;
     vN=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
     #include <logdepthbuf_vertex>
   }`,
   fragmentShader:`
   #include <common>
   #include <logdepthbuf_pars_fragment>
   varying vec3 vN,vP;
   uniform float yaw;
   uniform float time;
   void main(){
     #include <logdepthbuf_fragment>
     vec3 view=normalize(vP-cameraPosition);
     vec3 n=normalize(vN);
     if(dot(view,n)>0.)n=-n;
     ${mode===2?'n=normalize(n+.041*vec3(sin(vP.z*13.+time*3.)+sin(vP.x*7.-time),0.,cos(vP.x*11.+time*2.)+sin(vP.z*5.-time*2.2)));':''}
     vec3 r=reflect(view,n);
     float f=1.-abs(dot(view,n));
     float a=atan(r.x,r.z)-yaw;
     float b=floor(a*4.8);
     float height=.11+fract(245.73*sin(b*25.3))*.68;
     vec3 sky=mix(vec3(.83,.882,.94),vec3(.133,.31,.57),clamp(r.y*1.1,0.,1.));
     vec2 grid=vec2(a*36.,16.*r.y);
     vec2 aa=max(fwidth(grid),vec2(.021));
     vec2 tint=smoothstep(.1-aa,.1+aa,abs(fract(grid)-.5));
     float pane=mix(tint.x*tint.y,.64,smoothstep(.16,.58,max(aa.x,aa.y)));
     vec3 building=mix(vec3(.56,.512,.44),vec3(.084,.12,.145),pane);
     vec3 refl=mix(building,sky,step(height,r.y));
     if(r.y<-.059)refl=mix(vec3(.079,.095,.095),vec3(.49,.474,.423),smoothstep(.06,.51,-r.y));
     #ifdef CITY_LOCAL_GLASS
       // A shallow bend in the laminated glass reflects the masonry and
       // the trees across the avenue while keeping the portal transparent.
       if(f<.952&&r.y>-.519){
          vec2 tangent=vec2(n.z,-n.x);
          vec2 slope=vec2(dot(tangent,r.xz),r.y)/max(.098,dot(n,r));
          slope.x+=.0035*sin(dot(tangent,vP.xz)*2.184)*sin(vP.y*.761);
          refl=mirrorVista(vP,n,slope,refl,sky,.86);
       }
     #endif
     ${mode===0?'gl_FragColor=vec4(mix(vec3(.174,.446,.449),refl,.911),.139+.479*pow(f,3.16));':mode===1?'gl_FragColor=vec4(refl*vec3(.887,.896,.931)+.019,1.);':'gl_FragColor=vec4(mix(vec3(.068,.124,.117),mix(sky*.48,refl,.27),.18+.5*f*f)+.016*sin(55.*r.y+time*1.7),1.);'}
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 }))
 if(mode===0){m.userData.noShadow=true;m.forceSinglePass=true}
 if(mode!==2&&!m.userData.frameGlass){
    m.onBeforeCompile=s=>window.CityLocalGlass?.(k,s,true)
    m.userData.frameGlass=true
 }
 return m
}
function apple(k,c,bldg){
 const angle=bldg.ry
 if(c.far)return
 const {T,near,paint,mat,face,card,cylinder,lathe,disk,pavers,glow}=c
 const {box,rod}=k
 const Y=.656
 const pane=reflective(k,c,0,angle),steel=reflective(k,c,1,angle)
 const edge=0x577b77,light=0xb7cbc4
 const open=near&&window.AppleFifth&&window.PlazaLobby?.kit
 const sides=!!window.AppleFifth?.sideAccess
 function slab(x,y,w,h,d){
    if(!open)return box(x,y,cubeZ,w,h,d,pavers)
    const r=4.398
    for(const s of [-1,1]){
       const t=w*.5-r+s*(x-cubeX)
       if(sides&&s>0){
          // Preserve a strip of material through the paired returns.
          const a=6.029,b=13.934,i=23.886,j=27.891,L=r+t
          box(cubeX+(r+a)*.5,y,cubeZ,a-r,h,d,pavers)
          box(cubeX+(L+b)*.5,y,cubeZ,L-b,h,d,pavers)
          box(cubeX+(a+b)*.5,y,cubeZ,b-a,h,i*2,pavers)
          for(let q of [-1,1])box(cubeX+(a+b)*.5,y,cubeZ+q*(j*.5+d*.25),b-a,h,d*.5-j,pavers)
       }else box(cubeX+s*(r+t*.5),y,cubeZ,t,h,d,pavers)
       box(cubeX,y,cubeZ+s*(d*.25+r*.5),r*2,h,d*.5-r,pavers)
    }
 }
 slab(53.843,.306,28.517,.634,56.694)
 for(const [s,d] of [[-1,northLanding],[1,southLanding]])
    box(53.84,-.107,cubeZ+s*(stairEnd+d/2),28.51,.26,d,pavers)
 for(let i=0;i<4;i++){
    const y=.04+(i+1)*.154
    box(38.17+(i+.5)*.354,y*.5,cubeZ,.354,y,56.681,pavers)
    if(near)box(38.17+i*.354,y-.032,cubeZ,.063,.081,56.68,stone)
    for(let s of [-1,1])box(53.84,y/2,cubeZ+s*(stairEnd-(i+.5)*.354),28.51,y,.354,pavers)
 }
 slab(53.84,.64,28.508,.032,56.7)
 // Three large glass leaves span each side of the nine metre cube.
 k.group(cubeX,Y,cubeZ,-pi/2,()=>{
    const r=4.5,h=9
    for(let j=0;j<4;j++)k.group(0,0,0,j*pi*.5,()=>{
       for(let i of [-1,0,1]){
          if(open&&!j&&!i)card(0,6.27,r,2.998,5.46,pane)
          else card(3*i,4.5,r,2.998,h,pane)
          box(i*3-1.5,4.51,r,.023,9,.043,edge)
          if(near){
             box(i*3-1.48,4.51,r-.26,.043,9,.519,pane)
             for(let z of [r-.041,r-.52])box(i*3-1.482,4.51,z,.031,9,.048,light)
             for(let y of [.334,3.099,5.654,8.691]){
                box(i*3-1.479,y,r-.119,.087,.112,.178,steel)
                rod(i*3-1.479,y,r-.041,i*3-1.479,y,r+.027,.024,iron,6)
             }
          }
       }
       box(0,h,r,9.04,.061,.083,light)
       const xs=open&&!j?[-3,3]:[0]
       for(let x of xs){
          box(x,.051,r,x?3.07:9.07,.095,.125,edge)
          box(x,.117,r,x?3.07:9.07,.029,.148,light)
       }
    })
    box(0,8.97,0,8.98,.048,8.98,pane)
    for(let t of [-1,1]){
       box(1.5*t,8.68,0,.064,.526,8.98,pane)
       box(1.5*t,8.38,0,.033,.042,8.97,light)
       box(0,8.918,1.5*t,8.928,.044,.051,light)
    }
    if(!open)disk(0,.037,0,3.536,ink,40)
    if(near&&!open){
    // Fallback if only the exterior module is available.
    for(let i=0;i<30;i++){
       const a=i*tau/30,b=a+.194,r=3.415*.991**i,h=.225-i*.0059
       const at=(t,R,y)=>[R*sin(t),y,R*cos(t)]
       face([at(a,r,h),at(b,r,h),at(b,1.535,h),at(a,1.535,h)],i>24?0x3d3934:i>17?0x786850:i>8?0xa18d70:0xc9bb9e)
       face([at(a,r,h+.004),at(a+.011,r,h+.004),at(a+.011,1.616,h+.004),at(a,1.616,h+.004)],i<16?light:shade)
       if(i<25)rod(...at(a,r-.13,h+.927-.027*i),...at(b,r-.18,h+.895-.027*i),.033,steel,4)
    }
    cylinder(0,.038,0,1.49,1.49,3.268,pane,28)
    cylinder(0,3.296,0,1.539,1.539,.134,steel,32)
    cylinder(0,3.423,0,1.452,1.452,.067,light,32)
    for(let i=0;i<24;i++){
       const a=i*tau/24
       box(1.51*sin(a),1.68,1.51*cos(a),.056,3.27,.076,i%2?light:iron,a)
       if(i>3&&i<21){
          const R=3.408,b=a+tau/24
          face([[R*sin(a),.098,R*cos(a)],[R*sin(b),.098,R*cos(b)],[R*sin(b),1.238,R*cos(b)],[R*sin(a),1.238,R*cos(a)]],pane)
          rod(R*sin(a),1.238,R*cos(a),R*sin(b),1.238,R*cos(b),.053,light,5)
          if(i%2===0)rod(R*sin(a),.094,R*cos(a),R*sin(a),1.24,R*cos(a),.039,steel,4)
       }
    }
    for(let x of [-3.12,-1.55,0,1.55,3.12]){
       box(x,1.76,4.566,.051,3.533,.073,light)
       if(abs(x)===1.55)for(let t of [-1,1])box(x+t*.224,1.55,4.704,.063,1.585,.054,steel)
    }
    box(0,3.54,4.55,6.316,.133,.144,steel)
    }
    if(open){
       for(const s of [-1,1]){
          box(s*1.535,1.77,4.526,.048,3.555,.069,steel)
          box(s*1.461,1.746,3.788,.033,3.48,1.374,pane)
          for(const x of [1.438,1.49])box(s*x,1.355,3.173,.029,1.132,.041,steel)
          for(const y of [.054,3.465])box(s*1.456,y,3.756,.063,.069,1.451,light)
       }
       box(0,3.54,4.535,3.123,.101,.084,steel)
       box(0,3.633,4.525,3.264,.031,.093,edge)
       for(let s of [-1,1]){
          const u=s*1.535
          for(let y of [.277,1.759,3.109]){
             box(u,y,4.529,.101,.122,.067,steel)
             box(u,y,4.582,.068,.074,.043,0x22292b)
          }
          for(let q=-2;q<=2;q++){
             rod(s*1.427,1.428,3.81+.122*q,s*1.495,1.428,3.81+.122*q,.018,light,5)
          }
          box(s*2.232,1.291,4.529,.447,.036,.029,steel)
          for(let t=0;t<6;t++)box(s*(1.96+.095*t),1.399,4.522,.064,.018,.011,light)
       }
    }
    // A double-faced sign in the centre of the volume. It is thick
    // enough to read as a suspended fixture from the side entrances.
    const badge=mat('fruit',()=>{
       const m=new T.MeshStandardMaterial({color:0xe5f4f3,emissive:0xfffdf4,emissiveIntensity:1.036,roughness:.267})
       m.name='Fifth Avenue • illuminated wayfinding'
       m.userData.noShadow=true
       return m
    })
    const emblem=c.cache.cubeFixture??=(()=>{
       const a=new T.Shape(),b=new T.Shape()
       a.moveTo(119,180);a.bezierCurveTo(73,210,23,173,36,111)
       a.bezierCurveTo(44,70,74,22,97,34)
       a.quadraticCurveTo(120,46,146,36)
       a.bezierCurveTo(172,21,201,65,208,88)
       a.bezierCurveTo(172,105,167,147,200,167)
       a.bezierCurveTo(178,200,146,189,119,180);a.closePath()
       b.moveTo(125,191);b.bezierCurveTo(125,213,142,235,169,237)
       b.bezierCurveTo(170,214,151,193,125,191);b.closePath()
       return new T.ExtrudeGeometry([a,b],{curveSegments:8,depth:9,steps:1,bevelSegments:1,
         bevelThickness:1.009,bevelSize:.954}).translate(-121,-129,-4.5).scale(.01217,.01217,.01217)
    })()
    k.add(emblem,badge,new T.Matrix4().makeTranslation(0,6.018,.157))
    if(near){
       for(let x of [-.487,.545]){
          rod(x,6.418,.154,x,8.911,.154,.007,shade,4)
          rod(x,8.741,.154,x,8.954,.154,.031,steel,6)
       }
       k.night?.light(0,5.838,.417,0xedfbff,1.54,'store')
    }
 })
 // The 15 x 7 lighting grid turns into a 5 x 5 square of clear
 // structure at the cube. Eighteen of the rooflights double as seats.
 for(let i=-3;i<=3;i++)k.phases(function roofLights(){
    for(let j=-7;j<=7;j++){
       if(abs(i)<=2&&abs(j)<=2)continue
       const x=cubeX+skyPitch*i,z=cubeZ+skyPitch*j
       const lens=abs(i)<=1&&abs(j)>=4&&abs(j)<=6
       if(lens){
          if(near){
             lathe(x,Y,z,[[1.18,0],[1.228,.246],[1.097,.548],[.838,.698],[.562,.666],[.454,.537]],steel,24)
             disk(x,Y+.548,z,.501,ink,18)
             disk(x,Y+.556,z,.316,0x88a7ab,14)
          }else disk(x,Y+.08,z,1.08,steel,10)
       }else{
          if(near){
             disk(x,Y+.009,z,.513,steel,24)
             disk(x,Y+.014,z,.478,shade,24)
          }
          disk(x,Y+.021,z,.449,glow,near?24:9)
       }
    }
 })
 for(let s of [-1,1]){
    const z=cubeZ+s*24.31
    k.phases(function planter(){
       const wide=sides?17.13:21.4,mid=41.374+wide*.5
       box(mid,Y+.193,z,wide,.461,4.84,stone)
       box(mid,Y+.41,z,wide-.22,.082,4.448,0x3b4732)
       if(sides){
          box(59.237,Y+.187,z-.885*s,1.782,.428,.554,stone)
          for(let i=0;i<4;i++){
             const X=68.094+(i+.5)*.412,y=.014+.1605*(4-i)
             box(X,y*.5,cubeZ+s*22.784,.412,y,11.082,pavers)
             if(near)box(X+.168,y-.039,cubeZ+s*22.784,.064,.089,11.078,stone)
          }
       }
       box(52.074,Y+.47,z-2.75*s,21.23,.131,1.572,reflective(k,c,2,angle))
       box(52.074,Y+.233,z-3.49*s,21.53,.582,.284,stone)
       if(near){
          for(let j=-5;j<=5;j++){
             box(52.074+j*1.926,Y+.62,z-2.25*s,.083,.172,.083,light)
             box(52.074+j*1.926,Y+.291,z-3.619*s,.038,.527,.063,clay)
          }
          for(let j=0;j<6;j++){
             const x=40.218+j*4.366
             cylinder(x,Y,z-4.741*s,.12,.109,.809,steel,10)
             cylinder(x,Y+.793,z-4.741*s,.123,.128,.09,light,10)
          }
       }
    })
    for(let i=0;i<7;i++)k.phases(function treePair(){
       for(let t of [-1,1])plant(k,c,sides?42.622+i*2.427:43.09+i*3.011,z+1.146*t,Y+.44,5.1+c.rand()*.878,sides?3.024:3.47)
    })
 }
 if(open)k.phases(function store(){k.group(cubeX,0,cubeZ,0,()=>window.AppleFifth.build(k,bldg,c,skyPitch))})
}

// The north and south planters use the same 8,745 leaf chips. Keep the
// seeded sequence and finish the sheet before a tree can reference it.
function leafSheet(k,phase,texture,raster){
 const map=texture(256,256,g=>{
    const random=k.rng(1904)
    for(let first=0;first<265;first+=20)phase(function leaves(){
     for(let j=first;j<min(265,first+20);j++){
       const a=random()*tau,d=107*Math.sqrt(random()),X=128+d*sin(a),Z=128+d*cos(a)
       const v=.28+random()*.33+.34*(1-Z/256)
       for(let i=0;i<33;i++){
          const t=random()*tau,r=16*random(),b=v*(.84+.33*random())
          g.fillStyle='rgb('+floor(122*b)+','+floor(153*b)+','+floor(64*b)+')'
          g.fillRect(X+r*sin(t),Z+r*cos(t),1+5*random(),1.7+3.38*random())
       }
     }
     raster(g)
    })
 })
 map.wrapS=map.wrapT=k.T.RepeatWrapping
 return map
}
function plant(k,c,x,z,y,h,w){
 const {T,near}=c
 const canopy=c.mat('foliage',()=>new T.MeshBasicMaterial({map:k.shared.plazaLeaves,alphaTest:.44,side:T.DoubleSide,vertexColors:true}))
 const count=near?11:3
 for(let i=0;i<count;i++){
    const a=i*2.4+x,b=(i+.5)/count,r=near?w*.246*sin(pi*b):0
    const G=new T.PlaneGeometry(near?w*.779:w,near?h*.549:h*.771)
    const gain=.65+.28*b+.15*sin(a)
    G.setAttribute('color',new T.Float32BufferAttribute([gain,gain,gain,gain,gain,gain,gain*.45,gain*.45,gain*.45,gain*.45,gain*.45,gain*.45],3))
    G.rotateX(near?-.18-.57*b:i===1?-pi/2:0)
    G.rotateY(a+1.3)
    G.translate(x+r*sin(a),y+h*(near?.424+.47*b:.6),z+r*cos(a))
    k.add(G,canopy)
    if(i<2&&near)k.rod(x,y+h*.212,z,x+.31*w*sin(a),y+h*.51,z+.31*w*cos(a),.065,0x554637,4)
 }
 k.rod(x,y,z,x,y+h*.54,z,.028*h,0x554232,near?7:4)
}

function pulitzer(k,c,angle){
 // The standalone Plaza build still supplies the coarse fallback.
 if(window.Landmarks?.pulitzer||c.far)return
 const {T,near,paint,card,cylinder,lathe,disk,marble,pavers,face,curb}=c,{box,rod,plane}=k
 const water=reflective(k,c,2,angle),granite=0xa59c8e,lip=0xcfc7b7
 box(-6.18,.048,-16.73,45.03,.098,62.26,pavers)
 for(let s of [-1,1]){
    box(FX+s*15.184,.227,-15.41,1.68,.273,19.55,stone)
    box(FX+s*15.184,.395,-15.41,1.418,.262,19.34,0x445632)
    box(FX+s*10.83,.235,-37.04,6.91,.311,12.48,clay)
    box(FX+s*10.83,.414,-37.04,6.394,.139,11.98,0x506238)
    if(near){
       for(let t of [-1,1])box(FX+s*10.83+t*3.42,.482,-37.04,.161,.266,12.56,stone)
       for(let j=0;j<6;j++)box(FX+s*10.83,.574,-42.11+j*2.028,6.193,.228,1.91,j%2?0x476335:0x456135)
       for(let i=0;i<3;i++){
          const X=FX+18.73*s,Z=-24.68+i*6.33
          box(X,.602,Z,.642,.145,3.94,0x58442e)
          box(X+s*.272,.85,Z,.086,.452,3.96,0x644e37,0,0,-s*.12)
          for(let t of [-1,1])box(X,.371,Z+1.652*t,.488,.548,.118,iron)
       }
    }
    for(let j=0;j<3;j++)plant(k,c,FX+s*(13.05+j*.67),-2.61+5.14*j,.097,9.41+1.61*c.rand(),7.52)
    plant(k,c,FX+s*6.95,8.5,.097,9.68,8.67)
    for(let j=0;j<4;j++)if(near)box(FX+s*20.76,.408,-41.83+j*13.862,.41,.684,.41,0x5b5954)
 }
 // The flat northern cascade fronts a successively narrower set of curved ledges.
 k.group(FX,.097,FZ,0,()=>{
    const outlines=[]
    for(let j=0;j<3;j++){
       const w=10.97-.41*j,back=9.78-j*.61,north=-15.81+j*4.41,top=.45+j*.385
       const edge=[[-w,back],[-w,north],[-6.94,north]]
       for(let i=0;i<=14;i++){
          const a=-pi*.264+i*pi*.528/14
          edge.push([8.551*sin(a),north+5.432-8.291*cos(a)])
       }
       edge.push([6.94,north],[w,north],[w,back],[-w,back])
       const y=.035+j*.381
       curb(edge,y,.359,.457,granite)
       curb(edge,top-.039,.431,.127,lip)
       for(let i=0;i<edge.length-1;i++){
          const [x,z]=edge[i],[X,Z]=edge[i+1]
          face([[0,top-.015,0],[X,top-.015,Z],[x,top-.015,z]],water)
       }
       outlines.push(edge)
       if(near)for(let t of [-1,1]){
          const x=t*(j===0?5.2:4.81),z=north-1.16
          box(x,top,z,.624,.247,.382,shade)
          cylinder(x,top+.079,z,.301,.247,.236,granite,8)
          rod(x,top+.212,z,x,top+.072,z-.568,.163,lip,6)
       }
    }
    const core=[[6.31,1.136],[6.38,1.314],[6.18,1.448],[5.88,1.472],[5.81,2.156],[5.954,2.234],[5.915,2.32],[4.75,2.32],[4.72,2.512],[4.59,3.142],[4.739,3.19],[4.728,3.321],[3.86,3.387],[3.77,4.19],[3.857,4.203],[3.846,4.352],[.02,4.365]]
    lathe(0,0,0,core.map(([a,b])=>[a,b*.832]),granite,near?32:16)
    for(let [r,y] of [[6.07,1.211],[5.82,1.908],[4.65,2.714],[3.78,3.582]])disk(0,y,0,r,water,near?32:16)
    lathe(0,0,0,[[1.25,3.533],[1.19,3.73],[.774,3.86],[.747,4.08],[.443,4.185],[.442,4.921],[.556,5.256],[.901,5.341],[1.531,5.554],[1.954,5.971],[2.087,6.22],[2.047,6.34],[1.876,6.342],[1.784,6.17],[.43,6.184],[.35,6.63],[0,6.68]],lip,near?32:12)
    disk(0,6.31,0,1.986,water,near?32:16)
    if(near){
       for(let i=0;i<16;i++){
          const a=i*tau/16
          k.group(0,0,0,a,()=>{
             for(let [R,y] of [[5.85,1.51],[4.62,2.314],[3.79,3.099]]){
                box(0,y,R,.161,.711,.189,clay)
                box(0,y+.32,R,.241,.136,.29,lip)
             }
             rod(.086,5.358,.912,.086,6.16,2.006,.057,stone,5)
          })
       }
       const spray=c.mat('spray',()=>new T.ShaderMaterial({
          transparent:true,depthWrite:false,side:T.DoubleSide,
          uniforms:{time:k.time||{value:0}},
          vertexShader:`
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec2 tc;
          void main(){
             tc=uv;
             gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
             #include <logdepthbuf_vertex>
          }`,
          fragmentShader:`
          #include <logdepthbuf_pars_fragment>
          uniform float time;
          varying vec2 tc;
          void main(){
             #include <logdepthbuf_fragment>
             float n=fract(sin(floor(tc.x*390.)*51.1)*29831.054);
             float q=sin(tc.y*41.-time*(8.+n*13.)+tc.x*376.);
             gl_FragColor=vec4(.71,.84,.9,(.11+.24*n+.08*q)*smoothstep(.11,.47,n));
             #include <tonemapping_fragment>
             #include <colorspace_fragment>
          }`
       }))
       spray.userData.noShadow=true;spray.forceSinglePass=true
       const at=(a,r,y)=>[r*sin(a),y,r*cos(a)]
       for(let i=0;i<48;i++){
          const a=i*tau/48,b=a+tau/48
          const path=[[2.03,6.31],[2.198,6.17],[2.334,5.641],[2.595,3.599]]
          for(let j=0;j<3;j++){
             const p=path[j],q=path[j+1]
             face([at(a,...p),at(b,...p),at(b,...q),at(a,...q)],spray,[[i/48,j*.33],[(i+1)/48,j*.33],[(i+1)/48,(j+1)*.33],[i/48,(j+1)*.33]])
          }
       }
       for(let i=0;i<16;i++)for(let [R,Y] of [[5.88,1.91],[4.69,2.75],[3.83,3.591]]){
          let a=i*tau/16
          rod(...at(a,R,Y),...at(a,R+.183,Y-.706),.042,0xaac2c3,4)
       }
       for(let j=0;j<3;j++)for(let t of [-1,1]){
          const x=t*(j===0?5.2:4.81),z=-17.54+j*4.41,y=.514+j*.385
          for(let i=0;i<7;i++){
             const edge=(q,w)=>[x+w*.099,y-.494*q*q,z-.317*q]
             const a=i/7,b=(i+1)/7
             face([edge(a,-1),edge(a,1),edge(b,1),edge(b,-1)],spray,[[0,a],[.3,a],[.3,b],[0,b]])
          }
          if(j)k.add(new T.RingGeometry(.148,.209,13).rotateX(-pi/2).translate(x,y-.46,z-.31),0xb8cace)
       }
    }
    // Small patinated figure with a supporting leg, turned head and harvest basket.
    const patina=0x394c44
    lathe(0,6.64,0,[[.37,0],[.332,.107],[.31,.183],[.298,.211],[0,.216]],patina,10)
    const form=(x,y,z,w,h,d,rot=0)=>k.add(new T.SphereGeometry(1,near?9:5,near?6:3).scale(w,h,d).rotateZ(rot).translate(x,6.823+y,z),patina)
    form(.061,1.34,0,.281,.431,.198,-.137)
    form(.037,1.055,0,.278,.229,.214)
    form(.132,1.69,.046,.243,.182,.192)
    form(.11,1.911,.038,.083,.145,.081)
    form(.083,2.075,-.029,.133,.189,.151,-.121)
    form(.162,2.164,.047,.144,.132,.136)
    form(.147,.626,.05,.151,.579,.128,-.029)
    form(-.157,.796,-.102,.148,.334,.167,-.31)
    form(-.175,.312,-.088,.092,.306,.088,.211)
    for(let s of [-1,1]){
       form(.131*s,.035,-.036,.093,.069,.176)
       const hand=.143+s*.209
       rod(.089+s*.24,8.56,.043,.207+s*.32,8.291,-.071,.093,patina,7)
       rod(.207+s*.32,8.291,-.071,hand,8.259,-.283,.071,patina,7)
       form(hand,1.42,-.287,.102,.073,.072)
    }
    lathe(.162,8.102,-.327,[[.167,0],[.36,.25],[.37,.282],[.315,.32],[0,.326]],patina,12)
    if(near)for(let j=0;j<6;j++)form(.15+.171*cos(j),1.62,-.366+.122*sin(j),.088,.092,.081)
 })
}
})()


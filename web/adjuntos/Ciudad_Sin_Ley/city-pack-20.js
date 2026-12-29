// districts/chelseaMarket.js
;// Manhattan biscuit factory and the old market district. Coordinates in the
// shared High Line station frame, before its southward anchor shift.
;(()=>{
'use strict'
const {PI:pi,sin,cos,atan2,max,min,abs,hypot,floor,ceil}=Math,H=pi/2,S=[-1,1]
const bins=[1012541,1090217,1012535,1012237,1012238,1012214,1012215,1012193,1012194,1012195,1084973,1012196,1080263,1012197,1012198,1012183,1012157,1080258,1080257,1011691,1087054,1080222].map(String)
const Ox=395,Oz=1464,X=439.35,Z=1251.46
// Floor tile termination and full-depth granite sill under the 9th Ave
// canopy. The lot falls away before the surveyed sidewalk begins.
const tiledEdge=X-36.851+74.393/2,sillDepth=1.58
const iron=0x323233,black=0x201e20,stone=0xaaa298,cream=0xe6d9b9,bronze=0x996646,wood=0x765039,patina=0x648281,
      amber=0xe8b773,red=0xb53125,brick=0x914735,brown=0x684035,soot=0x484848,ivory=0xeadfca
const arches=[12.54,31.4,51.26]
// Looking west from Ninth Avenue, x runs right toward W 16th and d runs
// into the market. The last bay fits between two viaduct columns.
const end=X-195.75,exit=-5.38,fountain=[-1.64,113.31]
const rooms=[
 [72.477,92.5,0,3.57],[92.5,102.7,-.82,4.96],[102.7,121.6,.21,6.39],
 [121.6,151.8,.65,3.68],[151.8,175.6,-.67,6.35],[175.6,191.6,-3.4,4.28],
 [191.6,214.3,exit,3.66],[214.3,end,exit,3.59]
]
const hallFloor=.108
// Each row runs from east to west, W 15th side followed by W 16th.
const tenants=[
 [[[79.45,0],[86.21,1],[92.5,2]],[[83.9,8],[92.5,6]]],
 [[[102.7,3]],[[102.7,7]]],
 [[[111.2,4],[121.6,5]],[[112.94,9],[121.6,10]]],
 [[[131.8,14],[140.41,15],[151.8,16]],[[130.43,11],[140.12,12],[151.8,13]]],
 [[[164.1,18],[175.6,19]],[[175.6,17]]],
 [[[191.6,20]],[[183.1,21],[191.6,22]]],
 [[[202.32,23],[214.3,24]],[[203.5,25],[214.3,26]]],
 [[[end-1.63,27]],[[end-1.63,27]]]
]
// Name, small type, enamel ground, painted letters and inventory family
// (hot kitchen, drinks, bakery, seafood, books, clothing, home, ice cream).
const counters=[
 ["Amy’s Bread","BAKERY   •   NEW YORK 1992",0x25587b,0xfff8df,2],
 ["CORKBUZZ","WINE STUDIO",0x392329,0xf7debb,1],
 ["MŌKBAR","KOREAN   •   RAMEN",0x262324,0xf8e6bd,0],
 ["LOS TACOS No. 1","TAQUERÍA    /    HECHO A MANO",0xf2e8c6,0xa82c18,0],
 ["PULLEY","COLLECTIVE   •   COFFEE",0x28332e,0xfcd99a,1],
 ["LOS MARISCOS","CEVICHE   •   TOSTADAS",0x145663,0xffeece,3],
 ["Chote Miya","INDIAN   STREET   FOOD",0xb7451f,0xffdf9f,0],
 ["Creamline","ALL  AMERICAN   •   DAIRY",0xddeae4,0x265d73,7],
 ["PRIVÉ","SAMPLE  SALE",0x17151a,0xf2ede4,5],
 ["La Devozione","PASTA   •   GRAGNANO",0x12363e,0xd9b773,0],
 ["CULL & PISTOL","OYSTER BAR",0xf2ede4,0x24363c,3],
 ["THE LOBSTER PLACE","SEAFOOD  MARKET  •  EST. 1974",0x182633,0xfffcf0,3],
 ["AYADA","THAI   •   NEW YORK",0x604023,0xffdf99,0],
 ["FRIEDMANS","LUNCH    /    DINNER",0x2c302e,0xedd3a6,0],
 ["Takumi Taco","JAPANESE   +   MEXICAN",0xf1e5ce,0x2c343d,0],
 ["T I N G S","KITCHEN",0x994633,0xfef0d4,0],
 ["MIZNON","MEDITERRANEAN   STREET   FOOD",0xcab47c,0x1c4231,0],
 ["PEARL RIVER MART","NEW YORK CITY   •   1971",0xce382b,0xffefe0,6],
 ["ARTECHOUSE","DIGITAL ART   •   NYC",0x262332,0xdcddff,6],
 ["Fat Witch","BROWNIES  •  BAKERY",0x312324,0xfff6de,2],
 ["Sarabeth’s","BAKERY   •   PRESERVES",0x274747,0xfff3dc,2],
 ["MARRAKESH","IMPORTS   •   HANDMADE",0xb0532b,0xffeaad,6],
 ["Eat Offbeat","FOOD   •   STORIES",0xe3ac47,0x242527,0],
 ["MAKI A MANO","SUSHI   •   HAND ROLLS",0x262422,0xffeee5,3],
 ["Chelsea Market Baskets","GIFTS   •   SPECIALTY FOOD",0x4d5633,0xfff3c6,6],
 ["POSMAN BOOKS","BOOKS   •   CARDS   •   GIFTS",0x73261d,0xfff6d2,4],
 ["L’Arte del Gelato","GELATO   •   SORBETTO",0xffeed7,0x882a2b,7],
 ["ARTISTS & FLEAS","FASHION    /    DESIGN    /    VINTAGE",0xb72d27,0xffd397,5],
 ["10th Avenue  →","EXIT    •    WEST 15TH STREET",0x282728,0xf7dfa9],
 ["←  9th Avenue","EXIT    •    WEST 16TH STREET",0x282728,0xf7dfa9],
 ["CHELSEA MARKET","NEW YORK CITY    /    75 NINTH AVENUE",0x252528,0xefd296],
 ["M A R K E T","C H E L S E A     /     N E W   Y O R K",0x262326,0xefd296]
]
const css=n=>'#'+n.toString(16).padStart(6,'0')
const browse=new Set([11,16,17,20,25,27])
const beds=[
 [463.82,1414.81,2.412,6.433],[463.82,1426.398,2.412,6.228],[463.82,1437.782,2.412,6.221],[463.82,1449.59,2.412,6.822],
 [463.72,1486.714,2.496,7.11],[463.72,1505.422,2.496,7.14],[463.72,1526.163,2.496,7.18],
 [464.15,1543.822,1.629,4.907],[470.959,1551.921,1.43,5.652],[479.212,1549.116,2.311,3.659]
]
const tables=[]
for(let j=0;j<4;j++)for(let i=0;i<(j===3?5:4);i++)tables.push([456.82+i*3.826+(j%2)*.69+(j===2&&i===0?.689:0),1391.559+j*4.439])
for(let i=0;i<4;i++)tables.push([460.148+(i%2)*.568,1419.464+i*8.851])
for(let j=0;j<4;j++)for(let i=0;i<4-j;i++)tables.push([460.468+i*6.65+(j%2)*.631,1542.552+j*5.691])
function aisle(x,d){
 if(d>end-1.63)return abs(x-exit)<2.017
 if(d<72.477)return abs(x)<3.174
 for(let i=0;i<rooms.length;i++){
   const [a,b,c,w]=rooms[i]
   if(d<a-.25||d>b+.25)continue
   if(abs(x-c)>w-.354){
     if(abs(x-c)>w+1.911)return false
     let start=a
     for(const [stop,id] of tenants[i][+(x>c)]){
       if(d>start+.677&&d<stop-.677&&browse.has(id))return true
       start=stop
     }
     return false
   }
 }
 if(abs(x-fountain[0])<1.908&&abs(d-fountain[1])<1.917)return false
 return true
}
function walk(u,v,y){
 const x=u+Ox,z=v+Oz
 if(y>6)return null
 if(x>=439.52&&x<X+sillDepth&&abs(z-Z)<9.2965)return x<tiledEdge?.108:.024
 if(x>195.46&&x<tiledEdge&&abs(z-Z)<13.49)return hallFloor
 return null
}
function block(u,v,y){
 const x=u+Ox,z=v+Oz
 if(x>453.94&&x<482.31&&z>1388.14&&z<1562.92&&y<3.5){
   for(const [a,b,w,d] of beds)if(abs(x-a)<w*.5+.107&&abs(z-b)<d*.5+.107)return true
   for(const [a,b] of tables)if((x-a)**2+(z-b)**2<.302)return true
 }
 // The shallow trough is entirely outside the two entrance lanes.
 if(x>=439.52&&x<440.664&&z>Z-6.787&&z<Z-3.463&&y<1.01)return true
 if(x<=195.61||x>=439.52||z<=1219.81||z>=1282.27||y>14.11)return false
 if(y>7.11)return x>=213.86
 const d=X-x,a=Z-z,t=abs(a)
 if(d<1.35)return !(a>-.567&&a<.731||a> -4.424&&a< -3.104)
 if(d<6.08){
    const left=d<=3.5?-4.764:-4.764+1.59*min(1,(d-3.5)/1.895)
    return a<left||a>3.187
 }
 if(d>=66.99)return !aisle(a,d)
 if(d<67&&t<3.174){
    for(let h of arches)if(abs(h-d)<.412&&t>2.122)return true
    if(a< -2.841&&d>24.644&&d<30.546)return true
    if(a>2.711&&d>25.032&&d<30.102)return true
    return false
 }
 if(a<0&&d>15.26&&d<23.92)return t>6.81||t>4.48&&d>21.55
 if(a>0&&d>34.02&&d<42.94)return t>6.92||t>5.41&&d>41.155
 return true
}
const labels=[
 ['CHELSEA MARKET','#eacd8c',null],['75','#f8f4d1','#27211e'],['M O S C O T','#201d1a','#f6bf34'],
 ['FAT WITCH','#f4e7cf','#3e2723'],['BAKERY','#fff3dc','#4c2c21'],['LI-LAC  CHOCOLATES','#efd28e','#4b2626'],
 ['VERY FRESH NOODLES','#fff5e5','#bf3121'],['ANTHROPOLOGIE','#eae1d8','#343331'],['B U D D A K A N','#f1e8cb','#242122'],
 ['Chelsea Market','#efe5c9','#282523'],['FRESH  BREAD','#392317','#f3e0ba'],['N I N T H   A V E N U E','#f7d994','#202121'],
 ['STARBUCKS  RESERVE  ROASTERY','#e3c4a6','#282627'],['61','#f9efe7','#323136'],['A P P L E','#fffdf3','#2d2928'],
 ['CATCH','#f7df9a','#2f2625'],['RH','#f8f4e5','#212120'],['KOBRICK  COFFEE','#efebce','#312723'],
 ['G A N S E V O O R T','#f8dcb5','#2a2524'],['PASTIS','#ffe1bd','#ad3428'],['B R A S S E R I E','#9f3a2c','#e0ccac'],
 ['DINING  ROOM','#d6bb8c','#332726'],['R H   G U E S T H O U S E','#f3eadc','#252323'],['K R E W E','#f5ead9','#212224'],
 ['F R A M E','#fff7ed','#242324'],['B E L S T A F F','#1b1b1c','#d9d3c7'],['H E R M È S','#212120','#dfd0ac'],
 ['S O H O   H O U S E','#e3d3b1','#291e1b'],['SEPHORA','#f9f4ee','#161618'],['LOS  TACOS  No. 1','#f9e7bc','#873b23'],
 ['F I L A G A','#2b2d21','#eadaba'],['PIZZERIA','#efd5a1','#863b2a'],['Market   •   New York','#623222','#cbb68a'],
 ['HUDSON   STREET','#fff9e9','#243e3e'],['W 14 ST','#fff9e9','#243e3e'],['GANSEVOORT  ST','#fff9e9','#243e3e'],
 ['C H E L S E A   M A R K E T','#c8bd99','#242321'],['S E E D   +   M I L L','#2d2723','#e6dfce'],
 ['B R O W N I E S','#4d2c21','#f3e6c5'],['FINE   EYEWEAR','#f8d267','#342820'],
 ['DAMSELFLY    FLOWERS','#eddabe','#18322b'],['MARKET  POP-UP','#fefaf0','#6b3c2f'],['BAKERY  •  FRESH DAILY','#543426','#f2cc92'],['COFFEE  •  TEA','#e1ebde','#314137'],
 ["69   R & L   RESTAURANT   69","#f3e6ce","#265046"],
 ["KREWE","#171515","#f1ecdd"],
 ["E Y E W E A R","#23201d","#f1ecdd"],
 ["63","#db9058","#432620"],
 ["MOORER","#e8decd","#262325"],
 ["R H     G U E S T H O U S E","#e4bf78",null],
 ["Aēsop","#e6ddbe","#514233"],
 ["SAINT LAURENT","#f4f2eb","#242322"],
 ["BOTTEGA   VENETA","#ead9be","#442b20"],
 ["52   OUVERT  TOUS  LES  JOURS","#92271b","#e5bc88"],
 ["DÉJEUNER   •   DÎNER  52","#96291e","#e5bf95"],
 ["P A S T I S","#fbe4b9","#a33427"],
 ["DINING   ROOM","#e2d1ac",null],
 ["LE  MENU","#43291f","#eae1cc"],
 ["S P É C I A L I T É S","#30251c","#ebdfc7"],
 ["N E W    Y O R K","#f4e7cd","#343031"],
 ["63     GANSEVOORT","#dabf95","#181917"],
 ["B E L S T A F F","#f7efe2","#252322"],
 ["F R A M E","#302415","#f2ead1"],
 ["Z E G N A","#f0eadb","#262321"]
]
const signRows=ceil(labels.length/4)
function mats(k,near,ry){
 const m={...k.shared.chelseaMarket},T=k.T,steps=[]
 // Reuse a tiny independent opaque noise tile. Reading all nine canvases
 // back with getImageData would synchronise the graphics queue at arrival.
 let grain
 function surfaceGrain(g,w,h,strength){
   if(!grain){
     const stamp=document.createElement('canvas')
     stamp.width=127;stamp.height=113
     const ctx=stamp.getContext('2d',{willReadFrequently:true})
     const d=ctx.createImageData(stamp.width,stamp.height),rng=k.rng(429)
     for(let i=0;i<d.data.length;i+=4){
        const v=rng()*255
        d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v;d.data[i+3]=255
     }
     ctx.putImageData(d,0,0)
     grain=stamp
   }
   g.save();g.globalAlpha=strength/255;g.globalCompositeOperation='overlay'
   g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,w,h);g.restore()
 }
 function tex(id,w,h,draw,opts={},scale=1){
   if(m[id])return m[id]
   steps.push(function marketSurface(){
     const r=k.rng(371+id.charCodeAt(0)),map=k.tex(w,h,(g,w,h)=>{
       const fill=(x,y,u,v,c)=>{g.fillStyle=c;g.fillRect(x,y,u,v)}
       draw(g,w,h,fill,r,n=>surfaceGrain(g,w,h,n))
     })
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/scale,1/scale)
     m[id]=new T.MeshStandardMaterial({map,roughness:.81,...opts})
   })
 }
 function finish(){
   steps.push(function marketLighting(){
     if(m.granite)m.granite.color.set(0xaaa39c)
     if(m.floor&&!m.floor.userData.hall)hallLight(k,m,ry)
     Object.assign(k.shared.chelseaMarket??={},m)
   })
   k.phases(...steps)
   return m
 }
 tex('sash',1024,1152,(g,w,h,f,r,noise)=>{
    for(let i=0;i<24;i++){
       const type=i>>2,j=i%4,shop=type===4||type===5,plate=type===3
       g.save();g.translate(j*256,128*type);g.beginPath();g.rect(0,0,256,128);g.clip()
       const ramp=g.createLinearGradient(0,0,9,128)
       ramp.addColorStop(0,shop?'#645047':plate?'#9ab0bf':'#758792')
       ramp.addColorStop(.71,shop?'#362924':plate?'#3b505a':'#45474a')
       ramp.addColorStop(1,shop?'#503a2e':'#2d2b29')
       f(0,0,256,128,ramp)
       for(let a=0;a<7;a++){
         const x=a*47-12,y=r()*43+14
         f(x,y,46,125,'#2b21213d');f(x,y,47,5,'#76564572')
         for(let b=0;b<3;b++)for(let t of [4,27])f(x+t,y+7+25*b,13,17,r()<.1?'#f5ca8173':'#17222e6e')
       }
       if(shop){
         f(0,14,256,107,'#201e1ca3')
         for(let x=0;x<260;x+=48){
           f(x+10,17,1,16,'#171418')
           f(x+6,33,8,3,'#ffe3aa')
           for(let i=0;i<3;i++){
             f(x,105-i*21,47,3,'#936343')
             for(let a=0;a<5;a++){
               let h=4+r()*13
               f(x+a*9,105-i*21-h,7,h,['#916445','#b4895e','#726455','#d0a76f','#675945'][floor(r()*5)])
             }
           }
         }
         if(type===5)for(let x of [32,119,196]){
            f(x,16,2,44,'#5e3923')
            const v=g.createRadialGradient(x,59,3,x,59,23);v.addColorStop(0,'#ffe5ac');v.addColorStop(.32,'#fbb971a8');v.addColorStop(1,'#efad5d00');f(x-24,34,48,48,v)
         }
       }else if(j){
          for(let x=0;x<254;x+=64)if(r()>.42){
            const b=15+r()*86
            f(x,0,63,b,plate?'#adaca95e':'#aea99aab')
            for(let y=1;y<b;y+=5)f(x,y,63,1,'#48454052')
          }
       }
       f(0,0,256,9,'#10131464');f(0,0,8,128,'#0d121542')
       let n=type===0?4:type===1?2:plate?2:3
       for(let x=0;x<=n;x++)f(x*256/n-2,0,4,128,'#211f1e')
       for(let y of type===2?[2,30,63,95,125]:plate?[1,125]:[1,type===1?58:36,125])f(0,y,256,3,'#1c1a19')
       if(!shop&&type===0)f(0,84,256,2,'#241e1f')
       for(let i=0;i<3;i++){f(0,5+i,256,1,'#d6d9dc1a');f(4+i,0,1,128,'#ccd4dd22')}
       g.restore()
    }
    // Last two rows of the sash sheet are deep workrooms. Pendant strips,
    // steel shop partitions and sunshades are seen behind the lower glass.
    const pic=k.rng(88126)
    for(let n=0;n<6;n++){
      g.save();g.translate((n%3)*340,768+192*floor(n/3));g.beginPath();g.rect(0,0,340,192);g.clip()
      const ceiling=g.createLinearGradient(0,9,0,180)
      ceiling.addColorStop(0,['#322a25','#393533','#473324','#1c2024','#b49876','#2d3033'][n])
      ceiling.addColorStop(.51,['#91715b','#585659','#785643','#322f29','#c0a384','#625a48'][n])
      ceiling.addColorStop(1,'#201f1f')
      f(0,0,340,192,ceiling)
      const vp=pic()*180+95
      for(let i=-2;i<8;i++){
        const x=i*65
        g.fillStyle=['#352c24','#271d17','#3d372e'][floor(pic()*3)]
        g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(.51*(x+8)+.49*vp,112);g.lineTo(.51*x+.49*vp,112);g.fill()
        if(i%3===1){
          g.strokeStyle='#b0a89b';g.lineWidth=3
          g.beginPath();g.moveTo(x+19,-5);g.lineTo(.51*(x+19)+.49*vp,112);g.stroke()
        }
      }
      for(let i=0;i<3;i++){
        const y=78+i*19,r=42+41*pic(),a=27+pic()*112
        f(0,y-4,340,4,'#241e1c')
        f(0,y+3,340,2,'#837664')
        for(let x=a;x<350;x+=r+36)f(x,y,r,3.4,'#ffdfb6')
      }
      for(let x=-20;x<380;x+=57){
        const y=121+pic()*19
        f(x+2,y,54,41,'#75878b')
        f(x+7,y,38,34,'#a39d8d')
        f(x-1,y+5,3,67,'#252626')
        f(x+17,y-2,3,44,'#515155')
        if(pic()>.31){
          f(x+6,y+19,26,19,'#252628');f(x+18,y+33,2,8,'#1a1917')
          f(x-3,y+39,56,9,'#5f4935')
        }
      }
      for(const x of [17,172,232]){
        const y=19+pic()*43
        f(x,0,1.9,y,'#191b1c')
        f(x+61,0,1.9,y,'#191b1c')
        f(x-7,y,75,8,'#45352a')
        if(n!==3){
          f(x-8,y+7,77,4.9,'#fff4cc')
          f(x-10,y+6,80,8,'#ffdea651')
        }
      }
      f(0,171,340,21,'#37322c')
      f(0,0,340,10,'#13151960')
      for(const [i,a,b] of [[0,0,85],[1,87,166],[2,255,85]]){
        const y=[.035,.87,.38,.02,.015,.058][n]+(i===0?.31:i===2?.184:0)*pic()
        if(y<.09)continue
        const tint=g.createLinearGradient(0,0,0,y*192)
        tint.addColorStop(0,'#594f45dc');tint.addColorStop(.21,'#b4afa7e7');tint.addColorStop(1,'#c5c4bce9')
        f(a,0,b,192*y,tint)
        f(a,192*y,b,4,'#847c72')
        for(let j=0;j<y*192;j+=3.7)f(a,j,b,.58,'#605c536c')
      }
      f(0,0,340,192,'#93b2cd25')
      g.restore()
    }
    noise(10)
 },{roughness:.353,emissive:0x585654})
 if(!m.sash)steps.push(function workLight(){m.sash.emissiveMap=m.sash.map})
 if(!near)return finish()
 const walls=window.CityRetailWalls?.(k),fashion=window.CityFashionStrip?.(k),cafe=window.CityCafeStrip?.(k)
 // Transparent cut-outs above y = 304, opaque tenant prints below it.
 // All lettering and close displays share one draw.
 const needPrint=!m.entrance
 tex('entrance',1536,1024,(g,w,h,f,r)=>{
   g.textAlign='center';g.textBaseline='middle'
   const write=(s,x,y,font,c,w)=>{g.font=font;g.fillStyle=c;g.fillText(s,x,y,w)}
   g.font='bold 108px Georgia'
   for(let i=8;i>0;i--){
     g.fillStyle=i===1?'#896437':'#4e361f'
     g.fillText('CHELSEA  MARKET',507+i,59+i,1003)
   }
   const gold=g.createLinearGradient(0,9,0,106)
   gold.addColorStop(0,'#fdf4cd');gold.addColorStop(.23,'#fff2b2')
   gold.addColorStop(.53,'#e3a651');gold.addColorStop(.61,'#ffdc80')
   gold.addColorStop(1,'#c38846')
   g.fillStyle=gold;g.fillText('CHELSEA  MARKET',507,59,1003)
   // Cast iron fanlights over the display windows.
   f(1,133,767,155,'#141613')
   g.lineWidth=3;g.strokeStyle='#4f4a41'
   for(let j=0;j<8;j++)for(let s=0;s<2;s++){
     const x=49+j*96,y=174+s*73
     g.beginPath();g.ellipse(x,y,44,33,0,0,2*pi);g.stroke()
     for(const side of S){
       g.beginPath();g.moveTo(x,y+31)
       g.bezierCurveTo(x-20*side,y+8,x+37*side,y+28,x+30*side,y-7)
       g.bezierCurveTo(x+25*side,y-29,x+8*side,y-11,x+18*side,y-7)
       g.stroke()
     }
   }
   write('7',865,201,'bold 158px Georgia','#3b352b',105)
   write('5',948,233,'bold 150px Georgia','#2d2923',102)
   write('7',862,198,'bold 158px Georgia','#837c64',105)
   write('5',945,230,'bold 150px Georgia','#686254',102)
   const leaf='#fbe2a9'
   g.strokeStyle=leaf;g.lineWidth=1.6;g.strokeRect(1032,8,196,284)
   write('S H O P',1129,32,'italic 15px Georgia',leaf,143)
   write('CHELSEA',1130,69,'500 39px Georgia',leaf,178)
   write('MARKET',1130,106,'500 39px Georgia',leaf,178)
   f(1049,130,167,1.6,leaf)
   for(const [i,s] of ['FRUIT & VEGETABLES','MEAT & SEAFOOD','BAKED GOODS','CHEESE & MILK','GELATO & ICE CREAM','COFFEE & TEA','WINE & SPIRITS','OILS, SALTS & SPICES'].entries())
     write(s,1130,149+i*17,'500 12px Arial',leaf,162)
   f(1240,3,290,293,'#241e18')
   g.strokeRect(1247,10,276,278)
   write('CHELSEA MARKET',1385,44,'bold 25px Georgia',leaf,251)
   write('N I N T H   A V E N U E',1385,89,'500 16px Arial',leaf,243)
   write('7 5',1385,152,'500 95px Georgia',leaf,218)
   write('N E W   Y O R K   C I T Y',1385,218,'500 14px Arial',leaf,257)
   write('F O O D   /   S H O P S',1385,256,'500 12px Arial',leaf,246)
   for(let j=0;j<12;j++){
     const x=j<6?512*(j%3):256*(j-6),y=j<6?304+240*floor(j/3):784,W=j<6?512:256
     f(x,y,W,240,['#683a22','#624b3b','#56372b'][j%3])
     for(let i=0;i<4;i++){
       f(x,y+54+i*56,W,6,'#e5c792')
       for(let u=0;u<W/19-1;u++){
         const b=12+r()*32
         f(x+8+19*u,y+54+i*56-b,14,b,['#a5734a','#d5b687','#402716','#788077'][floor(4*r())])
       }
     }
   }
 },{alphaTest:.37,roughness:.433,metalness:.056,emissive:0x707273,side:T.DoubleSide})
 if(needPrint)steps.push(function marketPhotos(){
   const m0=m.entrance
   m0.emissiveMap=m0.map
   m0.map.anisotropy=k.eco?2:6
   walls?.print(m0.map,[8,5,4,11,1,0].map((i,j)=>[i,512*(j%3),304+240*floor(j/3),512,240]))
   fashion?.print(m0.map,[5,3,2].map((i,j)=>[i,j*256,784,256,240]))
   cafe?.print(m0.map,[1,0,2].map((i,j)=>[i,768+j*256,784,256,240]))
 })
 tex('grasses',512,256,(g,w,h,f,r,grain)=>{
   g.lineCap='round'
   for(let j=0;j<2;j++){
     g.save();g.translate(j*256,0)
     g.beginPath();g.rect(0,0,256,256);g.clip()
     for(let i=0;i<186;i++){
       const x=22+r()*212,dx=(x-128)*.54+r()*45-22
       const y=13+r()*126+abs(dx)*.62
       const hue=j?['#8e9e53','#607933','#aac071','#54662e','#799245']:['#c8be6d','#9f9658','#667042','#92a457','#a4a354']
       g.strokeStyle=i<77?'#44572d':hue[floor(r()*5)]
       g.lineWidth=j?1.13+r()*.9:1.41+r()*1.74
       g.beginPath();g.moveTo(128+(x-128)*.61,263);g.quadraticCurveTo(x-dx*.26,y+56,x+dx*.177,y);g.stroke()
       if(j)for(let k=0;k<8;k++){
         const u=k/8,v=x+dx*(.177-.34*u)
         g.beginPath();g.ellipse(v+6*(k%2?1:-1),y+u*97,12,4.41,k%2?-.713:.714,0,2*pi)
         g.fillStyle=hue[floor(r()*5)];g.fill()
       }
       if(i>145&&i%3===0){
         for(let n=0;n<6;n++){
           g.beginPath();g.ellipse(x+dx*.177+r()*6-3,y-n*4,2.27,4.41,dx*.008,0,2*pi)
           g.fillStyle=j?['#b099c1','#956393','#cfbacc'][n%3]:'#d1c886'
           g.fill()
         }
       }
     }
     g.restore()
   }
 },{alphaTest:.48,side:T.DoubleSide,vertexColors:true})
 tex('silk',256,256,(g,w,h,f,r,grain)=>{
   f(0,0,w,h,'#ededed')
   for(let x=0;x<w;x++){
     f(x,0,1,h,'rgba(55,32,19,'+(.22*(1-sin(x*pi/w))**2)+')')
     if(x%6===2)f(x,0,1,h,'#7539250b')
   }
   grain(12)
 },{roughness:.714,side:T.DoubleSide,vertexColors:true})
 tex('glaze',256,256,(g,w,h,f,r,grain)=>{
    f(0,0,256,256,'#938579')
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const x=i*64+32*(j%2),y=j*32
      f(x+1,y+1,62.5,30.6,['#eef0e6','#ecebe7','#fffcf2','#f2f4f3'][floor(4*r())])
      f(x+1,y+2,62,2,'#fffdf748')
      f(x+1,y+29,62,2,'#716e5b28')
    }
    grain(6)
 },{roughness:.227,vertexColors:true},1.189)
 tex('board',1024,640,(g,w,h,f,r,grain)=>{
   const menus=[
     ['TACOS','Carne asada','Adobada','Pollo asado','Nopal','Quesadillas','Mulitas','Agua fresca'],
     ['MARISCOS','Baja fish','Shrimp taco','Ceviche','Aguachile','Ostiones','Tostada','Bebidas'],
     ['MIZNON','Cauliflower','Lamb pita','Chickpeas','Eggplant','Tomato','Tahini','Lemonade'],
     ['WINE','Sparkling','Blanc','Orange','Rosé','Pinot noir','Syrah','Riesling'],
     ['LUNCH','Caesar','Grilled cheese','Pastrami','Burger','Fries','Soup','Pickles'],
     ['COFFEE','Espresso','Americano','Flat white','Latte','Cappuccino','Cold brew','Mocha'],
     ['BAKERY','Sourdough','Semolina','Baguette','Focaccia','Whole grain','Rye','Brioche'],
     ['MARKET','Bread','Seafood','Specialty food','Books','Home','Artists & Fleas','10th Avenue']
   ]
   for(let i=0;i<8;i++){
     const x=i%4*256,y=floor(i/4)*320,menu=menus[i]
     g.save();g.translate(x,y)
     const pale=i===0||i===1||i===7,ground=pale?'#f4e8c8':'#202425',ink=pale?'#3d2c2d':'#e9e2ca',accent=pale?'#b52718':'#edb768'
     f(0,0,256,320,ground)
     for(const e of [9,12]){
       f(e,e,256-e*2,1,ink);f(e,319-e,256-e*2,1,ink)
       f(e,e,1,320-e*2,ink);f(255-e,e,1,320-e*2,ink)
     }
     g.textAlign='center';g.fillStyle=accent;g.font='bold 38px Georgia';g.fillText(menu[0],128,57,194)
     f(35,68,186,3,accent)
     for(let j=0;j<7;j++){
       const y=98+j*27
       g.textAlign='left';g.fillStyle=ink;g.font='bold 19px Arial'
       g.fillText(menu[j+1],31,y,151)
       f(29,y+6,199,1,'#9e927966')
       g.textAlign='right';g.fillStyle=accent;g.font='bold 18px Georgia'
       g.fillText(i===7?'→':('0'+(j+1)),226,y)
     }
     g.textAlign='center';g.font='bold 14px Georgia';g.fillText('N E W    Y O R K',128,292)
     g.restore()
   }
   grain(15)
 },{emissive:0x120e08,roughness:.651})
 tex('corner',768,512,(g,w,h,f,r,grain)=>{
   // Hand-lettered corner windows, individual sign cans and a shutter.
   const path=(a,b,X,Y,U,V,u,v,color,d)=>{
     g.beginPath();g.moveTo(a,b);g.bezierCurveTo(X,Y,U,V,u,v)
     g.strokeStyle=color;g.lineWidth=d;g.stroke()
   }
   for(let i=0;i<6;i++){
     g.save()
     g.translate(i%3*256,floor(i/3)*256)
     g.beginPath();g.rect(0,0,256,256);g.clip()
     f(0,0,256,256,['#362437','#17324c','#392235','#202842','#1b1d20','#403b37'][i])
     if(i<3){
       const ink=i===2?'#d44b33':'#efc172'
       g.lineCap='round'
       for(let j=0;j<24;j++){
         const x=r()*256,y=r()*256
         f(x-3,y,6,1,'#dbc491');f(x,y-3,1,6,'#dbc491')
       }
       for(let j=0;j<3;j++){
         const z=j*67
         path(-4,48+z,318,103+z,122,-19+z,23,19+z,ink,9)
         path(23,19+z,4,32+z,144,99+z,259,89+z,'#f5ddb0',4.4)
       }
       g.font='italic bold '+(i===1?149:208)+'px Georgia';g.textAlign='center'
       g.lineWidth=12;g.strokeStyle='#422739';g.fillStyle='#ecb560'
       g.strokeText(['A','&','F'][i],126,184,196);g.fillText(['A','&','F'][i],126,184,196)
       for(let u=0;u<16;u++)f(16*u,239,12,7,u%2?'#e6c287':'#ae492e')
     }else if(i===3){
       for(let v=9;v<256;v+=15)for(const x of [10,243])f(x,v,3,3,'#f5ce88')
       f(22,21,212,2,'#ebb15d');f(22,229,212,2,'#ebb15d')
       g.textAlign='center'
       for(const [word,n,y] of [['ARTISTS',55,92],['&',45,144],['FLEAS',61,205]]){
         g.fillStyle='#f2c479'
         g.font='italic bold '+n+'px Georgia';g.fillText(word,128,y,199)
       }
     }else if(i===4){
       for(let j=0;j<6;j++){
         g.font='bold 36px Georgia';g.fillStyle='#fbd979';g.textAlign='center'
         g.fillText('MARKET'[j],32,36+j*38,45)
       }
       g.fillStyle='#deba73';g.font='bold 67px Georgia'
       g.fillText('88',152,142,93)
     }else{
       for(let j=0;j<42;j++){
         f(0,j*6,256,1,'#6f706c');f(0,j*6+2,256,3,'#363634')
       }
       for(let j=0;j<183;j++)f(r()*256,r()*256,1+r()*8,r()*31,j%2?'#fff1cc08':'#0a08090d')
     }
     g.restore()
   }
   grain(19)
 },{emissive:0x130d08,roughness:.604})
 tex('tenant',1536,1024,(g,w,h,f,r,grain)=>{
   for(const [i,[name,small,bg,fg]] of counters.entries()){
     const x=i%4*384,y=floor(i/4)*128,c=css(fg)
     f(x,y,384,128,css(bg))
     const serif=[0,1,3,4,5,7,9,10,11,16,19,20,21,24,25,26,30,31].includes(i)
     if(serif){
       f(x+12,y+12,360,1,c);f(x+12,y+115,360,1,c)
       f(x+12,y+12,1,104,c);f(x+371,y+12,1,104,c)
     }
     for(let k=0;k<23;k++)f(x+r()*377,y+3,1+r()*3,r()*110,'#dccab207')
     g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
     const italic=[0,7,9,19,20,26].includes(i)
     g.font=(italic?'italic ':'')+(i===1||i===8?'500 ':'900 ')+(name.length>13?41:63)+'px '+(serif?'Georgia':'Arial')
     g.fillText(name,x+192,y+55,342)
     g.font='600 15px Arial';g.fillText(small,x+192,y+95,318)
     for(const j of [-1,1])for(const k of [-1,1]){
       const u=x+192+j*173,v=y+64+k*45
       f(u-2,v-2,5,5,'#12111378');f(u-2,v-2,4,3,'#fffaea6d')
     }
   }
   grain(12)
 },{emissive:0x100c07,roughness:.49})
 // Repeatable recessed shelves painted at table height. Eight inventories
 // let the produce, paperbacks and wheel-thrown bowls share one draw call.
 tex('cases',1024,512,(g,w,h,f,r,grain)=>{
   const ellipse=(x,y,w,h,c,t=0)=>{g.beginPath();g.ellipse(x,y,w,h,t,0,pi*2);g.fillStyle=c;g.fill()}
   const jackets=['#605948','#8f3729','#b6a48d','#2e4348','#844e41','#e4ab58','#6c8362','#283749']
   const issues=['#efd6ae','#c34d30','#518389','#d19837','#7e251f','#eae7dc','#2e3a3a','#5094a3','#83542e']
   const pick=a=>a[floor(r()*a.length)]
   for(let t=0;t<8;t++){
     g.save();g.translate(t%4*256,floor(t/4)*256)
     g.beginPath();g.rect(0,0,256,256);g.clip()
     f(0,0,256,256,t===3?'#c0b7a8':'#201d1b')
     const rows=t===5?1:t===2||t===3?3:4
     for(let j=0;j<rows;j++){
       const H=250/rows,y=4+(j+1)*H
       f(0,y-H+6,256,8,'#130f0f')
       if(t===1||t===4||t===6){
         for(let x=3;x<251;){
           const W=(t===4?5:t===1?14:23)*(1+r()*.48),h=H*(.65+.25*r()),c=pick(issues)
           if(t===4){
             f(x,y-h,W,h,c);f(x+1,y-h+4,W-1,1,'#ffe0b7')
             for(let y0=y-h+8;y0<y-12;y0+=3)f(x+2,y0,W-3,1,'#281f22b0')
             f(x+1,y-7,W-2,4,'#ede4ce')
           }else if(t===1){
             const glass=pick(['#716023','#445032','#47221b','#80421e','#30402c'])
             f(x+1,y-h*.71,W-3,h*.71,glass)
             ellipse(x+W*.5-1,y-h*.71,W*.43,h*.12,glass)
             f(x+W*.3,y-h,W*.33,h*.34,glass)
             f(x+W*.28,y-h,W*.41,4,c)
             f(x+1,y-h*.48,W-3,h*.31,'#d4bb91')
             f(x+3,y-h*.32,W-7,2,c)
             f(x+2,y-h*.74,W*.14,h*.66,'#fff7da44')
           }else{
             for(let k=0;k<4;k++){
               const cy=y-9-8*k
               ellipse(x+W*.5,cy,W*.49,9,c)
               ellipse(x+W*.5,cy-2,W*.49,4,'#fff2d3')
               ellipse(x+W*.5,cy-3,W*.46,3,'#52473b')
             }
           }
           x+=W+1
         }
       }else if(t===5){
         f(0,21,256,4,'#c3936a')
         for(let x=-2;x<256;x+=28){
           const y0=y-H*(.53+.31*r()),c=pick(jackets)
           f(x+14,21,2,22,'#bbad91')
           ellipse(x+16,55,22,17,c)
           f(x+2,51,28,y0-12,c);f(x+5,63,5,y0-34,'#e9cfad1d')
           f(x+15,47,3,y0-14,'#211f223a')
           f(x+18,87,8,14,'#cfbd98')
         }
       }else{
         for(let x=0;x<256;x+=42){
           f(x+1,y-H+15,40,H-13,t===3?'#dfe3dc':'#715038')
           for(let q=0;q<12;q++){
             const u=x+8+26*r(),v=y-8-r()*(H-29)
             const c=t===2?pick(['#b36c2a','#d88b37','#b99051','#f3bd6e']):t===3?pick(['#af5234','#bfbeb0','#575c5a','#ea9465']):
              t===7?issues[(x/42+j)%9]:['#b44a23','#c5a657','#883c31','#698148','#db8b58','#9d652b'][x/42]
             ellipse(u,v,t===2?11:7,t===3?4:6,c,r()*pi)
             ellipse(u-2,v-2,4,2,'#fff5c547')
           }
           f(x+7,y-8,24,8,'#eee6ca');f(x+10,y-5,18,1,'#221f1d')
         }
       }
       f(0,y-2,256,6,'#62442e');f(0,y-2,256,2,'#c7a984')
       f(5,y-H+5,246,2,'#f4d698')
     }
     g.restore()
   }
   grain(18)
 },{emissive:0x211207,roughness:.6})
 tex('signs',1536,96*signRows,(g,w,h,f)=>{
   for(let [i,[txt,c,b]] of labels.entries()){
      let x=i%4*384,y=floor(i/4)*96
      if(b)f(x,y,384,96,b)
      g.textAlign='center';g.textBaseline='middle'
      g.font=(i%3===2?'600 ':'bold ')+(txt.length>12?'43':'68')+'px '+([0,1,4,9,16,18,19,21,22,26,33,34,44,47,48,49,50,52,53,54,55,56,57].includes(i)?'Georgia':'Arial')
      g.fillStyle=c;g.fillText(txt,x+192,y+51,363)
   }
 },{alphaTest:.45})
 tex('brick',512,512,(g,w,h,f,r,noise)=>{
   f(0,0,w,h,'#a5a5a5')
   const tones=Array.from({length:24},(_,i)=>'#'+(169+3*i).toString(16).repeat(3))
   for(let j=0;j<48;j++){
     const y=j*512/48
     for(let x=j%2?-14.222:0;x<512;x+=512/18){
       f(x,y,27.6,9.9,tones[floor(r()*24)])
       f(x,y,27.6,.9,'#1a181634')
       f(x,y+8,27.5,1,'#fff8e935')
     }
   }
   for(let n=0;n<690;n++)f(r()*w,r()*h,1+r()*4,r()*105,n%2?'#1c130c0c':'#fff5cf10')
   noise(44)
 },{vertexColors:true},3.817)
 tex('floor',512,512,(g,w,h,f,r,noise)=>{
    f(0,0,w,h,'#605c56')
    for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=128){
      f(x,y,127,127,['#8a8278','#847a71','#867c71','#7b756b'][floor(4*r())])
      for(let i=0;i<112;i++)f(x+r()*126,y+r()*124,r()*4,r()*3,i%2?'#1c0f1126':'#ffe7bf21')
    }
    noise(29)
 },{roughness:.412,emissive:0x2f1d10},4.594)
 tex('retail',1024,768,(g,w,h,f,r,noise)=>{
   for(let j=0;j<12;j++){
      const t=j>>1,odd=j%2
      g.save();g.translate((j%4)*256,floor(j/4)*256);g.beginPath();g.rect(0,0,256,256);g.clip()
      const gradient=g.createLinearGradient(0,23,0,252)
      let mid=['#765336','#78634b','#bbab8b','#6e4830','#7d6447','#463d32'][t]
      gradient.addColorStop(0,'#252725');gradient.addColorStop(.71,mid);gradient.addColorStop(1,'#322d2a')
      f(0,0,256,256,gradient)
      for(let x=8;x<256;x+=62){
         f(x,14,53,163,'#211e1f8c')
         for(let p=0;p<4;p++)f(x,49+p*34,53,1,'#77614e')
      }
      for(let i=0;i<13;i++){
         const x=4+r()*240,y=19+r()*56
         const a=g.createRadialGradient(x,y,1,x,y,17)
         a.addColorStop(0,'#ffeab2');a.addColorStop(.2,'#edbc7a99');a.addColorStop(1,'#edaf5300')
         f(x-18,y-18,36,36,a)
      }
      if(t===0||t===3){
         for(let i=0;i<34;i++){
            const x=11+r()*229,y=45+r()*61
            f(x,y-17,1,17,'#d2a36690');f(x-2,y,4,7,'#ffdca0')
         }
         for(let i=0;i<4;i++){
            const x=i*82-22,y=151+r()*43
            if(t===3){
               f(x+4,y,68,24,'#45291e');f(x,y-6,78,7,'#e2cfaa')
               for(let n=0;n<5;n++)f(x+12*n,y-15,7,9,'#faf5d4')
               for(let s of [6,58])f(x+s,y+9,7,39,'#402913')
            }else{
               f(x,y,78,35,'#ba9f86');f(x+4,y+32,71,14,'#584537')
               for(let q=0;q<3;q++){f(x+4+q*24,y+6,21,21,q===1&&odd?'#6c4b3f':'#dfc7ae')}
               f(x+1,y+28,74,5,'#c8b79c')
            }
         }
      }else if(t===1){
         f(0,90,256,2,'#b39063')
         f(0,207,256,14,'#3c2d27')
         for(let p=0;p<11;p++){
            let x=p*26,h=59+r()*59
            f(x+5,90,1,14,'#dfc1a0')
            g.fillStyle=['#c7bda2','#362e22','#834132','#46342f','#756f5e'][floor(r()*5)]
            g.beginPath();g.moveTo(x+5,101);g.lineTo(x+16,105);g.lineTo(x+20,126);g.lineTo(x+14,131)
            g.lineTo(x+16,100+h);g.lineTo(x-2,100+h-.2);g.lineTo(x,131);g.lineTo(x-7,125);g.lineTo(x-3,104);g.fill()
            f(x+3,106,2,h-8,'#efcf9e44')
         }
         if(odd)for(let x of [59,192]){
            const v=g.createLinearGradient(x-14,90,x+18,98)
            v.addColorStop(0,'#7d7165');v.addColorStop(.5,'#ecd8bc');v.addColorStop(1,'#998677')
            g.fillStyle=v;g.beginPath();g.ellipse(x,92,7,10,0,0,pi*2);g.fill()
            f(x-4,100,8,9,v)
            for(let s of S){
               f(x+s*6-4,158,7,62,v)
               f(x+s*6-4,218,10,3,'#30281c')
               f(x+s*16-3,115,5,40,v)
            }
            let y=x>100?'#a0643f':'#d4bc98'
            g.fillStyle=y;g.beginPath();g.moveTo(x-11,106);g.lineTo(x-17,109);g.lineTo(x-20,129);g.lineTo(x-11,131);g.lineTo(x-21,181);g.lineTo(x+24,182);g.lineTo(x+12,131);g.lineTo(x+20,129);g.lineTo(x+15,109);g.lineTo(x+9,106);g.lineTo(x,121);g.fill()
            f(x-10,136,21,2,'#45341d');f(x-13,178,33,1,'#c9a477')
         }
      }else if(t===2){
         f(5,54,245,82,'#b1b6b1')
         for(let x=11;x<230;x+=54){f(x,65,46,52,odd?'#45525b':'#d5c9b9');f(x+6,69,35,32,'#deede5')}
         for(let x=16;x<239;x+=121){
            f(x,168,104,7,'#dab384')
            for(let a of [0,91])f(x+a,175,13,51,'#b88a58')
            for(let a of [6,44,72]){f(x+a,149,24,17,'#343c41');f(x+a-5,166,29,3,'#bdc7cb')}
         }
      }else if(t===4){
         for(let i=0;i<3;i++){
            const x=20+83*i
            let a=g.createLinearGradient(x,0,x+55,0)
            a.addColorStop(0,'#653721');a.addColorStop(.46,'#d7a16a');a.addColorStop(1,'#532f21')
            f(x,66,54,117,a);f(x+19,24,18,47,a);f(x-4,78,62,6,'#563529')
         }
         f(0,183,256,28,'#473025');f(0,178,256,5,'#c69367')
      }else{
         for(let i=0;i<18;i++)f(i*15,28,7,198,i%2?'#413829':'#635444')
         f(113,46,30,20,'#f1d4a7')
      }
      for(let i=-1;i<6;i++){
        let x=i*61-7,y=50+r()*78
        f(x,y,59,258-y,'#a7bdcd22')
        for(let n=0;n<4;n++)f(x+14,y+8+n*37,24,21,'#22344a38')
      }
      for(let x of [0,121,250])f(x,0,6,256,'#211f1f')
      for(let y of [0,46,249])f(0,y,256,6,'#212223')
      f(6,0,2,249,'#d0d2c573');f(128,0,1,249,'#d0d2c573')
      if(j%3===2){f(114,126,2,42,'#cabc94');f(133,126,2,42,'#cabc94')}
      g.restore()
   }
   noise(9)
 },{roughness:.329})
 tex('granite',512,512,(g,w,h,f,r,noise)=>{
    f(0,0,w,h,'#64605c')
    for(let y=0;y<512;y+=16)for(let x=y%32?-16:0;x<512;x+=32){
       const a=103+r()*53
       f(x,y,31,15,'rgb('+a+','+(a-3)+','+(a-9)+')')
       f(x+1,y,30,1,'#dad1ba');f(x+1,y+14,30,1,'#655f52')
    }
    noise(67)
 },{},4.92)
 tex('stock',768,512,(g,w,h,f,r,noise)=>{
    // Half-height open shelves of frames, opposite glass cases of baked goods.
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
       let x=i*192,y=j*256
       f(x,y,192,256,j?'#60412b':'#7d5533')
       for(let t=0;t<5;t++){
          const z=y+49*t
          if(j)f(x,z,192,44,'#432615')
          else{
             const glow=g.createLinearGradient(x,z+2,x,z+48)
             glow.addColorStop(0,'#fff3b8');glow.addColorStop(.29,t<2?'#dea964':'#bea073')
             glow.addColorStop(.79,t>1?'#845735':'#996739')
             glow.addColorStop(.85,'#291808');glow.addColorStop(.9,'#b19967')
             glow.addColorStop(1,'#fceeba')
             f(x,z,192,49,glow);f(x,z+4,6,45,'#64371985');f(x+186,z+4,6,45,'#58301785')
          }
          f(x,z,192,4,'#583724');f(x,z+4,192,2,'#f9d18d')
          for(let u=0;u<4;u++){
             const a=x+24+u*47,b=z+25
             if(!j){
                const tint=['#171713','#512011','#241416','#7d3821','#301516','#6e491d','#181515','#3f2623']
                const sample=floor(r()*8),shade=r()<.28+i*.113
                const lens=shade?['#49302d','#191c1b','#1b2b24','#2a1f17'][floor(r()*4)]:['#cebc94','#b69e7a','#bdbc9a'][floor(r()*3)]
                f(a-18,b+6,36,5,'#2c100860');f(a-15,b+8,29,3,'#25120d8a')
                f(a-4,b-2,9,2,tint[sample])
                for(let s of S){
                   const l=a+10*s,d=sample%3===2?5.2:6.63
                   g.fillStyle=lens;g.strokeStyle=tint[sample];g.lineWidth=sample%3===0?1.644:3
                   g.beginPath();g.ellipse(l,b,7.78,d,-s*.082,0,2*pi);g.fill();g.stroke()
                   f(l+7*s-(s<0?4:0),b-4,5,2.41,tint[sample]);f(l-4,b-3,5,1.4,'#fffdcfac')
                }
                if((u+t+i)%3===0)f(a-8,b+15,15,4,'#fff0ca')
             }else{
                f(a-19,b+14,38,3,'#f8dcb1')
                f(a-14,b,28,13,'#9b5934')
                f(a-14,b,28,4,'#e5a061')
                for(let q=0;q<14;q++)f(a-14+r()*26,b+r()*12,2,2,'#583420')
             }
          }
       }
    }
    noise(13)
 },{emissive:0x361e0b})
 tex('clock',384,384,(g,w,h,f)=>{
    g.translate(192,192)
    for(let [R,c] of [[191,'#181513'],[181,'#796047'],[174,'#242222'],[162,'#f5e6bf']]){
      g.beginPath();g.arc(0,0,R,0,pi*2);g.fillStyle=c;g.fill()
    }
    for(let i=0;i<60;i++){
      g.save();g.rotate(i*pi/30);f(-1.4,-157,3,i%5===0?14:8,'#25231c');g.restore()
    }
    g.font='bold 43px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#23211c'
    for(let i=1;i<=12;i++)g.fillText(i,117*sin(i*pi/6),-117*cos(i*pi/6))
    for(let [a,b] of [[-1.058,83],[.971,143]]){g.save();g.rotate(a);f(-4,-b,8,b+19,'#29201c');g.restore()}
 },{alphaTest:.51,emissive:0xaaa28f})
 if(!m.clock)steps.push(function faceLight(){m.clock.emissiveMap=m.clock.map})
 const printPosters=!m.poster
 tex('poster',768,512,(g,w,h,f,r,noise)=>{
    for(let i=0;i<8;i++){
       const x=i%4*192,y=floor(i/4)*256,C=['#6c2c20','#d19a23','#244447','#f2e4c3','#382e2c','#b14727','#4c5d4f','#bd7431'][i]
       const d=i===3?'#5a2722':'#f7e6c5'
       f(x,y,192,256,C);f(x+14,y+15,164,3,d);f(x+14,y+233,164,2,d)
       g.font='bold 31px Georgia';g.textAlign='center';g.fillStyle=d
       g.fillText(['MARKET','PASTRY','NEW YORK','BREAD','COFFEE','BRUNCH','ORANGES','FRESH'][i],x+96,y+56,158)
       for(let j=0;j<9;j++){
          g.beginPath();g.arc(x+96+34*sin(j*pi/4),y+128+35*cos(j*pi/4),9+12*r(),0,pi*2)
          g.fillStyle=j%3?d:'#d19458';g.fill()
       }
       for(let j=0;j<4;j++)f(x+20,y+200+j*6,76+r()*75,2,d)
    }
    noise(18)
 },{emissive:0x665d59})
 if(printPosters)steps.push(function hallPosters(){
    m.poster.emissiveMap=m.poster.map
    cafe?.print(m.poster.map,[[2,13,69,166,121],[1,205,69,166,121],[3,205,325,166,121],[0,13,325,166,121],[5,397,325,166,121],[4,589,325,166,121]])
    walls?.print(m.poster.map,[[10,397,69,166,121],[1,589,69,166,121]])
 })
 m.bulb??=new T.MeshBasicMaterial({color:0xffe1a4})
 m.light??=new T.MeshBasicMaterial({color:0xfff1d7})
 return finish()
}

function hallLight(k,m,ry){
 const T=k.T,scans=k.shared.wallScans?.uniforms
 // Read the same packed fired-clay scan used on the opposite block.
 // Only apply the fine bed joints near a visitor. Far views retain the
 // continuous patch color and filtered variation of the original map.
 if(scans?.cwClinker&&scans.cwReady){
   m.brick.customProgramCacheKey=()=>'BiscuitMasonry1'
   m.brick.onBeforeCompile=s=>{
     s.uniforms.chClay=scans.cwClinker
     s.uniforms.chLoaded=scans.cwReady
     s.fragmentShader='uniform sampler2D chClay; uniform vec3 chLoaded;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       vec2 cmMetres=vMapUv*3.817;
       vec2 cmStepX=dFdx(cmMetres), cmStepY=dFdy(cmMetres);
       float cmScale=max(length(cmStepX),length(cmStepY));
       vec3 cmDx=dFdx(-vViewPosition),cmDy=dFdy(-vViewPosition);
       float cmAlpha=chLoaded.x*(1.-smoothstep(.048,.18,cmScale));
       if(cmAlpha>.001){
         vec2 cmRate=vec2(1./2.761,1./2.68);
         vec2 cmUv=cmMetres*cmRate;
         float course=floor(cmUv.y*39.);
         cmUv.x+=floor(fract(course*.381966)*4.)*.186;
         vec4 clay=textureGrad(chClay,cmUv,cmStepX*cmRate,cmStepY*cmRate);
         float cmValue=dot(clay.rgb,vec3(.299,.587,.114));
         float mid=clamp(1.+(cmValue-.5)*1.84,.365,1.735);
         vec3 cmBase=vColor.rgb*vec3(.77,.807,.888)*mid;
         vec3 cmSeam=vec3(.255,.221,.181)*(.627+.755*cmValue);
         vec3 cmTone=mix(cmBase,cmSeam,(1.-clay.a)*.84);
         float cmVeil=1.-.22*(1.-smoothstep(.0,.71,cmMetres.y))+.038*sin(7.13*cmMetres.x);
         diffuseColor.rgb=mix(diffuseColor.rgb,cmTone*cmVeil,cmAlpha*.908);
         vec3 tangent=cmDx*cmStepY.y-cmDy*cmStepX.y;
         vec3 bitang=cmDy*cmStepX.x-cmDx*cmStepY.x;
         float winding=sign(cmStepX.x*cmStepY.y-cmStepY.x*cmStepX.y);
         vec2 relief=clamp((clay.rb-cmValue)*1.82,-.47,.47);
         vec3 dn=(tangent*relief.x+bitang*relief.y)/max(1.0e-7,max(length(tangent),length(bitang)));
         normal=normalize(normal+dn*cmAlpha*winding);
       }
     `)
   }
 }
 const film=m.doorFilm=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,color:0xffffff})
 film.forceSinglePass=true
 film.userData.noShadow=true
 film.customProgramCacheKey=()=>'ChelseaSidelight2'
 film.onBeforeCompile=s=>{
   const vary='varying vec3 doorPos; varying vec3 doorFace; varying vec2 surfaceCoord;\n'
   s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     surfaceCoord=uv;doorPos=(modelMatrix*vec4(position,1.)).xyz;
     doorFace=mat3(modelMatrix)*normal;
   `)
   s.fragmentShader=vary+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 look=normalize(doorPos-cameraPosition),wall=normalize(doorFace);
     vec3 direction=reflect(look,wall);
     float angle=abs(dot(look,wall));
     vec3 projected=doorPos+direction*(21./max(.172,angle));
     vec2 across=vec2(dot(projected.xz,vec2(wall.z,-wall.x)),projected.y);
     vec2 glass=vec2(across.x*.262,across.y*.245);
     float high=19.+4.*sin(across.x*.164);
     vec2 slot=abs(fract(glass)-.5);
     float md=clamp(.56*length(fwidth(glass)),.01,.372);
     float wins=1.-smoothstep(.346-md,.346+md,max(slot.x,slot.y));
     vec3 site=mix(vec3(.193,.14,.11),vec3(.073,.097,.139),wins);
     site=mix(vec3(.146,.164,.179),site,smoothstep(1.61,3.81,projected.y));
     site=mix(site,vec3(.471,.656,.807),smoothstep(high-1.1,high+1.1,projected.y));
     float facing=1.-angle;
     float grain=1.-smoothstep(0.,.035,min(surfaceCoord.x,1.-surfaceCoord.x));
     // Indoor glass passes local height + 2 in V. Reflect the opposite
     // counter, illuminated lintels and the ribbon lights above the aisle.
     // This also keeps the outdoor skyline out of the pastry cases.
     if(surfaceCoord.y>1.5){
       vec2 travel=vec2(dot(direction.xz,vec2(wall.z,-wall.x)),direction.y);
       vec2 local=vec2(dot(doorPos.xz,vec2(wall.z,-wall.x)),surfaceCoord.y-2.);
       vec2 remote=local+travel*7.09/max(.15,angle);
       vec2 bay=abs(fract(remote*vec2(.249,.489))-.5);
       float soft=clamp(length(fwidth(remote))*.55,.051,.363);
       float trim=1.-smoothstep(.35-soft*.3,.427+soft*.3,max(bay.x,bay.y));
       vec3 tint=mix(vec3(.064,.045,.032),vec3(.298,.173,.097),trim);
       tint*=mix(.48,1.,smoothstep(.4,2.15,remote.y));
       float shelf=abs(remote.y-3.246)+.9*max(0.,bay.x-.254);
       tint+=vec3(.762,.589,.368)*(1.-smoothstep(.021,.11+soft,shelf));
       float reach=(5.05-local.y)/max(.019,direction.y);
       float roof=angle*reach;
       vec2 span=abs(fract(vec2((local.x+travel.x*reach)*.215,(roof-1.034)*.391))-.5);
       float top=1.-smoothstep(6.083,7.15,roof);
       float strip=1.-smoothstep(.019,.107+soft*.11,max(span.y,span.x-.371));
       site=mix(tint,vec3(.157,.116,.073)+vec3(.94,.824,.694)*strip,top);
       facing*=.856;
     }
     outgoingLight=site;
     diffuseColor.a=.158+.484*facing*facing+.073*grain;
     #include <opaque_fragment>
   `)
 }
 // Fresnel reflection of a second, distant elevation. The projected bays
 // move across the panes as the player walks, independent of the window
 // displays, and fade towards the end of the view down the street.
 m.retail.customProgramCacheKey=()=>'MeatpackingGlass1'
 m.retail.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 rayCM=(vec4(-vViewPosition,0.)*viewMatrix).xyz;
     vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);
     vec3 unitCM=normalize(rayCM),ref=reflect(unitCM,wn);
     float facing=abs(dot(wn,unitCM));
     vec3 posCM=cameraPosition+rayCM;
     vec3 projected=posCM+ref*(16.7/max(.157,facing));
     vec2 uvCM=vec2(dot(projected.xz,vec2(wn.z,-wn.x))/3.17,projected.y/3.88);
     vec2 slot=abs(fract(uvCM)-.5);
     float blur=clamp(length(fwidth(uvCM))*.5,.019,.28);
     float glass=1.-smoothstep(.305-blur,.305+blur,max(slot.x,slot.y));
     float lit=fract(dot(floor(uvCM),vec2(.2119,.4187)));
     vec3 shopWall=mix(vec3(.15,.079,.057),vec3(.083,.076,.068),step(.72,lit));
     vec3 opposite=mix(shopWall,mix(vec3(.032,.046,.058),vec3(.31,.218,.133),step(.847,lit)),glass);
     opposite=mix(vec3(.114,.143,.153),opposite,smoothstep(2.75,4.42,projected.y));
     opposite=mix(opposite,vec3(.437,.659,.832),smoothstep(17.,19.,projected.y+2.1*sin(uvCM.x*.391)));
     float contrast=smoothstep(.13,.55,facing);
     float edge=.11+.56*pow(1.-facing,3.);
     vec3 shop=outgoingLight+diffuseColor.rgb*vec3(.211,.165,.126);
     outgoingLight=mix(shop,opposite,edge)+vec3(.004,.006,.007)*contrast;
     #include <opaque_fragment>
   `)
 }
 m.water=new k.T.MeshBasicMaterial({color:0xffffff})
 m.water.userData.noShadow=true
 m.water.customProgramCacheKey=()=>'ChelseaCurrent1'
 m.water.onBeforeCompile=s=>{
   s.uniforms.wellTick=k.time||{value:0}
   s.vertexShader='varying vec2 wellUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     wellUV=uv;
   `)
   s.fragmentShader='uniform float wellTick;varying vec2 wellUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float a=wellUV.x*6.283185;
     float g=wellUV.y+wellTick*2.93;
     float x=sin(19.*a+2.4*sin(1.6*g+4.5*a));
     float glints=pow(abs(sin(23.*g+8.*a)*sin(16.*g-3.*x)),6.);
     float tint=.5+.5*sin(7.32*g+11.*a);
     outgoingLight=mix(vec3(.054,.23,.69),vec3(.47,.825,1.),tint*.66+x*.17+.12);
     outgoingLight+=vec3(.59,.66,.68)*glints;
     #include <opaque_fragment>
   `)
 }
 m.ice=new k.T.MeshBasicMaterial({color:0xc5f1ff})
 m.floor.userData.hall=true
 m.floor.customProgramCacheKey=()=>k.eco?'ChelseaOak3e':'ChelseaOak3'
 m.floor.onBeforeCompile=s=>{
   const oak=window.CityParquet?.(k)
   if(!oak)return
   Object.assign(s.uniforms,oak.uniforms)
   s.uniforms.marketForward={value:new T.Vector2(-cos(ry),sin(ry))}
   s.fragmentShader=`uniform vec2 marketForward, oakReady;
     uniform sampler2D oakColor;
     ${k.eco?'':'uniform sampler2D oakNormal;'}
   `+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 st=vMapUv*4.594;
     vec2 rightCM=vec2(-marketForward.y,marketForward.x);
     vec2 board=st.yx*vec2(1.,-1.)/2.29;
     float cmFloor=1.-smoothstep(70.2,72.4,st.y);
     vec2 reliefCM=vec2(0.);
     if(cmFloor>.001){
       vec2 gradS=dFdx(board),gradT=dFdy(board);
       vec2 cells=vec2(1.,35.);
       float shift=floor(.5*board.y);
       vec2 at=board+vec2(fract(shift*.371),0.);
       vec3 grain=textureGrad(oakColor,at,gradS,gradT).rgb;
       float value=dot(grain,vec3(.294,.587,.119));
       grain=mix(grain,vec3(value),.47)*vec3(.771,.829,1.025);
       vec2 rib=abs(fract(board*cells)-.5);
       float joint=1.-.28*smoothstep(.421,.512,rib.y)*(1.-smoothstep(.002,.018,length(gradT)));
       diffuseColor.rgb=mix(diffuseColor.rgb*.54,grain*joint,oakReady.x);
       ${k.eco?'':`reliefCM=(textureGrad(oakNormal,at,gradS,gradT).xy-.5)*2.*oakReady.y;`}
     }
   `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec2 ripple=marketForward*reliefCM.x-rightCM*reliefCM.y;
     normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y)*.68);
   `).replace('#include <opaque_fragment>',`
     float x=st.x,d=st.y;
     float c=d<92.5?0.:d<102.7?-.82:d<121.6?.21:d<151.8?.65:d<175.6?-.67:d<191.6?-3.4:-5.38;
     float w=d<92.5?3.57:d<102.7?4.96:d<121.6?6.39:d<151.8?3.68:d<175.6?6.35:d<191.6?4.28:3.64;
     float rail=abs(x-c);
     float lamp=1.-smoothstep(.12,2.85,length(vec2(rail,mod(d-.671,3.993)-1.9965)));
     float shop=1.-smoothstep(.3,2.4,length(vec2(rail-w+.61,mod(d+.08,3.64)-1.82)));
     float bay=smoothstep(0.,.92,w-rail);
     float pool=1.-smoothstep(1.55,3.1,distance(st,vec2(-1.64,113.31)));
     float door=1.-smoothstep(.2,8.2,min(d,243.6-d));
     vec3 rayCM=(vec4(-vViewPosition,0.)*viewMatrix).xyz;
     float angle=1.-abs(normalize(rayCM).y);
     float sheen=angle*angle*angle;
     vec3 ambientCM=.213*vec3(1.,.77,.54)+.814*lamp*vec3(1.,.819,.59)+.637*shop*vec3(1.,.675,.399);
     float sun=1.-smoothstep(.0,.183,max(rail-2.356,abs(d-31.59)-.786));
     ambientCM+=.93*door*vec3(.86,.95,1.)+.69*pool*vec3(.14,.43,1.);
     ambientCM+=vec3(4.35,3.271,1.959)*sun;
     outgoingLight=outgoingLight*(.54-.289*bay*(1.-door))+diffuseColor.rgb*ambientCM*(.398+.583*sheen)*(.67+.443*bay);
     outgoingLight+=sheen*vec3(.038,.031,.024)*(.49+lamp+shop+1.4*door);
     if(cmFloor>.001){
       // Reflect the real pendant spacing and the clerestory above
       // the clock. Scratch direction follows the photographed grain.
       vec2 look=vec2(dot(rayCM.xz,rightCM),dot(rayCM.xz,marketForward))/max(.28,abs(rayCM.y));
       float spread=.045+min(.36,length(look)*.019);
       vec2 tangent=clamp(reliefCM.yx*vec2(-.93,.71),vec2(-.193),vec2(.193));
       vec2 ceiling=st+look*4.524+tangent*vec2(1.36,4.72);
       float kernel=length(vec2(ceiling.x,.53*(mod(ceiling.y-.674,3.993)-1.997)));
       float width=.212+spread;
       float mirror=1.-smoothstep(.074,width*1.39,kernel);
       float ring=1.-smoothstep(.06,width*4.65,kernel);
       float aisle=1.-smoothstep(2.28,3.677,abs(st.x));
       float heightMask=smoothstep(.13,3.,ceiling.y)*(1.-smoothstep(69.,75.,ceiling.y));
       float above=step(.5,abs(floor((ceiling.y-.674)/3.993)-7.));
       float spanGlow=.55+.42*sin(floor((ceiling.y-.674)/3.993)*4.52);
       vec3 lightPath=vec3(1.,.797,.496)*(.26*ring+.816*mirror)*heightMask*above*spanGlow;
       float planeDist=(31.369-st.y)/(abs(look.y)>.02?look.y:.02);
       float clockX=st.x+planeDist*look.x;
       float glass=1.-smoothstep(.29,1.04,abs(abs(clockX)-2.047));
       float bounce=1.-smoothstep(.45,1.21,abs(planeDist-5.53+tangent.x*2.4));
       lightPath+=vec3(.47,.524,.601)*bounce*(.11+.85*glass);
       float side=look.x<0.?-1.:1.;
       float gap=(3.48-side*x)/max(.026,abs(look.x));
       float along=st.y+look.y*gap;
       float shelves=1.-smoothstep(.08,.57,abs(gap-2.777+tangent.y*3.1));
       float hot=1.-smoothstep(.1,.48,abs(fract(along*.643+3.83*tangent.y)-.5));
       float counter=(1.-smoothstep(.96,2.,abs(along-39.)))*.58+.09;
       if(along>7.&&along<22.||along>40.&&along<63.)counter+=.41;
       lightPath+=vec3(.452,.246,.083)*shelves*counter*(.16+.68*hot);
       // Low grazes pick up warm streaks, while the brick piers darken
       // the varnish at each threshold.
       float distanceCM=min(abs(d-12.54),min(abs(d-31.4),abs(d-51.26)));
       float under=1.-smoothstep(.08,1.26,length(vec2(max(2.418-rail,0.),distanceCM)));
       float edge=smoothstep(2.26,3.793,rail);
       float gloss=clamp(.718+dot(tangent,vec2(1.946,-.667)),.35,1.);
       outgoingLight+=lightPath*gloss*(.113+.627*sheen)*cmFloor;
       float stile=1.-smoothstep(.038,.067,abs(abs(mod(x+.571,1.142)-.571)-.221));
       outgoingLight+=vec3(.352,.267,.121)*sun*(1.-stile*.693)+vec3(.014,.012,.014)*aisle*sheen;
       outgoingLight*=1.-cmFloor*max(.54*under,.46*edge);
     }
     #include <opaque_fragment>
   `)
 }
}

function build(k,b,lod=0){
 const {T,group:G,box:B,rod:R,plane:P}=k,near=lod===0,far=lod>1,r=k.rng(1913)
 const m=far?{}:mats(k,near,b.ry),Y=(lo,hi)=>(lo+hi)*.5
 const unit=new T.BufferGeometry(),pts=new T.Float32BufferAttribute(new Float32Array(12),3),uv=new T.Float32BufferAttribute(new Float32Array(8),2)
 const colors=new T.Float32BufferAttribute(new Float32Array(12),3),color=new T.Color()
 const normal=new T.BufferAttribute(new Float32Array(12),3)
 unit.setAttribute('normal',normal);unit.setAttribute('position',pts);unit.setAttribute('uv',uv);unit.setAttribute('color',colors);unit.setIndex([0,1,2,0,2,3])
 function quad(c,a,b,d,e,u=0,v=0,w=1,h=1,tint=0xffffff){
   pts.setXYZ(0,...a);pts.setXYZ(1,...b);pts.setXYZ(2,...d);pts.setXYZ(3,...e)
   uv.setXY(0,u,v);uv.setXY(1,u+w,v);uv.setXY(2,u+w,v+h);uv.setXY(3,u,v+h)
   if(c?.vertexColors){color.set(tint);for(let i=0;i<4;i++)colors.setXYZ(i,color.r,color.g,color.b)}
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=e[0]-a[0],Y=e[1]-a[1],Z=e[2]-a[2]
   const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,f=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
   for(let i=0;i<4;i++)normal.setXYZ(i,nx*f,ny*f,nz*f)
   k.add(unit,c)
 }
 function face(c,x,y,z,w,h,u=0,v=0,du=1,dv=1,tint=0xffffff){
    const left=x-w*.5,right=x+w*.5,lo=y-h*.5,hi=y+h*.5
    pts.setXYZ(0,left,lo,z);pts.setXYZ(1,right,lo,z);pts.setXYZ(2,right,hi,z);pts.setXYZ(3,left,hi,z)
    uv.setXY(0,u,v);uv.setXY(1,u+du,v);uv.setXY(2,u+du,v+dv);uv.setXY(3,u,v+dv)
    for(let i=0;i<4;i++)normal.setXYZ(i,0,0,1)
    if(c?.vertexColors){color.set(tint);for(let i=0;i<4;i++)colors.setXYZ(i,color.r,color.g,color.b)}
    k.add(unit,c)
 }
 // Reuse the same small planting stones and planter foliage prototypes.
 const stones=new Map()
 function stoneMesh(size,detail){
   if(!stones.has(size))stones.set(size,new T.IcosahedronGeometry(size,detail))
   return stones.get(size)
 }
 function shrubs(x,y,z,width,depth,height,n){
    for(let j=0;j<n;j++){
      const t=2.39996*j,u=x+width*((j+.5)/n-.5),v=z+depth*sin(t)*.26
      const h=height*(.77+.22*(.5+.5*sin(t*2.19))),size=Math.max(.283,width/n*.88)
      for(let l=0;l<3;l++){
        const a=t+l*pi/3,dx=size*cos(a),dz=size*sin(a)
        quad(m.grasses,[u-dx,y,v-dz],[u+dx,y,v+dz],[u+dx,y+h,v+dz],[u-dx,y+h,v-dz],.501,.003,.498,.994,
          [0x9eb970,0xdbcc83,0x91aa67,0x829e79][(l+j)%4])
      }
    }
 }
 const brickface=(x,y,z,w,h,c)=>near?face(m.brick,x,y,z,w,h,0,0,w,h,c):face(c,x,y,z,w,h)
 function glass(x,y,z,w,h,t=0,j=floor(r()*4)){
   face(m.sash,x,y,z,w,h,j*.25+.001,1-(t+1)/9+.001,.248,1/9-.002)
 }
 const sign=(i,x,y,z,w,h)=>{if(near)face(m.signs,x,y,z,w,h,i%4*.25+.001,1.001-(1+floor(i/4))/signRows,.248,1/signRows-.002)}
 function beam(x,y,X,Y,z,h,d,c){B((x+X)/2,(y+Y)/2,z,hypot(X-x,Y-y),h,d,c,0,0,atan2(Y-y,X-x))}
 function range(x,z,X,Z,top,c,bot=-.21){B(Y(x,X),Y(top,bot),Y(z,Z),X-x,top-bot,Z-z,c)}
 const seg=(x,z,X,Z,fn)=>G(Y(x,X),0,Y(z,Z),-atan2(Z-z,X-x),()=>fn(hypot(X-x,Z-z)))
 
 function prism(id,top,c,bot=-.22){
    const p=b.members[id]?.map(([x,z])=>[(x-b.x)*cos(b.ry)-(z-b.z)*sin(b.ry)+Ox,(x-b.x)*sin(b.ry)+(z-b.z)*cos(b.ry)+Oz])
    if(!p?.length)return
    if(T.ShapeUtils.isClockWise(p.map(v=>new T.Vector2(...v))))p.reverse()
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x,top,z]),3))
    g.setIndex(T.ShapeUtils.triangulateShape(p.map(t=>new T.Vector2(...t)),[]).flatMap(([a,b,d])=>[a,d,b]))
    k.add(g,0x706d66)
    for(let j=0;j<p.length;j++){
       const [x,z]=p[j],[u,v]=p[(j+1)%p.length],l=hypot(x-u,z-v)
       if(l<.002)continue
       // Only replace the wall at the loading-bay datum. The exact
       // footprint still owns the storey above and the return walls.
       const a=x*sin(.5125)+z*cos(.5125),b=u*sin(.5125)+v*cos(.5125)
       const line=(id===1080257||id===1080258||id===1012157)?1607.436:
          (id===1012183||id===1012196||id===1012197||id===1012198||id===1080263)?1585.646:0
       // Keep the short return beside the restaurant. Only the long
       // faces (all within 53 mm of the datum) open onto shop floors.
       const sill=near&&line&&abs(a-line)<.08&&abs(b-line)<.08?3.819:bot
       quad(near?m.brick:c,[u,sill,v],[x,sill,z],[x,top,z],[u,top,v],0,0,l,top-sill,c)
    }
 }
 function display(x,w,h,y=.08,z=.084,t=4){
    if(near){
      B(x,y+h*.5,z,w,h,.144,iron)
      face(black,x,y+.192,z+.08,w,.34)
      face(soot,x,y+h-.042,z+.111,w,.071)
    }
    if(near&&t>5){
      const i=(t-6)*2+floor(r()*2)
      face(m.retail,x,y+h*.5+.152,z+.087,w-.148,h-.361,(i%4)*.25+.001,.668-floor(i/4)/3,.248,.331)
    }else glass(x,y+h*.5+.152,z+.087,w-.148,h-.361,t>5?4:t)
 }
 function canopy(w,h,d,c=iron){
   B(0,h,.5*d,w,.164,d,c)
   if(!near)return
   B(0,h-.126,d,w,.102,.086,black)
   let n=ceil(w/3.597)
   for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      B(x,h-.161,d*.5,.061,.206,d,c)
      R(x,h+.024,d-.133,x,h+1.231,.023,.028,c,4)
      B(x,h-.193,d*.819,.238,.043,.124,m.bulb)
   }
 }
 function industrial(w,h,n,N,c,ground=4.7,base=0){
   brickface(0,Y(base,h),.006,w,h-base,c)
   const f=(h-ground-.581)/N,u=w/n
   B(0,h-.111,.129,w+.08,.23,.38,soot)
   B(0,max(base,ground)-.03,.096,w,.247,.269,stone)
   for(let i=0;i<n;i++){
      let x=u*(i+.5)-w/2
      if(near&&i&&w<110)B(x-u*.5,Y(max(ground,base),h),.081,.389,h-max(ground,base),.164,c)
      for(let j=0;j<N;j++){
        let y=ground+f*(j+.5)
        if(y-f*.305<=base)continue
        glass(x,y,.054,u*.784,f*.645)
        if(near&&w<110){
           // Exposed sill front and cap. The hidden rear and end caps of
           // these stone ledges are flush against the masonry.
           const sill=y-f*.328,dx=u*.404
           face(stone,x,sill,.19,dx*2,.112)
           quad(stone,[x-dx,sill+.056,.19],[x+dx,sill+.056,.19],[x+dx,sill+.056,.001],[x-dx,sill+.056,.001])
           face(0xb9997e,x,y+f*.326,.13,u*.803,.096)
        }
      }
   }
 }
 // Two asymmetrical sets of doors share a continuous transom line. The
 // centerline of the playing route falls inside the right pair.
 function card(u,v,w,h,x,y,z,W,H){
   face(m.entrance,x,y,z,W,H,(u+1)/1536,1-(v+h-1)/1024,(w-2)/1536,(h-2)/1024)
 }
 function plate(i,x,y,z,W,H){
   if(i<6)card(512*(i%3),304+240*floor(i/3),512,240,x,y,z,W,H)
   else card(256*(i-6),784,256,240,x,y,z,W,H)
 }
 function entranceBrick(a,b,y0=-.208,y1=3.798,depth=1.126){
   const x=Y(a,b),y=Y(y0,y1),w=b-a,h=y1-y0
   B(x,y,.275-depth*.5,w,h,depth,brick)
   quad(m.brick,[a,y0,.288],[b,y0,.288],[b,y1,.288],[a,y1,.288],a,y0,w,h,0x9b5640)
   for(const s of S){
     const u=x+s*(w*.5+.004),p=s>0?.279:.274-depth,q=s>0?.274-depth:.279
     quad(m.brick,[u,y0,p],[u,y0,q],[u,y1,q],[u,y1,p],s>0?b:-a,y0,depth,h,0x8d513f)
   }
   if(y0<0){
     B(x,.113,.307,w+.029,.164,.097,0x968f85)
     B(x,.208,.31,w+.035,.036,.112,0x58473e)
   }
 }
 function marketPortal(){
   const cap=0x33302f,deep=0x292927,rail=0x524b44
   // Head, sash and fanlight, plus open bronze-trimmed leaves folded
   // against the reveals. The south return widens behind the pier.
   function pair(a,b,l,r,n){
     const c=Y(a,b),w=b-a,u=Y(l,r)
     B(c,2.728,-.047,w,.157,.242,cap)
     B(c,3.729,-.071,w,.117,.216,cap)
     B(c,.134,-.046,w,.056,.584,0x6e6862)
     for(let j=0;j<=n;j++)B(a+w*j/n,3.24,-.028,.051,.877,.099,deep)
     face(m.doorFilm,c,3.241,-.086,w,.882)
     B(c,3.266,-.087,w,.044,.085,deep)
     for(const s of S){
       const x=s<0?l:r
       B(x,1.404,-.063,.106,2.59,.269,deep)
       B(x-.076*s,2.556,-.104,.196,.121,.171,rail)
       const len=(r-l)*.49
       G(x,0,-.174-len*.5,.05*s,()=>{
         // Door glass is transverse to the wall. Folded handles and
         // hinge knuckles are visible when approaching from inside.
         for(const f of S){
           B(0,1.42,len*.46*f,.086,2.513,.076,cap)
           B(0,1.418+f*1.176,0,.085,f>0?.113:.162,len,cap)
           B(0,1.388,len*.445*f,.099,.071,.07,rail)
         }
         G(0,0,0,-s*H,()=>face(m.doorFilm,0,1.431,0,len-.083,2.284))
         B(-.112*s,1.064,-len*.34,.034,.621,.038,bronze)
         B(-s*.081,1.089,0,.042,.063,len-.146,rail)
         for(const y of [.801,1.331])B(-.069*s,y,-len*.34,.107,.027,.032,bronze)
       })
     }
     if(b-r>.42){
       const left=r+.064,right=b-.068,split=b-1.014,W=split-left
       B(split,1.401,-.073,.125,2.544,.153,cap)
       B(b-.037,1.42,-.065,.099,2.566,.237,deep)
       B(Y(left,right),.296,-.056,right-left,.29,.165,deep)
       face(m.doorFilm,Y(left,right),1.564,-.127,right-left,2.313)
       card(1024,0,212,300,Y(left,split),1.539,-.081,W-.104,2.116)
       B(Y(split,right),1.415,-.043,right-split-.06,.041,.062,rail)
       B(split+.174,1.025,.064,.035,.525,.036,bronze)
     }
     B(u,.132,-1.867,(r-l)+.225,.041,1.291,0x373434)
     face(0x584b3e,u,.149,-1.216,r-l,.016)
   }
   entranceBrick(-2.704,-.968)
   entranceBrick(-5.392,-4.817)
   entranceBrick(3.627,5.548)
   B(-1.836,1.914,-.874,1.737,3.774,.054,brown)
   G(-1.836,0,-.909,pi,()=>brickface(0,1.947,.014,1.752,3.798,0xb57959))
   card(774,120,245,184,-1.834,2.762,.352,.694,.51)
   B(-2.047,1.073,.311,.127,.178,.108,rail)
   B(-2.052,1.077,.379,.079,.082,.031,0x857968)
   pair(-4.817,-2.704,-4.716,-2.81,3)
   pair(-.968,3.627,-.852,1.029,7)
   card(1237,0,298,300,4.217,2.341,.351,.462,.469)
   // Wide silvery limestone bands continue across the wall beyond the canopy.
   B(.083,3.951,.063,61.416,.304,.663,0xc4b7a4)
   B(.068,4.027,.366,61.434,.092,.255,0xd3c6b4)
   B(.043,3.809,.366,61.447,.049,.197,0xb8ad99)
   B(.122,4.572,.023,61.518,.976,.479,brown)
   quad(m.brick,[-30.637,4.078,.279],[30.881,4.078,.279],[30.881,5.066,.279],[-30.637,5.066,.279],-30.637,4.078,61.518,.988,0x90503c)
   B(.153,5.088,.224,61.588,.168,.376,0xcdbda4)
   B(.134,5.174,.215,61.64,.044,.51,0xeee2c9)
   B(0,5.858,-.141,26.99,1.424,.25,brick)
   G(0,0,-.281,pi,()=>brickface(0,5.947,0,11.092,1.53,0x9c7359))
   B(-.63,3.769,-1.226,8.623,.151,2.576,0x544337)
   for(let i=-2;i<=1;i++){
     const x=i*2+.294
     B(x,3.674,-1.28,.653,.082,.373,iron)
     B(x,3.625,-1.28,.604,.037,.326,m.light)
   }
   // Aged galvanized grille, projecting lattice supports, exposed
   // suspension pins and bulbs around the cut-out letters.
   const a=-11.067,b=4.402,u=(b-a)/5,c=Y(a,b),z=2.627
   B(c,5.024,z,b-a+.224,.249,.127,0x372e2c)
   B(c,5.124,z+.031,b-a+.24,.059,.177,0x48403d)
   B(c,5.042,1.437,b-a,.045,2.278,0x889b99)
   for(let i=0;i<=5;i++){
     const x=a+u*i
     B(x,4.568,.433,.157,.84,.159,0x352f2e)
     B(x,4.953,1.492,.12,.147,2.306,deep)
     B(x,4.838,1.447,.079,.077,2.276,deep)
     R(x,4.292,.482,x,4.796,2.568,.055,deep,5)
     R(x,4.354,.403,x,4.861,1.009,.04,cap,5)
     for(let j=0;j<5;j++){
       const depth=.508+j*.408,base=4.309+.093*j
       R(x,base,depth,x,4.874,depth,.024,deep,4)
       if(j<4)R(x,base,depth,x,4.868,depth+.411,.026,deep,4)
     }
     if(i<5)for(let j=1;j<3;j++)B(x+.333*j*u,4.986,1.447,.052,.077,2.282,iron)
     if(i>0&&i<5)R(x,5.092,2.545,x,8.61,.394,.016,0x574f46,4)
     for(const y of [4.287,4.588])B(x,y,.514,.067,.069,.061,rail)
   }
   for(let j=0;j<6;j++)B(c,4.998,.478+j*.391,b-a,.046,.021,0x41403d)
   B(-2.138,5.218,2.628,11.754,.066,.181,iron)
   for(let i=0;i<13;i++){
     B(-7.706+i*.939,5.284,2.592,.041,.287,.089,0x352c24)
     B(-7.639+i*.936,5.215,2.74,.067,.055,.043,m.bulb)
   }
   card(0,0,1022,122,-2.138,5.662,2.727,11.981,1.156)
   // Planted troughs on the Buddakan return. Keep both doors clear.
   for(const [i,x] of [4.002,4.821,5.596,6.256].entries()){
     const depth=.693+.116*(i%2),h=[.491,.639,.534,.415][i]
     const stain=[0x735438,0x91472a,0x814938,0x71422c][i]
     R(x,.026,depth,x,h,depth,.369,stain,11)
     R(x,h-.112,depth,x,h+.014,depth,.396,0x885134,11)
     R(x,h+.014,depth,x,h+.027,depth,.371,0x332a21,11)
     R(x,.034,depth,x,.108,depth,.374,0x513221,11)
     const p=window.CityBotanicals?.(k)
     const tall=[1.06,1.52,1.219,.967][i]
     if(p){
       p.spray(4,x,h-.154,depth,.958,tall,i*.283,3,[0xc6dfa3,0xfbffba,0xaecd81,0xacc99c][i])
       p.spray(3,x-.102,h-.132,depth+.117,.97,.642,i*.642,2,0x8dbe74)
       if(i!==1)p.spray(5,x,h+.287,depth+.394,.828,.481,.047*i,1,0xc1d9a9)
     }else shrubs(x,h-.147,depth,.72,.62,tall,7)
   }
   // Small groups beside the entrances.
   guest(2.568,1.019,-1.02,'browse',.024)
   guest(1.799,1.692,2.583,'phone',.024)
   guest(-1.799,1.208,.762,'phone',.024)
   guest(-6.464,1.478,.687,'browse',.024)
   guest(-5.603,1.719,-1.813,'browse',.005)
 }
 function ninthUpper(){
   const c=0x98513d,frame=0x211f1d
   const x0=-30.647,x1=30.98,y0=5.179
   quad(m.brick,[x0,y0,.206],[x1,y0,.206],[x1,15.94,.206],[x0,15.94,.206],
     x0,y0,x1-x0,15.94-y0,c)
   G(-14.637,0,.017,0,()=>industrial(32.1,38,5,7,0x984735,5.05,15.948))
   B(16.231,15.904,.168,29.731,.172,.498,soot)
   for(let i=-4;i<=4;i++){
     const x=1.36+6.317*i,w=4.807
     B(x-w*.5-.697,10.361,.243,.218,10.262,.131,0x995e43)
     for(let j=0;j<2;j++){
       const lo=j?9.805:5.232,hi=j?13.209:8.338,h=hi-lo,y=Y(lo,hi)
       const n=(i*5+j*8+42)%6
       face(m.sash,x,y,.229,w,h,((n%3)*340+3)/1024,1-(768+floor(n/3)*192+189)/1152,334/1024,186/1152)
       B(x,hi+.078,.219,w+.124,.164,.317,0xc1b7aa)
       B(x,lo-.044,.284,w+.123,.082,.336,j?0xab9783:0xe6d8c3)
       face(m.doorFilm,x,y,.304,w-.064,h-.041)
       for(const s of S){
         B(x,lo+(h-.076)*(.5+s*.5)+.035,.331,w-.031,.094,.155,frame)
         B(x+s*(w-.048)*.5,y,.293,.118,h+.034,.183,frame)
         B(x+s*w*.249,y,.317,.106,h-.032,.142,frame)
         for(let u=1;u<=3;u++)
           B(x+s*w*.376,lo+h*.25*u,.32,w*.244,.081,.099,frame)
       }
       if(!j){
         B(x,lo+h*.492,.309,w*.504,.064,.116,frame)
         for(const s of S)B(x+s*(w*.511),8.654,.331,.179,.221,.126,0x615845)
       }else B(x,lo+h*.691,.325,w*.501,.063,.113,frame)
       if((i+j)%3!==0){
         const t=x+w*.5+.352
         B(t,y,.218,.106,h+.802,.22,0x78685a)
         B(t,hi+.229,.317,.14,.153,.283,frame)
       }
     }
   }
 }
 function displayWindows(){
   const spans=[
      [-24.2,-19.35,0,2],[-17.621,-12.841,3,1],[-11.315,-7.562,0,0],[-6.957,-5.392,6,2],
      [5.548,9.616,2,4],[11.54,16.317,1,3],[17.872,22.877,2,3],[24.272,29.17,1,4]
   ]
   for(let i=0;i<spans.length;i++){
     const [a,b,id,kind]=spans[i],x=Y(a,b),w=b-a,right=x>0,n=ceil(w/2.037)
     const frame=right?0x615e59:black
     if(i&&i!==4)entranceBrick(spans[i-1][1],a)
     else if(!i)entranceBrick(-30.638,a)
     if(i===spans.length-1)entranceBrick(b,30.823)
     const h=right?3.127:3.041
     B(x,1.951,-2.461,w+.144,3.921,.178,right?0x261b19:0x694635)
     B(x,3.619,-1.16,w+.134,.209,2.576,0x432f21)
     B(x,.154,-1.104,w+.068,.288,2.62,right?0x423421:0xac957d)
     B(x,.314,-1.079,w-.077,.062,2.638,right?0x735132:cream)
     B(x,.221,.137,w-.024,.253,.264,right?0xafaca4:black)
     for(const s of S)B(x+s*(w*.5-.042),1.923,-1.775,.113,3.361,1.424,right?0x41271e:0xa28a6d)
     if(id===6)plate(6,x,1.932,-2.353,w,3.139)
     else plate(id,x,1.929,-2.356,w-.051,3.16)
     if(i!==3&&i!==4)for(let p=0;p<3;p++){
       const X=x+(p-1)*.258*w
       const y=2.732+.295*sin(1.982*p+i)
       R(X,3.578,-.958,X,y,-.958,.013,black,4)
       R(X,y-.082,-.958,X,y+.052,-.958,right?.165:.237,right?bronze:ivory,8)
       R(X,y-.088,-.958,X,y-.149,-.958,right?.136:.204,m.bulb,8)
     }
     const frameTop=h+.2
     B(x,frameTop,.105,w,.159,.187,frame)
     B(x,3.741,.122,w,.122,.241,frame)
     face(m.doorFilm,x,1.791,.063,w-.042,2.977)
     for(let j=0;j<=n;j++)B(a+j*w/n,1.795,.124,.064,2.979,.175,frame)
     B(x,3.504,-.073,w,.469,.162,black)
     if(!right)card(0,131,770,159,x,3.532,.143,w-.038,.437)
     else{
       face(0x73665a,x,3.535,.088,w-.059,.442)
       for(let j=0;j<=n*2;j++)B(a+j*w/(n*2),3.512,.156,.046,.519,.149,0x958a81)
     }
     if(kind===1){
       // A shop-in-shop florist beneath the warm pool of pendant light.
       B(x,.517,-.647,w-.313,.291,1.014,wood)
       const bunch=window.CityBotanicals?.(k)
       for(let j=0;j<6;j++){
         const u=x+(j-2.5)*w*.143,H=.818+.243*sin(j*2.197)
         B(u,H,-.742,w*.107,.32,.356,0xaa7252)
         if(bunch)bunch.spray(j%5,u,H+.117,-.731,w*.157,.785+.1*sin(j),.51*j,2)
         else shrubs(u,H+.121,-.731,w*.1,.273,.466,3)
       }
     }else if(kind===0||kind===2){
       if(i===3){
         B(x,.638,-.475,w-.335,.574,.864,wood)
         B(x,.953,-.475,w-.245,.041,.914,stone)
         B(x,1.236,-.444,.511,.509,.334,0xc7794a)
         continue
       }
       const a=kind===0?6:7
       B(x-.784,1.977,-1.722,1.944,2.696,.115,0x86543a)
       plate(a,x-.784,1.978,-1.652,1.816,2.562)
       B(x+.66,.519,-.829,1.972,.348,1.052,0xb7a488)
       for(let j=0;j<3;j++){
         const u=x+.701+(j-1)*.532,dy=.378+j*.323
         B(u,.703+dy/2,-.856,.482,dy,.551,[0xa66a43,0x847364,0xcfbb9d][j])
         const tint=[0x7f4927,0xb46845,0x6c3923][j]
         B(u,.877+dy,-.854,.418,.331,.199,tint)
         B(u,.961+dy,-.739,.409,.112,.037,0x773f26)
         for(const s of S)B(u+s*.103,1.088+dy,-.842,.026,.135,.038,0x9b7433)
         B(u,1.149+dy,-.842,.222,.036,.037,0x825a2a)
       }
     }else if(kind===3){
       B(x,1.004,-1.188,w-.442,.126,1.101,wood)
       B(x,.643,-1.147,.321,.814,.629,black)
       for(let j=-1;j<=1;j++){
         const u=x+j*.982
         B(u,1.094,-1.188,.341,.058,.38,ivory)
         R(u+.261,1.058,-1.273,u+.261,1.301,-1.273,.061,m.bulb,8)
         B(u-.296,.597,-.461,.672,.455,.402,0x6b3129)
         B(u-.297,.841,-.279,.696,.816,.097,0x73433b)
       }
     }else{
       for(let j=0;j<=8;j++){
          const X=x+(j/8-.5)*(w-.231)
          B(X,1.771,-.77,.061,2.946,.063,0x856955)
          B(X,1.079,-.769,.241,.041,.072,0xb7a487)
       }
       for(const y of [.68,2.26,2.93])B(x,y,-.773,w,.048,.083,0x6b533d)
       if(i===4){
         for(const s of S){
           B(x+.181*s,1.476,-.703,.054,.933,.057,bronze)
           B(x+.181*s,1.948,-.768,.052,.052,.143,bronze)
         }
       }
     }
   }
   sign(7,-16.353,3.328,.296,5.612,.392)
   sign(8,13.987,3.557,.291,3.531,.303)
 }
 function factory(){
   // Keep the complete elevated track clearance. The viaduct owns the posts,
   // underside and steel support beams here, including the west fascia.
   range(195.75,1219.91,439.35,1282.27,14.72,brick,14.1)
   range(213.86,1219.92,439.35,1282.27,14.1,brick,near?6.649:-.21)
   if(near){
     range(195.75,1219.92,X-2.477,Z-13.5,6.649,brick)
     range(195.75,Z+13.5,X-2.477,1282.27,6.649,brick)
   }else range(195.75,1219.92,213.86,1282.27,6.649,brown)
   range(195.75,1219.91,439.35,1282.27,15.94,brick,14.72)
   range(195.75,1219.91,400.8,1282.27,25.5,brick,15.94)
   range(400.8,1249.72,439.35,1282.27,25.5,brick,15.94)
   for(let [x,z,u,v,h] of [[195.75,1219.91,226,1282.27,29.4],[226,1254.2,269.9,1282.27,29.4],
    [250.35,1219.91,325.07,1247.45,34.6],[325.07,1219.91,350.79,1282.27,34.6],[350.79,1219.91,370.54,1252.94,29.4],
    [350.79,1257.44,408.79,1282.27,29.4],[408.79,1249.72,439.35,1282.27,38]]){
      range(x,z,u,v,h,brown,25.5)
      range(x-.024,z-.038,u+.024,v+.043,h+.151,soot,h)
   }
   range(432.46,1275.22,439.35,1282.27,42.9,brick,38)
   range(408.79,1251.03,427.22,1282.27,40.4,brown,38)
   B(X+sillDepth/2,-.106,Z,sillDepth,.26,18.593,0x918982)
   if(far)return
   for(let [x,u,h,n] of [[195.75,226,29.4,7],[226,269.9,29.4,9],[269.9,325.07,25.5,11],[325.07,350.79,34.6,6],[350.79,408.79,29.4,12],[408.79,439.35,38,6]]){
      seg(x,1282.29,u,1282.29,w=>{
         industrial(w,h,n,Math.round((h-4.75)/4.303),0x994931,4.75,x===195.75?14.1:0)
         if(x>195.75)for(let i=0;i<n;i++)display((i+.5-n/2)*w/n,w/n-.568,4.312,.09,.075,i%4?7:11)
         if(near&&x>195.75&&u<431)canopy(w-.18,4.303,1.54)
      })
   }
   for(let [x,u,h,n] of [[195.75,226,29.4,7],[226,250.35,25.5,5],[250.35,350.79,34.6,21],[350.79,370.54,29.4,4],[370.54,400.81,25.5,6],[400.81,439.35,15.94,8]]){
      seg(u,1219.906,x,1219.906,w=>{
         industrial(w,h,n,Math.round((h-4.72)/4.22),0x994c36,4.72,x===195.75?14.1:0)
         if(x>195.75)for(let i=0;i<n;i++)display((i+.5-n/2)*w/n,w/n-.593,4.184,.09,.075,i%3?11:9)
      })
   }
   seg(195.743,1219.91,195.743,1282.27,w=>industrial(w,29.4,13,6,0x904737,4.83,14.1))
   seg(400.83,1249.72,400.83,1219.91,w=>industrial(w,25.5,7,5,0x804737,4.71,15.94))
   // Preserve clear running width in the viaduct shed. Views from the deck
   // look in through the old factory clerestory above the loading doors.
   seg(213.847,1220.08,213.847,1282.21,w=>{
      industrial(w,14.04,12,2,0x8f4c38,5.019,6.699)
      for(let i=0;i<12;i++){
         const x=(i-5.5)*w/12
         if(!near)continue
         B(x,9.187,.271,5.002,.206,.381,iron)
         B(x,9.424,.194,5.002,.059,.263,stone)
         B(x,12.998,.238,5.167,.226,.279,iron)
         if(i%3===0)B(x-2.298,10.348,.291,.131,7.254,.129,black)
      }
      sign(36,7.747,12.44,.314,8.366,.562)
   })
   range(226.23,1219.97,250.3,1254.21,25.628,0x696563,25.505)
   range(269.92,1247.6,325.061,1282.23,25.621,0x696563,25.505)
   range(370.56,1219.94,400.73,1257.27,25.621,0x696563,25.505)
   range(400.85,1219.94,439.33,1249.66,16.064,0x696563,15.944)
   for(let i=0;i<22;i++){
      let x=227+r()*136,z=i%2?1267.3:1234.87,y=25.55
      if(x<270&&i%2)y=29.47
      if(x>250&&x<350.79&&(!(i%2)||x>325))y=34.79
      if(x>350.79)y=29.53
      B(x,y+.892,z,3+r()*2.7,1.765,2.33,stone)
      if(near)B(x,y+1.722,z,4.46,.204,1.92,soot)
   }
   G(X,0,Z,H,()=>{
      if(near)ninthUpper()
      else for(let [x,w,h,n,N] of [[-14.637,32.1,38,5,7],[16.713,30.574,15.94,5,2]]){
         G(x,0,.016,0,()=>industrial(w,h,n,N,0x984735,5.05,5.03))
      }
      B(-27.41,20.642,.467,6.338,40.271,.939,brick)
      brickface(-27.41,21.69,.957,6.338,42.291,0x924536)
      B(-27.45,42.861,.512,7.119,.37,1.645,stone)
      for(let x of [-30.43,-24.47])B(x,22.991,1.026,.291,39.102,.177,cream)
      for(let [i,h] of [16.08,20.793,25.51,30.23].entries())for(let x of i%2?[-18.114,-5.456]:[-23.64,-11.68,.299]){
         const w=x>0?5.712:11.093
         B(x,h,.432,w,1.348,.336,patina)
         B(x,h+.624,.586,w+.036,.079,.196,0x889d99)
         B(x,h-.641,.561,w+.033,.077,.183,0x364544)
         if(near)for(let u=1;u<8;u++)B(x+(u/8-.5)*w,h,.604,.02,1.233,.024,0x4d5c5a)
      }
      if(!near){
         B(.067,2.071,.136,61.606,4.293,.251,brick)
         for(let s of S)for(let i=0;i<5;i++)glass(s*(3.22+i*6.023),1.933,.29,4.569,3.692,4)
         B(-3.301,5.024,1.409,15.621,.202,2.612,iron)
         B(0,4.398,.073,61.807,1.271,.391,brick)
         B(0,3.975,.229,61.811,.214,.291,stone)
         sign(7,-16.353,3.328,.296,5.612,.392)
      }else{
         G(-27.443,0,.99,0,()=>{
            B(0,10.187,.129,3.947,9.527,.163,black)
            sign(9,0,10.501,.225,3.645,.839)
            sign(1,0,7.271,.221,1.368,.871)
         })
      }
      if(near)k.phases(marketPortal,displayWindows,hallSteel,hall,hallGuests,concourse)
   })
 }

 // Northlights and rolled ironwork through the biscuit factory.
 // Vases, low crates and hanging sprays follow the recessed footprint
 // already reserved in the collision model for the eastern shop.
 function florist(x,w){
   const p=window.CityBotanicals?.(k),flower=(...a)=>p?.spray(...a),rand=k.rng(9241)
   B(x,3.529,-2.747,w-.33,.159,5.442,0x5f4533)
   B(x,.121,-2.776,w-.452,.029,5.49,0x6e5949)
   for(const s of S)G(x+s*(w*.5-.368),0,-2.717,-s*H,()=>{
     brickface(0,1.846,.028,5.437,3.362,0xa96a48)
     for(const y of [.837,1.623,2.497]){
       B(0,y,.262,4.738,.087,.456,0x8a5837)
       B(0,y-.057,.46,4.623,.024,.035,m.bulb)
       for(let i=-3;i<=3;i++){
         const X=i*.65,h=.139+rand()*.126
         R(X,y+.037,.267,X,y+h,.267,.124,i%2?0xad7041:0xd4cfc1,7)
         flower((i+8+Number(y>1))%5,X,y+h-.059,.271,.54,.49,rand()*.37,2)
       }
     }
     for(let i of [-1,0,1])B(i*2.138,1.833,.053,.084,3.162,.157,black)
   })
   // Airy floral installation with trailing greenery suspended from rods.
   for(let j=-3;j<=3;j++){
     const u=x+j*1.108
     R(u,2.855,-1.302,u,3.471,-1.302,.021,0x30251c,5)
     R(u-.564,2.946,-1.302,u+.567,2.946,-1.302,.156,0x273725,6)
     for(let a=0;a<2;a++){
        const xx=u+(a-.5)*.491
        flower((j+3+a)%3,xx,2.78,-1.18,.592,.62+rand()*.184,(a-.5)*.762,2)
        flower(j%2?3:4,xx,2.597,-1.396,.862,.759,.385,2,0xe8f1bf)
     }
     flower(5,u,3.052,-.951,1.277,.589+rand()*.443,rand()*.18,1)
     R(u+.213,3.438,-.612,u+.213,2.594,-.612,.012,black,4)
     R(u+.213,2.541,-.612,u+.213,2.624,-.612,.045,0xa38a55,6)
     k.add(stoneMesh(.071,1),m.bulb,new T.Matrix4().makeTranslation(u+.213,2.479,-.612))
   }
   for(let j=-2;j<3;j++){
     const u=x+j*1.547
     B(u,.518,-4.609,1.493,.729,.762,wood)
     B(u,.927,-4.608,1.534,.09,.781,0x996e55)
     B(u,.754,-4.219,1.437,.149,.064,0x65452d)
     for(let a=-1;a<=1;a++){
       const xx=u+.479*a
       R(xx,.953,-4.53,xx,1.358,-4.53,.166,0x5b6463,9)
       flower((a+j+6)%5,xx,1.281,-4.536,.696,.739+rand()*.246,rand()*1.8,2)
     }
   }
   for(const [X,Z] of [[x-3.436,-2.604],[x-3.794,-.898],[x+3.952,-1.271]]){
     B(X,.521,Z,.783,.805,.915,0x573821)
     B(X,.952,Z,.83,.071,.966,0xbf9263)
     for(const t of S){
       R(X,.971,Z+t*.202,X,1.257,Z+t*.202,.183,0x9c968a,9)
       flower(t<0?0:1,X,1.207,Z+t*.213,.71,.786,.224,2)
     }
   }
   guest(x+.057,-3.743,-.361,'clerk')
   guest(x+2.351,-.578,1.883,'browse')
 }
 // Rosewood glasses cases and opal rings. Rings are built from flat
 // facets, with a different tint on the underside of the shade.
 function spectacleRoom(x,w){
   for(let i=-1;i<=1;i++){
     const d=-1.096-1.467*(i+1)
     const Y=3.059
     R(x,3.049,d,x,3.627,d,.023,0x423322,5)
     for(const r of [.486,.949]){
       const side=(i,t,y)=>[x+sin(i*pi/10)*t,y,d+cos(i*pi/10)*t]
       const y=Y+.124*(r>.7?1:0)
       const rad=r*(r>.7?.733:1)
       for(let j=0;j<20;j++){
         const wall=(low,high,k)=>quad(k,side(j,rad,low),side(j+1,rad,low),side(j+1,rad,high),side(j,rad,high))
         wall(y-.139,y+.089,m.light)
         wall(y+.089,y+.118,0x39251b)
         wall(y-.162,y-.139,0x473023)
         quad(m.bulb,side(j+1,rad,y-.159),side(j,rad,y-.159),side(j,.11,y-.159),side(j+1,.11,y-.159))
         if(j%5===0)R(...side(j,rad+.003,y-.153),...side(j,rad+.003,y+.101),.021,0x573321,4)
       }
     }
   }
   B(x,1.887,-5.035,w-.751,2.971,.197,0x392519)
   // The rear doorway is framed by the lit cabinets. Vintage cases
   // sit over shallow banks of sample drawers with brass finger pulls.
   B(x,1.665,-4.83,3.735,2.98,.136,0x231916)
   plate(8,x,1.835,-4.741,1.734,2.357)
   for(const s of S){
     const u=x+s*1.345
     B(u,1.432,-4.706,.839,2.344,.132,0x55321c)
     face(m.stock,u,1.948,-4.631,.746,1.217,s<0?.001:.752,.501,.247,.497)
     B(u,1.247,-4.707,.851,.074,.496,0xebc78c)
     B(u,2.619,-4.555,.869,.046,.104,m.light)
   }
   B(x,3.015,-4.508,2.739,.577,.137,0x352217)
   sign(2,x,3.027,-4.428,2.636,.489)
   for(let t of [-3,-2,2,3]){
     const u=x+t*1.248
     B(u,.642,-4.732,1.214,.982,.455,0x553322)
     B(u,1.168,-4.726,1.233,.074,.494,0xffeed5)
     for(let j=-2;j<=2;j++)for(let r=0;r<3;r++)B(u+j*.206,.411+r*.275,-4.479,.081,.026,.067,0xf4d68e)
     B(u,2.004,-4.782,1.157,1.567,.203,0x8d5c31)
     face(m.stock,u,2.004,-4.666,1.088,1.453,((t+4)%4)*.25+.001,.501,.248,.497)
     B(u,2.791,-4.745,1.161,.039,.291,m.bulb)
     B(u,2.888,-4.748,1.242,.126,.38,0x8c633c)
   }
   const xx=x+3.36
   B(xx,.648,-2.624,1.585,1.02,1.924,0x462718)
   B(xx,1.189,-2.624,1.626,.068,2.026,0xecdab7)
   B(xx,.679,-1.648,1.46,.817,.063,0xe4ca98)
   sign(2,xx,.669,-1.601,1.395,.518)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const u=xx+i*.413,d=-2.684+.451*j
     B(u,1.236,d,.364,.03,.338,0x6e3b25)
     B(u,1.262,d,.279,.032,.224,0xd1c2aa)
     for(const s of S)R(u+s*.061,1.283,d,u+s*.061,1.309,d,.051,0x432a23,7)
     B(u,1.297,d,.056,.014,.018,0x473329)
   }
   face(m.doorFilm,xx,1.372,-1.627,1.581,.357,0,3.1935,1,.357)
   for(let a of S)B(xx+a*.79,1.372,-1.612,.025,.367,.038,0x604734)
   B(xx,1.559,-1.627,1.62,.034,.047,0x604734)
   guest(x-.751,-3.826,.176,'clerk')
   guest(x+2.158,-1.194,2.594,'browse')
 }
 // Yellow café chairs and the standing ledge seen opposite the supply
 // pipe. Seats face into the aisle. Their round tables alternate with
 // them, avoiding both the entry from the east and the clock opening.
 function hallGuests(){
   const ochre=0xd59e18,dark=0x513617
   for(let i=0;i<4;i++){
     const d=25.393+i*1.447
     G(3.137,0,-d,-H+(i%2?.066:-.117),()=>{
       B(0,.561,0,.419,.045,.422,ochre)
       for(const s of S){
         R(s*.193,.125,.156,s*.193,.573,-.132,.023,ochre,5)
         R(s*.193,.125,-.174,s*.193,.555,.142,.023,ochre,5)
         R(s*.193,.546,-.139,s*.193,.959,-.201,.022,ochre,5)
         R(s*.186,.147,.151,s*.186,.147,-.166,.021,dark,5)
         B(s*.191,.538,0,.038,.048,.409,0xaf7314)
       }
       B(0,.977,-.211,.403,.059,.042,ochre)
       B(0,.859,-.184,.39,.117,.056,ochre,.0,.15)
       R(-.196,.29,.067,.196,.29,.067,.023,ochre,5)
       if(i!==2)guest(0,.028,-.028,'diner',.108,.477,i%2?.128:-.127)
     })
     if(i===3)break
     const z=-d-.726
     R(3.149,.105,z,3.149,.162,z,.239,0x342823,9)
     R(3.149,.157,z,3.149,.876,z,.035,0x3c332e,6)
     R(3.149,.838,z,3.149,.88,z,.312,0xa1642c,12)
     R(3.149,.879,z,3.149,.897,z,.311,0xc6934c,12)
     R(3.133,.892,z+.049,3.133,1.032,z+.049,.053,ivory,7)
     R(3.133,1.024,z+.049,3.133,1.047,z+.049,.057,iron,7)
     if(i!==1)B(3.048,.917,z-.092,.19,.031,.145,0xe5cba2,1.1)
   }
   for(const [x,d,yaw,kind] of [
     [2.023,4.627,1.84,'phone'],[-2.896,8.581,-1.873,'browse'],
     [2.364,10.657,-1.203,'browse'],[1.517,10.214,1.805,'phone'],
     [1.833,15.645,-.599,'photo'],[-2.363,17.311,-1.539,'browse'],
     [2.686,19.526,1.395,'order'],[2.147,20.101,1.611,'order'],
     [-2.227,28.921,-.844,'photo'],[1.819,33.479,-.666,'phone'],
     [2.058,36.382,1.534,'browse'],[-2.889,38.171,-1.853,'order'],
     [-2.237,37.281,-1.514,'order'],[-1.639,44.082,-.767,'browse'],
     [1.973,47.358,.747,'photo'],[2.751,55.395,1.311,'order'],
     [-2.86,66.651,-1.68,'browse'],[2.524,68.511,1.022,'order']
   ])guest(x,-d,yaw,kind)
 }
 function hallSteel(){
   for(const s of S){
      const x=s*3.263
      for(const y of [3.662,4.082]){
        B(x,y,-36.83,.287,.069,73.49,0x3b3230)
        B(x-.092*s,y+.047,-36.81,.041,.031,73.486,0x93775c)
      }
      B(x+.039*s,3.876,-36.821,.076,.401,73.525,0x51413a)
      R(1.839*s,5.51,-.399,1.839*s,5.51,-72.543,.107,s>0?0x745332:0x4d3b31,7)
      for(let j=0;j<25;j++){
        const z=-1.957-2.875*j
        B(x,3.845,z,.26,.53,.098,0x413635)
        B(x,3.773,z,.27,.227,.192,0x57483f)
        B(x,3.61,z,.213,.093,.394,0x3c322a)
        B(x-.135*s,3.818,z,.036,.054,.064,bronze)
        if(k.eco&&j%2)continue
        R(1.839*s,5.511,z-.079,1.839*s,5.511,z+.094,.139,0x403530,6)
        R(2.933*s,4.362,z,2.933*s,5.483,z,.034,0x694639,5)
        B(2.944*s,4.572,z,.651,.064,.067,0x693f24)
        B(x-.115*s,4.271,z,.154,.18,.161,0x382d29)
        B(2.053*s,5.642,z,.553,.091,.092,0x83532d)
        if(j%2===0)R(2.933*s,4.881,z,3.393*s,5.624,z,.039,0x564436,5)
      }
      // Ribbed silver sheeting, with clerestory bars visible from below.
      for(let i=0;i<24;i++){
        const z=-1.659-i*3.019
        B(s*3.44,5.06,z,.081,.747,.077,0x352b29)
        B(s*3.42,5.34,z,.086,.091,2.923,0x3e3330)
        if(!k.eco){
          B(s*3.438,5.087,z+.91,.047,.682,.037,0x45362b)
          B(s*3.438,5.087,z-.911,.047,.683,.037,0x45362b)
        }
      }
      for(let j=0;j<7;j++)B((.741+j*.396)*s,6.35-(.74+j*.396)*.243,-36.8,
        .073,.055,73.113,0x796f60,0,0,-s*.237)
   }
   for(let j=0;j<17;j++){
     const z=-2.671-3.993*j
     for(const s of S){
       B(s*2.54,5.525,z,.298,.241,.156,0x312e2b)
       B(s*1.451,5.734,z,.054,.373,.055,0x453d33)
       B(s*3.319,5.478,z,.192,.289,.178,0x5d4430)
     }
     B(0,5.596,z,.39,.242,.152,0x423930)
     if(j===7)continue
     R(0,5.418,z,0,5.277,z,.095,0x715b4e,7)
     R(0,4.863,z,0,4.956,z,.091,0x272724,8)
     R(0,4.647,z,0,4.676,z,.341,0x705e4c,12)
     if(j%3===1||j===7)R(-3.429,4.821,z-.32,3.417,4.821,z-.32,.052,0x932c1d,7)
   }
 }
 function hall(){
   let cone
   const first=-.345,last=end+.29
   B(0,-.014,-Y(first,last),26.989,.165,last-first,soot)
   quad(m.floor,[-13.495,.108,-first],[13.495,.108,-first],[13.495,.108,-last],[-13.495,.108,-last],
     -13.495,first,26.99,last-first)
   B(0,6.523,-36.895,18.55,.242,73.845,0x9e866e)
   for(let s of S){
      if(s>0)B(3.752,2.453,-3.033,.317,4.835,6.075,brick)
      else{
        B(-5.194,2.425,-1.782,.254,4.731,3.605,brick)
        seg(-5.067,-3.585,-3.563,-5.471,w=>{
           B(0,2.418,-.089,w+.084,4.714,.164,brick)
           brickface(0,2.221,.011,w+.021,4.352,0xa66742)
           B(0,.29,.099,w+.023,.356,.187,soot)
           B(0,1.914,.091,1.272,1.353,.128,iron)
           card(1237,0,298,300,0,1.921,.17,1.213,1.287)
        })
        B(-3.711,2.345,-5.727,.242,4.511,.605,brick)
      }
      B(s*9.16,3.285,-38.064,.36,6.577,71.41,brown)
      B(s*4.719,5.938,-36.885,3.013,.271,73.737,soot,0,0,-s*.311)
      B(s*2.174,5.978,-36.901,3.221,.121,73.811,stone,0,0,-s*.237)
      B(s*1.413,6.063,-36.915,.17,.043,73.713,0xb5b7a8,0,0,-s*.237)
      for(const d of [7.854,21.571,30.673,39.798,58.323]){
         const span=d===30.673?6.317:2.372
         B(s*1.397,6.019,-d,.267,.052,span,d===30.673?m.light:0xbebdaa,0,0,-s*.237)
      }
      B(s*3.404,4.348,-36.887,.242,.357,73.701,brown)
      B(s*3.332,4.221,-36.887,.288,.074,73.689,black)
      B(s*3.321,4.624,-36.901,.072,.076,73.685,iron)
      for(let i=0;i<3;i++){
         const t=s*(2.759+i*.207)
         R(t,4.732,-.113,t,4.732,-72.691,.082,i===2?red:soot,6)
      }
      G(s*3.545,0,-36.707,-s*H,()=>{
         brickface(0,5.369,0,73.29,2.21,0xb7895e)
         for(let i=0;i<24;i++){
            const x=(i-11.5)*3.031
            glass(x,5.024,.019,2.893,.653,3)
            B(x,4.583,.057,.078,.572,.138,iron)
         }
      })
   }
   for(let i=0;i<18;i++){
      let z=-2.671-i*3.993
      B(0,5.554,z,7.081,.081,.088,iron)
      for(let s of S){
         beam(0,6.372,s*3.486,5.548,z,.129,.137,soot)
         beam(0,5.559,s*1.546,5.981,z,.043,.058,soot)
         B(s*2.98,4.528,z,.812,.063,.061,iron)
      }
      B(0,5.977,z,.056,.854,.063,iron)
      if(i===7)continue
      R(0,5.463,z,0,4.783,z,.018,iron,4)
      k.add(cone??=new T.CylinderGeometry(.102,.323,.188,10),soot,new T.Matrix4().makeTranslation(0,4.736,z))
      R(0,4.607,z,0,4.65,z,.263,m.bulb,10)
   }
   for(let [j,d] of arches.entries())G(0,0,-d,0,()=>{
      // The clock wall was opened an irregular course at a time. The brick
      // bond stays in register across both jambs and the narrow keystone.
      if(j===1){
        const span=3.721,courses=48,dy=5.21/courses
        for(const s of S){
          for(let i=0;i<courses;i++){
            const t=(i+.5)/courses,y=.105+i*dy
            const radius=2.425*(1-t**2.275)**.563+.047
            const cut=Math.round(radius*19)/19+.047*sin(i*12.33+s*44)
            const a=s===1?cut:-span,b=s===1?span:-cut,u=.323+.015*sin(i*33.01+s*61.72)
            for(const f of S){
              const A=f>0?a:b,B=f>0?b:a
              quad(m.brick,[A,y,f*.312],[B,y,f*.312],[B,y+dy,f*.312],[A,y+dy,f*.312],
               A,y,B-A,dy,0xac7851)
            }
            B(s*(cut+.074),y+dy*.51,0,.151,dy*.936,2*u,[0xa46b45,0xa97b53,0x996b51,0xac7148,0x8a543d][i%5])
          }
          for(let f of S)G(0,0,.313*f,f<0?pi:0,()=>{
            B(2.811*s,3.213,.063,.226,.272,.105,bronze)
            B(2.811*s,3.218,.134,.193,.249,.059,m.bulb)
            B(2.812*s,3.343,.156,.264,.046,.281,black)
            B(2.811*s,3.067,.134,.244,.066,.226,0x473322)
          })
        }
        B(0,5.84,0,7.441,1.05,.593,brown)
        for(const f of S)G(0,0,.312*f,f<0?pi:0,()=>{
          quad(m.brick,[-span,5.315,0],[span,5.315,0],[span,6.387,0],[-span,6.387,0],-span,5.315,2*span,1.072,0xac7851)
        })
        const u=.324,y=4.047,h=.673
        B(2.678,4.561,.426,.13,1.114,.174,iron)
        B(1.457,4.733,h,2.739,.096,.128,0x2f2927)
        beam(1.013,4.721,2.705,4.089,h,.088,.081,iron)
        beam(1.165,4.741,2.69,5.313,h,.047,.054,0x332e2b)
        for(const s of S)R(u+.116*s,4.51,h,u+.116*s,4.747,h,.021,bronze,5)
        R(u,y,h-.144,u,y,h+.146,.579,0x28221d,32)
        R(u,y,h-.12,u,y,h+.115,.603,0x55442c,32)
        for(const s of S)G(u,y,h+s*.164,s<0?pi:0,()=>face(m.clock,0,0,0,1.178,1.178))
        return
      }
      for(let s of S){
         B(s*3.203,1.279,0,1.69,2.517,.543,0x9c6b4e)
         brickface(s*3.203,1.266,.284,1.69,2.491,0xc68658)
         B(s*3.125,.211,0,1.756,.33,.613,brown)
         for(let i=0;i<13;i++){
            const x0=2.355*Math.sqrt(1-i*i/169),x1=2.355*Math.sqrt(1-(i+1)**2/169)
            const u=max(.381,(x0+x1)*.5),y=2.512+i*.216
            B(s*(u+4.064)/2,y+.111,0,4.064-u,.223,.547,0x9a6548)
            brickface(s*(u+4.064)/2,y+.111,.283,4.064-u,.217,0xbd7c4d)
            B(s*(u+.091),y+.108,0,.222,.196,.621,i%3?0x975e3f:0x78492f)
         }
      }
      B(0,5.954,0,8.068,1.291,.542,brown)
      brickface(0,5.953,.281,8.07,1.29,0xbe8352)
   })
   function poster(x,y,z,i){
      B(x,y,z,1.176,1.463,.043,black)
      B(x,y,z+.028,1.097,1.394,.039,ivory)
      face(m.poster,x,y,z+.059,.896,1.138,(i%4)*.25+.001,.501-floor(i/4)*.5,.248,.498)
   }
   function closeDisplay(x,w,id){
     const apparel=id===7,bar=id===8,popup=id===41,cookies=id===3||id===5
     const glass=0x564435,dark=0x34251d
     if(apparel||bar){
       // The south window is apparel. On the north side the illuminated
       // bottle wall, stools and host station belong to a restaurant.
       const glassW=w-.441
       B(x,.22,-1.637,glassW,.194,3.462,0x583a27)
       B(x,3.519,-1.643,glassW,.126,3.341,dark)
       for(const s of S)B(x+(w*.5-.353)*s,1.916,-1.623,.174,3.246,3.291,0x4b3124)
       if(bar){
         B(x,.798,-.709,w-.555,1.112,.667,0x352522)
         B(x,1.351,-.691,w-.522,.101,.753,0x735d45)
         B(x,1.395,-.68,w-.464,.037,.776,0x453b31)
         for(let j=0;j<4;j++){
            const u=x+(j-1.5)*1.271
            B(u,.839,-.336,1.049,.853,.033,0x4f3325)
            B(u,.814,-.312,.918,.702,.022,0x67412c)
            R(u,3.511,-1.211,u,2.501,-1.211,.014,0x743e28,5)
            R(u,2.371,-1.211,u,2.618,-1.211,.131,0x7e3321,9)
            R(u,2.338,-1.211,u,2.432,-1.211,.126,m.bulb,9)
            B(u,2.938,-3.062,1.268,.061,.22,0xad8662)
            B(u,2.919,-3.061,1.189,.042,.227,m.bulb)
            R(u-.192,1.414,-.647,u-.192,1.446,-.647,.126,ivory,8)
            for(let r=0;r<2;r++){
              const Z=-.828+r*.159
              R(u+.213,1.424,Z,u+.213,1.742,Z,.068,[0x61361c,0x294337][r],6)
              R(u+.213,1.729,Z,u+.213,1.875,Z,.033,0x345035,6)
              B(u+.213,1.571,Z+.069,.102,.127,.017,0xdbbd88)
            }
         }
         guest(x-.816,-1.751,.187,'clerk')
         B(x+1.746,1.608,-.647,.421,.36,.064,iron,0,-.079)
         B(x+1.746,1.582,-.59,.354,.284,.051,0x524137)
       }else{
         for(let i=-1;i<=1;i++){
           const u=x+i*1.72
           if(!i)continue
           B(u,1.682,-2.212,1.446,2.218,.078,0x77503b)
           plate(i<0?7:6,u,1.681,-2.16,1.353,2.078)
         }
         B(x,.407,-.875,w-.512,.192,1.124,0xf1dbad)
         for(let j=0;j<5;j++){
           const u=x+.859*(j-2),h=.387+.274*(j%3)
           B(u,.495+h*.5,-.821,.716,h,.711,0xa57451)
           if(j%3===2){
              window.CityBotanicals?.(k)?.spray(3,u,.419+h,-.714,.938,.675,.339,2)
              R(u,.488+h,-.794,u,.714+h,-.794,.179,0xb86337,8)
           }else{
              for(let p=0;p<4;p++)B(u,.573+h+.11*p,-.772,.456+p*.038,.109,.343,
                [0x432522,0xac8b61,0x6e5e55,0xdac89e][(p+j)%4],.122*(j-p))
           }
         }
         face(m.doorFilm,x,1.911,.015,glassW,3.204,0,2.309,1,3.204)
         for(let i=-2;i<=2;i++)B(x+i*glassW*.25,1.923,.075,.058,3.434,.115,0x493832)
       }
       return
     }
     const casing=cookies?0x642d20:popup?0x30443a:0x5d3723
     B(x,.643,-.495,w-.521,.919,.872,casing)
     B(x,1.141,-.441,w-.447,.083,1.093,stone)
     const n=ceil((w-.541)/1.529),span=(w-.632)/n
     for(let j=0;j<n;j++){
       const u=x+(j+.5-n/2)*span
       B(u,.662,-.028,span-.136,.646,.087,dark)
       B(u,.63,.023,span-.248,.537,.038,casing)
       B(u,2.182,-1.131,.05,2.966,.056,iron)
       B(u,3.348,-.483,.719,.069,.151,m.bulb)
       if(cookies||id===10||id===4){
         B(u,1.237,-.35,span-.055,.115,.697,wood)
         face(m.stock,u,1.561,-.391,span-.094,.543,((j+1)%4)*.25+.001,.034,.248,.237)
         B(u,1.883,-.356,span-.054,.081,.753,bronze)
         B(u,1.828,-.111,span-.102,.024,.119,m.bulb)
         face(m.doorFilm,u,1.585,.038,span-.032,.601,0,3.2845,1,.601)
         B(u+span*.487,1.584,.065,.032,.681,.042,glass)
         B(u,1.496,-.137,.248,.152,.02,0xe3c895)
       }else{
         R(u,3.447,-.641,u,2.961,-.641,.014,0x322b23,4)
         R(u,2.759,-.641,u,2.981,-.641,.135,m.bulb,10)
         B(u-.248,1.333,-.316,.67,.311,.36,wood)
         B(u-.219,1.523,-.263,.722,.071,.431,cream)
         for(let p=0;p<4;p++)B(u-.465+.168*p,1.697,-.282,.151,.267,.236,
           [0x97632a,0xc34d32,0x5b4534,0x6b6129][(p+j)%4])
         if(j%2)window.CityBotanicals?.(k)?.spray(1+j%4,u+.455,1.25,-.318,.54,.626,.13,2)
         R(u+.455,1.172,-.321,u+.455,1.388,-.321,.117,0xad723e,7)
       }
     }
     B(x-w*.283,1.516,-.416,.57,.786,.051,dark)
     plate(cookies?9:popup?8:id===6?11:10,x-w*.283,1.522,-.38,.542,.745)
     guest(x+1.04,-1.38,.13,'clerk')
   }
   function shop(x,w,id,open,n=0){
      const depth=open?5.444:id===7||id===8?3.529:2.316
      B(x,2.137,-depth,w,4.298,.346,brown)
      if(open&&id===2)brickface(x,1.897,-depth+.206,w-.375,3.611,0x8d5037)
      else{
        const page=({7:0,8:1,40:3,41:3,3:4,5:4,6:2,30:2,37:4,4:4,31:2,10:4})[id]??5
        plate(page,x,1.926,-depth+.211,w-.381,3.592)
      }
      for(let s of S){
        const u=x+s*(w/2-.183)
        B(u,2.03,-depth*.5,.364,4.203,depth+.102,0x955135)
        brickface(u,2.081,.06,.363,4.102,0xab7149)
        B(u,.302,.041,.411,.417,.16,black)
      }
      B(x,3.825,.369,min(w-.437,5.546),.548,.183,0x302720)
      sign(id,x,3.825,.474,min(5.299,w-.531),.446)
      const lead=x+n*(w*.5-.789),np=id===7||id===8
      B(lead,3.422,.598,.049,.069,1.254,iron)
      G(lead,0,.803,H,()=>{
        const l=np?1.127:1.417
        for(const s of S)B(s*l*.359,3.289,0,.034,.25,.049,bronze)
        B(0,3.018,0,l,.489,.104,0x653826)
        sign(id,0,3.017,.058,l-.069,.41)
        G(0,3.017,-.058,pi,()=>sign(id,0,0,0,l-.069,.41))
      })
      for(let i=0;i<4;i++)B(x+(i-1.5)*w/4,3.459,-.531,.621,.049,.128,m.bulb)
      if(open&&id===40)return florist(x,w)
      if(open){
        B(x,3.572,-depth/2,w,.122,depth,0x90654d)
        B(x,.126,-depth/2,w,.034,depth,0x433027)
        spectacleRoom(x,w)
        for(let s of S)G(x+s*(w/2-.378),0,-2.747,-s*H,()=>{
           brickface(0,1.83,.01,5.34,3.466,0xad6d43)
           B(0,.646,.147,4.466,1.014,.299,wood)
           B(0,1.182,.218,4.57,.114,.422,cream)
           for(let i=-1;i<=1;i++){
              let X=i*1.426
              B(X,2.083,.143,1.378,1.738,.264,0x512d1f)
              face(m.stock,X,2.083,.29,1.232,1.573,(i+1)*.25,id===2?.501:.002,.248,.496)
              B(X,2.976,.223,1.162,.039,.182,m.bulb)
              for(let j=-2;j<=2;j++)for(let r=0;r<3;r++)B(X+j*.247,.411+r*.275,.329,.072,.031,.062,0xe1c989)
              for(let h=0;h<=4;h++)B(X,1.343+h*.302,.316,1.249,.02,.048,0xaf8250)
              face(m.doorFilm,X,2.091,.358,1.276,1.565,0,3.3085,1,1.565)
           }
           B(0,3.176,.16,4.373,.36,.253,black)
           sign(id===2?39:38,0,3.171,.302,3.622,.281)
        })
        for(const s of S)sign(39,x+s*3.019,3.138,-4.802,2.18,.237)
        for(let i=-1;i<=1;i++){
           B(x+i*.541,.149,-1.466,.539,.007,2.418,0x8e7b61)
           B(x+i*.541,.153,-1.466,.474,.009,2.371,0x927f62)
        }
      }else{
        closeDisplay(x,w,id)
      }
   }
   for(let s of S)G(3.567*s,0,0,-s*H,()=>{
      const unit=(a,b,id,open=false)=>shop(-s*(a+b)/2,b-a,id,open,s)
      const wall=(a,b)=>{
         let w=b-a,x=-s*(a+b)/2
         B(x,2.038,-.14,w,4.076,.248,brown)
         brickface(x,2.086,0,w,4.128,0xb5825b)
         B(x,.267,.049,w,.382,.129,soot)
         if(a===24.422&&s<0){
           // A section of the old factory supply, opposite the clock.
           const steel=0x665b4a,feed=0x913522,fillet=0x393435
           for(const [u,y,r,tint] of [[25.326,4.41,.074,feed],[27.344,2.118,.121,steel],[29.931,4.338,.222,fillet]]){
             R(u,.195,.363,u,y,.363,r,tint,10)
             for(let v=.628;v<y;v+=1.017){
               R(u,v-.038,.363,u,v+.035,.363,r+.044,0x49423c,10)
               B(u,v,.156,.169,.092,.284,iron)
             }
           }
           R(25.324,2.002,.317,27.344,2.002,.317,.089,feed)
           R(27.313,2.128,.36,29.881,2.128,.36,.114,steel)
           R(27.372,.938,.352,29.922,.938,.352,.145,0x514438)
           for(let j=0;j<6;j++){
             const u=27.53+j*.448
             R(u,2.128,.36,u+.06,2.128,.36,.147,iron,8)
           }
           for(const [u,y,size] of [[27.344,1.414,.222],[29.938,2.316,.292]]){
             R(u,y,.388,u,y,.653,.072,0x645043)
             const point=j=>[u+size*cos(pi*j/9),y+size*sin(pi*j/9),.665]
             for(let j=0;j<18;j++){
               R(...point(j),...point(j+1),.02,0x82311b,5)
               if(j%3===0)R(u,y,.664,...point(j),.016,iron,4)
             }
           }
           poster(26.256,1.264,.097,1)
           poster(28.611,3.081,.097,0)
         }else if(a===24.422){
           for(const [d,j] of [[25.57,7],[27.448,6],[29.346,2]]){
             poster(-d,2.052,.085,j)
             B(-d,2.741,.156,1.153,.078,.315,0x44362c)
             B(-d,2.693,.247,.869,.043,.071,m.bulb)
           }
         }else{
           const n=floor(w/2.398)
           for(let j=0;j<n;j++)poster(x+w*((j+.5)/n-.5),2.068,.087,(j+floor(a)+(s===1?4:0))%8)
         }
      }
      if(s>0)wall(0,6.001)
      else{
        wall(5.47,6.001)
        G(0,0,-1.497,0,()=>wall(.107,3.585))
      }
      unit(6.001,12.327,s===-1?7:8)
      wall(12.327,14.745)
      unit(14.745,24.422,s===-1?2:41,s===-1)
      wall(24.422,33.53)
      unit(33.53,43.401,s===1?40:3,s===1)
      unit(43.401,51.17,s===1?4:5)
      unit(51.17,60.647,s===1?30:6)
      unit(60.647,72.477,s===1?31:10)
   })
 }

 function concourse(){
   B(0,6.523,-Y(73.818,end),26.99,.242,end-73.818,0x726052)
   for(const [i,[a,b,c,w]] of rooms.entries()){
     k.phases(function marketRoom(){
       const z=-Y(a,b),jobs=[]
       for(const [side,s] of S.entries()){
         const x=c+s*w
         G(x,0,z,-s*H,()=>{
           brickface(0,5.19,0,b-a,2.447,0xb77850)
           B(0,4.052,.047,b-a,.253,.27,0x432e28)
           B(0,4.169,.052,b-a,.063,.367,0x201f20)
           B(0,4.247,.133,b-a,.049,.148,0xa2866a)
         })
         for(const [off,y,r,tint] of [[.21,4.546,.072,red],[.38,4.85,.067,iron],[.34,5.076,.11,0x8a8276]]){
           const u=x-s*off
           R(u,y,-a,u,y,-b,r,tint,7)
         }
         const n=ceil((b-a)/2.76)
         for(let j=0;j<n;j++){
           const u=x-s*.24,d=a+(j+.5)*(b-a)/n
           G(u,0,-d,-s*H,()=>{
             B(0,5.764,-.093,(b-a)/n-.028,1.016,.093,0x342e2c)
             const width=(b-a)/n
             for(let k=0;k<4;k++)face(k%2?0xcbbfa4:0xfce3b4,(k-1.5)*width*.236,5.772,-.033,width*.224,.887)
             B(0,5.284,.038,width-.038,.093,.26,0xb19477)
             B(0,4.885,-.108,.051,.655,.462,0x372a27)
           })
         }
         let l=a
         for(const [h,id] of tenants[i][side]){
           const start=l
           jobs.push(function counterBay(){
             G(x,0,-Y(start,h),-s*H,()=>stall(h-start,id,s,i))
           })
           l=h
         }
       }
       for(let d=74.545;d<end-1.2;d+=3.993){
         if(d<a||d>=b)continue
         G(c,0,-d,0,()=>{
            for(const s of S){
              beam(0,6.348,s*w,5.172,0,.156,.144,0x896848)
              beam(s*w*.52,5.188,s*w*.72,5.512,0,.061,.068,iron)
              B(s*w*.788,5.362,0,.057,.368,.064,iron)
            }
            B(0,5.194,0,2*w-.332,.065,.082,0x413934)
            B(0,5.856,0,.062,1.137,.079,0x413934)
            R(0,5.231,0,0,4.582,0,.018,iron,4)
            R(0,4.513,0,0,4.664,0,.151,0x66523a)
            R(0,4.48,0,0,4.562,0,.321,soot,10)
            R(0,4.441,0,0,4.486,0,.288,m.light,10)
            if(w>4.8&&!k.eco){
              for(let j=0;j<9;j++){
                const t=j*pi/4.5,dx=.517*sin(t),dz=.517*cos(t)
                R(.087*dx,4.86,.087*dz,dx,4.221,dz,.014,0x8a602a,4)
                R(dx,4.223,dz,.463*dx,3.759,.463*dz,.013,0xad803d,4)
              }
            }
         })
       }
       const [,,prev,W]=rooms[i-1]||[0,0,0,3.56]
       const left=max(prev-W,c-w),right=min(prev+W,c+w)
       for(const [l,h] of [[-13.454,left],[right,13.454]]){
         B(Y(l,h),3.196,-a,h-l,6.393,.397,0x533b30)
         for(const s of S)G(Y(l,h),0,-a+s*.207,s<0?pi:0,()=>{
            brickface(0,3.194,0,h-l,6.389,0xbb8966)
            B(0,.322,.027,h-l,.424,.061,0x433a33)
         })
       }
       for(const x of [left,right]){
         B(x,2.4,-a,.263,4.634,.468,0x353739)
         B(x,.411,-a,.348,.644,.525,0x453c36)
       }
       B(Y(left,right),4.61,-a,right-left+.48,.274,.477,black)
       if(i===2||i===4||i===6)G(Y(left,right),0,-a,0,()=>{
         B(0,3.772,0,2.417,.576,.111,0x292727)
         for(const s of S){
           R(.84*s,4.677,0,.84*s,4.022,0,.018,iron,4)
           G(0,3.772,s*.062,s<0?pi:0,()=>merchant(s===1?28:29,0,0,.001,2.389,.532))
         }
       })
       k.phases(...jobs)
     })
   }
   k.phases(waterWell,westEntrance)
 }
 function guest(x,z,yaw,role='browse',height=.108,seat=0,turn=0,pair=false){
   const a=k.frame().elements,spots=k.parent.userData.diners??=[]
   spots.push([a[12]+a[0]*x+a[8]*z,a[14]+a[2]*x+a[10]*z,atan2(a[8],a[10])+yaw,a[13]+height,seat,seat>0&&role==='diner',turn,pair,role])
 }
 function merchant(i,x,y,z,w,h){
   face(m.tenant,x,y,z,w,h,i%4*.25+.001,.876-floor(i/4)*.125,.248,.123)
 }
 function stock(i,x,y,z,w,h){
   face(m.cases,x,y,z,w,h,i%4*.25+.001,.502-floor(i/4)*.5,.248,.496)
 }
 function menu(i,x,y,z,h=.966){
   B(x,y,z,h*.822,h+.053,.079,0x523921)
   face(m.board,x,y,z+.048,h*.794,h,i%4*.25+.001,.502-floor(i/4)*.5,.248,.496)
 }
 function tiles(x,y,z,w,h,c=0xfff9ee){face(m.glaze,x,y,z,w,h,0,0,w,h,c)}
 function taqueria(W,id){
   const pork=id===3,accent=pork?0xa92813:0x14536c,dark=0x343132,steel=0xa09b90
   const left=.5*W-1.071,right=-left
   // The kitchen runs behind the service hatch, with a tiled return
   // and a separate till and cooler to the left of the cooking line.
   B(0,2.081,-2.909,W+.123,4.071,.211,0xa69574)
   tiles(0,2.131,-2.792,W,4.082)
   B(0,3.788,-1.397,W+.079,.148,2.818,0xa3896b)
   for(let s of S){
     const x=s*(W+.17)*.5
     B(x,2.054,-1.467,.314,4.137,3.091,0x843c2e)
     tiles(x,2.113,.092,.314,4.06)
     B(x,.293,.127,.342,.354,.076,accent)
     G(x-s*.165,0,-1.352,-s*H,()=>tiles(0,2.071,.018,2.783,4.042))
   }
   B(0,3.452,-.048,W+.185,1.032,.214,accent)
   B(0,3.398,.078,W+.161,.791,.073,pork?0xefe2bf:accent)
   merchant(id,0,3.417,.129,5.047,.763)
   for(let s of S){
     B(s*3.54,3.413,.142,1.442,.048,.043,pork?accent:cream)
     B(s*3.54,3.265,.142,1.442,.026,.041,pork?accent:cream)
     B(s*3.54,3.561,.142,1.442,.026,.041,pork?accent:cream)
     R(s*.953,2.813,-1.821,s*.953,3.781,-1.821,.018,dark,5)
     R(s*.953,2.792,-1.821,s*.953,2.887,-1.821,.224,dark,8)
     R(s*.953,2.783,-1.821,s*.953,2.814,-1.821,.17,m.light,8)
   }
   for(const x of [left,right]){
      menu(pork?0:1,x,2.411,.112,.936)
      B(x,2.924,.227,.979,.09,.243,dark)
      B(x,2.866,.221,.827,.042,.107,m.light)
   }
   B(0,.635,-.411,W-.055,1.076,.827,0xa9a08e)
   tiles(0,.641,.018,W-.067,1.062,0xfffaf2)
   B(0,.216,.036,W,.189,.041,accent)
   B(0,1.041,.041,W,.071,.028,accent)
   B(0,1.165,-.329,W+.069,.097,.886,0xabada7)
   B(0,1.222,-.318,W+.077,.029,.921,0xc9cece)
   B(0,1.181,.135,W,.084,.023,0x66615b)
   B(0,.587,-2.409,W-.064,1.052,.758,0x5c5956)
   B(0,1.139,-2.388,W-.039,.108,.817,0x9d9a93)
   for(let i=0;i<4;i++)B((i-1.5)*2.184,1.102,-2.014,2.046,.052,.085,0x383633)
   B(-.556,2.734,-2.264,4.021,.313,1.048,0x8b8881)
   B(-.556,3.329,-2.456,3.914,.991,.574,0x6d6b69)
   B(-.556,2.598,-1.733,4.05,.124,.115,0x5c5b58)
   B(-.556,2.524,-1.844,3.737,.048,.13,m.light)
   for(let j=-8;j<=8;j++)B(-.558+j*.211,2.951,-2.139,.023,.199,.074,0x303133)
   B(-.717,1.243,-2.376,3.737,.116,.685,0x44423e)
   for(let i=0;i<8;i++){
     const x=-2.156+i*.412
     R(x,1.286,-2.359,x,1.342,-2.359,.175,0x28231e,9)
     R(x,1.342,-2.359,x,1.38,-2.359,.137,i%5?0xdfad69:0xb87749,9)
   }
   const skewer=2.218
   if(pork){
     B(skewer,1.964,-2.409,1.124,1.61,.408,0x414246)
     R(skewer,1.179,-1.884,skewer,2.709,-1.884,.029,dark)
     R(skewer,1.189,-1.884,skewer,1.296,-1.884,.404,steel,12)
     const count=k.eco?8:19
     for(let i=0;i<count;i++){
        const t=i/count,y=1.399+t*.839
        R(skewer+(r()-.5)*.023,y,-1.884,skewer,y+.908/count,-1.884,.143+.166*t+.012*sin(i*3.621),
          [0x913716,0x9f3e18,0xb65820,0x7c3216][i%4],11)
     }
     R(skewer,2.25,-1.884,skewer,2.433,-1.884,.124,0xdea547,8)
     B(skewer,2.737,-2.407,1.323,.141,.921,steel)
     B(skewer,2.66,-2.064,.917,.039,.145,m.bulb)
   }else{
     B(skewer,1.616,-2.265,1.476,.864,.688,0x595c58)
     tiles(skewer,1.633,-1.904,1.453,.858,0xa3c6c9)
     stock(3,skewer,1.686,-1.893,1.36,.668)
   }
   const cooler=right+.101
   B(cooler,1.498,-2.35,1.228,2.59,.85,0x313c42)
   stock(1,cooler,1.503,-1.906,1.131,2.373)
   B(cooler,1.492,-1.891,.065,2.391,.051,steel)
   B(cooler,2.723,-1.902,1.206,.184,.073,accent)
   B(cooler,2.619,-1.851,1.143,.035,.042,m.bulb)
   for(let i=0;i<8;i++){
     const x=-1.86+i*.483
     R(x,1.231,-.279,x,1.339,-.279,.199,steel,10)
     R(x,1.338,-.279,x,1.351,-.279,.173,[0x913420,0x739140,0x539052,0xe7bd92,0xdacd73,0xbd6f39,0x9a4a26,0x71863b][i],10)
     if(i%3)R(x,1.357,-.279,x+.066,1.469,-.359,.012,steel,4)
   }
   for(let x of [-2.074,1.742])B(x,1.469,-.148,.038,.547,.064,steel)
   B(-.173,1.756,-.24,3.994,.052,.421,steel)
   B(-.173,1.712,-.157,3.872,.021,.061,m.light)
   for(const x of [left,right]){
     B(x,1.29,-.242,.446,.09,.374,iron)
     B(x,1.463,-.199,.523,.353,.078,black,0,-.221)
     B(x,1.479,-.143,.471,.267,.017,0x747c79,0,-.221)
   }
   for(let j=0;j<6;j++){
     const x=2.103+j*.135
     R(x,1.227,-.233,x,1.473,-.233,.047,j%2?red:ivory,7)
     R(x,1.452,-.233,x,1.528,-.233,.017,cream,5)
   }
   for(const [x,t,role] of [[right,.02,'clerk'],[-1.24,-.11,'market'],[1.698,.076,'clerk']])
      guest(x,-1.435,t,role)
   guest(right+.2,.916,pi+.22,'order')
   guest(left-.1,.672,pi+.14,'order')
 }
 function vendors(W,s){
   const n=7,w=W/n
   B(0,2.173,-4.339,W+.369,4.332,.247,0x493027)
   B(0,3.563,-2.169,W+.362,.186,4.416,0x644c39)
   B(0,3.817,.022,W+.337,.381,.224,0x352b28)
   const bright=[0xb64026,0x2c4661,0x40584d,0x763931,0x9b6440,0x624848,0x594b75]
   for(let i=0;i<n;i++){
     const x=(i+.5-n*.5)*w,t=(i+(s>0?2:0))%7
     const cloth=t===0||t===3||t===5,c=bright[t]
     G(x,0,0,0,()=>{
       B(0,1.99,-4.181,w-.037,3.765,.188,c)
       B(0,.642,-2.737,w-.333,1.067,.732,t%2?c:0x724829)
       B(0,1.188,-2.677,w-.241,.064,.832,0xbfa176)
       B(0,.511,-2.32,w-.387,.669,.073,c)
       for(let s of S){
         B(s*(w/2-.069),1.951,-2.662,.071,3.676,.073,0x302f2b)
         B(s*(w/2-.069),3.428,-1.539,.073,.102,2.252,0x333330)
         B(s*(w/2-.069),3.096,-1.011,.024,.548,.024,0x282323)
       }
       B(0,2.858,-1.02,w-.101,.472,.049,c)
       if(i>1&&i<5)merchant(27,0,2.852,-.981,2.378,.433)
       else for(let p=-2;p<=2;p++)face(m.poster,p*.431,2.837,-.989,.272,.389,
        ((t+p+8)%4)*.25+.001,.501-floor(((t+p+8)%8)/4)*.5,.248,.498)
       B(0,3.287,-2.576,w-.102,.113,.083,0x302827)
       for(let j=-1;j<=1;j++){
         const a=j*.873
         R(a,3.263,-2.576,a,2.968,-2.576,.015,black,4)
         R(a,2.935,-2.576,a,3.015,-2.576,.109,m.bulb,7)
       }
       if(cloth){
         stock(5,0,1.926,-4.062,w-.312,2.396)
         B(0,2.298,-2.691,w-.236,.048,.047,bronze)
         const n=k.eco?5:8
         for(let j=0;j<n;j++){
           const u=(j+.5-n*.5)*(w-.443)/n,z=-2.69+r()*.142
           const y=1.366+r()*.116,h=2.026-y,d=bright[(j+2*t)%7]
           B(u,2.218,z,.017,.126,.017,bronze)
           beam(u-.141,2.053,u,2.183,z,.019,.023,wood)
           beam(u,2.183,u+.141,2.053,z,.019,.023,wood)
           B(u,y+h*.5,z,.263,h,.218,d,.065*j-.22)
           B(u-.012,2.001,z+.013,.353,.136,.243,d,.065*j-.22)
           B(u+.061,1.939,z+.155,.057,.107,.016,cream)
         }
       }else{
         const inventory=t===4?4:6
         for(let j=0;j<2;j++){
           const u=(j-.5)*w*.483
           stock(inventory,u,1.871,-4.074,w*.47,2.227)
           for(let q=0;q<2;q++){
             const z=-2.62-q*.34,a=t+q+j
             B(u,1.293+q*.163,z,w*.406,.128,.34,0x765d48)
             for(let l=0;l<4;l++){
               const x=u+(l-1.5)*.307
               if(inventory===4){
                 B(x,1.523+q*.164,z,.253,.343,.065,black)
                 face(m.poster,x,1.522+q*.164,z+.049,.242,.333,((a+l)%4)*.25+.001,.501-floor(((a+l)%8)/4)*.5,.248,.498)
               }else{
                 R(x,1.322+q*.163,z,x,1.383+q*.163,z,.082,bright[(a+l)%7],6)
                 R(x,1.38+q*.163,z,x,1.461+q*.163,z,.108,bright[(a+l)%7],6)
                 R(x,1.459+q*.163,z,x,1.467+q*.163,z,.081,0xd3b198,6)
               }
             }
           }
         }
       }
       if((i+s)%2===0)guest(.47,-3.594,-.13,'clerk')
       if(t<4)guest(-.38,-1.711,pi+.234,'browse')
     })
   }
 }
 function stall(w,id,s,i){
   const [,,tint,,type]=counters[id],open=browse.has(id),Z=open?-2.33:-.185
   const W=w-.399,depth=open?4.056:2.048
   if(id===3||id===5)return taqueria(W,id)
   if(id===27)return vendors(W,s)
   B(0,2.198,-depth,W+.441,4.375,.183,0x462f23)
   B(0,3.921,-depth*.5,W+.266,.166,depth,0x765843)
   for(const r of S){
     B(r*(W+.174)*.5,2.156,-depth*.5,.221,4.157,depth+.173,0x864c33)
     brickface(r*(W+.174)*.5,2.089,.108,.215,4.062,0xb07652)
     B(r*(W+.174)*.5,.3,.067,.258,.391,.135,black)
   }
   const n=ceil((W-.21)/2.366),span=(W-.21)/n
   for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*span
     if(type===0&&j%3===1||type===3&&j%2){
       tiles(x,1.76,-depth+.111,span-.046,2.584,type===3?0x87b1b9:0xd3c5a8)
       menu(type===3?1:id===16?2:4,x,2.083,-depth+.191,1.359)
     }else stock(type,x,1.765,-depth+.108,span-.042,2.631)
     B(x,3.174,-depth+.153,span-.01,.084,.263,wood)
     B(x,3.113,-depth+.241,span*.92,.04,.062,m.bulb)
     if(j)B(x-span*.5,1.696,-depth+.263,.057,2.936,.256,iron)
     if(type!==5&&type!==0&&type!==3)for(let row=0;row<3;row++)
        B(x,.477+row*.69,-depth+.24,span-.024,.043,.235,0x523627)
     B(x,.33,-depth+.26,span,.458,.35,0x503222)
   }
   B(0,3.677,-.048,W+.113,.505,.248,tint)
   const width=min(5.147,W-.326)
   B(0,3.486,.124,width+.088,.938,.124,black)
   merchant(id,0,3.486,.195,width,.894)
   if(type===3||type===7||type===1||type===2||id===16){
     const x=-(W*.5-.769)
     menu(type===3?1:id===1?3:id===16?2:type===2?6:5,x,2.329,.124,1.106)
     B(x,2.947,.138,1.112,.077,.251,iron)
     B(x,2.898,.216,.911,.024,.082,m.light)
   }
   if(w>8){
     const x=s*(w*.5-.868)
     R(x,4.028,-.081,x,4.028,1.439,.028,black,5)
     for(const u of [.29,1.193])R(x,4.021,u,x,3.776,u,.013,iron,4)
     B(x,3.52,.765,.078,.609,1.313,tint)
     for(const dir of S)G(x,3.52,.765,H*dir,()=>merchant(id,0,0,.046,1.286,.58))
   }
   const sale=type<4||type===7
   B(0,.598,Z-.25,W-.043,.98,.723,sale?0x70462d:0x534035)
   B(0,.216,Z+.14,W-.062,.208,.096,0x3b3328)
   B(0,1.121,Z-.202,W+.078,.082,.88,type===3?0xc9ced2:0xc2a17c)
   if(type===3||type===7)tiles(0,.657,Z+.231,W-.063,.839,type===3?0x97bec3:0xe0e1de)
   const mP=ceil(W/2.79)
   for(let j=0;j<mP;j++){
     const portion=W/mP,x=(j+.5-mP*.5)*portion
     B(x,.632,Z+.163,portion-.114,.634,.073,j%3===1?0x463633:tint)
     if(j%3===1&&type!==3&&type!==7)merchant(id,x,.631,Z+.206,portion-.196,.546)
     R(x,3.697,-1.214,x,2.634,-1.214,.014,iron,4)
     R(x,2.582,-1.214,x,2.655,-1.214,.204,0x36291f,8)
     R(x,2.537,-1.214,x,2.591,-1.214,.146,m.bulb,7)
     if(j===0&&sale){
       B(x,1.194,Z-.135,.393,.064,.273,0x36383a)
       B(x,1.386,Z-.188,.413,.31,.068,iron,0,-.237)
       G(x,1.386,Z-.188,0,()=>B(0,.011,.036,.355,.264,.021,0x789094,0,-.237))
     }else if(type===5||type===4||type===6){
       stock(type,x,1.63,Z-.087,portion-.126,.945)
       B(x,1.233,Z-.084,portion-.094,.134,.466,wood)
     }else{
       const bay=portion-.191
       B(x,1.205,Z-.123,bay,.088,.53,type===3?0xf0f2ef:0xa06c46)
       const p=k.eco?3:6
       for(let j=0;j<p;j++){
         const u=x+bay*((j+.5)/p-.5),h=.061+.064*r(),v=Z-.143+.171*(r()-.5)
         const color=type===3?[0xe5ae91,0x815040,0xa1b4ad,0xc14a2a][j%4]:type===2||type===1?[0xac5423,0xc8803d,0xd7a157][j%3]:
          [0x7a8636,0x9d3d20,0xbf6f3b,0xf4cf82,0x804f29,0x365329][j%6]
         if(type===1||type===7){
           R(u,1.21,v,u,1.376+h,v,.077,j%3===1?cream:tint,7)
           if(type===1)R(u,1.361+h,v,u,1.503+h,v,.033,tint,6)
           else R(u,1.392+h,v,u,1.401+h,v,.084,ivory,7)
         }else if(type===2){
           const bread=j%2?0xd79249:0xb6652d
           k.add(stoneMesh(.119,1),bread,new T.Matrix4().makeScale(1.104,.818,1.621).setPosition(u,1.303,v))
           if(!k.eco)for(let q=-1;q<=1;q++)R(u-.042,1.384,v+.054*q+.039,u+.046,1.389,v+.054*q-.021,.013,0xf3cb7c,4)
           B(u,1.248,Z+.151,.136,.068,.016,cream)
         }else if(type===3){
           k.add(stoneMesh(.153,1),j%3?0x9ca6ab:0xc95b39,new T.Matrix4().makeScale(.498,.39,1.712).setPosition(u,1.292,v))
           R(u,1.324,v+.166,u,1.339,v+.166,.013,black,4)
           R(u-.066,1.323,v-.265,u+.066,1.323,v-.265,.031,0x644a3e,4)
         }else k.add(stoneMesh(.148,0),color,new T.Matrix4().makeScale(.89,h/.095,1.32).setPosition(u,1.244+h*.577,v))
       }
       if(type===3||type===2){
         B(x,1.634,Z-.14,bay,.041,.585,ivory)
         B(x,1.606,Z+.092,bay-.05,.023,.058,m.light)
         for(const s of S)B(x+s*(bay*.5-.035),1.362,Z+.131,.032,.541,.045,iron)
       }
     }
   }
   if(id%3!==1)guest(-W*.197,Z-.944,.09,'clerk')
   if(id%3!==2)guest(W*.29,Z+.912,pi+.216,sale?'order':'browse')
 }
 function waterWell(){
   G(fountain[0],0,-fountain[1],H,()=>{
     const rust=0x5a3827,blue=0x293545,cap=0x525663
     // The open pipe discharges through a circular hole in the grating.
     // The annulus and its wall are separate, so the coins catch the light.
     const n=32
     const rim=(j,y,d)=>[d*sin(2*pi*j/n),y,d*cos(2*pi*j/n)]
     const edge=(j,y)=>{
        const [u,,v]=rim(j,y,1),scale=1.579/max(abs(u),abs(v))
        return [u*scale,y,v*scale]
     }
     for(let j=0;j<n;j++){
       const tone=[0x4c332b,0x493229,0x473530,0x514241][j%4]
       quad(tone,rim(j,.362,.677),edge(j,.362),edge(j+1,.362),rim(j+1,.362,.677))
       quad(j%4===2?0x36476c:0x252332,rim(j+1,.119,.657),rim(j,.119,.657),rim(j,.361,.677),rim(j+1,.361,.677))
       quad(0x312524,edge(j,.103),edge(j+1,.103),edge(j+1,.36),edge(j,.36))
     }
     R(0,.108,0,0,.121,0,.66,0x15182a,20)
     const coin=k.rng(311),count=k.eco?66:170
     for(let i=0;i<count;i++){
       let u=2.96*(coin()-.5),v=2.96*(coin()-.5)
       if(hypot(u,v)<.706||v< -1.32)continue
       const size=.011+coin()*.017,y=.365+coin()*.003
       quad([0xab7150,0x727377,0xac977c,0xadb2ca][i%4],[u-size,y,v],[u,y,v+size],[u+size,y,v],[u,y,v-size])
     }
     // The fluted stone forms a U. A gap behind the elbows leaves a view
     // across the market instead of a freestanding fountain in open space.
     for(const s of S){
       B(1.52*s,2.296,-1.401,.419,4.458,.537,0x584b48)
       B(1.53*s,4.606,-1.277,.591,.271,.812,0x655c53)
       B(1.52*s,.582,-1.401,.516,.639,.672,cap)
       for(let i=0;i<6;i++){
         B(1.52*s+(i-2.5)*.072,2.711,-1.121,.057,3.549,.052,i%2?0x615854:0x70615f)
       }
       B(1.53*s,1.196,-1.396,.463,.111,.633,0x483d38)
     }
     B(0,4.869,-1.393,3.682,.49,.716,0x66534a)
     for(let j=0;j<8;j++)B(0,5.158+.159*j,-1.404,3.481,.15,.516,j%2?0x60463d:0x5a443c)
     B(0,.646,-1.514,2.696,.734,.19,0x272335)
     B(0,3.876,-1.493,2.797,1.514,.28,0x4f474e)
     for(let j=0;j<18;j++)B((j-8.5)*.141,3.895,-1.324,.106,1.432,.084,0x4e536a)
     const main=0x373845
     R(0,4.137,-1.83,0,4.137,-.264,.147,main,12)
     for(let j=0;j<6;j++){
       const a=H*j/6,b=H*(j+1)/6
       R(0,3.865+.272*cos(a),-.272+.272*sin(a),0,3.865+.272*cos(b),-.272+.272*sin(b),.156,0x503941,10)
     }
     R(0,3.677,0,0,3.892,0,.113,main,12)
     for(const [z,color] of [[-.316,rust],[-1.075,0x7b6860],[-1.244,rust]])
       R(0,4.137,z,0,4.137,z+.072,.19,color,12)
     R(0,3.742,0,0,3.821,0,.157,0x927058,12)
     R(0,3.707,0,0,3.743,0,.152,m.ice,12)
     const stream=(j,y,d)=>[d*sin(2*pi*j/12),y,d*cos(2*pi*j/12)]
     for(let j=0;j<12;j++){
       quad(m.water,stream(j,.125,.063),stream(j+1,.125,.063),stream(j+1,3.705,.098),stream(j,3.705,.098),
        j/12,0,1/12,3.58)
       if(j%2)R(...stream(j,.127,.089),...stream(j,3.715,.097),.004,m.ice,4)
     }
     for(const yaw of [0,H,-H])G(0,0,0,yaw,()=>{
       B(0,.412,1.581,3.365,.104,.136,blue)
       B(0,1.189,1.58,3.351,.07,.099,0x3a312c)
       for(let j=-11;j<=11;j++)B(j*.145,.809,1.579,.022,.742,.038,0x372927)
       if(!yaw)for(const s of S){
         R(s*1.581,.143,1.581,s*1.581,1.243,1.581,.047,black)
         R(s*1.581,1.211,1.581,s*1.581,1.274,1.581,.069,bronze)
       }
     })
     G(0,0,-1.584,pi,()=>{
       B(0,1.877,0,2.762,.066,.108,0x332722)
       for(let j=-9;j<=9;j++)B(j*.141,1.387,.003,.026,.934,.033,black)
       merchant(30,0,3.857,.111,2.261,.737)
     })
     // One six-spoke hand wheel and two valves on the feed riser.
     const x=-1.172,z=-1.082
     R(x,.274,z,x,4.167,z,.114,0x413d3d,9)
     R(x,4.167,z,0,4.167,z,.108,0x4f413d,9)
     for(const y of [.458,1.166,2.245,2.788,3.873])R(x,y,z,x,y+.077,z,.167,rust,9)
     R(x,2.577,z,x,2.577,z+.299,.11,cap,9)
     const hand=j=>[x+.266*sin(j*pi/9),2.577+.266*cos(j*pi/9),z+.29]
     for(let j=0;j<18;j++){
       R(...hand(j),...hand(j+1),.026,iron,5)
       if(j%3===0)R(x,2.577,z+.29,...hand(j),.016,iron,4)
     }
     guest(-2.28,1.349,2.07,'photo')
     guest(1.852,-2.516,-.644,'view')
   })
 }
 function westEntrance(){
   const w=4.582
   for(const [l,h] of [[-30.762,exit-w/2],[exit+w/2,31.496]]){
     B(Y(l,h),3.157,-end+.216,h-l,6.637,.477,0x853b30)
   }
   B(exit,5.167,-end+.241,w,2.937,.421,iron)
   G(exit,0,-end,pi,()=>{
     glass(0,4.385,.112,4.297,.922,3,2)
     for(let j=-2;j<=2;j++)B(j*.68,4.38,.174,.069,.969,.096,black)
     B(0,3.461,-.079,w,.704,.116,0x27201d)
     glass(0,3.526,-.009,w-.16,.543,3,2)
     B(0,3.119,-.015,w+.131,.129,.234,bronze)
     for(const s of S){
       B(2.213*s,1.589,-.576,.103,3.169,1.577,0x343234)
       B(2.129*s,1.063,-.449,.052,1.074,.061,bronze)
       B(.727*s,3.491,.05,.051,.722,.11,black)
       B(2.216*s,3.954,.112,.147,1.686,.141,iron)
     }
     B(0,2.917,-.78,4.281,.043,.089,m.light)
   })
 }
 function westBuildings(){
   if(far)return
   const red=0xb83421,navy=0x282a3b,trim=0xecd699
   const panel=(i,x,y,z,w,h)=>face(m.corner,x,y,z,w,h,i%3/3+.001,.502-floor(i/3)*.5,.331,.496)
   function bay(w,type,i){
     const isArt=type===1,c=isArt?red:type===0?0x454549:0x6a443a
     if(!near){
       B(0,2.403,.117,w,4.832,.222,c)
       if(type!==0)glass(0,2.029,.236,w-.513,3.38,4)
       return
     }
     brickface(0,5.251,.124,w-.01,2.357,isArt?0xb73425:0x8b4b36)
     B(0,.417,.113,w,.852,.241,c)
     B(0,4.457,.206,w,.202,.266,0x282b2c)
     B(0,4.621,.218,w,.142,.264,c)
     for(const s of S)B(s*(w*.5-.176),2.297,.123,.347,4.497,.284,c)
     if(type===0){
       panel(5,0,2.189,.268,w-.418,4.197)
       B(0,.192,.284,w-.427,.105,.123,0x252727)
       B(0,4.46,.332,w-.411,.357,.348,iron)
       B(0,4.233,.422,.798,.081,.271,m.light)
       return
     }
     const n=isArt?3:4,pitch=(w-.548)/n
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*pitch
       B(x,2.489,.126,pitch-.022,3.702,.168,c)
       if(isArt)panel(j,x,2.414,.224,pitch-.108,3.336)
       else display(x,pitch-.08,3.609,.543,.182,i%2?8:11)
       if(isArt){
         B(x,1.251,.24,pitch-.085,.059,.044,trim)
         B(x,1.06,.277,pitch-.121,.269,.041,0xf4dd9d)
         B(x,3.872,.243,pitch-.059,.043,.078,bronze)
       }
     }
     B(0,.768,.284,w-.37,.096,.171,isArt?red:stone)
     B(0,.123,.224,w-.051,.168,.167,isArt?0x812e27:soot)
     if(isArt&&i%2===1||type===2&&i%3===2){
       B(0,4.224,.284,w-.469,.659,.252,0x38292b)
       merchant(isArt?27:i%2?24:25,0,4.23,.423,w-.581,.612)
     }
     for(let s of S){
       const x=s*w*.346
       R(x,4.893,.178,x,5.022,.734,.031,black,5)
       R(x,5.022,.734,x,4.921,.875,.031,black,5)
       R(x,4.835,.875,x,4.927,.875,.111,0x26282a)
       R(x,4.803,.875,x,4.843,.875,.104,m.bulb)
     }
   }
   B(196.829,6.973,1251.22,2.318,.824,62.072,0x3b3530)
   B(196.401,7.427,1251.144,1.735,.214,62.174,0x353537)
   B(205.171,-.077,1282.879,18.516,.113,1.297,0xa8a299)
   for(let j=0;j<11;j++){
     const z=1220.2+(j+.5)*62/11
     G(195.651,0,z,-H,()=>{
       if(j!==6)bay(5.534,j>6?1:j===1||j===3||j===4?0:2,j)
       if(near){
         B(0,5.876,.103,5.628,.168,.46,0x26262a)
         B(0,6.61,.12,5.602,.139,.242,0x333436)
         for(let s of S){
           B(s*2.49,4.901,.124,.122,3.867,.343,0x393b3d)
           beam(s*2.496,5.24,s*1.882,5.802,.127,.181,.148,0x32373c)
         }
       }
     })
   }
   for(let j=0;j<6;j++){
     const x=195.863+(j+.5)*5.007
     G(x,0,1282.361,0,()=>bay(4.998,j<3?1:0,j))
     G(x,0,1219.836,pi,()=>bay(4.998,j%4===1?0:2,j))
   }
   if(!near)return
   // W 15th wraps around the red Artists & Fleas wall. The oblique
   // illuminated blade reads down Tenth and across the intersection.
   G(195.411,0,1282.734,-.792,()=>{
     B(0,2.983,0,1.553,6.114,1.012,red)
     panel(3,0,4.672,.514,1.428,1.96)
     B(0,9.8,.159,1.328,7.867,.624,black)
     B(0,9.8,.483,1.264,7.637,.072,navy)
     face(m.corner,0,9.797,.532,1.169,7.614,.335,.002,.079,.496)
     for(let s of S){
       B(.644*s,9.829,.509,.051,7.84,.068,0x735838)
       R(.475*s,13.469,.092,.475*s,14.51,-.892,.047,0x4d453c,5)
       for(let i=0;i<18;i++)B(.633*s,6.183+.424*i,.561,.041,.041,.037,m.bulb)
     }
     B(0,5.883,.385,1.602,.137,.612,0x623321)
   })
   for(const [x,z,a] of [[195.43,1279.478,-H],[198.943,1282.71,0]]){
     G(x,0,z,a,()=>{
       B(0,5.305,.119,4.641,1.023,.226,0x39252b)
       merchant(27,0,5.292,.249,4.57,.929)
     })
   }
   G(195.297,0,1256.835,-H,()=>{
     B(0,4.976,.437,4.667,.107,.983,0x35383b)
     B(0,4.942,.913,4.666,.224,.114,black)
     B(0,4.873,.538,2.251,.084,.116,m.bulb)
     B(0,5.384,.11,4.336,.735,.117,black)
     merchant(30,0,5.393,.186,4.249,.668)
     for(let s of S){
       B(s*2.193,1.955,.107,.188,3.831,.174,black)
       B(s*2.195,2.187,.234,.483,.561,.088,bronze)
       face(m.corner,s*2.193,2.186,.288,.471,.546,.465,.129,.131,.245)
       R(s*2.017,4.97,.841,s*2.017,5.822,.124,.024,iron,4)
     }
   })
 }
 function places(){
   // Ninth Avenue to the fork with Hudson, then west on Gansevoort. Keep
   // party-wall setbacks, angled returns and chamfers from each survey polygon.
   const lots=[
    [1012535,16.19,0x793e31],[1012237,19.7,0x894932],[1012238,24.5,0x754d40],
    [1012214,14.93,0x8d5038],[1012215,10.671,0x976045],[1012193,12.411,0x713b31],
    [1012194,12.4,0xa05a43],[1012195,12.72,0xb89473],[1084973,4.209,0x743a31],
    [1012196,18.55,0x864b37],[1080263,4.433,0xad7b53],[1012197,11.787,0xa55035],
    [1012198,4.722,0x9d513c],[1012183,11.414,0x8b533c],[1012157,9.651,0xecd5aa],
    [1080258,8.231,0x8f513f],[1080257,8.58,0x905139],[1011691,15,0xc4a989],
    [1087054,8.49,0x7a5448],[1080222,21.991,0x9f6141]
   ]
   for(let [id,h,c] of lots)prism(id,h,c)
   range(401.26,1300.811,439.29,1330.826,5.982,iron)
   
   for(let [i,a,b] of [[0,1300.82,1330.82],[1,1304.83,1330.82],[2,1304.83,1326.16],[3,1300.82,1326.16],[4,1300.82,1330.82],[5,1305.34,1330.82],[6,1300.84,1326.146],[7,1304.92,1326.14]]){
      const y=5.976+i*4.393
      range(401.26,a,439.29,b,y+4.395,0x697f87,y)
      if(far)continue
      for(let [x,z,X,Z] of [[439.29,b,439.29,a],[439.29,a,401.26,a],[401.26,b,439.29,b],[401.26,a,401.26,b]]){
          seg(x,z,X,Z,w=>{
            const n=Math.round(w/4.49)
            B(0,y+.244,.091,w+.12,.494,.236,ivory)
            B(0,y+4.306,.068,w+.11,.214,.216,cream)
            for(let j=0;j<n;j++){
               let u=w*((j+.5)/n-.5)
               glass(u,y+2.324,.131,w/n-.156,3.743,3)
               if(near)B(u+.5*w/n,y+2.324,.186,.168,3.862,.212,ivory)
            }
          })
      }
   }
   range(470.08,1423.63,478.38,1457.61,19.66,0xc6ad90,15)
   range(473.72,1480.75,495.31,1513.94,48.491,0x744c41,8.49)
   range(482.31,1488.13,504.924,1514.02,44.711,0x634940,8.49)
   range(481.74,1485.11,493.29,1512.81,51.379,iron,48.491)
   range(402.12,1499.83,439.13,1537.952,19.42,0x323232,10.671)
   range(409.273,1505,430.371,1531.521,23.8,iron,19.42)
   range(412.631,1430.27,435,1455.66,27.135,iron,24.5)
   range(421,1477.64,437.61,1497.191,17.683,iron,14.92)
   G(383.229,0,1640.71,.5125,()=>B(0,14.605,0,50.77,12.24,14.628,0x88503c))
   if(far)return
   k.phases(fronts,...(near?[plazas]:[]))
 }
 function fronts(){
   function frontage(w,h,rows,n,label,opts={}){
      const {cap=4.423,wide=false,glassWall=false,awning=0,ironwork=0,sill=0xbaa98d,t=1,frames=0,base=0}=opts
      const l=w/n,D=(h-cap-.346)/rows
      if(!glassWall&&rows){
         B(0,h-.157,.162,w+.17,.294,.43,iron)
         B(0,h-.436,.114,w+.11,.191,.321,sill)
      }
      for(let j=0;j<n;j++){
         let x=(j+.5-n*.5)*l
         if(base===0)display(x,l-(glassWall?.114:.301),cap-.318,.123,.145,label===16?6:label===14?8:label===12?10:label===19||label===15||label===21||label===17||label===27?9:label===22?6:label===null&&j%4===0?11:label===null&&j%5===0?9:7)
         if(near&&base===0&&(!k.eco||j%4===1)){
           const edge=label===19||label===22?0x815337:label===14?0x828787:0x222223
           B(x,cap-.419,.273,l-.204,.113,.136,edge)
           B(x,.181,.331,l-.244,.168,.161,0x635d53)
           B(x-l*.482,2.122,.244,.173,4.229,.242,edge)
           const entry=n<4?j===floor(n*.5):j%4===1
           if(entry){
             const width=min(2.35,l-.38)
             B(x,1.563,.293,.059,2.786,.093,edge)
             B(x,2.938,.305,l-.203,.131,.082,edge)
             for(const s of S){
               B(x+s*width*.496,1.505,.318,.079,2.726,.102,edge)
               B(x+s*.147,1.31,.421,.032,.61,.052,0xa28f69)
               for(const u of [-.275,.275])B(x+s*.147,1.31+u,.364,.032,.032,.121,bronze)
             }
           }else if(l>3.4)B(x,cap*.482,.294,.044,cap-.624,.119,edge)
           if(j%3===0&&l>2.2){
             const a=x-l*.45
             B(a,2.713,.414,.156,.553,.222,0x242527)
             B(a,2.69,.531,.118,.343,.088,m.bulb)
             B(a,2.935,.504,.184,.071,.198,edge)
           }
         }
         if(near&&j&&frames)B(x-l/2,(h+cap)*.5,.133,.194,h-cap,.249,frames)
         for(let i=0;i<rows;i++){
            const y=cap+(i+.5)*D,a=l*(glassWall?.978:wide?.835:.537),d=D*(glassWall?.982:wide?.729:.61)
            glass(x,y,.121,a,d,t)
            if(near&&!glassWall){
               B(x,y-d/2-.043,.161,a+.196,.113,.184,sill)
               if(rows<5&&wide)B(x,y+d*.5+.07,.128,a+.248,.135,.13,sill)
            }
         }
      }
      if(base>0)return
      if(awning){B(0,cap-.113,.702,w-.323,.07,1.41,awning,0,.176);B(0,cap-.452,1.38,w-.337,.427,.096,awning)}
      if(ironwork)canopy(w-.213,cap-.091,ironwork)
      if(label!==null&&!opts.omit){
          const wd=min(w-.228,label===12?14.309:label===16?2.392:label===18?8.249:6.491)
          const h=label===16?1.142:.634
          sign(label,0,cap-(awning?.459:.52),awning?1.451:.352,wd,awning?.388:h)
      }
   }
   function facade(x,z,u,v,h,n,N,id,opts){seg(x,z,u,v,w=>frontage(w,h,N,n,id,opts))}
   const east=(x,z,v,...more)=>facade(x,v,x,z,...more)
   const west=(x,z,v,...more)=>facade(x,z,x,v,...more)
   const south=(z,x,u,...more)=>facade(x,z,u,z,...more)
   const north=(z,x,u,...more)=>facade(u,z,x,z,...more)
   east(439.361,1300.71,1330.91,5.82,7,0,12,{cap:5.662,ironwork:1.275})
   north(1300.67,401.233,439.31,5.82,9,0,13,{cap:5.668})
   const store={wide:true,t:0,frames:0x914633,cap:4.968}
   east(439.428,1330.88,1363.393,16.19,7,3,14,store)
   south(1363.91,401.786,439.362,16.19,8,3,14,store)
   east(439.668,1394.271,1426.313,19.7,9,4,null,{sill:cream,awning:iron})
   north(1394.229,424.57,439.612,19.7,4,4,null,{sill:cream,awning:iron})
   east(439.593,1426.326,1456.889,24.5,8,5,27,{t:2,ironwork:2.136,wide:true,sill:0x886e55})
   south(1456.845,410.282,439.559,24.5,7,5,27,{t:2,ironwork:1.98,wide:true,sill:0x886e55})
   north(1475.269,420.967,439.394,14.93,5,3,15,{ironwork:2.114})
   east(439.499,1475.348,1499.079,14.93,6,3,28,{ironwork:2.03,wide:true})
   east(439.57,1499.072,1538.313,10.671,13,1,16,{cap:5.722,sill:0x82604d,ironwork:2.32})
   south(1538.388,401.707,439.49,10.671,13,1,16,{cap:5.722,sill:0x82604d,ironwork:2.32})
   // The restored low warehouses now support a steel and glass gallery.
   for(let [x,z,u,v] of [[439.14,1537.92,439.14,1499.809],[402.103,1538.01,439.127,1538.01],[402.085,1499.81,402.09,1537.95]]){
      seg(x,z,u,v,w=>{
         frontage(w,19.401,1,9,null,{base:1,cap:10.734,t:3,glassWall:true,frames:black})
         B(0,19.37,.288,w,.347,.721,iron)
         B(0,11.372,.299,w,.348,.638,black)
         if(near)for(let j=0;j<9;j++){
             const X=(j*.111111-.5)*w,d=w/9
             beam(X,12.121,X+d,18.968,.296,.092,.086,iron)
             beam(X+d,12.121,X,18.968,.308,.092,.086,iron)
             B(X+.5*d,19.631,-.437,1.276,.437,1.141,0x534f42)
             shrubs(X+.5*d,19.691,-.437,1.23,1.13,1.637,6)
         }
      })
   }
   for(let [j,z,h,id] of [[0,1556.773,12.413,17],[1,1562.561,12.412,null],[2,1568.671,12.713,null]]){
      east(439.111,z,j===2?1572.05:z+5.921,h,j===2?1:2,2,id,{awning:0x45302a})
   }
   north(1556.723,427.18,439.107,12.41,4,2,17,{awning:0x45302a})
   if(near)G(439.212,0,1558.681,H,()=>{
     R(0,3.863,.21,0,3.863,1.776,.037,iron,6)
     B(0,3.037,1.271,.118,.917,1.171,0x211d19)
     for(let s of S){
       B(0,3.69,1.27+s*.376,.023,.473,.031,black)
       G(.078*s,0,1.27,H*s,()=>{
         sign(17,0,3.076,.008,1.127,.246)
         sign(32,0,2.822,.011,.677,.137)
         B(0,3.389,.018,.964,.031,.041,bronze)
       })
     }
     B(1.871,.352,.681,1.296,.648,.607,0x49372d)
     shrubs(1.871,.573,.681,1.19,.51,.816,7)
   })
   // Street edge of the old triangular Hudson Street warehouse.
   north(1409.126,470.055,472.65,15,1,3,null,{sill:stone,ironwork:2.13})
   west(470.023,1409.213,1457.721,15,14,3,null,{sill:0xa7866e,ironwork:1.884})
   facade(492.222,1457.714,472.649,1409.137,14.983,15,3,null,{sill:0xa7866e,ironwork:1.832})
   south(1457.8,470.086,492.14,15,6,3,null,{sill:0xa7866e,ironwork:1.863})
   west(470.047,1423.667,1457.569,19.671,9,1,null,{base:1,cap:15})
   for(let [x,z,u,v] of [[473.684,1480.743,473.687,1514.02],[495.327,1480.727,473.724,1480.727],[473.706,1514.069,495.315,1514.069]]){
      seg(x,z,u,v,w=>frontage(w,48.473,11,Math.round(w/3.118),null,{base:1,t:1,cap:8.641,frames:0x674736}))
   }
   west(473.301,1480.138,1514.467,8.543,8,1,18,{t:3,wide:true,ironwork:2.118})
   north(1480.111,473.344,495.58,8.548,6,1,18,{wide:true})
   west(470.113,1514.451,1538.2,22.032,7,5,null,{t:2,ironwork:1.554})
   south(1538.239,470.174,485.339,22.031,4,5,null,{t:2,ironwork:1.554})
   k.phases(gansevoort)
   // Exhibition rooms in the former loading bays. At this distance a
   // repeated elevation has no useful parallax. The glass stays on the
   // lot boundary. Everything behind it, including the far wall, is inset.
   function rowBoutique(w,n,id,variant=0){
      const rh=id===22,brasserie=id===19,restaurant=rh||brasserie||id===44||id===47
      const linen=id===26,white=id===45,skin=id===50,jade=id===52
      const blackSteel=0x242322,gilt=0xbe8d4f
      const trim=white?0xede3d1:id===44?0xa59d90:rh?0x2d3130:linen?0x3d352a:skin?0x574a36:id===63?0x665042:blackSteel
      const inside=rh?0x594430:brasserie?0x88462f:white?0xf5e9d2:skin?0xc9ae86:jade?0x7b4f31:id===63?0xaf8f68:0x82664a
      const lx=w/n,depth=restaurant?2.67:skin?1.84:1.964
      const door=n===2?0:floor((n-1)*.5),apron=rh?.675:linen?.314:id===44?.478:.197
      const lintel=white?2.791:brasserie?3.006:rh?3.612:3.214
      const nudge=(id%8)*.013
      B(0,1.884,-depth-.07,w-.055,4.238,.182,inside)
      B(0,.14,-depth*.46,w-.053,.214,depth+.155,0x70523d)
      B(0,3.926,-depth*.461,w-.049,.452,depth+.18,trim)
      B(0,3.907,.094,w-.011,.39,.232,trim)
      for(const s of S){
        const x=s*(w*.5-.083)
        B(x,1.91,-depth*.49,.143,4.28,depth+.077,inside)
        B(x,1.979,.091+s*.009,.171,4.212,.313,trim)
      }
      // Wide spans use the neighbouring retail wall as one continuous
      // photograph. Counters, clothes, leaves and people interrupt it.
      const bays=ceil(w/6.631)
      for(let i=0;i<bays;i++){
         const x=w*((i+.5)/bays-.5),step=w/bays
         const cell=restaurant?[1,5,1,2][(i+variant)%4]:skin?5:white?8:0
         if(!skin&&!white)plate(cell,x,1.989,-depth+.034,step-.008,3.439)
         if(i)B(x-step*.5,1.963,-depth+.103,.113,3.552,.215,trim)
         if(i===0&&w>8.7||rh&&i===3||brasserie&&i===2)guest(x+.148,-depth+.641,i%2?-.33:.319,restaurant?'clerk':'browse',.251)
      }
      const panes=brasserie?3:rh?3:1
      for(let j=0;j<n;j++){
         const u=(j+.5-n*.5)*lx
         const entry=j===door||(rh&&j===n-2)
         const pier=linen||brasserie?.497:rh?.349:id===44?.126:.198
         const span=lx-pier
         const at=entry?-.084:.039
         if(j){
           const x=u-.5*lx
           B(x,1.937,.043,pier,4.09,.341,trim)
           if(linen||brasserie)brickface(x,2.093,.235,pier+.108,4.186,linen?0xd6c296:0xa6694a)
           if(rh){
              B(x,1.992,.23,.433,4.01,.082,0x343638)
              for(let d=-1;d<=1;d++)B(x+d*.102,2.017,.288,.028,3.93,.056,0x292c2b)
              for(let y of [.4,1.864,3.674])B(x,y,.327,.493,.071,.139,trim)
           }
         }
         B(u,apron*.5+.078,at,span+.027,apron+.157,.325,entry?0x6f604e:trim)
         B(u,.119,at+.061,span-.01,.202,.427,rh?0x191b1a:0x8e8272)
         if(!entry)B(u,apron+.123,at+.061,span+.054,.078,.393,trim)
         face(m.doorFilm,u,2.003+nudge*.4,at+.123,span-.003,3.536-nudge)
         B(u,lintel,at+.153,span+.061,.072,.115,trim)
         B(u,3.666,at+.157,span+.028,.089,.115,trim)
         // Under-canopy pin lights and transom.
         const e=brasserie?5:rh?3:2
         for(let q=1;q<e;q++)B(u+span*(q/e-.5),Y(lintel,3.675),at+.144,.039,3.68-lintel,.118,trim)
         B(u,3.628,-.732,span*.618,.062,.162,m.bulb)
         if(entry){
           const wd=min(span-.236,1.963)
           B(u,2.829,at+.214,span+.102,.091,.189,trim)
           for(const x of [u-wd*.5,u,u+wd*.5])B(x,1.507,at+.206,.064,2.669,.113,trim)
           for(const s of S){
             const x=u+s*.126
             B(x,1.374,at+.347,.034,.746,.039,white?bronze:gilt)
             for(const y of [1.055,1.695])B(x,y,at+.267,.042,.04,.157,trim)
             B(u+s*(wd*.25),.346,at+.193,wd*.498,.185,.072,trim)
           }
         }else if(panes>1){
           for(let q=1;q<panes;q++)B(u+span*(q/panes-.5),Y(lintel,apron),at+.167,.061,lintel-apron,.101,trim)
           if(rh)B(u,1.786,at+.163,span+.056,.048,.107,trim)
         }
         if(restaurant)barRoom(u,span,entry,j,id)
         else if(skin||white)smallGoods(u,span,entry,j,id)
         else garmentRoom(u,span,entry,j,id)
         if(rh&&j%3===0||linen&&j>0||brasserie&&j>0&&j%2===1){
           const x=u-lx*.5+.065
           B(x,2.713,.302,.168,.327,.124,blackSteel)
           R(x,2.738,.34,x,2.738,.619,.025,trim,5)
           R(x,2.768,.591,x,2.602,.591,.041,trim,5)
           if(rh){
              B(x,2.484,.511,.205,.628,.201,0x9c856a)
              B(x,2.471,.551,.16,.518,.153,m.light)
              for(let a of S)B(x+a*.047,2.475,.635,.017,.534,.026,0x51483e)
           }else{
              k.add(stoneMesh(.153,1),m.light,new T.Matrix4().makeTranslation(x,2.569,.592))
              R(x,2.684,.592,x,2.722,.592,.096,trim,8)
           }
         }
      }
   }
   function barRoom(x,w,entry,j,id){
     const rh=id===22,bistro=id===19
     const wood=rh?0x4e3729:0x773c27
     if(entry){
       B(x-w*.39,.637,-.772,.182,1.126,.224,0x57412d)
       B(x-w*.39,1.198,-.738,.434,.124,.467,0x805636,.0,.181)
       return
     }
     R(x,3.67,-.847,x,2.573,-.847,.016,0x7f572f,4)
     if(bistro){
       k.add(stoneMesh(.213,1),m.bulb,new T.Matrix4().makeTranslation(x,2.46,-.847))
       R(x,2.591,-.847,x,2.694,-.847,.107,bronze,8)
     }else{
       R(x,2.339,-.847,x,2.656,-.847,.258,m.bulb,8)
       R(x,2.671,-.847,x,2.692,-.847,.261,wood,8)
     }
     B(x,.694,-.891,w-.076,.859,.677,wood)
     B(x,1.154,-.916,w-.041,.112,.78,0xc69c6c)
     for(let s of S){
       const u=x+s*w*.253
       R(u,1.203,-.776,u,1.239,-.776,.131,ivory,9)
       B(u,1.283,-.712,.188,.115,.107,cream,.113)
       const bottle=s<0?0x3a2514:0x244632
       R(u+.172,1.23,-.927,u+.172,1.512,-.927,.059,bottle,5)
       R(u+.172,1.499,-.927,u+.172,1.634,-.927,.028,bottle,5)
       B(u+.172,1.368,-.867,.079,.092,.016,0xe5ca94)
     }
     if((j+id)%2){
       const u=x-w*.177
       R(u,1.181,-.934,u,1.46,-.934,.111,0x634327,7)
       window.CityBotanicals?.(k)?.spray(rh?1:0,u,1.391,-.934,.593,.516,-.132,2)
     }
   }
   function smallGoods(x,w,entry,j,id){
     const opt=id===45
     const shade=opt?0xe1d0aa:0xc6a368
     B(x,1.992,-1.731,w+.064,3.422,.192,shade)
     if(opt){
        B(x,2.149,-1.556,w*.781,2.057,.158,0x66523d)
        face(m.stock,x,2.143,-1.459,w*.727,1.941,.251,.501,.248,.497)
     }else{
        for(let i=0;i<5;i++){
          const y=1.135+i*.423
          B(x,y,-1.476,w,.072,.381,0xa27342)
          B(x,y-.042,-1.351,w-.063,.021,.074,m.bulb)
          const n=floor(w/.157)
          for(let q=0;q<n;q++){
            const h=[.147,.249,.204,.264][(i+floor(q/4))%4],u=x+w*((q+.5)/n-.5)
            B(u,y+h*.5+.036,-1.437,.111,h,.121,(i+floor(q/4))%3?0x4c2416:0x7b5237)
            B(u,y+.036+h*.524,-1.368,.094,h*.471,.021,0xe9dab5)
            B(u,y+.055+h,-1.437,.056,.049,.06,black)
          }
        }
     }
     if(entry)return
     B(x,.643,-.616,w-.161,.737,.742,shade)
     B(x,1.044,-.61,w-.143,.066,.768,opt?ivory:0xe5cb98)
     for(let q=0;q<4;q++){
       const u=x+w*(q-1.5)*.187
       if(opt){
          B(u,1.137,-.656,.214,.133,.247,0xf4e4bc)
          for(let s of S)R(u+s*.035,1.259,-.596,u+s*.035,1.259,-.557,.032,0x342420,6)
          B(u,1.265,-.572,.076,.012,.016,0x77542d)
       }else{
          for(let t=0;t<q+1;t++)B(u,1.128+.084*t,-.617,.292,.083,.342,q%2?0x7e8b67:0xbcb499)
       }
     }
     if(j%2&&opt)window.CityBotanicals?.(k)?.spray(3,x+w*.276,.91,-.933,.658,.771,.081)
   }
   function garmentRoom(x,w,entry,j,id){
     const dark=id===51||id===61,leather=id===26||id===52
     const ecru=0xe0cda9,trim=dark?0x28211d:0x8e765c
     const mode=(j+id)%4
     if(entry){
       B(x+w*.348,.82,-.524,.173,1.16,.191,trim)
       B(x+w*.348,1.418,-.522,.483,.659,.078,dark?0x282322:0x94714f)
       plate(leather?7:mode%2?8:6,x+w*.348,1.414,-.469,.428,.599)
       return
     }
     if(mode===2||mode===0&&leather){
       // A taller offset campaign stretches past the nearest plinth.
       const z=-1.337,u=x+(mode===2?1:-1)*w*.109,a=Math.min(w*.795,2.173)
       B(u,2.006,z,a,2.981,.166,trim)
       const p=window.CityFashionStrip?.(k)
       let page=leather?3:dark?4:id===48?1:(j+id)%3===1?0:5
       if(p){
          const [i,l,I,L]=p.uv(page,(a-.061)/2.888)
          face(p.lightbox(),u,2.008,z+.101,a-.061,2.888,i,l,I-i,L-l)
       }else plate(leather?7:6,u,2.008,z+.101,a-.061,2.888)
     }else if(!leather){
       // Curved rails are just behind the mullions. Different sleeve,
       // body and cuff lengths keep the hanging stock from reading as boxes.
       const count=k.eco?5:7
       R(x-w*.406,2.353,-1.132,x+w*.406,2.353,-1.132,.033,bronze,6)
       for(let s of S)B(x+s*w*.394,1.349,-1.132,.047,2.236,.044,trim)
       const color=[0xb78753,0xcab08e,0x533224,0x38312e,0xd4bd9f,0x586373,0x231f1b,0x354048]
       for(let i=0;i<count;i++){
          const u=x+w*.716*((i+.5)/count-.5),h=.662+.116*((i+j)%4)
          const tint=color[(j*2+floor(i/2)+(dark?4:0))%8]
          B(u,2.311,-1.129,.021,.123,.039,bronze)
          B(u,2.199-h*.5,-1.093,.166,h,.364,tint,.655+j*.12)
          B(u+.097,2.087-h*.344,-.962,.113,h*.774,.185,tint,.692,-.105,.137)
          B(u-.041,2.193,-1.053,.161,.087,.193,tint,.641)
       }
     }
     const shade=dark?0x3f332e:leather?0xceab80:0xb99772
     B(x,.391,-.551,w-.181,.277,.789,shade)
     const count=leather?3:2
     for(let i=0;i<count;i++){
       const u=x+w*(i+.5-count*.5)*.772/count
       const h=[.218,.653,.387,.476][(j+i)%4],y=h+.524
       const b=min(w*.702/count,.801)
       B(u,h*.5+.514,-.551,b,h,.548,shade)
       B(u,y,-.551,b+.025,.042,.581,dark?0x7a6754:ecru)
       if(leather){
         const tint=[0x965230,0xd58439,0x3b2822,0x876f4b,0x26352f][(j+i+id)%5]
         B(u,y+.157,-.541,.326,.269,.157,tint,.176)
         for(let s of S)B(u+s*.09,y+.299,-.539,.019,.142,.036,tint)
         B(u,y+.379,-.539,.188,.026,.037,tint)
         B(u+.006,y+.18,-.462,.057,.039,.021,0xdec384)
       }else{
         for(let a=0;a<2+(i+j)%3;a++)B(u,y+.059+a*.082,-.527,.424+.017*a,.082,.347,
           [0xdfb482,0x4f4233,0xd8d0bf,0x414752][(a+j)%4],.098*(i-a))
       }
     }
   }
   // Repeated anchors and exposed trusses under the retained industrial
   // canopies. The open version at 67 admits daylight through the frame.
   function dock(w,h=4.163,d=2.248,open=false){
     const iron=0x272728,edge=0x3a3935
     if(!open)B(0,h-.043,.493*d,w-.064,.106,d-.082,0x34302b)
     B(0,h+.056,d,w-.012,.224,.128,iron)
     B(0,h-.059,d+.006,w+.018,.018,.186,edge)
     const n=max(2,Math.round(w/3.035))
     for(let j=0;j<=n;j++){
        const x=(j/n-.5)*(w-.141)
        B(x,h-.123,d*.5,.061,.229,d,iron)
        B(x,h-.254,d*.487,.14,.035,d-.033,edge)
        if(open||j%2===0||j===n){
          R(x,h+.046,d-.118,x,h+1.241,.092,.024,iron,5)
          B(x,h+1.214,.107,.167,.181,.154,iron)
        }
        if(j<n)B(x+w/n*.493,h-.157,d-.088,.262,.054,.078,m.bulb)
     }
     if(open)for(let q=1;q<6;q++)B(0,h-.06,q*d/6,w-.091,.079,.039,edge)
   }
   function boxSign(x,h,d,wd,ht,i,bg,by=0){
     B(x,h,d,wd,.096+ht,.112,bg)
     sign(i,x,h+by,d+.067,wd-.063,ht)
   }
   function flag(x,h,depth,i,c=0x151615,w=1.065,height=.719,sub){
     R(x,h+.54,.111,x,h+.54,depth+w*.533,.028,black,6)
     for(const s of S)R(x,h+.533,depth+w*.344*s,x,h+.41*height,depth+w*.344*s,.019,bronze,4)
     B(x,h,depth,.099,height+.064,w+.064,c)
     for(const s of S)G(x+s*.062,h,depth,s*H,()=>{
        sign(i,0,sub?.09:0,.004,w,sub?height*.623:height)
        if(sub)sign(sub,0,-.261*height,.007,w*.82,height*.238)
     })
   }
   function shrubBox(x,z,w,d,h,dark,green,j){
      B(x,.121+h*.5,z,w,h,d,dark)
      B(x,.128+h,z,w+.033,.057,d+.031,green)
      B(x,.121+h+.024,z,w-.063,.044,d-.07,0x493624)
      const flora=window.CityBotanicals?.(k)
      const n=max(1,ceil(w/.584))
      for(let i=0;i<n;i++){
         const u=x+w*((i+.5)/n-.5),t=(i+j)%3
         flora?.spray(j===4?4:t===1?3:4,u,h+.086,z,.846+.086*t,.544+.142*t,-.09+t*.156,2,
           t===0?0xb3bf8e:0xdfe4c1)
         if(j!==4&&i%3===0)flora?.spray(j%2,u,h+.133,z+.122,.541,.578,.157,1)
      }
   }
   function northGans(){
     // The very low restaurant at 69 sits next to a white storefront
     // and narrow black residents' door. Four black shades per row at 67.
     seg(367.65,1612.61,374.546,1608.736,w=>{
        rowBoutique(w,3,44)
        B(0,3.717,.371,w-.064,.873,.321,0x506a5a)
        sign(44,0,3.788,.548,w-.243,.663)
        B(0,3.241,.419,w-.067,.083,.341,0xc7c5b3)
        B(0,3.149,.426,w-.205,.113,.228,0x94867d)
        for(let y of [3.286,4.164])B(0,y,.467,w-.042,.04,.228,0xbaa289)
        const n=ceil(w/.119)
        for(let i=0;i<n;i++)B(w*((i+.5)/n-.5),.378,.23,.037,.444,.021,0x877d70)
        B(0,4.718,.086,w,.095,.284,0x795542)
     })
     seg(374.541,1608.745,381.221,1604.99,w=>{
        G(.734,0,0,0,()=>rowBoutique(w-1.468,3,45))
        const door=-w*.5+.732
        B(door,1.914,-.138,1.486,4.193,.561,0x282426)
        B(door,1.466,.163,1.184,2.604,.104,0x181a1b)
        glass(door,3.26,.218,1.039,.647,2,2)
        for(let a of S){
           B(door+a*.611,1.943,.288,.11,3.822,.135,0x38312c)
           B(door+a*.223,1.488,.233,.396,1.921,.036,0x282429)
        }
        B(door+.421,1.279,.297,.054,.371,.053,0x917357)
        dock(w+.242,4.241,2.434,true)
        flag(.691,3.231,1.802,45,0xe1dacf,.839,.936,46)
        for(let i=0;i<2;i++)for(let a=-3;a<=3;a+=2){
          const x=a*.922,y=5.837+3.043*i
          glass(x,y,.088,1.067,1.928,2,(i+(a+3)/2)%4)
          for(let s of S)B(x+s*.554,y,.133,.067,2.027,.122,0x453a36)
          B(x,y+.99,.124,1.257,.177,.186,0xd3b994)
          B(x,y-.993,.136,1.249,.104,.203,0xb29876)
          B(x,y+.608,.452,1.167,.058,.972,0x302e28,.0,.634)
          for(let s of S)R(x+s*.547,y+.006,.172,x+s*.547,y+.343,.812,.015,0x423c33,4)
        }
        for(let [y,h,d,c] of [[10.923,.104,.466,iron],[11.357,.785,.326,0x43362d],[11.724,.123,.683,0x4c433b],[11.859,.179,.832,black]])
          B(0,y,.067,w+.114*d,h,d,c)
        for(let j=-2;j<=2;j++)B(j*1.809,11.319,.279,.16,.661,.38,0x726653)
        // Folding seats in the eyewear shop's reveal.
        for(let s of S){
           const x=-.414+.563*s
           B(x,.523,.714,.426,.05,.395,0xaa3626)
           B(x,.819,.546,.393,.208,.048,0xb8432c)
           for(let q of S){
             const u=x+q*.161
             R(u,.123,.919,u,.912,.53,.017,0x923222,4)
             R(u,.123,.57,u,.534,.916,.017,0x923222,4)
           }
        }
        R(-.418,.125,.677,-.418,.791,.677,.041,iron,5)
        R(-.418,.777,.677,-.418,.824,.677,.302,0xeee2c9,12)
        shrubBox(3.403,.682,.578,.689,.644,0x785340,0x876552,2)
     })
     seg(381.215,1604.988,394.519,1597.497,w=>{
        rowBoutique(w,5,47,1)
        const a=0x422c20
        B(0,3.814,.528,w-.022,.383,.951,a)
        const n=48
        for(let j=0;j<n;j++){
           const x=w*((j+.5)/n-.5),c=j%2?0xc8b89a:0x241c19
           B(x,3.856,.553,w/n-.003,.064,1.151,c,.0,.374)
           B(x,3.514,1.07,w/n-.007,.333,.062,c)
        }
        for(let s of S){
           const x=4.566*s
           shrubBox(x,.57,5.008,.651,.649,0x513825,0x694332,s<0?0:1)
           for(let q of [-2.11,2.11])B(x+q,1.736,.426,.12,3.202,.115,0x523825)
           const f=window.CityBotanicals?.(k)
           for(let j=0;j<7;j++)f?.spray(5,x+(j-3)*.664,3.446,.754,.997,.677+.191*(j%4),.105*(j-2),1)
        }
        boxSign(0,3.299,1.189,1.751,.689,47,a)
        flag(-6.494,2.766,1.288,47,0x382d25,.817,.613)
        B(-1.57,.722,1.334,.68,1.207,.111,0x30241e,.17,.125)
        sign(60,-1.519,1.078,1.479,.617,.187)
        sign(57,-1.525,.631,1.509,.538,.371)
     })
   }
   function gansTailor(){
     seg(345.125,1625.301,367.654,1612.615,w=>{
       rowBoutique(w,7,48)
       frontage(w,11.417,2,8,null,{base:1,cap:4.262,t:1,sill:0xab8567})
       dock(w,4.218,2.263)
       for(let i=0;i<2;i++)boxSign((i-.5)*13.822,3.355,.371,4.183,.511,48,black)
       flag(-8.969,3.003,1.387,48,0x272728,1.476,.551)
       for(const x of [8.487,-6.849])shrubBox(x,.826,.862,.712,.683,0x32302a,0x312c27,4)
       guest(2.553,1.008,-.321,'phone',.127)
     })
     seg(394.516,1597.495,422.286,1581.865,w=>{
       G(.011,0,0,0,()=>rowBoutique(w+.022,9,22,1))
       frontage(w,18.547,4,11,null,{base:1,cap:4.496,t:1,sill:0x654e3e})
       dock(w,4.324,2.439,true)
       for(let s of S)boxSign(s*9.476,3.337,.374,3.279,.359,49,0x222626)
       for(let x of [-13.438,-9.8,4.333,10.232]){
          const flora=window.CityBotanicals?.(k)
          R(x,.104,.743,x,.802,.743,.344,0x353635,10)
          R(x,.712,.743,x,.811,.743,.367,0x514438,10)
          R(x,.812,.743,x,1.57,.743,.057,wood,5)
          flora?.spray(4,x,1.076,.743,1.064,1.276,.11,3,0x8da87e)
       }
       const x=-1.787
       B(x,1.071,.847,.213,1.882,.136,0x2b2c2b)
       R(x,1.026,.811,x,1.648,.811,.039,bronze,6)
       boxSign(x,1.605,.89,.676,.432,56,0x332823)
       guest(x+1.051,.876,.141,'phone',.124)
       guest(x+1.817,1.358,-1.973,'browse',.124)
       for(let j=0;j<11;j++){
          const x=w*((j+.5)/11-.5)
          for(let i=0;i<4;i++){
            const y=4.496+(i+.5)*3.426
            B(x,y,.165,.05,2.122,.099,0x382f2a)
            B(x,y+.231,.173,1.582,.053,.059,0x423530)
            B(x,y+1.129,.144,1.847,.172,.143,0x614736)
          }
       }
     })
   }
   function gansStores(){
     seg(456.618,1587.465,431.92,1601.349,w=>{
        rowBoutique(w,7,26)
        frontage(w,9.657,1,7,null,{base:1,cap:4.872,t:1,sill:0xccb787})
        for(const s of S)G(6.079*s,0,0,0,()=>dock(11.863,4.062,1.583,true))
        boxSign(0,3.392,.377,2.993,.384,26,0x927c5c)
        for(let i=0;i<7;i++){
          const x=w*((i+.5)/7-.5)
          B(x,7.084,.153,.056,2.761,.064,0x423330)
          B(x,7.079,.171,2.217,.033,.048,0x443730)
        }
        // Ridge lights and two blank end gables on the old corner.
        for(let a of S){
           B(-7.518,10.332,-3.26+1.21*a,8.48,.112,2.967,0x556366,0,a*.598)
           for(let i=-4;i<=4;i++)B(-7.518+i*.938,10.37,-3.26+1.21*a,.091,.126,2.991,0x40342b,0,a*.598)
        }
        B(-7.518,11.185,-3.26,8.687,.124,.19,0x313536)
        for(let i=0;i<3;i++)guest(1.063+i*.676,1.113+(i%2)*.445,1.724+.85*i,i%2?'phone':'browse',.117)
     })
     const d=.5125
     G(381.176,0,1629.756,d+pi,()=>{
       frontage(61.376,8.629,1,17,null,{cap:4.533,base:1,t:1,sill:0x765748})
       // Store lines follow the breaks in the surveyed base. Zegna at
       // 66, neutral window for the rotating tenant at 68, and the
       // larger 70–74 Saint Laurent plot fronting number 72.
       const sections=[[-30.688,-22.994,50,2],[-22.994,-15.604,61,2],[-15.604,-8.216,62,2],
         [-8.216,.334,63,3],[.334,7.674,59,2],[7.674,30.755,51,6]]
       for(let [a,b,id,n] of sections)G(Y(a,b),0,0,0,()=>{
          rowBoutique(b-a,n,id)
          dock(b-a,4.242,2.143)
          const width=id===50?2.014:id===51?5.766:id===63?2.129:3.164
          boxSign(n%2?0:-(b-a)/n*.5,3.408,.314,width,.457,id,id===62?0xb49c7e:0x231f1b)
          if(id===61||id===51||id===50)flag(-(b-a)/2+.408,3.121,1.535,id,0x23201f,1.373,.488)
          if(id===51||id===62||id===50){
            shrubBox((b-a)*.419,.729,.821,.691,.783,0x272826,0x30332e,4)
            guest((b-a)*.178,.917,-2.873,'browse',.135)
          }
       })
       for(let i=0;i<17;i++){
          const x=61.376*((i+.5)/17-.5)
          B(x,6.397,.151,.082,2.463,.097,0x252629)
          B(x,6.359,.182,1.981,.056,.068,0x292622)
          B(x,7.624,.159,2.078,.173,.124,0x634634)
       }
     })
   }
   function pastisTrim(w){
      const n=18.32
      G(-.281,0,0,0,()=>rowBoutique(n,5,19))
      for(let s of S){
         const start=-.281+s*n*.5,u=.5*w*s
         G(Y(start,u),0,0,0,()=>rowBoutique(abs(u-start),1,s>0?52:62))
      }
      for(let i=0;i<9;i++){
        const x=w*((i+.5)/9-.5)
        B(x,6.141,.157,.073,2.246,.066,0x322b23)
        B(x,6.282,.173,1.684,.052,.057,0x292621)
        B(x,7.251,.165,1.824,.172,.183,0x875638)
      }
      // Box-pressed edge of the enamel lettering over the covered terrace.
      B(0,4.523,1.921,15.692,.714,.083,0x9a3024)
      B(0,4.566,1.984,3.742,1.123,.081,0x98271b)
      for(let s of S)sign(s>0?54:53,s*4.782,4.519,1.979,5.876,.573)
      sign(55,0,4.572,2.04,3.586,1.031)
      for(let s of S){
        B(s*8.619,1.679,2.433,.077,3.158,1.759,0x24332b)
        B(s*4.975,3.239,3.184,7.18,.214,.116,0x234633)
        for(let t=0;t<4;t++){
          const x=(1.341+2.409*t)*s
          B(x,1.856,3.232,.048,2.646,.075,0x283629)
          R(x,3.186,2.618,x,2.562,2.618,.017,bronze,5)
          k.add(stoneMesh(.144,1),m.bulb,new T.Matrix4().makeTranslation(x,2.569,2.618))
        }
        for(let t=0;t<11;t++)window.CityBotanicals?.(k)?.spray(t%3===0?0:4,s*(1.62+t*.647),.832,3.098,.934,.574+.279*(t%3),.19*t,2,t%3?0x91a379:0xeae6da)
      }
      for(let s of S){
        R(s*1.231,.163,2.868,s*1.231,1.572,2.868,.044,0x58422c,6)
        boxSign(s*1.231,1.441,2.967,.572,.638,s>0?57:58,0x473227)
      }
   }
   function gansevoort(){
   const row={ironwork:1.861,t:1,sill:0x704e3a}
   facade(434.94,1574.325,439.091,1572.095,12.725,2,2,null,row)
   facade(425.434,1580.049,434.945,1574.324,4.274,3,0,null,{cap:4.196,ironwork:1.713})
   if(!near){
   facade(394.516,1597.495,422.286,1581.865,18.547,10,4,22,{...row,sill:0x5d3c31,awning:0x36312e,ironwork:0})
   facade(381.215,1604.988,394.519,1597.497,4.434,4,0,47,{...row,cap:4.181})
   facade(374.541,1608.745,381.221,1604.99,11.79,4,2,45,row)
   facade(367.65,1612.61,374.546,1608.736,4.727,2,0,44,{cap:4.183})
   facade(345.125,1625.301,367.654,1612.615,11.417,7,2,null,row)
   }
   facade(334.82,1603.682,345.047,1625.262,11.413,6,2,null,row)
   // Gansevoort Row, including the restored two-storey brick fronts under
   // the more recent setbacks. Track the sidewalk angle to the nearest pier.
   if(!near)facade(456.618,1587.465,431.92,1601.349,9.657,7,1,26,{wide:true,ironwork:1.74})
   seg(431.925,1601.332,407.938,1614.812,w=>{
      frontage(w,8.22,1,9,19,{...row,cap:4.419,sill:0x785742,omit:true,base:near?1:0})
      if(near){
         dock(w,4.094,1.862)
         pastisTrim(w)
         B(0,3.421,2.236,17.241,.086,1.861,0x23332e,0,.189)
         for(let i=-13;i<=13;i++)R(i*.623,3.859,1.633,i*.623,4.039,1.633,.053,m.bulb,5)
         for(let s of S){
            B(s*4.878,.441,3.157,7.289,.876,.691,0x273f33)
            shrubs(s*4.878,.786,3.158,7.19,.492,.724,19)
            B(s*8.61,1.591,3.132,.097,3.214,.084,iron)
            for(let j=0;j<3;j++){
              const x=s*(2.17+j*2.318)
              R(x,.104,1.682,x,.803,1.682,.048,bronze,6)
              R(x,.051,1.682,x,.115,1.682,.272,iron,8)
              R(x,.771,1.682,x,.817,1.682,.434,cream,14)
              for(let side of S){
                const u=x+.664*side
                B(u,.477,1.681,.417,.041,.421,0x896242)
                B(u+.232*side,.762,1.681,.042,.454,.402,0x8b6448)
                for(const z of [1.512,1.818])B(u,.264,z,.253,.461,.037,0x664630)
                R(x+.148*side,.811,1.622,x+.148*side,.983,1.622,.044,0xad9a7c,6)
                guest(u,1.681,-side*H,'diner',.026,.471,.096,true)
              }
            }
         }
      }
   })
   const d=.5125
   if(!near)G(381.176,0,1629.756,d+pi,()=>{
      frontage(61.376,8.629,1,15,null,{wide:true,t:2,ironwork:1.89})
      sign(24,-12.918,3.758,.396,6.982,.521)
      sign(25,12.176,3.661,.391,6.811,.517)
   })
   G(383.229,0,1640.71,d,()=>{
      for(let s of S)G(0,0,s*7.344,s===1?0:pi,()=>{
         frontage(50.776,20.767,3,14,null,{cap:8.579,base:1,t:0,frames:iron,wide:true})
      })
   })
   if(near)k.phases(northGans,gansTailor,gansStores)
   }
 }
 function plazas(){
   // The three pedestrian islands line the fork of Ninth and Hudson. Stay on
   // surveyed paving and leave a clear promenade along the storefronts.
   function pavers(ring){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(ring.flatMap(([x,z])=>[x,.034,z]),3))
      g.setAttribute('uv',new T.Float32BufferAttribute(ring.flat(),2))
      g.setIndex(T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]).flatMap(([a,b,c])=>[a,c,b]))
      k.add(g,m.granite)
   }
   pavers([[453.91,1391.89],[456.812,1388.04],[471.34,1388.41],[476.95,1405.43],[478.17,1408.26],[469.427,1408.26],[469.427,1456.998],[460.443,1456.411],[457.216,1455.26],[456.53,1399.46],[453.94,1395.77]])
   pavers([[456.84,1475.321],[459.45,1472.677],[472.561,1472.431],[472.561,1513.823],[469.86,1513.823],[469.86,1539.24],[500.211,1539.24],[497.46,1545.728],[466.326,1564.56],[459.432,1563.664],[454.249,1559.32]])
   // The streaming ground now carries Gansevoort's granite and iron.
   if(!k.shared?.streetSetts)P(395.86,-.128,1609.788,8.81,108.664,m.granite,.5125+H,-H)
   function picnic(x,z,angle,id){
      G(x,.039,z,angle,()=>{
         R(0,0,0,0,2.681,0,.021,0x594638,7)
         R(0,.709,0,0,.759,0,.459,0x383936,14)
         R(0,.756,0,0,.781,0,.454,0x535650,14)
         R(0,.019,0,0,.081,0,.314,soot,8)
         B(0,.371,0,.085,.674,.086,iron)
         const furled=id%9===5,N=8
         const canvas=furled?0xac2425:id%3===1?0xc5161f:0xd8232c
         const canopy=(a,d,y)=>[d*sin(a),y,d*cos(a)]
         for(let i=0;i<N;i++){
            const a=i*pi/4,b=a+pi/4
            if(furled){
              quad(m.silk,canopy(a,.187,1.21),canopy(b,.187,1.21),canopy(b,.038,2.714),canopy(a,.038,2.714),
                0,0,1,1,i%2?red:canvas)
              continue
            }
            const u=canopy(a,1.597,2.173),v=canopy(b,1.597,2.173),mid=canopy((a+b)*.5,1.452,2.11)
            const f=canopy(a,.098,2.695),g=canopy(b,.098,2.695),c=canopy((a+b)*.5,.094,2.69)
            const drop=p=>[p[0],p[1]-.071,p[2]]
            quad(m.silk,f,u,mid,c,0,0,.5,.931,canvas)
            quad(m.silk,c,mid,v,g,.5,0,.5,.931,canvas)
            quad(m.silk,u,drop(u),drop(mid),mid,0,.931,.5,.068,canvas)
            quad(m.silk,mid,drop(mid),drop(v),v,.5,.931,.5,.068,canvas)
            R(0,2.622,0,...drop(u),.012,0x765745,4)
            if(!k.eco)R(0,2.237,0,...canopy(a,.631,2.406),.008,0x44382b,4)
         }
         if(furled)R(0,1.895,0,0,1.952,0,.147,0xe44946,8)
         R(0,2.664,0,0,2.716,0,.099,canvas,8)
         R(0,2.707,0,0,2.769,0,.038,bronze,7)
         R(0,2.123,0,0,2.268,0,.068,0x4e3527,7)
         for(let s of S){
            const c=r()>.5?0x8e8376:0x554f49
            for(let j=0;j<4;j++)B(s*.789,.461,(j-1.5)*.109,.447,.027,.092,c)
            for(let d of S){
              const z=d*.171
              R(s*.589,.01,z,s*.996,.858,z,.019,iron,4)
              R(s*.974,.014,z,s*.606,.433,z,.019,iron,4)
            }
            for(let y of [.636,.714,.792,.87])B(s*(.96+(y-.72)*.157),y,0,.027,.054,.418,c)
            const meal=id%7===0||id%5===2
            if(id%3!==2||s>0){
              R(s*.104,.782,.233,s*.104,.921,.233,.039,id%2?0xa17d58:ivory,6)
              R(s*.104,.923,.233,s*.104,.942,.233,.046,id%2?cream:0x37343a,6)
              if(meal){
                 R(s*.266,.781,-.057,s*.266,.804,-.057,.136,0xc5c2b6,10)
                 k.add(stoneMesh(.099,0),0xbb7536,new T.Matrix4().makeScale(.836,.634,1.204).setPosition(s*.26,.829,-.059))
              }
            }
            if(!furled&&id%5!==4&&(id%3!==2||s>0))guest(s*.789,0,-s*H,'diner',0,.474,s*.08,id%3!==2)
         }
      })
   }
   function bed(x,z,w,d,index){
     const trim=index%2?0x4a4037:0x3a3a39
     const y=.033
     B(x,y+.316,z,w,.632,d,trim)
     B(x,y+.643,z,w-.031,.023,d-.031,0x352622)
     for(const s of S){
       B(x+s*(w*.5-.017),y+.655,z,.094,.09,d+.074,0x64645e)
       B(x,y+.655,z+s*(d*.5-.012),w,.09,.097,0x64645e)
       B(x+s*(w*.5+.035),y+.153,z,.058,.072,d,black)
       const count=ceil(d/1.516)
       for(let j=1;j<count;j++)B(x+s*(w*.5+.027),y+.351,z+d*(j/count-.5),.046,.55,.071,0x73685c)
     }
     // Back-to-back grasses and lavender break the hard rim at changing
     // heights. Keep every root and the bench returns inside the island.
     let rows=ceil(d/.612)
     for(let i=0;i<rows;i++)for(let j=0;j<3;j++){
        const a=x+(j-1)*w*.313+.086*(r()-.5),b=z+d*((i+.55)/rows-.5)
        const h=.513+r()*.579+(j===1?.336:0),w0=.493+.218*r()
        const angle=r()*pi,t=(j===1||r()>.54)?1:0
        const tint=[0xc8db9b,0xfffee9,0xd3ccaa,0xe4e7c1][(i+2*j)%4]
        for(let n=0;n<(k.eco?2:3);n++){
           const t0=angle+n*pi/3,dx=w0*sin(t0),dz=w0*cos(t0)
           quad(m.grasses,[a-dx,.624,b-dz],[a+dx,.624,b+dz],[a+dx+.085,.624+h,b+dz],[a-dx+.085,.624+h,b-dz],
             .001+.5*t,.002,.498,.995,tint)
        }
     }
     if(index<7){
       B(x,.341,z+d/2+.361,w-.022,.293,.606,0x9d9383)
       for(let j=0;j<5;j++)B(x,.527,z+d/2+.108+.117*j,w+.063,.061,.108,j%2?0x916342:0xa66d4a)
       guest(x+.31,z+d/2+.462,0,null,.034,.514)
     }
   }
   for(let j=0;j<tables.length;j+=6)k.phases(function terraceTables(){
     for(let i=j;i<min(j+6,tables.length);i++)picnic(...tables[i],r()*pi,i)
   })
   k.phases(function plazaBeds(){
     for(const [i,box] of beds.entries())bed(...box,i)
   },bollards)
   function bollards(){
   for(let [x,z,n,dx,dz] of [[455.962,1389.219,6,2.61,0],[456.367,1398.411,6,.175,2.357],[457.172,1559.951,5,2.357,.331],[457.623,1538.256,5,0,3.574]]){
      for(let j=0;j<n;j++){
         const X=x+j*dx,Z=z+j*dz
         const h=.423+r()*.088
         B(X,.012+h*.5,Z,1.232,h,.619,m.granite,dz>dx?H:0)
         B(X,.021+h,Z,1.211,.036,.605,stone,dz>dx?H:0)
         if(j===2){
           R(X+.743,.039,Z+.417,X+.743,.886,Z+.417,.216,0x252522,10)
           R(X+.743,.818,Z+.417,X+.743,.914,Z+.417,.241,0x413832,10)
           R(X+.743,.899,Z+.417,X+.743,.926,Z+.417,.176,black,10)
         }
      }
   }
   for(let [x,z] of [[468.031,1410.776],[457.581,1416.641],[459.11,1454.92],[468.79,1538.617],[470.42,1559.417]]){
      B(x,.559,z,1.352,1.056,1.352,0x686f71)
      B(x,1.012,z,1.422,.147,1.422,soot)
      shrubs(x,.982,z,.998,1.182,1.052,12)
   }
   for(let [x,z,angle,id] of [[446.47,1389.47,H,34],[447.48,1569.46,pi*.21,35],[462.876,1388.117,-.742,33]]){
      G(x,0,z,angle,()=>{
         R(0,0,0,0,3.784,0,.041,iron)
         B(0,3.284,0,1.262,.309,.064,0x243e3e)
         sign(id,0,3.287,.037,1.244,.294)
         G(0,3.284,0,pi,()=>sign(id,0,0,.038,1.244,.294))
      })
   }
   }
 }

 G(b.x,0,b.z,b.ry,()=>G(-Ox,0,-Oz,0,()=>k.phases(factory,westBuildings,places)))
}
window.Landmarks||={}
window.Landmarks.chelseaMarket={bins,ignoreBins:['1012541'],lon:-74.00647103937152,lat:40.74054828566624,north:29,w:404,depth:496,h:53,build,walk,block,phased:true,phaseMid:true,
   init(k,b){window.CityDoorCut?.(k,b,this,[
      {id:1012214,trim:0x372d27},
      {id:1012215,head:3.812,h:4.722,trim:0x242222,fascia:'RH'},
      {id:1012238,head:3.146,trim:0x28221e}
   ])}}
})()

;
// districts/chelseaRows.js
;;(()=>{
'use strict'
// Chelsea, three avenue intervals split into compact streaming groups.
// BIN, roof cm, floors, street number, style, masonry, safe projection cm,
// street-facing edges in the original polygon order (2 * index + avenue).
;(()=>{
 const {abs,min,max,round,floor,hypot,sin,cos,PI}=Math,S=[-1,1],half=PI/2
 const blocks=[
  [
   [1080371,371,1,493,7,9,326,5,2],
   [1080370,677,2,212,7,1,326,3],
   [1078456,2089,6,212,7,8,326,9],
   [1012663,1642,4,491,2,0,326,2],
   [1012664,1636,4,489,2,10,326,2],
   [1012665,1576,4,487,2,0,326,4],
   [1012666,1567,4,485,2,1,326,4],
   [1012667,1640,4,483,2,9,326,4],
   [1012668,1579,5,481,2,1,326,4],
   [1012669,1574,4,479,2,0,326,4],
   [1012670,1635,4,477,2,10,326,4],
   [1012671,1851,5,473,3,4,326,4],
   [1012672,1974,5,467,2,3,326,4],
   [1012673,1932,4,467,2,3,326,4],
   [1012674,1904,4,461,2,4,326,2,4],
   [1012675,2006,4,459,2,3,326,4],
   [1012676,1789,5,455,2,3,326,4],
   [1012677,1734,5,453,6,7,326,6],
   [1012678,1669,5,451,6,7,326,4],
   [1012679,1751,5,449,3,3,326,4],
   [1012680,1564,5,447,3,4,326,4],
   [1012682,1602,4,441,3,3,326,4],
   [1012683,1726,4,439,2,4,326,4],
   [1012684,1696,4,437,2,3,326,4],
   [1012685,1700,4,435,2,3,326,4],
   [1012686,1402,4,433,2,4,326,4],
   [1012687,1426,3,431,2,3,326,4],
   [1085545,2091,4,429,2,3,326,4],
   [1012688,2030,4,427,2,3,326,4],
   [1012689,1644,4,425,2,4,326,2],
   [1012690,1972,5,423,2,1,326,2],
   [1077212,2052,6,421,6,10,326,6],
   [1012692,2069,5,419,2,1,326,4],
   [1012693,1970,4,417,2,0,326,4],
   [1012694,1681,4,415,2,10,326,4],
   [1012695,1634,4,413,2,0,326,4],
   [1012696,1644,5,411,2,1,326,4],
   [1012697,2703,6,400,6,1,326,25,23]
  ],
  [
   [1012608,1045,3,473,6,1,326,5,2],
   [1012662,1441,3,188,7,1,326,3],
   [1012609,1045,3,471,3,0,326,2],
   [1012610,1045,3,469,3,10,326,2],
   [1012611,1045,3,467,3,0,326,2],
   [1012612,1104,3,465,3,1,326,2],
   [1012613,1812,5,463,1,9,326,2],
   [1012614,1573,4,461,3,4,326,6],
   [1012615,1586,4,459,3,3,326,4],
   [1012616,1611,5,457,3,3,326,2],
   [1012617,1580,4,455,3,4,326,2],
   [1012618,1651,4,453,3,1,326,2],
   [1012661,1533,4,460,3,9,37,10],
   [1012619,1579,4,451,3,3,326,2],
   [1012660,1928,4,458,3,1,28,8],
   [1012620,1545,5,449,3,4,326,2],
   [1012659,1386,4,456,1,0,70,12],
   [1012621,1548,4,447,3,3,326,2],
   [1012622,1798,5,445,3,10,326,4],
   [1012658,1776,5,454,3,10,26,34],
   [1012623,1258,3,443,3,0,326,6],
   [1012657,1655,4,452,1,0,25,18],
   [1012624,1676,5,441,3,1,326,4],
   [1012656,1373,3,450,1,1,36,10],
   [1012655,1462,4,448,3,9,32,12],
   [1012625,1246,4,439,3,9,326,4],
   [1012654,1658,5,446,3,1,51,12],
   [1012653,1394,3,444,1,0,28,16],
   [1012652,1373,4,442,5,10,32,10],
   [1012651,1422,3,440,1,0,28,12],
   [1012627,1801,4,427,3,1,326,2],
   [1078454,1487,3,436,1,10,49,10],
   [1012628,1803,5,425,3,3,326,6],
   [1078453,1335,3,434,1,0,30,16],
   [1012650,1215,3,432,1,1,28,14],
   [1012629,1891,6,423,6,0,326,2],
   [1012649,1240,3,430,1,9,31,8],
   [1012648,1247,2,428,1,1,33,8],
   [1012630,1742,4,417,1,1,326,2],
   [1012647,1498,3,426,1,0,37,10],
   [1078452,1536,4,424,1,1,65,12],
   [1012631,1324,3,415,1,9,326,2],
   [1078451,1644,4,422,1,9,59,2],
   [1012632,1592,4,413,1,1,326,2],
   [1012633,1628,5,411,3,3,326,2],
   [1012634,1596,4,409,3,3,326,2],
   [1078449,1817,4,414,6,0,0,12],
   [1012635,1596,4,407,3,4,326,2],
   [1012636,1567,4,405,3,3,326,10],
   [1078448,1779,5,412,3,10,22,8],
   [1078447,1813,5,410,3,0,32,6],
   [1012637,1742,5,403,5,3,223,18],
   [1012646,1813,5,408,3,10,34,6],
   [1012645,1782,5,406,3,0,37,6],
   [1012640,1636,5,191,7,10,326,3],
   [1012644,1780,5,404,3,1,40,6],
   [1012638,717,2,187,7,6,326,1],
   [1012639,750,2,189,7,6,326,1],
   [1012641,1721,5,193,6,0,326,5],
   [1012643,1739,5,402,3,9,43,8],
   [1080369,1186,2,183,6,0,232,2,1],
   [1080368,657,2,185,7,6,326,1],
   [1012642,1657,5,400,7,1,326,7,4]
  ],
  [
   [1012568,1610,5,146,6,10,106,4,9],
   [1012569,1647,5,148,7,11,326,5],
   [1012570,1649,5,150,6,0,326,7],
   [1012553,1024,3,132,7,1,326,11],
   [1012555,2075,5,136,7,1,326,5],
   [1012554,1250,4,134,7,0,326,11],
   [1012571,503,1,459,6,1,157,6],
   [1012606,1760,5,458,1,1,326,16],
   [1012566,1859,5,0,6,2,0,12],
   [1012605,1363,4,456,3,0,277,8],
   [1012572,605,2,0,6,0,156,2],
   [1012604,1565,4,454,3,10,326,6],
   [1083209,2479,6,448,6,10,0,6],
   [1012603,1374,4,452,3,0,325,6],
   [1089993,1951,6,0,6,2,179,2],
   [1012602,1442,4,450,3,1,323,6],
   [1077227,2150,6,448,6,1,0,8],
   [1012601,1473,4,448,3,9,321,6],
   [1078446,1498,4,446,5,4,189,10],
   [1012600,1432,4,446,3,1,319,10],
   [1012599,1393,3,444,3,0,316,10],
   [1012560,1171,3,445,5,5,174,6],
   [1012598,1401,4,442,3,10,315,14],
   [1012597,1359,5,440,3,0,313,6],
   [1012565,3627,11,0,6,9,2,24,22],
   [1012596,1390,5,438,3,1,311,6],
   [1012561,1143,2,443,6,0,164,4],
   [1012595,1960,5,436,1,9,308,14],
   [1012574,1201,3,443,5,3,147,2],
   [1012594,1870,4,434,3,3,309,18],
   [1012575,2297,7,0,6,2,212,14],
   [1012593,1737,5,428,3,0,326,8],
   [1012592,1920,6,424,6,10,316,22],
   [1012591,1890,6,422,6,0,312,32],
   [1012590,1890,6,420,6,1,307,24],
   [1012589,1700,3,418,0,0,367,8],
   [1012588,1670,3,416,0,0,327,6],
   [1012587,1731,3,414,0,0,314,8],
   [1012586,1731,3,412,0,0,367,10],
   [1012585,1731,3,410,0,0,316,6],
   [1012576,1846,7,401,6,8,160,16,8],
   [1012584,1700,3,408,0,0,367,6],
   [1012583,1721,3,406,0,0,319,6],
   [1012582,1356,3,404,4,1,326,10],
   [1012581,1852,5,402,5,0,59,28],
   [1078443,1904,7,401,6,0,163,12,20,11,9],
   [1078444,1900,7,401,6,1,326,7],
   [1012577,1713,4,159,7,7,326,3],
   [1012579,1714,5,165,7,0,326,1],
   [1012578,1350,4,161,6,1,326,1]
  ],
  [
   [1013375,1958,5,368,7,9,11,18,15],
   [1013338,1787,5,200,7,1,326,11],
   [1013376,1832,5,206,7,2,326,3],
   [1013340,2073,6,204,7,1,326,7],
   [1013342,1511,4,361,3,3,326,2],
   [1013343,1480,4,359,3,4,326,2],
   [1013344,1480,4,357,3,3,326,2],
   [1013345,1480,4,355,3,3,326,2],
   [1078501,1633,4,353,6,3,326,2],
   [1013377,1633,4,351,3,3,326,2],
   [1013346,1583,3,349,1,1,326,2],
   [1013347,1687,4,345,6,0,326,2],
   [1013348,1876,4,343,1,10,326,4],
   [1013349,1632,4,341,1,0,326,4],
   [1013350,1815,4,337,6,8,326,2],
   [1013351,1732,4,333,6,10,326,2],
   [1013352,1570,4,331,1,1,326,2],
   [1013353,1479,4,329,5,0,326,2],
   [1013354,1540,5,327,5,10,326,2],
   [1013355,1380,3,325,1,0,326,4],
   [1013356,1745,4,323,1,1,326,4],
   [1013357,1598,4,321,5,9,326,4],
   [1013358,1628,5,319,5,1,326,4],
   [1013359,1628,5,317,5,0,326,2],
   [1013430,2347,7,305,6,1,326,26,28]
  ],
  [
   [1013280,1489,4,184,7,4,326,7],
   [1013279,1463,4,182,6,3,326,7],
   [1013282,1208,3,359,1,10,225,2],
   [1013283,1177,3,357,1,0,226,2],
   [1013284,1430,3,355,1,1,226,2],
   [1013285,1147,3,353,1,9,227,6],
   [1013286,1427,4,351,1,1,228,4],
   [1013287,1470,4,349,1,0,228,6],
   [1013288,1697,4,347,3,10,229,4],
   [1013331,1709,3,350,1,0,184,18],
   [1013289,1793,5,345,5,5,230,2],
   [1013330,1376,3,348,1,10,0,6],
   [1013290,1252,4,343,5,0,231,2],
   [1013333,1524,4,346,1,9,156,10],
   [1013328,1400,3,344,1,1,168,6],
   [1013291,2020,6,337,6,1,232,2],
   [1013327,1383,3,342,1,9,155,6],
   [1013292,1739,5,335,5,0,233,26,24],
   [1013326,1358,3,340,1,1,127,14],
   [1013293,1815,5,333,5,1,234,20],
   [1013325,1645,3,338,1,0,184,8],
   [1013294,1876,5,331,5,3,235,10],
   [1013324,2049,6,334,6,7,166,24],
   [1078510,1632,5,329,5,3,236,6],
   [1013323,1390,3,332,1,0,187,16],
   [1013295,1798,5,327,5,4,237,20],
   [1013322,1390,3,330,1,1,180,10],
   [1013296,1798,5,325,5,3,237,18],
   [1013321,1407,3,328,1,9,177,12],
   [1013297,1410,4,323,5,10,238,10],
   [1013320,1737,4,326,1,1,181,14],
   [1013298,1740,5,321,5,5,239,10],
   [1013319,1301,3,324,1,0,187,14],
   [1013318,1739,4,322,5,10,194,6],
   [1013299,1783,5,319,5,0,240,22],
   [1013317,1737,4,320,5,0,185,6],
   [1013300,1722,5,317,5,3,241,2],
   [1013316,1757,4,318,1,1,170,10],
   [1013301,1898,6,313,6,0,242,22],
   [1013315,1970,5,316,1,6,155,10],
   [1013314,1246,4,314,1,3,219,18],
   [1013302,1747,5,311,5,1,201,10],
   [1068005,1246,3,312,6,9,222,12],
   [1013303,1882,5,309,5,3,202,2],
   [1013313,1216,3,310,5,4,224,10],
   [1084279,1600,5,305,5,3,203,6],
   [1013312,1277,3,308,5,3,10,8],
   [1013304,1977,5,303,5,4,204,44],
   [1013311,1186,4,306,5,1,229,2]
  ],
  [
   [1078513,1788,5,170,6,0,326,19],
   [1078514,1749,5,170,6,1,0,24,21,22],
   [1013244,1736,4,361,3,4,229,2],
   [1013277,1764,5,356,5,4,0,20],
   [1013245,1770,4,359,3,3,229,2],
   [1013276,1344,3,354,6,9,0,8],
   [1013246,1709,3,357,3,3,229,2],
   [1013275,1406,4,352,5,1,12,10],
   [1013247,1776,4,355,3,4,228,2],
   [1013274,1602,4,350,5,0,0,10],
   [1013248,1406,3,353,1,1,228,2],
   [1013273,1702,4,348,5,3,29,10],
   [1013249,1576,3,351,3,3,227,2],
   [1013250,1368,3,349,3,4,227,2],
   [1013272,2046,6,342,6,0,2,2],
   [1013251,1398,3,347,3,3,227,2],
   [1013252,1493,4,345,1,10,226,2],
   [1013253,1278,4,343,1,0,226,2],
   [1013254,1481,3,341,1,1,225,2],
   [1013255,1485,5,339,1,9,225,2],
   [1078515,1261,4,337,5,0,225,2],
   [1013256,1418,4,335,1,0,224,6,4],
   [1013257,1660,5,333,5,0,223,4],
   [1076130,1426,4,331,1,1,223,4],
   [1013258,1341,4,329,6,3,222,2],
   [1013261,1505,4,313,5,10,199,6],
   [1013271,1757,5,312,5,5,52,26],
   [1078517,1447,4,311,5,3,204,4],
   [1078531,1876,5,310,5,0,28,10],
   [1078525,1303,4,307,5,1,222,4],
   [1078530,1835,5,308,5,5,34,14],
   [1078523,1303,4,307,5,3,238,4],
   [1013270,1780,5,306,5,10,35,38],
   [1078528,1303,4,305,5,3,238,4],
   [1013269,1678,5,304,5,3,68,2],
   [1013262,1042,3,303,5,5,237,4],
   [1013265,1123,3,203,7,0,326,3],
   [1013266,1895,5,205,6,1,326,9],
   [1013267,1895,5,207,6,9,326,3],
   [1013264,1123,3,201,7,1,326,1]
  ],
  [
   [1013195,1318,4,154,7,9,326,5],
   [1013194,1318,4,152,7,1,326,5],
   [1013193,1318,4,150,7,0,326,5],
   [1078503,1758,4,160,6,11,326,5],
   [1078504,1844,4,362,6,1,0,12,7],
   [1013241,1332,4,158,7,0,326,9],
   [1013192,668,2,148,6,1,259,4,7],
   [1013242,1349,4,156,7,1,326,9],
   [1078505,1844,4,160,5,3,252,4],
   [1013196,1455,4,367,5,4,265,2],
   [1082790,1620,4,360,3,4,187,12],
   [1013197,1436,3,365,5,3,268,2],
   [1013240,1595,4,358,3,3,326,8],
   [1013198,1458,3,363,5,10,272,2],
   [1013239,1595,4,356,3,3,326,6],
   [1013199,1230,3,361,5,5,275,2],
   [1013238,1565,5,354,3,4,169,6],
   [1013237,1565,4,352,3,3,326,6],
   [1013200,1047,3,359,5,0,279,2],
   [1013236,1565,4,350,3,3,146,6],
   [1013235,1534,4,348,3,4,326,2],
   [1013201,1108,3,355,5,3,282,2],
   [1013202,1253,3,353,5,0,285,2],
   [1013203,1253,3,351,5,1,288,10],
   [1013204,1253,3,349,5,3,292,2],
   [1013205,1138,3,345,5,4,295,2],
   [1013206,1175,3,345,5,3,298,2],
   [1013207,1267,3,343,6,10,302,2],
   [1013208,1179,3,341,5,5,304,2],
   [1013209,1417,4,339,5,0,307,2],
   [1013233,1522,3,334,1,0,0,10],
   [1013210,1289,4,335,6,1,313,8],
   [1013232,1411,3,332,3,1,200,10],
   [1013231,1381,3,330,3,9,0,10],
   [1013211,1779,5,333,5,0,318,6],
   [1013230,1381,3,328,3,1,195,10],
   [1013229,1381,4,326,3,0,0,12],
   [1013212,1385,3,331,5,1,326,4],
   [1013228,1381,3,324,3,3,191,10],
   [1013213,1590,3,329,5,3,326,4],
   [1013227,1381,3,322,3,0,0,18],
   [1013214,1416,3,327,5,4,326,4],
   [1013226,1438,3,320,1,1,185,10],
   [1013215,1355,3,325,5,3,326,4],
   [1013225,1488,4,318,1,9,0,12],
   [1013216,1324,3,323,5,10,326,4],
   [1013217,1294,3,321,5,5,326,2],
   [1013224,2039,6,312,6,8,0,34],
   [1013218,1385,3,319,5,0,326,6],
   [1013223,1383,3,310,5,4,0,14],
   [1013222,1262,4,308,5,3,168,6],
   [1013221,1545,4,306,5,1,214,14]
  ],
  [
   [1013091,1522,4,128,5,5,255,6,11],
   [1013092,1220,4,130,7,0,326,5],
   [1013129,992,3,138,7,1,326,5],
   [1013128,1039,3,140,7,0,326,5],
   [1013094,1820,5,134,7,0,326,3],
   [1013093,1338,4,132,7,1,326,9],
   [1013130,1603,4,136,7,0,326,13],
   [1013095,984,3,359,5,1,253,6],
   [1013126,1074,3,362,5,10,217,10],
   [1013125,1219,4,0,5,3,132,6],
   [1013124,2345,6,340,6,2,134,8],
   [1013123,2155,6,338,6,9,228,16,18],
   [1013122,1778,4,336,5,1,230,16],
   [1013097,1529,4,333,5,4,239,2],
   [1013121,1930,4,334,5,0,127,10],
   [1013098,1506,3,331,6,8,238,2,4],
   [1013120,1932,4,332,5,3,125,8],
   [1013099,1195,3,329,5,10,237,2],
   [1013119,1745,6,328,6,0,109,8],
   [1013100,1518,4,327,5,5,236,6],
   [1013118,1238,3,326,5,5,235,6],
   [1013117,1279,3,324,5,10,137,6],
   [1013101,2067,6,319,6,0,234,2],
   [1084977,1793,5,318,6,0,115,16,18],
   [1013102,1194,3,317,5,3,231,4],
   [1013103,1497,4,315,5,0,326,2],
   [1013116,1793,5,316,5,3,240,16],
   [1013115,1793,5,314,5,4,149,16],
   [1013114,1128,4,312,5,3,241,8],
   [1013113,1097,3,310,5,1,242,6],
   [1013112,1067,3,308,5,0,99,6],
   [1013111,1165,4,306,5,3,170,8],
   [1013104,1793,4,303,5,1,225,4],
   [1013107,1190,3,165,7,8,326,3],
   [1013109,2077,5,169,7,11,326,1],
   [1013110,983,3,171,6,0,94,8,17],
   [1013108,2077,5,167,7,10,326,1],
   [1013105,2033,4,161,7,9,326,5,6,10,8],
   [1013106,1073,3,163,7,2,326,3,1]
  ],
  [
   [1013068,1799,5,110,7,1,326,49],
   [1013069,1768,5,357,5,3,257,2],
   [1013045,1080,2,357,7,10,193,0],
   [1013087,1748,5,354,5,3,266,34],
   [1013071,1574,4,351,5,3,253,2],
   [1013086,1753,5,352,5,1,267,32],
   [1013072,1614,4,349,5,10,251,4],
   [1013085,1966,6,350,6,0,166,18],
   [1013046,1798,5,347,5,5,184,6],
   [1013047,1803,5,345,5,0,181,10],
   [1013065,1934,6,344,6,0,139,8],
   [1013064,1806,5,340,5,5,146,22],
   [1013063,1806,5,338,5,10,235,38],
   [1013062,1805,5,336,5,3,233,38],
   [1013061,1802,5,334,5,4,126,38],
   [1013060,1810,5,332,5,3,229,38],
   [1013049,1820,6,333,6,0,177,2],
   [1013059,1771,5,330,5,1,121,38],
   [1013050,1823,5,331,5,1,182,6],
   [1078491,1771,5,328,5,4,117,24],
   [1013051,2140,6,323,6,9,123,8],
   [1013058,1771,5,326,5,0,106,40],
   [1013057,1770,5,324,5,3,220,40],
   [1013052,1729,5,321,5,4,134,4],
   [1013056,1764,5,322,5,0,218,44],
   [1013053,1487,4,319,5,3,139,12],
   [1013055,1853,5,320,5,5,132,2],
   [1013074,1775,5,313,5,0,197,10],
   [1013084,1742,5,310,5,3,113,12],
   [1013083,1478,4,308,5,0,198,20],
   [1013075,1364,4,311,7,1,206,14],
   [1013082,1752,5,306,5,5,188,32],
   [1013090,1338,4,304,5,10,180,6],
   [1013079,694,1,149,7,2,326,5],
   [1013078,1498,4,147,7,10,326,1],
   [1013077,1499,3,145,7,0,326,1],
   [1013080,1990,5,151,7,8,326,3],
   [1013081,1144,3,155,7,10,326,11]
  ],
  [
   [1014105,1455,4,244,7,2,326,5],
   [1014139,1767,4,254,7,1,326,5],
   [1014102,1410,4,238,7,0,326,5],
   [1014103,1419,4,240,7,1,326,9],
   [1014141,1166,3,246,7,2,326,13],
   [1014101,1332,4,236,7,1,326,5,2],
   [1014104,1424,4,242,7,9,326,11],
   [1014106,1372,4,277,5,3,174,4],
   [1014107,1372,5,275,5,10,174,6,12],
   [1014108,2030,6,261,6,11,204,2],
   [1014109,2134,7,259,6,0,205,2],
   [1014110,2054,6,255,6,1,204,4],
   [1014112,1470,5,231,5,1,261,2],
   [1014113,1479,4,229,5,3,261,2],
   [1014114,1540,4,227,5,4,261,6],
   [1014115,1481,4,225,5,3,261,4],
   [1014116,1082,3,221,5,10,261,4,2],
   [1014117,1131,3,219,5,5,260,2],
   [1014118,1197,3,217,5,0,260,2],
   [1014119,1272,4,215,5,3,260,2],
   [1014120,1155,3,213,5,0,260,2],
   [1014121,1473,4,211,5,1,127,2],
   [1014122,1413,4,209,5,3,127,2],
   [1014123,1443,4,207,5,4,127,2],
   [1078604,1992,6,214,7,1,326,1],
   [1078606,1962,6,214,7,1,326,11],
   [1014124,1443,4,205,5,3,127,2],
   [1014125,1444,4,203,5,10,126,2],
   [1014126,2099,6,210,7,11,326,1,2]
  ],
  [
   [1014098,2878,7,234,7,10,326,3,4],
   [1014099,1418,4,232,7,11,326,21],
   [1014097,1914,5,264,5,3,161,54],
   [1078594,1531,4,259,5,0,145,2],
   [1014063,1734,5,257,5,5,147,2],
   [1014096,2407,6,262,6,2,154,46],
   [1014064,1285,4,255,5,0,149,4],
   [1014095,1604,4,260,5,3,174,16],
   [1014065,1316,3,253,5,3,149,4],
   [1014066,1375,4,251,5,0,151,8],
   [1014067,1810,5,249,5,1,134,36],
   [1014094,2015,5,258,6,1,147,42],
   [1078598,2106,5,247,5,3,192,10,12],
   [1078597,2099,5,247,5,1,192,10],
   [1078596,2021,5,247,5,0,192,22],
   [1014092,1733,4,248,5,3,123,8],
   [1014091,2199,6,246,6,0,152,52],
   [1014068,2021,6,233,6,9,192,2],
   [1014090,1987,5,244,5,5,279,52],
   [1084990,1912,5,223,5,3,130,2,14],
   [1014088,1543,4,240,5,3,324,10],
   [1014087,1463,4,0,5,4,313,14],
   [1082838,1932,4,236,5,4,236,14],
   [1076137,1985,5,223,5,0,142,16,4],
   [1014086,1626,4,234,5,3,230,8],
   [1014085,1432,4,232,5,1,224,6],
   [1014084,1452,3,230,5,0,326,6],
   [1014069,1799,5,221,5,4,195,4,6],
   [1014083,1682,4,228,5,3,326,6],
   [1014070,1371,3,217,6,8,195,10],
   [1014082,1363,3,226,5,0,221,6],
   [1014081,1393,5,224,5,5,225,6],
   [1078599,1312,3,215,5,4,203,2],
   [1014080,1363,3,222,5,10,326,6],
   [1014079,1424,3,220,5,3,214,14],
   [1014071,1312,3,213,5,10,207,6],
   [1014078,1843,5,218,5,4,309,40],
   [1014072,1808,5,211,5,5,211,2],
   [1014073,1766,5,209,5,0,215,2],
   [1014077,1747,5,216,5,3,133,2],
   [1014074,1367,4,207,5,3,219,4],
   [1014075,3880,14,188,7,0,326,3,4]
  ],
  [
   [1014058,1047,3,212,6,1,8,10,5],
   [1014014,1851,5,204,7,9,326,7],
   [1014013,1847,5,202,7,1,326,15],
   [1014012,1901,5,200,7,0,326,7],
   [1014011,1850,5,198,7,1,326,7,4],
   [1084989,1404,3,212,5,4,45,6],
   [1014059,536,1,208,7,9,326,17],
   [1014015,521,1,206,7,2,326,13],
   [1084988,1523,3,212,5,3,66,8],
   [1014016,1170,3,263,5,3,210,4],
   [1014017,1188,3,261,5,10,200,4],
   [1014057,1646,5,256,6,0,69,22],
   [1081533,1235,3,245,5,4,200,4],
   [1081532,1234,3,245,5,3,201,4],
   [1081531,1228,3,245,5,1,202,2],
   [1014056,1632,5,256,6,1,210,10],
   [1081529,1194,3,245,5,3,202,2],
   [1081527,1081,3,245,5,5,203,4],
   [1014055,1608,5,252,5,0,222,10],
   [1081525,1109,3,245,5,3,204,4],
   [1014054,1712,5,250,5,5,326,18],
   [1081523,1079,3,245,5,3,205,4],
   [1081521,1071,3,245,5,0,206,4],
   [1014053,1935,5,248,5,10,326,10],
   [1014052,1551,5,246,5,3,326,8],
   [1014051,1162,4,244,5,4,326,14],
   [1014019,1376,4,241,5,0,173,12],
   [1014050,1729,6,242,6,9,235,12],
   [1014020,2195,6,239,6,1,149,10,12],
   [1014049,1212,4,240,5,1,326,14],
   [1014021,1868,5,237,5,0,139,10],
   [1014022,2377,6,233,6,1,174,4,6],
   [1014048,2492,7,234,6,0,147,34],
   [1014024,1242,3,231,5,4,173,16],
   [1014025,1662,5,229,5,3,153,10],
   [1014047,1794,4,228,6,1,117,16],
   [1014026,1705,5,227,5,10,167,8],
   [1014046,1663,4,226,5,0,311,22],
   [1014027,1809,5,225,5,5,190,14],
   [1014045,1905,5,224,5,5,308,42],
   [1014028,1858,5,223,5,0,193,8],
   [1014044,1882,5,222,5,10,133,32],
   [1014029,1895,5,221,5,3,196,4],
   [1014043,2411,7,220,6,8,188,34],
   [1014030,1872,5,219,6,0,200,6],
   [1014031,563,2,217,6,1,202,4],
   [1014042,2081,6,214,6,2,111,34],
   [1078590,2662,7,215,6,2,206,4],
   [1078584,2629,7,215,6,11,209,2],
   [1014041,2460,7,210,6,9,105,32],
   [1078591,1181,3,207,5,3,213,10],
   [1014040,1246,4,206,5,1,230,24,22],
   [1014033,1684,5,205,5,4,197,2],
   [1014039,1169,3,204,5,0,278,10],
   [1014038,1337,4,184,6,1,49,6,9],
   [1080521,1215,4,172,7,1,326,3],
   [1014035,1233,4,176,7,10,326,1],
   [1014034,1225,4,174,7,8,326,1]
  ],
  [
   [1013965,1818,5,188,6,0,326,13],
   [1014006,1053,3,194,7,2,326,15],
   [1014007,1032,3,0,6,8,326,19],
   [1014008,1158,4,254,6,10,58,14],
   [1013966,1779,5,263,7,1,257,2],
   [1014004,2117,6,252,6,1,134,48],
   [1013967,1807,5,261,5,0,258,2],
   [1014003,1784,5,250,5,0,119,46],
   [1013968,1628,5,259,7,1,259,4],
   [1014002,1761,5,248,5,3,105,14],
   [1080513,1494,4,257,5,0,261,2],
   [1014001,1690,4,246,5,0,104,12],
   [1013969,1226,3,255,5,3,262,4],
   [1014000,1353,4,244,5,5,107,6],
   [1013999,1516,4,242,5,10,109,6],
   [1013998,1442,4,240,5,3,111,8],
   [1013970,4084,12,0,6,2,220,4,6],
   [1013997,1732,5,238,5,4,112,8],
   [1013996,1660,5,236,5,3,117,10],
   [1013995,2408,7,0,6,1,119,8],
   [1014009,1158,3,0,5,5,247,2],
   [1014010,1158,3,0,5,0,246,4],
   [1013972,1665,5,235,5,10,243,6],
   [1013973,1693,5,233,7,11,241,4],
   [1013993,3782,8,226,6,1,116,28],
   [1013974,1665,5,231,5,0,241,6],
   [1013992,1252,4,224,5,0,106,30],
   [1013991,2118,6,222,6,11,266,32],
   [1013990,1751,5,220,5,10,265,38],
   [1013989,1090,3,218,5,3,243,18],
   [1013987,1002,3,214,5,3,100,14],
   [1013986,1101,4,212,5,1,261,2],
   [1013978,2267,6,211,6,9,217,4],
   [1013985,1411,3,210,5,0,110,14],
   [1013984,1824,5,208,5,3,259,10],
   [1013982,642,1,156,7,11,326,7]
  ],
  [
   [1013863,1054,3,162,6,8,183,2,7],
   [1013864,1478,4,164,7,10,326,9],
   [1013892,1055,3,172,7,11,326,5],
   [1013893,1866,5,170,7,0,326,33],
   [1013865,1116,3,166,7,11,326,15],
   [1013867,1478,4,259,5,3,238,2],
   [1013868,1476,4,257,5,0,237,2],
   [1013889,1879,5,278,5,4,81,18],
   [1013869,1027,3,255,5,1,237,2],
   [1013888,2202,6,274,6,9,84,28],
   [1013870,1487,5,253,5,3,237,6],
   [1013871,1701,5,251,5,4,233,10],
   [1013872,1145,3,249,5,3,229,2],
   [1013886,2028,6,264,6,0,96,10],
   [1013873,794,2,245,6,10,221,2],
   [1013874,1246,4,0,6,11,212,14],
   [1013875,1727,5,237,5,0,207,22],
   [1013876,1750,5,235,5,3,202,18],
   [1013877,1223,3,233,5,0,198,2],
   [1013878,1160,3,231,5,1,194,4],
   [1076136,1610,5,213,6,11,186,2],
   [1013894,1890,6,0,6,1,78,10],
   [1013881,3749,8,209,6,8,184,14],
   [1013882,992,3,207,5,10,179,10]
  ],
  [
   [1013862,1419,4,154,7,2,326,7],
   [1013861,1414,4,156,7,9,326,5],
   [1013859,2599,6,160,7,0,326,11,12],
   [1013823,1992,5,258,5,0,268,44],
   [1013847,4044,12,0,6,11,180,8],
   [1013795,2055,6,253,6,1,226,6,4],
   [1013796,1165,3,251,5,0,221,6],
   [1013822,2132,6,248,6,1,70,36,38],
   [1013797,1280,3,247,6,1,217,6],
   [1013798,1218,3,245,7,9,272,4],
   [1013799,1232,3,243,5,4,160,6],
   [1087766,4055,12,0,6,1,79,24,26],
   [1013800,1747,3,241,5,3,273,2],
   [1013801,1220,3,239,6,10,273,4],
   [1013802,1416,4,237,5,5,274,2],
   [1013803,1429,4,235,5,0,274,6],
   [1013850,1924,5,241,5,0,174,2],
   [1013804,1723,4,233,5,3,275,12],
   [1013820,3059,8,230,6,11,249,18],
   [1078574,1708,5,227,5,10,276,2],
   [1078573,1733,5,227,5,3,276,6],
   [1013819,1740,5,228,5,10,259,14],
   [1013851,3064,8,227,6,1,162,2,4],
   [1078575,1774,5,227,5,5,277,2],
   [1013818,1611,5,226,5,3,259,26],
   [1013805,1779,5,225,5,0,278,2],
   [1081547,1369,3,218,5,3,63,10],
   [1081545,1392,3,218,5,5,257,8],
   [1013806,1774,5,223,5,1,278,2],
   [1075684,2230,7,0,6,8,151,8],
   [1013807,1749,5,221,5,3,279,2],
   [1081543,1167,3,218,5,3,65,8],
   [1084984,1659,5,217,5,0,280,14],
   [1081549,853,3,218,6,1,256,10],
   [1013808,1688,5,217,5,4,280,18,20],
   [1013817,2867,6,214,6,2,56,14,16],
   [1013809,1633,5,215,5,3,281,2],
   [1013816,1737,5,212,5,3,254,22],
   [1077311,1203,4,213,5,3,282,2],
   [1078582,1474,4,208,5,3,254,16],
   [1013810,1170,4,211,5,10,282,2],
   [1078581,1512,4,208,5,4,253,10],
   [1013811,1103,3,209,5,5,283,2],
   [1013812,1060,4,207,5,0,283,2],
   [1013853,2069,7,128,7,2,326,5,2],
   [1080499,2591,5,116,6,8,23,2,5]
  ],
  [
   [1081539,1731,5,102,7,0,326,37],
   [1081536,1767,5,102,7,11,326,27,24],
   [1013757,1932,5,259,6,11,154,6],
   [1013790,1768,5,248,6,2,45,38],
   [1013758,1836,5,255,5,0,153,18],
   [1013759,1835,5,253,5,3,152,22],
   [1013789,1234,4,0,5,3,230,8],
   [1013760,1840,5,251,5,0,208,6],
   [1084983,1948,6,242,6,11,231,38],
   [1013761,1881,5,249,6,1,208,14],
   [1013788,1949,6,242,7,1,232,28],
   [1013787,1754,5,240,5,0,48,28],
   [1013762,1937,5,243,5,3,150,28],
   [1013786,1723,6,236,6,1,233,32],
   [1013763,1876,5,241,5,4,149,22],
   [1013785,1751,5,234,5,0,233,30,32],
   [1013764,1904,5,239,7,8,148,24],
   [1013784,1671,5,230,5,5,73,12],
   [1078566,1194,4,237,5,5,148,2],
   [1013765,1606,4,235,5,10,147,2],
   [1077313,1746,5,230,5,3,69,8],
   [1013766,1774,4,233,5,5,146,2],
   [1013783,1713,5,228,5,10,236,24],
   [1013767,1564,4,231,5,0,146,2],
   [1013782,1713,5,226,5,3,236,26],
   [1013768,1768,5,229,5,3,145,2],
   [1013781,1734,5,224,5,4,237,40],
   [1078569,1282,4,222,5,0,54,8],
   [1013769,1774,5,227,5,0,145,2],
   [1013780,1640,5,220,5,3,238,10],
   [1013770,1709,5,225,5,1,144,10],
   [1013771,1491,4,223,5,3,143,2],
   [1084982,1930,5,216,5,10,63,32],
   [1013772,1773,5,221,5,4,143,18],
   [1013779,1900,5,216,5,1,91,40],
   [1013773,1772,5,219,5,3,142,2],
   [1013778,1869,5,214,5,0,240,40],
   [1013774,1489,4,217,5,10,142,2],
   [1077309,1227,3,212,5,0,67,2],
   [1013777,3137,7,208,6,1,71,20,22]
  ]
 ]
 const labels=[
  [1080370,1,["EMPIRE DINER",17]],
  [1078456,4,["DON GIOVANNI",31]],
  [1012640,1,["WINE ON NINE",18]],
  [1012639,0,["FONDA OF CHELSEA",20]],
  [1012579,0,["DESI FLAVORS DELI",0]],
  [1012642,3,["BAY & PALM",2]],
  [1013375,9,["CHELSEA SQUARE DINER",17]],
  [1013094,1,["T LOUNGE",42]],
  [1013241,4,["OMAI",17]],
  [1013093,4,["BATHTUB GIN",17]],
  [1013280,3,["BILLY'S BAKERY",3]],
  [1013242,4,["TRADICIONALE",17]],
  [1013130,6,["SALINAS",31]],
  [1013068,24,["STELLA'S PIZZA",5]],
  [1013376,1,["AROQA",17]],
  [1013045,0,["LA VICTORIA NYC",17]],
  [1013075,7,["KONBAN NYC",10]],
  [1013079,2,["CHIPOTLE MEXICAN GRILL",20]],
  [1013109,0,["SHY SHY",17]],
  [1013108,0,["GYM SPORTSBAR",17]],
  [1013105,2,["GEORGIE'S",17]],
  [1013264,0,["CLARKE & MOORE",17]],
  [1013080,1,["SOM BO",17],["SHAFFER'S",17]],
  [1014139,2,["IRIS 254 DELI",0]],
  [1014103,4,["OCEAN LUNCH COUNTER",0]],
  [1014013,7,["EL COCO",20]],
  [1014098,1,["GELATOVILLE CHELSEA",17]],
  [1014012,3,["WAN WAAN",10]],
  [1014011,3,["FUMO",31]],
  [1014101,2,["DIM SUM CHELSEA",10]],
  [1014104,5,["ZUCKER'S BAGELS & SMOKED FISH",3]],
  [1081536,13,["DUNKIN'",3]],
  [1013892,2,["GRAND SICHUAN EASTERN",10]],
  [1014099,10,["SPICY MOON CHELSEA",10]],
  [1013859,5,["DA ANDREA RISTORANTE",31]],
  [1014006,7,["KITE 194 PROVISIONS",2]],
  [1013966,1,["CROWN ALLEY",17]],
  [1013968,2,["SOCARRAT",31]],
  [1013788,14,["THE GREY DOG",17]],
  [1013798,2,["CAFE RIAZOR",9]],
  [1013764,12,["LA SANDWICHERIE CHELSEA",17]],
  [1013973,2,["OLIVE HAWTHORN SPA",8]],
  [1014075,1,["ELM LIME GROCER",2],["CASA FELIX",17]],
  [1013853,2,["THE EIGHTH",17]],
  [1078604,0,["FINCH PALM KITCHEN",20]],
  [1078606,5,["COUNTER & BODEGA",0]],
  [1080521,1,["LE ZIE TRATTORIA",31]],
  [1014035,0,["BAR VELOCE",42]],
  [1014034,0,["SUSHI 21",10]]
 ]
 const shop=new Map(labels.map(([id,i,...name])=>[id*128+i,name]))
 const wall=[0xad5843,0x894333,0xc4a77e,0x88604d,0x6b5142,0xb69c81,0xd2c3aa,0xe2daca,0xb58d61,0x996947,0xb46e54,0x978982]
 const door=[0x293937,0x2d3133,0x4d261c,0x23443a,0x66322c,0x313942,0x3d2922,0x222727]
 const iron=0x202425,wood=0x533025,bronze=0xa58048,white=0xe9dec7,cream=0xcab698,shade=0x3b342b,lead=0x646566
 const at=(f,x,z)=>[f.x+x*f.c+z*f.s,f.z-x*f.s+z*f.c]
 const inv=(f,x,z)=>[(x-f.x)*f.c-(z-f.z)*f.s,(x-f.x)*f.s+(z-f.z)*f.c]
 const hash=n=>Math.imul(n^(n>>>13),0x8da6b343)>>>0
 const limit=(x,l,h)=>max(l,min(h,x))
 function edge(p,i){
   const a=p[i],b=p[(i+1)%p.length],w=hypot(a[0]-b[0],b[1]-a[1])
   const c=(a[0]-b[0])/w,s=(b[1]-a[1])/w
   return {i,w,c,s,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ry:Math.atan2(s,c)}
 }
 // Housing families: Cushman, Greek Revival, Anglo-Italianate, Italianate,
 // Federal, other walk-ups, larger apartments, mixed-use shopfronts.
 function plan(d,ground){
   const {id,f,n,mode,clear}=d,w=f.w
   const raised=mode<=4||mode===5&&n<=4&&id%4!==2
   const columns=mode===0?3:w>8.9&&mode===5?4:w<5.56?2:3
   const pitch=w/columns
   const side=mode===0?-1:id%5<3?-1:1
   const x=side*(.5*w-.5*pitch),width=min(1.66,pitch-.27)
   const depth=raised&&clear>1.24?min(clear,mode===2?1.56:mode===0?3.12:2.95):0
   const landing=min(.81,depth*.383),count=depth?max(2,floor((depth-landing)/.247)):0
   const y=ground(...at(f,x,depth)),tread=count?(depth-landing)/count:0
   const rise=count?limit((d.base-y)/count+(mode===0?.186:.17),.143,.199):0
   const top=y-d.base+count*rise+.024
   return {f,x,width,y:y+.024,top,depth,count,tread,rise,side,pitch,columns}
 }
 const car=1080371,annex=1080370
 window.Landmarks||={}
 blocks.forEach((list,idx)=>{
   let anchor,diner
   const rows=[],steps=[]
   const land=window.Landmarks['chelseaRows'+idx]={phased:true,
     bins:list.map(q=>String(q[0])),combine:true,north:29,absoluteY:true,h:44,
     ignoreBins:idx===0?[String(car),String(annex)]:[],walls:[],
     init(k,b){
       rows.length=steps.length=land.walls.length=0
       const ground=(x,z)=>k.height?.(x,z)??0
       anchor={...b,c:cos(b.ry),s:sin(b.ry)}
       for(const [id,cm,n,num,mode,tint,depth,...codes] of list){
         const p=b.members[id]
         if(!p||codes.some(c=>!p[c>>1]))continue
         const faces=codes.map(q=>edge(p,q>>1)),f=faces[0]
         const d={id,p,f,n,num,mode,tint,faces,h:cm/100,clear:depth/100,
           base:ground(f.x,f.z),seed:hash(id)}
         rows.push(d)
         if(id===car){diner=d; continue}
         if(id===annex||mode>5)continue
         const a=d.plan=plan(d,ground)
         if(!a.count)continue
         steps.push(a)
         for(const s of S){
           const u=a.x+s*(a.width*.5-.042)
           land.walls.push([[u-.065,0],[u+.065,0],[u+.065,a.depth],[u-.065,a.depth]]
             .map(p=>inv(anchor,...at(f,...p))))
         }
       }
     },
     walk(u,v,y){
       const [x,z]=at(anchor,u,v)
       if(diner){
         const [a,t]=inv(diner.f,x,z)
         if(a>=-19.42&&a<7.93&&t> -4.695&&t<.11)return diner.base+.059
       }
       for(const a of steps){
         if(abs(a.f.x-x)>10||abs(a.f.z-z)>10)continue
         const [l,t]=inv(a.f,x,z)
         if(t<0||t>a.depth||abs(l-a.x)>a.width*.5)continue
         return a.y+a.rise*min(a.count,1+floor((a.depth-t)/a.tread))
       }
       return null
     },
     build(k,b,lod=0){draw(k,rows,lod)}
   }
   if(idx===0)land.block=(u,v)=>{
     if(!diner)return false
     const [x,z]=inv(diner.f,...at(anchor,u,v))
     if(x< -19.55||x>8.09||z> .08||z< -4.83)return false
     if(x< -19.18||x>7.735||z< -4.473)return true
     if(abs(x+5.78)<.599&&z> -2.36)return false
     if(z> -.233)return true
     if(x< -7.7)return z< -2.96||z> -1.474
     if(x> -4.64&&z> -1.61)return true
     return z< -2.761
   }
 })
 // A small shared atlas for sashes, panelled doors, railings and signs.
 // All colours are original artwork. Reflections are illustrated into glass.
 function finish(k,step,texture,raster){
   const T=k.T,r=k.rng(1840),F={}
   const rgb=(x,y,z,a=1)=>'rgba('+[x|0,y|0,z|0,a].join(',')+')'
   const hex=x=>'#'+x.toString(16).padStart(6,'0')
   const surface=(map,opts)=>new T.MeshStandardMaterial({map,vertexColors:true,roughness:.88,...opts})
   for(const stone of [false,true])step(function masonry(){
     const tex=texture(768,768,(g,w)=>{
       const fill=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
       fill(0,0,w,w,stone?'#796b64':'#ecdcc3')
       const a=stone?128:32,b=stone?64:12
       for(let i=0;i<=w/b;i++)for(let j=-1;j<w/a;j++){
         const x=a*(j+(i%2)*.5),y=i*b
         let n=stone?210+34*r():191+59*r()
         fill(x,y,a-1.28,b-1.08,rgb(n,n-r()*8,n-r()*18))
         fill(x,y,a-1,1.1,'#ffffff53')
         fill(x,y+b-2.05,a-1,1.06,'#42362e63')
         if(r()<.1)fill(x+3,y+2,a*r()*.75,2,'#30221c22')
       }
       for(let i=0;i<160;i++){
         const x=r()*w,y=r()*w,L=35+r()*121
         const f=g.createLinearGradient(x,y,x,y+L)
         f.addColorStop(0,rgb(47,39,26,.06+r()*.14));f.addColorStop(1,'#57433300')
         const width=1+r()*9
         for(let o of [0,-w])fill(x,y+o,width,L,o?'#52332206':f)
       }
       // A reusable grain cell avoids a canvas readback at first arrival.
       const cell=document.createElement('canvas')
       cell.width=cell.height=128
       const ctx=cell.getContext('2d',{willReadFrequently:true}),im=ctx.createImageData(128,128)
       for(let j=0;j<im.data.length;j+=4){
         const a=r(),v=a<.5?0:255
         im.data[j]=im.data[j+1]=im.data[j+2]=v
         im.data[j+3]=a<.5?(.5-a)*53:(a-.5)*96
       }
       ctx.putImageData(im,0,0)
       g.fillStyle=g.createPattern(cell,'repeat')
       g.fillRect(0,0,w,w)
     })
     tex.wrapS=tex.wrapT=T.RepeatWrapping
     F[stone?'stone':'brick']=surface(tex)
   })
   const uv={}
   let g
   step(function streetSheet(){
     const atlas=texture(2048,2048,c=>{g=c})
     F.art=surface(atlas,{alphaTest:.45,side:T.DoubleSide,roughness:.71})
   })
   {
     const panels=[]
     const fill=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
     const line=(x,y,a,b,c,w)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
     const text=(s,x,y,w,font,c)=>{g.fillStyle=c;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)}
     const panel=(name,x,y,w,h,fn)=>{
       uv[name]=[(x+2)/2048,1-(y+h-2)/2048,(x+w-2)/2048,1-(y+2)/2048]
       panels.push(()=>{g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();fn();g.restore()})
     }
     for(let j=0;j<24;j++)panel('w'+j,(j%8)*128,floor(j/8)*256,128,256,()=>{
       const trim=j<8?'#e0d8c4':j<16?'#333431':'#b6b1a4'
       fill(0,0,128,256,'#201e1b')
       fill(5,5,119,247,trim)
       const glass=g.createLinearGradient(0,10,0,241)
       glass.addColorStop(0,j%3?'#577381':'#8b9898');glass.addColorStop(.43,j%2?'#303e42':'#434549')
       glass.addColorStop(1,j%5?'#1c2225':'#513c28')
       fill(11,12,108,233,glass)
       // Opposite cornices, tree crowns and curtains behind the sash.
       for(let i=0;i<6;i++){
         const h=r()*142+40
         fill(9+19*i,246-h,19,h,'#17181977')
         for(let y=249-h;y<239;y+=11)fill(12+19*i,y,8,5,'#e4ecdd22')
       }
       for(let i=0;i<20;i++){
         g.fillStyle='#293e3546';g.beginPath();g.arc(12+r()*100,168+r()*51,3+r()*25,0,2*PI);g.fill()
       }
       if(j%4===0||j%8===5){
         const n=32+round(r()*143)
         fill(11,10,107,n,'#aca691cd')
         for(let i=15;i<n+9;i+=5)fill(11,i,107,1,'#39322b79')
       }else if(j%2){
         for(let i=0;i<8;i++)for(let s of S)fill(62+s*(50-i*4),13,4,230,rgb(211,196,171,r()*.36))
       }
       if(j<8)for(let i=1;i<3;i++){
         fill(9+36*i,11,3,234,trim);fill(9,8+40*i,109,3,trim);fill(9,127+40*i,109,3,trim)
       }
       if(j>=16)fill(62,11,4,236,trim)
       fill(8,126,112,8,trim);fill(10,134,109,3,'#11151596')
       fill(8,10,112,7,'#18171878');fill(8,13,5,231,'#15151152');fill(8,247,115,3,'#efe7d59d')
     })
     for(let j=0;j<8;j++)panel('d'+j,1024+j*128,0,128,256,()=>{
       fill(0,0,128,256,'#211917')
       fill(7,5,114,244,hex(door[j]))
       for(let i=0;i<2;i++)for(let t=0;t<2;t++){
         const x=17+i*50,y=t?151:14,h=t?88:119
         fill(x,y,43,h,'#ead5ba48');fill(x+2,y+2,40,h-2,'#15181994')
         fill(x+5,y+6,34,h-11,!t&&j%3?'#37474a':hex(door[j]))
         if(!t&&j%3)for(let k=0;k<3;k++)fill(x+4,y+28+26*k,36,3,hex(door[j]))
       }
       fill(29,161,69,9,'#382819');fill(30,159,67,6,'#af8c55')
       fill(98,131,13,18,'#ad8c54');fill(98,132,12,4,'#f3d793')
       fill(9,244,110,4,'#8a734d')
     })
     for(let j=0;j<10;j++)panel('n'+j,1024+64*j,256,64,90,()=>text(String(j),32,48,53,'bold 69px Georgia','#fae8b8'))
     for(let j=0;j<3;j++)panel('r'+j,1024,357+132*j,508,128,()=>{
       const c=j===2?'#523d31':'#262725'
       for(let i=0;i<23;i++){
         const x=9+i*22.2
         fill(x-1.5,10,3,118,c);fill(x+.5,11,1,116,'#ffffff3f')
         if(!j){
           for(const s of S){
             g.strokeStyle=c;g.lineWidth=2.3;g.beginPath();g.ellipse(x+s*5,40,5,18,0,0,2*PI);g.stroke()
           }
           fill(x-3,64,6,6,c)
         }else if(j===1){
           line(x-8,17,x,3,c,3);line(x+8,17,x,3,c,3)
         }else line(x,27,x+22,90,c,2.4)
       }
       for(let y of [18,105,120])fill(0,y,508,4,c)
     })
     panel('leaves',1540,358,502,379,()=>{
       for(let i=0;i<380;i++){
         const x=20+r()*462,y=100+210*r()+37*sin(x*.08)
         line(x,346,x+5,y,'#574a32',2)
         g.fillStyle=['#426639','#657a36','#274c38','#526538','#a39c57','#718b48'][i%6]
         g.beginPath();g.ellipse(x,y,6+r()*10,7+r()*24,r()*2.6,0,2*PI);g.fill()
       }
     })
     for(let j=0;j<8;j++)panel('shop'+j,j*256,768,256,242,()=>{
       const f=g.createLinearGradient(0,0,45,224)
       f.addColorStop(0,'#283237');f.addColorStop(.3,'#525556');f.addColorStop(1,'#323235')
       fill(0,0,256,242,f)
       // Layered view through street glass: recessed opening, lights,
       // furniture and shelves, then the reflected opposite pavement.
       for(let i=0;i<5;i++){
         const x=9+i*52
         fill(x,11,42,80,'#222528')
         fill(x+2,13,37,61,'#82705a')
         fill(x+9,15,7,55,'#746454')
         fill(x+14,55,9,23,'#332725')
       }
       fill(9,76,233,13,'#251c1a')
       if(j%3===0)for(let s=0;s<3;s++){
         for(let i=0;i<21;i++){
           const y=r()*13
           fill(11+i*11,109+39*s-y,7,12+y,rgb(82+r()*150,85+r()*104,71+r()*65,.76))
           fill(13+i*11,103+s*39-y,3,6,'#be9043')
         }
         fill(8,122+39*s,240,6,'#261e18')
       }else{
         for(let x=12;x<195;x+=79){
           fill(x,124,58,53,'#5f392b');fill(x+6,129,47,39,'#704336')
           fill(x-8,138,68,6,'#c9af85');fill(x+19,143,6,31,'#2d2926')
           fill(x+3,185,42,53,'#1f2321');fill(x+7,189,34,17,'#643726')
           fill(x+27,119,8,18,'#f1e1d3')
           line(x+30,134,x+29,99,'#5c8348',2)
         }
       }
       for(let x=22;x<245;x+=72)fill(x,0,5,233,'#181819a9')
       for(let i=0;i<12;i++){
         const x=r()*254,y=r()*72
         fill(x,y,13,38,'#d1c7b63b')
       }
       line(0,128,256,138,'#f4e9cc38',3)
       fill(0,216,256,16,'#cfa68824')
       for(let x=25;x<250;x+=70){
         fill(x,0,2,33,'#151612')
         fill(x-7,27,16,9,'#f1daa5');fill(x-9,32,20,2,'#fff9de')
       }
       fill(18,4,34,227,'#a6bacc16');fill(61,11,15,227,'#abc6d019')
       fill(142,12,92,201,'#a4aaac22')
       if(j===5){
         fill(60,86,138,51,'#e3daccbf')
         text('OPEN',129,112,130,'bold 23px Georgia','#333533')
       }
     })
     let i=0
     const words=new Set(['EMPIRE   DINER','DINNER    •    LUNCH    •    BREAKFAST','EMPIRE','210','DINER',
       'COFFEE','FLOWERS','DELICATESSEN','DRY CLEANING','BARBER','MARKET','TAVERN'])
     for(const [id,e,...a] of labels)if(id!==annex&&a.length)words.add(a[0][0])
     for(const s of words){
       const j=i++
       panel(s,j%4*512,1024+floor(j/4)*64,512,64,()=>{
         text(s,256,34,476,j===0?'bold 62px Arial':j<5?'bold 54px Arial':
           ['bold 46px Georgia','bold 44px Arial','bold 42px Georgia','bold 48px Arial'][j%4],'#ffffff')
       })
     }
     for(let first=0;first<panels.length;first+=6)step(function streetPanels(){
       for(let j=first;j<min(first+6,panels.length);j++)panels[j]()
       raster(g)
     })
   }
   F.uv=uv
   F.glass=new T.MeshStandardMaterial({transparent:true,opacity:.17,color:0xc2dada,side:T.DoubleSide,roughness:.26,depthWrite:false})
   F.glass.userData.noShadow=true
   F.chrome=k.mat(0xb7bec4,.31,.31)
   F.lamp=new T.MeshStandardMaterial({color:0xffefd4,emissive:0xf7cc86,emissiveIntensity:.8})
   F.lamp.userData.noShadow=true
   return F
 }
 // Both selections reuse one material cache, layout and batching path.
 // The caller supplies its own BIN registry and any bespoke frontages.
 window.CityStreetRows=Object.freeze({draw,plan,edge,hash,at,inv})
 function draw(k,rows,lod,local){
   const staged=!lod&&(!local||local.phaseRows)&&k.isStaging?.()
   if(!lod&&!k.shared.chelseaRows)return k.sharedSheets('chelseaRows',finish,()=>draw(k,rows,lod,local),staged)
   const registry=local?.signs||shop
   // Gramercy and Kips Bay supply independent elevation hooks. Only opt
   // these Chelsea houses into the municipal roof and long-view batches.
   const deck=!local?window.CityLandmarkRoofs?.(k,lod,true):null
   const tones=[1,2,8,24,26,10,16,18,8,15,5,20]
   const {T,box:B,plane:P,rod:R,group:G}=k,near=lod===0,far=lod===2
   const F=near?k.shared.chelseaRows:null
   const mat=new T.Matrix4(),quad=new T.PlaneGeometry(),color=new T.Color()
   if(near)quad.setAttribute('color',new T.Float32BufferAttribute(new Array(12).fill(1),3))
   const tile=(x,y,z,w,h,m,uv,tint=0xffffff,darken=1,ry=0)=>{
     const {color:rgb,uv:q}=quad.attributes
     const [a,b,c,d]=uv
     q.setXY(0,a,d);q.setXY(1,c,d);q.setXY(2,a,b);q.setXY(3,c,b)
     color.setHex(tint)
     for(let i=0;i<4;i++){
       const f=i>1?darken:1
       rgb.setXYZ(i,color.r*f,color.g*f,color.b*f)
     }
     mat.makeRotationY(ry)
     const a1=mat.elements
     a1[0]*=w;a1[2]*=w;a1[5]*=h
     mat.setPosition(x,y,z)
     k.add(quad,m,mat)
   }
   const art=(key,x,y,z,w,h,tint,ry)=>tile(x,y,z,w,h,F.art,F.uv[key],tint,1,ry)
   const number=(num,x,y,z)=>{
     if(!num||num>9999)return
     const a=String(num)
     B(x,y,z,.115+a.length*.104,.199,.032,iron)
     for(let j=0;j<a.length;j++)art('n'+a[j],x+(j-(a.length-1)*.5)*.103,y,z+.021,.109,.158)
   }
   // Roof from the original footprint, one whole-wall plane per edge.
   // Move the back and party walls inward to avoid coincident adjoining faces.
   function cap(p,h,seed){
     const vertices=p.map(q=>new T.Vector2(q[0],q[1]))
     const geom=new T.BufferGeometry()
     geom.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x,h,z]),3))
     const tri=T.ShapeUtils.triangulateShape(vertices,[])
     geom.setIndex(tri.flatMap(([a,b,c])=>[a,c,b]))
     k.add(geom,[0x605c53,0x433e36,0x666460,0x7f7c73][seed%4])
     geom.dispose()
   }
   function roof(d){
     const {id,p,h,seed,f}=d
     if(deck?.plate(p,h,id,{type:d.mode===7?3:2,year:d.mode<=2?1850:1900}))return
     cap(p,h,seed)
     if(far)return
     const test=(x,z,w,b)=>S.every(u=>S.every(v=>CityGeo.contains(p,...at(f,x+u*w,z+v*b))))
     G(f.x,h,f.z,f.ry,()=>{
       if(test(0,-7,1.39,1.55)){
         B(.06,.37,-7,2.29,.78,2.34,0x766d60)
         B(.06,.808,-7,2.45,.124,2.43,0x514f4b)
         if(near){
           for(let i=-1;i<=1;i++)B(.06+i*.66,.866,-7,.62,.118,1.89,0x8d9b9b)
           B(0,.455,-5.81,1.42,.39,.063,lead)
         }
       }
       if(seed%4&&!test(.29*f.w,-4.45,.53,.7))return
       const x=seed%4?.29*f.w:0
       if(!test(x,-4.45,.53,.7))return
       B(x,.66,-4.45,.61,1.37,.91,wall[d.tint])
       if(near){
         B(x,1.37,-4.45,.74,.14,1.01,lead)
         for(let s of S)B(x,1.606,-4.45+.23*s,.28,.33,.3,0x844731)
       }
     })
   }
   function sash(x,y,w,h,style,seed,stone,depth=.029){
     if(!near)return P(x,y,.032,w,h,seed%6?0x364148:0x645a4a)
     const kind=(style===0||style===1||style===4)?0:seed%3?1:2
     art('w'+(kind*8+(seed>>>7)%8),x,y,depth,w,h,seed%5?0xffffff:0xd7d7cf)
     B(x,y-h*.5-.052,depth+.043,w+.199,.119,.268,stone)
     P(x,y-h*.5-.17,depth-.009,w+.127,.112,0x594238)
     if(style===0||style===1||style===4){
       B(x,y+h*.5+.095,depth+.017,w+.163,.184,.153,stone)
     }else if(style===3||style===2){
       B(x,y+h*.5+.082,depth+.048,w+.223,.161,.192,stone)
       B(x,y+h*.5+.188,depth+.088,w+.34,.082,.266,stone)
       if(seed%3===0)B(x,y+h*.5+.127,depth+.201,.193,.271,.143,stone)
     }else P(x,y+h*.5+.076,depth+.009,w+.114,.153,stone)
     if(seed%12===3&&style>=3&&h>1.2){
       B(x+.012,y-h*.5+.151,depth+.193,w*.651,.273,.403,0xada99a)
       P(x,y-h*.5+.158,depth+.397,w*.529,.171,0x525655)
       for(let j=0;j<3;j++)P(x,y-h*.5+.102+.054*j,depth+.403,w*.5,.019,0x938e81)
     }
   }
   function cornice(w,h,m,ornate,seed){
     const c=seed%3?m:lead
     if(!near)return P(0,h-.23,.068,w,.45,c)
     B(0,h-.324,.077,w-.009,.321,.326,c)
     B(0,h-.119,.151,w-.013,.124,.519,c)
     B(0,h-.533,.046,w-.011,.084,.259,c)
     if(ornate){
       const n=min(16,round(w/.593))
       for(let i=0;i<n;i++)B((i+.5-.5*n)*w/n,h-.41,.252,.104,.348,.233,m)
     }
   }
   function entrance(d){
     const {f,h,n,mode,id,num,seed,plan:a}=d,{x,top,width,pitch,columns,depth,tread,rise,count}=a
     const greek=mode===0||mode===1,italian=mode===2||mode===3,cu=!mode
     const w=f.w
     const y0=a.y-d.base,doorH=cu?2.86:2.32
     const jamb=min(width*.784,1.226),trim=greek?0x956a51:d.tint===3||d.tint===4?0x84624e:0xbaa284
     const storey=min(4.43,(h-max(top,.08)-(cu?1.48:.68))/n)
     const head=top+min(doorH+.34,storey*.838)
     const low=min(2.14,max(.57,top-.02))
     B(0,(low-.62)/2,.018,w-.052,low+.62,.143,trim)
     B(0,low+.03,.075,w-.016,.122,.225,trim)
     if(near){
       if(count){
         for(let j=0;j<count;j++){
           const t=depth-j*tread,run=j===count-1?t:tread
           const y=y0+(j+1)*rise,h=y+.31
           B(x,y-h*.5,t-run*.5,width,h,run+.001,trim)
           B(x,y-.031,t+.009,width+.041,.061,.071,cu?0xb08e72:0xac9177)
         }
         for(let s of S){
           const px=x+s*(width*.5-.042),end=depth-tread*(count-1)
           B(px,top+.879,end/2,.061,.062,end,iron)
           R(px,top+.879,end,px,y0+rise+.879,depth,.036,iron,5)
           for(let j=0;j<count;j+=cu?1:2){
             B(px,y0+(j+1)*rise+.439,depth-j*tread,.033,.891,.03,iron)
             if(cu&&j%2===0)B(px,y0+(j+1)*rise+.463,depth-j*tread,.066,.107,.064,bronze)
           }
           B(px,top+.425,end-.067,.067,.904,.071,iron)
           if(cu){
             B(px,y0+.68,depth-.028,.095,1.158,.093,iron)
             B(px,y0+1.226,depth-.028,.186,.087,.173,bronze)
             R(px,y0+1.223,depth,px,y0+1.536,depth,.038,iron,5)
             B(px,y0+1.56,depth,.126,.13,.119,iron)
             B(px,y0+1.64,depth,.087,.061,.081,bronze)
             for(const u of S)R(px,y0+1.267,depth,px+u*.108,y0+1.425,depth,.014,iron,4)
           }
         }
       }else B(x,top-.091,.23,width,.186,.493,trim)
       const outer=width+.19
       B(x,(top+head)*.5,.098,outer,head-top,.183,shade)
       art('d'+(id%8),x,top+(head-top-.336)*.5,.196,jamb,head-top-.336)
       const doorTrim=greek?trim:italian?0xaf8d6e:0x95846c
       for(const s of S){
         const ax=x+s*outer*.5
         B(ax,(head+top)*.5,.216,.163,head-top,.296,doorTrim)
         B(ax,head-.085,.231,.268,.171,.369,doorTrim)
         B(ax,top+.172,.235,.222,.336,.315,doorTrim)
         if(greek){
           const sideX=x+s*(jamb+.141)*.5
           B(sideX,(head+top-.31)*.5,.204,.121,head-top-.361,.019,0x617176)
           for(let i=1;i<=4;i++)B(sideX,top+(head-top-.372)*.2*i,.226,.134,.026,.038,0x956a51)
           if(cu){
             B(ax,(head+top)*.5,.381,.087,head-top-.339,.043,0xaa8569)
             B(ax,head-.198,.254,.241,.058,.36,0x705140)
             B(ax,top+.38,.256,.211,.087,.334,0x704c36)
           }
         }
       }
       B(x,head+.091,.178,outer+.289,.171,.371,doorTrim)
       B(x,head+.213,.251,outer+.38,.104,.51,doorTrim)
       P(x,head-.165,.198,jamb,.26,0x607175)
       if(greek)for(let s of S)B(x+s*.402,head-.18,.223,.023,.235,.038,0x755339)
       number(num,x,head-.173,.217)
       B(x+width*.5+.178,top+1.314,.103,.141,.243,.092,iron)
       B(x+width*.5+.178,top+1.337,.152,.084,.081,.013,bronze)
       const limit0=cu?depth-.12:min(depth-.05,1.59)
       if(limit0>.79){
         const edge=x-a.side*(width*.5+.164)
         const end=-a.side*(w*.5-.12)
         const span=abs(end-edge),mid=(end+edge)*.5
         art('r'+(cu?0:seed%3),mid,.497,limit0,span,1.066)
         B(mid,.941,limit0,span+.04,.047,.051,iron)
         B(mid,.063,limit0,span,.159,.155,trim)
         for(let px of [edge,end])B(px,.567,limit0,.068,1.22,.071,iron)
         if(span>1.6&&seed%5){
           B(mid,.153,limit0-.382,span-.243,.33,.397,0x674433)
           art('leaves',mid,.561,limit0-.348,span-.16,seed%2?.981:1.35,0xe3efd4)
         }
       }
     }
     const first=top+max(2.94,storey)
     const attic=cu?1.82:.667
     const step=(h-attic-first)/max(1,n-1)
     const glass=min(1.265,pitch*.595)
     for(let i=0;i<columns;i++){
       const X=pitch*(i+.5-columns/2)
       if(abs(X-x)>.15){
         const wh=min(cu?2.64:2.228,storey*.622)
         sash(X,top+.644+wh*.5,glass,wh,mode,seed+i*53,trim)
         if(near&&top>1.22){
           art('w'+(id+i)%8,X,top*.5,.117,glass*.92,.568*top,0xb9c2bc)
           art('r1',X,top*.5,.135,glass*.93,.601*top)
         }
       }
       for(let j=1;j<n;j++){
         const wh=min(cu?2.348:1.94,step*.59)
         sash(X,first+(j-.5)*step,glass,wh,mode,hash(id*43+i*13+j),trim)
       }
       if(cu&&near)art('w1',X,h-1.071,.213,glass,.714,0xd7d2be)
     }
     if(cu&&near){
       B(0,h-1.094,.071,w-.018,1.109,.25,0x98765b)
       B(0,h-1.704,.088,w-.017,.098,.289,trim)
     }
     if(!near)P(x,(head+top)*.5,.114,width,head-top,iron)
     if(near&&(cu||id%3===0)){
       const line=-w*.5+.031
       B(line,(h-.776)/2,.059,.093,h-.776,.159,seed%3?0x5c493c:lead)
       for(let i=1;i<n;i++)B(line,i*h/n,.098,.127,.058,.116,iron)
     }
     cornice(w,h,cu?trim:italian?cream:trim,italian||cu,seed)
   }
   function store(d,f,base){
     const {id,seed,num}=d,{w,i}=f
     const names=registry.get(id*128+i)
     const tint=[0x33473b,0x984d3b,0x4e4840,0x303637,0x1e2b33,0x764138,0xe4d8bf][seed%7]
     const count=limit(round(w/6.755),1,4),span=w/count
     if(!near){
       P(0,base*.474,.068,w-.126,base*.954,0x3b4245)
       return P(0,base-.412,.08,w-.02,.687,tint)
     }
     for(let k=0;k<count;k++){
       const X=(k+.5-count*.5)*span,p=span/2
       const dark=seed%7===6,paint=dark?0x202830:0xffebcb
       B(X,1.429,.056,span-.137,2.876,.124,iron)
       const dw=1.071,left=p-dw*.5-.228,tt=base-.842
       art('shop'+(id+k)%8,X-dw*.5,tt*.541,.131,span-dw-.302,tt*.873)
       B(X,tt-.11,.138,span-.197,.137,.163,iron)
       B(X,.155,.171,span-.07,.351,.217,tint)
       for(let x of [X-p+.084,X+left-dw*.5,X+p-.111])B(x,tt*.5,.158,.115,tt,.199,iron)
       art('d'+(id+k)%8,X+left,1.229,.145,dw,2.49)
       B(X+left-.342,1.092,.183,.043,.598,.062,bronze)
       B(X,tt+.388,.183,span-.04,.784,.372,tint)
       const name=k===0?names?.[0]?.[0]:null
       if(span>4.75)for(let c of [-.262,.061])B(X+c*span,tt*.492,.169,.062,tt,.108,iron)
       if(name)(local?.letter||art)(name,X,tt+.404,.375,min(span-.49,name.length*.328+1.012),.643,paint)
       else if(k===0&&num)number(num,X+left,tt+.384,.383)
       else{
         B(X,tt+.47,.386,span*.63,.054,.022,bronze)
         B(X,tt+.26,.386,span*.414,.038,.023,bronze)
       }
       if(id%4===2&&d.clear>.88){
         B(X,tt-.174,.535,span-.178,.092,.768,tint,0,.29)
         B(X,tt-.365,.896,span-.178,.239,.048,tint)
         for(let j=0;j<8;j++)if(j%2)B(X+(j-3.5)*(span-.211)/8,tt-.122,.537,(span-.211)/8,.012,.752,paint,0,.29)
       }
       B(X,base-.049,.189,span-.021,.124,.438,iron)
     }
   }
   function tenement(d,f,main){
     const {id,seed,n,h,mode,num}=d,{w}=f
     const retail=(mode===7&&main)||registry.has(id*128+f.i)
     const base=n===1?h-.441:min(4.26,h/n+.451)
     const cols=limit(round(w/2.39),2,near?11:9),pitch=w/cols
     const lintel=[cream,0xac8b6a,0xc0aa8c,0xb69174][seed%4]
     const floors=max(0,n-1),step=(h-.566-base)/max(1,floors)
     if(retail)store(d,f,base)
     else if(near){
       const dx=main?(w<8?-.262*w:0):-100
       const eligible=main&&w>=4
       B(0,.257,.038,w-.044,.604,.181,lintel)
       if(eligible){
         B(dx,1.44,.157,1.563,2.927,.298,shade)
         art('d'+id%8,dx,1.253,.328,1.173,2.52)
         for(const s of S)B(dx+.769*s,1.441,.221,.139,2.81,.429,lintel)
         B(dx,2.994,.271,1.866,.181,.533,lintel)
         number(num,dx,2.708,.328)
         if(id%3===1&&d.clear>.962){
           B(dx,2.878,.731,2.023,.131,1.229,iron)
           for(const s of S)R(dx+.872*s,2.91,1.245,dx+.872*s,3.453,.035,.022,iron,4)
         }
       }
       if(base>3.1)for(let j=0;j<cols;j++){
         const x=pitch*(j+.5-cols/2)
         if(eligible&&abs(x-dx)<1.59)continue
         sash(x,1.731,min(1.236,pitch*.6),1.642,6,hash(id+j*233),lintel)
         art('r1',x,1.419,.125,min(1.262,pitch*.636),1.038)
       }
     }
     const wh=min(2,step*.607),ww=min(1.357,pitch*.57)
     for(let j=0;j<floors;j++){
       const y=base+step*(j+.5)
       for(let i=0;i<cols;i++){
         const x=pitch*(i+.5-cols/2)
         if(near&&main&&i<6&&j<6)sash(x,y,ww,wh,6,hash(id*23+i*633+j),lintel)
         else if(near)art('w'+(id+i+j*7)%24,x,y,.042,ww,wh)
         else P(x,y,.046,ww,wh,(seed+i*371+j*533)%5?0x364349:0x675849)
       }
     }
     if(!near)return cornice(w,h,lintel,false,seed)
     if(n>2&&main&&cols>=3&&seed%4){
       const width=min(4.21,pitch*1.817),c=cols%2?-.5*pitch:0
       for(let j=0;j<min(6,floors);j++){
         const y=base+step*(j+.5)-wh/2-.23
         B(c,y,.498,width,.091,.931,iron)
         B(c,y+1.011,.94,width,.04,.044,iron)
         art('r'+(seed%3),c,y+.513,.951,width,1.074)
         for(let s of S)B(c+s*width*.5,y+.5,.941,.033,1.052,.042,iron)
         if(j){
           const sign=j%2?1:-1,L=hypot(step,width*.706),a=sign*Math.atan2(width*.706,step)
           B(c,y-step*.5,.596,.09,L,.48,iron,0,0,a)
           B(c,y-step*.5+.771,.808,.046,L,.048,iron,0,0,a)
         }
       }
     }
     cornice(w,h,lintel,n>3&&main&&seed%3===1,seed)
   }
   function parcel(d){
     const {id,f,h,p,faces,base,tint,seed,mode}=d
     if(id===car||id===annex)return
     G(0,base,0,0,()=>{
       roof(d)
       const c=wall[tint]
       for(let i=0;i<p.length;i++){
         const front=faces.find(o=>o.i===i),e=front||edge(p,i)
         if(e.w<.003)continue
         const low=min(-.38,(k.height?.(...p[i])??base)-base-.24,
           (k.height?.(...p[(i+1)%p.length])??base)-base-.24)
         if(far&&front&&deck&&d.n>1){
           G(e.x,0,e.z,e.ry,()=>{
             if(!deck.panel(0,(h+low)*.5,0,e.w,h-low,d.n,id,d.mode===7?3:2,tones[tint]))
               P(0,(h+low)*.5,0,e.w,h-low,c)
           })
           continue
         }
         if(far||!front){
           if(near&&e.w>4.7){
             // Party walls become conspicuous above a stepped roof or
             // alongside a lower neighboring house. Continue the bond.
             tile(e.x-.013*e.s,(h+low)*.5,e.z-.013*e.c,e.w,h-low,F.brick,
               [.02,.03,e.w/5.145+.02,(h-low)/4.884+.03],tint>=3&&tint<=7?0xa3634c:c,.74,e.ry)
             if(id===1012663&&i===2)G(e.x,0,e.z,e.ry,()=>{
               // Historic painted wall sign. Original block lettering.
               const h=8.409,letter=0xdad0b0
               for(let [x,w] of [[-3.11,.166],[-.78,.118],[2.43,.138]])B(x,9.719,.078,w,12.07,.141,0x784438)
               for(let x of [-4.19,-3.9])R(x,3.707,.162,x,16.719,.162,.068,lead,6)
               for(let i=0;i<6;i++)B(-4.05,4.423+i*1.976,.151,.617,.057,.126,lead)
               P(-1.641,h,.197,.294,1.71,letter)
               for(let y of [-.741,0,.741])P(-1.074,h+y,.202,1.209,.233,letter)
               for(let s of S)P(.338+s*.358,h,.197,.259,1.773,letter,0,0,.329*s)
               P(.338,h-.181,.206,.831,.219,letter)
               P(1.914,h,.195,.311,1.701,letter)
               P(1.918,h+.738,.199,1.508,.242,letter)
             })
           }else P(e.x-.013*e.s,(h+low)*.5,e.z-.013*e.c,e.w,h-low,c,e.ry)
           continue
         }
         G(e.x,0,e.z,e.ry,()=>{
           if(near){
             const stone=[3,4,5,6,7].includes(tint),u=seed%17*.137,v=(seed>>>8)%113*.072
             tile(0,(h+low)/2,0,e.w,h-low,stone?F.stone:F.brick,
               [u,v,u+e.w/(stone?5.2:5.148),v+(h-low)/(stone?5.2:4.884)],c,.688+seed%11*.017)
           }else P(0,(h+low)/2,0,e.w,h-low,c)
           if(e===f&&mode<=5)entrance(d)
           else tenement(d,e,e===f)
         })
       }
     })
   }
   function details(){
     const diner=rows.find(d=>d.id===car)
     if(diner)G(diner.f.x,diner.base,diner.f.z,diner.f.ry,()=>empire(k,F,lod,art))
     local?.extra?.({F,art,tile,cap,sash,cornice,number})
   }
   function complete(){
     deck?.finish(true)
     quad.dispose()
   }
   if(staged){
     for(const d of rows)k.phases(function rowHouse(){parcel(d)})
     k.phases(details,complete)
   }else{
     for(const d of rows)parcel(d)
     details();complete()
   }
 }
 // 210 and 212 Tenth. The stainless dining car and the two-storey
 // brick taxpayer share a passage in the present restaurant.
 function empire(k,F,lod,art){
   const {box:B,plane:P,group:G,rod:R,sphere:E}=k
   const dark=0x171b21,tile=0xd3d1c5,frame=F?.chrome||0xa4acad
   const leather=0x984b2d,bar=0xf0e6cf
   const w=15.958,halfW=w/2,ann=11.552,X=-halfW-ann*.5
   const enter=-5.78,L=-halfW-ann
   B(X,5.075,-2.36,ann,3.479,4.714,0x823f32)
   B(0,3.397,-2.36,w,.54,4.717,0x98999b)
   B(X,3.239,-2.36,ann,.299,4.717,dark)
   for(let i=0;i<6;i++){
     const x=L+ann/6*(i+.5)
     if(F)art('w'+(8+i),x,5.03,.017,1.064,1.931)
     else P(x,5.03,.017,1.064,1.931,dark)
     B(x,4.03,.026,1.135,.103,.18,cream)
   }
   B(X,6.813,.033,ann,.177,.31,cream)
   if(lod){
     B(0,1.938,-2.36,w,2.39,4.73,0x374147)
     B(X,1.938,-2.36,ann,2.39,4.73,0x403a35)
     B(0,3.078,.247,w+.19,.241,.745,dark)
     B(enter,1.329,.063,1.712,2.699,.248,frame)
     for(let i=0;i<12;i++)B((i-5.5)*w/12,1.944,.014,.071,2.221,.083,frame)
     return
   }
   const bay=(x,start,end,z=0)=>{
     const n=max(1,round((end-start)/1.374)),width=(end-start)/n
     for(let j=0;j<n;j++){
       const xx=start+width*(.5+j)
       P(xx,1.917,z,width-.059,2.061,F.glass)
       B(xx,2.626,z+.018,width,.052,.139,frame)
       B(xx,.842,z+.046,width,.094,.188,frame)
     }
     for(let i=0;i<=n;i++)B(start+i*width,1.938,z,.082,2.169,.128,frame)
     B((start+end)/2,.429,z-.066,end-start,.862,.158,x?dark:tile)
     if(!x)for(let i=0;i<4;i++)B((start+end)*.5,.123+i*.184,z+.041,end-start,.029,.059,frame)
     B((start+end)/2,.77,z+.055,end-start,.141,.124,dark)
     B((start+end)/2,2.977,z+.06,end-start,.101,.127,dark)
   }
   bay(1,L,-halfW-.022);bay(0,-halfW+.024,enter-.873);bay(0,enter+.873,halfW)
   G(halfW,0,0,half,()=>bay(0,.042,4.677))
   B(-5.746,1.435,-4.643,27.298,3.527,.165,wood)
   B(L+.067,1.495,-2.373,.141,3.226,4.673,wood)
   B(-5.751,-.031,-2.333,27.424,.181,4.672,bar)
   B(-5.745,3.113,-2.324,27.413,.103,4.653,0x9e704e)
   // Rolling ceiling and ash strips echo the original car's curve.
   for(let i=0;i<28;i++){
     const z=-.181-i*.158
     const y=3.045-.061*(z+2.323)**2
     B(-5.74,y,z,27.311,.086,.123,i%3?0xb88558:0xba906d)
   }
   for(let x=-19.208;x<7.94;x+=.431)P(x,.064,-2.313,.008,4.61,0x9d9282,0,-half)
   for(let z=-.44;z> -4.68;z-=.431)P(-5.74,.066,z,27.389,.007,0x988675,0,-half)
   for(let i=0;i<16;i++){
     const x=L+1.022+i*1.689
     R(x,3.023,-2.088,x,2.612,-2.088,.015,frame,5)
     B(x,2.622,-2.088,.118,.102,.118,frame)
     E(x,2.472,-2.088,.131,.132,.131,F.lamp)
   }
   // Chrome fins, stacked black and white enamel and the lettering.
   for(let [y,h,c,z] of [[3.038,.165,frame,.144],[3.195,.15,dark,.187],[3.374,.188,tile,.164],[3.52,.117,dark,.147],[3.638,.132,frame,.163]]){
     B(0,y,z,w+.394,h,.307,c)
     B(halfW+.08,y,-2.312,.28,h,4.742,c)
   }
   B(.395,4.019,.224,9.786,.758,.126,dark)
   B(.395,4.406,.22,9.846,.048,.169,frame)
   B(.395,3.659,.289,9.825,.044,.116,frame)
   art('EMPIRE   DINER',.395,4.03,.293,9.74,.727)
   // Stepped metal skyscraper silhouette on the corner of the car.
   for(let [y,w] of [[3.793,.752],[4.012,.618],[4.245,.506],[4.463,.369],[4.672,.259],[4.877,.151]]){
     B(7.184,y,.022,w,.241,.199,frame)
     B(7.184,y,.137,w*.33,.224,.028,dark)
   }
   R(7.184,4.965,.023,7.184,5.468,.023,.023,frame,6)
   B(X,2.917,.112,ann,.387,.294,dark)
   art('DINNER    •    LUNCH    •    BREAKFAST',X,2.93,.264,6.69,.403,0xffeecd)
   G(halfW+.221,3.288,-2.34,half,()=>art('EMPIRE',0,0,.007,3.56,.443,0x1c2124))
   for(let s of S){
     B(enter+s*.826,1.56,.256,.185,3.079,.627,frame)
     B(enter+s*.717,1.307,.122,.047,2.55,.136,dark)
     B(enter+s*.847,1.409,.597,.086,.788,.067,F.lamp)
   }
   B(enter,2.783,.301,1.577,.493,.56,iron)
   art('210',enter,2.79,.587,1.29,.347)
   B(enter,3.049,.681,2.498,.136,1.512,frame)
   B(enter,3.165,1.435,2.433,.213,.081,dark)
   B(enter,.017,.119,1.421,.092,.449,frame)
   // Porcelain menu case, ribbed threshold and vestibule mat.
   B(enter+.765,1.422,.623,.31,.462,.063,dark)
   B(enter+.765,1.422,.663,.264,.41,.018,white)
   for(let j=0;j<9;j++)B(enter+.757,1.573-j*.037,.676,j%3?.19:.12,.013,.009,wood)
   B(enter,.068,-.602,1.32,.018,1.098,dark)
   for(let j=0;j<8;j++)B(enter,.078,-.17-j*.125,1.26,.008,.017,lead)
   // Fully open hinged door resting against the left vestibule return.
   G(enter-.683,.069,.025,-half,()=>{
     for(let i of [0,1.065])B(-i,1.214,0,.064,2.399,.081,frame)
     for(let y of [.168,1.113,2.369])B(-.538,y,0,1.09,.081,.079,frame)
     P(-.541,1.25,0,.995,2.317,F.glass)
     B(-.792,1.123,-.091,.276,.034,.05,bronze)
   })
   B(enter,1.74,-4.521,2.066,1.49,.09,dark)
   B(enter,1.749,-4.471,1.944,1.388,.019,0x374143)
   art('DINER',enter,2.164,-4.451,1.284,.28,white)
   for(let j=0;j<6;j++){
     B(enter-.168,1.893-.121*j,-4.448,j%3?.987:.809,.021,.02,cream)
     B(enter+.614,1.893-.121*j,-4.448,.108,.024,.02,white)
   }
   // Back bar, stools and serving equipment along the car's inner side.
   B(1.336,.51,-3.857,12.261,1.033,.991,leather)
   B(1.336,1.063,-3.88,12.421,.103,1.334,bar)
   R(-4.72,.299,-3.246,7.481,.299,-3.246,.031,frame)
   for(let i=0;i<12;i++){
     const x=-4.021+i*.989
     R(x,.066,-3.019,x,.759,-3.019,.045,frame)
     R(x,.703,-3.019,x,.809,-3.019,.188,leather,10)
     R(x,.072,-3.019,x,.109,-3.019,.158,dark,9)
     R(x,.68,-3.019,x,.701,-3.019,.187,frame,9)
   }
   for(let i=0;i<4;i++){
     const x=5.914-i*3.046
     B(x,1.935,-4.53,2.864,1.745,.081,0x515954)
     for(let j=0;j<3;j++){
       const y=1.437+j*.447
       B(x,y,-4.386,2.805,.041,.242,frame)
       for(let m=0;m<11;m++){
         const u=x-1.213+m*.229
         const color=[0x346744,0x5d3d29,0x996545,0xada793][(m+j+i)%4]
         const h=.147+.022*((m*17+i)%5)
         R(u,y+.017,-4.393,u,y+.017+h,-4.393,.046,color,6)
         R(u,y+.017+h,-4.393,u,y+.112+h,-4.393,.02,color,5)
         P(u,y+.103,-4.345,.073,.072,m%3?cream:iron)
       }
     }
   }
   B(4,1.389,-3.932,1.739,.568,.614,frame)
   for(let i=0;i<3;i++){
     B(3.461+.51*i,1.426,-3.615,.391,.169,.058,dark)
     B(3.461+.51*i,1.256,-3.519,.098,.209,.102,frame)
   }
   for(let x of [-3.82,-2.14,.24,1.77,6.55]){
     R(x,1.118,-3.676,x,1.292,-3.676,.066,white,8)
     B(x+.078,1.206,-3.676,.071,.07,.034,white)
     R(x+.175,1.118,-3.717,x+.175,1.289,-3.717,.037,bronze,7)
     B(x+.28,1.167,-3.704,.099,.087,.152,leather)
   }
   // Timber benches, leather seats, marble tops and place settings.
   function tables(x0,n,spacing,z,sign){
     for(let i=0;i<n;i++){
       const x=x0+spacing*i
       B(x,.832,z,.836,.072,1.029,bar)
       R(x,.071,z,x,.819,z,.058,iron,5)
       B(x,.12,z,.446,.069,.427,iron)
       for(let s of S){
         const px=x+s*spacing*.388
         B(px,.284,z,.47,.455,1.156,0x98653c)
         B(px,.532,z,.483,.165,1.174,leather)
         B(px+s*.207,.739,z,.084,.798,1.184,0xbf8c5c)
         B(px+s*.13,.831,z,.106,.491,1.161,leather)
         R(x+s*.238,.871,z,x+s*.238,.89,z,.132,white,9)
         B(x+s*.201,.897,z+sign*.282,.143,.018,.201,cream)
         B(x+s*.197,.912,z+sign*.277,.025,.012,.168,frame)
         B(x+s*.197,.914,z+sign*.205,.041,.013,.039,frame)
         R(x+s*.088,.868,z-sign*.292,x+s*.088,.989,z-sign*.292,.047,white,6)
       }
     }
   }
   tables(-3.22,5,2.143,-.836,1)
   tables(-18.143,5,2.03,-.822,1)
   tables(-18.143,5,2.03,-3.772,-1)
   B(-13.754,1.839,-4.505,10.955,1.423,.138,0x575556)
   art('EMPIRE',-13.753,1.92,-4.431,6.989,.85,0xffeed3)
 }
})()

})()
;
// districts/madisonDining.js
;// Eleven Madison Park. The two vestibule walls and three window bays
// opened for this room live in the North Building in chelseaWest.js.
;(()=>{
'use strict'
const {PI,sin,cos,atan2,abs,min,max,hypot,floor,round,ceil,sqrt}=Math,H=PI/2,Tau=2*PI,S=[-1,1]
const clamp=t=>max(0,min(1,t)),soft=t=>(t=clamp(t),t*t*(3-2*t))
const base=12.646,west=-5.683,back=-27.374,side=10.573,east=19.302,pitch=8.24525,bays=[-6.594625,-14.839875,-23.085125]
const tableX=-1.379,tableZ=-9.673,plateX=tableX,plateZ=tableZ+.323
const x0=-57.9495,z0=18.9625
const ink=0x191817,dusk=0x3d3028,walnut=0x773d1a,burl=0xaa6036,saddle=0xbd6832,coffee=0x57331c,
   bronze=0x87623c,brass=0xcba158,gold=0xecc681,steel=0xb8b5a8,linen=0xfaf6ee,plaster=0xeee5d9,
   pure=0xfffdfa,milk=0xf9e8c5,navy=0x122635,grass=0x41621d,pea=0x71923a,grape=0x663277
const plain=0,timber=1,metal=2,velvet=3,light=4,marble=5,stone=6,cloth=7,art=8,liquid=9,
   door=10,glass=11,ceiling=12,plate=13,leaf=14,solar=15,cloche=16,toast=17,cocoa=18
const groupData=new WeakMap(),people=[],blocks=[],tables=[],lights=[],seats=[]
const actor=(x,z,a,h=0,role='clerk')=>people.push([x,z,base,a,h,role])
const mark=(x,z,w,d,p=.169,a=0)=>blocks.push([x,z,w*.5+p,d*.5+p,cos(a),sin(a),p])
const lamp=(x,z,r,gain,c=1)=>lights.push([x,z,r,gain,c])

// The arcades are measured in the North Building's frame. Transfer the
// floor and the matching collision test together as soon as you enter.
function shell(x,z){
   if(z>-.328)return z<.861&&abs(x)<1.247
   if(z> -2.626)return abs(x)<3.538
   if(z<back-.146||x<west-.171)return false
   return x<side+.208||x<east+.243&&z> -14.793
}
function inside(u,v){return shell(u-x0,v-z0)}
function walk(x,z){if(shell(x,z))return base}
function block(x,z){
   if(!shell(x,z))return false
   if(z> -2.626)return abs(x)>.912
   if(z> -2.862&&abs(x)>.966||z<back+.217||x<west+.19)return true
   if(z< -14.417&&x>side-.217||z< -14.387&&x>side-.031)return true
   if(x>east-.37)return true
   for(const [u,v,w,d,c,s] of blocks){
      const X=x-u,Z=z-v
      if(abs(X*c-Z*s)<w&&abs(Z*c+X*s)<d)return true
   }
   return false
}
const seat={site:'madisonDining',name:'Eleven Madison Park',x:tableX,z:tableZ+.879,
   gate:[tableX+1.196,tableZ+.813,base],eye:base+1.234,pitch:-.596,yaw:0,fov:62}
const dishes=['Romanesco · masa & coriander','Truffle bread · morel butter','Maitake · seitan & spinach','Chocolate pretzels · vermouth']
const service=new WeakMap()
function tray(k){
   const owner=k.shared||k
   if(!service.has(owner)){
      const data={prev:-1,course:-1,stamp:-10}
      const action={label:'',trigger(){
         const t=k.time?.value||0
         if(t-data.stamp<1.21)return false
         data.prev=data.course
         data.course=(data.course+1)%(dishes.length+1)
         if(data.course===dishes.length)data.course=-1
         data.stamp=t
         return true
      }}
      service.set(owner,{data,action})
   }
   return service.get(owner)
}
function stop(k,x,z,eye,yaw,pitch){
   // The seated camera looks down -Z. A glance away from the plate
   // immediately restores the standard stand-up action, including mid-pour.
   if(cos(yaw+.063435)<.862||pitch>-.224||pitch< -1.124)return null
   const {data,action}=tray(k)
   const i=data.course
   action.label=i<0?'Serve · '+dishes[0]:i===3?'Chocolate pretzels · cover the plate':dishes[i]+' · next course'
   return action
}
function monitor(group,eye,site){
   const d=groupData.get(group)
   if(!d)return
   const [x,z]=site.toLocal(eye.x,eye.z),h=eye.y-base
   const a=soft((3.841-abs(z+.179))/1.908)*soft((2.68-abs(x))/1.457)*soft((1.992-abs(h-1.555))/.843)
   const {course,prev,stamp}=d.data,t=d.k.time?.value||0,elapsed=t-stamp
   // Shield each change of plate. The covered course switches only
   // after the polished dome has touched the table.
   const old=elapsed<.547
   const rise=old?(prev<0?0:1-soft(elapsed/.547)):(course<0?0:soft((elapsed-.62)/.611))
   d.motion.value.set(a,rise,old?prev:course,elapsed)
   const active=h>-.28&&h<6&&abs(x-tableX)<5.728&&abs(z-tableZ)<6.272
   const which=old?prev:course
   if(d.visible!==active||d.dish!==which){
      d.visible=active;d.dish=which
      for(const o of group.children){
         const id=o.userData.koreaShop
         if(id===622)o.visible=active
         else if(id>622&&id<627)o.visible=active&&(id-623===which)
      }
   }
}
function plan(){
   // Two top rows flank the tall blossom vase. Leave the central axis
   // uninterrupted all the way to the large green painting.
   function table(x,z,a,n,kind,linen=true,guests=[]){
      tables.push({x,z,a,n,kind,linen})
      const r=kind===1?.712:kind===2?.784:.84
      mark(x,z,kind===1?1.038:1.112,1.127,.188,a)
      for(let j=0;j<n;j++){
         const b=a+j*Tau/n,u=x+r*sin(b),v=z+r*cos(b)
         const fixed=j===0&&(kind===1||kind===2)
         if(!fixed){
            seats.push([u,v,b,kind===3?.688:.474,kind===3?saddle:kind===2?0xac7659:0x84614b])
            mark(u,v,.532,.53,.187,b)
         }
         if(guests.includes(j))actor(u,v,b+PI,.465,'diner')
      }
      lamp(x,z,1.28,.38)
   }
   for(let i=0;i<8;i++)table(-4.345,-7.019-2.331*i,-H,2,1,true,[[],[0,1],[],[0],[],[0,1],[],[0]][i])
   for(let t of S){
      const x=t<0?tableX:4.349
      for(let j=0;j<3;j++){
         const z=tableZ-j*3.351
         table(x,z,0,j===0&&t<0?2:4,0,true,t>0&&j===0?[1,2]:t<0&&j===1?[0,2]:[])
      }
      table(x,-20.094,PI,2,2,true,t<0?[0,1]:[])
      table(x,-23.244,0,2,2,true,t>0?[0]:[])
      mark(x,-21.669,3.367,1.962)
      for(let z of [-20.895,-22.426])lamp(x,z,1.672,.52)
   }
   for(let j=0;j<3;j++)table(8.431,-17.378-3.532*j,H,2,1,true,j===0?[0,1]:[])
   mark(-5.107,-15.006,.942,18.044)
   mark(9.264,-20.977,1.162,10.659)
   mark(1.484,-26.344,4.913,1.942)
   mark(-3.834,-26.858,3.506,.836)
   mark(7.293,-26.792,5.491,.799)
   mark(5.916,-13.617,4.122,.938)
   mark(9.052,-14.098,3.055,.914)
   mark(-3.249,-4.253,3.714,1.217)
   mark(3.841,-4.048,3.177,1.068)
   mark(14.379,-3.964,7.282,1.342)
   mark(18.379,-9.287,1.63,9.107)
   mark(15.79,-9.398,.913,7.233)
   mark(16.644,-13.056,2.392,.419)
   for(let i=0;i<7;i++){
      const z=-6.215-i*1.042
      seats.push([14.823,z,-H,.717,saddle])
      mark(14.823,z,.539,.548)
      if(i===1||i===2||i===5)actor(14.823,z,H,.718,'diner')
   }
   for(let z of [-6.438,-8.522,-10.606,-12.69])lamp(17.1,z,2.947,.925)
   for(let i=0;i<2;i++){
      const x=8.411+3.059*i
      table(x,-8.153,.258,2,0,false,i?[0]:[])
      table(x,-11.887,-.173,2,0,false,[])
   }
   actor(3.225,-3.148,PI+.779,0,'register')
   actor(16.943,-10.427,-H)
   actor(17.079,-7.822,-H+.237)
   actor(5.032,-12.659,H+.62)
   actor(-2.868,-25.218,.479)
   actor(7.069,-20.299,1.866)
   for(let [x,z] of [[1.48,-25.93],[3.542,-4.211],[-3.691,-4.226],[6.545,-13.495]])lamp(x,z,2.39,.851)
   for(let i=0;i<3;i++)for(let x of [-3.64,1.47,6.62])lamp(x,bays[i],4.268,.917,2)
}
plan()

// Four compact channels hold ground contact, lamps, cool skylight and
// the table shadows cast by the west windows. No captured scene textures.
function floorLight(k,phase){
   const {T}=k,S=k.eco?9:15,W=S*26,H=S*29
   const bytes=new Uint8Array(W*H*4),map=new T.DataTexture(bytes,W,H,T.RGBAFormat)
   map.name='Madison · light fields'
   map.minFilter=map.magFilter=T.LinearFilter
   function stamp(x,z,w,d,r,gain,c){
      const X=(6+x)*S,Z=(28+z)*S
      const lo=max(0,floor(X-S*(w+r))),hi=min(W,ceil(X+S*(w+r)))
      const bottom=max(0,floor(Z-S*(d+r))),top=min(H,ceil(Z+S*(d+r)))
      for(let j=bottom;j<top;j++){
         const b=max(0,abs(j+.5-Z)/S-d)
         for(let i=lo;i<hi;i++){
            const a=max(0,abs(i+.5-X)/S-w),h=4*(W*j+i)+c
            const v=1-clamp(hypot(a,b)/r)
            bytes[h]=max(bytes[h],round(255*gain*(c&&c!==3?v*(1.58-.58*v):v*v)))
         }
      }
   }
   for(let j=0;j<blocks.length;j+=37)phase(function tableShadow(){
      for(const [x,z,w,d,c,s,p] of blocks.slice(j,j+37)){
         const a=max(.034,w*abs(c)+d*abs(s)-p-.041),b=max(.034,d*abs(c)+w*abs(s)-p-.041)
         stamp(x,z,a,b,.671,.89,0)
         stamp(x+1.183,z-.536,a,b,.277,.92,3)
      }
   })
   for(let j=0;j<lights.length;j+=6)phase(function reflected(){
      for(const [x,z,r,g,c] of lights.slice(j,j+6))stamp(x,z,.034,.052,r,g,c)
   })
   phase(function edges(){
      for(let [x,z,w,d] of [[-5.62,-14.815,.144,12.213],[1.94,-27.162,7.277,.12],
        [10.362,-21.021,.17,6.425],[6.77,-2.766,9,.162],[14.597,-14.468,5,.179]]){
         stamp(x,z,w,d,1.131,.917,0)
      }
      map.needsUpdate=true
   })
   return map
}
function shader(k,b,motion,map){
   const {T}=k,m=new T.MeshBasicMaterial({fog:false,toneMapped:false})
   m.userData.noShadow=true
   m.name='Eleven Madison Park · Deco dining room'
   const room=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,base,b.z).invert()
   m.customProgramCacheKey=()=> 'madison-dining-1'
   m.onBeforeCompile=g=>{
      g.uniforms.empRoom={value:room}
      g.uniforms.empLight={value:map}
      g.uniforms.empPose=motion
      const common=`
         varying vec3 eX,eN;
         varying vec2 eUV,eType;
         varying float ePhase;
         uniform mat4 empRoom;
         uniform vec4 empPose;
         uniform sampler2D empLight;
      `
      g.vertexShader=common+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 B=empRoom*modelMatrix*instanceMatrix;
         mat3 R=mat3(B);
         vec3 L=max(vec3(.0000001),vec3(dot(R[0],R[0]),dot(R[1],R[1]),dot(R[2],R[2])));
         eX=(B*vec4(position,1.)).xyz;
         eN=normalize(R*(normal/L));
         eUV=uv;eType=kwItem;
         ePhase=fract(dot(B[3].xyz,vec3(.447,.801,.317)));
         if(kwItem.x==10.){
            float side=kwItem.y;
            vec2 hinge=vec2(1.017*side,.011);
            float a=side*empPose.x*1.54;
            mat2 T=mat2(cos(a),sin(a),-sin(a),cos(a));
            eX.xz=hinge+T*(eX.xz-hinge);
            eN.xz=T*eN.xz;
            transformed=transpose(R)*(eX-B[3].xyz)/L;
         }
         if(kwItem.x==16.){
            float t=empPose.y;
            eX+=vec3(.537*t*t,.351*t+.102*sin(3.1416*t),-.326*t*t);
            transformed=transpose(R)*(eX-B[3].xyz)/L;
            if(t>.814)transformed=vec3(0.);
         }
         if(kwItem.y>=99.5&&abs(kwItem.y-100.-empPose.z)>.1)transformed=vec3(0.);
      `)
      g.fragmentShader=common+`
         float empRand(vec2 p){
            vec3 n=fract(p.xyx*vec3(.137,.3821,.252));
            n+=dot(n,n.zxy+36.863);
            return fract((n.x+n.y)*n.z);
         }
         float empWeft(vec2 p){
            vec2 a=floor(p),s=fract(p);s=s*s*(3.-2.*s);
            return mix(mix(empRand(a),empRand(a+vec2(1,0)),s.x),
                       mix(empRand(a+vec2(0,1)),empRand(a+vec2(1)),s.x),s.y);
         }
         float empWindow(vec2 p,float r){
            float q=p.x+14.839875;
            float x=abs(mod(q+4.122625,8.24525)-4.122625);
            float jamb=min(3.21-x,11.49-abs(q));
            float frame=min(jamb,min(p.y-1.623,5.838-p.y));
            float vertical=abs(mod(x+.55,1.1)-.55)-.035;
            float horizontal=abs(p.y-4.317)-.044;
            return smoothstep(-r,r,frame)*(.17+.83*smoothstep(-r,r,min(vertical,horizontal)));
         }
      `+g.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 x=eX,n=normalize(eN),c=diffuseColor.rgb;
         vec3 eye=(empRoom*vec4(cameraPosition,1.)).xyz;
         vec3 v=normalize(eye-x),r=reflect(-v,n);
         float a=pow(max(0.,1.-abs(dot(n,v))),4.);
         vec4 l=texture2D(empLight,(x.xz+vec2(6.,28.))/vec2(26.,29.));
         float grain=empRand(floor(eUV*vec2(189.,243.)+.13*ePhase));
         float style=floor(eType.x+.5);
         float bar=smoothstep(7.32,11.743,x.x);
         float cover=smoothstep(-6.75,-3.42,x.z);
         float day=(1.-.935*bar)*(1.-.699*cover);
         float u=x.x+5.917;
         float beamLevel=empWindow(x.zy+u*vec2(.464,.514),.018+abs(u)*.0062);
         float dir=max(.12,dot(n,normalize(vec3(-1.,.514,.464))));
         float sun=beamLevel*(1.-l.a*(1.-smoothstep(.083,.64,x.y)))*day*dir;
         float wall=.82+.18*smoothstep(.03,.674,min(x.z+27.42,abs(x.x-10.56)));
         float glow=exp(-1.573*abs(x.y-7.8));
         float edge=1.-.827*l.r*(1.-smoothstep(.043,.67,x.y));
         float face=.685+.154*n.y-.17*n.x-.068*n.z;
         vec3 room=vec3(1.,.752,.488)*(.467+.515*l.g+.116*bar+.08*glow)*face;
         room+=vec3(.621,.755,.866)*day*(.276+.413*l.b+.396*exp(-.144*max(.1,u)))*face;
         room+=vec3(1.,.883,.631)*(1.334*sun);
         // Tone the bright north-facing linen and the light bouncing from
         // the dish into the setting. Approximate contact under the plate.
         if(style==7.||style==13.)room*=.778;
         if(style==7.&&abs(x.y-.766)<.011){
            float dst=length(x.xz-vec2(-1.379,-9.35));
            float rim=smoothstep(.149,.217,dst);
            room*=.72+.28*rim;
         }
         float polish=.004;
         float surface=.897+.103*grain;
         float bright=pow(max(0.,dot(r,normalize(vec3(-.391,.912,.14)))),25.);
         float enamel=pow(max(0.,dot(r,normalize(vec3(-.341,.813,-.265)))),61.);
         float reflectSun=0.;
         if(r.x<-.036&&u>0.)reflectSun=empWindow(x.zy-r.zy*(u/r.x),.26)*day;
         if(style==0.){
            c*=.962+.072*empWeft(vec2(x.x+x.z,x.y)*5.37);
         }else if(style==1.){
            vec2 p=vec2(x.x+x.z,x.y);
            float fine=sin(216.*p.x+.9*sin(21.*p.y)+2.1*sin(17.*p.x+3.33*p.y+ePhase));
            float knot=empWeft(vec2(p.x*23.,p.y*1.64));
            c*=.762+.086*fine+.352*knot;
            polish=.147;
         }else if(style==2.||style==10.||style==16.){
            float f=.612+.369*cos(r.y*4.11+r.z*3.)+.073*grain;
            c*=f+.437*reflectSun;
            polish=style==16.?.897:.522;
         }else if(style==3.){
            c*=.812+.184*grain+.28*a;
            polish=.05;
         }else if(style==4.){
            c*=1.458;
         }else if(style==5.||style==6.){
            vec2 p=abs(n.y)>.61?x.xz:vec2(x.x+x.z,x.y);
            float f=empWeft(p*2.36)+.274*empWeft(p*17.3)+.081*grain;
            float vein=1.-smoothstep(.0,.038,abs(f-.614));
            if(style==5.)c*=.681+.461*f+.396*vein;
            else {
               vec2 uv=fract(p*vec2(.718,.871));
               vec2 joint=min(uv,1.-uv);
               c*=.916+.113*f+.032*vein-.141*(1.-smoothstep(.001,.006,min(joint.x,joint.y)));
               c+=.061*reflectSun;
            }
            polish=style==6.?.179:.213;
         }else if(style==7.){
            c*=.977+.056*grain;
            polish=.009;
         }else if(style==8.){
            vec2 uv=eUV;
            float f=empWeft(uv*vec2(4.6,2.681))+.35*empWeft(uv*vec2(11.,37.));
            float g=empWeft(vec2(uv.x*17.,uv.y*131.+f*1.81));
            c=mix(vec3(.028,.076,.051),vec3(.144,.344,.298),smoothstep(.0,1.27,f));
            c=mix(c,vec3(.094,.163,.207),.81*smoothstep(.294,1.,uv.y));
            c+=vec3(.198,.169,.13)*pow(g,3.);
            c*=.691+.354*grain+.23*empWeft(uv*vec2(73.,14.));
         }else if(style==9.||style==11.){
            float shelf=exp(-16.*abs(mod(x.y-1.196+.281,.561)-.281));
            c*=.624+.462*abs(r.y)+.226*grain;
            if(x.x>18.44)c+=vec3(.742,.377,.083)*shelf;
            polish=style==11.?.714:.315;
         }else if(style==12.){
            float fall=min(3.3-abs(x.x-14.914),4.234-abs(x.z+8.826));
            c*=.891+.102*grain+1.84*exp(-4.*abs(fall))+.733*step(.993,grain);
         }else if(style==13.){
            c*=.968+.053*grain;
            polish=.175;
         }else if(style==14.){
            c*=.756+.321*grain+.15*abs(n.y);
            polish=.011;
         }else if(style==15.){
            c*=.45+.3*grain;
            polish=.251;
         }else if(style==17.||style==18.){
            float crumb=empWeft(x.xz*466.+x.y*174.);
            c*=.734+.199*grain+.382*crumb;
            polish=style==17.?.032:.057;
         }
         vec3 gloss=vec3(.034,.023,.012)+vec3(1.,.886,.681)*(.483*bright+.878*enamel+.369*a+.49*reflectSun);
         outgoingLight=(c*room*surface+gloss*polish)*wall*edge;
         if(style==4.||style==12.)outgoingLight=c*(.957+.196*surface);
         if(x.z>-.409){
            float high=pow(max(0.,dot(r,normalize(vec3(-.444,.719,.753)))),6.);
            float green=clamp(1.-abs(x.y-1.558)*.613,0.,1.);
            vec3 outside=vec3(.104,.172,.133)*green+vec3(.161,.148,.117)*high;
            outgoingLight=mix(outgoingLight,c*.616+(gloss+outside)*polish,.618);
            if(style==5.){
               vec2 p=vec2(x.x+1.213*x.y,x.y)*vec2(1.13,3.387);
               float f=empWeft(p+1.61*empWeft(p*1.13))+.252*empWeft(p*4.61)+.028*grain;
               float vein=1.-smoothstep(.0,.064,abs(f-.459));
               outgoingLight+=vec3(.108,.118,.138)*(vein+.142*f);
            }
         }
         if(style==11.&&x.z< -3.){
            float crest=abs(n.y)>.682?.233:.0;
            outgoingLight=.543*c+gloss*.829+vec3(.212,.167,.093)*crest;
            diffuseColor.a=min(.896,.23+.419*reflectSun+.602*a+.425*bright+crest);
         }
         #include <opaque_fragment>
      `)
   }
   k.inMotion?.(m,'(eType.x==10.&&empPose.x>.001&&empPose.x<.999)||(eType.x==16.&&empPose.y>.001&&empPose.y<.832)')
   return m
}

function shape(form,T,fine){
   if(form==='floret'){
      // Small two-sided petals rise around the snap of each stem.
      const n=fine?19:13,xyz=[],uv=[],ix=[]
      for(let j=0;j<n;j++){
         const a=2.39996*j,f=j/n,b=.347-.157*f
         const X=cos(a),Z=sin(a),h=-.418+.861*f
         const u=X*b,v=Z*b,i=j*4
         xyz.push(u*.27,h-.128,v*.27,u-.186*Z,h+.158,v+.186*X,
            1.379*u,h+.168+.081*sin(j*.793),1.379*v,u+.186*Z,h+.158,v-.186*X)
         uv.push(.5,0,1,.68,.5,1,0,.68)
         ix.push(i,i+1,i+2,i,i+2,i+3)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(ix);g.computeVertexNormals()
      g.setIndex(ix.concat(ix.slice().reverse()))
      return g
   }
   if(form==='soft'){
      const n=fine?4:3,g=new T.BoxGeometry(1,1,1,n,n,n)
      const p=g.attributes.position,a=new T.Vector3(),b=new T.Vector3()
      for(let j=0;j<p.count;j++){
         a.fromBufferAttribute(p,j);b.copy(a).clampScalar(-.294,.294)
         a.sub(b).setLength(.206).add(b)
         p.setXYZ(j,a.x,a.y,a.z)
      }
      g.computeVertexNormals()
      return g
   }
   if(form==='fold'){
      // Folded linen with a catenary along each free edge and
      // a longer drop at the four gathered corners.
      const n=fine?9:6,g=new T.BoxGeometry(1,1,1,n,2,n)
      const p=g.attributes.position
      for(let j=0;j<p.count;j++){
         let x=p.getX(j),y=p.getY(j),z=p.getZ(j)
         const f=.5-y,r=(abs(x*z)*4)**3,q=f*(.025+.024*sin(33*(x+z)))
         x*=1+q+.109*r*f
         z*=1+q+.107*r*f
         y-=f*(.294*r+.037*cos(12.63*(x+z)))
         p.setXYZ(j,x,y,z)
      }
      g.computeVertexNormals()
      return g
   }
   if(form==='clove'){
      const g=new T.CylinderGeometry(.512,.467,1,fine?15:9,1,true,-1.819,3.638)
      const p=g.attributes.position
      for(let j=0;j<p.count;j++){
         const f=.5+p.getY(j),z=p.getZ(j)
         p.setY(j,p.getY(j)-f*.571*(1.-max(0,z*1.81))**1.47)
      }
      const ix=Array.from(g.index.array)
      for(let j=0,n=ix.length;j<n;j+=3)ix.push(ix[j+1],ix[j],ix[j+2])
      g.computeVertexNormals();g.setIndex(ix)
      return g
   }
   if(form==='plate')return new T.LatheGeometry([[.001,-.074],[.341,-.074],[.411,.154],[.475,.361],[.5,.404],[.498,.5],[.456,.487],[.406,.28],[.341,.08],[.001,.07]].map(q=>new T.Vector2(...q)),fine?23:15)
   if(form==='dome')return new T.SphereGeometry(.5,fine?26:17,fine?11:7,0,Tau,0,H)
   if(form==='urn')return new T.LatheGeometry([[.09,-.5],[.477,-.417],[.5,-.276],[.291,-.133],[.144,.174],[.203,.422],[.25,.5]].map(q=>new T.Vector2(...q)),fine?14:9)
   if(form==='halo')return new T.TorusGeometry(.467,.033,5,fine?22:14)
   if(form==='oval')return new T.SphereGeometry(.5,fine?14:10,fine?8:5)
   if(form==='tumbler')return new T.LatheGeometry([[.013,-.5],[.5,-.5],[.483,-.427],[.194,-.414],[.05,-.267],[.046,-.078],[.388,.011],[.471,.223],[.39,.493],[.34,.493],[.351,.352]].map(q=>new T.Vector2(...q)),fine?13:8)
   if(form==='drip')return new T.CylinderGeometry(.169,.5,1,fine?11:7)
   if(form==='heart'){
      const points=[]
      for(let i=0;i<=28;i++){
         const t=Tau*i/28
         points.push(new T.Vector3(.41*sin(t),.16*sin(t*3),.269*cos(t)-.147*cos(t*2)))
      }
      return new T.TubeGeometry(new T.CatmullRomCurve3(points.slice(0,-1),true),fine?48:34,.051,6,true)
   }
   return null
}
function kit(k,b){
   const {T}=k,phase=k.phases||((...steps)=>steps.forEach(fn=>fn()))
   const map=floorLight(k,phase),motion={value:new T.Vector4(0,0,-1,19)}
   const m=shader(k,b,motion,map)
   const clear=new T.MeshBasicMaterial({color:0xb4cfca,opacity:.105,depthWrite:false,transparent:true,side:T.DoubleSide})
   clear.userData.noShadow=true
   clear.name='Madison · west glazing'
   const p=window.CityKoreaWay.fixtures(k,{id:620,name:'Madison dining room',geometry:shape},m)
   const stem=m.clone()
   stem.name='Madison · stemware'
   stem.transparent=true;stem.depthWrite=false
   stem.customProgramCacheKey=()=> 'madison-stemware-1'
   stem.onBeforeCompile=m.onBeforeCompile
   const wine=window.CityKoreaWay.fixtures(k,{id:621,name:'Madison · blown glass',geometry:shape},stem)
   const solid=p.item
   p.item=(...args)=>((args[0]==='tumbler'||args[0]==='cup')&&args[8]===glass?wine.item:solid)(...args)
   const kitchen=Array.from({length:5},(_,i)=>window.CityKoreaWay.fixtures(k,{id:622+i,name:'Eleven · '+(i?dishes[i-1]:'dome'),geometry:shape},m))
   const meal={near:p.near,item:(...args)=>kitchen[args[9]>=100?args[9]-99:0].item(...args)}
   p.phase=phase;p.clear=clear;p.meal=meal
   p.soft=(x,y,z,w,h,d,c,t=velvet,a=0,v=0,l=0)=>p.item('soft',x,y,z,w,h,d,c,t,-1,a,v,l)
   p.halo=(x,y,z,w,h,c,t=metal)=>p.item('halo',x,y,z,w,w,h,c,t,-1,0,H)
   p.finish=()=>phase(p.deliver,wine.deliver,...kitchen.map(q=>q.deliver))
   groupData.set(k.parent,{k,data:tray(k).data,motion})
   return p
}
function entry(p){
   const {k,box:B,rod:R,pill:P,item:I,phase,G}=p
   const serp=0x25423f,print=0xc6b998
   phase(function vestibule(){
      B(0,-.104,-1.721,6.899,.212,2.841,0xd0c3ae,stone)
      B(0,.006,-.161,2.244,.023,.681,steel,metal)
      B(0,5.819,-.291,6.942,3.158,.396,0x202b29,glass)
      B(0,3.316,-.212,6.876,1.856,.455,serp,marble)
      B(0,2.604,.036,6.923,.148,.284,0x648078,marble)
      B(0,3.715,.048,6.994,.16,.317,serp,marble)
      B(0,2.422,.152,2.104,.164,.347,print,metal)
      B(0,3.343,.116,3.037,.395,.231,0x42625f,marble)
      for(let j=-4;j<=4;j++)B(.758*j,5.808,-.078,.076,3.121,.207,bronze,metal)
      for(let y of [4.295,5.622,7.343])B(0,y,-.033,6.855,.083,.164,bronze,metal)
      for(let t of S){
         const a=1.447*t,u=2.681*t
         B(3.325*t,1.186,-.219,.262,2.479,.419,serp,marble)
         B(t*2.332,1.202,-.27,2.24,2.412,.296,0x253029,glass)
         B(t*2.329,1.26,-1.322,2.183,2.618,2.337,dusk,timber)
         B(u,1.229,.013,1.23,2.468,.183,print,metal)
         B(u,1.353,.083,1.076,2.027,.084,0x1d2526,glass)
         B(u,1.104,.168,1.137,.037,.034,steel,metal)
         B(t*1.149,1.248,-1.227,.271,2.494,2.571,bronze,metal)
         P(a,1.862,.141,.731,3.76,.658,serp,marble)
         P(a,.153,.151,.778,.302,.729,bronze,metal)
         P(a,3.807,.153,.571,.278,.532,serp,marble)
         P(a,3.972,.164,.371,.17,.345,0x54746c,marble)
         for(let y of [.88,1.496,2.211,3.077,3.662])P(a,y,.139,.752,.018,.666,0x819389,marble)
         for(let j=-2;j<=2;j++)B(a+j*.134,2.058,.431-.036*j*j,.047,3.351,.079,0x46635c,marble)
         // Bronze stile doors rotate toward the recess, with inset smoked glass.
         const D=(x,y,z,w,h,d,c)=>I('box',t*x,y,z,w,h,d,c,door,t)
         D(.514,.248,.021,.992,.486,.138,print)
         D(.513,1.244,.012,.817,1.633,.063,0x243430)
         D(.512,2.213,.022,.992,.242,.134,print)
         D(.508,1.053,.098,.88,.041,.055,steel)
         D(.513,1.067,-.071,.861,.043,.073,steel)
         for(let l of [.058,.958])D(l,1.288,.006,.096,1.722,.147,print)
         for(let l of S)D(.141,1.133,l*.151,.048,.43,.046,steel)
      }
      B(0,2.584,-1.476,2.267,.23,2.836,walnut,timber)
      B(0,2.457,-1.553,1.603,.067,1.332,milk,light)
      // Street plaques and a botanical frieze incised in marine-green stone.
      for(let y of [1.457,1.869,2.293])B(-3.853,y,.227,.448,.307,.084,brass,metal)
      for(let j=0;j<3;j++)P(-3.853+j*.119-.121,1.869,.287,.085,.052,.085,gold,metal,0,H)
      for(let j=0;j<4;j++){
         const x=(j-1.5)*.584
         for(let s of S){
            let u=x,v=3.202
            for(let i=1;i<=6;i++){
               const a=i/6,dx=.193*sin(3.01*a)
               R(u,v,.236,x+s*dx,3.201+a*.27,.236,.009,plaster,metal)
               u=x+s*dx;v=3.201+a*.27
            }
            R(x,3.201,.238,x+s*.22,3.281+.044*(j%2),.238,.008,pure,metal)
         }
         R(x,3.201,.236,x,3.477,.236,.009,milk,metal)
      }
   })
}

function room(p){
   const {k,box:B,rod:R,pill:P,item:I,phase,G}=p
   const trim=0xd7c8b4,greige=0x968578
   function rill(x,z,y,d,w){
      for(let t of S){
         B(x+t*.5*w,y,z,.133,.157,d,plaster)
         B(x+t*.5*w,y-.085,z,.168,.054,d,trim)
         B(x,y+.011,z+t*.5*d,w,.157,.133,plaster)
         B(x,y-.074,z+t*.5*d,w,.054,.168,trim)
      }
   }
   phase(function ballroom(){
      B(2.391,-.111,-14.978,16.72,.222,24.887,0xc2b4a0,stone)
      B(15.0585,-.117,-8.625,8.615,.234,11.994,0x785639,stone)
      B(2.371,8.52,-14.968,16.905,.297,24.886,plaster)
      B(2.38,4.165,-27.48,16.718,8.519,.238,plaster)
      B(10.723,4.232,-21.07,.337,8.635,13.119,plaster)
      B(10.737,6.189,-8.526,.321,4.54,12.118,trim)
      B(2.493,5.37,-2.534,16.506,6.182,.195,trim)
      B(-3.636,1.161,-2.499,5.183,2.335,.218,0x8e7560,timber)
      B(5.955,1.196,-2.51,9.833,2.425,.197,0x8a654f,timber)
      B(0,2.417,-2.658,2.327,.116,.115,bronze,metal)
      for(let t of S){
         B(t*1.126,1.184,-2.671,.115,2.393,.122,bronze,metal)
         B(t*1.064,1.211,-2.219,.082,2.415,1.063,bronze,metal)
         B(t*1.582,1.269,-2.615,.708,2.58,.094,walnut,timber)
         B(t*1.623,1.515,-2.683,.27,.298,.089,brass,metal)
      }
      // Transom from the vestibule. Mahogany frames continue around
      // the host desk and across the dark east and west reveals.
      B(.038,4.831,-2.678,6.973,4.922,.143,walnut,timber)
      B(.049,4.847,-2.799,6.807,4.727,.106,0x665843,glass)
      B(.047,4.829,-2.867,6.698,4.623,.037,0x3e3932,glass)
      for(let j=-4;j<=4;j++){
         B(.055+j*.809,4.864,-2.937,.07,4.667,.114,bronze,metal)
         for(let y of [3.437,5.916])B(.055+j*.809,y,-3.002,.079,.031,.08,brass,metal)
      }
      for(let y of [2.601,3.436,5.916,7.192])B(.05,y,-2.91,6.955,.094,.113,walnut,timber)
      for(let x of [-4.018,4.029,9.757]){
         B(x,4.392,-2.658,.66,7.823,.319,plaster)
         for(let j=0;j<4;j++)B(x+(j-1.5)*.194,4.248,-2.831,.133,8.181,.078,trim)
         B(x,2.112,-2.942,.312,.887,.217,bronze,metal)
         B(x,2.134,-3.061,.273,.743,.117,0xffda8e,light)
      }
      for(let j=0;j<3;j++){
         const z=bays[j]
         for(let x of [-4.431,1.485,7.394]){
            rill(x,z-.148,8.313,7.335,x===1.485?6.246:4.782)
            rill(x,z-.148,8.269,6.962,x===1.485?5.922:4.462)
            for(let t of S)P(x,8.339,z+2.866*t,.151,.081,.151,0xffe1b0,light)
         }
      }
      for(let t of S){
         const x=1.479+t*3.391
         for(let j=0;j<4;j++)B(x+t*.119*j,8.227-.106*j,-14.994,.176,.243,24.707-.03*j,j%2?trim:plaster)
         B(x+t*.191,4.559,-27.196,.627,7.777,.371,plaster)
         for(let j=0;j<4;j++)B(x+t*.117*j,4.534,-27.047+.07*j,.124,7.733,.257,trim)
         for(let j=0;j<3;j++){
            B(1.482+t*(2.873+.112*j),5.642,-27.201-.037*j,.115,4.817+.21*j,.332,plaster)
            if(t===1)for(let s of S)B(1.475,5.687+s*(2.334+.109*j),-27.183-.047*j,5.691+.215*j,.145,.336,plaster)
         }
      }
      B(1.484,5.767,-27.133,4.623,4.341,.229,dusk,timber)
      B(1.484,5.769,-26.979,4.571,4.303,.135,0x456866,art)
      for(let j=0;j<3;j++){
         B(1.479,.071+j*.082,-27.318,13.941,.092,.131+.047*j,greige,stone)
         B(10.554,.089+j*.082,-20.967,.193+.051*j,.094,12.671,greige,stone)
      }
      for(let j=0;j<3;j++){
         const z=bays[j]+.02
         B(10.445,6.13,z,.379,4.337,7.247,dusk,timber)
         B(10.185,5.987,z,.163,3.842,6.973,0x534639,glass)
         for(let v=-4;v<=4;v++)B(10.085,6.11,z+v*.743,.104,3.906,.062,walnut,timber)
         for(let y of [4.162,5.353,7.88])B(10.061,y,z,.098,.089,7.038,bronze,metal)
      }
   })
   for(let j=0;j<3;j++)phase(function westWindow(){
      const z=bays[j],rim=0xe2d6bd,metallic=0x665140
      // Leave the central four metres of each window open to Madison.
      B(-5.788,.574,z,.851,2.074,6.733,trim)
      B(-5.8,1.58,z,1.115,.19,6.777,rim)
      B(-5.839,7.282,z,.986,2.913,6.865,plaster)
      B(-5.511,5.923,z,.674,.228,6.917,trim)
      B(-5.612,6.131,z,.561,.14,6.96,rim)
      for(let t of S){
         const u=z+t*3.721
         B(-5.74,4.165,u,1.176,8.583,.80325,plaster)
         for(let n=0;n<3;n++)B(-5.353+n*.105,4.856,u-t*(.491-n*.109),.154,5.851,.167,n%2?trim:plaster)
      }
      for(let i=-3;i<=3;i++){
         B(-5.96,3.742,z+1.1*i,.121,4.285,.052,metallic,metal)
         B(-5.869,3.742,z+1.1*i,.069,4.27,.039,bronze,metal)
      }
      B(-5.881,4.317,z,.146,.108,6.64,metallic,metal)
      k.plane(-5.975,3.755,z,6.598,4.266,p.clear,H)
      // Folded sunblinds leave the middle pane entirely transparent.
      for(let t of S){
         for(let i=0;i<7;i++){
            const a=z+t*(3.218-.063*i)
            P(-5.403+.083*(i%2),3.816,a,.183,4.551,.099,rim,cloth)
         }
      }
   })
   phase(function barRoom(){
      B(14.955,4.204,-8.688,9.498,.284,12.229,0x99704a,timber)
      B(19.414,2.027,-8.601,.247,4.247,12.128,0x96745c,timber)
      for(let t of S){
         B(14.998,2.034,-8.588+t*6.075,8.976,4.313,.322,t>0?greige:0x79543d,timber)
         B(14.954,3.983,-8.826+t*4.334,7.011,.241,.354,coffee,timber)
         B(14.914+t*3.392,3.972,-8.83,.287,.238,8.851,coffee,timber)
         for(let j=0;j<3;j++){
            B(14.953,3.931-j*.05,-8.829+t*(4.402+.11*j),7.276+j*.178,.069,.133,j===1?brass:walnut,timber)
            B(14.918+t*(3.491+.109*j),3.925-j*.05,-8.816,.137,.069,8.953+j*.112,j===1?brass:walnut,timber)
         }
      }
      B(14.914,4.048,-8.826,6.683,.106,8.567,0xd89655,ceiling)
      B(14.108,.448,-3.761,7.248,.844,1.242,walnut,timber)
      B(14.113,.649,-3.433,7.219,.914,.756,coffee,velvet)
      B(14.109,.52,-4.346,7.185,.155,.856,saddle,velvet)
      for(let j=-5;j<=5;j++)B(14.127+j*.646,.759,-3.779,.081,.681,.178,brass,metal)
   })
   function lantern(x,y,z,w){
      P(x,(8.312+y)/2+.26,z,.027,8.336-y-.503,.027,bronze,metal)
      B(x,y,z,w,1.257,w,0xffcc87,light)
      for(let t of S){
         B(x,y+t*.612,z,w+.134,.076,w+.134,bronze,metal)
         B(x,y+t*.433,z,w+.063,.033,w+.063,bronze,metal)
         for(let s of S)B(x+(w+.032)/2*t,y,z+s*(w+.032)/2,.041,1.392,.041,dusk,metal)
      }
   }
   phase(function pendants(){
      for(let x of [-2.231,5.194])for(let z of [-24.917,-16.16,-7.904])lantern(x,5.759,z,.388)
      for(let x of [-3.944,8.753])for(let z of [-20.489,-10.82])lantern(x,5.847,z,.29)
   })
}

function furniture(p){
   const {box:B,rod:R,pill:P,item:I,phase,G,ball:C,near,soft:U}=p
   const pine=0x355033
   function bouquet(x,y,z,h,count,seed){
      I('urn',x,y+h*.146,z,h*.227,h*.283,h*.216,0x5a524e,metal)
      const r=p.k.rng(seed)
      for(let j=0;j<count;j++){
         const a=Tau*j/count+.28*r(),d=(.089+.287*r())*h
         const u=x+d*cos(a),v=z+d*sin(a),H=y+h*(.686+r()*.302)-.392*d
         R(x,y+.206*h,z,u,H,v,.0047*h,pine,leaf)
         const q=r()>.5?0x60365d:0xa25b8c
         for(let i=0;i<4;i++){
            const w=u+.049*h*cos(i*2+a),b=v+.056*h*sin(i*2+a)
            if(!i){
               C(w,H-.129*h,b,.051*h,.182*h,.023*h,pine,leaf,a,.664)
               C(w+.038*h*cos(a),H-.155*h,b+.038*h*sin(a),.046*h,.193*h,.04*h,grass,leaf,a,-.549)
            }else I('floret',w,H+.063*h*(i-1.5),b,.076*h,.165*h,.081*h,i===1?q:0x945589,leaf,-1,a,.11*sin(j)+.2*cos(a),-.219*sin(a))
         }
         if(j%3===0){
            R(u,H-.095*h,v,u+.038*h*cos(a),H+.173*h,v+.038*h*sin(a),.0025*h,coffee,timber)
            for(let q=0;q<4;q++)C(u+.038*h*cos(a),H+(.166-.021*q)*h,v+.038*h*sin(a),.019*h,.038*h,.026*h,0xb45379,leaf,a)

         }
      }
   }
   function flower(x,y,z,kind){
      I('urn',x,y+.089,z,.079,.165,.079,0x88a287,glass)
      R(x,y+.076,z,x+.014,y+.226,z+.068,.004,grass,leaf)
      if(kind){
         for(let j=0;j<5;j++){
            const b=j*2.394
            const u=x+.036*cos(b),v=z+.023+.031*sin(b),h=y+.225+.04*sin(5.8*b)
            R(x,y+.104,z,u,h,v,.0018,grass,leaf)
            I('floret',u,h,v,.051,.095,.059,j%2?0x7a4584:0xb5619f,leaf,-1,b,.574)
         }
      }else{
         for(let j=0;j<(near?12:7);j++){
            const a=j*Tau/(near?12:7)
            C(x+.014+.049*sin(a),y+.234,z+.058+.049*cos(a),.023,.016,.058,0xffad08,leaf,a,.147)
         }
         C(x+.014,y+.24,z+.058,.077,.027,.074,0x753c0e,velvet)
      }
   }
   function standard(x,y,z){
      P(x,y+.248,z,.031,.496,.031,brass,metal)
      P(x,y+.061,z,.129,.122,.129,bronze,metal)
      P(x,y+.457,z,.22,.218,.22,0xd7ba88,metal)
      P(x,y+.348,z,.212,.018,.212,milk,light)
      P(x,y+.585,z,.034,.044,.034,brass,metal)
   }
   function chair(x,z,a,h,c){
      G(x,0,z,a,()=>{
         U(0,h-.054,0,.552,.108,.513,c)
         P(0,h-.115,0,.518,.058,.471,walnut,timber)
         I('clove',0,h+.157,.008,.598,.454,.58,c,velvet)
         for(let t of S){
            R(.243*t,h-.143,.141,.287*t,h+.096,-.078,.019,walnut,timber)
            R(.298*t,h+.088,-.072,.203*t,h+.289,.197,.017,walnut,timber)
            for(let s of S){
               const u=s*.205
               R(t*.243,.022,s*.233,.184*t,h-.086,u,.021,coffee,timber)
               P(t*.243,.031,s*.233,.043,.062,.043,brass,metal)
            }
         }
         if(h>.6)p.halo(0,.238,0,.626,.441,brass)
      })
   }
   function setting(special,clothTable,angle){
      G(0,.764,0,angle,()=>{
         if(!special){
            P(0,.009,.318,.272,.016,.272,clothTable?plaster:0x936649,plate)
            B(.002,.026,.311,.114,.029,.204,pure,cloth)
            B(.007,.041,.276,.113,.007,.029,brass,metal)
         }
         const x=special?.248:.183,z=special?.143:.169
         I('tumbler',x,.102,z,.09,.197,.09,0xd9c49e,glass)
         P(x,.118,z,.061,.023,.061,0x8a3b1d,liquid)
         if(near||special){
            I('cup',x+.107,.061,z+.041,.076,.118,.076,0xc7c9b6,glass)
            P(x+.107,.08,z+.041,.059,.048,.059,0x837852,liquid)
         }
         for(let t of S){
            const u=(special?.219:.168)*t
            B(u,.013,.391,.015,.014,.123,steel,metal)
            B(u,.017,.295,t>0?.021:.028,.01,.069,t>0?0xb4b5ae:steel,metal)
            if(t<0&&(near||special))for(let i=-1;i<=1;i++)B(u+i*.012,.021,.251,.003,.006,.044,steel,metal)
         }
      })
   }
   function party(t,i){
      const {x,z,a,kind,n,linen:covered}=t
      const hero=x===tableX&&z===tableZ
      G(x,0,z,0,()=>{
         const size=kind===1?.937:1.105
         P(0,.339,0,.145,.648,.145,coffee,timber)
         P(0,.057,0,.517,.099,.517,bronze,metal)
         B(0,.693,0,size,.113,size,walnut,timber)
         if(covered){
            I('fold',0,.647,0,size+.039,.238,size+.039,linen,cloth)
         }else B(0,.748,0,size+.019,.031,size+.019,0xad7559,timber)
         for(let j=0;j<n;j++)setting(hero&&!j,covered,a+Tau*j/n)
         flower(hero?-.206:0,.777,hero?.064:-.024,kind!==1)
      })
   }
   for(let i=0;i<seats.length;i+=9)phase(function walnutSeats(){
      for(let chairData of seats.slice(i,i+9))chair(...chairData)
   })
   for(let i=0;i<tables.length;i+=4)phase(function linenTables(){
      for(let j=i;j<min(i+4,tables.length);j++)party(tables[j],j)
   })
   // Running window banquettes. Walnut chair backs are separated by
   // individual reading lamps and finished with a continuous brass line.
   for(let m of [0,1])phase(function windowBenches(){
      const a=m?H:-H,w=m?3.499:2.29,n=m?3:8
      for(let i=0;i<n;i++){
         const x=m?9.167:-5.086,z=m?-17.378-3.532*i:-7.019-2.331*i
         G(x,0,z,a,()=>{
            B(0,.236,.036,w,.431,.638,coffee,timber)
            B(0,.696,.393,w-.027,1.266,.17,burl,timber)
            for(let j of S){
               U(j*(w*.25),.824,.253,w*.5-.051,.684,.184,navy,velvet,0,.063)
               U(j*(w*.25),.411,-.006,w*.5-.028,.146,.59,navy)
            }
            B(0,1.217,.292,w-.034,.055,.224,burl,timber)
            B(0,1.243,.207,w-.047,.019,.08,brass,metal)
            standard(-.484*w,1.251,.299)
         })
      }
   })
   for(let x of [tableX,4.349])phase(function islands(){
      G(x,0,-21.669,0,()=>{
         B(0,.713,0,2.879,1.364,.722,burl,timber)
         for(let t of S){
            U(0,.434,.706*t,2.717,.112,.697,0x885536)
            U(0,.764,.37*t,2.763,.71,.297,0xc39373)
            U(0,.261,.661*t,2.786,.342,.749,coffee,timber)
            P(t*1.332,.704,0,.721,1.38,.732,burl,timber)
            P(t*1.331,.116,0,.748,.143,.742,bronze,metal)
            R(t*1.356,1.311,-.477,t*1.358,1.311,.492,.023,brass,metal)
         }
         B(0,1.374,0,3.323,.087,.791,walnut,timber)
         B(0,1.426,0,3.301,.043,.77,brass,metal)
         for(let t of S){
            B(0,1.447,.313*t,3.147,.041,.048,bronze,metal)
            B(0,2.162,.313*t,3.141,.038,.047,brass,metal)
            for(let j=-8;j<=8;j++){
               const u=.18*j
               R(u-.098,1.454,.31*t,u+.093,2.149,.31*t,.011,bronze,metal)
               R(u+.093,1.454,.31*t,u-.098,2.149,.31*t,.011,brass,metal)
            }
         }
      })
   })
   function cabinet(x,z,w,d,h,back=false){
      G(x,0,z,0,()=>{
         B(0,h*.5,0,w-.24,h-.014,d-.046,walnut,timber)
         for(let t of S){
            P(t*(w*.5-.165),h*.507,0,.391,h,d-.023,burl,timber)
            P(t*(w*.5-.165),h-.045,0,.402,.069,d+.017,bronze,metal)
         }
         const n=round(w/.563)
         for(let j=0;j<n;j++){
            const a=(j+.5-n*.5)*(w-.394)/n,s=back?-1:1
            B(a,h*.538,s*(d*.5-.021),(w-.408)/n-.012,h-.192,.093,burl,timber)
            B(a,h-.172,s*(d*.5+.035),.104,.024,.038,brass,metal)
         }
         U(0,h+.017,0,w+.022,.079,d+.033,0x987866,marble)
      })
   }
   phase(function hostStand(){
      cabinet(-3.249,-4.253,3.714,1.217,1.051,true)
      cabinet(3.841,-4.048,3.177,1.068,1.127,true)
      cabinet(5.916,-13.617,4.122,.938,1.065)
      cabinet(9.322,-14.098,2.464,.914,1.04)
      for(let u of [3.126,-2.577,5.527]){
         const h=u<0?1.129:u>5?1.143:1.202,z=u<0?-4.222:u>5?-13.606:-4.101
         for(let j=0;j<4;j++)B(u,h+j*.023,z,.248,.018,.324,j%2?linen:dusk,timber,j*.086)
      }
      bouquet(-3.761,1.101,-4.233,1.187,7,816)
      bouquet(4.866,1.183,-4.101,.896,6,183)
      bouquet(7.142,1.112,-13.603,.919,8,911)
   })
   phase(function blossoms(){
      B(1.484,.52,-26.892,4.758,1.032,.822,walnut,timber)
      cabinet(1.484,-25.949,4.913,1.145,1.095)
      cabinet(-3.834,-26.858,3.476,.836,1.017)
      cabinet(7.293,-26.792,5.491,.799,1.095)
      bouquet(1.484,1.151,-25.946,2.467,near?23:14,214)
      bouquet(-3.242,1.083,-26.771,1.074,8,809)
      bouquet(6.241,1.146,-26.676,1.018,7,29)
      for(let j of S){
         standard(1.477+1.862*j,1.154,-25.907)
         for(let i=0;i<3;i++)P(1.477+1.353*j,1.17+.048*i,-25.942,.295,.044,.295,pure,plate)
      }
   })
}

function serviceBar(p){
   const {box:B,rod:R,pill:P,item:I,phase,G,ball:C,near,soft:U}=p
   const tobacco=0x49331e,tint=[0x722c11,0x5b1b11,0x76531c,0x402910,0x1e2519,0x15512d,0x89773c,0x34472c]
   phase(function barTop(){
      B(18.813,.511,-9.413,.966,1.028,8.432,coffee,timber)
      U(18.746,1.038,-9.419,1.196,.142,8.521,0x805b44,marble)
      B(15.807,.497,-9.398,.809,.994,7.329,0x2c2824,timber)
      B(15.373,.628,-9.394,.089,.636,7.199,0x0e1411,timber)
      for(let i=0;i<28;i++)B(15.32,.625,-12.921+i*.263,.061,.567,.032,bronze,metal)
      U(15.782,1.04,-9.396,1.009,.129,7.454,0x75573b,marble)
      B(15.285,1.048,-9.394,.073,.069,7.375,brass,metal)
      B(16.691,.515,-13.007,2.261,.939,.373,coffee,timber)
      U(16.719,1.008,-13.062,2.237,.163,.491,0x957964,marble)
      R(15.22,.227,-5.815,15.22,.227,-12.899,.027,brass,metal)
      B(19.124,2.267,-9.306,.111,2.553,6.781,0x694b32,glass)
      for(let s of S){
         B(18.904,2.213,-9.321+s*3.378,.782,2.497,.084,bronze,metal)
         B(18.984,2.235,-9.361+s*4.296,.122,.967,.331,0xfbc165,light)
         for(let t of S){
            B(18.942,2.234,-9.361+s*4.296+.174*t,.184,1.066,.034,brass,metal)
            B(18.959,2.234+t*.499,-9.361+s*4.296,.195,.043,.389,bronze,metal)
         }
      }
      for(let j=0;j<4;j++){
         const a=1.241+j*.561
         B(19.031,a,-9.334,.082,.097,6.596,0xfbb760,light)
         B(19.06,a+.167,-9.319,.041,.231,6.607,j%2?0x745633:0x7a704a,metal)
      }
      for(let j=-3;j<=3;j++)B(18.62,2.211,-9.321+j*1.114,.066,2.412,.044,brass,metal)
      for(let j=0;j<=4;j++){
         const y=1.13+j*.561
         B(18.825,y,-9.321,.548,.067,6.748,tobacco,timber)
         B(18.568,y+.025,-9.321,.056,.041,6.731,brass,metal)
         B(19.007,y+.069,-9.321,.053,.04,6.657,0xffdb81,light)
      }
   })
   for(let j=0;j<4;j++)phase(function decanters(){
      const r=p.k.rng(1831+j*17),n=near?44:31
      const y=1.171+j*.561
      for(let i=0;i<n;i++){
         const z=-9.286+(i+.5-n*.5)*(6.523/n)
         if(i>0&&i%12===0)continue
         const x=18.72+.081*r(),h=.284+.151*r(),w=.087+.033*r()
         I('bottle',x,y+h*.5,z,w,h,w,tint[floor(r()*8)],liquid)
         P(x,y+.393*h,z,w+.008,h*(.164+.162*r()),w+.008,r()<.68?0xf3d4ab:0x894126,cloth)
         P(x,y+.951*h,z,w*.406,h*.091,w*.406,r()<.582?brass:ink,metal)
      }
   })
   phase(function service(){
      for(let u of [18.127,15.638]){
         const n=u>17?12:7
         for(let j=0;j<n;j++){
            if(j===0||j===4)continue
            const z=-6.173-j*(u>17?.55:1.031)
            if(u<17)B(u,1.121,z,.262,.017,.353,linen,cloth)
            I('tumbler',u,1.238,z,.101,.216,.101,0xc8ac75,glass)
            P(u,1.262,z,.091,.044,.091,j%2?0x9c5e2b:0x612113,liquid)
            if(j%2===0)I('cup',u+.124,1.187,z+.153,.081,.114,.083,0xa1b2ac,glass)
         }
      }
      for(let j=-1;j<=1;j++){
         const z=-12.619+.148*j
         I('cup',15.873,1.221,z,.127,.239,.127,steel,metal)
         C(15.873,1.34,z,.115,.091,.115,steel,metal)
         P(15.873,1.381,z,.06,.063,.06,brass,metal)
      }
   })
}

// Each course is a separate batch of small solids. The shader parks
// inactive pieces on a zero-area triangle. All of them disappear beyond
// a few metres of the tasting table.
function taste(p){
   const {phase,G}=p,{item:I,near}=p.meal
   const utensil=(form,x,y,z,w,h,d,c,t=metal,tag=-1,a=0,u=0,v=0)=>I(form,x,y,z,w,h,d,c,t,tag,a,u,v)
   const serve=fn=>G(plateX,.774,plateZ,0,fn)
   phase(function serviceDome(){
      serve(()=>{
         utensil('plate',0,.007,0,.371,.049,.371,0xefe3cc,plate)
         utensil('cyl',0,.006,0,.31,.021,.31,0xf4ebd9,plate)
         utensil('halo',0,.032,0,.369,.369,.104,0xd4b484,metal,-1,0,H)
         utensil('dome',0,.034,0,.342,.297,.342,0xcdbfa5,cloche)
         utensil('cyl',0,.038,0,.353,.014,.353,bronze,cloche)
         utensil('cyl',0,.191,0,.036,.031,.036,steel,cloche)
         utensil('oval',0,.216,0,.061,.027,.061,brass,cloche)
         utensil('oval',-.294,.014,.037,.038,.014,.061,steel)
         utensil('cyl',-.294,.017,.107,.011,.109,.011,steel,metal,-1,0,1.504)
         utensil('fold',-.389,.021,.093,.114,.034,.223,0xfdf8ed,cloth)
         utensil('box',-.389,.039,.095,.112,.009,.038,brass,metal)
      })
   })
   const load=course=>(form,x,y,z,w,h,d,color,style,a=0,u=0,v=0)=>utensil(form,x,y,z,w,h,d,color,style,100+course,a,u,v)
   phase(function romanesco(){
      const J=load(0)
      serve(()=>{
         J('cyl',0,.023,0,.249,.009,.249,0x40754a,liquid)
         J('oval',.04,.031,.01,.105,.014,.173,0xb1c321,liquid,.04)
         J('oval',-.036,.036,0,.104,.026,.173,0x85951e,leaf)
         const r=p.k.rng(2317)
         for(let j=0;j<(near?37:21);j++){
            const a=j*2.399,h=(.18+.81*r())**1.2
            const x=-.041+.037*sin(a)*h,z=.067*cos(a)*h
            const c=j%4===0?0x717512:j%3===0?0x576d15:0x8f9a1a
            J('drip',x,.044+.013*(1-h),z,.027,.026,.031,c,leaf,.4*a,.36*cos(a),-.398*sin(a))
            if(near)for(let i=0;i<3;i++){
               const u=i*2.099+.64*a
               J('oval',x+.009*sin(u),.052+.012*(1-h),z+.009*cos(u),.008,.012,.008,j%5?c:0x4b5518,leaf)
            }
         }
         for(let j=-2;j<=2;j++){
            const z=j*.029,x=-.038+.011*sin(j*2)
            J('oval',x,.068,z,.007,.008,.05,0x23672a,leaf,.967,-.15)
            J('oval',x+.011,.07,z+.006,.009,.007,.021,0xc98723,toast,-.626)
            for(let i=0;i<5;i++){
               const a=i*1.258
               J('oval',x-.009+.0034*cos(a),.071,z+.0034*sin(a),.008,.003,.004,pure,leaf,-a)
            }
         }
         for(let i=0;i<5;i++)J('oval',.075+i*.003,.039+i*.003,.009,.032,.009,.122,0x4e8424,leaf,.064*i,0,i*.498)
      })
   })
   phase(function laminatedBread(){
      const J=load(1)
      serve(()=>{
         J('fold',-.04,.034,.002,.144,.02,.189,0xe2cba5,cloth,.127)
         const r=p.k.rng(523)
         for(let t of S){
            const z=t*.039
            J('oval',-.039,.063,z,.114,.074,.077,0x93411b,toast)
            for(let j=-4;j<=4;j++){
               const x=-.037+j*.011,y=.036+.023*(1-abs(j)/4)
               J('oval',x,.078,z,.019,y,.07,0xeb9c42,toast,.027*j,-.16,.061*j)
               J('oval',x+.005,.079,z+.001,.012,y*.98,.071,0xc25e15,toast,.031*j,-.123,.062*j)
            }
            for(let j=0;j<17;j++){
               const x=-.04+.068*(r()-.5)
               J('oval',x,.095+.008*r(),z+.037*(r()-.5),.006,.004,.008,j%2?0x784018:0xfacc69,toast,.63*j)
            }
         }
         J('cup',.057,.058,-.041,.096,.078,.096,linen,plate)
         J('cyl',.057,.097,-.041,.084,.009,.084,0xad7439,liquid)
         J('plate',.068,.046,.051,.084,.042,.084,linen,plate)
         for(let j=-2;j<=2;j++)J('oval',.065+.003*j,.059,.05+.009*j,.03-.006*abs(j),.033-.005*abs(j),.02,0xe7bf7e,toast)
         J('oval',.065,.076,.051,.013,.003,.035,0x8a582a,toast,.278)
      })
   })
   phase(function maitake(){
      const J=load(2)
      serve(()=>{
         for(let t of S)J('cyl',t*.034,.022,0,.088,.008,.088,t<0?0xd57911:0xbfa178,liquid)
         J('cyl',-.008,.053,.003,.007,.233,.007,0xb6894e,timber,0,H)
         const r=p.k.rng(1726)
         for(let j=-8;j<=8;j++){
            const z=j*.0086
            J('soft',-.008,.049,z,.054,.046,.01,j%3?0x682d11:0x8e481d,toast,.052*sin(3*j),.14*cos(j),.113*sin(j))
            for(let i=0;i<5;i++){
               const x=-.035+r()*.058
               J('oval',x,.07+.009*r(),z,.012,.01,.007,i%2?0xb86020:0x37170a,cocoa,r())
            }
         }
         for(let j=0;j<10;j++){
            const x=.029+j*.002,z=.028*cos(j*2.33)
            J('oval',x,.041+j*.002,z,.014,.011,.063,j%2?0x295211:0x436d14,leaf,sin(j)*.35,.121*j)
         }
      })
   })
   phase(function pretzels(){
      const J=load(3)
      serve(()=>{
         for(let t of S){
            const z=.031*t,x=.026*t
            J('heart',x,.052+.009*t,z,.144,.052,.146,0x4b2411,cocoa,.413*t)
            J('heart',x,.059+.009*t,z,.13,.043,.133,0xb0783e,toast,.413*t)
            for(let s of S){
               J('oval',x+.006*s,.058+.006*t,z,.018,.014,.106,0x5f2b12,cocoa,.786*s+.426*t)
               J('oval',x+.006*s,.066+.006*t,z,.011,.009,.102,0xc58c4f,toast,.786*s+.426*t)
            }
         }
         J('cup',.391,.074,-.182,.107,.144,.107,0xab8062,glass)
         J('cyl',.391,.126,-.182,.097,.013,.097,0x984116,liquid)
         J('soft',.39,.133,-.177,.055,.043,.053,0xe7dfca,glass,.298,.137,.093)
         J('oval',.407,.149,-.197,.007,.009,.055,0xe68c18,leaf,.853)
      })
   })
}

function far(k){
   k.box(0,3.688,-.264,6.912,7.52,.462,0x25332f)
   for(let t of S){
      k.box(t*.566,1.117,.092,1.013,2.124,.252,bronze)
      k.box(t*.568,1.292,.219,.881,1.324,.108,0x404849)
      k.rod(t*1.444,0,.117,t*1.444,3.821,.117,.389,0x355850,8)
   }
   k.box(0,3.359,.066,3.051,.328,.213,0x888f78)
   for(let z of bays)k.box(-5.815,3.375,z,.173,5.336,6.678,0x554d43)
}
function build(k,b,lod=0){
   if(lod>1)return
   k.group(b.x,base,b.z,b.ry,()=>{
      if(lod){far(k);return}
      const p=kit(k,b)
      entry(p);room(p);furniture(p);serviceBar(p);taste(p)
      p.finish()
   })
}
window.MadisonDining={inside,seat,people,stop,tray,tables,bays,base}
const L=window.Landmarks||={}
L.madisonDining={label:'Eleven Madison Park',bins:[],lon:-73.98719358866624,lat:40.74162161064033,north:28.96055604637054,
   w:41,depth:57,h:22,nearRange:66,midRange:425,phased:true,absoluteY:true,
   block,walk,build,prepareView:monitor}
})()

;
// districts/madisonLife.js
;// New York Life at 51 Madison. The LPC survey establishes the
// nine / nineteen bay rhythm, six entrances, side wings and crown.
// See research/madisonLife.md for the building and interior references.
;(()=>{
'use strict'
const {PI,abs,atan2,max,min,round,floor,ceil,sin,cos,hypot,sqrt}=Math
const Tau=PI*2,H=PI/2,S=[-1,1],clamp=t=>max(0,min(1,t)),smooth=t=>(t=clamp(t),t*t*(3-2*t))
const id=1016880,A=.062,C=cos(A),D=sin(A),X=-80.73791884282771,Z=-2599.452001953667
const W=62.905,ZB=29.699,L=2*W/19,J=2*ZB/9,axis=3*L,nave=3.874,end=58.283,short=25.818
const plinth=11.23,level=11.324,board=108.552,crown=101.33,wing=45.191,recess=14.946
const white=0xe9dfc8,pale=0xd8c9af,stone=0xbdaf9d,trim=0xcbbca6,slate=0x8d8984,putty=0x928572,
      sand=0xe3c594,cream=0xffead4,ivory=0xf6f1e4,ink=0x1e201f,night=0x1c2932,mist=0x475b69,
      copper=0xb68041,gold=0xe9b959,brass=0xa7884c,bronze=0x5b4831,aged=0x454336,iron=0x312e27,
      leaf=0x526b43,navy=0x133452,rose=0xa05634,walnut=0x7d5030,oak=0xad7750,glass=0x829395
const plain=0,wall=1,metal=2,windowPane=3,timber=4,lamp=5,print=6,grill=7,paint=8,marble=9,velvet=10,
   rocker=11,foyer=12,mosaic=13,blue=14
const to=(u,v)=>[X+u*C+v*D,Z+v*C-u*D]
const sheet=new WeakMap(),liftX=-4*L,liftZ=7.688
const occupants=[],fixtures=[],upstairs=[]
function mark(x,z,w,d,up=false,r=.162){(up?upstairs:fixtures).push([x,z,w*.5+r,d*.5+r])}
function actor(x,z,a,h=0,role='desk',y=level){occupants.push([x,z,y,a,h,role])}
for(let s of S){
   mark(0,s*2.784,6.624,.822)
   for(let j of [-1,1])mark(j*6*L,s*2.813,4.713,.779)
   for(let j of [-7,-6,-5,-4,-2,-1,0,1,2,4,5,6,7]){
      if(j===-4&&s===1)continue
      for(let t of S)mark(j*L+1.422*t,s*5.667,.313,1.355)
   }
}
for(let [x,z,a] of [[-39.726,-3.401,.242],[.743,-3.511,0],[38.994,3.391,PI],[.152,3.471,2.791]])actor(x,z,a)
mark(-36.362,7.711,9.996,1.728,true)
mark(-36.27,6.082,9.885,.684,true)
mark(-36.27,9.34,9.886,.684,true)
mark(-43.687,2.687,1.506,4.797,true)
mark(-43.803,11.483,.963,.972,true)
mark(-28.057,1.892,4.464,1.016,true)
mark(-26.618,10.878,1.013,1.022,true)
mark(-25.096,7.674,1.134,12.412,true)
mark(-30.059,4.258,1.037,.965,true)
mark(-30.052,11.164,1.045,1.062,true)
let threshold=()=>level
function init(k,b){
   // The edge of each pavement tile may sit lower than the building.
   // Explicit granite returns meet the surveyed grade beyond that lip.
   threshold=(u,v)=>k.height(...to(u,v))+.031
   const bank='New York Life',labels=['Madison Avenue lobby','Boardroom · 25'],f=[1,25]
   const reach=i=>({x:liftX,z:liftZ,y:i?board:level,yaw:i?-H:0,pitch:i?-.037:.08,fov:73})
   this.lifts=[0,1].map(i=>({...reach(i),r:1.096,bank,building:bank,fromFloor:f[i],toFloor:f[1-i],
      name:labels[1-i],deckLabel:labels[i],landingLabel:labels[i],to:reach(1-i),duration:6.912}))
}
function outer(x,z){return x>=-W-2.345&&x<=W+2.164&&z>=-ZB-.179&&z<=ZB+1.141}
function through(x,z){
   const u=abs(x),v=abs(z),r=abs(u-axis)
   if(u>51.544)return v<9.377
   if(v>9.27)return r<3.011
   return true
}
function approach(x,z){
   const u=abs(x),v=abs(z)
   if(u>W||v>ZB)return threshold(x,z)
   if(u>end+.052){
      const a=threshold(x<0?-W:W,z)
      return level+(a-level)*clamp((u-end-.052)/(W-end-.052))
   }
   if(v>short+.064){
      const a=threshold(x,z<0?-ZB:ZB)
      return level+(a-level)*clamp((v-short-.064)/(ZB-short-.064))
   }
   return level
}
function upper(x,z){return x>-wing-.22&&x< -24.317&&z>-.175&&z<recess+.411}
function walk(x,z,y=level+1.655){
   if(y>board-9&&upper(x,z))return board
   if(!outer(x,z))return
   return through(x,z)||abs(x)>=W||abs(z)>=ZB?approach(x,z):undefined
}
function contact(list,x,z){
   for(const [u,v,w,d] of list)if(abs(x-u)<w&&abs(z-v)<d)return true
   return false
}
function block(x,z,y=level+1.655){
   if(y>board-9&&upper(x,z)){
      if(x< -44.563||x> -24.92||z<.391||z>14.308||z-x>56.857)return true
      return contact(upstairs,x,z)
   }
   const u=abs(x),v=abs(z)
   if(u>W+.119||v>ZB+.113)return false
   if(!through(x,z))return true
   if(u>51.544){
      if(v>8.936)return true
      if(u>W-2.177)return v>3.732&&abs(v-J)>1.243
      if(abs(u-end)<.622)return v>1.019
      if(u>end-.623)return v>8.275
      if(v>3.612)return true
   }
   if(v>9.173&&u<51.547){
      const d=abs(u-axis)
      if(v>short+.56)return d>1.813
      if(v>short-.548)return d>.973
      if(d>2.742)return true
   }
   if(u<=54.334&&v>3.537&&v<5.192){
      const a=round(x/L)
      if(abs(x-L*a)>2.183)return true
   }
   if(u<51.57&&abs(u-axis)>3.074&&v>8.661)return true
   return contact(fixtures,x,z)
}
function wings(tiers){
   if(tiers.length!==7)return
   // The pair of shallow east and west wings reaches floor 25.
   // The same 20-point profile passes to the distant skyline tiles.
   const points=[[-18.131,-22.301],[-22.783,-17.713],[-22.783,-recess],[-42.438,-recess],[-wing,-12.219],
       [-wing,12.219],[-42.438,recess],[-22.783,recess],[-22.783,17.713],[-18.131,22.301]]
   const ring=points.concat(points.map(([x,z])=>[-x,-z]))
   tiers[3]=[round(crown*100),ring.flatMap(a=>to(...a).map(q=>round(q*100))),[],5476]
   tiers[4][3]=round(crown*100)
}
function tile(k){
   if(k.shared.nylRoof)return k.shared.nylRoof
   const map=k.tex(384,512,c=>{
      const r=k.rng(5101994)
      c.fillStyle='#9a692a';c.fillRect(0,0,384,512)
      for(let j=0;j<32;j++){
         const w=j<12?32:j<26?21:16
         for(let i=-1;i<384/w;i++){
            const x=(i+.5*(j%2))*w,y=j*16
            c.fillStyle='hsl('+(39+4*r())+' 77% '+(57+13*r())+'%)';c.fillRect(x,y,w-1,15)
            c.fillStyle='rgba(255,247,167,.57)';c.fillRect(x+1,y,w-3,1)
            c.fillStyle='rgba(78,49,25,.23)';c.fillRect(x,y+14,w,1)
         }
      }
   })
   map.wrapS=k.T.RepeatWrapping;map.repeat.x=8
   const m=new k.T.MeshStandardMaterial({map,roughness:.366,metalness:.247,emissiveMap:map,emissive:0x423019})
   m.name='51 Madison · 1994 ceramic gold'
   return k.shared.nylRoof=m
}

function atlas(k){
   if(sheet.has(k.shared))return sheet.get(k.shared)
   const map=k.tex(1024,768,g=>{
      const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
      const rim=(x,y,w,h,t,c)=>{g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)}
      function rosette(x,y,r,p,burn=false){
         g.save();g.translate(x,y)
         for(let j=0;j<p;j++){
            g.fillStyle=burn?'#795632':'#c58a46';g.strokeStyle=burn?'#ecc388':'#e6b768'
            g.beginPath();g.ellipse(0,r*.527,r*.127,r*.429,0,0,Tau);g.fill();g.lineWidth=r*.036;g.stroke()
            g.rotate(Tau/p)
         }
         g.fillStyle=burn?'#553821':'#a04a29'
         g.beginPath();g.arc(0,0,.211*r,0,Tau);g.fill()
         g.restore()
      }
      rect(0,0,1024,768,'#be9469')
      const dark='#58432d',ochre='#cf8c40',red='#97401f'
      rect(6,6,500,500,'#ddad71')
      for(let [i,w,c] of [[10,5,dark],[22,8,red],[39,3,ochre],[54,8,'#234d57'],[77,7,'#ffda88'],[92,2,dark]])
         rim(i,i,512-2*i,512-2*i,w,c)
      rect(96,96,320,320,'#714329')
      rect(107,107,298,298,'#b17035')
      rect(117,117,278,278,'#355368')
      for(let t of S)for(let j of S)rosette(256+t*102,256+j*102,31,7)
      for(let t of S)for(let i=0;i<10;i++){
         const u=65+i*42.4,v=256+191*t
         rosette(u,v,16.4,5,true)
         if(i&&i<9)rosette(v,u,16.4,5,true)
      }
      rosette(256,256,117,16);rosette(256,256,66,8,true)
      // Repeated raised panels for the bronze lift doors.
      rect(0,512,512,256,'#705333')
      for(let j=0;j<8;j++){
         const x=j%4*128,y=512+floor(j/4)*128
         rim(x+6,y+6,116,116,5,'#c99251')
         rim(x+13,y+13,102,102,2,'#e1b579')
         rosette(x+64,y+64,49,11,true)
      }
      const labels=['NEW YORK LIFE','51 MADISON AVENUE','SUBWAY ENTRANCE','PARK AVENUE SOUTH','26TH STREET','27TH STREET',
         'MADISON AVENUE','ELEVATORS','INFORMATION','VISITORS','OFFICES','BOARDROOM','25','1','LOBBY','MEETING ROOMS']
      g.textAlign='center';g.textBaseline='middle'
      labels.forEach((v,i)=>{
         const x=512+(i%2)*256,y=floor(i/2)*64
         rect(x,y,256,64,i===2?'#1d291e':'#372f22')
         rim(x+4,y+4,248,56,1,'#b99153')
         g.fillStyle=i===2?'#fff5d7':'#f5d693';g.font='bold 27px Georgia'
         g.fillText(v,x+128,y+33,234)
      })
      // Warm-veined grille and oculus, also used on the street canopy.
      rect(512,512,512,256,dark)
      for(let j=0;j<2;j++){
         const x=j*256+640
         for(let [r,c] of [[118,red],[109,'#e7b568'],[104,'#5f361d'],[89,'#8e572b']]){
            g.beginPath();g.arc(x,640,r,0,Tau);g.fillStyle=c;g.fill()
         }
         rosette(x,640,81,17,true)
      }
   })
   map.name='51 Madison · gilded coffer and bronze work'
   sheet.set(k.shared,map)
   return map
}
function material(k,outside){
   const {T}=k,map=atlas(k)
   const m=outside?new T.MeshStandardMaterial({roughness:.79,metalness:.064}):
      new T.MeshBasicMaterial({toneMapped:false,fog:false})
   m.name=outside?'New York Life · Indiana limestone':'51 Madison · travertine hall'
   if(!outside)m.userData.noShadow=true
   const inv=new T.Matrix4().makeRotationY(A).setPosition(X,outside?plinth:level,Z).invert()
   m.customProgramCacheKey=()=>outside?'51-stone-1':'51-vault-1'
   m.onBeforeCompile=g=>{
      g.uniforms.nylRoom={value:inv}
      g.uniforms.nylPaint={value:map}
      const common=`
         varying vec3 nyX,nyN;
         varying vec2 nyT,nyUV;
         varying float nyPhase;
         uniform mat4 nylRoom;
         uniform sampler2D nylPaint;
      `
      g.vertexShader=common+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 nM=nylRoom*modelMatrix*instanceMatrix;
         mat3 nR=mat3(nM);
         vec3 nL=max(vec3(.0000001),vec3(dot(nR[0],nR[0]),dot(nR[1],nR[1]),dot(nR[2],nR[2])));
         nyX=(nM*vec4(position,1.)).xyz;
         nyN=normalize(nR*(normal/nL));
         nyUV=uv;nyT=kwItem;
         nyPhase=fract(dot(nM[3].xyz,vec3(.481,.207,.319)));
         if(kwItem.x==11.){
            bool avenue=abs(nyX.x)>48.;
            float signW=avenue?sign(nyX.x):sign(nyX.z);
            float side=kwItem.y;
            vec2 pivot=avenue?vec2(signW*58.283,-signW*side*1.126):
                  vec2(sign(nyX.x)*19.86473684+side*signW*1.126,signW*25.818);
            vec3 vEye=(nylRoom*vec4(cameraPosition,1.)).xyz;
            vec2 d=vEye.xz-pivot;
            float dist=avenue?abs(d.x):abs(d.y);
            float across=avenue?abs(vEye.z):abs(vEye.x-sign(nyX.x)*19.86473684);
            float a=side*1.509*(1.-smoothstep(1.68,4.881,dist))*(1.-smoothstep(1.4,3.11,across))*(1.-smoothstep(2.9,4.15,vEye.y));
            mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
            nyX.xz=pivot+turn*(nyX.xz-pivot);
            nyN.xz=turn*nyN.xz;
            transformed=transpose(nR)*(nyX-nM[3].xyz)/nL;
         }
      `)
      g.fragmentShader=common+`
         float nSalt(vec2 v){
            vec3 h=fract(v.xyx*vec3(.1367,.1658,.1871));
            h+=dot(h,h.yzx+32.67);
            return fract((h.x+h.y)*h.z);
         }
         float nClay(vec2 s){
            vec2 x=floor(s),f=fract(s);f=f*f*(3.-2.*f);
            return mix(mix(nSalt(x),nSalt(x+vec2(1.,0.)),f.x),
               mix(nSalt(x+vec2(0.,1.)),nSalt(x+vec2(1.,1.)),f.x),f.y);
         }
      `+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec3 nlFx=vec3(0.);{
         vec3 eyeN=(nylRoom*vec4(cameraPosition,1.)).xyz;
         vec3 n=normalize(nyN),x=nyX,v=normalize(eyeN-x),r=reflect(-v,n);
         vec3 c=diffuseColor.rgb;
         float t=floor(nyT.x+.5),tag=floor(nyT.y+.5);
         float g=nSalt(floor(nyUV*211.+nyPhase*78.2));
         float a=pow(max(0.,1.-abs(dot(n,v))),4.);
         vec2 p=abs(n.y)>.62?x.xz:vec2(x.x+x.z,x.y);
         float clearcoatN=.011;
         float spark=pow(max(0.,dot(r,normalize(vec3(-.33,.96,.26)))),24.);
         if(t==0.){
            c*=.856+.092*nyPhase+.067*g;
         }else if(t==1.||t==9.){
            vec2 b=p*vec2(.76,1.68);
            b.x+=.471*mod(floor(b.y),2.);
            vec2 d=min(fract(b),1.-fract(b));
            float seam=.791+.209*smoothstep(.0,.006,min(d.x,d.y*.49));
            float vein=nClay(p*vec2(1.31,13.46));
            float pore=nClay(p*vec2(22.8,176.5));
            c*=seam*(.736+.161*vein+.116*pore+.074*g+.097*nSalt(floor(b)));
            c*=1.-.24*smoothstep(.839,1.,pore);
            clearcoatN=t==9.?.232:.017;
         }else if(t==2.||t==11.){
            c*=.673+.217*sin(8.4*r.y)+.541*abs(r.y)+.122*g;
            clearcoatN=.426;
         }else if(t==3.){
            float gradient=.14+.803*smoothstep(-.2,.619,r.y);
            float street=.341+.197*nSalt(floor(r.xz*23.));
            float line=step(.471,r.y+.83*street);
            c=mix(vec3(.091,.071,.042)*street,vec3(.254,.379,.501),gradient*line)+c*.163;
            clearcoatN=.298;
         }else if(t==4.){
            float stripe=sin(241.*p.x+4.1*sin(28.*p.x+1.127*sin(p.y)));
            c*=.849+.116*stripe+.102*g;
            clearcoatN=.121;
         }else if(t==6.){
            vec2 uv=vec2(515.+mod(tag,2.)*256.+250.*nyUV.x,768.-floor(tag/2.)*64.-62.+60.*nyUV.y);
            c=texture2D(nylPaint,uv/vec2(1024.,768.)).rgb;
            clearcoatN=.068;
         }else if(t==7.){
            c=texture2D(nylPaint,vec2(.003+.492*nyUV.y,.004+.326*nyUV.x)).rgb;
            clearcoatN=.344;
         }else if(t==8.){
            vec2 u=fract(nyUV*vec2(3.,2.));
            c=texture2D(nylPaint,vec2(.003+.493*u.x,.338+.658*u.y)).rgb;
         }else if(t==10.){
            c*=.867+.157*g+.182*a;
         }else if(t==12.){
            vec2 u=fract(nyUV*vec2(2.,3.));
            c=texture2D(nylPaint,vec2(.502+.244*u.x,.003+.319*u.y)).rgb;
         }else if(t==13.){
            vec2 u=fract(x.xz*.946);
            float l=min(min(u.x,1.-u.x),min(u.y,1.-u.y));
            c*=.814+.155*smoothstep(.001,.006,l)+.061*g;
            clearcoatN=.262;
         }
         diffuseColor.rgb=c;
         vec3 specN=vec3(.073,.061,.04)+vec3(.66,.535,.344)*(spark+.58*a);
         ${outside?`
            nlFx=specN*clearcoatN*.56;
            if(t==5.)nlFx=c*.72;
         `:`
            bool high=x.y>67.;
            float z=abs(x.z),y=high?x.y-97.228:x.y;
            float axisN=mod(x.x+3.31079,6.62157894)-3.31079;
            float deep=abs(x.x)-46.77;
            float doorsN=1.-smoothstep(0.,5.,abs(abs(x.x)-19.865));
            float sides=smoothstep(3.601,5.14,z);
            float gateLight=max(smoothstep(-.67,18.,deep),doorsN*smoothstep(17.,31.,z));
            float along=mod(x.x+6.62157894,13.24315788)-6.62157894;
            float centerGlow=exp(-.312*length(vec2(along,z)));
            float bayD=3.31079-abs(axisN);
            float byPost=length(max(vec2(0.),vec2(bayD-.891,abs(z-4.266)-.683)));
            float deskD=min(abs(x.x)-3.278,abs(abs(x.x)-39.729)-2.35);
            float byDesk=length(max(vec2(0.),vec2(deskD,abs(z-2.81)-.39)));
            float byRail=length(max(vec2(0.),vec2(abs(abs(axisN)-1.422)-.168,abs(z-5.693)-.627)));
            float occlusionN=1.-smoothstep(.0,.506,min(min(byPost,byRail),byDesk));
            float contact=smoothstep(.0,.683,min(abs(z-3.944)+2.*max(0.,2.367-abs(axisN)),abs(z-8.922)));
            float guide=.819+.132*nyPhase;
            float face=.857+.139*n.y-.143*n.x+.062*n.z;
            vec3 field=vec3(1.,.724,.433)*(.451+.719*centerGlow+.138*(1.-sides))*guide;
            field+=vec3(.148,.078,.009)*exp(-.89*abs(y-5.432))*centerGlow;
            field*=.813+.187*smoothstep(.075,.978,min(byPost,abs(z-8.893)));
            field+=vec3(.831,.907,1.02)*(.132+.65*gateLight);
            field*=.89+.11*contact;
            if(high){
               float windows=max(smoothstep(4.,16.,x.z),1.-smoothstep(-46.,-36.,x.x));
               field=vec3(.94,.726,.483)*.573+vec3(.731,.81,.91)*(.344+.562*windows);
               float frame=abs(mod(x.x+42.438,3.276)-1.638);
               float lightPatch=(1.-smoothstep(1.036,1.169,frame))*(1.-smoothstep(.339,.568,abs(z-12.942)));
               field+=vec3(.472,.392,.297)*lightPatch;
               float tableN=length(max(vec2(0.),vec2(abs(x.x+36.362)-4.924,abs(x.z-7.711)-1.026)));
               float chairN=length(max(vec2(0.),vec2(abs(mod(x.x+37.099,1.354)-.677)-.234,abs(abs(x.z-7.711)-1.629)-.24)));
               occlusionN=(1.-smoothstep(.0,.69,min(tableN,chairN)))*(1.-smoothstep(4.263,5.118,abs(x.x+36.362)));
            }
            if(t==13.||t==9.){
               float projected=sin(r.x*62.)*.5+.5;
               float stripe=pow(max(0.,1.-abs(r.z*6.)),4.);
               vec2 uvN=x.xz+r.xz*(5.2/max(r.y,.06));
               float stripN=mod(uvN.x+6.6215,13.243)-6.6215;
               float pendant=exp(-1.849*length(vec2(stripN*.531,uvN.y)));
               float stretch=exp(-.266*abs(uvN.y));
               c+=vec3(.789,.669,.476)*(.433*pendant+.084*stretch+.067*projected*stripe);
               c+=vec3(.493,.536,.74)*.271*stripe;
            }
            if(!high&&t==13.&&abs(r.z)>.04&&z<3.533){
               float dist=(sign(r.z)*3.998-x.z)/r.z;
               float u=mod(x.x+r.x*dist+3.31079,6.62157894)-3.31079;
               float h=r.y*dist;
               float e=length(vec2(u,max(0.,h-5.338)));
               float gap=(1.-smoothstep(2.17,2.683,e))*(1.-smoothstep(7.418,8.724,h));
               c*=.842+.185*(1.-gap);
               c+=vec3(.157,.128,.074)*(1.-gap);
            }
            float groundN=1.-.673*occlusionN*(1.-smoothstep(.044,.389,y));
            nlFx=(c*field*face+specN*clearcoatN)*(.826+.174*smoothstep(.041,.446,y))*groundN;
            if(t==5.)nlFx=c*(1.29+.332*g);
            if(t==6.)nlFx+=c*.214;
         `}
         }
      `).replace('#include <opaque_fragment>',`
         outgoingLight${outside?'+=':'='}nlFx;
         #include <opaque_fragment>
      `)
   }
   if(!outside)k.inMotion?.(m,'nyT.x==11.')
   return m
}

function shape(form,T,near){
   if(form==='board'){
      // A single five-sided slab continues under the diagonal sash.
      const loop=[[-45.126,.036],[-45.126,12.243],[-42.462,14.902],[-23.403,14.902],[-23.403,.036]]
      const xyz=[],uv=[],ix=[]
      for(let j=0;j<2;j++)for(let [x,z] of loop){
         xyz.push(x,.5-j,z);uv.push((x+45.126)/21.723,z/14.902)
      }
      for(let i=1;i<4;i++)ix.push(0,i,i+1,5,6+i,5+i)
      for(let i=0;i<5;i++){
         const m=(i+1)%5
         ix.push(i,i+5,m,m,i+5,m+5)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(ix);g.computeVertexNormals()
      return g
   }
   if(form==='spandrel'||form==='fan'||form==='vault'){
      const n=near?22:12,g=new T.BufferGeometry(),idx=[],points=[],uv=[]
      function quad(a,b,c,d){
         const o=points.length/3
         for(let p of [a,b,c,d]){points.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}
         idx.push(o,o+1,o+2,o,o+2,o+3)
      }
      for(let i=0;i<n;i++){
         const u=i/n,v=(i+1)/n,x=.5*cos(PI*u),a=.5*sin(PI*u),z=.5*cos(PI*v),b=.5*sin(PI*v)
         if(form==='spandrel'){
            quad([x,a,.5,u,a],[x,.5,.5,u,1],[z,.5,.5,v,1],[z,b,.5,v,b])
            quad([x,a,.5,u,0],[z,b,.5,v,0],[z,b,-.5,v,1],[x,a,-.5,u,1])
         }else if(form==='vault')quad([x,a,.5,u,0],[z,b,.5,v,0],[z,b,-.5,v,1],[x,a,-.5,u,1])
         else quad([x,0,0,u,0],[x,a,0,u,a],[z,b,0,v,b],[z,0,0,v,0])
      }
      g.setAttribute('position',new T.Float32BufferAttribute(points,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(idx);g.computeVertexNormals()
      if(form==='fan')g.setIndex(idx.concat(idx.slice().reverse()))
      return g
   }
   if(form==='mould')return new T.TorusGeometry(.481,.019,4,near?16:11,PI)
   if(form==='round')return new T.TorusGeometry(.435,.065,4,near?10:7)
   if(form==='foil'){
      const g=new T.OctahedronGeometry(.5,0)
      g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
      return g
   }
   if(form==='shade')return new T.CylinderGeometry(.41,.5,1,near?10:6)
   if(form==='soft'){
      const n=near?4:3,g=new T.BoxGeometry(1,1,1,n,n,n)
      const p=g.attributes.position,a=new T.Vector3(),b=new T.Vector3()
      for(let j=0;j<p.count;j++){
         a.fromBufferAttribute(p,j);b.copy(a).clampScalar(-.273,.273)
         a.sub(b).setLength(.227).add(b);p.setXYZ(j,a.x,a.y,a.z)
      }
      g.computeVertexNormals()
      return g
   }
   return null
}
function kit(k,shell,low){
   const m=material(k,shell)
   const phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   const make=(id,name)=>window.CityKoreaWay.fixtures(k,{id,name,geometry:shape},m)
   const p=make(shell?637:638,shell?'New York Life · Gothic base':'New York Life · public rooms')
   p.phase=phase;p.fine=!k.eco&&!low;p.low=low
   function kitTools(q){
      q.sign=(i,x,y,z,w,h,a=0)=>q.item('box',x,y,z,w,h,.057,cream,print,i,a)
      q.round=(x,y,z,w,h,c,a=0)=>q.item('round',x,y,z,w,h,w,c,metal,-1,a)
      q.arc=(x,y,z,w,h,d,c,t=plain,a=0)=>q.item('mould',x,y,z,w,h,d,c,t,-1,a)
      q.cushion=(x,y,z,w,h,d,c,t=velvet,a=0)=>q.item('soft',x,y,z,w,h,d,c,t,-1,a)
   }
   kitTools(p)
   if(!shell){
      p.office=make(639,'New York Life · floor 25')
      kitTools(p.office)
      const m=new k.T.MeshBasicMaterial({color:0xa0babf,transparent:true,depthWrite:false,side:k.T.DoubleSide,opacity:.098})
      m.name='Madison · 25th floor glazing';m.userData.noShadow=true
      p.glass=m
   }
   p.finish=()=>{phase(p.deliver);if(p.office)phase(p.office.deliver)}
   return p
}
// Full-height commuter doors in the recessed loggias. The pivot is
// bound to the break in the walk wall. Both door leaves open inward.
function gates(q,w,y,h,letter){
   const {box:B,pill:P,rod:R,item:I}=q
   B(0,y+h-.194,-.105,2*w,.402,.303,bronze,metal)
   B(0,y+3.279,-.138,2*w,.392,.301,bronze,metal)
   B(0,y+(h+3.367)*.5,-.159,2*w,h-3.368,.112,night,windowPane)
   q.sign(letter,0,y+3.343,.072,min(2*w-.231,3.105),.411)
   for(let i=-4;i<=4;i++)B(i*w*.223,y+(h+3.402)*.5,-.036,.058,h-3.537,.121,brass,metal)
   for(let j=0;j<2;j++)B(0,y+3.646+j*.731,.026,2*w,.058,.134,bronze,metal)
   for(let t of S){
      const outer=(w-1.145),u=t*(1.145+outer*.5)
      B(u,y+1.532,-.164,outer,3.179,.216,night,windowPane)
      B(u,y+.28,-.058,outer-.054,.551,.247,bronze,metal)
      B(u,y+2.912,-.047,outer,.282,.271,bronze,metal)
      B(1.179*t,y+1.536,.003,.143,3.177,.311,brass,metal)
      B((w-.046)*t,y+1.531,.009,.107,3.077,.285,bronze,metal)
      B(u,y+1.152,-.012,outer,.063,.192,brass,metal)
      const door=(a,b,c,d,e,f,color)=>I('box',t*a,y+b,c,d,e,f,color,rocker,t)
      door(.564,.277,-.006,1.096,.561,.091,bronze)
      door(.564,1.56,-.014,.941,2.103,.043,0x314140)
      door(.564,2.817,-.018,1.106,.559,.096,bronze)
      for(let x of [.055,1.062])door(x,1.527,0,.099,2.165,.153,brass)
      for(let j of [.544,1.143,2.556])door(.559,j,.014,1.036,.048,.124,brass)
      for(let l of S)door(.171,1.234,l*.134,.052,.637,.052,gold)
   }
}
function lantern(p,y,x,z,h,rod,scale=1){
   const {pill:P,box:B}=p,w=.658*scale
   P(x,(y+h*.5+rod)*.5,z,.044,rod-y-h*.5,.044,iron,metal)
   P(x,y,z,w,h,w,0xffe7b0,lamp)
   for(let t of S){
      P(x,y+h*.492*t,z,w*1.118,.123,w*1.118,bronze,metal)
      P(x,y+h*.362*t,z,w*1.042,.041,w*1.042,brass,metal)
      P(x,y+t*(h*.47+.117),z,w*.752,.119,w*.752,bronze,metal)
   }
   for(let j=0;j<8;j++){
      const a=j*PI*.25
      B(x+w*.479*cos(a),y,z+w*.479*sin(a),.035,h+.122,.037,bronze,metal,a)
   }
   P(x,y-h*.5-.179,z,w*.36,.184,w*.36,gold,metal)
}

// The original city survey owns all occupied upper floors. Lift its
// ground envelope and cut the south and west lights of the boardroom.
function prepare(k,b){
   const mesh=k.parent.children.find(m=>m.name==='Uptown elevations')
   if(!mesh)return
   const {position:P,uv:U,profile:F,style:Q}=mesh.geometry.attributes
   for(let j=0;j<P.count;j+=4){
      if(Q.getX(j)!==id%65536)continue
      const a=P.getY(j),h=P.getY(j+2),x=(P.getX(j)+P.getX(j+1))*.5-X,z=(P.getZ(j)+P.getZ(j+1))*.5-Z
      const u=C*x-D*z,v=C*z+D*x
      let lo=a,hi=h
      if(a<b.base+1.5)lo=b.base+16.992
      if(abs(h-b.base-crown)<.043&&u< -22.807&&v> -8.)hi=board-.056
      const w=F.getY(j),rise=hi-lo,n=max(1,round(rise/3.851))
      for(let i=0;i<4;i++){
         const q=j+i
         if(i<2&&a!==lo)P.setY(q,lo)
         if(i>=2&&h!==hi)P.setY(q,hi)
         U.setXY(q,i===1||i===2?w:0,i<2?0:rise)
         F.setXYZW(q,4,w,rise,n+1)
         Q.setXYZW(q,id%65536,22,2,0)
      }
   }
}
// The projecting eaves, inset sash, ogee labels and reliefs are tiered.
// The lower loggias are always open at both street levels of detail.
function envelope(k,b,lod){
   if(lod===2)return
   prepare(k,b)
   const low=lod>0
   k.group(X,b.base,Z,A,()=>{
      const p=kit(k,true,low),{phase,G,box:B,pill:P,rod:R,item:I,fine}=p
      const ice=0xdfd6c4
      function crest(x,y,z,w){
         B(x,y,z,w,.205,.372,stone,wall)
         for(let t of S){
            B(x+t*w*.273,y+.211,z+.073,w*.6,.171,.352,pale,wall,0,0,-t*.274)
            if(!low)I('foil',x+t*w*.427,y+.152,z+.263,.296,.452,.373,putty,plain)
         }
         if(!low)I('foil',x,y+.478,z+.223,.426,.657,.317,ice)
      }
      function jamb(x,y,w,h,c){
         const r=w<1.2?w-.012:w+.053,offset=w>1.36?.023:w>.96?.011:0
         B(x,y+h*.5+offset,-.384,w+.016,h,1.021,c,wall)
         B(x,.087+offset,-.236,r,2.293,.881,slate,wall)
         B(x,1.147+offset,-.283,r,.211,1.047,pale,wall)
         if(!low){
            for(let j=0;j<2;j++)B(x,y+1.632+j*.088,.073,w-.031,.034,.257,white)
            for(let t of S)B(x+t*(w*.5-.173),3.341,.079,.118,4.431,.16,white,wall)
         }
      }
      function arch(x,w,h,top,c,deep=.868){
         const r=w*.5
         I('spandrel',x,h,-deep*.5,w,w,deep,c,wall)
         const d=top-h-r
         if(d>.003)B(x,h+r+d*.5,-.363,w,d,.727,c,wall)
         p.arc(x,h,.037,w+.175,w+.175,4.611,pale,wall)
         if(!low){
            p.arc(x,h,.134,w+.438,w+.438,2.961,trim,wall)
            p.arc(x,h,.161,w+.657,w+.657,2.317,white,wall)
         }
      }
      function shop(w,e,i,j){
         const h=5.442,r=w*.5,north=i===2,park=i===1
         const dock=north&&abs(j)<=2&&j!==0
         const flap=park&&j>=3||north&&j<=-7
         arch(0,w,h,8.107,ice)
         B(0,2.174,-.523,w+.035,6.582,.161,0x354149,windowPane)
         I('fan',0,h,-.49,w,w,.01,0x5a686b,windowPane)
         B(0,-.141,-.233,w,1.725,.622,slate,wall)
         B(0,4.086,-.159,w,.396,.679,bronze,metal)
         B(0,4.318,-.192,w,.052,.723,brass,metal)
         B(0,h,-.377,w,.063,.143,bronze,metal)
         if(!low){
            for(let j=-4;j<=4;j++){
               const x=j*w/9,q=sqrt(max(0,r*r-x*x))
               B(x,h+.499*q-.034,-.367,.048,q+.037,.118,bronze,metal)
               B(x,(4.318+h)*.5,-.366,.049,1.114,.118,bronze,metal)
            }
            for(let j=1;j<3;j++){
               const d=r*j/3
               B(0,h+d,-.356,2*sqrt(r*r-d*d),.048,.129,bronze,metal)
            }
         }
         if(dock){
            B(0,2.042,-.292,w-.026,4.114,.271,0x535552,plain)
            B(0,.126,-.177,w-.061,.291,.268,iron,metal)
            if(!low)for(let n=0;n<17;n++)B(0,.39+n*.216,-.112,w,.026,.162,slate,metal)
            return
         }
         for(let t of S){
            B(w*.168*t,2.13,-.323,.077,3.532,.217,brass,metal)
            B(t*(r-.047),2.803,-.199,.142,5.671,.297,bronze,metal)
         }
         if(flap){
            B(0,3.234,.445,w-.24,.241,1.673,0x4b3931,plain,0,.438)
            B(0,2.788,1.189,w-.241,.357,.086,0x382a24,plain)
         }
         if(low)return
         B(0,.784,-.191,w,.114,.336,bronze,metal)
         if((j+9)%3===0){
            for(let t of S){
              B(t*.544,1.784,-.133,.982,2.842,.104,mist,windowPane)
              B(t*.047,1.346,.046,.067,.811,.087,brass,metal)
            }
            B(0,3.206,-.06,2.187,.088,.163,bronze,metal)
         }
         if(e&&abs(j)===4){
            p.sign(0,0,4.086,.219,3.042,.486)
            B(0,2.117,-.349,w-.373,.048,.241,brass,metal)
         }
      }
      function balcony(){
         for(let [z,y,w,h,d,c] of [[.182,10.689,8.637,.336,.824,stone],[.679,10.943,8.947,.393,1.662,pale],
             [1.126,11.208,9.329,.224,1.254,trim],[1.44,12.316,9.343,.179,.694,white]])
            B(0,y,z,w,h,d,c,wall)
         for(let j=-4;j<=4;j++){
            const x=j*.981
            B(x,10.429,.523,.523,.82,.921,pale,wall,0,-.341)
            B(x,11.796,1.487,.211,1.011,.323,pale,wall)
            if(low)continue
            I('foil',x,10.723,1.273,.612,.479,.711,white)
            if(j<4)p.round(x+.49,11.774,1.481,.734,.774,white)
         }
      }
      function avenue(){
         const w=8.03,h=6.192,r=w*.5,top=10.488
         arch(0,w,h,top,ice,1.172)
         B(0,14.212,-.376,w,7.454,.751,ice,wall)
         for(let t of S){
            jamb(t*4.788,-1.194,1.562,11.678,ice)
            const u=t*J,d=3.536
            arch(u,d,3.682,8.107,white,.799)
            jamb(t*9.142,-1.186,1.498,9.293,ice)
            crest(u,5.293,.093,d+.083)
            B(t*4.716,5.934,.172,1.465,.566,.672,pale,wall)
            I('foil',t*4.663,5.722,.471,.851,.958,.711,trim)
            for(let x of [t*4.687,t*9.152]){
               B(x,3.483,.336,.393,.937,.533,bronze,metal)
               B(x,3.494,.571,.298,.714,.366,0xffe3b3,lamp)
               if(!low)for(let q of S)B(x+q*.139,3.481,.743,.038,.82,.044,aged,metal)
            }
            p.sign(0,t*4.629,1.696,.278,1.101,.537)
            if(low)continue
            for(let j=0;j<5;j++){
               B(t*(4.124+j*.081),3.51,.147,.073,5.371,.222,j%2?white:trim,wall)
               B(u+t*(1.697-j*.052),2.116,.119,.038,3.135,.166,trim,wall)
            }
            // The ceremonial gates fold back into each reveal.
            for(let j=0;j<6;j++)B(t*3.95,2.389,-.177-j*.167,.093,4.793,.05,aged,metal)
            for(let j=0;j<3;j++)B(t*3.941,.326+j*1.782,-.642,.129,.103,1.175,bronze,metal)
         }
         if(!low)for(let j=0;j<27;j++){
            const t=(j+.5)*PI/27
            I('foil',4.238*cos(t),h+4.238*sin(t),.221,.342,.298,.373,j%2?white:trim,wall,-1,0,0,t)
         }
         balcony()
      }
      function sideGate(w){
         arch(0,w,5.454,8.107,pale)
         I('fan',0,5.454,-.143,w,w,.081,bronze,foyer)
         B(0,4.703,-.086,w,1.453,.25,iron,metal)
         B(0,4.268,.013,w,.174,.437,brass,metal)
         p.sign(0,0,4.811,.091,2.65,.504)
         for(let t of S){
            const x=t*(w*.5-.124)
            B(x,2.147,-.096,.284,4.291,.654,bronze,metal)
            B(x,3.794,.094,.427,.322,.751,brass,metal)
            B(x+t*.702,2.931,.252,.338,.588,.472,0xffd493,lamp)
            if(low)continue
            for(let j=0;j<6;j++)B(x-t*.229,2.098,-.19-j*.151,.146,4.194,.061,bronze,metal)
         }
      }
      function upper(w,u,i,j){
         const hall=i%2===1&&j===0
         const count=hall?3:2
         const n=w/count
         if(!hall)B(0,i%2?13.041:13.024,-.312,w,9.962,.758,ice,wall)
         for(let a=0;a<count;a++){
            const x=(a+.5-count*.5)*n,v=n*.655
            for(let r=hall?1:0;r<=2;r++){
               const y=9.8+r*3.118
               B(x,y,.123,v,2.327,.081,mist,windowPane)
               if(!low){
                  B(x,y+.167,.206,v,.065,.137,aged,metal)
                  B(x,y,.214,.044,2.324,.117,bronze,metal)
                  for(let t of S)B(x+t*v*.54,y,.21,.137,2.565,.337,pale,wall)
                  if(r<2){
                     B(x,y+1.556,.164,v+.075,.693,.152,trim,wall)
                     for(let b of [-1,0,1])I('foil',x+b*v*.291,y+1.541,.229,.425,.467,.267,pale,wall)
                  }
               }
            }
            if(!low)crest(x,17.161,.132,v+.319)
         }
         for(let y of [8.261,17.778])if(!hall||y>15)B(0,y,.216,w-.038,.284,.591,trim,wall)
      }
      function front(i,start,stop){
         const e=i%2===1,n=e?4:9,u=e?J:L,d=e?W:ZB
         G(0,0,0,i*H,()=>{
            for(let j=start;j<=stop;j++)G(u*j,0,d,0,()=>{
               const gate=e?abs(j)<=1:abs(j)===3
               const pier=e?2.043:1.914,w=u-pier
               if(!e||!gate){
                  for(let t of S)jamb(t*(w*.5+pier*.25),-1.224,pier*.5-.016,9.33,ice)
                  if(!gate)shop(w,e,i,j)
                  else sideGate(w)
               }else if(!j)avenue()
               if(e&&!j)upper(u*1.422,0,i,j)
               else if(e&&abs(j)===1)G(.711*Math.sign(j),0,0,0,()=>upper(u-1.422,0,i,j))
               else upper(u,0,i,j)
            })
         })
      }
      for(let i=0;i<4;i++){
         const n=i%2?4:9
         for(let j=-n;j<=n;j+=5)phase(function streetBays(){front(i,j,min(j+4,n))})
      }
      towers(p,b)
      p.finish()
   })
}

function towers(p,b){
   const {phase,G,box:B,pill:P,rod:R,item:I,fine,low}=p
   function parapet(x,y,z,w,h,depth){
      B(x,y-.19,z,w,.417,depth,trim,wall)
      B(x,y+.57,z,w,.114,depth+.147,white,wall)
      const n=round(w/(low?4.831:2.551)),u=w/n
      for(let j=0;j<n;j++){
         const a=x+(j+.5-n*.5)*u
         B(a,y+.184,z,.303,.761,.287,pale,wall)
         if(!low&&j%2===0){
            B(a,y-.683,z+.071,.256,.608,.937,trim,wall,0,-.317)
            I('foil',a,y-.496,z+.58,.467,.371,.625,0x8a8173,wall)
         }
         if(!low)p.arc(a+.5*u,y+.048,z,u-.236,.977,3.377,pale,wall)
      }
   }
   function face(w,z,y,h,n,peak,loft=false){
      let u=w/n
      for(let j=0;j<=n;j++){
         const x=(j-.5*n)*u,cap=peak?.593:.121
         B(x,(y+h)*.5,z+.166,.652,h-y,.697,pale,wall)
         B(x,(y+h)*.5,z+.445,.281,h-y+cap,.314,white,wall)
         if(!low){
            for(let t of S)B(x+.328*t,(h+y)*.5,z+.329,.108,h-y-.079,.237,trim,wall)
            B(x,h-.566,z+.355,.971,1.301,.743,stone,wall)
         }
         if(j===n)continue
         if(peak){
            B(x+u*.5,h-3.108,z+.243,u-.691,.311,.618,trim,wall)
            if(!low){
               const v=u-.857
               p.arc(x+u*.5,h-v*.481-.369,z+.399,v,v,5.481,white,wall)
               for(let s of S)B(x+u*.5+s*v*.25,h-1.506,z+.202,.211,2.738,.277,trim,wall)
            }
         }
         if(!low&&loft)B(x+u*.5,(h+y)*.5,z+.239,.298,h-y,.481,white,wall)
      }
      B(0,h-.32,z+.182,w+.688,.621,.588,pale,wall)
      if(peak)parapet(0,h,z+.222,w+.373,.806,.527)
   }
   for(let i=0;i<4;i++)phase(function pairedPiers(){
      G(0,0,0,i*H,()=>{
         const side=i%2,w=side?50.67:116.764,z=side?61.52:28.305,n=side?7:17
         face(w,z,18.08,48.1,n,false)
         B(0,43.819,z+.197,w+.608,.258,.934,pale,wall)
         face(w-4.603,z-1.713,48.09,54.76,n,true)
         if(!low)for(let t of S){
            const x=t*(w*.5-1.114)
            R(x,54.841,z-.543,x,62.036,z-.543,.052,0xb4aa95,metal)
            I('foil',x,62.079,z-.543,.266,.403,.266,brass,metal)
         }
         if(side){
            face(23.792,wing,54.763,i===3?97.241:crown-.016,5,i!==3,true)
            if(i===3)parapet(0,crown-.019,wing+.188,23.909,.765,.624)
         }
         else{
            face(35.663,22.301,54.761,crown-.022,5,false,true)
            for(let t of S)G(t*32.611,0,0,0,()=>{
               const pane=i===0&&t<0
               face(18.684,recess,54.785,pane?97.253:crown-.039,4,!pane)
               if(pane)parapet(0,crown-.037,recess+.142,19.987,.742,.624)
            })
         }
         face(side?31.246:33.561,side?22.045:20.858,101.334,124.248,5,false)
         face(side?26.588:29.297,side?20.165:18.835,124.282,143.105,5,true,true)
         face(17.013,16.88,143.122,154.084,3,true,true)
      })
   })
   phase(function pinnacles(){
      // Eight-sided pyramid and ceramic tile course lines are shared
      // with the survey. Four gilded corner pinnacles frame the base.
      for(let s of S)for(let t of S){
         const x=s*12.687,z=t*12.687
         P(x,153.869,z,3.707,3.594,3.707,pale,wall)
         P(x,155.241,z,3.796,.424,3.796,trim,wall)
         P(x,155.913,z,3.213,1.184,3.213,bronze,metal)
         I('shade',x,157.313,z,3.418,1.938,3.418,gold,metal)
         I('foil',x,158.664,z,1.773,2.908,1.773,gold,metal)
         P(x,160.594,z,.124,1.818,.124,brass,metal)
         if(!low)for(let j=0;j<8;j++)P(x+1.658*sin(j*H*.5),155.981,z+1.658*cos(j*H*.5),.266,1.611,.266,white,wall)
      }
      for(let j=0;j<8;j++){
         const a=j*PI*.25
         G(0,0,0,a,()=>{
            B(0,183.504,1.783,1.252,1.259,.139,bronze,metal)
            for(let t of S)B(t*.62,184.193,1.672,.121,2.192,.182,gold,metal)
            p.arc(0,184.066,1.763,1.162,1.423,2.232,gold,metal)
            B(0,185.21,1.146,1.24,.231,.607,brass,metal)
         })
      }
      P(0,185.279,0,2.77,.331,2.77,gold,metal)
      I('foil',0,188.019,0,.478,.886,.478,gold,metal)
   })
}

// The west and east sidewalks end short of the actual surveyed stone
// face. Draw the missing skirt, every threshold and all their slopes
// from the same height function used for first-person travel.
function skirt(k){
   const {T}=k,idx=[],xyz=[],rgb=[],tone=new T.Color()
   function patch(x,z,u,v,c){
      tone.set(c)
      const i=xyz.length/3
      for(const [a,b] of [[x,z],[x,v],[u,v],[u,z]]){
         xyz.push(a,approach(a,b)-level-.002,b)
         rgb.push(tone.r,tone.g,tone.b)
      }
      idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   function slab(x,z,u,v,cols,rows,interior=false){
      for(let j=0;j<cols;j++)for(let r=0;r<rows;r++){
         const a=x+(u-x)*(j/cols),b=z+(v-z)*(r/rows)
         const edge=interior?(j===0||j===cols-1||r===0||r===rows-1):false
         patch(a,b,a+(u-x)/cols,b+(v-z)/rows,edge?0x897966:interior?(j+r)%2?0xbca98b:0xc9b89d:(j+r)%2?0xb4aca1:0xbab2a5)
      }
   }
   slab(-W-2.345,-ZB-.179,-W,ZB+1.141,2,47)
   slab(W,-ZB-.179,W+2.164,ZB+1.141,2,47)
   slab(-W,ZB,W,ZB+1.141,91,1)
   slab(-W,-ZB-.179,W,-ZB,93,1)
   slab(-W,-9.149,-end,9.149,7,21,true)
   slab(end,-9.149,W,9.149,7,21,true)
   for(let s of S){
      slab(axis*s-2.651,short,axis*s+2.651,ZB,9,7,true)
      slab(axis*s-2.651,-ZB,axis*s+2.651,-short,9,7,true)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setIndex(idx);g.computeVertexNormals()
   k.add(g,k.pigments);g.dispose()
}
function arcade(p){
   const {k,box:B,phase,G,rod:R,item:I,pill:P,low,fine}=p
   phase(function aprons(){
      skirt(k)
      B(0,-.113,0,end*2,.226,18.553,0xd8c4ab,mosaic)
      for(let t of S){
         B(0,.004,t*3.567,2*end,.012,.048,putty,marble)
         B(0,.003,t*3.386,2*end,.009,.109,bronze,metal)
         B(0,.004,t*1.976,2*end,.013,.042,pale,marble)
         B(0,8.941,t*6.561,2*end,.28,5.813,white,wall)
         B(0,8.545,t*4.107,2*end,.243,.846,copper,metal)
         B(0,8.723,t*4.062,2*end,.134,.813,trim,wall)
         B(0,8.388,t*3.991,2*end,.135,.553,bronze,metal)
      }
   })
   function bay(j){
      const x=j*L,d=L*.5,w=4.981
      I('vault',x,7.743,0,2*nave,2*nave,L,cream,paint,-1,H)
      if(abs(j)%2===0)lantern(p,5.227,x,0,1.278,11.529,1.224)
      if(j<8){
         I('vault',x+d,7.688,0,7.634,7.634,.191,pale,wall,-1,H)
         p.arc(x+d,7.695,0,7.492,7.492,3.732,brass,metal,H)
      }
      for(let t of S){
         const portal=abs(j)===3,gate=j===-4&&t>0
         G(x,0,4.264*t,t>0?PI:0,()=>{
            I('spandrel',0,5.306,0,w,w,1.037,white,wall)
            B(0,8.224,0,L-.013,.846,1.041,white,wall)
            p.arc(0,5.306,.567,w+.274,w+.274,3.144,trim,wall)
            p.arc(0,5.303,.585,w+.509,w+.509,3.67,white,wall)
            // Branch halls continue through the seventh and thirteenth bays.
            if(!portal){
               B(0,4.426,-4.867,L-.017,9.017,.422,white,wall)
               for(let y of [.196,.369,5.967,7.551])B(0,y,-4.658,L-.041,.177,.277,trim,wall)
            }
            if(low)return
            if(!portal){
               p.sign(7,0,3.475,-4.548,1.989,.38)
               for(let i of S){
                  const u=i*.933
                  B(u,1.459,-4.613,1.638,2.937,.269,bronze,metal)
                  for(let s of S){
                     B(u+s*.384,1.393,-4.432,.759,2.755,.089,brass,grill)
                     B(u+s*.798,1.433,-4.331,.061,2.865,.117,copper,metal)
                  }
                  B(u,2.874,-4.376,1.644,.104,.163,brass,metal)
                  I('foil',u,3.012,-4.443,.157,.244,.086,gate?0x75c682:brass,gate?lamp:metal)
               }
               if(gate){
                  p.sign(11,0,4.031,-4.507,2.774,.472)
                  B(-1.985,1.30,-4.429,.298,.583,.141,brass,metal)
                  for(let t of S)P(-1.978,1.329+.098*t,-4.334,.074,.064,.074,cream,lamp,0,H)
               }else for(let s of S){
                  const u=s*1.422
                  B(u,.487,-1.354,.347,.957,1.267,bronze,metal)
                  P(u,.504,-.721,.336,.996,.337,brass,metal)
                  B(u,.98,-1.354,.359,.087,1.352,brass,metal)
                  B(u,1.031,-.931,.236,.016,.301,ink,windowPane)
                  B(u,1.043,-.833,.205,.016,.034,leaf,lamp)
                  R(u,.856,-.929,u+s*.507,.412,-.925,.023,brass)
               }
            }
            if(portal||gate)p.sign(gate?11:t>0?4:5,0,6.461,.603,1.221,.309)
         })
         if(j===8)continue
         const u=x+d
         B(u,4.186,t*4.269,L-w,8.62,1.187,white,wall)
         for(let [y,f] of [[.118,.248],[.351,.182],[5.112,.167],[5.299,.101]]){
            B(u,y,t*4.264,L-w+.163,f,1.415,trim,wall)
         }
         if(!low){
            for(let s of S){
               B(u+s*.66,2.738,t*3.705,.149,4.392,.212,pale,wall)
               B(u+s*.632,5.224,t*3.611,.302,.209,.241,white,wall)
            }
            if(j%3===0)B(u,2.711,t*3.578,.564,.208,.424,bronze,metal)
         }
      }
   }
   for(let j=-8;j<=8;j+=2)phase(function cofferedBay(){
      bay(j);if(j<8)bay(j+1)
   })
   phase(function endWalls(){
      for(let side of S)G(side*end,0,0,side*H,()=>{
         gates(p,3.722,0,6.3,side<0?6:3)
         I('vault',0,6.083,2.399,7.909,7.909,W-end+.264,white,paint)
         I('fan',0,6.14,-.017,7.958,7.952,.11,night,windowPane)
         // The last piers resolve the shorter interval at the end of the nave.
         I('vault',0,7.751,-1.009,7.737,7.727,2.136,white,paint)
         for(let t of S){
            B(t*6.533,5.606,.031,5.653,11.681,.422,white,wall)
            B(t*4.222,5.117,2.331,.605,2.556,4.662,white,wall)
            B(t*4.222,1.928,3.473,.572,3.885,2.389,white,wall)
            B(t*4.222,1.942,.207,.572,3.882,.458,white,wall)
            B(t*8.472,3.31,2.223,.467,7.144,4.749,white,wall)
            B(t*6.26,5.523,2.318,4.157,.417,4.921,pale,paint)
            B(t*6.603,1.702,.334,1.741,2.291,.253,bronze,metal)
            B(t*6.602,1.716,.497,1.539,2.103,.092,0x313b3e,windowPane)
            p.sign(t===1?1:0,t*6.603,3.074,.203,1.52,.44)
            B(t*4.427,4.374,-3.356,.852,8.89,5.824,white,wall)
            B(t*7.287,4.51,-.198,3.965,9.191,.341,white,wall)
            B(t*6.564,4.454,-1.193,4.932,8.927,.315,pale,wall)
            B(t*6.77,4.398,-4.464,5.327,8.811,.259,white,wall)
            B(t*7.116,4.477,-5.991,3.84,9.067,.294,trim,wall)
            B(t*8.849,4.188,-9.41,.412,8.59,9.483,pale,wall)
            p.sign(0,t*6.417,2.072,-6.186,2.041,.497,PI)
            if(side===1)G(t*4.697,0,4.938,t*H,()=>{
               B(0,3.079,0,1.323,.738,.194,bronze,metal)
               p.sign(2,0,3.076,.128,1.254,.661)
               p.sign(2,0,3.074,-.123,1.254,.653,PI)
            })
         }
         B(0,10.825,-.139,7.718,1.438,.367,white,wall)
         lantern(p,4.064,0,2.191,1.083,9.964,1.019)
      })
   })
   for(let s of S)for(let t of S)phase(function sideEntries(){
      G(axis*s,0,short*t,t<0?PI:0,()=>{
         gates(p,2.412,0,4.341,t>0?4:5)
         const reach=short-9.277
         B(0,-.128,-reach*.5,6.247,.256,reach,0xd7c3a9,mosaic)
         for(let u of S){
            B(u*3.121,3.462,-reach*.5,.259,7.346,reach+.046,white,wall)
            B(u*2.973,.186,-reach*.5,.174,.472,reach,trim,wall)
            B(u*2.926,.429,-reach*.5,.111,.091,reach,pale,wall)
            B(u*2.957,4.405,-reach*.5,.212,.143,reach,pale,wall)
            B(u*2.309,.005,-reach*.5,.118,.014,reach,bronze,metal)
            B(u*2.426,2.571,1.974,.351,5.342,3.934,pale,wall)
            B(u*2.687,2.221,.036,.679,4.502,.307,white,wall)
         }
         B(0,4.673,1.868,5.013,.431,4.224,trim,paint)
         B(0,5.675,-.086,6.127,2.779,.322,pale,wall)
         for(let j=0;j<3;j++){
            const z=-(j+.5)*reach/3
            I('vault',0,4.455,z,6.163,4.548,reach/3,white,paint)
            if(j!==2)p.arc(0,4.454,z-reach/6,6.042,4.53,2.833,pale,wall)
            lantern(p,4.273,0,z,.783,6.663,.801)
            if(low)continue
            for(let u of S){
               G(u*2.983,0,z,-u*H,()=>{
                  B(0,1.713,0,3.472,3.409,.141,bronze,metal)
                  for(let i of S){
                     B(.795*i,1.555,.096,1.535,2.906,.122,night,windowPane)
                     B(.047*i,1.06,.241,.046,.566,.087,brass,metal)
                  }
                  p.sign(10,0,3.196,.191,1.406,.308)
               })
            }
         }
         lantern(p,3.262,0,2.153,.716,4.511,.751)
      })
   })
}

function desks(p){
   const {box:B,item:I,pill:P,phase,G,cushion:U}=p
   for(let t of S)phase(function welcome(){
      G(0,0,2.784*t,t>0?PI:0,()=>{
         B(0,.506,0,6.584,.993,.763,0xcdb99c,marble)
         B(0,.209,.363,6.623,.276,.084,bronze,metal)
         B(0,1.006,0,6.768,.148,.884,walnut,timber)
         for(let s of S){
            B(3.184*s,1.174,0,.237,.323,.856,0xab8050,marble)
            B(s*1.374,1.242,0,.523,.309,.071,ink,windowPane,0,-.234)
            B(s*1.374,1.124,-.071,.071,.115,.052,bronze,metal)
            for(let j=0;j<4;j++)B(s*.836,1.09+j*.018,.018,.242,.016,.289,j%2?cream:walnut,timber,j*.078)
            P(2.697*s,1.333,0,.047,.508,.047,brass,metal)
            P(2.697*s,1.512,0,.278,.224,.278,cream,lamp)
            P(2.697*s,1.632,0,.296,.049,.296,bronze,metal)
         }
         p.sign(8,0,.662,.409,1.783,.309)
      })
      for(let s of S){
         G(6*L*s,0,t*2.813,t>0?PI:0,()=>{
            B(0,.478,0,4.557,.949,.761,pale,marble)
            B(0,.951,0,4.674,.107,.821,walnut,timber)
            for(let u of S){
               B(2.034*u,1.119,-.021,.334,.25,.813,stone,marble)
               B(u*1.313,1.084,.316,.36,.172,.059,brass,metal)
               for(let j=0;j<5;j++)B(.827*u,1.019+j*.031,0,.194,.022,.268,j%2?navy:cream,timber,.073*j)
            }
            p.sign(9,0,.542,.428,1.368,.276)
         })
      }
   })
}
// A model meeting room above the west bank. Retain the entire real
// southwest corner view. Two distinct views are worth walking between.
function suite(p){
   const q=p.office,{G,box:B,pill:P,rod:R,item:I,cushion:U}=q
   const f=board-level,fine=p.fine
   const graphite=0x484540,bone=0xf0e5d4,maple=0xc28b52,taupe=0xaa8566
   function pane(x,z,a,n,w,cover=false){
      G(x,f,z,a,()=>{
         const d=w/n
         B(0,.398,0,w,.861,.394,white,wall)
         B(0,3.601,-.012,w,.872,.41,white,wall)
         B(0,.813,.011,w,.127,.629,trim,wall)
         B(0,3.138,.039,w,.114,.519,trim,wall)
         for(let j=0;j<n;j++){
            const u=(j+.5-n*.5)*d,v=d*.737
            for(let t of S){
               B(u+t*(d+v)*.25,1.996,.037,(d-v)*.5-.009,2.329,.517,pale,wall)
               B(u+t*(v*.5-.027),2.018,.084,.064,2.259,.198,graphite,metal)
               B(u+t*(v*.5+.104),2.027,-.243,.109,2.443,.091,maple,timber)
            }
            B(u,2.247,.063,v,.053,.194,graphite,metal)
            if(n>1)B(u,2.032,.068,.046,2.323,.179,graphite,metal)
            if(cover)B(u,2.04,.069,v,2.293,.151,mist,windowPane)
            else{
               p.k.plane(u,2.003,.047,v,2.211,p.glass)
               B(u,2.918,-.117,v+.161,.343,.113,bone,velvet)
            }
         }
      })
   }
   p.phase(function outlook(){
      pane(-32.61,recess,0,6,19.657)
      pane(-wing,6.1,-H,4,12.234)
      pane(-wing,-6.136,-H,4,12.294,true)
      pane(-43.814,13.581,-.791,1,3.887)
      I('board',0,f-.082,0,1,.164,1,0xb89d7d,timber)
      I('board',0,f+3.459,0,1,.261,1,bone)
      B(-24.639,f+1.689,7.47,1.116,3.658,14.88,maple,timber)
      B(-34.604,f+1.652,.066,20.947,3.594,.188,maple,timber)
      B(-36.402,f+.018,7.791,13.138,.039,8.371,0x918376,velvet)
      B(-36.373,f+.046,7.801,12.263,.026,7.594,0xcfbeab,velvet)
      for(let j=-8;j<=8;j++)B(-34.632+j*1.202,f+1.734,.171,.037,3.338,.067,walnut,timber)
      B(-36.11,f+1.776,.246,4.793,1.94,.11,graphite,metal)
      B(-36.113,f+1.776,.325,4.669,1.847,.069,night,windowPane)
      q.sign(11,-36.115,f+2.981,.314,2.871,.316)
      for(let j=-2;j<=2;j++)for(let s of S){
         const x=-35.533+j*2.694
         B(x,f+3.321,7.681+s*3.293,1.588,.04,.632,cream,lamp)
         B(x,f+3.292,7.679+s*3.297,1.69,.038,.695,0xd7cdb9)
         B(x,f+3.252,7.667+s*3.298,1.534,.053,.584,ivory,lamp)
      }
      G(-25.299,f,7.69,-H,()=>{
         B(0,1.422,.077,2.448,2.868,.192,graphite,metal)
         for(let s of S)B(.557*s,1.379,.212,1.102,2.711,.117,brass,grill)
         q.sign(12,0,3.019,.196,.885,.26)
         B(1.493,1.273,.133,.232,.587,.118,gold,metal)
         P(1.503,1.349,.242,.081,.104,.081,cream,lamp,0,H)
      })
   })
   function meetingChair(x,z,a){
      G(x,f+.057,z,a,()=>{
         P(0,.238,0,.061,.347,.061,graphite,metal)
         for(let j=0;j<5;j++){
            const a=Tau*j/5,u=.265*cos(a),v=.265*sin(a)
            R(0,.114,0,u,.084,v,.019,graphite)
            P(u,.052,v,.061,.087,.061,ink,metal,0,.42)
         }
         U(0,.408,0,.622,.154,.621,bone)
         U(0,.732,.287,.642,.628,.129,taupe)
         U(0,.741,.231,.589,.537,.077,bone)
         for(let t of S){
            B(t*.316,.538,.012,.037,.226,.041,graphite,metal)
            B(t*.316,.664,.038,.057,.034,.388,taupe,timber)
         }
      })
   }
   for(let t of S)p.phase(function boardSeats(){
      for(let j=-3;j<=3;j++){
         const x=-36.422+j*1.354,z=7.711+t*1.629
         meetingChair(x,z,t>0?0:PI)
         B(x,f+.877,7.711+t*.672,.311,.013,.223,ivory,velvet,.033*j)
         B(x+.157,f+.893,7.717+t*.676,.017,.012,.177,graphite,timber,.073)
         I('cup',x-.248,f+.918,7.721+t*.611,.073,.091,.073,glass,windowPane)
      }
   })
   p.phase(function meeting(){
      U(-36.362,f+.804,7.711,9.996,.123,2.429,maple,timber)
      for(let j=-1;j<=1;j++){
         const x=-36.362+j*3.519
         B(x,f+.422,7.712,.446,.707,1.538,walnut,timber)
         B(x,f+.88,7.711,.448,.037,.223,graphite,metal)
      }
      B(-43.632,f+.418,2.838,1.357,.824,4.608,walnut,timber)
      B(-43.741,f+.886,2.833,1.394,.148,4.749,white,marble)
      B(-28.174,f+.421,1.849,4.437,.843,1.163,maple,timber)
      B(-28.139,f+.891,1.838,4.493,.121,1.206,white,marble)
      for(let p of [[-43.839,11.472],[-26.601,10.968],[-29.986,4.32],[-30.08,11.126]]){
         const [x,z]=p
         I('cup',x,f+.347,z,.737,.742,.731,bone,marble)
         P(x,f+.716,z,.698,.072,.697,0x453720)
         const r=q.k.rng(round(8493+z*317))
         for(let i=0;i<(fine?31:17);i++){
            const a=2.399*i,d=.263+.219*r(),u=x+d*cos(a),v=z+d*sin(a),y=f+1.103+.739*r()
            R(x,f+.739,z,u,y,v,.009,leaf,velvet)
            q.ball(u,y,v,.149,.519,.064,i%3?leaf:0x718438,velvet,-a,.561,.79)
         }
      }
   })
}

function caps(k){
   for(let t of S){
      k.group(t*end,0,0,t*H,()=>{
         k.box(0,5.786,0,18.36,12.41,.342,0x574937)
         k.box(0,2.428,.256,7.286,5.396,.323,0x27292a)
         for(let j=-3;j<=3;j++)k.box(j*1.031,2.586,.471,.151,5.564,.127,brass)
      })
      for(let s of S)k.group(s*axis,0,short*t,t>0?0:PI,()=>{
         k.box(0,2.511,0,5.073,5.629,.143,0x373c38)
         for(let j=-2;j<=2;j++)k.box(1.028*j,2.447,.113,.081,5.64,.231,bronze)
      })
   }
   const y=board-level+1.968
   k.box(-32.73,y,recess-.11,20.083,4.191,.233,mist)
   k.box(-wing+.237,y,0,.232,4.177,24.518,mist)
   k.box(-43.711,y,13.422,4.072,4.173,.348,mist,-.791)
}
function build(k,b,lod=0){
   if(lod>1)return
   k.group(X,level,Z,A,()=>{
      if(lod){caps(k);return}
      const p=kit(k,false,false)
      arcade(p);desks(p);suite(p)
      p.finish()
   })
}
function prepareView(group,eye,site){
   const [x,z]=site.toLocal(eye.x,eye.z)
   const region=eye.y>board-2&&eye.y<board+4&&upper(x,z)?2:
      eye.y<29&&abs(x)<end&&abs(z)<short?1:0
   if(group.userData.room===region)return
   group.userData.room=region
   for(let m of group.children){
      const code=m.userData.koreaShop
      if(code===638)m.visible=region!==2
      if(code===639)m.visible=region!==1
   }
}
window.MadisonLife={envelope,tile,wings,people:occupants,axis,base:level,board,approach,through}
const city=window.Landmarks||={}
city.madisonLife={label:'New York Life',bins:[],lon:-73.98558386847466,lat:40.74275429236283,north:29.04277548997182,
   w:130.51,depth:62.071,h:114.78,absoluteY:true,phased:true,nearRange:61,midRange:411,
   init,block,walk,build,prepareView}
})()

;
// districts/unionEdges.js
;// Union Square West from 14th through 17th Street. See
// research/unionEdges.md for sources, assumptions and camera poses.
;(()=>{
'use strict'
const {sin,cos,PI,abs,floor,ceil,round,hypot,sqrt,atan2,min,max}=Math
const H=PI*.5,tau=PI*2,S=[-1,1],clamp=x=>min(1,max(0,x))
const city=window.Landmarks||={}
const plots=[
   [1016063,-77.521,-1628.554,.06257], // Lincoln
   [1016064,-77.275,-1643.322,.06218], // Spingler
   [1016065,-79.616,-1668.048,.06237], // Tiffany
   [1016074,-82.790,-1710.083,.06869], // 19
   [1016085,-88.025,-1800.505,.06420], // Decker
   [1017839,61.960,-1857.197,.06207]   // Tammany
]
// Twelve short-frustum, game-only captures. Their lens and axes are
// shared with qa/unionReflections.cjs. Y is absolute. Last value is
// the distance from the capture origin to its proxy reflection plane.
const probes=[
   [-73.1,-1635,23,H-.06257,67],[-74,-1655,24,H-.06218,69],
   [-77,-1680,26,H-.06237,62],[-79,-1717,26,H-.06869,72],
   [-84.8,-1805,25,H-.0642,68],[59,-1845,21,-H-.06207,62],
   [-95,-1623,23,PI-.06257,32],[-102,-1694,26,-.06237,21],
   [-104,-1704,24,PI-.06869,21],[83,-1862,23,-.06207,29],
   [68,-1843,37,-H-.06207,75],[-84.8,-1805,17.7,H-.0642,29]
]
const iron=0x201f20,jet=0x0c1015,graphite=0x292c33,grate=0x45443f,pine=0x133333,verdigris=0x3b625a,
   steel=0x676e73,tin=0x8e9492,pearl=0xb8bfbb,silver=0xd1d4cf,white=0xfaf5e7,
   honey=0xc5a469,bronze=0x805934,gilt=0xe5c07e,clay=0x755147,mill=0x936359,rust=0x632e22,
   buff=0xd6bc99,limestone=0xe3d9cb,bone=0xf1e7d6,pale=0xffedd0,stone=0xbab0a3,
   bay=0x21303d,blue=0x27475d,brick=0x975440,red=0xb71e18,sand=0xd8c8b3
const plain=0,metal=1,glass=2,lamp=3,sign=4,quarry=5,bond=6,floral=7,marble=8,
   curtain=9,retail=10,louver=11,ashlar=12,cast=13,rouge=14,board=15,tile=16
const materials=new WeakMap()
// March 2025 Mets House at One Union Square West. The block uses
// original lettering, pinstripes and a made-up scoreboard for the
// pop-up. No logo, player artwork or photography is needed.
const team=0x1c4392,orange=0xe05a1e,indigo=0x102552,cloth=18,print=17,shopFit=19
function openingDay(g,phase){
   const milk='#fcf9ec',orange='#ef6924',blue='#15418d',navy='#0c2051',shadow='#141927',slate='#bcc9de'
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
   function text(s,x,y,h,w,c=milk,font='Arial',style='bold'){
      g.textAlign='center';g.textBaseline='middle';g.font=style+' '+h+'px '+font
      g.fillStyle=c;g.fillText(s,x,y,w)
   }
   function tile(n,fill){
      g.save()
      const square=n<32,w=square?192:384,h=square?192:96
      g.translate(n%(square?8:4)*w,square?1056:floor(n*.25)*h)
      g.beginPath();g.rect(0,0,w,h);g.clip();rect(0,0,w,h,fill)
   }
   const end=()=>g.restore()
   function city(x,y,w,c){
      for(let n=0;n<26;n++){
         const h=9+6*sin(2.69*n)+6*cos(1.211*n)+(n===7?13:0),u=x+n*w/26
         rect(u,y-h,w/26+.5,h,c)
         if(n%7===0)rect(u+w/58,y-h-8,2,10,c)
      }
   }
   function seam(x,y,r,c){
      for(const sign of S){
         const X=x+sign*1.284*r
         g.strokeStyle=c;g.lineWidth=.034*r;g.beginPath()
         g.arc(X,y,.85*r,sign<0?-.893:PI-.893,sign<0?.893:PI+.893);g.stroke()
         for(let i=-6;i<=6;i++){
            const t=i*.135,a=t+(sign<0?0:PI)
            g.save();g.translate(X+.85*r*cos(a),y+.85*r*sin(a));g.rotate(a+t*.363)
            rect(-.093*r,-.018*r,.186*r,.036*r,c);g.restore()
         }
      }
   }
   phase(function entranceType(){
      tile(32,blue)
      rect(0,2,384,4,orange);rect(0,87,384,5,orange)
      text('Mets',68,47,61,104,orange,'Georgia','italic bold')
      text('Mets',67,44,61,104,milk,'Georgia','italic bold')
      text('HOUSE',202,48,55,126)
      text('N.Y.C.',312,49,46,77,orange)
      end()
      tile(33,orange)
      text('W E L C O M E   H O M E',192,37,40,347)
      text('1   U N I O N   S Q U A R E   W E S T',192,72,17,313,navy);end()
      tile(34,navy)
      city(0,93,384,blue);text('N E W   Y O R K',192,45,48,332);end()
      tile(35,milk)
      for(let j=0;j<36;j++)rect(j*11,0,1.2,96,slate)
      text('Mets House',192,48,66,349,blue,'Georgia','bold italic');end()
      tile(36,blue)
      text('1 4 th   S T R E E T',192,32,32,339)
      text('EVENT   ENTRANCE',192,66,29,339,orange);end()
      tile(37,navy)
      text('N E W   Y O R K    •    2 0 2 5',192,48,35,327);end()
      tile(38,blue)
      text('T E A M   S T O R E',192,36,41,351)
      text('1    U N I O N    S Q    W E S T',192,73,17,284,orange);end()
      tile(39,orange)
      text('V I S I T    O U R',192,26,25,254,navy);text('HOME  BASE',192,62,52,339);end()
      tile(40,navy)
      for(let j=0;j<3;j++)text(['   CLUB      1 2 3 4 5 6 7 8 9  R H E','   AWAY      0 0 0 1 0 0 0 0 0  1 5 1','  NEW YORK   1 0 1 0 0 0 2 0 -  4 8 0'][j],192,18+j*28,19,351,j===2?orange:milk,'monospace')
      end()
      tile(41,shadow);text('1  UNION  SQUARE  WEST',192,49,43,349,slate,'Georgia');end()
      tile(42,blue);text('M E T S   H O U S E',192,43,43,355);rect(12,74,360,4,orange);end()
      tile(43,blue);city(0,86,384,navy);text('N Y C   •   M A R C H',192,34,38,338);end()
   })
   phase(function westFifteenth(){
      tile(52,navy)
      rect(4,6,376,5,orange)
      text('ROOKIE',83,32,26,137,milk)
      text('AWAY',305,33,26,115,slate)
      text('82',84,66,38,107,orange,'monospace')
      text('78',303,66,38,94,orange,'monospace')
      text('1 : 2 9',191,51,33,92,milk,'monospace')
      text('Q 4',191,78,13,69,slate,'monospace')
      end()
      tile(53,blue)
      text('G A M E    O N',192,38,46,352,milk)
      text('U N I O N   S Q U A R E',192,74,18,323,orange);end()
      tile(54,navy)
      text('C O U R T   0 1',192,48,49,335,milk);end()
      tile(55,'#99171b')
      text('F.D.   CONNECTION',192,48,42,352,milk);end()
      tile(56,navy)
      city(0,95,384,blue)
      text('N E W   Y O R K',192,28,31,327,milk)
      text('A T H L E T I C S',192,68,35,343,milk);end()
      tile(57,'#165937')
      text('E X I T',192,48,68,281);end()
      tile(58,'#202429')
      text('19  UNION  SQUARE',192,49,41,345,milk);end()
      tile(59,'#221611')
      text('19',191,47,73,268,'#daba92','Georgia');end()
   })
   phase(function deckerType(){
      const sherbet=['#2ab8d8','#ef3187','#ee6929','#ffd236','#91c93e','#5a2789']
      tile(60,'#2e1c17')
      for(let i=0;i<54;i++){
         const c=sherbet[(i+3)%6]
         rect(i*7.2,0,7.3,9,c)
         rect(i*7.2,86,7.3,10,c)
      }
      text('P I C K    A N D    M I X',192,40,29,349)
      text('U N I O N    S Q U A R E',192,67,16,298,sherbet[3]);end()
      tile(61,'#f6efdf')
      rect(8,8,368,80,'#3d2115');rect(10,10,364,76,'#f6efdf')
      text('33  UNION SQUARE WEST',192,48,34,329,'#35291e','Georgia');end()
      tile(62,'#391912')
      text('C H O C O L A T E',192,47,49,341,'#e8b55a');end()
      tile(63,'#60bdd3')
      for(let i=0;i<14;i++)disk(28*i+7,25,6,sherbet[(i+1)%6])
      text('C A N D Y    B A R',192,58,39,336,'#43231e');end()
   })
   phase(function baseballShop(){
      for(let j=0;j<4;j++){
         const bg=[milk,blue,shadow,orange][j]
         tile(j,bg)
         if(j===0)for(let i=0;i<16;i++)rect(8+12*i,0,1.3,192,blue)
         if(j%2===0){
            text('New York',96,62,26,102,j===0?blue:milk,'Georgia','bold italic')
            text(j===0?'25':'01',121,95,31,34,j===0?orange:milk,'Arial')
         }else{
            text('NEW YORK',96,47,22,94,milk)
            text(j===1?'12':'22',96,101,77,92,j===1?orange:navy)
         }
         rect(38,158,14,8,j===0?navy:milk)
         end()
      }
      tile(4,milk)
      for(let j=0;j<18;j++)rect(j*11,0,1,192,slate)
      text('SHOW   YOUR',96,26,24,157,blue)
      disk(96,93,52,orange);disk(96,93,46,milk);seam(96,93,43,orange)
      text('NY',96,94,23,35,navy);text('COLORS',96,164,31,155,blue)
      end()
      tile(5,blue);disk(93,88,73,orange);disk(93,88,66,navy)
      city(36,107,113,blue)
      text('New York',96,83,36,126,milk,'Georgia','italic bold')
      text('2 0 2 5',96,124,18,75,orange)
      text('U N I O N   S Q U A R E',96,172,13,148);end()
      tile(6,navy)
      for(let j=0;j<20;j++)rect(j*10,0,2,192,blue)
      text('METS',96,47,61,156);text('HOUSE',96,102,50,156,orange)
      text('N. Y. C.',96,151,38,162);end()
      tile(7,milk);rect(0,0,192,54,orange)
      text('OPEN',96,30,41,160,navy);text('TUE   –   SUN',96,82,21,162,blue)
      text('FROM   11AM',96,115,27,159,navy)
      text('U N I O N   S Q.',96,161,15,154,blue);end()
   })
}
function sheet(k){
   if(typeof document==='undefined')return null
   const phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   return k.tex(1536,1536,g=>{
      openingDay(g,phase)
      const light='#fcf8ee',dark='#141719',oak='#a26431',sand='#dfd3c2',red='#c91413'
      const names=[
         ['ONE   UNION   SQUARE   WEST',dark,sand],['L I N C O L N',dark,light],['MAIN   ENTRANCE'],['1',dark,sand],
         ['STAPLES',red],['PRINT   &   DESIGN',red],['5  UNION  SQUARE  WEST',dark,sand],['SPINGLER  BUILDING',sand,'#564d41'],
         ['VANS',dark],['SKECHERS','#16436c'],['H S B C'],['15   UNION   SQUARE   WEST'],
         ['19   UNION   SQUARE   WEST'],['ROOKIE','#163872','#77a8e2'],['N°  19'],['U N I O N   S Q U A R E'],
         ['DYLAN’S   CANDY   BAR','#421f17','#fffef1'],['33',dark,sand],['D E C K E R    B U I L D I N G',dark,sand],['CANDY    •    CHOCOLATE','#13a2cf'],
         ['copy.print.ship.',red],['OPEN  24  HOURS',red],['OFFICE   TECHNOLOGY',red],['SUPPLIES',red],
         ['P R I N T   C E N T E R',red],['5   UNION   SQUARE   WEST',dark,sand],['Self Service',red],['RECEPTION',dark,sand],
         ['SKATE   •   APPAREL',dark],['RUNNING   •   TRAINING','#16436c'],['Welcome',dark],['ATM',red]
      ]
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
      for(let j=0;j<names.length;j+=8)phase(function westSigns(){
         for(let i=j;i<j+8;i++){
            const x=i%4*384,y=floor(i/4)*96,[str,b=dark,c=light]=names[i]
            rect(x,y,384,96,b)
            if(i===16){
               const ribbon=['#e9103b','#f58025','#f9ce19','#8ec743','#21b6d7','#7d3d93','#ef3192']
               for(let s=0;s<60;s++){
                  const wet=ribbon[s%7]
                  rect(x+s*6.4,y,6.6,18,wet);rect(x+s*6.4,y+78,6.6,18,wet)
               }
            }
            g.save();g.translate(x,y)
            const serif=[0,1,3,6,7,11,12,14,15,17,18,21,22,23,29,30,31].includes(i)
            g.fillStyle=c;g.textBaseline='middle';g.textAlign='center'
            g.font=(i===9?'italic ':'')+(serif?500:800)+' '+(str.length<8?83:str.length<12?61:45)+'px '+(serif?'Georgia':'Arial')
            g.fillText(str,i===10?152:192,51,i===10?216:353)
            if(i===10){
               g.fillStyle='#cb1123'
               g.beginPath();g.moveTo(253,48);g.lineTo(287,14);g.lineTo(287,82)
               g.moveTo(287,14);g.lineTo(355,14);g.lineTo(321,48)
               g.moveTo(287,82);g.lineTo(321,48);g.lineTo(355,82)
               g.moveTo(355,14);g.lineTo(389,48);g.lineTo(355,82);g.fill()
            }
            g.restore()
         }
      })
   },true)
}
// Leave the display windows physically open behind one transparent batch.
// The reflections use exactly the same game cameras as the upper stories.
// Incident light fades toward normal incidence, preserving parallax through
// both faces of the corner and specular reflections along the sidewalk.
function retailGlass(T,texture,ready,origins,fields){
   const m=new T.MeshBasicMaterial({color:0xd3dce1,transparent:true,depthWrite:false})
   m.name='Union Square • shopfront reflections'
   m.customProgramCacheKey=()=>'USW storefront reflection 1'
   m.userData.noShadow=true
   m.onBeforeCompile=g=>{
      Object.assign(g.uniforms,{streetEye:{value:origins},streetDir:{value:fields},streetTex:texture,streetReady:ready})
      const varying='varying vec3 shopPos,shopNorm; varying vec2 shopUv;\n'
      g.vertexShader=varying+g.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        shopPos=(modelMatrix*vec4(position,1.)).xyz;
        shopNorm=normalize(mat3(modelMatrix)*normal);
        shopUv=uv;
      `)
      g.fragmentShader=varying+`
         uniform sampler2D streetTex;
         uniform float streetReady;
         uniform vec4 streetEye[12];
         uniform vec2 streetDir[12];
      `+g.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec3 n=normalize(shopNorm),v=normalize(cameraPosition-shopPos);
         vec3 r=reflect(-v,n);
         float incidence=1.-abs(dot(v,n));
         float fr=incidence*incidence*incidence;
         bool east=abs(n.x)>abs(n.z);
         int key=east?(shopPos.z> -1642.?0:shopPos.z> -1667.?1:shopPos.z> -1698.?2:shopPos.z> -1760.?3:11):(n.z<0.?7:shopPos.z< -1650.?8:6);
         vec2 f=streetDir[key],side=vec2(-f.y,f.x);
         vec3 delta=shopPos-streetEye[key].xyz;
         float d=streetEye[key].w,forward=dot(f,r.xz);
         delta+=r*max(1.,d-dot(delta.xz,f))/max(.09,forward);
         vec2 q=.5+vec2(dot(delta.xz,side)*.52734375,delta.y)*(.6174486/d);
         vec2 fade=smoothstep(vec2(.012),vec2(.14),min(q,1.-q));
         vec2 corner=vec2(float(key%3),3.-float(key/3));
         vec2 uv=(corner+clamp(q,vec2(.013),vec2(.987)))/vec2(3.,4.);
         vec3 radiance=texture2D(streetTex,uv).rgb;
         vec3 sky=mix(vec3(.081,.092,.097),vec3(.479,.602,.719),smoothstep(.0,.43,r.y));
         float fill=fade.x*fade.y*streetReady*smoothstep(.07,.32,forward);
         vec2 edge=min(shopUv,1.-shopUv);
         float soot=1.-smoothstep(.0,.061,min(edge.x,edge.y));
         diffuseColor.rgb=mix(sky,radiance,fill)*vec3(.89,.953,1.)+.016;
         diffuseColor.a=.239+.487*fr+.096*soot;
      `)
   }
   return m
}
// Reproject nearby buildings, trees and skyline from the game itself.
// Each pane perturbs the ideal ray slightly. The probe only fills the
// visible sector of that ray; elsewhere the analytical sky stays active.
function shader(k){
   const shared=k.shared
   if(materials.has(shared))return materials.get(shared)
   const {T}=k,labels=sheet(k)
   const m=new T.MeshStandardMaterial({roughness:.758,metalness:.053})
   const texture={value:null},ready={value:0}
   let live=true
   if(labels){m.unionLabels=labels;labels.name='Union Square • stone carving and retail';labels.anisotropy=4}
   if(typeof Image==='function'&&!window.unionBake){
      const img=new Image()
      img.src='data/union-reflections.webp'
      img.decode().then(()=>{
         if(!live||img.width!==1152||img.height!==808)return
         const t=new T.Texture(img)
         t.name='Union Square • sky, park and adjacent elevations'
         t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;t.needsUpdate=true
         texture.value=t;m.unionPanoramas=t;ready.value=1
      }).catch(()=>{})
   }
   if(k.isStaging?.())k.onStageCancel?.(()=>{
      if(materials.get(shared)!==m)return
      live=false;materials.delete(shared);labels?.dispose();texture.value?.dispose();m.retailPane?.dispose();m.dispose()
   })
   const origins=probes.map(([x,z,y,a,d])=>new T.Vector4(x,y,z,d))
   const fields=probes.map(([x,z,y,a])=>new T.Vector2(sin(a),-cos(a)))
   m.retailPane=retailGlass(T,texture,ready,origins,fields)
   m.name='Union Square • reflected park, ashlar and iron'
   m.customProgramCacheKey=()=>'Union elevations 2'
   m.onBeforeCompile=g=>{
      Object.assign(g.uniforms,{
         usD:{value:origins},usR:{value:fields},usTex:texture,usReady:ready,usNames:{value:labels}
      })
      const vary=`
         varying vec3 usP, usN;
         varying vec2 usT, usUV;
         varying float usSeed;
      `
      g.vertexShader=vary+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 westM=modelMatrix*instanceMatrix;
         mat3 westR=mat3(westM);
         vec3 westL=max(vec3(.0000001),vec3(dot(westR[0],westR[0]),dot(westR[1],westR[1]),dot(westR[2],westR[2])));
         usP=(westM*vec4(position,1.)).xyz;
         usN=normalize(westR*(normal/westL));
         usT=kwItem;usUV=uv;
         usSeed=fract(dot(westM[3].xyz,vec3(.7163,.5571,.173)));
      `)
      g.fragmentShader=vary+`
         uniform sampler2D usTex,usNames;
         uniform float usReady;
         uniform vec4 usD[12];
         uniform vec2 usR[12];
         float westHash(vec2 p){
            vec3 q=fract(p.xyx*vec3(.1533,.1771,.1433));
            q+=dot(q,q.zyx+28.451);
            return fract((q.x+q.z)*q.y);
         }
         float westNoise(vec2 p){
            vec2 s=floor(p),t=fract(p);t=t*t*(3.-2.*t);
            return mix(mix(westHash(s),westHash(s+vec2(1.,.0)),t.x),
                       mix(westHash(s+vec2(.0,1.)),westHash(s+1.),t.x),t.y);
         }
         vec3 westStreet(vec3 p,vec3 r,float i){
            int id=clamp(int(i+.1),0,11);
            vec2 f=usR[id],h=vec2(-f.y,f.x);
            vec3 o=usD[id].xyz;
            float d=usD[id].w,front=dot(r.xz,f);
            vec3 q=p-o;
            q+=r*(max(1.,d-dot(q.xz,f))/max(.103,front));
            vec2 uv=vec2(.5)+vec2(dot(q.xz,h)*.52734375,q.y)*(.6174486/d);
            vec2 fade=smoothstep(vec2(.01),vec2(.175),min(uv,1.-uv));
            vec2 tile=vec2(float(id%3),3.-float(id/3));
            vec2 atlas=(tile+clamp(uv,vec2(.014),vec2(.986)))/vec2(3.,4.);
            vec3 b=texture2D(usTex,atlas).rgb;
            vec3 cloud=mix(vec3(.56,.676,.768),vec3(.153,.296,.502),smoothstep(.0,.81,r.y));
            vec3 sky=mix(vec3(.08,.081,.09),cloud,smoothstep(.034,.53,r.y));
            float gate=usReady*fade.x*fade.y*smoothstep(.14,.32,front);
            return mix(sky,b,gate);
         }
      `+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec3 usLight=vec3(.0);{
            vec3 c=diffuseColor.rgb,n=normalize(usN),an=abs(n);
            vec3 v=normalize(cameraPosition-usP),r=reflect(-v,n);
            vec2 side=normalize(vec2(n.z,-n.x)+vec2(.00001));
            vec2 p=an.y>.81?usP.xz:vec2(dot(usP.xz,side),usP.y);
            float seed=usSeed, t=floor(usT.x+.5),j=floor(usT.y+.5);
            float f=pow(max(.0,1.-abs(dot(n,v))),3.);
            float pixel=max(length(fwidth(p)),.0001);
            float detail=1.-smoothstep(.012,.123,pixel);
            float coarse=1.-smoothstep(.08,.39,pixel);
            float grain=(westHash(floor(p*226.))-.5)*detail;
            if(t==2.||t==9.||t==10.){
               vec2 pane=abs(usUV-.5)*2.;
               float cell=westHash(floor(p/vec2(1.45,3.85)));
               float seam=smoothstep(.89,1.,max(pane.x,pane.y));
               float edge=(dot(usUV,vec2(1.,.71))-.856);
               vec3 ray=r+vec3(side.x*.012,.013,side.y*.012)*(seed-.5);
               ray.xz+=side*edge*.006;
               ray.y+=.005*sin(p.y*3.+p.x*1.64);
               vec3 view=westStreet(usP,ray,j);
               vec2 q=p+(vec2(dot(-v.xz,side),-v.y)/max(.173,abs(dot(v,n))))*(t==10.?2.57:1.879);
               vec2 panel=fract(q/vec2(2.9,3.84));
               float blinds=step(.593,seed)*step(1.06-seed*.37,usUV.y);
               float slat=1.-smoothstep(.08,.183,abs(fract(p.y*16.6)-.5));
               float deep=(.51+.49*smoothstep(.05,.18,min(panel.x,1.-panel.x)))*(.74+.26*cell);
               float strip=smoothstep(.766,.791,panel.y)*(1.-smoothstep(.82,.856,panel.y))*step(.11,panel.x)*step(panel.x,.89);
               vec3 lamp=vec3(.93,.681,.445)*strip*step(.493,seed)*coarse;
               c=c*deep+lamp*.275;
               if(t==10.){
                  vec2 shelf=fract(q/vec2(.453,.465));
                  float product=step(.17,shelf.x)*step(.176,shelf.y)*step(shelf.y,.787);
                  float tint=westHash(floor(q/vec2(.453,.465)));
                  vec3 box=mix(vec3(.06,.087,.12),vec3(.36,.221,.115),tint);
                  float rear=1.-smoothstep(.44,.655,usUV.y);
                  c+=box*product*.67*rear+vec3(.143,.126,.104)*rear*step(.914,shelf.y);
                  usLight+=lamp*.3;
               }else if(t==9.){
                  float curtain=step(.563,seed)*smoothstep(.61,.67,usUV.x);
                  c+=vec3(.231,.231,.192)*curtain*(.71+.22*sin(usUV.x*51.));
                  c+=vec3(.087,.112,.128)*(.5+cell*.5);
               }else c+=vec3(.162,.158,.113)*blinds*(.64+.27*slat*detail);
               c+=view*mix(vec3(.44,.515,.553),vec3(.856,.888,.969),f)*(t==9.?1.13:.856);
               c*=1.-.301*seam*coarse;
               usLight+=view*(.081+.105*f)+lamp*.11;
            }else if(t==1.){
               c*=.869+.071*grain+.184*seed;
               usLight+=vec3(.061,.065,.071)*(.234+.529*f+.251*seed);
            }else if(t==3.){
               usLight+=c*1.23;
            }else if(t==4.){
               vec2 at=vec2(mod(j,4.)*384.,floor(j*.25)*96.);
               at+=vec2(4.)+vec2(usUV.x,1.-usUV.y)*vec2(376.,88.);
               vec3 s=texture2D(usNames,vec2(at.x/1536.,1.-at.y/1536.)).rgb;
               c=s;usLight+=s*.227;
            }else if(t==17.){
               vec2 at=vec2(192.*j,1056.)+vec2(4.)+vec2(usUV.x,1.-usUV.y)*184.;
               vec3 printColor=texture2D(usNames,vec2(at.x/1536.,1.-at.y/1536.)).rgb;
               c=printColor*(1.+.037*grain);
               usLight+=printColor*.345;
            }else if(t==20.){
               // A twisted ribbon in each face of the glazed sugar.
               // Keep the pigment in a narrow band at grazing angles.
               vec2 q=usUV-.5;
               float a=atan(q.y,q.x+.0001), dist=length(q);
               float wave=sin(5.*a+56.*dist+j*.79);
               float bands=smoothstep(-.4,.22,wave)*coarse;
               float bloom=1.-smoothstep(.012,.063,abs(dist-.404));
               c=mix(c,vec3(.96,.83,.59),bands*.88);
               c*=.846+.117*cos(5.*a+56.*dist+j*.79);
               c+=vec3(.071,.048,.032)*bloom;
               usLight+=c*.394+vec3(.067)*f;
            }else if(t==18.||t==19.){
               float weave=detail*(.117*grain+.063*(westNoise(p*24.)-.5));
               if(t==18.)weave+=.061*coarse*sin(34.*p.x+p.y*3.29);
               c*=.972+weave+.049*seed;
               usLight+=c*(t==19.?.289:.163);
            }else if(t==5.||t==6.||t==12.||t==14.){
               bool brick=t==6.||t==14.;
               vec2 u=brick?vec2(.238,.0824):t==12.?vec2(1.149,.531):vec2(.859,.414);
               vec2 b=p+vec2(u.x*.5*mod(floor(p.y/u.y),2.),.0);
               vec2 edge=(.5-abs(fract(b/u)-.5))*u;
               float joint=1.-smoothstep(.0001,max(.0061,pixel*.671),min(edge.x,edge.y));
               float tint=westHash(floor(b/u))-.5;
               float wear=westNoise(p*vec2(2.31,.588))-.5;
               float layer=westNoise(p*vec2(.414,.453))-.5;
               float grit=t==5.?westNoise(p*24.931)-.5:.0;
               c*=1.+.119*layer+.114*wear*coarse+.067*grain+.092*(seed-.5);
               c*=1.+((brick?.349:.189)*tint+.134*grit)*(brick?detail:coarse);
               c+=vec3(brick?.08:-.098)*joint*(brick?detail:coarse);
               if(t==5.)c*=1.+(.105*grain+.186*grit)*detail;
            }else if(t==7.||t==13.){
               vec2 q=fract(p*vec2(3.691,3.113))-.5;
               float r=length(q),a=atan(q.y,q.x);
               float leaf=sin(a*8.)*sin(r*9.);
               float carve=smoothstep(-.98,.69,leaf)+.41*sin(r*44.);
               float band=sin((abs(fract(p.x*4.33)-.5)*2.+p.y*4.46)*6.283);
               c*=.94+((t==7.?carve-.41:band)*.261+.084*grain)*coarse;
            }else if(t==8.){
               float v=sin(p.x*1.19+p.y*.92+westNoise(p*1.874)*3.614);
               c*=.916+.069*grain+.08*westNoise(p)+.067*smoothstep(.835,.94,v);
            }else if(t==11.){
               c*=.87+.33*detail*sin(189.*p.y);
            }else if(t==15.||t==16.){
               float m=t==15.?.144:.693;
               vec2 uv=p/m;
               float shade=westNoise(uv*vec2(1.47,.079));
               c*=.92+(.12*shade+.093*grain)*detail;
               c*=1.-.19*coarse*(1.-smoothstep(.0,.035,abs(fract(uv.x)-.5)));
            }
            diffuseColor.rgb=max(vec3(.002),c);
         }
      `).replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         if(usT.x==2.||usT.x==9.||usT.x==10.)roughnessFactor=.285;
         else if(usT.x==1.||usT.x==8.)roughnessFactor=.457;
      `).replace('#include <emissivemap_fragment>',`
         #include <emissivemap_fragment>
         totalEmissiveRadiance+=usLight;
      `)
   }
   materials.set(shared,m)
   return m
}
// Shallow relief is separate geometry. Each arch retains a true open
// intrados and a semicircular sash. Only the carving inside a rosette
// or the long runs of mortar are evaluated in the material.
function shape(form,T,hd){
   if(form==='screen')return new T.PlaneGeometry(1,1)
   if(form==='drum')return new T.CylinderGeometry(.5,.5,1,hd?32:20)
   if(form==='trainer'||form==='board'){
      const board=form==='board'
      let s
      if(board){
         s=new T.Shape()
         s.absarc(0,.347,.15,0,PI)
         s.absarc(0,-.347,.15,PI,tau)
         s.closePath()
      }else{
         s=new T.Shape([[-.49,.024],[-.41,.12],[-.447,.407],[-.281,.351],
            [-.147,.354],[-.037,.441],[.131,.263],[.436,.167],[.489,.073],[.482,.019],[.353,-.019],[-.391,-.027]]
            .map(([x,y])=>new T.Vector2(x,y)))
      }
      const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:4})
      g.translate(0,0,-.5)
      return g
   }
   if(form==='gusset'){
      const shape=new T.Shape([[-.5,-.5],[-.5,.5],[.5,.006],[.5,-.5]].map(q=>new T.Vector2(...q)))
      const g=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false})
      g.translate(0,0,-.5);g.rotateY(-H)
      return g
   }
   if(form==='jersey'){
      const outline=[
         [-.158,.478],[-.327,.433],[-.506,.187],[-.363,.058],[-.303,.121],
         [-.307,-.476],[.309,-.476],[.304,.121],[.361,.057],[.504,.187],
         [.323,.434],[.15,.478],[.093,.402],[0,.385],[-.079,.401]
      ]
      const s=new T.Shape(outline.map(q=>new T.Vector2(...q)))
      const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
      g.translate(0,0,-.5)
      const p=g.attributes.position,t=g.attributes.uv
      for(let j=0;j<p.count;j++)t.setXY(j,p.getX(j)+.5,p.getY(j)+.5)
      return g
   }
   if(form==='cap')return new T.SphereGeometry(.5,hd?10:7,hd?4:3,0,tau,0,H)
   const arch=form==='arch'||form==='arc'||form==='rose'||form==='lunette'
   if(arch){
      const circle=form==='rose',fan=form==='lunette',segments=(hd?15:10)*(circle?2:1)
      const v=[],uv=[],ix=[]
      const point=(i,r,z)=>{
         const angle=PI*i*(circle?2:1)/segments,x=r*cos(angle),y=r*sin(angle)
         v.push(x,circle?y:y*2,z);uv.push(.5+x,circle?.5+y:y*2)
         return v.length/3-1
      }
      if(fan){
         const center=point(0,0,0)
         for(let i=0;i<=segments;i++){
            const j=point(i,.5,0)
            if(i>0)ix.push(center,j-1,j)
         }
      }else{
         const thin=form==='arc',lo=thin?.478:.431
         // Viewed along +z, each strip runs radially from inside out.
         for(let [u,w,y,z] of [[lo,lo,-.5,.318],[lo,.5,.318,.5],[.5,.5,.5,-.5]]){
            for(let i=0;i<=segments;i++){
               const a=point(i,u,y),b=point(i,w,z)
               if(i>0)ix.push(a-2,b-2,a,b-2,b,a)
            }
         }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(v,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(ix);g.computeVertexNormals()
      return g
   }
   if(form==='pediment'){
      const s=new T.Shape([[-.5,-.5],[.5,-.5],[0,.5]].map(a=>new T.Vector2(...a)))
      const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
      g.translate(0,0,-.5);return g
   }
   return null
}
function layer(k,id,name,low=false){
   const a=window.CityKoreaWay.fixtures(k,{id,name,geometry:shape},shader(k))
   const {item:I,box:B}=a
   a.phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   a.low=low;a.fine=!k.eco&&!low
   a.pane=(x,y,z,w,h)=>{
      const sheet=new k.T.PlaneGeometry(w,h)
      sheet.translate(x,y,z)
      k.add(sheet,shader(k).retailPane)
      sheet.dispose()
   }
   a.face=(x,y,z,w,h,c,t=plain,j=-1,ry=0,rx=0,rz=0)=>I('screen',x,y,z,w,h,1,c,t,j,ry,rx,rz)
   a.sign=(j,x,y,z,w,h,ry=0)=>a.face(x,y,z,w,h,white,sign,j,ry)
   a.beam=(x,y,z,X,Y,Z,w,d,c,t=metal)=>{
      const dx=X-x,dy=Y-y,dz=Z-z,f=hypot(dx,dz)
      B((x+X)*.5,(y+Y)*.5,(z+Z)*.5,hypot(f,dy),w,d,c,t,atan2(-dz,dx),0,atan2(dy,f))
   }
   return a
}
function stringcourse(p,w,y,h,d,c,t=quarry,z=0){
   p.box(0,y,z,w+.157*d,h,d,c,t)
}
function bracket(p,w,y,count,d,c,trim=stone){
   const {box:B,low}=p
   B(0,y+.142,d*.244,w+.2,.219,d*1.327,c,quarry)
   B(0,y+.326,d*.254,w+.357,.194,d*1.459,trim,quarry)
   if(low)return
   const pitch=w/count
   for(let i=0;i<count;i++){
      let x=pitch*(i+.5)-w/2
      B(x,y-.198,d*.244,pitch*.341,.485,d*.99,c,floral)
      B(x,y-.412,d*.129,pitch*.358,.126,d*.754,trim,quarry)
      B(x,y-.201,d*.471,pitch*.259,.466,d*.421,c,plain,0,.436)
   }
}
function capitals(p,x,y,z,w,h,c,edge=stone){
   const {box:B,low}=p
   B(x,y,z,w,h,.249,c,floral)
   if(!low){
      B(x,y+h*.5,z+.018,w+.032,.097,.275,c,quarry)
      B(x,y-h*.5,z+.006,w*.88,.096,.251,edge,quarry)
   }
}
function sash(p,id,x,y,w,h,arch=0,bars=0,c=jet,t=glass,z=-.071){
   const {face:F,box:B,item:I,low,fine}=p
   const g=h-arch
   F(x,y+g*.5,z,w,g,blue,t,id)
   if(arch)I('lunette',x,y+g,z,w,arch,1,bay,t,id)
   if(low){
      if(w>1.93)B(x,y+h*.5,z+.021,.114,h,.099,c,metal)
      return
   }
   const middle=y+(arch?g-.027:h*.538)
   for(let s of S)B(x+s*(w*.5-.026),y+g*.5,z+.029,.078,g,.108,c,metal)
   B(x,middle,z+.045,w,.098,.107,c,metal)
   B(x,y-.019,z+.106,w+.117,.127,.298,stone,quarry)
   for(let j=0;j<bars;j++)B(x+w*((j+1)/(bars+1)-.5),y+h*.497,z+.051,.083,h*.995,.075,c,metal)
   if(arch){
      I('arc',x,y+g,z+.048,w*1.022,arch*1.022,.132,c,metal)
      if(fine&&w>1.873)for(let s of S){
         const a=PI*.25*s
         p.beam(x,y+g,z+.065,x+w*.498*sin(a),y+g+arch*cos(a),z+.065,.043,.066,c)
      }
   }
}
function reveal(p,x,y,w,g,c,trim=bone){
   const {box:B,item:I,low}=p
   const r=w*.5
   I('arch',x,y,.018,w*1.143,r*1.143,.332,c,quarry)
   if(low)return
   I('arc',x,y,.078,w*1.174,r*1.174,.291,trim,floral)
   for(let s of S){
      B(x+s*w*.536,y-g*.5,.026,w*.077,g,.264,c,quarry)
      if(p.fine)B(x+s*w*.494,y-g*.5+.006,.013,.046,g-.036,.249,trim,quarry)
   }
}
function ac(p,x,y,z,w=.764){
   const {box:B,face:F}=p
   B(x,y,z,w,.363,.388,0xa69c89,metal)
   F(x,y,z+.202,w*.871,.264,grate,louver)
   if(!p.fine)return
   B(x,y-.188,z+.068,w+.113,.041,.364,iron,metal)
   for(let s of S)p.beam(x+s*w*.367,y-.221,z+.179,x+s*w*.367,y-.38,z-.142,.028,.044,iron,metal)
}
function shop(p,id,x,w,y,h,door=false,c=iron,z=0){
   const {box:B,pill:P,face:F,low,fine}=p
   const n=max(1,round(w/1.905)),d=w/n
   for(let i=0;i<n;i++){
      const u=x-w*.5+(i+.5)*d
      F(u,y+h*.5,z-.061,d-.021,h,bay,retail,id)
      if(door&&abs(u-x)<1.5){
         B(u,y+2.56,z+.034,d,.106,.114,c,metal)
         B(u,y+.177,z+.066,d,.297,.147,c,metal)
         if(!low){
            B(u,y+1.251,z+.021,.08,2.43,.135,c,metal)
            for(let s of S)P(u+s*.115,y+1.224,z+.151,.034,.841,.034,gilt,metal)
         }
      }else{
         B(u,y+.283,z+.037,d-.015,.57,.222,c,metal)
         if(fine){
            B(u,y+.581,z+.048,d-.036,.062,.226,tin,metal)
            B(u,y+h-.311,z+.046,d-.314,.042,.113,0xffeee1,lamp)
         }
      }
   }
   for(let i=0;i<=n;i++){
      const u=x-w*.5+i*d
      B(u,y+h*.5,z-.004,i===0||i===n?.144:.067,h,.151,c,metal)
   }
   B(x,y+h-.094,z+.017,w,.198,.183,c,metal)
   B(x,y+h-.717,z+.037,w,.071,.119,c,metal)
}
function plant(p,x,y,z,w,d,h){
   const {box:B,low}=p
   B(x,y+h*.5,z,w,h,d,grate,bond)
   B(x,y+h,z,w+.143,.224,d+.234,steel,metal)
   if(low)return
   const n=max(1,floor(w*.481))
   for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5)
      B(u,y+h*.441,z+d*.5+.016,w*.671/n,h*.51,.134,graphite,louver)
      B(u,y+h+.377,z,.817,.541,.783,steel,metal)
      B(u,y+h+.68,z,.924,.118,.873,tin,metal)
   }
}
// Street door assemblies sit above the inward-sloping sill. Model the
// return, jambs, pull hardware and glass separately so an oblique view
// looks through to the display rather than into an opaque window card.
function popWindow(p,east,i,x,w){
   const {G,box:B,pill:P,face:F,pane,sign:label,fine,low}=p
   const door=east?i===1:i===4,outer=w*.5,n=east?2:3
   const broad=east?i===0:i===6
   const top=door?32:broad?34:east?35:[0,0,43,35,32,42,34][i]
   G(x,0,0,0,()=>{
      const bay=w-.156
      B(0,4.001,-.068,w,.972,.173,team,metal)
      B(0,3.492,.033,bay,.075,.23,indigo,metal)
      B(0,4.491,.047,w+.053,.131,.237,jet,metal)
      B(0,4.285,.073,w-.257,.034,.069,0xffdfb8,lamp)
      label(top,0,3.951,.031,w-.078,.881)
      if(low)return
      const W=door?(east?1.954:2.297):0
      const step=bay/n,height=3.263
      for(const s of S){
         B(s*(outer-.053),2.171,-.04,.119,4.63,.259,jet,metal)
         B(s*(outer-.149),1.921,.014,.047,3.108,.083,steel,metal)
         if(fine){
            B(s*(outer-.172),.321,.026,.097,.259,.098,steel,metal)
            B(s*(outer-.197),1.866,-.101,.02,3.096,.025,pearl,metal)
         }
      }
      if(door){
         // Sliding doors lead into a short glazed vestibule, with a
         // ribbed mat and poster blocks flanking the deeper opening.
         const brace=(bay-W)*.5
         B(0,.041,-.399,bay,.147,1.123,steel,metal)
         B(0,.124,-.557,W*.987,.014,.795,iron,louver)
         B(0,2.705,-.184,bay,.276,.372,jet,metal)
         B(0,2.593,.058,W*.901,.051,.048,pale,lamp)
         label(east?38:36,0,3.123,-.081,bay-.071,.581)
         B(0,3.131,-.175,bay,.695,.163,team)
         for(const s of S){
            const X=s*(W+brace)*.5
            B(X,.328,.044,brace,.596,.107,jet,metal)
            B(X,1.797,-.116,brace,2.268,.079,team)
            F(X,1.591,-.061,brace*.892,brace*1.011,white,print,s<0?4:5)
            B(s*(W*.5+.018),1.282,-.132,.104,2.57,.312,steel,metal)
            B(s*(W*.5+.022),1.259,.036,.068,2.41,.047,jet,metal)
            const h=W*.247
            G(s*h,0,-.286,0,()=>{
               B(0,.274,0,W*.486,.247,.125,steel,metal)
               B(0,2.452,.012,W*.484,.133,.11,jet,metal)
               B(0,.977,.044,W*.484,.093,.054,team)
               for(const q of S)B(q*(h-.023),1.362,0,.038,2.351,.088,jet,metal)
               pane(0,1.39,.001,W*.481,2.165)
               B(0,1.238,.146,W*.431,.048,.039,tin,metal)
               P(-s*h*.573,1.322,.175,.041,.557,.041,white,metal)
               for(const Y of [1.143,1.511]){
                  B(-s*h*.573,Y,.118,.041,.033,.104,tin,metal)
                  B(s*(h-.033),Y,.073,.033,.041,.051,tin,metal)
               }
               if(s<0)F(.051,1.773,.028,.289,.313,white,print,7)
            })
         }
         return
      }
      B(0,.051,.022,bay,.273,.182,jet,metal)
      B(0,.178,.066,bay,.042,.177,tin,metal)
      for(let j=0;j<n;j++){
         const a=(j-.5*(n-1))*step
         pane(a,1.822,-.071,step-.041,height)
         B(a,.491,-.088,step-.041,.566,.031,indigo)
         label(j%2?43:37,a,.481,-.065,step-.066,.438)
         B(a,.836,-.042,step-.078,.027,.031,orange,metal)
         if(fine)for(let k=0;k<5;k++)B(a+(k-2)*.104,.934,-.052,.043,.039,.019,j%2?orange:pale,metal)
      }
      for(let j=1;j<n;j++){
         const a=(j-.5*n)*step
         B(a,1.783,-.053,.064,3.35,.111,graphite,metal)
         B(a,1.769,.009,.016,3.203,.018,tin,metal)
      }
      B(0,3.365,-.363,w-.144,.029,.066,0xf2d7ab,lamp)
   })
}
function baseApron(p){
   const {k,G,box:B}=p
   const [,x,z,a]=plots[0],c=cos(a),s=sin(a)
   // The two surveyed sidewalks leave a strip where the building meets
   // the curb ramps. Follow the falling 14th Street grades at each flag.
   const H=(u,v)=>k.height(x+u*c+v*s,z-u*s+v*c)-14.25
   function row(u,v,len,depth,n,cross=false){
      const span=len/n
      for(let j=0;j<n;j++){
         const lo=-len+span*j,hi=lo+span
         const Y=t=>cross?H(.447,-t+v):H(t+u,.917)
         const d=Y(hi)-Y(lo),theta=atan2(d,span)
         const w=hypot(d,span),rise=Y(lo)+d*.5
         const face=j%3?0x948d83:0xa6a399
         B((lo+hi)*.5,rise-.129,depth*.5,w-.007,.307,depth-.009,face,tile,0,0,theta)
         B((lo+hi)*.5,rise-.055,depth,w-.018,.133,.023,stone,quarry,0,0,theta)
      }
   }
   row(0,0,35.783,1.865,26)
   G(0,0,-14.691,Math.PI*.5,()=>row(0,-14.691,14.691,1.219,12,true))
   B(.606,-.126,.918,1.189,.301,1.797,0xa39d91,tile)
}
function fanStore(p){
   const {G,box:B,item:I,pill:P,ball,face:F,phase,sign:label,rod,low,fine}=p
   const colors=[team,0xf5ede1,orange,indigo,0xb0bac2]
   const plank=0x987852,black=0x18202b,blue=0x224792,edges=0x787979
   // Track heads and pools of warm light break up the dark shell.
   phase(function clubhouseShell(){
      B(-12.861,.001,-5.453,25.698,.159,10.775,plank,board)
      B(-12.858,4.333,-5.442,25.692,.281,10.826,0x292d33,shopFit)
      B(-12.899,1.991,-10.831,25.728,4.873,.194,0x3c4958,shopFit)
      B(-25.729,1.941,-5.358,.161,4.635,10.774,blue,shopFit)
      for(let x of [-20.437,-15.336,-10.216,-5.084]){
         B(x,2.138,-6.821,.421,4.183,.445,0x737781,shopFit)
         B(x,.694,-6.821,.468,1.198,.496,indigo,shopFit)
         B(x,1.359,-6.821,.461,.056,.497,orange,shopFit)
         B(x,4.11,-5.456,.289,.367,10.82,steel,shopFit)
      }
      for(let i=0;i<4;i++){
         const z=-1.327-2.427*i
         B(-12.859,3.901,z,25.661,.059,.061,steel,metal)
         for(let j=0;j<8;j++){
            const x=-1.322-3.146*j,q=j%3
            B(x,3.898,z-.051,1.559,.069,.189,black,metal)
            B(x,3.825,z-.045,1.396,.061,.136,q?0xffdfa1:0xddf4ff,lamp)
            if(fine&&j%2)P(x+.926,3.773,z-.081,.137,.224,.137,tin,metal,0,.411)
         }
      }
      // One long screen and a row of smaller shops beyond the rails.
      B(-12.905,2.315,-10.541,6.162,2.914,.328,black,shopFit)
      label(40,-12.904,2.458,-10.341,5.993,1.862)
      label(42,-12.902,1.282,-10.343,5.822,.443)
      B(-12.892,.663,-7.397,4.189,1.123,.851,0x215b37,shopFit)
      B(-12.895,1.264,-7.402,4.267,.135,.924,plank,board)
      label(39,-12.869,.724,-6.947,3.466,.904)
      for(let i=0;i<2;i++){
         const x=i?-11.572:-14.162
         P(x,1.487,-7.589,.078,.452,.088,steel,metal)
         B(x,1.716,-7.578,.598,.348,.11,black,metal)
         label(38,x,1.718,-7.517,.514,.253)
      }
      label(32,-13.063,3.264,-4.012,4.557,.887)
      B(-13.051,3.267,-4.087,4.662,.995,.121,indigo,shopFit)
      for(let q of S)B(-13.063+q*1.982,3.874,-4.072,.018,.683,.018,tin,metal)
      // Textured blue carpet runner just inside the main entrances.
      B(-12.812,.099,-3.186,2.309,.016,4.628,0x22408a,cloth)
      B(-2.052,.099,-5.489,2.108,.016,1.942,0x284892,cloth)
   })
   function cap(x,y,z,t,j){
      const fill=colors[(t+5)%5]
      I('cap',x,y+.017,z,.211,.271,.224,fill,cloth)
      B(x,y+.026,z+.127,.151,.02,.122,j%2?orange:indigo,cloth,0,.117)
      if(!fine)return
      B(x,y+.157,z,.027,.019,.023,orange,shopFit)
      F(x,y+.083,z+.107,.071,.064,white,print,j%2?6:5)
   }
   function kit(x,z,a,id,y=.092){
      G(x,y,z,a,()=>{
         // A central steel stand with two rails. The hero jersey is a
         // folded-edge extrusion. Hangers alternate behind it.
         B(0,.124,0,.619,.177,.512,indigo,metal)
         P(0,.899,0,.057,1.61,.057,pearl,metal)
         B(0,1.741,-.006,.039,.037,.743,pearl,metal)
         for(let j=0;j<(fine?6:4);j++){
            const u=j%2?.011:-.018,v=.204-j*.098,Y=1.227-j*.013
            const tint=colors[(id+j)%4]
            if(j===0||j===5)I('jersey',u,Y,v,.681,.871,.025,white,print,j?id%3:id%4)
            else{
               B(u,Y,v,.394,.789,.064,tint,cloth,0,-.034)
               if(fine)for(const s of S)B(u+.22*s,Y+.226,v,.109,.217,.068,tint,cloth,0,0,s*.337)
            }
            B(u,1.668,v,.018,.142+j*.011,.015,pearl,metal)
            if(j===0)for(const s of S)rod(u,1.661,v,u+.19*s,1.531,v,.014,plank,board)
         }
      })
   }
   function stack(x,y,z,j){
      const n=2+(j%4)
      for(let i=0;i<n;i++)B(x+.014*sin(j*5+i),y+.029+.052*i,z+.013*cos(i*3),.304,.056,.283,
          colors[(i+j)%5],cloth,sin(i)*.077)
   }
   function merch(x,z,a,id){
      G(x,0,z,a,()=>{
         B(0,.239,0,2.719,.294,.807,black,shopFit)
         B(0,.533,0,2.548,.536,.738,id%2?indigo:blue,shopFit)
         B(0,.849,0,2.762,.111,.867,plank,board)
         label(id%2?42:37,0,.569,.382,2.383,.373)
         for(let j=0;j<6;j++){
            const x=(j-2.5)*.418
            if(j===0||j===2||j===5)stack(x,.908,-.189,id+j)
            if(j%2||fine)cap(x,.907,.166,j+id,j)
         }
         kit(-.617,-.303,0,id,.919)
         kit(.447,-.31,0,id+1,.916)
         B(1.131,1.528,.069,.044,1.239,.044,steel,metal)
         B(1.132,2.091,.067,.403,.44,.061,black,metal)
         F(1.131,2.089,.113,.377,.404,white,print,4+id%3)
      })
   }
   function cabinet(x,z,a,w,n,id){
      G(x,0,z,a,()=>{
         B(0,1.653,0,w,3.157,.131,black,shopFit)
         for(const s of S)B(s*(w*.5-.047),1.58,.219,.076,3.075,.492,tin,metal)
         label(id?35:37,0,2.949,.072,w-.177,.476)
         for(let i=0;i<4;i++){
            const y=.293+i*.599
            B(0,y,.217,w-.174,.062,.479,plank,board)
            B(0,y+.042,.201,w-.253,.017,.102,pale,lamp)
            for(let j=0;j<n;j++){
               const X=(j+.5-n*.5)*(w-.173)/n
               if(i===2&&fine)cap(X,y+.05,.293,j+id,j+1)
               else B(X,y+.14,.278,(w-.25)/n-.05,.205+(j%3)*.054,.282,colors[(j*3+id+i)%5],cloth)
            }
         }
      })
   }
   phase(function teamWall(){
      for(let j=0;j<4;j++)cabinet(-1.462-j*2.513,-10.431,0,2.324,5,j%2)
      cabinet(-19.754,-10.483,0,5.185,11,1)
      for(let i=0;i<4;i++)cabinet(-25.416,-1.451-2.407*i,H,2.309,5,i%2)
   })
   phase(function baseballDisplays(){
      merch(-2.377,-1.317,0,1);merch(-7.625,-1.157,0,0)
      merch(-17.856,-1.154,0,2);merch(-22.951,-1.198,0,3)
   })
   phase(function clubhouseRacks(){
      merch(-1.154,-8.924,H,1)
      for(let i=0;i<3;i++)kit(-.788,-3.512+.665*i,H,2+i)
      for(let i=0;i<4;i++){
         kit(-4.54,-7.031+i*.798,H,3+i)
         kit(-21.56+i*.881,-4.913,0,i)
      }
      if(fine)for(let i=0;i<5;i++)kit(-9.395+i*.917,-5.571,0,i+1)
   })
}
// 1 West. Four and seven structural bays, each carrying its own two
// arcade tiers. The last bay facing the park is the office entrance.
function lincoln(p){
   const {G,box:B,pill:P,ball,item:I,phase,low,fine}=p
   phase(function lincolnCore(){
      if(low)B(-17.967,16.978,-6.933,35.671,37.323,13.557,limestone,ashlar)
      else{
         B(-17.967,19.94425,-6.933,35.671,31.3905,13.557,limestone,ashlar)
         B(-17.958,1.167,-12.304,35.627,6.259,2.792,limestone,ashlar)
         B(-30.684,1.142,-5.529,10.221,6.304,10.751,limestone,ashlar)
      }
      B(-11.912,17.115,-14.192,23.372,36.917,1.061,limestone,bond)
      B(-12.01,17.14,-13.715,23.126,36.712,.919,limestone,bond)
      B(-12.418,17.221,-15.268,21.853,36.611,1.142,limestone,bond)
      B(-18.247,35.723,-7.741,34.59,.51,14.466,grate)
      plant(p,-21.119,35.925,-10.177,8.481,5.362,2.476)
      if(!low){
         for(let i=0;i<6;i++){
            B(-3.078-i*1.861,36.421,-11.462,1.578,1.063,1.017,steel,louver)
            P(-3.089-i*1.861,37.041,-11.462,.765,.162,.765,grate,metal)
         }
         for(let t of [-12.244,-4.634])B(-35.571,35.914,t,.256,1.517,1.367,stone,bond)
      }
   })
   function run(east,start,end){
      const n=east?4:7,w=east?14.724:35.806,d=w/n,j=east?0:6
      G(east?0:-w*.5,east?0:.014,east?-w*.5:0,east?H:0,()=>{
         if(!start){
            for(let [y,h,depth,c,t] of [
               [5.171,.409,.46,stone],[5.413,.113,.582,bone],
               [13.147,.105,.359,bone],[13.316,.202,.417,stone,cast],[13.46,.127,.489,bone],
               [17.859,.141,.411,bone,floral],[18.046,.197,.574,bone],[18.171,.061,.6,stone],
               [22.124,.119,.491,stone],[22.276,.168,.631,bone],
               [29.423,.168,.376,bone],[29.572,.093,.426,bone,cast],
               [33.314,.209,.671,stone,floral],[34.009,.281,.859,bone],[35.681,.087,.581,stone],
               [35.817,.269,.724,limestone],[36.032,.118,.868,graphite],[36.162,.17,.951,iron]
            ])if(!low||h>.12)stringcourse(p,w,y,h,depth,c,t,east?.005:-.006)
            bracket(p,w,33.657,n*4,.684,0x9e978d,bone)
            for(let i=0;i<=n;i++){
               const x=d*(i-n*.5)+(i===0?.169:i===n?-.169:0),edge=!i||i===n
               B(x,1.729,-.026,edge?.583:.63,6.666,.369,stone,quarry)
               B(x,-.106,-.023,edge?.675:.756,2.067,.469,0x897a6d,marble)
               B(x,9.269,-.049,.488,7.713,.356,limestone,quarry)
               B(x,25.694,-.031,.477,6.785,.337,bone,ashlar)
               if(!low){
                  capitals(p,x,11.192,.111,.672,.448,stone)
                  capitals(p,x,27.289,.127,.652,.342,limestone)
                  capitals(p,x,4.573,.129,.701,.506,limestone)
                  if(edge&&i===+(!east)*n){
                     P(x,18.895,.205,.237,1.026,.237,limestone,quarry)
                     ball(x,19.351,.216,.322,.397,.313,bone,floral)
                     B(x,18.474,.165,.435,.211,.451,sand,quarry)
                  }
               }
            }
         }
         for(let i=start;i<end;i++){
            const x=(i+.5-n*.5)*d,office=i===3&&east,west=!east&&!i
            const r=east?1.315:1.515,k=east?.693:.831,gap=east?1.149:1.372
            const h0=east?-.19:-.222-1.238*Math.pow(1-i/(n-1),2.41)
            if(office){
               shop(p,j,x,2.296,h0,3.758-h0,true,jet)
               I('lunette',x,3.538,-.086,2.306,1.145,1,iron,glass,j)
               reveal(p,x,3.538,2.342,3.72,stone,limestone)
               I('arch',x,3.538,.127,3.156,1.578,.312,limestone,cast)
               for(let s of S){
                  P(x+s*1.378,1.567,.154,.339,3.79,.339,limestone,quarry)
                  capitals(p,x+s*1.378,3.48,.169,.564,.324,sand)
                  P(x+s*1.378,.312,.152,.433,.871,.439,stone,quarry)
               }
               B(x,3.141,.057,2.259,.579,.241,iron,metal)
               p.sign(1,x,3.147,.196,1.827,.491)
               p.sign(3,x+1.509,1.749,.333,.212,.143)
            }else{
               const width=d-(east?.716:1.043)
               const shopFront=east||i>=2
               if(!shopFront||low)shop(p,j,x,width,h0,4.894-h0,east&&i===1||!east&&i===4,jet)
               if(shopFront)popWindow(p,east,i,x,width)
               B(x,4.736,.094,width+.09,.318,.292,iron,metal)
               if(!low){
                  for(let s of S){
                     const X=x+s*(width*.5+.098)
                     P(X,2.449+h0*.5,.122,.201,4.77-h0,.206,limestone,quarry)
                     P(X,.671+h0,.117,.304,1.466,.326,stone,marble)
                     capitals(p,X,4.571,.162,.311,.351,bone)
                  }
                  if(west)for(let k=0;k<9;k++)if(k!==4)B(x-1.658+k*.415,2.174+h0*.5,.071,.07,4.627-h0,.119,iron,metal)
               }
            }
            for(let t of S){
               const u=x+t*k,v=2*r*.5-.208
               sash(p,j,u,5.854,gap,3.119)
               sash(p,j,u,13.76,v,3.77,v*.5)
               sash(p,j,u,18.533,gap,3.191)
               sash(p,j,u,22.673,gap,2.611)
               sash(p,j,u,29.819,v,3.043,v*.5)
               if(!low){
                  reveal(p,u,17.53-v*.5,v,3.77-v*.5,limestone)
                  reveal(p,u,32.862-v*.5,v,3.043-v*.5,limestone)
                  capitals(p,u,8.967,.055,gap,.181,bone)
                  capitals(p,u,25.263,.036,gap,.153,bone)
                  if((i+t+(east?7:4))%4===1)ac(p,u,18.784,.096)
                  if(fine)B(u,21.768,.071,gap+.089,.116,.241,bone,cast)
               }
            }
            for(let [y,top,base] of [[9.929,12.847,5.592],[26.189,29.187,22.673]]){
               const q=top-r
               sash(p,j,x,y,2*r,top-y,r,1)
               reveal(p,x,q,2*r,q-base,limestone,bone)
               B(x,y-.492,-.039,2*r,.725,.286,limestone,ashlar)
               if(!low){
                  B(x,y-.465,.114,2*r-.234,.469,.047,sand,quarry)
                  I('arc',x,q,.138,2*r*1.111,r*1.112,.151,stone,cast)
                  if(fine){
                     for(let t of S)for(let a of [.292,.659,1.048,1.393]){
                        const u=x+t*r*1.068*sin(a),v=q+r*1.068*cos(a)
                        B(u,v,.186,.065,r*.145,.096,bone,quarry,0,0,-a*t)
                     }
                     P(x,y-2.311,.095,.152,2.715,.178,limestone,quarry)
                  }
               }
            }
            const count=east?3:4,step=(d-.529)/count
            for(let s=0;s<count;s++){
               const u=x+step*(s+.5-count*.5)
               p.face(u,34.826,-.066,step*.674,1.168,iron,glass,j)
               if(!low)B(u-step*.414,34.826,.022,.141,1.328,.265,bone,quarry)
            }
         }
      })
   }
   if(!low){phase(function pavingUnderfoot(){baseApron(p)});fanStore(p)}
   phase(function westArcade(){run(true,0,4)})
   phase(function fourteenthArcade(){run(false,0,3)})
   phase(function fourteenthUpper(){run(false,3,7)})
}
// Spingler. Ochre piers frame three loft bays and paired outer lights.
// Landings and reversing stairs are picked out in old white paint.
// Ground and visible mezzanine of the Spingler Building. The shopfronts
// share one reflected surface and two open rooms behind the historic piers.
function spinglerBay(p,x,i,d){
   const {G,box:B,pill:P,item:I,face:F,pane,sign:label,beam,low,fine}=p
   const main=i===2,entry=i===1,W=d-.809,half=W*.5,black=0x232425,panel=0x484643
   const enamel=0xbb211b,canvas=0xd3221a,cream=0xffdfa3
   G(x,0,0,0,()=>{
      // Steel lights and a low kick plate between the stone piers.
      const a=half-.049
      for(let s of S){
         B(s*a,1.963,-.02,.113,4.483,.168,black,metal)
         B(s*(a-.071),1.734,.009,.038,3.261,.067,tin,metal)
         B(s*(a+.011),6.379,-.029,.089,4.691,.121,iron,metal)
      }
      F(0,6.381,-.077,W-.079,4.676,bay,curtain,1)
      B(0,8.431,.061,W-.129,.204,.274,iron,metal)
      B(0,7.999,.037,W-.257,.086,.258,steel,metal)
      B(0,6.319,-.013,.116,4.289,.189,black,metal)
      for(const s of S)B(.994*s,6.463,-.018,.051,4.576,.113,black,metal)
      // The canvas rises behind the projecting valance. End returns
      // stay clear of the capitals. Side labels face passing walkers.
      if(!main){
         const color=i===3?enamel:canvas
         B(0,3.865,-.087,W-.021,.537,.214,black,metal)
         B(0,3.617,.795,W+.191,.064,1.462,color,cloth,0,.394)
         B(0,3.079,1.486,W+.174,.556,.061,color,cloth)
         B(0,2.796,1.471,W+.191,.037,.076,0x922921,metal)
         label(i===0?20:i===4?21:4,0,3.083,1.532,W-.081,.481)
         for(let s of S){
            const p=s*(half+.05)
            I('gusset',p,3.348,.817,.046,1.066,1.306,color,cloth)
            if(low)continue
            beam(p-s*.068,3.472,.224,p-s*.068,3.249,1.422,.052,.054,black,metal)
            label(4,p+s*.039,3.079,.859,1.072,.298,s*H)
            beam(p-s*.19,2.985,.153,p-s*.19,3.221,1.353,.034,.036,tin,metal)
         }
         if(!low){
            B(0,3.272,.819,W-.112,.057,.067,cream,lamp)
            B(0,3.298,.816,W-.048,.087,.061,steel,metal)
         }
      }
      if(main){
         // The arched office doorway opens a view to the lift enclosure.
         B(0,3.632,-.061,W-.127,1.042,.091,panel,metal)
         I('lunette',0,2.48,.047,3.414,1.696,1,indigo,glass,1)
         I('arch',0,2.477,.077,4.008,1.994,.245,stone,floral)
         I('arc',0,2.473,.147,3.517,1.755,.169,gilt,metal)
         for(let s of S){
            P(s*1.873,1.144,.078,.291,2.852,.303,limestone,quarry)
            B(s*1.867,.215,.089,.412,.602,.493,grate,marble)
            capitals(p,s*1.866,2.353,.135,.428,.316,bone)
            if(low)continue
            B(s*1.432,1.235,-.119,.431,2.522,.19,bronze,metal)
            B(s*1.434,1.397,.007,.164,1.323,.122,gilt,metal)
            B(s*1.432,1.395,.078,.122,1.165,.062,cream,lamp)
            for(let y of [.919,1.467,1.857])B(s*1.43,y,.116,.144,.035,.027,jet,metal)
            for(let i=1;i<=3;i++)beam(0,2.481,.147,1.673*s*sin(i*.412),2.479+1.673*cos(i*.412),.147,.028,.037,bronze)
         }
         B(0,2.492,.169,3.338,.386,.109,jet,metal)
         label(25,0,2.491,.238,2.994,.326)
      }
      if(low){
         F(0,1.555,-.053,W-.086,3.762,bay,retail,1)
         return
      }
      if(main||entry){
         const width=main?2.264:2.591,height=main?2.257:2.582,C=main?bronze:black
         B(0,.079,-.153,W-.129,.088,.932,steel,metal)
         B(0,.139,-.427,width*.963,.022,.687,grate,louver)
         for(const s of S){
            const X=width*.25*s
            B(X,.279,-.327,width*.482,.221,.091,C,metal)
            B(s*(width*.5+.038),height*.5,-.207,.131,height+.041,.408,C,metal)
            for(const q of S)B(X+(width*.25-.04)*q,height*.5,-.307,.052,height-.029,.063,C,metal)
            pane(X,height*.5,-.307,width*.482,height-.017)
            if(main){
               P(s*.183,1.174,-.213,.035,.727,.043,gilt,metal)
               for(const y of [.846,1.488])B(s*.185,y,-.253,.034,.033,.104,gilt,metal)
               continue
            }
            B(X,1.041,-.245,width*.469,.081,.064,tin,metal)
            B(X,1.389,-.259,width*.484,.207,.031,red,shopFit)
            label(4,X,1.392,-.232,.864,.167)
            pane((half+width*.5)*s*.5,1.422,-.034,half-width*.5-.057,2.687)
            B(s*1.667,.359,.015,.711,.683,.123,black,metal)
            B(s*1.691,2.198,.059,.482,.648,.101,red,metal)
            label(26,s*1.69,2.208,.119,.459,.156)
         }
         B(0,height+.059,-.17,width+.228,.151,.429,C,metal)
         if(entry){
            B(0,3.113,-.096,W-.074,.704,.201,black,metal)
            label(20,0,3.086,.027,3.495,.529)
         }
      }else{
         B(0,.194,-.048,W-.054,.579,.273,black,metal)
         B(0,.504,.017,W-.072,.049,.299,steel,metal)
         B(0,3.487,.016,W-.031,.241,.168,black,metal)
         for(let j=-1;j<=1;j++){
            const x=j*(W-.134)/3
            pane(x,1.935,-.041,(W-.181)/3,2.956)
            if(!fine)continue
            B(x,.819,-.017,1.249,.197,.014,red,shopFit)
            label(i===3?26:i===0?22:23,x,.817,.008,1.113,.176)
         }
         for(const s of S)B(s*W/6,1.987,.009,.053,3.012,.139,jet,metal)
      }
      if(!main){
         if(i===1||i===3)return
         const slot=i===0?20:i===4?23:i===3?22:4
         B(0,5.883,.069,3.541,2.376,.088,i===4?red:0xcc1816,shopFit)
         label(slot,0,6.193,.124,3.298,.672)
         for(let j=0;j<8;j++){
            const h=.341+.189*sin(i*5+j)
            B((j-3.5)*.386,5.152+h*.5,.142,.298,h,.028,[0xf3dab0,0xeeb846,0xf3ece2,0xb71814][j%4],shopFit,0,0,-.15)
         }
      }
   })
}
function westLobby(p){
   const {G,box:B,pill:P,sign:label}=p
   const panel=0xb2a391,wheat=0xdaa94b,black=0x25262a,amber=0xffedbe
   B(0,.02,-3.271,4.816,.116,6.389,0xcfc8b6,shopFit)
   B(0,3.433,-3.306,4.697,.189,6.329,0xeee5d6,shopFit)
   for(let s of S){
      B(s*2.194,1.937,-3.196,.231,4.871,6.381,black,shopFit)
      for(let j=0;j<5;j++){
         const z=-.764-j*1.212
         B(s*2.04,1.217,z,.061,2.19,1.17,j===2?wheat:panel,shopFit)
         B(s*2.04,2.743,z,.065,.743,1.17,j===4?panel:wheat,shopFit)
         B(s*1.926,3.047,z,.191,.028,.719,amber,lamp)
      }
      B(s*1.667,1.667,-6.008,.798,3.186,.178,wheat,shopFit)
      B(s*.535,1.264,-5.961,1.056,2.417,.151,tin,metal)
      B(s*1.139,1.271,-5.924,.148,2.458,.207,jet,metal)
   }
   B(0,2.908,-5.973,2.411,.861,.182,panel,shopFit)
   B(0,2.674,-5.845,2.409,.271,.171,black,metal)
   label(25,0,2.672,-5.741,2.146,.221)
   for(let i=0;i<4;i++)P(0,3.311,-.867-1.398*i,.231,.069,.231,amber,lamp)
   G(-.876,0,-3.319,.168,()=>{
      B(0,.606,0,1.905,1.063,.619,panel,metal)
      B(0,.672,.328,1.843,.826,.075,wheat,shopFit)
      B(0,.766,.382,1.383,.292,.077,black,metal)
      label(27,0,.765,.433,1.147,.225)
      B(0,1.169,0,2.089,.075,.736,limestone,marble)
      B(.312,1.36,.044,.058,.292,.066,steel,metal)
      B(.317,1.502,.054,.611,.331,.091,jet,metal)
      B(-.481,1.25,.211,.416,.071,.174,black,metal)
   })
}
function stationery(p,w){
   const {G,box:B,pill:P,sign:label,phase,fine}=p
   const enamel=0xc61226,coal=0x2c292b,sky=0x79a1ad,crimson=0x971726
   const colors=[0xd1c3ac,0x3d5586,0xa33b21,0xede7d3,0x596a72,0xd6c163]
   const bay=(f)=>G(0,0,-w*.5,H,f)
   function leaf(x,z,a,len,N,id){
      // Reams in the copy shop. Colored spines and office binders at
      // the north windows. The small shelf lips catch the ceiling light.
      G(x,0,z,a,()=>{
         B(0,1.351,-.137,len,2.542,.197,coal,shopFit)
         B(0,2.459,-.013,len+.017,.416,.156,enamel,shopFit)
         label(id,0,2.456,.083,len-.148,.361)
         for(const s of S)B(s*(len*.5-.03),1.196,.041,.069,2.219,.419,steel,metal)
         for(let j=0;j<4;j++){
            const y=.201+j*.517
            B(0,y,.058,len-.117,.061,.465,pearl,shopFit)
            if(fine)B(0,y+.018,.306,len-.143,.043,.025,j%2?enamel:steel,metal)
            for(let u=0;u<N;u++){
               const q=(u+.5-.5*N)*(len-.168)/N,line=colors[(j*3+u+id)%6]
               const h=.281+.067*sin(7*u+3*j+id)
               const width=(len-.21)/N-.031
               B(q,y+.039+h*.5,.114,width,h,.319,line,shopFit)
               if(fine)B(q,y+h*.531,.283,width*.732,.066,.024,u%3?white:enamel,shopFit)
            }
         }
      })
   }
   function copier(x,z,angle){
      G(x,0,z,angle,()=>{
         B(0,.189,0,.667,.231,.709,coal,metal)
         B(0,.651,0,.723,.824,.706,white,shopFit)
         for(let i=0;i<3;i++){
            B(0,.297+.174*i,.368,.693,.026,.034,grate,metal)
            B(0,.347+.174*i,.397,.245,.029,.058,steel,metal)
         }
         B(0,.906,.366,.632,.154,.049,coal,metal)
         B(0,1.091,.019,.798,.087,.731,pearl,shopFit)
         B(.042,1.19,-.059,.608,.125,.477,tin,metal,0,0,.128)
         B(-.247,1.156,.361,.291,.156,.051,blackInk,metal,0,-.407)
         B(-.247,1.169,.401,.241,.114,.023,sky,lamp,0,-.407)
         B(.501,.887,-.066,.316,.045,.414,coal,metal,0,0,.171)
      })
   }
   const blackInk=0x1c252b
   function workstation(x,z,angle,num){
      G(x,0,z,angle,()=>{
         B(0,.567,0,2.576,.976,.792,enamel,shopFit)
         B(0,1.064,.007,2.667,.082,.871,white,shopFit)
         B(0,.632,.413,2.399,.084,.047,white,shopFit)
         label(num,0,.819,.408,1.867,.352)
         for(const s of S){
            B(.601*s,1.267,.083,.077,.333,.082,blackInk,metal)
            B(.601*s,1.519,.014,.642,.392,.103,coal,metal,0,-.144)
            B(.601*s,1.529,.077,.593,.329,.023,sky,shopFit,0,-.144)
            label(num,.601*s,1.551,.122,.453,.121)
            B(.601*s,1.132,.311,.457,.043,.177,blackInk,metal)
         }
      })
   }
   phase(function lobby(){bay(()=>{
      westLobby(p)
      for(let j=0;j<20;j++){
         const x=(j-9.5)*w/20
         B(x,-.135,.481,w/20-.012,.307,.912,0x8d8b7a,tile)
         if(j%4===0)B(x,.028,.708,.304,.016,.164,0x695e4c,louver)
      }
   })})
   phase(function insidePrinting(){bay(()=>{
      for(const s of S){
         const x=s*7.338
         B(x,.002,-3.226,10.006,.144,6.517,0xaeaa9d,shopFit)
         B(x,3.831,-3.171,10.027,.173,6.631,0xb1ada6,shopFit)
         B(x,1.803,-6.331,10.125,4.372,.127,0x9b9692,shopFit)
         B(s*12.297,1.842,-3.202,.131,4.287,6.394,0xbdb9b1,shopFit)
         for(let u=0;u<4;u++)for(let j=0;j<4;j++){
            const X=x+2.462*(u-1.5),z=-.892-1.541*j
            B(X,3.708,z,1.783,.097,.239,steel,metal)
            B(X,3.642,z,1.68,.061,.182,(u+j)%3?0xffffdf:0xffe3a7,lamp)
         }
         B(x,3.201,-5.813,9.801,.633,.167,enamel,shopFit)
         label(s<0?24:23,x,3.193,-5.716,4.316,.543)
         P(x+2.097*s,1.92,-2.94,.252,3.855,.251,steel,metal)
      }
   })})
   phase(function paperStock(){bay(()=>{
      leaf(-9.334,-5.999,0,4.58,8,20)
      leaf(-4.49,-5.923,0,3.838,6,5)
      leaf(-11.786,-2.791,H,3.969,7,26)
      workstation(-8.515,-3.729,0,24)
      leaf(-2.611,-3.012,-H,4.629,7,24)
      copier(-7.668,-1.456,.211)
      copier(-9.147,-1.749,-.197)
      copier(-10.623,-1.425,.361)
   })})
   phase(function officeStock(){bay(()=>{
      leaf(9.022,-5.91,0,5.191,9,23)
      leaf(11.876,-2.851,-H,3.881,6,22)
      leaf(4.991,-1.756,-.032,3.469,6,23)
      workstation(9.169,-1.686,-.097,26)
      B(6.934,1.326,-3.996,4.661,2.29,.172,crimson,shopFit)
      label(4,6.922,1.897,-3.883,3.897,.772)
   })})
}
function spingler(p){
   const {G,box:B,pill:P,phase,low,fine}=p
   const w=24.824,d=w/5
   phase(function spinglerCore(){
      if(low)B(-11.945,18.119,-12.971,23.563,40.581,23.698,0x986547,bond)
      else{
         B(-11.945,21.017,-12.971,23.563,34.785,23.698,0x986547,bond)
         B(-15.067,1.201,-12.975,17.231,6.793,23.663,0x986547,bond)
      }
      B(-1.363,18.097,-.602,2.434,40.565,1.115,0xb58155,bond)
      B(-29.028,17.91,-10.714,11.011,40.781,9.352,mill,bond)
      B(-26.739,18.132,-19.957,6.143,40.509,9.713,mill,bond)
      B(-29.517,4.062,-20.294,10.074,13.521,8.896,brick,bond)
      B(-39.722,18.032,-18.435,10.491,40.512,2.417,mill,bond)
      B(-44.424,17.921,-21.048,19.263,40.645,7.473,brick,bond)
      if(low)B(-11.225,18.017,-18.554,22.05,40.861,12.497,0xd6a569,bond)
      else B(-11.225,21.062,-18.554,22.05,34.771,12.497,0xd6a569,bond)
      plant(p,-16.47,38.309,-12.919,14.858,4.71,3.533)
   })
   if(!low)stationery(p,w)
   phase(function spinglerPiers(){
      G(0,0,-w*.5,H,()=>{
         B(0,23.587,-.189,w-.054,28.568,.201,0xcb9655,bond)
         B(0,6.489,-.174,w-.042,5.231,.161,sand,ashlar)
         for(let [y,h,z,c,t] of [
            [8.994,.251,.658,stone,floral],[9.383,.279,1.053,bone],[9.628,.123,1.27,stone],
            [14.268,.223,.873,stone],[14.443,.182,.939,bone],[14.577,.111,.742,stone],
            [32.987,.412,.593,stone,floral],[33.236,.223,.823,bone],
            [36.404,.691,.531,sand,floral],[36.917,.238,.731,bone],[38.323,.154,.822,graphite]
         ])stringcourse(p,w,y,h,z,c,t)
         bracket(p,w,37.812,29,1.416,stone,bone)
         for(let j=0;j<=5;j++){
            const x=(j-2.5)*d+(j===0?.329:j===5?-.329:0)
            B(x,4.238,.025,.801,9.514,.455,limestone,ashlar)
            B(x,.244,.068,.938,1.264,.553,stone,marble)
            B(x,34.752,.039,.783,3.062,.411,bone,quarry)
            if(j>0&&j<5){
               B(x,23.668,-.001,.875,18.332,.241,0xd6a965,bond)
               capitals(p,x,30.191,.115,.887,.331,limestone)
               capitals(p,x,15.018,.094,.969,.361,bone)
            }
            if(!low)capitals(p,x,8.582,.152,.916,.494,limestone)
         }
         const ochre=0xb88547
         for(let i=0;i<5;i++){
            const x=(i-2)*d,end=i===0||i===4
            spinglerBay(p,x,i,d)
            for(let u of S){
               sash(p,1,x+u*.955,10.054,end?1.424:1.704,3.616)
               if(!low)B(x+u*1.911,11.892,-.018,.199,4.23,.264,stone,quarry)
            }
            for(let j=0;j<4;j++){
               const y=14.912+j*4.667
               if(end){
                  for(let t of S){
                     sash(p,1,x+t*.991,y+.264,1.49,3.513,j===3?.746:0)
                     if(j===3)reveal(p,x+t*.991,y+3.031,1.49,2.767,stone)
                  }
               }else{
                  const arch=j===3?1.864:0
                  sash(p,1,x,y+.161,3.736,3.483,arch,1)
                  if(arch)reveal(p,x,y+3.644-arch,3.736,1.611,limestone)
                  if(!low){
                     B(x,y-.184,-.001,3.977,.773,.302,stone,floral)
                     B(x,y-.133,.194,3.411,.438,.127,bone,floral)
                     B(x,y-.489,.104,3.952,.138,.336,bone,quarry)
                  }
               }
            }
            B(x,34.843,-.089,d-.312,3.181,.023,limestone,ashlar)
            sash(p,1,x,33.519,3.326,2.454,0,1)
            if(fine){
               for(let s of S)B(x+s*.959,36.469,.163,1.336,.489,.264,limestone,floral)
               if(i===4||i===0)ac(p,x+.984,19.866,.156,.962)
            }
         }
         p.sign(7,0,9.103,.342,4.008,.434)
      })
   })
   phase(function bridgeIron(){
      G(0,0,-w*.5,H,()=>{
         const paint=0xd7d3c6
         for(let n=0;n<=5;n++){
            const h=[9.031,14.454,19.121,23.788,28.455,33.122][n],d=n===0?5.423:4.667
            const x=1.457*(n%2?1:-1)
            B(0,h,.929,4.764,.155,1.401,pearl,metal)
            B(0,h+1.137,1.59,4.722,.076,.064,paint,metal)
            for(let j=0;j<=(low?5:24);j++){
               const u=4.613*(j/(low?5:24)-.5)
               B(u,h+.584,1.567,.035,1.096,.043,pearl,metal)
            }
            if(n===5)continue
            for(let z of [.592,1.319]){
               p.beam(x,h,z,-x,h+d,z,.143,.067,paint)
               if(!low)p.beam(x,h+.821,z,-x,h+d+.821,z,.049,.056,paint)
            }
            if(!low){
               for(let j=1;j<17;j++){
                  const u=x*(1-j/8.5),v=h+d*j/17
                  B(u,v,.964,.224,.052,.798,tin,metal)
                  if(fine&&j%2===1)B(u,v+.451,1.289,.036,.912,.042,pearl,metal)
               }
               for(let s of S){
                  B(s*2.317,h+.549,.886,.054,1.095,1.246,paint,metal)
                  p.beam(s*1.847,h-.976,.061,s*1.847,h-.096,1.511,.077,.066,pearl)
               }
            }
         }
         if(low)return
         for(let t of S)B(1.812+t*.241,34.413,.655,.038,9.183,.067,paint,metal)
         for(let i=0;i<25;i++)B(1.811,30.147+i*.351,.682,.522,.031,.049,pearl,metal)
      })
   })
}
// 15 Union Square West. Two 25 ft shop windows and the bank occupy
// the ground floor below the five cast-iron bays. Use the retail width
// here, not the spacing of the upper glass curtain wall.
function tiffanyStreet(p,w){
   const {G,box:B,pill:P,pane,sign:label,phase,fine,low}=p
   const slate=0x1c2229,edge=0x454c53,cobalt=0x124673
   const width=7.62,leaves=[
      [-w*.5+width*.5,width,8],[-w*.5+width*1.5,width,9],[width,w-width*2,10]
   ]
   for(let i=0;i<3;i++){
      const [x,a,key]=leaves[i],d=a*.5,bank=i===2,door=i===0?2.046:i===1?-1.93:-1.695
      const shade=i===1?cobalt:bank?0x26282d:0x141619
      G(x,0,0,0,()=>{
         B(0,5.639,.016,a-.028,1.058,.371,slate,metal)
         B(0,5.693,.224,a-.068,.896,.044,shade,shopFit)
         label(key,0,5.689,.264,bank?4.753:i===1?5.089:2.93,.829)
         B(0,5.191,.077,a-.076,.042,.361,edge,metal)
         if(low){
            distantWindows(p,a)
            return
         }
         B(0,.017,.031,a-.035,.346,.164,slate,metal)
         B(0,.205,.059,a-.041,.052,.191,steel,metal)
         for(let s of S)B(s*(d-.056),2.466,.057,.097,5.466,.221,slate,metal)
         B(0,4.947,.019,a-.073,.312,.173,slate,metal)
         B(0,4.759,.046,a-.074,.039,.175,steel,metal)
         B(0,4.671,-.315,a-.47,.071,.167,0xfff6e9,lamp)
         for(let sign of S){
            const first=door+sign*1.084,last=sign*(d-.094),u=(first+last)*.5,span=abs(first-last)
            const n=max(1,round(span/1.694)),step=span/n
            for(let j=0;j<n;j++){
               const q=u+(j+.5-n*.5)*step
               pane(q,2.47,-.053,step-.042,4.657)
               if(!bank&&fine){
                  B(q,.494,-.086,step-.112,.413,.021,shade,shopFit)
                  label(i?29:28,q,.508,-.066,step-.132,.228)
               }
               if(bank)for(let h of [.988,1.141])B(q,h,-.016,step-.044,h<1?.083:.026,.013,pearl,metal)
               if(j!==0){
                  B(q-step*.5,2.416,.027,.067,4.884,.169,slate,metal)
                  B(q-step*.5,2.418,.121,.025,4.53,.023,tin,metal)
               }
            }
            const t=door+sign*1.053,centre=door+.502*sign
            B(t,2.516,.011,.137,5.351,.212,edge,metal)
            B(t,1.371,-.212,.124,2.789,.257,slate,metal)
            B(centre,.184,-.221,.973,.163,.158,edge,metal)
            B(centre,2.563,-.259,.985,.112,.149,slate,metal)
            B(centre,1.241,-.141,.941,.062,.063,tin,metal)
            B(door+.043*sign,1.399,-.206,.062,2.342,.139,slate,metal)
            P(door+.228*sign,1.321,-.069,.043,.851,.043,silver,metal)
            for(let h of [1.019,1.523])B(door+.228*sign,h,-.144,.048,.036,.186,steel,metal)
            pane(centre,1.343,-.255,.959,2.473)
         }
         B(door,.05,-.161,2.176,.148,.844,edge,metal)
         B(door,2.698,-.116,2.189,.19,.474,slate,metal)
         B(door,2.632,.152,2.079,.028,.067,amberShop,lamp)
         B(door,3.144,-.082,1.965,.729,.109,shade,shopFit)
         label(bank?30:key,door,3.133,-.012,1.901,.56)
         pane(door,4.169,-.133,2.003,1.25)
      })
   }
   if(low)return
   for(let j=0;j<18;j++){
      const x=(j-8.5)*w/18
      B(x,-.107,.608,w/18-.025,.247,1.283,j%3===1?0x83807a:0x8f8985,tile)
   }
   phase(function southShop(){G(leaves[0][0],0,0,0,()=>shoeStore(p,false))})
   phase(function northShop(){G(leaves[1][0],0,0,0,()=>shoeStore(p,true))})
   phase(function branch(){G(leaves[2][0],0,0,0,()=>banking(p,leaves[2][1]))})
   function distantWindows(p,a){
      const w=a*.25
      for(let i=0;i<4;i++){
         const x=(i-1.5)*w
         p.face(x,2.368,-.013,w-.047,5.484,bay,retail,2)
         B(x-w*.5,2.361,.03,.074,5.488,.167,slate,metal)
      }
   }
}
const amberShop=0xffedbd
function shoeStore(p,sport){
   const {G,box:B,pill:P,item:I,sign:label,fine}=p
   const navy=sport?0x153859:0x202125,accent=sport?0x45a6c5:0xc83528,back=sport?0xe6e4d7:0xab7355
   const dye=sport?[0xedece8,0x315075,0xb7c6c5,0xdd6f42,0x313136]:[0x23262d,0x933329,0xc2a379,0x315b73,0xe2e4df]
   const cream=0xf4ebd6,wood=0xb58765,base=sport?0xa8a7a4:wood,key=sport?9:8
   B(0,-.014,-3.476,7.566,.199,6.857,base,board)
   B(0,4.613,-3.487,7.598,.17,6.927,navy,shopFit)
   B(0,2.148,-6.969,7.604,4.963,.13,back,shopFit)
   for(let s of S){
      B(3.756*s,2.193,-3.481,.088,5.062,6.886,back,shopFit)
      B(3.664*s,3.569,-3.521,.093,.927,6.773,navy,shopFit)
      label(key,3.601*s,3.573,-4.156,sport?3.511:2.697,.763,-s*H)
   }
   B(0,3.516,-6.846,7.498,.918,.13,navy,shopFit)
   label(key,0,3.522,-6.766,sport?4.12:2.659,.847)
   for(let i=0;i<4;i++){
      const z=-1.28-i*1.545
      B(0,4.287,z,7.487,.092,.078,jet,metal)
      for(let j=-1;j<=1;j++){
         B(2.407*j,4.161,z,1.861,.089,.142,sport?0xf1ffff:amberShop,lamp)
         if(fine)P(2.407*j-.241,4.043,z+.021,.144,.213,.143,jet,metal,0,.361)
      }
   }
   function shoe(x,y,z,a,j,s=1){
      G(x,y,z,a,()=>{
         const tint=dye[j%dye.length]
         B(0,.018*s,0,.313*s,.036*s,.115*s,cream,shopFit)
         I('trainer',0,.041*s,0,.317*s,.248*s,.115*s,tint,shopFit)
         if(!fine)return
         B(-.114*s,.136*s,0,.049*s,.009*s,.087*s,navy,cloth)
         B(-.019*s,.128*s,.011*s,.065*s,.019*s,.089*s,tint,cloth,0,0,-.471)
         for(let t=0;t<3;t++)B((.009+.024*t)*s,(.145-.014*t)*s,.003*s,.011*s,.009*s,.086*s,cream,shopFit,0,0,-.44)
      })
   }
   function boots(x,z,a,index){
      G(x,0,z,a,()=>{
         B(0,1.579,0,3.025,2.941,.161,navy,shopFit)
         for(let j=0;j<5;j++){
            const y=.694+.477*j
            B(0,y,.168,2.926,.046,.307,base,board)
            B(0,y-.048,.242,2.855,.021,.061,sport?0xcbe8fe:amberShop,lamp)
            for(let n=0;n<5;n++){
               const t=(n-2)*.553,jacket=dye[(n+index*2+j)%5]
               if(j===1||j===3){
                  B(t,y+.091,.129,.382,.132,.214,jacket,shopFit)
                  B(t,y+.173,.138,.398,.034,.238,cream,shopFit)
                  B(t+.073,y+.113,.246,.125,.041,.022,slatePaper,metal)
               }else if(!n||!fine)B(t,y+.123,.139,.348,.183,.192,jacket,shopFit)
               else shoe(t,y+.027,.174,n*.149-.314,j*7+n+index,1.085)
            }
         }
      })
   }
   const slatePaper=0x495259
   boots(0,-6.603,0,0)
   boots((sport?1:-1)*3.461,-4.14,sport?-H:H,1)
   // The side wall opposite the door is the first thing visible from
   // the park. Continue the illuminated shoe wall around the corner.
   boots((sport?-1:1)*3.368,-2.307,sport?H:-H,2)
   for(let s of S){
      const x=(sport?-1:1)*3.443
      G(x,0,-4.838+s*.598,sport?H:-H,()=>{
         B(0,1.867,0,1.071,2.877,.087,navy,shopFit)
         B(0,1.865,.061,.987,2.663,.036,accent,shopFit)
         label(sport?9:8,0,2.683,.101,.847,.263)
         for(let j=0;j<3;j++){
            const y=.841+j*.656
            B(0,y,.161,.741,.057,.205,base,board)
            shoe(.017,y+.043,.181,-s*.209,j+4,1.287)
         }
      })
   }
   const X=(sport?-1:1)*1.827
   G(X,0,-.831,0,()=>{
      B(0,.114,.033,1.902,.039,.772,navy,cloth)
      for(let t of S){
         B(t*.83,.094,-.159,.316,.087,.427,iron,metal)
         for(let b of S)B(t*.834,.806,-.173+b*.166,.051,1.422,.044,steel,metal)
         B(t*.833,1.492,-.173,.075,.104,.414,steel,metal)
         B(t*.833,.883,-.17,.036,.301,.396,accent,shopFit)
      }
   })
   G(sport?.919:-.937,0,-4.225,sport?-.21:.211,()=>{
      B(0,.648,0,2.243,1.093,.716,navy,board)
      B(0,1.213,0,2.361,.066,.831,back,shopFit)
      label(key,0,.731,.376,1.706,.461)
      B(.578,1.423,-.057,.053,.294,.053,graphite,metal)
      B(.573,1.56,-.049,.467,.331,.071,iron,metal)
      for(let n=0;n<3;n++)B(-.616+n*.019,1.312+.143*n,.08,.382,.132,.247,dye[n],shopFit,.084*n)
   })
   const centre=sport?1.233:-1.222
   // Separate skate decks, hardware and trainers stand in the window.
   G(centre,0,-1.242,0,()=>{
      B(0,.326,0,4.117,.496,.806,navy,shopFit)
      B(0,.62,0,4.187,.103,.851,base,board)
      B(0,.539,.413,3.951,.036,.039,accent,shopFit)
      for(let j=-2;j<=2;j++){
         const X=j*.751,h=.322+.173*cos(j*1.69)
         B(X,h*.5+.667,-.018,.613,h,.571,j%2?navy:accent,shopFit)
         shoe(X,h+.669,.031,.151*j-.206,j+8,1.103)
         if(fine)shoe(X+.016,h+.668,-.157,.369*j-.337,j+8,1.102)
         if(sport){
            const Y=1.965+.308*cos(j*1.231)
            B(X,(Y+.691)*.5,-.443,.036,Y-.592,.048,steel,metal)
            B(X,Y,-.387,.546,.033,.312,pearl,metal)
            shoe(X,Y+.018,-.326,.1*j,j+2,1.202)
            B(X,Y-.056,-.325,.443,.058,.229,accent,shopFit)
         }else{
            const Y=2.034+.162*cos(j*2.357)
            B(X,2.812,-.443,.026,1.668,.028,jet,metal)
            I('board',X,Y,-.379,1.055,1.108,.041,dye[j+2],shopFit,0,0,.089*j)
            label(8,X,Y,-.339,.261,.084)
            for(const sign of S){
               const dx=X-sign*.032*j,dy=Y+sign*.371
               B(dx,dy,-.334,.204,.061,.047,steel,metal)
               for(const side of S)P(dx+.107*side,dy,-.297,.069,.039,.069,cream,shopFit,0,0,H)
            }
         }
      }
      B(.013,3.05,-.367,3.624,.684,.092,navy,shopFit)
      label(sport?29:28,0,3.048,-.307,3.426,.59)
      B(.013,3.428,-.359,3.641,.076,.121,accent,shopFit)
      for(let s of S)B(s*1.438,3.984,-.363,.023,1.097,.022,tin,metal)
   })
   if(!sport){
      for(let i=0;i<8;i++)for(let j=0;j<2;j++){
         const X=-3.38+i*.531
         B(X,.12,-1.843-j*.456,.53,.041,.451,(i+j)%2?jet:cream,board)
      }
   }
}
function banking(p,w){
   const {G,box:B,pill:P,sign:label,fine}=p
   const steelBlue=0x546576,desk=0xa49486,ash=0xe3ddd0
   B(0,-.021,-5.581,w-.011,.217,11.138,ash,tile)
   B(0,4.736,-5.575,w-.027,.198,11.154,pearl,shopFit)
   B(-w*.5+.103,2.16,-5.49,.12,4.962,11.088,ash,shopFit)
   B(.028,2.183,-11.089,w-.063,4.941,.134,steelBlue,shopFit)
   B(-w*.5+.197,3.467,-5.517,.193,1.014,7.272,red,shopFit)
   label(10,-w*.5+.301,3.462,-4.911,4.912,.867,H)
   for(let j=0;j<5;j++){
      const z=-1.148-j*2.112
      for(let x of [-2.483,0,2.483]){
         B(x,4.537,z,1.901,.157,.473,steel,metal)
         B(x,4.439,z,1.754,.072,.379,0xfef3da,lamp)
      }
   }
   // Piers carry the arcades above the branch.
   for(let z of [-3.271,-8.337]){
      P(2.431,2.331,z,.311,4.667,.312,pearl,metal)
      P(2.43,.421,z,.363,.722,.357,steel,metal)
   }
   function atm(x,z,i){
      G(x,0,z,-.149,()=>{
         B(0,1.314,0,1.064,2.398,.711,steelBlue,shopFit)
         B(0,1.41,.379,.921,2.152,.143,ash,shopFit)
         B(0,1.964,.446,.911,.225,.055,red,shopFit)
         label(31,0,1.96,.487,.818,.19)
         B(0,1.541,.494,.639,.461,.127,jet,metal,0,-.163)
         B(0,1.557,.566,.533,.349,.027,i?0x9ccad2:0x4785a7,lamp,0,-.163)
         B(0,1.058,.589,.75,.111,.321,steel,metal)
         B(.129,1.12,.591,.265,.037,.189,iron,metal)
         B(0,.738,.473,.429,.061,.059,jet,metal)
         if(fine)for(let j=0;j<4;j++)B(-.369,1.392+.083*j,.494,.051,.029,.069,j===0?red:steel,metal)
      })
   }
   atm(.219,-2.835,1);atm(1.546,-2.689,0)
   for(let j=0;j<3;j++){
      const z=-5.011-2.168*j
      B(-1.588,.45,z,1.916,.76,1.06,desk,board)
      B(-1.596,.883,z,2.113,.111,1.171,white,shopFit)
      B(-1.696,1.15,z,.048,.481,.055,jet,metal)
      B(-1.69,1.411,z,.593,.357,.066,iron,metal,0,-.087)
      B(-.235,.571,z,.677,.39,.653,steelBlue,cloth)
      P(-.234,.335,z,.079,.473,.079,tin,metal)
      P(-.234,.119,z,.587,.047,.566,steel,metal)
      B(.053,.882,z,.157,.62,.688,steelBlue,cloth)
   }
   B(1.292,2.539,-10.896,3.72,.841,.099,graphite,shopFit)
   label(10,1.292,2.54,-10.836,3.417,.773)
}
function fifteenth(p,w){
   const {k,G,box:B,pill:P,sign:label,phase,pane,face:F,low,fine}=p
   const [,X,Z,a]=plots[2],c=cos(a),s=sin(a)
   const street=t=>k.height(X-c*(t+25.267)-s*w,Z+s*(t+25.267)-c*w)-14.264
   const edge=0x293340,black=0x161b27,glassEdge=0x748184,buff=0xc2ad92
   const dx=5.61,yTop=5.328
   // A single jamb between bays. The former pair of end posts sat
   // within a fraction of a millimetre of one another at each return.
   for(let i=0;i<=9;i++){
      if(i===0||i===7)continue
      const x=(i-4.5)*dx,y=street(x)
      B(x,(5.38+y)*.5,.021,.156,6.018-y,.192,black,metal)
      B(x,(4.781+y)*.5,.141,.043,5.271-y,.076,glassEdge,metal)
   }
   B(0,5.821,.013,50.516,1.095,.338,jet,metal)
   label(10,-20.769,5.872,.211,4.064,.782)
   if(low)label(11,14.295,5.788,.211,4.813,.664)
   const X0=14.025
   for(let i=0;i<9;i++){
      const x=(i-4)*dx,y=street(x),h=yTop-y
      if(low){
         F(x,y+.472*h,-.067,5.508,h+.417,bay,retail,7)
         continue
      }
      if(i===6||i===7)continue
      B(x,y+.056,-.012,5.527,.802,.19,grate,metal)
      if(i===8){
         B(x,1.211,-.209,5.474,8.232,.156,grate,louver)
         B(x,y+1.828,-.054,2.863,4.034,.141,black,metal)
         for(let j=0;j<19;j++)B(x,y+.229+.17*j,.037,2.315,.057,.099,steel,metal)
         B(x,y+3.842,.027,2.731,.095,.121,0xd4bb91,lamp)
         continue
      }
      for(let j=-1;j<=1;j++){
         const X=x+j*1.807
         if(i<2)pane(X,y+.53*h,-.034,1.748,h-.158)
         else F(X,y+.526*h,-.053,1.764,h-.129,0x304252,curtain,7)
         if(j> -1)B(X-.907,y+.53*h,.007,.066,h-.044,.133,edge,metal)
         if(i<2)for(let m of [.978,1.13])B(X,m,.029,1.728,m<1?.062:.021,.012,pearl,metal)
         if(i>=2&&fine){
            B(X,y+.617,.021,1.759,.173,.093,steel,metal)
            B(X,y+.529,.027,1.739,.036,.068,tin,metal)
         }
      }
      B(x,y+3.362,.057,5.416,.077,.146,black,metal)
   }
   if(low)return
   phase(function lobbyAndCanopy(){G(X0,street(X0),0,0,()=>{
      const iron=0x292b2d,walnut=0x533021,ochre=0xad8454
      const cylinder=(...v)=>p.item('drum',...v.slice(0,8),-1,...v.slice(8))
      B(0,2.173,-5.419,11.106,6.833,.203,walnut,board)
      for(let sign of S){
         B(sign*5.471,2.418,-2.67,.173,7.023,5.473,walnut,board)
         B(sign*4.111,.146,-.013,2.862,.993,.204,iron,metal)
         pane(sign*4.141,3.196,-.074,2.721,5.436)
         B(sign*4.157,3.56,.019,2.695,.071,.129,grate,metal)
         B(sign*2.751,2.782,.034,.165,6.869,.233,edge,metal)
         B(sign*1.569,1.581,-.143,.117,3.477,.136,tin,metal)
         pane(sign*2.113,1.491,-.152,.987,2.943)
         P(sign*2.351,1.197,-.047,.044,.751,.044,steel,metal)
         if(fine)for(const y of [.897,1.458])B(sign*2.353,y,-.091,.039,.047,.151,steel,metal)
         // Solid wood circular panels behind the concierge desk.
         cylinder(sign*2.719,1.651,-5.124,2.563,.314,2.555,ochre,board,0,H)
         cylinder(sign*2.717,1.657,-4.927,2.024,.157,2.035,walnut,board,0,H)
         for(let j=0;j<10;j++){
            const t=tau*j/10
            P(sign*2.713+sin(t)*1.123,1.657+cos(t)*1.123,-4.934,.091,.047,.092,gilt,metal,0,H)
         }
         B(sign*4.833,2.136,-4.983,.216,.743,.281,amberShop,lamp)
      }
      B(0,-.039,-2.581,11.104,.221,5.327,0xbfac93,marble)
      B(0,4.926,-2.668,11.137,.194,5.523,0xc7b699,shopFit)
      B(0,5.516,-.027,11.103,1.217,.181,edge,metal)
      B(0,4.027,-.093,5.348,1.779,.078,black,metal)
      label(11,0,4.379,.061,5.11,.684)
      B(0,3.228,1.112,6.23,.251,2.394,iron,metal)
      for(let j=-3;j<=3;j++)for(let t=0;t<3;t++){
         B(j*.856,3.079,.347+.721*t,.794,.059,.679,0xf9e8cd,lamp)
      }
      B(0,3.198,2.314,6.291,.31,.105,glassEdge,metal)
      for(let sign of S)B(3.112*sign,3.214,1.106,.119,.287,2.385,glassEdge,metal)
      // Three static wings behind a segmented revolving-door drum.
      B(0,.172,-.287,5.314,.198,.91,stone,marble)
      G(-.142,0,-1.07,0,()=>{
         cylinder(0,.328,0,2.501,.103,2.501,iron,metal)
         cylinder(0,2.898,0,2.587,.237,2.596,iron,metal)
         cylinder(0,2.794,0,2.313,.062,2.312,amberShop,lamp)
         P(0,1.53,0,.116,2.556,.118,glassEdge,metal)
         for(let n=0;n<3;n++)G(0,0,0,.161+n*tau/3,()=>{
            G(0,0,.613,H,()=>pane(0,1.531,0,1.117,2.323))
            B(0,1.153,.62,.073,.081,1.103,glassEdge,metal)
            P(0,1.537,1.146,.053,2.337,.053,silver,metal)
         })
         for(let sign of S)for(let j=-2;j<=2;j++)G(0,0,0,sign*H+.317*j,()=>{
            pane(0,1.547,1.224,.398,2.489)
            if(j%2===0)P(.182,1.519,1.218,.029,2.431,.031,tin,metal)
         })
      })
      B(.104,.639,-3.989,2.902,1.117,.708,walnut,cloth)
      B(.105,1.239,-3.972,3.041,.107,.782,buff,marble)
      // The building's carved vault-door panels flank a dark concierge
      // desk. Narrow bronze seams, upholstered panels and an inset floor.
      for(let s of S)G(s*2.716,1.656,-4.759,0,()=>{
         P(0,0,.041,.321,.126,.318,bronze,metal,0,H)
         P(0,0,.111,.174,.063,.173,gilt,metal,0,H)
         for(let j=0;j<7;j++){
            const a=tau*j/7
            B(sin(a)*.376,cos(a)*.376,0,.037,.672,.071,ochre,metal,0,0,-a)
            P(sin(a)*.733,cos(a)*.733,.026,.093,.163,.094,gilt,metal,0,H)
         }
         B(s*.793,.013,-.054,.113,1.676,.078,buff,board)
      })
      for(let i=0;i<16;i++)B((i-7.5)*.17,.647,-3.622,.013,.912,.042,iron,board)
      cylinder(0,.103,-2.808,2.316,.046,1.114,0x312b25,marble)
      cylinder(0,.139,-2.808,2.032,.039,.932,0xb89469,marble)
      cylinder(0,.157,-2.811,1.898,.036,.814,0x312b25,marble)
      P(-.79,1.456,-3.931,.175,.339,.171,white,marble)
      for(let i=0;i<7;i++){
         const x=-.791+sin(5*i)*.159,z=-3.948+cos(5*i)*.149,y=1.734+.233*sin(i*1.33)**2
         p.rod(-.79,1.517,-3.931,x,y,z,.009,0x4f6732,shopFit)
         p.ball(x,y,z,.112,.116,.126,i%3?0xd3a766:0xeddfc9,shopFit)
      }
      for(const x of [.182,.852])B(x,1.469,-3.978,.496,.271,.054,iron,metal)
      for(let i=-3;i<=3;i++)P(i*1.461,4.782,-2.409,.207,.069,.216,amberShop,lamp)
      const garden=window.CityBotanical?.(k,{name:'Tiffany • vestibule planters',seed:701093})
      for(let sign of S){
         const x=sign*2.701,y=street(X0+x)-street(X0)
         B(x,y+.424,.247,.569,.861,.517,glassEdge,metal)
         B(x,y+.854,.241,.607,.093,.557,tin,metal)
         B(x,y+.903,.241,.537,.022,.481,walnut,board)
         garden?.add(2,x,y+.879,.246,.731,.824,0x658048,{aspect:.883})
         G(sign*3.717,0,-2.914,-sign*.841,()=>{
            B(0,.313,0,1.07,.402,.877,0xe3d6bf,cloth)
            B(0,.741,-.312,1.143,.633,.331,0xddccb3,cloth,0,-.143)
            for(const side of S)B(side*.475,.593,.008,.219,.396,.871,0xe4d8c7,cloth)
         })
      }
      garden?.flush()
   })})
}
// 15 West. Alternating deep and hairline floor bands retain the
// 19th-century bay rhythm under an all-glass outer envelope. The measured
// tier stack steps from the 30 m podium to the two overhanging duplexes.
function tiffany(p){
   const {G,box:B,face:F,item:I,phase,low,fine}=p
   const w=23.839,h=29.955,ink=0x161b27,frame=0x28313d
   function panels(key,width,y0,y1,n,wide=false){
      const step=width/n,height=y1-y0
      B(0,(y0+y1)*.5,-.173,width-.035,height,.214,ink,metal)
      for(let i=0;i<n;i++){
         const x=step*(i+.5-n*.5)
         if(low){
            F(x,y0+height*.5,.013,step-.058,height-.121,bay,curtain,key)
         }else{
            for(let j=0;j<3;j++){
               const width=(j===1?.226:.383)*step
               const u=x+(j-1)*.308*step
               F(u,y0+height*.5,.013,width-.021,height-.08,j===1?bay:blue,curtain,key)
               if(!wide&&j!==1)B(u,y0+height*.5,.052,.027,height,.073,frame,metal)
            }
            for(let s of S)B(x+s*.116*step,y0+height*.5,.069,.079,height,.082,ink,metal)
            for(let v of [.295,.703])B(x,y0+height*v,.071,.239*step,.061,.087,ink,metal)
         }
         B(x-step*.5,y0+height*.5,.032,low?.049:.038,height,.136,ink,metal)
      }
   }
   phase(function facingPark(){
      if(low)B(-9.632,13.371,-11.934,18.969,32.489,23.481,ink,metal)
      else{
         B(-9.632,17.41425,-11.934,18.969,24.4025,23.481,ink,metal)
         B(-13.223,1.297,-9.162,11.742,7.965,17.842,ink,metal)
      }
      B(-25.313,13.474,-16.646,12.556,32.521,14.153,graphite,metal)
      if(low)B(-41.179,13.62,-15.727,19.079,32.548,15.672,graphite,bond)
      else{
         B(-41.179,17.653,-15.727,19.079,24.482,15.672,graphite,bond)
         B(-41.155,1.153,-12.737,19.045,8.443,9.653,graphite,bond)
      }
      B(-42.758,2.137,-3.921,20.413,8.877,7.914,mill,bond)
      B(-26.274,1.988,-4.704,16.981,8.872,9.701,ink,metal)
      B(-51.031,13.096,-14.913,1.327,32.761,14.694,mill,bond)
      B(-23.513,29.631,-16.742,47.011,.61,13.987,grate,metal)
      B(-9.501,29.588,-5.431,18.914,.707,10.672,iron,metal)
      G(0,0,-w*.5,H,()=>{
         const bayW=w/5

         for(let i=0;i<4;i++){
            const a=6.167+5.899*i,b=a+5.909
            panels(2,w,a,b,5)
            const major=i!==2
            B(0,b+.015,.144,w,major?.692:.098,major?.513:.071,ink,metal)
            if(!low&&major)B(0,b-.212,.391,w-.188,.043,.116,frame,metal)
            if(i<2){
               // Cast-iron colonnade read through smoked glazing.
               for(let j=0;j<5;j++){
                  const x=(j-2)*bayW
                  I('arc',x,b-2.238,.046,bayW*.871,1.996,.053,0x2b3843,metal)
                  for(let s of S)B(x+s*bayW*.426,a+1.842,.026,.084,3.812,.098,0x29323e,metal)
               }
            }
         }
         for(let s of S)B(s*(w*.5-.134),14.47,.097,.246,31.127,.413,graphite,metal)
      })
   })
   phase(function shopWindows(){G(0,0,-w*.5,H,()=>tiffanyStreet(p,w))})
   phase(function facingFifteenth(){
      G(-25.267,.014,-w,PI,()=>{

         for(let i=0;i<4;i++){
            const a=6.195+5.899*i,b=a+5.877
            panels(7,50.513,a,b,9)
            B(0,b,.101,50.494,i===2?.116:.57,i===2?.084:.364,ink,metal)
         }
      })
   })
   phase(function sideEntrance(){G(-25.267,.014,-w,PI,()=>fifteenth(p,w))})
   function prism(x0,z0,x1,z1,y0,y1,count,south=false,balcony=false,baseOnly=false){
      const w=z1-z0,len=x1-x0,x=(x1+x0)*.5,z=(z1+z0)*.5
      const floor=(y1-y0)/count
      B(x,(y1+y0)*.5,z,len-.196,y1-y0-.084,w-.191,graphite,metal)
      B(x,y1,z,len+.287,.549,w+.286,ink,metal)
      if(baseOnly)return
      function section(a){
         const east=a===H,span=east?w:len
         G(east?x1:x,east?0:a===0?.027:.019,east?z:a===0?z1:z0,a,()=>{
            for(let j=0;j<count;j++){
               panels(east?2:a===0?6:7,span,y0+floor*j,y0+floor*(j+1),max(1,round(span/4.766)),true)
               if(j)B(0,y0+floor*j,.069,span,.089,.099,graphite,metal)
            }
            for(let s of S)B(s*(span*.5-.098),(y1+y0)*.5,.069,.176,y1-y0,.239,iron,metal)
            if(balcony){
               B(0,y0+.032,.497,span+.473,.637,1.735,ink,metal)
               B(0,y0+1.129,1.227,span+.176,.887,.063,steel,metal)
               F(0,y0+1.144,1.269,span+.161,.787,blue,curtain,east?2:7)
               if(!low)for(let j=0;j<ceil(span/1.512);j++)
                  B(-span*.5+j*1.512,y0+1.096,1.269,.036,1.161,.101,silver,metal)
            }
         })
      }
      section(H);section(PI);if(south)section(0)
   }
   phase(function terraces(){
      prism(-15.161,-20.942,.002,-10.452,29.978,37.284,2,false,true)
      prism(-19.125,-10.452,-3.131,-.083,30,37.314,2,true)
      prism(-31.518,-23.801,-15.281,-9.601,30,37.265,2,false,false,true)
      prism(-50.383,-23.781,-47.099,-12.88,30,37.252,2,false,false,true)
      prism(-46.993,-18.843,-31.602,-12.761,30,37.258,2,false,false,true)
      prism(-31.587,-20.913,-3.101,-10.469,37.294,45.392,2,false,true)
      prism(-19.107,-10.463,-6.853,-.018,37.289,45.385,2,true)
      prism(-22.689,-17.633,-6.861,-.063,45.368,52.911,2,true,true)
      prism(-31.525,-16.396,-22.718,-9.573,45.346,52.889,2,false,false,true)
      plant(p,-22.021,53.032,-12.989,18.782,6.734,4.217)
      plant(p,-18.374,57.188,-11.448,6.873,3.635,2.376)
      if(!low)for(let j=0;j<11;j++){
         let z=-.754-j*.79
         B(-1.342,30.634,z,1.213,.843,.672,grate,metal)
         for(let t of S)p.ball(-1.381+t*.331,31.03+.643*abs(sin(j*.756)),z,.981,1.086,.968,j%2?0x476532:0x365028)
      }
   })
}
// Rookie USA occupied the corner across 15th. Fit the two-story
// office entrance, seven 15th Street retail bays and the service end
// individually to the pavement as the cross street descends.
function nineteenBay(p,east,i,x,w){
   const {G,k,box:B,sign:label,face:F,pill:P,pane,low,fine}=p
   const office=east&&i===2,service=!east&&i<2,entry=office||(east?i===1:i===2)
   const edge=w*.5,frame=0x454b52,black=0x191b1d,azure=0x143d77,granite=0x24262a
   G(x,0,0,0,()=>{
      const m=k.frame().elements
      const floor=k.height(m[12]+m[8],m[14]+m[10])-m[13],h=3.611-floor,mid=floor+h*.5
      const outer=office?granite:service?slate19:azure
      B(0,4.134,.011,w-.044,1.044,.299,outer,metal)
      B(0,4.598,.087,w-.033,.129,.183,jet,metal)
      B(0,3.632,.046,w-.029,.108,.242,iron,metal)
      if(office)label(12,0,4.133,.184,w-.236,.739)
      else if(!service&&((east&&!entry)||(!east&&(i===2||i===5||i===8))))label(13,0,4.125,.184,w-.674,.853)
      if(low){
         F(0,mid,-.043,w-.069,h,bay,retail,east?3:8)
         return
      }
      if(service){
         B(0,mid,-.124,w-.084,h+.417,.138,slate19,louver)
         if(i===0){
            B(0,floor+1.284,-.023,w-.771,2.548,.152,graphite,metal)
            for(const s of S){
               B(s*.731,floor+1.264,.081,1.418,2.444,.063,steel,metal)
               P(s*.193,floor+1.079,.188,.037,.462,.036,silver,metal)
            }
            label(55,.776,floor+1.757,.123,.721,.229)
         }else{
            for(let n=0;n<17;n++)B(0,floor+.229+n*.211,.016,w-.196,.057,.128,steel,metal)
            B(0,3.091,.034,2.433,.104,.107,amberShop,lamp)
         }
         return
      }
      for(const s of S){
         B(s*(edge-.073),mid,-.012,.111,h+.066,.182,frame,metal)
         B(s*(edge-.148),mid,.098,.028,h-.061,.067,tin,metal)
      }
      if(entry){
         const width=office?2.43:2.853,d=width*.5
         B(0,floor+.043,-.084,w-.133,.141,.894,granite,marble)
         B(0,floor+.116,-.629,width-.173,.018,.881,iron,louver)
         B(0,floor+2.672,-.084,width+.193,.227,.341,black,metal)
         const above=(3.727+floor+2.596)*.5
         B(0,above,-.137,w-.117,3.567-floor-2.723,.126,office?granite:navy19,office?marble:shopFit)
         label(office?58:53,0,above,-.061,width-.181,.591)
         for(const s of S){
            const x=d*s,z=-.171
            B(x,floor+1.293,z,.109,2.582,.154,frame,metal)
            pane(x*.5,floor+1.356,z,d-.073,2.402)
            B(x*.507,floor+.226,z+.011,d-.051,.182,.117,frame,metal)
            B(.041*s,floor+1.271,z,.052,2.529,.093,frame,metal)
            B(x*.511,floor+2.498,z+.018,d-.027,.127,.101,steel,metal)
            P(.174*s,floor+1.23,z+.187,.034,.816,.035,office?gilt:silver,metal)
            for(let y of [.937,1.534])B(.176*s,floor+y,z+.126,.046,.029,.121,steel,metal)
            const bay=(edge-d-.072),X=s*(edge+d)*.5
            if(office){
               B(X,mid,-.016,bay,h+.035,.409,granite,marble)
               B(X,floor+1.532,.211,bay*.714,.456,.073,s>0?gilt:iron,metal)
               label(s>0?59:55,X,floor+1.531,.264,bay*.625,s>0?.354:.173)
               if(s<0)for(let u of S)P(X+.116*u,floor+.712,.279,.173,.136,.172,red,metal,0,H)
            }else{
               pane(X,mid,-.063,bay-.064,h-.042)
               B(X,floor+1.137,.029,bay-.066,.105,.039,steel,metal)
            }
         }
         return
      }
      B(0,(floor+.183)*.5,-.217,w-.144,abs(floor)+.22,.211,navy19,shopFit)
      const n=3,span=(w-.244)/n
      B(0,floor+.079,.044,w-.154,.308,.163,frame,metal)
      B(0,floor+.258,.089,w-.205,.061,.131,tin,metal)
      for(let j=-1;j<=1;j++){
         const q=span*j
         pane(q,mid+.071,-.059,span-.037,h-.141)
         if(j!==-1)B(q-span*.5,mid,.011,.056,h,.137,black,metal)
         if(fine&&Math.abs(j)===1)B(q,floor+.901,-.025,span-.187,.029,.024,pearl,metal)
      }
      B(0,3.341,-.221,w-.322,.064,.111,amberShop,lamp)
   })
}
const slate19=0x42444a,navy19=0x0c2451
function sportsFloor(p){
   const {k,G,box:B,pill:P,ball,item:I,sign:label,phase,fine}=p
   const black=0x1b2028,slate=0x57575a,navy=0x183972,blue=0x1961a7,ash=0xe0dad0
   const maple=0xb89169,clay=0xd16a29,apricot=0xe7973a,whiteLED=0xfaffe7
   const dx=43.202/9
   const shirts=[0x174c77,0xb93d25,0x231f27,0xd0ccc4,0x93afdf]
   phase(function sneakerHall(){
      B(-14.258,.004,-7.473,28.296,.158,14.797,maple,board)
      B(-17.02,4.301,-7.462,33.934,.38,14.757,black,shopFit)
      B(-17.069,1.975,-14.924,34.023,4.786,.15,blue,shopFit)
      B(-33.81,1.771,-7.64,.211,5.643,14.965,slate,metal)
      B(-38.464,1.417,-7.719,9.217,6.223,15.036,grate,bond)
      for(let j=0;j<3;j++){
         const z=-1.231-j*4.551
         B(-16.909,3.92,z,33.294,.083,.076,steel,metal)
         for(let n=0;n<12;n++){
            const x=-1.566-n*2.764
            B(x,3.851,z,2.051,.057,.129,(j+n)%4?whiteLED:amberShop,lamp)
            if(fine)P(x+1.128,3.721,z,.164,.258,.166,tin,metal,0,-.519)
         }
      }
      for(let j=0;j<5;j++){
         const x=-(j+2)*dx
         B(x,2.124,-6.951,.283,4.291,.261,steel,metal)
         B(x,1.469,-6.934,.426,2.814,.421,navy,shopFit)
         B(x,2.403,-6.922,.454,.087,.453,apricot,shopFit)
      }
      // Outward apron is divided into flags, including the sloped
      // storefront transition at the 15th Street doors.
      const m=k.frame().elements
      const rise=x=>k.height(m[12]+x*m[0]+m[8]*.663,m[14]+x*m[2]+m[10]*.663)-m[13]
      for(let j=0;j<30;j++){
         const span=43.2/30,x=-(j+.5)*span
         const a=rise(x-span*.5),b=rise(x+span*.5)
         B(x,(a+b)*.5-.101,.543,span-.008,.248,1.041,0x969184,tile,0,0,atan2(b-a,span))
      }
      for(let j=0;j<12;j++)B(.605,-.137,-(j+.5)*1.277,1.168,.317,1.266,0x93918b,tile)
      B(.613,-.132,.529,1.156,.307,1.069,0xa3a097,tile)
      B(-31.068,-1.108,-5.96,5.626,.281,11.917,ash,tile)
      for(let j=0;j<=7;j++)B(-28.443-j*.28,-.052-j*.133,-5.913,.286,.227,3.529,j%2?tin:pearl,shopFit)
   })
   phase(function graniteLobby(){
      G(-3.13,0,-12.755,H,()=>{
         B(0,1.979,-2.678,4.889,4.135,.137,0x70553d,board)
         B(2.344,1.962,-.018,.138,4.118,5.601,0x454140,marble)
         B(-2.346,1.954,-.019,.132,4.189,5.579,0x675544,board)
         P(0,3.213,.176,.647,.169,.649,0xffeaad,lamp)
         P(0,3.619,.177,.037,.797,.042,gilt,metal)
         for(let j=-2;j<=2;j++)B(j*.881,2.456,-2.577,.033,3.265,.071,gilt,metal)
         B(0,1.426,-2.439,1.693,2.761,.114,steel,metal)
         B(0,1.425,-2.353,.029,2.757,.048,iron,metal)
         label(57,0,3.03,-2.432,.826,.249)
         B(.876,.634,-.058,1.773,1.146,.716,graphite,marble)
         B(.876,1.264,-.069,1.897,.137,.793,bronze,metal)
         B(.782,1.509,-.045,.462,.303,.059,black,metal)
      })
   })
   // Four-sided miniature scoreboard in the main room. Storefronts
   // remain visual, including the modelled escalator beyond the court.
   const darkGate=0x4f594e
   phase(function arena(){
      G(-5.091,0,-4.607,.244,()=>{
         B(0,3.147,0,2.246,1.247,2.247,black,metal)
         for(let j=0;j<4;j++)G(0,0,0,j*H,()=>{
            label(52,0,3.161,1.148,2.183,.924)
            B(0,2.533,1.106,2.184,.093,.069,blue,lamp)
            B(0,3.756,1.108,2.201,.055,.073,apricot,lamp)
         })
         P(0,3.952,0,.161,.557,.163,tin,metal)
         P(0,.111,0,3.256,.036,3.26,navy,shopFit)
         P(0,.138,0,3.041,.028,3.041,maple,board)
      })
      G(-13.976,0,-9.393,H,()=>{
         for(let n=0;n<14;n++){
            B(0,.13+n*.221,-.342*n,1.267,.191,.371,steel,metal)
            B(0,.236+n*.221,.117-.342*n,1.238,.029,.052,apricot,shopFit)
         }
         for(const s of S){
            B(s*.721,1.956,-2.267,.119,1.03,5.733,darkGate,metal,0,.575)
            B(s*.722,2.347,-2.19,.134,.102,5.723,black,metal,0,.575)
         }
      })
      B(-11.534,1.967,-14.546,7.319,2.919,.174,navy,shopFit)
      label(53,-11.518,2.212,-14.427,6.914,1.626)
      for(let j=0;j<4;j++){
         B(-12.78,.302+j*.284,-10.622-j*.594,5.478,.219,.692,j%2?navy:maple,shopFit)
      }
      B(-23.192,.103,-8.646,6.244,.032,8.151,0x486643,cloth)
      for(const s of S)B(-23.192+s*2.762,.133,-8.647,.068,.029,7.028,ash,shopFit)
      B(-23.18,.137,-8.661,5.506,.034,.061,ash,shopFit)
   })
   function display(x,z,a,j,y=.107){
      G(x,y,z,a,()=>{
         const side=j%2?1:-1
         B(0,.238,.021,3.164,.436,.863,navy,shopFit)
         B(0,.472,.016,3.212,.061,.864,j%2?maple:ash,shopFit)
         B(0,.338,.454,3.037,.047,.038,apricot,shopFit)
         B(.794*side,1.523,-.179,1.491,2.183,.156,j%2?blue:black,shopFit)
         label(j%2?56:54,.791*side,2.167,-.082,1.421,.411)
         for(let i=0;i<3;i++){
            const h=.597+.464*i
            B(.801*side,h,.068,1.376,.045,.391,ash,shopFit)
            for(let q=0;q<3;q++){
               const X=(.361+q*.437)*side,c=shirts[(i+q+j)%shirts.length]
               if(i===1){
                  B(X,h+.061,.106,.291,.038,.11,ash,shopFit)
                  I('trainer',X,h+.09,.104,.296,.237,.114,c,shopFit)
               }else{
                  B(X,h+.116,.073,.339,.139,.244,c,cloth)
                  B(X,h+.193,.063,.357,.038,.246,ash,shopFit)
               }
            }
         }
         const X=-.826*side
         B(X,1.56,-.063,.051,2.113,.061,steel,metal)
         B(X,2.504,-.054,1.324,.041,.061,pearl,metal)
         for(let i=0;i<3;i++){
            const q=X+(i-1)*.333
            B(q,2.401,-.034,.022,.216,.026,steel,metal)
            if(i===1)I('jersey',q,2.025,.054,.576,.713,.026,white,print,(j+i)%4)
            else I('jersey',q,1.928,-.081,.421,.643,.026,white,print,(j+i+1)%4)
         }
         for(let l=0;l<2;l++){
            B(X+.311,l*.088+.558,.129,.378,.081,.357,shirts[(l+j+1)%5],cloth)
            if(!l)ball(X-.258,.679,.127,.318,.318,.318,j%2?clay:ash,cloth)
         }
      })
   }
   phase(function westSports(){
      display(-2.861,-1.103,0,0)
      display(-7.197,-1.109,0,1)
      display(-11.942,-1.13,0,2)
      display(-1.117,-3.251,H,3)
   })
   phase(function crossStreetSports(){
      for(let j=0;j<3;j++)display(-(j+3.5)*dx,-1.217,0,4+j)
      for(let j=0;j<2;j++)display(-(j+4)*dx,-4.268,0,7+j)
   })
}
// 19 West. The office plan has 31 sash windows across both returns.
// Grouped threes, corner corbels and a projecting green copper cornice.
function nineteen(p){
   const {G,box:B,pill:P,phase,low,fine}=p
   const ivory=0xe6dccc,pin=0xc7bcac
   phase(function nineteenBody(){
      if(low)B(-21.678,21.093,-7.729,43.02,46.202,15.183,limestone,ashlar)
      else B(-21.678,24.387,-7.729,43.02,39.614,15.183,limestone,ashlar)
      B(-21.605,44.557,-7.674,43.094,.71,15.244,grate)
      plant(p,-34.796,44.926,-9.488,11.798,8.467,3.396)
      plant(p,-12.576,44.927,-8.283,5.932,5.375,2.585)
      if(!low){
         for(let i=0;i<8;i++){
            const x=-15.037-i*1.463
            B(x,45.478,-5.43,1.26,1.093,2.037,steel,louver)
            P(x,46.113,-5.457,.913,.183,.89,grate,metal)
         }
      }
   })
   function face(east,start,end){
      const count=east?[2,3,2]:[2,3,3,3,2,3,3,3,2]
      const w=east?15.329:43.202,n=count.length,d=w/n,key=east?3:8
      G(east?0:-w*.5,east?.018:0,east?-w*.5:0,east?H:0,()=>{
         if(!start){
            for(let [y,h,z,c,t] of [
               [4.889,.372,.471,grate,metal],[5.138,.133,.548,iron,metal],
               [8.681,.184,.517,stone,floral],[8.912,.282,.873,limestone],[9.154,.184,.93,pin],
               [35.997,.256,.444,pin,floral],[36.283,.238,.694,bone],[36.493,.168,.916,pin],
               [39.919,.189,.379,bone,floral],[42.996,.287,.411,bone,floral],[43.305,.334,.673,ivory],
               [43.606,.267,.99,pine,metal],[44.461,.233,1.361,graphite,metal],
               [44.781,.412,1.504,pine,metal],[45.018,.127,1.607,grate,metal]
            ])stringcourse(p,w,y,h,z,c,t)
            bracket(p,w,44.217,n*4,1.159,pine,verdigris)
            for(let i=0;i<=n;i++){
               const edge=i===0||i===n
               const x=d*(i-n*.5)+(i===0?.217:i===n?-.217:0)
               B(x,2.752,.023,edge?.718:.766,11.512,.359,ivory,ashlar)
               B(x,-.606,.042,.781,2.613,.449,0x9a9084,marble)
               B(x,22.511,-.003,.718,26.712,.408,ivory,ashlar)
               B(x,39.682,.023,.803,6.328,.426,ivory,ashlar)
               if(!low){
                  for(let s of S){
                     P(x+s*.221,6.618,.197,.123,2.654,.147,limestone,floral)
                     P(x+s*.166,39.834,.214,.203,5.998,.181,limestone,quarry)
                  }
                  for(let y of [5.164,7.924,35.677,36.954,42.484])capitals(p,x,y,.194,.904,.527,ivory)
                  B(x,42.121,.342,.597,.916,.327,stone,floral)
                  B(x,42.813,.326,.708,.277,.499,bone,cast)
               }
            }
         }
         for(let i=start;i<end;i++){
            const x=d*(i+.5-n/2)
            nineteenBay(p,east,i,x,d-.716)
            sash(p,key,x,5.247,d-.752,3.066,0,2,iron)
            const slots=count[i],pitch=(d-.845)/slots
            for(let m=0;m<slots;m++){
               const u=x+(m+.5-slots*.5)*pitch,span=pitch*.812
               for(let j=0;j<10;j++){
                  const y=9.371+j*3.376+(j>7?.572:0)
                  const arch=j===9?span*.5:0
                  sash(p,key,u,y,span,j===9?2.534:2.492,arch)
                  if(arch)reveal(p,u,y+2.534-arch,span,2.534-arch,bone,limestone)
                  if(!low&&j<9){
                     B(u,y+2.889,-.033,span+.082,.491,.179,j===8?limestone:pin,j===8?floral:cast)
                     if(fine&&j===8)for(let t of S)B(u+t*span*.359,y+2.91,.077,.186,.394,.157,bone,floral)
                  }
                  if(fine&&j%3===1&&(i*3+j*7+m)%11===1)ac(p,u,y+.273,.143,.791)
               }
               if(m&&!low)B(u-pitch*.5,22.48,.034,.161,26.73,.207,ivory,quarry)
            }
         }
      })
   }
   if(!low)sportsFloor(p)
   phase(function nineteenEast(){face(true,0,3)})
   for(let i=0;i<9;i+=3)phase(function nineteenSouth(){face(false,i,i+3)})
}
// 30-foot storefront, 16-foot ceiling. The narrow door on the right
// belongs to the building. Recess both entrances behind the two columns.
// The sidewalk stays flat under the projecting glazed bay.
function candyFront(p){
   const {box:B,pill:P,item:I,ball,sign:mark,face:F,pane,low,fine}=p
   const c=0xe1d3bb,reed=0xab8762,base=0x423b30,dark=0x171612,lit=0xffe6b6
   const brass=0xc69252,header=0x432b1e
   B(0,3.979,.306,6.283,1.027,.224,header,metal)
   B(0,4.382,.487,6.279,.084,.346,bronze,metal)
   B(0,3.614,.464,6.267,.116,.305,base,metal)
   B(-.773,3.986,.482,4.483,.786,.213,header,metal)
   mark(16,-.783,3.988,.604,4.391,.726)
   mark(61,2.328,3.993,.456,1.316,.32)
   for(let s of S){
      const x=s*3.839
      B(x,2.102,.017,1.423,5.333,.509,c,ashlar)
      B(x,.24,.101,1.52,1.257,.524,base,marble)
      B(x,.747,.154,1.526,.293,.506,reed,quarry)
      B(x,.927,.183,1.463,.096,.587,c,quarry)
      B(x,3.846,.121,1.489,1.013,.637,c,floral)
      capitals(p,x,4.427,.331,1.483,.167,bone)
      if(!low){
         B(x,2.064,.267,1.262,1.977,.098,0xcebfa4,floral)
         B(x,2.092,.294,.824,1.648,.092,c,quarry)
         for(let u of S){
            const X=x+u*.572
            B(X,2.047,.339,.154,2.129,.132,stone,floral)
            B(X,2.093,.417,.044,2.251,.056,bone,quarry)
            ball(x+u*.312,3.661,.425,.574,.622,.443,c,floral)
            I('rose',x+u*.319,3.744,.641,.31,.346,.053,reed,floral)
            P(x+u*.197,4.134,.527,.127,.318,.137,stone,floral)
         }
         capitals(p,x,3.177,.316,1.336,.187,bone,reed)
         B(x,1.995,.354,.719,.627,.153,brass,metal)
         B(x,2.011,.437,.69,.571,.056,base,metal)
         if(s===1)mark(17,x,2.042,.474,.589,.442)
         else mark(16,x,2.061,.479,.632,.243)
         if(s===1){
            B(x,1.352,.366,.293,.367,.101,bronze,metal)
            for(let j=0;j<3;j++)B(x,1.264+.092*j,.427,.136,.036,.044,grate,metal)
         }else{
            P(x,.594,.493,.203,.392,.203,red,metal,0,H)
            mark(55,x,.381,.377,.611,.221)
         }
      }
      const post=s*1.573
      P(post,1.931,.377,.237,4.274,.237,reed,metal)
      P(post,3.892,.369,.286,.662,.306,c,floral)
      B(post,.46,.324,.357,1.243,.391,base,marble)
      capitals(p,post,4.272,.342,.675,.441,limestone)
      if(!low){
         for(const [h,r] of [[.183,.451],[.357,.423],[1.122,.421],[1.242,.344],[3.328,.263],[3.493,.366],[3.711,.453]])P(post,h,.377,r,.111,r,brass,metal)
         for(let i=0;i<6&&fine;i++){
            const a=PI*(i/5-.5)
            P(post+.113*sin(a),2.271,.381+.113*cos(a),.032,1.978,.032,tin,metal)
         }
      }
      // Recessed retail entrance to the left, residential vestibule
      // to the right with its own transom and stone threshold.
      const X=s*2.395
      B(X,.024,.063,1.391,.204,.964,base,marble)
      B(X,.087,.483,1.358,.149,.326,dark,louver)
      B(X,3.168,.265,1.436,.734,.181,dark,metal)
      mark(s>0?17:63,X,3.161,.376,1.264,.43)
      if(low){
         F(X,1.421,.223,1.407,2.817,bay,retail,11)
         continue
      }
      const style=s<0?dark:bronze
      for(let t of S){
         B(X+t*.647,1.482,.116,.124,2.772,.281,style,metal)
         B(X+t*.606,1.473,.276,.028,2.746,.069,tin,metal)
      }
      B(X,.266,.149,1.253,.245,.173,style,metal)
      B(X,2.768,.141,1.324,.146,.188,style,metal)
      B(X,1.083,.216,1.203,.118,.064,bronze,metal)
      pane(X,1.516,.146,1.177,2.442)
      const h=X-s*.387
      P(h,1.369,.338,.053,.771,.053,s>0?brass:silver,metal)
      for(let j of S)B(h,1.369+j*.282,.266,.044,.044,.152,tin,metal)
      B(X,.082,-.762,1.325,.089,1.284,dark,louver)
      B(X,2.824,-.022,1.356,.077,.213,steel,metal)
      B(X+.097,2.697,-.112,.614,.062,.186,lit,lamp)
      if(s<0){
         B(X+.257,1.717,.245,.457,.313,.02,jet,metal)
         mark(63,X+.256,1.723,.264,.424,.169)
      }
   }
   B(0,.208,.366,2.958,.898,.314,base,marble)
   B(0,.477,.439,2.704,.499,.201,bronze,metal)
   mark(19,0,.47,.554,2.587,.409)
   B(0,.792,.42,2.951,.176,.262,header,metal)
   B(0,3.482,.428,2.912,.208,.237,dark,metal)
   if(low){
      F(0,2.122,.39,2.921,2.714,bay,retail,11)
      return
   }
   pane(0,2.108,.351,2.874,2.683)
   for(let s of S){
      B(1.387*s,2.093,.438,.056,2.58,.126,bronze,metal)
      B(1.324*s,2.092,.447,.019,2.571,.116,brass,metal)
      P(s*1.989,3.53,.491,.132,.055,.148,lit,lamp)
   }
   B(0,3.327,.167,2.686,.044,.106,lit,lamp)
   for(let i=-3;i<=3;i++)B(i*1.31,-.063,.848,1.303,.184,.835,i%2?0xaca89d:0x9e978b,tile)
   for(const s of S)for(let j=0;j<4;j++){
      B(s*(2.446+(j%2-.5)*.582),.043,.912+(j>1?.111:-.111),.548,.039,.206,base,louver)
   }
}
function candyFloor(p){
   const {box:B,pill:P,item:I,rod,sign:mark,phase,G,fine}=p
   const base33=0x866b51,dark=0x141219,milk=0xf6ebda,hot=0xff379b,lime=0x96e336,berry=0x7a28bb
   const lemon=0xffd326,mint=0x27c5bc,aqua=0x259dd4,sand=0xba8357,brass=0xc69142
   const sherbet=[hot,aqua,lemon,lime,red,berry,orange,mint]
   const bay=fn=>G(0,0,-4.5715,H,fn)
   phase(function confectionery(){bay(()=>{
      B(.044,.031,-6.309,8.896,.117,12.79,0xb7b9be,metal)
      B(-.012,4.121,-6.246,8.923,.206,12.864,dark,shopFit)
      for(let s of S)B(s*4.468,2.082,-6.354,.181,4.431,12.86,grate,bond)
      B(1.563,2.027,-6.317,.146,4.114,12.792,dark,metal)
      B(3.086,2.054,-2.376,.098,4.111,5.061,base33,marble)
      B(2.359,2.087,-4.814,1.658,4.24,.211,sand,board)
      B(2.366,1.433,-4.621,1.118,2.671,.165,steel,metal)
      B(2.379,1.432,-4.49,.036,2.662,.112,dark,metal)
      for(let y of [.242,2.958])B(2.357,y,-4.621,1.33,.059,.314,brass,metal)
      P(2.396,3.143,-1.641,.427,.163,.427,amberShop,lamp)
      P(2.396,3.618,-1.643,.046,.85,.046,bronze,metal)
      mark(61,2.356,2.712,-.529,1.311,.251)
      B(2.361,2.741,-.589,1.411,.371,.077,bronze,metal)
      B(.038,2.101,-12.487,8.858,4.284,.216,dark,metal)
      mark(62,-1.146,2.919,-12.322,4.492,.677)
      for(let j=0;j<4;j++){
         const x=-3.826+j*1.612
         B(x,3.849,-6.178,.082,.096,11.693,steel,metal)
         for(let i=0;i<4;i++){
            const z=-1.199-2.811*i
            B(x,3.746,z,.14,.106,1.813,milk,lamp)
            if(fine)P(x,3.69,z-1.118,.189,.241,.189,aqua,lamp)
         }
      }
      B(-1.496,.263,-5.949,5.967,.331,1.224,dark,shopFit)
      for(let i=0;i<8;i++)B(-4.1+i*.749,.441,-5.296,.724,.119,.138,sherbet[i],lamp)
      mark(60,-1.333,3.257,-6.192,3.329,.61)
      B(-1.332,3.255,-6.304,3.381,.67,.142,dark,shopFit)
      for(let i=0;i<2;i++)P(-2.841+i*3.051,3.701,-6.279,.029,.682,.032,silver,metal)
   })})
   function swirl(x,y,z,a,hue,w,u=0){
      const d=.073+.061*w
      I('drum',x,y,z,w,d,w,sherbet[hue%8],20,hue,a,H)
      rod(x-.033*sin(a),y-.195*w,z-.033*cos(a),x+u,.823,z-.061,.019,milk,metal)
   }
   phase(function candyWindow(){bay(()=>{
      // The lollipops stand behind glass on their own riser.
      B(-.016,.435,-.184,2.944,.728,.954,dark,metal)
      B(-.017,.853,-.183,2.948,.119,.944,milk,shopFit)
      B(-.008,.936,-.177,2.832,.077,.862,hot,shopFit)
      for(let j=-2;j<=2;j++){
         const x=j*.537
         swirl(x,2.582-.473*abs(j),-.381,-.159*j,5+j,.786-.163*abs(j),-.321*x)
         const width=.344+.034*(j%2)
         B(x,1.11,.076,width,.243,.263,sherbet[j+2],shopFit)
         B(x,1.258,.078,width+.031,.065,.281,milk,shopFit)
         B(x,1.12,.217,.062,.312,.025,sherbet[5-j],metal)
         if(j!==0)swirl(x-.217,1.488+.221*sin(2.187*j),-.12,.121*j,2+j,.319,.106)
      }
      mark(63,.039,1.524,.012,.893,.238)
      B(.042,1.514,-.026,.94,.269,.045,dark,metal)
      P(.032,1.244,-.047,.027,.495,.025,tin,metal)
   })})
   for(const s of S)phase(function candyWall(){bay(()=>{
      G(s<0?-4.194:1.279,0,-6.659,s<0?H:-H,()=>{
         B(0,1.479,0,10.989,2.825,.28,dark,shopFit)
         B(0,2.71,.209,10.981,.057,.229,milk,lamp)
         for(let tier=0;tier<4;tier++){
            const y=.511+tier*.484
            B(0,y,.327,10.897,.065,.476,silver,metal)
            for(let i=0;i<17;i++){
               const x=(i-8)*.639
               const hue=sherbet[(i+tier*3+(s>0?2:0))%8]
               B(x,y+.241,.333,.554,.38,.373,hue,shopFit)
               B(x,y+.196,.542,.167,.087,.026,milk,metal)
               if(fine&&tier===0)P(x,y+.273,.538,.042,.196,.042,steel,metal,0,H)
            }
         }
         for(let j=0;j<8;j++)B(-4.732+j*1.359,2.945,.226,1.344,.207,.156,sherbet[j],lamp)
      })
   })})
   phase(function island(){bay(()=>{
      G(-1.287,0,-3.532,.104,()=>{
         I('drum',0,.556,0,1.857,.946,1.854,dark,metal)
         I('drum',0,.992,0,2.012,.133,2.015,milk,shopFit)
         I('drum',0,1.031,0,1.958,.159,1.954,hot,shopFit)
         P(0,2.512,0,.366,3.024,.369,aqua,lamp)
         for(let j=0;j<16;j++){
            const a=j*PI/8,x=.691*sin(a),z=.692*cos(a)
            B(x,1.224,z,.239,.211,.373,sherbet[j%8],shopFit,a)
            B(x,1.362,z,.231,.047,.343,silver,metal,a)
            if(j%2===0)B(.97*sin(a),.581,.969*cos(a),.054,.772,.067,sherbet[(j+1)%8],lamp,a)
         }
         for(let j=-1;j<=1;j++)swirl(.568*j,2.778-.377*abs(j),.268,.169*j,2+j,.692,-.487*j)
      })
   })})
}
// 33 West. Paired polylobed colonnade over a recessed storefront.
// The turret that disappeared in the twentieth century is not restored.
function decker(p){
   const {G,box:B,pill:P,item:I,face:F,sign:mark,phase,low,fine}=p
   const width=9.143,reed=0xb4a38a,c=0xd9cdbb,dark33=0x342d25
   function b(y,h,d,tint=c,t=floral,w=width){B(0,y,.053,w,h,d,tint,t)}
   phase(function deckerRear(){
      if(low)B(-20.805,22.112,-4.579,39.496,47.512,9.109,0x987564,bond)
      else{
         B(-26.432,1.187,-4.579,28.217,6.29,9.084,0x987564,bond)
         B(-20.805,25.093,-4.579,39.496,41.55,9.109,0x987564,bond)
      }
      B(-.581,25.112,-4.572,1.042,40.639,9.103,c,ashlar)
      if(low)B(-.481,2.381,-4.576,.994,5.091,9.112,c,quarry)
      B(-18.277,45.728,-4.573,36.426,.644,9.114,grate)
      plant(p,-23.796,45.944,-4.585,6.475,6.356,2.761)
      if(!low)for(let i=0;i<7;i++){
         const x=-3.091-2.881*i
         for(let j=0;j<6;j++){
            const y=21.868+j*3.745
            F(x,y,-9.143,1.196,2.234,bay,glass,7,PI)
            B(x,y,-9.169,1.286,.104,.11,grate,metal)
            B(x,y-1.17,-9.151,1.409,.185,.344,stone,quarry)
         }
      }
   })
   if(!low)candyFloor(p)
   phase(function deckerParlor(){
      G(0,0,-width*.5,H,()=>{
         candyFront(p)
         b(4.712,.388,.651,stone,cast,8.936)
         b(4.939,.089,.682,c,quarry)
         B(0,6.973,.076,8.868,4.121,.377,c,floral)
         B(0,6.941,.253,8.113,3.442,.221,grate,metal)
         for(let j=-1;j<=1;j++){
            const x=2.955*j,w=j?1.916:3.67
            F(x,6.987,.381,w,3.143,bay,glass,4)
            if(!low){
               B(x,7.527,.427,w+.036,.092,.128,dark33,metal)
               for(let s of S){
                  B(x+s*(w*.5-.04),6.941,.458,.084,3.339,.151,dark33,metal)
                  if(!j)B(s*.828,6.954,.422,.083,3.382,.111,bronze,metal)
               }
            }
         }
         for(let s of S){
            B(0,6.886+s*1.861,.317,8.649,.435,.353,bone,floral)
            B(s*4.176,6.886,.337,.566,4.041,.336,limestone,floral)
            P(s*1.873,6.835,.545,.338,3.171,.347,0xad8b61,marble)
            capitals(p,s*1.873,8.284,.574,.486,.431,bone)
            P(s*1.873,5.414,.552,.464,.41,.464,limestone,quarry)
            if(low)continue
            P(s*1.873,5.831,.551,.437,.136,.437,bone,quarry)
            P(s*1.873,8.061,.55,.411,.115,.411,bronze,metal)
            B(s*4.233,6.981,.543,.173,3.427,.148,stone,floral)
            for(let j=0;j<7;j++)I('rose',s*4.204,5.562+j*.432,.631,.259,.266,.061,bone,cast)
         }
         if(!low)for(let j=-8;j<=8;j++){
            const x=.481*j
            I('rose',x,5.014,.521,.324,.324,.043,c,floral)
            I('rose',x,8.704,.523,.325,.325,.046,c,floral)
         }
         b(9.169,.17,.731,stone,quarry,8.917)
         b(9.441,.386,.679,c,floral)
         B(0,9.453,.427,4.643,.444,.108,grate,metal)
         mark(18,0,9.454,.491,4.611,.418)
         if(!low)for(let j=-10;j<=10;j++)B(.418*j,9.022,.383,.209,.267,.383,sand,quarry)
      })
   })
   phase(function deckerArcade(){
      G(0,0,-width*.5,H,()=>{
         for(let j=0;j<7;j++){
            const y=[9.953,13.634,17.603,21.747,25.779,29.841,33.896][j]
            const c3=j>2,center=j===2
            for(let s of [-1,0,1]){
               const x=s*2.814,w=s?1.353:2.069
               const h=center&&!s?3.374:2.746
               sash(p,4,x,y,w,h,!s&&center?1.034:0,!s?1:0,jet,glass,-.024)
               if(center&&!s)reveal(p,x,y+2.34,w,2.34,stone,bone)
               for(let t of S){
                  B(x+t*(w*.5+.143),y+1.313,.063,.257,3.077,.291,c,j%2?floral:quarry)
                  if(fine&&(!s||j===3))P(x+t*(w*.5+.11),y+1.329,.212,.091,2.638,.137,bone,marble)
               }
               if(c3)B(x,y+2.761,.084,w+.57,.338,.376,c,floral)
            }
            if(j===0)b(13.122,.437,.68,stone,floral)
            else if(j>=3)b(y-.378,.332,.429,j%2?bone:limestone,cast)
            if(j===3||j===5||j===4)for(let s of j===4?S:[0]){
               const x=s*2.814,w=s?1.836:2.728
               B(x,y-.139,.387,w+.241,.219,.932,c,quarry)
               B(x,y+.589,.737,w,.319,.245,c,floral)
               B(x,y+.801,.747,w+.118,.104,.308,bone,quarry)
               for(let t of S)B(x+t*w*.39,y-.479,.184,.299,.522,.574,reed,floral)
               if(!low)for(let u=0;u<=8;u++)
                  P(x+w*(u/8-.5),y+.21,.789,.087,.587,.087,limestone,quarry)
            }
         }
         for(let s of S)for(let j=0;j<21;j++){
            B(s*4.201,10.311+j*1.28,.067,.681,.626,.301,reed,quarry)
         }
         b(37.429,.467,.512,c,floral)
         for(let i=-4;i<=4;i++){
            const x=i*.903
            sash(p,4,x,38.342,.632,2.018,.316,0,grate,glass,-.047)
            if(!low)reveal(p,x,40.047,.648,1.705,bone,limestone)
         }
         b(40.91,.291,.533,c,cast)
         b(41.302,.418,.883,c,floral)
         b(41.619,.178,1.076,bone,quarry)
         for(let x of [-3.492,-2.529,2.529,3.492]){
            sash(p,4,x,41.837,.64,1.931,.32)
            reveal(p,x,43.448,.64,1.61,reed,limestone)
         }
         for(let t of S){
            B(t*3.142,44.742,.027,2.755,1.884,.395,c,floral)
            B(t*3.124,45.726,.132,2.797,.184,.766,bone,quarry)
         }
         B(0,45.817,-2.044,3.699,8.82,4.663,c,quarry)
         B(0,45.257,.322,2.989,7.163,.221,limestone,floral)
         for(let t of S){
            sash(p,4,t*.511,41.854,.898,2.596,.449,0,grate,glass,.455)
            P(t*1.508,45.488,.36,.291,7.788,.281,bone,quarry)
         }
         I('arch',0,44.292,.543,2.534,1.267,.199,bone,quarry)
         for(let i=-1;i<=1;i++){
            for(let t of [46.414,47.731]){
               sash(p,4,i*.733,t,.527,1.041,.263,0,grate,glass,.456)
            }
         }
         B(0,49.742,-1.931,3.834,.667,4.927,stone,floral)
         B(0,50.146,-1.928,4.206,.243,5.247,iron,metal)
      })
   })
}

// Opening-week crowd at the March 2025 pop-up. Use the relief at the
// actual foot positions. 14th Street drops away from the corner.
const fans=[
   [1.47,-11.342,-0.56,'browse',1,0],
   [1.621,-10.242,-0.298,'view',1,1],
   [1.79,-9.19,-0.469,'view',0,1],
   [1.674,-8.229,-0.687,'browse',0,0],
   [1.355,-4.37,-1.49,'browse',1,0],
   [1.779,-3.293,-2.38,'view',0,1],
   [-1.572,1.559,2.952,'browse',0,1],
   [-2.965,1.736,-2.873,'view',1,0],
   [-10.711,1.827,-2.973,'view',1,1],
   [-11.691,1.921,2.733,'browse',0,0],
   [-14.972,1.726,2.768,'view',0,0],
   [-16.203,2.046,2.041,'view',1,1],
   [-17.185,1.855,1.522,'view',1,0],
   [-18.1,2.127,1.831,'view',0,1],
   [-18.796,2.793,1.811,'view',1,1],
   [-19.584,1.951,1.557,'view',0,0],
   [-20.871,2.035,1.734,'view',1,1]
]
const shoppers=[
   [1,1.237,-2.154,-2.072,'browse'],[1,1.376,-3.071,-1.093,'shopping'],
   [1,1.19,-13.872,-.456,'phone'],[1,1.169,-18.978,-1.59,'browse'],
   [2,1.39,-1.981,-1.639,'browse'],[2,1.569,-11.992,-2.183,'shopping'],
   [2,1.328,-12.969,-1.201,'view'],[2,1.392,-17.193,.413,'phone'],
   [3,1.465,-2.9,-1.531,'browse'],[3,1.572,-3.988,-1.1,'view'],
   [3,-7.6,1.188,3.112,'shopping'],[3,-16.5,1.12,3.041,'browse'],[3,-11.53,1.27,-2.83,'view']
]
const candyGuests=[
   [4,1.711,-4.21,-1.812,'browse'],[4,1.467,-5.269,-1.134,'shopping'],
   [4,1.332,-1.078,1.231,'phone']
]
function opening(k,b,candy){
   const C=cos(b.ry),S=sin(b.ry)
   const guest=(lot,u,v,turn,role)=>{
      const [,X,Z,a]=plots[lot],c=cos(a),s=sin(a)
      const x=X+c*u+s*v,z=Z+c*v-s*u
      return {x:C*(x-b.x)-S*(z-b.z),z:S*(x-b.x)+C*(z-b.z),y:k.height?.(x,z)??14.25,yaw:turn+a-b.ry,role}
   }
   if(candy){this.exteriorGuests=candyGuests.map(q=>guest(...q));return}
   this.exteriorGuests=fans.map(([u,v,turn,role,cap,away])=>({
      ...guest(0,u,v,turn,role),team:true,cap:!!cap,jersey:away?'away':'home'
   })).concat(shoppers.map(q=>guest(...q)))
}
const active=new Set()
function register(name,label,a,b,h,near,mid,fn){
   const lots=plots.slice(a,b),bins=lots.map(([id])=>String(id))
   for(let id of bins)active.add(+id)
   city[name]={label,bins,absoluteY:true,survey:true,combine:true,north:29,h,
      phased:true,phaseMid:true,nearRange:near,midRange:mid,
      init(k,b){opening.call(this,k,b,name==='unionDecker')},
      build(k,b,lod=0){
         if(lod>1)return
         const p=layer(k,681+a,label,!!lod)
         for(let i=0;i<lots.length;i++){
            const [,x,z,A]=lots[i]
            k.group(x,14.25,z,A,()=>fn[i](p))
         }
         p.phase(p.deliver)
      }}
}
register('unionWest','Lincoln • Spingler • Tiffany • 19',0,4,62,72,341,[lincoln,spingler,tiffany,nineteen])
register('unionDecker','33 West • Decker Building',4,5,51,66,279,[decker])
let recent,masked
window.UnionEdges={
   probes,has:id=>active.has(+id),
   exclude(bins){
      if(masked&&recent===bins)return masked
      recent=bins;masked=new Set(bins)
      for(let id of active){masked.add(id);masked.add(String(id))}
      return masked
   }
}
})()


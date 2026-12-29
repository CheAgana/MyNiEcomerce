// city/bikes.js
;// A bicycle follows the painted lane, not the general traffic centreline.
// Coordinates are metres, terrain-relative. The cyclist shares the visible
// crowd budget and the pose texture used by parts/walkers.js.
;(()=>{
'use strict'
const {min,max,abs,hypot,sin,cos,atan2,sqrt,PI,floor}=Math,TAU=2*PI
const clamp=(v,a,b)=>min(b,max(a,v))
function smooth(lo,hi,t){const f=clamp((t-lo)/(hi-lo),0,1);return f*f*(3-2*f)}
function hash(n){n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0}
const ground=-.145
// Northbound First Avenue, southbound Second and the westbound link on
// 39th. One chain locates both paint and riders. A third ordinate names
// the signal axis and reserves the next span as an unpainted crossing.
// The ramps at the UN and 41st Street need separate curb tangents.
const east=window.EastCycles=(()=>{
 const first=[
   [691.47,-3498.72],[688.29,-3550.86,'Z'],[686.63,-3576.9],[683.17,-3630.16,'Z'],
   [681.45,-3652.72],[678.65,-3699],[678.46,-3709.42,'Z'],[672.69,-3732.37],
   [669.79,-3787,'Z'],[663.87,-3805],[659.92,-3865,'Z'],[662.64,-3898.85],
   [665.08,-3916],[664.97,-3930],[664.15,-3954],[663.32,-3966],
   [661.8,-3990],[659.46,-4035,'Z'],[657.54,-4059],[653.99,-4116,'Z'],
   [652.67,-4140.65],[648.98,-4194]
 ]
 const second=[
   [432.72,-4259.83],[436.06,-4206.46,'Z'],[437.56,-4182.48],[441.09,-4126.24,'Z'],
   [442.4,-4105.31],[446.05,-4046.95,'Z'],[447.5,-4023.81],[451.05,-3967.18,'Z'],
   [452.39,-3945.81],[455.74,-3886.12,'Z'],[458.18,-3854.92],[461.73,-3798.16,'Z'],
   [463.13,-3775.92],[466.67,-3719.4,'Z'],[468.84,-3696.58],[472.31,-3641.07,'Z'],
   [473.67,-3619.45],[477.18,-3563.34,'Z'],[479.28,-3539.24],[481.73,-3485.42,'Z'],
   [482.65,-3460.16],[485.8,-3409.88,'Z'],[487.4,-3384.37],[490.68,-3332]
 ]
 const connector=[
   [671.23,-3637.88],[613.52,-3634.31],[548.73,-3630.28],[481.9,-3626.08,'X'],
   [444.1,-3623.55],[427.39,-3622.51]
 ]
 const cells=new Map(),segments=[]
 const id=(x,z)=>floor(x/160)*4096+floor(z/160)
 for(const line of [first,second,connector]){
   let last
   for(let i=1;i<line.length;i++){
      const [x,z,stop]=line[i-1],[u,v]=line[i]
      if(stop){last=null;continue}
      const L=hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L
      const midX=(x+u)*.5,midZ=(z+v)*.5,key=id(midX,midZ)
      const miter=[0,0],width=line===first?1.62:1.7
      if(last){
        const m=(dz*last.dx-dx*last.dz)/(1+dx*last.dx+dz*last.dz)
        miter[0]=m;last.miter[1]=-m
      }
      const row=[midX,midZ,4,atan2(dx,-dz)*1e4,L*100,width*100,0,{miter}]
      segments.push(last={x,z,u,v,dx,dz,L,row,miter})
      let rows=cells.get(key)
      if(!rows)cells.set(key,rows=[])
      rows.push(row)
   }
 }
 // CPW from Columbus Circle to 109th. Stations run north in the same
 // survey frame as the avenue lanes. The breaks clear the actual
 // skewed crosswalks and stop bars. An optional third coordinate
 // locates a shared M10 boarding area in the 13 ft curb channel.
 // A fourth is the midpoint of a bicycle rack in the buffer.
 // Consecutive spans without a break are one continuous midblock.
 const parkWest=[
   [1358,1439.5],[1463,1520],
   [1543,1599],[1621,1678,1629],[1701,1760],[1780,1838],
   [1865,1918,1911],[1939,1996,0,1976.5],[2018,2077],[2098,2156,2118],
   [2177,2236],[2257,2319,0,2282.8],[2348,2409,2373],[2430,2490],
   [2510,2570],[2591,2651,2626],[2672,2733,0,2692.4],[2762,2835,2792],
   [2835,2908],[2908,2981,2960],[2981,3054],[3085,3146,3095],
   [3168,3227],[3248,3308],[3329,3387,3335],[3411,3469],
   [3502,3561,3534],[3582,3640],[3662,3720,3685],[3742,3799],
   [3825,3879,3839],[3901,3959,0,3925.3],[3981,4037,3999],[4060,4119],
   [4141,4198,4154],[4220,4280],[4310,4365,4359],[4402,4470],
   [4470,4538],[4538,4606],[4637,4688,4658],[4710,4767],
   [4790,4848,4815],[4870,4928],[4950,5008,4978],[5030,5088],
   [5122,5180,5138],[5201,5259],[5282,5340,5315]
 ]
 const west=[],westPosts=new Map(),C=.99803207957,S=.06270540765
 const point=(v,u=-1162.335)=>[-83.56285855+C*u-S*v,-3912.32478862-S*u-C*v]
 for(let i=0;i<parkWest.length;i++){
   const span=parkWest[i],[a,b]=span
   if(parkWest[i-1]?.[1]!==a)west.push(point(a))
   const end=point(b)
   if(parkWest[i+1]?.[0]!==b)end.push('Z')
   west.push(end)
   const [x,z]=point((a+b)*.5),key=id(x,z)
   let rows=cells.get(key)
   if(!rows)cells.set(key,rows=[])
   rows.push([x,z,13,-627.4657314,(b-a)*100,183,span])
   // Leave entire M10 stop blocks and transverse turn pockets free
   // of vertical separators. The spacing is an approximation.
   if(a<1533||span[2]||span[3])continue
   const last=b-(b===1760||b===3054||b===3469?11:0)
   const count=Math.round((last-a)/9.144)
   for(let j=0;j<count;j++){
     const v=a+(j+.5)*(last-a)/count,p=point(v,-1164.13+.041*sin(v))
     const index=id(p[0],p[1])
     let posts=westPosts.get(index)
     if(!posts)westPosts.set(index,posts=[])
     posts.push(p)
   }
 }
 function replaces(m){
   const [x,z,type,a,l]=m
   if(type<3||type>6)return false
   if(x< -1327&&x> -1590&&z< -5182&&z> -9200&&a> -2350&&a<900){
     const u=(x+83.56285855)*C-(z+3912.32478862)*S
     const v=-(x+83.56285855)*S-(z+3912.32478862)*C
     if(v>1357&&v<1521)return u> -1181&&u< -1160.7
     return u> -1169.13&&u< -1160.7&&v>1533&&v<5352
   }
   if(x<420||x>712||z< -4279||z> -3311)return false
   const dx=sin(a*.0001),dz=-cos(a*.0001)
   for(const q of segments){
      const u=x-q.x,v=z-q.z
      if(abs(u)>125||abs(v)>125||abs(dx*q.dx+dz*q.dz)<.917)continue
      const s=u*q.dx+v*q.dz
      if(s<-.3||s>q.L+.3)continue
      if(abs(u*q.dz-v*q.dx)<(type===3?1:7.44))return true
   }
   return false
 }
 function markings(key,rows){
   const add=cells.get(key)
   if(!add){
     const i=Math.round(key/4096),j=key-i*4096
     if((i<2||i>4||j< -27||j> -21)&&(i< -10||i> -9||j< -58||j> -33))return rows
     return rows.some(replaces)?rows.filter(m=>!replaces(m)):rows
   }
   return rows.filter(m=>!replaces(m)).concat(add)
 }
 return {first,second,connector,segments,replaces,markings,west,parkWest,point,westPosts}
})()
function network(k,create){
 const {eye,eco}=k,range=eco?67:101,radius=range+86
 const lanes=new Set(),riders=new Set()
 let cached=new WeakMap()
 const stats={segments:0,connected:0,crossings:0,simulated:0,riding:0,waiting:0}
 let next=-1,cx=Infinity,cz=Infinity,serial=0,stamp=0
 const district=window.SohoTraffic
 const staged=district?.cycleMarks?.map(m=>Object.assign(strip(m),{slab:true}))
 // Control points are at the painted bars and curb returns. An axis
 // on a point reserves the following straight chord across the whole
 // intersection, including both halves of divided Park Avenue.
 const guides=[]
 function guide(name,type,points,list=guides){
   let last
   for(let j=1;j<points.length;j++){
     const [x,z,cross]=points[j-1],[u,v,stop]=points[j]
     if(cross)continue
     const l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
     const r=strip([x,z,type,Math.round(atan2(dx,-dz)*1e4),l*100])
     Object.assign(r,{x,z,u,v,dx,dz,l,stop,guide:name})
     list.push(r)
     if(last)last.follow=r
     last=r
   }
 }
 const east52=[]
 if(window.East52?.points)guide('E52',4,window.East52.points,east52)
 guide('E26',4,[
   [-295.14,-2542.98],[-168.53,-2550.915]
 ])
 guide('Fifth',4,[
   [-298.52,-2456.97],[-294.84,-2403.46,'Z'],[-293.08,-2378.05],
   [-292.04,-2352.51],[-289.33,-2321.66]
 ])
 guide('Worth',5,[
   [-306,-2410.7],[-312,-2410.7],[-320,-2411.1],
   [-326,-2413.25],[-330.26,-2416.38],[-333.24,-2421.83],
   [-338.94,-2433.617],[-345.009,-2446.07],[-349.18,-2456.88]
 ])
 guide('E43',5,[
   [-169.56,-3915.42],[-224.2,-3911.91,'X'],[-252.96,-3909.78],
   [-317,-3905.53],[-379.55,-3901.38,'X'],[-408.01,-3899.17],
   [-478.27,-3894.75],[-548.53,-3890.32],[-618.78,-3885.89],
   [-689.03,-3881.46]
 ])
 guide('First',4,east.first)
 guide('Second',4,east.second)
 const broadway=[]
 for(const [name,type,points] of window.BroadwayCycles?.riders||[])guide(name,type,points,broadway)
 const parkWest=[]
 guide('CPW',4,east.west,parkWest)
 guide('E39',4,[
   ...east.connector,[370,-3618.95],[331.22,-3616.56],
   [263.98,-3613.34,'X'],[228.98,-3610.81],[168.4,-3606.29],
   [138,-3604.02],[134.1,-3604.59],[130.6,-3605.44],
   [127.3,-3605.73],[110,-3604.58,'X'],[79.98,-3600.62],
   [20,-3597.06],[-40.12,-3593.63,'X'],[-86.91,-3590.88],
   [-129.53,-3588.14],[-169.86,-3585.7],[-184.11,-3584.84],
   [-206.46,-3582.8,'X'],[-231.3,-3580.61],[-293.48,-3576.57],
   [-355.66,-3572.52,'X'],[-390.33,-3570.126],[-457.27,-3565.8],
   [-527.12,-3561.45],[-586.22,-3557.78],[-666.81,-3552.77,'X'],
   [-699.74,-3551.4],[-760.06,-3547.48],[-820.38,-3543.55,'X'],
   [-853.76,-3541.04],[-898.45,-3537.87],[-942.61,-3535.02,'X'],
   [-974.81,-3532.94],[-1034.69,-3529.2],[-1094.58,-3525.46],
   [-1154.46,-3521.72]
 ])
 function guided(x,z){
   return (x> -1163&&x<435&&z> -3931&&z< -3502)||
          (x> -364&&x< -154&&z> -2575&&z< -2339)
 }
 function archived(m){
   if(east.replaces(m)||window.BroadwayCycles?.replaces(m)||window.East52?.replaces(m))return false
   const [x,z]=m
   if(window.ParkDrive&&x> -1640&&x< -560&&z> -9318&&z< -5160){
     const v=window.ParkDrive.local(x,z)
     if(v&&abs(v[1])<8){
       const p=window.ParkDrive.frame(v[0])
       if(abs(sin(m[3]*.0001)*p.dx-cos(m[3]*.0001)*p.dz)>.81)return false
     }
   }
   if(!guided(x,z))return true
   const dx=sin(m[3]*.0001),dz=-cos(m[3]*.0001)
   // Keep perpendicular and adjacent roads, including both avenues.
   for(const r of guides){
     if(abs(x-r.x)>138||abs(z-r.z)>138||abs(dx*r.dx+dz*r.dz)<.913)continue
     const u=x-r.x,v=z-r.z,s=u*r.dx+v*r.dz
     if(s>=-3&&s<=r.l+4&&abs(u*r.dz-v*r.dx)<2.81)return false
   }
   return true
 }
 const asphalt=(x,z)=>(district?.surface(x,z)??k.world.measure(x,z))===ground
 const roadHeight=(x,z)=>((z< -18100?window.Landmarks?.broadwayBridge?.vehicleGround?.(x,z):undefined)??k.height(x,z))
 // Recheck clearances when new fixture tiles arrive across a seam.
 const fences=new Map(),obstacles=new Map()
 const sizes={subway:1.984,shelter:1.69,stand:1.48,lift:1.55,bench:.9,hydrant:.262,bin:.368,rack:.721,link:.418}
 const key=(i,j)=>i*4096+j
 function refreshObjects(){
   let dirty=false
   for(const c of k.world.live.values()){
     if(!c.detail||c.dist>radius+63)continue
     let o=fences.get(c)
     const d=c.data.d
     // A first-stage water or pier tile can have terrain but no street
     // inventory. Skip until detail arrives, retiring old obstacles below.
     if(!d)continue
     if(!o||o.f!==d.f||o.t!==d.t){
      o={f:d.f,t:d.t};fences.set(c,o);dirty=true
     }
     o.stamp=stamp
   }
   for(const [c,o] of fences)if(o.stamp!==stamp){fences.delete(c);dirty=true}
   if(!dirty)return false
   obstacles.clear()
   function add(x,z,r){
    const k=key(floor(x/12),floor(z/12))
    let rows=obstacles.get(k)
    if(!rows)obstacles.set(k,rows=[])
    rows.push(x,z,r+.392)
   }
   for(const c of fences.values()){
    for(const a of c.f||[])add(a[0],a[1],sizes[a[2]]||.158)
    for(const a of c.t||[])add(a[0],a[1],.234)
   }
   return true
 }
 function openStrip(x,z,dx,dz,len){
   // Test a capsule against actual post offsets. Include both wheels.
   const u=x+dx*len,v=z+dz*len
   for(let i=floor((min(x,u)-3)/12);i<=floor((max(x,u)+3)/12);i++)
    for(let j=floor((min(z,v)-3)/12);j<=floor((max(z,v)+3)/12);j++){
     const set=obstacles.get(key(i,j))
     if(!set)continue
     for(let n=0;n<set.length;n+=3){
      const a=set[n]-x,b=set[n+1]-z,s=clamp(dx*a+dz*b,-.56,len+.56)
      if((a-dx*s)**2+(b-dz*s)**2<set[n+2]**2)return false
     }
    }
   return true
 }
 function strip([x,z,type,a,L]){
   const dx=sin(a*.0001),dz=-cos(a*.0001),l=L*.01
   const seed=hash(Math.imul(Math.round(x*100),41411)^Math.round(z*100)^a)
   return {x:x-.5*l*dx,z:z-.5*l*dz,u:x+.5*l*dx,v:z+.5*l*dz,dx,dz,l,seed,type,
     next:null,from:null,gap:0,check:null,at:0,busy:0}
 }
 // Exclude rows with a parallel vehicle lane too close to a handlebar.
 // Parking is checked on each new strip and at every stitched gap.
 function safe(r,traffic){
   if(!openStrip(r.x,r.z,r.dx,r.dz,r.l))return false
   if(k.docks)for(let t=0;t<r.l;t+=1.28)if(k.docks.blocked(r.x+r.dx*t,r.z+r.dz*t,.553))return false
   for(const q of traffic.parked){
     if(!q.valid)continue
     let a=q.x-r.x,b=q.z-r.z
     if(abs(a*r.dz-b*r.dx)>q.width*.5+.61)continue
     const s=a*r.dx+b*r.dz
     if(s> -q.len*.5-.5&&s<r.l+q.len*.5+.5)return false
   }
   for(const lane of traffic.roads.values()){
     // This surveyed service slip is now the Worth Square shared path.
     if(lane.id===9047&&r.guide==='Worth'&&!lane.target&&!lane.from.length)continue
     for(const p of lane.legs){
       if(abs(p.dx*r.dx+p.dz*r.dz)<.978)continue
       let a=p.x-r.x,b=p.z-r.z
       const t=a*r.dx+b*r.dz,u=t+(p.dx*r.dx+p.dz*r.dz)*p.length
       if(max(t,u)<.18||min(t,u)>r.l-.18)continue
       const A=a*r.dz-b*r.dx,B=(a+p.dx*p.length)*r.dz-(b+p.dz*p.length)*r.dx
       const d=s=>A+(B-A)*clamp((s-t)/(u-t),0,1)
       const left=d(.18),right=d(r.l-.18)
       if(left*right<=0||min(abs(left),abs(right))<1.78)return false
     }
   }
   return true
 }
 function validGap(r,n,d){
   if(d<.18)return true
   const dx=(n.x-r.u)/d,dz=(n.z-r.v)/d
   if(!openStrip(r.u,r.v,dx,dz,d))return false
   const steps=Math.ceil(d/.94)
   for(let i=0;i<=steps;i++){
     const x=r.u+dx*d*i/steps,z=r.v+dz*d*i/steps
     if(k.docks?.blocked(x,z,.55)||!asphalt(x,z)||!asphalt(x+.31*dz,z-.31*dx)||!asphalt(x-.31*dz,z+.31*dx))return false
   }
   for(const q of k.world.motion.v.parked){
     if(!q.valid)continue
     const a=q.x-r.u,b=q.z-r.v,s=a*dx+b*dz
     if(s> -q.len*.5&&s<d+q.len*.5&&abs(a*dz-b*dx)<q.width*.5+.62)return false
   }
   return true
 }
 function link(r){
   if(r.guide){
     const n=r.follow
     if(!n||!lanes.has(n))return
     const d=hypot(n.x-r.u,n.z-r.v)
     if(d>.18&&!validGap(r,n,d))return
     r.next=n;n.from=r;r.gap=d;r.axis=r.stop||null
     r.gx=d>.05?(n.x-r.u)/d:r.dx;r.gz=d>.05?(n.z-r.v)/d:r.dz
     return
   }
   let best=null,cost=Infinity,dist=0
   for(const n of lanes.values()){
     if(n.guide||n.slab!==r.slab||n===r||r.dx*n.dx+r.dz*n.dz<.974)continue
     const a=n.x-r.u,b=n.z-r.v
     if(abs(a)>43||abs(b)>43)continue
     const along=a*r.dx+b*r.dz,side=abs(a*r.dz-b*r.dx),d=hypot(a,b)
     if(along<-.021||d>43||side>min(3.16,.052+d*.136)||abs(a*n.dz-b*n.dx)>.052+d*.146)continue
     const score=d+side*4
     if(score<cost){best=n;cost=score;dist=d}
   }
   if(!best||best.from&&best.from.gap<=dist)return
   if(!r.check||r.check.n!==best){
     r.check={n:best,ok:validGap(r,best,dist)}
   }
   if(!r.check.ok)return
   if(best.from){best.from.next=null;best.from.gap=0}
   r.next=best;best.from=r;r.gap=dist
   r.gx=dist>.05?(best.x-r.u)/dist:r.dx;r.gz=dist>.05?(best.z-r.v)/dist:r.dz
   // Gaps between the stop lines are usually 20–35 m. Treat an
   // ambiguous gap conservatively, including unsignalized intersections.
   r.axis=dist>=10?(abs(r.dx)>abs(r.dz)?'X':'Z'):null
 }
 function place(q){
   const {r,s}=q,f=r.from,n=r.next
   let dx=r.dx,dz=r.dz
   const look=1.06,j=s-r.l
   // Blend heading on both sides of each joint. Tiny quantization gaps
   // between neighboring paint rectangles must never reverse the bicycle.
   if(j>0&&n){
     q.x=r.u+r.gx*j;q.z=r.v+r.gz*j
     const a=.5*max(0,1-j/look),b=.5*max(0,1-(r.gap-j)/look)
     dx=r.gx*(1-a-b)+r.dx*a+n.dx*b
     dz=r.gz*(1-a-b)+r.dz*a+n.dz*b
   }else{
     q.x=r.x+dx*s;q.z=r.z+dz*s
     let a=s<look&&f ? .5*(1-s/look):0,b=j>-look&&n ? .5*(1+j/look):0
     if(a){dx+=((f.gap>.1?f.gx:f.dx)-r.dx)*a;dz+=((f.gap>.1?f.gz:f.dz)-r.dz)*a}
     if(b){dx+=((r.gap>.1?r.gx:n.dx)-r.dx)*b;dz+=((r.gap>.1?r.gz:n.dz)-r.dz)*b}
   }
   const d=hypot(dx,dz)
   q.dir=atan2(dx,dz);q.dx=dx/d;q.dz=dz/d
 }
 function free(q,other,pad=0){
   const a=q.x-other.x,b=q.z-other.z
   return abs(a*other.dx+b*other.dz)>other.len*.5+.93+pad||
     abs(a*other.dz-b*other.dx)>other.width*.5+.45+pad
 }
 function walled(x,z){return k.world.marks?.free?.(x,z)===false}
 function inVehicle(q,car){
   const x=car.x-q.x,z=car.z-q.z
   return abs(x*car.fx+z*car.fz)<car.halfLength+1.72&&abs(z*car.fx-x*car.fz)<car.halfWidth+1.13&&
     abs(car.y-roadHeight(q.x,q.z))<2.55
 }
 function launch(r,s,t,initial){
   const seed=hash(r.seed+serial++),mode=seed%5
   const type=mode===1||mode===3?0:mode===0?7:6
   const o=create(seed,type)
   const v=mode===3||mode===4?5.24+(seed%101)*.009:3.54+((seed>>>8)%117)*.0097
   o.look|=256
   o.scale=clamp(o.scale,.953,1.039)
   const q=Object.assign(o,{r,s,v,speed:v,mode,bike:true,pilot:!!(r.guide||r.slab),fadeFar:range,platform:ground,age:initial?2:0,
     phase:o.delay,spin:0,brake:0,wait:0,stopped:0,tilt:0,foot:0,len:1.753,steer:0,grade:0,checkAt:0})
   place(q)
   const d=(q.x-eye.x)**2+(q.z-eye.z)**2
   if(d<(initial?5:r.guide?17:25)**2||!asphalt(q.x,q.z)||k.crossings?.occupied(q)||walled(q.x,q.z))return
   const car=k.playerCar||k.parkedCar
   if(car?.active&&(inVehicle(q,car)||car.guardDoor&&inVehicle(q,car.guardDoor)))return
   for(const other of riders)if((other.x-q.x)**2+(other.z-q.z)**2<91)return
   for(const other of k.world.motion.v.drivers)if(!other.elevated&&!free(q,other,.37))return
   riders.add(q)
 }
 function refresh(t){
   cx=eye.x;cz=eye.z;next=t+.61;stamp++
   const w=k.world,traffic=w.motion.v
   const retest=refreshObjects()
   let changed=retest
   function accept(rows){
     for(const r of rows){
       const d=(r.x+.5*r.dx*r.l-cx)**2+(r.z+.5*r.dz*r.l-cz)**2
       if(d>radius**2)continue
       if(!lanes.has(r)||retest){
         r.check=null
         if(!safe(r,traffic))continue
         lanes.add(r);changed=true
       }
       r.stamp=stamp
     }
   }
   // The authored district replaces an entire row of survey tiles.
   // Keep its five cycle channels available across those seam lines.
   if(staged&&cx> -386&&cx<386&&cz> -549&&cz<356)accept(staged)
   if(cx> -1460&&cx<902&&cz> -4493&&cz< -2033)accept(guides)
   if(cx> -2040&&cx<374&&cz> -4861&&cz< -4311)accept(east52)
   if(cx> -435&&cx<110&&cz> -2478&&cz< -1660)accept(broadway)
   if(cx> -1792&&cx< -1120&&cz> -9420&&cz< -5150)accept(parkWest)
   for(const c of w.live.values()){
     if(!c.detail||c.dist>radius||!c.used.has('m'))continue
     const marks=c.data.d?.m
     if(!marks?.length)continue
     let rows=cached.get(marks)
     if(!rows){
       rows=[]
       for(const m of marks)if((m[2]===4||m[2]===5)&&m[4]>196&&archived(m))rows.push(strip(m))
       cached.set(marks,rows)
     }
     accept(rows)
   }
   for(const r of lanes.keys())if(r.stamp!==stamp){r.check=r.next=r.from=null;r.busy=0;lanes.delete(r);changed=true}
   if(changed){
     for(const r of lanes.keys()){r.next=r.from=r.axis=null;r.gap=0}
     for(const r of lanes.keys())link(r)
     stats.segments=lanes.size;stats.connected=stats.crossings=0
     for(const q of riders)if(!q.park&&(!lanes.has(q.r)||!q.r.next&&q.s>q.r.l))riders.delete(q)
     for(const r of lanes.keys()){
       if(r.next)stats.connected++
       if(r.axis)stats.crossings++
       let d=r.l,n=r.next
       for(let j=0;n&&j<24&&d<110;j++){d+=n.l;n=n.next}
       r.ahead=d
       if(r.busy||d<40||r.l<14)continue
       r.busy=1
       if((r.seed%103)<r.l*(eco?.74:1.37))launch(r,4+((r.seed>>>12)%573)/573*(r.l-10),t,true)
       r.at=t+3+r.seed%9
     }
   }
 }
 const phaseAt=t=>k.signalPhase?.(t)||((t%88)<38?'X':(t%88)<42?'x':(t%88)<44?'-':(t%88)<82?'Z':(t%88)<86?'z':'-')
 function step(t,dt){
   const phase=phaseAt(t)
   const drivers=k.world.motion.v.drivers
   for(const r of lanes.keys()){
     if(r.from||r.ahead<54||r.at>t)continue
     let a=r
     if(!r.guide)for(let j=0;j<8&&a&&a.l<15;j++)a=a.next
     if(a)launch(a,1.5,t,false)
     r.at=t+(eco?18:11)+(r.seed+serial)%6
   }
   for(const q of riders){
     if(q.park)continue
     const {r,dx,dz}=q
     let limit=20,why=''
     function yieldAt(s,what){if(s<limit){limit=max(0,s);why=what}}
     let n=r,stop=r.l-q.s
     for(let j=0;n&&stop<17&&j<7;j++){
       if(n.axis&&stop>1.29){
         // A rider already slowing toward a red light should never
         // re-accelerate just because the approach distance shrank
         // below the braking estimate. Give the back wheel time to
         // clear the far walk, also when a generic strip crosses one
         // of the surveyed crosstown lanes.
         const run=(stop+(q.v-q.speed)**2/3.86)/q.v
         const extra=max(0,(n.gap+2.41)/q.v-5.4)
         const hold=phase!==n.axis||phaseAt(t+run+extra)!==n.axis
         if(hold){yieldAt(stop-1.31,'signal');break}
       }
       const len=n.gap;n=n.next
       if(n)stop+=len+n.l
     }
     if(k.crossings)yieldAt(k.crossings.limit(q),'pedestrian')
     // Re-evaluate the slope independently of visual culling.
     if(t>=q.checkAt||t<q.checkAt-.32){
       q.grade=(roadHeight(q.x+dx,q.z+dz)-roadHeight(q.x-dx,q.z-dz))*.5
       q.checkAt=t+.273
       if(walled(q.x,q.z)||walled(q.x+1.48*dx,q.z+1.48*dz)){
         riders.delete(q);continue
       }
     }
     for(const other of riders){
       if(other===q)continue
       const a=other.x-q.x,b=other.z-q.z,d=dx*a+dz*b
       if(d>0&&d<12&&abs(a*dz-b*dx)<1.14&&other.dx*dx+other.dz*dz>.75)
         yieldAt(d-2.15+other.speed*other.speed/6.1,'rider')
     }
     for(const car of drivers){
       if(car.elevated)continue
       const a=car.x-q.x,b=car.z-q.z
       if(abs(a)>22||abs(b)>22)continue
       const d=a*dx+b*dz,off=a*dz-b*dx,along=car.dx*dx+car.dz*dz
       if(abs(along)>.84){
         if(d>0&&abs(off)<car.width*.5+.46)yieldAt(d-.5*car.len-1.48+(along>0?car.speed**2/6:0),'traffic')
       }else if(d>0&&d<15){
         const w=car.dx*dz-car.dz*dx
         const predicted=off+w*car.speed*d/max(1.66,q.speed)
         if(abs(off)<.5*car.len+.43||abs(predicted)<.5*car.len+1.31)
           yieldAt(d-.5*car.width-1.61,'crossing')
       }
     }
     if(k.playerCar?.active||k.parkedCar?.active){
       const d=k.world.motion.v.playerDistance(q)
       if(d!==Infinity)yieldAt(d-.77,'vehicle')
     }
     if(!k.playerCar?.active&&!k.flying){
       const a=eye.x-q.x,b=eye.z-q.z,d=a*dx+b*dz
       if(d>0&&d<16&&abs(a*dz-b*dx)<1.14&&abs(eye.y-k.height(q.x,q.z))<3.1)yieldAt(d-1.56,'visitor')
     }
     const speed=min(r.guide==='Worth'?4.58:9.5,q.v*clamp(1-q.grade*(q.mode===1||q.mode>=3?1.36:3.68),.54,1.224),sqrt(5.61*limit))
     q.speed=min(limit/dt,clamp(speed,max(0,q.speed-4.6*dt),q.speed+1.93*dt))
     q.wait=why;q.age+=dt
     q.foot=clamp(q.foot+dt*(q.speed<.33?2.86:-3.94),0,1)
     const move=q.speed*dt
     q.s+=move
     const run=move*sqrt(1+q.grade*q.grade)
     // Freewheel on a descent. Use a lower gear when climbing.
     if(q.grade>-.029||q.speed<3.32)
       q.phase=(q.phase+run*(q.mode>=3?1.27:1.583)*clamp(1+q.grade*2.15,.92,1.32))%TAU
     q.spin=(q.spin+run/.337)%TAU
     while(q.s>=q.r.l+q.r.gap){
       q.s-=q.r.l+q.r.gap
       if(!q.r.next){riders.delete(q);break}
       q.r=q.r.next
     }
     if(!riders.has(q))continue
     place(q)
     const turn=dz*q.dx-dx*q.dz
     if(move>.002)q.steer+=(clamp(turn*1.066/move,-.23,.23)-q.steer)*min(1,dt*11)
     q.tilt+=(clamp(-turn*q.speed*.054/dt,-.127,.127)-q.tilt)*min(1,dt*5)
   }
 }
 // The protected esplanade follows the surveyed FDR alignment. Sample
 // distance along each lane so the wheel speed stays constant through
 // the bend between the bridges. Use the same people and bikes as on
 // street routes. Both streams take slots from the same visible limit.
 let paths=null,west=null,westSource
 function esplanade(a,b,spot,hudson){
   const n=Math.ceil((b-a)/(hudson?.94:3.2))
   return [-1,1].map(side=>{
     const points=[]
     let length=0,last
     for(let j=0;j<=n;j++){
       const u=a+(b-a)*j/n
       const [x,z]=spot(u,side)
       if(last)length+=hypot(x-last.x,z-last.z)
       const pt={x,z,start:length}
       if(last){
         last.l=length-last.start
         last.dx=(x-last.x)/last.l
         last.dz=(z-last.z)/last.l
         const prev=points[j-2]||last
         last.ax=.5*(prev.dx+last.dx)
         last.az=.5*(prev.dz+last.dz)
       }
       last=pt;points.push(pt)
     }
     last.ax=points[n-1].dx;last.az=points[n-1].dz
     const actors=[],count=hudson?max(2,Math.round(length/(eco?71:47))):eco?24:36
     for(let i=0;i<count;i++){
       const seed=hash((side>0?1537803:2896121)+i*727+(hudson?6783827:0))
       actors.push({seed,offset:length*(i+.17+.66*(seed%1021)/1021)/count})
     }
     return {points,side,actors,length,v:hudson?(side>0?4.673:4.383):(side>0?4.471:4.135)}
   })
 }
 function promenade(t){
   const river=window.SeaportDrive
   if(!river||eye.x<503||eye.x>2278||eye.z<104||eye.z>2306)return
   const [u,v]=river.local(eye.x,eye.z)
   if(u< -587-range||u>1439+range||abs(v-river.axis(u).z)>range*1.41+5)return
   paths??=esplanade(-587,1439,(s,side)=>{
    const p=river.axis(s)
    return river.spot(s,p.z+(2.282+side*.746)*p.f)
   })
   riverRiders(t,paths)
 }
 // A vehicle crossing the Hudson lanes waits for a gap before its
 // bumper leaves the access road. The same arc lengths and phase offsets
 // drive the forecast and the visible wheels, even behind the camera.
 function hudsonClear(s,from,until,onlyPlayer=false){
   const g=window.HudsonGreenway
   if(!g||s<g.min||s>g.max)return true
   initWest(g)
   const player=k.bikeRide?.bike
   if(player){
     const [u,v]=g.local(player.x,player.z)
     if(abs(v)<3.72&&abs(u-s)<max(58,(until-from)*9.5)){
       const [U]=g.local(player.x+sin(player.yaw),player.z-cos(player.yaw))
       const to=u+(U-u)*player.speed*(until-from)
       if(min(u,to)<s+3.18&&max(u,to)>s-3.18)return false
     }
   }
   if(onlyPlayer)return true
   for(const lane of west){
     if(lane.queue&&lane.now==null)advanceFlow(lane,from)
     const {points,actors,side,length,v}=lane
    const t=(s-g.min)/(g.max-g.min)*(points.length-1),i=min(points.length-2,floor(t))
    const gate=points[i].start+points[i].l*(t-i),windowLength=(until-from)*v+5.41
    for(const a of actors){
       const delta=lane.queue?(side>0?gate:length-gate)-a.u-(from-lane.now)*a.speed+2.705:
         side*(gate-a.offset)-from*v+2.705
     if(delta-length*floor(delta/length)<windowLength)return false
    }
   }
   return true
 }
 // The Battery Park route crosses several live roadways. Keep the
 // whole queue in metres of travel, including riders just off camera.
 // A northbound run increases its distance from the southern end.
 function prepareFlow(lane,g){
   const {points,length,side}=lane
   lane.gates=[]
   for(const [n,[a,b]] of g.grades.entries()){
     const u=g.stops?.[n]?.[side>0?0:1]??(side>0?a-2.768:b+2.768)
     if(u<g.min||u>g.max)continue
     const f=(u-g.min)/(g.max-g.min)*(points.length-1),i=min(points.length-2,floor(f))
     const s=points[i].start+points[i].l*(f-i)
     lane.gates.push(side>0?s:length-s)
   }
   if(side<0)lane.gates.reverse()
   lane.queue=side>0?lane.actors:[...lane.actors].reverse()
 }
 function advanceFlow(lane,t,g,customer){
   const {gates,length,queue,side,v:pace}=lane
   if(!queue)return
   // Re-establish the queue on a fresh visit. One cycle is sufficient
   // to clear any rider initially placed in a red-light intersection.
   const reset=lane.now==null||t<lane.now-.11||t-lane.now>8
   if(reset){
     lane.now=t-96
     for(const a of queue){
       a.trip=pace*lane.now
       const u=(side>0?a.offset:length-a.offset)+a.trip
       a.u=u-length*floor(u/length)
       a.speed=pace;a.foot=0;a.clearing=-1
     }
   }
   const duration=t-lane.now
   if(duration<.00001)return
   // A courier can pull up several metres either side of the pin. Only
   // hold the queue if the customer will actually walk through its lane.
   let stop=Infinity
   if(customer){
     const [u,v]=g.local(customer.home.x,customer.home.z)
     const [end,offset]=g.local(customer.deliveryTarget.x,customer.deliveryTarget.z)
     const line=-1.081*side
     if(min(v,offset)<line+.86&&max(v,offset)>line-.86){
       const at=side>0?min(u,end):max(u,end),points=lane.points
       const f=clamp((at-g.min)/(g.max-g.min),0,1)*(points.length-1)
       const i=min(points.length-2,floor(f)),s=points[i].start+points[i].l*(f-i)
       stop=(side>0?s:length-s)-1.94
     }
   }
   const steps=Math.ceil(duration/(reset?.23:.145)),h=duration/steps,n=queue.length
   for(const a of queue)a.prev=a.trip
   for(let k=0;k<steps;k++){
     const time=lane.now+k*h,phase=time-88*floor(time/88)
     // Some bars include two zebra extensions as well as the
     // roadway. Leave enough time for a rider to clear all three.
     const red=phase<44||phase>=74
     for(let i=0;i<n;i++){
       const a=queue[i],b=queue[(i+1)%n]
       const space=b.u-a.u+(b.u<a.u?length:0),gap=max(0,space-2.54)
       let room=gap
       const desired=pace*(.824+.176*smooth(4,36,space))
       let speed=min(desired,sqrt(max(0,b.speed*b.speed+4.75*(gap-.81*b.speed))))
       if(a.u<=stop&&stop-a.u<16){
         room=min(room,stop-a.u)
         speed=min(speed,sqrt(5.24*room))
       }
       if(!red)a.clearing=-1
       else for(let j=0;j<gates.length;j++){
         let s=gates[j]-a.u
         if(s<-.005)continue
         if(s<14){
           // Once the wheel is beyond braking distance the rider
           // clears the road, even if the indication just changed.
           if(phase>=74&&phase<74+h&&s+.145<a.speed*a.speed/5.85)a.clearing=j
           if(a.clearing!==j){
             room=min(room,max(0,s))
             speed=min(speed,sqrt(max(0,5.24*s)))
           }
         }
         break
       }
       a.next=min(room/h,clamp(speed,max(0,a.speed-3.46*h),a.speed+1.67*h))
     }
     for(const a of queue){
       const d=a.next*h
       a.trip+=d;a.u+=d
       if(a.u>=length)a.u-=length
       a.speed=a.next
       a.foot=clamp(a.foot+h*(a.speed<.31?2.7:-3.93),0,1)
     }
   }
   for(const a of queue)a.actual=reset?a.speed:(a.trip-a.prev)/duration
   lane.now=t
 }
 function initWest(g){
   if(westSource===g)return
   west=esplanade(g.min,g.max,(s,side)=>g.spot(s,side),true)
   if(g.grades?.length)for(const lane of west)prepareFlow(lane,g)
   westSource=g
 }
 function hudson(t){
   const g=window.HudsonGreenway
   if(!g||eye.x>520||!(g.max>g.min+18))return
   const [u,v]=g.local(eye.x,eye.z)
   if(u<g.min-range-8||u>g.max+range+8||abs(v)>range+12)return
   initWest(g)
   riverRiders(t,west,g)
 }
 // Both deck directions follow the same surface as the player. Keep
 // these riders separate from bike lanes at the same street coordinates.
 const viaducts=new WeakMap()
 function bridgeRiders(t,g){
   if(!g||!(g.max>g.min+40))return
   const [u,v]=g.local(eye.x,eye.z)
   if(u<g.min-range-3||u>g.max+range+3||abs(v)>range+5)return
   if(!viaducts.has(g))viaducts.set(g,esplanade(g.min,g.max,g.spot,true))
   riverRiders(t,viaducts.get(g),g,true)
 }
 function enteringPath(customer,q){
   if(customer.waitBike||customer.home===customer.deliveryTarget)return
   const a=customer.home,b=customer.deliveryTarget
   const ax=a.x-q.x,az=a.z-q.z,bx=b.x-q.x,bz=b.z-q.z
   const first=ax*q.dx+az*q.dz,last=bx*q.dx+bz*q.dz
   if(max(first,last)<-1.52||min(first,last)>1.56)return
   const left=az*q.dx-ax*q.dz,right=bz*q.dx-bx*q.dz
   if(min(left,right)<.79&&max(left,right)>-.79)customer.waitBike=true
 }
 function riverRiders(t,lanes,g,bridge=false){
   const hired=g&&k.bikeRide?.bike
   const player=hired&&(!bridge||hired.bridge===g)&&g.local(hired.x,hired.z)
   const customer=!bridge&&player&&k.farePassenger?.deliveryTarget?k.farePassenger:null
   for(const lane of lanes){
     const {points,side,v:pace,length}=lane
     if(lane.queue)advanceFlow(lane,t,g,customer)
     for(const token of lane.actors){
       const travel=lane.queue?token.trip:pace*t,s=token.offset+side*travel,d=s-length*floor(s/length)
       const reach=min(d,length-d)
       if(reach<.025)continue
       let i=0,j=points.length-1
       while(j>i+1){const mid=(i+j)>>1;if(points[mid].start<=d)i=mid;else j=mid}
       const p=points[i],to=points[i+1],along=d-p.start
       let x=p.x+p.dx*along,z=p.z+p.dz*along
       // Restore the arc between close tangents at the tight turn
       // into the Battery. Linear interpolation cuts inside the line.
       if(g){
         const sag=.5*along*(1-along/p.l)
         x+=(p.ax-to.ax)*sag;z+=(p.az-to.az)*sag
       }
       // Anticipate an overtake in either direction. Use arc position
       // for timing, and shift the faster/slower rider toward the dashed
       // line through a smooth passing arc. Taking the wheel off its
       // normal line never changes the driveway-crossing forecast.
       let pass=0
       if(player){
         const [at,lateral]=player
         const alongS=g.min+(i+along/p.l)*(g.max-g.min)/(points.length-1)
         const diff=alongS-at,near=abs(diff)
         if(bridge&&near<13){
           // The protected track is 2.42 m across. Give the opposing
           // bicycle room near its outer rail when somebody passes
           // beside the centre stripe. Keep each tire on the deck.
           const outside=side*lateral<.318
           const change=outside?.267:-min(.855,max(.731,1.285-abs(lateral)))
           const a=clamp((13-near)/10.56,0,1)
           const delta=change*a*a*(3-2*a)
           pass=Math.sign(diff)*change*6*a*(1-a)/10.56
           ;[x,z]=g.spot(alongS,side*(1+delta/.61))
         }else if(!bridge&&near<12&&abs(lateral+1.081*side)<1.04){
           if(!token.give)token.give=side*lateral<-.883?1:-1
           const a=clamp((12-near)/9.44,0,1)
           const bias=token.give===1?.976:-.793
           const left=bias*a*a*(3-2*a)
           pass=-Math.sign(diff)*bias*6*a*(1-a)/9.44
           ;[x,z]=g.spot(alongS,side*(1-left/1.081))
         }else token.give=0
       }else token.give=0
       const distance=(x-eye.x)**2+(z-eye.z)**2
       if(distance>=range*range)continue
       const base=k.height(x,z)
       const platform=g?g.height(x,z)-(bridge?base:0):.066,height=base+platform
       if(abs(eye.y-height)>range)continue
       let q=token.q
       if(!q){
         const seed=token.seed,mode=seed%5
         const o=create(seed,mode===1||mode===3?0:mode===0?7:6)
         o.look|=256;o.scale=clamp(o.scale,.953,1.039)
         q=token.q=Object.assign(o,{bike:true,greenway:true,river:g,bridge,mode,fadeFar:range,platform,
             len:1.753,foot:0,brake:0,age:2,wait:0,speed:pace,v:pace})
       }
       const f=along/p.l,a=p.ax+(to.ax-p.ax)*f,b=p.az+(to.az-p.az)*f
       const dx=a+pass*b*side,dz=b-pass*a*side
       const norm=side/hypot(dx,dz)
       q.dx=dx*norm;q.dz=dz*norm;q.dir=atan2(q.dx,q.dz)
       const bend=(p.az*to.ax-p.ax*to.az)*side/p.l
       q.steer=clamp(1.065*bend,-.218,.218)
       if(lane.queue){
         q.speed=token.speed;q.v=token.actual;q.foot=token.foot
         q.wait=q.speed<.22?1:0
       }
       q.tilt=clamp(-bend*q.speed*q.speed/9.81,-.114,.114)
       q.x=x;q.z=z;q.distance=distance;q.platform=platform
       if(customer)enteringPath(customer,q)
       q.phase=(q.delay+travel*(q.mode>=3?1.27:1.544))%TAU
       q.spin=(travel/.337)%TAU
       q.visibility=smooth(0,10,reach)
       const x1=x+q.dx*.53,z1=z+q.dz*.53,x0=x-q.dx*.53,z0=z-q.dz*.53
       const rise=g?g.height(x1,z1)-g.height(x0,z0):0
       q.grade=(bridge?rise:k.height(x1,z1)-k.height(x0,z0)+rise)/1.06
       if(bridge)stats.brooklyn++
       else if(g)stats.hudson++
       stats.greenway++;stats.simulated++
       if(q.speed<.18)stats.waiting++;else stats.riding++
       select.push(q)
     }
   }
 }
 // On the park loop, the inner margin is reserved for people on foot.
 // Commuters ride in the middle and faster riders use the outside of
 // the road, sharing the southern arc with the carriage circuit.
 let park
 function circuit(g,t){
   const L=g.length,gates=new Map()
   for(const q of window.CityDrivePaint?.arms||[]){
     for(let j=floor((q.s-24)/12);j<=floor((q.s+12)/12);j++){
       if(!gates.has(j))gates.set(j,[])
       gates.get(j).push(q)
     }
   }
   const lanes=[0,1].map(fast=>{
     const size=Math.round(L/(eco?(fast?113:72):(fast?74:44))),list=[]
     const stride=L/size
     for(let i=0;i<size;i++){
       const seed=hash(716392+i*617+fast*872347)
       const mode=fast?2:seed%5<3?0:1
       const speed=fast?5.65+(seed%91)*.024:3.82+(seed%121)*.0107
       const slot=(seed>>>11)%647/647
       const delta=i%11===3?-.425:i%11===2?.446:(slot-.5)*.673
       const u=(i+.5+delta)*stride+t*(fast?6.13:4.61)
       list.push({seed,mode,u:u-L*floor(u/L),speed,cruise:speed,travel:seed%79,slot,foot:0})
     }
     return {list,fast}
   })
   return {g,lanes,gates,at:t}
 }
 // Both Terrace Drive turns cut across the cycling streams before the
 // carriage reaches its outside lane. The approach claims the junction,
 // but a rider already over the hold line must finish crossing first.
 const carriageTurns=[
   {p:3734,hold:3721.14,clear:3734.85,before:31,after:3},
   {p:5996,hold:5994.18,clear:6012.79,before:25,after:23}
 ]
 function carriageClear(t){
   if(!park)return true
   const arm=carriageTurns[t<window.CherryCarriage.route.length*.5?0:1]
   for(const {list} of park.lanes)for(const token of list)
     if(token.u>arm.hold+.001&&token.u<arm.clear)return false
   return true
 }
 function carriageOccupancy(){
   const line=window.CherryCarriage
   const active=line?.current
   for(const arm of carriageTurns){
      arm.busy=false
      if(!active)continue
      const s=line.route.drive(arm.p)
      for(const q of active)if(q.s>s-arm.before&&q.s<s+arm.after){
         arm.busy=true
         break
      }
   }
 }
 function parkFlow(t,dt){
   const g=window.ParkDrive
   if(!g)return
   if(eye.x< -1770||eye.x> -380||eye.z< -9460||eye.z> -5060){
     if(park){for(const q of riders)if(q.park)riders.delete(q);park=null}
     return
   }
   if(!park||park.g!==g||abs(t-park.at)>43){
     if(park)for(const q of riders)if(q.park)riders.delete(q)
     park=circuit(g,t)
   }
   park.at=t
   carriageOccupancy()
   const L=g.length,h=min(.146,max(0,dt))
   const nearby=range+29,limit=nearby*nearby
   const focus=k.bikeRide?.bike||eye,visitor=!k.playerCar?.active&&!k.flying&&g.local(focus.x,focus.z)
   const customer=visitor&&k.farePassenger?.deliveryTarget?k.farePassenger:null
   const f={},a={},b={}
   for(const {list,fast}of park.lanes){
     for(let i=0;i<list.length;i++){
       const token=list[i],next=list[(i+1)%list.length]
       const u=token.u,speed=token.speed
       let gap=next.u-u
       if(gap<0)gap+=L
       let room=max(0,gap-2.83),pace=token.cruise
       const outside=fast?1-smooth(3490,3550,u)+smooth(6150,6210,u):0
       let offset=(fast?.489+1.828*outside:-.734)+(token.slot-.5)*.127
       if(u>3699&&u<3722||u>5972&&u<5995){
         const arm=carriageTurns[u<4000?0:1]
         if(arm.busy&&u<=arm.hold+.001)room=min(room,max(0,arm.hold-u))
       }
       const gates=park.gates.get(floor(u/12))
       // The Drives use yield crossings. Slow before every stripe and
       // hold behind the approach line while a pedestrian is committed.
       if(gates)for(const gate of gates){
         let ahead=gate.s-u
         if(ahead< -L*.5)ahead+=L
         if(ahead>21||ahead< -10)continue
         const half=gate.width*.5,d=ahead+offset*(gate.skew||0)
         if(d>=-half-1.7)pace=min(pace,3.65+.26*max(0,d-half-1.25))
         if(gate.active&&d>half+1.32)room=min(room,max(0,d-half-4.12))
       }
       g.frame(u,f)
       let q=token.q
       if((f.x-eye.x)**2+(f.z-eye.z)**2>limit){
         if(q)riders.delete(q)
         // An unseen rider retains its place in the same circular queue.
         // Recover natural headways between visits to either hill.
         const speed=min(pace,room/max(h,.001),sqrt(5.34*room),sqrt(max(0,next.speed**2+3.2*(gap-5.74))))
         token.speed=speed
         token.u=(u+speed*h)%L;token.travel+=speed*h
         continue
       }
       if(!q){
         const {seed,mode}=token,o=create(seed,fast?6:mode?7:0)
         o.look|=256;o.scale=clamp(o.scale,.953,1.039)
         q=token.q=Object.assign(o,{bike:true,park:true,pilot:true,mode,fadeFar:range,platform:ground,age:2,
           len:1.753,v:pace,speed,spin:0,foot:0,brake:0,steer:0,tilt:0,wait:'',r:{park:true}})
       }
       riders.add(q)
       let lead=1e4,visitorOffset=0
       if(visitor){
         lead=visitor[0]-u
         if(lead<-.5*L)lead+=L
         if(lead>.5*L)lead-=L
         visitorOffset=visitor[1]
       }
       let pass=0
       if(abs(lead)<14&&abs(visitorOffset-offset)<1.21&&abs(focus.y==null?0:k.height(f.x,f.z)-focus.y)<3.4){
         const side=visitorOffset>offset?-1:1
         const pinch=1-smooth(28,48,abs(u-4884.12))
         const dodge=clamp(visitorOffset+side*1.01,fast?.325:-1.19,fast?1.045+outside*1.62-.184*pinch:-.592)
         const amount=1-smooth(2.88,12.6,abs(lead))
         pass=amount*(dodge-offset)
         if(abs(dodge-visitorOffset)<.841&&lead>0)room=min(room,max(0,lead-2.51))
       }
       offset+=pass
       if(customer){
         const p=customer.home,e=customer.deliveryTarget
         const px=p.x-f.x,pz=p.z-f.z,ex=e.x-f.x,ez=e.z-f.z
         const first=px*f.dx+pz*f.dz,last=ex*f.dx+ez*f.dz
         const left=pz*f.dx-px*f.dz,right=ez*f.dx-ex*f.dz
         if(min(first,last)<18&&min(first,last)>1.61&&
            min(left,right)<offset+.89&&max(left,right)>offset-.89)
           room=min(room,max(0,min(first,last)-2.14))
       }
       const prior=q.offset??offset
       q.offset=offset;q.u=u
       q.x=f.x-f.dz*offset;q.z=f.z+f.dx*offset
       q.dx=f.dx;q.dz=f.dz;q.speed=speed
       if(k.crossings)room=min(room,k.crossings.limit(q))
       if(k.playerCar?.active||k.parkedCar?.active)room=min(room,max(0,k.world.motion.v.playerDistance(q)-.77))
       const short=min(room,max(0,gap-3.145+next.speed**2*.129))
       const front=heightAt(q,.533),back=heightAt(q,-.533)
       q.grade=(front-back)/1.066
       if(q.grade>0)pace*=max(.47,1-q.grade*(q.mode===1?1.18:3.24))
       const target=min(pace,sqrt(5.34*max(0,short)))
       const v=token.speed=min(clamp(target,max(0,speed-h*4.9),speed+1.89*h),room/max(h,.001))
       const move=v*h
       token.u=(u+move)%L;token.travel+=move
       q.u=token.u;q.speed=v;q.wait=v<.11?'crossing':''
       g.frame(q.u,f)
       g.frame(q.u-.65,a);g.frame(q.u+.65,b)
       const bend=(a.dx*b.dz-a.dz*b.dx)/1.3
       const slip=move>.003?clamp((offset-prior)/move,-.193,.193):0
       const norm=1/sqrt(1+slip*slip)
       q.dx=(f.dx-f.dz*slip)*norm;q.dz=(f.dz+f.dx*slip)*norm
       q.x=f.x-f.dz*offset;q.z=f.z+f.dx*offset;q.dir=atan2(q.dx,q.dz)
       // A cyclist already straddling the approach clears it first.
       // The courier keeps steering and braking authority throughout.
       if(customer)enteringPath(customer,q)
       q.tilt=clamp(bend*v*v/9.81,-.214,.214)
       q.steer=clamp(-1.065*bend,-.19,.19)
       q.spin=(token.travel/.337)%TAU
       q.phase=(q.delay+token.travel*(fast?1.11:1.42))%TAU
       q.foot=clamp(q.foot+h*(v<.28?2.9:-3.87),0,1)
       stats.park++
     }
   }
   function heightAt(q,d){return g.height(k,q.x+d*q.dx,q.z+d*q.dz)}
 }
 const select=[]
 function collect(t,dt,offer){
   stats.greenway=stats.hudson=stats.brooklyn=stats.park=0
   if(k.farePassenger?.deliveryTarget)k.farePassenger.waitBike=false
   if(!k.world?.motion?.v||!Number.isFinite(t))return
   if(k.flying&&eye.y-k.height(eye.x,eye.z)>range){
     if(lanes.size){
       cached=new WeakMap();lanes.clear();riders.clear();obstacles.clear();fences.clear();next=-1
       stats.segments=stats.connected=stats.crossings=stats.riding=stats.waiting=stats.simulated=0
     }
     return
   }
   if(t>=next||t<next-1||(cx-eye.x)**2+(cz-eye.z)**2>81)refresh(t)
   if(dt>0)step(t,dt)
   parkFlow(t,dt)
   select.length=0;stats.waiting=stats.riding=0;stats.simulated=riders.size
   for(const q of riders){
     if(q.speed<.18)stats.waiting++;else stats.riding++
     q.distance=(eye.x-q.x)**2+(eye.z-q.z)**2
     if(q.distance>=range*range)continue
     q.visibility=min(smooth(0,.72,q.age),q.park||q.r.next?1:smooth(0,7,q.r.l-q.s))
     select.push(q)
   }
   promenade(t);hudson(t)
   if(eye.x>215&&eye.x<2270&&eye.z>865&&eye.z<1722)bridgeRiders(t,window.BrooklynApproach?.cycle)
   if(eye.x>721&&eye.x<2540&&eye.z>205&&eye.z<1561)bridgeRiders(t,window.Landmarks?.manhattanBridge?.cycle)
   select.sort((a,b)=>a.distance-b.distance)
   for(let j=0;j<min(eco?5:10,select.length);j++)offer(select[j])
 }
 return {collect,riders,lanes,stats,hudsonClear,carriageClear}
}

// Motion tags: 1/2 wheels, 3 crank, 4/5 level pedals, 6 helmet,
// 7 delivery pack, 8 front basket. The rider and frame are one rig.
function model(T,near,distant=false,pilot=false,moving=false){
 let pivot=false,body=0
 const controlMarks=pilot?[]:null
 const xyz=[],normal=[],tint=[],tags=[],indices=[],tone=new T.Color()
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const rubber=0x19191a,black=0x202025,alloy=0xb6b4aa,dark=0x3e4446,steel=0x777f83,white=0xe3e4df,amber=0xea9e23,red=0xdd3728
 const wheel=near?32:distant?12:18,round=near?7:distant?3:4
 function vertex(p,n,t,animation,hue){
   xyz.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z)
   tint.push(tone.r*t,tone.g*t,tone.b*t);tags.push((pivot&&animation===0?(pilot?12:moving?17:0):animation)+body,hue)
 }
 function quad(i,j,b,a){indices.push(i,j,b,i,b,a)}
 function line(a,b,r,color=black,anim=0,dye=0,end=r,m=round){
   const A=V(...a),B=V(...b),f=B.clone().sub(A).normalize()
   const p=V(0,1,0);if(abs(f.y)>.8)p.set(0,0,1)
   p.cross(f).normalize();const q=f.clone().cross(p)
   tone.setHex(color)
   const base=xyz.length/3
   for(let j=0;j<m;j++){
     const t=TAU*j/m,n=p.clone().multiplyScalar(cos(t)).addScaledVector(q,sin(t))
     vertex(A.clone().addScaledVector(n,r),n,.91,anim,dye)
     vertex(B.clone().addScaledVector(n,end),n,1,anim,dye)
     const i=base+j*2,w=base+((j+1)%m)*2
     quad(i,w,w+1,i+1)
   }
 }
 function box(x,y,z,w,h,d,color,anim=0,dye=0){
   tone.setHex(color)
   for(let s of [-1,1])for(let j=0;j<3;j++){
     const start=xyz.length/3,n=[0,0,0];n[j]=s
     for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       const pos=[0,0,0];pos[j]=s;pos[(j+1)%3]=u*s;pos[(j+2)%3]=v
       vertex(V(x+w*.5*pos[0],y+h*.5*pos[1],z+d*.5*pos[2]),V(...n),1,anim,dye)
     }
     quad(start,start+1,start+2,start+3)
   }
 }
 function ring(x,y,z,R,r,c,tag,n=wheel,m=near?7:4,from=0,to=TAU){
   tone.setHex(c)
   let base=xyz.length/3
   for(let i=0;i<=n;i++){
     const a=from+(to-from)*i/n
     for(let j=0;j<m;j++){
       const b=TAU*j/m,s=cos(b),v=sin(b),k=base+i*m+j,h=base+i*m+(j+1)%m
       vertex(V(x+r*v,y+(R+r*s)*cos(a),z+(R+r*s)*sin(a)),V(v,s*cos(a),s*sin(a)),1,tag,0)
       if(i)quad(k-m,k,h,h-m)
     }
   }
 }
 function oval(x,y,z,w,h,d,col,anim,dye=0,n=near?13:8,l=near?7:4,from=-1.57,to=1.57){
   tone.setHex(col)
   let base=xyz.length/3
   for(let i=0;i<=l;i++){
     const a=from+(to-from)*i/l
     for(let j=0;j<n;j++){
       const b=TAU*j/n,u=cos(a)*sin(b),v=sin(a),q=cos(a)*cos(b),k=base+i*n+j,r=base+i*n+(j+1)%n
       vertex(V(x+u*w,y+v*h,z+q*d),V(u,v,q),.85+.15*v,anim,dye)
       if(i)quad(k-n,r-n,r,k)
     }
   }
 }
 for(const [z,tag] of [[-.533,1],[.533,2]]){
   ring(0,.337,z,.312,distant?.027:.025,rubber,tag,wheel,near?6:distant?3:4)
   if(!distant)ring(0,.337,z,.283,.011,alloy,tag,wheel,4)
   line([-.076,.337,z],[.076,.337,z],tag===1?.063:.031,dark,tag)
   const spokes=near?18:distant?4:9
   for(let j=0;j<spokes;j++){
     const a=j*TAU/spokes,b=[0,.337+.282*cos(a),z+.282*sin(a)]
     line([j%2?.042:-.042,.337,z],b,near?.0021:.0038,steel,tag,0,near?.0016:.0028,3)
     if(near&&j%9===0)box(0,.337+.232*cos(a),z+.232*sin(a),.012,.029,.048,amber,tag)
   }
   for(let s of [-1,1]){
     const x=.055*s
     line([x,.337,z],tag===1?[s*.026,.723,-.209]:[s*.017,.727,.368],.014,white,(moving||pilot)&&tag===2?12:0,1,.021)
     if(tag===1)line([x,.337,z],[x,.3,-.047],.015,white,0,1)
     if(near){
       ring(s*.02,.337,z,.319,.0034,alloy,tag,24,3)
       box(s*.077,.337,z,.018,.027,.029,steel,(moving||pilot)&&tag===2?12:0)
     }
   }
   if(near){
     ring(0,.337,z,.362,.018,dark,moving?(tag===2?17:15):pilot&&tag===2?12:0,16,4,tag===1?-1.61:-1.35,tag===1?1.16:.414)
     ring(-.048,.337,z,.069,.009,steel,tag,12,3)
     for(let j=0;j<4;j++){
       const a=j*PI*.5
       line([-.048,.337,z],[-.048,.337+.061*cos(a),z+.061*sin(a)],.005,alloy,tag,0,.004,3)
     }
   }
 }
 // Step-through aluminium frame, fork, crankset and drivetrain.
 // Tags 14 / 16 for a road bike, 15 / 17 for the utility frame.
 // The latter pair in each case is steered with the front fork.
 const utility=moving?15:0
 line([0,.3,-.049],[0,.701,.38],.043,white,utility,1,.038)
 line([0,.3,-.049],[0,.787,-.229],.031,white,utility,1,.025)
 line([0,.532,-.136],[0,.812,.339],.024,white,utility,1)
 line([0,.691,.391],[0,.914,.312],.033,white,utility,1)
 if(moving){
   // Sloping diamond frame, oversized down tube, stem and wrapped drops.
   line([0,.306,-.049],[0,.734,.37],.03,white,14,1,.023)
   line([0,.306,-.049],[0,.788,-.229],.023,white,14,1,.017)
   line([0,.756,-.216],[0,.86,.332],.015,white,14,1,.021)
   line([0,.708,.386],[0,.921,.309],.025,white,14,1,.022)
   line([0,.919,.311],[0,.988,.3],.018,dark,16)
   line([0,.973,.3],[0,1.009,.386],.021,black,16,0,.017)
   line([-.192,1.009,.386],[.192,1.009,.386],.014,black,16)
   for(const s of [-1,1]){
     const x=s*.215
     const bar=near?[[.174,1.009,.386],[.202,1.008,.399],[.215,1.008,.432],[.215,1.001,.472],[.215,.968,.49],[.216,.929,.489],[.22,.906,.466],[.223,.891,.419],[.228,.881,.356]]:
       [[.181,1.009,.386],[.215,1.003,.452],[.215,.975,.483],[.216,.91,.469],[.228,.881,.356]]
     for(let i=1;i<bar.length;i++){
       const u=bar[i-1],v=bar[i]
       line([u[0]*s,u[1],u[2]],[v[0]*s,v[1],v[2]],.016,0x27272a,16,0,.016,near?6:4)
     }
     line([x,1.003,.463],[x,1.042,.49],.021,dark,16,0,.014)
     if(near){
       line([x,1.04,.495],[x,.978,.518],.008,black,16,0,.005)
       line([x,.978,.518],[x,.93,.507],.005,steel,16)
       line([x,1.044,.49],[x,1.039,.49],.014,dark,16,0,.022)
       line([.228*s,.881,.356],[.228*s,.88,.348],.0161,alloy,16,0,.015)
       line([s*.184,.995,.394],[s*.12,.919,.449],.0025,black,16,0,.0023,4)
       line([s*.12,.919,.449],[s*.019,.837,.35],.0023,black,16,0,.0024,4)
     }
   }
   if(near){
     // Bottle cage and contrasting cap tucked into the seat tube angle.
     line([0,.412,-.025],[0,.598,-.095],.035,0xbec9d0,14,0,.034,9)
     line([0,.598,-.095],[0,.62,-.103],.034,black,14,0,.022,9)
     line([0,.62,-.103],[0,.632,-.107],.023,white,14,1,.018,9)
     line([0,.629,-.106],[0,.65,-.114],.009,black,14)
     for(let s of [-1,1]){
       line([0,.512,-.126],[s*.039,.491,.001],.004,black,14)
       line([s*.039,.491,.001],[s*.029,.552,-.02],.004,black,14)
       line([s*.026,.449,.093],[s*.025,.601,.242],.004,alloy,14)
     }
     line([0,.668,.305],[0,.682,.319],.0246,dark,14)
     line([0,.687,.324],[0,.696,.333],.0246,alloy,14)
     for(let n=0;n<4;n++){
       const r=.067-.011*n
       ring(.052+n*.007,.337,-.533,r,.004,steel,1,14,3)
     }
   }
 }
 line([0,.735,-.215],[0,.896,-.258],.017,steel)
 if(distant)box(0,.899,-.247,.177,.073,.267,black,10)
 else oval(0,.899,-.247,.097,.037,.141,black,10,0,near?11:7,near?5:4)
 if(near){
   // Saddle nose, rails and quick release. A continuous post meets the
   // adjustable saddle in the parked and moving variants.
   oval(0,.91,-.175,.058,.023,.094,black,10,0,8,4)
   for(const s of [-1,1])line([s*.041,.873,-.343],[s*.021,.866,-.186],.005,steel,10)
   line([-.033,.795,-.227],[.034,.795,-.227],.016,dark)
 }
 pivot=true
 line([0,.893,.318],[0,1.125,.359],.018,alloy)
 const extension=pilot?.176:.279
 line([-extension,1.125,.356],[extension,1.125,.356],.014,steel)
 for(let s of [-1,1]){
   const x=.259*s
   if(!pilot)line([x*.83,1.125,.355],[x,1.119,.252],.019,black)
   const a=[.09*s,.306,-.05],b=[.09*s,.306+s*.163,-.05]
   line(a,b,.017,dark,3)
   const tag=s>0?4:5
   box(.108*s,b[1],b[2],.115,.022,.091,black,tag)
   if(near){
     for(let d of [-1,1])box(.121*s,b[1],b[2]+d*.047,.074,.012,.005,amber,tag)
     if(!pilot)line([x*.85,1.106,.359],[x,1.085,.288],.006,alloy)
     line([x*.85,1.112,.364],[s*.063,.915,.441],.004,black)
     line([s*.063,.915,.441],[.023*s,.635,.414],.004,black)
     pivot=false
     line([.067,.306+s*.091,-.05],[.067,.337+s*.055,-.533],.007,dark)
     pivot=true
   }
 }
 pivot=false
 line([-.081,.306,-.05],[.081,.306,-.05],.032,dark)
 if(!distant)ring(.067,.306,-.05,.087,.013,steel,3,near?15:8,4)
 line([0,.728,-.203],[0,.741,-.366],.017,black)
 box(0,.742,-.375,.076,.056,.038,dark)
 box(0,.748,-.396,.066,.038,.015,red)
 box(0,.924,.444,.074,.051,.051,black)
 line([0,.934,.316],[0,.914,.454],.011,black)
 box(0,.924,.479,.057,.037,.014,white)
 line([0,.361,-.052],[0,.621,.227],.058,black,9,0,.063)
 if(near){
   line([0,.451,.045],[0,.482,.077],.061,dark,9,0,.063)
   line([0,.612,.216],[0,.635,.239],.065,dark,9)
   box(0,.762,-.596,.138,.027,.374,dark,9)
   for(const s of [-1,1]){
     line([s*.06,.755,-.729],[s*.065,.337,-.534],.009,black,9)
     line([s*.06,.755,-.451],[s*.065,.337,-.534],.009,black,9)
     line([s*.058,.755,-.448],[s*.013,.757,-.226],.009,black,9)
   }
   if(!pilot){
     box(.037,1.159,.352,.074,.034,.107,dark,moving?17:0)
     box(.037,1.178,.352,.061,.006,.089,0x849a97,moving?17:0)
     box(.037,1.181,.352,.045,.003,.056,0x2a4553,moving?17:0)
     box(.037,1.183,.352,.034,.002,.006,0x6ddde5,moving?17:0)
   }else{
     // Enclosed stem and handlebar hinge with paired stainless bolts.
     line([0,.925,.325],[0,1.102,.355],.0265,0x263240,12,0,.025,20)
     line([0,1.016,.342],[0,1.024,.343],.0268,0x647581,12,0,.0268,18)
     line([0,1.083,.354],[0,1.096,.356],.0273,0x282c30,12,0,.0283,18)
     for(const s of [-1,1]){
       line([s*.02,1.109,.341],[s*.02,1.11,.333],.004,alloy,12,0,.004,6)
       line([s*.018,1.125,.356],[s*.042,1.125,.356],.0217,0x262c31,12,0,.0224,12)
       line([s*.023,1.13,.337],[s*.023,1.131,.331],.0044,steel,12,0,.0048,6)
       line([s*.085,1.136,.351],[s*.085,1.139,.351],.0077,0x585d61,12,0,.0075,12)
     }
     // Cast stem bracket with captive screws, overmoulded case and a
     // flush display. Geometry lives in dial land until it is pitched
     // toward the eye. Along +X is left, along +Z is forward.
     const x=.021,z=.351,y=1.179
     line([x,1.111,z],[x,1.153,z],.031,0x23292f,12,0,.035,18)
     const start=xyz.length,tilt=.377,c=cos(tilt),s=sin(tilt)
     function bezel(Y,w,h,d,r,col,mode=12){
       tone.setHex(col)
       const N=20,i=xyz.length/3
       for(const t of [0,1,2]){
         const offset=t===2?.0013:0
         for(let j=0;j<N;j++){
           const side=floor(j/5),a=(side+(j%5)/4)*PI*.5
           const dx=cos(a),dz=sin(a)
           const X=x+(side===1||side===2?-1:1)*(w*.5-r)+(r-offset)*dx
           const Z=z+(side<2?1:-1)*(d*.5-r)+(r-offset)*dz
           const n=t===2?V(0,1,0):V(dx,t===1?.28:0,dz).normalize()
           vertex(V(X,Y+(t===0?-h:t===1?-min(.0015,h*.49):0),Z),n,t?.99:.74,mode,0)
         }
       }
       for(let j=0;j<N;j++){
         const k=(j+1)%N
         for(let row=0;row<2;row++){
           const b=i+row*N
           quad(b+j,b+j+N,b+k+N,b+k)
         }
         if(j>0&&j<N-1)indices.push(i+2*N,i+2*N+k,i+2*N+j)
       }
     }
     bezel(y-.0047,.087,.028,.111,.014,0x21252a)
     bezel(y-.0024,.086,.0023,.110,.013,0x64717a,20)
     bezel(y,.083,.0024,.106,.012,0x191e21)
     box(x,y+.00071,z+.007,.068,.0013,.065,0x0b1016,12)
     // Screen goes through the same steering transform as the bezel.
     const face=xyz.length/3
     for(const [u,v] of [[1,-1],[-1,-1],[-1,1],[1,1]]){
       vertex(V(x+u*.032,y+.00159,z+.007+v*.030),V(0,1,0),1,19,0)
     }
     quad(face,face+1,face+2,face+3)
     for(const side of [-1,1]){
       const U=x+side*.016
       oval(U,y+.0008,z-.039,.0105,.0039,.0077,0x393e42,12,0,14,5)
       box(U,y+.0046,z-.039,.008,.0005,.0016,0xcbd3cc,12)
       if(side===1)box(U,y+.0046,z-.039,.0016,.0005,.008,0xcbd3cc,12)
       line([x+side*.032,y+.0005,z+.043],[x+side*.032,y+.001,z+.043],.002,0x222727,20,0,.0022,7)
     }
     for(let i=start;i<xyz.length;i+=3){
       const Y=xyz[i+1]-y,Z=xyz[i+2]-z,ny=normal[i+1],nz=normal[i+2]
       xyz[i+1]=y+c*Y+s*Z;xyz[i+2]=z+c*Z-s*Y
       normal[i+1]=c*ny+s*nz;normal[i+2]=c*nz-s*ny
     }
     for(const side of [-1,1]){
       // Tensioned straps, loops and hardware across the basket.
       const a=side*.117
       line([a,.93,.449],[a,.909,.61],.0046,0x454240,8,0,.0043,7)
       line([a,.909,.61],[a,.939,.731],.0044,0x4c4a46,8,0,.0045,7)
       line([a,.916,.436],[a,.931,.45],.006,steel,8)
       box(a,.944,.73,.017,.012,.014,0x494749,8)
       box(side*.141,.845,.713,.011,.011,.006,alloy,8)
     }
     for(let j=1;j<=4;j++)box(-.015,.784,.45+.056*j,.26,.005,.009,0x323639,8)
   }
   for(const s of [-1,1])for(let j=0;j<3;j++)
     line([s*.042,.56+j*.029,.203+j*.031],[s*.042,.59+j*.029,.19+j*.031],.006,white,utility)
 }
 // The share bike has an open steel rack with elastic on the front
 // and a plain, curved rear skirt.
 box(0,.769,.588,.333,.026,.296,black,8)
 box(0,.85,.729,.331,.153,.022,white,8,1)
 if(near){
   // The next-generation share bike uses a wider battery downtube,
   // reflective frame, ring light and a silver front fork.
   line([0,.307,-.047],[0,.69,.368],.074,white,11,1,.054,8)
   line([0,.325,-.03],[0,.373,.019],.075,black,11,0,.073,8)
   box(0,.931,.744,.254,.047,.023,dark,11)
   box(0,.931,.761,.218,.027,.016,0xecfbff,11)
   for(const x of [-.131,.131])line([x,.792,.719],[x,.919,.464],.007,dark,8,0,.007,4)
   line([-.164,.939,.733],[.164,.939,.733],.008,dark,8)
   line([-.15,.923,.437],[.15,.923,.437],.008,dark,8)
 }
 for(const s of [-1,1]){
   if(near){
     line([s*.163,.934,.728],[s*.163,.921,.439],.008,dark,8)
     line([s*.146,.774,.706],[s*.145,.926,.44],.006,black,8)
     line([s*.146,.777,.456],[s*.145,.929,.731],.006,black,8)
     for(let j=0;j<=3;j++){
      const z=.442+.093*j
      line([s*.159,.767,z],[s*.163,.929,z],.006,dark,8)
     }
     line([s*.06,.337,.533],[s*.141,.765,.673],.007,dark,8)
     line([s*.056,.337,-.533],[s*.04,.586,-.704],.007,steel,8)
     tone.setHex(white)
     for(let i=0;i<=13;i++){
      const a=-1.38+2.22*i/13,y=cos(a),z=sin(a),b=xyz.length/3
      for(const r of [.148,.359]){
       const x=.046+r*.03
       vertex(V(s*x,.337+y*r,-.533+z*r),V(s,0,0),r<.2?.74:1,8,1)
      }
      if(i)s>0?quad(b-2,b-1,b+1,b):quad(b-2,b,b+1,b-1)
     }
     for(let i=0;i<3;i++)line([s*.059,.461+i*.014,-.619],[s*.059,.461+i*.014,-.544+i*.009],.003,white,8,0,.003,3)
     line([s*.031,.76,.411],[s*.159,.887,.629],.006,black,8,0,.006,4)
     // Reflective rim tape, a rear LED and a busier handlebar.
     pivot=true
     box(.083*s,1.129,.35,.043,.027,.038,black)
     box(.133*s,1.14,.343,.043,.034,.029,dark)
     line([.145*s,1.125,.356],[.216*s,1.125,.356],.021,black)
     pivot=false
     line([.055*s,.337,-.532],[.058*s,.436,-.282],.006,dark)
   }else{
     box(s*.161,.852,.588,.014,.143,.294,dark,8)
     box(s*.049,.556,-.521,.013,.136,.375,white,8,1)
   }
 }
 // The first-person bike shares the curbside frame, plus two sleeves,
 // gripped hands, moving knees, shoes and a bell. The latter only exist
 // in the single geometry allocated when a rider actually mounts.
 if(pilot){
   const glove=0x30343a,weave=0x3a414b,soft=0x252830
   // Frame of the swept grips in millimetres. The same stations locate
   // the rubber, brake, finger pads, thumb and the edges of the glove.
   const C=cos(.368),S=sin(.368),D=cos(.035),P=sin(.035)
   function bar(s,a,h=0,f=0){
     const t=D*a+P*h
     return [s*(.258+(C*t+S*f)*.001),1.122+(D*h-P*a)*.001,.312+(C*f-S*t)*.001]
   }
   function cyclingGrip(s){
     // One continuous glove. Winding is mirrored with the arm, including
     // the shared web between fingers and the gusset under the thumb.
     const start=xyz.length/3,first=indices.length,rows=[]
     function node(a,h,f,color,light=1){
       tone.setHex(color)
       vertex(V(...bar(s,a,h,f)),V(0,0,0),light,12,0)
       return xyz.length/3-1
     }
     function face(a,b,c){s>0?indices.push(a,b,c):indices.push(c,b,a)}
     function panel(a,b,c,d){face(a,b,c);face(a,c,d)}
     function join(A,B){
       for(let i=0;i<A.length;i++){
         const j=(i+1)%A.length
         panel(A[i],B[i],B[j],A[j])
       }
     }
     function close(A){
       for(let i=2;i<A.length;i++)face(A[0],A[i],A[i-1])
     }
     const hide=0x2b323b,under=0x181d26,leather=0x444a51
     const roots=[-44,-21.6,.4,21.4,40.5],head=[42,44,42,39.3]
     // A section runs from the index across all four knuckles, then
     // back along the palm. Leave a saddle for the opposing thumb.
     const open=(i,k)=>i>1&&i<5&&(k>32||k<2)
     let binding
     for(let i=0;i<=10;i++){
       const next=[],last=rows.at(-1)
       for(let k=0;k<36;k++){
         if(open(i,k))continue
         const r=(k-8)*PI/18,u=sin(r),v=cos(r),top=k<=16
         const j=k===35?0:k<18?min(k,16):34-k
         const n=min(3,floor(j*.25)),d=j*.25-n,t=2*d-1
         const A=roots[n]+(roots[n+1]-roots[n])*d
         const dome=head[n]-(j===0||j===16?6:4.8)*t*t
         let a=A,h,f,light=1,color=top?hide:under
         if(!i){
           const mid=k===17||k===35
           const radius=mid?27.3:top?dome:19.9+t*t*2
           h=radius*cos(.45);f=-radius*sin(.45)
           if(mid)a+=k===17?2.3:-2.3
           light=top?1.18-.61*t*t:.67
           color=top?leather:under
         }else{
           const w=min(1,i*.25),bend=max(0,(i-4)/6)
           const taper=w*(2-w)
           // Express the actual elliptical cuff in the grip frame.
           const U=244+39.5*u-258,W=218-312
           const H=1119.5+32.5*v-1122
           const x=U*C-W*S,y=S*U+C*W
           const wristA=D*x-P*H,wristH=P*x+D*H
           a=A+(45*u+1.5-A)*taper
           h=top?[0,36.5,37.8,37.4,34.2][min(4,i)]-(8+15*w)*u*u+(dome-42)*(1-w):
             k===17||k===35?25-19*taper:[0,11.4,1.2,-10.8,-18.9][min(4,i)]+(2+10*w)*u*u
           f=top?-15-7.36*min(i,4):[0,-16.7,-20,-23.6,-28.6][min(i,4)]
           if(k===17||k===35)f-=5.9
           a+=(wristA-a)*bend
           h+=(wristH-h)*bend
           f+=(y-f)*bend
           light=top?1-.096*u*u-.15*t*t*(1-w):.81
         }
         if(k>27&&k<32)a+=1.97*(k-27)*max(0,1-abs(i-3)/3)
         if(k<6||k>30)a-=max(0,1-abs(i-6)/3)*max(0,1-min(k,36-k)/6)*6
         if(top&&i){
           const crease=(1-t*t)*max(0,1-i*.21)
           h+=4.8*crease+.53*sin(k*1.935+i*3.42)+.36*cos(k*2.88+i*1.3)
           light*=.86+.63*crease+.039*sin(k*1.55+i*2.89)
           color=i<3?i===1?0x393f45:0x252c34:
             i<6?k>3&&k<13?0x505962:hide:i===6?0x1c232c:i<9?0x323842:0x151c24
           if(k<4&&i<6)color=glove
         }
         next[k]=node(a,h,f,color,light)
       }
       if(last)for(let k=0;k<36;k++){
         const j=(k+1)%36
         if(i===5&&k===2)binding=indices.length
         if(last[k]&&last[j]&&next[j]&&next[k])panel(last[k],last[j],next[j],next[k])
       }
       rows.push(next)
     }
     const cuffEnd=node(14,-2,-94,under)
     for(let k=0;k<36;k++)face(cuffEnd,rows[10][k],rows[10][(k+1)%36])
     // Fingertips curve onto the underside of the grip, with the middle
     // finger reaching furthest and the little finger stopping earlier.
     const E=rows[0],web=[1,2,3].map(i=>node(roots[i],24.9,-11.3,under,.74))
     for(let j=0;j<4;j++){
       const k=4*j,crown=[1.02,3.5,1.34,-.66][j]
       let prior=[E[k+2],E[k+3],E[k+4],j<3?web[j]:E[17],
         E[30-k],E[31-k],E[32-k],E[33-k],E[34-k],j?web[j-1]:E[35],E[k],E[k+1]]
       const center=(roots[j]+roots[j+1])*.5,r=[10.7,10.7,10.2,9.2][j]
       const finish=[2.955,3.04,2.93,2.63][j]
       controlMarks.push({start:xyz.length/3,s,j})
       for(const [p,size,tone] of [[.078,1.031,1.02],[.172,1.055,1.11],[.263,.989,.89],
        [.391,.969,1],[.465,1.024,1.08],[.531,.943,.86],[.701,.894,.94],[.839,.859,.84],[.915,.783,.95],[.974,.548,.86],[1,.19,.73]]){
         const ring=[],theta=-.45+p*(finish+.45)
         for(let i=0;i<12;i++){
           const t=TAU*i/12,l=sin(t),back=cos(t)
           const a=center+.968*r*size*l+(j-1.5)*.8*p
           const ridge=max(0,back)*max(0,1-p*2.75)
           const R=19.86+r*(1+size*back)+crown*ridge
           ring.push(node(a,R*cos(theta),R*sin(theta),
             back>.36?p<.1?0x272c32:p<.2?0x58616a:p<.3?0x171f27:p<.46?0x393f44:hide:
             back>-.25?glove:under,tone*(1-.49*l*l)))
         }
         join(prior,ring)
         prior=ring
       }
       close(prior)
     }
     const hole=[]
     for(let k=32;k<38;k++)hole.push(rows[1][k%36])
     for(let i=1;i<5;i++)hole.push(rows[i][2])
     for(let k=38;k>32;k--)hole.push(rows[5][k%36])
     for(let i=5;i>1;i--)hole.push(rows[i][32])
     // Perimeter of the thenar panel. Its upper edge turns across the
     // index web. Its lower edge flares into the heel of the palm.
     const saddle=[
       [-31,10,-17.2],[-36,12,-17.6],[-40,15,-18.4],[-43,18,-19],[-45,21,-20.7],
       [-43,24,-22.4],[-39,27,-24.3],[-38.5,27,-30.4],[-37,24,-36.5],[-35,20,-43],
       [-35,17,-50],[-37,13,-52],[-38,7,-53],[-37,1,-52],[-34.5,-6,-47],
       [-30.2,-11,-43.3],[-25,-13,-37.8],[-26,-9,-29],[-27,-3,-23.5],[-29,4,-19]
     ]
     hole.forEach((id,i)=>{
       const pt=bar(s,...saddle[i])
       for(let k=0;k<3;k++)xyz[id*3+k]=pt[k]
     })
     const thumb=[
       [-35,15,-34],[-45,8,-36,14.8],[-45,-5,-34,13.5],[-44,-15,-30,12.8],
       [-42,-22,-27,12.3],[-41,-25,-20,11.8],[-38,-28,-13,11.1],
       [-35,-29,-7,9],[-32,-28.5,-1.8,6.2],[-30,-27.5,2.25,2.3]
     ]
     const thumbStart=xyz.length/3
     controlMarks.push({start:thumbStart,s,j:5})
     let prior=hole,X=V(0,0,1)
     for(let i=1;i<thumb.length;i++){
       const prev=thumb[i-1],next=thumb[min(i+1,thumb.length-1)]
       // Transport the cross section around the thumb without a
       // half-turn at the point where it points along the grip.
       const along=(i===1?V(-.36,-1,0):i===2?V(-.06,-1,.124):
         i===3?V(.234,-1,.31):V(...next).sub(V(...prev))).normalize()
       X.addScaledVector(along,-X.dot(along)).normalize()
       const Y=V().crossVectors(along,X)
       const [a,h,f,r]=thumb[i],ring=[]
       for(let k=0;k<20;k++){
         const t=-.42+k*TAU/20
         const q=V(a,h,f).addScaledVector(X,r*cos(t)).addScaledVector(Y,r*sin(t))
         ring.push(node(q.x,q.y,q.z,sin(t)>.2?hide:under,i===4?.69:i<=2?.91:1.11))
       }
       join(ring,prior)
       prior=ring
     }
     close(prior.slice().reverse())
     // Each oriented edge of the closed glove contributes to one
     // neighbour. Ease the gusset, leaving the pads and cuff fixed.
     const count=xyz.length/3-start,avg=new Float32Array(count*3),weight=new Uint8Array(count)
     for(let j=first;j<indices.length;j++)weight[indices[j]-start]++
     for(let i=0;i<3;i++){
       avg.fill(0)
       for(let j=first;j<indices.length;j+=3)for(let k=0;k<3;k++){
         const id=3*(indices[j+k]-start),next=3*indices[j+(k+1)%3]
         avg[id]+=xyz[next];avg[id+1]+=xyz[next+1];avg[id+2]+=xyz[next+2]
       }
       for(let j=rows[1][0];j<=thumbStart+99;j++){
         if(j>rows[7][0]&&j<thumbStart)continue
         if(j>rows[1][18]&&j<rows[1][30]||j>rows[2][18]&&j<rows[2][30])continue
         for(let k=0;k<3;k++)
           xyz[3*j+k]=.49*xyz[3*j+k]+.51*avg[3*(j-start)+k]/weight[j-start]
       }
     }
     // An inset strip of reflective tape. Split the parent quads so
     // the narrow binding is part of the leather, even at grazing angles.
     indices.splice(binding,72)
     const top=rows[4],bottom=rows[5]
     let last=[top[2],bottom[2]]
     for(let k=3;k<=14;k++){
       const next=[top[k]]
       if(k<14){
         const mid=.31+.053*abs(8-k)
         for(let m=0;m<4;m++){
           const u=mid+(m-1.5)*.176
           const p=V().fromArray(xyz,3*top[k]).lerp(V().fromArray(xyz,3*bottom[k]),u)
           p.y+=m===0||m===3?.00013:.00071
           tone.setHex(m===0||m===3?under:k===8?0xcacaab:0x939fa4)
           next.push(xyz.length/3)
           vertex(p,V(0,0,0),1,12,0)
         }
       }
       next.push(bottom[k])
       for(let j=0;j<max(last.length,next.length)-1;j++){
         if(last.length===2)face(last[0],next[j],next[j+1])
         else if(next.length===2)face(last[j],next[0],last[j+1])
         else panel(last[j],next[j],next[j+1],last[j+1])
       }
       if(last.length===2)face(last[0],next.at(-1),last[1])
       if(next.length===2)face(last.at(-1),next[0],next[1])
       last=next
     }
     // Area-weighted continuous normals through each stitched seam.
     const a=V(),b=V(),c=V()
     for(let i=first;i<indices.length;i+=3){
       a.fromArray(xyz,indices[i]*3)
       b.fromArray(xyz,indices[i+1]*3).sub(a)
       c.fromArray(xyz,indices[i+2]*3).sub(a)
       b.cross(c)
       for(let k=i;k<i+3;k++){
         const id=indices[k]*3
         normal[id]+=b.x;normal[id+1]+=b.y;normal[id+2]+=b.z
       }
     }
     for(let j=start*3;j<xyz.length;j+=3)a.fromArray(normal,j).normalize().toArray(normal,j)
   }
   // A continuous sleeve from shoulder through the crook of the elbow.
   // Sample the fabric before computing normals, so the folds catch
   // daylight along their own ridges instead of reading as bands.
   function sweep(pts,part,side,n=18,axis=0,cloth=false,fit=null){
     const start=xyz.length/3,shape=[]
     const centers=pts.map(p=>V(p[0]*side,p[1],p[2]))
     // Blend the cuff and elbow frames over a hand's breadth of arc.
     // Turning the full ring on a single sample would fold its inside
     // through itself at the bend in the arm.
     const span=[0]
     if(cloth)for(let i=1;i<centers.length;i++)
       span.push(span[i-1]+centers[i].distanceTo(centers[i-1]))
     function station(u){
       if(u<=0)return centers[0].clone()
       let j=1
       while(j<span.length-1&&span[j]<u)j++
       return centers[j-1].clone().lerp(centers[j],min(1,(u-span[j-1])/(span[j]-span[j-1])))
     }
     const reference=cloth?V(1,side*.24,-side*.38):axis===0?V(1,0,0):axis===1?V(0,1,0):V(0,0,1)
     for(let i=0;i<pts.length;i++){
       const center=centers[i]
       const tangent=cloth?station(span[i]+.11).sub(station(span[i]-.11)).normalize():
         centers[Math.min(pts.length-1,i+1)].clone().sub(centers[Math.max(0,i-1)]).normalize()
       const A=reference.clone().addScaledVector(tangent,-reference.dot(tangent)).normalize()
       const B=fit?V(0,0,-1):tangent.clone().cross(A)
       const p=pts[i],row=[]
       for(let j=0;j<n;j++){
         const a=TAU*j/n,c=cos(a),s=sin(a)
         let radius=1,shade=1
         if(cloth){
           const u=p[2],v=a+side*.41
           const elbow=Math.exp(-((u+.011)**2)/.0026)
           const wrist=Math.exp(-((u-.167)**2)/.0024)
           const cross=sin(2*v+side*1.7)+.48*cos(5*v)
           // Bias the gathered cloth towards the flexor side. Offset
           // creases across the top of the wrist on the two sleeves.
           const f=sin(u*127+1.9*cross+side*2.413)+.46*sin(u*218-2.6*cross+side*1.77)
           const crease=sin(u*151+2.43*cos(v*2+u*12)+side)+.35*cos(u*285-1.96*cos(3*v))
           radius+=.031*sin(v*4+u*6.74)+.013*cos(v*7-u*5.26)
           radius+=(.029+.024*elbow)*f+(.037*wrist+.01)*crease
           shade=.926+.044*f+.056*crease*wrist+.024*cos(v*7+1.3)
         }else if(fit==='torso'){
           const loose=sin(PI*clamp((p[1]-.975)/.336,0,1))
           const fold=sin(69*p[1]+2.33*sin(3*a)+1.34*cos(4*a+1.88))
           const crease=sin(144*p[1]+4.97*sin(2*a)-.89*cos(5*a))
           radius+=loose*(.021*fold+.012*crease+.013*cos(4*a))
           shade=.966+loose*(.065*fold+.035*crease)+.015*sin(7*a)
         }
         const point=center.clone().addScaledVector(A,p[3]*c*radius).addScaledVector(B,p[4]*s*radius)
         if(fit==='seat'&&s>0){
           const pad=s*s*(1-clamp((p[1]-.901)/.088,0,1))
           point.z+=.017*pad*cos(6*a+PI)
           point.y+=.007*pad*cos(6*a+PI)
         }
         if(fit==='sling'){
           // Fit the waxed canvas across the sloping back. Both ends
           // wrap around the ribs, keeping the straps in contact.
           const x=point.x
           point.y+=.291*x
           point.z+=1.78*x*x-.197*(point.y-1.158)
         }
         row.push({point,shade})
       }
       shape.push(row)
     }
     for(let i=0;i<shape.length;i++){
       const row=shape[i],a=shape[Math.max(0,i-1)],b=shape[Math.min(shape.length-1,i+1)]
       tone.setHex(pts[i][5])
       for(let j=0;j<n;j++){
         const next=(j+1)%n,prev=(j+n-1)%n
         const around=row[next].point.clone().sub(row[prev].point),along=b[j].point.clone().sub(a[j].point)
         const normal=around.cross(along).normalize()
         if(cloth||fit)row[j].normal=normal
         vertex(row[j].point,normal,row[j].shade,part,0)
         if(i){
           const from=start+(i-1)*n
           quad(from+j,from+next,from+n+next,from+n+j)
         }
       }
     }
     return shape
   }
   // Surface patches use the garment's own sampled points. Keep zip
   // tape, the yoke and a reflective sleeve welt on the same folds
   // and the same steering weights in the first-person view.
   function facing(shape,part,cols,rows,at){
     const n=shape[0].length,start=xyz.length/3,p=V(0,0,0),q=V(0,0,0)
     for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       const [u,v,col,d]=at(i/cols,j/rows,i,j)
       const a=floor(u),b=floor(v),x=u-a,y=v-b
       const k=(a+n)%n,l=(k+1)%n
       const A=shape[b],B=shape[min(b+1,shape.length-1)]
       const e=A[k],f=A[l],g=B[k],h=B[l]
       const w=(1-x)*(1-y),r=x*(1-y),s=(1-x)*y,t=x*y
       p.set(0,0,0).addScaledVector(e.point,w).addScaledVector(f.point,r)
         .addScaledVector(g.point,s).addScaledVector(h.point,t)
       q.set(0,0,0).addScaledVector(e.normal,w).addScaledVector(f.normal,r)
         .addScaledVector(g.normal,s).addScaledVector(h.normal,t).normalize()
       tone.setHex(col)
       vertex(p.addScaledVector(q,d),q,e.shade*w+f.shade*r+g.shade*s+h.shade*t,part,0)
       if(i&&j){
         const id=start+j*(cols+1)+i
         quad(id-cols-2,id-cols-1,id,id-1)
       }
     }
   }
   // Close the view all the way to the saddle. The shoulder caps sit
   // inside the yoke, and the lower jacket overlaps the moving thighs.
   body=32
   // The hips bridge the moving thighs and tuck into the saddle at
   // centre. A pair of rounded gussets meets under the jacket hem.
   const breeches=sweep([
     [0,.864,-.266,.072,.071,0x1c242d],[0,.879,-.268,.118,.104,0x222c35],
     [0,.897,-.263,.152,.124,0x273441],[0,.924,-.253,.175,.135,0x303b49],
     [0,.949,-.249,.181,.137,0x303c4b],[0,.967,-.25,.178,.126,0x2d3747],
     [0,1.005,-.251,.159,.114,0x252d39],[0,1.011,-.254,.091,.089,0x253144]
   ],0,1,36,0,false,'seat')
   facing(breeches,0,4,6,(u,v,i,j)=>[
      9+(u-.5)*.592,j,[0x293543,0x35414f,0x1e2432,0x35414f,0x293543][i],.0014])
   const bodyShape=[
     [0,.969,-.251,.152,.115,0x192338],[0,.976,-.252,.174,.128,0x212e40],
     [0,.991,-.253,.17,.124,0x27354a],[0,1.001,-.253,.174,.124,0x1c2533],
     [0,1.023,-.259,.181,.136,0x2e4358],[0,1.044,-.262,.173,.131,0x2b3d53],
     [0,1.074,-.268,.164,.13,0x283b52],[0,1.128,-.276,.164,.126,0x2b3e58],
     [0,1.164,-.281,.168,.128,0x364861],[0,1.199,-.287,.176,.133,0x334966],
     [0,1.245,-.298,.183,.132,0x2c4059],[0,1.283,-.306,.193,.13,0x2f435f],
     [0,1.311,-.308,.194,.126,0x344c68],[0,1.333,-.31,.19,.119,0x354d69],
     [0,1.354,-.314,.173,.106,0x2d425e],[0,1.371,-.318,.146,.09,0x293b52],
     [0,1.377,-.322,.104,.076,0x233149],[0,1.377,-.323,.052,.044,0x172436]
   ]
   const shell=sweep(bodyShape,0,1,52,0,false,'torso')
   const storm=0x16263b,tape=0x37465a,trim=0xbc9058,reflector=0xcbcbb9,edge=0x576c81
   // The front closure tucks into the stand collar at the top.
   facing(shell,0,8,16,(u,v,i,j)=>[
      39+(u-.5)*1.32,j,[storm,edge,storm,tape,0x9a997e,tape,storm,edge,storm][i],
      .0021+.0038*sin(u*PI)])
   facing(shell,0,2,4,(u,v)=>[38.79+.41*u+.22*v,11.92+1.81*v,trim,.008])
   // Front pocket with a bound edge and a tiny leather pull tab.
   facing(shell,0,4,5,(u,v,i)=>[34.51+1.22*(v-.5)+.82*(u-.5),9.44+2.66*v,
     [tape,storm,0x71808e,storm,edge][i],.003+.002*sin(u*PI)])
   facing(shell,0,2,4,(u,v)=>[34.53+.52*u+.29*v,11.07+.94*v,trim,.007])
   // The rear yoke rolls over both sleeves with reflective binding.
   const binding=[storm,storm,reflector,reflector,storm,trim,storm]
   facing(shell,0,22,6,(u,v,i,j)=>[2+22*u,11.49+.69*abs(2*u-1)+.67*v,
     binding[j],.0023+.0035*sin(v*PI)])
   for(const s of [-1,1])facing(shell,0,3,7,(u,v,i)=>[
      13+s*(8.03-.922*v)+.32*(u-.5),5+6.89*v,[storm,storm,edge,tape][i],.0026])
   // A narrow commuter sling sits below the yoke. Its external pocket
   // and latch are cut on the same bias as the canvas.
   const hide=0x523c2b,thread=0x947657,web=0x49392e,wax=0x736450
   const sling=sweep([
     [0,1.061,-.436,.081,.012,hide],[0,1.067,-.433,.125,.039,0x45382a],
     [0,1.082,-.433,.151,.057,0x594735],[0,1.111,-.432,.161,.063,0x725c41],
     [0,1.157,-.431,.165,.067,wax],[0,1.193,-.433,.162,.064,0x7d6c54],
     [0,1.215,-.433,.148,.059,0x6d5b43],[0,1.225,-.433,.141,.055,hide],
     [0,1.23,-.433,.136,.052,thread],[0,1.237,-.433,.136,.051,0x5e513d],
     [0,1.249,-.433,.102,.044,0x77634c],[0,1.257,-.428,.076,.02,hide],
     [0,1.256,-.425,.009,.005,hide]
   ],0,1,32,0,false,'sling')
   facing(sling,0,12,5,(u,v,i,j)=>[2.1+11.8*u,2.84+.56*v+.15*sin(u*PI),
     [hide,web,0xad9b76,0x3b312b,thread,hide][j],.002+.003*sin(v*PI)])
   facing(sling,0,12,5,(u,v,i,j)=>[1.7+12.6*u,4.5+1.32*v,
     [0x372e26,hide,thread,hide,0x66503d,0x6c5946][j],.004+.005*sin(v*PI)])
   for(let i=0;i<2;i++)facing(sling,0,2,3,(u,v)=>[8.14+i*.47+.22*u,3.72+.63*v,reflector,.0035])
   // Shoulder strap rises from the back of the bag over the wearer's
   // left shoulder, then descends diagonally across the chest.
   const strap=(u,v,col,d)=>[27.34+16.81*(.451*v+.549*sqrt(v))+(u-.5)*2.74,
      6.14+6.5*v,col,d+.005*sin(u*PI)]
   facing(shell,0,6,28,(u,v,i)=>
      strap(u,v,[hide,thread,web,web,web,thread,hide][i],.007))
   facing(shell,0,10,6,(u,v,i,j)=>
      strap(u,.401+.126*v-.093*(u-.5),!i||i===10||j%3===0?trim:web,.011))
   sweep([
     [.087,1.299,-.187,.021,.006,web],[.115,1.328,-.195,.024,.009,web],
     [.126,1.366,-.211,.025,.009,hide],[.13,1.391,-.234,.025,.009,0x67513d],
     [.132,1.405,-.269,.025,.008,0x624731],[.133,1.405,-.298,.025,.01,0x6d5039],
     [.136,1.391,-.335,.025,.009,0x664e36],[.14,1.361,-.376,.025,.008,web],
     [.143,1.314,-.395,.025,.008,hide],[.14,1.249,-.407,.025,.011,web]
   ],0,1,12)
   sweep([
     [.107,1.075,-.412,.023,.009,web],[.15,1.077,-.365,.026,.01,hide],
     [.169,1.083,-.345,.024,.012,web],[.172,1.083,-.308,.024,.008,hide],
     [.172,1.08,-.262,.025,.009,web],[.164,1.076,-.229,.022,.007,web]
   ],0,-1,10,1)

   body=0
   for(let side of [-1,1]){
     const s=side
     // Revolved rubber grip, inboard alloy ferrule, closed outer stop.
     // Continuous sections keep the end plug joined through a steering lock.
     const grip=xyz.length/3
     const slices=[
       [-89,14,steel],[-74,18,steel],[-69,18,dark],[-68,21,black],[-63,21,weave],
       [-62,19,black],[-57,19,weave],[-55,19,black],[49,19,black],
       [51,19,weave],[53,19,black],[60,19,black],[61,21,soft],
       [64,21,black],[65,18,black],[65,0,black]
     ]
     for(let j=0;j<slices.length;j++){
       const [a,r,c]=slices[j],cap=j>=14
       tone.setHex(c)
       for(let n=0;n<12;n++){
         const t=TAU*n/12,h=cos(t),f=sin(t),p=V(...bar(s,a,r*h,r*f))
         const N=cap?V(...bar(s,1)).sub(V(...bar(s,0))):p.clone().sub(V(...bar(s,a)))
         vertex(p,N.normalize(),.91+.09*h,12,0)
         if(!j)continue
         const l=grip+12*(j-1)+n,m=grip+12*(j-1)+(n+1)%12
         if(r)s>0?quad(l,m,m+12,l+12):quad(m,l,l+12,m+12)
         else s>0?indices.push(l,m,m+12):indices.push(m,l,m+12)
       }
     }
     // A continuous elbow in the brake lever beyond the finger pads.
     const lever=[
       [-94,-1,11,10,9,dark],[-87,-2,30,10,9,dark],[-82,-4,42,9,8,dark],
       [-73,-7,48,8,7,steel],[-60,-9,50,6.2,7.1,alloy],[-9,-10.2,52.6,5.4,6.1,alloy],
       [26,-11,62,4.9,5.4,alloy],[42,-12,66,5.9,6.4,alloy],[45,-12,66,.9,.9,alloy]
     ]
     controlMarks.push({start:xyz.length/3,s,j:4})
     sweep(lever.map(([a,h,f,w,r,c])=>[...bar(1,a,h,f),w*.001,r*.001,c]),12,s,8,1)
     line([s*.165,1.135,.354],[s*.165,1.147,.354],.025,dark,12,0,.023,13)
     oval(s*.165,1.146,.354,.023,.011,.023,black,12)
     line([s*.151,1.156,.354],[s*.164,1.156,.354],.0015,white,12)
     // The forearm, knit cuff and glove rotate around the stem. The
     // upper sleeve remains attached to the shoulder throughout the turn.
     body=32
     const profile=[
       [.072,1.301,-.331,.009,.012],[.098,1.323,-.312,.057,.056],
       [.144,1.324,-.289,.076,.072],[.18,1.305,-.254,.08,.075],
       [.202,1.279,-.219,.082,.077],
       [.247,1.173,-.158,.077,.078],[.273,1.093,-.093,.071,.071],
       [.281,1.066,-.064,.068,.069],[.285,1.054,-.031,.070,.067],
       [.286,1.052,.003,.071,.065],[.284,1.065,.035,.069,.065],
       [.278,1.079,.066,.063,.061],[.27,1.092,.104,.059,.055],
       [.263,1.102,.131,.054,.049],[.257,1.106,.151,.052,.047],
       [.254,1.111,.168,.053,.047],[.252,1.112,.179,.049,.043],
       [.251,1.113,.187,.047,.041],[.251,1.113,.192,.041,.037]
     ]
     const cloth=[]
     for(let j=0;j<profile.length-1;j++){
       const a=profile[j],b=profile[j+1],count=j<2?2:Math.max(1,Math.round((b[2]-a[2])/.0073))
       for(let n=0;n<count;n++){
         const p=a.map((v,i)=>v+(b[i]-v)*n/count)
         p.push(j<5?0x2c4059:j>16?0x243449:0x334762)
         cloth.push(p)
       }
     }
     cloth.push([...profile.at(-1),0x202e43])
     const jacket=sweep(cloth,13,s,32,0,true)
     // The outer welt tracks each gathered fold right to the cuff. A
     // narrow reflective band rises on top where it catches headlights.
     const seam=s>0?3.5:12.5
     facing(jacket,13,6,cloth.length-3,(u,v,i,j)=>[
       seam+1.06*(u-.5),j+.125,[storm,edge,tape,storm,storm,edge,tape][i],.0015])
     const cuff=cloth.findIndex(p=>p[2]>=.118)
     facing(jacket,13,32,6,(u,v,i,j)=>[
       32*u,cuff+.986*sin(TAU*u)+v*2.34,binding[j],.002+.0013*sin(v*PI)])
     const upper=cloth.findIndex(p=>p[2]>=-.184)
     facing(jacket,13,32,5,(u,v,i,j)=>[
       32*u,upper-1.28*s*cos(TAU*u)+v*1.55,
       [storm,tape,edge,tape,storm,storm][j],.0016+.0013*sin(v*PI)])
     const rib=0x202932
     sweep([
       [.252,1.112,.165,.037,.034,rib],[.25,1.113,.181,.047,.042,rib],
       [.249,1.114,.188,.048,.041,0x424c59],[.249,1.114,.194,.047,.04,rib],
       [.248,1.115,.205,.045,.038,0x353f4c],[.246,1.117,.217,.044,.037,0x2c3541],
       [.245,1.119,.226,.043,.037,0x3a4250],[.244,1.12,.231,.04,.034,rib]
     ],13,s,34)
     cyclingGrip(s)
     // Matte strap, brushed bezel and an inset field watch on the left.
     if(s>0){
       // A common strap axis keeps the bevels from folding back into
       // the leather band at the outside edge of the wrist.
       const strap=(z,w,h,c)=>{
         const u=(z-.189)/.033
         return [.25-.005*u,1.114+.004*u,z,w,h,c]
       }
       sweep([
         strap(.189,.048,.041,soft),strap(.193,.049,.042,0x332f2c),
         strap(.219,.047,.041,0x393631),strap(.222,.046,.04,soft)
       ],12,s,26)
       const X=.244,Y=1.163,Z=.206
       line([X,Y-.012,Z],[X,Y-.003,Z],.0242,steel,20,0,.0247,30)
       line([X,Y-.004,Z],[X,Y,Z],.0249,0x242527,20,0,.0246,34)
       oval(X,Y,Z,.0233,.00098,.0233,0x101d22,20,0,28,5)
       for(let i=0;i<12;i++){
         const dx=sin(i*TAU/12),dz=cos(i*TAU/12),a=i%3?.018:.016
         line([X+a*dx,Y+.001,Z+a*dz],[X+.021*dx,Y+.001,Z+.021*dz],i%3?.00057:.0011,0xd6d7c7,20,0,.00064,5)
       }
       // All three hands start at twelve. The two brass hands use
       // scene solar time, the red sweep uses the simulation second.
       line([X,Y+.00145,Z-.002],[X,Y+.00145,Z+.0117],.00145,0xe9e1bb,21,0,.00124,6)
       line([X,Y+.00196,Z-.002],[X,Y+.00196,Z+.0166],.00108,white,22,0,.00081,6)
       line([X,Y+.00256,Z-.005],[X,Y+.00256,Z+.0173],.00066,0xff6243,18,0,.00051,5)
       oval(X,Y+.00293,Z,.0024,.0017,.0024,0xc69551,20)
       line([X+.022,Y-.006,Z],[X+.028,Y-.006,Z],.0031,steel,20)
     }
     const t=side>0?14:15,tag=side>0?4:5
     const knee=[s*.126,.61,.1]
     const pants=0x334253
     const thigh=[
       [.109,.997,-.269,.026,.028,0x242d39],[.11,.968,-.25,.073,.075,0x263443],
       [.111,.946,-.221,.088,.091,0x273441],[.113,.927,-.203,.091,.09,0x313c49],
       [.114,.904,-.182,.086,.092,pants],[.115,.89,-.166,.088,.095,0x2a3747],
       [.116,.862,-.146,.09,.093,pants],[.118,.823,-.108,.084,.088,pants],
       [.119,.781,-.065,.082,.081,0x303e4f],[.12,.731,-.018,.077,.079,pants],
       [.123,.688,.023,.073,.076,0x303d4e],[.124,.668,.041,.074,.073,0x354354],
       [.125,.655,.053,.068,.069,0x263444],[.126,.642,.067,.071,.071,0x304052],
       [.126,.62,.09,.07,.074,pants],[.126,.605,.104,.065,.068,0x2c3946]
     ]
     const stripe=sweep(thigh,t,s,24)
     const at=s>0?2:10
     for(let i=1;i<stripe.length-1;i++)line(stripe[i-1][at].point.toArray(),stripe[i][at].point.toArray(),.00155,0x222d39,t,0,.00155,4)
     oval(...knee,.069,.076,.073,0x2f3e4f,t)
     sweep([
       [.126,.61,.1,.056,.059,pants],[.124,.573,.078,.063,.066,0x334355],
       [.123,.545,.063,.064,.067,0x2b3845],[.122,.528,.05,.061,.064,0x243342],
       [.121,.499,.034,.062,.065,0x303c4c],[.121,.467,.015,.065,.067,pants],
       [.119,.41,-.018,.061,.063,0x2a3746],[.117,.338,-.061,.053,.058,pants],
       [.116,.285,-.091,.051,.052,0x2b3745],[.115,.256,-.112,.052,.049,pants],
       [.114,.241,-.121,.046,.047,0x25303e],[.113,.225,-.13,.043,.043,0x22303c]
     ],t+2,s,17)
     const footY=.306+.163*s
     oval(s*.113,footY+.071,-.08,.056,.065,.141,glove,tag)
     oval(s*.113,footY+.044,-.007,.061,.039,.09,soft,tag)
     oval(s*.113,footY+.021,-.058,.061,.017,.148,0xa9a59d,tag)
     for(let j=0;j<4;j++)line([s*.078,footY+.116-.013*j,-.036+.017*j],[s*.145,footY+.116-.013*j,-.036+.017*j],.003,alloy,tag)
     body=0
   }
   // Lever-operated bell, bronze end cap, separate striker and return.
   const x=-.095,z=.356
   line([x,1.136,z],[x,1.151,z],.019,black,12,0,.021,16)
   line([x,1.15,z],[x,1.154,z],.0264,0x141a1c,12,0,.027,24)
   line([x,1.155,z],[x,1.157,z],.027,0xe2c989,20,0,.0265,28)
   oval(x,1.156,z,.0264,.019,.0264,0xd8a754,20,0,28,10,-.027)
   oval(x,1.174,z,.0053,.0036,.0053,0x383633,20)
   line([x,1.151,z],[-.126,1.149,.323],.0042,0x222831,23,0,.0029,8)
   oval(-.127,1.153,.324,.008,.009,.008,0x33353a,23)
   line([-.124,1.146,.324],[-.144,1.137,.3],.004,0x212629,23,0,.006,8)
   oval(-.145,1.137,.3,.014,.006,.007,0x282b2e,23)
   for(let i=0;i<4;i++)box(-.152+i*.0047,1.142,.3,.0012,.0014,.008,0x52575d,23)
 }
 // Helmet and straps are authored in head-bone coordinates. Backpack
 // follows the thorax, never the crank, even as the rider stops.
 oval(0,1.667,.004,.113,.115,.148,black,6,0,near?16:8,near?4:3,0)
 oval(0,1.682,.004,.118,.117,.155,white,6,2,near?20:10,near?6:3,-.015)
 if(near){
   oval(0,1.688,.116,.093,.012,.061,black,6,0,10,3)
   line([-.074,1.541,.059],[-.011,1.505,.048],.006,black,6)
   line([.074,1.541,.059],[-.011,1.505,.048],.006,black,6)
   box(-.026,1.514,.051,.019,.015,.015,dark,6)
   box(0,1.695,-.15,.053,.016,.013,red,6)
   box(0,1.705,-.152,.041,.009,.011,0xffaf96,6)
 }
 for(const s of [-1,1]){
   line([.087*s,1.677,-.058],[.072*s,1.538,.058],.007,black,6)
   line([.089*s,1.678,.076],[.072*s,1.538,.058],.006,black,6)
   if(near)for(const q of [.196,.589,1.042]){
     // Narrow air intakes follow the ellipsoid instead of floating discs.
     tone.setHex(black)
     for(let j=0;j<=7;j++){
       const a=-.971+j*.243,r=cos(a),i=xyz.length/3
       for(const b of [q-.075,q+.075]){
        const x=s*r*sin(b),y=r*cos(b),z=sin(a)
        vertex(V(.122*x,1.682+.121*y,.004+.161*z),V(x,y,z),1,6,0)
       }
       if(j)s>0?quad(i-2,i,i+1,i-1):quad(i-2,i-1,i+1,i)
     }
   }
 }
 // Reinforced foil-lined delivery bag. A soft corner radius, tapered
 // floor and zip seam keep it visually separate from the rider's jacket.
 if(near){
   function bag(rows,c,dye=0){
     tone.setHex(c)
     const pts=[[-.82,1],[-1,.845],[-1,-.845],[-.82,-1],[.82,-1],[1,-.845],[1,.845],[.82,1]]
     for(const [j,[y,w,d]] of rows.entries()){
       const base=xyz.length/3
       for(let i=0;i<8;i++){
        const [x,z]=pts[i],q=base+i,t=base+(i+1)%8
        vertex(V(x*w,y,-.295+z*d),V(abs(x)===1?x:x*.39,w?.038:y<1.2?-1:1,abs(z)===1?z:z*.39).normalize(),j?.971:.73,7,dye)
        if(j)quad(q-8,q,t,t-8)
       }
     }
   }
   bag([[1.068,.191,.158],[1.164,.206,.177],[1.321,.202,.173],[1.494,.208,.175],[1.52,.197,.167]],white,3)
   bag([[1.465,.211,.178],[1.479,.211,.178]],dark)
   bag([[1.507,.209,.178],[1.533,.214,.183],[1.552,.201,.172],[1.558,0,0]],black)
   bag([[1.051,0,0],[1.052,.185,.154],[1.068,.208,.173],[1.087,.208,.173]],dark)
   box(0,1.54,-.398,.12,.021,.037,black,7)
   for(const s of [-1,1]){
    box(s*.146,1.304,-.476,.018,.409,.014,dark,7)
    box(s*.097,1.471,-.483,.011,.037,.013,alloy,7)
   }
 }else{
   box(0,1.302,-.295,.414,.486,.348,white,7,3)
   box(0,1.536,-.295,.428,.048,.366,black,7)
   box(0,1.069,-.295,.424,.045,.355,dark,7)
 }
 box(0,1.228,-.478,.409,.044,.018,white,7)
 box(0,1.373,-.478,.156,.113,.019,white,7)
 for(let s of [-1,1]){
   line([s*.14,1.485,-.177],[s*.14,1.459,.092],.019,black,7)
   line([s*.14,1.459,.092],[s*.161,1.239,.099],.018,black,7)
   line([s*.161,1.239,.099],[s*.172,1.138,-.146],.02,black,7)
   box(s*.211,1.228,-.295,.012,.044,.334,white,7)
   if(near){
     box(s*.208,1.299,-.455,.026,.444,.023,dark,7)
     box(s*.208,1.299,-.135,.026,.444,.023,dark,7)
     for(let j=0;j<3;j++)box(s*(.041-.013*j),1.405-.029*j,-.491,.018,.023,.008,black,7)
   }
 }
 const g=new T.InstancedBufferGeometry()
 for(let [name,data,n] of [['position',xyz,3],['normal',normal,3],['color',tint,3],['cycle',tags,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
 g.setIndex(indices);g.instanceCount=0
 if(pilot)g.userData.controlMarks=controlMarks
 return g
}

// The two inboard fingers cover the levers. The outer pair supports
// the heel of each hand on the rubber. Work entirely in the swept bar
// frame, upstream of steering, without a new attribute or skinning pass.
function gripControls(T,g,seen,marks){
 const {position,normal}=g.attributes
 const C=cos(.368),S=sin(.368),D=cos(.035),P=sin(.035)
 const frame=new T.Matrix4(),inv=new T.Matrix4()
 const vec=()=>new T.Vector3(),A=vec(),H=vec(),F=vec(),v=vec(),n=vec(),scale=vec().setScalar(.001)
 const base=[.078,.172,.263,.391,.465,.531,.701,.839,.915,.974,1]
 // Centres of the eleven knitted courses in millimetres, measured from
 // the grip axis. Derive each section normal from its two neighbours.
 const ready=[30,-5.3,32.7,4.1,34.7,13,35.3,25.8,33.8,33.2,31.2,39.3,20.7,53.1,9,61.5,1.5,64.5,-4.5,65.4,-7.2,65.7]
 const pull=[30,-5.3,33,4,34.8,13,34.4,25,32.4,32,29.4,38,18,49.6,4.6,55.9,-3.5,57.21,-9.4,57.21,-12,56.5]
 const touch=[30,-5.3,33,4,34.8,13,34.9,25.75,33,33.2,30.3,39.5,19.5,53.34,6.45,60.62,-1.83,62.62,-7.15,62.77,-9.74,61.97]
 const loosen=[30,-5,31,2,30,12,25,22,20,27,15,29,.5,31,-14,30,-20,26,-25,22,-27,20]
 const lift=[30,-5,33,4,35,12,34,23,31,29,27,33,15,39,3,40,-4,39,-9,38,-11,37]
 const free=[30,-5.3,32,4.6,33.6,13.7,34.4,26.7,34.6,34.5,34.3,41.3,32.8,58.4,31.3,72.7,30.2,80.5,29.7,86.5,29.2,89]
 // Two broad arcs bring the right thumb round the inside of the bar
 // to the sprung paddle. Keep ring orientation through opposition,
 // particularly at the tip where the original tangent reverses.
 const reach=[
   [-207,1128,295,-205,1119,294,-204,1110,292,-202,1102,291,-199,1096,291,-196,1089,292,-192,1084,294,-188,1079,296,-185,1077,298],
   [-206,1128,295,-202,1118,294,-197,1111,292,-191,1105,290,-185,1101,288,-178,1097,287,-171,1094,286,-166,1093,286,-162,1093,285],
   [-205,1129,295,-199,1124,294,-190,1124,293,-182,1126,292,-175,1128,292,-167,1131,290.3,-159,1134,288.7,-154,1135,288.2,-151,1136,288.3],
   [-205,1129,295,-199,1123,295,-192,1119,296,-184,1118,298,-177,1119,301,-170,1122,304,-164,1127,306.3,-160,1132.25,308.7,-159,1135.6,310.1]
 ]
 const axis=vec(),x=vec(),y=vec(),radius=[13.1,12.6,12.2,11.8,11.2,10.4,8.9,6.1,2.3]
 function oppose(ids,p){
   const a=new Float32Array(ids.length*6)
   x.set(-S,0,C)
   for(let j=0;j<9;j++){
     axis.fromArray(p,3*min(8,j+1)).sub(v.fromArray(p,3*max(0,j-1))).normalize()
     x.addScaledVector(axis,-x.dot(axis)).normalize()
     y.crossVectors(x,axis)
     for(let u=0;u<20;u++){
       const theta=-.42+u*TAU/20,i=j*20+u,w=j===0?.26:j===1?.72:1
       n.copy(x).multiplyScalar(cos(theta)).addScaledVector(y,sin(theta))
       v.fromArray(p,j*3).addScaledVector(n,radius[j]).multiplyScalar(.001)
       if(j>=7)n.addScaledVector(axis,j===8?1.164:.354).normalize()
       if(w<1){
         v.lerp(A.fromBufferAttribute(position,ids[i]),1-w)
         n.lerp(A.fromBufferAttribute(normal,ids[i]),1-w).normalize()
       }
       v.toArray(a,i*6);n.toArray(a,i*6+3)
     }
   }
   return a
 }
 function shape(id,j,p,out,i){
   v.fromBufferAttribute(position,id).applyMatrix4(inv)
   n.fromBufferAttribute(normal,id).transformDirection(inv)
   const f=j===5?20:j===4?8:12,ring=floor(i/f)
   if(j<4){
     const u=ring*2,l=ring?u-2:0,r=ring===10?u:u+2
     const R=19.86+[10.7,10.7,10.2,9.2][j]
     const old=-.45+base[ring]*([2.955,3.04,2.93,2.63][j]+.45)
     const h=v.y-R*cos(old),z=v.z-R*sin(old)
     const turn=atan2(p[l]-p[r],p[r+1]-p[l+1])-old,c=cos(turn),s=sin(turn)
     const dy=n.y,dz=n.z
     const extra=p===ready||p===pull||p===touch?j*base[ring]:0
     v.y=p[u]+c*h-s*z-extra*.43
     v.z=p[u+1]+s*h+c*z+extra*(p===ready?1.23:p===touch?.67:-1.935)
     n.y=c*dy-s*dz;n.z=s*dy+c*dz
   }else if(j===4){
     const a=v.x+94,z=v.z-11,c=cos(.112),s=sin(.112),x=n.x
     v.x=c*a+s*z-94;v.z=c*z-s*a+11
     n.x=c*x+s*n.z;n.z=c*n.z-s*x
   }else{
     const t=smooth(-.68,3.2,ring)
     const turn=t*.988,c=cos(turn),s=sin(turn)
     const y=v.y-8,z=v.z+36,ny=n.y
     v.y=8+c*y-s*z;v.z=-36+c*z+s*y
     n.y=c*ny-s*n.z;n.z=c*n.z+s*ny
   }
   v.applyMatrix4(frame).toArray(out,6*i)
   n.transformDirection(frame).toArray(out,6*i+3)
 }
 const sections=marks.map(({s,j,start})=>{
   frame.makeBasis(A.set(s*C*D,-P,-S*D),H.set(s*C*P,D,-S*P),F.set(s*S,0,C))
   frame.scale(scale).setPosition(s*.258,1.122,.312)
   inv.copy(frame).invert()
   const size=j===5?180:j===4?72:132,ids=new Uint16Array(size)
   let low=Infinity,high=0
   for(let i=0;i<size;i++){
     const id=ids[i]=seen.get(start+i)
     low=min(low,id);high=max(high,id)
   }
   function key(p){
     const a=new Float32Array(size*6)
     for(let i=0;i<size;i++){
       if(!p){
         v.fromBufferAttribute(position,ids[i]).toArray(a,6*i)
         n.fromBufferAttribute(normal,ids[i]).toArray(a,6*i+3)
       }else shape(ids[i],j,p,a,i)
     }
     return a
   }
   const idle=key(j<2?ready:null),squeeze=j<2||j===4?key(pull):idle
   return {s,j,ids,idle,squeeze,touch:j<2?key(touch):idle,bell:j===5&&s<0?[idle,...reach.map(p=>oppose(ids,p))]:null,range:{start:3*low,count:3*(high-low+1)},
     part:j===2||j===3?key(loosen):null,rise:j===2||j===3?key(lift):null,
     open:j!==4?key(free):idle}
 })
 return linkControls(T,position,normal,sections)
}
// Preserve any pending updates if the game advances more than once
// between draws. Only the moving sections upload. A wheel turn alone
// still uses the original shader and doesn't write a vertex.
function linkControls(T,position,normal,sections){
 const pa=position.array,na=normal.array
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 let brake0=-1,bell0=-1,left0=-1,right0=-1
 function dirty(attr,range){
   const list=attr.updateRanges
   if(list[0]?.count!==attr.array.length&&!list.includes(range))list.push(range)
 }
 return function controls(pressure,age,mounted,hands){
   const left=hands?.leftOpen||0,right=hands?.rightOpen||0
   const brake=mounted?clamp(pressure||0,0,1):0
   // First reach the thumb paddle, then trip it. A dismount releases
   // either control before lifting that hand away from the steering.
   const bell=mounted&&age<.254?(1-smooth(0,.108,right))*(
     3*smooth(0,.065,age)*(1-smooth(.142,.254,age))+
     smooth(.065,.094,age)*(1-smooth(.105,.142,age))):0
   const angle=bell>3?-.335*(bell-3):0
   if(left===left0&&right===right0&&brake===brake0&&bell===bell0)return angle
   let changed=false
   for(let j=0;j<sections.length;j++){
     const q=sections[j],release=q.s>0?left:right
     const opening=q.part?release:max(0,(release-.108)/.892)
     const applied=brake*(1-smooth(0,.108,release))
     let first=q.idle,last=q.idle,v=0
     if(opening){
       if(q.part&&opening<.26){last=q.part;v=opening/.26}
       else if(q.part&&opening<.538){first=q.part;last=q.rise;v=(opening-.26)/.278}
       else{first=q.rise||first;last=q.open;v=q.rise?(opening-.538)/.462:opening}
     }else if(q.j<2||q.j===4){
       if(applied<.21){last=q.touch;v=q.j===4?0:applied/.21}
       else{first=q.touch;last=q.squeeze;v=(applied-.21)/.79}
     }else if(q.bell){
       const key=min(3,floor(bell));first=q.bell[key];last=q.bell[key+1];v=bell-key
     }
     if(q.a===first&&q.b===last&&q.at===v)continue
     q.a=first;q.b=last;q.at=v
     for(let i=0;i<q.ids.length;i++){
       const dst=3*q.ids[i],u=6*i
       for(let h=0;h<3;h++){
         const l=u+h,m=l+3
         pa[dst+h]=first[l]+(last[l]-first[l])*v
         na[dst+h]=first[m]+(last[m]-first[m])*v
       }
       const x=na[dst],y=na[dst+1],z=na[dst+2],f=1/sqrt(x*x+y*y+z*z)
       na[dst]=x*f;na[dst+1]=y*f;na[dst+2]=z*f
     }
     dirty(position,q.range);dirty(normal,q.range);changed=true
   }
   if(changed)position.needsUpdate=normal.needsUpdate=true
   brake0=brake;bell0=bell;left0=left;right0=right
   return angle
 }
}

function rider(T,data,k){
 const e=new T.Euler(),twist=new T.Matrix4(),sc=new T.Vector3(),v=new T.Vector3(),root=new T.Matrix4()
 const m=Array.from({length:17},()=>new T.Matrix4())
 // Fast road riders keep close-fitting contrast jerseys over dark bibs.
 const jerseys=[[.008,.294,.336],[.762,.072,.044],[.804,.607,.014],[.03,.053,.149],[.754,.739,.711],[.305,.032,.101]]
 return function pose(o,time,slot,alpha){
   const base=slot*72*4,h=o.scale,w=o.width,P=o.phase,spin=o.spin
   const grade=s=>{
     const x=o.x+o.dx*s,z=o.z+o.dz*s
     if(o.bridge)return o.river.height(x,z)
     return ((z< -18100?window.Landmarks?.broadwayBridge?.vehicleGround?.(x,z):undefined)??k.height(x,z))+(o.river?o.river.height(x,z):o.platform??ground)
   }
   const back=grade(-.533),front=grade(.533),mid=(back+front)*.5
   const pitch=atan2(back-front,1.066),phase=sin(P)
   const lean=o.tilt-.038*o.foot+.013*phase*(1-o.foot)
   root.makeRotationFromEuler(e.set(pitch,o.dir,lean,'YXZ'))
   root.setPosition(o.x,mid+.0016,o.z)
   function put(id){
     const a=m[id].elements,j=base+id*12
     data[j]=a[0];data[j+1]=a[4];data[j+2]=a[8];data[j+3]=a[12]
     data[j+4]=a[1];data[j+5]=a[5];data[j+6]=a[9];data[j+7]=a[13]
     data[j+8]=a[2];data[j+9]=a[6];data[j+10]=a[10];data[j+11]=a[14]
   }
   function joint(id,parent,x,y,z,a,b=0,c=0,len=1,roll=0){
     if(parent>=0)v.set(x,y,z).applyMatrix4(m[parent])
     const q=m[id]
     q.makeRotationFromEuler(e.set(a,b,c,'YXZ'))
     if(roll)q.multiply(twist.makeRotationY(roll))
     q.scale(sc.set(w,h*len,h))
     const u=q.elements
     u[12]=v.x-x*u[0]-y*u[4]-z*u[8]
     u[13]=v.y-x*u[1]-y*u[5]-z*u[9]
     u[14]=v.z-x*u[2]-y*u[6]-z*u[10]
   }
   const pulse=sin(o.delay+time*1.14),shift=o.foot
   v.set(.043*shift,1.005-.059*shift+.004*pulse,(o.mode===2?-.232:-.254)+.112*shift)
   joint(0,-1,0,.924,0,.133,.041*phase)
   const race=o.mode===2,steer=o.steer||0
   const tilt=(o.mode<2?.441:race?.816+.8*(1-h)+.17*abs(steer):.488)+.041*o.relax+.016*pulse-.102*shift
   joint(1,0,0,1.076,0,tilt,-.023*phase,.019*phase)
   joint(2,1,0,1.506,.022,.108+.036*pulse,.094*pulse+.47*shift*sin(time*1.4+o.delay))
   for(let s of [-1,1]){
     const b=s>0?10:3,x=.094*s,drop=s>0?shift:0
     v.set(x,.924,0).applyMatrix4(m[0])
     const forward=-.129+s*.163*phase+drop*.075-v.z
     const down=v.y-(.389+s*.163*cos(P))*(1-drop)-drop*.068
     const len=hypot(forward,down),bend=Math.acos(min(.998,len/(.86*h))),angle=atan2(-forward,down)
     const stretch=max(1,len/(.85828*h))
     joint(b,0,x,.924,0,angle-bend,0,s*(.022+drop*.106),stretch)
     joint(b+1,b,x,.494,0,angle+bend,0,s*(-.022+drop*.061),stretch)
     joint(b+2,b+1,x,.064,0,.086*s*phase*(1-drop),s*.061)
     // Solve the elbow from the wrist at the grip, not a walking swing.
     const shoulder=.19*s*(o.type===0?1:.933),hand=shoulder+.026*s
     v.set(shoulder,1.43,0).applyMatrix4(m[1])
     // Let the elbow track a little outside the moving grip. Project the
     // two limb lengths into its vertical plane before solving the bend.
     const grip=s*(race?.215:.245),reach=(race?.442:.288)-.35-.066*h
     const wristX=grip*cos(steer)+reach*sin(steer)
     const dz=.35+reach*cos(steer)-grip*sin(steer)-v.z
     const dy=v.y-(race?1.018:1.132),l=hypot(dy,dz),ang=atan2(-dz,dy)
     const ex=s*(race?.231:.253)+.26*(wristX-grip),dx=ex-v.x,fx=wristX-ex
     const upper=.253*h,lower=.271*h,spread=.026*w
     const a2=spread*spread-dx*dx,b2=fx*fx
     let A=sqrt(upper*upper+a2),B=sqrt(lower*lower-b2)
     const scale=max(1,l/(A+B))
     if(scale>1){
       A=sqrt((upper*scale)**2+a2);B=sqrt((lower*scale)**2-b2)
     }
     const arm=ang+Math.acos(clamp((l*l+A*A-B*B)/(2*l*A),-1,1))
     const fore=ang-Math.acos(clamp((l*l+B*B-A*A)/(2*l*B),-1,1))
     joint(b+3,1,shoulder,1.43,0,arm,0,atan2(dx,A)-atan2(s*spread,upper*scale),scale)
     joint(b+4,b+3,hand,1.177,0,fore,0,atan2(fx,B),scale)
     joint(b+5,b+4,hand,.906,0,-1.548,steer-s*.061,0,1,-1.319*s)
   }
   for(let j=0;j<16;j++){
     if(j===9)m[j].copy(root)
     else m[j].premultiply(root)
     put(j)
   }
   // No hanging totes when riding. Use the two accessory matrices as the
   // bike-to-world frame and its rotary parameters for the equipment draw.
   data[base+192]=spin;data[base+193]=P;data[base+194]=o.mode;data[base+195]=o.id%3+.5+(o.steer||0)
   data.set(o.colors,base+204)
   if(race){
     data.set(jerseys[(o.id>>>8)%jerseys.length],base+212)
     data[base+216]=.014;data[base+217]=.017;data[base+218]=.025
   }
   data[base+207]=1.063 // curled fingers around the swept grip
   const i=base+252
   data[i]=o.x;data[i+1]=h;data[i+2]=o.z;data[i+3]=alpha
   function mark(n,pt){
     data[i+4*n]=pt.x-o.x;data[i+4*n+1]=pt.y-mid;data[i+4*n+2]=pt.z-o.z
   }
   mark(1,v.set(0,1.65,.02).applyMatrix4(m[2]));data[i+7]=0
   for(let s of [-1,1]){
     mark(s<0?2:3,v.set(0,.062,s*.533).applyMatrix4(root))
     mark(s<0?4:5,v.set(0,.348,s*.533).applyMatrix4(root))
   }
   // A rear contact can request the first pose before the visible crowd
   // pass has computed crossfall. The wheel grade above is still valid.
   data[i+24]=mid;data[i+25]=o.slopeX??0;data[i+26]=o.slopeZ??0;data[i+27]=pulse*.36
   data[i+28]=o.build;data[i+29]=o.shoulder;data[i+30]=1;data[i+31]=3+4*(o.id%8)
   data[i+32]=(o.type%2)+2*(o.id%7);data[i+33]=.988;data[i+34]=1
   data[i+35]=1-smooth(.012,.104,abs((time+o.delay)%3.93-1))
 }
}
function equipment(k,texture){
 const T=k.T
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.13})
 mat.name='Cycle fleet / enamel and canvas'
 mat.customProgramCacheKey=()=>'cityCycles.3'
 mat.onBeforeCompile=sh=>{
   sh.uniforms.bikeRig={value:texture}
   sh.vertexShader=`
     uniform highp sampler2D bikeRig;
     attribute float poseRow;
     attribute vec2 cycle;
     varying float fadeBike;
     vec4 fetchPart(int q){return texelFetch(bikeRig,ivec2(q,int(poseRow)),0);}
     mat4 mount(int p){return transpose(mat4(fetchPart(p),fetchPart(p+1),fetchPart(p+2),vec4(0.,0.,0.,1.)));}
   `+sh.vertexShader.replace('#include <color_vertex>',`
     #include <color_vertex>
     vec4 spec=fetchPart(48);
     fadeBike=fetchPart(63).w;
     if(cycle.y==1.){
       vec3 enamel=spec.w<1.?vec3(.014,.436,.466):spec.w<2.?vec3(.918,.045,.024):vec3(.745,.746,.726);
       vColor.rgb*=(spec.z<1. || cycle.x==8.)?vec3(.013,.265,.196):spec.z<2.?vec3(.793,.806,.822):spec.z<3.?enamel:vec3(.043,.052,.064);
     }else if(cycle.y==2.){
       vColor.rgb*=spec.w<1.?vec3(.013,.012,.022):spec.w<2.?vec3(.979,.44,.007):vec3(.815);
     }else if(cycle.y==3.)vColor.rgb*=spec.z>3.?vec3(.038,.221,.133):vec3(.532,.024,.012);
   `).replace('#include <beginnormal_vertex>',`
     float part=cycle.x;
     mat4 root=mount(part==6.?6:part==7.?3:27);
     vec3 p=position,n=normal;
     if(part>=1.&&part<=5.){
       float a=part<3.?spec.x:spec.y;
       float si=sin(a),co=cos(a);
       mat2 spin=mat2(co,si,-si,co);
       if(part<=3.){
         vec2 hub=part==3.?vec2(.306,-.05):vec2(.337,part==1.?-.533:.533);
         if(part<3. && spec.z==2. && length(p.yz-hub)>.265)p.x*=.67;
         p.yz=hub+spin*(p.yz-hub);
         n.yz=spin*n.yz;
         // Compression flattens the tire at the road tangent instead
         // of rolling the wheel up onto each vertex of a polygon.
         if(part<3. && p.y<.029)p.y=max(-.0022,p.y-.007*(1.-smoothstep(.005,.029,p.y)));
       }else p.yz+=(part==4.?.163:-.163)*vec2(co-1.,si);
     }
     if(part==2. || part==12. || part==16. || part==17. || (part==8. && position.z>0.) || (part==11. && position.z>.7)){
       float a=fract(spec.w)-.5,si=sin(a),co=cos(a);
       mat2 steer=mat2(co,-si,si,co);
       p.xz=vec2(0.,.35)+steer*(p.xz-vec2(0.,.35));
       n.xz=steer*n.xz;
     }
     if((part==11. && spec.z!=1.) || (part==7. && spec.z<3.) || (part==9. && spec.z<3. && spec.z!=1.) || (part==8. && spec.z>1.)
        || (spec.z==2.?(part==15. || part==17.):(part==14. || part==16.)))p=vec3(0.);
     vec3 objectNormal=mat3(root)*n;
   `).replace('#include <begin_vertex>','vec3 transformed=(root*vec4(p,1.)).xyz;')
   sh.fragmentShader='varying float fadeBike;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     if(fadeBike<.999 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fadeBike)discard;
   `)
 }
 k.inMotion?.(mat)
 const batches=[]
 for(const detail of [true,false]){
   const g=model(T,detail,false,false,true)
   const row=new T.InstancedBufferAttribute(new Float32Array(18),1)
   row.setUsage(T.DynamicDrawUsage);g.setAttribute('poseRow',row)
   const mesh=new T.Mesh(g,mat)
   mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.visible=false
   mesh.name=detail?'Cycles / street':'Cycles / distant'
   k.scene.add(mesh);batches.push({g,row,mesh})
 }
 return batches
}
window.CityBikes=function CityBikes(k,create,texture,data){
 const graph=network(k,create),solve=rider(k.T,data,k)
 // Keep the same nearest riders in the collision pass when the driver
 // turns away or backs up. Tokens outside the draw budget stay excluded.
 const visibleRiders=new Array(k.eco?5:10).fill(null),roadRiders=[]
 function roadOffer(o){
   if(o.visibility>.18&&Number.isFinite(o.len)&&!k.roadActors?.hidden(o)){
     o.ground=(k.height?.(o.x,o.z)||0)+(o.platform??ground)
     roadRiders.push(o)
   }
   offerDriver(o)
 }
 let offerDriver
 let count=0
 // Register with the same shader warmup as the pedestrian mesh. Waiting
 // until the first nearby rider lets CityPrepare hide only the bicycle.
 const batches=equipment(k,texture)
 function collect(t,dt,offer){
   if(count)visibleRiders.fill(null,0,count)
   count=0
   for(const b of batches)b.g.instanceCount=0
   roadRiders.length=0
   if(k.playerCar?.active){
     offerDriver=offer
     graph.collect(t,dt,roadOffer)
   }else graph.collect(t,dt,offer)
 }
 function submit(o,j){
   const b=batches[o.d<(k.eco?15:24)?0:1]
   b.row.array[b.g.instanceCount++]=j
 }
 function pose(o,t,j,alpha){
   if((!o.greenway||k.playerCar?.active&&Number.isFinite(o.len))&&alpha*o.visibility>.18){
     visibleRiders[count++]=o
     // District-specific riders can also be submitted outside graph.collect.
     if(k.playerCar?.active&&!roadRiders.includes(o))roadRiders.push(o)
   }
   solve(o,t,j,alpha*o.visibility)
   submit(o,j)
 }
 function commit(stats){
   graph.stats.visible=0
   for(const b of batches){
     const n=b.g.instanceCount
     b.mesh.visible=!!n
     if(n){
       b.row.needsUpdate=true;stats.triangles+=n*b.g.index.count/3;stats.batches++
       graph.stats.visible+=n
     }
   }
 }
 return {...graph,collect,pose,commit,visibleRiders,roadRiders,submit,seed:solve}
}
// Bake the shared-bike variant for stationary instances. Omit the
// helmet and courier gear, leaving a mask for enamel vs. silver frames.
window.CityBikes.parked=(T,close,distant=false,pilot=false)=>{
 const g=model(T,close,distant,pilot)
 const out=new T.BufferGeometry(),seen=new Map(),position=[],normal=[],color=[],paint=[],component=[],ids=[]
 const {position:p,normal:n,color:c,cycle:t}=g.attributes
 for(const j of g.index.array){
   const part=t.getX(j)
   if(part===6||part===7||part===9)continue
   if(!seen.has(j)){
     seen.set(j,paint.length)
     position.push(p.getX(j),p.getY(j),p.getZ(j));normal.push(n.getX(j),n.getY(j),n.getZ(j))
     color.push(c.getX(j),c.getY(j),c.getZ(j));paint.push(t.getY(j)===1?1:0);component.push(part)
   }
   ids.push(seen.get(j))
 }
 for(const [name,a,n] of [['position',position,3],['normal',normal,3],['color',color,3],['paint',paint,1]])
   out.setAttribute(name,new T.Float32BufferAttribute(a,n))
 out.setAttribute('rackPart',new T.Uint8BufferAttribute(component,1))
 if(pilot)out.userData.controls=gripControls(T,out,seen,g.userData.controlMarks)
 out.setIndex(ids);g.dispose()
 return out
}
})()


;
// city/birds.js
;// Park wildlife. Coordinates are small habitat islands in the local city projection.
// Heights follow the actual authored water and plaza tops, including the south Pond overlay.
;(()=>{
const {PI,sin,cos,abs,hypot,min,max,atan2}=Math,tau=2*PI
const smooth=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
const pulse=(t,c,w)=>smooth(1-abs(t-c)/w)
const sites=[
 // center x,z, surveyed surface, yaw, species, activity radius, local trajectories
 [-691.33539,-5395.50626,9.501,-.54625343,'ducks',83,
  [[28.24,.12,3.054,4.36,.087,.40,true],[28.24,.12,2.967,4.127,.087,-.684],[28.24,.12,3.318,4.694,.087,-1.932],
   [-19,-2,3.35,1.32,-.126,1.31],[-19,-2,3.43,1.54,-.126,2.37,true]]],
 [-1060.10807,-6318.02148,17.165,1.10891273,'ducks',70,
  [[0,0,2.38,.69,.161,.4,true],[0,0,2.28,.81,.161,-.83]]],
 // North shore of the Reservoir. Loose rafts pass from left to right,
 // staggered from 17 to 51 metres out. Each raft shares a frequency so
 // a pause to feed never brings the birds through one another.
 [-1043.34149,-8022.22076,35.003,.062746573,'ducks',121,
  [[1.23,-14.43,2.9,0.99,0.105,-0.18,true],
   [1.21,-14.64,2.92,0.87,0.105,1.56],
   [1.24,-14.52,2.75,0.87,0.105,3.38,true],
   [-3.84,-7.34,4.81,1.51,-0.11,2.32],
   [-3.85,-7.42,4.6,1.45,-0.11,3.27,true],
   [-3.68,-7.45,4.61,1.32,-0.11,5.05],
   [2.71,-2.08,3.62,1.41,0.104,1.78,true],
   [2.79,-2.04,3.88,1.55,0.104,3.06],
   [-9.34,5.86,5.45,2.56,0.075,2.75],
   [-9.07,6.47,5.24,1.96,0.075,1.65,true],
   [-1.82,14.38,5.64,2.34,-0.076,4.19,true],
   [-1.57,14.88,5.91,2.58,-0.076,3.4]]],
 // The south marsh overlook and the water in front of Dana both
 // sit on flat parts of the surveyed 3.895 m Meer water surface.
 [-1074.738247,-9100.076937,3.895,-.31,'ducks',41,
  [[-.018,.103,2.452,1.146,.136,-.32,true],[.164,.012,2.33,1.27,.136,-1.604]]],
 [-896.674483,-9214.388847,3.895,.3548,'ducks',55,
  [[.228,.14,2.324,1.176,-.143,1.432,true],[.261,.089,2.53,1.028,-.143,2.657]]],
 [-1078.04830,-6863.99421,30.215,.06274657,'turtles',53,
  [[6.16,3.8,0,0,0,2.8],[6.64,3.67,0,0,0,-.54],
   [3.35,2.43,1.01,.66,.153,.74],[8.03,1.42,1.64,.56,-.118,3.4]]],
 [-212.588,-957.009,8.519,-.00427407,'pigeons',43,
  [[-.96,-.42],[.22,-.52],[.97,.36],[-.37,.45]]],
 [-6.444,-1662.583,14.282,.06274657,'pigeons',43,
  [[-1,.31],[.56,-.48],[.15,.84]]],
 // Bethesda Terrace, south skirt of the fountain. The small feeding
 // patch stays a full step beyond the circular stone trim.
 [-916.35205,-6204.43625,17.337,.28091273,'pigeons',62,
  [[-1.12,.07],[-.198,-.419],[.891,.175],[.103,.632]]],
 // East of the bottom tread at the Metropolitan Museum. The sidewalk
 // starts four metres behind the group, beyond its entire turning room.
 [-601.23937,-7038.37126,26.244,1.63354290,'pigeons',62,
  [[-.964,-.412],[.325,-.291],[.876,.618],[-.40,.453]]],
 // Columbus Circle’s east walk. The full turning envelope lies inside
 // the paving at least half a metre from the fountain return.
 [-1312.38956,-5140.84382,24.388,.06274657,'pigeons',62,
  [[-1.058,-.195],[-.27,.432],[.602,-.498],[1.226,.143]]]
]
const [pondSite,lakePair,reservoirSite]=sites
const plazaFlock=sites.find(site=>site[4]==='pigeons'&&site[6].length===4)
window.CityBirds=function(k){
 const {T,scene}=k
 const stats={active:false,animals:0,ducks:0,pigeons:0,turtles:0,calls:0,triangles:0}
 let here,active
 const mallards=[]
 function* build(site){
  let [x,z,y,angle]=site
  const kind=site[4],paths=site[6]
  const stride=kind==='ducks'?3:5
  const group=new T.Group(),joints=Array.from({length:36},()=>new T.Matrix4())
  group.name='Wildlife / '+kind;group.position.set(x,y,z);group.rotation.y=angle
  const clock={value:0},beats=new Float32Array(24*4)
  if(kind==='turtles')for(let j=0;j<beats.length;j+=4)beats[j]=.54
  const surface=()=>({p:[],c:[],j:[],i:[]})
  let body=surface(),film=surface()
  const color=new T.Color(),euler=new T.Euler(0,0,0,'YXZ')
  let joint=0,lastColor
  function vertex(m,X,Y,Z,c,light=1,a=1){
   if(c!==lastColor){color.setHex(c);lastColor=c}
   m.p.push(X,Y,Z);m.j.push(joint)
   m.c.push(color.r*light,color.g*light,color.b*light)
   if(m===film)m.c.push(a)
  }
  function strip(m,n,a,b){
   for(let i=0;i<n;i++){
    const t=(i+1)%n
    m.i.push(a+i,a+t,b+i,b+i,a+t,b+t)
   }
  }
  // Cross-sections in metres along +Z (the bird's heading). Lighter dorsal plumage.
  function loft(c,rows,n=9){
   let last
   for(const [Z,Y,rx,ry,X=0,tone=c] of rows){
    const start=body.j.length
    for(let i=0;i<n;i++){
     const a=tau*i/n
     vertex(body,X+cos(a)*rx,Y+sin(a)*ry,Z,tone,.86+.19*sin(a))
    }
    if(last!=null)strip(body,n,last,start)
    last=start
   }
  }
  function oval(c,x,y,z,w,h,d,n=7,l=4){
   const rings=[]
   for(let i=0;i<=l;i++){
    const a=PI*i/l
    rings.push([z-d*cos(a),y,w*sin(a),h*sin(a),x])
   }
   loft(c,rings,n)
  }
  const along=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3(),pole=new T.Vector3()
  function rod(c,X,Y,Z,u,v,w,r,q=r,n=6){
   along.set(u-X,v-Y,w-Z).normalize()
   if(abs(along.y)>.94)pole.set(1,0,0);else pole.set(0,1,0)
   side.crossVectors(along,pole).normalize();up.crossVectors(along,side)
   const base=body.j.length
   for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    const a=tau*i/n,b=(j?q:r)*cos(a),d=(j?q:r)*sin(a)
    vertex(body,(j?u:X)+b*side.x+d*up.x,(j?v:Y)+b*side.y+d*up.y,(j?w:Z)+b*side.z+d*up.z,c,.89+.12*sin(a))
   }
   strip(body,n,base,base+n)
   for(let i=1;i<n-1;i++)body.i.push(base,base+i+1,base+i,base+n,base+n+i,base+n+i+1)
  }
  function contact(rx,rz,a){
   let last
   for(const r of [0,.52,1]){
    const start=film.j.length
    for(let i=0;i<16;i++){
     const t=tau*i/16
     vertex(film,rx*r*cos(t),.005,rz*r*sin(t),0x181713,1,a*(1-r*r))
    }
    if(last!=null)strip(film,16,last,start)
    last=start
   }
  }
  // Project a low-resolution copy of the moving silhouette onto the
  // water. The low crest and high crown separate as the eye drops.
  function reflection(rows){
   const n=k.eco?7:9
   let last
   for(const [y,z,w,l,tone] of rows){
    const start=film.j.length
    for(let i=0;i<n;i++){
     const a=tau*i/n
     vertex(film,w*cos(a),.174+y,z-l*sin(a),tone,.439,.27)
    }
    if(last!=null)strip(film,n,last,start)
    last=start
   }
  }
  function wake(s){
   contact(.143*s,.286*s,.612)
   if(s===1){
    // Two advancing circles are emitted by the bill on a feeding dip.
    const n=k.eco?13:18
    for(let j=0;j<2;j++){
     let start=film.j.length
     for(let i=0;i<=n;i++){
      const a=i*tau/n
      for(let m=0;m<4;m++){
       const r=.091+.0068*m
       vertex(film,r*cos(a),.015+.004*j,r*sin(a),m===1?0x12231c:0xb5cfc5,1,m===1?.261:m===2?.191:0)
       if(i&&m>0){
        const b=start+4*i+m
        film.i.push(b-5,b-4,b,b,b-1,b-5)
       }
      }
     }
    }
   }
   for(let d of [-1,1])for(let j=0;j<3;j++){
    let start=film.j.length
    for(let i=0;i<=12;i++){
     const f=i/12,X=s*d*(.02+.105*sin(min(f*7,1.57))+.16*f+.125*f*f),Z=s*(.19-j*.207-f*.95)
     const fade=sin(PI*f)**.82*(1-.29*j)
     for(let u=0;u<4;u++)vertex(film,X+d*s*((u-1)*(.014+.015*f)+.009*sin(14*f+1.4*d+j)),.009,Z,
       u===1?0xaeccc0:0x101919,1,u===1?.211*fade:u===2?.393*fade:0)
     if(i)for(let u=0;u<3;u++){
      const a=start+4*i+u
      film.i.push(a-4,a-3,a,a,a-3,a+1)
     }
    }
   }
  }
  function eye(d,x,y,z,r,c){
   oval(c,d*x,y,z,r*.63,r,r,7,3)
   oval(0x110e0c,d*(x+r*.37),y,z,r*.51,r*.7,r*.7,7,3)
   oval(0xf5efe0,d*(x+r*.84),y+.2*r,z+.14*r,r*.19,r*.18,r*.18,4,2)
  }
  function mallard(male){
   const breast=male?0x683727:0x866045,back=male?0x898478:0x64472f,flank=male?0xb0afa6:0x89623e
   loft(flank,[[-.286,.105,.007,0,0,0xd5ccb5],[-.225,.076,.052,.029,0,0x282520],[-.164,.05,.081,.064,0,0x252222],
    [-.125,.043,.096,.071],[-.02,.046,.106,.081],[.062,.052,.101,.081],[.102,.057,.093,.081,0,breast],
    [.161,.059,.068,.063,0,breast],[.188,.058,.045,.042,0,breast],[.203,.061,0,0,0,breast]],14)
   for(let d of [-1,1]){
    loft(back,[[-.238,.103,0,0,.027*d,0x393630],[-.173,.105,.034,.009,.041*d,0x433d34],
     [-.094,.1,.046,.024,.05*d],[-.023,.094,.052,.038,.053*d],[.056,.095,.039,.032,.055*d],[.093,.09,0,0,.061*d]],10)
    // Folded secondaries show a sliver of blue and two pale edges.
    rod(0xb9b5a8,.069*d,.095,-.181,.101*d,.093,-.075,.006,.009)
    rod(0x263563,.073*d,.096,-.174,.104*d,.094,-.081,.004,.007)
    for(let j=0;j<5;j++){
     const u=j*.011,v=.139-j*.0033
     rod(male?0xaba69b:0x9c7c59,d*(.034+u),v-.012,.002-u,d*(.026+u*1.17),v-.019,-.097-u*.66,.004,.001,5)
    }
   }
   // The drake has a narrow pale tail margin and two upturned curls
   // above the dark rump. Brown-edged tertials on the hen overlap the
   // flash of blue on the folded wing.
   for(let d of [-1,1]){
    if(male){
     rod(0xe6dac4,d*.014,.111,-.276,d*.049,.094,-.226,.005,.007,5)
     rod(0x292622,d*.013,.102,-.192,d*.009,.139,-.214,.005,.0039,5)
     rod(0x201f1b,d*.009,.139,-.214,d*.008,.144,-.197,.004,.0032,5)
     rod(0x262421,d*.008,.144,-.197,d*.008,.129,-.19,.0034,.002,5)
    }else{
     for(let n=0;n<4;n++){
      const x=d*(.034+.013*n)
      rod(0x533423,x,.133-.005*n,-.047,x*.78,.115-.002*n,-.142,.007,.001,4)
      rod(0xcb9a60,x+.006*d,.133-.005*n,-.047,x*.78,.114-.002*n,-.142,.0019,.0013,4)
     }
    }
   }
   reflection([[.003,-.044,.084,.195,flank],[.054,-.002,.105,.202,flank],
    [.092,.007,.081,.162,breast],[.127,.017,.031,.107,back]])
   joint++
   // Vertical sections blend the lower neck into the cheeks. The bill
   // sits under the forehead, with a shallow curve at its darker nail.
   const neck=male?0x173d32:0x896544,cheek=male?0x105441:0xa88b61
   const brow=male?0x12382e:0xa68760,cap=male?0x1b302e:0x5f442e
   const rows=[
     [-.031,-.013,.062,.059,breast],[.003,-.006,.056,.056,breast],
     [.026,-.002,.048,.048,breast],[.036,.001,.044,.044,male?0x512c1e:0x91623d],
     [.038,.002,.043,.042,male?0xe4ded6:0xa67c49],[.045,.003,.041,.041,male?0xf1eee4:0xae8451],
     [.048,.004,.04,.041,neck],[.063,.009,.04,.046,neck],
     [.08,.013,.046,.055,cheek],[.093,.017,.047,.059,cheek],
     [.107,.017,.048,.063,cheek],[.117,.014,.047,.063,brow],
     [.126,.011,.046,.059,cheek],[.137,.009,.043,.054,brow],
     [.15,.006,.033,.042,cap],[.16,.008,.022,.026,cap],[.164,.009,0,0,cap]
   ]
   const n=k.eco?11:15
   for(const [m,[y,z,w,l,c]] of rows.entries()){
     const b=body.j.length
     for(let j=0;j<n;j++){
       const a=tau*j/n,u=cos(a),v=sin(a)
       const stripe=!male&&m===11&&v>-.719&&abs(u)>.452,gloss=male&&m>=7&&m<14
       const shade=.83+.169*sin(a+1.17)+.088*cos(j*4.63+m*1.725)
       vertex(body,w*u,y-(stripe?.0012:0),z-l*v,stripe?0x4e3620:c,shade)
       if(gloss){
         const a=.5+.5*cos(2.4*u+v*1.429-.53*m)
         body.c[body.c.length-2]*=.716+.722*a
         body.c[body.c.length-1]*=1.153-.325*a
       }
     }
     if(m)strip(body,n,b-n,b)
   }
   const bill=male?0xc79528:0x65432e
   loft(bill,[[.052,.086,.026,.023],[.076,.085,.025,.016],[.097,.078,.022,.009],
    [.126,.074,.026,.008,0,male?0xd39e31:0x905629],[.137,.074,.021,.006],
    [.143,.073,.011,.004,0,0x392a22],[.145,.071,0,0,0,0x211e1a]],10)
   for(let d of [-1,1]){
    rod(male?0x70501c:0xce7a29,d*.021,.078,.072,d*.025,.072,.131,.0021,.0015,5)
    oval(0x3e3323,.012*d,.091,.086,.0022,.0014,.0052,5,2)
    eye(d,.046,.114,.035,.0084,0x593920)
   }
   reflection([rows[0],rows[2],rows[6],rows[9],rows[12],rows[14],rows[16]])
   joint++;wake(1)
  }
  function rockDove(i){
   const base=[0x828990,0x5e6165,0x9f9e99,0x757784][i],cap=0x3f4650
   loft(base,[[-.191,.025,.027,.002,0,0x313338],[-.159,.024,.032,.006,0,0x242429],[-.151,.024,.034,.007],
    [-.087,.013,.04,.021],[-.073,.008,.046,.029],[-.011,.003,.055,.055],[.032,.007,.054,.061,0,cap],[.067,.016,.044,.052,0,cap],[.089,.016,0,0,0,cap]],11)
   for(let d of [-1,1]){
    loft(base,[[-.158,.036,.003,.001,.017*d,0x2e3034],[-.087,.037,.022,.009,.029*d,0x48494e],
     [-.04,.024,.029,.028,.035*d],[.002,.023,.03,.032,.034*d],[.049,.023,0,0,.04*d]],10)
    for(let j=0;j<2;j++){
     const Z=-.065+j*.024
     rod(0x28282b,.017*d,.05,Z,.049*d,.044,Z+.008,.0048)
     rod(0x28282b,.049*d,.044,Z+.008,d*(.059+.006*j),.01,Z+.022,.005,.003)
    }
   }
   joint++
   rod(0x61425d,0,-.006,0,0,.029,.012,.042,.032,10)
   rod(i===2?0x416660:0x265553,0,.018,.006,0,.056,.021,.036,.024,10)
   oval(cap,0,.069,.024,.031,.034,.036,10,6)
   loft(0x222121,[[.047,.065,.013,.012],[.066,.057,.008,.007],[.085,.048,0,0]],7)
   oval(0xe2e0d5,0,.065,.061,.009,.006,.012)
   for(let d of [-1,1])eye(d,.028,.073,.036,.005,0xda822e)
   for(let d of [-1,1]){
    joint++
    rod(0x96484a,0,.068,-.005,0,.029,-.016,.005,.003)
    rod(0xc35754,0,.032,-.016,0,.005,0,.0035,.0025)
    for(let j=-1;j<=1;j++)rod(0xbc5751,0,.004,0,j*.018,.003,.031-.008*abs(j),.0022,.0013,4)
    rod(0x904344,0,.006,0,0,.003,-.017,.002,.001,4)
   }
   joint++;contact(.097,.161,.58)
  }
  function slider(i){
   const shell=i%2?0x46442b:0x383926
   oval(shell,0,.022,0,.099,.052,.141,14,8)
   oval(0x94824a,0,.013,0,.101,.024,.143,12,6)
   for(let j=-2;j<=2;j++)for(let u=-1;u<=1;u++){
    let r=1-j*j*.095-u*u*.34
    oval((u+j)%2?0x575736:0x494f2f,u*.054,.02+.052*Math.sqrt(r),j*.046,.026,.007,.025,6,3)
   }
   for(let d of [-1,1])for(let q of [-1,1]){
    rod(0x3e492c,.051*d,.016,.064*q,.103*d,.008,.107*q,.021,.013)
    rod(0xb5a04f,.062*d,.033,.077*q,.106*d,.018,.109*q,.003,.001)
    for(let j=0;j<3;j++)rod(0x4d5430,(.093+j*.009)*d,.005,.093*q,(.107+j*.009)*d,0,.124*q,.004,.001,4)
   }
   joint++
   rod(0x464d2b,0,0,0,0,.012,.065,.024,.018)
   oval(0x474d29,0,.018,.071,.026,.021,.029,9,5)
   for(let d of [-1,1]){
    for(let j=0;j<2;j++)rod(0xdbc363,d*.021,.008-j*.011,.014,d*.021,.015-j*.008,.083,.0024,.0011)
    rod(0xd74e26,d*.019,.026,.04,d*.025,.025,.067,.002,.005)
    eye(d,.021,.026,.08,.0045,0xcdaf46)
   }
   joint++;if(i>1)wake(.51);else contact(.1,.145,.8)
  }
  // Partly submerged deadfall alongside the wildlife viewing deck.
  if(kind==='turtles'){
   joint=23
   rod(0x544331,5.61,-.035,3.95,7.15,.002,3.53,.136,.093,11)
   for(let i=0;i<7;i++){
    const a=(i+.4)*.411
    const l=.11*sin(11*i),h=.03*cos(i*19),c=i%2?0x352d22:0x866e49
    const step=6.25+l
    rod(c,5.78+l,.124*sin(a)-.033,3.89+.13*cos(a)-l*.26,step,.119*sin(a)-.012,3.78+.118*cos(a)-l*.26,.015,.009)
    rod(c,step,.119*sin(a)-.012,3.78+.118*cos(a)-l*.26,7.06+h,.089*sin(a),3.55+.092*cos(a)-h*.26,.012,.003)
   }
   rod(0x735b41,7.139,.002,3.53,7.155,.001,3.526,.087,.08,11)
   rod(0x463220,7.148,.004,3.527,7.16,.004,3.524,.047,.036,8)
   rod(0x443529,6.92,.034,3.61,7.13,.234,3.48,.044,.016)
   rod(0x544331,7.036,.15,3.54,7.26,.16,3.55,.017,.006)
   rod(0x58402b,5.77,.014,3.94,5.48,.125,4.02,.039,.011)
   rod(0x5b4b36,5.85,.006,3.88,5.7,.083,3.45,.041,.018)
  }
  // The same male and female share all dimensions, joints and paint
  // across the Lake, Reservoir, Pond and Meer. Solve normals only once
  // for each. The draw still uses one contiguous body and one wake.
  function geometry(data,coat){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,coat?4:3))
   g.setAttribute('wildJoint',new T.Float32BufferAttribute(data.j,1))
   g.setIndex(data.i)
   if(!coat)g.computeVertexNormals()
   return g
  }
  function assemble(parts){
   let nv=0,ni=0
   for(const g of parts){nv+=g.attributes.position.count;ni+=g.index.count}
   const combined=new T.BufferGeometry()
   const idx=new Uint16Array(ni)
   for(const [name,a] of Object.entries(parts[0].attributes))
    combined.setAttribute(name,new T.BufferAttribute(new Float32Array(nv*a.itemSize),a.itemSize))
   nv=0;ni=0
   for(let j=0;j<parts.length;j++){
    const g=parts[j],ia=g.index.array
    for(const [name,a] of Object.entries(g.attributes)){
     const buf=combined.attributes[name].array
     if(name==='wildJoint'){
      for(let q=0;q<a.count;q++)buf[nv+q]=a.array[q]+stride*j
     }else buf.set(a.array,nv*a.itemSize)
    }
    for(let q=0;q<ia.length;q++)idx[ni+q]=ia[q]+nv
    nv+=g.attributes.position.count;ni+=ia.length
   }
   combined.setIndex(new T.BufferAttribute(idx,1))
   return combined
  }
  const flock=paths.map((p,i)=>({i:stride*i,p,phase:i*1.671,x:0,z:0,step:0,heading:0}))
  let skin,wakes
  if(kind==='ducks'){
   const sexes=paths.map(p=>p[6]?1:0)
   for(const male of sexes)if(!mallards[male]){
    body=surface();film=surface();joint=0
    mallard(male)
    yield
    mallards[male]=[geometry(body,false),geometry(film,true)]
    yield
   }
   skin=assemble(sexes.map(sex=>mallards[sex][0]))
   yield
   wakes=assemble(sexes.map(sex=>mallards[sex][1]))
  }else{
   for(let i=0;i<paths.length;i++){
    joint=stride*i
    if(kind==='turtles')slider(i)
    else rockDove(i)
    yield
   }
   skin=geometry(body,false)
   yield
   wakes=geometry(film,true)
  }
  body=film=null
  let triangles=0
  function finish(geo,coat){
   const mat=coat?new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
    :new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
   mat.forceSinglePass=true
   const pond=site===pondSite,reservoir=site===reservoirSite
   if(pond||reservoir)mat.defines={...mat.defines,LAKE_WATER:reservoir?2:1}
   const ripples=coat&&kind!=='pigeons'
   const plumes=!coat&&kind==='ducks'
   if(plumes)mat.defines={...mat.defines,MALLARD_COAT:1}
   if(ripples)mat.defines={...mat.defines,SMALL_RIPPLES:1}
   mat.onBeforeCompile=s=>{
    s.uniforms.wildPose={value:joints}
    if(plumes){
     s.vertexShader='varying vec4 wildCoat;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nwildCoat=vec4(position,mod(wildJoint,3.));')
     s.fragmentShader='varying vec4 wildCoat;\n'+(s.fragmentShader||'').replace('#include <normal_fragment_maps>',`
       #include <normal_fragment_maps>
       // Down and fine contour feathers in body coordinates. Fade
       // detail before the smaller marks approach a pixel in width.
       vec3 bird=wildCoat.xyz;
       vec3 coat=diffuseColor.rgb;
       float small=1.-smoothstep(.003,.012,length(fwidth(bird)));
       if(wildCoat.w>.5){
         float neck=smoothstep(.012,.052,coat.g-coat.r);
         float glint=1.-clamp(dot(normal,normalize(vViewPosition)),.0,1.);
         diffuseColor.rgb+=neck*glint*vec3(.003,.034,.082);
         roughnessFactor-=.221*neck;
       }else if(small>.001){
         float flank=smoothstep(.031,.076,abs(bird.x));
         float hen=smoothstep(.056,.113,coat.r-coat.g);
         vec2 uv=vec2(bird.z*26.+2.1*bird.y,42.*(bird.y-abs(bird.x)*.63));
         uv+=.116*sin(uv.yx*3.419);
         float edge=fract(uv.x+.462*floor(uv.y))-.5;
         float line=fract(uv.y+1.98*edge*edge+.576*edge);
         float shaft=smoothstep(.27,.72,line)-smoothstep(.75,.99,line);
         float veil=(.071+.31*hen)*flank;
         diffuseColor.rgb*=1.+small*(veil*(1.-2.6*shaft)+.082*sin(924.*bird.y+114.*bird.z));
       }`)
    }
    if(ripples){
     s.uniforms.pondClock=clock
     s.uniforms.waterBeat={value:beats}
     s.vertexShader='uniform float pondClock; uniform vec4 waterBeat[24];\n'+s.vertexShader
      .replace('#include <color_vertex>',`#include <color_vertex>
       vec4 wake=waterBeat[int(wildJoint/3.)];
       float speed=wake.x;
       #ifdef USE_COLOR_ALPHA
        if(position.y>.03){
          vColor.a*=.767+.199*cos(pondClock*4.+157.*position.z);
        }else if(position.y>.012){
          float age=wake.z-step(.017,position.y)*.138;
          vColor.a*=smoothstep(.011,.076,age)*(1.-smoothstep(.083,.956,age));
        }else if(position.y>.007){
          vColor.a*=(.29+.71*speed)*(.69+.225*sin(34.*position.z+pondClock*4.6+wildJoint)+.172*cos(position.x*71.-pondClock*2.3));
        }
       #endif`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
       if(position.y>.03){
         transformed.y-=.174;
       }else if(position.y>.012){
         float age=max(0.,wake.z-step(.017,position.y)*.138);
         transformed.xz=position.xz*(.218+2.47*min(age,1.))+vec2(wake.w,waterBeat[int(wildJoint/3.)+12].x);
         transformed.y=.0078;
       }else if(position.y>.007){
         float behind=max(0.,-position.z);
         transformed.z+=behind*.61*(1.-speed);
         transformed.x*=1.-.32*(1.-speed)*behind;
         transformed.x+=behind*(behind*wake.y+.021*sin(position.z*11.+pondClock*3.+wildJoint));
       }`)
      .replace('#include <morphtarget_vertex>',`#include <morphtarget_vertex>
       if(position.y>.03){
         vec3 eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
         float h=max(.0,transformed.y);
         transformed.xz+=(eye.xz-transformed.xz)*h/max(.2,eye.y+h);
         transformed.xz+=vec2(.009,.007)*sin(vec2(191.,103.)*position.xz+2.79*pondClock+wildJoint);
         transformed.y=.0032;
         #ifdef USE_COLOR_ALPHA
           vColor.a*=smoothstep(.02,.083,h)*(1.-smoothstep(6.,21.,distance(eye,transformed)));
         #endif
       }`)
    }
    // Match the local water surface depth offset used over the city hydrography.
    // Applying it in view space keeps every wake exactly on the waterline.
    if(pond||reservoir)s.vertexShader=s.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\nmvPosition.xyz*=1.-clamp((LAKE_WATER==2?.28:.21)/max(abs(modelMatrix[3].y-cameraPosition.y),2.),LAKE_WATER==2?.004:.0036,.042);gl_Position=projectionMatrix*mvPosition;')
    s.vertexShader='uniform mat4 wildPose[36]; attribute float wildJoint;\n'+s.vertexShader
     .replace('#include <morphtarget_vertex>','transformed=(wildPose[int(wildJoint)]*vec4(transformed,1.)).xyz;\n#include <morphtarget_vertex>')
     .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=mat3(wildPose[int(wildJoint)])*objectNormal;')
   }
   const mesh=new T.Mesh(geo,mat)
   triangles+=geo.index.count/3
   const bounds=reservoir?27:pond?34:kind==='turtles'?11:4.5
   geo.boundingSphere=new T.Sphere(new T.Vector3(),bounds)
   mesh.name=group.name+(coat?' / waterline and contact':' / plumage')
   mesh.renderOrder=coat?396:0
   mesh.raycast=()=>{}
   group.add(mesh)
  }
  finish(skin,false);finish(wakes,true)
  function pose(i,X,Y,Z,yaw,pitch=0,roll=0){
   return joints[i].makeRotationFromEuler(euler.set(pitch,yaw,roll)).setPosition(X,Y,Z)
  }
  const size=new T.Vector3()
  let ca=cos(angle),sa=sin(angle)
  let bias=0,last,lx=0,lz=0
  // The two Meer sites share the Bow Bridge pair. Move the same two
  // meshes between basins and reset only the local motion history.
  function anchor(next){
   if(next===site)return
   site=next
   ;[x,z,y,angle]=site
   ca=cos(angle);sa=sin(angle)
   group.position.set(x,y,z);group.rotation.y=angle
   for(let i=0;i<flock.length;i++)flock[i].p=site[6][i]
   last=undefined;bias=0
  }
  function move(t,dt){
   const fresh=last===undefined||abs(t-last)>.75
   clock.value=t;last=t
   const E=k.eye,ex=(E.x-x)*ca-(E.z-z)*sa,ez=(E.z-z)*ca+(E.x-x)*sa
   const vx=fresh||dt<=0?0:(ex-lx)/dt,vz=fresh||dt<=0?0:(ez-lz)/dt
   lx=ex;lz=ez
   // Sub-pixel arrival without transparent plumage, material variants
   // or a second flock at the same plaza. Shrink about each bird's own
   // planted foot. The next site may re-use this already-warm geometry.
   const presence=kind==='pigeons'?max(.02,smooth((site[5]-hypot(ex,ez,E.y-y))/10)):1
   if(presence<1)size.setScalar(presence)
   if(site===lakePair){
    let d=13
    if(k.rowboats)for(const boat of k.rowboats.boats||[]){
     const lead=3.7*boat.speed
     d=min(d,hypot(boat.x+lead*boat.dx-x,boat.z+lead*boat.dz-z))
    }
    bias+=(.34*smooth((11-d)/5)-bias)*(fresh?1:min(1,dt*.72))
   }
   for(const f of flock){
    const {p,i,phase}=f,[u,v,ru,rv,rate,off]=p
    const q=t+phase
    if(kind==='pigeons'){
     const j=q*.171,c=Math.floor(j),a=c*1.69+phase+1.69*smooth((j-c)*2.32)
     let X=u+.283*sin(a),Z=v+.246*cos(a)
     // Step out of the projected path instead of running directly ahead of a walker.
     const speed=hypot(vx,vz),reach=min(.41,1.68/max(speed,.01))
     const rx=X-ex,rz=Z-ez,lead=max(0,min(reach,(rx*vx+rz*vz)/max(.1,speed*speed)))
     const r=rx-vx*lead,s=rz-vz*lead,d=hypot(r,s)
     const force=abs(E.y-y)<3?smooth((1.62-d)/1.33):0
     if(force){
      const nr=fresh?r:f.x-ex-vx*lead,ns=fresh?s:f.z-ez-vz*lead
      const n=hypot(nr,ns)
      X+=force*(n>.01?nr/n:1);Z+=force*(n>.01?ns/n:0)
     }
     for(const other of flock)if(other!==f&&!fresh){
      const dx=X-other.x,dz=Z-other.z,r=hypot(dx,dz)
      if(r<.48&&r>.001){X+=dx*(.48-r)/r;Z+=dz*(.48-r)/r}
     }
     const dx=max(-2.14,min(2.14,X))-f.x,dz=max(-1.32,min(1.32,Z))-f.z
     const distance=hypot(dx,dz),move=fresh?1:min(1,dt*(6.7+4*force),dt*(.94+1.25*force)/max(.0001,distance))
     f.x+=dx*move;f.z+=dz*move;f.step+=distance*move*36
     for(const other of flock)if(other!==f&&!fresh){
      const ox=f.x-other.x,oz=f.z-other.z,r=hypot(ox,oz)
      if(r<.325&&r>.0001){f.x=other.x+ox*.325/r;f.z=other.z+oz*.325/r}
     }
     const gap=hypot(f.x-ex,f.z-ez)
     if(abs(E.y-y)<3&&gap<.42){
      let a=atan2(f.x-ex,f.z-ez)
      for(let j=0;j<12;j++){
       const nx=ex+.42*sin(a),nz=ez+.42*cos(a)
       let free=abs(nx)<2.18&&abs(nz)<1.36
       for(const other of flock)if(other!==f&&hypot(nx-other.x,nz-other.z)<.32)free=false
       if(free){
        f.x=nx;f.z=nz;break
       }
       a+=PI/6
      }
     }
     const h=atan2(dx,dz)-f.heading
     if(distance>.008)f.heading+=atan2(sin(h),cos(h))*(fresh?1:min(1,dt*13))
     const yaw=f.heading,walk=smooth(distance/.036)
     const nib=(pulse(j-c,.647,.075)+pulse(j-c,.83,.07))*(1-walk)
     const bob=sin(f.step),lift=abs(cos(f.step))
     const root=pose(i,f.x,presence*(.096+.007*lift*walk),f.z,yaw,nib*.5,walk*.032*bob)
     if(presence<1)root.scale(size)
     pose(i+1,0,.038,.056+walk*.01*bob,.42*sin(2.77*q)*(1-nib),nib*1.317-.12+.12*nib).premultiply(root)
     for(let b=0;b<2;b++){
      const s=b?1:-1
      const dx=.017*s*cos(yaw)+.042*s*bob*walk*sin(yaw),dz=-.017*s*sin(yaw)+.042*s*bob*walk*cos(yaw)
      const foot=pose(i+2+b,f.x+presence*dx,presence*.027*walk*max(0,s*cos(f.step)),f.z+presence*dz,yaw)
      if(presence<1)foot.scale(size)
     }
     const shade=pose(i+4,f.x,0,f.z,yaw)
     if(presence<1)shade.scale(size)
     continue
    }
    const swim=rate!==0
    const a=off+rate*(t+1.06*sin(t*.354)+.34*sin(q*.72))
    const X=swim?u+ru*cos(a):u,Z=swim?v+rv*sin(a)+bias:v
    const yaw=swim?atan2(-ru*sin(a)*rate,rv*cos(a)*rate):off
    let glide=1
    const float=sin(3*q)*.003+sin(1.7*q)*.0035
    if(kind==='ducks'){
     // Speed and turning rate along this exact ellipse, including its
     // feeding pauses. A slowly turning hen leaves a short broken trail.
     const beat=(q*1.643+phase)%14,age=(beat-6.69)/1.643
     const da=rate*(1+.37524*cos(.354*t)+.2448*cos(.72*q))
     const vx=-ru*sin(a),vz=rv*cos(a),length=hypot(vx,vz)
     const speed=min(1,abs(da)*length/.537)
     const curvature=-ru*rv*da/(length*length)
     const id=i/3*4
     beats[id]=speed
     beats[id+1]=max(-.19,min(.19,.325*curvature/max(.143,speed)))
     const dip=pulse(beat,7,.95)
     const root=pose(i,X,float,Z,yaw,.026*sin(q*2.4)+.23*dip,.036*sin(q*2.09))
     pose(i+1,0,.097,.117,.39*sin(q*.78)*cos(q*.483)*(1-dip),1.04*dip+.073*sin(q*3.07)).premultiply(root)
     // Freeze the ripple centre where the leading edge of the bill
     // actually meets the water. The bird can turn while the ring grows.
     const head=joints[i+1].elements
     const tx=head[12]+.077*head[4]+.145*head[8]
     const ty=head[13]+.077*head[5]+.145*head[9]
     const tz=head[14]+.077*head[6]+.145*head[10]
     if(fresh||t<f.touch){
       f.touch=t-2;f.x=tx;f.z=tz
       if(age>=0&&age<=1.17){
         f.touch=t-age
         f.x-=sin(yaw)*age*speed*.537;f.z-=cos(yaw)*age*speed*.537
       }
     }else if(f.h>0&&ty<=0){
       const s=f.h/(f.h-ty)
       f.x=f.tx+(tx-f.tx)*s;f.z=f.tz+(tz-f.tz)*s
       f.touch=f.t+(t-f.t)*s
     }
     f.tx=tx;f.tz=tz;f.h=ty;f.t=t
     beats[id+2]=t-f.touch
     if(beats[id+2]<1.19){
       const c=cos(yaw),s=sin(yaw),x=f.x-X,z=f.z-Z
       beats[id+3]=x*c-z*s
       beats[id+48]=x*s+z*c
     }
    }else{
     const sink=swim?pulse(q%21,11,5):0
     glide=1-smooth(sink*2.4)
     const root=pose(i,X,swim?float-.034-.135*sink:.093+.001*sin(q*2),Z,yaw,swim?.032*sin(2*q):.016,.01*cos(q*1.82))
     pose(i+1,0,.019,.112+.012*cos(.47*q),.22*sin(.78*q),-.32-.19*sin(.57*q)).premultiply(root)
    }
    pose(i+2,X,swim?-.056*(1-glide):.096,Z,yaw)
   }
  }
  return {group,move,triangles,anchor}
 }
 const cache=new Map()
 const forSite=site=>site[4]==='ducks'&&site[6].length===2?lakePair:
   site[4]==='pigeons'&&site[6].length===4?plazaFlock:site
 function stage(site){
   const key=forSite(site)
   let a=cache.get(key)
   if(!a){
     a={steps:build(key)}
     cache.set(key,a)
   }
   if(a.steps){
     // During play, approach from outside the activity radius and
     // budget the geometry across updates. Offscreen preparation never
     // attaches a stale group if the viewer changes course.
     const prep=k.prepare?.swap&&window.walk?k.prepare:null
     const stop=prep?performance.now()+.68:Infinity
     do{
       const result=a.steps.next()
       if(!result.done)continue
       a.steps=null
       const rig=result.value
       if(prep)prep.swap(rig.group,()=>{rig.group.visible=true;a.rig=rig})
       else a.rig=rig
       break
     }while(!prep||performance.now()<stop)
   }
   return a.rig
 }
 function update(t,dt=.016){
  const {x,z,y}=k.eye
  let site,near
  if(z>-9380&&z< -860&&x>-1410&&x<93){
   for(const c of sites){
    const d=(c[0]-x)**2+(c[1]-z)**2+(c[2]-y)**2
    if(d<c[5]**2){site=c;break}
    if(d<(c[5]+29)**2)near=c
   }
  }
  if(site!==here){
   if(here){
    active.group.removeFromParent()
    stats[here[4]]=0
    here=active=undefined
    stats.animals=stats.calls=stats.triangles=0
    stats.active=false
   }
   if(site){
    active=stage(site)
    if(!active)return
    here=site
    active.anchor(here)
    scene.add(active.group)
    stats.active=true
    stats[here[4]]=stats.animals=here[6].length
    stats.calls=active.group.children.length
    stats.triangles=active.triangles
   }
  }
  if(here)active.move(t,dt)
  else if(near&&k.prepare?.swap)stage(near)
 }
 return {update,stats}
}
})()

;
// city/birdseye.js
;// 160 m tile bounds of the WebP strips, north to south. Keep a gutter on
// every edge, including over the adjacent image, for oblique mip sampling.
;((global)=>{
const tiles=[[-26,-120,-14,-100],[-24,-100,-9,-80],[-20,-80,13,-60],[-18,-60,13,-40],[-17,-40,11,-20],[-17,-20,18,0],[-9,0,16,20],[-10,20,12,32]]
const px=96,pad=16,unit=160
if(typeof module==='object'&&module.exports){module.exports={tiles,px,pad,unit};return}

global.CityAerial=function CityAerial(k){
 const {T,scene}=k
 const survey=k.survey?.city?.tiles
 const coverage=survey?.length?new Set(survey):null
 const group=new T.Group()
 group.name='Manhattan · aerial ground'
 scene.add(group)
 const strips=tiles.map(([a,b,c,d],id)=>({
   id,x:a*unit,z:b*unit,X:c*unit,Z:d*unit,w:(c-a)*px+pad*2,h:(d-b)*px+pad*2,
   mesh:null,job:null,blob:null,scale:0,dist:Infinity,failed:false
 }))
 // A relief grid follows the terrain, so the two meshes may cross even
 // with distinct ground offsets. Cut out each fully streamed street cell.
 const cells=new Uint8Array(64*160),prev=new Uint8Array(cells.length)
 const mask=new T.DataTexture(cells,64,160,T.RedFormat)
 mask.name='Loaded ground cells'
 mask.needsUpdate=true
 let dead=false,nRequests=0,unsettled=0
 function stamp(){
   const live=k.world?.live
   if(!live)return
   cells.fill(0)
   for(const c of live.values()){
    if(!c.group?.visible||c.dead)continue
    const u=c.x/unit+32,v=c.z/unit+124
    if(u>=0&&u<64&&v>=0&&v<160)cells[u+64*v]=255
   }
   for(let i=0;i<cells.length;i++)if(cells[i]!==prev[i]){
    prev.set(cells);mask.needsUpdate=true;break
   }
 }
 function surface(s){
   const elevated=typeof k.height==='function'
   const n=elevated?(k.eco?3:5):0
   const cols=n?(s.X-s.x)/unit*n:1,rows=n?(s.Z-s.z)/unit*n:1
   const g=new T.PlaneGeometry(1,1,cols,rows)
   const a=g.attributes.position,uv=g.attributes.uv
   const active=elevated&&coverage?new Uint8Array(a.count):null
   if(active){
    // Whole tiles outside the city do not need relief samples or triangles.
    const indices=[]
    for(let iz=0;iz<rows;iz+=n)for(let ix=0;ix<cols;ix+=n){
     if(!coverage.has((s.x/unit+ix/n)+'_'+(s.z/unit+iz/n)))continue
     for(let j=iz;j<iz+n;j++)for(let i=ix;i<ix+n;i++){
      const l=j*(cols+1)+i,b=l+cols+1
      active[l]=active[l+1]=active[b]=active[b+1]=1
      indices.push(l,b,l+1,b,b+1,l+1)
     }
    }
    g.setIndex(indices)
   }
   for(let j=0,i=0;j<=rows;j++)for(let m=0;m<=cols;m++,i++){
    const x=s.x+(s.X-s.x)*m/cols,z=s.z+(s.Z-s.z)*j/rows
    const h=elevated&&(!active||active[i])?(k.height(x,z)||0):0
    a.setXYZ(i,x,h-.235,z)
    uv.setXY(i,(pad+(x-s.x)*(px/unit))/s.w,1-(pad+(z-s.z)*(px/unit))/s.h)
   }
   g.deleteAttribute('normal')
   g.computeBoundingSphere()
   s.profile=k.height
   return g
 }
 const r=k.renderer
 const canSlice=!!(r?.capabilities?.isWebGL2&&r.copyTextureToTexture&&T.FramebufferTexture)
 const assembly={bands:0,blocks:0,peak:0,aborted:0,fallback:0}
 function setup(tex,s){
   tex.name='Aerial · band '+s.id
   tex.flipY=false
   tex.colorSpace=T.SRGBColorSpace
   tex.anisotropy=k.eco?1:4
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
   tex.needsUpdate=true
   return tex
 }
 // Avoid synchronously sending e.g. 25 MiB on the first draw of Fifth
 // Avenue. The old mip chain remains visible throughout the transfer.
 async function upload(s,image,controller){
   const {width:w,height:h}=image
   const dst=setup(new T.FramebufferTexture(w,h),s)
   const pos=new T.Vector2(),src=new T.Texture()
   const rows=Math.max(16,Math.floor(410000/(w*16))*16)
   let accepted=false
   try{
     for(let y=0;y<h;y+=rows){
       if(controller.signal.aborted||dead)return null
       const height=Math.min(rows,h-y)
       const slice=await createImageBitmap(image,0,y,w,height,{premultiplyAlpha:'none',colorSpaceConversion:'none'})
       try{
         await new Promise(requestAnimationFrame)
         if(controller.signal.aborted||dead)return null
         const t=performance.now()
         src.image=slice
         if(!y)r.initTexture(dst)
         // FramebufferTexture reserves all levels without initializing
         // them. Three generates the complete mip chain on the final copy.
         dst.generateMipmaps=y+height===h
         r.copyTextureToTexture(pos.set(0,y),src,dst)
         assembly.blocks++
         assembly.peak=Math.max(assembly.peak,performance.now()-t)
       }finally{slice.close()}
     }
     accepted=true;assembly.bands++
     return dst
   }finally{
     src.dispose()
     if(!accepted){dst.dispose();assembly.aborted++}
   }
 }
 function insert(s,image,scale,uploaded){
   const texture=uploaded||setup(new T.Texture(image),s)
   s.scale=scale
   if(s.mesh){
    const old=s.mesh.material.map
    s.mesh.material.map=texture
    old.image.close?.();old.dispose()
    return
   }
   const m=new T.MeshBasicMaterial({map:texture,alphaTest:.46})
   m.defines={TERRAIN_DEPTH:1}
   m.name='Aerial street colour'
   const sky=k.daylight?.uniforms,field=k.eco&&k.daylight?.lampField
   m.customProgramCacheKey=()=> 'aerialGround.2.'+(sky?1:0)+(field?1:0)
   m.onBeforeCompile=sh=>{
    sh.uniforms.loadedCells={value:mask}
    sh.vertexShader='varying vec2 grid;\n'+sh.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n grid=position.xz/160.+vec2(32.,124.);')
    sh.fragmentShader='varying vec2 grid; uniform sampler2D loadedCells;\n'+sh.fragmentShader.replace('#include <map_fragment>',
     '#include <map_fragment>\n if(texture2D(loadedCells,(floor(grid)+.5)/vec2(64.,160.)).r>.5)discard;'+
     (window.CityTribecaPiers?.opening?.('(grid-vec2(32.,124.))*160.')||''))
    if(!sky)return
    // The survey records daytime pavement and painted canopy shadows.
    // Let these strips receive the same sky as the streamed roads.
    Object.assign(sh.uniforms,{aSky:sky.nySkyLight,aSun:sky.nySunDir,aDirect:sky.nyDirect,
      aNight:sky.nyNight,aAutumn:k.autumn||{value:0}})
    if(field)sh.uniforms.aLamps=field
    sh.fragmentShader=`
      uniform vec3 aSky,aSun;
      uniform float aDirect,aNight,aAutumn;
      ${field?'uniform sampler2D aLamps;':''}
    `+sh.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      vec3 ground=diffuseColor.rgb;
      float turf=smoothstep(.006,.047,ground.g-max(ground.r,ground.b));
      // Grass stays green longer than the darker canopy in the survey.
      float lawn=smoothstep(.137,.257,ground.g);
      vec3 autumn=mix(vec3(1.29,.574,.218),vec3(.778,.591,.555),lawn);
      vec3 foliage=mix(vec3(.607,.616,.712),autumn,aAutumn);
      ground*=mix(vec3(1.),foliage,turf);
      float height=clamp(aSun.y,0.,1.);
      vec3 key=mix(vec3(1.,.491,.202),vec3(1.036,.973,.92),smoothstep(.008,.534,height));
      vec3 ambient=aSky*vec3(.545,.609,.668)*(1.-.316*aDirect);
      diffuseColor.rgb=ground*(ambient+key*(.516*sqrt(height)*aDirect));
      ${field?`
       // With no full-screen lens in Eco, shade the distant road map here.
       if(aNight>.093){
         vec2 world=(grid-vec2(32.,124.))*160.;
         vec2 uv=(world+vec2(3840.,18560.))/vec2(6400.,21440.);
         float power=texture2D(aLamps,uv).r;
         float lamp=power*(1.416-.416*power)*smoothstep(.093,.83,aNight);
         vec3 tint=mix(vec3(.361,.169,.078),vec3(.334,.278,.223),smoothstep(.086,.886,power));
         diffuseColor.rgb+=lamp*sqrt(ground)*tint;
       }
      `:''}
    `)
   }
   const mesh=new T.Mesh(surface(s),m)
   mesh.name='Manhattan · aerial '+s.id
   mesh.matrixAutoUpdate=false;mesh.renderOrder=361
   s.mesh=mesh;group.add(mesh)
 }
 async function request(s,scale){
   const controller=s.job=new AbortController()
   nRequests++
   let image
   try{
    if(!s.blob){
     const url='./data/aerial-'+s.id+'.webp'
     const r=await fetch(url,{signal:controller.signal})
     if(!r.ok)throw Error(url+' '+r.status)
     const blob=await r.blob()
     if(controller.signal.aborted)return
     s.blob=blob
    }
    const opts={imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}
    if(scale>1){
      opts.resizeWidth=s.w/scale;opts.resizeHeight=s.h/scale;opts.resizeQuality='medium'
    }
    image=await createImageBitmap(s.blob,opts)
    if(dead||controller.signal.aborted)return
    let uploaded
    if(canSlice&&typeof requestAnimationFrame==='function'&&image.width*image.height>1152000&&!k.wholeBands){
      try{uploaded=await upload(s,image,controller)}
      catch(e){assembly.fallback++}
    }
    if(dead||controller.signal.aborted){uploaded?.dispose();return}
    insert(s,image,scale,uploaded)
    if(!uploaded)image=null
   }catch(e){
    if(!controller.signal.aborted){
     s.failed=true;console.warn('Aerial band '+s.id,e.message)
     k.errors?.push('aerial-'+s.id)
    }
   }finally{
    image?.close()
    if(s.job===controller)s.job=null
    nRequests--
   }
 }
 function remove(s){
   if(s.job)s.job.abort()
   s.blob=null;s.scale=0
   if(!s.mesh)return
   const {geometry,material}=s.mesh
   s.mesh.removeFromParent();s.mesh=null
   geometry.dispose();material.map.image.close?.();material.map.dispose();if(k.retire)k.retire(material);else material.dispose()
 }
 function update(){
   if(dead||!group.visible)return
   stamp()
   const {x,y,z}=k.eye||k.camera.position
   const reach=Math.min(k.camera?.far||6800,Math.max(3300,3300+(y-8)*18))
   let next=null,rate=1,priority=Infinity,regridded=false
   unsettled=nRequests
   for(const s of strips){
    s.dist=Math.hypot(Math.max(0,s.x-x,x-s.X),Math.max(0,s.z-z,z-s.Z))
    if(s.dist>reach+890){remove(s);continue}
    if(s.mesh){
     if(s.profile!==k.height&&!regridded){
      const old=s.mesh.geometry;s.mesh.geometry=surface(s);old.dispose();regridded=true
     }
    }
    // Decode distant bands at mip resolution. Keep the old image until
    // the replacement is ready, with overlap on each change of scale.
    let scale=k.eco||s.w>k.renderer?.capabilities?.maxTextureSize?2:1
    if(s.dist>(s.scale>scale?1630:2110))scale*=2
    if(scale<4&&s.dist>(s.scale===4?3980:4790))scale=4
    if(!s.failed&&!s.job&&s.dist<=reach&&s.scale!==scale){
     unsettled++
     const urgency=s.dist+(s.scale&&s.scale<scale?7000:0)
     if(urgency<priority){priority=urgency;next=s;rate=scale}
    }
   }
   if(next&&nRequests<2)request(next,rate)
 }
 function restore(){
   for(const s of strips)if(s.job||s.mesh?.material.map.isFramebufferTexture)remove(s)
 }
 r?.domElement?.addEventListener?.('webglcontextrestored',restore)
 function dispose(){
   if(dead)return
   r?.domElement?.removeEventListener?.('webglcontextrestored',restore)
   dead=true;for(const s of strips)remove(s)
   group.removeFromParent();mask.dispose()
 }
 // Wait for the entry point to be known. During a deep link the initial
 // camera may still be over SoHo while the user is headed north.
 if(!k.deferAerial)update()
 return {update,dispose,assembly,get pending(){return dead?0:unsettled},get visible(){return group.visible},set visible(v){group.visible=!!v}}
}
})(globalThis)

;
// city/bistro.js
;// Movable steel-and-wood folding furniture. The same frame places the
// occupant, the slats, the shadow and the feet, including rotated courts.
// https://shop.bryantpark.org/products/vintage-bryant-park-bistro-set-with-personalized-chair-plaques
;(()=>{
'use strict'
const {cos,sin,PI,abs}=Math
function prototype(k,isTable){
 const {T}=k,base=[],normal=[],tint=[],indices=[],tone=new T.Color(),p=new T.Vector3(),n=new T.Vector3()
 const m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),v=new T.Vector3(),euler=new T.Euler()
 const cube=new T.BoxGeometry(),pair=[-1,1],dark=0x18392e,edge=0x245844,wood=0x276148
 function append(g,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
   const from=base.length/3
   q.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
   m.compose(p.set(x,y,z),q,v.set(a,b,d))
   nm.getNormalMatrix(m);tone.setHex(c)
   for(let i=0;i<g.attributes.position.count;i++){
     p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m)
     n.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(nm)
     base.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z)
     // Under the table and below the slats there is little ambient sky.
     const f=(.71+.29*Math.max(0,n.y))*(.83+.17*Math.min(1,Math.max(0,p.y)*3.4))
     tint.push(tone.r*f,tone.g*f,tone.b*f)
   }
   for(let i of g.index.array)indices.push(from+i)
 }
 const box=(...args)=>append(cube,...args)
 if(isTable){
   // Folded steel rolled rim, two trestles and low cross-stays.
   append(new T.CylinderGeometry(1,1,1,28),edge,0,.732,0,.425,.019,.425)
   append(new T.CylinderGeometry(1,1,1,26),dark,0,.716,0,.407,.013,.407)
   for(const s of pair){
     box(edge,0,.688,.137*s,.605,.04,.026)
     for(const l of pair)box(dark,.018*s,.353,l*(.19+s*.012),.027,.867,.021,0,0,.622*s)
     box(dark,.231*s,.08,0,.023,.023,.401)
     box(edge,.129*s,.513,0,.017,.023,.396)
   }
 }else{
   // Five individual slats, slightly cupped in the middle. The upper two
   // have a common backward rake, leaving the iron frame visible between.
   for(let i=-2;i<=2;i++)box(i%3?wood:edge,0,.451+.0016*i*i,i*.074,.421,.018,.064,-.044*i)
   for(const s of pair){
     const x=s*.182
     box(edge,x,.428,0,.017,.028,.389)
     box(dark,x,.215,0,.022,.561,.019,.735)
     box(edge,x+s*.019,.216,.01,.019,.55,.017,-.716)
     box(dark,x,.618,-.202,.017,.485,.018,-.149)
     if(!k.eco){
       box(0x7e8977,x+s*.034,.218,0,.009,.028,.028,.708)
       box(dark,x,.017,.18,.026,.03,.035)
       box(dark,x+s*.019,.018,-.16,.032,.034,.029)
     }
   }
   for(const d of [-1,1])box(dark,0,.12,.09*d,.368,.018,.017)
   for(const y of [.715,.811])box(wood,0,y,-.186-.147*(y-.6),.419,.074,.016,-.149)
   if(!k.eco)box(0xc09b5e,0,.811,-.233,.132,.036,.004,-.149)
 }
 return {base:new Float32Array(base),normal:new Float32Array(normal),tint:new Float32Array(tint),indices:new Uint16Array(indices)}
}
window.CityBistro=(k,label='Terrace')=>{
 const {T,parent}=k,m=k.frame().clone(),turn=Math.atan2(m.elements[8],m.elements[10])
 const seats=parent.userData.bistro??=[],chair=[],tables=[],cache=k.shared.bistro||={}
 const matrix=new T.Matrix4(),offset=new T.Vector3(),color=new T.Color()
 const random=k.rng(98873)
 const batches=[chair,tables]
 const place=(x,y,z,a,style,odds,talk,extra=0)=>{
   const q=offset.set(x,y,z).applyMatrix4(m)
   const yaw=a+turn
   const tint=.79+.32*random()
   chair.push([q.x,q.y,q.z,yaw,tint])
   const occupied=random()<odds
   if(occupied)seats.push([q.x,q.z,yaw,q.y,.46,style==='meal'||style==='chess',extra,talk,style==='reading'?'reader':null,style==='reading'?.823:null])
   return occupied
 }
 function table(x,y,z,a,style='meal'){
   const q=offset.set(x,y,z).applyMatrix4(m)
   tables.push([q.x,q.y,q.z,a+turn,.88+.2*random()])
   const chess=style==='chess',pair=chess||random()<.4
   const busy=random()<(chess?.91:.53)
   const seats=busy?(pair?2:1):0,first=random()<.5?1:-1
   for(const s of [-1,1]){
     const v=(random()-.5)*(chess?.026:.203),u=s*((chess?.693:.704)+random()*.049)
     place(x+cos(a)*u+sin(a)*v,y,z-sin(a)*u+cos(a)*v,a-s*PI*.5+(random()-.5)*(chess?.08:.249),
       style,busy&&(pair||s===first)?1:0,busy&&pair&&!chess,(random()-.5)*.19)
   }
   return seats
 }
 function flush(){
   const material=cache.material??=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.096})
   for(const [i,list] of batches.entries()){
     if(!list.length)continue
     const f=cache[i]??=prototype(k,i),g=new T.BufferGeometry()
     for(const [key,src] of [['position',f.base],['color',f.tint],['normal',f.normal]])g.setAttribute(key,new T.BufferAttribute(src,3))
     g.setIndex(new T.BufferAttribute(f.indices,1))
     const o=new T.InstancedMesh(g,material,list.length)
     o.name=label+(i?' · bistro tables':' · folding chairs')
     for(const [j,[x,y,z,a,f]] of list.entries()){
       o.setMatrixAt(j,matrix.makeRotationY(a).setPosition(x,y,z))
       o.setColorAt(j,color.setRGB(f,f,f))
     }
     o.receiveShadow=o.castShadow=true
     o.matrixAutoUpdate=false;o.computeBoundingSphere()
     g.addEventListener('dispose',()=>o.dispose())
     parent.add(o)
   }
 }
 return {flush,table,place}
}
})()

;
// city/blades.js
;// Manhattan street-name blades. Draw into an existing 256 × 64 atlas cell.
// Keep text metrics and face dimensions identical in the compiler and scene.
;((host)=>{
 'use strict'
 const prune=/^(?:UNNAMED ST|CONNECTOR|DSNY MARINE TRANSFER STATION RP|CENTRAL PARK (?:ENTRANCE|EXIT|EN) .+)$/
 const words={BRG:'Bridge',PLZ:'Plaza',BLVD:'Blvd',PKWY:'Pkwy',GDNS:'Gardens',HL:'Hill',
   AVE:'Av',AVENUE:'Av',STREET:'St',LA:'La',ST:'St',OF:'of',THE:'the',FDR:'FDR',DY:'Driveway'}
 function describe(raw){
   if(!raw)return null
   const name=raw.trim().replace(/\s+/g,' ').toUpperCase()
   if(!name||prune.test(name))return null
   const title=name.replace('MAC DOUGAL','MACDOUGAL').replace('LA GUARDIA','LAGUARDIA')
    .split(' ').map(w=>words[w]||w[0]+w.slice(1).toLowerCase()).join(' ')
    .replace(/^Av ([ABCD])$/,'Avenue $1').replace(/^Av of /,'Avenue of ')
    .replace(/^Macdougal/,'MacDougal').replace(/^Laguardia/,'LaGuardia')
   const match=title.match(/^(.+) (St|Av|Pl|Blvd|Dr|Rd|Pkwy|Ter|Ln|Sq|Cir|Ct|Way|Slip)$/)
   const stem=match?match[1]:title,suffix=match?match[2]:''
   // Common DOT stock lengths in six-inch increments. Keep the
   // municipal directional prefix and number together at normal weight.
   const weight=Array.from(stem).reduce((n,ch)=>n+(' iltIr1'.includes(ch)?.51:'MW'.includes(ch)?1.27:1),0)
   const inches=Math.max(24,Math.min(60,6*Math.ceil((9+weight*2.79+suffix.length*2)/6)))
   return {title,stem,suffix,width:inches*.0254,height:.2286}
 }
 function draw(c,name,district){
   const d=describe(name)
   if(!d)return
   c.save()
   c.beginPath();c.rect(0,0,256,64);c.clip()
   c.fillStyle=district?'#75442f':'#006344'
   c.fillRect(0,0,256,64)
   const base=district?17:5
   if(district){
    c.fillStyle='#191917';c.fillRect(0,0,256,15)
    c.fillStyle='#f8f5ec';c.font='bold 10px "Times New Roman",serif'
    c.textAlign='center';c.textBaseline='alphabetic'
    c.fillText(district.toUpperCase()+' HISTORIC DISTRICT',128,12,231)
   }
   // Narrow FHWA-style legend. Most NYC names use a smaller raised
   // street-type suffix. Scale horizontally to keep the x-height stable.
   const size=district?43:50,small=Math.round(.74*size)
   const setFont=n=>{c.font='bold '+n+'px "Arial Narrow",Arial,sans-serif'}
   setFont(size)
   const w=c.measureText(d.stem).width
   setFont(small)
   const sw=d.suffix?c.measureText(d.suffix).width:0
   const span=w+(sw?sw+9:0)
   c.save()
   c.translate(128,district?-5:-2)
   c.scale(Math.min(228/span,1.3*.86/d.width),1)
   c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#f8f7e9'
   setFont(size);c.fillText(d.stem,-span*.5,base+size*.837+4)
   setFont(small);if(sw)c.fillText(d.suffix,-span*.5+w+9,base+small*.842+4)
   c.restore()
   c.strokeStyle='#ffffff42';c.lineWidth=1.34;c.strokeRect(2.5,2.5,251,59)
   // Turn the two painted attachment heads into small countersunk discs.
   for(const x of [8,248]){
     c.beginPath();c.arc(x,36,2.36,0,Math.PI*2);c.fillStyle='#1c282a';c.fill()
     c.beginPath();c.arc(x-.29,35.28,1.74,0,Math.PI*2);c.fillStyle='#c1c2ad';c.fill()
   }
   c.restore()
 }
 host.CityBlades={describe,draw}
})(typeof module!=='undefined'&&module.exports?module.exports:window)


;
// city/botanical.js
;;(()=>{
'use strict'
;(()=>{
const {sin,cos,min,max,abs,sqrt,hypot,PI}=Math,tau=PI*2
const library=new WeakMap(),printing=new WeakMap(),warming=new WeakMap()
// One batch per landmark or streamed parent, created only at walking LOD.
// Positions in metres are transformed through k.frame() at add time.
// Example: const g=CityBotanical(k,{name:'Park',seed:19})
// g.add('hydrangea',x,soilY,z,1.4,1.15,0xf0dce3); g.flush()
// Species: hydrangea, laurel, perennial, grass, oakleaf, annual, rose,
// lilac, drift, meadow and azalea. Supply stem
// position, nominal width and height, then optional bloom color. The
// optional final object accepts {yaw,aspect,phase,foliage}. Foliage
// accepts 'silver' or 'gold' for accent cultivars. Use world:true if
// positions, including Y, already use the city's global coordinates.
// Only put plants in identified beds, allowing 0.75*width on all sides.
// Width, depth and height are positive metres, up to 10 m per plant.
// Use a row of plants for a long hedge and CityTrees for taller species.
// Draw actual sprigs, serrated leaves and four-sepal florets. The luma
// atlas is linear; species and flower hues are supplied by the mesh.
// References: https://madisonsquarepark.org/horticulture/plant-collections/hydrangea/
// https://madisonsquarepark.org/community/news/2024/06/summer-blooms-in-madison-square-park/
function page(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
function foliage({k},canvas=page){
 const rnd=k.rng(95821),side=k.eco?128:192
 const c=canvas(side*4,side*4)
 let g=c.getContext('2d',{willReadFrequently:true})
 const shade=(v,q=1)=>'rgb('+Math.round(v*q)+','+Math.round(v)+','+Math.round(v/q)+')'
 function twig(x,y,u,v,w,color){
   g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function leaf(x,y,a,length,width,value,n=0){
   g.save();g.translate(x,y);g.rotate(a);g.scale(width,length)
   let skew=(rnd()-.5)*.18,spine=(rnd()-.5)*.12
   for(let s of [-1,1]){
     const tight=n===1,light=value*(s<0?.84:1)
     g.beginPath();g.moveTo(0,0)
     for(let i=1;i<=14;i++){
       const t=i/14,edge=sin(t*PI)**(tight?.72:n===2?.51:.77)
       const lobes=n===3?.68+.35*cos(t*PI*7.8):1
       const u=s*edge*(.51+.21*(.5-t))*lobes+skew*t
       if(i>1&&!tight&&i<14)g.lineTo(u+s*.044,.023-t)
       g.lineTo(u,-t)
     }
     g.quadraticCurveTo(spine,-.51,0,0)
     let grad=g.createLinearGradient(0,0,s*.32,-.84)
     grad.addColorStop(0,shade(.48*light,.91));grad.addColorStop(.64,shade(.893*light))
     grad.addColorStop(1,shade(1.09*light,1.08))
     g.fillStyle=grad;g.fill()
     if(n===2||length>55){
       g.save();g.clip()
       for(let j=1;j<=8;j++){
         const h=j*.099
         const start=spine*2*h*(1-h)+skew*h*h,l=s*.53*sin((h+.115)*PI)
         for(let t=0;t<2;t++){
           const offset=t?0:.018
           g.lineWidth=t?.0076:.032;g.strokeStyle=t?'rgba(255,255,204,.52)':'rgba(32,50,8,.296)'
           g.beginPath();g.moveTo(start,-h+offset);g.quadraticCurveTo(s*.21+skew*h,-h-.056+offset,l+skew*(h+.135),-h-.145+offset);g.stroke()
         }
         // The outer rib branches twice on the broad serrated leaves.
         // Draw a finer network only where a close-up resolves it.
         if(length>171&&n!==1){
           g.lineWidth=.0049
           for(let k=0;k<4;k++){
             const t=.39+.158*k,x=start*(1-t)+(l+skew*h)*t,y=-h-.13*t
             g.strokeStyle='rgba(184,198,133,.248)'
             g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.067*s,y-.074,x+.139*s,y-.058-.017*sin(13*h+3*k));g.stroke()
           }
         }
       }
       g.restore()
     }
   }
   g.lineWidth=.021;g.strokeStyle='rgba(246,247,199,.52)'
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(spine,-.51,skew,-1);g.stroke()
   g.restore()
 }
 function flower(x,y,r,v,count=4){
   g.save();g.translate(x,y);g.rotate(rnd()*tau)
   for(let i=0;i<count;i++){
     g.rotate(tau/count);let l=r*(.83+.16*rnd())
     g.beginPath();g.moveTo(0,0)
     if(count===4){
       // Hydrangea sepals taper to a lightly folded point.
       g.bezierCurveTo(-l*.26,-l*.23,-l*.69,-l*.57,l*.084,-l)
       g.bezierCurveTo(l*.584,-l*.62,l*.541,-l*.302,0,0)
     }else{
       // Rounded bedding annual, with a notch in the outer margin.
       g.bezierCurveTo(-l*.83,-l*.42,-l*.37,-l*1.041,.022*l,-l*.934)
       g.bezierCurveTo(l*.382,-l*1.083,l*.76,-l*.583,0,0)
     }
     const grad=g.createLinearGradient(0,-l*.03,l*.14,-l)
     grad.addColorStop(0,shade(v*.38));grad.addColorStop(.56,shade(v*(.77+.213*rnd())));grad.addColorStop(1,shade(v*1.30))
     g.lineWidth=.064*l;g.strokeStyle='rgba(46,32,28,.32)';g.stroke()
     g.fillStyle=grad;g.fill()
     if(r>16){
       twig(0,0,0,-l*.73,r*.022,'rgba(70,45,30,.32)')
       twig(0,0,-l*.22,-l*.6,r*.013,'rgba(255,255,229,.53)')
       twig(0,0,l*.21,-l*.59,r*.014,'rgba(255,255,229,.53)')
     }
   }
   g.beginPath();g.arc(0,0,r*.141,0,tau);g.fillStyle='#745331';g.fill()
   if(r>11)for(let s=0;s<6;s++){
     const a=s*tau/6
     g.beginPath();g.arc(.098*r*cos(a),.098*r*sin(a),r*.046,0,tau);g.fillStyle='#ffe586';g.fill()
   }
   g.restore()
 }
 // Break up the root shadows on the lawn. Paint in strips so even the
 // first garden can yield before the next pattern or foliage layer.
 const patch=g.createImageData(side,side),noise=k.rng(8471)
 function mulch(from,to){
   for(let v=from;v<to;v++){
     const z=v*2/side-1,phase=sin(z*7)*5+z*17
     for(let u=0;u<side;u++){
       const x=u*2/side-1,r=x*x+z*z,n=(v*side+u)*4
       const w=sin(x*27+phase)+sin(x*14-z*22)
       const burr=sin(x*71+z*79+w)*sin(47*z+4*x)+.53*sin(x*93-z*52)
       const b=(.24+.691*r+.129*w+.147*burr+.398*noise())*182
       patch.data[n]=b;patch.data[n+1]=b;patch.data[n+2]=b
       const edge=1.148-1.53*r+.105*w+.151*burr+.34*(noise()-.5)
       patch.data[n+3]=r<.94?255*edge:0
     }
   }
   if(to===side)g.putImageData(patch,3*side,2*side)
 }
 function* paint(j){
   const x0=(j%4)*side,y0=Math.floor(j/4)*side
   g.save();g.translate(x0,y0);g.scale(side/192,side/192)
   g.beginPath();g.rect(5,5,182,182);g.clip()
   if(j===0||j===1||j===15){
     const fine=j===1,count=j===15?6:3
     for(let i=0;i<count;i++){
       const d=i===0?0:i===1?-.92:i===2?.92:(rnd()-.5)*1.6
       const span=fine?6:4,x0=96,y0=190,l=i?100+rnd()*13:132
       let u=x0,v=y0
       for(let n=1;n<=span;n++){
         const t=n/span,x=96+d*61*t+sin(t*PI)*d*9,y=186-l*t
         twig(u,v,x,y,3.6-2*t,shade(107+46*t,1.12))
         for(let s of [-1,1]){
           if(d*s>0&&n===span)continue
           const len=(fine?29:44)*(.69+.35*rnd())*(1-.18*abs(d))
           leaf(x,y,s*(.57+rnd()*.82)+d*.18,len,len*(fine?.39:.633),85+103*t+56*rnd(),+fine)
         }
         u=x;v=y
         if(n%3===0)yield
       }
       leaf(u,v,.28*d,i?29:45,fine?16:24,219,+fine)
     }
   }else if(j===2||j===3){
     const grass=j===3
     for(let p=0;p<(grass?43:17);p++){
       const a=(rnd()-.5)*2,x=96+a*14,y=185
       if(grass){
         const v=12+111*abs(a)+16*rnd(),u=x+a*72
         let l=g.createLinearGradient(0,185,0,v)
         l.addColorStop(0,shade(36));l.addColorStop(.65,shade(115+100*rnd()));l.addColorStop(1,shade(221,1.08))
         g.fillStyle=l;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((u+x)*.48,16,u,v)
         g.quadraticCurveTo((u+x)*.48+8,16,x+3,y);g.fill()
       }else leaf(x,y,a*1.25,72+59*(1-abs(a))+35*rnd(),19+23*rnd(),125+126*rnd(),2)
       if(grass?p%15===14:p%3===2){
         // Chrome may defer every path until relief reads the cell. This
         // single texel resolves the finished stems before yielding, so
         // all seventeen clipped and veined leaves never flush together.
         g.getImageData(x0+(side>>1),y0+(side>>1),1,1)
         yield
       }
     }
   }else if(j===4){
     // Tapering air between sprays, short paired side shoots and
     // clusters of tiny buds. The stem is neutral under the bloom tint.
     for(let a of [-1,.91,-.45,.26]){
       const x=96+a*69,y=6+87*a*a
       twig(96,188,x,y,1.9,'#878467')
       for(let n=0;n<11;n++){
         const w=n*.029,t=sin(w*4.9)*18*(n%2?1:-1)
         const u=x+(96-x)*w,v=y+(188-y)*w
         twig(u,v,u+t,v-8,1.43,shade(137))
         for(let b=0;b<4;b++){
           const l=b/3
           const X=u+t*l+5*rnd()-2.5,Y=v-8*l+3*rnd()-1.5
           g.beginPath();g.arc(X,Y,1.6+2.39*rnd(),0,tau);g.fillStyle=shade(149+103*rnd());g.fill()
         }
       }
       yield
     }
   }else if(j===14)leaf(96,185,0,177,134,243,3)
   else if(j===5||j===6||j===7)leaf(96,185,0,178,[114,79,146][j-5],245,j-5)
   else if(j===8||j===13){
     let blooms
     if(j===8){
       // Draw the tiny florets once at their eight useful brightness
       // levels. Stamping them at different sizes avoids hundreds of
       // gradient and vein paths in the first visit to a park.
       const main=g
       blooms=canvas(256,128)
       g=blooms.getContext('2d',{willReadFrequently:true})
       for(let i=0;i<8;i++){
         flower(32+64*(i%4),32+64*(i>>2),29,123+i*19)
         if(i%3===2)yield
       }
       g=main
       g.beginPath();g.arc(96,96,66,0,tau)
       g.fillStyle=shade(116);g.fill()
     }
     const count=j===8?78:7
     for(let n=count;n>0;n--){
       const d=sqrt(n/count),a=n*2.4,u=96+cos(a)*d*(j===8?72:52),v=96+sin(a)*d*(j===8?68:52)
       const radius=(j===8?21:36)*(.72+.434*rnd())
       const value=(143+56*(1-d)+62*rnd())*(1+.124*cos(a)*d)
       if(blooms){
         const i=max(0,min(7,Math.round((value-123)/19))),s=radius*32/29
         g.save();g.translate(u,v);g.rotate(a)
         g.drawImage(blooms,64*(i%4),64*(i>>2),64,64,-s,-s,s*2,s*2)
         g.restore()
       }else flower(u,v,radius,value)
       if(n%(blooms?26:3)===1){
         if(blooms&&n>1)g.getImageData(x0+(side>>1),y0+(side>>1),1,1)
         yield
       }
     }
     if(j===13)flower(95,96,29,237)
   }else if(j===9)flower(96,96,86,232,5)
   else if(j===10){
     // Open-faced summer annuals tucked between the broad leaves.
     for(let i=0;i<10;i++){
       const a=i*2.4,d=sqrt((i+.1)/10)*63
       flower(96+cos(a)*d,96+sin(a)*d,17+11*rnd(),211+43*rnd(),5)
       if(i%3===2)yield
     }
   }else if(j!==11){
     g.fillStyle='#f4f4f4';g.fillRect(5,5,182,182)
     for(let i=0;i<38;i++){let x=7+177*rnd();twig(x,184,x+2*rnd(),32*rnd(),1.2+rnd()*5,shade(125+116*rnd()))}
   }
   g.restore()
 }
 // A single filtered RGBA sheet. A green channel stores the diffuse
 // value. The red and blue channels describe the slopes of each drawn
 // vein or sepal. Resolve each cell before drawing the next. Transparent
 // texels carry the typical tissue value so thin leaves retain colour.
 const size=side*4,sheet=new Uint8Array(size*size*4)
 function* relief(cell){
   const row=cell>>2,x0=(cell%4)*side,y0=row*side,stride=side*4
   const raw=g.getImageData(x0,y0,side,side).data
   yield
   for(let j=0;j<side;j++){
    if(j%16===0&&j)yield
    for(let i=0,n=j*stride,out=((y0+j)*size+x0)*4;i<side;i++,n+=4,out+=4){
     const a=raw[n+3],y=raw[n+1]
     let x=128,z=128
     if(a>0&&i>2&&i<side-3&&j>2&&j<side-3){
       // A narrow fold across the rib and the broader cup it supports.
       const u=n-stride,v=n+stride,h=n-3*stride,k=n+3*stride
       x+=.58*(raw[n-3]-raw[n+5])+.287*(raw[n-11]-raw[n+13])
       z+=.58*(raw[v+1]-raw[u+1])+.287*(raw[k+1]-raw[h+1])
     }
     // Reserve a small corner of the vector encoding for pollen.
     const pollen=row>1&&raw[n+2]<.688*y&&raw[n]>1.05*y
     sheet[out]=pollen?253:max(24,min(232,x))
     sheet[out+1]=a?y:132
     sheet[out+2]=pollen?9:max(24,min(232,z))
     sheet[out+3]=a
    }
   }
 }
 function* print(){
   // Keep the first unoptimised scanlines short. putImageData is
   // deliberately ahead of all queued gradient and clipping commands.
   for(let i=0;i<side;i+=8){mulch(i,i+8);yield}
   for(let j=0;j<16;j++){
      yield* paint(j)
      yield
      yield* relief(j)
   }
 }
 return {work:print(),sheet,side}
}
// Both sheets are deterministic for the lifetime of a city. Draw them
// once while the skyline loads. No scene, driver or texture is handed
// to the worker. A restricted browser can still run the generators in
// bounded stages when the first garden or woodland comes into view.
function nursery(garden,woodland,eco,rng){
 const canvas=(w,h)=>new OffscreenCanvas(w,h)
 const {sheet,side,work}=garden({k:{eco,rng}},canvas)
 while(!work.next().done){}
 self.postMessage({sheet,side},[sheet.buffer])
 if(woodland){
   const draw=woodland(canvas,eco,rng)
   let next
   do next=draw.next();while(!next.done)
   const plants=next.value
   self.postMessage({plants},[plants.buffer])
 }
}
function prepare(k,woodland,receive){
 if(warming.has(k))return warming.get(k)
 if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function')return
 let worker,url,timer
 const job={pending:true,close(){
   if(!job.pending)return
   job.pending=false
   clearTimeout(timer);worker?.terminate();worker=null
   if(url)URL.revokeObjectURL(url)
   url=null
 }}
 try{
   const source=[
     "'use strict';const {sin,cos,min,max,sqrt,hypot,abs,floor,PI}=Math,tau=2*PI,TAU=tau;\n",
     '(',nursery.toString(),')(',foliage.toString(),',',woodland?.toString()||'null',',',
     String(!!k.eco),',',k.rng.toString(),');'
   ]
   url=URL.createObjectURL(new Blob(source,{type:'text/javascript'}))
   worker=new Worker(url,{name:'Park planting'})
   worker.onerror=event=>{event.preventDefault();job.close()}
   worker.onmessageerror=job.close
   worker.onmessage=({data})=>{
     if(!job.pending)return
     if(data.sheet){
       if(!library.has(k))printing.set(k,data)
       if(!woodland)job.close()
     }else{
       job.close()
       receive?.(data.plants)
     }
   }
   timer=setTimeout(job.close,4400)
   warming.set(k,job)
 }catch{job.close()}
 return job
}
// A persistent skeleton, including the contact mulch, plus a second
// near-field pass for the forks, individual arching leaves and florets.
// Both passes advance an identical generator, so even the small terminal
// leaves and buds remain attached to the same stem as their parent spray.
function form({k,T},kind,detail){
 const rnd=k.rng(157+9287*kind),pos=[],normal=[],uv=[],rgb=[],idx=[]
 let pass=0,bulb
 const tint=new T.Color()
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 function pt(p,n,u,t,m,c,ao){
   const a=m===12?.12:.021
   pos.push(p.x,p.y,p.z)
   const l=1/n.length()
   normal.push(n.x*l,n.y*l,n.z*l)
   uv.push(((m%4)+a+(1-2*a)*u)*.25,1-(Math.floor(m/4)+1-a-(1-2*a)*t)*.25)
   if(bulb){
     // Retain the scape attachment for each floret. The same rounded
     // umbel can become a taller flower spike without a second template.
     const tag=kind===9?(m===12?7:3):kind===10||kind===7?5:1
     rgb.push(p.x-bulb.x-tag,p.y-bulb.y,p.z-bulb.z-1)
   }else{
     tint.setHex(c<0?-c:c).multiplyScalar(ao)
     rgb.push(tint.r,tint.g,c<0?-tint.b:tint.b)
   }
 }
 function blades(a,b,w,m,c,ao,tilt=0,twist=0,curve=0){
   if(pass!==detail)return
   const d=b.clone().sub(a),p=atan(d)+twist,dx=sin(p),dz=-cos(p)
   const side=v(dx,tilt,dz).normalize().multiplyScalar(w*.5)
   const i=pos.length/3,nn=v(cos(p)*.54-tilt*dx,.89,sin(p)*.54-tilt*dz)
   const steps=curve===0?1:2
   for(let j=0;j<=steps;j++){
     const u=j/steps,mid=a.clone().addScaledVector(d,u)
     mid.y+=4*curve*u*(1-u)
     const gain=ao*(.58+.49*u)
     for(let sign of [-1,1]){
       const n=nn.clone().addScaledVector(side,sign*.77/w)
       if(curve){n.x+=cos(p)*(u-.5)*1.3;n.z+=sin(p)*(u-.5)*1.3}
       pt(mid.clone().addScaledVector(side,sign),n,sign>0?1:0,u,m,c,gain)
     }
     if(j){const t=i+(j-1)*2;idx.push(t,t+1,t+2,t+1,t+3,t+2)}
   }
 }
 function atan(p){return Math.atan2(p.z,p.x)}
 function cane(a,b,w,c){
   if(pass!==detail)return
   let i=pos.length/3
   for(let j=0;j<3;j++){
     const t=j*tau/3,dir=v(cos(t),0,sin(t))
     pt(a.clone().addScaledVector(dir,w),dir,.77,.1,12,c,.48)
     pt(b.clone().addScaledVector(dir,w*.53),dir,.21,.9,12,c,.87)
     const l=i+j*2,h=i+(j+1)%3*2
     idx.push(l,l+1,h,h,l+1,h+1)
   }
 }
 function tuft(a,w,h,m,c,light,phi,slope){
   if(pass!==detail)return
   let i=pos.length/3
   for(let j=0;j<4;j++){
     const x=(j%2?1:-1),z=(j<2?-1:1)
     const n=v(x*cos(phi)-z*sin(phi)*cos(slope),z*sin(slope),x*sin(phi)+z*cos(phi)*cos(slope))
     const p=v(a.x+x*w*.5*cos(phi)-z*h*.5*sin(phi)*cos(slope),a.y+z*h*.5*sin(slope),a.z+x*w*.5*sin(phi)+z*h*.5*cos(phi)*cos(slope))
     n.y+=m===11?1.8:1.07
     pt(p,n,x>0?1:0,z>0?1:0,m,c,light*(1+.29*z*sin(slope)))
   }
   idx.push(i,i+1,i+2,i+1,i+2,i+3)
 }
 // A common continuous head carries the interior carpet of four-sepal
 // florets. The lower and upper rings are offset half a bay. Only a
 // handful of little flowers need independent leaves around its edge.
 function umbels(a,tip,w,phi,cone){
   if(pass!==detail)return
   const lower=[],upper=[],axis=tip.clone().sub(a)
   const base=cone?-.163:-.733,top=cone?.92:.93
   const flower=(node,normal,level,c)=>({node,normal,level,c})
   const pole0=flower(a.clone().addScaledVector(axis,base),v(0,-.28,0),cone?.543:.473,0xfff2de)
   const pole1=flower(a.clone().addScaledVector(axis,top),v(0,1,0),1.15,0xf5f7eb)
   for(let j=0;j<5;j++)for(let band=0;band<2;band++){
     const t=phi+(j+band*.5)*tau/5,r=sin(6.61*t+phi)
     const y=(cone?(band?.64:.13):band?.51:-.22)+.052*r
     const d=(cone?(band?.49:.89):band?.716:.76)+.052*sin(9.1*t)
     const x=cos(t),z=sin(t),node=a.clone().addScaledVector(axis,y).add(v(x*w*d,0,z*w*d))
     const normal=v(x,(cone?.59:band?.86:.08)+.13*r,z)
     ;(band?upper:lower).push(flower(node,normal,(cone?.63:.68)+.34*band+.09*r,band?0xfffdf2:0xfff0f4))
   }
   let n=0
   function petal(p,q,r){
     const at=pos.length/3
     // Offset each UV triangle to avoid putting the same central floret
     // at every intersection of a ring. The atlas has an opaque heart.
     const turn=2.4*n+phi,dx=.077*cos(5*turn),dy=.077*sin(3*turn)
     let j=0
     for(const t of [p,q,r]){
       const u=turn+tau*j++/3
       pt(t.node,t.normal,.5+dx+.231*cos(u),.5+dy+.231*sin(u),8,-t.c,t.level)
     }
     idx.push(at,at+1,at+2)
     n++
   }
   for(let j=0;j<5;j++){
     const k=(j+1)%5
     petal(pole0,lower[j],lower[k])
     petal(lower[j],upper[j],lower[k])
     petal(upper[j],upper[k],lower[k])
     petal(upper[j],pole1,upper[k])
   }
   // Anchor the centre of each exposed floret to a point on a face.
   // An outward tilt pushes only the tips of its sepals clear of it.
   // Even an edge-on flower remains in contact with the blossom.
   function spread(anchor,t,width,slope,kind,light){
     const p=anchor.clone().lerp(a,.036)
     tuft(p,width,width*.958,kind,-0xfffaf3,light,t+PI/2,slope)
   }
   for(let j=0;j<5;j++){
     const tone=sin(j*7.1+phi),d=cos(5.3*j+phi)
     const t=phi+j*tau/5,u=t+PI/5,base=(cone?1.29:.86)*w
     spread(lower[j].node,t+.39*d,base*(.866+.107*tone),1.17+.24*tone,13,.911+.116*d)
     spread(upper[j].node,u+.25*tone,base*(cone?.758:.862)*(1.+.11*d),.796+.18*d,13,1.086+.092*tone)
     if(!k.eco||j%2===1){
       const mid=lower[j].node.clone().lerp(upper[j].node,.56+.16*d)
       spread(mid,t+.356,base*(tone>.6?.44:.84),1.238-.173*d,tone>.6?9:13,1.+.088*tone)
     }
   }
   // Wrap the tip in two small angled florets. A horizontal terminal
   // used to look like a flat disc just above the tip of a panicle.
   const crown=pole1.node.clone().lerp(a,cone?.048:.069)
   spread(crown,phi,.685*w,.877,13,1.071)
   spread(crown.clone().lerp(upper[1].node,.22),phi+1.78,.64*w,1.17,13,1.193)
   if(cone)spread(tip,phi+3.32,.477*w,.92,13,1.039)
 }
 function bouquet(a,w){
   pass=0
   const phi=rnd()*tau
   const loft=.94+.12*cos(phi*4.6),lean=.18*sin(3*phi)
   tuft(a,w*1.36,w*1.35,8,-0xf5f3e8,.71,phi,.33+lean)
   tuft(a,w*1.4,w*1.47*loft,8,-0xfdfcf8,.76,phi+1.7,1.39)
   pass=1
   umbels(a,a.clone().add(v(lean*w,loft*w*.933,lean*w*.46)),w*.943,phi,false)
 }
 // Open five-petal shrub roses with a raised central boss. The
 // at-distance flower uses the existing five-sepal alpha cell. Fold
 // independent petals around it at walking distance in the same mesh.
 function rosette(anchor,az,r,hue){
   const center=anchor.clone().add(v(.041*cos(az),.068,.041*sin(az)))
   pass=0
   blades(anchor,center,.028,6,0x708133,1.1,.17,0)
   tuft(center,2.26*r,2.38*r,9,-0xffe6d6,hue,az+PI/2,.48)
   pass=1
   if(pass!==detail)return
   cane(anchor,center,.0036,0x6d7939)
   const point=(angle,radius,h)=>{
     const x=radius*cos(angle),z=radius*sin(angle)
     return center.clone().addScaledVector(v(x*sin(az)-z*.875*cos(az)+h*.484*cos(az),
        h*.875+z*.484,-x*cos(az)-z*.875*sin(az)+h*.484*sin(az)),r)
   }
   const petal=(a,d,h,u,w,shade,c=-0xffefed)=>{
     const n=v(cos(az)*.52-sin(a)*.36,1.-d*.24,sin(az)*.52+cos(a)*.34)
     pt(point(a,d,h),n,u,w,9,c,hue*shade)
   }
   for(let j=0;j<5;j++){
     const i=pos.length/3,t=j*tau/5+az*.6,h=.334+.092*sin(az*2.+4.6*j)
     petal(t,.135, .052,.503,.404,.523)
     petal(t-.667,.743,h,.287,.587,.937)
     petal(t-.228,1.,h+.125,.359,.814,1.25)
     petal(t+.242,.994,h+.118,.614,.824,1.24)
     petal(t+.617,.709,h-.044,.702,.579,.86)
     petal(t,.496,.156,.498,.627,.76)
     idx.push(i,i+1,i+5,i+1,i+2,i+5,i+5,i+2,i+3,i+3,i+4,i+5,i+5,i+4,i)
   }
   const base=pos.length/3
   petal(0,0,.268,.486,.516,1.03,0xffc44b)
   for(let j=0;j<5;j++){
     const t=j*tau/5+.6*az
     petal(t,.241,.162,.5+.136*cos(t),.5+.136*sin(t),.921,0xecaa2f)
     idx.push(base,base+1+j,base+1+(j+1)%5)
   }
 }
 const lilac=kind===7,rose=kind===6,annual=kind===5,oak=kind===4,hydro=kind===0||oak,wood=kind<2||oak||rose,sedge=kind===3
 const base=hydro?0x568041:rose?0x48683b:wood?0x557c4f:sedge?0x83923a:0x617c3c
 const dark=hydro?0x3a5c37:rose?0x263f22:wood?0x38552a:sedge?0x616b38:0x476331
 const young=hydro?0x869e57:wood?0x769144:sedge?0x9ba852:0x8faf55
 // Fine mulch at the root collar, softly irregular under the rosette.
 if(!lilac&&kind<9)tuft(v(0,.008,0),.99,1.14,11,0x645037,1.28,0,0)
 for(let j=0;j<(lilac||kind>=9?0:wood?7:4);j++){
    const a=j*2.395
    const start=v(.11*cos(a),.018,.1*sin(a)),tip=v(.605*cos(a),wood?.15:.22,.61*sin(a))
    blades(start,tip,.545,wood?1:2,wood?0x3a5321:0x647a2d,1.17,.42*sin(a),0)
 }
 if(kind===9){
   // The Dene trail. Grasses give way to tight groups of three flowering
   // stems with irregular, tilted heads. The flower disk, rays and seed
   // head share a scape so changes in season keep the attachment still.
   for(let i=0;i<7;i++){
     const a=i*2.398,r=.219+.186*rnd(),u=cos(a),w=sin(a)
     const p=v(.044*u,-.056,.044*w),tip=v(r*u,.209+.254*rnd(),r*w)
     pass=0
     blades(p,tip,.297,i%3?2:3,i%3?base:dark,1.166,.734*rnd()-.37,.71*rnd()-.36)
     pass=1
     blades(p,tip,.137,6,i%3?base:young,1.087,.73*rnd()-.37,.43*rnd(),.142)
   }
   for(let i=0;i<3;i++){
     const a=i*2.017+.263,u=cos(a),w=sin(a),d=[.226,.257,.149][i]
     const p=v(.067*u,-.043,.067*w),tip=v(u*d,[.766,.639,.931][i],w*d)
     pass=0
     blades(p,tip,.012,12,0x78933b,1.19,.041,.467)
     pass=1
     cane(p,tip,.0049,0x718738)
     for(const hand of [-1,1]){
       const ax=p.clone().lerp(tip,.381+.143*hand)
       blades(ax,ax.clone().add(v(.146*hand*w,.09,-.146*hand*u)),.084,6,young,.977,-.474*hand,0,.036)
     }
     bulb=tip
     const radius=.067+.023*rnd()
     pass=0
     tuft(tip,1.75*radius,1.68*radius,9,-0xfff6dd,1.16,a,.386)
     tuft(tip,1.77*radius,1.49*radius,13,-0xfffaf1,1.07,a+1.03,.921)
     if(!detail){
       // A raised dark eye remains visible from beside the path.
       const offset=pos.length/3
       pt(tip.clone().add(v(.004,.048,.002)),v(0,1,0),.5,.53,12,0x482f22,1)
       for(let j=0;j<6;j++){
         const t=a+j*PI/3,c=cos(t),s=sin(t)
         pt(tip.clone().add(v(radius*.352*c,.009,radius*.352*s)),v(c,.68,s),.5+.21*c,.51+.22*s,12,0x39240e,1)
         idx.push(offset,offset+1+(j+1)%6,offset+1+j)
       }
     }
     pass=1
     for(let j=0;j<(k.eco?6:9);j++){
       const t=a+j*tau/(k.eco?6:9),r=radius*(.887+.239*rnd())
       const end=tip.clone().add(v(r*cos(t),.034*sin(t-a)-.019,r*sin(t)))
       blades(tip,end,r*.467,6,-0xfff5ea,1,.163*sin(t),0,.024)
     }
     bulb=null
   }
 }else if(kind===10){
   // The Ramble thickets retain their spreading evergreen branches
   // when the pale pink and violet clusters have finished flowering.
   const n=k.eco?7:9
   for(let i=0;i<n;i++){
     const a=i*2.387+.118*rnd(),u=cos(a),w=sin(a),reach=Math.sqrt((i+.51)/n)
     const r=.479*reach,h=(.788+.241*rnd())*(1.-.45*reach*reach)
     const p=v(.047*u,-.058,.047*w),base=v(.61*r*u,.421*h,.61*r*w)
     const top=v(r*u,h,r*w),color=i%3?0x476d32:0x5e7f36
     pass=0
     blades(p,top,.476,1,0x385b31,1.16,.193*sin(a),.413*cos(a))
     blades(base,top,.448,0,color,1.16,.488*cos(a),.729*sin(a))
     pass=1
     cane(p,base,.012,0x70442a);cane(base,top,.0081,0x7a6832)
     for(let j=0;j<3;j++){
       const t=a+2.242*j,start=base.clone().lerp(top,.179+.342*j)
       const tip=start.clone().add(v(.129*cos(t),.094,.129*sin(t)))
       blades(start,tip,.216,1,color,1.17,.514*sin(t),0,.026)
       blades(start,tip,.12,6,j===2?0x88aa4a:color,1.067,.371*cos(t),.476,.039)
     }
     if(i%5===4)continue
     bulb=top
     const r0=.099+.078*rnd()
     pass=0
     tuft(top,r0*1.51,r0*1.41,13,-0xfff6ed,1.13,a,.548)
     tuft(top,r0*1.41,r0*1.49,13,-0xffe7e1,1.1,a+1.17,1.115)
     pass=1
     for(let j=0;j<6;j++){
       const t=a+2.411*j,d=j?(.324+.189*rnd())*r0:.061*r0
       const centre=top.clone().add(v(d*cos(t),j?.024*sin(t):.047,d*sin(t)))
       tuft(centre,r0*.48,r0*.467,9,-0xfff1ec,1.067,t+1.57,.251+.827*rnd())
     }
     bulb=null
   }
 }else if(kind===8){
   // A low, many-leafed herbaceous crown. Long, tapering leaves arc
   // beneath upright scapes. Keep the silhouette open above the basal
   // rosette and put the two flowers at different levels.
   for(let j=0;j<10;j++){
     const a=j*2.399,h=.19+.31*rnd(),r=.256+.271*rnd(),u=cos(a),w=sin(a)
     const root=v(u*.087,.003,w*.087),tip=v(r*u,h,w*r)
     pass=0
     blades(root,tip,.391,2,j%3?base:dark,1.088,rnd()-.5,(rnd()-.5)*1.43)
     pass=1
     const d=a+.351,rim=v(cos(d)*r*1.12,h*.79,sin(d)*r*1.12)
     blades(root,rim,.117+.071*rnd(),7,j%3?base:young,1.04,rnd()-.5,0,.122)
   }
   for(let j=0;j<2;j++){
     const angle=j?2.735:.016,u=cos(angle),w=sin(angle)
     const root=v(u*.074,.008,w*.034),tip=v(u*(j?.21:.147),j?.752:.934,w*.187)
     const r=j?.075:.089
     pass=0
     blades(root,tip,.015,12,0x789140,1.12,0,angle)
     pass=1
     cane(root,tip,.005,0x718639)
     for(const sign of [-1,1]){
       const bud=root.clone().lerp(tip,.386+.089*sign)
       const end=bud.clone().add(v(u*.149*sign,.081+.067*rnd(),w*.149*sign))
       blades(bud,end,.074,5,young,.871,.584*sign,0,.053)
     }
     bulb=tip
     pass=0
     tuft(tip,r*1.57,r*1.58,8,-0xfffaf3,1,angle,.32)
     tuft(tip,r*1.67,r*1.58,8,-0xfffaf3,1,angle+1.43,1.386)
     pass=1
     umbels(tip,tip.clone().add(v(.005,r,.006)),r,angle,false)
     bulb=null
   }
 }else if(lilac){
   // Multi-stem lilacs arch into separate, irregular sprays. Keep the
   // mature canes visible below loose branch forks, with low suckers on
   // just one flank. Short opposing shoots and a few pale panicles finish
   // the crown without scaling the leaf texture to the whole shrub.
   // A tapered panicle inside the smaller florets. Adjacent sides
   // share a ridged edge. The silhouette remains round as the close
   // layer fades, even in the long view along the walk.
   function panicle(foot,tip,w,a){
     if(pass!==detail)return
     const steps=k.eco?4:5,n=pos.length/3
     pt(foot,v(0,-1,0),.5,.489,8,-0xffece1,.641)
     const axis=tip.clone().sub(foot)
     pt(foot.clone().addScaledVector(axis,.963),v(0,1,0),.528,.586,8,-0xfdfaf6,1.16)
     for(let i=0;i<steps;i++){
       const t=a+i*tau/steps,u=cos(t),d=sin(t)
       const r=w*(.961+.121*cos(5.4*t))
       const node=foot.clone().addScaledVector(axis,.255+.066*sin(4.27*t))
       node.x+=r*u;node.z+=r*d
       pt(node,v(u,.207,d),.5+.304*u,.5+.307*d,8,-0xfff7fe,.816+.121*sin(a+1.72*t))
       const p=n+2+i,q=n+2+(i+1)%steps
       idx.push(n,p,q,n+1,q,p)
     }
   }
   const stems=[
     [ .12,.29,.69,.87],[1.41,.41,.51,.66],
     [2.32,.18,.78,.93],[3.79,.43,.42,.59],
     [4.19,.25,.65,.74],[5.33,.39,.56,.61],
     [2.69,.46,.36,.44]
   ]
   for(let i=0;i<(k.eco?6:7);i++){
     const [a,r,h,y]=stems[i],dx=cos(a),dz=sin(a)
     const root=v(.031*dx,-.059,.039*dz)
     const fork=v(.243*r*cos(a+.29),h*.51,.224*r*sin(a+.29))
     const elbow=v(.572*r*cos(a-.17),.875*h,.593*r*sin(a-.17))
     const leader=v(r*dx,y,r*dz)
     const tone=[0x5e8233,0x537f35,0x65873b,0x547034][i%4]
     pass=0
     cane(root,fork,.00944,0x544332)
     cane(fork,elbow,.00672,0x64513e)
     cane(elbow,leader,.00454,0x6c5b3b)
     blades(elbow,leader,.252,1,tone,1.129,.42*rnd()-.21,.16,k.eco?0:.033)
     if(i%3!==2){
       // Early opening panicles sit at the tips of the leaders. They
       // collapse into small green buds as the later side sprays open.
       // Attach both tiers to the same bud without consuming another
       // random value from the stem and leaf sequence.
       const u=a+.772,dy=.082+.013*sin(3.83*a)
       const head=leader.clone().add(v(.042*cos(u),dy,.042*sin(u)))
       bulb=leader
       panicle(leader,head,.029+.004*cos(a),u)
       pass=1
       umbels(leader,head,.029+.004*cos(a),u,true)
       bulb=null
     }
     for(let j=0;j<4;j++){
       const p=a+j*2.411+.77*rnd()
       const L=.083+.127*rnd()
       const A=j===0?fork.clone().lerp(elbow,.46):elbow.clone().lerp(leader,.19+.227*(j-1))
       const B=A.clone().add(v(L*cos(p),.045+.171*rnd()-.081*(j===0),L*sin(p)))
       const T=B.clone().add(v(.091*cos(p-.31),.088+.129*rnd(),.093*sin(p-.31)))
       pass=0
       cane(A,B,.00314,0x746141)
       blades(A,B,.196,15,0x445f30,.831,.512*(rnd()-.5),.294*(rnd()-.5))
       blades(B,T,.207,1,tone,1.261,(rnd()-.5)*.918,.728*(rnd()-.5),k.eco?0:.027)
       const cap=i%3===1&&j===2
       if(cap||i===2&&j===0){
         const crown=T.clone().add(v(.027*cos(p),.065+.043*rnd(),.025*sin(p)))
         panicle(T,crown,.025+.003*cos(a),p)
         pass=1
         cane(T,crown,.00146,0x84904c)
         umbels(T,crown,.025+.005*rnd(),p,true)
       }
       pass=1
       for(let s of [-1,1]){
         const ang=p+s*(.773+.521*rnd()),d=.064+.066*rnd()
         const U=B.clone().lerp(T,.347+.267*s)
         const V=U.clone().add(v(d*cos(ang),.113*(rnd()-.4),d*sin(ang)))
         const color=s<0?tone:0x7a9a3a
         blades(U,V,.121,0,color,1.143,.845*(rnd()-.5),.283*s)
         for(let m=0;m<2;m++){
           const a=ang+(m?1:-1)*(.62+.37*rnd()),l=.024+.022*rnd()
           const tip=V.clone().add(v(l*cos(a),.039*(rnd()-.58),l*sin(a)))
           blades(V,tip,l*.747,5,color,1.189,.51*s,0,.0061)
         }
       }
     }
   }
   // Low suckers emerge from the same root on one side of the plant.
   // Keep gaps between the canes instead of filling in their full width.
   for(let i=0;i<(k.eco?2:3);i++){
     const a=1.513+i*.968,u=cos(a),w=sin(a),h=[.183,.32,.223][i]
     const foot=v(.041*u,-.046,.049*w)
     const top=v((.12+.039*i)*u,h,(.12+.039*i)*w)
     pass=0
     cane(foot,top,.00476,0x67523f)
     for(let j=0;j<4;j++){
       const p=a+j*2.39,start=foot.clone().lerp(top,.477+.161*j)
       const end=start.clone().add(v(.108*cos(p),.061+.037*sin(p),.093*sin(p)))
       blades(start,end,.133,j%2?15:1,j%2?0x5f8338:0x54742e,1.056,.328*cos(p),.12)
       pass=1
       blades(start,end,.079,6,0x789439,1.052,.25+.34*sin(a),.42,.024)
       pass=0
     }
   }
 }else if(wood){
   const count=hydro?11:10
   for(let i=0;i<count;i++){
     const a=2.395*i,dist=sqrt((i+.3)/count),d=dist*(.43+.07*rnd()),h=(1-.42*dist*dist)*(.86+.19*rnd())
     const root=v(cos(a)*.07,-.021,sin(a)*.07)
     const bend=v(cos(a-.24*rnd())*d*.57,h*.45,sin(a-.24*rnd())*d*.57)
     const apex=v(cos(a)*d,h,sin(a)*d)
     pass=1
     cane(root,bend,.009,0x76542d);cane(bend,apex,.0047,0x798034)
     pass=0
     const mid=apex.clone().lerp(bend,.26)
     blades(root,mid,.49,hydro?15:1,dark,.95,.84*rnd()-.42,(rnd()-.5)*1.3)
     blades(bend,apex,.42,oak?0:rose?1:kind,base,1.17,.86*rnd()-.43,(rnd()-.5)*1.7)
     for(let j=0;j<3;j++){
       const t=(j+.18)/3,ang=a+j*2.1-.62
       const ax=apex.clone().lerp(bend,1-t),tip=ax.clone().add(v(.158*cos(ang),.143,.158*sin(ang)))
       pass=1
       cane(ax,tip,.003,0x76853a)
       blades(ax,tip,.242,oak?0:rose?1:kind,base,.8+.29*t,.39*rnd()-.2,(rnd()-.5)*1.36)
       for(let s of [-1,1]){
         const angle=ang+s*(.44+.56*rnd()),l=(hydro?.114:.094)*(1+.52*rnd())
         const from=tip.clone().lerp(ax,.24+.41*rnd()),to=from.clone().add(v(l*cos(angle),l*(.79*rnd()-.42),l*sin(angle)))
         blades(from,to,l*(hydro?.83:.69),oak?14:rose?6:5+kind,rnd()>.76?young:base,.68+.49*t+.26*rnd(),(rnd()-.5)*1.29,0,l*(.085+.171*rnd()))
       }
     }
      if(rose&&i!==7){
        rosette(apex,a,.032+.014*rnd(),1.03+.24*rnd())
        if(i%3===0)rosette(mid,a+.717,.025+.011*rnd(),.941+.203*rnd())
      }else if(oak&&i%3!==2){
       // Tapered late-summer oakleaf panicles above broad lobed leaves.
       const crown=apex.clone().add(v(.072*cos(a),.149,.072*sin(a)))
       cane(apex,crown,.0035,0x7b843d)
       pass=0
       const mid=apex.clone().lerp(crown,.41)
       tuft(mid,.118,.169,8,-0xfff7ed,.83,a,1.16)
       tuft(mid,.094,.167,8,-0xfff5df,.86,a+1.58,1.22)
       pass=1
       umbels(apex,crown,.073,a,true)
     }else if(!oak&&hydro&&i%4!==2)bouquet(apex,.082+.049*rnd())
     else{
       const tip=apex.clone().add(v(.067*cos(a+.58),.057,.067*sin(a+.58)))
       blades(apex,tip,.063,hydro?5:6,young,.96,.1,0,.022)
     }
   }
 }else{
   const n=sedge?11:14
   for(let i=0;i<n;i++){
     const a=i*2.399,dist=sqrt((i+.6)/n)
     const d=.516*dist*(.86+.23*rnd()),h=(1-.78*dist*dist)*(.81+.22*rnd())*(annual?.71:1)
     const st=v(cos(a)*.086,.002,sin(a)*.086),end=v(cos(a)*d,h,sin(a)*d)
     pass=0
     blades(st,end,.42,sedge?3:2,i%4?base:dark,1.18,.67*rnd()-.33,(rnd()-.5)*1.67)
     pass=1
     for(let j=0;j<(sedge?7:3);j++){
       const angle=a+(rnd()-.5)*1.14,f=.84+.37*rnd(),l=d*f
       const tip=v(cos(angle)*l,h*f,sin(angle)*l)
       blades(st,tip,sedge?.008+.024*rnd():.127+rnd()*.138,sedge?6:7,rnd()>.6?young:base,.66+.67*rnd(),(rnd()-.5)*1.08,0,sedge?.183:.123)
     }
     if(annual&&i%2===0){
       // Upright soft-stemmed bedding annuals. Attach a fan of
       // individual florets above each mound, facing up and outward.
       const yy=.947-.27*dist+.14*sin(4.64*i),stalk=v(.79*d*cos(a),yy,.79*d*sin(a))
       const spread=.228+.043*sin(2.01*i)
       pass=0
       tuft(stalk,spread,spread,10,-0xfff4ed,1.13,a+PI/2,.77)
       blades(st,stalk,.008,12,0x6b8d3c,.95,0,1.28*i)
       pass=1
       cane(st,stalk,.008,0x719545)
       for(const side of [-1,1]){
         const bud=stalk.clone().lerp(st,.33+.14*side),theta=a+.68*side
         const tip=bud.clone().add(v(.117*cos(theta),.06,.117*sin(theta)))
         blades(bud,tip,.117,5,young,1.19,side*.4,0,.025)
       }
       for(let p=0;p<4;p++){
         const t=a+p*PI*.5,tip=stalk.clone().add(v(.076*cos(t),.035+.033*sin(p),.076*sin(t)))
         const h=.068+.059*(.5+.5*cos(3*p+i))
         blades(stalk,tip,.005,12,0x768139,1.04,0,.76*p)
         tuft(tip,h,h,9,-0xfffaf3,1.18,t+PI/2,.46+.51*sin(i+p))
       }
     }else if(!sedge&&!annual&&i%5===1){
       const top=v(.67*d*cos(a),max(.62,h-.05),.67*d*sin(a))
       cane(st,top,.0048,0x69852f)
       const f=.158+.021*sin(a)
       tuft(top,f,f,10,-0xffede6,1.12,a,.85)
       tuft(top,f,f,10,-0xfff2df,1.06,a-.87,.52)
     }
     if(sedge&&i%5===0){
       const top=v(d*.86*cos(a+.35),h+.29+.12*sin(i+1),d*.86*sin(a+.35))
       pass=0
       blades(st,top,.32,4,-0xfff5e9,1.31,.1,(rnd()-.5)*1.24)
       pass=1
       blades(st,top,.295,4,-0xfff9ed,1.24,.17,1.4)
     }
   }
 }
 let g=new T.BufferGeometry()
 for(const [name,buf,n] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(buf,n))
 g.setIndex(idx)
 return g
}
function resources(ctx,sheet,side){
 const {k,T}=ctx
 if(library.has(k))return library.get(k)
 const breeze={value:0},map=new T.DataTexture(sheet,4*side,4*side,T.RGBAFormat,T.UnsignedByteType)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=2;map.generateMipmaps=true;map.flipY=true;map.needsUpdate=true
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,
   alphaTest:k.eco?.325:.247,alphaToCoverage:!k.eco})
 const depth=new T.MeshDepthMaterial({map,side:T.DoubleSide,vertexColors:true,depthPacking:T.RGBADepthPacking,alphaTest:.386})
 mat.name='Manhattan • summer foliage'
 mat.customProgramCacheKey=()=> 'nyc-perennial-9'+(k.eco?'e':'')
 depth.customProgramCacheKey=()=> 'nyc-perennial-depth-5'
 // Cast the same bent stems and crowns seen from the walk.
 function deform(shader){
   shader.uniforms.breeze=breeze
   shader.uniforms.bedWind=k.wind||{value:1}
   shader.uniforms.bedAutumn=k.autumn||{value:0}
   shader.uniforms.bedSpring=k.spring||{value:0}
   shader.vertexShader='uniform float breeze,bedWind,bedAutumn,bedSpring;\n'+shader.vertexShader
   shader.vertexShader=shader.vertexShader.replace('void main() {',`
     void main() {
     vec2 rz=instanceMatrix[3].xz;
     float grow=sin(rz.x*15.61+rz.y*8.29);
     float form=sin(rz.y*27.27+rz.x*14.21);
     float side=sin(6.9*position.x-3.42*position.z+4.8*form);
     float slope=sin(3.71*position.x+6.*position.z+5.2*grow);
   `).replace('#include <begin_vertex>',`
     #include <begin_vertex>
     if(color.r<0.){
       // Alliums in May, then betony or skullcap spikes and the
       // flatter yellow daisies. The stem remains under their centre.
      float tag=color.r< -6.?7.:color.r< -4.?5.:color.r< -2.?3.:1.;
      vec3 radial=color+vec3(tag,0.,1.);
       bool disc=instanceColor.r>.69;
       float aspect=instanceMatrix[1].y/max(.01,length(instanceMatrix[0].xz));
       vec3 head=disc?vec3(.869,.39,.869):vec3(.39,1.59,.39);
       head.y/=max(.69,aspect);
       if(!disc)head.xz*=1.-1.98*radial.y;
       head=mix(head,vec3(.942,.924/max(.69,aspect),.942),bedSpring);
      if(tag==5.)head=vec3(.243+1.03*bedSpring);
      else if(tag>2.){
        // Dene Slope. Rudbeckia and yarrow spread, hyssop tapers to a
        // spike and the butterfly weed carries compact rounded umbels.
        head=disc?vec3(1.063,instanceColor.g<.341?.951:.598,1.063):vec3(.54,1.986,.54);
        head.y/=max(.718,aspect);
        head*=1.-bedSpring*(disc?.086:.472);
      }
       head*=1.-.201*bedAutumn;
       transformed+=radial*(head-1.);
     }
     float up=max(0.,position.y);
     // The same low-frequency bend deforms both layers continuously.
     // Adjacent bloom heads and leaf fans do not line up in ranks.
     transformed.y+=up*(position.x*grow*.19+position.z*form*.17+.025*side+.022*slope);
     transformed.xz+=up*vec2(slope,side)*.019;
     // Flexible terminal growth. Uniform across adjacent stems,
     // with only a centimetre of movement at the flower heads.
     float wind=sin(.894*breeze-dot(rz,vec2(.2376,.1056)));
     float rustle=sin(2.72*breeze-rz.y*.68+dot(position.xyz,vec3(4.,3.,2.)));
     vec2 axis=vec2(.914,.406);
     vec2 drift=vec2(dot(axis,instanceMatrix[0].xz),dot(axis,instanceMatrix[2].xz));
     drift*=inversesqrt(max(.0001,dot(drift,drift)));
     transformed.xz+=(vec2(form,grow)*.066+drift*(wind*.013+rustle*.0047)*bedWind)*up*up;
   `).replace('#include <color_vertex>',`
    vColor.rgb=abs(color.rgb);
    if(color.b<0.) {
      float bud=sin(12.*position.x+16.*position.y+instanceMatrix[3].z);
      vec3 flower=abs(instanceColor);
      if(instanceColor.b<0.)flower.b=(fract(-instanceColor.b)-.125)*(4./3.);
       if(color.r<0.){
         // Display named beds as one stand. Individual new heads
         // remain lighter than the lower, more developed florets.
         bool disc=instanceColor.r>.69;
         float cluster=sin(rz.x*.657+rz.y*.453+grow*.411);
         vec3 bulb=disc?vec3(.969,.901,.769):
           mix(vec3(.337,.118,.721),vec3(.873,.419,.732),.48+.318*cluster);
         vec3 late=disc?vec3(.462,.296,.681):cluster>.372?
           vec3(.409,.041,.092):vec3(.278,.147,.039);
         if(color.r< -2.){
           if(color.r< -4.&&color.r> -6.){
             flower=mix(vec3(.078,.191,.027),flower,bedSpring);
           }else{
             if(color.r< -6.&&disc&&instanceColor.g>.341&&instanceColor.g<.689)flower=vec3(.034,.019,.006);
             else flower=mix(flower,vec3(.266,.337,.054),bedSpring*(disc?.08:.611));
             flower=mix(flower,vec3(.337,.17,.033),bedAutumn*(.689+.206*cluster));
           }
         }else flower=mix(mix(flower,bulb,bedSpring),late,bedAutumn);
         vColor.rgb=vec3(.872+.323*normal.y+.81*color.g);
       }else if(bedSpring>.001){
         float tile=floor(uv.x*4.)+4.*floor((1.-uv.y)*4.);
         // Cool-season bedding flowers. Neighbouring plants share
         // a palette, while individual heads retain their own shade.
         float strain=sin(dot(instanceMatrix[3].xz,vec2(.941,.694))+side*.436);
         vec3 early=strain<-.48?vec3(.421,.183,.731):
                    strain<.142?vec3(.963,.819,.518):
                    strain<.714?vec3(.951,.317,.478):vec3(.969,.588,.172);
         // The larger hydrangea cones have just started to open.
         if(tile==8.||tile==13.)early=vec3(.467,.673,.254);
         float amount=tile==9.||tile==10.?.743:tile==4.?.04:.538;
         flower=mix(flower,early,amount*bedSpring);
       }
      vColor.rgb*=mix(flower,vec3(.94,.91,.74),.094+.082*side)*(1.+.16*bud);
      // Faded flower heads retain a little of their original pigment.
      if(color.r>=0.)vColor.rgb=mix(vColor.rgb,vColor.rgb*vec3(.851,.683,.487)+vec3(.104,.052,.016),bedAutumn);
    }
    else {
      vec3 root=instanceMatrix[3].xyz;
      float hue=sin(dot(root.xz,vec2(.51,.33)));
      vColor.rgb*=vec3(.94+hue*.24,1.+hue*.05,1.-hue*.21)*(.92+.13*sin(root.z*8.8+root.x));
      float edge=smoothstep(.11,.38,length(position.xz));
      vColor.rgb*=1.+.21*edge*(.3+cos(14.*position.x+11.*position.y+root.x)*sin(11.*position.z+root.z));
      if(instanceColor.r<0.){
        // Velvety silvery leaves, retaining the original occlusion.
        vColor.rgb=vColor.g*vec3(2.54,2.79,2.59);
      }else if(instanceColor.g<0.){
        vColor.rgb*=mix(vec3(.81,.83,.72),vec3(3.15,1.82,.73),smoothstep(-.22,.59,slope));
      }else if(uv.y<.749&&uv.y>.5&&uv.x>.75){
        float wine=smoothstep(.79,.96,sin(root.x*.67+.45*root.z));
        vColor.rgb=mix(vColor.rgb,vColor.grb*vec3(.57,.63,1.39),.59*wine);
      }
      float tile=floor(uv.x*4.)+4.*floor((1.-uv.y)*4.);
       if(bedSpring>.001&&tile!=11.&&tile!=12.){
         float tip=smoothstep(.038,.91,position.y+.17*side);
         vColor.rgb*=mix(vec3(1.),vec3(1.199,1.247,.896),bedSpring*(.192+.748*tip));
       }
      if(bedAutumn>.001&&tile!=11.&&tile!=12.){
        float leaf=smoothstep(.09,.92,position.y+.17*side+.13*grow);
        // Woody evergreen laurel retains its green. Grass heads dry
        // to straw. The lobed oakleaf hydrangeas develop red tips.
        vec3 tone=tile==14.?vec3(2.31,.341,.681):tile==2.||tile==3.?
             vec3(1.723,1.086,.892):vec3(1.497,.953,.809);
        float change=tile==1.||tile==6.?.173:1.;
        vColor.rgb*=mix(vec3(1.),tone,bedAutumn*(.256+.673*leaf)*change);
      }
    }`)
 }
 depth.onBeforeCompile=deform
 mat.onBeforeCompile=shader=>{
   deform(shader)
   // Fade only the supplemental surfaces. Preserve the stems and the
   // underlying flowers at every radius. Each individual leaf or sepal
   // has a slightly different range inside its host plant's cutoff.
   shader.vertexShader='varying float bedLod;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     bedLod=1.;
     if(instanceColor.b<0.){
       float reach=.25*floor(-instanceColor.b);
       float farSide=distance(cameraPosition,instanceMatrix[3].xyz);
       farSide+=.67+.508*slope+.319*position.y;
       bedLod=1.-smoothstep(max(1.12,reach-5.16),reach-.941,farSide);
     }
   `)
   shader.fragmentShader='varying float bedLod;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
     diffuseColor.a*=bedLod;
     #include <alphatest_fragment>
   `)
   shader.uniforms.bedSky=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
   shader.uniforms.bedWeather=k.weather?.uniforms?.wxState||{value:new T.Vector4(0,0,0,0)}
   shader.fragmentShader='uniform vec3 bedSky;uniform vec4 bedWeather;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     // Retain the original value even as a small petal approaches
     // the coverage threshold. Only alpha controls edge visibility.
     diffuseColor.rgb=sampledDiffuseColor.ggg;
     vec2 ua=dFdx(vMapUv),ub=dFdy(vMapUv);
     vec3 va=-dFdx(vViewPosition),vb=-dFdy(vViewPosition);
   `).replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     normal*=faceDirection;
     float row=floor((1.-vMapUv.y)*4.);
     float tile=row*4.+floor(vMapUv.x*4.);
     bool flower=tile==8.||tile==9.||tile==10.||tile==13.;
     bool wood=tile==11.||tile==12.;
     float relief=0.;
     if(!wood&&vViewPosition.z<${k.eco?'7.':'13.'}){
       vec2 slope=sampledDiffuseColor.rb-.502;
       float pollen=smoothstep(.876,.964,slope.x+.502)*(1.-smoothstep(.048,.146,slope.y+.502));
       float d=max(dot(ua,ua),dot(ub,ub));
       float gain=(1.-smoothstep(.000017,.00049,d))*
           (1.-smoothstep(${k.eco?'4.,7.':'8.,13.'},vViewPosition.z));
       vec3 tangent=va*ub.y-vb*ua.y;
       vec3 bitangent=vb*ua.x-va*ub.x;
       float g=sign(ua.x*ub.y-ua.y*ub.x)*
         inversesqrt(1.e-19+max(dot(tangent,tangent),dot(bitangent,bitangent)));
       normal=normalize(normal+(tangent*slope.x+bitangent*slope.y)*g*gain*(flower?1.43:2.21)*(1.-pollen));
       relief=clamp((slope.x-.36*slope.y)*gain,-.29,.33);
       if(flower){
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.507,.106),pollen*gain*.84);
         diffuseColor.rgb*=1.+relief*.63;
       }else{
         diffuseColor.rgb*=1.+relief*.42;
       }
     }
     // Diffuse light bouncing up between broad leaves in the shade.
     // A warm component offsets the blue sky seen by the smooth normals.
     vec3 sky=flower?vec3(.173,.161,.164):vec3(.258,.239,.193);
     diffuseColor.rgb*=1.-bedWeather.x*(flower?.074:wood?.164:.109);
     totalEmissiveRadiance+=diffuseColor.rgb*(wood?vec3(.063):sky)*bedSky;
   `).replace('#include <lights_lambert_pars_fragment>',`
     #include <lights_lambert_pars_fragment>
     void gardenLight(const in IncidentLight light, const in vec3 eye,
             const in vec3 n,const in vec3 v,const in vec3 cn,
             const in LambertMaterial material, inout ReflectedLight result) {
       RE_Direct_Lambert(light,eye,n,v,cn,material,result);
       float d=dot(n,light.direction);
       vec3 halfDir=normalize(v+light.direction);
       float sheen=max(0.,dot(n,halfDir));
       sheen*=sheen;sheen*=sheen;sheen*=sheen;
       float gloss=sheen*sheen*sheen;
       vec3 thin=material.diffuseColor*vec3(.11,.1,.055)*(.66-.54*d);
       vec3 wax=vec3(.024,.026,.023)*gloss*(.1+.89*max(0.,d));
       wax+=vec3(.038*bedWeather.x*gloss*gloss*max(0.,d));
       result.directDiffuse+=light.color*(thin+wax);
     }
     #undef RE_Direct
     #define RE_Direct gardenLight
   `)
   if(!k.eco)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float coverage=.33+.67*smoothstep(.213,.543,diffuseColor.a);
     #include <opaque_fragment>
     gl_FragColor.a=coverage;
   `)
 }
 const res={mat,depth,active:new Set(),forms:[]}
 // Keep exactly one registration per kit on district revisits. Dispose
 // the old district's instance buffers with their geometry on eviction.
 k.animate(time=>{if(!k.eco&&Number.isFinite(time))breeze.value=time;for(const update of res.active)update()})
 library.set(k,res)
 return res
}
function layer(ctx,plants){
 const {k,T,group,name,fine}=ctx,res=library.get(k),{mat}=res
 const bounds=new T.Box3()
 const edges=[],rot=new T.Quaternion(),axis=new T.Vector3(0,1,0)
 const matrix=new T.Matrix4(),position=new T.Vector3(),scale=new T.Vector3(),tint=new T.Color()
 const high=ctx.close??(fine?16:11)
 let px=Infinity,py=Infinity,pz=Infinity
 function refine(){
   if(!group.visible)return
   const {x,y,z}=k.eye
   if((x-px)**2+(y-py)**2+(z-pz)**2<.58)return
   px=x;py=y;pz=z
   const range=bounds.distanceToPoint(k.eye)
   for(const [core,m,list,ids] of edges){
     core.visible=range<(fine?217:152)
     if(range>high+6){m.visible=false;continue}
     let n=0,changed=false
     for(let j=0;j<list.length;j++){
       const p=list[j]
       const d2=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2
       if(d2>(high+p.phase)**2)continue
       // Keep the common part of the visible list. Many steps past a
       // long hedge do not change its nearby stems or require a transfer.
       if(ids[n]===j+1){n++;continue}
       ids[n]=j+1;changed=true
       core.getMatrixAt(j,matrix)
       core.getColorAt(j,tint)
       // Blue is nonnegative in the core. In the close layer the
       // magnitude stores a quarter-metre range and the original pigment.
       tint.b=-(Math.floor(4*(high+p.phase))+.125+.75*tint.b)
       m.setMatrixAt(n,matrix);m.setColorAt(n++,tint)
     }
     if(n<m.count)ids.fill(0,n,m.count)
     m.count=n;m.visible=!!n
     // The high-detail layer is a short, dense prefix of the full bed.
     // Do not re-upload hundreds of unused transforms as the eye moves.
     if(n&&changed)for(const attr of [m.instanceColor,m.instanceMatrix]){
       attr.clearUpdateRanges?.()
       attr.addUpdateRange?.(0,n*attr.itemSize)
       attr.needsUpdate=true
     }
   }
 }
 function batch(i){
   const list=plants[i]
   const meshes=[]
   for(let d=0;d<2;d++){
      // Clone the BufferAttribute wrappers, sharing CPU arrays. A landmark
      // can evict its geometry without disposing another site's GPU state.
      const shape=res.forms[i*2+d]??=form(ctx,i,d)
      const geometry=new T.BufferGeometry()
      for(const [key,{array,itemSize}] of Object.entries(shape.attributes)){
        geometry.setAttribute(key,new T.BufferAttribute(array,itemSize))
      }
      geometry.setIndex(new T.BufferAttribute(shape.index.array,1))
      const m=new T.InstancedMesh(geometry,mat,list.length)
      m.name=name+' • '+['Hydrangea','Mountain laurel','Foliage','Fountain grass','Oakleaf hydrangea','Annuals','Shrub roses','Lilac','Perennial drift','Wildflowers','Azalea'][i]+(d?' • near':'')
      m.castShadow=!d&&fine;m.receiveShadow=true;m.matrixAutoUpdate=false
      if(m.castShadow)m.customDepthMaterial=res.depth
      geometry.addEventListener('dispose',()=>{m.dispose();res.active.delete(refine)})
      meshes.push(m);group.add(m)
   }
   const [core,detail]=meshes,box=new T.Box3()
   let extent=0
   for(let j=0;j<list.length;j++){
     const p=list[j]
     rot.setFromAxisAngle(axis,p.yaw)
     scale.set(p.w,p.h,p.w*p.v)
     position.set(p.x,p.y,p.z);box.expandByPoint(position)
     extent=max(extent,p.h,p.w,p.w*p.v)
     core.setMatrixAt(j,matrix.compose(position,rot,scale))
     tint.setHex(p.c)
     if(p.foliage==='silver')tint.r*=-1
     if(p.foliage==='gold')tint.g*=-1
     core.setColorAt(j,tint)
   }
   bounds.union(box)
   core.boundingSphere=box.getBoundingSphere(new T.Sphere())
   core.boundingSphere.radius+=1.71*extent
   detail.boundingSphere=core.boundingSphere.clone()
   detail.setColorAt(0,tint)
   detail.instanceMatrix.setUsage(T.DynamicDrawUsage)
   detail.instanceColor.setUsage(T.DynamicDrawUsage)
   detail.count=0;detail.visible=false
   edges.push([core,detail,list,new Uint32Array(list.length)])
 }
 function finishBeds(){
   res.active.add(refine)
   refine()
 }
 // Keep cold instance uploads and placement separate. Register the live
 // refinement loop only if the complete group survives a camera jump.
 if(k.phases&&plants.some(row=>row.length>260)){
   const steps=[]
   for(let i=0;i<plants.length;i++)if(plants[i].length)steps.push(function plantVariety(){batch(i)})
   k.phases(...steps,finishBeds)
 }else{
   for(let i=0;i<plants.length;i++)if(plants[i].length)batch(i)
   finishBeds()
 }
}
const species=['hydrangea','laurel','perennial','grass','oakleaf','annual','rose','lilac','drift','meadow','azalea']
// Fail before writing a batch. A missing argument can shift a world
// coordinate or a numeric colour into the scale and swamp a whole site.
function invalid(reason,name,kind,x,y,z,w,h,c,opt){
 throw new RangeError('CityBotanical.add ['+name+'] '+kind+' '+reason+
   '. Expected kind, x, y, z, width, height, color, options. Received ('+
   [kind,x,y,z,w,h,c].map(String).join(', ')+'), aspect='+opt?.aspect+
   ', yaw='+opt?.yaw+', phase='+opt?.phase)
}
window.CityBotanical=function(k,{name='Garden',seed=81,world=false,group=k.parent,fine=!k.eco,close}={}){
 const plants=species.map(()=>[]),rnd=k.rng(seed)
 let flushed=false
 // Cached plant or facade materials can outlive their builder. Keep the
 // scene owner only until a flush hands it to the private planting job.
 k.onStageCancel?.(()=>{group=null})
 return {
   add(kind,x,y,z,w,h,c=0xfff4de,opt){
     const id=typeof kind==='number'?kind:species.indexOf(kind)
     if(flushed||!plants[id])invalid(flushed?'after flush':'unknown species',name,kind,x,y,z,w,h,c,opt)
     const depth=opt?.aspect??1
     if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||
        !Number.isFinite(c)||!Number.isFinite(opt?.yaw??0)||!Number.isFinite(opt?.phase??0))
       invalid('nonfinite position, color, yaw or phase',name,kind,x,y,z,w,h,c,opt)
     if(!Number.isFinite(w)||!Number.isFinite(h)||!Number.isFinite(depth)||
        !(w>0&&h>0&&depth>0&&w<=10&&h<=10&&w*depth<=10))
       invalid('width, height and depth must be in (0, 10] metres',name,kind,x,y,z,w,h,c,opt)
     if(!world){
       const m=k.frame().elements,X=x,Y=y
       x=m[0]*X+m[4]*Y+m[8]*z+m[12]
       y=m[1]*X+m[5]*Y+m[9]*z+m[13]
       z=m[2]*X+m[6]*Y+m[10]*z+m[14]
     }
     if(!Number.isFinite(x+y+z))invalid('nonfinite transformed position',name,kind,x,y,z,w,h,c,opt)
     plants[id].push({x,y,z,w,h,c,foliage:opt?.foliage,yaw:opt?.yaw??rnd()*tau,v:opt?.aspect??(.82+.18*rnd()),phase:opt?.phase??rnd()*5})
   },
   flush(){
     if(flushed)return
     flushed=true
     const ctx={k,T:k.T,name,group,fine,close}
     group=null
     if(!plants.some(p=>p.length))return
     if(library.has(k)&&plants.every((p,i)=>!p.length||library.get(k).forms[2*i+1]))return layer(ctx,plants)
     // A fast camera jump can interrupt the first garden. Its sheet is
     // kit-local and independent of the district, so a second garden can
     // finish the same print. Only the complete material enters library.
     function gardenAtlas(){
       if(!library.has(k)){
         const staged=k.phases&&k.isStaging?.()!==false
         const until=staged?performance.now()+.81:Infinity
         let task=printing.get(k)
         if(!task){task=foliage(ctx);printing.set(k,task)}
         while(task.work&&!task.work.next().done){
           if(staged&&performance.now()>=until){k.phases(gardenAtlas);return}
         }
         resources(ctx,task.sheet,task.side)
         printing.delete(k)
       }
       const steps=[],forms=library.get(k).forms
       for(let i=0;i<plants.length;i++)if(plants[i].length){
         for(let d=0;d<2;d++)if(!forms[i*2+d])steps.push(function stems(){
           forms[i*2+d]??=form(ctx,i,d)
         })
       }
       steps.push(function plantBeds(){layer(ctx,plants)})
       if(k.phases)k.phases(...steps)
       else for(const run of steps)run()
     }
     if(k.phases)k.phases(gardenAtlas)
     else gardenAtlas()
   }
 }
}
window.CityBotanical.prepare=prepare
// Both the Met beds and the clinging leaves at Gapstow tilt their
// normals toward the open sky. Keep their different pigment and tilt
// values on each Lambert material, leaving a single shader source.
window.CityBotanical.skyTilt=function(m,tilt,r=1,g=1,b=1){
 const light=new Float32Array([r,g,b,tilt])
 m.customProgramCacheKey=()=>'ParkSkyTilt1'
 m.onBeforeCompile=s=>{
   s.uniforms.parkLeafLight={value:light}
   s.fragmentShader='uniform vec4 parkLeafLight;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     normal=normalize(normal+(viewMatrix*vec4(0.,parkLeafLight.w,0.,0.)).xyz);
     diffuseColor.rgb*=parkLeafLight.rgb;
   `)
 }
}

// Lateral shoots extend beyond the painted mass of a low hedge. The
// receiving bank already owns a double-sided, wind-bent mesh. Append to
// its buffers and keep the bend coordinate in its usual vertical range.
// A negative horizontal coordinate marks the solid twig and folded leaf.
window.CityBotanical.shootMap=`
  vec4 bladeBase=diffuseColor;
  #include <map_fragment>
  if(vMapUv.x<0.){
    float edge=abs(vMapUv.x+1.)*2.;
    vec3 skin=mix(vec3(.109,.183,.033),vec3(.088,.136,.024),edge);
    skin+=vec3(.034,.048,.024)*(1.-smoothstep(.023,.096,edge));
    if(vMapUv.x< -1.8)skin=vec3(.112,.092,.033);
    diffuseColor=vec4(skin*bladeBase.rgb,bladeBase.a);
  }
`
window.CityBotanical.shoot=function(indices,write,x,y,z,dx,h,dz,phase,light,eco){
 const nx=cos(phase),nz=sin(phase),w=.0041+.0019*h
 const u=.312*dx-.061*nz,v=.312*dz+.061*nx
 // Taper the basal cane to a fine tip. The leaves grow from the
 // upper section, so their joints use the same linear interpolation.
 for(let j=0;j<3;j++){
   const t=j===2?1:.496*j,a=x+(j===2?dx:u*j),b=z+(j===2?dz:v*j)
   const Y=y+h*t,r=w*(1.-.665*t),c=light*(.49+t*.64)
   const i=write(a-r*nx,Y,b-r*nz,-2,t,c,-nz,.56,nx)
   write(a+r*nx,Y,b+r*nz,-2,t,c,-nz,.56,nx)
   if(j)indices.push(i-2,i-1,i,i-1,i+1,i)
 }
 const n=eco?3:4
 for(let j=0;j<n;j++){
   const f=j/(n-1),t=.496+.504*f
   const a=phase+2.398*j,C=cos(a),S=sin(a)
   const U=x+u*(1-f)+dx*f,Y=y+h*t,V=z+v*(1-f)+dz*f
   const L=(.108+.037*sin(2.81*a)+.033*h)*(1.-.199*f)
   const wide=.283+.057*sin(1.673*a)
   const incline=.083+.338*f+.219*cos(1.807*a),tilt=.112*sin(1.273*a)
   function blade(d,q,ao){
     const r=d*L,s=q*wide*L,rise=d*incline+q*tilt-.118*abs(q)
     return write(U+C*r-S*s,Y+L*rise,V+S*r+C*s,-1+.5*q,
       min(1,t+L*rise/h),ao*light*(.815+.281*f),C*.463-S*q*.51,1,S*.463+C*q*.51)
   }
   const i=blade(0,0,.727)
   blade(.44,-1,.913);blade(1,0,1.287);blade(.392,1,1.055)
   // Upward winding matches the explicit sky normals on the Lake bank.
   indices.push(i,i+2,i+1,i,i+3,i+2)
 }
}

// The Battery's shade gardens follow the gravel aprons. Bearings are
// 1/96 turns, measured in each kiosk's own frame (see batteryPavilions).
// Preserve the approach, main paths, two terraces and trunk clearance.
// These are designed sweeps, not an inventory of individual perennials.
const batteryBeds=[
 [[18.8,27.53,2.64],[66.8,72,1.64],[1.71,4.02,2.36]],
 [[6.19,20.88,4.32],[84.91,95.97,3.64],[35.69,38.78,1.61]],
 [[2.39,23.43,2.87],[24.23,42.38,2.34],[54.23,69.66,2.58],[70.15,90.19,3.01]]
]
const batteryTrunks=[
 [],
 [[240.2,2611.9],[247.2,2609.7],[232,2605.4],[242.1,2608.3]],
 [[250.7,2523.3],[248.1,2553.9],[254.7,2554.4],[262.1,2551.5],[266.7,2548.4]]
]
window.CityBotanical.battery=function(k,id,X,Z,angle,A,B){
 const seed=28521+1517*id,r=k.rng(seed),C=cos(angle),S=sin(angle)
 const name=['Battery • West Bosque','Battery • East Bosque','Battery • SeaGlass'][id]
 const garden=window.CityBotanical(k,{name,world:true,seed})
 for(const [start,end,width] of batteryBeds[id]){
   const arc=(end-start)*tau/96*((A+B)*.5+.41*width)
   const columns=Math.ceil(arc/.763),rows=Math.ceil((width-.37)/.682)
   for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
     const phase=(i+.5+(r()-.5)*.74+.215*(j%2-.5))/columns
     const u=start+(end-start)*phase,a=u*tau/96
     const bank=.699+.211*sin(phase*PI)+.18*sin(1.47*u)+.083*cos(4.91*u)
     const d=.754+j*.697+.28*(r()-.5),height=r(),hue=r(),retain=r()
     if(d>width*bank||k.eco&&retain<.407)continue
     const x=(A+d)*sin(a),z=(B+d)*cos(a)
     const U=X+x*C+z*S,V=Z+z*C-x*S
     if(batteryTrunks[id].some(([x,z])=>(U-x)**2+(V-z)**2<.82))continue
     const g=sin(u*.865+.46*j)+.713*cos(u*.21+j*.86)+.49*hue
     const grass=id!==2&&g<-.53
     const dock=id!==2&&g>1.044
     const color=grass?0xdcb579:dock?0xffbc27:id===2?
       (g>.137?0xad387f:0x823697):(g>.236?0x725aac:0x883875)
     const h=(grass?.74:dock?1.36:id===2?.62:.87)*(.767+.344*height+.124*j)
     const w=(grass?1:.822)*(.985+.18*hue)*(k.eco?1.127:1)
     garden.add(grass?'grass':'drift',U,k.height(U,V)-.179,V,w,h,color,
       {yaw:a+tau*height,phase:5*retain,aspect:.81+.184*hue})
   }
 }
 garden.flush()
}

// Hanging planting on the 34th Street shopping corridor. The Partnership
// uses its own lightpoles. Where those are missing, use a clear inland
// quadrant of a corner post. No new posts, sidewalk obstacles or lights.
// https://34thstreet.org/the-neighborhood/streetscape
const basketForms=new WeakMap()
function annuals(T,fine){
 let variants=basketForms.get(T)
 if(!variants)basketForms.set(T,variants=[])
 if(variants[+fine])return variants[+fine]
 // Opaque, indexed faces for the curbside batch. Their size and viewing
 // distance don't warrant a separate foliage shader or texture upload.
 const groups=Array.from({length:6},()=>({p:[],i:[]}))
 let seed=3496
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function leaf(a,radius,height,reach,drop,width,shade,curl=0){
   const {p,i}=groups[shade],n=p.length/3,s=sin(a),c=cos(a)
   const bank=(r()-.5)*width
   const point=(u,v,w=0)=>p.push(s*u+c*w,v,c*u-s*w)
   point(radius,height)
   if(curl){
     point(radius+reach*.39+.012,height-drop*.237+bank,width+curl)
     point(radius+reach*.89+.019,height-drop*.593+bank*.43,width*.804+curl)
     point(radius+reach,height-drop)
     point(radius+reach*.52,height-drop*.358-bank,-width+curl)
     i.push(n,n+3,n+2,n,n+2,n+1,n,n+4,n+3)
     return
   }
   point(radius+reach*.54,height-drop*.31+bank,width)
   point(radius+reach,height-drop)
   point(radius+reach*.43,height-drop*.28-bank,-width)
   i.push(n,n+2,n+1,n,n+3,n+2)
 }
 // Mound with pendant lime vines, short upper shoots and outward-facing
 // five-lobed trumpets. Each floret leans according to its radial position.
 for(let j=0;j<(fine?10:6);j++){
   const a=j*2.4+.31*r(),l=.125+r()*.082
   const count=fine?2+(j%3):2
   let radius=.221,height=.096
   for(let t=0;t<count;t++){
     const drop=.104+.044*r(),reach=t?.018:.117
     const curl=fine?((t+j)%2?-.029:.029):0
     leaf(a,radius,height,reach,drop,.036+.021*r(),j%4===1||t%3===2?1:2,curl)
     height-=drop;radius+=reach
   }
   leaf(a+.16,.102,.067,.156,-l,.059,j%3?1:2)
   leaf(a-.21,.121,.078,.188,.063,.067,0)
 }
 for(let j=0;j<(fine?24:12);j++){
   const {p,i}=groups[3+(j%5===2?2:j%3===1?1:0)]
   const a=j*2.39996,s=sin(a),c=cos(a)
   const pendant=j%3===0
   const h=pendant?-.128+.175*r():.078+.221*r(),d=pendant?.348:.309-h*h*1.57
   const u=pendant?-.37+1.69*h:Math.min(.96,.068+2.83*h),v=sqrt(1-u*u)
   const radius=.046+.024*r(),rot=r()*tau,n=p.length/3,k=fine?10:6
   if(pendant)leaf(a,.272,.063,d-.272,.063-h,.033,j%2)
   else leaf(a,d*.59,h*.49,d*.41,-h*.51,.027,j%2)
   p.push(s*d,h,c*d)
   for(let t=0;t<k;t++){
     const q=rot+t*tau/k,l=radius*(t%2?.776:1)
     const x=l*cos(q),y=l*sin(q),z=d+radius*.47*v-y*u
     p.push(s*z+c*x,h+radius*.47*u+y*v,c*z-s*x)
     i.push(n,n+t+1,n+(t+1)%k+1)
   }
 }
 const result=groups.map(({p,i},j)=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2))
   g.setIndex(i);g.computeVertexNormals()
   if(j<3)g.setIndex(i.concat(i.slice().reverse()))
   return g
 })
 variants[+fine]=result
 return result
}
function corridor(x,z){
 const d=z+.062*x+3199
 return x>=-1510&&x<=-31&&abs(d)<16||
        x>=-1235&&x<=-331&&abs(abs(d)-80)<20||
        x>=-954&&x<=-525&&abs(d-160)<20
}
function inward(x,z,rot,m,lamp,{records,arm,bracket,measure}){
 if(!corridor(x,z)||!lamp&&(m[9]==='midblock'||m[9]?.drive))return
 // Prefer the lamp on a shared corner. Avoid repeated pairs at short
 // intervals and long, identical runs of baskets on adjacent blocks.
 if(!lamp&&records.some(([u,v,kind])=>kind==='lamp'&&(u-x)**2+(v-z)**2<3.3**2))return
 if(!lamp&&abs(z+.062*x+3199)>16&&cos(x*.989-z*1.26)<-.54)return
 const heads=[]
 let prev
 if(!lamp)for(const face of m[0]){
   if(arm?.dir===face)continue
   prev=bracket(x,z,face,m[3],m[4],rot,prev)
   heads.push([face,prev[2]])
 }
 const b=lamp?rot+PI:Math.atan2(sin(m[3])+sin(m[4]),cos(m[3])+cos(m[4]))
 next:for(const turn of [0,.32,-.32,.597,-.597]){
   const a=b+turn,X=x+.886*sin(a),Z=z+.886*cos(a)
   if(cos(a-rot)>-.34)continue
   // Reserve the entire sight line in front of each lens, and the
   // hinge and its support if the pole carries an overhead indication.
   for(const [dir,u] of heads){
     const side=.886*sin(a-dir),fore=.886*cos(a-dir)
     const edge=max(0,abs(side-u)-.192),behind=max(0,-.123-fore)
     if(edge*edge+behind*behind<.443**2)continue next
     if(side*u>0&&abs(fore)<.239)continue next
   }
   if(arm&&sin(a-arm.dir)*arm.span+cos(a-arm.dir)*arm.fore>4.86)continue
   for(const [u,v,kind] of records){
     if(u===x&&v===z||abs(u-X)>1.5||abs(v-Z)>1.5)continue
     if((kind==='lamp'||kind==='signal'||kind==='shelter'||kind==='subway')&&
        (u-X)**2+(v-Z)**2<1.38**2)continue next
   }
   if(measure&&measure(X,Z)===-.145)continue
   return a
 }
}
function hanging(x,z,rot,m,lamp,seed,ctx){
 const a=inward(x,z,rot,m,lamp,ctx)
 if(a===undefined)return
 const {T,local,cyl,item,rod,geom,fine}=ctx
 const iron=0x404942,edge=0x646958
 const colors=[0x3e6728,0x679832,0xa3be43,
   [0xe63555,0xd82d62,0xd43449][seed%3],seed%2?0xf68476:0xef6fa3,0xffedd7]
 local(0,lamp?4.449:4.182,0,a-rot,()=>{
   // Two pole bands carry a bent cast arm and a bowl with a rolled lip.
   for(const h of [-.488,-.258])item(geom.o8,0,h,0,.119,.077,.119,iron)
   rod(0,-.488,.094,0,-.452,.274,.032,iron)
   rod(0,-.452,.274,0,-.258,.507,.032,iron)
   rod(0,-.258,.094,0,-.258,.902,.036,iron)
   cyl(0,-.241,.886,.121,.068,iron,8)
   item(geom.globe,0,-.018,.886,.294,.227,.294,iron)
   cyl(0,-.019,.886,.308,.038,edge,12)
   if(fine){
     item(geom.o10,0,-.073,.886,.293,.017,.293,edge)
     item(geom.o10,0,-.184,.886,.211,.016,.211,edge)
   }
   item(geom.cap,0,0,.886,.297,.137,.297,0x315324)
   item(geom.cap,0,.031,.886,.24,.229,.24,0x527b2b)
   local(0,0,.886,seed*.731,()=>{
     const parts=annuals(T,fine)
     for(let j=0;j<parts.length;j++)item(parts[j],0,0,0,1,1,1,colors[j])
   })
 })
}
window.CityBotanical.hanging={corridor,inward,place:hanging}
})()

})()

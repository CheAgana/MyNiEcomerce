// city/conditions.js
;;(()=>{
'use strict'
// One city clock drives lights, street activity, rain, acoustics and trees.
// Local solar time in hours. By default the afternoon is held still.
;(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const times=Object.freeze({dawn:5.58,morning:7.25,noon:12,day:14.5,golden:18.50,sunset:19.08,blue:19.65,night:21.5,midnight:0})
 const climate=Object.freeze({
   clear:    {cloud:0,rain:0,haze:0,wet:0,wind:1},
   cloudy:   {cloud:.66,rain:0,haze:.13,wet:0,wind:1.24},
   overcast: {cloud:1,rain:0,haze:.22,wet:0,wind:.87},
   rain:     {cloud:.93,rain:.81,haze:.35,wet:1,wind:1.37},
   drizzle:  {cloud:.74,rain:.29,haze:.23,wet:.77,wind:.9},
   after:    {cloud:.14,rain:0,haze:.07,wet:.86,wind:.68},
   mist:     {cloud:.47,rain:0,haze:.97,wet:.24,wind:.24}
 })
 const seasons=Object.freeze({spring:0,summer:0,early:.45,autumn:1})
 function solarTime(input){
   if(input===null||input===undefined)return null
   if(typeof input==='number')return Number.isFinite(input)?clamp(input,0,24)%24:null
   const s=String(input).toLowerCase()
   if(Object.hasOwn(times,s))return times[s]
   const hm=s.match(/^(\d{1,2}):([0-5]\d)$/)
   if(hm&&+hm[1]<24)return +hm[1]+hm[2]/60
   if(/^\d{1,2}(\.\d+)?$/.test(s)&&+s<=24)return +s%24
   return null
 }
 function stamp(hour){
   const m=Math.round(hour*60)%1440
   return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 }
 const fields=[...Object.keys(climate.clear),'autumn','spring']
 window.CityConditions=function CityConditions(k,q=new URLSearchParams()){
   const hourly=solarTime(q.get('time'))??14.5
   let weather=Object.hasOwn(climate,q.get('weather'))?q.get('weather'):'clear'
   let season=Object.hasOwn(seasons,q.get('season'))?q.get('season'):'summer'
   const air=k.atmosphere={hour:hourly,...climate[weather],autumn:seasons[season],spring:+(season==='spring')}
   k.autumn={value:air.autumn};k.spring={value:air.spring};k.wind={value:air.wind}
   let rate=0,from={...air},duration=0,elapsed=0
   const to={...air}
   function cycle(minutes=0){
     // A minute value is the length of one full day, not the clock hour.
     rate=Number.isFinite(+minutes)&&+minutes>0?24/(60*clamp(+minutes,1,1440)):0
   }
   cycle(q.get('cycle'))
   function sync(){
     k.autumn.value=air.autumn;k.spring.value=air.spring;k.wind.value=air.wind
   }
   function update(dt){
     if(!(dt>=0)||!Number.isFinite(dt))return
     if(rate)air.hour=(air.hour+dt*rate)%24
     if(duration){
       elapsed+=dt
       const t=clamp(elapsed/duration,0,1),w=t*t*(3-2*t)
       for(const f of fields)air[f]=from[f]+w*(to[f]-from[f])
       if(t>=1){duration=0;for(const f of fields)air[f]=to[f]}
     }
     sync()
   }
   function set(input={},seconds=0){
     const hour=solarTime(input.time??input.hour)
     if(hour!==null)air.hour=hour
     if(input.cycle!==undefined)cycle(input.cycle)
     const change=Object.hasOwn(climate,input.weather)
     const leaves=Object.hasOwn(seasons,input.season)
     if(change){weather=input.weather;Object.assign(to,climate[weather])}
     if(leaves){season=input.season;to.autumn=seasons[season];to.spring=+(season==='spring')}
     const custom=fields.some(f=>Number.isFinite(input[f]))
     if(custom)for(const f of fields)if(Number.isFinite(input[f]))to[f]=clamp(input[f],0,f==='wind'?3:1)
     if(change||leaves||custom){
       from={...air};elapsed=0;duration=Number.isFinite(seconds)?clamp(seconds,0,120):0
       if(!duration)for(const f of fields)air[f]=to[f]
     }
     sync()
     if(hour!==null||change||leaves||custom)k.lens?.smooth?.reset?.()
   }
   function params(out=new URLSearchParams()){
     if(Math.abs(air.hour-14.5)>.0001)out.set('time',stamp(air.hour))
     else out.delete('time')
     if(weather==='clear')out.delete('weather')
     else out.set('weather',weather)
     if(season==='summer')out.delete('season')
     else out.set('season',season)
     if(rate)out.set('cycle',String(Math.round(24/(60*rate))))
     else out.delete('cycle')
     return out
   }
   return {air,climate,times,seasons,set,stamp,params,cycle,update,
      get weather(){return weather},get season(){return season},get cycling(){return !!rate},
      get clock(){return stamp(air.hour)},get changing(){return duration!==0}}
 }
})()

})()
;
// city/night.js
;;(()=>{
'use strict'
// Apartment, office and street lighting. The architecture's own glazing
// masks admit the light. Opaque stone, sashes and blind walls stay solid.
;(()=>{
const clockGLSL=`
#ifndef CITY_LIGHT_CLOCK
#define CITY_LIGHT_CLOCK
uniform vec4 nxCycle; // light switch, lost daylight, homes, offices
uniform vec4 nxRetail; // late trading, street lights, rain, lens compensation
#endif
`
const scheduleGLSL=clockGLSL+`
#ifndef CITY_INTERIOR
#define CITY_INTERIOR

// One address per lot, followed by a floor, a tenant and finally the
// individual fixture. Keep coordinates small and quantized before hashing.
vec3 nxChoice(vec3 p){
  p=fract(mod(p,1024.)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.xxy+p.yxx)*p.zyx);
}
vec3 nxOutside(vec3 c){
  // Some panes carry a painted or analytic opposite elevation. Preserve
  // its angular response and silhouettes, without leaking a daytime sky.
  return mix(c,min(c,vec3(.006,.011,.019)+c*vec3(.041,.052,.075)),nxCycle.y);
}
// Fraction of one projected pixel covered by a repeated window opening.
// Each axis integrates the actual glazing width, even for a whole floor
// narrower than one pixel.
vec2 nxOpening(vec2 cell,vec2 span,vec2 footprint){
  vec2 pixel=max(footprint,vec2(.002));
  vec2 a=cell-.5+.5*(span-pixel),b=a+pixel;
  return clamp(((floor(b)-floor(a))*span+min(fract(b),span)-min(fract(a),span))/pixel,.0,1.);
}
vec3 nxTenancy(vec2 cell,float address,float office,vec2 footprint){
  if(nxCycle.x<=.0)return vec3(0.);
  vec2 id=floor(cell);
  float seed=mod(floor(address+.5),1024.);
  vec3 lot=nxChoice(vec3(seed,47.,82.));
  vec3 level=nxChoice(vec3(seed,id.y,13.));
  float span=mix(1.+floor(2.83*lot.r),2.+floor(lot.r*9.1),office);
  vec3 tenant=nxChoice(vec3(floor((id.x+floor(level.z*span))/span),id.y,seed+14.));
  vec3 fixture=nxChoice(vec3(id,seed+199.));

  // Consecutive illuminated offices tend to share colour temperature
  // and closing time. A home can have a dark room next to a lit one.
  float hours=mix(nxCycle.z,nxCycle.w,office)+(.5-lot.g)*mix(.295,.423,office);
  float occupants=hours+(.5-level.x)*mix(.244,.39+.685*lot.r,office);
  float cutoff=tenant.x+(fixture.z-.5)*mix(.59,.231,office);
  float open=smoothstep(-.037,.031,occupants-cutoff);
  float light=open*(.353+.673*tenant.y+.244*fixture.y);

  // Across the water a pixel can cover several windows. Preserve the
  // wider rhythms of office banks and double floors at this scale.
  // Fade each variation to the mean over its projected boundary, so
  // distant façades hold still while panning or changing altitude.
  float across=smoothstep(.56,2.58,footprint.x);
  float along=smoothstep(.38,1.27,footprint.y);
  float merge=max(across,along);
  float temp=mix(tenant.z,level.z,.19+.53*office);
  float shade=level.y*.48+tenant.z*.34+fixture.x*.18;
  if(merge>.0){
    vec2 size=vec2(mix(4.,5.,office),2.)+floor(lot.xy*vec2(5.7,1.96));
    vec2 group=(cell+floor(11.*lot.zy))/size;
    vec2 fw=max(footprint/size,vec2(.001));
    vec2 edge=.5-abs(fract(group)-.5);
    vec2 keep=smoothstep(vec2(.0),.52*fw,edge)*(1.-smoothstep(vec2(.61),vec2(1.68),fw));
    vec3 bank=nxChoice(vec3(floor(group),seed+463.));
    vec3 floors=nxChoice(vec3(floor(group.y),seed+75.,188.));
    float degree=keep.x*keep.y;
    float variation=(bank.r-.5)*1.934*degree+(floors.y-.5)*1.311*keep.y*along;
    float expected=.79*clamp(mix(occupants,hours,along),.0,1.)*max(.034,1.+variation);
    light=mix(light,expected,merge);
    temp=mix(temp,.46+(bank.z-.5)*degree*.63,merge);
    shade=mix(shade,.5+(bank.g-.5)*degree*.59,merge);
  }
  // An entire tower often shares its choice of lamp, low-E coating,
  // and shade control system. Keep that cast all the way to the horizon,
  // with warmer desks and the occasional blue TV behind the glass.
  vec3 home=mix(vec3(1.,.328,.103),vec3(1.,.834,.599),temp);
  home=mix(home,vec3(.398,.647,1.),smoothstep(.859,.947,temp));
  home*=mix(vec3(1.05,.894,.697),vec3(.881,1.,1.24),lot.z);
  vec3 work=mix(vec3(1.,.487,.229),vec3(1.,.836,.681),smoothstep(.055,.42,lot.z));
  work=mix(work,vec3(.475,.747,1.),smoothstep(.415,.826,lot.z));
  work=mix(work,vec3(.562,.916,.783),smoothstep(.842,.991,lot.z));
  work=mix(work,mix(vec3(1.,.537,.216),vec3(.478,.815,1.),temp),.233);
  float screen=smoothstep(.581,.804,shade+(.5-lot.g)*.397);
  vec3 tone=mix(home,work,office);
  tone*=mix(vec3(1.),vec3(.498,.424,.347),screen*mix(.55,1.,office));
  light*=.818+.435*fract(lot.x*4.71);
  float switchOn=smoothstep(.014+mix(tenant.z,lot.z,merge)*.17,.776+lot.b*.21,nxCycle.x);
  return tone*light*switchOn*mix(.76,.611,office);
}
vec3 nxInterior(vec3 room,vec2 st,vec2 cell,float address,float office,
                vec2 footprint,float fresnel){
  if(nxCycle.x<=0.&&nxCycle.y<=0.)return room;
  vec3 fixture=nxTenancy(cell,address,office,footprint);
  vec3 dim=nxOutside(room)*.85;
  vec3 interior=mix(room,dim,nxCycle.y);
  if(max(fixture.r,fixture.b)<=.0)return interior;
  vec2 q=st-.5;
  float vignette=.91+q.y*.24-.39*dot(q,q);
  float tone=dot(room,vec3(.255,.666,.079));
  // An existing parallax painting also functions as a transmission
  // and occlusion mask for its curtains, shades, plants and furniture.
  vec3 textureLight=(room*.72+tone*.28)/(.064+.51*tone);
  float fade=smoothstep(.092,.83,max(footprint.x,footprint.y));
  vec3 bounce=mix(textureLight+.061,vec3(.822),fade);
  return interior+fixture*bounce*vignette*(1.-.487*fresnel);
}
vec3 nxDisplay(vec3 room,float seed,float cool){
  if(nxCycle.x<=.0)return room;
  float closing=nxChoice(vec3(floor(seed+.5),31.,7.)).x;
  float open=smoothstep(-.047,.061,nxRetail.x-closing);
  vec3 bulb=mix(vec3(1.33,1.053,.761),vec3(.931,1.17,1.28),cool);
  float hot=max(room.r,max(room.g,room.b));
  vec3 lit=room*bulb*(1.03+.44*smoothstep(.19,.936,hot));
  return mix(room,lit*(.204+.842*open),nxCycle.x);
}
#endif // CITY_INTERIOR
`
const recessGLSL=`
// Hand-modelled windows without a painted room. Intersect a shallow
// interior box in pane space. Looking up from the street reveals its
// ceiling, not a view-independent picture of the opposite wall.
vec3 nxRecess(vec3 pane,vec3 N,vec3 V,float office,float fres,vec2 pixel){
  if(pane.z<.5||nxCycle.x<=0.)return vec3(0.);
  vec3 lamp=nxTenancy(pane.xy,pane.z,office,pixel);
  if(max(lamp.x,lamp.b)<=0.)return vec3(0.);
  float footprint=max(pixel.x,pixel.y);
  float detail=1.-smoothstep(.052,.29,footprint);
  float gain=.547;
  if(detail>0.){
    vec2 st=fract(pane.xy);
    // The suite number is constant across all four corners. Quantize
    // again after interpolation before hashing the blinds and fixtures.
    vec3 options=nxChoice(vec3(floor(pane.xy),floor(pane.z+.5)+77.));
    vec3 D=vec3(-dot(V,vec3(N.z,0.,-N.x)),-V.y,abs(dot(N,V)));
    vec2 farWall=mix(vec2(-.413,-.238),vec2(1.413,1.124),step(vec2(0.),D.xy));
    vec3 t=abs(vec3(farWall-st,1.45))/max(abs(D),vec3(.0001));
    float depth=min(t.x,min(t.y,t.z));
    vec3 at=vec3(st,0.)+depth*D;
    float roof=step(t.y,min(t.x,t.z))*step(.0,D.y);
    float ceiling=.851+.34*at.z;
    float aa=.007+footprint*1.31;
    vec2 ceilingTile=abs(fract(at.xz*vec2(.97,1.57)+options.xz)-.5);
    float fixture=smoothstep(.243-aa,.243+aa,.5-ceilingTile.x)*
                  smoothstep(.426-aa,.426+aa,.5-ceilingTile.y);
    ceiling+=fixture*(1.05+office*1.47);
    float wall=.366+.31*at.y+.139*options.y;
    float cupboard=smoothstep(.244-aa,.254+aa,.5-abs(fract(at.x*1.8+options.x)-.5));
    wall*=1.-cupboard*step(at.y,options.z*.77)*.61;
    float room=mix(wall,ceiling,roof);
    float blind=smoothstep(.905-aa,.925+aa,st.y+max(.0,options.y-.436)*1.43);
    float slats=cos(st.y*94.)*(1.-smoothstep(.006,.034,pixel.y));
    float glow=mix(room,.297+options.x*.129+.062*slats,blind);
    vec2 edge=min(st,1.-st);
    gain=mix(gain,glow*(.65+.35*smoothstep(.0,.111,min(edge.x,edge.y))),detail);
  }
  return lamp*gain*(1.-.537*fres);
}
`

// A 384 m moving square. The first 96 rows hold four light indices per
// ground cell. Each remaining pair of texels is an emitter in world space.
// One sampler serves the lens, lighter ground shader and weather effects.
const cells=96,step=4,rows=32,maximum=cells*rows/2-1
const glsl=clockGLSL+`
#ifndef CITY_NIGHT
#define CITY_NIGHT
uniform highp sampler2D nxSources;
uniform vec2 nxOrigin;
vec4 nxCell(vec3 p){
  vec2 relative=(p.xz-nxOrigin)*.25;
  if(nxRetail.y<=.0||any(lessThan(relative,vec2(0.)))||
     any(greaterThanEqual(relative,vec2(96.))))return vec4(0.);
  return texelFetch(nxSources,ivec2(relative),0);
}
void nxRead(int id,out vec4 site,out vec4 tint){
  ivec2 at=ivec2((id%48)*2,96+id/48);
  site=texelFetch(nxSources,at,0);
  tint=texelFetch(nxSources,at+ivec2(1,0),0);
  // As stores close, let the aggregate spill fall with the display lights.
  // Theatres, signals, billboards and public lamps keep their own hours.
  if(tint.w==1.)tint.rgb*=.402+.618*nxRetail.x;
}
float nxFade(vec2 p){
  vec2 e=abs(p-nxOrigin-vec2(192.));
  return (1.-smoothstep(145.,186.,max(e.x,e.y)))*nxRetail.y;
}
float nxPanelMask(vec3 L,float kind){
  // A screen lights only its front hemisphere. The fourth tint channel
  // stores its azimuth, preserving the two-texel emitter record.
  if(kind> -3.)return 1.;
  float angle=kind+8.;
  return smoothstep(-.037,.477,-dot(L.xz,vec2(sin(angle),cos(angle))));
}
vec3 nxDiffuse(vec4 ids,vec3 p,vec3 normal){
  vec3 light=vec3(0.);
  for(int i=0;i<4;i++){
    int id=int(ids[i]);
    if(id==0)break;
    vec4 site,tint;nxRead(id,site,tint);
    vec3 q=site.xyz-p;
    float d2=dot(q,q);
    float cut=max(0.,1.-d2/(site.w*site.w));
    vec3 L=q*inversesqrt(max(.04,d2));
    bool street=tint.w>2.5;
    float reach=street?smoothstep(-.035,.519,L.y):nxPanelMask(L,tint.w);
    float energy=reach*cut*cut/(d2+(street?7.4:2.41));
    #ifdef CITY_CONTACT
      // First angular moment of the incoming light at torso height.
      // Only lamps above the body can cast it onto the ground. Summing
      // directions before normalising makes opposing lights cancel.
      float key=dot(tint.rgb,vec3(.257,.628,.115))*energy;
      light+=L*(key*smoothstep(.064,.583,L.y));
    #else
      float face=.132+.868*max(0.,dot(normal,L));
      light+=tint.rgb*(face*energy);
    #endif
  }
  return light;
}
vec3 nightAir(vec3 p){
  return nxDiffuse(nxCell(p),p,vec3(0.,.79,0.))*nxFade(p.xz);
}
vec3 nxGloss(vec4 ids,vec3 p,vec3 reflectedRay,float roughness){
  vec3 response=vec3(0.);
  vec2 across=vec2(reflectedRay.z,-reflectedRay.x);
  across*=inversesqrt(max(dot(across,across),.0001));
  float spread=max(.024,roughness);
  for(int i=0;i<4;i++){
    int id=int(ids[i]);
    if(id==0)break;
    vec4 site,tint;nxRead(id,site,tint);
    vec3 q=site.xyz-p;
    float d2=dot(q,q);
    float cut=max(.0,1.-d2/(site.w*site.w));
    vec3 L=q*inversesqrt(max(.04,d2));
    float horizontal=dot(L.xz,across);
    float angle=max(.0,1.-dot(L,reflectedRay));
    float width=spread+(tint.w>2.5?.028:.074);
    float lobe=width*width/(width*width+.479*angle+horizontal*horizontal*5.12);
    float fall=cut*cut/(d2*.19+(tint.w>2.5?4.7:1.48));
    response+=tint.rgb*(lobe*lobe*fall*smoothstep(.0,.43,L.y)*nxPanelMask(L,tint.w));
  }
  return response;
}
// Two dense frontages can choose different lights either side of a
// grid edge. Interpolate the incident radiance there. Interpolating
// positions instead would drag a specular streak across the road.
vec3 nxFootprint(vec3 p,vec3 direction,float roughness){
  float fade=nxFade(p.xz);
  if(fade<=.0)return vec3(0.);
  vec2 cell=(p.xz-nxOrigin)*.25;
  ivec2 ij=ivec2(cell);
  vec2 offset=fract(cell)-.5;
  vec2 blend=smoothstep(vec2(.216),vec2(.784),abs(offset));
  ivec2 delta=ivec2(sign(offset));
  vec4 center=vec4(0.);
  vec3 primary=vec3(0.),light=vec3(0.);
  for(int j=0;j<4;j++){
    ivec2 corner=ivec2(j&1,j>>1);
    vec2 w=mix(1.-blend,blend,vec2(corner));
    float weight=w.x*w.y;
    if(weight==.0)continue;
    vec4 ids=texelFetch(nxSources,ij+delta*corner,0);
    if(ids.x==.0)continue;
    if(j>0&&all(equal(center,ids))){
      light+=primary*weight;
      continue;
    }
    vec3 tap=roughness<.0?nxDiffuse(ids,p,direction):nxGloss(ids,p,direction,roughness);
    if(j==0){center=ids;primary=tap;}
    light+=tap*weight;
  }
  return light*fade;
}
vec3 nxIncident(vec3 p,vec3 normal){
  return nxFootprint(p,normal,-1.);
}
vec3 nightReflection(vec3 p,vec3 reflectedRay,float roughness){
  return nxFootprint(p,reflectedRay,roughness);
}
#endif
`

function halos(k){
 const T=k.T,g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 g.setIndex([0,1,2,0,2,3])
 const sources=new T.InstancedBufferAttribute(new Float32Array(maximum*4),4)
 const colors=new T.InstancedBufferAttribute(new Float32Array(maximum*3),3)
 g.setAttribute('nxLamp',sources);g.setAttribute('nxTint',colors)
 const mat=new T.ShaderMaterial({
   name:'Streetlamp diffusion',transparent:true,depthWrite:false,
   blending:T.CustomBlending,blendEquation:T.AddEquation,
   blendSrc:T.OneFactor,blendDst:T.OneFactor,
   // The lens stores a surface code in alpha. A halo cannot alter it.
   blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
   uniforms:{nxGlow:{value:new T.Vector3()}},
   vertexShader:`
    #include <common>
    #include <logdepthbuf_pars_vertex>
    attribute vec4 nxLamp;
    attribute vec3 nxTint;
    varying vec2 disc;
    varying vec4 light;
    void main(){
      vec4 view=viewMatrix*vec4(nxLamp.xyz,1.);
      float size=abs(nxLamp.w);
      bool beacon=nxLamp.w>=5.,strand=nxLamp.w<=-5.;
      bool street=nxLamp.w>0.&&!beacon;
      float height=cameraPosition.y-nxLamp.y;
      float fade=street?1.-smoothstep(-.45,1.1,height):1.;
      fade*=smoothstep(.12,1.1,-view.z)*(1.-smoothstep(128.,190.,-view.z));
      light=vec4(nxTint*fade,street?1.:0.);
      if(beacon){
        size=max(1.04,-view.z*.0087/projectionMatrix[1][1]);
        float fade=smoothstep(.8,2.4,-view.z)*(1.-smoothstep(1320.,5800.,-view.z));
        light=vec4(nxTint*fade,2.+fract(nxLamp.x*.061+nxLamp.z*.013));
      }
       if(strand){
         size=max(.314,-view.z*.00618/projectionMatrix[1][1]);
        float tail=1.-smoothstep(675.,3170.,-view.z);
        light=vec4(nxTint*tail*smoothstep(.17,.81,-view.z),-1.);
         // Beyond the moving near field, keep the bridge's promenade
         // lanterns distinct from the cooler suspension lamps above.
         if(nxLamp.w< -5.25){
           size=max(.376,-view.z*.00541/projectionMatrix[1][1]);
           light=vec4(nxTint*tail*smoothstep(123.,184.,-view.z),-1.);
         }
         if(nxLamp.w<=-6.){
           size=max(5.06,-view.z*.0143/projectionMatrix[1][1]);
           light=vec4(nxTint*(1.-smoothstep(1450.,5900.,-view.z))*smoothstep(1.2,4.5,-view.z),-2.);
         }
      }
      disc=position.xy;
      // Remain just ahead of the diffuser and behind solid foreground
      // objects. Use projected area, independent of resolution or FOV.
      view.xyz-=normalize(view.xyz)*min(beacon?.724:.187,max(0.,-view.z*.048));
      view.xy+=position.xy*size;
      gl_Position=projectionMatrix*view;
      #include <logdepthbuf_vertex>
    }
   `,
   fragmentShader:`
    #include <common>
    #include <logdepthbuf_pars_fragment>
    uniform vec3 nxGlow;
    varying vec2 disc;
    varying vec4 light;
    void main(){
      #include <logdepthbuf_fragment>
      float r2=dot(disc,disc);
      float edge=max(0.,1.-r2);
      float halo=(.079+.132*nxGlow.y)*edge*edge/(1.+47.*r2);
      float spread=.247/(1.+353.*r2);
      vec2 bulb=disc*vec2(1.,mix(1.,2.32,light.w));
      float core=exp2(-467.*dot(bulb,bulb));
      float streak=.114*exp2(-abs(disc.y)*167.-abs(disc.x)*11.);
      vec3 C=light.rgb*(halo+spread+2.61*core+streak)*nxGlow.x*edge;
      if(light.w>1.5){
        float pulse=smoothstep(.11,.931,cos(nxGlow.z*3.55+light.w*6.283));
        C=light.rgb*(.368+.632*pulse)*exp2(-8.61*r2)*nxGlow.x*edge;
      }
       if(light.w<-.5)C=light.rgb*(1.51*exp2(-24.1*r2)+.408*exp2(-8.43*r2)+.031*edge)*nxGlow.x*edge;
       if(light.w<-1.5)C=light.rgb*(exp2(-28.*r2)+(.121+.148*nxGlow.y)*edge)*nxGlow.x*edge;
      gl_FragColor=vec4(C,0.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
   `
 })
 const mesh=new T.Mesh(g,mat)
 mesh.name='Streetlight lenses'
 mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
 mesh.renderOrder=6;mesh.visible=false;g.instanceCount=0
 k.scene.add(mesh)
 return {mesh,g,sources,colors,glow:mat.uniforms.nxGlow.value}
}

const kinds={
 // kind, influence radius, incident power, signed halo half-width
 lamp:[3,22.4,36.,3.23],globe:[2,16.2,13.6,-2.53],lantern:[2,8.2,3.37,-1.47],
 beacon:[4,0,0,5.],strand:[4,0,0,-5.],deck:[4,0,0,-5.5],torch:[4,0,0,-6.],panel:[-8,30.4,38.2,0],
 signal:[-8,11.18,2.64,0],festoon:[2,13.7,12.1,-1.47],
 bridge:[2,17.9,13.64,-2.55,4.37],bridgeWash:[2,18.77,13.62,0,4.037],
 highway:[3,22.4,35.1,3.23,8.37],path:[3,17.77,14.45,2.426,3.606],
 canopy:[3,13.29,17.34,0,3.428],
 flood:[2,13.6,9.19,0,3.436],wash:[2,11.2,6.4,0],store:[1,8.7,3.63,0],sign:[0,6.7,1.89,0]
}

window.CityNight=function(k){
  // Standalone material previews can run without WebGL2. The light field
  // and the full city renderer both rely on texelFetch and integer indices.
 if(k.renderer?.capabilities?.isWebGL2===false)return
 const T=k.T
 const data=new Float32Array(cells*(cells+rows)*4)
 const rank=new Float32Array(cells*cells*4)
 const tex=new T.DataTexture(data,cells,cells+rows,T.RGBAFormat,T.FloatType)
 tex.name='Street light field'
 tex.needsUpdate=true
 const cycle=new T.Vector4(),retail=new T.Vector4()
 const shared={nxCycle:{value:cycle},nxRetail:{value:retail}}
 const origin=new T.Vector2()
 const uniforms={...shared,nxSources:{value:tex},nxOrigin:{value:origin}}
 const cache=new WeakMap(),active=new Set(),color=new T.Color(),pos=new T.Vector3()
 const signals=[0,0],diodes=[0xff3522,0xffb833,0x2effb3].map(hex=>new T.Color(hex))
 const stats={fields:0,lights:0,halos:0,occupied:0,overflow:0}
 let dirty=true,atX=Infinity,atZ=Infinity,last=-Infinity,glow=null,hasLens=false

 function clock(s){
   if(s.uniforms.nxCycle===shared.nxCycle&&s.fragmentShader.includes('#define CITY_LIGHT_CLOCK'))return
   Object.assign(s.uniforms,shared)
   s.fragmentShader=clockGLSL+s.fragmentShader
 }
 function emission(s){
   if(s.uniforms.nxCycle===shared.nxCycle&&s.fragmentShader.includes('#define CITY_INTERIOR'))return
   Object.assign(s.uniforms,shared)
   s.fragmentShader=scheduleGLSL+s.fragmentShader
 }
 function bind(s,stage='fragment'){
   const field=stage==='vertex'?'vertexShader':'fragmentShader'
   Object.assign(s.uniforms,uniforms)
   if(!s[field].includes('#define CITY_NIGHT'))s[field]=glsl+s[field]
 }
 function lens(s){
   bind(s)
   const marker='vec3 raw=c;'
   hasLens=s.fragmentShader.includes(marker)
   if(!hasLens)return
   s.fragmentShader=s.fragmentShader.replace(marker,`
     // Directly lit people retain a negative motion flag in the HDR
     // target. Skip the second field lookup for fully covered pixels.
     if(nxRetail.y>.0&&z<228.&&wet<2.&&abs(wet+5.5)>.001){
       vec3 nxP=(cameraModel*vec4(p,1.)).xyz;
       vec3 nxFace=mat3(cameraModel)*n;
       vec3 nxLight=nxIncident(nxP,nxFace)*(1.-smoothstep(192.,228.,z));
       // Estimate the surface response from the linear diffuse image.
       // Dense arrays over the sidewalk can easily overexpose an entrance.
       // Roll off the incident power on uprights, preserving pigment colour.
       float nxY=dot(c,vec3(.2126,.7152,.0722));
       vec3 nxAlbedo=min(vec3(.74),sqrt(max(c,vec3(0.)))*vec3(2.93,2.51,2.18));
       float nxWall=1.-smoothstep(.265,.819,abs(nxFace.y));
       float nxPeak=max(nxLight.r,max(nxLight.g,nxLight.b));
       float nxGain=1./(1.+max(0.,nxPeak-.194)*(.147+.536*nxWall));
       nxAlbedo*=mix(vec3(1.),min(vec3(1.),.29+1.08*nxAlbedo),
                     .68*nxWall*smoothstep(.12,.54,nxPeak));
       // Only backlit prints carry this exact half-float. Leave headroom
       // on either side for normal opaque surfaces and wet paving tags.
       // MSAA can resolve a wet/dry boundary into the same narrow range.
       // Require a tagged neighbour on both axes. At this brightness the
       // next half-float is .00097656 away, outside the narrow tolerance.
       float nxReflect=1.;
       if(wet<.113&&wet> -5.499&&abs(wet+5.)>.003){
         // At an MSAA silhouette blend the unlit background's share
         // back in. Requiring a neighbouring body sample excludes leaf
         // coverage, glass and the separate vehicle motion flags.
         vec4 nxAround=vec4(textureLod(source,st+w,0.).a,textureLod(source,st-w,0.).a,
                            textureLod(source,st+h,0.).a,textureLod(source,st-h,0.).a);
         if(any(lessThan(abs(nxAround+5.5),vec4(.001)))){
           float background=clamp((wet+5.5)/6.5,.0,1.);
           nxReflect=background*background;
         }
       }else if(abs(wet-1.03125)<.0107){
         float nxAcross=max(textureLod(source,st+w,0.).a,textureLod(source,st-w,0.).a);
         float nxAbove=max(textureLod(source,st+h,0.).a,textureLod(source,st-h,0.).a);
         if(max(abs(nxAcross-1.03125),abs(nxAbove-1.03125))<.0008)
           nxReflect=smoothstep(.0012,.0107,abs(wet-1.03125));
       }
       c+=nxLight*nxAlbedo*(1.-smoothstep(.071,.65,nxY))*(nxGain*nxRetail.w*nxReflect);
     }
     vec3 raw=c;`)
 }
 function ground(s,kind){
   if(hasLens)return
   bind(s)
    // Limit the extra samples on solid architectural details to the block.
    const close=kind==='trim'
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      if(nxRetail.y>.0${close?'&&dot(vViewPosition,vViewPosition)<9216.':''}){
        vec3 nxP=cameraPosition-vViewPosition*mat3(viewMatrix);
        vec3 nxFill=nxIncident(nxP,normal*mat3(viewMatrix));
        ${close?`
        nxFill*=(1.-smoothstep(51.,96.,length(vViewPosition)))*nxRetail.w/
            (1.+.512*max(nxFill.r,max(nxFill.g,nxFill.b)));
        `:''}
        outgoingLight+=diffuseColor.rgb*nxFill;
     }
     #include <opaque_fragment>`)
 }
 // Body pigments and smooth joint normals are available in the pedestrian
 // pass. Use them for local lighting instead of estimating the cloth's
 // reflectance from the scene colour. No new textures or pose attributes.
 function pedestrian(material,shadow){
   const amount=material.userData.environmentLight={value:1}
   const dress=material.onBeforeCompile,contact=shadow.onBeforeCompile
   material.onBeforeCompile=(s,r)=>{
     dress(s,r)
     bind(s)
     s.uniforms.nxPeople=amount
     const vars='uniform float nxPeople;\nvarying vec2 nxClear;\n'
     s.vertexShader=vars+s.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       // Track the support plane as the foot rolls across a step or ramp.
       vec3 away=transformed-cameraPosition;
       float closeUp=1.-smoothstep(35.,256.,dot(away,away));
       nxClear=vec2(1.);
       if(nxPeople>.0&&vInterior>=.0&&closeUp>.001){
         vec4 person=rowAt(63);
         vec3 grade=rowAt(69).xyz;
         vec3 localPoint=transformed-vec3(person.x,grade.x,person.z);
         nxClear.x=localPoint.y-dot(localPoint.xz,grade.yz);
         if(nxClear.x<1.02){
           // The opposite shin interrupts the sky in the gap between
           // moving trouser legs. All three coordinates use the same pose.
           bool left=position.x<.0;
           vec3 ankle=rowAt(left?66:65).xyz;
           vec3 knee=rowAt(left?68:67).xyz;
           float shin=fabricContact(localPoint,ankle,knee,.072,.295);
           float low=1.-smoothstep(.36,.974,nxClear.x);
           nxClear.y=1.-low*shin*.277;
         }
         nxClear=mix(vec2(1.),nxClear,closeUp);
       }
     `)
     s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
       #include <opaque_fragment>
       #ifdef CITY_BODY_HDR
         // Keep the motion mask active. A distinct half float between
         // -5 for moving geometry and -5.75 for a rigid chase target
         // also leaves a quarter-covered sample reactive in the rain.
         if(nxPeople>.0&&vInterior>=.0&&nxRetail.y>.0)gl_FragColor.a=-5.5;
       #endif
     `)
     if(hasLens)s.fragmentShader='#define CITY_BODY_HDR\n'+s.fragmentShader
   }
   shadow.onBeforeCompile=(s,r)=>{
     contact(s,r)
     bind(s,'vertex')
     clock(s)
     s.uniforms.nxPeople=amount
     s.vertexShader='#define CITY_CONTACT\nuniform float nxPeople;\n'+s.vertexShader
     s.fragmentShader=(hasLens?'#define CITY_BODY_HDR\n':'')+'uniform float nxPeople;\n'+s.fragmentShader
   }
   // Leave the destination's wetness code alone when the moving shadow
   // overlaps a puddle. RGB retains ordinary source-over blending.
   shadow.blending=T.CustomBlending
   shadow.blendSrc=T.SrcAlphaFactor;shadow.blendDst=T.OneMinusSrcAlphaFactor
   shadow.blendSrcAlpha=T.ZeroFactor;shadow.blendDstAlpha=T.OneFactor
 }
 // CityFinish leaves the shared vertex-colour material alone in Eco.
 // Keep its single program and avoid decorating every district material.
 if(k.eco&&k.pigments){
   const trim=k.pigments,original=trim.onBeforeCompile
   trim.onBeforeCompile=function(s,r){original.call(this,s,r);ground(s,'trim')}
 }
 // A backlit poster is already illuminated. Mark only its opaque surface,
 // keeping the existing artwork, colour pipeline, geometry and draw order.
 const prints=new WeakSet()
 function poster(mat,cover){
   if(!hasLens||!mat||mat.transparent||prints.has(mat))return
   prints.add(mat)
   // Glass and translucent printed halos use normal RGB blending, but
   // keep the source tag on the backing instead of diluting it with opacity.
   if(cover?.transparent&&cover.blending===T.NormalBlending&&!cover.premultipliedAlpha){
     cover.blending=T.CustomBlending
     cover.blendSrc=T.SrcAlphaFactor
     cover.blendDst=T.OneMinusSrcAlphaFactor
     cover.blendSrcAlpha=T.ZeroFactor
     cover.blendDstAlpha=T.OneFactor
   }
   const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey()
   mat.customProgramCacheKey=()=>key+'/poster'
   mat.onBeforeCompile=function(s,r){
     compile.call(this,s,r)
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
       '#include <opaque_fragment>\ngl_FragColor.a=1.03125;')
   }
   mat.needsUpdate=true
 }

 // New hints follow the kit's current metric frame. Fixtures collected
 // before an incremental landmark finishes become active only when the
 // group joins the scene. An eviction releases its entire list at once.
 function fixture(parent,x,y,z,hex=0xffc680,power=1,kind='sign',facing=0){
   if(!parent||!Number.isFinite(x+y+z+power)||power<=.0)return
   let page=cache.get(parent)
   if(!page){
     page={parent,sites:[],shown:false}
     cache.set(parent,page)
     parent.addEventListener('removed',()=>{active.delete(page);dirty=true})
     parent.addEventListener('added',()=>{active.add(page);dirty=true})
     if(parent.parent||parent===k.scene)active.add(page)
   }
   color.set(hex).multiplyScalar(power)
   const source={x,y,z,r:color.r,g:color.g,b:color.b,shape:kinds[kind]||kinds.sign,facing}
   page.sites.push(source)
   dirty=true
   return source
 }
 // A sheared column loses power even when the driver stops alongside it.
 // The next field build drops both its point contribution and its halo.
 function extinguish(source){
   if(!source||source.off)return
   source.off=true
   dirty=true;last=-Infinity
 }
 function light(x,y,z,hex=0xffc680,power=1,kind='sign'){
   // An overhead string represents several lanterns per metre. A point
   // at street level belongs to a single door or subway stair instead.
   if(kind==='lantern'&&y>3.55)kind='festoon'
   // shop() encodes the bay span as .228 per metre in its point power.
   if(kind==='store')k.daylight?.displays?.register(x,y-.49,z,1/.228,2.35,hex,.048*Math.min(1.48,power))
   pos.set(x,y,z)
   if(k.frame)pos.applyMatrix4(k.frame())
   fixture(k.parent,pos.x,pos.y,pos.z,hex,power,kind)
 }
 // A continuous field of downlights under an awning. Each sample
 // represents part of the luminous ceiling. The visible bulbs remain
 // in the original mesh, so these use the downward lobe without glare.
 function canopy(x,y,z,width,depth,hex=0xffddac,power=1){
   if(!(width>.36&&depth>.36))return
   const nx=Math.min(16,Math.ceil(width/3.828)),nz=Math.min(4,Math.ceil(depth/4.173))
   const dx=width/nx,dz=depth/nz,energy=power*Math.min(1.295,.109*dx*dz)
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      light(x+dx*(i+.5-nx*.5),y,z+dz*(j+.5-nz*.5),hex,energy,'canopy')
   }
 }
 // Split a run of illuminated shop windows into short bays so a narrow
 // doorway and a whole block of glass deliver comparable street brightness.
 function shop(x,y,z,width,hex=0xffdaa5,power=1){
   if(!(width>.48))return
   const n=Math.min(12,Math.ceil(width/5.61)),dx=width/n
   const energy=power*Math.min(1.16,.228*dx)
   for(let i=0;i<n;i++)light(x+dx*(i+.5-n*.5),y,z,hex,energy,'store')
 }
 function signal(parent,frame,x,y,z,axis){
   pos.set(x,y,z).applyMatrix4(frame)
   const e=frame.elements
   const site=fixture(parent,pos.x,pos.y,pos.z,0xffffff,1,'signal',Math.atan2(e[8],e[10]))
   if(site)site.axis=axis
 }
 function panel(x,y,z,w,h,hex){
   if(!(w>.36&&h>.47&&w*h>2.))return
   k.daylight?.displays?.register(x,y,z,w,h,hex,.24,true)
   const frame=k.frame(),e=frame.elements,angle=Math.atan2(e[8],e[10])
   const lo=y-h*.5
   pos.set(x,lo,z).applyMatrix4(frame)
   if(pos.y-(k.height?.(pos.x,pos.z)||0)>19)return
   const count=Math.min(10,Math.ceil(w/7.5)),spread=w/count
   const energy=Math.min(1.43,.038*spread*Math.min(8.,h))
   for(let i=0;i<count;i++){
     pos.set(x+spread*(i+.5-count*.5),lo+Math.min(h*.39,3.44),z+.318).applyMatrix4(frame)
     fixture(k.parent,pos.x,pos.y,pos.z,hex,energy,'panel',angle)
   }
 }
 function visible(page){
   let parent=page.parent
   while(parent!==k.scene){
     if(!parent?.visible)return false
     parent=parent.parent
   }
   return true
 }
 function refreshPages(){
   for(const page of active){
     const shown=visible(page)
     if(shown!==page.shown){page.shown=shown;dirty=true}
   }
 }
 function rebuild(x,z){
   dirty=false
   atX=Math.round(x/12)*12;atZ=Math.round(z/12)*12
   origin.set(atX-step*cells/2,atZ-step*cells/2)
   rank.fill(0);data.fill(0,0,rank.length)
   let n=0,lit=0,overflow=0,occupied=0
   if(!glow)glow=halos(k)
   for(const page of active){
     if(!page.shown)continue
     // Some district roots carry a terrain translation outside the kit's
     // local frame. Apply it exactly once, when preparing this field.
     page.parent.updateWorldMatrix(true,false)
     const transform=page.parent.matrixWorld
     for(const source of page.sites){
       if(source.off)continue
       const {shape}=source
       const head=source.axis===undefined?-1:signals[source.axis]
       const {r,g,b}=head<0?source:diodes[head]
       pos.copy(source)
       if(head>=0)pos.y+=(1-head)*.327
       const {x,y,z}=pos.applyMatrix4(transform)
       const X=x-origin.x,Z=z-origin.y,R=shape[1]
       if(R&&(X< -R||Z< -R||X>step*cells+R||Z>step*cells+R))continue
        // Distant light sprites do not need a grid record. Skip whole
        // cable spans beyond their fading range with a wide FOV margin.
        if(!R&&shape[3]<=-5&&shape[3]>-6&&(x-atX)**2+(z-atZ)**2>4650*4650)continue
       if(n>=maximum||lit>=maximum){overflow++;continue}
       if(shape[3]!==0){
         glow.sources.setXYZW(lit,x,y,z,shape[3])
         glow.colors.setXYZ(lit++,r,g,b)
       }
       if(!R)continue
       const id=++n,base=rank.length+id*8
       data[base]=x;data[base+1]=y;data[base+2]=z;data[base+3]=R
       data[base+4]=r*shape[2];data[base+5]=g*shape[2];data[base+6]=b*shape[2];data[base+7]=shape[0]+source.facing
       const loX=Math.max(0,Math.floor((X-R)/step)),hiX=Math.min(cells-1,Math.floor((X+R)/step))
       const loZ=Math.max(0,Math.floor((Z-R)/step)),hiZ=Math.min(cells-1,Math.floor((Z+R)/step))
       const power=shape[2]*Math.max(r,g,b)
       const above=shape[4]??Math.max(1.4,y-(k.height?.(x,z)||0))
       const height=Math.min(R*R,above*above)+(shape[0]===3?7.4:2.41)
       for(let j=loZ;j<=hiZ;j++)for(let i=loX;i<=hiX;i++){
         const dx=(i+.5)*step-X,dz=(j+.5)*step-Z,d2=dx*dx+dz*dz
         const value=power*Math.max(.018,1-d2/(R*R))/(d2+height)
         const p=(j*cells+i)*4
         if(value<=rank[p+3])continue
         if(data[p]===0)occupied++
         let t=p+3
         while(t>p&&value>rank[t-1]){data[t]=data[t-1];rank[t]=rank[t-1];t--}
         data[t]=id;rank[t]=value
       }
     }
   }
   // Reordered lists of the same four lights give identical radiance.
   // Canonical order allows those cells to share the first shader tap.
   if(n>1)for(let i=0;i<rank.length;i+=4){
     if(!data[i+1])continue
     for(let j=i+1;j<i+4&&data[j];j++){
       const id=data[j]
       let at=j
       while(at>i&&data[at-1]>id){data[at]=data[at-1];at--}
       data[at]=id
     }
   }
   glow.g.instanceCount=lit
   if(lit)glow.sources.needsUpdate=glow.colors.needsUpdate=true
   tex.needsUpdate=true
   Object.assign(stats,{fields:stats.fields+1,lights:n,halos:lit,occupied,overflow})
 }
 function update(time=0){
   const smooth=T.MathUtils.smoothstep,sky=k.daylight,air=k.atmosphere
   const h=((air?.hour??14.5)+24)%24,rain=air?.rain||0
   const night=sky?.night??0,dim=Math.max(night*.76,1-(sky?.day??1))
   const hour=h<12?h+24:h
   const homes=.476-.346*smooth(hour,21.49,26.4)+.172*smooth(hour,28.3,30.85)
   const offices=.431-.238*smooth(hour,18.8,24.9)+.212*smooth(hour,29.6,32.2)
   const shops=.968-.648*smooth(hour,21.61,25.42)+.476*smooth(hour,29.4,31.7)
   const lamps=smooth(night,.093,.83)
   cycle.set(night,dim,homes,offices)
   retail.set(shops,lamps,rain,.69+.31*dim)
   if(lamps<=0.||!k.eye){
     if(glow)glow.mesh.visible=false
     dirty=true
     return
   }
   const {x,z}=k.eye
   // The traffic controller already publishes the active red, amber
   // or green lens per axis. Refresh the field only at a phase change.
   const states=k.shared?.signalHeads?.signals?.value
   if(states&&(signals[0]!==states[0].x||signals[1]!==states[1].x)){
     signals[0]=states[0].x;signals[1]=states[1].x
     dirty=true;last=-Infinity
   }
   const moved=Math.max(Math.abs(atX-x),Math.abs(atZ-z))
   if(time-last>.13||time<last||moved>12||!glow){
     refreshPages()
     if(dirty||moved>12)rebuild(x,z)
     last=time
   }
   glow.mesh.visible=glow.g.instanceCount>0
   glow.glow.set(lamps,rain,time)
 }

 // The kit batches each built-in plane or box face as a pair of
 // triangles. Measure those faces before rebasing, so an occupancy
 // boundary cannot run through the middle of a hand-placed window.
 // Leave horizontal glass, narrow reveals and custom geometry alone.
 function panes(g,tiles){
   const P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array
   const out=new Uint16Array(P.length)
   for(let j=0;j+5<I.length;){
     const a=I[j],b=I[j+1],c=I[j+2],d=I[j+3],e=I[j+4],f=I[j+5]
     const first=Math.min(a,b,c,d,e,f),last=Math.max(a,b,c,d,e,f)
     if(last-first!==3||j+6<I.length&&I[j+6]<=last){j+=3;continue}
     j+=6
     const start=first*3,end=last*3
     const nx=N[start],nz=N[start+2]
     if(Math.abs(N[start+1])>.125||nx*N[end]+nz*N[end+2]<.978)continue
     let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
     for(let v=start;v<=end;v+=3){
       const x=P[v]*nz-P[v+2]*nx,y=P[v+1]
       x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
     }
     const w=x1-x0,h=y1-y0
     if(w<.22||h<.31)continue
     const plane=P[start]*nx+P[start+2]*nz
     const site=1+((Math.round(plane*1.3)+Math.round(37*nx+89*nz))&1023)
     const left=Math.round(x0*.511)&511,floor=Math.round(y0*.351)&511
     // A continuous loft sheet can span several bays behind the
     // masonry. Its lower-left UV carries the authored grid counts.
     const uv=g.attributes.uv?.array,slot=first*2
     const grid=uv&&uv[slot]<0&&uv[slot+1]<0
     let across=grid?-uv[slot]:Math.max(1,Math.round(w/3.27))
     let up=grid?-uv[slot+1]:Math.max(1,Math.round(h/3.72))
     // A casement card can cover a single room, a row of several
     // grouped sashes, or a full tower elevation at a known UV scale.
     if(tiles==='sash')across=up=1
     else if(uv&&Array.isArray(tiles)){
       const u=uv[slot],v=uv[slot+1]
       const du=Math.max(Math.abs(u-uv[slot+2]),Math.abs(u-uv[slot+4]),Math.abs(u-uv[slot+6]))
       const dv=Math.max(Math.abs(v-uv[slot+3]),Math.abs(v-uv[slot+5]),Math.abs(v-uv[slot+7]))
       across=Math.max(1,Math.round(du*tiles[0]))
       up=Math.max(1,Math.round(dv*tiles[1]))
     }
     for(let v=start;v<=end;v+=3){
       out[v]=Math.round((left+(P[v]*nz-P[v+2]*nx-x0)*(across/w))*64)
       out[v+1]=Math.round((floor+(P[v+1]-y0)*(up/h))*64)
       out[v+2]=site
     }
   }
   g.setAttribute('nxSuite',new T.BufferAttribute(out,3))
 }
 // Surveyed panels already encode storey and bay coordinates in their
 // original UVs. Share the room shader without adding another attribute.
 function rooms(s){
   emission(s)
   if(s.fragmentShader.includes('vec3 nxRecess('))return
   s.fragmentShader=s.fragmentShader.replace('#endif // CITY_INTERIOR','#endif // CITY_INTERIOR\n'+recessGLSL)
 }
 function suites(s){
   if(s.vertexShader.includes('attribute vec3 nxSuite;'))return
   rooms(s)
   const code='varying vec3 nxPane;\n'
   s.vertexShader='attribute vec3 nxSuite;\n'+code+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      nxPane=nxSuite*vec3(.015625,.015625,1.);
   `)
   s.fragmentShader=code+s.fragmentShader
 }
 const tagged=new WeakSet()
 // Atlas cells in 64 px design units. A crossbar entry gives the widths
 // of a vertical and horizontal sash and its offset below centre. The kit writes
 // unwrapped bay and floor counts to UV before material.map.repeat.
 // A point on the plane dotted with its normal is constant across the
 // entire elevation. Include its painted finish for adjoining row houses.
 function atlas(mat,w,h,top,office,bars){
   if(!mat?.isMaterial||tagged.has(mat))return mat
   tagged.add(mat)
   const original=mat.onBeforeCompile,base=mat.customProgramCacheKey()
   const shape=new T.Vector4(w/64,h/64,(top+h*.5)/64-.5,office)
   const bar=bars&&new T.Vector3(...bars).multiplyScalar(1/64)
   mat.customProgramCacheKey=()=>base+'/district panes'+(bar?'/sash':'')
   mat.onBeforeCompile=function(s,r){
     original.call(this,s,r);emission(s)
     s.uniforms.nxTile={value:shape}
     if(bar)s.uniforms.nxBar={value:bar}
     const vars='varying vec3 nxBays;\n'
     s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float nxAddress=dot(position.xz,normal.xz)*1.83;
       #ifdef USE_COLOR
         nxAddress+=dot(color.rgb,vec3(59.,171.,27.));
       #endif
       nxBays=vec3(uv,floor(nxAddress+.5));
     `)
     s.fragmentShader='uniform vec4 nxTile;\n'+(bar?'uniform vec3 nxBar;\n':'')+vars+s.fragmentShader.replace('#include <opaque_fragment>',`
       if(nxCycle.x>0.){
         vec2 cell=nxBays.xy+vec2(.0,nxTile.z);
         vec2 pixel=fwidth(cell);
         vec2 opening=nxOpening(cell,nxTile.xy,pixel);
         ${bar?'opening=max(vec2(0.),opening-nxOpening(cell+vec2(.0,nxBar.z),nxBar.xy,pixel));':''}
         vec3 lit=nxTenancy(cell,nxBays.z,nxTile.w,pixel);
         float shade=smoothstep(.097,.473,diffuseColor.r);
         outgoingLight+=lit*opening.x*opening.y*(.833-.301*shade);
       }
       #include <opaque_fragment>
     `)
   }
   mat.needsUpdate=true
   return mat
 }
 // Architectural washing is evaluated on the actual stone or steel,
 // with a shared time switch across street and skyline levels of detail.
 function wash(mat,key,body,setup){
   if(!mat?.isMaterial||tagged.has(mat))return mat
   tagged.add(mat)
   const original=mat.onBeforeCompile,base=mat.customProgramCacheKey()
   const site=k.frame?k.frame().clone().invert():new T.Matrix4()
   mat.customProgramCacheKey=()=>base+'/wash/'+key
   mat.onBeforeCompile=function(s,r){
     original.call(this,s,r);clock(s)
     setup?.(s)
     s.uniforms.nxLocal={value:site}
     const vars='varying vec3 nxStone,nxNormal;\n'
     s.vertexShader='uniform mat4 nxLocal;\n'+vars+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       nxStone=(nxLocal*vec4(position,1.)).xyz;
       nxNormal=mat3(nxLocal)*normal;
     `)
     s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
        if(nxCycle.x>.0){
          vec3 nxLamp=vec3(0.);
          ${body}
          outgoingLight+=nxLamp*nxCycle.x;
        }
        #include <opaque_fragment>
     `)
   }
   mat.needsUpdate=true
   return mat
 }
 function tint(mat,kind='sign',gain=1){
   if(!mat||tagged.has(mat))return mat
   tagged.add(mat)
   const original=mat.onBeforeCompile,key=mat.customProgramCacheKey()
   const basic=!!mat.isMeshBasicMaterial
   if(kind==='home'||kind==='office')mat.userData.nightPanes=true
   mat.customProgramCacheKey=()=>key+'/night/'+kind
   mat.onBeforeCompile=function(s,r){
     original.call(this,s,r)
     s.uniforms.nxGain={value:gain}
     let effect
     if(kind==='home'||kind==='office'){
       suites(s)
       const code='varying vec3 nxSite,nxFacing;\n'
       s.vertexShader=code+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         nxSite=(modelMatrix*vec4(position,1.)).xyz;
         nxFacing=mat3(modelMatrix)*normal;
       `)
       s.fragmentShader=code+s.fragmentShader
       effect=`
         vec3 nxLit=nxRecess(nxPane,normalize(nxFacing),normalize(cameraPosition-nxSite),
                  ${kind==='home'?'0.':'1.'},.0,fwidth(nxPane.xy));
         outgoingLight+=nxLit*nxGain;`
     }else{
       clock(s)
       const bulb=kind==='lantern',store=kind==='store'
       effect=`
         float nxHigh=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
         float nxEnergy=${bulb?'1.31+1.32*smoothstep(.038,.811,nxHigh)':store?'.72+.429*smoothstep(.21,.842,nxHigh)':'.354+1.167*smoothstep(.114,.729,nxHigh)'};
         vec3 nxEmission=diffuseColor.rgb*nxEnergy*nxGain;
         outgoingLight=mix(outgoingLight,nxEmission+outgoingLight*${basic?'.0':'.23'},nxCycle.x);`
     }
     s.fragmentShader='uniform float nxGain;\n'+s.fragmentShader.replace('#include <opaque_fragment>',effect+'\n#include <opaque_fragment>')
   }
   mat.needsUpdate=true
   return mat
 }
 return {uniforms,glsl,clock,emission,bind,lens,ground,pedestrian,light,fixture,extinguish,panel,canopy,shop,poster,signal,panes,suites,rooms,tint,wash,atlas,stats,update}
}
})()

})()
;
// city/weather.js
;;(()=>{
'use strict'
// Rain in the same metre coordinates as the terrain, moving vehicles and
// camera. A wet ground fragment tags the linear framebuffer. Its reflection
// can then use the current street, including passing traffic and signs.
;(()=>{
const {abs,min,max,sin,cos}=Math
const unit=x=>x>1?1:x>0?x:0

// The normal and authored stone / asphalt variation are already present
// in the source material. Share a single tag interval across all paving
// programs. Other HDR alpha bands belong to traffic (<0) and lakes (>2).
const paving={
 ground:`float wxKind=floor(cpType+.5);
   float wxBase=(wxKind==22.||wxKind==24.||wxKind==25.)?.64:wxKind==7.?.33:wxKind==0.?.90:
      (wxKind==1.||wxKind==23.?.43:
      (wxKind==5.?.76:
      (wxKind==11.||wxKind==12.||wxKind==13.?.55:
      (wxKind==2.||wxKind==15.||wxKind==17.||wxKind==18.?.29:0.))));
   wxBase*=clamp(1.09-.45*length(cpNormal),.72,1.03);`,
 paint:'float wxBase=.75;',
 road:'float wxBase=.91;',
 setts:`float wxBase=.79+.16*(1.-arm.b)+.087*joint+
                          .09*(1.-smoothstep(.08,.91,curb));`,
 stone:'float wxBase=.73;',
 walk:'float wxBase=.46;',
 landing:'float wxBase=clamp(.53+.12*gangwayGrain,.18,.68),wxExposed=gangwayOpen;',
 // The waterfront shares one material across the promenades, lamps,
 // boats and planting beds. Follow joints in the boards and slabs.
 pier:`float wxBase=.0,wxExposed=1.;
   if(useType>.5&&useType<2.5){
     wxBase=useType<1.5?clamp(.49+.251*joint+.092*grain.x,.13,.63):
                          clamp(.567+.171*joint+.064*pore.y,.31,.69);
     if(hrpPlace>2.5&&abs(hrp.y-7.04)<4.13&&tide<7.09)
       wxExposed=1.-smoothstep(-.17,1.24,min(hrp.x+2.57,54.27-hrp.x));
   }`,
 // A common program handles the lift span, approaches and both
 // concrete paths. Their existing metric map sets the distinction.
 lift:`float wxBase=bbSize.y>.5?.469+.126*wetted:
                 (bbSize.x<2.?.637+.087*envelope:.838+.046*track+.091*soil);`,
 bridge:`float wxBase=mix(.91,.59,smoothstep(.13,.29,vColor.r));`,
 promenade:'float wxBase=bridgePoint.y<.001?.66:.0;',
 terrace:`vec3 wxTile=cameraPosition-vViewPosition*mat3(viewMatrix);
   float wxBase=wxTile.y>200.&&wxLid(wxTile)==.0?
      .61*(1.-smoothstep(19.,26.,length(vViewPosition))):.0;`,
 // SUMMIT's custom exhibit material uses local space. Its upper floor,
 // lower mirrored galleries and ceilings all share the same program.
 summit:`vec3 wxDelta=(airFrame*vec4(cameraPosition,1.)).xyz-vec3(.0,319.4,.0)-airXYZ;
   vec3 vViewPosition=mat3(viewMatrix)*(wxDelta*mat3(airFrame));
   vec3 normal=mat3(viewMatrix)*(airN*mat3(airFrame));
   float wxBase=.0;
   if(abs(airXYZ.y-13.32)<.046&&airID>6.5&&airID<8.5&&wxLid(cameraPosition-wxDelta*mat3(airFrame))==.0)
     wxBase=.55*(1.-smoothstep(19.,26.,length(vViewPosition)));`,
 highline:`float wxBase=.0,wxExposed=1.;
   if(hlPos.y>.2&&hlWater<=.0){
     if(hlId==1.)wxBase=.55;
     else if(hlId==11.||hlId==12.)wxBase=.17;
     if(wxBase>.0&&hlPos.z>1217.){
       // Wind drives spray beyond each edge of the roof. The first
       // course of pavers dries gradually as the path enters cover.
       float wxMarket=min(9.025-abs(hlPos.x-204.975),31.-abs(hlPos.z-1251.2));
       float wxArcade=min(13.9-abs(hlPos.x-233.03),14.42-abs(hlPos.z-1409.7));
       float wxOverhang=(hlPos.x-250.)/33.4;
       float wxHotel=min(16.7-abs(hlPos.x-266.7),
         min(hlPos.z-1486.15-8.95*wxOverhang,1500.51+8.82*wxOverhang-hlPos.z));
       wxExposed=1.-smoothstep(-.14,1.42,max(wxMarket,max(wxArcade,wxHotel)));
     }
   }`,
 gravel:'float wxBase=.19;',
 iron:'float wxBase=.79;'
}
// The direct renderer has no colour or depth buffer to march. Retain
// the position, orientation and mean light of a few large LED faces.
// Intersect a wet ray with their actual rectangles, blurring the sample
// footprint more along the vertical than across a sign. No extra pass.
const panelLimit=10
const panelGLSL=`
uniform int wxBoards;
uniform vec4 wxBoard[${panelLimit*3}];
vec3 wxScreens(vec3 p,vec3 ray,float pool){
  vec3 glow=vec3(.0);
  for(int j=0;j<${panelLimit};j++){
    if(j>=wxBoards)break;
    vec4 center=wxBoard[j*3],face=wxBoard[j*3+1];
    float cosine=-dot(face.xy,ray.xz);
    vec3 delta=p-center.xyz;
    float front=dot(face.xy,delta.xz);
    if(cosine<.057||front<=.0)continue;
    float t=front/cosine;
    if(t>155.)continue;
    vec3 hit=delta+t*ray;
    vec2 q=vec2(dot(hit.xz,vec2(face.y,-face.x)),hit.y);
    vec2 margin=vec2(.25,.47)+t*vec2(.044,.119)*(1.-.642*pool);
    vec2 edge=1.-smoothstep(-margin,margin,abs(q)-face.zw);
    float coverage=edge.x*edge.y*smoothstep(.054,.38,cosine);
    coverage*=center.w*(1.-smoothstep(89.,155.,t));
    glow=max(glow,wxBoard[j*3+2].rgb*coverage);
  }
  return glow;
}
`
function billboards(k){
 const {T,eye}=k,groups=new WeakMap(),active=new Set(),candidates=[]
 const pos=new T.Vector3(),axis=new T.Vector3(),forward=new T.Vector3()
 const last=new T.Vector3(Infinity,Infinity,Infinity),heading=new T.Vector3()
 const data=new Float32Array(panelLimit*12),size={value:0}
 const uniforms={wxBoard:{value:data},wxBoards:size}
 let changed=true,disposed=false
 function register(x,y,z,w,h,hex){
   if(!(w>.61&&h>1.17&&w*h>6.2))return
   const root=k.parent,frame=k.frame()
   let row=groups.get(root)
   if(!row){
     row={root,panels:[],shown:false}
     groups.set(root,row)
     row.add=()=>{if(!disposed){active.add(row);changed=true}}
     row.remove=()=>{active.delete(row);changed=true}
     root.addEventListener('added',row.add)
     root.addEventListener('removed',row.remove)
     if(root.parent||root===k.scene)row.add()
   }
   const center=new T.Vector3(x,y,z).applyMatrix4(frame)
   const normal=new T.Vector3(0,0,1).transformDirection(frame)
   row.panels.push({center,normal,tint:new T.Color(hex),w,h,x:0,y:0,z:0,s:0,c:0,score:0})
   changed=true
 }
 function update(){
   if(!active.size){size.value=0;return}
   for(const row of active){
     let p=row.root
     while(p&&p!==k.scene&&p.visible)p=p.parent
     const visible=p===k.scene
     if(visible!==row.shown){row.shown=visible;changed=true}
   }
   forward.set(0,0,-1)
   if(k.camera)forward.applyQuaternion(k.camera.quaternion)
   if(!changed&&eye.distanceToSquared(last)<.81&&forward.dot(heading)>.9981)return
   changed=false;last.copy(eye);heading.copy(forward)
   candidates.length=0
   for(const row of active){
     if(!row.shown)continue
     row.root.updateWorldMatrix(true,false)
     const frame=row.root.matrixWorld
     for(const q of row.panels){
       pos.copy(q.center).applyMatrix4(frame)
       const x=pos.x-eye.x,z=pos.z-eye.z,dy=pos.y-eye.y
       const d2=x*x+z*z
       if(d2>158*158||dy< -q.h*.5)continue
       axis.copy(q.normal).transformDirection(frame)
       const face=-axis.x*x-axis.z*z,along=forward.x*x+forward.z*z
       if(face<.57||along< -q.w*.5)continue
       const d=Math.sqrt(d2)
       q.score=q.w*min(q.h,22)*min(1,face/(.63*d))*(.27+.73*unit(along/d))/(31+d2+dy*dy)
       q.x=pos.x;q.y=pos.y;q.z=pos.z;q.s=axis.x;q.c=axis.z
       candidates.push(q)
     }
   }
   // Fade marginal faces as they leave the selection. A moving viewer
   // may see more than ten signs, especially at the north end of Duffy.
   candidates.sort((a,b)=>b.score-a.score)
   size.value=min(panelLimit,candidates.length)
   const cutoff=candidates[panelLimit]?.score||0
   for(let j=0;j<size.value;j++){
     const q=candidates[j],i=j*12
     data[i]=q.x;data[i+1]=q.y;data[i+2]=q.z
     data[i+3]=cutoff?unit((q.score/cutoff-1)*4.2):1
     data[i+4]=q.s;data[i+5]=q.c;data[i+6]=q.w*.5;data[i+7]=q.h*.5
     q.tint.toArray(data,i+8)
   }
 }
 function dispose(){
   disposed=true
   for(const row of active){
     row.root.removeEventListener('added',row.add)
     row.root.removeEventListener('removed',row.remove)
   }
   active.clear();candidates.length=0;size.value=0
 }
 return {register,update,uniforms,dispose}
}
// Preserve shader chunks so architectural lighting can still be applied
// afterwards. Reuse the assembled source for other tiles of the same type.
function coat(s,kind,u,hdr,cached,panels){
 if(!paving[kind]||s.uniforms.wxState)return
 const out='#include <opaque_fragment>',source=s.fragmentShader
 if(!source.includes(out))return
 s.uniforms.wxState=u.wxState
 if(!hdr)s.uniforms.wxSky=u.wxSky
 const elevated=kind==='terrace'||kind==='summit'
 if(elevated)Object.assign(s.uniforms,{wxDeck:u.wxDeck,wxGridLocal:u.wxGridLocal})
 if(panels)Object.assign(s.uniforms,panels.uniforms)
 const old=cached[kind]
 if(old?.source===source&&old.hdr===hdr){s.fragmentShader=old.result;return}
 // Surveyed gutters and worn wheel paths hold more water than a road's
 // crown. Keep park, grass and water classifications entirely separate.
 const drainage=kind==='ground'&&source.includes('float cpDrainage')?`
   if(wxKind==0.)wxBase*=.685+.49*cpDrainage;
   else if(wxKind==1.||wxKind==11.||wxKind==23.)wxBase*=.857+.51*cpDrainage;`:
   kind==='paint'&&source.includes('float scuff=mix')?`
   wxBase=clamp(.613+.138*scuff+.081*rub+.053*renewal,.57,.89);`:
   kind==='stone'&&source.includes('float tsSteel=')?`
   wxBase=clamp(.703+.105*tsR+.197*tsSteel-.188*tsJ*tsNear,.47,.929);`:''
 // Reuse the noise and grit already bound to the material. A strip of
 // worn paint over asphalt should pick up the same low-lying puddle.
 const grainAt=kind==='ground'&&source.includes('vec4 cpRandom(')?p=>'cpRandom('+p+')':
   kind==='paint'&&source.includes('sampler2D cpNoise')?p=>'texture2D(cpNoise,('+p+')/256.)':
   source.includes('vec4 snowise(')?p=>'snowise('+p+')':null
 const relief=!hdr&&grainAt?`
    vec4 wxBed=${grainAt('wxUV*vec2(.4352,.31488)')};
    vec2 wxWarp=mat2(1.26,.931,-.931,1.26)*wxUV+wxBed.zw;
    vec4 wxPatch=${grainAt('wxWarp')};
    float wxLevel=.58*wxBed.y+.32*wxPatch.r+.10*wxPatch.w;
    vec2 wxSlope=(wxPatch.zw-.5)*.054;`:`
    float wxLevel=.5+.16*sin(wxUV.x*1.9+wxUV.y+.46*cos(wxUV.x*4.))+
                       .109*cos(wxUV.y*4.7-wxUV.x*2.4)+.078*sin(wxUV.x*8.2+wxUV.y*9.);
    vec2 wxSlope=vec2(.015,-.02)*(wxLevel-.5);`
 const wear=kind==='stone'&&source.includes('vec3 spill=returnGlow(')?`
    wxLevel+=clamp(.35*grain+.12*(sel-.34),-.112,.087);
    wxSlope+=clamp(.21*vec2(grain,sel-.34),vec2(-.043),vec2(.043));`:
   kind==='stone'&&source.includes('vec3 tsGrit=')?`
    wxLevel+=clamp(.45*(tsWear-.19)-.17*tsJ*tsNear,-.11,.092);
    wxSlope+=clamp(.28*(vec2(tsWear,tsGrit.g)-.19),vec2(-.036),vec2(.036));`:''
 const direct=hdr?'':`
    // The direct path has no HDR depth texture. Use the same surveyed
    // lamp locations and a thin Fresnel coat over the material normal.
    vec3 wxEye=normalize(vViewPosition)*mat3(viewMatrix);
    vec3 wxP=cameraPosition-vViewPosition*mat3(viewMatrix);
    vec2 wxUV=wxP.xz;
    ${relief}
    ${wear}
    float wxPool=smoothstep(.581,.713,wxLevel+.215*(wxBase-.72));
    vec3 wxG=normalize(mix(wxN,vec3(0.,1.,0.),.79*wxPool));
    float wxRim=1.-clamp(dot(wxEye,wxG),0.,1.);
    float wxAngle=wxRim*wxRim;
    float wxGlint=.031+.21*wxAngle*wxAngle;
    float wxAmount=wxFilm*(.12+.51*wxBase+.35*wxPool);
    outgoingLight+=(wxSky+vec3(.016,.026,.044)*wxState.w)*wxAmount*wxGlint;
    ${panels?`
    if(wxBoards>0&&wxRim>.05){
      vec3 wxPaneN=mix(wxG,vec3(0.,1.,0.),.49);
      wxPaneN.xz+=wxSlope*(1.-.66*wxPool);
      vec3 wxPaneR=reflect(-wxEye,normalize(wxPaneN));
      vec3 wxLED=wxScreens(wxP,wxPaneR,wxPool);
      outgoingLight+=wxLED*wxAmount*(.069+.14*wxAngle+.098*wxPool)*(.58+.42*wxState.w);
    }`:''}
    #ifdef CITY_NIGHT
      if(nxRetail.y>.001&&wxRim>.045){
        vec3 wxRay=reflect(-wxEye,wxG);
        vec3 wxLight=nightReflection(wxP,wxRay,.168-.082*wxPool);
        outgoingLight+=wxLight*wxAmount*(.126+.162*wxAngle+.149*wxPool);
      }
    #endif`
 const result='uniform vec4 wxState;\n'+(hdr?'':'uniform vec3 wxSky;\n')+(panels?panelGLSL:'')+
  (elevated?deckGLSL:'')+
  source.replace(out,`
  float wxTag=0.;
  if(wxState.x>.0001){
   ${paving[kind]}
   ${drainage}
   vec3 wxN=normal*mat3(viewMatrix);
   float wxCoat=smoothstep(.68,.93,wxN.y)*(1.-smoothstep(95.,217.,length(vViewPosition)));
   ${kind==='highline'||kind==='pier'||kind==='landing'?'wxCoat*=wxExposed;':''}
   if(wxBase>.01&&wxCoat>.001){
    float wxFilm=wxState.x*wxCoat;
    // Hold detail in a dark, unlit aggregate without lifting the lamp
    // reflections or flattening the contrast across a marked crossing.
    float wxLuma=dot(outgoingLight,vec3(.2126,.7152,.0722));
    float wxLow=wxState.w*(1.-smoothstep(.004,.043,wxLuma));
    vec3 wxTint=vec3(.453,.489,.53)+vec3(.207,.187,.153)*wxLow;
    outgoingLight*=mix(vec3(1.),wxTint,wxFilm*(.58+.42*wxBase));
    wxTag=wxCoat*min(.99,wxBase);
    ${direct}
   }
  }
  ${out}
  ${hdr?'if(wxTag>.001)gl_FragColor.a=1.064+.909*wxTag;':''}
  `)
 cached[kind]={source,result,hdr}
 s.fragmentShader=result
}

window.CityWeather=function CityWeather(k){
 if(k.renderer?.capabilities?.isWebGL2===false)return
 const {T,eye}=k,velocity=new T.Vector2(),windVelocity={value:velocity}
 const state=new T.Vector4(0,0,0,0),sky=new T.Color(),drift=new T.Vector2()
 const previous=new T.Vector3(),speed=new T.Vector3()
 const screen=new T.Vector4(0,1,0,2),flow=new T.Vector2(0,1)
 const hardware=!new URLSearchParams(window.location?.search||'').has('noRainGlass')
 const glassEnabled=!k.eco&&hardware
 let blades=null
 const u={wxState:{value:state},wxSky:{value:sky},wxWind:windVelocity,
          wxDrift:{value:drift},wxSpeed:{value:speed},wxShelter:{value:0},
          wxRelief:{value:null},wxGlass:{value:screen},wxFlow:{value:flow},wxReach:{value:null}}
 let wet=0,rain=0,wind=0,seen=false,hdr=false,underCover=false
 const cached=Object.create(null)
 const tracks=wheelPath(k,u)
 const panels=k.eco?billboards(k):null
 const cover=shelter(k,u),film=reflection(k,u),effects=precipitation(k,u)
 function update(time,dt){
   const a=k.atmosphere||{},light=k.daylight
   rain=unit(a.rain)
   wet=max(unit(a.wet),rain)
   const breeze=max(0,min(3,a.wind??1))
   const gust=.91+.16*sin(time*.93)+.11*cos(time*.41)+.073*sin(time*1.81)
   wind=min(7,(1.34+2.08*rain)*breeze*gust)
   const cross=.083*sin(time*.366)+.042*cos(time*1.43)
   velocity.set(.914-.406*cross,.406+.914*cross).multiplyScalar(wind)
   const seconds=max(0,min(.09,dt||0))
   const c=k.playerCar,driving=c?.active&&!c.parked
   const moving=driving?unit(abs(c.speed||0)/19):0
   // Foliage and open water still need the breeze on a dry day. Freeze
   // the wet uniforms and leave the precipitation out of the draw list.
   if(!wet){
     blades?.update(seconds,0,moving,driving)
     if(seen){
       tracks.clear();effects.clear();screen.x=0;flow.set(0,1)
       state.set(0,0,0,0);drift.set(0,0)
       seen=false;underCover=false
     }
     return
   }
   drift.addScaledVector(velocity,seconds)
   state.set(wet,rain,time,unit(light?.night??light?.uniforms?.nyNight?.value))
   const horizon=light?.horizon||light?.uniforms?.nyHorizon?.value||k.scene.fog?.color
   if(horizon?.isColor)sky.copy(horizon)
   else if(horizon?.isVector3)sky.setRGB(horizon.x,horizon.y,horizon.z)
   else sky.setRGB(.55,.617,.72)
   const distance2=seen?eye.distanceToSquared(previous):Infinity
   if(seconds>.001&&distance2<12){
     speed.subVectors(eye,previous).multiplyScalar(1/seconds).clampLength(0,43)
   }else speed.set(0,0,0)
   previous.copy(eye);seen=true
   underCover=cover.update()
   // Integrate the extra airflow instead of multiplying the elapsed time
   // by the current speed. Accelerating after a long stop then leaves
   // each bead on the same part of the pane. Under a bridge, let the
   // motor clear the remaining water before it parks.
   if(c?.active){
     flow.x=(flow.x+.084*moving*seconds)%1
     const hidden=cover.carRoof(c)
     flow.y=distance2>900?+!hidden:unit(flow.y+seconds*(hidden?-.726:3.82))
   }else flow.y=1
   blades?.update(seconds,rain*flow.y,moving,driving)
   panels?.update()
   if(hdr)tracks.update(time)
   if(glassEnabled){screen.x=.085*wet+.913*rain;screen.z=moving}
   effects.update(time,seconds,cover.enclosed)
 }
 return {update,velocity,windVelocity,uniforms:{wxState:u.wxState,...panels?.uniforms},
   get wet(){return wet},get rain(){return rain},get wind(){return wind},
   get sheltered(){return underCover},
   installLens(s){hdr=film.install(s)},
   bind(s,kind){coat(s,kind,u,hdr,cached,panels)},
   panel:panels?.register,
   wipers:hardware&&window.CityWipers?(group,pane)=>{
     blades?.dispose()
     const rig=blades=window.CityWipers(k,group,pane,screen)
     u.wxReach.value=rig.path
     return {dispose(){if(blades===rig)blades=null;rig.dispose()}}
   }:undefined,
   glazing(s,kind){
     if(!glassEnabled||!hdr)return
     if(kind)coatWindow(s,u,kind)
     else coatGlazing(s,u)
   },
   dispose(){blades?.dispose();blades=null;film.dispose();effects.dispose();cover.dispose();panels?.dispose()}
 }
}
// The two cars share their laminated panes. Work on the actual glass in
// undeformed body coordinates so turning the head never moves the beads.
// Arc lengths, drop radii and the drifting tail are all in metres.
const glassGLSL=()=>`
uniform sampler2D wxRelief;
uniform vec4 wxGlass,wxState;
uniform vec2 wxFlow;
uniform vec3 wxSky;
${window.CityWipers?.glsl||'float wxSwept(vec2 p){return .0;}'}
void wxPane(vec3 p,float kind,float inside,vec3 environment,inout vec3 light,inout float opacity){
  bool side=kind>8.14,front=!side&&p.z<-.32;
  vec2 point=side?vec2(p.z,p.y-.87):vec2(p.x,front?1.162*(p.z+1.18):1.08*(1.73-p.z));
  vec2 scale=fwidth(point);
  float pixel=max(.00012,max(scale.x,scale.y));
  if(pixel>.013)return;
  vec2 q=point*(side?32.:37.)+vec2(side?sign(p.x)*83.:.0,front?34.:11.);
  vec4 random=textureLod(wxRelief,(floor(q)+.5)/256.,0.);
  float age=fract(wxState.z*(.179+.201*random.w)+wxFlow.x+random.y);
  float slide=age*age*age;
  vec2 shift=vec2((side?.247*wxGlass.z:.052*(random.z-.5))*slide,-slide*.209);
  vec2 b=(fract(q)-.5-.551*(random.xy-.5)-shift)/(side?32.:37.);
  float r=.00106+.00348*random.w*random.w;
  b.x+=b.y*(side?.51*wxGlass.z:.181*(random.x-.46));
  b.y*=.84-.237*slide;
  float d=length(b);
  float aa=.674*pixel;
  float coverage=1.-smoothstep(r-aa,r+aa,d);
  if(coverage<.005)return;
  float gain=(1.-smoothstep(.0064,.013,pixel))*min(1.,r/pixel);
  gain*=smoothstep(.021,.176,age)*(1.-smoothstep(.92,1.,age));
  gain*=smoothstep(.0,.285,wxGlass.x*wxFlow.y-.481*random.z);
  if(front)gain*=1.-wxSwept(point);
  vec2 disc=b/r;
  vec2 lobe=disc-vec2(-.34,.46);
  float spec=1./(1.+9.7*dot(lobe,lobe));
  float lower=smoothstep(-.36,.851,-disc.y);
  vec3 fill=min(vec3(1.),.347*environment+.743*wxSky)+vec3(.119,.132,.148);
  vec3 bead=fill*(.013+.193*lower+1.79*spec*spec);
  float mask=coverage*gain*mix(.413,.318,inside);
  float alpha=opacity+(1.-opacity)*mask;
  light=mix(light,bead,mask/max(.0001,alpha));
  opacity=alpha;
}
`
function coatGlazing(s,u){
 const marker='#include <opaque_fragment>'
 if(s.uniforms.wxGlass||!s.fragmentShader.includes('float gtKind=')||!s.fragmentShader.includes(marker))return
 Object.assign(s.uniforms,{wxGlass:u.wxGlass,wxFlow:u.wxFlow,wxReach:u.wxReach,
    wxState:u.wxState,wxSky:u.wxSky,wxRelief:u.wxRelief})
 s.fragmentShader=glassGLSL()+s.fragmentShader.replace(marker,`
    if(wxGlass.x*wxFlow.y>.001&&gtKind>7.5&&gtKind<8.42)
      wxPane(gtLocal,gtKind,gtLamp.w,gtAir,outgoingLight,diffuseColor.a);
    ${marker}`)
}
// Window coordinates are part of the glass itself. A moving cable car,
// lift or train therefore carries the same beads around with it. Only
// the nearest panes resolve the drops. All other fragments leave early.
const panes={
 oneworld:'float wxExposure=1.;',
 empire:`float wxRadius=length(paneP.xz);
    float wxOuter=paneP.y>370.?step(5.855,wxRadius):
       max(step(12.81,abs(paneP.x)),step(9.224,abs(paneP.z)));
    float wxExposure=step(315.,paneP.y)*wxOuter;`,
 rock:'float wxExposure=step(231.,cameraPosition.y);',
 tram:'float wxExposure=gl_FrontFacing?.89:.0;',
 bus:'float wxExposure=.814*inBus*step(.3,wxMount.y);',
 train:'float wxExposure=mnState.w*(abs(mnP.x)>1.34||abs(mnP.z)>12.4?.81:.0);',
 summit:`float wxOutside=max(max(abs(airXYZ.x)-20.87,airXYZ.z-18.36),-19.72-airXYZ.z);
    float wxPod=step(13.34,airXYZ.y)*step(10.22,airXYZ.z)*step(airXYZ.z,13.42)*
                step(-10.31,airXYZ.x)*step(airXYZ.x,-2.31);
    float wxExposure=max(step(.0,wxOutside),wxPod)*(1.-step(.41,abs(NAir.y)));`
}
const runoffGLSL=`
uniform vec4 wxGlass,wxState;
uniform sampler2D wxRelief;
uniform vec3 wxSky;
varying vec2 wxMount;
void wxRunoff(float exposure,inout vec3 light,inout float opacity){
  vec2 extent=fwidth(wxMount);
  float pixel=max(.00039,max(extent.x,extent.y));
  if(exposure<.005||pixel>.013)return;
  vec2 q=wxMount*vec2(27.714,31.19);
  vec4 seed=textureLod(wxRelief,(floor(q)+.5)/256.,.0);
  float age=fract(wxState.z*(.123+.147*seed.w)+seed.z);
  vec2 bead=(fract(q)-.5-.564*(seed.xy-.5))/vec2(27.714,31.19);
  bead.y+=.0029*age*age;
  float radius=.00085+.00294*seed.w*seed.w;
  float gain=smoothstep(.01,.18,age)*(1.-smoothstep(.87,1.,age));
  gain*=smoothstep(.0,.264,wxGlass.x-.594*seed.z);
  // A heavier drop travels farther than a bead and clears a fine
  // meandering track. Adjacent tracks have different descent speeds.
  float column=wxMount.x*13.62;
  float speed=.142+.181*fract(floor(column)*.754878);
  vec2 lane=vec2(column,wxMount.y*.664+wxState.z*speed);
  vec4 random=textureLod(wxRelief,(floor(lane)+.5)/256.,.0);
  vec2 flow=(fract(lane)-.5-.52*(random.xy-.5))/vec2(13.62,.664);
  float activeFlow=smoothstep(.16,.38,wxState.y-.655*random.w);
  float trail=.036+.099*random.z;
  float t=clamp(flow.y/trail,.0,1.);
  flow.x+=.0018*sin(wxMount.y*44.43+random.z*3.)+.0022*(random.x-.5)*t;
  float aa=.662*pixel;
  float neck=(1.-smoothstep(.0,.00157+aa,abs(flow.x)))*(1.-t)*step(.0,flow.y)*activeFlow;
  float size=.00271+.00214*random.y;
  flow.y*=.736;
  if(abs(flow.y)<size+aa&&abs(flow.x)<size+aa&&activeFlow>.001){
    bead=flow;radius=size;gain=activeFlow;
  }
  float mask=(1.-smoothstep(radius-aa,radius+aa,length(bead)))*gain*min(1.,radius/pixel);
  float amount=(.353*mask+.109*neck*min(1.,.00182/pixel))*exposure;
  amount*=1.-smoothstep(.005,.013,pixel);
  if(amount<.001)return;
  vec2 disc=clamp(bead/radius,vec2(-1.),vec2(1.));
  vec2 halfRay=disc-vec2(-.245,.41);
  float lobe=1./(1.+9.*dot(halfRay,halfRay));
  vec3 fill=clamp(.287*light+.857*wxSky,vec3(.0),vec3(1.))+vec3(.082,.097,.116);
  vec3 lens=fill*(.018+.312*smoothstep(-.31,.846,-disc.y)+2.15*lobe*lobe);
  float alpha=opacity+(1.-opacity)*amount;
  light=mix(light,lens,amount/max(alpha,.0001));
  opacity=alpha;
}
`
function coatWindow(s,u,kind){
 // The observatory uses a ShaderMaterial with its own per-bay metre UVs.
 const laminate=kind==='oneworld'
 const body=panes[kind],v=laminate?'panel=uv;':'#include <begin_vertex>'
 const f=laminate?'#include <tonemapping_fragment>':'#include <opaque_fragment>'
 if(!body||s.uniforms.wxGlass||!s.vertexShader?.includes(v)||!s.fragmentShader.includes(f))return
 Object.assign(s.uniforms,{wxGlass:u.wxGlass,wxState:u.wxState,wxSky:u.wxSky,wxRelief:u.wxRelief})
 let point=laminate?'panel':'vec2(abs(normal.x)>abs(normal.z)?position.z:position.x,position.y)'
 // The bus shares one glass batch with the dry screen behind its driver.
 if(kind==='bus')point='abs(position.x)<1.19&&abs(position.z+4.062)<.015?vec2(.0):'+point
 s.vertexShader='varying vec2 wxMount;\n'+s.vertexShader.replace(v,`${v}\n wxMount=${point};`)
 s.fragmentShader=runoffGLSL+s.fragmentShader.replace(f,`
    if(wxGlass.x>.001){
      ${body}
      ${laminate?'vec3 outgoingLight=gl_FragColor.rgb; vec4 diffuseColor=gl_FragColor;':''}
      wxRunoff(wxExposure,outgoingLight,diffuseColor.a);
      ${laminate?'gl_FragColor=vec4(outgoingLight,diffuseColor.a);':''}
    }
    ${f}`)
}
// Store the trailing axle of the player vehicle in a short, world-space
// polyline. Rain refills each section by age. A reverse or a teleport
// starts a new path so nothing can bridge two unrelated pieces of road.
const knots=7
function wheelPath(k,u){
 const path=[],birth=new Float64Array(knots),gain=new Float32Array(knots)
 for(let i=0;i<knots;i++){
   const point=new k.T.Vector4(0,0,0,0)
   path.push(point);u['wxAxle'+i]={value:point}
 }
 let count=0,sign=0
 function clear(){
   for(let i=0;i<count;i++)path[i].set(0,0,0,0)
   count=0
 }
 function update(time){
   const c=k.playerCar
   if(!c?.active||c.parked){if(count)clear();return}
   const speed=abs(c.speed)
   if(speed>1.7){
     const dir=c.speed>0?1:-1
     const x=c.x-dir*c.fx*1.46,z=c.z-dir*c.fz*1.46
     if(count&&(sign!==dir||time<birth[0]||time-birth[0]>.23||
         (path[0].x-x)**2+(path[0].y-z)**2>16))clear()
     sign=dir
     const slot=path[1]
     const ds=(slot.x-x)**2+(slot.y-z)**2
     if(count===1||count>1&&(ds>.97||ds>.079&&time-birth[1]>.139)){
       count=min(knots,count+1)
       for(let i=count-1;i>0;i--){
         path[i].copy(path[i-1]);birth[i]=birth[i-1];gain[i]=gain[i-1]
       }
     }
     count=max(count,1)
     path[0].set(x,z,0,c.y??0)
     birth[0]=time;gain[0]=unit((speed-1.7)/6.4)
   }
   if(!count)return
   const refill=.71+.43*u.wxState.value.y
   if((time-birth[0])*refill>=1||time<birth[0]){clear();return}
   for(let i=0;i<count;i++){
     const a=path[i],dt=unit((time-birth[i])*refill)
     a.z=gain[i]*(1.-dt)*(1.-dt*dt)*(i===knots-1?0:1)
     if(i){
       const b=path[i-1],distance=Math.hypot(a.x-b.x,a.y-b.y)
       a.w=distance>.015?1/distance:0
     }
   }
 }
 return {update,clear}
}
const wheelGLSL=`
uniform vec4 wxAxle0,wxAxle1,wxAxle2,wxAxle3,wxAxle4,wxAxle5,wxAxle6;
float wxGroove(vec2 p,vec4 a,vec4 b){
  vec2 axis=(b.xy-a.xy)*b.w;
  float t=clamp(dot(p-a.xy,axis)*b.w,.0,1.);
  vec2 q=p-mix(a.xy,b.xy,t);
  // Squared distance to the nearer of the two contact patches, at
  // 0.829 m either side of the longitudinal centre line.
  float across=abs(q.x*axis.y-q.y*axis.x);
  float d2=dot(q,q)+.687241-1.658*across;
  return mix(a.z,b.z,t)*(1.-smoothstep(.0036,.0231,d2));
}
float wxWake(vec3 p){
  if(wxAxle0.z<=.001||abs(p.y-wxAxle0.w)>1.46)return .0;
  vec2 d=p.xz-wxAxle0.xy;
  if(dot(d,d)>108.)return .0;
  float a=wxGroove(p.xz,wxAxle0,wxAxle1);
  a=max(a,wxGroove(p.xz,wxAxle1,wxAxle2));
  a=max(a,wxGroove(p.xz,wxAxle2,wxAxle3));
  a=max(a,wxGroove(p.xz,wxAxle3,wxAxle4));
  a=max(a,wxGroove(p.xz,wxAxle4,wxAxle5));
  return max(a,wxGroove(p.xz,wxAxle5,wxAxle6));
}
`
// The city sky map is a roof survey. A subway, a bridge deck and a
// sunken transverse each need a second height at the same horizontal
// coordinate. Cache 64 metres of local deck elevations around the eye.
// Red zero leaves the survey intact. A nonzero value stores a height
// relative to the grid origin in half metres, including an open cutting.
const deckGLSL=`
uniform sampler2D wxDeck;
uniform vec4 wxGridLocal;
float wxLid(vec3 p){
  if(wxGridLocal.z==0.)return -1.;
  vec2 f=p.xz-wxGridLocal.xy;
  if(min(f.x,f.y)<0.||max(f.x,f.y)>=64.)return -1.;
  float height=texelFetch(wxDeck,ivec2(floor(p.xz))&ivec2(63),0).r;
  if(height==0.)return -1.;
  // A half-metre height sample plus the slope across a metre-wide
  // cell must not classify the upper path as beneath its own deck.
  return step(p.y+.386,wxGridLocal.w+127.5*height);
}
`
function shelter(k,u){
 const {T,eye}=k
 const grid=new T.Vector4(0,0,0,0),levels=new Uint8Array(64*64)
 const map=new T.DataTexture(levels,64,64,T.RedFormat)
 map.name='Rain · overpasses';map.needsUpdate=true
 // A cabin and a storefront can use the same oriented exclusion box.
 // Keep the street wet right up to the window or the open door.
 const axis=new T.Vector4(),body=new T.Vector4(0,0,0,0),lights=new T.Vector3()
 const tail=new T.Vector4(0,0,0,0)
 Object.assign(u,{wxDeck:{value:map},wxGridLocal:{value:grid},
                  wxTail:{value:tail},wxTailHalf:{value:0},
                  wxCabAxis:{value:axis},wxBody:{value:body},wxVehicle:{value:lights}})
 let enclosed=false,places=null,bridges=[],towers=[],active=[],cut=false,elevated=false
 let waterfront=null,pier=null,concourse=false,landing=false
 const surveyed=new WeakSet()
 let cx=Infinity,cz=Infinity,cy=Infinity
 // Conservative half widths in each model's local frame, including
 // the fanned approaches. Each crossing supplies its own top profile.
 const spans={brooklyn:13.05,williamsburg:18,queensboro:15.25,highbridge:11.4,
   henryHudson:79,broadwayBridge:19,marbleHillEl:24,inwoodEl:81,hamilton:19.9,washingtonBridge:12.9,
   georgeWashington:18.15,manhattanBridge:47,highline:369}
 const rooms=[]
 let doorCount=-1,lotCount=-1
 function remember(x,z,a,w,d,h=4.65){
   if(!(w>0&&d>2&&Number.isFinite(x+z+a)))return
   const s=sin(a),c=cos(a)
   rooms.push({x,z,s,c,w,d,h,reach:d+w*.5+1})
 }
 function room(x,z,y){
   const door=k.portals?.site?.(x,z),p=door?.p
   if(p&&door.v<.49&&y>p.y-.32&&y<p.y+p.h){
     // The origin of a surveyed shop is at the entry. Some authored
     // facades have an offset door and asymmetric room boundaries.
     const lo=p.manual?p.lo??p.left-(p.u??0):NaN,hi=p.manual?p.hi??p.right-(p.u??0):NaN
     const off=lo<0&&hi>0&&Number.isFinite(hi-lo)
     const center=off?(lo+hi)*.5:0,width=off?hi-lo:p.w
     axis.set(p.x+p.c*center-p.s*p.depth*.5,p.z-p.s*center-p.c*p.depth*.5,p.s,p.c)
     body.set(width*.5+.075,p.depth*.5+.055,p.y+p.h+.16,p.y-.32)
     return door.v<-.047
   }
   if(!k.district?.visible)return false
   // The original Greene Street and Broadway blocks use a flat local
   // grade and a separate registry. A room may load with its street.
   const lots=window.SohoRooms,base=k.sohoGrade||0
   if(y<base-4.8)return false
   if(doorCount!==k.rooms?.length||lotCount!==lots?.size){
     doorCount=k.rooms?.length;lotCount=lots?.size;rooms.length=0
     if(lots?.values)for(const q of new Set(lots.values()))remember(q.x,q.z,q.a,q.w,q.d,q.h)
     for(const q of k.rooms||[]){
       const b=q.b
       remember(b.x,b.z,b.ry,b.w,q.d,4.65)
     }
   }
   for(const q of rooms){
     const a=x-q.x,b=z-q.z
     if(abs(a)>q.reach||abs(b)>q.reach||y>base+q.h)continue
     const v=q.s*a+q.c*b
     if(v>.49||v< -q.d||abs(q.c*a-q.s*b)>q.w*.5)continue
     axis.set(q.x-q.s*q.d*.5,q.z-q.c*q.d*.5,q.s,q.c)
     body.set(q.w*.5+.075,q.d*.5+.055,base+q.h+.16,base-4.8)
     return v<-.047
   }
   return false
 }
 function deck(x,z){
   if(landing){
     const lid=window.CityEastLandings.covered(x,z)
     if(Number.isFinite(lid))return lid
   }
   if(concourse){
     // Pier 40's passage runs under a garage. Its far end opens into
     // an uncovered court in the middle of the same surveyed building.
     const u=pier.U(x,z),v=pier.V(x,z)
     if(u> -2.57&&u<54.58&&abs(v-7.04)<4.13)return 7.058
     if(u>=54&&u<186&&v>=-47&&v<62)return pier.deck(u,v)-.28
   }
   if(cut){
     const q=window.CityTransverse.locate(x,z)
     if(q?.seg.cut)return q.y+(q.seg.deck?4.57:-.36)
   }
   for(let i=0;i<active.length;i++){
     const o=active[i],{b,c,s,p,name}=o
     const a=x-b.x,d=z-b.z,u=a*c-d*s,v=a*s+d*c
     if(p.rainRoof){
       const lid=p.rainRoof(u,v)
       if(Number.isFinite(lid))return lid+o.Y
       continue
     }
     if(abs(u)>spans[name]||abs(v)>b.depth*.5)continue
     let h
     if(name==='brooklyn'){
       if(abs(u)<6.55)h=p.walk(u,v,99)
       if(!Number.isFinite(h)&&v<=875)h=p.road(917-v)
     }else h=p.rainDeck?.(u,v)
     if(Number.isFinite(h))return h+o.Y
   }
   return null
 }
 function refresh(){
   const sites=k.world?.water?.piers?.sites
   if(sites!==waterfront){
     waterfront=sites;pier=sites?.find(p=>p.id===40)
     cx=Infinity;grid.z=0
   }
   const marks=k.world?.marks?.places
   if(places!==marks){
     places=marks;bridges=(marks||[]).filter(o=>spans[o.name])
     towers=(marks||[]).filter(o=>o.p?.rainRoof)
     cx=Infinity;grid.z=0
   }
   // An observation terrace and the street below it must not use the
   // same roof. At tower height, follow upper setbacks explicitly.
   if(elevated!==(eye.y>189)){
     elevated=eye.y>189;cx=Infinity;grid.z=0
   }
   // Bridge ends are fitted to the terrain on their first streamed
   // build. Discard provisional heights even if the viewer stood still.
   for(const o of active)if(o.group&&!surveyed.has(o)){
     surveyed.add(o);cx=Infinity;grid.z=0
   }
   if(abs(eye.x-cx)<6&&abs(eye.z-cz)<6&&abs(eye.y-cy)<14)return
   cx=Math.floor(eye.x);cz=Math.floor(eye.z)
   active.length=0
   for(const o of elevated?towers:bridges){
     const a=cx-o.b.x,d=cz-o.b.z
     const u=a*o.c-d*o.s,v=a*o.s+d*o.c
     if(elevated?Number.isFinite(o.p.rainRoof(u,v)):abs(u)<spans[o.name]+46&&abs(v)<o.b.depth*.5+46){
       active.push(o)
       if(o.group)surveyed.add(o)
     }
   }
   cut=!elevated&&!!window.CityTransverse?.locate&&cx> -1512&&cx< -538&&cz> -7432&&cz< -6668
   concourse=!!pier&&!elevated&&abs(cx-pier.X)<333&&abs(cz-pier.Z)<333&&
     abs(pier.U(cx,cz)-92)<143&&abs(pier.V(cx,cz)-7)<103
   // Keep one full rain grid around the largest of the ferry canopies.
   // The open gangway and uncovered ends of each berth still take rain.
   landing=!elevated&&!!window.CityEastLandings?.piers?.some(
     p=>abs(cx-p.stop.x)<74&&abs(cz-p.stop.z)<74)
   if(!active.length&&!cut&&!concourse&&!landing){grid.z=0;cy=Math.floor(eye.y);return}
   // A toroidal cache. Crossing another six metres refreshes only the
   // strip just entered. The common strip keeps its exact world samples.
   const keep=grid.z>0&&abs(eye.y-cy)<14
   if(!keep)cy=Math.floor(eye.y)
   for(let z=cz-32;z<cz+32;z++)for(let x=cx-32;x<cx+32;x++){
     if(keep&&x>=grid.x&&z>=grid.y&&x<grid.x+64&&z<grid.y+64)continue
     const h=deck(x+.5,z+.5)
     levels[(x&63)+((z&63)<<6)]=h===null?0:max(1,min(255,Math.round(2*(h-cy+35))))
   }
   grid.set(cx-32,cz-32,1,cy-35);map.needsUpdate=true
 }
 function update(){
   refresh()
   const {x,z,y}=eye,h=deck(x,z),ground=k.height?.(x,z)||0
   const below=h===null&&y<ground-.52
   const car=k.playerCar,bus=k.rider
   let range=.65,inside=false
   body.x=0
   u.wxTailHalf.value=0
   lights.set(0,0,0)
   if(bus){
     const front=Number.isFinite(bus.bus?.head?.x)?bus.bus.head:bus,rear=bus.bus?.rear
     axis.set(front.x,front.z,front.dx,front.dz)
     body.set(1.34,6.23,y+2.07,y-2.24)
     if(Number.isFinite(rear?.x)){
       // Keep the two modules aligned to the same hinge as CityBuses.
       // The hinge is 4.45 m aft of the front origin and 1.68 m ahead
       // of the trailer origin. Both roofs overlap the moving bellows.
       const half=(6.23+4.45+.8)*.5,back=(6.23+1.68+.8)*.5
       axis.x+=(6.23-half)*front.dx;axis.y+=(6.23-half)*front.dz
       tail.set(rear.x-(6.23-back)*rear.dx,rear.z-(6.23-back)*rear.dz,rear.dx,rear.dz)
       const a=k.height?.(axis.x,axis.y)??ground,b=k.height?.(tail.x,tail.y)??ground
       body.set(1.34,half,max(body.z,max(a,b)+3.35),min(body.w,min(a,b)-.35))
       u.wxTailHalf.value=back
     }
   }else if(car?.active&&!car.parked){
     axis.set(car.x,car.z,car.fx,car.fz)
     body.set(1.003,2.32,(car.y??ground)+1.51,(car.y??ground)-.07)
     lights.set(+!!car.headlights,(car.headlights?.37:0)+(car.brake||0)*.81,+!!car.reverse)
     if(car.cockpit)range=1.16
   }else if(k.tram?.riding){
     // The cable car rolls a fraction of a degree below its carriage.
     // Leave clearance for that sway and for a wind streak at a window.
     const cab=k.tram.rainCabin
     if(cab){
       const p=cab.position,a=cab.rotation.y
       axis.set(p.x,p.z,sin(a),cos(a));body.set(2.174,4.983,p.y+3.42,p.y-.21)
     }else range=6.19
   }else if(k.railRide?.riding){
     const cab=k.railRide.rainCabin
     if(cab){
       axis.set(cab.x,cab.z,cab.s,cab.c);body.set(1.665,12.892,cab.y+2.91,cab.y-.31)
       // The platform and the cut under Park Avenue are enclosed. Match
       // the moving train's transition between its tunnel and viaduct.
       range+=36*(1-k.railRide.rainExposure)
     }else range=14
   }else if(!k.flying)inside=room(x,z,y)
   // A building or tram stop below a bridge can own this same footprint.
   // Above the surveyed slab its indoor flag no longer describes us.
   const covered=h!==null&&y<h-.22
   enclosed=!inside&&!k.flying&&(h===null||!elevated&&covered)&&(below||!!k.world?.marks?.roofed?.(x,z)||
      !!(k.district?.visible&&window.SohoRooms?.pilot?.(x,z,y-(k.sohoGrade||0))?.valid))
   if(enclosed)range=max(range,below?23:8)
   u.wxShelter.value=range
   return inside||enclosed||covered||!!(bus||car?.cockpit||k.tram?.riding||k.railRide?.riding)
 }
 function carRoof(car){
   if(!grid.z||!Number.isFinite(car.y))return false
   const h=deck(car.x+.75*car.fx,car.z+.75*car.fz)
   return h!==null&&h>car.y+1.48
 }
 return {update,carRoof,get enclosed(){return enclosed},dispose(){map.dispose()}}
}
// Resolve only tagged surfaces. All coordinates in the noise field and
// drop wavelets use world metres, so rain hitting the ground stays put
// while the camera moves. The depth march reads this frame's ungraded
// radiance, before the lens applies occlusion, bloom and its tone curve.
const wetLens=`
uniform vec4 wxState;
uniform vec3 wxSky;
uniform sampler2D wxRelief;
${deckGLSL}
${wheelGLSL}

// A ray travels upward from a wet surface. Use the measured separation
// from geometry to advance, bound the step over thin roadside objects,
// then refine a crossing. A discontinuity can hide a real hit behind a
// vehicle. Fall back gracefully instead of projecting that vehicle up
// the entire street.
vec4 wxTrace(vec3 p,vec3 ray,float width){
  if(ray.z>=-.056)return vec4(0.);
  float t=.14+min(.93,-p.z*.038);
  float lo=0.,hi=0.,residue=0.;
  vec2 q=vec2(0.);
  for(int i=0;i<9;i++){
    vec3 v=p+ray*t;
    q=.5-.5*v.xy/(lens*v.z);
    if(max(abs(q.x-.5),abs(q.y-.5))>=.499)return vec4(0.);
    float gap=depthAt(q)+v.z;
    if(gap<=.0){hi=t;residue=-gap;break;}
    lo=t;
    t+=clamp(gap/max(.28,-ray.z),.13+.14*t,.61+1.28*t);
    if(t>173.)break;
  }
  if(hi<=.0)return vec4(0.);
  for(int i=0;i<3;i++){
    float mid=.5*(lo+hi);
    vec3 v=p+ray*mid;
    vec2 uv=.5-.5*v.xy/(lens*v.z);
    float delta=depthAt(uv)+v.z;
    if(delta>.0)lo=mid;
    else{hi=mid;q=uv;residue=-delta;}
  }
  float d=-p.z-ray.z*hi;
  float edge=max(abs(q.x-.5),abs(q.y-.5));
  float mask=(1.-smoothstep(.426,.499,edge))*smoothstep(.08,.47,hi);
  mask*=1.-smoothstep(.078+.023*d,.29+.083*d,residue);
  vec4 sample0=textureLod(source,q,0.);
  // Ground and bodies of water cannot be their own reflected scene.
  if(mask<.008||sample0.a>1.05)return vec4(0.);
  // A rough coating spreads the reflection along the slope of the ray.
  // Let the angle of the camera set the axis even on a cambered turn.
  vec2 along=ray.xy*(-p.z)+p.xy*ray.z;
  along*=inversesqrt(max(.00001,dot(along,along)));
  vec2 uv=along*width*min(1.,hi/d)*.165/lens;
  vec4 up=textureLod(source,q+uv,0.),down=textureLod(source,q-uv,0.);
  vec2 w=vec2(.325)*(1.-step(vec2(1.05),vec2(up.a,down.a)));
  vec3 col=(sample0.rgb+w.x*up.rgb+w.y*down.rgb)/(1.+w.x+w.y);
  return vec4(clamp(col,vec3(0.),vec3(4.75)),mask);
}

// Distinguish open sky and the shadow of the opposite masonry on a
// missed ray. The terrain and skyline already share this height field.
vec3 wxMiss(vec3 p,vec3 r,float rough){
  float open=.73;
  #ifdef SKY_ACCESS
    vec2 a=(p.xz-roofGrid.xy)*roofGrid.zw,b=r.xz*roofGrid.zw;
    vec3 roof=vec3(textureLod(roofMap,a+7.*b,.34).r,
                   textureLod(roofMap,a+19.*b,.90).r,
                   textureLod(roofMap,a+48.*b,1.36).r);
    vec3 delta=600.*roof*roof-vec3(p.y)-r.y*vec3(7.,19.,48.);
    open=1.-smoothstep(1.55,8.9,max(delta.x,max(delta.y,delta.z)));
  #endif
  if(wxGridLocal.z>.0&&max(wxLid(p+r*3.),wxLid(p+r*8.))>.5)open=.0;
  vec3 face=wxSky*vec3(.117,.105,.096)+vec3(.0045,.0037,.003);
  vec3 sky=wxSky*(.74+.16*r.y);
  #ifdef NY_DYNAMIC_SKY
    float alignment=clamp(dot(r,nySolar),0.,1.);
    sky=mix(nyAir(r,alignment),nyStormTint,nyCloud*nyCloud*smoothstep(.0,.29,r.y));
    // A break in the clouds can reveal the sun while the pavement is
    // still wet. Let the live shadow map interrupt that narrow glint.
    if(nyDirect>.047&&alignment>.918&&open>.01){
      float sunlit=nyDirect;
      #if defined(ACTOR_SUN) && defined(LONG_SHADOWS)
        vec3 at=(liveShadow*vec4(p+vec3(0.,.056,0.),1.)).xyz;
        if(useMovingSun>.001&&max(abs(at.x-.5),abs(at.y-.5))<.492){
          ivec2 ij=ivec2(at.xy*vec2(textureSize(groundLight,0)));
          sunlit*=1.-buildingShade(ij,at.z);
        }
      #endif
      float spread=.00084+.29*rough*rough;
      float shine=spread/(spread+1.-alignment);
      vec3 warmth=mix(vec3(1.,.89,.68),vec3(1.,.464,.16),nyDusk);
      sky+=warmth*sunlit*shine*shine*min(9.,.024/spread);
    }
  #endif
  return mix(face,sky,open);
}

// Randomized impact centres remain inside their half-metre cells even
// at maximum radius. A crest and its following trough bend a single
// reflected ray. The momentary central flash is a drop hitting the film.
vec3 wxDrops(vec2 metres,float pixel){
  vec2 q=metres*2.05;
  vec4 vary=textureLod(wxRelief,(floor(q)+.5)/256.,0.);
  // Advance to a fresh impact position only after the old ripple fades.
  // Each cell has its own clock so the whole street never resets together.
  float cycle=wxState.z*(1.41+.773*vary.w)+vary.z;
  vec3 next=fract(vary.xyz+floor(cycle)*vec3(.56984,.75488,.61803));
  vec2 v=(fract(q)-.5-.442*(next.xy-.5))/2.05;
  float d=length(v);
  float age=fract(cycle);
  float activeDrop=smoothstep(.0,.085,wxState.y-.91*next.z);
  float size=.005+.119*age;
  float x=(d-size)/(.0064+pixel*.45);
  float amplitude=(1.-smoothstep(.09,.994,age))*activeDrop;
  float wave=x*exp(-x*x*.557)-.41*(x+2.7)*exp(-.64*(x+2.7)*(x+2.7));
  float spark=(1.-smoothstep(.005,.019+pixel,d))*(1.-smoothstep(.01,.17,age));
  return vec3(v*(wave/max(.0005,d)),spark)*amplitude;
}

vec3 wxPavement(vec3 base,vec3 p,vec3 n,float tag){
  float dist=length(p);
  if(dist>182.)return base;
  vec3 g=mat3(cameraModel)*n;
  vec3 I=mat3(cameraModel)*(p/max(.01,dist));
  float face=-dot(g,I);
  if(g.y<.79||face<.002)return base;
  vec3 world=cameraModel[3].xyz+I*dist;
  bool underDeck=wxLid(world)>.5;
  float film=wxState.x*smoothstep(.01,.076,tag-1.)*(1.-smoothstep(88.,182.,dist));
  float hard=clamp((tag-1.064)/.909,.0,1.);
  float pixel=max(.00032,-2.*p.z*px.y*lens.y);
  float footprint=pixel/max(.066,face);
  float lod=log2(max(.0001,footprint));
  // Blend four scales of shallow depressions, aggregate and grit. Warp
  // the middle octave by the first to avoid rectangular puddle edges.
  vec2 place=world.xz;
  vec4 basin=textureLod(wxRelief,place*vec2(.00163,.00114),max(.0,lod-1.25));
  vec2 turn=mat2(.792,.611,-.611,.792)*place;
  vec4 medium=textureLod(wxRelief,(turn*1.49+basin.xy*1.12)/256.,max(.0,lod+.57));
  vec4 stone=textureLod(wxRelief,(place*11.13+medium.zw)/256.,max(.0,lod+3.14));
  vec4 grit=textureLod(wxRelief,(turn*53.79)/256.,max(.0,lod+5.04));
  float depression=.437*basin.x+.311*medium.z+.176*stone.g+.076*grit.r;
  float level=depression+.163*(hard-.748)+.099*(wxState.x-1.);
  float pool=smoothstep(.545,.618,level)*(1.-smoothstep(.021,.095,length(g.xz)));
  if(underDeck){pool*=.28;film*=.51;}
  float wake=wxWake(world)*(.71+.34*stone.r+.12*grit.g)*(1.-smoothstep(.043,.165,footprint));
  pool*=1.-.83*wake;
  float water=film*(.21+.55*hard+.24*pool)*(1.-.56*wake);
  float rough=mix(.164+.046*(1.-hard),.043,pool);
  vec2 scratches=.34*(medium.yw-.5)+.59*(stone.rb-.5)+.63*(grit.ag-.5);
  vec2 tilt=clamp(g.xz,vec2(-.095),vec2(.095))*(.91-.87*pool);
  tilt+=scratches*rough*.432;
  float spark=.0;
  if(!underDeck&&wxState.y>.005&&footprint<.079){
    vec3 drop=wxDrops(place,footprint)*(1.-smoothstep(.023,.079,footprint));
    tilt+=drop.xy*(.018+.054*pool);
    spark=drop.z;
  }
  vec3 N=normalize(vec3(tilt.x,1.,tilt.y));
  vec3 R=reflect(I,N);
  R.y=max(R.y,.005);
  R=normalize(R);
  vec4 hit=wxTrace(p,R*mat3(cameraModel),rough);
  vec3 scene=hit.rgb;
  if(hit.a<.999)scene=mix(wxMiss(world,R,rough),scene,hit.a);
  float grazing=1.-clamp(-dot(I,N),0.,1.);
  float rim=grazing*grazing;
  float spec=.054+.027*pool+(.377+.31*pool)*rim*rim*grazing;
  float filmTexture=clamp(.86+.22*grit.g+.27*(stone.b-.5)+.28*(medium.x-.5),.48,1.19);
  float coating=water*mix(filmTexture,1.,pool);
  vec3 direct=vec3(.0);
  #ifdef CITY_NIGHT
    direct=nightReflection(world,R,rough);
  #endif
  vec3 result=base*(1.-.207*water*pool+.124*film*wake);
  result=mix(result,scene,min(.72,spec*coating));
  result+=coating*(.114+.131*pool+.143*rim)*direct;
  result+=spark*film*(.194*wxSky+vec3(.022)+.146*scene+.047*direct);
  return result;
}
`

function reflection(k,u){
 const {T}=k
 let texture
 function install(s){
   const marker='if(wet>2.)c=waterMirror(c,p,wet);'
   if(!s.fragmentShader.includes(marker))return false
   if(s.uniforms.wxRelief)return true
   if(!texture){
     const values=new Uint8Array(256*256*4)
     const random=k.rng(420173)
     for(let j=0;j<values.length;j++)values[j]=random()*256
     texture=new T.DataTexture(values,256,256,T.RGBAFormat)
     texture.name='Rain · pavement relief'
     texture.wrapS=texture.wrapT=T.RepeatWrapping
     texture.magFilter=T.LinearFilter
     texture.minFilter=T.LinearMipmapLinearFilter
     texture.generateMipmaps=texture.needsUpdate=true
   }
   u.wxRelief.value=texture
   for(let i=0;i<knots;i++)s.uniforms['wxAxle'+i]=u['wxAxle'+i]
   Object.assign(s.uniforms,{wxState:u.wxState,wxSky:u.wxSky,wxRelief:u.wxRelief,
                             wxDeck:u.wxDeck,wxGridLocal:u.wxGridLocal})
   s.fragmentShader=s.fragmentShader.replace('vec3 waterMirror(',wetLens+'\n vec3 waterMirror(')
     .replace(marker,marker+'\n  else if(wet>1.055&&wxState.x>.0001)c=wxPavement(c,p,n,wet);')
   return true
 }
 return {install,dispose(){texture?.dispose()}}
}
const rainVertex=`
#include <common>
#include <logdepthbuf_pars_vertex>
uniform vec4 wxState;
uniform vec2 wxWind;
uniform vec3 wxSky;
uniform float wxHeight;
uniform vec4 wxCabAxis,wxBody,wxTail;
uniform float wxTailHalf;
uniform vec3 wxVehicle;
uniform vec3 wxSpeed;
varying vec2 wxUV;
varying vec4 wxLight;
vec3 scatter(vec3 world){
  vec3 sky=wxSky*.94+mix(vec3(.119,.155,.191),vec3(.036,.055,.097),wxState.w);
  #ifdef CITY_NIGHT
    if(wxState.w>.001||nxRetail.y>.001)sky+=1.56*nightAir(world);
  #endif
  // Beads brighten only while crossing the moving cones. A low red
  // lobe behind the vehicle follows the stop lamps, including braking
  // in daylight. The headlamps pick up airborne streaks farther away.
  if(dot(wxVehicle,wxVehicle)>.001){
    vec2 delta=world.xz-wxCabAxis.xy;
    float ahead=dot(delta,wxCabAxis.zw);
    float side=abs(dot(delta,vec2(wxCabAxis.w,-wxCabAxis.z)))-.69;
    float h=world.y-wxBody.w-.745;
    if(ahead>1.88&&wxVehicle.x>.0){
      float d=ahead-1.88;
      vec2 f=vec2(side,h+.027*d)/vec2(.248+.212*d,.136+.124*d);
      float lamp=(1.-smoothstep(.26,2.45,dot(f,f)))/(1.+d*d*.024);
      sky+=vec3(.575,.612,.66)*lamp;
    }else if(ahead< -1.77){
      float d=-1.77-ahead;
      float lamp=1./(1.+d*d*.39+side*side*4.87+h*h*2.43);
      sky+=lamp*(wxVehicle.y*vec3(.625,.036,.017)+wxVehicle.z*vec3(.18,.181,.19));
    }
  }
  return min(sky,vec3(2.5));
}
#ifdef WX_SPRAY
 attribute vec4 wxFrom,wxLaunch;
 varying vec3 wxMist;
#else
 attribute vec4 wxSeed;
 uniform vec2 wxDrift;
 uniform float wxShelter;
 ${deckGLSL}
 #ifdef WX_ROOFS
  uniform sampler2D wxRoofs;
  uniform vec4 wxGrid;
  bool covered(vec3 p){
    vec2 uv=(p.xz-wxGrid.xy)*wxGrid.zw;
    if(min(uv.x,uv.y)<.0||max(uv.x,uv.y)>=1.)return false;
    ivec2 at=ivec2(uv*vec2(textureSize(wxRoofs,0)));
    float d=texelFetch(wxRoofs,at,0).r;
    return d*d*600.>p.y+.21;
  }
 #endif
#endif
void main(){
  // Clip dead instances and drops screened by a roof before doing any
  // light lookup. The hardware depth test also clips against fine detail.
  gl_Position=vec4(2.,2.,2.,1.);
  wxLight=vec4(0.);
  wxUV=position.xy;
  #ifdef WX_SPRAY
    wxMist=vec3(.0);
    float age=wxState.z-wxFrom.w;
    float span=min(.82,wxLaunch.y*.204);
    if(age<.0||age>=span)return;
    float phase=age/span;
    float mist=step(.58,wxLaunch.w);
    vec3 origin=wxFrom.xyz+wxLaunch.xyz*age;
    origin.y-=4.905*age*age;
    origin.xz+=wxWind*age*age*(.18+.38*mist);
    vec3 view=(viewMatrix*vec4(origin,1.)).xyz;
    if(view.z>-.37)return;
    float pixel=-2.*view.z/(projectionMatrix[1][1]*wxHeight);
    float size=mix(.004+.007*wxLaunch.w,.038+age*(.343+.143*wxLaunch.y),mist);
    float alpha=wxState.x*(1.-smoothstep(.142,1.,phase))*min(1.,size/pixel);
    vec3 lit=scatter(origin)*vec3(.763,.814,.721)+vec3(.021,.024,.031);
    wxLight=vec4(lit,alpha*mix(.443,.097,mist));
    // Stretch along the projected relative velocity. At the apex the
    // beads are nearly round. Falling beads and faster wheels fan out.
    vec3 v=mat3(viewMatrix)*(wxLaunch.xyz-wxSpeed-vec3(0.,9.81*age,0.));
    vec2 slope=v.xy-v.z*view.xy/view.z;
    float speed=length(slope);
    vec2 along=speed>.0001?slope/speed:vec2(0.,1.);
    float width=max(.974*pixel,size);
    float extent=width*(1.+.46*mist)+min(.047,.0043*speed);
    view.xy+=vec2(-along.y,along.x)*position.x*width+along*position.y*extent;
    wxMist=vec3(fract(vec2(196.81,87.43)*wxLaunch.w)+vec2(.017,-.056)*age,mist);
  #else
    // A near and a far lattice overlap with soft borders. Moving the eye
    // changes which periodic copy is visible, never the drop's trajectory.
    float nearField=step(.611,fract(wxSeed.w*29.713));
    vec3 volume=mix(vec3(47.,34.,47.),vec3(14.,11.,14.),nearField);
    float scale=fract(wxSeed.w*51.259);
    float speed=6.35+3.27*scale;
    float drag=.87+.24*wxSeed.w;
    vec3 track=vec3(wxDrift.x*drag,-speed*wxState.z,wxDrift.y*drag);
    vec3 rel=mod(wxSeed.xyz*volume+track-cameraPosition,volume)-.5*volume;
    vec3 view=mat3(viewMatrix)*rel;
    if(view.z>-.23)return;
    float range=length(rel);
    vec3 border=abs(rel)*2./volume;
    float gate=1.-smoothstep(.66,1.,max(max(border.x,border.y),border.z));
    gate*=smoothstep(wxShelter,wxShelter+1.14,range);
    gate*=mix(smoothstep(2.22,6.4,range),1.,nearField);
    if(gate<=.001)return;
    vec3 origin=cameraPosition+rel;
    if(wxBody.x>.0&&origin.y<wxBody.z&&origin.y>wxBody.w){
      vec2 dd=origin.xz-wxCabAxis.xy;
      if(abs(dot(dd,wxCabAxis.zw))<wxBody.y&&
         abs(dot(dd,vec2(wxCabAxis.w,-wxCabAxis.z)))<wxBody.x)return;
      if(wxTailHalf>.0){
        vec2 back=origin.xz-wxTail.xy;
        if(abs(dot(back,wxTail.zw))<wxTailHalf&&
           abs(dot(back,vec2(wxTail.w,-wxTail.z)))<wxBody.x)return;
      }
    }
    float localDeck=wxLid(origin);
    if(localDeck>.5)return;
    #ifdef WX_ROOFS
      if(localDeck<.0&&covered(origin))return;
    #endif
    float radius=.00102+.00166*scale;
    float pixel=-2.*view.z/(projectionMatrix[1][1]*wxHeight);
    float width=max(.93*pixel,radius);
    // Keep a little coverage when a subpixel drop crosses a bright
    // shopfront. It will still be attenuated by temporal reconstruction.
    float alpha=gate*mix(.258,.516,scale)*max(.218,min(1.,1.58*radius/width));
    #ifdef WX_ECO
      alpha*=1.31;
    #endif
    alpha*=smoothstep(.0,.28,wxState.y);
    wxLight=vec4(scatter(origin),alpha);
    // Expose each drop for about 15 ms. Camera translation changes the
    // apparent slope while accelerating, riding or flying through rain.
    vec3 fall=vec3(wxWind.x*drag,-speed,wxWind.y*drag)-wxSpeed;
    vec3 trail=mat3(viewMatrix)*fall*(.012+.007*wxSeed.w);
    vec2 axis=trail.xy*(-view.z)+trail.z*view.xy;
    axis*=inversesqrt(max(.000001,dot(axis,axis)));
    view-=trail*(.5+.5*position.y);
    view.xy+=vec2(-axis.y,axis.x)*position.x*width;
  #endif
  gl_Position=projectionMatrix*vec4(view,1.);
  #include <logdepthbuf_vertex>
}
`
const rainFragment=`
#include <common>
#include <logdepthbuf_pars_fragment>
varying vec2 wxUV;
varying vec4 wxLight;
#ifdef WX_SPRAY
  uniform sampler2D wxRelief;
  varying vec3 wxMist;
#endif
void main(){
  #include <logdepthbuf_fragment>
  #ifdef WX_SPRAY
    float falloff=max(0.,1.-dot(wxUV,wxUV));
    float alpha=falloff*(.68+.32*falloff);
    #ifdef WX_DETAIL
      if(wxMist.z>.5){
        vec4 grain=textureLod(wxRelief,wxMist.xy+wxUV*vec2(.042,.068),.0);
        alpha*=smoothstep(.20,.766,.63*grain.r+.37*grain.g)*1.12+.314;
      }
    #endif
  #else
    float width=1.-smoothstep(.06,.99,abs(wxUV.x));
    float ends=1.-smoothstep(.76,1.,abs(wxUV.y));
    float alpha=width*ends*(.81-.19*wxUV.y);
  #endif
  gl_FragColor=vec4(wxLight.rgb,wxLight.a*alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
function particles(k,u,group,spray){
 const {T}=k,g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 g.setIndex([0,1,2,0,2,3])
 const defines=spray?{WX_SPRAY:1}:{}
 const uniforms={...u}
 if(!spray&&k.eco)defines.WX_ECO=1
 if(spray&&!k.eco)defines.WX_DETAIL=1
 if(!spray&&k.roofField?.tex){
   defines.WX_ROOFS=1
   uniforms.wxRoofs={value:k.roofField.tex}
   uniforms.wxGrid={value:k.roofField.grid}
 }
 const material=new T.ShaderMaterial({
   name:spray?'Wheel spray':'Wind-driven rain',
   transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,
   // Keep the surface code underneath a transparent drop or cloud.
   blending:T.CustomBlending,blendEquation:T.AddEquation,
   blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
   blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
   vertexShader:rainVertex,fragmentShader:rainFragment,defines,uniforms
 })
 material.forceSinglePass=true
 k.night?.bind?.(material,'vertex')
 const mesh=new T.Mesh(g,material)
 mesh.name=material.name
 mesh.renderOrder=spray?7:8
 mesh.frustumCulled=false;mesh.visible=false;mesh.matrixAutoUpdate=false
 group.add(mesh)
 return mesh
}

// A fixed pool retains the actual launch position and velocity. Spray
// left at the kerb continues its arc after the wheel has turned away.
function wheelMist(k,u,mesh){
 const {T,eye}=k,count=k.eco?288:960,rnd=k.rng(70513)
 const grid=u.wxGridLocal.value,levels=u.wxDeck.value.image.data
 const stream=()=>new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
 const from=stream(),launch=stream()
 mesh.geometry.setAttribute('wxFrom',from)
 mesh.geometry.setAttribute('wxLaunch',launch)
 mesh.geometry.instanceCount=0
 let cursor=0,time=0,dt=0,born=0,last=-99,visits=0
 function wheel(x,y,z,fx,fz,side,v,rate){
   const speed=abs(v),sign=v>0?1:-1
   // The film under a bridge is mostly water carried in by traffic.
   // Match the thinner coat and smaller puddles in the pavement pass.
   if(grid.z&&x>=grid.x&&z>=grid.y&&x<grid.x+64&&z<grid.y+64){
     const roof=levels[(Math.floor(x)&63)+((Math.floor(z)&63)<<6)]
     if(roof&&y+.386<grid.w+.5*roof)rate*=.37
   }
   const qty=Math.floor(dt*rate*speed*u.wxState.value.x*(k.eco?.46:1)+rnd())
   for(let j=0;j<qty;j++){
     const age=dt*rnd()
     const across=side*(.068+.139*rnd())*min(13,speed)
     const rear=sign*(.06+.106*rnd())*speed
     const rise=(.71+min(3.01,speed*.198))*(.348+.712*rnd())
     const shift=.158*(rnd()-.5)
     from.setXYZW(cursor,x-age*fx*v-fz*shift,y,z-age*fz*v+fx*shift,time-age)
     launch.setXYZW(cursor,-fx*rear-fz*across,rise,-fz*rear+fx*across,rnd())
     if(++cursor===count)cursor=0
     born++
   }
 }
 function traffic(x,z,fx,fz,len,width,v,y,kind){
   if(abs(v)<2.48||kind==='cycle'||kind==='parked'||!Number.isFinite(y))return
   // Traffic reports the centre of each body, including a +.74 m
   // shift for the articulated cab and a -2.125 m shift for its tail.
   // Both rear axles are 2.72 m aft of the model's unshifted origins.
   const bus=kind==='bus'||kind==='trailer'
   const axle=kind==='trailer'?.595:bus?(len<5.7?3.46:2.72):len*.63
   for(let side=-1;side<=1;side+=2){
     const s=side*(bus?1.106:max(.31,width-.079))
     wheel(x-fx*axle-fz*s,y-.113,z-fz*axle+fx*s,fx,fz,side,v,4.75)
   }
   if(++visits>=(k.eco?3:8))return false
 }
 function clear(){
   if(!mesh.visible&&!mesh.geometry.instanceCount)return
   mesh.visible=false;mesh.geometry.instanceCount=0
   cursor=0;last=-99
 }
 function update(now,step){
   time=now;dt=step;born=visits=0
   const c=k.playerCar
   if(dt>.0001&&c?.active&&abs(c.speed)>1.42){
     for(let i=0;i<4;i++){
       const side=i&1?1:-1,s=.829*side,back=i<2?1.46:-1.46
       const x=c.x-c.fz*s-c.fx*back,z=c.z+c.fx*s-c.fz*back
       const y=c.roadHeight(x,z)+.026
       if(Number.isFinite(y))wheel(x,y,z,c.fx,c.fz,side,c.speed,back*c.speed>0?12.7:6.8)
     }
   }
   if(dt>.0001)k.world?.motion?.v?.nearCars?.(eye.x,eye.z,k.eco?14:22,traffic)
   if(born){
     from.needsUpdate=launch.needsUpdate=true
     mesh.geometry.instanceCount=min(count,mesh.geometry.instanceCount+born)
     last=time
   }
   mesh.visible=time-last<.84&&time>=last
 }
 return {clear,update}
}
function precipitation(k,u){
 const {T,eye}=k,group=new T.Group()
 // Exclude these transients from the static street reflection cache.
 // The live rear-view camera still sees them through its own depth test.
 group.name='Street edges · rain and spray'
 group.visible=false;group.matrixAutoUpdate=false
 k.scene.add(group)
 u.wxHeight={value:720}
 const rain=particles(k,u,group,false),spray=particles(k,u,group,true)
 const count=k.eco?5400:13760,seeds=new Float32Array(count*4),rand=k.rng(215436)
 for(let j=0;j<seeds.length;j++)seeds[j]=rand()
 rain.geometry.setAttribute('wxSeed',new T.InstancedBufferAttribute(seeds,4))
 const mist=wheelMist(k,u,spray)
 function clear(){
   if(!group.visible)return
   group.visible=rain.visible=false
   mist.clear()
 }
 function update(time,dt,shelter){
   const intensity=u.wxState.value.y
   u.wxHeight.value=k.renderer?.domElement?.height||720
   rain.visible=intensity>.001&&u.wxShelter.value<34&&(!shelter||!!rain.material.defines.WX_ROOFS)
   rain.geometry.instanceCount=Math.floor(count*(.085+.915*intensity))
   // A tyre on the lift bridge can be more than ten metres above the
   // riverbed. Use the road that supports the moving car for this gate.
   const car=k.playerCar
   const level=car?.active&&Number.isFinite(car.y)?car.y:k.height?.(eye.x,eye.z)||0
   if(shelter||eye.y-level>10.1)mist.clear()
   else mist.update(time,dt)
   group.visible=rain.visible||spray.visible
 }
 function dispose(){
   group.removeFromParent()
   for(const mesh of group.children){mesh.material.dispose();mesh.geometry.dispose()}
 }
 return {clear,update,dispose}
}
})()

})()
;
// city/wipers.js
;;(()=>{
'use strict'
// Two linked pivots at the base of the GT and yellow cab windshields.
// Model coordinates are in metres. Across the pane X points towards the
// passenger and +Z runs up the glass towards the roof.
;((host)=>{
const {min,max,sin,cos,PI}=Math
const startZ=-1.18,rake=1.162,cowl=-.014
const slices=16,hinge=.032,clip=.027,tilt=.509
// Distance along the blade, offset from its pivot, rest angle and throw.
// The shorter passenger blade travels further towards the centre.
const blades=[
  {x:-.558,h:.084,inside:.166,outside:.814,start:.011,travel:1.56},
  {x:.119,h:.081,inside:.173,outside:.654,start:.012,travel:1.91}
]
const mix=(a,b,t)=>a+(b-a)*t

// Use the actual glazing triangles, including the sedan's taller roof.
// In a given row the diagonal splits two trapezoids of different widths.
// Interpolating the correct triangle keeps the lip on the laminated pane.
function screenHeight(pane){
 const p=pane.geometry.attributes.position.array
 const row=31*3,rows=19,span=p[rows*row+2]-p[2]
 function sample(x,z){
   const f=max(0,min(rows,(z-p[2])*rows/span)),j=min(rows-1,f|0),v=f-j
   const a=j*row,b=a+row
   const wa=-p[a],wb=-p[b],w=mix(wa,wb,v)
   const i=min(29,max(0,(15*(1+x/w))|0)),u=i/15-1
   const d=x-u*w-v*wb/15
   const y=a+3*i+1
   const h=mix(p[y],p[y+row+3],v)
   const height=d>=0?h+d*15*(p[y+3]-p[y])/wa:h+d*15*(p[y+row+3]-p[y+row])/wb
   return height+min(0,z-startZ)*.139
 }
 return sample
}

// A fixed angle on a curved windshield does not describe a circle in
// local XZ. Find the projected reach of the clip first, keeping the
// distance to the pivot fixed. Fit each half of the bowed blade from
// there. The two pane profiles are solved only when the car changes.
function calibrate(height,path){
 const base=startZ+cowl/rake
 for(let j=0;j<2;j++){
   const p=blades[j],q=p.h,mid=.5*(p.inside+p.outside),span=mid-p.inside
   const y0=height(p.x,base)+hinge
   for(let i=0;i<=slices;i++){
     const a=p.start+p.travel*i/slices,c=cos(a),s=sin(a)
     let r=mid
     // The squared-length error has derivative close to twice the
     // radius after correcting for the nominal rake.
     for(let n=0;n<3;n++){
       const x=c*r-s*q,z=base+(s*r+c*q)/rake
       const dy=height(p.x+x,z)+clip*(1-.275*tilt)-y0,dz=z-base-clip*tilt
       r-=(x*x+dy*dy+dz*dz-mid*mid-q*q)/(2*mid)
     }
     const x=p.x+c*r-s*q,z=base+(s*r+c*q)/rake,y=height(x,z)
     const index=3*(j*(slices+1)+i)
     path[index+1]=r
     for(let side=-1;side<=1;side+=2){
       const target=side*span
       let d=target
       for(let n=0;n<3;n++){
         const dy=height(x+c*d,z+s*d/rake)-y
         d-=(d*d*(c*c+s*s/(rake*rake))+dy*dy-span*span)/(2*target)
       }
       path[index+1+side]=r+d
     }
   }
 }
}

// A compact set of lofted sections. Store their coordinates relative to
// the hinge. A complete sweep only needs to update one indexed buffer.
function hardware(T){
 const rest=[],colors=[],indices=[]
 function section(hex,rows,n=8){
   const offset=rest.length/3,color=new T.Color(hex)
   for(let j=0;j<rows.length;j++){
     const [along,cross,lift,half,rise]=rows[j]
     for(let i=0;i<n;i++){
       const a=(i+.5)*2*PI/n
       rest.push(along,cross+half*cos(a),lift+rise*sin(a))
       colors.push(color.r,color.g,color.b)
       const k=offset+j*n+i,l=offset+j*n+(i+1)%n
       if(j)indices.push(k-n,l-n,l,k-n,l,k)
     }
   }
   for(let j=1;j<n-1;j++){
     const end=offset+(rows.length-1)*n
     indices.push(offset,offset+j+1,offset+j,end,end+j,end+j+1)
   }
 }
 const ends=[]
 for(const p of blades){
   const a=p.inside,b=p.outside,mid=.5*(a+b),q=p.h
   // The elastomer edge contacts the glass. The steel spine above it
   // tapers towards both tips, with a wider clip at the spring joint.
   const edge=[],spine=[]
   for(let i=0;i<=16;i++){
     const t=i/16,d=mix(a,b,t),load=4*t*(1-t)
     edge.push([d,q,.00473,.00348,.00429])
     spine.push([d,q,.009+.0039*load,.0067+.0034*load,.0037+.003*load])
   }
   section(0x090d10,edge,6)
   section(0x1f262b,spine)
   section(0x272c31,[
     [mid-.038,q,.016,.008,.006],[mid-.026,q,.018,.0129,.010],
     [mid+.014,q,.019,.0129,.011],[mid+.032,q,.016,.008,.006]
   ])
   // Pressed arm, crimp and the folded return into the retaining clip.
   section(0x191f24,[
     [0,0,hinge,.016,.008],[.041,q*.079,.036,.015,.008],
     [.136,q*.237,.043,.012,.007],[mid-.089,q*.741,.042,.0087,.005],
     [mid-.045,q*.888,.038,.0078,.004],[mid,q,clip,.007,.0038],
     [mid+.008,q,.023,.007,.004]
   ])
   section(0x394248,[
     [.097,q*.157,.042,.0129,.008],[.118,q*.205,.043,.0128,.008]
   ])
   section(0x111619,[
     [-.019,0,.016,.009,.018],[-.012,0,.017,.018,.022],
     [.012,0,.017,.018,.022],[.023,0,.017,.009,.015]
   ],10)
   section(0x3d4348,[[-.007,0,.038,.006,.003],[.007,0,.038,.006,.003]])
   ends.push(rest.length)
 }
 const geometry=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(rest.length),3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',points)
 // Flat shading derives the moving face normals from the triangles in
 // the fragment shader. Only shadow bias needs a vertex normal. Use the
 // common glass normal there to keep the narrow tips stable in motion.
 const bias=new Float32Array(rest.length)
 for(let i=0;i<bias.length;i+=3){bias[i+1]=.861;bias[i+2]=-.509}
 geometry.setAttribute('normal',new T.BufferAttribute(bias,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1.121,-.824),1.01)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.455,metalness:.265,side:T.DoubleSide,flatShading:true})
 material.name='Windscreen · rubber and satin steel'
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Windscreen · tandem blades'
 mesh.receiveShadow=true
 mesh.matrixAutoUpdate=false
 const local=new Float32Array(rest)
 function pose(phase,height,path){
   const f=.5-.5*cos(2*PI*phase),out=points.array
   const station=f*slices,k=min(slices-1,station|0),u=station-k
   let i=0
   for(let j=0;j<2;j++){
     const p=blades[j],a=p.start+p.travel*f,c=cos(a),s=sin(a)
     const index=3*(j*(slices+1)+k)
     const inner=mix(path[index],path[index+3],u)
     const center=mix(path[index+1],path[index+4],u)
     const outer=mix(path[index+2],path[index+5],u)
     const mid=.5*(p.inside+p.outside),span=mid-p.inside
     const low=(center-inner)/span,high=(outer-center)/span
     for(;i<ends[j];i+=3){
       const d=local[i],w=local[i+1],lift=local[i+2]
       const r=d<.025?d:d<p.inside-.001?d*center/mid:center+(d-mid)*(d<mid?low:high)
       const x=p.x+c*r-s*w,t=cowl+s*r+c*w,z=startZ+t/rake
       // Keep the pivot in its cowl socket. The blade and spring rise
       // along the windshield normal, not vertically through the glass.
       const lean=tilt*min(1,max(0,(t+.012)*16))
       out[i]=x
       out[i+1]=height(x,z)+lift*(1.-.275*lean)
       out[i+2]=z-lift*lean
     }
   }
   points.needsUpdate=true
 }
 return {mesh,pose}
}

function CityWipers(k,group,pane,screen){
 const {mesh,pose}=hardware(k.T)
 const path=new Float32Array(6*(slices+1))
 k.inMotion?.(mesh.material)
 let glass,height,phase=1,pause=2,previous=2,disposed=false,engaged=false
 function update(dt,rain,speed,active){
   if(disposed)return
   const current=pane()
   if(!current)return
   const changed=current!==glass
   if(changed){glass=current;height=screenHeight(current);calibrate(height,path)}
   // A new shower starts immediately. Drizzle inserts a dwell between
   // complete strokes. Turning off the motor lets the crank finish.
   const last=phase,wanted=active&&rain>.036
   if(phase===1){
     const dwell=max(0,.73-rain)*2.37
     if(wanted&&(!engaged||pause>=dwell)){
       previous=pause;phase=0
     }else pause=min(2,pause+dt)
   }
   engaged=wanted
   if(phase<1){
     const rate=.699+.179*rain+.143*speed
     phase=min(1,phase+dt*rate)
     if(phase===1)pause=0
   }
   screen.y=phase
   screen.w=phase===1?pause:previous
   if(changed||last!==phase)pose(phase,height,path)
 }
 function dispose(){
   if(disposed)return
   disposed=true
   mesh.removeFromParent()
   mesh.geometry.dispose();mesh.material.dispose()
   glass=height=null
 }
 update(0,0,0,false)
 group.add(mesh)
 return {update,dispose,path}
}
// Invert the same linkage on the exterior pane to find each drop's last
// blade crossing. The outward and return strokes share one crank phase.
CityWipers.glsl=`
uniform vec3 wxReach[${2*(slices+1)}];
float wxPass(vec2 p,vec4 blade,vec2 motion,int start){
  p-=vec2(blade.x,${cowl});
  float r=sqrt(max(.00001,dot(p,p)-blade.y*blade.y));
  if(r<blade.z-.04||r>blade.w+.04)return .0;
  float angle=atan(p.y,p.x)-atan(blade.y,r);
  float a=(angle-motion.x)/motion.y;
  if(a<.0||a>1.)return .0;
  float u=a*${slices}.;
  int j=min(${slices-1},int(u));
  vec2 limits=mix(wxReach[start+j].xz,wxReach[start+j+1].xz,u-float(j));
  float edge=min(r-limits.x,limits.y-r);
  if(edge<-.004)return .0;
  float first=.1591549431*acos(clamp(1.-2.*a,-1.,1.));
  float phase=wxGlass.y,age=phase-first;
  if(phase>=1.-first)age=phase-1.+first;
  else if(age<.0)age=phase+wxGlass.w+first;
  if(phase>=1.)age+=wxGlass.w;
  return smoothstep(-.004,.004,edge)*(1.-smoothstep(.051,.536,age*(.56+.69*wxState.y)));
}
float wxSwept(vec2 p){
  return max(${blades.map((b,j)=>'wxPass(p,vec4('+[b.x,b.h,b.inside,b.outside].join(',')+'),vec2('+b.start+','+b.travel+'),'+j*(slices+1)+')').join(',')});
}`
host.CityWipers=CityWipers
})(typeof window==='undefined'?globalThis:window)

})()
;
// city/parking.js
;;(()=>{
'use strict'
// Curbs are measured once against the packed geometry. Only the records
// belonging to a resident traffic lane ever become live vehicle objects.
;((host)=>{
 const {round,PI}=Math
 const colors=[
   0x12161d,0x32383d,0x565e66,0x252b35,0x909599,0xc1c4c5,0xe6e6e4,0xf6f4ed,
   0x101317,0x181b21,0x3e4c58,0x25374d,0x102b46,0x355974,0x546d83,0x708a96,
   0x112f2d,0x324b3e,0x51635a,0x93988c,0x413630,0x756256,0xa6a193,0xc2b39f,
   0x561521,0x6e2023,0x94362a,0xaf231c,0x93492c,0xb97938,0x6d625a,0x9c9b9a,
   0xe4e6e4,0xeeeae3,0xd8d8d0,0xbbbdbb,0x233c58,0x413228,0xffb000,0x202d3b
 ]
 const hash=(x,z)=>(round(x*100)*37+round(z*100))&65535
 const key=id=>id>=93000?16384+id-93000:id
 function decode(data){
   const view=ArrayBuffer.isView(data)?new DataView(data.buffer,data.byteOffset,data.byteLength):new DataView(data)
   if(view.getUint32(0,true)!==0x31465243)throw Error('Unknown curb survey format')
   const offset=new Uint32Array(17408)
   let count=0
   for(let at=4;at<view.byteLength;){
     const id=view.getUint16(at,true),n=view.getUint8(at+4)
     if(!n||!id||id>=offset.length||offset[id])throw Error('Invalid curb group')
     offset[id]=at+2;count+=n;at+=5+8*n
     if(at>view.byteLength)throw Error('Truncated curb survey')
   }
   return {count,has:id=>!!offset[key(id)],each(r,visit){
     const code=key(r.id),at=offset[code]
     if(!at||view.getUint16(at,true)!==hash(r.x,r.z))return
     const n=view.getUint8(at+2)
     for(let i=0,p=at+3;i<n;i++,p+=8){
       const shell=view.getUint8(p+6),color=colors[view.getUint8(p+7)]
       const x=r.x+view.getInt16(p,true)*.01,z=r.z+view.getInt16(p+2,true)*.01
       const a=view.getInt16(p+4,true)*PI/32768
       if(shell>13||color===undefined)continue
       visit(r,x,z,a,shell,color,i)
     }
   }}
 }
 function nightTracks(data){
   const view=ArrayBuffer.isView(data)?new DataView(data.buffer,data.byteOffset,data.byteLength):new DataView(data)
   if(view.getUint32(0,true)!==0x31474c4e)throw Error('Unknown night track format')
   const count=view.getUint16(4,true)
   if(!count||view.byteLength!==6+count*9)throw Error('Incomplete night tracks')
   return {count,each(visit){
     for(let i=0,p=6;i<count;i++,p+=9){
       const x=view.getInt16(p,true)*.125,z=view.getInt16(p+2,true)*.4-7300
       const dx=view.getInt16(p+4,true)*.125,dz=view.getInt16(p+6,true)*.125
       visit(x,z,dx,dz,view.getUint8(p+8),i)
     }
   }}
 }
 let request,avenues
 async function read(file,parse){
   const data=await fetch('data/'+file+'.bin')
   if(!data.ok)throw Error(file+'.bin '+data.status)
   const plain=data.body.pipeThrough(new DecompressionStream('gzip'))
   return parse(await new Response(plain).arrayBuffer())
 }
 const api={decode,load:()=>request??=read('curb-fleet',decode),hash,key,colors,
   nightTracks,avenues:()=>avenues??=read('night-lanes',nightTracks)}
 host.CityParking=api
 if(typeof module==='object')module.exports=api
})(typeof window==='undefined'?globalThis:window)

})()
;
// city/tours.js
;;(()=>{
'use strict'
;(()=>{
const {min,max,abs,sqrt,hypot,atan2,floor,ceil}=Math
// These three southbound sightlines lie on actual, continuous through
// lanes. Coordinates refer to the street and landmark meshes in the
// city model. Heights above paving look at the facade from a back seat.
function route(name,start,end,places){
 const [x,z]=start,dx=end[0]-x,dz=end[1]-z,length=hypot(dx,dz)
 const fx=dx/length,fz=dz/length,yaw=atan2(fx,-fz)
 const stations=places.map(([label,X,Z,h,detail,guide])=>({
   label,x:X,z:Z,h,detail,guide,at:(X-x)*fx+(Z-z)*fz,
   side:(Z-z)*fx-(X-x)*fz>0?'right':'left'
 }))
 const goal={label:stations.at(-1).label,x:end[0],z:end[1],yaw,fx,fz}
 const legs=[[x,z,goal.x,goal.z,0,length]]
 return {name,stations,start:{x,z,yaw,fx,fz},goal,length,legs}
}
const routes=[
 route('Fifth Avenue',[-475.548,-5147.776],[-429.029,-4411.107],[
   ['The Plaza Hotel',-546.8,-5140,20,'The green roof',0],
   ['Bergdorf Goodman',-484.1,-5065,7,'Display windows'],
   ['Tiffany & Co.',-448.2,-4992.3,11.55,'The Atlas clock',1],
   ['St. Regis',-437,-4835.3,14,'Five tall bays'],
   ['Saint Thomas Church',-455.9,-4724,11,'Carved stone arches',2],
   ['St. Patrick’s Cathedral',-407.2,-4499.6,30,'Twin spires',3],
   ['Rockefeller Center',-483.9,-4410.8,5,'Channel Gardens']
 ]),
 route('Museum Mile',[-647.303,-7932.24],[-591.223,-7045.085],[
   ['Jewish Museum',-628.2,-7881,10,'Warburg Mansion',0],
   ['Cooper Hewitt',-605.9,-7736,8,'Garden walls',1],
   ['Heavenly Rest',-614.7,-7674,10,'The stone portal'],
   ['Guggenheim Museum',-607.1,-7572,10,'The spiral rotunda',2],
   ['Neue Galerie',-594.8,-7352,8,'The corner mansion'],
   ['The Met',-628.5,-7044,9,'The main staircase',3]
 ]),
 route('Central Park West',[-1441.063,-6795.761],[-1399.215,-6126.941],[
   ['Natural History',-1475.5,-6741.1,16,'The main entrance',0],
   ['77th Street wing',-1463.2,-6638.3,17,'Garden trees'],
   ['The San Remo',-1426.63,-6374.97,53.6,'Upper terraces',1],
   ['The Langham',-1422,-6293.8,6,'Entrance canopy'],
   ['The Dakota',-1416,-6213,16,'Iron balconies',2],
   ['The Majestic',-1412.1,-6136.4,13,'Art Deco windows',3]
 ])
]
const hold=new Set(['KeyZ','Space'])
const toLane=(p,s)=>(s.x-p.x)*p.fx+(s.z-p.z)*p.fz
function create(k,driver,index){
 const spec=routes[index],s=driver.state
 const {start,stations,length}=spec
 const throttle=new Set(['KeyW','KeyZ'])
 const q={spec,phase:'spawn',index:0,here:0,distance:length,sight:null,
  auto:false,focused:false,blocked:false,reason:'',dwell:0,clock:0,leaving:0,ready:0}
 let dropping=null,focus=null,bar=null,between=false
 let boarded=false,requested=false,greenAt=0,checkAt=0,until=0,obstruction=0
 function gaze(){
   const target=q.auto&&q.sight&&q.visible&&q.phase!=='leaving'?q.sight:null
   const road=q.auto&&!target&&q.phase==='tour'
   if(focus===target&&between===road)return
   focus=target;between=road;q.focused=!!target
   if(!target){k.tourLook?.(null,road);return}
   const {x,z,h,label}=target
   k.tourLook?.({x,z,y:(k.height?.(x,z)||0)+h,label})
 }
 function observe(){
   q.here=toLane(start,s)
   q.distance=max(0,length-q.here)
   while(q.index<stations.length-1&&q.here>stations[q.index].at+14)q.index++
   q.sight=stations[q.index]
   q.ahead=q.sight.at-q.here
   q.visible=q.ahead<108&&q.ahead> -49
   gaze()
 }
 function focusNext(){
   q.auto=!q.auto
   gaze()
 }
 function freeLook(){
   q.auto=false
   gaze()
 }
 function stop(){
   if(requested)return
   requested=true
   if(q.phase==='boarding'&&k.cabView?.reverseEntry?.()){
     q.phase='leaving';q.leaving=q.clock
     return
   }
   const v=max(0,s.speed)
   dropping=min(length,toLane(start,s)+(v>.17?v*v/4.72+1.36:0))
   freeLook()
   q.phase='stopping'
 }
 // Look beyond the GT's emergency braking range. Allow a walking person
 // to cross in front of the car while it still has room to slow gently.
 let crossing=Infinity,queue=Infinity
 function person(x,z,ux,uz,pace,y){
   const ahead=(x-s.x)*s.fx+(z-s.z)*s.fz
   if(ahead<2.2||abs(y-s.y)>1.58)return
   const side=(z-s.z)*s.fx-(x-s.x)*s.fz
   if(abs(side)>5)return
   const along=(ux*s.fx+uz*s.fz)*pace,lateral=(uz*s.fx-ux*s.fz)*pace
   const gap=max(0,ahead-4.16),time=min(2.74,gap/max(1.5,s.speed-along))
   if(abs(side+lateral*time)>1.37)return
   crossing=min(crossing,max(0,gap+along*time))
 }
 function traffic(x,z,ux,uz,l,r,pace,y){
   const dot=ux*s.fx+uz*s.fz
   if(dot<.972||pace*dot>s.speed+1.75||abs(s.y-y)>1.75)return
   const offset=(z-s.z)*s.fx-(x-s.x)*s.fz
   if(abs(offset)>.89+r)return
   const gap=(x-s.x)*s.fx+(z-s.z)*s.fz-l*dot-2.465
   if(gap<0)return
   // Match a leading vehicle by allowing for its own stopping distance.
   const lead=max(0,pace*dot)
   queue=min(queue,gap-.95+lead*lead/4.6)
 }
 function keys(){
   if(k.cabView?.boarding||k.cabView?.leaving)k.cabView.prepareDoor?.()
   if(!s.active||!s.tour||s.boarding||q.blocked)return hold
   if(q.phase!=='tour'&&q.phase!=='stopping')return hold
   const v=max(0,s.speed)
   // Brake at the actual stop bar. The traffic manager also checks
   // cross traffic, downstream queues and the amber clearance window.
   bar=k.world.motion?.v?.approach?.(s,55)
   const red=bar&&!bar.clear
   const gap=red?bar.distance-1.55:Infinity
   const left=(dropping??length)-toLane(start,s)-1.18
   crossing=queue=Infinity
   k.world.motion?.p?.nearPeds?.(s.x,s.z,30,person)
   k.world.motion?.v?.nearCars?.(s.x,s.z,33,traffic)
   const space=max(0,min(left,gap,crossing,queue))
   if(v<.2&&space<.7)return hold
   // Ease past a landmark at 18 mph, returning to 22 mph between sights.
   const show=min(1,max(0,min((49-q.ahead)/23,(q.ahead+13)/14)))
   const cruise=10-1.87*show*show*(3-2*show)
   // A 2.3 m/s² stop has speed sqrt(2*a*space). Anticipate the next
   // speed along that curve, then taper off at walking pace. The GT
   // can still demand stronger braking at a crosswalk or a bus ahead.
   const ease=1.47*(sqrt(4.6*space)-v)-2.3
   let request=min(2.18,1.26*(cruise-v),ease,1.77*(1.85*space-v))
   const dt=min(.067,s.dt||.04),current=s.accel||0
   if(v*v<=space*6)request=max(request,current-5.6*dt)
   throttle.acceleration=min(request,current+4.1*dt)
   return throttle
 }
 function update(dt){
   q.clock+=dt
   if(!s.active||s.boarding)return
   observe()
   if(q.phase==='spawn'){
     q.phase='ready';q.ready=q.clock
     const lateral=abs((s.z-start.z)*start.fx-(s.x-start.x)*start.fz)
     q.blocked=lateral>1.44||abs(q.here)>27||s.fx*start.fx+s.fz*start.fz<.998
     if(!q.blocked&&k.cabView?.beginEntry?.(driver))q.phase='boarding'
   }
   if(q.phase==='boarding'){
     if(k.cabView?.boarding)return
     q.phase='ready';q.ready=q.clock;boarded=true
   }
   if(q.phase==='ready'&&q.clock-q.ready>(boarded?.72:1.62)&&!q.blocked)q.phase='tour'
   if(q.phase!=='tour'&&q.phase!=='stopping')return
   const moving=abs(s.speed)>.12||abs(s.drift)>.08||abs(s.spin)>.065
   q.dwell=moving?0:q.dwell+dt
   q.reason=q.dwell>.46?(bar&&!bar.clear&&bar.distance<34?bar.reason:
     crossing<1?'pedestrian':s.stopped||'traffic'):''
   q.green=0
   if(q.reason==='signal'&&k.signalPhase){
     const now=k.world.motion.v.clock
     if(Number.isFinite(now)){
       if(greenAt<=now){
         for(let i=1;i<92;i++){
           if(k.signalPhase(floor(now)+i)===bar.axis){greenAt=floor(now)+i;break}
         }
       }
       q.green=max(0,ceil(greenAt-now))
     }
   }else greenAt=0
   if(q.dwell>.17){
     if(requested){
       // A passing bus can cover a clear landing for a second or two.
       // Keep the door shut until its tail clears the walking corridor.
       if(!until)until=q.clock+3.6
       if(q.clock<until&&driver.passengerLanding){
         q.reason='door'
         if(q.clock<checkAt)return
         checkAt=q.clock+.13
         if(!driver.passengerLanding())return
       }
       q.phase='leaving';q.leaving=q.clock
       return
     }
     if(q.distance<2.4){q.phase='complete';return}
   }
   // A full intersection can cost a whole green phase. Count only a
   // continuous obstruction between signals as a blocked route.
   obstruction=moving||q.reason==='signal'?0:obstruction+dt
   if(obstruction>80)q.blocked=true
 }
 function release(){
   // A menu jump can replace this tour while its rear door is moving.
   if(k.cabView?.boarding||k.cabView?.leaving)k.cabView.close?.()
   freeLook()
 }
 return Object.assign(q,{keys,update,stop,focusNext,freeLook,release})
}
function describe(p){
 const v={top:'Taxi tour',value:p.spec.name,title:'Finding a cab',shape:'window',
   sub:'Preparing the route',j:'',k:'Get out',note:'',fill:null}
 if(p.phase==='spawn')return v
 if(p.phase==='boarding'){
   v.title='Getting in';v.sub='Right rear door';v.k='Cancel ride'
   return v
 }
 if(p.phase==='leaving'||p.phase==='stopping'){
   v.title=p.phase==='leaving'?'Getting out':'Stopping the cab'
   v.sub=p.phase==='leaving'?'Watch your step':p.reason==='door'?'Waiting for a clear door':'Waiting for a safe stop'
   v.k='';return v
 }
 if(p.blocked){
   v.title='Lane blocked';v.sub='Try another tour'
   v.j='Next tour';return v
 }
 if(p.phase==='complete'){
   v.title=p.spec.goal.label;v.shape='check';v.sub='End of the ride'
   v.j='Next tour';v.fill=1
   return v
 }
 v.j=p.auto?'Free look':'Follow sights'
 if(p.phase==='ready'&&!p.auto){
   v.title='Window seat';v.sub='Drag to look  ·  C for views'
   return v
 }
 const sight=p.sight
 v.top='Taxi tour  ·  '+(p.index+1)+' / '+p.spec.stations.length
 v.title=sight.label
 const side=sight.side==='right'?'Right':'Left'
 v.sub=p.visible?side+'  ·  '+sight.detail:'Ahead on your '+sight.side
 v.note=p.reason==='signal'?(p.green?'Light turns green in '+p.green+' s':'Waiting for green'):p.reason==='crossing'||p.reason==='pedestrian'?'Yielding at the crossing':
   p.reason?'Waiting in traffic':''
 v.fill=max(0,min(1,p.here/p.spec.length))
 return v
}
const api={routes,create,describe}
if(typeof module==='object'&&module.exports)module.exports=api
if(typeof window!=='undefined')window.CityTours=api
})()


})()
;
// city/taxiRider.js
;// Rear-seat choreography. Time comes from the pause-aware fare, and
// positions from the actual pavement, door sockets and sprung seat.
// No timers, hidden render rig or extra scene traversal.
;(()=>{
'use strict'
const {abs,min,max,sin,cos,atan2,hypot,ceil,floor,exp}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const mix=(a,b,t)=>a+(b-a)*t
const delta=(from,to)=>atan2(sin(to-from),cos(to-from))
const facing=a=>atan2(a.fx,a.fz)
const heading=(a,b)=>atan2(b.x-a.x,b.z-a.z)
const speedIntegral=t=>t*t*t*(1-.5*t)
const dist=(p,q)=>hypot(q.x-p.x,q.z-p.z)

function prepare(a,job){
  // Pick voice and wardrobe at dispatch. The same face and voice must
  // exist even before streaming makes this actor visible to the camera.
  const seed=job.seed|0,n=(Math.imul(seed^0x2129,0x9e3779b1)>>>0)
  const outfit=[0,5,4,1,8,5][(n>>>8)%6]
  a.seed=seed;a.voice=outfit%2?'female':'male'
  a.speakingUntil=0;a.speakingLevel=undefined;a.speakingCue=null
  a.taxi={outfit,rush:job.rush,hail:1,glance:0,speech:0,mouth:0,smile:0,look:0,
    nod:0,hand:0,lean:0,roll:0,tilt:0,raise:0,brace:0,turn:0,footPhase:0,walk:null,
    lastHit:-10,lastLine:-10,lastEvent:'',lines:{},moving:0,clock:0,
    askAfter:Infinity,reply:'',replyAt:-10,phrase:null,average:0,accentAt:-10,accent:0}
  return a
}
function cue(k,q,event){
  const a=q.actor,r=a?.taxi
  if(!r)return
  if(event==='clear'){
    k.fareVoice?.(event,q,a)
    a.speakingUntil=0;a.speakingLevel=undefined;a.speakingCue=null
    return
  }
  if(event==='hit'){
    if(q.clock-r.lastHit<3.2)return
    r.lastHit=q.clock
  }else if(r.lines[event])return
  if(event==='ride')r.askAfter=q.clock+2.35
  if(event==='arrive'||event==='hit')r.reply=''
  r.lines[event]=true
  r.lastLine=q.clock;r.lastEvent=event
  k.fareVoice?.(event,q,a)
}

// Time the turn before putting weight on the first foot. Smooth the
// shoulders through bends while the feet stay in the verified corridor.
// A 10 cm corner cut has at most 5 cm deviation, inside its 65 mm pad.
function track(path,road,duration,entry,exit){
  const points=[]
  let length=0
  for(const p of path){
    const prev=points.at(-1),d=prev?dist(prev,p):0
    if(prev&&d<.0001)continue
    length+=d
    points.push({x:p.x,z:p.z,at:length,y:p.y})
  }
  if(points.length===1)points.push({...points[0]})
  let yaw=entry
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i]
    p.length=q.at-p.at
    p.yaw=yaw+=delta(yaw,heading(p,q))
    p.dx=sin(yaw);p.dz=cos(yaw)
  }
  const first=points[0],last=points.at(-2),goal=exit==null?yaw:yaw+delta(yaw,exit)
  const startTurn=min(duration*.287,.087+.159*abs(first.yaw-entry))
  const endTurn=exit==null?0:min(duration*.252,.079+.132*abs(goal-yaw))
  const run=duration-startTurn-endTurn
  const ramp=min(.337,run*.43)
  const pace=length/(run-ramp)
  for(let i=1;i<points.length-1;i++){
    const p=points[i],prev=points[i-1]
    p.bend=min(.099,.46*min(p.length,prev.length))
    p.turn=min(min(p.length,prev.length)*.48,pace*(.125+.086*abs(p.yaw-prev.yaw)))
  }
  // The cab floor is not street grade. Sample ledges once, then ease
  // the pelvis through a step as each sole finds its own tread.
  const n=max(2,ceil(length/.091)),floors=new Float64Array(n+1)
  let j=0
  for(let i=0;i<=n;i++){
    const d=length*i/n
    while(j<points.length-2&&points[j+1].at<d)j++
    const p=points[j],u=d-p.at
    // The departure survey already sampled these short edges at grade.
    floors[i]=path.surveyed?mix(p.y,points[j+1].y,u/(p.length||1)):
      road(p.x+p.dx*u,p.z+p.dz*u)
  }
  if(Number.isFinite(first.y))floors[0]=first.y
  if(Number.isFinite(points.at(-1).y))floors[n]=points.at(-1).y
  return footsteps({points,first,last,startTurn,endTurn,length,duration,entry,goal,run,ramp,pace,
    floors,n,at:0,height,planted,hip,next:{}})
}
function height(d){
  const z=clamp(d/(this.length||1))*this.n
  const j=min(this.n-1,floor(z))
  return mix(this.floors[j],this.floors[j+1],z-j)
}
// A footfall is fixed in the street frame through the entire stance.
// Fit a whole number of half-strides between the two stationary marks.
// This also gives a plausible short step if a door is near the curb.
function footsteps(w){
  const {points,length}=w
  const count=max(1,Math.round(length/.586))
  const marks=[]
  let j=0
  for(let i=0;i<=count;i++){
    const d=length*i/count
    while(j<points.length-2&&points[j+1].at<d)j++
    const p=points[j],u=d-p.at
    const yaw=p.yaw,stop=!i||i===count
    marks.push({x:p.x+p.dx*u,z:p.z+p.dz*u,y:stop?w.height(d):max(w.height(d-.043),w.height(d+.126)),yaw,stop})
  }
  w.marks=marks;w.count=count
  w.targets=[{},{}]
  return w
}
// Turn on one shoe at a time before starting, and again at the door.
// The swing ends over the next surveyed tread before the heel settles.
function footprint(w,i,s,h,width,p){
  const m=w.marks[i]
  let angle=m.yaw,lift=0,spread=0
  if(m.stop){
    const from=i?w.last.yaw:w.entry,to=i?w.goal:w.first.yaw
    const rotation=to-from
    const t=i?1-(w.duration-w.time)/(w.endTurn||1):w.time/(w.startTurn||1)
    const phase=s*rotation>0?ease(t/.721):ease((t-.279)/.721)
    const arc=sin(Math.PI*phase)*clamp(abs(rotation)/.919)
    angle=from+rotation*phase;lift=.046*arc;spread=.052*arc
  }
  const a=s*(width*(m.stop?.094:.075)+spread),f=m.stop?s*.052*h:0
  const dx=sin(angle),dz=cos(angle)
  p.x=m.x+a*dz+f*dx;p.z=m.z-a*dx+f*dz
  p.y=m.y;p.yaw=angle+s*(m.stop?.107:.074);p.lift=lift
  return p
}
function planted(s,h,width){
  const index=s>0?1:0
  const progress=this.count*this.at/(this.length||1)
  const last=2*floor((progress+index+.49)/2)-index
  const start=max(0,last+.588),end=min(this.count,last+1.51)
  const p=footprint(this,max(0,last),s,h,width,this.targets[index])
  p.pitch=0;p.support=p.lift<.0001
  if(last<this.count&&progress>start){
    const q=footprint(this,min(this.count,last+2),s,h,width,this.next)
    const t=clamp((progress-start)/max(.001,end-start)),flight=ease(t)
    const arc=sin(Math.PI*t)
    p.x=mix(p.x,q.x,flight);p.z=mix(p.z,q.z,flight)
    p.y=mix(p.y,q.y,ease(q.y>p.y?t/.585:(t-.334)/.666))
    p.yaw+=delta(p.yaw,q.yaw)*flight
    p.pitch=arc*(.081+.349*cos(Math.PI*t))
    p.lift=mix(p.lift,q.lift,flight)+arc*(.096*h+.032*abs(q.y-p.y))
    p.support=false
  }
  p.y+=.064*h+.001+p.lift
  return p
}
// At a kerb the new heel lands almost half a step ahead of the
// pelvis. Load the downhill knee before contact and delay coming
// up until the trailing foot leaves the gutter. Smooth the reach
// limit so that knee extension never snaps through fully straight.
function hip(x,y,z,dx,dz,h,width){
  const span=.883*h
  for(let s=-1;s<=1;s+=2){
    const p=this.planted(s,h,width)
    const rx=x+.094*s*width*dz-p.x,rz=z-.094*s*width*dx-p.z
    const excess=y-p.y-Math.sqrt(max(.16,span*span-rx*rx-rz*rz))
    y-=.5*(excess+Math.sqrt(excess*excess+.000189))
  }
  return y
}
function follow(a,w,time){
  const {points,first,last,startTurn,endTurn,length,duration,entry,goal,run,ramp,pace}=w
  const t=clamp(time-startTurn,0,run)
  const tau=min(t,run-t)/ramp
  const d=w.at=tau>=1?(t-.5*ramp)*pace:
    t<ramp?ramp*pace*speedIntegral(tau):length-ramp*pace*speedIntegral(tau)
  let j=0
  while(j<points.length-2&&points[j+1].at<d)j++
  const p=points[j],q=points[j+1],u=d-p.at
  let yaw=p.yaw,x=p.x+p.dx*u,z=p.z+p.dz*u
  const corner=u<p.turn?p:p.length-u<q.turn?q:null
  if(corner){
    const prev=points[corner===p?j-1:j]
    const {at,bend:r,turn}=corner,offset=d-at
    yaw=mix(prev.yaw,corner.yaw,ease(.5+.5*offset/turn))
    if(abs(offset)<r){
      const f=.5+.5*offset/r,before=(1-f)*(1-f),after=f*f
      x=corner.x+r*(after*corner.dx-before*prev.dx)
      z=corner.z+r*(after*corner.dz-before*prev.dz)
    }
  }
  if(a.taxi)a.taxi.turn=0
  if(d<min(.49,first.length*.44)){
    const phase=clamp(time/(startTurn+.52*ramp))
    if(a.taxi&&phase<1){a.taxi.turn=yaw-entry;a.taxi.footPhase=phase}
    yaw=mix(entry,yaw,ease(phase))
  }
  if(endTurn&&length-d<min(.49,last.length*.44)){
    const phase=clamp(1-(duration-time)/(endTurn+.52*ramp))
    if(a.taxi&&phase>0){a.taxi.turn=goal-yaw;a.taxi.footPhase=phase}
    yaw=mix(yaw,goal,ease(phase))
  }
  w.time=time;w.gait=(.252+.5*w.count*d/(length||1))%1
  const blend=ease(min(d,length-d)/.265)
  const y=w.height(d)
  const tread=w.height(d-.238)+w.height(d+.238)+2*(w.height(d-.113)+w.height(d+.113))
  a.x=x;a.y=mix(y,(tread+2*y)*.125,blend);a.z=z
  a.fx=sin(yaw);a.fz=cos(yaw)
  a.distance=d;a.pace=pace*ease(tau)
  a.mode=a.pace>.002?'walk':'idle';a.fade=1
  a.rearSeat=false;a.seatBlend=0;a.doorReach=a.sill=null
  if(a.taxi)a.taxi.walk=w
}
function approach(tr,seat,t,road){
  const a=tr.actor
  if(!tr.track){
    const angle=atan2(seat.fx,-seat.fz)-.894
    const handle=atan2(sin(angle),-cos(angle))
    tr.track=tr.inbound?track(tr.path,road,tr.walkTime,tr.startYaw,handle):
      track(tr.path.slice().reverse(),road,tr.walkTime,handle,null)
  }
  follow(a,tr.track,tr.inbound?t:tr.walkTime-t)
}

// Each row marks an end word in the recorded take, approximate start,
// eye line, open-palm emphasis and smile. Looking briefly away to recall
// a detail lets the rider turn back to the driver for the punch line.
// Strings come from the selected bank and are never guessed on mute.
const stories={
  f:[
    [[7,0,.77,.39,.22],[11,.33,-.39,.087,.32],[17,.51,.19,.43,.46],[21,.76,.81,.68,.72]],
    [[7,0,.55,.33,.27],[9,.397,.84,.67,.22],[17,.601,.58,.53,.69]]
  ],
  m:[
    [[8,0,.61,.31,.39],[12,.319,-.25,.11,.28],[17,.524,.75,.51,.44],[21,.783,.87,.69,.76]],
    [[3,0,.69,.23,.17],[9,.227,-.29,.42,.24],[15,.511,.52,.34,.29],[17,.767,.83,.64,.52]]
  ]
}
function phrasing(c,key){
  const shape=stories[key]?.[c.choice]
  if(!shape||!c.text)return []
  const words=c.text.split(/\s+/)
  if(words.length!==shape.at(-1)[0])return []
  const rows=[]
  let i=0
  for(const [end,point,look,hand,smile] of shape){
    const nominal=c.duration*point
    let at=nominal
    if(i&&c.levels&&c.hz){
      // Find a breath in a narrow window. Prefer a slightly less quiet
      // boundary to moving a caption too far from the phrase it starts.
      let best=Infinity
      const frame=Math.round(c.hz*(c.start+nominal))
      for(let j=-26;j<=26;j++){
        const k=frame+j,L=c.levels
        const score=L[k]+.6*(L[k-2]+L[k+2])+.18*(L[k-4]+L[k+4])+.00069*j*j
        if(score<best){best=score;at=nominal+j/c.hz}
      }
    }
    rows.push({at,look,hand,smile,text:words.slice(i,end).join(' ')})
    i=end
  }
  return rows
}
// Keep a one-shot reaction in the taxi's own pause-aware clock. These
// are silent gestures, independent of the audio-driven mouth and brows.
function react(q,kind){
  const r=q.actor?.taxi
  if(!r)return
  r.reply=kind;r.replyAt=q.clock
}

// Speech follows the playback envelope when one is available. Brows,
// eye contact and hands anticipate and outlast individual syllables.
function expression(a,clock,dt){
  const r=a.taxi
  r.clock=clock
  const remaining=(a.speakingUntil||0)-clock
  const now=clock-r.lastLine
  const spoken=remaining>0
  const sound=spoken?Number.isFinite(a.speakingLevel)?clamp(a.speakingLevel):
    clamp(.417+.272*sin(17.47*clock)+.248*sin(26.96*clock)):0
  r.mouth=mix(r.mouth,sound,1-exp(-dt*(sound>r.mouth?47:28)))
  r.speech=mix(r.speech,+spoken,1-exp(-dt*(spoken?10:5)))
  r.phrase=null
  const c=a.speakingCue
  if(spoken&&c?.event==='ride'){
    const rows=c.phrases??=phrasing(c,a.voice[0])
    const t=c.duration-remaining
    let i=0
    while(i+1<rows.length&&rows[i+1].at<=t)i++
    r.phrase=rows[i]
    r.askAfter=max(r.askAfter,a.speakingUntil+.67)
  }
  const prior=r.smile,courtesy=r.lastEvent==='leave'||r.lastEvent==='sit'
  const greeting=ease(now/.22)*(1-ease((now-.83)/.55))
  r.smile=(courtesy?.544:.149)*max(greeting,r.speech)-.31*r.brace
  r.nod=.149*ease((now-.214)/.143)*(1-ease((now-.378)/.283))+
    r.speech*(.031*sin(clock*7.67)+.022*sin(clock*4.56))
  if(r.phrase){
    // A stressed syllable leads a small nod. Ignore nearby peaks
    // on the same word to avoid bobbing on every vowel.
    if(sound>r.average+.17&&clock-r.accentAt>.337){
      r.accentAt=clock;r.accent=.32+.68*sound
    }
    r.average=mix(r.average,sound,1-exp(-dt*5.32))
    const age=clock-r.accentAt
    const beat=r.accent*ease(age/.117)*(1-ease((age-.117)/.258))
    r.nod+=.104*beat-.019*r.phrase.hand
    r.smile=r.phrase.smile*r.speech
  }
  r.smile=mix(prior,r.smile,1-exp(-dt*11))
}

function alignCabin(a,s){
  const r=a.taxi
  if(!r)return
  const seat=a.rearSeat&&a.mode==='seated'
  if(!seat)r.tilt=0
  else {
    // Preserve the full seated transform over speed humps and banking.
    // Blend only while the shoes are actually climbing over the jamb.
    r.tilt=ease(((a.sill?.u??1)-.71)/.29)
    r.pitch=s.pitch||0;r.bank=s.roll||0;r.yaw=atan2(s.fx,-s.fz)
  }
}
function update(k,q,s,dt,placed=false){
  const a=q.actor,r=a?.taxi
  if(!r)return
  const pickup=q.phase==='pickup',inside=q.phase==='ride',door=q.tr
  if(pickup){
    const distance=dist(a,s)
    // Follow the real cab rather than pointing at a fixed compass
    // bearing. Ease the arm down when the driver has taken the fare.
    if(distance<15.8)cue(k,q,'hail')
    const wave=ease((sin(q.clock*1.548+a.seed)+.71)/1.16)
    r.hail=distance<26?1:.23+.77*wave
  }
  const speed=abs(s.speed||0)
  if(inside){
    if(speed>1.7)r.moving+=dt
    const impact=s.impact
    const hit=impact?.id&&impact.id!==q.trip.event&&impact.normalSpeed>1.1
    if(hit||s.roadCount>q.trip.roads){
      r.brace=1
      cue(k,q,'hit')
    }else if(r.moving>3.15&&q.clock-r.lastHit>4&&q.distance>31){
      cue(k,q,'ride')
    }
  }
  expression(a,q.clock,dt)
  const seat=a.rearSeat&&a.mode==='seated'
  const calm=inside||seat&&door&&!door.inbound
  const ready=inside?ease((q.trip.time||0)/.56):
    seat&&door?1-ease(door.elapsed/.273):0
  const now=q.clock-r.lastLine
  // The driver sits diagonally forward on the left. Look at them on
  // entry, when talking and at the stop. Scan the sidewalk otherwise.
  const response=ease(now/.276)*(1-ease((now-1.43)/.75))
  const speaking=max(response,r.speech)
  const replyAge=q.clock-r.replyAt
  const reply=inside&&r.reply&&replyAge<1.68&&r.brace<.06&&!r.phrase?
    ease(replyAge/.298)*(1-ease((replyAge-.87)/.81)):0
  let look=0
  if(pickup){
    const x=s.x+s.fz*.365-a.x,z=s.z-s.fx*.365-a.z
    look=clamp(delta(facing(a),atan2(x,z)),-1.01,1.01)
  }else if(calm){
    const window=ease((sin(q.clock*.513+a.seed)+.077)/.884)
    const stop=+(!q.via&&q.distance<15&&speed<3)
    look=mix(-.873*window,r.phrase?.look??.71,max(speaking,stop*ease((3-speed)/3)))
    if(reply){
      const miss=r.reply==='miss',thank=r.reply==='thank'
      look=mix(look,.79+(miss?.163*sin(replyAge*14):0),reply)
      r.smile=mix(r.smile,miss?-.21:thank?.78:.41,reply)
      r.nod+=reply*(miss?-.049:r.reply==='ask'?-.071:(thank?.13:.088)*sin(replyAge*9.75-1.03))
    }
  }
  const gain=1-exp(-dt*6.14)
  r.look=mix(r.look,look,gain)
  r.glance=seat?ready:r.walk?0:1
  if(!door)r.pullX=r.pullZ=0
  if(!placed)alignCabin(a,s)
  const decel=clamp(-(s.accel||0)*.011,-.062,.131)
  const bend=clamp((s.spin||0)*(s.speed||0)*.013,-.105,.105)
  r.brace=max(0,r.brace-dt*1.128)
  r.lean=mix(r.lean,ready*(decel+.086*r.brace+.036*speaking),gain)
  r.roll=mix(r.roll,ready*bend,gain)
  // Small open-hand beats in the centre of the cabin. Withdrawing to
  // the lap before the reach keeps the inner release unobstructed.
  const gesture=r.phrase?r.phrase.hand*(.504+.699*r.average)+.256*r.mouth:
    speaking*(.398+.317*sin(4.13*q.clock+a.seed)+.123*cos(7.22*q.clock))+
      .203*r.mouth+reply*(r.reply==='ask'?.544:r.reply==='thank'?.38:.191)
  r.hand=mix(r.hand,ready*clamp(gesture+.71*r.brace),gain)
}

// At the far curb, turn back for a beat and walk up the block. Route
// validation is done by the same pedestrian survey that reserved the
// crossing. The actor remains in the street even on immediate rebook.
function departure(q,path,road,survey,eco){
  const a=q.actor,r=a.taxi
  const x=q.driver.state.x-a.x,z=q.driver.state.z-a.z
  r.walk=null
  r.bye={arrival:q.clock,clock:q.clock,from:facing(a),yaw:atan2(x,z),path,road,survey,
    range:eco?72:108}
  r.glance=1;r.look=0;r.hand=0;r.tilt=0
  a.mode='idle';a.pace=0;a.rearSeat=false;a.seatBlend=0;a.fade=1
}
function walkAway(a,clock,s,dt){
  const r=a.taxi,b=r.bye,t=clock-b.arrival
  b.clock=clock
  const distance=dist(a,s)
  // Share the ambient crowd's range. Stay solid through the foreground
  // and keep the same actor while a driver parks and follows on foot.
  const visible=1-ease((distance-b.range+14)/14)
  if(!visible){a.fade=0;return false}
  expression(a,clock,dt)
  if(b.survey&&dt>0){
    // Time-slice the route survey during the glance back. No new street
    // queries during the walk itself or after the customer has settled.
    for(let i=0;i<16;i++)if(b.survey.next().done){
      b.survey=null
      if(!b.path?.length)b.path=null
      break
    }
  }
  // A real turn back, then a final look over one shoulder. The hand
  // comes back down before the first full stride.
  const head=delta(b.from,b.yaw)
  const body=b.from+clamp(head,-2.16,2.16)
  if(t<1.278){
    r.turn=body-b.from;r.footPhase=clamp(t/.711)
    const yaw=mix(b.from,body,ease(r.footPhase))
    a.fx=sin(yaw);a.fz=cos(yaw)
    const sight=distance>.75&&distance<17?heading(a,s):b.yaw
    const target=clamp(delta(yaw,sight),-1,1)
    r.look=mix(r.look,target,1-exp(-dt*14))
    r.raise=ease((t-.126)/.517)*(1-ease((t-.772)/.483))
  }else{
    r.turn=0
    if(b.path){
      if(!b.track){
        b.survey=null
        let d=0
        for(let i=1;i<b.path.length;i++)d+=dist(b.path[i-1],b.path[i])
        const pace=r.rush?1.589:1.291
        b.track=track(b.path,b.road,.73+d/pace,body,null)
      }
      const w=b.track
      follow(a,w,min(t-1.278,w.duration))
      if(t>=w.duration+1.41){
        b.track=b.path=b.road=r.walk=null
        a.mode='idle';a.pace=0
      }
    }
    const check=b.path?0:.61*sin(.73*t+a.seed)*ease(.42+.69*sin(1.29*t))
    r.look=mix(r.look,check,1-exp(-dt*5));r.raise=0
  }
  a.fade=visible
  return true
}
const api={prepare,cue,approach,update,departure,walkAway,react,alignCabin}
if(typeof window!=='undefined')window.CityTaxiRider=api
if(typeof module==='object'&&module.exports)module.exports=api
})()


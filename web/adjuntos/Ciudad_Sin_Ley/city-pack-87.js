// city/plazaWater.js
;// Public plaza fountains. Geometry and reflections in each district's
// local XZ frame, one water batch, one transparent batch, no scene copy.
// WET's Revson ring, Performance Structures
// https://performancestructures.com/fountain.html
// Fifth Avenue, Fluidity's circular lens and bronze perimeter nozzles
// https://www.metmuseum.org/press-releases/plaza-opening-2014-news
// Columbus Circle, OLIN's concentric ledges and inward arcing jets
// https://theolinstudio.com/projects/columbus-circle/
;(()=>{
 const {PI,sin,cos}=Math,tau=PI*2
 const revson=`
   // Three walls around Josie Robertson Plaza. The Opera House is the
   // western wall, returned columns belong to Koch and Geffen halls.
   float west=(55.9+p.x)/max(.001,-axis.x);
   float transverse=(25.6-sign(axis.y)*p.y)/max(.001,abs(axis.y));
   float h=west*slope, z=abs(p.y+west*axis.y);
   if(z<34.8 && h<29.6){
      float bay=abs(mod(z+5.05,10.1)-5.05);
      float arch=24.815+sqrt(max(0.,4.445*4.445-bay*bay));
      vec3 glass=mix(vec3(.038,.032,.029),vec3(.098,.089,.08),smoothstep(4.3,6.1,h));
      glass=mix(glass,vec3(.021,.022,.026),step(.907,fract(h/3.19)));
      if(h<arch && bay<4.51 && z<25.22) mirror=glass;
      else mirror=vec3(.514,.441,.354);
      #ifdef CITY_LIGHT_CLOCK
        vec3 hall=h<arch&&bay<4.51?vec3(.28,.144,.073)*(.56+.44*sin(h*.586)):vec3(.237,.173,.111);
        mirror=mix(mirror,hall,nxCycle.y);
      #endif
   }
   float side=abs(p.x+axis.x*transverse),H=transverse*slope;
   if(side<33. && H<25.5 && transverse<west){
      float pillar=abs(fract(axis.y>.0?side/7.22+.5:side/6.418)-.5);
      mirror=(pillar<.089 || H>21.48)?vec3(.51,.466,.374):vec3(.057,.053,.051);
      if(H<21.8 && fract(H/4.8)<.14) mirror*=.41;
      #ifdef CITY_LIGHT_CLOCK
        mirror=mix(mirror,(pillar<.089||H>21.48)?vec3(.175,.136,.102):vec3(.084,.059,.037),nxCycle.y);
      #endif
   }
   float ledgeHit=span+sqrt(max(0.,38.31-miss*miss));
   if(ledgeHit*slope>.368 && ledgeHit*slope<.652) mirror=vec3(.046,.039,.033);
   if(miss<4.91 && span>0.){
      // The brightest crest lags the high-pressure cue by about 1.3 s.
      float lift=smoothstep(-.029,.28,cos(.616*(sec-1.3)-.77));
      float limit=1.65+7.62*lift*(1.-smoothstep(1.5,2.26,miss));
      float jet=.657+.331*cos(span*17.+a*2.61+sec*7.);
      float veil=(1.-smoothstep(3.75,4.91,miss))*(1.-smoothstep(limit-.42,limit+.47,span*slope));
      mirror=mix(mirror,vec3(.684,.736,.781),jet*veil);
      #ifdef CITY_LIGHT_CLOCK
        mirror*=1.-nxCycle.y*jet*veil*vec3(.51,.409,.294);
      #endif
   }
   float plume=1.-smoothstep(1.8,3.9,d);
   foam=(.41*plume+.27*exp(-3.7*abs(d-3.97)))*bubble;
   edge=6.41-d;
   base=vec3(.018,.022,.024);
   float lamp=fract(atan(p.y,p.x)*7.63944+.5)-.5;
   float fixture=length(vec2(min(abs(d-2.617),abs(d-4.729)),lamp*.82));
   base+=vec3(.45,.433,.397)*(1.-smoothstep(.035,.149,fixture));
   #ifdef CITY_LIGHT_CLOCK
     base+=nxCycle.x*vec3(.226,.29,.347)*exp2(-5.8*fixture);
   #endif
 `
 const koch=`
   // Up the museum steps in local -Z. The recesses and window arches
   // break up the pale stone. Two pools share the same reflected bays.
   float hit=(15.96+p.y)/max(.001,-axis.y);
   float lateral=abs(p.x+hit*axis.x),h=hit*slope;
   if(lateral<82. && h<21.94){
     float bay=abs(mod(lateral+4.89,9.78)-4.89);
     float book=1.-smoothstep(.0,.145,abs(fract(h/1.37)-.5));
     float frame=step(4.1,bay);
     float arch=13.23+sqrt(max(0.,3.17*3.17-bay*bay));
     mirror=vec3(.398,.328,.267)*(.926+.084*book+.21*frame);
     if(h>5.72 && h<arch && bay<3.17) mirror=vec3(.047,.056,.058)+.022*book;
     if(h>18.4 && h<19.48)mirror*=.56;
   }
   // Reflected arc over the axis of the domed granite floor.
   float dist=length(p+axis*max(0.,span));
   float c=clamp(1.-dist/6.55,0.,1.);
   float gap=abs(span*slope-9.61*c*(1.-c));
   float nozzle=.5+.5*sin(atan(p.y,p.x)*48.+a);
   float arc=(1.-smoothstep(.02,.678,gap))*nozzle;
   mirror=mix(mirror,vec3(.661,.714,.766),arc*.37);
   edge=7.47-max(abs(p.x),abs(p.y));
   base=vec3(.009,.015,.015);
   float spill=1.-smoothstep(.32,2.246,d);
   float wash=sin(d*41.-sec*8.179+1.167*a+1.448*b);
   mirror*=.779+.089*a+.054*b+.054*wash;
   mirror+=.045*pow(max(0.,wash),7.)*max(0.,a);
   float splash=exp(-1.17*d)*(.796+.194*sin(19.27*d-7.21*sec+3.23*b));
   float heel=exp(-14.2*abs(d-6.51))*smoothstep(-.29,.52,nozzle);
   foam=.553*spill*bubble+.054*abs(wave)*(.75+.25*bubble)+splash*.456+.244*heel;
   mirror+=vec3(.103,.115,.13)*heel;
   if(d>6.91)base*=.464;
 `
 const columbus=`
   // The shoulder of Deutsche Bank Center, tree line and monument.
   float h=distSky*slope;
   if(q.x< -31. && abs(q.y)<45.){
      float grid=step(.86,fract(h/4.26))+step(.853,fract(q.y/5.8));
      mirror=vec3(.044,.085,.118)+grid*vec3(.052,.049,.042);
   }
   float profile=span*slope;
   if(span>0. && profile<23.1 && miss<(profile<5.?3.18:profile<8.?1.94:.827)){
      mirror=profile<8.?vec3(.203,.145,.118):vec3(.318,.267,.238);
   }
   float ledge=mod(d-18.5,2.31);
   float drop=1.-smoothstep(.026,.364,abs(ledge-2.26));
   float splash=1.-smoothstep(.053,.41,min(abs(d-19.26),abs(d-19.58)));
   float arc=abs(fract(atan(p.y,p.x)*3.274)-.5);
   float impactAngle=atan(p.y,p.x);
   if(impactAngle<0.)impactAngle+=6.283185;
   vec2 ends=impactAngle<1.92?vec2(.266,1.654):impactAngle<3.89?vec2(2.186,3.624):vec2(4.156,6.017185);
   float nozzle=(impactAngle-ends.x)*34./(ends.y-ends.x);
   float r=mod(floor(nozzle+.5),2.)>.5?19.26:19.58;
   float dist=length(vec2(fract(nozzle+.5)-.5,d-r));
   float crown=1.-smoothstep(.063,.527,dist);
   float wavefront=sin(dist*46.12-9.2*sec+a);
   foam=(.216*splash*(1.-arc)+.215*drop+.324*crown)*(.823*bubble+.157*wavefront);
   edge=25.53-d;
   base=vec3(.016,.019,.017);
   float lamp=fract(nozzle+.5)-.5;
   if(d>18.53&&d<20.87)base+=vec3(.57,.481,.32)*(1.-smoothstep(.065,.214,length(vec2(ledge-1.375,lamp*1.33))));
   if(d<18.53){
      // The new inner apron is quiet water over dark stone, not another
      // repeat of the illuminated landing ledge.
      foam*=smoothstep(17.92,18.57,d);
      edge=min(edge,d-14.86);
      base+=.004*vec3(fine.x*bubble);
   }
   
 `
 function surface(k,b,id){
   const {T}=k
   const m=new T.MeshStandardMaterial({color:0x363838,roughness:.197,metalness:.11,side:T.DoubleSide})
   m.userData.noShadow=true
   m.userData.localWater=true
   m.name='plaza · '+id
   m.customProgramCacheKey=()=>'plaza-water-'+id
   m.onBeforeCompile=s=>{
      k.night?.clock(s)
      s.uniforms.clockPW=k.time
      s.uniforms.headingPW={value:new T.Vector2(cos(b.ry),sin(b.ry))}
      s.vertexShader='varying vec3 sitePW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsitePW=vec3(uv,position.y);')
      s.fragmentShader='varying vec3 sitePW; uniform vec2 headingPW; uniform float clockPW;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 p=sitePW.xy;
        float d=length(p),sec=clockPW;
        float a=sin(dot(p,vec2(6.77,-4.63))+sec*2.058);
        float b=cos(dot(p,vec2(8.56,9.3))+a*.731-sec*2.739);
        float wave=sin(21.84*d-sec*7.+a*1.292+b);
        float wave2=cos(32.1*d-sec*9.017-a*.74+b);
        float impact=${id==='revson'?'abs(d-2.7)':id==='koch'?'d*.56':'abs(d-19.41)'};
        float wake=1.-smoothstep(.06,2.532,impact);
        vec2 fine=vec2(sin(p.x*29.+sec*4.98+b),cos(p.y*33.+p.x*11.5-sec*5.76+a));
        vec2 motion=vec2(a,b)*(.012+.029*wake)+fine*(.007+.013*wake)
                   +p/max(.1,d)*(wave+.46*wave2)*(.006+.058*wake);
        vec3 dir=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
        dir.xz=mat2(headingPW.x,headingPW.y,-headingPW.y,headingPW.x)*dir.xz;
        vec3 N=normalize(vec3(motion.x,1.,motion.y)),ray=reflect(-dir,N);
        vec2 axis=normalize(ray.xz+vec2(.000001));
        float slope=max(.001,ray.y/max(.002,length(ray.xz)));
        float span=-dot(p,axis),miss=length(p+span*axis);
        float distSky=span+sqrt(max(.01,56.*56.-miss*miss));
        vec2 q=p+axis*distSky;
        float t=atan(q.x,q.y)*8.;
        float gate=sin(t*4.1)+.481*sin(t*9.7)+.21*sin(t*27.5);
        vec3 sky=mix(vec3(.578,.707,.806),vec3(.23,.387,.598),smoothstep(.13,.828,ray.y));
        vec3 tree=mix(vec3(.014,.024,.017),vec3(.092,.136,.055),.51+.46*gate);
        float windows=step(.69,fract(t*2.76))+step(.777,fract(distSky*slope*.286));
        vec3 skyline=mix(vec3(.128,.123,.112)+.073*windows,sky,smoothstep(.458,.539,ray.y-.178*gate));
        vec3 mirror=mix(tree,skyline,smoothstep(.119,.163,ray.y-.044*gate));
        #ifdef CITY_LIGHT_CLOCK
          mirror=mix(mirror,mirror*vec3(.047,.069,.105)+.027*windows,nxCycle.y);
        #endif
        float foam=.0,edge=.0;
        float bubble=.867+.272*fine.x*fine.y+.429*wave+.24*wave2;
        vec3 base;
        {
          ${id==='revson'?revson:id==='koch'?koch:columbus}
        }
        float fres=pow(1.-clamp(dot(N,dir),0.,1.),3.);
        float gleam=pow(max(0.,dot(ray,normalize(vec3(-.41,.81,.466)))),354.);
        vec3 colorPW=mix(base,mirror,.298+.688*fres)+min(vec3(.071),outgoingLight*.247);
        colorPW+=gleam*.54+max(0.,wave*wave2)*wake*.065;
        colorPW*=.633+.367*smoothstep(0.,.346,edge);
        outgoingLight=mix(colorPW,vec3(.763,.797,.822),clamp(foam,.0,.935));
        #ifdef CITY_LIGHT_CLOCK
          outgoingLight*=1.-nxCycle.y*(${id==='revson'?'.28':'.497'});
        #endif
        ${id==='columbus'?`
        // A thin vertical sheet spills over each ledge. The broad
        // reflections on the treads break into fine ribs as it falls.
        if(abs(inverseTransformDirection(normal,viewMatrix).y)<.631){
           float turn=atan(p.y,p.x)*19.68;
           float dy=sitePW.z*6.419;
           float theta=sin(turn*61.33+sin(turn*29.+1.11*dy)+.95*dy);
           float pulp=sin(turn*12.73+dy*3.05+sec*6.863);
           float fil=sin(turn*108.756+1.38*pulp+dy);
           float soften=1.-smoothstep(.018,.082,fwidth(turn));
           float pearl=.214+.045*pulp+soften*(.084*theta+.059*fil);
           outgoingLight=vec3(.031,.036,.038)+max(.0,pearl)*vec3(.527,.563,.607);
        }
        `:''}
        #include <opaque_fragment>
      `)
   }
   return m
 }
 // The Revson rings have independently modulated pumps. Evaluate a
 // parcel at its launch time, so a pressure cut travels up each stream.
 // For launch speed v = sqrt(2 g H) * speed and age t * sqrt(8 H/g),
 // the vertical displacement is 4 H t (speed - t). The water and its
 // airborne droplets use that same trajectory. No particle simulation.
 function revsonSpray(k,b,m){
   m.onBeforeCompile=s=>{
     k.night?.clock(s)
     s.uniforms.clockPW=k.time
     s.uniforms.headingPW={value:new k.T.Vector2(cos(b.ry),sin(b.ry))}
     const decl='uniform float clockPW;varying vec3 phasePW;varying vec3 sprayPW;varying float heightPW;\n'
     s.vertexShader=decl+`
       uniform vec2 headingPW;
       float releasePW(float instant,float angle,float height){
         float cue=height>5.?(.094+.753*smoothstep(-.018,.281,cos(.616*instant-.77))):
                   height>2.74?(.227+.493*smoothstep(-.659,.826,cos(.862*instant+2.58))):
                   .648+.269*smoothstep(-.491,.947,cos(.539*instant-.108));
         float group=.049*cos(angle*8.+instant*2.31)+.051*sin(angle*3.-instant*1.81);
         return clamp(cue+group,.091,.995);
       }
     `+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
        float sec=clockPW,angle=color.x,h=color.y;
        vec2 dir=mat2(headingPW.x,-headingPW.y,headingPW.y,headingPW.x)*vec2(cos(angle),sin(angle));
        if(color.z>12.){
           // Released above the crown, drift sideways as the stream breaks up.
           float d=color.z-14.,seed=fract(angle*.371+h*7.482);
           float duration=.90305*sqrt(h);
           float t=.153+.847*fract(sec/(duration*.847)+seed);
           float age=t*duration,rate=releasePW(sec-age,angle,h);
           float rise=4.*h*t*(rate-t);
           float gust=.117+.283*age+.059*age*age;
           transformed.xz+=dir*d*t+vec2(cos(73.*seed),sin(91.*seed))*gust+vec2(.094,.052)*age;
           transformed.y+=max(-.15,rise);
           float radius=.012+.022*seed;
           transformed+=right*uv.x*radius+vec3(.0,uv.y*radius*(1.1+1.56*abs(rate-2.*t)),.0);
           phasePW=vec3(uv,13.);
           sprayPW=vec3(.0,.0,smoothstep(.12,.34,t)*(1.-smoothstep(rate-.181,rate,t)));
        }else if(color.z>8.){
           float t=fract(angle+sec*(1.376+.988*h)),phi=h*54.;
           float reach=t*(.241+.219*angle),radius=.023+.024*angle;
           transformed+=vec3(cos(phi)*reach,4.*(1.-t)*t*(.086+.257*h),sin(phi)*reach)
                     +right*uv.x*radius+vec3(0.,uv.y*radius*1.566,0.);
           phasePW=vec3(uv,10.);
           sprayPW=vec3(.0,.0,.786);
        }else{
           float t=uv.x,d=color.z,age=t*.90305*sqrt(h),emit=sec-age;
           float rate=releasePW(emit,angle,h);
           float rise=4.*h*t*(rate-t),u=clamp(t/rate,.0,1.);
           float bend=4.*u*(1.-u),fall=smoothstep(.342,.89,u);
           float flicker=sin(emit*9.806+angle*107.);
           transformed.y+=max(-.15,rise)-4.*h*t*(1.-t);
           vec2 plume=vec2(flicker,cos(emit*7.93+angle*61.17));
           transformed.xz+=(plume*(.019+.058*fall)+vec2(.065,.031)*age)*bend;
           vec3 tangent=vec3(dir.x*d,(rate-2.*t)*4.*h,dir.y*d);
           vec3 axis=cross(normalize(cameraPosition-transformed),tangent);
           // Keep both edges in order through the turn at the crest.
           // A flipped ribbon otherwise cuts diamonds into the falling veil.
           if(dot(axis,right)<.0)axis=-axis;
           // As a jet disintegrates, orient the airborne sheet to the
           // viewer. The narrow water core keeps its own tangent.
           vec3 across=mix(axis/max(.001,length(axis)),right,.653*fall);
           float width=.025+.033*bend+.075*fall+.039*sqrt(h*.1)*bend;
           transformed+=across*uv.y*width*(1.+.19*flicker);
           phasePW=vec3(u,uv.y,fract(angle*1.157+h*14.101)*7.3);
           sprayPW=vec3(emit,fall,smoothstep(.11,.258,rate));
        }
        heightPW=max(.0,transformed.y-position.y);
     `)
     s.fragmentShader=decl+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float t=phasePW.x,v=phasePW.y,p=phasePW.z;
        if(p>8.){
           float d=dot(phasePW.xy,phasePW.xy);
           diffuseColor=vec4(1.126,1.121,1.072,sprayPW.z*(1.-smoothstep(.046,.972,d)));
        }else{
           float age=sprayPW.x,fall=sprayPW.y;
           float wave=sin(age*24.7+p*27.3+v*.422);
           float streak=cos(age*63.82+p*61.+v*2.481)+.635*sin(age*138.926-p*27.7+v*5.67);
           float fleck=.564*cos(age*207.611+v*11.331+p*13.724)+.526*sin(age*112.167+v*9.3+p*23.);
           float spray=smoothstep(.06,.973,streak*.644+fleck+.222*wave);
           float edge=abs(v+.196*wave+.086*streak);
           float shaft=1.-smoothstep(.057,.348,abs(v+.02-.186*wave-.079*streak));
           float fringe=1.-smoothstep(.338,1.078,edge);
           float drop=smoothstep(.177,.969,t);
           float smoothJet=.093+.184*fringe+.163*shaft;
           float plume=.026+.071*fringe+.113*shaft+.246*spray;
           float alpha=mix(smoothJet,plume,drop)*smoothstep(.71,.976,sprayPW.z);
           alpha*=mix(1.,.169+.746*spray,fall);
           alpha*=1.-smoothstep(.591,1.087,edge);
           float glint=.534*spray+.404*shaft+.227*wave+.144*streak;
           vec3 water=mix(vec3(.277,.326,.359),vec3(1.29,1.307,1.309),clamp(.262+glint,.0,1.));
           diffuseColor=vec4(water,alpha);
        }
        #ifdef CITY_LIGHT_CLOCK
          // Warm white at the underwater fixture, then the softer blue
          // light of the plaza as the plume rises away from the basin.
          float high=smoothstep(.17,7.42,heightPW);
          vec3 falloff=mix(vec3(.737,.746,.768),vec3(.172,.245,.351),high);
          float sparkle=smoothstep(.871,1.27,diffuseColor.b);
          diffuseColor.rgb*=mix(vec3(1.),falloff*(.866+.224*sparkle),nxCycle.y);
        #endif
     `)
   }
   return m
 }
 // The vertex data is the free-fall parabola at nominal pressure. Gradual
 // changes in pressure scale its height but never lift its endpoints.
 // Width is applied normal to the projected streamline, keeping side-on and
 // head-on streams readable without tubes or camera-dependent CPU work.
 function plume(k,b,id){
   const {T}=k
   const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,depthWrite:false,transparent:true})
   m.forceSinglePass=true
   m.userData.noShadow=true
   m.name='plaza spray · '+id
   m.customProgramCacheKey=()=>'plaza-jet-'+id
   if(id==='revson')return revsonSpray(k,b,m)
   m.onBeforeCompile=s=>{
      k.night?.clock(s)
      s.uniforms.clockPW=k.time
      s.uniforms.headingPW={value:new T.Vector2(cos(b.ry),sin(b.ry))}
      s.vertexShader='uniform float clockPW;uniform vec2 headingPW;varying vec3 phasePW;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
        float sec=clockPW;
        ${id==='koch'?`if(color.z>11.){
           // Microdroplets leave the falling half of each jet. Their
           // parabolas and the parent ribbons use the same pressure clock.
           float a=color.x,h=color.y,j=floor(color.z)-11.;
           float d=fract(color.z)-6.55;
           float seed=j*1.371+a*8.535;
           float t=fract(.527*seed+sec*(1.204+.232*sin(seed)));
           float spread=.5+.5*cos(3.463*seed);
           float q=.264+.734*t;
           float tempo=sec*.795;
           float rise=.945-.497*smoothstep(.27,.959,sin(tempo*.444-.74));
           float pressure=rise+.076*sin(a*4.+tempo)+.053*sin(a*2.-tempo*1.711)+.031*sin(tempo*1.33);
           vec2 tr=mat2(headingPW.x,-headingPW.y,headingPW.y,headingPW.x)*vec2(cos(a),sin(a));
           float wobble=sin(7.572*seed+sin(sec*7.11+seed));
           float shear=wobble*(.062+.254*t)*(.46+.64*spread);
           transformed.xz+=tr*q*(d+.177*wobble*t)+vec2(tr.y,-tr.x)*shear;
           transformed.y+=4.*q*(1.-q)*(h*pressure+.144*wobble-.126*spread)-.077*q;
           vec3 v=vec3(tr.x*d,(1.-2.*q)*4.*h*pressure,tr.y*d);
           vec3 side=cross(normalize(cameraPosition-transformed),v);
           float radius=.0068+(.0135+.0155*spread)*sin(3.14159*t);
           transformed+=side/max(.001,length(side))*uv.x*radius+normalize(v)*uv.y*radius*1.891;
           phasePW=vec3(uv,10.+3.*sin(3.14159*t));
        }else`:''}
        if(color.z>8.){
           float t=fract(color.x+sec*(1.376+.988*color.y)),phi=color.y*54.;
           float radius=${id==='koch'?'(.012+.024*color.x)':'(.017+.015*color.x)'};
           float reach=t*${id==='koch'?'(.368+.394*color.x)':'(.21+.18*color.x)'};
           transformed+=vec3(cos(phi)*reach,4.*(1.-t)*t*${id==='koch'?'(.079+.449*color.y)':'(.085+.232*color.y)'},sin(phi)*reach)
                      +right*uv.x*radius+vec3(0.,uv.y*radius*1.566,0.);
           phasePW=vec3(uv,10.);
        }else{
           float t=uv.x,h=color.y,a=color.x,dr=color.z;
           float bend=t*(1.-t)*4.;
           ${id==='koch'?`
           // The ring rises and settles in unison. Mild cross-phase
           // variation leaves the converging jets readable at eye level.
           float tempo=sec*.795;
           float rise=.945-.497*smoothstep(.27,.959,sin(tempo*.444-.74));
           float pressure=rise+.076*sin(a*4.+tempo)+.053*sin(a*2.-tempo*1.711)+.031*sin(tempo*1.33);
           `:`
           float pressure=.96+.082*sin(sec*1.15+a*4.)+.041*cos(a*2.-sec*.741);
           `}
           float dotH=(1.-2.*t)*4.*h*pressure;
           vec2 tr=mat2(headingPW.x,-headingPW.y,headingPW.y,headingPW.x)*vec2(cos(a),sin(a));
           vec3 tangent=vec3(tr.x*dr,dotH,tr.y*dr);
           vec3 axis=cross(normalize(cameraPosition-position),tangent);
           float speed=7.6+3.33*sin(a*13.);
           float flicker=sin(t*6.231-speed*sec+a*107.);
           transformed.y+=(pressure-1.)*h*bend;
           transformed.xz+=vec2(flicker,sin(sec*4.+t*2.+a*76.))*bend*${id==='koch'?'(.012+.047*t)':'.008'};
           float width=${id==='koch'?'(.026+.043*t+.048*t*t)':'(.018+.023*t)'};
           transformed+=axis/max(.001,length(axis))*uv.y*width*(1.+.164*flicker);
           phasePW=vec3(t,uv.y,a);
        }
      `)
      s.fragmentShader='uniform float clockPW;varying vec3 phasePW;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float t=phasePW.x,v=phasePW.y,p=phasePW.z;
        if(p>8.){
           float d=dot(phasePW.xy,phasePW.xy);
           ${id==='koch'? `
           float flick=clamp((p-10.)/3.,.0,1.);
           diffuseColor=vec4(.824,.873,.936,(.551+.255*flick)*(1.-smoothstep(.086,.926,d)));
           `:'diffuseColor=vec4(.881,.912,.982,.692*(1.-smoothstep(.16,.93,d)));'}
        }else{
           float u=t-clockPW*.587;
           float a=sin(u*61.+p*107.)+.612*cos(u*118.+p*26.+v*.621);
           a+=sin(u*236.171+v*3.61+p*11.446)*.168;
           float b=cos(u*47.+p*8.3+v*1.65);
           float edge=abs(v+.131*b);
           float rim=1.-smoothstep(.43,1.,edge);
           float core=1.-smoothstep(.036,.417,abs(v+.261+.296*a));
           float sparkle=smoothstep(.316,1.31,a+.38*b);
           float broken=smoothstep(-1.23,.372,a+1.35-1.58*t);
           float alpha=(.175+.368*rim+.32*core)*(.576+.424*broken);
           ${id==='koch'?`
           // Fast flow catches the sun in short glints. Average down
           // when a whole stream is only a couple of pixels across.
           float grad=fwidth(t);
           float detail=1.-smoothstep(.007,.029,grad);
           float tear=sin(187.*u+3.44*v+14.3*p)*.51+.42*cos(441.*u-11.73*p);
           float mist=smoothstep(.187,.823,t);
           float strand=smoothstep(.13,.417,abs(v+.32*tear-.16*a));
           float fold=sin(321.*u-11.46*v+5.72*p+.524*b);
           float flash=smoothstep(.292,.924,fold-.392*tear);
           float scatter=1.-smoothstep(.021,.813,abs(v-.343*tear-.116*b));
           float holes=smoothstep(-.326,.447,fold+.048*b+.247*tear-.21*a);
           alpha*=1.-strand*mist*(.47+.147*b);
           alpha+=mist*(.086+.192*detail*holes)*scatter*(.76+.34*tear);
           alpha*=.926+.074*fold-.45*detail*mist*(1.-holes);
           alpha=mix(.464*rim,alpha,.597+.403*detail);
           sparkle+=(.13*tear+.345*flash-.152)*(.38+.62*mist)*detail;
           core*=.723+.261*holes;
           edge+=.103*tear*mist*detail;
           `:''}
           float gloss=.752*sparkle+.63*core+.192*b;
           vec3 spray=mix(vec3(.234,.278,.309),vec3(1.19,1.23,1.286),clamp(gloss,0.,1.));
           diffuseColor=vec4(spray,alpha*(1.-smoothstep(.72,1.17,edge)));
        }
        #ifdef CITY_LIGHT_CLOCK
          diffuseColor.rgb*=mix(vec3(1.),vec3(.397,.503,.606),nxCycle.y);
        #endif
      `)
   }
   return m
 }
 function streams(k,m,id,near,sector){
   const T=k.T,P=[],U=[],C=[],I=[],rng=k.rng(id==='revson'?2009:id==='koch'?2014:2005)
   function pt(x,y,z,u,v,a,h,d){
      const i=P.length/3
      P.push(x,y,z);U.push(u,v);C.push(a,h,d)
      if(v===1&&u>0.)I.push(i-3,i-2,i,i-3,i,i-1)
   }
   function stream(a,r,R,y,Y,H,n,drops){
      const c=cos(a),s=sin(a)
      for(let j=0;j<=n;j++){
         const t=j/n,q=r+(R-r)*t,h=y+(Y-y)*t+4.*t*(1-t)*H
         pt(q*c,h,q*s,t,-1,a,H,R-r)
         pt(q*c,h,q*s,t,1,a,H,R-r)
      }
      if(!near)return
      const count=k.eco?Math.ceil(drops*.44):drops
      for(let j=0;j<count;j++){
         const b=tau*rng(),d=.05+rng()*(id==='koch'?.621:.231)
         const x=R*c+cos(b)*d,z=R*s+sin(b)*d,w=rng(),h=rng()
         const q=P.length/3
         for(const u of [-1,1])for(const v of [-1,1]){
            if(id==='koch'&&j>=count*.455){
               // Integer indexes this droplet, fraction carries exact
               // signed range in metres, shifted into the unit interval.
               P.push(r*c,y,r*s);U.push(u,v);C.push(a,H,11+j+R-r+6.55)
            }else if(id==='revson'&&j>0){
               P.push(r*c,y,r*s);U.push(u,v);C.push(a,H,14+R-r)
            }else{
               P.push(x,Y,z);U.push(u,v);C.push(w,h,10)
            }
         }
         I.push(q,q+1,q+3,q,q+3,q+2)
      }
   }
   if(id==='revson'){
      for(let [count,r,H,dr] of [[64,1,11.81,.37],[112,2.49,4.46,.753],[177,4.89,2.17,-.91]]){
         const n=near?count:count>>2
         for(let j=0;j<n;j++){
            const a=tau*j/n,h=H*(.79+.262*rng())
            stream(a,r,r+dr*(.674+rng()*.597),.074,.056,h,near?10:6,2)
         }
      }
   }else if(id==='koch'){
      const n=near?48:17
      for(let j=0;j<n;j++){
         const a=tau*j/n
         stream(a,6.455,.194+rng()*.56,.624,.547,2.478+.083*cos(a*3)+rng()*.105,near?24:9,18)
      }
   }else{
      const [lo,hi]=sector
      const n=near?33:13
      for(let j=0;j<n;j++){
         const a=lo+(hi-lo)*(j+1)/(n+1)
         stream(a,j%2?24.19:22.14,j%2?19.58:19.26,j%2?.758:.524,.277,(j%2?1.48:.83)+.209*cos(j*.289),near?15:6,9)
      }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setIndex(I);k.add(g,m);g.dispose()
 }
 window.PlazaWater=function(k,b,id){
    const {T}=k,state=k.shared.plazaWater||={}
    if(state[id])return state[id]
    const water=surface(k,b,id),spray=plume(k,b,id)
    function level(geometry,y){
       geometry.rotateX(-PI/2)
       const {uv,position:p}=geometry.attributes
       for(let j=0;j<p.count;j++)uv.setXY(j,p.getX(j),p.getZ(j))
       geometry.translate(0,y,0);k.add(geometry,water);geometry.dispose()
    }
    return state[id]={water,
      disk:(r,y,n)=>level(new T.CircleGeometry(r,n),y),
      square:(w,y)=>level(new T.PlaneGeometry(w,w),y),
      jets:(near,sector)=>streams(k,spray,id,near,sector)}
 }
})()

;
// city/ponds.js
;// Inland water · Manhattan. Eight permanent pools use the same NYC Hydrography
// pjs3-c3z5 outlines (.125 m simplification) as the 160 m ground survey.
// Decimetre-scale clipping isn't enough for footpaths, so the coordinates
// below are delta-coded at one centimetre, with island rings preserved.
;(()=>{
 const basins=[
 ['The Pond',-809,-5435,'8ABOHyAGcADZ/6UAVP+WAKb/jgFv/8oAjf9zAOb+6gA//7IBB//eANH/5QAxADcBOAHnAZIFHwB9An0ABAEMAeQAnwQKAhoBKADlBCcABgGaALoB7AFOAeYBtABqAT8A3QAyAG4BDAAfAdP/HwLG//QAav/FAMv/YgDq/64ASgCgAB4AfwAuAC4ANQAGAF8B+P6dAP//zQFyAAUBuwBxAZIBnAAZASgAXAHp/2sBrP+OAX7/uwHk/7UALwAnAVsB/QNjAe8BWQBwAbIAKQG5AVMCiQHyAA4BXQGSADQBTAHSAYYBQQHDAHUBewBqAgAAdQKh/0EBkf2iAg//WwH//6oB1gD7AhkBnALyAOgBTQBdASEASgHz/4IAj/9EAan/jABs/2sA4P5uAE3+AwDp/cX/Xf2r/gv+lP4a/hX+cv4q/kH+MP9j/v3/vPv1AXL4HwS7+7sBgvn6AYv5fgAs/eb/j/y5//n8kf84/O3+i/2r/k788vvN/h7+Of6C/AD/hv1J/oz9bP5m/T78V/jh/0//QwBE/+D/pP85/wL/uP9Y/7j/Cv4FAFj/KgBO/1MAT/9/AGX/eAC5/3EA4/+CAAQAkAA7AH8AiwBzAMoAfAAeAdoA8QNIAWQEUgFhAwAClQNIAJsBQABZAGYATQB7ADUACQHFABEBigA8AX4AuQB0AFkAgwAxAIcAYgCMAGAALADoAPD/cQGZ/woBMP+dAMH+uwAS/skAE/+fAMr/rQAqAD4BfwBQAUsAOwPi/wABzv8MAY//HgEI/0wBS/9DAcX/NgHp/yABNgDAAFcAowBvANIBcAEVARsBVwGQABkBBQCwAHf/twA1/4oBCv6nAVP/9gBv/8kBtP67ABP/JwHq/ZkAOv8hAeb+uwDS/h0APv/3/3f/xf9G/6z/LP8b/6H+S/8k/l//r/5M/xD/tP7i/oT9qP4n/y7/7/6t/nD/JP+t/zP/vP+3/r7/H/5k/2z+KP+b/gf/xv6+/uD+2/4h/7L+mP61//P+7f/T/k8ALv98AGz/oQAH/20A6/4TAPj+xf9P/hMAO/9BAKz/uwCd/7UAsv/WAXv/IQFJ/68AK/+FAOD/oAASAJsAxP+tAID/DwB7/9n/QP+P/zf/N/9K/078Gf1+/hv+sP7W/0L+RAB4/QsAqf7C/wj/RP+L/vz9Av5+/X/7Qvwg/37/bv/k/8L+qf5q/sv9DAB0/4oAkf9PAOr/mAAcAOEAUQBlAJAAWADAAGUAlQC8AE8ArAAiAcIA7wDAAJQAHgFoAJcBQAA='],
 ['Conservatory Water',-690,-6455,'VAB4CksBdgFU/+EAy/9cAez/qAAQAIsBbAACAYsAuQCCAO8A/AC2ACwBRACgAD0A2wAhAF8BRQMFAD4ANQFQAOcAYwDPANYATwHRAO8AWwCyAFIA+wAyABABqAEfGtj/uABZ/7wBUf9FAZT/lAB6/6gBXf8RAdr/LwCp/UQAHABWAdr/JgGW/0cBeP/1AEv/5ABV/5sAEP+ZAMH+iADo/jgAa/4AALP+sP+T/kn/If9T/z//Kv9Q/9v+rf8n/8v/H//m/+H+uPwHAJf/VP44//P9Xf/e/j3/8/6R/+n+wv9H/7b/hP7j/3L+EADc/tX+Pv4Z/xz+ev99/pH/8/3d/+79BgDv/i8Abv5WAHf+fgB//ucAG/7c/yr/5/9D/jQA2P1tAFP+HAFm/VEADf9CAFf+BwAD/y4D0f/m/+D+EgAU/zEAIf9sAPD+eAA4/48AS/8='],
 ['Reservoir',-1379,-8178,'lgAN1YsDqQTiA8sBvgKwAoEGDAKMCLACHAkLBGgKngOYBxkEYQceB5MK4wbzCcECMAbvACUHpQCWCZEAlgptASgXJgECD3wCrCdBApwYYABmEikDPS6dAOcJx/48B+P9LQXS/UAEl/3fAzr9UwNy/C8DuP3fAdP8EgI9/BcCI/7aALb88ACm/JUA0fxpALb9EADW/1z8pPWnACIAvgNk/SoAaPuY/zr9Vv/n/Lv+vP3u/h3+3v7i/in/LP5G/q3+qP4w/ef8Wfv7+3D8+vzx/KD9k/zI/Vn7mv0d+6/98/tt/mf9Fv9B+9D+cPsG/5L9pv/g+5z/S/is/4D4dwCh/XIAwPJoA5r7DQFq+hoBx/vsAJf9WgDA+NEA+PpKAIb6EwAI+br/DfuW/xj4/v6i9iX+DvwE/wD93f5z/bb+4/2H/jH+Xv7//dr9Rv6x/bT+ZP366/jPqf3p+Ur3vevF/TH6Rf47++H+F/xV/9X7m//B/BYAMfsvALn7igCW/BsBQvttAaH75QGs+54B6vyUA5f6KgQn+3kDy/yJAgz+hwQy/eMDSv7NB/38WQN8/lcEz/0xAxb+EwTj/AQDGf1kBAL8KASb/K0Dbv11AzP+AQYY/YgCd/5sAjb+3gFI/jYCsv2MAef9QwEk/g0BQ/5uAS/9AwEw/bEAyfxdAO78VQDR+nsA4/y6ANv8SwGJ/OoBwPzdAOH+Kga6+MsEjPwzAs3+OwN8/moYOvtEBZn+5Qd3/D8Iuvr+B5X41gZv+AUF9fe3AyT57gIQ/SoDjP1pBU/9DwaF/7EFBAE='],
 ['The Pool',-1504,-8648,'igAJD3sdvgCz/2cBQ/7bATP+3ADM/scAj/5vAKj/cABT/xkASf/a/6z/AwBT/5UBdP0qAWD+OgHM/vwAOP/hAHj/awGt//UADQBpAgP/9wBn/0sB2/6eAO/+UgHW/n8BC/8MBeD+VAFQ/0kBKv8mAWP//QCu/8MA4f/FAAgAdwGvACQAPAAiAIMALAA8AFgAGABiAMn/QACl/5EAzf9JAe//cQGU/0wBSf/lAEn/iABR/2MAFP+BAFn/uwCL/2kAHwBUAEgABgBOAOn/aAAi/x0BCADFADsAoQDNADIB6AABAVIAjwA2AJoABwBOAPX/sAC9/7IAg/4CAgT/IgGb/t0A3v7TAKT+uADQ/uQAEP//ALH+IQKB/x0BIP9jAfL+EQF8/ZsBsv72AGn/wQCG/1sBjf/1AIn/tgCV/ygAcf/0/1z/pv8X/un9FP8g/6L/4P9W/bgAkf9aAPj/XwB/ABQCBQADAXj/2gH2/q4BAP9eARv/twCm/pQBQP8KAfX+/QHU/7sBhgCVA/7/EwHB/2sAwv8FAOL/5f/J////YP+3/TH/g/31/pL9Vv9g/zz+AP/2/XT/u/7b/yD/OACU/gkBfP+AAGr/WgAG/xMAC//s/xn/QQC6/pgAcf7eABL+wQBf//X/yP5U/3D9PP6g/+j/Q/9lAFv//f9Z/t/+LP/W/g//NfykAMH8fwDc/vIAIP/tAEn/tQCb/94AsP+pBXsBkQJJAfsAWwA='],
 ['The Lake',-1308,-6670,'5wEmp2uQZf04BM/+XQKc+2kHw/54AgT/HQEi/2UBjv3AAFL+eP+k/ub/G/8XAOD+TAAE/1wAcv9YAFP/tQAY/ygBDv6EAAr97QBt/6T+FP9i/rD+Vv7j+3j7Cf0e/FP/yP5C/wr+uP3Q/HT/Gv8P/5z9Z/8C/0X+9P4J/PL+1f0pAG//KgBV/wwA4vh8/gH+Zf8Z+xD+Sv4aAFv+TwD8/VQDMf+JAqb+wwOQ/pQCEv7IAmn8dgMj/k4Bu/6+AIP+kgBh/sQAyP2FAUf+/AEW/rQC7/4EAj/+igHM/4QAdv9RAFv/GwD0+80Chv2XAeD9AgFt/qcA2/9UADv/jALz/xsBlAAYAfAE2wayAisC2wDuAIUABgGvAM0Cq/8sA1IA4wCiAMIAVAIQAbkAwAB9ANcANgBiAakAbgbR/7ICk/8OAWH/NgDR/hEArv+w/8H/tP/v/w7/EQDS/sj/VP/F/97/Sf/n/zD9iQC3/rP/c/7r/kX8gfyq+gL5svkz+NP64fdO/bD8IP9k/sv/7/4qAK76H//J/FT+8PzI/o/+9Pzs/Of2hfgy+7b41vbB+P383vzB/J37uv2X+ln+mPrV/zX/v/9o/tr/ZP71/2L+EABj/koAl/2GAKL9XACa/VMAYfwKAFz9IgC//Z4AZfzw/+r+QgBZ/4QAnf94ANv/xgAoAAwChQCAAX8AkwHnAOgAbwAbATIAAQLv/3YBsf9hARcAhAAuAFkBxACPAHYA0QD8ACwAiABpAIkAWgBHAPEAWACeAA8AbQDi/1oAwf9DALj/NACB/0wAm//1ABn/tQHu/l0Apf9HAKf/fwCA/hcAKv/m/zn/R/9K/p7+c/6R/qz+lv9x/8T/f//x/4b/ewAI/t3/C/+F/23/f/+x/8n9Cf9A/+L/xP8VAMr/XgABAFQAjv/BAFP/9/9E/9b/Mf+s/0f/cv+t/hP+6/4C/Xf+dPxi/8j+Zv7s/Tz/0f6P/9D+uf+g/j0ATf64AAH+0gBB/hgCDf2eAPj+6wAI/hQAUv/v/2X/uP/p/l//6v4L/+X+Wv6w/l7/5f71/97+GgDA/msANP9xAHz/swDA/5MAFwCzAEYAuQKwAScClAH3AOgAjgAnAO8A9P+KAJb/cgBK/zcBe/xwAIX73v8S/6T/Vf8k/03/XP+d/0z/Yf9z/xX/4v92/nIAAf+pAU7+vQAX/0QBAv5iAC7+7v/1/cz/wP6p/sj62/9m/gUA1/40AKj+4AAv/QEA9P7m//D+jf+X/aP/N/0bANH+QQBe/7oA8f7WAIb/ywDJ/7wA8f8DARMARwF4AKwAfwCMAN8APwCjACwA1wAKAQQD+gCcAz8AggFXAMMAYACaACAAhAD7/5cAtv8GAYT/0wC6/60A2P/XAAsAzgBtACsCBABVAdL/XQE0/2AC7PyJBIf/+QCb/zwCBwDqACIAvAE0ADoBewBzAZoA+gDwACEBjgE2AdkA2QDfAFkBdwDvACQAdwAMAE8CGwAPATwA0AB4APcAUQAGAS8A8gAqACAC2v8WAhkAQgGEAHICbQC1ALAAlwAQACIAqgBfAM8ATwApAVMArAEtAIkCev+/AIf/aQBh/1sA8/6hAIn+6wDc/k8AMf8AACb/q/+r/S8Ab/xoACj+GgAU/93/nv+T/5P/H/9Z/7v/WP8lAJ//KwDg/4AAAgCRAEMAawDiAFcAegDOAVgBwQACAWcAtgBLAPYABwCnANb/hAEH/2MCyf9KAeb/DQhVAZ0CwQGLAQUCOgEuAnoAkwLt/2wB4v9yAYP/ZQHF/zkBDgABAjQD1f9aAm7/cgPb/kUC5P9YAYQAPwS0AbgIZQAUBbv/BgESAL0AwwANAl4AiQHq/+0BXgA9ARABXQJqACoBZwBEA+7/TwS8//oFEAAxAsb/RAEOAFkAzf8jAXYCFwOcBPICiQO+AdMCFgDXAlH+EQCx/38AVf/0/8H+XwBy/p8E8PqhBbH99gCr/1QB1f9JAUMAZwApADYAVgBeAOv/PgC5/2sAGf84ACX/gABt/7oBp//nBBQAfQR2/6IDOP8jBEf/cQNc/psAlf+WABH/xADv/acAJf3i/1v/Fv6Y+/v/8P59AAD/wABL/1EBqv9jALL/bgD2/gIADf88AFr/ywDx/n8Buv4iAM3/eQDZ/Q8AU/9dAHT/+gB//7cCCQB6APP/fACs/5wACv/yASn/8ADm/2oAPwBbAKAAHwA2Abf/zgHF/sIBaP/pAQwAtgANAacBNwC+AEUALQOx/w4Env+CA6//+gEDANEATgDNALcApQCnAGEAgwBuAEoA7QAaAEEBRAApAf//3wDo/yQABAD+AH0AawFXAKsAFAAYATIANAFPABAIzP+4AyEASwHkAIUBcwFCAf4AVgDlAP7/ugC//3gAQv/5ALf9cgED/fYAS/6UAOP9xQCm+7EABf3bAP79OgCa/qoAUP1KAeP4fADG/qoA3v6nAUf+nANg/SgBYf/7Aln/8wBv/wQCFv7QAXn9FAEn/+MAvP8/ATIAOgHUACUL5goBAD0Aqf/qAEj+mAOa/ToGLP5JAhb4BgZ9+IoHNP9n/9/+GgHyAfsB1AD5/vcAtACp/oMBDgCSSPyNfAC3/1QAb/8gAAD/p/97/4v6w/rT//T/Rv9sAIr/nQAg/v8D5//IACAAZgBxAH8AmgX1AA=='],
 ['Turtle Pond',-1115,-6884,'mwDyGTcAQgaBAQYBGAAiAej/PgDe/5IAWP9aAM3/hADh/+wAIgDxAG0AUABlAEcAyQAPAKsA8f+0AMb/8gCQ/8MAPv6/AcD/ZQC+//cAEgCVAFQA2QAAAdMAtABOACMCWAAEAdz/GwGe/1gBAf+xARj+6AAn/4gB2v7dAIz/PwJA//wA0v+XArMAowAPAG8A8P/lALT/xgCa/+MAVP8KARD/6gCW/w8Brf/HAPX/swA1AHkAQQBFADkAXQB9AH4ALgGbACgCwgADAdYAngBKAZ4AeQBTANoAEAF6ABUBy/8dA7X/IAL4/xgBhwDJA9L/EAEd/ykCff+gAOX+4ABC/1gAZf8gAF////+v/n3/P//c/xL/UQDb/gkAAv81AGr9vAB+/oQARP8oALn9DwAu/q3/AP9s/5j/dP+r/4b+8v+A/iAATf3i/wj/xf9q/5j/nP9+/8D/bv/6/yf/RgAM/5UAoP4CAaT+jgHJ/ikBkv77AMX+fwA//zQAB/8VAGb/JwBJ/iUA6v79/+z+WAAW/CECl/5SAET7kwAq/08ALf+iAFL/tgCJ//7/r//b/xb/Dv98/9//2v7UABX96AKz/mIAo//q/6//Nv/V/7r/1f/6/4f/QQAs/7IAWv8jAJL/3v94/3f/1/+g/+D/J/88AF/+2P9y/73/5P8a//n/Of/b/83/Pf8KAIL/MQDC//7/av+n/53/M/+u/yL+iv9B/oX9ZP/t/oP/n/7D/73+FQBU/0YAXv8eAev+xQGL/rkDKfx8Aiv+TwXq/YwAtP/FADX/XQEu/ykBkf9KAbb/fgCa/3ED/vuhAIP/iADA/yMALQy7C3v9nAJD/xgA7P5LADr/UACF/3kAbP8gAb3/0wDc/84ADwBsATYASAFOAN4ApwDhANoA2ACEAFQA6AAqAJ0A4P/sALT/zwB+/4YCRv1HAb79QgA8/xkAPP/U/6b+IwAU/9MAu/5pAPr+/f8l/7n/dv+2/7P/N//G/wz/AwBG/yIAe/9HAHb/gwA='],
 ['Harlem Meer',-1116,-9266,'6gApK3kPhQIB//wBuP7GABH/ZAb1/+0IcQArBX4AgwWyAHsA9/+NAML/TQDD/5sBNv6/AJ7/iADY/34BVARiAYb/NwEJAyUBs/8TA93+2f+Y/90Akf/uAD//tQCz/ykBEwBYAVoAXAJsANIABgDiAc3/owCk/2MA4P8eAUj/lAB5/8gCo/6GAHb/bwAr/ywAMf8cAB7+OwB7/6IAR/82ANz/lgC+/xoCZv+5AR4AdAFzAB4BIgDzAN7/DgFx/+gAT//jABD/NQFz/sgAZf8OAYr/nAIc/x0B1f/ZAR0AHQK5/y4BGwDVAFoA8ACoAMYA5QCiAqsDegCNAIYAZgCuAFcAhwB2AMoAvQE8AB4BIwA3Ae//HAGz/08CGQDeA9n/AQRm/2EE0P5JB8P/6wFDACoBIQBQAff/VwHO/z4Bj/9HAef9LAQE/8UD5/8UAjMAtQGCAEcB6QBLAR8C6QM1ATcDUwG8AmABYQJNAOAAJgAyAev//wDP/nIEuP4LA4b+mgKL/y4BoP/FAZj/WwMiAJQBUgD5AaMAXQIgAEACWQD0ABUBTQJOARoCDgChALr/zgCf/2sAK/87ABP/DwAV/z4AUP92AJT+yAFV/pgAn/7GAAT+VgEx/1AALf8QADf/nP+S/0//xP+I/vL/wv2MAFf8awFY/KcAE/5jAFH+NgAB/v7/3v7f/1H+rP/2/f/+rPyq/nj80/5//cz+Kv58/i3+z/08/g/+nv4m/t/+lv+o/0b/kf8w/8f/7PzO/z79UABU/1MAl/9oACD/aAFZ/5sAF/+GAFf/DgBc/5f/of84/xEAF/3S/xz8q/9y/nj/Mf4I/8j9Jf9i/jj/z/5H/t/9L/0W/Yv/N/9U/2D+5/7N/mT/c/8//Q3/X//n/y3/DAAM/y4AIP9JAC7/cgBp/iIBhP5mAVj/1ACa/1IBEv/nAED/aAAp/yAA5/7f/5H+YP/l/gX/tv+J/7z/Pf/0//j+WwAL/ysB6/tKAIL91P+Y/Sj/Gf4s/7P+A//a/qf9F/6m/kD/bv58/6b9Zv/F/tf/zf7p/8z+EADj/n4AHv3FAZT+OgEf/RsC2/wRA0v9BQSJ/ZMF3vzVBdT7LQWa9pcHDv4oAQX+1ADy/fP/VP1V/xf6z/6w+z7/df4Z/8X+of7d/bL7pf4x+8b+c/YgACP8xwCR/U8Bt/0zAZv9HAFE/VkB6f16Amf9gQHP/dsAj/3mANv+SAEv/7ABRf/sB6H+3Qh7/5AGW/4dAH0bkTulAKL/MAEb//EAIv/+AMz+UgGh/mkAef91AET/QQAX//f/MP/I/y3/qf9W/0f/JP88/zf/Qv93/0j+CP9t/+3/Lf8XAOv9CQKh/rYB7/4MAp7/mwEFACIBxwBzAk8AjQCUAMYAxABvAIYAEADdANf/'],
 ['Morningside',-1866,-9552,'MwD2BxwCMAC7/zgASP9dAJb/tQCd/wwBKABOAEAAXgDCAEIAwgD4/1MB2P/mAA8AtABTAF0BLABrACAAFAHP/wwBvQCsAZMA3wCTAGEABQJKAFQC4wINAJMAhv8mAgUA8wOvACAHxv+LAMX/MQBj/1kA//5sACf/MQAR//v/HP/H/zr/nv/E/Rb+1/7O/rf9VP2K/2r/p/9j/zz/Hf5j/6v9S//b/aP+of63/uP+Y/9I/lf/Y/1DANP+sgCL/ngB7f7xAR3/3AH8/rcAMf8QAJkF3BAjAPgAOADTAEMBzQJYAGYAqQBpACIABACDAXT+nQDq/mr/5f1S/+r+2f69/uH+O/+b/xsAwf8oAGb/XQE=']
 ]
 function unpack(x,z,data){
   const raw=atob(data),word=i=>raw.charCodeAt(i)|raw.charCodeAt(i+1)<<8
   const rings=[]
   for(let j=0;j<raw.length;){
     const n=word(j);j+=2
     let X=x,Z=z,R=[]
     for(let i=0;i<n;i++,j+=4){
       // First pair is unsigned with respect to a floored origin.
       const dx=word(j),dz=word(j+2)
       X+=.01*(i?(dx<<16)>>16:dx)
       Z+=.01*(i?(dz<<16)>>16:dz)
       R.push([X,Z])
     }
     rings.push(R)
   }
   return rings
 }
 // Unsigned shoreline distance, in decimetres. The field is continuous at
 // tile boundaries, including the island in the Lake. No depth or colour
 // buffer needs copying. Economy mode uses half resolution.
 function shoreMap(T,rings,box,eco,step=eco?4:2){
   const X=box[0]-2*step,Z=box[1]-2*step
   const w=Math.ceil((box[2]-X)/step)+3,h=Math.ceil((box[3]-Z)/step)+3
   const a=new Uint8Array(w*h).fill(255)
   const edge=step*10,diag=Math.round(edge*Math.SQRT2)
   for(const R of rings){
     let x=R.at(-1)[0],z=R.at(-1)[1]
     for(const [u,v] of R){
       const d=Math.ceil(Math.hypot(u-x,v-z)*2/step)||1
       for(let i=0;i<d;i++){
         const s=(x+(u-x)*i/d-X)/step,t=(z+(v-z)*i/d-Z)/step
         for(let l=t|0;l<=(t|0)+1;l++)for(let m=s|0;m<=(s|0)+1;m++){
           const j=l*w+m
           a[j]=Math.min(a[j],Math.round(edge*Math.sqrt((l-t)**2+(m-s)**2)))
         }
       }
       x=u;z=v
     }
   }
   for(let i=w+1;i<a.length-1;i++)a[i]=Math.min(a[i],a[i-1]+edge,a[i-w]+edge,a[i-w-1]+diag,a[i-w+1]+diag)
   for(let i=a.length-w-2;i>0;i--)a[i]=Math.min(a[i],a[i+1]+edge,a[i+w]+edge,a[i+w+1]+diag,a[i+w-1]+diag)
   const map=new T.DataTexture(a,w,h,T.RedFormat)
   map.name='Ponds / distance to shore';map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
   return {map,rect:new T.Vector4(X-step*.5,Z-step*.5,1/(w*step),1/(h*step))}
 }
 const blank=T=>{const map=new T.DataTexture(new Uint8Array([255]),1,1,T.RedFormat);map.needsUpdate=true;return {map,rect:new T.Vector4()}}
 // One plane per *relief* face, independent of survey triangulation. Test
 // flat interiors first so the Reservoir needs only its outline vertices.
 function geometry(T,h,points,ids,offset){
   const p=[],planes=[],indices=[],field=h.field
   const level=(x,z)=>h(x,z)+offset
   function emit(poly){
     if(poly.length<3)return
     const [x,z]=poly[0],y=level(x,z)
     let sx=0,sz=0,D=0
     for(let j=2;j<poly.length;j++){
       const [a,b]=poly[j-1],[c,d]=poly[j]
       D=(b-z)*(c-x)-(d-z)*(a-x)
       if(Math.abs(D)<1e-7)continue
       const u=level(a,b)-y,v=level(c,d)-y
       sx=((b-z)*v-(d-z)*u)/D;sz=((c-x)*u-(a-x)*v)/D;break
     }
     if(Math.abs(D)<1e-7)return
     const first=p.length/3
     for(let i=0;i<poly.length;i++){
       const [u,v]=poly[i]
       p.push(u,level(u,v),v)
       planes.push(sx,sz,y-x*sx-z*sz)
       if(i>=2)indices.push(first,first+i-(D>0?1:0),first+i-(D>0?0:1))
     }
   }
   function uniform(a,b,c){
     if(!field)return !h.polygon
     const {X,Z,D,W,values}=field
     const x=Math.floor((Math.min(a[0],b[0],c[0])-X)/D),z=Math.floor((Math.min(a[1],b[1],c[1])-Z)/D)
     const u=Math.ceil((Math.max(a[0],b[0],c[0])-X)/D),v=Math.ceil((Math.max(a[1],b[1],c[1])-Z)/D)
     const value=values[z*W+x]
     for(let j=z;j<=v;j++)for(let i=x;i<=u;i++)if(values[j*W+i]!==value)return false
     return true
   }
   for(let i=0;i<ids.length;i+=3){
     const a=points[ids[i]],b=points[ids[i+1]],c=points[ids[i+2]]
     if(!h.polygon||uniform(a,b,c))emit([a,b,c])
     else if(Math.abs(h(...a)-h(...b))<1e-5&&Math.abs(h(...a)-h(...c))<1e-5){
       const pieces=[],y=h(...a)
       let flat=true
       h.polygon([a,b,c],q=>{pieces.push(q);if(flat&&q.some(v=>Math.abs(h(...v)-y)>.00001))flat=false})
       if(flat)emit([a,b,c]);else for(const q of pieces)emit(q)
     }else h.polygon([a,b,c],emit)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('grade',new T.Float32BufferAttribute(planes,3))
   g.setIndex(indices);g.computeBoundingSphere()
   return g
 }
 // A reflected view of existing canopy instances. Use the original
 // compact profiles and surveyed positions, even in cells where the full
 // trees normally replace them. The sky comes through transparent gaps.
 // Shared centre of the Wagner Cove platform, from Cherry Hill's park grid.
 const dockX=-1126.536,dockZ=-6154.04
 function mirror(k,opt){
   const {T,renderer:r,camera}=k
   if(k.eco||!r?.capabilities?.isWebGL2||!camera)return
   const scene=new T.Scene(),view=new T.PerspectiveCamera(82,2,.23,2710)
   scene.matrixWorldAutoUpdate=false
   const matrix=new T.Matrix4(),frustum=new T.Frustum(),sp=new T.Sphere()
   const hidden=new T.BufferGeometry(),pool=[],last=new T.Vector3(),heading=new T.Vector3(),axis=new T.Vector3(),color=new T.Color()
   const stat={calls:0,triangles:0,passes:0,ms:0},priorSun=new T.Vector3()
   let target,source,since=-5,previous=null,revision=-1,enabled=true
   let places,buildings,north,landing,lookout,dana,davis,lastDock=0
   const leaves=new T.ShaderMaterial({
     name:'Ponds / reflected foliage',toneMapped:false,
     uniforms:{profiles:{value:null},level:opt.surfaceY},
     vertexShader:`
       uniform float level;
       attribute vec3 root;
       attribute vec4 form;
       varying vec2 uvTree;
       varying vec3 tint;
       void main(){
         vec3 v=root-cameraPosition;
         if(dot(v,v)>1150000.||root.y+form.y*.125<level){gl_Position=vec4(0.,0.,2.,1.);return;}
         float g=floor(form.z/64.)/3.;
         vec2 a=fract(root.xz*vec2(.217,.352)+root.zx*.147)-.5;
         float kind=mod(floor(form.z*.125),8.);
         float shape=(kind>5.5?2.:kind>3.5?1.:kind)*2.+mod(form.z,2.);
         if(g>.5&&abs(a.y)>.333)shape=shape-mod(form.z,2.)+mod(floor(form.z*.5),2.);
         shape+=8.*step(0.,a.x);
         uvTree=vec2((shape+.008+.984*uv.x)/16.,.5*uv.y);
         float w=form.x*.125*(1.+g*(.024+.179*a.x)),h=form.y*.125;
         vec3 p=root+vec3(0.,h*uv.y,0.);
         p.xz+=normalize(vec2(-v.z,v.x)+.00001)*((uv.x-.5)*w+(.083+.169*g)*h*uv.y*a.y);
         tint=mix(vec3(.061,.109,.038),vec3(.172,.186,.066),a.x+.5)*form.w/175.;
         gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
       }
     `,
     fragmentShader:`
       uniform sampler2D profiles;
       varying vec2 uvTree;
       varying vec3 tint;
       void main(){
         vec4 f=texture2D(profiles,uvTree,-1.2);
         if(f.a<.29)discard;
         gl_FragColor=vec4(tint*(.12+f.r/f.a)*(.53+.82*uvTree.y),1.);
       }
     `
   })
   const stone=new T.ShaderMaterial({
     name:'Ponds / reflected masonry',toneMapped:false,side:T.DoubleSide,vertexColors:true,
     uniforms:{level:opt.surfaceY,solar:opt.solar},
     vertexShader:`
       varying vec3 pos,tint;
       void main(){
         tint=color;
         vec4 p=modelMatrix*vec4(position,1.);
         pos=p.xyz;
         gl_Position=projectionMatrix*viewMatrix*p;
       }
     `,
     fragmentShader:`
       varying vec3 pos,tint;
       uniform float level;
       uniform vec3 solar;
       void main(){
         vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
         if(pos.y<level+.06)discard;
         vec3 stone=all(greaterThan(tint,vec3(.98)))?vec3(.22,.198,.164):tint;
         float haze=smoothstep(160.,2120.,length(cameraPosition-pos));
         vec3 color=mix(stone*(.412+.788*max(dot(N,solar),0.)),vec3(.183,.217,.251),haze*.828);
         gl_FragColor=vec4(color,1.);
       }
     `
   })
   // A 384 px image cannot resolve individual facade bays. Project a
   // compact wall silhouette for surveyed buildings above the local trees.
   // One shared buffer, filled on lake changes only, keeps reflections
   // stable when the skyline's individual blocks unload or become detailed.
   const capacity=1240,proxyGeo=new T.BufferGeometry()
   const corners=new Float32Array(capacity*8*3),tones=new Uint8Array(capacity*8*3),walls=new Uint16Array(capacity*24)
   for(let i=0;i<capacity;i++)for(let j=0;j<4;j++){
     const a=i*8+j,b=i*8+(j+1)%4
     walls.set([a,b,a+4,a+4,b,b+4],i*24+j*6)
   }
   const vertices=new T.BufferAttribute(corners,3).setUsage(T.DynamicDrawUsage)
   const pigments=new T.BufferAttribute(tones,3,true).setUsage(T.DynamicDrawUsage)
   proxyGeo.setAttribute('position',vertices);proxyGeo.setAttribute('color',pigments)
   proxyGeo.setIndex(new T.BufferAttribute(walls,1))
   const proxy=new T.Mesh(proxyGeo,stone)
   // Fog and scene lighting differ from the walking camera. Compile these
   // actual materials for the reflection scene, including the two unlit
   // willow variants used when the north bank enters the small probe.
   const brush=new T.MeshBasicMaterial({map:new T.Texture(),side:T.DoubleSide,
     vertexColors:true,alphaTest:.219,toneMapped:false})
   const bark=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
   function prepare(compile){
     const group=new T.Group()
     group.add(new T.Mesh(hidden,leaves),new T.Mesh(hidden,stone),
       new T.Mesh(hidden,brush),new T.Mesh(hidden,bark))
     return compile(group,scene)
   }
   // One-shot survey per basin. On a sudden jump keep the tree mirror
   // live while looking up the towers in short slices. Cache just the
   // top 1,240 boxes per lake, not the original landmark records.
   const skyline=new WeakMap()
   let skylineBody=null
   function* silhouettes(body){
     const [left,north,right,south]=body.box
     const records=k.world.plan?.places,sites=k.world.marks?.places
     const xyz=new Float32Array(corners.length),rgb=new Uint8Array(tones.length)
     let n=0,work=0
     if(records&&sites){
       const X=(left+right)*.5,Z=(north+south)*.5,level=body.level
       const ranked=[]
       for(let i=0;i<sites.length;i++){
         if(!(++work%128))yield
         const b=sites[i].b
         if(!b?.members||Math.abs(X-b.x)>2670||Math.abs(Z-b.z)>2670)continue
         for(const bin of sites[i].p.bins||[]){
           if(!(++work%128))yield
           const p=b.members[bin],h=records[bin]?.h
           if(!(h>15)||!p||p.length<3)continue
           const dx=Math.max(0,left-p[0][0],p[0][0]-right)
           const dz=Math.max(0,north-p[0][1],p[0][1]-south)
           const dist=Math.sqrt(dx*dx+dz*dz)
           if(dist>2440||h<dist*.061)continue
           const top=h+(k.height?.(p[0][0],p[0][1])||0)
           if(top<level+8)continue
           ranked.push({p,top,score:(top-level)/(dist+75),bin:+bin})
         }
       }
       yield
       ranked.sort((a,b)=>b.score-a.score)
       yield
       for(const {p,top,bin} of ranked){
         if(n===capacity)break
         if(!(n%96))yield
         const [x,z,u,v]=CityGeo.bbox(p)
         if(u-x<1||v-z<1)continue
         const tone=bin%4
         for(let j=0;j<8;j++){
           const high=j>3
           const a=(n*8+j)*3
           xyz[a]=((j+1)&2)?u:x;xyz[a+1]=high?top:level-10;xyz[a+2]=(j&2)?v:z
           const value=high?90+21*tone:52+11*tone
           rgb[a]=value;rgb[a+1]=value-(bin%7);rgb[a+2]=value+7*tone-15
         }
         n++
       }
     }
     return {xyz,rgb,n,sphere:new T.Sphere(new T.Vector3((left+right)*.5,93,(north+south)*.5),2970)}
   }
   function survey(body){
     if(skylineBody===body)return
     let job=skyline.get(body)
     if(!job)skyline.set(body,job={steps:silhouettes(body)})
     if(job.steps){
       const until=performance.now()+.72
       do{
         const next=job.steps.next()
         if(next.done){skyline.set(body,job=next.value);break}
       }while(performance.now()<until)
       if(job.steps)return
     }
     corners.set(job.xyz);tones.set(job.rgb)
     vertices.needsUpdate=pigments.needsUpdate=true
     proxyGeo.setDrawRange(0,job.n*24);proxyGeo.boundingSphere=job.sphere
     skylineBody=body;revision=-1
   }
   function update(time,eye,body){
     opt.probeWeight.value=0
     if(!enabled||!body||!k.world)return
     // The first explicit tick precedes the parallel shader submission.
     // Defer the tiny mirror until the program cache has had a chance to
     // link. Screen and analytical reflections remain active in the gap.
     if(!k.prepare&&!window.walk)return
     const level=body.level,alt=eye.y-level
     if(alt<.08||alt>200)return
     camera.getWorldDirection(heading)
     const [x,z,X,Z]=body.box
     if((heading.x>0?X-eye.x:x-eye.x)*heading.x+
        (heading.z>0?Z-eye.z:z-eye.z)*heading.z-alt*heading.y< -5)return
     survey(body)
     // Keep the same 384 × 192 target. On a narrow view across Turtle
     // Pond the broad default field spent most of its pixels offscreen.
     // Tighten it around the reflected ray while allowing a little pan.
     const aperture=body.name==='Turtle Pond'&&Number.isFinite(camera.fov)?
       Math.min(82,Math.max(24,camera.fov+4.5)):82
     const factor=aperture/82
     heading.y=Math.max(.23*factor,-heading.y)
     heading.normalize()
     // Keep the small list of reflected landmarks stable while their
     // streamed details are replaced. A single timber batch captures the
     // eaves, deck and open railing at Wagner Cove, even off screen.
     if(places!==k.world.marks.places){
       places=k.world.marks.places
       buildings=places.filter(p=>p.name==='bethesda'||p.name==='belvedere'||p.name==='bowBridge')
       north=places.find(p=>p.name==='northPool')
       lookout=places.find(p=>p.name==='belvedere')
       dana=places.find(p=>p.name==='isleMeer')
       davis=places.find(p=>p.name==='davisCenter')
       landing=places.find(p=>p.name==='cherryHill')
     }
     const cove=body.name==='The Lake'?(eye.x-dockX)**2+(eye.z-dockZ)**2:Infinity
     const dock=cove<92**2&&landing?.group?.visible?landing.group:null
     const liveDock=dock?.id||0
     const elapsed=time-since
     const current=(k.world.stats.loads||0)+k.world.marks.pending.length
     if(body===previous&&elapsed>=0&&last.distanceToSquared(eye)<324){
       opt.probeWeight.value=1
       // At the landing a fraction of a metre of parallax shifts a post
       // visibly. Keep the same capture cadence and refresh on a LOD swap.
       const still=last.distanceToSquared(eye)<(dock&&cove<24**2 ? .018 : .65)&&
         axis.dot(heading)>1-.009*factor*factor&&Math.abs(view.fov-aperture)<1.5
       const sameLight=!opt.solar||priorSun.dot(opt.solar.value)>.996
       if(elapsed<.152||still&&sameLight&&lastDock===liveDock&&(elapsed<1.2||revision===current))return
     }
     const started=performance.now()
     if(Math.abs(view.fov-aperture)>.1){
       view.fov=aperture
       view.updateProjectionMatrix()
     }
     opt.surfaceY.value=level
     view.position.set(eye.x,2*level-eye.y,eye.z)
     axis.copy(heading)
     view.lookAt(heading.add(view.position));view.updateMatrixWorld(true)
     matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
     frustum.setFromProjectionMatrix(matrix)
     let n=0,tris=0
     function use(o,m){
       const g=o.geometry
       if(!g?.boundingSphere||!o.visible||!g.attributes.position||o.isInstancedMesh||n>=24)return
       sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)
       if(!frustum.intersectsSphere(sp))return
       const count=Math.min(g.drawRange.count,g.index?.count||g.attributes.position.count)/3*(g.instanceCount||1)
       if(tris+count>121000)return
       tris+=count
       const a=pool[n]||=new T.Mesh(hidden,m)
       a.material=m;a.geometry=g;a.matrixWorld.copy(o.matrixWorld);a.matrixAutoUpdate=false;a.frustumCulled=false
       scene.children[n++]=a
     }
     if(dock)for(const m of dock.children)if(m.material?.userData?.wagnerMirror)use(m,stone)
     if(body.name==='Harlem Meer'&&davis?.group?.visible){
       // Only the piles, underside and guard of the south promenade.
       for(const m of davis.group.children)if(m.material?.userData?.meerEdge)use(m,stone)
     }
     if(body.name==='Harlem Meer'&&dana?.group?.visible){
       // Retain only the textured Center on the north bank, even though
       // this district includes the much larger Conservatory Garden.
       for(const m of dana.group.children){
         const mat=m.material?.userData?.poolMirror
         if(mat)use(m,mat)
       }
     }
     if(body.name==='Turtle Pond'&&lookout?.group?.visible){
       for(const m of lookout.group.children){
         const mark=m.material?.userData
         if(mark?.poolMirror)use(m,mark.poolMirror)
         else if(mark?.pondTimber)use(m,stone)
       }
     }
     // Reserve the near tree before filling the fixed reflection budget
     // with distant canopy. Its mapped shoots leave water visible below.
     if(body.name==='The Pool'){
       const willows=north?.group
       if(willows?.visible)for(const m of willows.children){
         const mirror=m.material?.userData?.poolMirror
         if(mirror)use(m,mirror)
       }
     }
     source=source||k.scene.children.find(o=>o.name==='Manhattan · middle distance canopy')
     if(source?.visible)for(const o of source.children){
       if(!o.visible||!o.geometry.attributes.root||!o.material.uniforms.profiles)continue
       const c=o.geometry.boundingSphere.center
       if((c.x-eye.x)**2+(c.z-eye.z)**2>1650**2)continue
       leaves.uniforms.profiles.value=o.material.uniforms.profiles.value
       use(o,leaves)
     }
     if(skylineBody===body&&proxyGeo.drawRange.count)use(proxy,stone)
     for(const o of buildings){
       if(!o.group?.visible||o.dist>450)continue
       for(const m of o.group.children){
         const mat=m.material
         if(!m.geometry||mat?.transparent||m.geometry.isInstancedBufferGeometry)continue
         // Do not fill the transparent gaps between island rushes with
         // solid triangles or resubmit the dock as a second mesh.
         if(o===lookout&&(mat?.alphaTest||mat?.userData?.poolMirror||mat?.userData?.pondTimber))continue
         use(m,stone)
       }
     }
     for(const c of k.world.live.values())if(c.group?.visible&&c.dist<360){
       for(const m of c.group.children)if(m.name.startsWith('Wall elevations '))use(m,stone)
     }
     if(!n)return
     if(!target){
       target=new T.WebGLRenderTarget(384,192,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
       target.texture.name='Ponds / reflected branches';target.texture.generateMipmaps=true
       opt.probe.value=target.texture
     }
     const old=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel(),alpha=r.getClearAlpha(),auto=r.autoClear,dirty=r.shadowMap.needsUpdate
     r.getClearColor(color)
     try{
       r.setRenderTarget(target);r.autoClear=true;r.setClearColor(0,0)
       r.render(scene,view)
       opt.reflection.value.copy(matrix)
       if(opt.solar)priorSun.copy(opt.solar.value)
       opt.probeWeight.value=1;previous=body;since=time;last.copy(eye);revision=current;lastDock=liveDock
       stat.passes++;stat.calls=n;stat.triangles=tris;stat.ms=performance.now()-started
     }finally{
       r.setRenderTarget(old,face,mip);r.autoClear=auto;r.setClearColor(color,alpha)
       r.shadowMap.needsUpdate=dirty
       for(let m of scene.children)m.geometry=hidden
       scene.children.length=0
     }
   }
   return {stat,prepare,update(time,eye,body){
     try{update(time,eye,body)}catch(e){enabled=false;opt.probeWeight.value=0;console.warn('Pond reflection unavailable',e)}
   },dispose(){target?.dispose();proxyGeo.dispose();hidden.dispose();stone.dispose();leaves.dispose();brush.map.dispose();brush.dispose();bark.dispose();source=null;pool.length=0}}
 }

 // Low emergent sedges occupy the water side of natural banks. Keep
 // formal coping, fountains, boat landings and both landmark bridges bare.
 function* banks(k,bands){
   const {T}=k
   let seed=27
   const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
   const canvas=document.createElement('canvas')
   canvas.width=512;canvas.height=256
   const c=canvas.getContext('2d')
   // Reuse one quadrant of the sedge atlas for wet soil and chipped stone.
   // The red and green channels encode grazing light and grain independently.
   const gravel=c.createImageData(256,128)
   for(let i=0;i<gravel.data.length;i+=4){
     if(!(i%16384))yield
     const g=69+123*random(),a=46+157*random()
     gravel.data[i]=g;gravel.data[i+1]=a;gravel.data[i+2]=g;gravel.data[i+3]=255
   }
   c.putImageData(gravel,0,0)
   c.save();c.beginPath();c.rect(0,0,256,128);c.clip()
   for(let i=0;i<1710;i++){
     if(!(i%82))yield
     const x=random()*256,y=random()*128,d=.34+3.5*Math.pow(random(),3.4)
     const a=random()*3.14,hue=58+random()*133|0
     for(let u=x-d<0?-1:0;u<=(x+d>256?1:0);u++)for(let v=y-d<0?-1:0;v<=(y+d>128?1:0);v++){
       c.fillStyle='rgba(45,51,45,.77)';c.beginPath();c.ellipse(x-u*256+.47,y-v*128+.62,d,.69*d,a,0,6.29);c.fill()
       c.fillStyle='rgba('+hue+','+(hue+26)+','+hue+',.81)';c.beginPath();c.ellipse(x-u*256,y-v*128,d,.588*d,a,0,6.29);c.fill()
     }
   }
   c.restore()
   for(let index=1;index<4;index++){
     const x0=(index%2)*256,y0=(index>>1)*128
     c.save();c.beginPath();c.rect(x0+5,y0+5,246,120);c.clip()
     for(let i=0;i<(index===1?187:125);i++){
       if(!(i%38))yield
       const x=x0+55+146*random(),y=y0+124
       const a=(x-x0-128)/73
       const dx=a*random()*41+(random()-.5)*52
       const dy=(.19+random()*.768)*(1-.414*a*a)*(index===1?89:118)
       const width=.49+random()*(index===1?1.243:1.863)
       const top=y-dy-7,shade=random()
       const hue=shade<.11?'#ad9059':shade<.27?'#919044':shade<.57?'#648033':shade<.74?'#82984c':'#516530'
       c.fillStyle=hue
       const end=top+Math.abs(dx)*.31
       c.beginPath();c.moveTo(x-width,y)
       c.quadraticCurveTo(x+dx*.23-width,top+dy*.061,x+dx,end)
       c.quadraticCurveTo(x+dx*.23+width,top+dy*.061,x+width,y);c.fill()
       if(index===2&&Math.abs(dx)<13&&dy>68){
         c.lineWidth=1.16;c.strokeStyle='#ae9c57'
         c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,top);c.stroke()
         c.lineWidth=2.95;c.strokeStyle='#553a1f'
         c.beginPath();c.moveTo(x+dx,top+6);c.lineTo(x+dx,top-5);c.stroke()
       }
       if(index===3&&dy>55&&random()<.465){
         const tilt=.17*dx+4*random()
         c.strokeStyle='#7d8c36';c.lineWidth=1.1;c.beginPath();c.moveTo(x,y);c.lineTo(x+tilt,top+10);c.stroke()
         for(let l=0;l<8;l++){
           const s=l/9
           c.beginPath();c.ellipse(x+tilt*s+(l%2?-5:5),y-s*(dy-5)-7,2.8,5.65,l%2?-.741:.741,0,6.29);c.fill()
         }
       }
     }
     c.restore()
   }
   yield
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
   const mat=new T.ShaderMaterial({
     name:'Ponds / sedge and shingle',fog:true,side:T.DoubleSide,lights:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...T.UniformsUtils.clone(T.UniformsLib.lights),sedge:{value:tex},clock:k.time,windmap:bands,
       bankSun:k.daylight?.uniforms.nySunDir||{value:new T.Vector3(-.263,.785,.559)},bankLight:k.daylight?.uniforms.nySkyLight||{value:new T.Color(1,1,1)}},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       #include <fog_pars_vertex>
       #include <shadowmap_pars_vertex>
       uniform float clock;
       attribute vec2 leaf;
       varying vec2 coord,site,bed;
       varying float shade;
       varying vec3 point;
       void main(){
         vec3 p=position;
         bed=leaf;
         shade=.72+.27*sin(p.x*.67+p.z*.432);
         coord=uv;site=p.xz;point=position-cameraPosition;
         if(leaf.x>.0){
           float fade=leaf.x>2.?1.-smoothstep(169.,322.,length(point)):1.-smoothstep(84.,145.,length(point));
           p.y+=leaf.y*(fade-1.);
           p.xz+=vec2(.046,.021)*leaf.y*(sin(clock*1.34+p.x*.63-p.z*.014)+.55*sin(clock*3.+p.z));
         }
         vec4 worldPosition=vec4(p,1.);
         vec3 transformedNormal=mat3(viewMatrix)*vec3(0.,1.,0.);
         #include <shadowmap_vertex>
         vec4 mvPosition=modelViewMatrix*vec4(p,1.);
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       #include <fog_pars_fragment>
       #include <packing>
       #include <lights_pars_begin>
       #include <shadowmap_pars_fragment>
       #include <shadowmask_pars_fragment>
       uniform sampler2D sedge,windmap;
       uniform vec3 bankSun,bankLight;
       varying vec2 coord,site,bed;
       varying float shade;
       varying vec3 point;
       void main(){
         #include <logdepthbuf_fragment>
         vec3 col;
         if(bed.x>0.){
           vec4 f=texture2D(sedge,coord,-.61);
           float angle=abs(dot(normalize(cross(dFdx(point),dFdy(point))),normalize(point)));
           if(f.a*smoothstep(.061,.367,angle)<.416)discard;
           col=f.rgb/max(f.a,.37)*(.107+.883*sqrt(max(.0,bed.y)))*(bed.x>2.?bed.x-2.:bed.x);
         }else{
           vec2 q=site+(point.y+cameraPosition.y)*vec2(.83,.53);
           vec2 grainUV=mat2(.615,.417,-.417,.615)*q*vec2(.967,1.933);
           vec2 chips=textureGrad(sedge,vec2(.013,.516)+fract(grainUV)*.472,
             dFdx(grainUV)*.472,dFdy(grainUV)*.472).rg;
           vec4 n=texture2D(windmap,q*.291);
           vec4 pebble=texture2D(windmap,q*1.358);
           vec3 face=normalize(cross(dFdx(point),dFdy(point)));
           float sun=max(.0,dot(face,bankSun));
           if(bed.x< -1.5){
             // Foliated grey rock catches direct light on the upper plane.
             // The dark, wet basal band follows the lake's grade.
             float warmth=fract(-bed.x);
             vec3 rock=mix(vec3(.098,.095,.091),vec3(.274,.236,.183),warmth);
             float grain=sin(dot(q,vec2(76.,-96.))+bed.y*131.+11.73*n.b+14.63*pebble.g);
             float split=sin(q.x*47.-q.y*28.+bed.y*66.+9.*n.b+5.13*pebble.g+3.31*chips.y);
             rock*=(.487+.39*n.g+.273*pebble.b+.083*grain+.079*split+.868*chips.x);
             rock*=.809+.114*smoothstep(-.92,-.64,split)+.143*pebble.g;
             float wet=1.-smoothstep(.031,.099,bed.y+.032*(n.r-.5));
             float lichen=smoothstep(.59,.79,.72*n.b+.28*pebble.g)*(.35+.65*abs(face.y));
             col=mix(rock,vec3(.117,.129,.062),lichen)*(.58+.84*sun)*(1.-.59*wet);
           }else{

           if(bed.x<-.75&&bed.y<min(.127,.017+.104*n.g+.056*chips.g+.046*pebble.a))discard;
           col=mix(vec3(.072,.057,.034),vec3(.093,.111,.056),smoothstep(.21,.85,n.b))*(.38+n.g);
           col=mix(vec3(.152,.176,.067)*(.65+.58*pebble.b),col,
               smoothstep(.01,.283,bed.y+.083*(n.g-.5)));
           col*=.476+.246*pebble.a+1.48*chips.r;
           col+=vec3(.087,.065,.038)*smoothstep(.454,.68,chips.g);
           col*=(1.-.67*smoothstep(.27,1.,bed.y+.134*(n.g-.5)))*(.627+.817*sun);
           }
         }
         float lit=getShadowMask();
         gl_FragColor=vec4(col*bankLight*shade*mix(vec3(.39,.43,.513),vec3(1.),lit),1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   const baseSeed=seed
   function* create(b){
     // The player can switch ponds between two slices. Preserve the
     // same planting even when a later arrival completes first.
     let s=baseSeed^(b.name==='The Lake'?0:Math.floor(b.rings[0][0][1]*14713))
     const random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
     const p=[],uv=[],leaves=[],ids=[]
     const h=(x,z)=>(k.height?.(x,z)||0)-.135
     const reserved=b.name==='Harlem Meer'&&window.Landmarks?.davisCenter?.marshClearance||
       ((x,z,r)=>x< -1092&&x> -1312&&z> -6486&&z< -6133&&(
       window.Landmarks?.cherryHill?.landingClearance?.(x,z,r)||
       window.Landmarks?.hernshead?.landingClearance?.(x,z,r)))
     function pt(x,y,z,u,v,a,t){p.push(x,y,z);uv.push(u,v);leaves.push(a,t)}
     function quad(){const i=p.length/3;ids.push(i,i+1,i+2,i,i+2,i+3)}
     // Sample one joined cross-section at every change of direction.
     // The dry edge starts below the grass and the toe finishes below
     // the water. Adjacent lengths share their vertices, even on a bend.
     const eco=!!k.eco,{abs,cos,sin,hypot,max,min,ceil}=Math
     function sedge(X,y,Z,dx,dz,height,type,light){
       quad()
       for(const [s,t] of [[-1,0],[1,0],[1,1],[-1,1]])
         pt(X+dx*s+dz*t*.376,y+t*height*(1+.18*s),Z+dz*s-dx*t*.376,
           .5*(type%2+.5+s*.48),.5*(1-(type>>1)+.025+.95*t),light,t*height)
     }
     // Keep long stretches of open grass opposite the Pool willow. A few
     // larger ledges interrupt that line, with sedges growing in the gaps.
     // Use the actual wet edge, away from the timber walk and bespoke shore.
     function ledges(edge){
       for(const [x,z,size] of [[-1450,-8590,.89],[-1447,-8599,1.13],[-1439,-8610,.73],
           [-1411,-8627,.91],[-1476,-8543,.83],[-1488,-8548,.72]]){
         let dist=Infinity,loc
         for(const e of edge){
           const d=(e[0]-x)**2+(e[1]-z)**2
           if(d<dist){dist=d;loc=e}
         }
         if(dist>6)continue
         const [a,c,nx,nz]=loc
         for(let i=-2;i<=2;i++){
           const level=size*(.85+random()*.29),t=i*level*.99
           const r=level*(1-.29*abs(i)),p=r*(.25+.23*random())
           const X=a+nx*p+nz*t,Z=c+nz*p-nx*t
           if(!CityGeo.contains(b.rings[0],X,Z))continue
           slab(X,Z,nx,nz,r,.86*r)
           if(i%2===0)slab(X+.81*r*nx-.51*r*nz,Z+.81*r*nz+.51*r*nx,nx,nz,.47*r,.62*r)
           if(i===0||random()>.76)continue
           for(let n=0;n<5;n++){
             const d=t+.46*(random()-.5),v=.098+random()*.21
             const px=a+nx*v+nz*d,pz=c+nz*v-nx*d
             if(!CityGeo.contains(b.rings[0],px,pz))continue
             const size=.57+.55*random(),rot=n*2.396
             sedge(px,h(px,pz)-.071,pz,.48*size*cos(rot),.48*size*sin(rot),size,2+(n%2),.82+.46*random())
           }
         }
       }
     }
     // Low rushes and small schist toes on either side of the Dana
     // porches. Root each plant on the water side of the actual turn.
     // Leave a clear section opposite the middle pair of settees.
     function* meerBeds(edge){
       for(const [x,z,width,height] of [[-945,-9232.8,2.57,.728],[-939,-9232.27,2.55,.884],
         [-933.83,-9231.57,1.58,.607],[-926.49,-9230.72,1.91,.813],
         [-923.31,-9231.08,1.48,.672],[-918.82,-9235.38,1.87,.921],
         [-891.39,-9226.2,1.33,.698],[-889.3,-9227.88,2.07,.89],
         [-886.19,-9228.71,2.77,1.03],[-878.61,-9227.11,2.2,.735]]){
         let nearest=4,root
         for(const q of edge){
           const d=(q[0]-x)**2+(q[1]-z)**2
           if(d<nearest){nearest=d;root=q}
         }
         if(!root)continue
         const [a,d,nx,nz]=root,n=ceil((eco?4:9)*width)
         for(let i=0;i<n;i++){
           const t=(i+.91*random())/n*2-1,l=width*t
           const off=.117+.73*(1-t*t)*random(),X=a+nz*l+nx*off,Z=d-nx*l+nz*off
           if(!CityGeo.contains(b.rings[0],X,Z))continue
           if(!eco&&i%4===0){
             const r=.171+.243*random()
             slab(X,Z,nx,nz,r*.82,r*1.37)
             continue
           }
           const stature=height*(.676+.627*random())*(1-.41*abs(t)),u=random()*3.14
           for(let j=0;j<2;j++){
             const q=u+j*1.324,w=(.231+.34*stature)*(.81+.415*random())
             sedge(X,h(X,Z)-.061,Z,w*cos(q),w*sin(q),stature,j?2:1+i%3,.792+random()*.418)
           }
         }
         yield
       }
     }
     function slab(x,z,nx,nz,r,w){
       const j=p.length/3,N=5,yaw=random()*.67-.335,dx=nx*cos(yaw)+nz*sin(yaw),dz=nz*cos(yaw)-nx*sin(yaw)
       const level=h(x,z),rise=(.194+.36*random())*r+.027
       const type=-2-random(),slope=.37*random()-.19,bias=.13+random()*.18
       for(let i=0;i<N;i++){
         const a=6.28318*(i+.22*random())/N
         const u=r*(.8+.47*random())*cos(a),v=w*(.78+.49*random())*sin(a)
         const cap=.47+.409*random(),X=x+dx*u+dz*v,Z=z+dz*u-dx*v
         pt(X,h(X,Z)-.094,Z,0,0,type,-.094)
         const off=rise*(.47+.56*random())+slope*v
         pt(x+(X-x)*cap+dx*bias*r,level+off,z+(Z-z)*cap+dz*bias*r,0,0,type,off)
       }
       pt(x+dx*bias*r,level+rise,z+dz*bias*r,0,0,type,rise)
       // The two western landings provide their own detailed footings.
       // Retire only this slab after sampling so the rest of the shore
       // keeps its random sequence and all existing vertex indices.
       if(reserved(x,z,r)){p.length=3*j;uv.length=leaves.length=2*j;return}
       for(let i=0;i<N;i++){
         const a=j+2*i,b=j+2*((i+1)%N)
         ids.push(a,b,a+1,a+1,b,b+1,a+1,b+1,j+2*N)
       }
     }
     let northEdge
     for(const [j,R] of b.rings.entries()){
       const L=R.length
       let area=0
       for(let i=0;i<L;i++)area+=R[i][0]*R[(i+1)%L][1]-R[(i+1)%L][0]*R[i][1]
       const side=(j?-1:1)*Math.sign(area),edge=[]
       for(let i=0;i<L;i++){
         const [x,z]=R[i],[u,v]=R[(i+1)%L],len=hypot(u-x,v-z)
         if(len<.021)continue
         const n=ceil(len/(eco?2.63:1.315))
         for(let t=0;t<n;t++)edge.push([x+(u-x)*t/n,z+(v-z)*t/n,(z-v)*side/len,(u-x)*side/len])
       }
       const length=edge.length
       for(let i=0;i<length;i++){
         if(!(i%128))yield
         const [a,d,nx,nz]=edge[i],[,,px,pz]=edge[(i+length-1)%length]
         const dot=px*nx+pz*nz,inv=1/max(.92,1+dot)
         const xx=dot<-.68?nx:(px+nx)*inv,zz=dot<-.68?nz:(pz+nz)*inv
         const hollow=.57*sin(a*.23+d*.28)+.31*sin(a*.954-d*.097)+.38*cos(d*.166-a*.25)
         const jitter=.56*sin(a*4.66+d*2.19)+.45*cos(d*5.43-a*3.18)
         const off=.08+.072*jitter,w=.561+.181*hollow+.183*jitter
         const y=.059+.042*jitter+.009*hollow
         function lip(distance,up,t){
           const X=a+xx*distance,Z=d+zz*distance
           pt(X,h(X,Z)+up,Z,0,0,-1,t)
         }
         // Only the buried seam extends landward. No obstruction is
         // added to a shared path, dock or pedestrian surface.
         edge[i].start=p.length/3
         edge[i].hollow=hollow;edge[i].w=w
         lip(-.314-.162*jitter,-.065,0)
         lip(off,y,.22)
         if(!eco)lip(.67*w,.013+.032*jitter,.76)
         lip(w,-.088,1.)
       }
       for(let i=0;i<length;i++){
         if(!(i%47))yield
         const E=edge[i],F=edge[(i+1)%length],[a,d,nx,nz]=E,[end,f]=F
         const len=hypot(end-a,f-d),{hollow,w}=E
         if(b.shoreCut?.(a,d)||hypot(a+1074,d+6316)<32||hypot(a+918,d+6221)<91||hypot(a+849,d+6415)<56)continue
         for(let j=0;j<(eco?2:3);j++){
           const u=E.start+j,v=F.start+j
           ids.push(u,v,u+1,v,v+1,u+1)
         }
         if(eco)continue
         // Low seams of eroded schist. Ground the blocks on the water
         // side only. The mown sections alternate with exposed shelves.
         const seam=.49*cos(.386*a-.153*d)+.32*sin(.137*d-.452*a)-.394*hollow
         if(len>.28&&seam>-.038+random()*.52){
           const n=1+(seam>.52&&len>.71)
           for(let j=0;j<n;j++){
             const s=(j+.26+.471*random())/n,r=.084+.244*random()+.119*max(0,seam)
             const off=.078+r*.73+random()*.064
             const X=a+s*(end-a)+nx*off,Z=d+s*(f-d)+nz*off
             slab(X,Z,nx,nz,r,min(r*(1.19+.85*random()),.633*len))
             if(seam>.393&&r>.21){
               const k=(j%2?-.71:.717)*r
               slab(X+nx*r*.914+nz*k,Z+nz*r*.914-nx*k,nx,nz,r*.47,.59*r)
             }
           }
         }
         if(hollow<-.28+random()*.704)continue
         const num=ceil((1.05+random()*1.83)*len)
         for(let j=0;j<num;j++){
           const r=random(),off=.134+.61*random()*w
           const X=a+r*(end-a)+nx*off,Z=d+r*(f-d)+nz*off
           const height=(.293+random()*.509)*max(.53,.52+hollow),y=h(X,Z)-.061
           const type=random()<.39?1:1+Math.floor(3*random())
           for(let m=0;m<2;m++){
             const yaw=m*1.376+.53*random(),width=.116+.415*height
             const dx=width*(nx*cos(yaw)-nz*sin(yaw)),dz=width*(nz*cos(yaw)+nx*sin(yaw))
             const light=.783+.47*random()
             // Keep reeds out of the Loeb launch deck. Consume both
             // random draws first to preserve every other shoreline.
             if(X> -890&&X< -812&&Z> -6385&&Z< -6310&&window.Landmarks?.loebBoathouse?.maskFurniture?.(X,Z))continue
             if(reserved(X,Z,width))continue
             sedge(X,y,Z,dx,dz,height,type,light)
           }
         }
       }
       if(!eco&&!j&&b.name==='The Pool')ledges(edge)
       if(!j&&b.name==='Harlem Meer')northEdge=edge
     }
     if(northEdge)yield* meerBeds(northEdge)
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setAttribute('leaf',new T.Float32BufferAttribute(leaves,2))
     g.setIndex(ids)
     yield
     g.computeBoundingSphere()
     const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true
     return mesh
   }
   return {create,material:mat,dispose(){tex.dispose();mat.dispose()}}
 }
 window.CityPonds=function CityPonds(k,tidal,rainSurface='vec3 waterImpact(vec2 p,float d){return vec3(0.);}'){
   const {T,scene}=k,eco=!!k.eco
   if(!k.survey?.city||!T.DataTexture)return
   const group=new T.Group()
   group.name='Manhattan · lakes'
   const shared={
     surfaceY:{value:-90},reflection:{value:new T.Matrix4()},probe:{value:null},probeWeight:{value:0},
     solar:tidal.solar,sunTint:tidal.sunTint,power:tidal.power,bands:tidal.bands,wind:tidal.wind,
     pondLight:tidal.estuaryLight||{value:new T.Color(1,1,1)},pondAutumn:k.autumn||{value:0},
     dropTime:tidal.dropTime||k.time,rainRate:tidal.rainRate,waveClock:tidal.waveClock||k.time,
     clock:k.time||{value:0},lens:{value:new T.Vector4()}
   }
   const reflected=mirror(k,shared),size=new T.Vector2()
   function material(shore,level,name){
     const bow=name==='The Lake'&&window.Landmarks?.bowBridge?.waterGLSL
     const fleet=name==='Conservatory Water'&&window.KerbsRadio?.(k)
     const mirrorEnabled=k.lens?.target&&!new URLSearchParams(location.search).has('dryMirror')
     const tannin=name==='The Lake' ? .98 : name==='The Pool' ? .88 : name==='Reservoir' ? .04 : fleet ? .31 : .69
     const m=new T.ShaderMaterial({
       name:'Ponds / leaf light',fog:true,defines:reflected?{BRANCHES:1}:{},
       // One base program for ordinary pools. Keep the shelter flag local
       // to this material, like its shore field, elevation and tannin.
       uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...shared,...fleet?.uniforms,shore:{value:shore.map},rect:{value:shore.rect},
         poolY:{value:level},tannin:{value:tannin},turtleBasin:{value:name==='Turtle Pond'}},
       vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        #include <fog_pars_vertex>
        attribute vec3 grade;
        varying vec3 incident,plane;
        void main(){
          incident=position-cameraPosition;
          plane=grade;
          vec4 mvPosition=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*mvPosition;
          #include <logdepthbuf_vertex>
          #include <fog_vertex>
        }
       `,
       fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        #include <fog_pars_fragment>
        varying vec3 incident,plane;
        uniform sampler2D bands,shore;
        uniform vec4 lens,rect;
        ${fleet?'uniform vec4 sailPos[8],sailSet[8],sailTrack[10];':''}
        uniform vec3 solar,sunTint;
        uniform float power,wind,clock,poolY,tannin;
        uniform bool turtleBasin;
        uniform vec3 pondLight;
        uniform float waveClock,pondAutumn;
        ${rainSurface}
        #ifdef BRANCHES
          uniform sampler2D probe;
          uniform mat4 reflection;
          uniform float surfaceY,probeWeight;
        #endif
        void main(){
          #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)
            if(!(vFragDepth>1.))discard;
          #endif
          #include <logdepthbuf_fragment>
          vec3 ray=incident;
          // Exact centre-ray depth, including over the 16 m breaklines in
          // the DEM. This prevents skinny triangles registering as AO edges.
          #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)
            if(vIsPerspective>.5&&lens.x>0.){
              vec3 screen=vec3((gl_FragCoord.xy*lens.xy-1.)*lens.zw,-1.);
              vec3 dir=screen*mat3(viewMatrix);
              float height=dot(cameraPosition.xz,plane.xy)+plane.z-cameraPosition.y;
              float dist=height/(dir.y-dot(dir.xz,plane.xy));
              if(dist>0.&&dist<19000.){
                // Outside streamed tiles the coarse aerial underlay uses
                // MSAA centroid rather than centre depth. Draw in front of
                // its nearest subpixel sample, not just its centre.
                float pixel=lens.y*lens.w*dist;

                float offset=min(.013*dist,max(0.,pixel*.91-.028)/max(.058,abs(dir.y)));
                #ifndef BRANCHES
                  // The low-memory aerial underlay interpolates over 53 m
                  // cells and can slope inland below the surveyed bank.
                  offset+=2.9*smoothstep(345.,535.,dist)/max(.22,abs(dir.y));
                #endif
                gl_FragDepthEXT=log2(1.+dist-offset)*logDepthBufFC*.5;
                ray=dir*dist;
              }
            }
          #endif
          vec2 site=ray.xz+cameraPosition.xz;
          vec2 st=(site-rect.xy)*rect.zw;
          float bank=texture2D(shore,st).r*25.5;
          float t=waveClock,range=max(.001,length(ray));
          vec3 eye=-ray/range;
          const mat2 A=mat2(.462,.886,-.886,.462),B=mat2(-.82,.572,-.572,-.82);
          vec4 breeze=texture2D(bands,A*site/96.+t*vec2(.0021,.00043))-.5;
          vec4 fetch=texture2D(bands,B*site/289.+t*vec2(.0006,.0018))-.5;
          // Long sheltered reaches are nearly still. Short, separated
          // bands catch the breeze where the channel opens. Give the
          // short waves their own speed rather than stretching the arch.
          vec2 drift=.041*breeze.ba;
          vec4 rough=texture2D(bands,B*site/13.63+drift*.57+t*vec2(-.043,.003),-.32)-.5;
          vec4 fine=texture2D(bands,A*site/4.27+drift+t*vec2(.073,-.019),-.54)-.5;
          float sheltered=smoothstep(.13,8.8,bank);
          float fetchLight=smoothstep(-.264,.254,.875*breeze.b+.719*fetch.b+.263*rough.b);
          float chop=(.484+.739*fetchLight)*wind*mix(.432,1.,sheltered);
          ${bow?`
          // The banks close in on both sides of Bow Bridge. The exposed
          // Lake still catches the wind beyond the two sheltered channels.
          vec2 bowReach=(site+vec2(1074.05685,6315.58192))*vec2(.882,1.13);
          float lee=1.-smoothstep(14.,74.,length(bowReach));
          chop*=1.-lee*(.742-.51*smoothstep(1.,1.37,wind));
          `:''}
          ${!bow&&!fleet?`
          if(turtleBasin){
            // Short fetch under Vista Rock. Preserve the windier patch
            // at the east opening and the rain impacts below.
            float inlet=smoothstep(16.,55.,length(site+vec2(1086.,6810.)));
            chop*=mix(.128,.316,inlet)+.491*smoothstep(1.,1.37,wind);
          }
          `:''}
          vec2 slope=(rough.rg*B*.047+fine.rg*A*.045+.016*breeze.rg)*chop;
          vec4 comb=fine;
          #ifdef BRANCHES
            // Independent cross ripples keep the long wind rows from
            // converging into radial streaks when looking down from Bow.
            const mat2 C=mat2(.42,.908,-.908,.42);
            comb=texture2D(bands,(C*site)*vec2(.958,.578)+drift*1.8+t*vec2(-.141,.009),-.32)-.5;
            slope+=.038*chop*comb.rg*C;
          #endif
          vec3 impact=waterImpact(site,range);
          slope-=impact.xy*.115;
          vec3 N=normalize(vec3(slope.x,1.,slope.y));
          vec3 D=reflect(-eye,N);
          float skyY=max(0.,D.y),glance=clamp(eye.y,0.,1.);
          float fresnel=.043+.87*pow(1.-clamp(glance+.027+.52*dot(slope,eye.xz),0.,1.),4.63);
          vec3 sky=mix(vec3(.278,.337,.407),vec3(.073,.151,.299),pow(smoothstep(-.02,.84,skyY),.42));
          #ifdef NY_SKY_AVAILABLE
            sky=nySky(D,sky,2.69+1.68*chop);
          #else
            sky*=pondLight;
          #endif
          float sunny=max(0.,dot(D,solar));
          sky+=sunTint*power*.068*pow(sunny,12.);
          float shadow=texture2D(shore,st+solar.xz*rect.zw*11.).r*25.5;
          float light=mix(.31,1.,smoothstep(.34,8.8,shadow+1.47*breeze.r))*mix(.46,1.,smoothstep(.3,7.,bank));
          // Broken patches of leaf shadow and dissolved tannins, warmer in
          // the shallows. The water is optically deep a few metres off shore.
          float clear=clamp(.55+.65*fetch.b+.33*breeze.a+.16*rough.b,0.,1.);
          vec3 body=mix(vec3(.016,.055,.046),vec3(.036,.092,.083),clear);
          body=mix(body,mix(vec3(.034,.056,.014),vec3(.083,.121,.031),clear),tannin);
          // The apparent bottom slides behind the bank at a much smaller
          // angle than the incident ray. A thin silt shelf transitions to
          // submerged leaf matter, then to nearly opaque open water.
          float shelf=1.-smoothstep(.14,3.16,bank);
          if(shelf>0.&&range<64.){
            float path=(.09+.31*bank)/sqrt(.4375+.5625*glance*glance);
            vec2 foot=site-path*(eye.xz*.75+slope*1.32);
            vec4 bed=textureLod(bands,foot*.51,1.6+smoothstep(3.,19.,range)*2.2);
            float gravel=smoothstep(.23,.85,.61*bed.b+.39*bed.a);
            vec3 ochre=mix(vec3(.043,.051,.018),vec3(.147,.144,.067),gravel);
            body=mix(body,ochre*(.68+.37*bed.r+.21*rough.a),shelf*(1.-smoothstep(19.,63.,range)));
          }
          float ridge=clamp(.31*rough.a+.43*fine.r+.21*fine.g+.78*comb.r+.16*comb.g,-.68,.68);
          body*=pondLight*mix(.44,1.,light)*(.932+.175*rough.a+.271*fetch.r+.28*ridge*chop);
          // Fine pollen rafts break up the reflections in sheltered water.
          // Only the surveyed banks supply a nonzero shore term.
          float margin=1.-smoothstep(1.,4.4,bank);
          float scum=margin*smoothstep(.122,.385,breeze.b*.54+rough.a*.376+fine.r*.39);
          float canopy=1.-smoothstep(.03,.18,skyY-.021*breeze.g);
          vec3 leafTint=pondLight*mix(vec3(1.),vec3(1.82,.824,.504),pondAutumn);
          vec3 colour=mix(sky,leafTint*vec3(.065,.096,.050)*(.71+breeze.g),canopy*.83);
          // Cover flight views outside the local probe, and devices
            // without a reflection target. Trace the
            // reflected direction up to ~120 m in the shoreline field and
            // estimate where the ray clears the bank's uneven tree line.
            bool fallback=true;
            #ifdef BRANCHES
              fallback=probeWeight<=0.||abs(poolY-surfaceY)>=.06;
            #endif
            if(glance<.71&&fallback){
              vec2 across=normalize(D.xz+vec2(.0001,0.));
              float reach=max(.5,bank*.9);
              for(int j=0;j<4;j++){
                float gap=texture2D(shore,st+rect.zw*across*reach).r*25.5;
                reach+=max(0.,gap-1.2)*.94;
              }
              vec2 rim=site+across*reach;
              vec4 canopyTex=texture2D(bands,rim*.016)+texture2D(bands,rim*.147)*.32;
              float treeTop=4.1+9.*canopyTex.b;
              float height=D.y*(reach+7.)/max(.01,length(D.xz));
              float hit=1.-smoothstep(treeTop-2.8,treeTop+2.8,height);
              hit*=smoothstep(0.,.0001,rect.z);
              vec3 grove=vec3(.067,.106,.058)*(.47+.54*canopyTex.r+.49*rough.a);
              colour=mix(colour,grove*leafTint,hit*.927);
            }
          #ifdef BRANCHES
            if(probeWeight>0.&&abs(poolY-surfaceY)<.06){
              vec3 echo=D;
              vec4 screen=reflection*vec4(echo,0.);
              vec2 uv=screen.xy/max(.001,screen.w)*.5+.5;
              vec2 edge=min(uv,1.-uv);
              vec4 hit=textureLod(probe,uv,.085+.72*glance+.17*chop);
              float blend=smoothstep(0.,.05,min(edge.x,edge.y))*probeWeight;
              vec3 gap=mix(leafTint*vec3(.048,.075,.032),sky,smoothstep(-.012,.072,D.y));
              // Relight the compact silhouette every frame. Rebuilding its
              // geometry is unnecessary when a cloud front crosses a lake.
              vec3 ambient=mix(pondLight,leafTint,smoothstep(.003,.036,hit.g-max(hit.r,hit.b)));
              colour=mix(colour,gap*(1.-hit.a)+hit.rgb*ambient,blend);
            }
          #endif
          // Far reflections of the shore remain visible from steep angles.
          colour*=.83+.17*light;
          vec3 outRGB=mix(body,colour*vec3(.83,.879,.802),fresnel);
          outRGB=mix(outRGB,pondLight*vec3(.12,.148,.041)*(.66+light*.54),scum*.73);
          float spread=min(.19,.47*fwidth(ridge));
          float fleck=smoothstep(.305-spread,.534+spread,ridge);
          outRGB+=pondLight*(vec3(.042,.051,.046)*fleck*light*chop+vec3(.121,.146,.162)*impact.z);
          float shine=max(0.,dot(normalize(eye+solar),N));
          float r=.028+.047*smoothstep(9.,217.,range)+.019*chop;
          float q=1.+(r*r-1.)*shine*shine;
          outRGB+=light*sunTint*power*.0039*r*r/(.35+glance)/max(q*q,.000005);
          float pondCoverage=1.;
          ${bow||fleet?`
          // The bridge and model boats evaluate their iron, cloth, foam
          // and sandstone in daylight units. Keep the water and reflected
          // silhouette in that basis until their coverage has been mixed.
          vec3 daylightBasis=max(pondLight,vec3(.007));
          outRGB/=daylightBasis;
          body/=daylightBasis;
          ${bow?bow(mirrorEnabled):window.KerbsRadio.ripple(mirrorEnabled)}
          outRGB*=daylightBasis;
          `:''}
          ${name==='The Lake'&&window.Landmarks?.cherryHill?`
          // Light falls off under the edge of the deck, close enough
          // that the skyline projection cannot see the wet timbers.
          vec2 cove=site-vec2(${dockX},${dockZ});
          if(dot(cove,cove)<17.){
            vec2 dock=mat2(.994254,-.107048,.107048,.994254)*cove;
            vec2 edge=abs(dock+vec2(0.,.063))-vec2(1.725,1.704);
            float under=length(max(vec2(0.),edge));
            float gap=under+.042*ridge+.014*rough.b;
            float shade=.442*(1.-smoothstep(.0,.317,gap))+.166*(1.-smoothstep(.015,1.27,gap));
            outRGB*=1.-shade;
          }
          `:''}
          // Preserve texture inside the analytically traced bridge and
          // sail silhouettes. All ripple bands are fixed to world space.
          outRGB*=1.+clamp(.34*ridge*chop+.066*breeze.a,-.32,.32);
          gl_FragColor=vec4(outRGB,pondCoverage);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
       `
     })
     k.skyProbe?.(m)
     m.userData.noShadow=true
     m.onBeforeRender=(renderer,scene,camera)=>{
       const p=camera.projectionMatrixInverse.elements,target=renderer.getRenderTarget()
       if(target)size.set(target.width,target.height)
       else renderer.getDrawingBufferSize(size)
       shared.lens.value.set(2/size.x,2/size.y,p[0],p[5])
     }
     return m
   }
   let detail,painting
   function paint(){
     const next=(painting??=banks(k,tidal.bands)).next()
     if(next.done){detail=next.value;painting=null}
   }
   function advance(b){
     // The old synchronous assembly pushed a full-length shoreline,
     // texture and vertex upload into the same frame as the district.
     const until=performance.now()+(eco?.64:.94)
     do{
       if(!detail){paint();continue}
       const next=(b.job??=detail.create(b)).next()
       if(next.done){
         b.job=null
         b.fringe=next.value;b.fringe.name='Reeds / '+b.name
         group.add(b.fringe)
         break
       }
     }while(performance.now()<until)
   }
   const bodies=[],fallback=blank(T),stream=material(fallback,-10)
   function mesh(name,node,m,geometry){
     const o=new T.Mesh(geometry,m)
     o.name=name;o.renderOrder=354;o.matrixAutoUpdate=false;node.add(o)
     return o
   }
   const ground=()=>k.height||(()=>0)
   const levels=[9.62,13.63,35.11,15.32,17.07,30.35,4.03,9.15]
   for(const [name,x,z,data] of basins){
     const rings=name==='Conservatory Water'?[window.CityPonds.kerbsRing()]:unpack(x,z,data),box=CityGeo.bbox(rings[0])
     const vec=rings.map(r=>r.map(([u,v])=>new T.Vector2(u,v)))
     const ids=T.ShapeUtils.triangulateShape(vec[0],vec.slice(1)).flat()
     const level=(k.height?levels[bodies.length]:0)-.135
     bodies.push({name,box,rings,points:rings.flat(),ids,level,mesh:null,shore:null})
   }
   function surface(b){
     // Leave entity creation and GPU upload to the usual visibility
     // pass. Only the relief vertices and 2 m distance grid are cached.
     if(!b.geometry||b.profile!==k.height){
       const g=geometry(T,ground(),b.points,b.ids,-.135)
       b.geometry?.dispose();b.geometry=g;b.profile=k.height
       if(b.mesh)b.mesh.geometry=g
     }
     b.shore??=shoreMap(T,b.rings,b.box,eco)
   }
   function show(b){
     if(!b.mesh||b.profile!==k.height)surface(b)
     if(!b.mesh)b.mesh=mesh('Water / '+b.name,group,material(b.shore,b.level,b.name),b.geometry)
     b.mesh.visible=true
   }
   let idle
   function prepareReflection(compile){
     const link=reflected?.prepare(compile)
     // The first jump across the park can reveal all eight outlines in
     // one tick. Use genuine browser idle time behind the loading screen,
     // at most one outline per slice. Never wait on the CPU work.
     if(window.requestIdleCallback&&k.height&&!idle&&!window.walk){
       const pending=bodies.filter(b=>!b.geometry),until=performance.now()+4500
       function more(deadline){
         idle=0
         if(window.walk||performance.now()>until)return
         if(deadline.timeRemaining()>9){
           const b=pending.pop()
           if(b&&!b.geometry)surface(b)
         }
         if(pending.length)idle=window.requestIdleCallback(more)
       }
       if(pending.length)idle=window.requestIdleCallback(more)
     }
     return link
   }
   // Small channels use the actual per-cell triangles, including the
   // clipping at both Drives. A single field spans all water levels.
   let local
   function ravine(q){
     if(local)return local
     const rings=unpack(-1340,-8920,q.data)
     const shore=shoreMap(T,rings,q.box,eco,eco?2:1)
     const pools=q.levels.map(level=>({box:q.box,rings,level,material:material(shore,level,'The Loch')}))
     return local={q,pools,shore,rings:[rings[0]],shoreCut:q.shoreCut,name:'The Loch'}
   }
   function tile(c,points,ids,offset){
     const p=[],I=[]
     const tributary=k.height?.woods&&c.x>=-1440&&c.x<=-1120&&c.z>=-8960&&c.z<=-8640&&window.CityNorthWoods?.loch
     let split
     const memorial=k.world?.marks?.places?.find(site=>site.name==='memorial')
     for(let j=0;j<points.length;j+=2)p.push([c.x+points[j]*.01,c.z+points[j+1]*.01])
     for(let i=0;i<ids.length;i+=3){
       const [a,b,d]=[p[ids[i]],p[ids[i+1]],p[ids[i+2]]]
       const x=(a[0]+b[0]+d[0])/3,z=(a[1]+b[1]+d[1])/3
       // The Memorial's recessed basins supply their own water at every
       // detail level. A duplicate hydrography triangle can move above
       // either waterfall as the flight camera's depth bias increases.
       if(memorial?.p?.basin&&Math.abs(x-memorial.b.x)<115&&Math.abs(z-memorial.b.z)<115&&memorial.p.basin(...memorial.toLocal(x,z)))continue
       // Central Garden has a transparent surface over a submerged
       // swimming circuit. Both it and the basin floor exist in every LOD.
       if(Math.abs(x+598.6164)<11&&Math.abs(z+5574.813)<13&&window.Landmarks?.seaLions?.basin?.(x,z))continue
       // Large lakes have a single uncut mesh. Do not draw a duplicate
       // whenever a matching cell streams in, even at clipped tile edges.
       if(bodies.some(({box:[u,v,U,V],rings})=>x>=u-.016&&x<=U+.016&&z>=v-.016&&z<=V+.016&&CityGeo.contains(rings[0],x,z)&&!rings.some((r,j)=>j&&CityGeo.contains(r,x,z))))continue
       if(tributary&&x>=-1337&&x<=-1132&&z>=-8916&&z<=-8648){
         const j=tributary.index(x,z)
         const section=(split??=[])[j]??=[]
         section.push(ids[i],ids[i+1],ids[i+2])
         continue
       }
       I.push(ids[i],ids[i+1],ids[i+2])
     }
     if(split)split.forEach((I,i)=>{
       const b=ravine(tributary).pools[i]
       mesh('Water / The Loch '+c.id,c.group,b.material,geometry(T,ground(),p,I,offset))
     })
     if(I.length)mesh('Water / '+c.id,c.group,stream,geometry(T,ground(),p,I,offset))
   }
   scene.add(group)
   let catalog,gapstow,reservoir
   function update(time,eye){
     let nearest=null,min=360**2,job=null,closest=Infinity
     const list=k.world?.marks?.places
     if(list&&catalog!==list){
       catalog=list
       gapstow=list.find(o=>o.name==='gapstow')
       reservoir=list.find(o=>o.name==='reservoir')
     }
     let made=false,later,far=Infinity
     for(const b of bodies){
       const [u,v,U,V]=b.box
       const d=Math.max(u-eye.x,0,eye.x-U)**2+Math.max(v-eye.z,0,eye.z-V)**2
       const id=b.name==='The Pond'?'gapstow':b.name==='Reservoir'?'reservoir':null
       const custom=id==='gapstow'?gapstow:id==='reservoir'?reservoir:null
       // The hand-built Gapstow and Reservoir water includes a bridge
       // reflection and a plume. Give it priority in the detailed views.
       const overlay=custom?.group?.visible&&custom.current>=0&&custom.current<2
       if(b.fringe)b.fringe.visible=false
       if(d>3300**2||overlay){if(b.mesh)b.mesh.visible=false;continue}
       // A first visit on foot used to clip and triangulate all eight
       // surfaces at once. Survey the active foreground immediately and
       // admit at most one distant outline per tick. Keep the full
       // high-altitude view intact and let offline checks run in one pass.
       if(!b.mesh&&k.renderer&&d>360**2&&eye.y-b.level<100){
         if(d<far){far=d;later=b}
         continue
       }
       if(!b.mesh)made=true
       show(b)
       if(d<(eco?83:149)**2&&eye.y-b.level<(eco?39:78)&&b.name!=='Conservatory Water'&&!id){
         if(b.fringe)b.fringe.visible=true
         else if(d<closest){job=b;closest=d}
       }
       if(d<min){nearest=b;min=d}
     }
     if(later&&!made)show(later)
     if(local){
       const {q,rings}=local,d=q.nearest(eye,rings[0])
       if(d<min&&d<99**2)nearest=local.pools[q.index(eye.x,eye.z)]
       const draw=d<(eco?83:149)**2&&eye.y<(eco?46:85)
       if(draw&&!local.fringe&&d<closest)job=local
       if(local.fringe)local.fringe.visible=draw
     }
     if(job)advance(job)
     reflected?.update(time,eye,nearest)
   }
   function dispose(){
     if(idle)window.cancelIdleCallback?.(idle)
     for(const b of bodies){
       b.fringe?.geometry.dispose();b.mesh?.material.dispose();b.geometry?.dispose();b.shore?.map.dispose()
     }
     if(local){
       local.fringe?.geometry.dispose()
       local.shore.map.dispose()
       for(const b of local.pools)b.material.dispose()
     }
     group.removeFromParent();group.clear()
     detail?.dispose();reflected?.dispose();fallback.map.dispose();stream.dispose()
   }
   // The surveyed tidal inlet uses the same brushwork and lighting as
   // the inland banks. One atlas and one program live for this city.
   function bankMaterial(){
     while(!detail)paint()
     return detail.material
   }
   return {tile,update,dispose,bodies,bankMaterial,prepareReflection,stats:reflected?.stat}
 }
 // The model yacht, shore coping and pond must share a single survey ring.
 let kerbs
 window.CityPonds.kerbsRing=()=>kerbs||=unpack(...basins.find(q=>q[0]==='Conservatory Water').slice(1))[0]
})()


;
// city/portals.js
;;(()=>{
'use strict'
// Tiny index of screened shop bays. The records reference signs.bin by row
// and bind to that particular snapshot, so a stale pair cannot open a door.
;((host)=>{
 const kinds={0:'deli',2:'market',3:'bakery',4:'pharmacy',5:'pizza',8:'salon',9:'coffee',
  10:'dining',11:'dining',12:'barber',15:'dining',17:'dining',18:'wine',20:'dining',31:'dining',42:'bar',43:'bank'}
 const cm=x=>Math.round(x*100+1e-5),cell=(i,j)=>i*65536+j
 const stride=19,header=20
 // Ground-floor storefronts checked against the bespoke façades.
 // An optional third value keeps the specified upstairs entry strip.
 // Keep extended PRT1 codes invalid on every other building / tenant.
 const reviewed={
   1025046:[355,'BECCO'],1025038:[662,'YUM YUM TOO'],
   1006761:[5,"DUMPLING N' DIPS"],1075651:[13,'THE BAO'],
   1006756:[15,'NAN XIANG XIAO LONG BAO'],1006755:[17,'BUTTER SMASHBURGERS'],
   1006673:[30,"MAMOUN'S FALAFEL"],
   1006674:[32,"2 BROS PIZZA"],
   1006749:[33,"JOJU"],
   1006672:[28,"LOONG NOODLE"],
   1006670:[22,"MOLLY'S COFFEE HOUSE"],
   1079066:[697,"EATS ON 48 MARKETPLACE"],
   1026569:[689,"TUMI"],
   1026567:[683,"UT 47 KITCHEN & BAR",-1.47],
   1026571:[693,"DUNKIN"],
   1026568:[687,"ESCO DRUG CO"],
   1079065:[695,"YUMMY CHEESE PASTA"],
   1026570:[691,"HUDSON BAGEL"],
   1005843:[113,"RAY'S CANDY STORE"],
   1005838:[123,"AVENUE A DELI & GRILL"],
   1005840:[119,"SUPERIORITY BURGER"],
   1005841:[117,"ST. DYMPHNA'S"],
   1077644:[111,"YUCA BAR & RESTAURANT"],
   1005842:[115,"MAYA TAQUERIA"],
   1009907:[37,"NIGHTINGALE"],
   1083523:[41,"SULLALUNA"],
   1083522:[43,"BERIMBAU"],
   1083525:[49,"THE GREY DOG"],
   1009610:[496,"KIM'S KIMBAP"],
   1066991:[500,"MURRAY'S BAGELS"],
   1080145:[504,"CHIPOTLE MEXICAN GRILL"],
   1078114:[50,"UMAMI SUSHI"],
   1010522:[44,"SHIN TAKUMI"],
   1078113:[48,"HELLO HALLOUMI"],
   1083537:[54,"FIDDLESTICKS"],
   1078481:[223,"NEW YORK BEER DISPENSARY",-1.47],
   1013723:[221,"CLOVER PROVISIONS",-1.47],
   1013730:[205,"FLANNERY'S BAR"],
   1013731:[203,"DONUT PUB",-1.47],
   // alphabetCity
   1004353:[24,"MASHBILL WINE AND SPIRITS"],
   1004466:[94,"BOBWHITE COUNTER"],
   1004467:[96,"ABC BEER CO"],
   1004746:[137,"RIDGE PANTRY"],
   1004747:[133,"THE SUMMIT"],
   1004930:[219,"REVISION"],
   1004932:[223,"POP'S PIZZA OF EAST VILLAGE"],
   1004972:[34,"MAMA'S BAR"],
   1004975:[28,"THE HAIRY LEMON"],
   1005038:[205,"THE GREAT CABIN",1.47],
   1005041:[199,"MERCER & FALL"],
   1005913:[151,"DANNY AND COOP'S"],
   1076870:[149,"BLANK STREET",1.47],
   1077643:[153,"SAND SANDWICHES",-1.47],
   1077647:[147,"VILLAGE SQUARE PIZZA",-1.47],
   1079676:[26,"26 TOBACCO SHOP"],
   1084635:[41,"RYE KITCHEN"],
   // chelseaWest
   1012331:[203,"TERRACE 203 PROVISIONS"],
   1012332:[205,"TIA POL",1.47],
   1013579:[318,"ABAYA THAI CUISINE"],
   1013716:[243,"CHELSEA LIVING ROOM",1.47],
   1014745:[141,"LOCK HAIR"],
   1014791:[163,"LANE & PIER"],
   1015513:[64,"FOREIGNER"],
   1015547:[46,"DANNY'S"],
   1015549:[50,"LE BISTROQUET"],
   1015551:[54,"BELL 54 HAIR"],
   1016931:[37,"WOLFE TONE'S PUB & KITCHEN"],
   1078717:[64,"MASALA KING"],
   1080517:[170,"PORT 170 SALON"],
   // eastSide
   1018335:[178,"VEZZO"],
   1019146:[592,"PASTA VIA",1.47],
   1019148:[596,"CAFFE VENICE"],
   1019474:[341,"PREVITI PASTA & PIZZA"],
   1019475:[339,"HUNAN VILLAGE"],
   1019477:[335,"STILL DELI"],
   1019848:[365,"COLETTA"],
   1019954:[545,"WHITE DELI"],
   1020357:[707,"ABITINO'S PIZZA",-1.47],
   1020358:[711,"BALKAN EXPRESS",1.47],
   1038233:[941,"BLANK SLATE"],
   1038249:[939,"LA CAVA"],
   1038442:[953,"SOCARRAT"],
   1038473:[973,"BUTTERCUP BAKESHOP"],
   1039629:[954,"MIKIYA WAGYU SHABU HOUSE"],
   1039939:[1026,"PROFIT CHINESE RESTAURANT"],
   // essex
   1003741:[521,"EL CASTILLO DE JAGUA II"],
   1003857:[43,"CERVO'S"],
   1003860:[49,"DIMES"],
   1003972:[111,"DAWN PRODUCE"],
   1004030:[343,"PAPA JOHN'S PIZZA"],
   1004033:[353,"GOLDEN FOREST"],
   1004143:[151,"PEARL BARBER CO."],
   1004319:[126,"REX"],
   1005276:[247,"THE TEN BELLS"],
   1005278:[243,"OLIVE FINCH SANDWICHES"],
   1005575:[288,"BEN MEAT MARKET"],
   1005579:[280,"LUCKY KING BAKERY"],
   1005581:[276,"DUSK GROCER"],
   1005582:[274,"YUNNAN RICE NOODLE"],
   1005698:[14,"HEALTHY DELUXE"],
   1090677:[355,"CHA &"],
   // garment
   1013653:[352,"MERCATO"],
   1015954:[1006,"MANHATTAN WINE SHOP"],
   1022698:[148,"TOASTIES"],
   1024766:[246,"PS KITCHEN"],
   1024930:[574,"LOCAL 42"],
   1034257:[20,"PAVE NYC"],
   1034258:[22,"ST. PATRICK'S BAR AND GRILL"],
   1034269:[46,"EMPORIUM BRASIL"],
   1034322:[39,"NINO'S 46"],
   1034325:[31,"PIZZA FOTO"],
   1034499:[58,"PIG 'N' WHISTLE"],
   1034505:[62,"LITTLE ITALY PIZZA"],
   // hudsonSquare
   1007793:[187,"SPRING STREET WINE SHOP"],
   1008063:[48,"RAKU"],
   1008323:[174,"OLD TBILISI GARDEN"],
   1008334:[130,"PEPE ROSSO TO GO"],
   1008340:[144,"RYE GROCER"],
   1008640:[548,"TRE GIOVANI"],
   1008648:[147,"THE BITTER END",1.47],
   1008649:[149,"WICKED WILLY'S",-1.47],
   1077797:[540,"COURT STREET GROCERS"],
   1077800:[184,"MOTEK"],
   1077840:[546,"MARUMI"],
   // manhattanville
   1053508:[2040,"ROSE DELI"],
   1053769:[404,"BIRCH DUSK FRUIT & VEG"],
   1053770:[406,"PIZZA EXPRESS"],
   1055213:[2128,"ROW HOUSE"],
   1058892:[2300,"POPEYES"],
   1058893:[2302,"HARLEM DISCOUNT LIQUOR & WINE"],
   1058896:[2308,"STONE 2308 HAIR & SKIN",1.47],
   1059494:[2531,"GUIRA & TAMBORA"],
   1060535:[2542,"UNION IVY PROVISIONS",-1.47],
   1060536:[2546,"MOMO'S MAGIC KITCHEN",1.47],
   1060538:[2554,"DOMINO'S",1.47],
   1060745:[2643,"WILLOW 2643 FOOD MARKET"],
   1060749:[2651,"WENDY'S WINE & LIQUORS"],
   1060752:[2657,"DUSK 2657 GROCERY"],
   1061376:[1739,"VILLAGE CHICKEN AND BURGER"],
   // midtownSouth
   1013488:[387,"GREEN BLEND EATERY"],
   1013489:[389,"WALTER'S BAR"],
   1014145:[265,"URBAN VEGAN KITCHEN"],
   1014168:[286,"BROOKLYN BAGEL & COFFEE COMPANY"],
   1014189:[292,"DE LAUREN WINES"],
   1014944:[165,"EXCELLENT DUMPLING HOUSE"],
   1015014:[761,"OLYMPIA DELI & JUICE"],
   // secondAve
   1006201:[78,"MEAMA CAFE & RESTAURANT"],
   1006202:[80,"CONWAY DINER"],
   1006217:[69,"DOWNTOWN BURRITOS"],
   1006371:[332,"LADY WONG"],
   1006372:[334,"RICE BIRD"],
   1006802:[231,"HI-COLLAR",1.47],
   1006803:[229,"SOBAYA"],
   1006898:[218,"LITTLE ULUH"],
   1006899:[220,"PARTEA"],
   1077690:[85,"FOMO MOMO"],
   1083485:[99,"THE HEADLESS WIDOW",-1.47],
 }
 function approvedStore(p){
   const t=reviewed[p.id]
   return !!t&&p.num===t[0]&&p.name===t[1]
 }
 const lobbyStrip=p=>reviewed[p.id]?.[2]||0
 // Codes 0..200 continue to represent centimetres. Codes 201..255
 // extend the range in exact 1/16 m steps, matching the survey grid.
 const gapValue=code=>code<=200?code/100:2+(code-200)/16
 function gapCode(gap){
   const code=gap<=2?cm(gap):200+Math.round((gap-2)*16)
   if(code<0||code>255||gapValue(code)!==gap)throw Error('Unrepresentable portal setback')
   return code
 }
 function checksum(bytes,from=0){
   let h=2166136261
   for(let i=from;i<bytes.length;i++)h=Math.imul(h^bytes[i],16777619)
   return h>>>0
 }
 function unpack(buffer){
   if(!buffer)return
   const bytes=ArrayBuffer.isView(buffer)?new Uint8Array(buffer.buffer,buffer.byteOffset,buffer.byteLength):new Uint8Array(buffer)
   return new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 }
 function signs(buffer){
   const v=unpack(buffer)
   if(!v||v.byteLength<8||v.getUint32(0)!==0x53474e31)throw Error('SGN1 header')
   const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength),total=v.getUint32(4,true)
   if(total>65535||total*18>bytes.length-8)throw Error('SGN1 count')
   const starts=new Uint32Array(total),decoder=new TextDecoder()
   let i=8
   for(let j=0;j<total;j++){
     starts[j]=i
     const n=bytes[i+16]
     if(!n||n>100||bytes[i+13]>=46)throw Error('SGN1 label')
     i+=17+n
   }
   if(i!==bytes.length)throw Error('SGN1 length')
   return {bytes,total,get(sign){
     const p=starts[sign]
     if(p===undefined)throw Error('SGN1 index')
     const label=decoder.decode(bytes.subarray(p+17,p+17+bytes[p+16])),j=bytes[p+13]
     return {sign,label,name:label,j,kind:kinds[j]||'shop',u:bytes[p+12]/255,num:v.getUint16(p+14,true),
       id:String(v.getUint32(p,true)),edgeX:v.getInt32(p+4,true)/100,edgeZ:v.getInt32(p+8,true)/100}
   }}
 }
 function bay(edgeW,flats,n,slot){
   const bw=(edgeW-Math.abs(flats))/n
   return {w:bw-.36,offset:flats*.5+(slot+.5-n*.5)*bw}
 }
 // The relief grid is shared with the offline compiler. Exact extrema of
 // the triangular pavement, including grid cuts between all four corners.
 function bounds(p,height,r,v0,v1){
   const quad=[[-r,v0],[r,v0],[r,v1],[-r,v1]].map(([u,v])=>[p.x+p.c*u+p.s*v,p.z-p.s*u+p.c*v])
   let low=Infinity,high=-Infinity
   height.polygon(quad,poly=>{
     for(const [x,z] of poly){
       const h=height(x,z)
       low=Math.min(low,h);high=Math.max(high,h)
     }
   })
   return {low,high}
 }
 // No extra PRT1 bytes. Recompute the same solution from the encoded
 // floor level and setback. Null means the original single sill suffices.
 const tread=.316
 function stairs(p,height){
   if(!height.polygon)return null
   if(p.y-bounds(p,height,.82,0,p.gap+.15).low<=.171001)return null
   const width=1.696,top=p.y-.007
   for(let count=2;count<=3;count++)for(let pad of [.52,.66,.43,.83]){
     const landing=Math.max(pad,p.gap+.18-(count-1)*tread)
     const run=landing+(count-1)*tread
     const first=bounds(p,height,width/2,0,landing)
     if(top-first.high<.026-1e-6)continue
     const end=bounds(p,height,width/2,run-.012,run+.041)
     let min=Math.max(.075,(top-end.low-.17)/(count-1)),max=.167
     for(let i=1;i<count;i++){
       const v=landing+(i-1)*tread
       const h=bounds(p,height,width/2,v,v+tread).high
       max=Math.min(max,(top-h-.026)/i)
     }
     if(min>max)continue
     const rise=Math.min(max,Math.max(min,(top-(end.low+end.high)/2)/count))
     return {count,run,rise,landing,width}
   }
   return false
 }
 function stepHeight(p,v){
   const {count,run,landing,rise}=p.stairs
   if(v>run)return
   return p.y-.007-Math.max(0,Math.min(count-1,Math.ceil((v-landing)/tread)))*rise
 }
 function stepMesh(k,p){
   const {count,landing,rise,width}=p.stairs
   k.group(p.x,p.y,p.z,p.ry,()=>{
     for(let i=0;i<count;i++){
       const end=landing+i*tread,d=i?tread:landing-.035,center=end-d/2
       const y=-.007-i*rise,h=.82+y
       k.box(0,y-h/2,center,width,h,d,0x847f79)
       k.box(0,y-.013,end-.022,width-.004,.03,.047,0xb7b1a5)
       for(let j of [.064,.081])k.box(0,y+.0005,end-j,width-.075,.004,.009,0x4a4641)
       if(!i&&d>.58)k.box(0,y+.0005,center,width-.005,.003,.009,0x554f49)
     }
   })
 }
 function index(list){
   const bins=new Map(),grid=new Map()
   for(let p of list){
     bins.set(+p.id,p)
     const q=cell(Math.floor(p.x/32),Math.floor(p.z/32))
     let bucket=grid.get(q)
     if(!bucket)grid.set(q,bucket=[])
     bucket.push(p)
   }
   function face(id,x,z){
     const p=bins.get(+id)
     return p&&cm(x)===cm(p.edgeX)&&cm(z)===cm(p.edgeZ)?p:null
   }
   function near(x,z,radius=16){
     const found=[]
     if(!Number.isFinite(x+z+radius)||radius<0||!list.length||Math.abs(x)>30000+radius||Math.abs(z)>30000+radius)return found
     const test=p=>{if((p.x-x)**2+(p.z-z)**2<=radius*radius)found.push(p)}
     if(radius>=512)list.forEach(test)
     else for(let i=Math.floor((x-radius)/32);i<=Math.floor((x+radius)/32);i++)
      for(let j=Math.floor((z-radius)/32);j<=Math.floor((z+radius)/32);j++)grid.get(cell(i,j))?.forEach(test)
     return found
   }
   return {count:list.length,list,byBin:id=>bins.get(+id)||null,face,near}
 }
 function decode(k,buffer,signBuffer){
   const v=unpack(buffer)
   if(!v||!signBuffer||!k?.height||v.byteLength<header||v.getUint32(0)!==0x50525431)return []
   const count=v.getUint32(4,true),dict=v.getUint32(12,true)
   const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength)
   if(count>65535||dict!==header+stride*count||dict>=v.byteLength||checksum(bytes,header)!==v.getUint32(16,true))return []
   const src=signs(signBuffer)
   if(checksum(src.bytes)!==v.getUint32(8,true))return []
   const streets=JSON.parse(new TextDecoder().decode(bytes.subarray(dict))),list=[],ids=new Set()
   if(!Array.isArray(streets))return []
   for(let i=header;i<dict;i+=stride){
     const row=src.get(v.getUint16(i,true)),dx=v.getInt16(i+2,true),dz=v.getInt16(i+4,true)
     const n=bytes[i+6],slot=bytes[i+7],flats=[0,-1.47,1.47,-1.62,1.62][bytes[i+8]]
     const depth=bytes[i+9]/10,y=v.getInt16(i+10,true)/100,ref=v.getInt16(i+12,true)/100
     const lintel=v.getUint16(i+14,true)/1000,street=streets[v.getUint16(i+16,true)],gap=gapValue(bytes[i+18])
     if(gap>2&&(!approvedStore(row)||n!==1||slot!==0||flats!==lobbyStrip(row)))return []
     const edgeW=Math.hypot(dx,dz)/100,ry=Math.atan2(-dz,dx),c=Math.cos(ry),s=Math.sin(ry)
     // For an edge whose length along an axis is an odd number of centimetres,
     // SGN1 rounds the midpoint up. Recover the original half-centimetre.
     const edgeX=row.edgeX-(dx&1)*.005,edgeZ=row.edgeZ-(dz&1)*.005
     const {w,offset}=bay(edgeW,flats,n,slot),x=edgeX+c*offset,z=edgeZ-s*offset
     const base=k.height(edgeX+s*.22,edgeZ+c*.22)
     const head=base+lintel-.154-Math.min(lintel*.188,row.j===36?.68:.78)-y
     const h=Math.max(head+.2,Math.min(3.94,base+lintel-y-.143))
     if(ids.has(row.id)||n>5||slot>=n||!Number.isFinite(w+offset)||w<5.8||w>11||depth<5.8||depth>12||typeof street!=='string')return []
     ids.add(row.id)
     if(!Number.isFinite(base)||Math.abs(base-ref)>.006||head<2.29||h<2.52)continue
     const p={...row,edgeX,edgeZ,edgeW,x,z,ry,c,s,w,depth,y,base,h,head,gap,street,seed:+row.id%65536,offset,slot,n}
     // The matched 40 Hudson retail bay shares its edge with a private
     // door. Preserve the recorded offset, slot and stairs for both.
     if(p.id==='1001563'&&p.num===40&&p.label==='FINE COLLECTIONS'&&p.kind==='wine'){
       p.name=p.label='TRIBECA WINE MERCHANTS';p.title='Tribeca Wine Merchants'
     }
     const fit=stairs(p,k.height)
     if(fit===false)continue
     if(fit)p.stairs=fit
     list.push(p)
   }
   return list
 }
 function CityPortals(k,bytes,signBuffer){
   try{return index(decode(k,bytes,signBuffer))}
   catch{return index([])}
 }
 Object.assign(CityPortals,{stepMesh,stepHeight})
 if(typeof module==='object'&&module.exports)module.exports=Object.assign(CityPortals,{signs,checksum,bay,stride,header,cm,bounds,stairs,approvedStore,lobbyStrip,gapCode,gapValue})
 else host.CityPortals=CityPortals
})(globalThis)

})()
;
// city/priorityCrossings.js
;// Measured pedestrian crossings for unusual intersection geometries.
// See research/priorityCrossings.md for the OTI 2024 camera notes.
// Environmental details and paint use the survey batches of their
// home cell. There is no independent ground plane or playback queue.
;(()=>{
'use strict'
const {sin,cos,abs,hypot,atan2,PI,max,round}=Math
const key=(x,z)=>Math.floor(x/160)*4096+Math.floor(z/160)
const cells=new Map(),routes=[]
function tile(x,z){
 const id=key(x,z)
 if(!cells.has(id))cells.set(id,{rows:[],returns:[],fixtures:[],omit:new Set(),move:new Map()})
 return cells.get(id)
}
const omit=(x,z)=>tile(x,z).omit.add(x+'|'+z)
const move=(x,z,X,Z)=>tile(x,z).move.set(x+'|'+z,[X,Z])
const fixture=(x,z,...m)=>tile(x,z).fixtures.push([x,z,...m])
const push=row=>tile(row[0],row[1]).rows.push(row)
// A row's first seven entries remain the ordinary CSCL convention.
// Positive t follows the pedestrian axis. s is the motor lane axis.
// The measured stripe lengths replace only the automatic fitter.
function arm(name,x,z,X,Z,width,near,far){
 const L=hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L,phase=atan2(b,a)
 const route={name,priority:true,x,z,X,Z,a,b,L,width,lines:[]}
 const point=(t,s=0)=>[x+a*t+b*s,z+b*t-a*s]
 route.point=point
 for(const side of [-1,1]){
    const [r,count=1,plaza=false,back=0]=side<0?near:far
    const [u,v]=side<0?[x,z]:[X,Z]
    const cx=u+sin(r)*back,cz=v+cos(r)*back,root=tile(cx,cz)
    const reach=hypot(1.83,count*.738+.745)+.12
    const active=new Set()
    for(let dx of [-reach,reach])for(let dz of [-reach,reach])active.add(tile(cx+dx,cz+dz))
    for(const entry of active)entry.returns.push([cx,cz,r,count,plaza,name,entry!==root])
 }
 routes.push(route)
 push([(x+X)*.5,(z+Z)*.5,0,phase*1e4,width*100,L*100,0,route])
 return route
}
function zebra(q,n=round((q.L-1.28)/.9144)){
 const {width:w,L,name}=q
 for(let i=0;i<=n;i++){
    const t=.64+i*(L-1.28)/n
    let left=-w*.5,right=w*.5
    // Half-width flare into the pedestrian triangle on West 24th.
    if(name==='W24'&&i<6)left=i?-15.361:-13.852
    if(name==='N24'&&i===n)right=1.965
    if(name==='SW39'&&i===n||name==='SE39'&&!i)left=-.746
    q.lines.push([(left+right)*.5,t-L*.5,right-left,.3048])
 }
}
function panel(x,z,X,Z,width,color=0,glyph=0,type=11){
 const a=atan2(X-x,z-Z)
 push([(x+X)*.5,(z+Z)*.5,type,a*1e4,hypot(X-x,Z-z)*100,width*100,[color,glyph]])
}
function shorten(x,z,t,r,l,w,head,tail){
 omit(x,z)
 const shift=(head-tail)*.5
 const X=x+sin(r*.0001)*shift,Z=z-cos(r*.0001)*shift
 push([X,Z,t,r,l-100*(head+tail),w,0])
}
function bar(x,z,X,Z){
 panel(x,z,X,Z,.6096)
}
function signal(x,z,rot,heads,road,axis,r1,r2,arrows){
 fixture(x,z,'signal',rot,[heads,road,axis,r1,r2,arrows])
}
function madison(){
 for(const [x,z] of [
    [-299.49,-2419.98],[-299.39,-2423.32],[-299.14,-2404.36],[-309.12,-2411.99],
    [-294,-2438.92],[-298.47,-2439.99],[-302.05,-2439.78],[-290.47,-2401.8],
    [-293.73,-2399.44],[-287.52,-2397.79],[-289.18,-2393.32],[-284.6,-2387.51]
 ])omit(x,z)
 // The former western spur is part of the plaza. The only usable
 // crossing is now the broad one at the southern end of the island.
 zebra(arm('W24',-311.65,-2392.6427,-311.65,-2382.499,10.813,
   [-3.10894,5,true],[.02469,5]))
 zebra(arm('N24',-304.261,-2396.1891,-287.0742,-2399.4856,4.04,
   [-1.51599,2,true],[2.08397,2]))
 zebra(arm('S24',-303.8568,-2380.3375,-291.7339,-2381.6467,3.66,
   [-1.25099,1,false,.031],[1.6467,2,true]))
 zebra(arm('E24',-286.7544,-2383.3843,-281.0091,-2391.2161,3.94,
   [-.49194,1,true,.019],[2.28232,2]))
 bar(-328.61,-2391.554,-328.477,-2386.052)
 bar(-304.161,-2401.667,-289.312,-2404.524)
 const west=-1.5382,north=-3.087
 signal(-305.552,-2393.623,1.287,[west],'W  24 ST','5 AVE',west,north,4)
 signal(-287.479,-2402.031,-1.175,[north],'5 AVE','BROADWAY',.055,.572,10)
 signal(-277.803,-2388.371,-.418,[north,west],'5 AVE','BROADWAY',.075,.631,10)
 move(-313.9,-2381.86,-318.689,-2381.591)
 // The Park-side turning lane is east of the green strip.
 const lane=z=>-298.52+.06893*(z+2456.97)
 function bicycle(A,B){
    panel(lane(A),A,lane(B),B,1.8,0,0,4)
 }
 bicycle(-2456.97,-2404.128)
 bicycle(-2402.642,-2400.513)
 bicycle(-2395.847,-2383.898)
 panel(-296.97,-2466.89,-296.328,-2461.671,.139)
 panel(-299.021,-2466.704,-298.511,-2461.527,.139)
 for(let side of [0,-3.287]){
    let x=lane(-2456.814)-3.152+side
    panel(x,-2456.814,x+3.494,-2404.918,.114,0,0,3)
 }
}
function park39(){
 shorten(-74.16,-3634.01,3,30640,5603,11,0,2.803)
 shorten(-51.99,-3557.39,3,-615,5602,11,0,2.321)
 // The north island is usable as two approaches. Keep it intact.
 // On the south side the 14 mm Greenstreet surround coincides with
 // the concrete and bridges right over the two curb returns.
 for(const [x,z] of [
  [-72.69,-3602.25],[-72.29,-3605.8],[-53.07,-3589.14],[-53.4,-3585.63],
  [-71.45,-3588.07],[-53.7,-3603.2],[-79.99,-3594.18],[-45.18,-3596.5]
 ])omit(x,z)
 zebra(arm('W39',-82.1659,-3598.684,-81.5911,-3589.7022,5.81,
   [-3.09187,2],[.05476,2]))
 zebra(arm('E39',-44.9174,-3600.9115,-44.3535,-3592.1009,4.49,
   [-3.115,1,false,.022],[.2148,1,false,.021]))
 zebra(arm('NW39',-77.6834,-3602.0532,-67.3274,-3602.7471,4.296,
   [-1.73777,1,false,.033],[1.83235,1,false,.023]))
 zebra(arm('NE39',-59.2425,-3603.2264,-48.8027,-3603.9259,4.296,
   [-1.65527,1,false,.039],[1.74292,1,false,.024]))
 zebra(arm('SW39',-76.962,-3587.7295,-65.5733,-3588.4925,4.296,
   [-1.17339,1,false,.036],[1.01042,1,false,.044]))
 zebra(arm('SE39',-59.2654,-3588.8178,-47.514,-3588.754,4.108,
   [-.91315,1,false,.04],[1.391,1,false,.031]))
 bar(-76.974,-3607.347,-68.721,-3607.873)
 bar(-57.762,-3584.162,-48.522,-3584.781)
 move(-66.6,-3602.56,-65.40,-3604.514)
 move(-60.01,-3602.81,-59.951,-3605.212)
 move(-65.17,-3587.83,-65.44,-3585.496)
 move(-62.63,-3589.75,-62.421,-3586.618)
 move(-79.24,-3600.17,-78.858,-3600.169)
 const a=.062747,b=a+PI*.5
 signal(-78.191,-3604.374,.831,[a-PI,b],'E  39 ST','PARK AVE',b,a,5)
 signal(-46.784,-3586.584,-2.144,[a,b],'E  39 ST','PARK AVE',b-PI,a-PI,6)
}
function vanderbilt(){
 for(const [x,z] of [[-152.01,-3926.8],[-154.67,-3929.94],[-159.98,-3917.79],[-154.49,-3958.19]])omit(x,z)
 shorten(-194.15,-3913.84,5,-16351,6022,162,5.456,0)
 // The striped bend is continuous from E43 to Vanderbilt Avenue.
 // Blend the measured radii with a zero tangent error at each end.
 const angle=.06274657314,C=cos(angle),S=sin(angle)
 const at=(u,v)=>[-162.27+C*u+S*v,-3926.02-S*u+C*v]
 const west=arm('W43',...at(-3.36,3.211),...at(-3.36,13.783),6.72,[-3.08374,2],[.05651,2])
 const north=arm('N43',...at(4.214,-3.635),...at(16.278,-3.635),7.27,[-1.50434,2],[1.63448,2])
 west.vanderbilt=north.vanderbilt=true
 west.curves=[]
 for(let j=0;j<=10;j++){
    const w=3.944+j*.9186,n=5.112+j*1.036
    west.lines.push([0,w-8.497,6.72,.3048])
    north.lines.push([0,n-10.246,7.27,.3048])
    const curve=[]
    for(let i=0;i<=24;i++){
       const f=i/24,a=f*PI*.5,r=w+(n-w)*f*f*(3-2*f)
       for(let s of [-.1524,.1524])curve.push(at(sin(a)*(r+s),cos(a)*(r+s)))
    }
    west.curves.push(curve)
 }
 bar(...at(4.734,-8.63),...at(15.797,-8.63))
 fixture(...at(3.461,-8.663),'regStop',angle+PI)
 fixture(...at(17.107,-8.663),'regStop',angle+PI)
 // End the older double yellow at the start of the stop box.
 const ox=-154.49,oz=-3958.19
 const end=t=>[ox+t*sin(-.071),oz-t*cos(-.071)]
 panel(...end(-22.021),...end(27.905),.38,0,0,2)
 const paint=(u,v,U,V,b)=>panel(...at(u,v),...at(U,V),b)
 const stem=7.274
 const letter=(u,x,y,X,Y,w)=>paint(stem-u-x,-13.215+y,stem-u-X,-13.215+Y,w)
 // Stretched STOP road stencil, read from the north.
 for(let [i,bits] of [0b0011111,0b0000000,0b1110111,0b1101101].entries()){
    const u=(i-1.5)*.736
    if(i===1){
       letter(u,.079,.041,.079,2.167,.151)
       letter(u,-.262,2.285,.423,2.285,.234)
       continue
    }
    if(i===2){
       letter(u,-.241,2.278,.31,2.278,.22)
       letter(u,-.241,.117,.31,.117,.209)
       for(let s of [-.197,.264])letter(u,s,.222,s,2.167,.141)
       continue
    }
    const draw=(j,...p)=>{if(bits&(1<<j))letter(u,...p)}
    draw(0,-.226,2.278,.289,2.278,.22)
    draw(1,-.226,.117,.289,.117,.209)
    draw(2,-.197,1.246,-.197,2.167,.141)
    draw(3,-.226,1.141,.286,1.141,.204)
    draw(4,.264,.221,.264,1.037,.142)
    draw(5,-.197,.221,-.197,1.037,.141)
    draw(6,.264,1.246,.264,2.167,.142)
 }
}
// OTI resolves the curbside eastbound bike lane along Madison
// Square Park. The centerline estimate put it on the hotel side.
function twentySixth(){
 for(const [x,z] of [[-292.42,-2549.64],[-284.13,-2550.13],[-276.11,-2550.61],
                    [-267.82,-2551.1],[-246.97,-2552.34],[-198.84,-2555.2]])omit(x,z)
 const x=-295.14,z=-2542.98,X=-168.53,Z=-2550.915
 const L=hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
 const pt=(t,d)=>[x+a*t+b*d,z+b*t-a*d]
 panel(x,z,X,Z,1.833,0,0,4)
 panel(...pt(.087,1.961),...pt(L-.068,1.961),.117)
 for(let i=0;i<11;i++){
    const j=7.48+i*10.652
    panel(...pt(j,1.816),...pt(j+1.011,1.036),.142)
 }
}
madison()
twentySixth()
park39()
vanderbilt()
// The Greenstreet ring is a distinct surveyed layer over the
// concrete. Trim only the top 4.4 m of its southern refuge. Reuse
// the entire sidewalk and all higher branches and tree positions.
function trimCap(layers){
 let ends
 const next=layers.map(layer=>{
    const [kind,p,I,S]=layer
    if(kind!==11)return layer
    const P=p.slice(),ids=[],edges=[],end=[]
    const h=i=>p[i*2+1]*.01-3680+3585.757+(p[i*2]*.01-160+62.44)*.065
    function cut(a,b){
       const f=h(a)/(h(a)-h(b)),j=P.length*.5
       for(let i=0;i<2;i++)P.push(p[2*a+i]+f*(p[2*b+i]-p[2*a+i]))
       return j
    }
    const south=i=>p[2*i+1]*.01-3680>-3594
    for(let n=0;n<I.length;n+=3){
       const q=I.slice(n,n+3)
       if(!south(q[0])){ids.push(...q);continue}
       const clipped=[]
       let a=q[2]
       for(const b of q){
         if(h(a)*h(b)<0)clipped.push(cut(a,b))
         if(h(b)>=0)clipped.push(b)
         a=b
       }
       for(let j=2;j<clipped.length;j++)ids.push(clipped[0],clipped[j-1],clipped[j])
    }
    for(let n=0;n<S.length;n+=2){
       const a=S[n],b=S[n+1]
       if(!south(a)||h(a)>=0&&h(b)>=0){edges.push(a,b);continue}
       if(h(a)<0&&h(b)<0)continue
       const j=cut(a,b)
       if(h(a)>=0){edges.push(a,j);end[0]=j}
       else{edges.push(j,b);end[1]=j}
    }
    if(end[0]!=null&&end[1]!=null){
       edges.push(...end)
       ends=end.map(i=>[P[2*i],P[2*i+1]])
    }
    return [kind,P,ids,edges]
 })
 if(!ends)return next
 // Extend the back edge of the surveyed flags up to the trimmed
 // Greenstreet. The tiled relief and its walking surface stay joined.
 return next.map(layer=>{
   const [kind,p,I,S]=layer
   if(kind!==1)return layer
   for(let n=0;n<S.length;n+=2){
      const b=S[n],a=S[n+1]
      if(p[b*2]!==10144||p[b*2+1]!==9275||p[a*2]!==9396||p[a*2+1]!==9348)continue
      const c=p.length/2,d=c+1
      return [kind,p.concat(ends[0],ends[1]),I.concat(a,c,b,c,d,b),S.slice(0,n).concat(b,d,c,a,S.slice(n+2))]
   }
   return layer
 })
}
const prepared=new WeakMap()
function prepare(c){
 const sheet=cells.get(key(c.x,c.z))
 if(!sheet||!c.data?.d||!c.data?.g)return
 const {d,g}=c.data
 let next=prepared.get(d)
 if(!next){
    const m=(d.m||[]).filter(r=>!sheet.omit.has(r[0]+'|'+r[1])).concat(sheet.rows)
    const f=(d.f||[]).map(r=>{
       const point=sheet.move.get(r[0]+'|'+r[1])
       return point?[...point,...r.slice(2)]:r
    }).concat(sheet.fixtures)
    next={d:{...d,f,m},g:c.x===-160&&c.z===-3680?trimCap(g):g}
    prepared.set(d,next);prepared.set(next.d,next)
 }
 if(next.d===d)return
 c.data={...c.data,...next}
 if(next.g!==g)c.groundAt=null
}
function fit(c,broad){
 for(const [x,z,r,n,plaza,,shared] of cells.get(key(c.x,c.z))?.returns||[]){
    const modules=Array.from({length:n},(_,i)=>i-(n-1)*.5)
    broad(x,z,r,1,modules,plaza,shared,n===1?.253:0)
 }
}
window.PriorityCrossings={prepare,fit,cells,routes}
})()

;
// city/roofDetail.js
;// NYC OTI 2024 plate residuals, © City of New York, CC BY 4.0.
// Source, changes and coverage are in research/roof-detail.md.
;(()=>{
 'use strict'
 const source=`
 uniform sampler2D rdMap;
 uniform vec4 rdAxes[4];
 uniform vec2 rdCenters[4];
 uniform float rdStrength;
 float roofDetailAt(vec2 worldXZ){
   // Ordered south to north. No texture repeat or cross-patch filtering.
   int id=worldXZ.y>1480.?0:worldXZ.y>0.?1:worldXZ.y> -3400.?2:3;
   vec2 site=worldXZ-rdCenters[id];
   vec4 m=rdAxes[id];
   vec2 q=vec2(dot(site,m.xy),dot(site,m.zw));
   vec2 uv=q*.5+.25+vec2(id==1||id==3?.5:0.,id>1?.5:0.);
   vec2 dx=dFdx(uv),dy=dFdy(uv);
   float edge=max(abs(q.x),abs(q.y));
   float pixel=max(length(dx),length(dy))*832.;
   if(edge>.494||rdStrength==0.||pixel>4.)return 1.;
   float v=textureGrad(rdMap,uv,dx,dy).r;
   float fade=(1.-smoothstep(.479,.494,edge))*(1.-smoothstep(1.5,4.,pixel));
   return 1.+(v*(255./256.)-.5)*fade*rdStrength;
 }
 uniform sampler2D rdLibrary;
 uniform float rdAppearance;
 float roofDetailAt(vec2 worldXZ,vec3 pigment){
   // Preserve the measured field right through its neutral samples and
   // courtyard holes. Crossfade to the material library outside its edge.
   int id=worldXZ.y>1480.?0:worldXZ.y>0.?1:worldXZ.y> -3400.?2:3;
   vec2 site=worldXZ-rdCenters[id];
   vec4 m=rdAxes[id];
   vec2 q=vec2(dot(site,m.xy),dot(site,m.zw));
   float border=max(abs(q.x),abs(q.y));
   float weight=smoothstep(.495,.52,border)*rdAppearance;
   float measured=roofDetailAt(worldXZ);
   vec2 dx=dFdx(worldXZ),dy=dFdy(worldXZ);
   float pixel=max(length(dx),length(dy));
   if(weight<.001||pixel>=5.5)return measured;
   // Color is already a confidence blend of BIN observations and fallback.
   // Interpolate classes softly so the skyline's 8-bit colors are stable.
   float luminance=dot(pigment,vec3(.2126,.7152,.0722));
   vec3 w=smoothstep(vec3(.085,.228,.416),vec3(.177,.327,.614),vec3(luminance));
   vec4 blend=vec4(1.-w.x,w.x-w.y,w.y-w.z,w.z);
   // Two independent physical scales and offsets break the repeat on
   // long buildings. Retain a relatively subtle response on dark roofs.
   float phase=floor(sqrt(max(.0,pigment.g))*23.+.5);
   vec2 offset=fract(phase*vec2(.2831,.6149));
   mat2 a=mat2(.998,.063,-.063,.998)*((.823+.527*offset.x)/192.);
   mat2 b=mat2(1.63,.108,-.023,.363)*((.733+.45*offset.y)/192.);
   vec4 s=textureGrad(rdLibrary,a*worldXZ+offset,a*dx,a*dy);
   vec4 t=textureGrad(rdLibrary,b*worldXZ-offset.yx,b*dx,b*dy);
   float residual=(dot(blend,s*.793+t*.472)*(255./256.)-.6325);
   float rolloff=smoothstep(.327,.737,luminance)*.192;
   float grain=clamp(residual,-.409,.339)*(.89+w.x*.112);
   return measured+weight*((1.-smoothstep(1.7,5.5,pixel))*grain-rolloff);
 }
 `
 window.CityRoofDetail=function(k){
   if(k.roofDetail)return k.roofDetail
   const T=k.T,axes=new Float32Array(16),centers=new Float32Array(8)
   const disabled=new URLSearchParams(location.search).has('plainRoofs')
   let values,disposed=false
   function texture(bytes,n){
     const t=new T.DataTexture(bytes,n,n,T.RedFormat)
     t.name='NYC / localized roof coating'
     t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
     t.generateMipmaps=true;t.needsUpdate=true
     return t
   }
   const uniforms={
     rdStrength:{value:0},rdMap:{value:texture(new Uint8Array([128]),1)},
     rdAppearance:{value:0},rdLibrary:{value:null},
     rdAxes:{value:axes},rdCenters:{value:centers}
   }
   uniforms.rdLibrary.value=uniforms.rdMap.value
   const swatches=disabled?Promise.resolve(null):fetch('data/roof-swatches.bin').then(async r=>{
     if(!r.ok||!globalThis.DecompressionStream)return null
     const packed=await r.arrayBuffer()
     if(new DataView(packed).getUint32(0)!==0x52535731)throw Error('Invalid RSW1 header')
     const stream=new Blob([packed.slice(4)]).stream().pipeThrough(new DecompressionStream('deflate'))
     const data=new Uint8Array(await new Response(stream).arrayBuffer())
     if(data.length!==192*192*4)throw Error('Unexpected RSW1 dimensions')
     return data
   }).catch(e=>{console.warn('Roof swatches unavailable',e.message);return null})
   const ready=disabled?Promise.resolve(false):fetch('data/roof-detail.bin').then(async r=>{
     if(!r.ok||!globalThis.DecompressionStream)return false
     const packed=await r.arrayBuffer(),view=new DataView(packed)
     if(view.getUint32(0)!==0x52444631||view.getUint16(4,true)!==832||
        view.getUint16(6,true)!==4)throw Error('Invalid RDF1 header')
     const stream=new Blob([packed.slice(104)]).stream().pipeThrough(new DecompressionStream('deflate'))
     const data=new Uint8Array(await new Response(stream).arrayBuffer())
     if(data.length!==832*832)throw Error('Unexpected RDF1 dimensions')
     const coating=await swatches
     if(disposed)return false
     for(let i=0;i<4;i++){
       for(let j=0;j<2;j++)centers[2*i+j]=view.getFloat32(8+i*24+j*4,true)
       for(let j=0;j<4;j++)axes[4*i+j]=view.getFloat32(16+i*24+j*4,true)
     }
     values=data
     uniforms.rdMap.value.dispose()
     uniforms.rdMap.value=texture(data,832)
     uniforms.rdLibrary.value=uniforms.rdMap.value
     if(coating){
       const t=new T.DataTexture(coating,192,192,T.RGBAFormat)
       t.name='NYC / membrane swatches'
       t.wrapS=t.wrapT=T.RepeatWrapping
       t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
       t.generateMipmaps=true;t.needsUpdate=true
       uniforms.rdLibrary.value=t
       uniforms.rdAppearance.value=1
     }
     uniforms.rdStrength.value=1
     return true
   }).catch(e=>{console.warn('Roof detail unavailable',e.message);return false})
   function install(shader){
     if(shader.uniforms.rdMap)return
     Object.assign(shader.uniforms,uniforms)
     shader.fragmentShader=source+shader.fragmentShader
   }
   // A bounded placement preference, never a semantic classification.
   // Use only variation around candidate sites already inside the same
   // modelled plate. No data or weak variation leaves placement unchanged.
   function zone(x,z){
     if(!values)return -1
     const j=z>1480?0:z>0?1:z>-3400?2:3
     return Math.abs(x-centers[j*2])<349&&Math.abs(z-centers[j*2+1])<349?j:-1
   }
   function site(x,z,ux,uz){
     const j=zone(x,z)
     if(j===-1)return null
     const a=axes[4*j]*416,b=axes[4*j+1]*416,c=axes[4*j+2]*416,d=axes[4*j+3]*416
     x-=centers[2*j];z-=centers[2*j+1]
     const ix=a*x+b*z+208,iz=c*x+d*z+208
     const xx=a*ux+b*uz,xz=-a*uz+b*ux,zx=c*ux+d*uz,zz=-c*uz+d*ux
     const offset=416*((j%2)+(j>>1)*832)
     return (u,v)=>{
       const x=Math.floor(ix+u*xx+v*xz),z=Math.floor(iz+u*zx+v*zz)
       if(x<2||z<2||x>413||z>413)return 0
       const p=offset+x+832*z
       return Math.abs(values[p]-128)+Math.abs(values[p-1]-values[p+1])+
         Math.abs(values[p-832]-values[p+832])
     }
   }
   function dispose(){
     if(disposed)return
     disposed=true;uniforms.rdStrength.value=0;uniforms.rdAppearance.value=0
     if(uniforms.rdLibrary.value!==uniforms.rdMap.value)uniforms.rdLibrary.value.dispose()
     uniforms.rdMap.value.dispose();values=null
   }
   const result={ready,install,dispose,zone,site,strength:uniforms.rdStrength,appearance:uniforms.rdAppearance}
   k.roofDetail=result
   return result
 }
})()

;
// city/roofs.js
;// NYC Health self-reported tank inspections. Delta BIN * 3 + count class
// (0 one, 1 two, 2 three or more). Sources and inference: research/roofs.md.
;(()=>{
 const tanks=new Map()
 let id=1000000
 for(const token of `
h 4 5 x 7 5 6 8 6 7 r h 5 5 7 o 7 4 4 4 3 149 ku o 4 3 9 3 3 8 3 5 3 4 3 4 8 3 4 9 3 3 6 3 3 5 6 1e 3 g p 3 9 d 4 3 4 3 3 d 3 9 a1 3 8 c 6 7
8 5 3 8 3 5 4 5 5 9 3 l 9 1o 5 n 3 19 3 6 3 9 o 4 9 7 a 4 6 3 9 4 u 3 m 4 3 4 6 1z 3 e r w 9 9 2z 9 f k 3 6 4 13 o 9 y 3 l 3 59 9 3 3 35 f s
4 4 f 4 3 c 23 3i 10 3l 3 r 1m 43 3 13 14 3 3 6 1j 9 5 a f 3o 8o 4 6 2f c 3o 23 f 1f 36 9x 2r l 37 2f 90 1l u 4o 1o z0 9 6 3l 2l 3 7l r 6r
8d r 49 5u 79 5l ac 59 g9 20 dc u 6x 1uu 1c3 bu 2i u 20 1d 9 bf 46 5c el f0 5i 3 3i 23 o 3 2x 2i c d3 5u 29 3 ho 3 46 1o 80 1r 6 3 r e 6 b0
bc c f 26 d 4 13 f l 29 c 8f 89 o l 56 2x 13 3 3 3 l c 4o 66 2l 3 56 2l 3 6 6 l 16 3 6 3 23 9i 39 6 3 2o 3 1c 2x l 9p 13 ar 3 3 i 4 x 6 1c 6
3 c 3 3 8 3 3 3 p 3 9 9 3 3 l 9 29 19 6 i 49 4 6 c c 19 20 c 3 o 1c 3i 1l 6 6 3 9 3 4 9 16 r 3 6 u 6 3 4c 6 i 3 c c v 3 3 6 10 11 3 3 13 l 3
6 o x 29 10 3c 1r 23 u 6 2u 1d 4 u 10 10 1x 10 l 26 a o c u l 3 6 9 f f c 6r 3 3 3 6 3 29 c 4 9 3f u0 2f 3o ac i 10 c 4 16 3 c c 6 3 1c gi
13 3 i 9 x 39 l cr 3x dr 6 3c i 2r pu fu 3o i9 5x 20 r 2x h7 19 l 9 j u 4l 2f l 3 9 8o 2u 33 56 5f bc 3 i 6 f 6 u 3 9 4 4 4 30 cb 4f c9 7f
4f 3o 29 6 39 7 1o 6 o u 3 l f 3 3 c b 3 13 3 f 9 3 9 6 c 6 9 6 9 13 f 3 6 6 3 x 9 3 3 6 c 2f 6 3 3 2c 20 3f 33 3 i o 1x 2r 3 73 i 9 16 6u
4i 3r 6 2f j 16 o c 6 10 c r 3 6 c r 6 3 3 i 3 f c 6 3 9 3 2f 6 3 c c c 32 19 j c 6 3 3 3 3 9 3 3 3 3 6 3 3 3 c 6 6 6 3 d 9 3 6 3 3 3 3 3 3
7 4 6 6 3 3 3 3 9 3 6 3 3 c c 3 3 3 3 3 3 3 6 c 3 3 3 3 c 3 6 3 6 c 2f 6 23 3 l 66 1i 3u r 6 6 6 10 l i 3 13 9 3 i 13 i u bi 3 9 16 19 c c 6
3 3 6 f 3 3 3 6 3 16 3 c 3 o 6 3 9 9 c 6 3 3 c f 3 3 9 3 3 3 1v a 6 3 3 3 6 3 20 9 3 6 9 9 c 3 3 6 l 6 9 3 9 u 9 5 i 3 u l 3 3 1r 6 3 3 9 6
6 3 7 6 3 3 6 6 9 6 c 3 3 f 3 3 6 5 4 3 f 3 4 4 6 c v 3 6 6 6 3 6 l r 3 4u 1f 3 6 3 9 f c 9 3 f 9 6 3 6 9 1g 3 6 3 3 c 3 r m a 9 6 9 3 f 6 c
c 9 6 3 9 6 6 x 3 i 3 l 3 3 f l l i w c 3 b c f 3 6 9 6 c 3 9 3 3 3 3 f 3 r 6 6 3 6 r i 3 c 9 3 3 6 6 3 3 x 3 9 f 6 9 o r 19 i c o c 10 9 i
i i 3 3 6 3 9 3 i 3 u 7 4 3 3 3 l 9 f 6 3 3 c 6 3 o 3 6 3 6 3 9 6 e b f 3 f 3 a 3 9 l 6 3 i 6 3 3 3 3 3 o 9 3 9 3 6 3 6 3 3 6 3 3 6 c 3 9 3
9 f 3 3 i 9 3 f i 6 i 3 13 6 9 6 c c c i 16 3 f 3 9 9 3 f 6 9 3 3 3 4 6 c 3 3 c f 3 3 6 3 f 9 3 6 3 16 i 10 9 3 i i 4 6 3 9 3 3 4 4 f 3 6 3
9 r 9 f x 3 f 3 r o 3 9 3 6 6 x 9 1u 6 3 y 3 4 j f 9 u zi 1a 9 3 3 ai e 3 6 c 5 4 4 6 d 3 9 c x f 3 l 3 f 3 3 6 3 6 19 6 9 i 6 3 6 u i 6 9 3
i 3 3 4 i 3 3 9 3 6 8 3 x 3 9 3f 3 f 3 3 c 3 9 6 6 6 l 3 o l 4 9 3 3 3 3 f 3f 3 9 9 7 3 6 a 3 3 6 6 3 o i s 3 3 3 3 9 3 3 3 3 f f 9 3 6 9i
ix 3 k 3 3 3 3 3 5 3 3 g0 o 3 r 3 3 l i 19 16 3 6 r 2i c 6 3 3 l 16 9 3 16 3 i 3 2x 3 3 6 3 9 u 3 9 9 3 1f 6 i 3 6 3 x o i 6 o l 6 6 1o 13
1f j 3 u 6 9 6 13 9 r 16 3 x o 13 6 9 f 1f 2r 3 19 33 90 i c 3 9 4 3 3 3 3 3 9 10 6 13 i 9 3 6 3 u l x 3 s0 1f 3 6 f 10 3 3 l 9 6 1c 3 1i l
1c 7o 6 3 3 r o 3 u c 3 3 1f r x 9 6 8u fo 1u 5 9 3 c 6 6 19 r 6 3 r 1o 2f x f i 3 v 3 10 l f i 20 59 3o f 3 3 r 1o u 3l u 9 x 1f 9 33 9 9 6
bl 4y 10 19 6 f r i 3 9 u 9x 7 9 l 16 3l 1c u 3 3 8x j 1r a 6 x 1s i 6 6 3 3 9 2y9 s 9 1i 6 3 3 o 9u 3 3 c 9 14l 6 d f 9 7 3 3 3 8 4 d e 6
2l f f 6 j 3 6 9 i 3 1o 6 9 4 c m u g 3 f n 7 5 5 11b 5 4 8 7 6 3 i0 3 3 6 9 6 6 3 4 9 4r 3 9 6 ld j 6 9 l 3 3 3 6 w 3 3 f 3 3 5 21o c 3 m d
a 7 1s 1q 3 e a 14 r i 1u l o 6 3 14 13 e c 3 3 v 9 3 c 7 c 3 i 6 9 1l c 4 1c 3 d 4 3 a 3 d r 3 3 3 3 19 3 2a 1f 13 16 6 ai l 39 2c 2c 3 eo
9 3 c 3 9 x x 4 1e0 l ll 5 3 r9 a9 2c 19 2i 1r l 6 u 3 2c 36 4x 1x 23 3 c f 9 9 3 3 v 9 o 9 4o 3 6 2i c 6 3 ec 7x 6 r 1iu 6 3 c 1u 3 9 9 3 g
4u 3 6 3 6 6 3 3 7 3 u l g3 f f 3 3f 3 6 9 f 40 3f 10 5 3 c 6 f 6 3 3 6 24 x 1c 27 3u f 4c 3 6 3 3 f b l 6 3 l 6 7x c 3 3 1m9 1c 7f 1u 4 4
8f 6 c 3 f 3 r 29 f 13 13 u 36 e 3 3 24 1c o 2r 1f 3u x 1c 43 26 3 3 6 9 3u 26 3 i 7 6 q 3 i 13 10 i l x c 16 9 3 o 53 6 10 3 6 10 o 7 i o
dc 6 3 i r 6 9 7u c o 3 x 6 1o i c 12 9 9 17 l 2x 3 6 3 3 3 4 16 3 3 f 3 6 17 o o 6 f f 36 1c 3 j 3 x 3 3 3 19 3 c 6 6 3 3 4 3c 43 7 1u 4c c
52 3 6 c l 19 c 3 9 4r 3 6i 26 10 16 u 8 1c a 3 o 3 6 c 9 3 2r 19 13 1r 3 x 3 x 6 3 3 3 3 3 f 3 2r er 1l 6 3f 1o 4i 1o 2x 6 3 3 6 3 9 3 10 3
9 f 3 1c 3 6 u 4o h3 u 1x c o 9 9 f i x 23 20 6 r i c 1l 6 1r a 3 7 1i 3 5u 3 9 c 1i po 3 1i 3 3 f 6 8 i 3 r 3x 3 f 1u 5c 3 6 9 l 9 3 3 3 4
3 3 6c e3 23 c 1o l 3 c f 1l o g 3 1l 39 i 3 3 10 1o 3 f 2o x 1l 9 9 10 3 1l 3 3 l 30 13 f 4 9 6 3 3 d 6 3 3 3 3 3 3 6 6 i 3 c 10 i 3 1i 3
23 6 16 19 1x 3 1j 3 o 3 3 f f u 3 i i 49 s 3 4 5 3 4 4 3 6 4 i f l 3 6 3 l f 6 3 3 3 9 6 9 3 6 4r 13 3 y 9 9 3 4 u 9i 3 3 f 6 6 6 5 3 3 3 c
f 3 3 9 3 d 7 8 6 9 4 e 7 u g kt 3 l l i o 9 3 9 3 6 3 2f 3 f3 16 3 f 3 d c g c 9 ec 3 3 3 6 3 3 4l 9 4 b 6 9 6 p 5 3 i 7 a 5 i 5 3 e 6 3 6
3 9 4 d 4 6 6 8 8 8 e 3 a 3 3 7 c 4 3 5 4 6 3 8 o 6 7 f 3 j 3 6 3 7 4 c s 4 f 6 6 i 3 7 3 3 3 f j0 3 6 3 3 l 3 6 3 8 5 9 3 3 3 c 9 3 h 6 6 3
3 f 4 9 i 5 3 4 3 3 7 4 6 6 o 4 h l9 6 3 c h i 3 o b b 3 3 3 4z 3 3 3 6 3 7 5 b g 4 r 9 6 4 q 3 r f h 4 4 u 6 d 4 c 3 3 3 5 hf 6 6 3 f 3 3 9
3 3 4 5 4 4 3 8 3 4 3 4 c 5 i 7 f 1k c 3 c 3 u 9 6 c 7l di 6q o 6 6 9 i r k 3 9 c 3 9 i f jr 3 4 3 q 3 9 ul 5 3 6 3 7 3 8 3 f c a f 3 c 3 1f
9 f 4 no 83 8 d 9 g 3o ff r f h6 19 o 3s 2r 10 7 6 3 9 f 3 5 3 3 x 3 9 9 3 19 u 10 u 4 3 9 9 7 4 6 7 f c 7 3 3 6u 4 5 5 9 r 3 c 6 3 3 6 9l f
3 9 3 a 9 c c u f bu ao no 7c 1x 1o o 13 1l 3 3 c 1c 9c 1i 1u 3 x 6 80 l r u 6 9 r 9 3 6 3 3 f 9 3 6 r 6 1f 10 16 1a c 3 3 3 f 29 6 3 1u 3 3
6 3 3 3 3 3 u 3 6 6 6 fx 3 3 3 8o 6 3 3 3 4 3 3 3 3 3 4 6 3 53 3 6 6 4 3 3 u 3 i 6c 3 6 f 6d 4 4 1r 9 9 5 6 3 f 9 3 3 6 2x 3 9 3 7 4 6 3o 3
6 9 1u 3 16 3 3 i 1c 13 6p 1s o 11 10 u 6 3 f f 33 o 3 1c i o 3 6 f 3 1l c u 16 x 9 i l 36 a 3 1f 3 l 9 3 3 u 3 1l 3 v 3 9 3 r 3 3 49 1o 3 c
3 c 3 6 3 x x 1f 3 x o x 8l 1v 3 l i p 6 10 i 3 c i r 5c 3 3 10 3 3 3 6 r 3 6 r 9 6 6 3 l o o 1i i 9 1f 4 3 6 c 6 l 9 1i 10 r 6 c 1r 20 13 3
26 3 l 4 u 1l 9 26 1o i6 16 1u 1x 19 19 9 3 14 3 3 3 3 4 3 6 c i 3 i 3 u 6 r 1u hf 3 o 10 x 2x 10 c 3 6 c 3 x 6 3 3 c 3 o 1x c0 10 3 o 3 3
1f o 9 13 3 3 10 6 2u 3 6 3 i i f 9 u 3 c 3 3 r x 1s s 3 16 l 3 3 f 3 3 8r f3 jf 3u 1l 9 6 x 6 3 6 6 3 3 5 3 3 3 u 10 i 4 3 3 3 i o 3 6 23 l
x i 6 3 3 3 13 3 3 1l 10 2c i 9 19 1r 3 19 1f 40 3 39 o 20 99 r f c i 3 9 6 ox l x 2l 6 f o 3 3f 1x 6 3 r l 3 9 10 i a 6 6 x 3 3 9 19 l r 10
u go x 6 26 1i 3i 1f f i 7 l j 6 l c 7i 3 u i ei 3 13 c j3 16 d 9 c i 29 19 u 2r 16 f 1r c u 36 o i6 9 4 6 3 6 3 j 39 8e 1l 3 3 c 6 9 f 3 2c
a9 13 6 l x 3 u 1u u 3 19 30 1i 1l 3 r 3 l 3 r 19 l 6 f c 3 3 6 3 3 3 3 3 3 3 3 3 3 6 3 f 6 3 3 6 3 3 6 3 f 9 3 4c 3 3 3 3 3 6 6 3 3 3 3 23
3 9 3 3 i 3 l 6 9 3 f 6 i 3 x 3 u x 1o 2g 3 26 20 r 33 i9 1u 4 f 13 3 3 3 c 3 3 1o r 3 6 6 3 c i u 9 d 6 f 3 23 3 3 6 3 r u 6 i 6 1r 9 6 i
26 o 3 i o 9 3 f 9 3 6 6 3 3 6 3 6 1u 9 f ii 6 u o 6 9 3 3 6 1f 5o 9 3 1l c a 20 l c 9 r f x 3 8 9 8u 6 u i 1o 3 i 16 6 2f 3 o 1o 3 i 3 10 3
3 6 16 3 9 f 3 l 54 13 1c 3 3 3 3 6 l 3 16 2o u 9 96 2f 20 2c i 9 f f l u u f 4c 36 c r9 f 3 u 1df 56 19 2i l 39 6 1c f 16 u ax 40 4l 30 x c
u 3 6 o o 1f y 59 x 46 r f o 3 3 9 3 6 3u 1i l 13 c 7o 3 6 1x l 3 3 3 6 8f 3 u kr 2u 3 x 1x 1x o 3 l o 3 3 3 9 13 3 1u 20 3 33 1u f 3 3 3 3
3 3 3 6 3 6 3 f 3m 6 6 6 9 u 6 1o 6 6 a 3 9 6 g a 18 9 56 9r 1u jr 53 u0 15r qc 2i n3 wc 3 6 6 9 9 5 33 6 3 3 9 50 sf 1d 40 5c 23 o a3 9 4f
1bo 6 6 c 9 1u 3 16 l fi ai 83 ei 4 i 9 9 ar 5 1o c m pi x 4 6 l 4u o f 3 3 6 19 3 3 p 1f 3c 3 l 6 1i 3 9 3 9 16 c 9 21 c 3 x 10 16 3i cl 36
6 3 3 f f 5c i c 3 3 r 3 3 1i i 3 3 9 3 1l f 3 o 3 3 l 9 3 3 3 6 f 3 9 3 2o o x 3 1o o 3 f 3 3 c 3 r 3 6 l 6 f 3 3 r 1o 10 6 c 3 1r 13 l i 3
3 c 9 9 9 f 3 f l 3 c 3 o m 3 c 6 l 3 3 3 6 3 3 6 c zo zr 3 ao lu 3x 90 1fa 46 3u c 3 9 3 c 6 b3 63 7i 3 3 3 3 3 3 9 3 3 3 3 3 3 3 3 3 2y 1s
30 ei rg 6 ec 17c 57 1f 13u 1g6 1l 1r 23 6f 3 3c 4l cx lf o9 c 26 5o c 3 20 24 7 1s l 5u 6o 6 do 9o h0 3 6 3r 3o ei 3c l 6 u 5r mc qf 3o w6
1ad nu co kr 19 29 2r 83 8i qx l0 f c0 bc 2u 7s 2u bc 1o 1i 4i 1o 1c 2r 26o q0 13 6 t f yx 1o 83 ix e9 56 86 l l p u 23 o 11 3c 3c pf o lb
3m c d0 8i mi 16 c 16 3x cx c c lf bu l 33 3 16 f 3 3 jo 8u f 9c 5f 3 ni 30 il 20 7o n9 gr yi zi jl l eu 3 1o 33 1o j c 1u 13 3u ex 8r l 9 i
c 2o 1u l 6 o 6 6 6 g 6 7 3 1b 3 5 9 3 4 a 6 7 o w i 9 f o i f e c 3 5 9 3 c f c 3 c i 6 3 6 3 f 7 a 6 i l c 7 sx c 57 33 3 4r 6 4 no 91 f
3l 7 4 6d 13 29 c l c o 10 5c v f 1r 10 1l 1e k 2c hf f 3 4 3 f a 3 9 f 3 3 3 9 a 40 13 l 7u p 4 u 19 3 gi a 3 9i v 2v 1i 59 50 f 76 1f 1i 6
9 f f 2s 1v i 2l 2l i a u 1a 9 1x 29 13 2f 27 b 9 9 c q 3n 1o t 1u 9 3v w 2m u x 69 2r 2c 1c x 1m 3 3f 7i kx 3 3 3 8o u 1r 3 x 3 3i 1u 3 3 3
3 s 2f 3 5c 6 x 29 3 26 gc 6u 3 7 4 3 3 3 c 6 2u 1g 2u 2o 3 6 2r 3 6 6 3 6 9 n 1y 1x 6 9 3 c 3 3 l 3 j 16 29 16 6 g 3 i i 1f a o a 9 f i 6 r
j 23 1y 7c 20 1l f a f 6 2r 6 2f 1l r 9 l r 3 6 a 6 a f 9 o 3 3 1r 23 u 1x 6 n 3d r 8s f m 5 70 o 5r 6 1o 4z 1c 7u 1s 6o ji 1x 16 v 4 1o y l
1i 59 39 3 20 13 1a 1l l 7u o 39 6x 1n 10 i 3 o g f i u 9 3 1f 3 3 3 3 3 3 3 3 3 3 f p g l 16 x 41 3f x 16 1l m 10 16 3 7m 3u u 3 f j 23 3
1c f 1c 20 43 f o 2c 3l 3 21 9 e 8 4f 1i c f 2c 40 6f 1i 1x 7 6 c 3 6 f 3u f 3 x f 9 3 6 h 4 3 c x z 5 1u 1h 10 6 3 4x 5 4 p 48 8 4 4 j 1f m
4 4 4 2o 3 3 6 3 3m 3s o f 10 r 6 10 13 3i 23 5o 26 6y a 2c 38 1u 2u s 3o o 2l 4r m j 26 u 30 27 w c 6 ch 3i 26 11 7f 2u 3 16 3c 1r 3c 3f 29
4i 29 p 3x i 1r m 4 c d 1b c 53 j 7 53 o 11 z 11 4 29 f 6 k 14 1p i x c 4 14 4 3 u 3 c 3y j a 4f l 16 3 z m b 9 9 3 49 1c c 19 a 5 f 1l 3 10
2c 4 25 3 a l 3 6 1l 10 i 17 2l fc 53 j b c 5 2f 9 10 x 14l 19 x 1i 1j m 1b f 6 1v 13 3 8 3 9 2i 1i 4 c 1i 3 3 4 9 5 14 b i o k f d 13 6 3 x
3 3 7v 1i 3 c 3 20 5 1c x 3 g o r 6 3 3 3 o 5u 16 9 1c 16 16 1r c 10 c 10 19 o q 4x 13 d 3 6 f 4 r v 2u x 16 l c u l c 1p 6 ar 59 ll 3 g g g
14 t 4i u 2p x 5n a 16 26 9 2u 4 7 i 1g 3 m l 2n 8 5 1n r m p 13 r i 4 16 28 4b i 4t ht 62 18 2l 1p 6 2z 4 1d v 4 p 9 4r 3 d1 26 e 3 3 7 4 j
x 4 h 4 v a g 4 2a 6 1l i 6 f a 4 3 1r 6 7 2g 3l 27 1p s 12 2a 9p n 31 1d g 5 d j 7 1c 9 1w 1s 1q 4r 2v s 2i 3u m 1f 4 d 1e 1m 11 2a 3 o 4 y
f 4o m d 16 3 4 m 1v j 16 8 17 i 6 27 1d r 2v b 7 g 7 1d 61 4c 2d 3 t q h 1r 189 1a 7 p d 39 g 1y 1s 3c 4c
 `.trim().split(/\s+/)){
   const code=parseInt(token,36)
   id+=Math.floor(code/3)
   tanks.set(id,code%3+1)
 }
 // Distant shapes use the same inspection records as the street layer.
 window.CityRoofTankCount=bin=>tanks.get(bin)||0
 // Signed-off NYC DOB filings. Regenerate with node sources/roofs.cjs --refresh.
 const dobTokens=`
bw 10 4xo 1l8 gc 1o lo gk 5l 64 s 3w 2c 70 b8 a4 c 44 1a 50 1l0 3w kk 2a c qs 50 5g ve 24 n8 1ng h 5w nw 1g nw 18 a4 50 3w 3q i 7w 16x
m1 h 1m4 1pw 4s ys 1ht h 5d 8c 17d 42 f0 kc 30 c 30 178 4c k 121 h k tg ak 5o gk 65 9w to c 158 s ho b0 c wk c 4s 9e 2p cs q9 9 fg do 3g
81 58 5w 11g 8x 2h 6x qp bt 3o 1g c dg k jg 30 5o 38 2s 1o q2 38 r8 a9 1o 70 bo ck 1w cs c1 os 9 64 5w 70 hd no oh fw 5o 6s 58 7w qp bo
ec 2x 38 fo ck 9o e4 9 3g hd 2k 7o nd k 8s i 1g lg 64 dg 18 1dw as 98 rg 70 cs 12s 6c 6k 38 1w pw 6s p6 5m b0 64 8s 18c 64 8h fw bo 1d
2s 8k c 3o 14c 3w b8 64 1u2 cc 2c c h tg 18 44 t8 10 64 d0 5w 1w dw 61 2s bg 2c b6 1g zw bw 5l 10 4h 64 30 3g 1ui f5 a4 kk 4p 50 5g 4c
19g 9w 2k c bg 1i4 c 7o sc dg bo 30 9g 2s ap 3d a u4 sh 6l c c 2k c 30 c i4 3o 18 cs k 38 1g 58 c 3w xg 3u 5g 3g c 8s c 2s k po 2s gc 2c
ak o4 cy b8 bo ak ck b0 5w c ss 30 f8 g4 6c 3g 9o 44 9g 5w 2k cc 1o c 43g 50 50 2c gc 5g j8 7o 58 264 1a4 44 o4 c f8 3o d0 44 ys 1ek 38
bw 2gk 1o 3mk 2s ac 170 58 3w 15 e4 gc l0 1o 15 pg 3w 1i4 s9 cpo 3ac 3h0 8c 5po 9g 4s 2h8 ch 1e 164 29 5lo ik ml ax 9 4p 61 tg 64 6c os
1b0 7d 3l 61 6l8 1os 1t8 10 44 mk 4g1 kc 14k jo 184 61 2k rd 2c 58 50 c 1w gq 8s 1xo 1w 24 4p 3w dw vo c 3o 4x 61 7p 17d 4x dt q4 4c b0
3d 1k1 7w c4 k 10 1l 61 8h jg 7w 1j5 8p b8 36y 2c 17d 1is c lw 8s po 50 3g 10 24 n0 7g 4s 8k k wk 4k 1g 1r0 1sc c 1ic 1o k 184 is 4k 2k
2bg 70 1sc 5g h0 2d 7w 1l0 18 4c 6k 2d0 1nm 2dg 5g 2sk 18 1d0 10 1wc j8 4x 52c 24s 1g 3x0 1n0 38 po 7g 4k qk ac 18 mc oc 6c 7w a 10 2c
ic 18k 18 18 k 9w 2ck 55 1oc h8 2s p 3wk 5g jg 1o 3wk 1m 2c 58 k g4 ht dg c4 h8 v0 26k 30 7l ba cc 44 1ng 3w2 2c 44 b8 2a4 1g 27o 70 2s
18 d 158 lg eh 2gs j0 h8 98 gc 1n8 3w sh 7o 10s 6x 5g ec gp bg 1i4 2rw 3kk 15 1w 6p dg 1k4 14a w9 tg 35o 1fw 81 bw s c 89 1rd x 9 ch 29
c 5d 10t tt h sp kc 6p 23o 11p 15t nd c4 2p 1l o9 qp 1hl 9 8h rl dd 5d 6h fl 8h a4 4h 9t nt 2o1 15 49 3l 61 2bu 1d0 3l 5g hd 45 jw 61 c
cp 4hg 1t dg ks k 2fo 4c k s g4 4k 78 9w 2k 11t 15 3l x 4x s h5 4h e9 75 gx 2h ht x oh 4h 17d dl 6h 9 9 9 9 2x 81 81 78 gp c9 dt 7t s 2p
95 7l mh 21 bt ht 78 h 5d 8k 9d 8h 15 9 p 9t p 8h 9 9 29 2x 5d o9 h 2h 8h 9 p 5t 9 1t sc 15 15 4h ch 6h k9 i1 2a gp ic 8x 9 9 9 9 4x p
9 ah ax fd 18 58 41 9w 241 29 1gp 49 9 8k x 4p 2x 3l ft cc ch 21 61 29 9 x dt 41 bd ht ep h 3d i1 29 e4 2p 3l 9 29 3t h 9 p 2h 1d 2p p
i1 g1 41 5l p 4h 55 s9 1g x 2h gx k9 10 kp 81 29 75 41 gh 5t 6p ld 55 ak 5l ip kx i1 l5 p 2h 9 9 l5 61 g1 9 1c9 1fl c1 bl pd i9 115 ap
kp b5 1l om d5 1bl 95 4a 9 7uk jt 1t0 16s ekc 9m4 41o aux 6jd 881 5l ci 84 xo qs g4 gh as ng 2m 18 55 pd 1s1 b8 n0 ss 104 41 h 5g k 9g
yc 18 15w 6k p0 2c c 1w 7w p oc 1o ck h0 k qk 8k 19g 4c h8 4c 70 ic h8 6s 64 ax 9 p8 84 2k cc jw 21 78 1t 1nl x j8 1b5 bo p dg n5 9 9 2p
9 vw 130 5g 4s 15w 4k h8 6c pw 24 1ms f0 1l a4 1ea 424 kc tg 6h 14c 1o h h sc 29 7g 6k 4h 8x h 9 h h5 9 9 9 9 9 x 9 9 9 h 9 h 9 9 9 9 9
9 p 9 h h 9 9 9 9 9 9 2c 16s 75 9 1d0 5w jt gc 7o q1 h 9 h 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 ac 5w jm 3o 70 29 g9 dd 4x tl cc tl kc c c
c c c c 4k do hg os 2c c9 jo 4x 9w 1g4 81 9 1t 2x ho p8 50 3o 9o 2h 1d 12c bg 95 4p rq g9 k 2x dl p 4x 1d yh uh ec 9w 18 2yx 35 10 4c p0
s ec k 32 qp 3d 21 5t 30 a4 1w 42 10 2c p 6k ik 4s 7y 4s 36 e9 2h 44 9 qk 2s vt oy ep qp 5w s 1w 7o k bw 9o 7q l8 5g s 3o jw 3fy 24 ac
9 130 pw 4k 55 16 a1 tp c 4s zg 24 5l pt 13g h8 as 5g 8h 7l bl m4 38 14x 3a9 64 8h 15 3l bl 1t 44 89 21 9 35 8p a9 bl
 `
 const features=new Map()
 id=1000000
 for(const token of dobTokens.trim().split(/\s+/)){
   if(!token)continue
   const code=parseInt(token,36)
   id+=code>>3
   features.set(id,code&7)
 }
 const {sin,cos,PI,hypot,min,max,abs,floor}=Math,tau=PI*2
 function hash(a){
   a=Math.imul(a^a>>>16,0x7feb352d)
   a=Math.imul(a^a>>>15,0x846ca68b)
   return (a^a>>>16)>>>0
 }
 // The bare roof sheet is shared by the main massing pass. All texture
 // scales are metric, including smaller roofs and very large podiums.
 function membrane(T,detail){
   const a=new Uint8Array(256*256)
   for(let j=0;j<a.length;j++)a[j]=hash(j)>>>24
   const noise=new T.DataTexture(a,256,256,T.RedFormat)
   noise.wrapS=noise.wrapT=T.RepeatWrapping
   noise.minFilter=T.LinearMipmapLinearFilter;noise.magFilter=T.LinearFilter
   noise.generateMipmaps=true;noise.needsUpdate=true
   const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
   mat.defines={USE_UV:''};mat.name='Manhattan / weathered roof membrane'
   mat.userData.roofDetail=!!detail
   mat.customProgramCacheKey=()=>detail?'nyc-roof-felt-rdf1':'nyc-roof-felt-2'
   mat.onBeforeCompile=s=>{
     s.uniforms.rfField={value:noise}
     s.fragmentShader='uniform sampler2D rfField;\nfloat rf(vec2 q){return texture2D(rfField,q/256.).r-.5;}\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float rfLocal=${detail?'roofDetailAt(vUv,vColor.rgb)':'1.'};
       diffuseColor.rgb*=rfLocal;
       vec2 p=vUv;
       float key=floor(vColor.g*355.+.5);
       // Keep roof rolls parallel to the main grid. The major downtown
       // deviation is intentionally left to the surveyed plate field.
       p=mat2(.998,.063,-.063,.998)*p;
       bool crosswise=mod(key,2.)>.5;
       if(crosswise)p=p.yx;
       float cloud=rf(p*.17),tar=rf(p*.79),grit=rf(p*24.);
       vec2 sheet=p/vec2(1.02+mod(key,3.)*.185,5.9);
       vec2 aa=clamp(fwidth(p),vec2(.002),vec2(5.));
       sheet.y+=.47*floor(sheet.x);
       vec2 d=(.5-abs(fract(sheet)-.5))*vec2(1.05,5.9);
       vec2 lines=1.-smoothstep(.015-aa*.5,.015+aa*.5,d);
       vec2 stroke=lines*min(vec2(1.),.048/aa);
       float run=texture2D(rfField,(floor(sheet)+.5)/256.,-5.).r-.5;
       float damp=smoothstep(.21,.46,cloud+.39*tar);
       float rough=rf(p*vec2(3.7,.78));
       float rfPixel=max(aa.x,aa.y);
       float wear=1.-smoothstep(.02,.49,rfPixel);
       vec2 rfPatch=p/vec2(2.1+mod(key,5.)*.36,3.7+mod(key,4.)*.436);
       rfPatch.y+=.38*floor(rfPatch.x);
       float rfSquare=texture2D(rfField,(floor(rfPatch)+.5)/256.,-5.).r;
       float repair=step(.917,rfSquare)*smoothstep(.004,.045,min(.5-abs(fract(rfPatch.x)-.5),.5-abs(fract(rfPatch.y)-.5)));
       float whiteCoat=step(.312,vColor.g);
       float rfPanels=1.-smoothstep(.42,1.73,rfPixel);
       // Broad matte repair patches survive flight. Keep the higher
       // contrast drip and seam detail for close views of the membrane.
       float coating=.972+.272*tar+.64*grit+.212*cloud+.149*rough-.327*damp;
       coating+=rfPanels*(.22*run-.216*repair+.094*(rfSquare-.5));
       coating-=wear*(.54*max(stroke.x,stroke.y)+.063*repair);
       coating+=.038*whiteCoat*rfPanels*step(.741,rfSquare);
       diffuseColor.rgb*=clamp(coating,.32,1.31)*mix(vec3(1.),vec3(1.,.936,.848),damp);
     `)
     .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(.84+.17*rough-.27*damp-.115*whiteCoat+.15*(rfLocal-1.),.46,.98);
     `)
     detail?.install(s)
   }
   mat.addEventListener('dispose',()=>noise.dispose());return mat
 }
 // Single 4-by-6 sheet. The cutouts share the opaque pass and cast shadows.
 function equipment(k,layers){
   const T=k.T,r=k.rng(4673)
   const map=k.tex(1024,1536,c=>{
     function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
     function line(a,b,x,y,w,col){
       c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()
     }
     function disc(x,y,s,col,w=0){
       c.beginPath();c.arc(x,y,s,0,tau)
       if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
       else{c.fillStyle=col;c.fill()}
     }
     function slot(i,fn,slices=1){
       // This private context belongs to the sheet until publication.
       // Save once and retain the same clip across a multi-part painting.
       for(let part=0;part<slices;part++)layers.push(function equipmentPanel(){
         if(!part){
           c.save();c.translate(256*(i%4),256*(i>>2))
           c.beginPath();c.rect(0,0,256,256);c.clip()
         }
         fn(part)
         if(part===slices-1)c.restore()
       })
     }
     function metal(){
       rect(0,0,256,256,'#ced1cf');rect(4,4,248,248,'#706f6a')
       rect(6,6,243,243,'#ecebe5')
       for(let i of [13,243])for(let j of [13,243])disc(i,j,2,'#453f37')
     }
     // Neutral coating, axial fan, end-louvers and intake doors.
     slot(0,()=>rect(0,0,256,256,'#eeeeeb'))
     slot(1,()=>{
       metal()
       disc(128,128,105,'#989b9d');disc(128,128,101,'#282927')
       c.save();c.translate(128,128)
       for(let i=0;i<8;i++){
         c.rotate(PI*.25);c.fillStyle='#686966'
         c.beginPath();c.moveTo(0,0);c.lineTo(-18,-83);c.quadraticCurveTo(0,-106,23,-89);c.lineTo(15,-14);c.fill()
       }
       c.restore();disc(128,128,24,'#41423d')
       for(let i=15;i<104;i+=7)disc(128,128,i,'#999993',1.7)
       for(let i=0;i<8;i++)line(128,128,128+97*sin(i*PI/4),128+97*cos(i*PI/4),2,'#bbbcb8')
       disc(128,128,11,'#777771')
     })
     slot(2,()=>{
       metal();rect(16,23,224,186,'#484647')
       for(let y=29;y<206;y+=12)rect(16,y,224,4,'#93908b')
       for(let x of [87,171])rect(x,23,4,186,'#b6b6b3')
       rect(18,219,63,9,'#88786b')
     })
     slot(3,()=>{
       metal()
       for(let x of [38,144])rect(x,4,3,244,'#837f78')
       rect(132,131,7,30,'#484641');rect(62,137,38,18,'#ac6541')
       rect(55,24,69,91,'#666962')
       for(let y=28;y<115;y+=8)rect(55,y,69,3,'#989994')
     })
     // Cedar staves, galvanised cap, braced subframe and access ladder.
     slot(4,()=>{
       rect(0,0,256,256,'#79634e')
       for(let i=0;i<16;i++){
         let v=110+floor(58*r())
         rect(i*16+1,0,15,256,'rgb('+[v,v-17,v-37].join(',')+')')
         for(let j=0;j<9;j++)rect(i*16+r()*15,r()*232,1,17+50*r(),'#2a26181d')
       }
       for(let y of [6,29,62,91,114,137,157,177,194,211,226,239,250]){
         rect(0,y-1,256,4,'#231c19a3');rect(0,y-1,256,1,'#989485')
         rect(y%3*103+19,y-2,13,5,'#3a3b35')
       }
       const g=c.createLinearGradient(0,0,0,256)
       g.addColorStop(0,'#2419105c');g.addColorStop(.25,'#211c1a00');g.addColorStop(1,'#1a180f65')
       rect(0,0,256,256,g)
     })
     slot(5,()=>{
       rect(0,0,256,256,'#b6bac1')
       for(let i=0;i<8;i++){
         rect(i*32,0,3,256,'#757773');rect(i*32+3,0,2,256,'#dddccf')
       }
     })
     slot(6,()=>{
       for(let x of [0,238])rect(x,0,18,256,'#524f49')
       for(let y of [0,16,231])rect(0,y,256,15,'#494642')
       for(let i=0;i<2;i++){
         line(14,225*i+12,242,239-i*225,9,'#353a3b')
         line(14,225*i+9,242,236-i*225,1.6,'#ad9f8b')
       }
     })
     slot(7,()=>{
       rect(4,0,13,256,'#474849');rect(239,0,13,256,'#474849')
       for(let i=0;i<17;i++)rect(12,15*i,232,3,'#363733')
     })
     // North lights, masonry access house, coping and roof door.
     slot(8,()=>{
       const g=c.createLinearGradient(0,0,98,256)
       g.addColorStop(0,'#94a7b4');g.addColorStop(1,'#313f47');rect(0,0,256,256,g)
       for(let x=0;x<260;x+=42){rect(x,0,6,256,'#272b29');rect(x,0,2,256,'#b2b4ad')}
       for(let y of [0,125,247])rect(0,y,256,9,'#464743')
     })
     slot(9,()=>{
       rect(0,0,256,256,'#a4a095')
       for(let y=0;y<256;y+=8)for(let x=y%16?-13:0;x<256;x+=25){
         const v=171+floor(r()*53);rect(x,y,24,7,'rgb('+[v,v-14,v-19].join(',')+')')
       }
     })
     slot(10,()=>{
       rect(0,0,256,256,'#c5c2bb');rect(0,0,256,30,'#efefeb')
       rect(0,30,256,10,'#777873')
       for(let x of [45,95,163,224])rect(x,0,2,256,'#938e88')
     })
     slot(11,()=>{
       rect(0,0,256,256,'#343a38');rect(15,9,226,247,'#858483')
       rect(29,108,12,39,'#373c39');rect(103,47,55,30,'#963e25')
       for(let y=187;y<234;y+=6)rect(55,y,144,3,'#3b3937')
     })
     slot(12,()=>{
       rect(0,0,256,256,'#5a4c39')
       for(let i=0;i<32;i++){
         const v=136+floor(r()*57);rect(i*8,0,7,256,'rgb('+[v,v-19,v-52].join(',')+')')
         for(let y of [14,118,232])rect(i*8,y,7,1,'#735036')
       }
     })
     slot(13,()=>{
       for(let y of [7,42,212])rect(0,y,256,8,'#3a3b3d')
       for(let x=0;x<256;x+=12)rect(x,7,4,246,'#272927')
     })
     slot(14,()=>{
       rect(0,0,256,256,'#303d28')
       for(let i=0;i<500;i++)disc(256*r(),256*r(),3+r()*15,['#536836','#566f2d','#8e994c','#445337'][i%4])
     })
     slot(15,()=>{
       const g=c.createRadialGradient(128,128,32,128,128,122)
       g.addColorStop(0,'#1a1b1c');g.addColorStop(.74,'#323536');g.addColorStop(.78,'#949392');g.addColorStop(1,'#70706f')
       rect(0,0,256,256,g)
     })
     // PV modules, folded ducts, bitumen, galvanized cooling-tower shroud.
     slot(16,()=>{
       rect(0,0,256,256,'#b2b4ae')
       for(let x=3;x<256;x+=64)for(let y=3;y<256;y+=128){
         rect(x,y,58,122,'#192638')
         for(let i=0;i<6;i++)for(let j=0;j<12;j++){
           const v=43+floor(12*r())
           rect(x+1+i*9.5,y+1+j*10,8.9,9.3,'rgb('+[v-8,v+8,v+26].join(',')+')')
         }
         for(let i=0;i<6;i++)rect(x+5+i*9.5,y+1,.75,120,'#7a8b9e')
       }
     })
     slot(17,()=>{
       rect(0,0,256,256,'#b3b4ae')
       for(let i=0;i<4;i++){
         let a=64*i
         line(a,0,a+64,256,2,'#85837f');line(a+64,0,a,256,2,'#cfcdc4')
         rect(a,0,5,256,'#555657');rect(a+2,0,4,256,'#d2d2cb')
       }
       for(let j of [4,245])rect(0,j,256,7,'#7d827e')
     })
     slot(18,()=>{
       rect(0,0,256,256,'#aaa9a4')
       for(let x=0;x<256;x+=32){
         rect(x,0,2,256,'#68625d');rect(x+2,0,1.5,256,'#ece9dd')
         rect(x,256*r(),32,1,'#696458')
       }
       for(let i=0;i<730;i++)rect(r()*256,r()*256,r()*20,r()*16,'#3b322c0d')
       for(let t=0;t<4;t++){
         const v=c.createLinearGradient(0,0,0,24)
         v.addColorStop(0,'#211f1cc2');v.addColorStop(1,'#312c2700')
         rect(0,0,256,24,v)
         c.translate(256,0);c.rotate(PI/2)
       }
     })
     slot(19,()=>{
       rect(0,0,256,256,'#454845')
       for(let x=0;x<256;x+=7)rect(x,0,2,256,'#94928a')
       for(let y of [0,61,123,184,246]){
         rect(0,y,256,11,'#1d211e');rect(0,y,256,6,'#ada999')
       }
       for(let x of [0,75,178,243])rect(x,0,13,256,'#c4c1b8')
       rect(12,101,23,45,'#d9d7c6');rect(12,101,23,12,'#a24531')
     })
     // Sedum, rubber service path, planter silhouettes and louvers.
     slot(20,()=>{
       rect(0,0,256,256,'#64583e')
       for(let i=0;i<480;i++){
         const x=r()*256,y=r()*256,t=floor(r()*6)
         for(let n=0;n<16;n++)disc(x+18*r(),y+16*r(),1+5*r(),['#788049','#65703d','#4b582f','#857541','#9c994d','#88583e'][(n%5===0?floor(r()*6):t)])
       }
       for(let i=0;i<3e3;i++)rect(r()*256,r()*256,2,2,i%2?'#12130066':'#f8e7a74f')
     })
     slot(21,()=>{
       rect(0,0,256,256,'#494441')
       for(let i=0;i<7;i++){
         const v=201+floor(r()*25)
         rect(36.57*i+1,4,34.8,248,'rgb('+[v,v-2,v-4].join(',')+')')
         for(let j=17;j<251;j+=14)rect(36.57*i+1,j,34.8,2,'#68676377')
       }
     })
     slot(22,part=>{
       for(let i=21*part;i<21*(part+1);i++){
         const x=256*r(),y=88+130*r()
         const col=['#394121','#526132','#435524','#75823a'][i%4]
         line(x,256,x+13,y,3,'#382d1f')
         for(let j=0;j<31;j++)disc(x+r()*25,y+r()*67-29,2+r()*9,col)
       }
     },6)
     slot(23,()=>{
       rect(0,0,256,256,'#999588');rect(3,4,250,249,'#47443e')
       for(let y=4;y<250;y+=12){
         rect(4,y,248,6,'#77756f');rect(4,y+4,248,3,'#bcbcb3')
       }
       for(let x of [3,86,166,246])rect(x,0,7,256,'#9b978f')
     })
     // Fine age variations above the paint, preserving the cutouts.
     for(let a=0;a<12600;a+=1400)layers.push(function zincAge(){
       if(!a)c.globalCompositeOperation='source-atop'
       for(let i=a;i<a+1400;i++)rect(r()*1024,r()*1536,r()*5,1+r()*12,r()>.42?'#13100b1f':'#fcf3de20')
     })
     for(let i of [2,3,4,5,9,10,11,17,19,23])slot(i,()=>{
       for(let j=0;j<57;j++){
         let x=254*r(),y=r()>.4?0:r()*242
         for(let t=0;t<5;t++)rect(x+r()*4,y,.5+4*r(),5+r()*106,'#36231115')
       }
     })
   })
   map.anisotropy=2
   const mat=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.38,roughness:.71,metalness:.07})
   mat.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       vec2 bin=floor(vec2(vMapUv.x,1.-vMapUv.y)*vec2(4.,6.));
       float tileNo=bin.x+4.*bin.y;
       bool glassPart=tileNo==8.||tileNo==16.;
       roughnessFactor=glassPart?.24:(tileNo==5.||tileNo==17.)?.45:.77;
     `).replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       if(glassPart){
         vec3 view=normalize(vViewPosition);
         vec3 r=inverseTransformDirection(reflect(-view,normal),viewMatrix);
         float t=smoothstep(-.02,.72,r.y);
         float fres=.05+.60*pow(1.-max(dot(view,normal),0.),4.);
         totalEmissiveRadiance+=fres*mix(vec3(.14,.12,.11),vec3(.42,.61,.8),t);
       }
     `)
   }
   mat.name='Manhattan / rooftop equipment'
   mat.addEventListener('dispose',()=>map.dispose())
   return mat
 }

 // Project a plate onto its longest edge, avoiding the Manhattan-wide
 // axis assumption on Broadway and in the Financial District.
 function plate(lot,detail){
   const outline=lot.roof
   if(!outline||outline.length<3||!Number.isFinite(lot.base+lot.h)||lot.h<3.2)return
   const [X,Z]=outline[0]
   let length=0,ux=1,uz=0,area=0
   for(let i=0,j=outline.length-1;i<outline.length;j=i++){
     const [x,z]=outline[i],[u,v]=outline[j],dx=u-x,dz=v-z
     const d=dx*dx+dz*dz
     area+=(x-X)*(v-Z)-(z-Z)*(u-X)
     if(d>length){ux=dx;uz=dz;length=d}
   }
   if(abs(area)<36||length<3)return
   ux/=Math.sqrt(length);uz/=Math.sqrt(length)
   const local=([x,z])=>[(x-X)*ux+(z-Z)*uz,(z-Z)*ux-(x-X)*uz]
   const holes=lot.roofHoles||lot.holes||[]
   const edge=outline.map(local),rings=[edge,...holes.map(r=>r.map(local))]
   let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity
   for(const [x,z] of edge){left=min(left,x);right=max(right,x);back=min(back,z);front=max(front,z)}
   const W=right-left,D=front-back
   if(min(W,D)<2.36||!Number.isFinite(W+D))return
   const level=lot.base+lot.h,id=+lot.id,seed=hash(id),type=lot.type
   const boxes=[],blocking=[]
   const signal=detail?.site(X,Z,ux,uz)
   // A narrow row of adjoining walk-ups should not line up all its roof
   // access, vents and fans on exactly the same two axes. Keep the first
   // choice near one party wall, and vary the depth along each lot.
   const narrow=!signal&&lot.h<39&&W>D*1.31&&D<12.8&&abs(area)<690&&type<=3
   // Every footprint is a box in roof coordinates with clear margins.
   // On a concave polygon the four corners alone are insufficient. Test
   // centre parity AND all boundary segments against its separating axes.
   function test(line,x,z,w,d,inside,ax=1,az=0){
     let odd=false
     for(let i=0,j=line.length-1;i<line.length;j=i++){
       const A=line[j],B=line[i]
       if((A[1]>z)!==(B[1]>z)&&x<(B[0]-A[0])*(z-A[1])/(B[1]-A[1])+A[0])odd=!odd
       let u=(A[0]-x)*ax+(A[1]-z)*az,U=(B[0]-x)*ax+(B[1]-z)*az
       if(min(u,U)>w||max(u,U)<-w)continue
       let v=(A[1]-z)*ax-(A[0]-x)*az,V=(B[1]-z)*ax-(B[0]-x)*az
       if(min(v,V)>d||max(v,V)<-d)continue
       if(abs(u*V-v*U)<=w*abs(V-v)+d*abs(U-u)+1e-7)return false
     }
     return odd===inside
   }
   function fits(x,z,w,d,ax=1,az=0){
     for(let i=0;i<rings.length;i++)if(!test(rings[i],x,z,w,d,i===0,ax,az))return false
     for(const p of blocking)if(!test(p,x,z,w,d,false,ax,az))return false
     return true
   }
   function site(w,d,i,margin=.38){
     const a=w*.5+margin,b=d*.5+margin
     if(W<2*a||D<2*b)return
     const s=hash(seed+i*167),tries=i===0?35:15
     const prefer=signal&&i>=1&&i<=7&&w>=2
     let best,score=0,options=0
     check:for(let j=0;j<tries;j++){
       const side=narrow&&!j&&i>0&&i<=7
       const fx=side?.063+.874*(s/4294967296):j===0?(i===0?.23:i===1?.59:.19)+.23*(s/4294967296):(s/4294967296+j*.754877666)%1
       const fz=side?((s&1)?.765:.023)+.208*(s&65535)/65536:j===0?.18+.64*(s&65535)/65536:((s&65535)/65536+j*.56984029)%1
       const x=left+a+fx*(W-2*a),z=back+b+fz*(D-2*b)
       for(const v of boxes)if(abs(x-v.x)<v.a+a&&abs(z-v.z)<v.b+b)continue check
       if(!fits(x,z,a,b))continue
       const slot={x,z,w,d,a,b}
       if(!prefer){boxes.push(slot);return slot}
       const rank=signal(x,z)
       if(!best||rank>score+24){best=slot;score=rank}
       if(++options===3||score>166)break
     }
     if(best)boxes.push(best)
     return best
   }
   const point=(x,y,z)=>[X+x*ux-z*uz,level+y,Z+x*uz+z*ux]
   const areaM=abs(area)*.5,commercial=[0,4,6,7,9].includes(type)
   const working=areaM>440&&min(W,D)>7.4&&(commercial||type===5&&areaM>1040)
   return {lot,level,edge,point,local,fits,site,signal,working,narrow,W,D,ux,uz,blocking,boxes,seed,id,type,area:areaM,sign:Math.sign(area)}
 }

 // Localized dirt, runoff and occlusion. The transparent pass only tints
 // the roof under each unit. Its falloff is metric, unaffected by scale.
 function contact(T){
   const m=new T.ShaderMaterial({
     transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       attribute vec3 extents;
       varying vec2 uvRoof;
       varying vec3 boxRoof;
       void main(){
         uvRoof=uv;
         boxRoof=extents;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
         #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       varying vec2 uvRoof;
       varying vec3 boxRoof;
       void main(){
         #include <logdepthbuf_fragment>
         vec2 d=abs(uvRoof)-boxRoof.xy;
         float amount=clamp(1.-length(max(d,vec2(0.))),0.,1.);
         if(boxRoof.z<0.){
           // Signed gain selects the inner face of parapet flashing.
           // The horizontal coordinate is in 42 cm units along the edge.
           float t=uvRoof.y*.5+.5,x=uvRoof.x;
           float drip=.73+.151*sin(x*1.71)+.087*cos(x*4.1)+.071*sin(x*10.8);
           float water=1.-smoothstep(.0,drip,t);
           amount=water*water*(1.-clamp(d.x,0.,1.));
           float felt=(1.-smoothstep(.14,.174,t))*(.7+.3*drip);
           amount=.81*amount+.18*felt;
         }else amount*=amount;
         gl_FragColor=vec4(.043,.034,.025,amount*abs(boxRoof.z));
       }`
   })
   m.name='Manhattan / roof runoff'
   return m
 }
 function scratch(limit){
   const n=limit*3+512
   return {
     P:new Float32Array(n*3),N:new Int8Array(n*3),U:new Uint16Array(n*2),C:new Uint8Array(n*3),I:new Uint16Array(n),
     D:new Float32Array(n),Q:new Float32Array(n),V:new Float32Array(n),J:new Uint16Array(n),palette:new Map()
   }
 }
 function batch(T,{P,N,U,C,I,D,Q,V,J,palette}){
   let vertex=0,index=0,contact=0,decal=0
   function shadow(a,b,c,d,w,h,gain=.48){
     const i=contact
     for(let p of [a,b,c,d]){
       const j=contact++*3
       D[j]=p[0];D[j+1]=p[1];D[j+2]=p[2];V[j]=w-1;V[j+1]=h-1;V[j+2]=gain
     }
     let n=i*2
     Q[n++]=-w;Q[n++]=-h;Q[n++]=w;Q[n++]=-h;Q[n++]=w;Q[n++]=h;Q[n++]=-w;Q[n]=h
     J[decal++]=i;J[decal++]=i+1;J[decal++]=i+2;J[decal++]=i;J[decal++]=i+2;J[decal++]=i+3
   }
   function face(a,b,c,d,tone,tile=0,u=0,w=1,shade=1){
     if(!palette.has(tone))palette.set(tone,new T.Color(tone))
     const col=palette.get(tone),j=vertex
     const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
     const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
     const nx=dy*z-dz*y,ny=dz*x-dx*z,nz=dx*y-dy*x
     const len=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
     const X=(tile%4)*.25+.003,Y=(5.012-(tile>>2))/6
     function put(p,s,t,f){
       const n=vertex*3,k=vertex++*2
       P[n]=p[0];P[n+1]=p[1];P[n+2]=p[2]
       N[n]=nx*len*127;N[n+1]=ny*len*127;N[n+2]=nz*len*127
       U[k]=(X+s*.244)*65535;U[k+1]=(Y+t*.976/6)*65535
       C[n]=col.r*f*255;C[n+1]=col.g*f*255;C[n+2]=col.b*f*255
     }
     put(a,u,0,shade);put(b,w,0,shade);put(c,d?w:(w+u)*.5,1,1)
     I[index++]=j;I[index++]=j+1;I[index++]=j+2
     if(d){put(d,u,1,1);I[index++]=j;I[index++]=j+2;I[index++]=j+3}
   }
   function mesh(m,occlusion){
     const g=new T.BufferGeometry()
     if(contact*3>D.length||index>I.length)throw Error('Roof buffer overflow')
     g.setAttribute('position',new T.BufferAttribute(P.slice(0,vertex*3),3))
     g.setAttribute('normal',new T.BufferAttribute(N.slice(0,vertex*3),3,true))
     g.setAttribute('uv',new T.BufferAttribute(U.slice(0,vertex*2),2,true))
     g.setAttribute('color',new T.BufferAttribute(C.slice(0,vertex*3),3,true))
     g.setIndex(new T.BufferAttribute(I.slice(0,index),1));g.computeBoundingSphere()
     const o=new T.Mesh(g,m)
     o.matrixAutoUpdate=false;o.castShadow=o.receiveShadow=true;o.name='Rooftop plant'
     if(decal){
       const a=new T.BufferGeometry()
       a.setAttribute('position',new T.BufferAttribute(D.slice(0,contact*3),3))
       a.setAttribute('uv',new T.BufferAttribute(Q.slice(0,contact*2),2))
       a.setAttribute('extents',new T.BufferAttribute(V.slice(0,contact*3),3))
       a.setIndex(new T.BufferAttribute(J.slice(0,decal),1));a.computeBoundingSphere()
       const s=new T.Mesh(a,occlusion)
       s.name='Rooftop contacts';s.matrixAutoUpdate=false;s.renderOrder=-1;o.add(s)
     }
     return o
   }
   return {face,shadow,mesh,count:()=>(index+decal)/3}
 }

 function place(b,far,stats){
   const face=b.face,steel=0x969590,dark=0x484743,white=0xfaf8ed
   function faceSet(p){
     const point=p.point
     function box(x,y,z,w,h,d,tone,side=0,top=0,noLid=false){
       const L=x-w*.5,R=x+w*.5,A=z-d*.5,B=z+d*.5,H=y+h
       const a=point(L,y,A),b=point(R,y,A),c=point(R,y,B),d0=point(L,y,B)
       const e=point(L,H,A),f=point(R,H,A),g=point(R,H,B),i=point(L,H,B)
       face(b,a,e,f,tone,side,0,1,.61)
       face(a,d0,i,e,tone,side,0,1,.56)
       face(c,b,f,g,tone,side,0,1,.56)
       face(d0,c,g,i,tone,side,0,1,.61)
       if(!noLid)face(i,g,f,e,tone,top)
     }
     function deck(x,z,w,d,y,tone,map=0){
       const l=x-w*.5,r=x+w*.5,a=z-d*.5,b=z+d*.5
       face(point(l,y,b),point(r,y,b),point(r,y,a),point(l,y,a),tone,map)
     }
     function soil(x,z,w,d,fade=.369,gain=.51){
       if(far)return
       const a=w*.5+fade,r=d*.5+fade,t=.007
       b.shadow(point(x-a,t,z-r),point(x+a,t,z-r),point(x+a,t,z+r),point(x-a,t,z+r),a/fade,r/fade,gain)
     }
     return {box,deck,point,soil}
   }
   function tank(p,idx){
     const {point,box,deck,soil}=faceSet(p),d=3.04+(p.seed%11)*.072
     const site=p.site(d+.52,d+.52,idx===0?0:8)
     if(!site)return false
     const {x,z}=site,r=d*.5,H=1.69+(p.seed%8)*.235,Y=H+d*1.08
     const n=far?8:16
     stats.tanks++
     // Structural frame, access ladder and vertical supply line.
     const square=(a,y)=>point(x+cos(a)*r*1.025,y,z+sin(a)*r*1.025)
     for(let j=0;j<4;j++){
       const a=(j+.5)*PI*.5
       face(square(a,0),square(a+PI*.5,0),square(a+PI*.5,H+.09),square(a,H+.09),white,6)
     }
     if(!far){
       soil(x,z,d*.935,d*.935,.594,.56)
       deck(x,z,d*.866,d*.865,.016,0x74736f,18)
       box(x,0,z,.174,H,.174,steel)
       box(x,H-.206,z,d*.842,.226,d*.842,dark)
       const L=z+r+.154
       face(point(x-.265,0,L),point(x+.265,0,L),point(x+.265,Y,L),point(x-.265,Y,L),white,7)
       // Inlet riser on the back of the tank, cage tie and roof vent.
       box(x+.28,0,z-r-.056,.121,Y*.953,.116,0x726654)
       box(x,Y+r*.464,z,.236,.36,.236,steel,5)
       box(x,H-.109,L-.157,.617,.078,.422,dark)
     }
     const drum=(a,y,R)=>point(x+cos(a)*R,y,z+sin(a)*R)
     const apex=point(x,Y+r*.535,z)
     const roofTone=[0x98938f,0xd4d3ce,0x898582,0xcac2b1,0x7d7d7c,0xe1e2e1][(p.seed>>7&31)%6]
     const wood=[0xcebca5,0xffeeca,0xe5e2d9,0xddd6c8,0x938d83][p.seed%5]
     for(let j=0;j<n;j++){
       const a=j*tau/n,t=(j+1)*tau/n,q=n/4,v=j%q/q
       // Axial faces rise from the floor to a closed, overhanging cone.
       face(drum(t,H,r),drum(a,H,r),drum(a,Y,r),drum(t,Y,r),wood,4,v,v+1/q,.83)
       face(drum(t,Y,r+.123),drum(a,Y,r+.123),apex,null,roofTone,5,0,.25)
       if(!far)face(drum(t,Y-.099,r+.031),drum(a,Y-.099,r+.031),drum(a,Y,r+.123),drum(t,Y,r+.123),dark)
     }
     return true
   }
   function house(p){
     const {point,box,soil}=faceSet(p),modern=p.type===7||p.type===6||p.lot.year>1970
     const office=p.type===4
     const w=min(p.W*.383,p.narrow?2.72+.311*((p.seed>>>8)&7):modern?11.9:office?7.31:5.41)
     const d=min(p.D*.49,p.narrow?1.85+.194*((p.seed>>>11)&7):modern?6.97:office?5.15:3.94)
     if(w<2.53||d<1.75)return
     const s=p.site(w+.23,d+.23,1)
     if(!s)return
     const {x,z}=s,h=modern?2.41+(p.seed%5)*.434:office?3.16:2.37
     const color=modern?[0xabb1ac,0x747e82,0xc2bfb8][p.seed%3]:[0xaf7155,0x9b6b5a,0xbfb5a1,0xa19585][p.seed%4]
     box(x,0,z,w,h,d,color,modern?23:9,18,!far)
     if(!far){
       soil(x,z,w,d,.475,.67)
       box(x,h-.076,z,w+.148,.198,d+.148,steel,10,18)
       const X=x+w*.24,Z=z+d*.5+.024
       face(point(X-.507,.024,Z),point(X+.507,.024,Z),point(X+.507,2.198,Z),point(X-.507,2.198,Z),white,11)
       const lx=x-w*.233
       face(point(lx-.335,h-.877,Z),point(lx+.335,h-.877,Z),point(lx+.335,h-.331,Z),point(lx-.335,h-.331,Z),steel,23)
       face(point(x-w*.5-.158,0,z-.253),point(x-w*.5-.158,0,z+.253),point(x-w*.5-.158,h+.565,z+.253),point(x-w*.5-.158,h+.565,z-.253),white,7)
       // Galvanized rain leader on the return. The lip projects past the cap.
       box(x+w*.5+.047,0,z-d*.321,.096,h+.14,.097,0x797873)
       if(p.seed%3===0)box(x-w*.24,h+.122,z,.811,.72,.83,0x999792,2,15)
       else if(p.seed%3===1)box(x,h+.122,z,w*.384,.353,d*.396,0xaaa69e,23,8)
     }
     p.core=s
     stats.houses++
   }
   function hvac(p,idx){
     const {box,deck,soil}=faceSet(p)
     const bank=idx===2&&p.area>631&&(p.type===4||p.utility)
     const scale=bank?2.02:p.narrow?.681+.056*((p.seed>>>(13+idx))&7):p.area>580?1.473:p.area>205?1.146:.884
     const n=p.area>470?2+((p.seed>>(3+idx))&1):1+((p.seed+idx)%2)
     const w=scale*(n+.34),d=scale*(bank?2.223:1.155)
     const s=p.site(w+.195,d+.183,idx+2,.316)
     if(!s)return
     const {x,z}=s,h=scale*(.923+((p.seed+idx)%3)*.191),tone=[0xdcd9ca,0xbab9b4,0xc7ced4,0xaca89e][(idx+p.seed)%4]
     box(x,0,z,w,h,d,tone,bank?19:(idx+p.seed)%3===0?23:2,17)
     for(let j=0;j<n;j++)for(let l=0;l<=(bank?1:0);l++){
       deck(x+scale*(j+.5-n/2),z+(bank?scale*(l-.5):0),scale,scale,h+.018,tone,1)
     }
     if(!far){
       soil(x,z,w+.129,d+.111,.318,.638)
       box(x,0,z,w+.111,.158,d+.109,dark,0,0,true)
       if(n>1)box(x+w*.5-.164,0,z+d*.5,.376,h*.718,.161,tone,3)
       ;(p.plant??=[]).push(s)
     }
     stats.fans+=n*(bank?2:1)
   }
   // A low enclosed cooling bank with adjacent intake, duct transition,
   // paired service lines and a rubber service mat. The whole assembly
   // occupies one clearance box, including the apron. Relative sizes are
   // varied within a fabricated family. No inference of equipment type
   // or exact position from the aerial image is implied.
   function mechanical(p){
     if(!(p.signal||p.working)||p.area<236||p.type===2||p.type===8||p.feature||p.deck)return false
     const commercial=p.type===4||p.type===6||p.type===7
     const scale=min(1.48,p.W/10,p.D/5.1,commercial?.987+(p.seed%6)*.093:.819+(p.seed%5)*.068)
     if(scale<.776)return false
     const s=p.site(scale*7.92,scale*4.54,7,.356)
     if(!s)return false
     const {deck,box,soil}=faceSet(p)
     const sx=scale*(p.seed%2?1:-1),sz=scale*(p.seed%3?1:-1)
     const X=u=>s.x+sx*u,Z=v=>s.z+sz*v
     const part=(x,y,z,w,h,d,c,side,top)=>box(X(x),scale*y,Z(z),scale*w,scale*h,scale*d,c,side,top)
     const lid=(x,y,z,w,d,c,map)=>deck(X(x),Z(z),scale*w,scale*d,scale*y,c,map)
     const body=[0xdadbd6,0xa4afaa,0xa7abae,0xd1c9bc][(p.seed>>3)%4]
     const n=commercial&&p.seed%4?3:2,high=.956+(p.seed%4)*.176
     const start=far?0:.179
     if((p.seed>>4&3)===1||!commercial&&p.seed%3===1){
       // Two narrow package units sharing a central galvanized trunk.
       // Louvered ends, rails and disconnect boxes are visible from a
       // neighboring window. In flight the major silhouettes carry over.
       soil(s.x,s.z,scale*6.66,scale*3.41,.54,.57)
       lid(0,.016,0,6.83,3.81,0x8e8c89,18)
       for(let i of [-1,1]){
         const x=1.949*i,y=i===1?.903:1.259
         part(x,.027,.262,2.226,y,2.186,body,23,17)
         lid(x,y+.054,.264,1.927,1.947,white,1)
         if(!far){
           for(let t of [-.65,.65])part(x+t,.023,.264,.227,.184,2.66,0x777675,10,10)
           part(x,.327,1.398,.642,.568,.124,0xcec4b8,3,10)
         }
       }
       part(0,.126,.286,1.683,.493,.793,0xc2c1b9,17,17)
       if(!far){
         part(0,.173,-.826,.73,.496,1.441,0xb8b8b2,17,17)
         part(0,.027,-1.345,1.102,.771,.772,0x777e7e,2,3)
         for(let z of [-1.348,-1.157])part(-1.749,.163,z,2.514,.117,.126,0xb3b4ab,10,10)
       }
       stats.fans+=2;stats.banks++
       return true
     }
     // Black membrane flashing, steel pad and a shallow louvered case.
     soil(s.x,s.z,scale*7.46,scale*3.94,.55,.58)
     lid(0,.019,0,7.83,4.391,0xa7a39d,18)
     if(!far)part(0,.027,-.174,7.586,.15,3.685,0x7a7770,10,18)
     part(-1.421,start,-.366,4.231,high-start,2.162,body,19,17)
     part(2.361,start,-.359,1.983,.916-start,2.131,0xbab6a8,23,3)
     const diameter=n===3?1.281:1.682
     for(let i=0;i<n;i++)lid(-1.421+(i-(n-1)*.5)*(3.996/n),high+.024,-.366,diameter,diameter,white,1)
     lid(2.361,.936,-.359,1.386,1.693,0xc2c0b7,23)
     lid(.017,far?.042:.197,1.372,6.853,.755,0xb1a997,21)
     if(!far){
       part(1.018,.307,-.333,.685,.492,1.172,0xd0d1c5,17,17)
       for(let z of [-1.744,-1.562]){
         part(-.073,.379,z,6.926,.117,.113,0xb5b4a9,10,10)
         for(let j of [-1.846,1.783])part(j,.174,z,.149,.216,.152,0x777c7b,10,10)
       }
       part(2.693,.173,.848,.91,.908,.294,0x939690,2,3)
       part(-3.191,.177,.918,.36,.446,.299,0x9a9c95,5,3)
       for(let t of [-1.341,.614])part(-1.421,high+.004,t,4.28,.081,.089,steel,10,10)
     }
     stats.fans+=n;stats.banks++
     return true
   }
   function skylight(p){
     const d=min(p.D*.36,p.narrow?.929+.237*((p.seed>>>5)&3):1.959)
     const w=min(p.W*.34,p.narrow?1.305+.346*((p.seed>>>18)&7):4.784)
     const s=p.site(w,d,5)
     if(!s)return
     const {x,z}=s,{point,box,soil}=faceSet(p)
     const l=x-w*.5,r=x+w*.5,a=z-d*.5,b=z+d*.5
     const y=.255,H=p.narrow?.273+d*.256:.622+d*.14
     soil(x,z,w,d)
     if(p.narrow&&(p.seed&128)){
       // Low glazed curb, sometimes used instead of a full ridge light.
       box(x,0,z,w,y,d,steel,0,8)
       if(!far&&w>2.3)box(x,y,z,.058,.072,d+.025,dark)
       stats.lights++
       return
     }
     box(x,0,z,w,y,d,steel,0,0,true)
     face(point(l,y,b),point(r,y,b),point(r,H,z),point(l,H,z),white,8)
     face(point(r,y,a),point(l,y,a),point(l,H,z),point(r,H,z),white,8)
     for(const e of [l,r])face(point(e,y,a),point(e,y,b),point(e,H,z),null,steel)
     stats.lights++
   }
   function terrace(p){
     const w=min(8.245,p.W*.43),d=min(6.297,p.D*.57)
     if(w<3.45||d<2.6)return
     const s=p.site(w+.116,d+.116,6)
     if(!s)return
     const {x,z}=s,{point,box,soil}=faceSet(p)
     soil(x,z,w,d,.29,.44)
     box(x,0,z,w,.146,d,0xddd5c6,0,12)
     if(!far){
       for(const v of [1,-1]){
         const Z=z+d*v*.5,L=x-w*.5,R=x+w*.5
         face(point(L,.147,Z),point(R,.147,Z),point(R,1.148,Z),point(L,1.148,Z),white,13)
         const a=x-w*.16,b=Z-.274*v
         box(a,.146,b,w*.56,.582,.482,0xe9e5d2,12,14)
         for(let i=0;i<2;i++){
           let z0=b+.166*(i===0?-1:1),z1=2*b-z0
           face(point(a-w*.28,.714,z0),point(a+w*.28,.714,z0),point(a+w*.28,1.67,z1),point(a-w*.28,1.67,z1),white,22)
         }
         const U=x+w*.5*v
         face(point(U,.145,z-d*.5),point(U,.145,z+d*.5),point(U,1.148,z+d*.5),point(U,1.148,z-d*.5),white,13)
       }
       box(x+w*.224,.146,z,.714,.356,d*.48,white,12,12)
     }
     stats.terraces++
   }
   function stack(p){
     const {box,deck,soil}=faceSet(p)
     const s=p.site(1.37,.819,7)
     if(!s)return
     const {x,z}=s,h=.815+(p.seed%7)*.118
     soil(x,z,1.23,.66)
     box(x,0,z,1.23,h,.661,0x986a57,9,0,true)
     box(x,h-.046,z,1.33,.16,.767,steel)
     for(let u of [-.279,.279])deck(x+u,z,.443,.443,h+.126,dark,15)
     stats.flues++
   }
   function array(p){
     const {point,soil}=faceSet(p)
     const dx=p.ux,dz=p.uz
     // Tilt toward the most southerly local axis. Keep an access gap.
     const ux=.539*dx+.842*dz,uz=.842*dx-.539*dz
     const swap=abs(ux)>abs(uz),sign=Math.sign(swap?ux:uz)||1
     for(let n=p.area>725?4:p.area>265?3:2;n>=1;n--){
       const w=4.22,d=n*2.53-.37
       const s=p.site(swap?d:w,swap?w:d,10+n)
       if(!s)continue
       const t=(x,y,z)=>swap?point(s.x+z*sign,y,s.z+x):point(s.x+x,y,s.z+z*sign)
       for(let i=0;i<n;i++){
         const Z=-d*.5+2.53*i,L=-w*.5,R=w*.5
         face(t(L,.27,Z+2.16),t(R,.27,Z+2.16),t(R,.714,Z),t(L,.714,Z),white,16)
         for(let e of [L+.35,R-.35]){
           face(t(e,0,Z+.117),t(e,0,Z+2.04),t(e,.286,Z+2.04),t(e,.694,Z+.117),steel,6)
         }
         if(!far)face(t(L,.636,Z),t(R,.636,Z),t(R,.713,Z),t(L,.713,Z),steel)
       }
       soil(s.x,s.z,s.w,s.d,.33,.355)
       stats.arrays++;return true
     }
   }
   function garden(p){
     const {point,box,soil}=faceSet(p)
     for(let i=0;i<2;i++){
       const w=min(i?4.3:10.17,p.W*.53),d=min(i?2.45:5.77,p.D*.61)
       const s=p.site(w+.11,d+.11,21+i)
       if(!s)continue
       const {x,z}=s
       soil(x,z,w,d)
       box(x,0,z,w,.24,d,0xd9d6ba,10,20)
       if(!far){
         const l=x-w*.5+.21,r=x+w*.5-.21,a=z-d*.5+.16
         for(let i=0;i<2;i++){
           const u=a+i*.213,v=a+(1-i)*.213
           face(point(l,.234,u),point(r,.234,u),point(r,1.27,v),point(l,1.27,v),white,22)
         }
         box(x,.207,z+d*.31,w*.933,.112,.462,0xb1aa94,0,21)
       }
       stats.gardens++;return true
     }
   }
   function services(p){
     const {box,soil}=faceSet(p)
     const A=p.core
     // Rectangular ducts stay on the shell. Either find an orthogonal
     // bend clear of the other fixtures or terminate at a local roof curb.
     const free=(s,B)=>{
       for(const o of p.boxes)if(o!==B&&o!==A&&abs(o.x-s.x)<o.a+s.a&&abs(o.z-s.z)<o.b+s.b)return false
       return p.fits(s.x,s.z,s.a+.13,s.b+.13)
     }
     const run=(x,z,u,v)=>({x:(x+u)*.5,z:(z+v)*.5,a:abs(x-u)*.5+.372,b:abs(z-v)*.5+.372})
     if(A&&p.plant)for(let B of p.plant){
       if(abs(A.x-B.x)+abs(A.z-B.z)>25)continue
       for(let [x,z] of [[A.x,B.z],[B.x,A.z]]){
         const segments=[run(B.x,B.z,x,z),run(x,z,A.x,A.z)]
         if(!segments.every(s=>free(s,B)))continue
         for(let i=0;i<2;i++){
           const s=segments[i],w=s.a*2-.258,d=s.b*2-.258
           p.boxes.push(s)
           if(w+d<1.36)continue
           box(s.x,.069,s.z,w,.353-i*.041,d,0xc8c8bd,17,17)
           soil(s.x,s.z,w,d,.222,.58)
         }
         box(x,.027,z,.609,.452,.59,0xb6b8b9,17,3)
         stats.ducts++
         return
       }
     }
     if(p.plant?.length){
       const B=p.plant[0]
       for(let i of [1,-1]){
         const x=B.x+(B.w*.5+2.6)*i,s=run(B.x,B.z,x,B.z)
         if(A&&abs(A.x-s.x)<A.a+s.a&&abs(A.z-s.z)<A.b+s.b||!free(s,B))continue
         box(s.x,.072,s.z,s.a*2-.28,.308,.484,0xbfc3c2,17,17)
         box(x,0,s.z,.58,.459,.578,0xc8c2b7,3,17)
         soil(s.x,s.z,s.a*2-.226,.521,.23,.59)
         p.boxes.push(s)
         stats.ducts++;return
       }
     }
   }
   function paths(p){
     const A=p.core
     if(!A)return
     const {deck,point}=faceSet(p)
     const x=A.x+(A.w-.23)*.24,z=A.z+(A.d-.23)*.5+.061
     for(let d of [5.84,3.64,1.77]){
       let v=z+d*.5
       if(!p.fits(x,v,.491,d*.5))continue
       if(p.boxes.some(b=>b!==A&&abs(b.x-x)<b.a+.491&&abs(b.z-v)<b.b+d*.5))continue
       face(point(x-.46,.025,z),point(x-.46,.025,z+d),point(x+.46,.025,z+d),point(x+.46,.025,z),0xa89d8c,21)
       p.boxes.push({x,z:v,a:.491,b:d*.5})
       stats.paths++
       break
     }
     // Saturated weatherproofing patches and bowl drains.
     const s=p.site(.811,.811,18,.316)
     if(s){
       deck(s.x,s.z,.801,.801,.016,0x6c6660,18)
       deck(s.x,s.z,.419,.419,.041,0x716654,15)
       stats.drains++
     }
   }
   // A rain hood on a round exhaust stack, with a flashing boot below.
   function exhaust(p,i){
     const s=p.site(1.041,.996,i,.299)
     if(!s)return
     const {x,z}=s,{point,box,soil}=faceSet(p)
     const h=.448+.118*((p.seed+i)%5)
     const pivot=point(x,h+.324,z)
     soil(x,z,.879,.839,.31,.56)
     box(x,0,z,.771,.187,.731,0x736e66,0,17)
     const t=(a,y,r)=>point(x+cos(a)*r,y,z+sin(a)*r)
     for(let j=0;j<8;j++){
       const a=j*PI*.25,b=a+PI*.25
       face(t(b,.182,.224),t(a,.182,.224),t(a,h,.229),t(b,h,.229),steel,5,.35,.72,.54)
       face(t(b,h,.233),t(a,h,.233),t(a,h+.18,.361),t(b,h+.18,.361),dark,23)
       face(t(b,h+.18,.38),t(a,h+.18,.38),pivot,null,0xe1dfd3)
     }
     stats.hoods++
   }
   function parapet(p,left){
     const high=p.type===2?.368:p.type===7?.861:.537
     const tone=[0xa8a299,0x919190,0x8d7c70,0xc1b8a7][p.seed%4]
     const {edge,point}=p
     for(let i=0,j=edge.length-1;i<edge.length&&left>=(far?2:8);j=i++){
       let [x,z]=edge[i],[u,v]=edge[j],dx=u-x,dz=v-z,l=hypot(dx,dz)
       if(l<(far?5.21:1.56))continue
       const ax=dx/l,az=dz/l,nx=-az*p.sign,nz=ax*p.sign
       const cx=(x+u)*.5+.146*nx,cz=(z+v)*.5+.146*nz
       for(const gap of [.207,.733]){
         const w=.5*l-gap
         if(w<.42||!p.fits(cx,cz,w,.092,ax,az))continue
         const t=(a,b,h)=>point(cx+a*w*ax+b*.081*nx,h,cz+a*w*az+b*.081*nz)
         face(t(-1,-1,0),t(1,-1,0),t(1,-1,high),t(-1,-1,high),tone,10,0,1,.688)
         if(!far){
           face(t(-1,-1,high),t(1,-1,high),t(1,1,high),t(-1,1,high),tone,10)
           face(t(1,1,0),t(-1,1,0),t(-1,1,high),t(1,1,high),tone,10,0,1,.34)
           // Check the inward strip separately at reentrant corners.
           if(!p.signal&&w>1.2&&p.fits(cx+.77*nx,cz+.77*nz,w,.736,ax,az)){
             b.shadow(t(-1,.51,.012),t(1,.51,.012),t(1,18.55,.012),t(-1,18.55,.012),max(w/.42,1),1,-.587)
           }else if(p.fits(cx+.263*nx,cz+.263*nz,w,.228,ax,az)){
             b.shadow(t(-1,-1,.009),t(1,-1,.009),t(1,6,.009),t(-1,6,.009),max(w/.42,1),1,.53)
           }
         }else if(!p.signal&&w>3.8&&left>=4){
           // The high-flight pass previously had only a vertical face,
           // invisible from directly overhead. A coping strip gives the
           // roof a real outline even at a steep view angle.
           face(t(-1,-1,high),t(1,-1,high),t(1,1.13,high),t(-1,1.13,high),tone,10)
           left-=2
         }
         left-=far?2:8;stats.coping++
         break
       }
     }
   }
   return {tank,house,hvac,mechanical,skylight,terrace,stack,parapet,array,garden,services,paths,exhaust}
 }
 // Geometry already caps the survey stages. Reuse the same outlines
 // directly from the loaded tile so there is no second mesh at a terrace.
 function ledges(k,lots,detail,far){
   const out=[],rows=new Map()
   let caps
   for(let c of k.world?.live?.values()||[])if(c.lots===lots){
     for(let r of c.data.b||[])if(r[16]?.length>1)rows.set(+r[0],r[16])
     caps=c.group?.children.find(o=>o.name==='Rooftops '+c.id)?.geometry.attributes.position.array
     break
   }
   function decode(raw){
     let points=[]
     for(let i=0;i<raw.length;i+=2)points.push([raw[i]*.01,raw[i+1]*.01])
     return points
   }
   // Some commercial towers have a modeled setback without a separate
   // height survey. Read only complete, matching horizontal cap sequences.
   // This avoids duplicating the geometry builder's inferred heights and
   // never raises equipment over an open courtyard or a cutout.
   function inferred(l){
     if(!caps||!l.roof||l.holes.length||l.clearance||l.h<52||l.roof===l.shape||
        l.roof.length!==l.shape.length||l.shape.length>80)return null
     const n=l.shape.length,[x,z]=l.shape[0]
     for(let i=0;i+6*n<=caps.length;i+=3){
       if(abs(caps[i]-x)>.003||abs(caps[i+2]-z)>.003)continue
       const tiers=[]
       for(let t=0;t<5&&i+(t+1)*n*3<=caps.length;t++){
         const start=i+t*n*3,y=caps[start+1],h=y-l.base
         if(h<3||h>l.h+.005||t&&h<=tiers[t-1].h)return null
         const shape=[],final=abs(h-l.h)<.005,target=final?l.roof:!t?l.shape:null
         for(let j=0;j<n;j++){
           const a=start+j*3,X=caps[a],Z=caps[a+2]
           if(caps[a+1]!==y||target&&(abs(X-target[j][0])>.003||abs(Z-target[j][1])>.003))return null
           shape.push([X,Z])
         }
         tiers.push({h,roof:shape,roofHoles:[]})
         if(final)return tiers.length>1?tiers:null
       }
       return null
     }
     return null
   }
   for(let l of lots){
     let stages=rows.get(+l.id)
     if(stages?.length>40||l.h<8)continue
     const measured=detail&&detail.zone(l.x0,l.z0)>=0
     const broad=(l.x1-l.x0)*(l.z1-l.z0)>535&&l.type!==8&&l.type!==2
     if(far&&!measured&&!broad)continue
     let tiers
     if(stages){
       const first=min(...stages.map(s=>s[0]))
       tiers=[{h:first*.01,roof:l.shape,roofHoles:l.holes}]
       for(let [e,p,voids,base] of stages)if(e>first&&base)tiers.push({h:e*.01,roof:decode(p),roofHoles:voids.map(decode)})
     }else{
       if(!broad||measured)continue
       tiers=inferred(l)
       if(!tiers)continue
     }
     // Several survey plates can carry the same small penthouse through
     // stacked heights. Reserve space for a large exposed podium first.
     const byArea=measured||broad
     if(byArea)for(const t of tiers){
       let twice=0
       for(let i=0,j=t.roof.length-1;i<t.roof.length;j=i++){
         const [x,z]=t.roof[i],[u,v]=t.roof[j]
         twice+=x*v-z*u
       }
       t.rank=abs(twice)+t.h
     }
     let need=far&&!measured?1:2
     for(let s of tiers.sort(byArea?(a,b)=>b.rank-a.rank:(a,b)=>b.h-a.h)){
       if(s.h>=l.h-.024||s.h<4.5||s.h<=l.clearance)continue
       const p=plate({...l,...s},detail)
       if(!p||p.area<112||min(p.W,p.D)<4||p.edge.length>120)continue
       if(far&&!measured&&p.area<402)continue
       for(let u of tiers)if(u.h>s.h+.01)p.blocking.push(u.roof.map(p.local))
       if(byArea){
         if(!p.site(2.114,1.402,9,.243))continue
         p.boxes.length=0
       }
       p.source=l
       p.priority=p.area*.4+s.h
       out.push(p)
       if(!--need)break
     }
   }
   return out.sort((a,b)=>b.priority-a.priority)
 }
 window.CityRoofs=function CityRoofs(k){
   const detailField=window.CityRoofDetail?.(k)
   const T=k.T,surface=membrane(T,detailField),live=new Map(),budget=k.eco?5300:7850,cache=scratch(budget)
   // Ordinary street tiles complete in the caller's stack. A staged
   // landmark can be interrupted by those tiles or a different landmark
   // at any pass. Keep their unfinished typed pages completely separate.
   let plant,occlusion,painting,spare
   const layers=[],pending=new Map()
   function release(group){
     const page=pending.get(group)
     if(page){pending.delete(group);spare=page}
   }
   function dispose(group){
     if(!group){
       for(const g of live.keys())dispose(g)
       pending.clear();layers.length=0;spare=null;painting?.dispose()
       plant?.dispose();occlusion?.dispose();surface.dispose();detailField?.dispose();return
     }
     release(group)
     const obj=live.get(group)
     if(!obj)return
     obj.removeFromParent();obj.traverse(o=>o.geometry?.dispose());live.delete(group)
   }
   // One sheet for the whole city. A superseded request leaves the next
   // one a complete sequence of remaining layers and the same random
   // stream. Never attach the material until the last layer is finished.
   function plantSheet(phased=false){
     if(plant)return
     painting ||= equipment(k,layers)
     const start=phased?performance.now():0
     while(layers.length){
       layers.shift()()
       if(phased&&layers.length&&performance.now()-start>=1.8){
         k.phases(function plantLayer(){plantSheet(true)})
         return
       }
     }
     plant=painting;painting=null
   }
   function tile(lots,group,detail=0){
     dispose(group)
     if(!lots?.length||detail>1)return
     const far=detail===1,limit=far?2000:budget,root=group.parent
     const staged=k.isStaging?.()&&(lots.length>12||!plant)
     const list=[]
     for(const lot of lots){
       if(lot.dedicatedRoof)continue
       const p=plate(lot,detailField)
       if(!p)continue
       const count=tanks.get(p.id)||0
       // An enclosed tank is common on recent curtain-wall construction.
       p.tank=count&&lot.h>=14&&lot.h<154&&lot.type!==7&&!(lot.type===6&&lot.year>1975)?count:0
       p.utility=p.type===0||p.type===6||p.type===7||p.type===9
       p.feature=features.get(p.id)||0
       p.deck=!p.feature&&!p.utility&&p.area>102&&p.seed%8===0
       p.sky=p.type===3||p.type===0||p.type===2&&p.seed%3===0
       if(p.narrow)p.sky=(p.seed>>>6)%9<(lot.year<1946?5:2)
       p.priority=(p.tank?1500:0)+(p.feature?650:0)+min(500,p.area*.37)+min(110,lot.h)+p.seed%41
       list.push(p)
     }
     const extra=k.eco?[]:ledges(k,lots,detailField,far)
     if(!list.length&&!extra.length)return
     let page=cache
     // Some consumers own a plain group. Geometry disposal on its own
     // would miss an interrupted placement pass before the first mesh.
     k.onStageCancel?.(()=>dispose(group))
     if(staged){
       page=spare||scratch(budget)
       spare=null
       pending.set(group,page)
     }
     const b=batch(T,page),stats={tanks:0,fans:0,houses:0,flues:0,lights:0,terraces:0,coping:0,arrays:0,gardens:0,paths:0,drains:0,ducts:0,ledges:0,hoods:0,banks:0}
     const add=place(b,far,stats)
     function roofClearance(){
       list.sort((a,b)=>b.priority-a.priority)
       // Avoid placing equipment inside an overlapping taller building.
       for(const p of list.concat(extra)){
         const l=p.source||p.lot
         for(const q of lots)if(q!==l&&q.base+q.h>=p.level&&q.x0<l.x1&&q.z0<l.z1&&q.x1>l.x0&&q.z1>l.z0&&q.shape)
           p.blocking.push(q.shape.map(p.local))
       }
     }
     function roofFeatures(){
       // Separate passes distribute detail before secondary equipment.
       const tankCost=far?32:144
       for(const p of list)if(p.tank&&b.count()+tankCost<=limit)add.tank(p,0)
       for(const p of list)if(p.tank>1&&p.area>395&&b.count()+tankCost<=limit*.68)add.tank(p,1)
       for(const p of list)if(p.feature){
         if(b.count()+106>limit*.86)break
         if(p.feature&1)add.array(p)
         if(p.feature&2)add.garden(p)
         else if(p.feature&4)add.terrace(p)
       }
     }
     function roofHouses(){
       for(const p of list){
         if(b.count()+60>limit*.82)break
         const before=b.count()
         if(p.narrow&&p.sky&&(p.seed&32))add.skylight(p)
         else if(p.area>125&&p.type!==9||p.utility&&p.area>64)add.house(p)
         else if(p.sky)add.skylight(p)
         else add.hvac(p,0)
         if(before===b.count()&&!far)add.hvac(p,0)
       }
     }
     function roofDeck(){
       for(const p of list){
         if(b.count()+60>limit*(far?.89:.717))break
         if(p.deck)add.terrace(p)
         else if(p.sky&&p.area>125&&!(p.narrow&&(p.seed&32)))add.skylight(p)
         else if(p.narrow&&p.lot.year<1946&&(p.seed&4096))add.stack(p)
         else if(!far||p.utility||p.area>255)add.hvac(p,1)
       }
     }
     function roofLedges(){
       for(const p of extra){
         if(b.count()+(far?76:220)>limit*(far?.873:.726))break
         const before=b.count()
         if(p.area>310&&p.seed%4===0&&!far&&!((p.signal||p.working)&&p.area>891))add.terrace(p)
         else if((p.signal||p.working)&&p.area>280)add.mechanical(p)
         if(before===b.count())add.hvac(p,1)
         if((p.signal||p.working)&&p.area>891&&b.count()+105<limit*(far?.87:.714)){
           add.hvac(p,2)
           if(!far)add.services(p)
         }
         add.parapet(p,40)
         if(before!==b.count())stats.ledges++
       }
     }
     function roofDucts(){
       if(!far)for(const p of list){
         if(b.count()+88>limit*.751)break
         if(p.type===2||p.type===1&&p.lot.year<1920&&p.seed%2===0)add.stack(p)
         else if(p.area>213&&!((p.signal||p.working&&!k.eco)&&p.area>380&&p.seed%3&&b.count()+221<limit*.751&&add.mechanical(p)))add.hvac(p,2)
         if(p.area>531)add.hvac(p,3)
       }
     }
     function roofServices(){
       if(!far&&!k.eco)for(const p of list){
         if(b.count()+44>limit*.805)break
         add.services(p)
         add.paths(p)
       }
     }
     function roofParapets(start=0,end=list.length){
       let left=list.length-start
       for(let i=start;i<end;i++){
         const p=list[i]
         const quota=min(limit-b.count(),max(far?12:32,min(far?36:72,floor((limit-b.count())/left))))
         left--
         if(quota<2)break
         add.parapet(p,quota)
       }
     }
     function roofExhaust(){
       if(!far&&!k.eco)for(const p of list){
         if(b.count()+112>limit)break
         if(p.area>700)add.hvac(p,4)
         if(p.area>217||p.seed%3===0)add.exhaust(p,24)
         else if(!p.core&&p.type!==7)add.stack(p)
       }
     }
     function finishRoof(){
       if(!b.count()){release(group);return}
       occlusion ||= contact(T)
       const mesh=b.mesh(plant,occlusion)
       release(group)
       if(!far&&!k.eco){
         const returns=window.CityApartmentReturns?.(k,lots,root)
         if(returns)mesh.add(returns)
       }
       mesh.userData.roofStats=stats
       live.set(group,mesh);group.add(mesh)
     }
     if(staged){
       k.phases(roofClearance,roofFeatures,roofHouses,roofDeck)
       if(extra.length)k.phases(roofLedges)
       if(!far)k.phases(roofDucts)
       if(!far&&!k.eco)k.phases(roofServices)
       for(let i=0;i<list.length;i+=24)k.phases(function roofEdges(){
         roofParapets(i,Math.min(i+24,list.length))
       })
       if(!far&&!k.eco)k.phases(roofExhaust)
       if(!plant)k.phases(function equipmentFinish(){if(b.count())plantSheet(true)})
       k.phases(finishRoof)
     }else{
       roofClearance();roofFeatures();roofHouses();roofDeck();roofLedges()
       roofDucts();roofServices();roofParapets();roofExhaust()
       if(!plant&&b.count())plantSheet()
       finishRoof()
     }
   }
   return {tile,dispose,surface}
 }
})()

;
// city/rowboats.js
;// The Lake, Central Park. DuraNautic-style evergreen rental skiffs.
// Visual references: https://www.kellardmedia.com/centralpark and
// https://www.tripadvisor.com/Articles-lwQKawcdAcLg-Central_park_guide.html
// Metres, +Z towards the bow. Routes checked against CityPonds' rings,
// including the island and the arch underside in Bow Bridge coordinates.
;(()=>{
const courses=[
 // West of the island, under Bow Bridge by two distinct navigable lines,
 // around to the Boathouse basin, past Bethesda and back.
 [[-1160,-6297],[-1121,-6290],[-1088.127,-6296.068],[-1081.314,-6308.161],[-1075.447,-6319.476],[-1068.483,-6333.241],[-1052,-6336.72],[-1021,-6340],[-993,-6344],[-968,-6351],[-953,-6333],[-947.46,-6295.88],[-929,-6286.18],[-903.51,-6311.97],[-895.17,-6357.15],[-878,-6381],[-867,-6374],[-882,-6346],[-893.74,-6316.28],[-902,-6291],[-920,-6271.5],[-940.5,-6265.5],[-955.83,-6281],[-972,-6320],[-998,-6326],[-1021,-6331],[-1047,-6327],[-1065.791,-6323.391],[-1072.632,-6311.915],[-1079.791,-6295.896],[-1094,-6279],[-1124,-6269],[-1150,-6277],[-1168,-6287]],
 [[-1200,-6311],[-1231,-6308],[-1260,-6341],[-1280,-6370],[-1261,-6386],[-1225,-6396],[-1193,-6393],[-1162,-6397],[-1154,-6360],[-1169,-6326]],
 [[-1255,-6511],[-1233,-6517],[-1210,-6490],[-1172,-6473],[-1156,-6430],[-1195,-6418],[-1223,-6447],[-1235,-6480]],
 [[-1197,-6275],[-1172,-6257],[-1160,-6235],[-1176,-6207],[-1186,-6230],[-1204,-6265]]
]
const {sin,cos,PI,max,min,hypot,abs}=Math,tau=2*PI,sides=[-1,1]
const wool=-1,skin=-2,hair=-3,cap=-4,locks=-5
// Small indexed lofts. Share edges within a surface and split normals
// along the hull strakes, rub rail and transom. RGB in linear light.
function craft(T){
 const v=[],indices=[],colors=[],tags=[],C=new T.Color()
 function add(x,y,z,c,a=1){
   C.setHex(c>0?c:0xffffff)
   v.push(x,y,z);colors.push(C.r*a,C.g*a,C.b*a);tags.push(c<0?-c:0)
 }
 function strip(A,B,c,d=c,a=1){
   for(let i=0;i<A.length;i++){
     const j=v.length/3
     add(...A[i],c,a);add(...B[i],d,a)
     if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
   }
 }
 // Y loft rows: y, horizontal radii, local z and x of the centre.
 function form(c,n,rows){
   const j=v.length/3
   for(let i=0;i<rows.length;i++){
     const [y,rx,rz,z=0,x=0,a=1]=rows[i]
     for(let t=0;t<n;t++){
       const u=t*tau/n
       add(x+rx*cos(u),y,z+rz*sin(u),c,a)
       if(i){
         const p=j+(i-1)*n+t,q=j+(i-1)*n+(t+1)%n
         indices.push(p,p+n,q,q,p+n,q+n)
       }
     }
   }
 }
 function tube(c,A,B,r,n=6,R=r){
   const P=new T.Vector3(...A),Q=new T.Vector3(...B),ax=Q.clone().sub(P).normalize()
   const u=new T.Vector3(0,1,0);if(Math.abs(ax.y)>.93)u.set(1,0,0)
   u.cross(ax).normalize()
   const w=ax.clone().cross(u)
   for(let i=0;i<n;i++){
     const t=i*tau/n,k=cos(t),l=sin(t),j=v.length/3
     for(const [p,h] of [[P,r],[Q,R]]){
       add(p.x+h*(k*u.x+l*w.x),p.y+h*(k*u.y+l*w.y),p.z+h*(k*u.z+l*w.z),c)
     }
     const f=i===n-1?j-2*i:j+2
     indices.push(j,f,j+1,f,f+1,j+1)
   }
 }
 function box(c,x,y,z,w,h,l){
   w/=2;h/=2;l/=2
   const top=[[x-w,y+h,z-l],[x-w,y+h,z+l],[x+w,y+h,z+l],[x+w,y+h,z-l]],bot=top.map(([u,v,q])=>[u,v-2*h,q])
   strip([top[0],top[3]],[top[1],top[2]],c)
   for(let i=0;i<4;i++)strip([top[i],top[(i+1)%4]],[bot[i],bot[(i+1)%4]],c)
   strip([bot[1],bot[2]],[bot[0],bot[3]],c)
 }
 function done(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setAttribute('tag',new T.Float32BufferAttribute(tags,1))
   g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
   return g
 }
 return {strip,form,tube,box,done}
}
function hull(T,near,moored=false){
 const {strip,tube,box,done}=craft(T)
 // Station, beam/2, sheer. Riveted utility boat, roughly 14 by 5 feet.
 const stations=[[-2.04,.613,.353],[-1.42,.687,.328],[-.65,.748,.319],[.13,.765,.33],[.81,.704,.372],[1.32,.57,.42],[1.71,.375,.471],[1.992,.171,.521],[2.135,0,.548]]
 const edge=0xb9c5bc,dark=0x142f28,green=0x165139,inside=0x668678
 const section=(s,f,y,z=0)=>stations.map(([t,x,h],i)=>[x*f*s,h*y+y*.065-.065,t-z*(i/8)**5])
 const side=(s,f,d)=>stations.map(([t,x,h])=>[x*f*s,h+d,t])
 for(const s of sides){
   strip(section(s,.65,-.4,.3),section(s,.829,.065,.21),dark)
   strip(section(s,.829,.065,.21),section(s,.922,.48,.07),0x153f31,green)
   strip(section(s,.922,.48,.07),side(s,1,0),green,0x1e6447)
   strip(side(s,.95,0),section(s,.684,.241,.27),inside,dark)
   strip(side(s,1,0),side(s,.95,0),edge)
   strip(side(s,1.006,-.035),side(s,1.006,.004),near?0x97ada8:edge,edge)
   if(!near)continue
   for(let j=0;j<stations.length-1;j++){
     const [z,x,h]=stations[j],[Z,X,H]=stations[j+1]
     for(const d of [.48,.69,.87]){
       const pt=i=>section(s,.81+d*.218,d,(1-d)*.12)[i]
       tube(d===.87?0x164633:0x226449,pt(j),pt(j+1),.008,4)
     }
     if(j>0&&j<6){
       tube(0x788f83,[x*.714*s,.056,z],[x*.933*s,h-.019,z],.018,5)
       if(j<5)tube(inside,[0,.049,z],[x*.724*s,.047,z],.017,5)
     }
   }
   // Oarlock stanchion, socket and pin.
   box(0x536660,.738*s,.319,0,.088,.056,.161)
   tube(edge,[.738*s,.338,0],[.738*s,.435,0],.023)
   tube(0xb2bdb0,[.738*s,.414,-.051],[.738*s,.414,.051],.024)
   for(let j=0;j<=3;j++)tube(0x758a81,[s*.103*(j+.5),.039,-1.83],[s*.103*(j+.5),.047,1.23],.012,4)
 }
 const tail=(x,y,z)=>[[x,y,z],[-x,y,z]]
 strip(tail(.399,-.232,-2.04),tail(.508,-.038,-2.04),dark)
 strip(tail(.508,-.038,-2.04),tail(.565,.136,-2.04),dark,green)
 strip(tail(.565,.136,-2.04),tail(.613,.353,-2.04),green)
 strip(section(-1,.69,.244,.27),section(1,.69,.244,.27),0x30493c)
 box(edge,0,.354,-2.04,1.23,.024,.042)
 for(const [z,w] of [[-1.43,1.173],[.378,1.296],[1.389,.732]]){
   box(0x456253,0,.137,z,w*.93,.172,.24)
   box(0x92a095,0,.238,z,w,.045,.291)
   if(near)box(0x536e60,0,.244,z+.143,w,.031,.018)
 }
 strip(side(-1,.962,-.01).slice(6),side(1,.962,-.01).slice(6),0x477565)
 if(near){
   box(0x9aa6a1,0,.515,1.952,.134,.027,.062)
   // Spare orange flotation cushions, retaining webbing and dark grab cord.
   box(0xc85a23,.144,.305,1.372,.433,.111,.272)
   box(0xe67f30,.144,.398,1.354,.385,.08,.289)
   for(const x of [.045,.243])box(0x313531,x,.442,1.354,.029,.008,.29)
   if(moored)for(let s of sides){
     // Sweep stowed inboard along the gunwale between rentals.
     const x=s*.465
     tube(0xb17d45,[x,.301,-1.542],[x,.308,.953],.024,6,.029)
     tube(0x624529,[x,.301,-1.554],[x,.301,-1.344],.027,6)
     tube(0x352f26,[x,.303,-.253],[x,.303,-.118],.03,5)
     const blade=(j,h)=>[[x+.023*j,.311+h,.77],[x+.061*j-.083*s,.317+h,1.098],[x+.056*j-.136*s,.329+h,1.417]]
     strip(blade(-1,0),blade(1,0),0xe6ad65,0xbd8044)
     strip(blade(1,-.017),blade(-1,-.017),0xb37a3d,0x8d622e)
     for(const j of sides)strip(blade(j,-.017),blade(j,0),0x855831,0xd39955)
   }
 }
 return done()
}
function oar(T){
 const {tube,strip,done}=craft(T)
 tube(0xc69050,[-.665,0,0],[1.025,0,0],.022,6,.029)
 tube(0x694630,[-.678,0,0],[-.462,0,0],.024,6)
 tube(0x39423b,[-.115,0,0],[.137,0,0],.03,6)
 // Blade is vertical during the pull, feathered nearly flat on recovery.
 const blade=[[.927,.026],[1.079,.052],[1.433,.071],[1.472,.059]]
 for(const s of sides){
   const rail=(m,d)=>blade.map(([x,r])=>[x,m*r,s*d])
   strip(rail(-1,.006),rail(0,.017),0xae6f37,0xe7af65)
   strip(rail(0,.017),rail(1,.006),0xe7af65,0xc78340)
 }
 // Both grips and the palms move on the shaft, not a separate oscillator.
 tube(skin,[-.649,0,0],[-.55,0,0],.049,7,.045)
 tube(skin,[-.55,0,0],[-.539,0,0],.045,7,.021)
 tube(skin,[-.663,0,0],[-.649,0,0],.024,7,.049)
 return done()
}
function occupant(T,guest,near){
 const {form,tube,box,done}=craft(T)
 const n=near?9:6
 // Pivot at the pelvis. Trousers, shoe tips, cotton top, neck and face.
 if(near)for(const s of sides){
   tube(0x344456,[s*.091,0,0],[s*.141,-.021,-.384],.105,7,.074)
   tube(0x344456,[s*.141,-.021,-.384],[s*.138,-.273,-.456],.074,6,.046)
   box(0xdcdcd0,s*.14,-.27,-.501,.102,.074,.171)
 }
 form(wool,n,[[-.067,.118,.078,0,0,.47],[.058,.164,.119,0,0,.67],[.18,.159,.108],[.349,.196,.126],[.435,.183,.099],[.471,.078,.074,0,0,.82],[.471,0,0]])
 form(skin,n,[[.446,.06,.056,0,0,.61],[.517,.056,.054,-.006,0,.61],[.518,.057,.062,-.048],[.593,.084,.092,-.028],[.651,.088,.094,-.024],[.717,.062,.066,-.015]])
 form(hair,n,[[.536,.067,.041,.029],[.628,.094,.065,.008],[.682,.093,.108,-.016],[.729,.067,.081,-.016],[.749,0,0,-.016]])
 if(near){
   form(skin,5,[[.57,.022,.021,-.119],[.58,.019,.027,-.119],[.613,.012,.01,-.114]])
   for(const s of sides){
     tube(hair,[.08*s,.67,-.063],[.082*s,.588,-.044],.019,5,.011)
     tube(0x372d27,[.014*s,.624,-.114],[.069*s,.624,-.093],.012,5)
   }
 }
 if(guest){
   if(near)form(locks,8,[[.246,.061,.047,.118],[.379,.102,.064,.099],[.616,.085,.057,.046]])
   for(const s of sides){
     tube(wool,[s*.154,.395,0],[s*.195,.234,-.05],.067,6,.052)
     tube(skin,[s*.192,.271,-.038],[s*.199,.109,-.077],.045,6,.04)
     tube(skin,[s*.199,.109,-.077],[s*.082,.063,-.289],.042,6,.031)
     tube(skin,[s*.09,.063,-.267],[s*.012,.059,-.331],.041,6,.029)
   }
 }else{
   form(cap,n,[[.664,.099,.116,-.019],[.715,.086,.098,-.019],[.757,.036,.046,-.019],[.761,0,0,-.019]])
   form(cap,n,[[.661,.086,.087,-.115],[.671,.085,.087,-.115],[.671,0,0,-.115]])
 }
 return done()
}
function arm(T){
 const {form,done}=craft(T)
 // Shoulder to elbow or elbow to grip. Sleeve is switched by instance.
 form(skin,7,[[-.087,.023,.023],[.013,.048,.048],[.44,.054,.054],[.67,.045,.045],[.97,.037,.037],[1.05,.023,.023]])
 form(wool,7,[[-.168,.023,.023],[-.086,.057,.057],[.121,.077,.077],[.471,.071,.071],[.535,.066,.066],[.548,.043,.043]])
 return done()
}
// Flat transparent ripple strips and a distorted planar reprojection of
// the hull and heads. The city reflection camera is cached for static
// scenery. This one cheap moving layer needs no extra camera, no RTT.
function ripples(T){
 const v=[],rgb=[],index=[],C=new T.Color()
 function strip(p,c,a){
   C.setHex(c)
   for(let i=0;i<p.length;i++){
     const [x,y,z,u,h,w,k=a]=p[i],j=v.length/3
     v.push(x,y,z,u,h,w)
     rgb.push(C.r,C.g,C.b,k,C.r,C.g,C.b,k)
     if(i)index.push(j-2,j-1,j,j,j-1,j+1)
   }
 }
 for(let s of sides){
   const side=[[0,2.1],[.59,1.2],[.771,.1],[.686,-2]]
   strip(side.map(([x,z])=>[s*x,0,z,s*x,.38,z]),0x08271d,.41)
   strip(side.map(([x,z])=>[0,.045,z,s*x,.045,z]),0x101810,.23)
   strip(side.map(([x,z])=>[s*x,.357,z,s*x,.391,z]),0xadc1b8,.115)
   for(const [z,col] of [[.415,0x253125],[-1.41,0x494433]])strip([[0,.379,z,s*.21,.379,z,.46],[0,.774,z,s*.18,.78,z,.28],[0,.848,z,s*.085,.848,z,.26],[0,1.11,z,s*.063,1.11,z,0]],col)
   for(let j=0;j<3;j++){
     const g=[]
     for(let i=0;i<=15;i++){
       const t=i/15,r=.513+Math.sqrt(t)*.64+t*(1.82+j*.18)+.046*sin(i*1.6+j),z=1.48-8.6*t-j*.69
       g.push([s*r,-.001,z,s*(r+.061+.12*t),-.001,z,.23*(1-t)*min(1,t*13)*(j===0?1:.52)])
     }
     strip(g,j%2?0x25362f:0xe3eddb)
   }
   for(let n=0;n<2;n++){
     const g=[]
     for(let i=0;i<=18;i++){
       const a=tau*i/18,x=s*1.925,r=.43+.059*sin(3*a)+.029*cos(6*a+s)
       g.push([x+r*sin(a),-1-n,r*cos(a),x+(r+.091)*sin(a),-1-n,(r+.082)*cos(a),.136*(1+.94*sin(a*3+n))])
     }
     strip(g,0xe1eedb)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,4))
 g.setIndex(index);g.computeBoundingSphere()
 return g
}
const fabric=[0x385988,0xb74332,0xf2ead3,0x548d90,0x33404c,0xdeb862,0x6885a1,0xe3ddd2,0x61394d,0x2f3f59,0xe27c56]
const faces=[0x944e31,0xe2a578,0xb16d46,0xf0b488,0xcc8458,0xf4c4a2,0x613a2b,0xd7996d]
// The front thwart is at the rider's knees. A formed metal cap,
// coiled painter and folding cleat read clearly at the low eye height.
function passengerDeck(T){
 const {box,tube,strip,done}=craft(T)
 const rope=0xc4a37b,alloy=0xc5c7bd,gunwale=0x344946
 const corners=[[.809,.372,.704],[1.32,.42,.57],[1.71,.471,.375],[1.992,.521,.171],[2.135,.548,.001]]
 for(let side of sides){
   const curve=(s,y)=>corners.map(([z,h,x])=>[x*s*side,h+y,z])
   strip(curve(.944,.005),curve(.998,.005),0xb4c4b9,alloy)
   for(let i=1;i<corners.length;i++){
      const [z,h,x]=corners[i-1],[v,g,a]=corners[i]
      const p=(f,r,t)=>[side*(x+(a-x)*f)*r,h+(g-h)*f+t,z+(v-z)*f]
      tube(gunwale,p(0,.932,-.023),p(1,.932,-.023),.012,6)
      tube(0x748e80,p(0,.997,.005),p(1,.997,.005),.006,6)
      for(let j=0;j<3;j++){
         const m=(j+.5)/3
         tube(0x7a827c,p(m,.971,.003),p(m,.971,.009),.007,6,.004)
      }
   }
 }
 box(0x253836,0,.495,1.919,.156,.028,.108)
 for(let s of sides)tube(0x929b96,[s*.036,.494,1.914],[s*.036,.551,1.914],.013,8)
 tube(alloy,[-.098,.553,1.914],[.098,.553,1.914],.014,8)
 const line=[]
 for(let i=0;i<=76;i++){
   const t=i*.402,r=.036+.00103*i
   line.push([-.116+cos(t)*r,.489+.004*cos(t*2)+.017*(sin(t)*r/.11),1.779+.544*sin(t)*r])
 }
 line.push([-.074,.499,1.85],[-.018,.531,1.909],[.047,.528,1.896],[.074,.52,1.92],[.039,.518,1.951],[-.067,.543,1.921],[-.11,.52,1.862])
 for(let i=1;i<line.length;i++)tube(rope,line[i-1],line[i],.0058,5)
 for(let s of sides){
   const x=.541*s
   tube(0x1a3025,[x,.073,.35],[s*.421,.087,1.44],.034,6)
 }
 return done()
}
// The guest route uses an outer lane, leaving the inner basin and
// the middle pair of lanes under Bow Bridge for the rental fleet.
// Distances are in city metres. The cast-off curve merges tangentially
// with the circuit, so subsequent laps need no teleport to the pier.
const circuit=[
 [-867,-6339],[-875,-6332],[-886.12,-6318.82],[-890.06,-6305.77],[-894.47,-6288.42],
 [-906,-6273.5],[-921,-6260.1],[-936.5,-6257.38],[-946,-6259.18],[-958.5,-6270],
 [-967.4,-6286.46],[-978,-6300],[-995,-6314.5],[-1022,-6319.8],[-1047.28,-6320.47],
 [-1060.44,-6318.62],[-1066.58,-6311.42],[-1070.11,-6300.56],[-1081.31,-6281.2],[-1096.51,-6267.73],
 [-1112.16,-6260.44],[-1133.43,-6260.11],[-1153.71,-6262.41],[-1169.94,-6275.92],[-1176.61,-6289.12],
 [-1166.38,-6303.64],[-1147.5,-6303.67],[-1122.45,-6299.94],[-1103.82,-6302.87],[-1090.22,-6310.19],
 [-1081.82,-6319.46],[-1075.028,-6334.76],[-1063.07,-6341.74],[-1048.214,-6343.341],[-1027.67,-6347.57],
 [-1004,-6350.44],[-984.34,-6356.92],[-968.15,-6358.83],[-953.72,-6352.42],[-945.51,-6335.87],
 [-944.65,-6311.74],[-941.808,-6299.617],[-930.294,-6291.606],[-915.677,-6303.941],[-909.08,-6320.86],
 [-905.152,-6341.71],[-899.016,-6367.74],[-890.11,-6381.45],[-877.34,-6388.43],[-863.55,-6385.43],
 [-856.54,-6372.71],[-857.9,-6353.95]
]
const launch=[[-851.36226,-6345.53716],[-852.9036,-6344.05285],[-854.2346,-6342.8413],[-856.971,-6340.994],
 [-861.571,-6340.758],...circuit.slice(0,3)]
const rides=new WeakMap()
window.LoebRide=k=>{
 if(rides.has(k))return rides.get(k)
 const {T}=k,beat=tau/2.697,cruise=2.173
 const seated=1.163,deckY=18.887,startYaw=-1.20447
 const returnPose={x:-846.63889,y:deckY,z:-6343.72508,yaw:startYaw,pitch:-.258,label:'Loeb Boathouse'}
 const vessel={x:launch[0][0],y:16.935,z:launch[0][1],dx:-.701,dz:.713,v:0,speed:0,
   deploy:0,phase:.579,beat,stroke:0,rower:{shirt:new T.Color(0x285c51),face:new T.Color(0xb57148),cap:.571}}
 let active=false,entry,course,merge,lap0,last,age=0,elapsed=0,rate=1,head=-2.37
 const ramp=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
 const height=(x,z)=>k.height?k.height(x,z)-.135:16.935
 const origin={}
 function near(x,y,z){
   if(active||abs(x+848)>6||abs(z+6344)>6||abs(y-deckY)>.802)return null
   const u=(x+837)*cos(-.7762)-(z+6413)*sin(-.7762)
   const v=(z+6413)*cos(-.7762)+(x+837)*sin(-.7762)
   return u>=38.02&&u<=43.31&&v>=55.1&&v<=61.22?'Rowboat · The Lake':null
 }
 function bake(raw,closed){
   const spline=new T.CatmullRomCurve3(raw.map(([x,z])=>new T.Vector3(x,0,z)),closed)
   const points=spline.getPoints((raw.length-(closed?0:1))*32)
   const d=new Float64Array(points.length)
   for(let i=1;i<d.length;i++)d[i]=d[i-1]+points[i].distanceTo(points[i-1])
   return {points,d,length:d[d.length-1]}
 }
 function courseAt(s,out){
   const pier=s<merge
   const {points,d,length}=pier?entry:course
   const u=pier?max(0,s):(s-merge+lap0)%length
   let low=0,high=d.length-1
   while(low+1<high){
     const j=(low+high)>>1
     if(d[j]<u)low=j
     else high=j
   }
   const a=points[low],b=points[high],t=(u-d[low])/(d[high]-d[low])
   out.x=a.x+t*(b.x-a.x)
   out.z=a.z+t*(b.z-a.z)
   return u
 }
 const aft={},ahead={}
 function place(s,clock){
   const b=vessel
   const u=courseAt(s,b)
   courseAt(s-.864,aft)
   courseAt(s+.864,ahead)
   const dx=ahead.x-aft.x,dz=ahead.z-aft.z,inv=1/hypot(dx,dz)
   b.dx=dx*inv;b.dz=dz*inv
   b.y=height(b.x,b.z)
   b.deploy=ramp((s-5.841)/4.79)
   b.stroke=clock*beat+b.phase
   b.v=b.speed=cruise*ramp(s/4.672)
   const yaw=Math.atan2(b.dx,-b.dz)
   head+=Math.atan2(sin(yaw-head),cos(yaw-head))
   b.heading=head
   b.distance=s
   b.station=s<merge?0:u
 }
 function board(){
   if(active)return false
   if(!entry){
     entry=bake(launch,false);course=bake(circuit,true)
     merge=entry.d[(launch.length-2)*32];lap0=course.d[32]
   }
   rate=1;age=elapsed=0;active=true;head=-2.37
   last=k.time?.value||0
   const e=k.eye
   const atPier=e&&hypot(e.x-returnPose.x,e.z-returnPose.z)<5&&abs(e.y-deckY)<1
   Object.assign(origin,atPier?{x:e.x,y:e.y,z:e.z,yaw:startYaw,pitch:-.258}:returnPose)
   place(0,0)
   return true
 }
 const ride={vessel,near,board,step,cancel,returnPose,
   get active(){return active},
   get length(){return course?.length||0},
   get entrance(){return merge||0},
   sample(s){
      if(!course)return null
      const q={}
      courseAt(s,q)
      return q
   }}
 function step(dt,multiplier=1){
   if(!active)return {...returnPose,exit:true}
   const t=k.time?.value
   const delta=Number.isFinite(dt)?max(0,dt):Number.isFinite(t)?max(0,t-last):0
   if(Number.isFinite(t))last=t
   age+=delta
   const scale=max(1,min(2.4,Number(multiplier)||1))
   rate+=(scale-rate)*(1-Math.exp(-delta*3.587))
   if(age>1.358)elapsed+=min(age-1.358,delta)*rate
   // Integrate the slow push away from the dock, then a small surge
   // on each stroke. Camera and hull share this exact distance.
   const dt0=min(elapsed,3.77),f=dt0/3.77
   const travel=cruise*(dt0*f*f*(1-.5*f)+max(0,elapsed-dt0))
   const s=travel+.073*(cos(vessel.phase)-cos(elapsed*beat+vessel.phase))*ramp(travel/3)
   place(s,elapsed)
   ride.present?.()
   const b=vessel,q=b.station
   const label=s<merge?'Loeb Boathouse':q<74?'The Lake':q<171?'Bethesda Terrace':
      q<229?'Cherry Hill':q<313?'Bow Bridge':q<478?'The Lake':
      q<581?'Bow Bridge':q<724?'The Ramble':q<838?'The Lake':'Loeb Boathouse'
   const h=ramp(age/1.735)
   const y=b.y+seated+.011*sin(b.stroke+.931)*b.deploy+.005*sin(age*2.734)
   const x=b.x+1.048*b.dx+.036*b.dz,z=b.z+1.048*b.dz-.036*b.dx
   const lift=.146*sin(PI*h),pitch=-.137+.0039*sin(b.stroke-.33)*b.deploy
   return {x:origin.x+(x-origin.x)*h,y:origin.y+(y-origin.y)*h+lift,z:origin.z+(z-origin.z)*h,
      yaw:origin.yaw+(head-origin.yaw)*h,pitch:origin.pitch+(pitch-origin.pitch)*h,label}
 }
 function cancel(){
   active=false
   if(entry)place(0,0)
   return returnPose
 }
 rides.set(k,ride)
 return ride
}

window.CityRowboats=k=>{
 const ride=window.LoebRide(k),pilot=ride.vessel
 const {T,eye,camera}=k,boats=[],stats={count:0,visible:0,close:0,calls:0,triangles:0}
 const lake=k.ponds?.bodies?.find(b=>b.name==='The Lake')
 const level=lake?.level??16.935
 let group,batches,paint,foam,clock={value:0}
 const frustum=new T.Frustum(),sphere=new T.Sphere(new T.Vector3(),3.6),proj=new T.Matrix4()
 const base=new T.Matrix4(),P=new T.Matrix4(),M=new T.Matrix4(),rot=new T.Euler(),quat=new T.Quaternion()
 const a=new T.Vector3(),d=new T.Vector3(),h=new T.Vector3(),e=new T.Vector3(),Y=new T.Vector3(0,1,0),S=new T.Vector3()
 function create(){
   group=new T.Group();group.name='The Lake · summer rentals';k.scene.add(group)
   let salt=174741
   const ran=()=>((salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296)
   for(let j=0;j<courses.length;j++){
     const path=new T.CatmullRomCurve3(courses[j].map(([x,z])=>new T.Vector3(x,0,z)),true)
     const points=path.getPoints(22*courses[j].length)
     const L=[0]
     for(let i=1;i<points.length;i++)L.push(L[i-1]+points[i].distanceTo(points[i-1]))
     const length=L.at(-1),count=[19,6,4,3][j],speed=[.89,.845,.79,.72][j]
     for(let i=0;i<count;i++){
       const person=()=>({shirt:new T.Color(fabric[ran()*fabric.length|0]),face:new T.Color(faces[ran()*faces.length|0]),cap:ran()})
       const offset=length*(i+.37+ran()*.39)/count-(j===0&&i===16?19:0)
       boats.push({points,L,length,speed,v:speed,x:0,z:0,dx:0,dz:0,y:level,offset,phase:ran()*tau,beat:tau/(2.81+ran()*1.27),rower:person(),guest:ran()>.23?person():null})
     }
   }
   boats.push(pilot)
   stats.count=boats.length
   paint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.64})
   paint.name='Lake · enamel, canvas and ash'
   paint.onBeforeCompile=shader=>{
     shader.vertexShader='attribute float tag; attribute vec4 shirt; attribute vec4 face;\n'+shader.vertexShader
       .replace('#include <color_vertex>',`#include <color_vertex>
        if(tag==1.)vColor.xyz*=shirt.xyz;
        if(tag==2.)vColor.xyz*=face.xyz;
        if(tag>=3.){
          vec3 hair=mix(vec3(.018,.009,.005),vec3(.181,.098,.052),shirt.w*shirt.w);
          vColor.xyz*=tag!=4.||shirt.w>.77?hair:shirt.w<.36?shirt.xyz:vec3(.78,.69,.50);
        }`)
       .replace('#include <begin_vertex>',`#include <begin_vertex>
        if(face.w < -.9 && tag==1.)transformed=vec3(0.);
        else if(face.w > -.9)transformed.z+=face.w*clamp(position.y,0.,.518);
        if(tag==5.)transformed.y+=max(0.,.619-position.y)*smoothstep(.44,.82,shirt.w);
        if(tag==4.&&shirt.w>.77&&position.y<.674)transformed.z*=.57;`)
   }
   k.inMotion?.(paint)
   foam=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
   foam.name='Lake · ripples and reflected skiffs'
   foam.forceSinglePass=true
   foam.onBeforeCompile=shader=>{
     shader.uniforms.tide=clock
     shader.vertexShader='uniform float tide; attribute vec2 cadence; varying vec2 surface; varying float weight;\n'+shader.vertexShader
       .replace('#include <begin_vertex>',`#include <begin_vertex>
        weight=1.;
        if(position.y<-.5){
          // A swirl is deposited as each blade lifts clear. Drift aft
          // in hull coordinates to keep the old vortex on the water.
          float age=fract(cadence.x+.634)-1.-position.y;
          weight=smoothstep(0.,.12,age)*(1.-smoothstep(.29,2.,age));
          vec2 knot=vec2(sign(position.x)*1.925,0.);
          transformed.xz=knot+(position.xz-knot)*(.26+.91*age);
          transformed.z-=.61+age*cadence.y;
        }
        vec3 boat=(instanceMatrix*vec4(transformed,1.)).xyz;
        vec3 ctr=instanceMatrix[3].xyz;
        float alt=max(.02,cameraPosition.y-ctr.y);
        float distanceXZ=length(ctr.xz-cameraPosition.xz);
        vec2 delta=cameraPosition.xz-boat.xz;
        float height=max(0.,position.y);
        float jitter=.91+.17*sin(tide*3.+height*61.+boat.x*3.);
        if(position.y>.35)weight*=min(.72,distanceXZ/(alt*6.));
        vec2 wave=delta*min(4.6/max(.01,distanceXZ),height/(alt+height)*jitter);
        transformed.xz+=vec2(dot(wave,instanceMatrix[0].xz),dot(wave,instanceMatrix[2].xz));
        transformed.y=.021;
        surface=boat.xz+wave;`)
     shader.fragmentShader='uniform float tide; varying vec2 surface; varying float weight;\n'+shader.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
        float waves=sin(surface.y*17.+surface.x*7.+sin(surface.x*4.7-tide)*2.+2.7*tide);
        float dim=sin(surface.x*24.-2.6*tide+surface.y*2.8);
        diffuseColor.a*=weight*clamp(.69+.33*waves+.23*dim,.09,1.);`)
   }
   batches=[]
   function batch(name,g,capacity=1,m=paint){
     const count=capacity*boats.length
     const b=new T.InstancedMesh(g,m,count)
     if(m===paint)for(let key of ['shirt','face'])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage))
     b.name='The Lake / '+name;b.frustumCulled=false;b.visible=false;b.matrixAutoUpdate=false
     b.receiveShadow=m===paint
     b.instanceMatrix.setUsage(T.DynamicDrawUsage)
     group.add(b);batches.push(b)
     return b
   }
   for(let close of [false,true]){
     const suffix=close?' · close':''
     group[close?'near':'far']={
       boat:batch('Skiff'+suffix,hull(T,close)),
       rower:batch('Rower'+suffix,occupant(T,false,close)),
       guest:batch('Rider'+suffix,occupant(T,true,close))
     }
   }
   group.board=batch('Launch trim',passengerDeck(T))
   group.oar=batch('Ash oars',oar(T),2)
   group.arm=batch('Stroke',arm(T),4)
   group.wake=batch('Wake',ripples(T),1,foam)
   group.wake.geometry.setAttribute('cadence',new T.InstancedBufferAttribute(new Float32Array(boats.length*2),2).setUsage(T.DynamicDrawUsage))
 }
 function put(m,mat,p,lean=0){
   const i=m.count++
   m.setMatrixAt(i,mat)
   if(p){
     const {shirt,face}=m.geometry.attributes
     shirt.setXYZW(i,p.shirt.r,p.shirt.g,p.shirt.b,p.cap)
     face.setXYZW(i,p.face.r,p.face.g,p.face.b,lean)
   }
 }
 function limb(A,B,p,lower){
   d.subVectors(B,A)
   S.set(1,d.length(),1);quat.setFromUnitVectors(Y,d.normalize())
   P.compose(A,quat,S)
   put(group.arm,M.multiplyMatrices(base,P),p,lower?-1:0)
 }
 function draw(b,time,t,close,range){
   const layer=close?group.near:group.far,ro=b.rower
   base.makeRotationY(Math.atan2(b.dx,b.dz)).setPosition(b.x,b.y,b.z)
   // The CityPonds mesh follows the same DEM breaklines, even inside
   // this pool. Match its small local slopes at the height transition.
   if(k.height&&b.y>level+.001&&b.y<level+.229){
     base.elements[1]=(k.height(b.x+b.dz,b.z-b.dx)-k.height(b.x-b.dz,b.z+b.dx))*.5
     base.elements[9]=(k.height(b.x+b.dx,b.z+b.dz)-k.height(b.x-b.dx,b.z-b.dz))*.5
   }
   if(range<182){
     group.wake.geometry.attributes.cadence.setXY(group.wake.count,t/tau%1,tau*b.v/b.beat)
     put(group.wake,base)
   }
   P.makeRotationFromEuler(rot.set(.009*sin(t+.43),0,.012*sin(time*1.83+b.phase)))
   base.multiply(P)
   base.elements[13]+=.009*sin(time*2.9+b.phase)+.006*sin(t)
   put(layer.boat,base)
   if(b===pilot&&close)put(group.board,base)
   // A short pull and longer feathered return. Both hands trace the
   // inboard end of each oar. Two-link IK closes each arm to its grip.
   const phase=t/tau%1,pull=phase<.405
   const f=pull?phase/.405:1-(phase-.405)/.595
   const reach=.5-.5*cos(f*PI),dip=sin(PI*f),deploy=b.deploy??1
   const lean=.08+deploy*(-.42+.62*reach)
   // Keep both blades feathered along the hull until the stern has
   // cleared the last bollards.
   const sweep=-1.535+deploy*(2.098-1.087*reach)
   const pitch=-.032+deploy*(-.216+(pull?-.158:.184)*min(1,1.8*dip))
   const roll=1.383*(1-deploy)+(pull?0:1.31*dip)*deploy
   P.makeTranslation(0,.342,.367)
   put(layer.rower,M.multiplyMatrices(base,P),ro,lean)
   if(b.guest){
     P.makeRotationY(PI+.147*sin(.68*time+b.phase)).setPosition(.026,.342,-1.417)
     put(layer.guest,M.multiplyMatrices(base,P),b.guest,.024+.037*sin(.94*time+b.phase))
   }
   for(let s of sides){
     P.makeRotationFromEuler(rot.set(s*roll,s<0?PI+sweep:-sweep,pitch,'YZX')).setPosition(s*.738,.414,0)
     put(group.oar,M.multiplyMatrices(base,P),ro)
     h.set(-.6,0,0).applyMatrix4(P)
     a.set(s*.161,.755,.367+.413*lean)
     d.subVectors(h,a)
     const span=d.length()
     d.normalize()
     e.set(s*.51,-1,.44)
     e.addScaledVector(d,-e.dot(d)).normalize().multiplyScalar(Math.sqrt(max(.0001,.316**2-span*span*.25)))
     e.addScaledVector(d,span*.5).add(a)
     limb(a,e,ro,false);limb(e,h,ro,true)
   }
 }
 function update(time){
   if(!eye||eye.x< -1620||eye.x> -503||eye.z< -6910||eye.z> -5880||eye.y>335){
     if(group&&group.visible){group.visible=false;stats.calls=stats.visible=stats.close=stats.triangles=0}
     return
   }
   if(!group)create()
   clock.value=time
   stats.calls=stats.visible=stats.close=stats.triangles=0
   frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   for(let m of batches)m.count=0
   for(let b of boats){
     if(b===pilot)continue
     const {v,L,length,points,phase}=b,t=time*b.beat+phase
     // Bounded, independent drift and per-stroke surge preserve headway
     // without synchronising the fleet or letting faster crews pile up.
     const w=.143*time+phase
     const u=(b.offset+v*time+1.79*sin(w)-.095*cos(t))%length
     b.speed=v+.256*cos(w)+.095*b.beat*sin(t)
     let l=0,r=L.length-1
     while(l+1<r){let j=(l+r)>>1;if(L[j]<u)l=j;else r=j}
     const f=(u-L[l])/(L[r]-L[l]),A=points[l],B=points[r]
     b.x=A.x+f*(B.x-A.x);b.z=A.z+f*(B.z-A.z)
     const prev=points[(l+L.length-2)%(L.length-1)],next=points[(r+1)%(L.length-1)]
     const dx=(B.x-prev.x)*(1-f)+(next.x-A.x)*f,dz=(B.z-prev.z)*(1-f)+(next.z-A.z)*f
     const inv=1/hypot(dx,dz)
     b.dx=dx*inv;b.dz=dz*inv
     b.y=k.height?k.height(b.x,b.z)-.135:level
     sphere.center.set(b.x,b.y+.45,b.z)
     const range=sphere.center.distanceTo(eye)
     if(range>(k.eco?196:306)||!frustum.intersectsSphere(sphere))continue
     const close=range<(k.eco?36:69)
     stats.visible++;if(close)stats.close++
     draw(b,time,t,close,range)
   }
   sphere.center.set(pilot.x,pilot.y+.45,pilot.z)
   const range=sphere.center.distanceTo(eye)
   ride.present=null
   if(ride.active||range<(k.eco?138:202)&&frustum.intersectsSphere(sphere)){
     const close=ride.active||range<(k.eco?36:69)
     stats.visible++
     if(close)stats.close++
     if(ride.active){
       // Navigation advances after the fleet. Keep the launch in the
       // final slot of each occupied batch for an exact camera match.
       for(let m of batches)m.userData.reserved=m.count
       ride.present=matchCamera
     }
     draw(pilot,time,pilot.stroke,close,ride.active?0:range)
   }
   group.visible=!!stats.visible
   for(let m of batches){
     m.visible=!!m.count
     if(!m.count)continue
     m.instanceMatrix.needsUpdate=true
     if(m===group.wake)m.geometry.attributes.cadence.needsUpdate=true
     if(m.geometry.attributes.shirt&&m.count&&m!==group.near.boat&&m!==group.far.boat){
       m.geometry.attributes.shirt.needsUpdate=m.geometry.attributes.face.needsUpdate=true
     }
     stats.calls++;stats.triangles+=m.geometry.index.count*m.count/3
   }
 }
 function matchCamera(){
   if(!group||!ride.active)return
   for(let m of batches)m.count=m.userData.reserved
   draw(pilot,clock.value,pilot.stroke,true,0)
 }
 function dispose(){
   ride.present=null
   ride.cancel()
   if(!group)return
   group.removeFromParent()
   for(let b of batches){b.geometry.dispose();b.dispose()}
   paint.dispose();foam.dispose()
   group=null;batches=null;boats.length=0
 }
 return {stats,boats,update,dispose,ride}
}
// The fixed rental fleet uses the same loft and rivet profile as the live craft.
window.CityRowboats.mooredHull=(T,near)=>hull(T,near,true)
})()

;
// city/seating.js
;;(()=>{
'use strict'
// Stationary extras share the street actor renderer, textures, shadows and
// hard cap. A seat belongs to its streamed furnishing or landmark, never to
// a separate crowd grid. Coordinates and angles are metres / radians.
;(()=>{
const {cos,sin,PI,min,max,round,abs,imul}=Math
const H=PI*.5
function seed(x,z){
 let n=imul(round(x*100),19349663)^imul(round(z*100),73856093)
 n=imul(n^(n>>>16),0x7feb352d)
 n=imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
// Local coordinates mirror the placement rules in the corresponding
// landmark. Feet and seats are referenced separately to the paving datum.
function parkSeats(name,bench){
 if(name==='union'){
   for(const [x,z,yaw] of window.Landmarks?.union?.benches||[])bench(x,z,yaw,.032,.4895)
   for(const deg of [230,270,310]){
     const a=deg*PI/180
     bench(-.3+8.44*cos(a),64.6+8.44*sin(a),-a-H,.032,.492,.349,77)
   }
 }
 if(name==='washington'){
   for(let i of [5,9,13,17,21,26,30,34,38,42,46,50,56,60,64,68,72,87,91,95]){
     const a=i*PI/54
     bench(.7+32.18*cos(a),56.1+32.18*sin(a),-H-a,.019,.4925)
   }
   for(let s of [-1,1])for(let z of [7.4,13.6,19.8])bench(.5+s*13.46,z,-s*H,.012,.4925)
 }
 if(name==='lincoln')for(let s of [-1,1])for(let x of [-50.55,-36.8,34.7]){
   bench(x-.86,23.65*s,s>0?PI:0,1.57,2.002)
   bench(x+.86,23.65*s,s>0?PI:0,1.57,2.002)
 }
 if(name==='duffy')for(let [x,z] of [[-5,14],[5.9,17.5],[1.3,-17.7],[10.5,65.2],[18.38,92.4]]){
   for(let i=-2;i<=2;i++){
     const d=1.96*i,s=i%2?-1:1
     bench(x-14.66423806+cos(.239)*.526*s+sin(.239)*d,z+18.08058137-sin(.239)*.526*s+cos(.239)*d,.239+s*H,.033,.5145)
   }
 }
}
// Pairs talking at the edge of a fountain, reading posters or shopping.
// Each mark is the midpoint and the direction of the shared sight line.
const pauses={
 union:[
   [-34.9,-100.34,PI,.032,1],[-18.89,-100.43,PI,.032,1],[-7.05,-100.46,PI,.032,1],
   [13.15,-100.61,PI,.032,1],[20.93,-100.47,PI,.032,1],[31,-91.48,0,.032,1],
   [-57.91,-86.99,-H,.032,1],[-57.86,-65.26,-H,.032,1],[-57.93,-40.92,-H,.032,1],
   [-57.98,-17.82,-H,.032,1],[-57.85,13.92,-H,.032,1],[-57.87,30.79,-H,.032,1],
   [-11.22,79.95,-.26,.032],[8.58,92.55,2.17,.032]
 ],
 washington:[[-12.21,50.18,1.18,.019],[6.72,42.99,-.36,.019],[16.64,60.44,-1.92,.019],
   [-6.7,68.64,2.25,.019],[-4.74,15.32,2.51,.012],[8.37,19.9,-1.85,.012]],
 rockefellerPlaza:[[49.52,-2.11,-1.86,.302],[49.75,-9.51,-1.39,.302],[44.07,-6.88,-1.58,.302]],
 lincoln:[[8.27,-2.39,-1.23,1.58],[-3.02,7.55,2.56,1.58],[-30.22,-7.14,-H,1.57,1],
   [28.68,14.1,H,1.57,1],[-8.49,-19.35,PI,1.58]],

}
// Sight lines follow each landmark's actual frame. For Madison Square the
// park and its two pedestrian plazas use the Flatiron survey coordinates.
const streetScenes={
 villageWest15({watch,talk}){
   watch(-5.827,-2.374,-5.217,-2.335,'browse',.076)
   talk(-2.921,-6.683,4.142,2)
   watch(-8.754,1.989,-8.157,2.634,'view',-.231)
   watch(-7.095,7.997,-6.174,6.963,'pair',-.142)
   talk(-.662,13.637,-.51,2)
 },
 villageWest19({watch,talk,door}){
   // The first visitor reads the framed bill beside the stair. Leave
   // room for the staff doors, then bend back toward the shop window.
   door([
     [28.131,25.09,-.967,-.209,5,'folded'],
     [28.478,23.974,.529,-.164,1,'phone'],
     [27.685,22.278,2.147,.268,3],
     [28.238,21.435,-.427,-.15,8],
     [27.431,19.792,.753,.139,0,'pockets']
   ],2)
   watch(28.65,29.431,27.156,29.847,'browse',.066)
   talk(29.289,33.417,1.414,2)
   talk(32.733,31.716,-1.594,2)
   watch(32.171,22.657,27.598,26.183,'pair',-.142)
 },
 mulberry({watch,talk,line}){
   watch(-6.61,-23.531,-7.534,-23.766,'pair',.047)
   talk(-6.441,-8.759,1.512,2)
   line(-6.198,2.162,-6.149,7.138,4,.817)
   watch(-6.361,14.695,-7.539,14.771,'view',.093)
   talk(-6.527,30.054,1.511,2)
   watch(-6.532,42.597,-7.638,42.784,'browse',.037)
   talk(6.714,-29.641,-1.535,2)
   watch(6.655,-21.815,7.688,-22.11,'pair',-.027)
   watch(6.458,-7.154,7.562,-7.041,'browse',.062)
   talk(6.332,1.919,-1.498,2)
   watch(6.392,7.105,7.642,7.031,'view',-.184)
   talk(5.746,16.238,-1.605,2)
   watch(6.294,36.714,-7.354,30.563,'pair',-.089)
 },
 memorial({watch}){
   // Leave the full path outside each parapet free. People reading the
   // inscriptions stand singly or in quiet pairs facing the bronze panels.
   for(const [x,z,turn,stops] of [
     [-67.75,-36.6,0,[[24.72,2],[17.81,1],[8.18,2],[-10.35,1],[-22.48,1]]],
     [-67.75,-36.6,1,[[-24.77,1],[-18.16,2],[-2.07,1],[8.13,1],[19.68,2]]],
     [-67.75,-36.6,2,[[-25.37,1],[-18.63,2],[-8.72,1],[-2.25,2],[4.17,1],[12.143,1],[19.83,1],[22.5,2]]],
     [-67.75,-36.6,3,[[-22.36,1],[-14.66,2],[-6.67,2],[3.28,1],[8.532,1],[17.37,2],[23.404,1]]],
     [-1.48,65.01,0,[[23.41,1],[13.53,2],[1.19,1],[-9.66,2],[-17.72,1],[-22.662,1]]],
     [-1.48,65.01,1,[[-21.79,2],[-12.44,1],[4.57,1],[21.61,2]]],
     [-1.48,65.01,2,[[18.68,1],[11.71,1],[-4.12,2],[-21.96,1]]],
     [-1.48,65.01,3,[[-22.07,2],[-11.341,1],[-5.83,1],[2.65,2],[10.26,1],[16.38,1],[24.152,2]]]
   ]){
     const a=turn*PI*.5,c=cos(a),s=sin(a)
     for(const [offset,n] of stops){
       const u=x-offset*s,v=z+offset*c,d=29.981+.081*sin(offset)
       watch(u+c*d,v+s*d,u+c*27.48,v+s*27.48,n===2?'quiet':'view',.315+.073*cos(offset))
     }
   }
 },
 rockefellerPlaza({talk,watch,tour}){
   // Opposite the skaters, leave a clear sight line at the stair head.
   watch(48.602,-12.818,30.601,-8.616,'pair',.102)
   watch(48.489,-7.931,21.581,-5.791,'view',.081)
   watch(48.364,-4.53,33.952,-6.636,'photo',.121)
   watch(48.553,.248,30.597,-6.093,'pair',.138)
   talk(14.816,1.021,-1.559,2)
   watch(14.939,-4.828,31.942,-6.785,'pair',.149)
   watch(14.924,-9.149,33.499,-4.476,'view',.164)
   talk(14.71,-13.631,-1.694,3)
   tour(5.423,-10.223,1.412,4)
   watch(5.972,-2.473,-8.607,-5.636,'photo',-.348)
   talk(5.721,6.361,.653,2)
   // Groups face the fountain basins, outside the seated visitors.
   watch(58.912,-9.348,57.561,-6.528,'pair',.145)
   talk(65.61,-9.346,.184,2)
   watch(74.349,-9.389,76.272,-5.612,'view',.194)
   watch(85.639,-9.31,85.631,-6.32,'pair',.138)
   talk(99.695,-9.465,-.159,2)
   watch(105.027,-9.413,102.894,-5.861,'photo',.119)
   talk(56.881,-1.702,-3.176,2)
   watch(67.934,-1.702,66.916,-5.575,'pair',.176)
   talk(79.785,-1.762,3.06,2)
   watch(89.622,-1.762,92.07,-5.511,'view',.143)
   talk(97.147,-1.719,3.214,2)
 },
 macdougal({talk,watch,line}){
   // Club arrivals line the wall on the high side of Minetta Lane. Keep
   // the recessed stairs and the pavement tables north of them clear.
   line(-6.178,-15.42,-6.274,-7.96,5,.872)
   talk(-6.744,-9.458,1.604,2)
   watch(-6.86,-12.413,-7.574,-12.908,'browse',.073)
   talk(-6.427,-35.317,1.576,2)
   watch(-6.522,-41.95,-7.873,-42.235,'pair',.067)
   watch(6.814,-31.582,7.486,-31.45,'browse',.041)
   line(6.868,-27.807,6.919,-31.917,3,.855)
   talk(7.031,-7.784,-1.573,2)
   watch(-6.627,-114.522,-7.982,-114.137,'pair',.016)
   talk(-6.491,-108.261,1.513,2)
   watch(-6.502,-101.292,-7.94,-101.576,'browse',.083)
   talk(-6.539,-87.836,1.589,2)
   watch(-6.486,-77.114,-7.84,-77.388,'pair',.075)
   talk(8.091,-114.673,-1.526,2)
   watch(8.011,-104.493,8.99,-104.726,'browse',.079)
   line(8.021,-91.779,8.133,-97.213,3,.864)
   talk(8.007,-75.47,-1.536,2)
 },
 stmarks({talk,watch,line}){
   // Short queues bend toward the restaurants on the north sidewalk.
   // The opposite kerb has trees, so small groups stay in the gaps.
   talk(13.763,-5.603,3.101,2)
   watch(16.932,-7.898,17.27,-8.703,'browse',.078)
   line(21.572,-7.967,28.02,-7.86,4,.893)
   talk(26.545,-7.982,.047,2)
   watch(31.732,-7.985,31.671,-9.218,'pair',.063)
   talk(35.516,-5.527,3.205,2)
   talk(46.337,-7.962,-.105,2)
   watch(51.559,-5.62,43.654,-8.17,'view',-.147)
   line(56.347,-5.595,53.54,-5.78,3,.876)
   watch(62.693,-7.892,62.912,-8.931,'browse',.077)
   talk(16.199,5.795,.078,2)
   talk(24.785,5.517,.046,2)
   watch(36.392,5.577,36.174,8.84,'pair',-.068)
   talk(45.774,5.772,.016,2)
   watch(55.268,5.68,57.83,7.986,'view',-.115)
   talk(-2.716,-5.491,3.062,2)
   watch(-15.946,-7.899,-15.539,-8.936,'pair',.068)
   line(-21.121,-5.637,-28.847,-5.859,4,.904)
   watch(-35.971,-7.903,-35.581,-9.308,'browse',.093)
   talk(-45.734,-7.875,-.029,2)
   line(-54.44,-5.474,-52.011,-5.794,3,.885)
   watch(-59.817,-7.978,-60.216,-9.211,'pair',.076)
   talk(-71.315,-5.464,3.126,2)
   talk(-15.665,5.785,.027,2)
   talk(-45.683,5.607,.009,2)
 },
 christopher({talk,watch,line}){
   // Groups meet along the diagonal storefront. Leave the threshold
   // open and put the visitor looking up at the sign across the street.
   line(-3.787,-7.75,-.56,-10.826,4,.889)
   talk(-1.319,-10.316,.737,2)
   watch(.744,-12.537,-.627,-13.827,'pair',.074)
   talk(-8.862,-3.279,.818,2)
   watch(-11.374,-.972,-12.531,-2.048,'browse',.091)
   talk(-14.389,2.133,.809,2)
   watch(8.943,-3.503,-4.578,-8.454,'photo',-.216)
   watch(5.864,-.578,-4.578,-8.454,'pair',-.183)
 },
 apollo({talk,watch,line}){
   // The marquee, ticket windows and neighbouring Victoria entrances
   // face south. Keep the centre approach and street tree wells clear.
   line(-1.256,32.815,5.063,32.838,6,.918)
   talk(5.474,32.843,.068,2)
   watch(10.339,32.857,10.419,30.267,'pair',.081)
   talk(-10.674,32.873,-.064,2)
   line(-15.977,32.828,-10.064,32.712,4,.922)
   watch(-6.926,36.523,.071,30.48,'view',-.434)
   talk(-13.717,36.39,3.136,3)
   watch(7.471,36.386,.118,30.42,'photo',-.512)
   talk(14.492,36.314,3.16,2)
   watch(-18.473,55.592,1.176,30.528,'photo',-.271)
   talk(-22.242,55.983,.117,2)
 },
 radioCityMusicHall({talk,watch,line}){
   line(-54.423,22.782,-54.251,25.241,6,.875)
   watch(-54.208,14.666,-52.891,14.342,'pair',.082)
   talk(-54.105,8.722,-1.598,2)
   talk(-57.656,10.021,1.602,2)
   watch(-57.716,18.11,-53.579,24.301,'view',-.292)
   talk(-57.758,24.474,1.494,2)
   watch(-57.737,28.543,-52.544,26.501,'photo',-.411)
   watch(-50.401,33.72,-50.482,32.043,'pair',.065)
   line(-43.732,33.689,-37.557,33.448,4,.924,.76)
   talk(-36.682,33.688,.012,2)
   watch(-30.993,33.715,-30.889,31.727,'view',-.11)
   talk(-26.931,33.431,.065,2)
 },
 theatres({talk,watch,line}){
   // Shubert Alley. Shop windows and posters on the two walls; leave the
   // middle of the passage and the three circular bollards unobstructed.
   talk(56.929,-9.483,1.549,3)
   watch(56.792,-5.037,55.31,-4.818,'pair',-.082)
   watch(63.827,-6.34,65.81,-6.018,'browse',.046)
   talk(63.759,-1.797,-1.438,2)
   watch(56.833,1.426,55.16,1.753,'view',-.047)
   line(56.636,9.435,56.21,14.78,4,.862)
   watch(64.12,9.687,65.875,9.435,'pair',-.061)
   watch(56.882,14.195,55.16,13.791,'browse',.093)
   talk(63.645,18.332,-1.52,3)
   talk(56.787,20.291,1.613,2)
   watch(63.726,22.466,66.12,22.419,'view',-.08)
   watch(56.721,26.275,55.138,26.619,'pair',-.09)
   watch(56.79,30.588,63.219,18.651,'photo',-.22)
   watch(64.038,30.012,65.914,30.729,'browse',.103)
   talk(63.988,34.776,-1.615,3)
   line(56.638,36.449,56.09,40.697,3,.981)
   talk(56.85,40.731,1.611,2)
   watch(64.26,40.711,65.94,39.997,'pair',-.097)
 },
 plaza({talk,watch,line}){
   // Glass-store visitors gather on the upper landing, with space to
   // walk between both groups and through each leaf of the front door.
   watch(43.372,-19.24,48.471,-15.45,'photo',-.377)
   talk(45.988,-19.724,-.606,3)
   watch(45.075,-17.41,48.477,-15.45,'pair',-.426)
   watch(43.335,-13.151,49.102,-15.38,'view',-.378)
   line(47.146,-12.218,48.446,-16.737,3,.88)
   talk(44.05,-10.711,.812,2)
   talk(58.449,-25.439,1.822,2)
   watch(58.67,-5.613,55.49,-15.45,'pair',-.173)
   talk(44.703,-30.441,1.206,2)
   // Guests are set on the hotel steps, off the service lane.
   watch(-45.215,-20.802,-23.61,-18.306,'pair',-.058)
   watch(-44.84,-16.539,-26.542,-15.71,'luggage',.021)
   watch(-44.79,-11.51,-29.79,-11.143,'pair',-.022)
   talk(-45.379,-5.244,1.647,2)
   talk(-45.447,-28.124,1.477,3)
   watch(38.964,-29.663,47.81,-14.68,'photo',-.23)
   talk(38.844,-24.957,-1.372,2)
   watch(38.965,-13.486,45.617,-9.688,'pair',-.157)
   watch(39.013,-8.521,44.267,-13.761,'view',-.193)
   talk(38.843,-1.776,-1.65,2)
   watch(38.658,5.148,44.75,6.562,'pair',.046)
 },
 pulitzer({watch,talk}){
   watch(-21.996,-22.411,-36.7,-9.621,'view',-.257)
   talk(-22.021,-14.118,1.634,2)
   watch(-22.108,-11.441,-37.212,-7.927,'photo',-.315)
   watch(-22.017,-4.112,-38.152,-7.504,'pair',-.16)
   talk(-21.98,3.175,1.47,2)
   // On the avenue edge, pause in the gaps between the uprights.
   // The east-west approach at the south end stays open.
   talk(19.652,-25.326,-1.423,2)
   watch(22.298,-18.614,39.693,-6.382,'pair',-.203)
   watch(19.594,-12.578,-.504,-5.132,'photo',-.239)
   talk(22.243,-6.588,-1.768,2)
   watch(19.649,-3.423,.072,-4.708,'pair',-.143)
   talk(19.658,6.171,1.56,2)
   watch(22.269,8.389,40.47,11.934,'view',-.106)
   talk(19.341,13.683,.097,3)
   watch(21.974,16.054,-4.113,7.367,'photo',-.083)
 },
 cityHall({talk,watch,tour}){
   tour(-7.659,28.194,.144,4)
   watch(4.229,29.357,.678,13.639,'pair',-.342)
   watch(-12.744,33.922,.141,8.444,'photo',-.312)
   talk(9.718,32.859,-1.981,3)
   watch(-.476,42.2,.382,9.778,'view',-.284)
   talk(-16.256,42.409,1.748,2)
   watch(14.272,28.574,8.1,14.86,'view',-.342)
 },
 civicPark({talk,watch}){
   talk(-5.782,-5.351,.971,2)
   watch(5.674,5.516,.14,.29,'pair',-.094)
   watch(-11.432,-.132,-.11,.29,'photo',-.098)
   talk(10.799,-4.034,-1.177,2)
 },
 seaport({talk,watch}){
   // The river rail on the long western boardwalk faces the bridges.
   watch(-35.784,27.931,-61.469,22.842,'pair',-.066)
   watch(-35.637,15.664,-48.364,-9.924,'photo',-.094)
   watch(-35.294,9.743,-47.394,12.239,'view',.084)
   talk(-35.243,34.225,1.394,3)
   watch(-35.677,48.358,-69.571,62.412,'pair',.042)
   talk(-29.061,28.261,-1.683,2)
   watch(-29.021,38.429,-27.34,38.32,'browse',.084)
   talk(-29.145,19.943,-1.544,3)
   talk(-35.359,-13.462,1.561,2)
   watch(-35.167,-24.701,-58.235,-17.638,'pair',.065)
 },
 central({talk,watch,line}){
   // Ticket windows face the main floor from its south wall. The two
   // shuttered openings on each bank and the central passage stay clear.
   for(const side of [-1,1]){
     for(const [window,n] of (side<0?[[1,2],[4,4],[6,2],[9,3],[10,1]]:
         [[1,3],[3,2],[5,3],[6,2],[7,2],[9,4]])){
       const x=side*(17.05+1.925*(window-5))
       line(x,5.781,x,6.723,n,.907)
     }
     // Leave room to step back from the ticket line and read the line,
     // destination and track number on the elevated boards.
     const d=side<0?-.21:.28
     watch(side*14.433,1.524+d,side*16.732,6.89,'schedule',-.372)
     watch(side*17.417,-.394+d,side*17.139,6.89,'pair',-.278)
     watch(side*20.973,2.843+d,side*23.021,6.89,'schedule',-.423)
     watch(side*21.422,.786+d,side*23.756,6.89,'pair',-.331)
     watch(side*24.359,-1.459+d,side*23.756,6.89,'schedule',-.306)
     talk(side*26.324,.41+d,side>0?-1.72:1.069,side<0?3:2)
   }
   // Ask for directions, regroup under the clock, wait for an arrival.
   line(-2.995,-9.864,.021,-10.386,2,.886)
   line(2.862,-10.006,-.027,-10.238,3,.912)
   watch(1.051,-7.367,.012,-10,'pair',-.236)
   watch(-1.175,-7.317,-.68,-9.981,'meet',-.153)
   watch(.732,-12.926,-.23,-10,'pair',-.209)
   watch(-1.335,-12.623,0,-10,'meet',-.038)
   talk(5.965,-11.306,-1.815,3)
   talk(-8.084,-9.752,1.584,2)
   watch(-11.673,-9.162,-1.071,-9.97,'schedule',-.208)
   talk(-14.597,-8.157,1.011,3)
   watch(-16.572,-13.653,-4.116,-22.299,'view',-.168)
   watch(12.391,-9.578,.145,-10.512,'schedule',-.149)
   talk(14.71,-7.739,-1.21,2)
   talk(23.847,-8.13,-1.223,3)
   watch(23.072,-13.55,.27,-10.351,'pair',-.101)
   // Gate approaches. Keep the active 29 / 30 portals free.
   watch(-16.721,-20.297,-16.58,-26.662,'pair',-.198)
   watch(-18.493,-19.977,-16.35,-26.512,'schedule',-.21)
   talk(-11.483,-19.481,.572,3)
   talk(-1.111,-19.881,.991,2)
   watch(1.141,-18.173,1.853,-26.789,'meet',-.27)
   watch(7.78,-19.419,7.65,-26.115,'pair',-.189)
   talk(16.366,-20.157,.281,2)
   watch(18.862,-20.173,20.19,-26.551,'meet',-.112)
   watch(-19.271,-25.24,-18.783,-26.772,'view',-.085)
   watch(15.043,-25.366,15.788,-26.812,'pair',-.095)
   talk(25.562,-19.824,-1.245,3)
 },
 astor({talk,watch,line}){
   // On the west side of the bow tie the windows, theatre entrance
   // and gift shop run almost due north. The two curb cuts and the
   // sitting bench at 8.41 m are reserved for through traffic.
   talk(49.116,-25.72,1.382,3)
   watch(49.148,-22.49,46.791,-22.864,'browse',.096)
   watch(53.114,-20.23,76.4,-36.3,'photo',-.39)
   watch(48.982,-17.09,46.79,-17.56,'pair',.079)
   talk(52.948,-14.93,-1.426,2)
   watch(48.962,-10.93,46.79,-10.65,'browse',.149)
   talk(49.149,-7.758,1.572,3)
   watch(52.818,-6.961,73.03,17.26,'pair',-.217)
   watch(48.859,-4.144,46.72,-3.789,'view',-.138)
   line(49.23,-.886,48.23,-6.42,4,.936)
   watch(52.867,1.281,78.021,32.412,'photo',-.378)
   talk(49.112,5.349,1.691,2)
   watch(48.816,8.959,46.476,9.238,'browse',.133)
   watch(49.247,11.966,46.728,11.791,'pair',.139)
   talk(53.203,12.732,-1.267,2)
   watch(48.86,14.245,46.79,14.332,'browse',.079)
   talk(49.036,17.801,1.321,3)
   watch(53.498,16.484,75.11,52.42,'photo',-.339)
   watch(54.916,21.683,75.11,52.42,'pair',-.206)
   watch(48.932,22.721,46.784,22.124,'pair',.151)
   talk(55.65,25.59,-1.286,3)
   talk(49.214,26.751,1.436,2)
   watch(55.612,29.932,74.61,61.273,'photo',-.265)
   watch(49.042,29.14,46.91,29.729,'view',-.228)
   watch(55.175,31.138,72.26,49.2,'view',-.154)
   // The opposite edge of the pedestrian island. Visitors look up
   // across Seventh Avenue and step back for a full-height portrait.
   watch(72.276,-24.79,54.22,-8.26,'pair',-.286)
   talk(72.179,-17.89,1.568,3)
   watch(71.776,-10.52,47.201,12.754,'photo',-.326)
   talk(71.828,-5.53,.021,2)
   watch(72.119,2.12,52.44,38.31,'pair',-.314)
   talk(71.386,11.271,.487,3)
   watch(71.575,15.297,57.294,77.632,'photo',-.316)
   talk(71.938,20.732,1.69,2)
   watch(72.141,26.98,57.741,65.48,'pair',-.226)
   talk(77.312,31.5,2.492,3)
   watch(82.631,32.321,77.184,5.37,'photo',-.31)
   watch(84.428,30.34,76.482,4.721,'view',-.23)
 },
 paramount({talk,watch,line}){
   // The restaurant line bends along the windows. Keep a wide break
   // under the proscenium for people going to the show and hotel.
   talk(34.563,-28.8,1.34,3)
   watch(40.856,-25.779,42.61,-78.08,'photo',-.289)
   line(33.871,-24.31,32.96,-31.2,5,.964)
   watch(34.164,-17.81,31.15,-17.03,'pair',-.096)
   talk(40.987,-15.413,-1.378,2)
   talk(34.541,-12.55,1.734,3)
   watch(33.651,-7.211,31.2,-7.77,'browse',.031)
   watch(40.849,-5.138,49.21,64.32,'pair',-.184)
   talk(34.911,1.392,1.881,2)
   watch(33.612,6.244,31.44,5.43,'view',-.15)
   watch(40.983,10.294,66.92,-21.9,'photo',-.239)
   talk(33.673,10.279,1.475,3)
   watch(33.903,18.999,30.17,18.99,'pair',-.156)
   talk(40.688,20.956,-1.283,2)
   watch(33.874,24.757,30.12,24.37,'browse',.119)
   talk(34.032,27.49,1.45,3)
 },
 edition({talk,watch}){
   // Taxi pick-ups at the E 24th and Madison Avenue entrances.
   watch(-6.53,-14.074,-6.74,-23.17,'luggage',.046)
   watch(-10.986,-13.932,-15.836,-21.27,'phone',.195)
   watch(5.26,-14.102,7.781,-21.33,'view',-.091)
   talk(-16.143,2.023,-1.671,2)
   watch(-16.109,6.618,-25.471,6.487,'luggage',.036)
 },
 madisonSquare({talk,watch,line,handler}){
   // Along Madison, face the clocktower and the two park gateways.
   watch(119.63,-244.31,153.08,-241.32,'pair',-.134)
   talk(119.58,-226.88,1.555,2)
   watch(102.87,-214.063,48.65,-238.4,'view',-.173)
   talk(112.43,-210.11,.42,3)
   watch(119.59,-194.68,92.14,-211.26,'phone',.211)
   watch(116.427,-164.37,150.02,-107.68,'photo',-.352)
   talk(115.262,-147.741,1.672,2)
   watch(107.775,-130.02,149.72,-106.03,'pair',-.292)
   talk(114.35,-120.25,1.368,3)
   watch(116.341,-106.51,147.9,-108.57,'photo',-.376)
   watch(116.317,-86.61,73.29,-97.5,'pair',.046)
   talk(108.91,-65.735,1.587,3)
   watch(116.412,-65.14,103.26,-71.42,'view',-.429)
   // Worth Square faces and the long seating bay on the south side.
   talk(-61.15,-199.05,-1.17,3)
   watch(-56.38,-195.64,-48.3,-188.4,'photo',-.347)
   watch(-56.89,-190.42,-48.3,-188.4,'pair',-.229)
   watch(-46.92,-181.31,-48.3,-188.4,'view',-.25)
   talk(-55.18,-181.21,1.491,2)
   watch(-44.37,-195.38,-48.3,-188.4,'view',-.316)
   talk(-37.07,-185.27,1.26,3)
   watch(-37.18,-190.27,-48.3,-188.4,'photo',-.277)
   watch(-42.66,-170.51,-42.55,-169.62,'phone',.186)
   talk(-47.21,-165.18,.422,2)
   watch(-37.4,-172.12,-18.29,-76.48,'pair',-.11)
   watch(-37.19,-166.49,-10.71,-51.52,'photo',-.245)
   // Meet-up by Jemmy’s Run. Leave both sides of the airlocks free.
   watch(-12.928,-199.781,-7.2,-184.2,'pair',.05)
   talk(-11.026,-190.34,-1.182,2)
   handler(-10.203,-182.787,1.048,1,4)
   watch(-8.81,-174.83,2.01,-173.21,'pair',.097)
   talk(-9.756,-168.71,.764,2)
   watch(-7.417,-163.531,-9.8,-72.1,'photo',-.217)
   talk(-4.66,-160.95,1.661,2)
   talk(-3.637,-152.19,.198,2)
   watch(.197,-182.745,1.57,-180.46,'view',.25)
   watch(7.343,-162.295,7.528,-166.47,'view',.236)
   watch(7.674,-151.527,6.48,-154.38,'photo',.229)
   handler(12.565,-183.61,-.815,-1,1)
   talk(13.762,-179.74,1.041,2)
   watch(17.13,-172.07,7.53,-166.47,'view',.116)
   // Both ends of the Fifth Avenue crossing at West 24th. The two
   // rows leave a corridor around the signal mast and curb ramps.
   watch(-15.797,-158.28,-8.75,-84.27,'pair',-.229)
   talk(-11.049,-151.23,1.479,3)
   watch(-16.116,-148.13,-13.38,-77.62,'photo',-.292)
   talk(-10.734,-144.932,-1.258,2)
   watch(-15.68,-144.89,-13.17,-57.9,'pair',-.307)
   watch(-9.119,-140.262,-30.38,-113.28,'view',-.171)
   talk(-13.868,-138.177,1.453,2)
   watch(-12.513,-136.463,-18.01,-105.89,'photo',-.215)
   talk(-6.566,-136.615,.584,3)
   watch(-8.183,-130.261,-8.71,-47.35,'pair',-.238)
   talk(-5.679,-126.742,-1.115,2)
   watch(-34.734,-145.27,-13.32,-61.6,'photo',-.288)
   talk(-36.508,-143.522,1.019,3)
   watch(-35.012,-140.703,-20.03,-72.312,'pair',-.274)
   talk(-36.624,-135.58,-.466,2)
   watch(-36.882,-123.753,-5.824,-33.12,'view',-.236)
   // Broadway island at 24th. Face the iron prow and the information
   // booth, leaving both through paths and the narrow north tip open.
   watch(-20.24,-119.91,-4.191,-32.12,'photo',-.31)
   talk(-20.247,-116.88,1.771,3)
   watch(-13.77,-120.56,-6.72,-49.43,'pair',-.263)
   watch(-16.1,-117.6,-4.1,-31.3,'photo',-.29)
   talk(-15.645,-112.042,1.12,3)
   watch(-12.66,-106.94,-13.3,-104,'pair',.058)
   line(-14.83,-106.15,-14.33,-104.54,4,.953)
   line(-12.47,-101.31,-12.86,-102.92,3,.956)
   talk(-15.94,-100.3,.914,2)
   watch(-10.37,-98.61,-4.63,-30.57,'photo',-.29)
   watch(-5.22,-84.93,-5.45,-31.12,'pair',-.25)
   talk(-9.71,-68.06,2.034,2)
   // Fifth Avenue side of 200 Fifth. The two entrances and the clock
   // have different clearances. Place queues parallel to the windows.
   talk(-37.83,-119.14,1.93,2)
   talk(-34.124,-117.968,-1.092,2)
   watch(-34.05,-113.36,-9.97,-48.41,'pair',-.219)
   talk(-41.59,-116.25,.974,3)
   watch(-38.01,-111.41,-8.2,-32.33,'photo',-.24)
   watch(-42.73,-108.68,-44.16,-108.23,'browse',.19)
   talk(-41.02,-103.59,-1.21,2)
   line(-40.786,-97.32,-40.976,-99.26,3,.958)
   watch(-41.27,-92.38,-43.12,-92.01,'pair',.09)
   talk(-37.83,-83.13,1.34,2)
   watch(-41.47,-77.81,-43.14,-78.1,'browse',.103)
   talk(-38.05,-65.19,.944,3)
   // Window shopping on the inside of the wide paving on Fifth.
   watch(-42.119,-14.837,-43.184,-14.996,'pair',.127)
   watch(-42.14,16.51,-43.091,16.544,'browse',.103)
   // Visitors turn off the main path just before the Southern Fountain.
   watch(5.18,-117.5,58.6,-115.8,'pair',-.026)
   talk(14.68,-77.04,1.37,2)
   watch(21.94,-66.1,-4.85,-31.57,'photo',-.31)
   // Follow the face of the South Plaza kiosk from the counter.
   line(7.248,-19.364,9.2,-20.108,3,.872)
   talk(4.868,-27.876,2.398,2)
   watch(.463,-32.268,-4.2,-30.3,'photo',-.295)
 },
 mottCanal({talk,watch,line}){
   // Stand on the window side of the narrow streams. The display cases
   // and produce are set forward of the actual building and door line.
   watch(-5.62,-47.32,-7.41,-49.26,'browse',.12)
   watch(-5.767,-41.303,-7.41,-41.178,'pair',.146)
   watch(-5.86,-35.94,-7.46,-36.3,'browse',.171)
   talk(-5.84,-24.19,-1.42,2)
   watch(-5.73,-20.41,-7.5,-20.88,'browse',.224)
   line(-5.95,-5.41,-6.24,-3.15,3,.914,.76)
   watch(-5.85,5.19,-7.47,5.42,'pair',.115)
   talk(-5.91,18.67,1.373,2)
   watch(-5.92,31.99,-8,32.3,'browse',.186)
   watch(-6.02,46.82,-8.1,47.1,'pair',.107)
   watch(6.84,-40.91,7.72,-42.01,'browse',.109)
   watch(6.76,-35.37,7.8,-34.91,'pair',.212)
   watch(6.66,-28.93,7.7,-27.48,'browse',.177)
   talk(6.67,-23.82,1.683,2)
   watch(6.6,-17.91,7.51,-19.34,'pair',.14)
   watch(6.39,-11.22,7.66,-12.89,'browse',.215)
   watch(6.23,12.17,7.58,11.65,'browse',.089)
   talk(6.31,22.04,-1.671,2)
   watch(6.15,33.2,7.65,33.38,'pair',.122)
   watch(6.13,42.2,7.4,42.67,'browse',.139)
 },
 mottBayard({talk,watch,line}){
   watch(-6.47,-24.14,-7.44,-24.39,'pair',.19)
   watch(-6.08,-16.77,-7.17,-17.49,'browse',.169)
   talk(-5.65,-8.23,1.531,2)
   watch(-5.52,5.42,-6.48,5.63,'browse',.193)
   watch(-5.35,15.73,-6.49,15.02,'pair',.114)
   line(-5.32,24.21,-5.5,22.7,3,.928,.76)
 },
 washington({watch,talk}){
   // Small knots of listeners at the piano, and customers admiring the
   // prints on the opposite shoulder of the path.
   watch(4.827,19.41,8.75,16.42,'pair',.039)
   watch(6.425,21.306,8.75,16.42,'photo',.043)
   watch(7.857,21.617,8.75,16.42,'pair',.061)
   watch(10.19,18.94,8.75,16.42,'view',.021)
   watch(-6.883,18.276,-9.54,17.339,'pair',.139)
   watch(-7.55,19.812,-9.54,17.339,'browse',.164)
   // Keep the whole centre of the arch walk clear for moving visitors.
   talk(-5.544,7.71,-.873,3)
   watch(5.72,9.941,6.704,0,'pair',-.281)
   watch(-4.991,11.747,-6.704,0,'photo',-.259)
   talk(-6.235,24.21,2.261,3)
   watch(5.466,25.25,1.51,.5,'photo',-.329)
   talk(9.26,24.386,-1.806,2)
   watch(-10.5,26.928,-2.01,.31,'pair',-.293)
   watch(-5.9,39.818,.7,56.1,'photo',.066)
   talk(10.52,45.71,1.114,3)
   watch(14.88,55.23,.7,56.1,'pair',.035)
   talk(-15.27,60.17,2.719,2)
   watch(4.19,71.09,.7,56.1,'photo',.012)
 },
 mall({talk,watch}){
   // The free aisle between the portrait easel and the walkers. Further
   // along the benches, sight lines lead to the Literary Walk statues.
   watch(5.076,105.824,6.318,103.916,'view',.132)
   watch(5.534,106.719,6.318,103.916,'view',.188)
   watch(-5.009,106.352,-8.65,106.9,'pair',-.176)
   watch(5.081,109.242,9.36,108.6,'photo',-.192)
   watch(-5.08,173.101,-8.75,171.7,'photo',-.298)
   watch(5.058,170.818,9.34,171.7,'pair',-.177)
   talk(5.148,95.836,1.608,2)
   talk(-5.23,97.197,1.364,2)
   talk(5.078,19.78,-1.424,2)
   talk(-5.041,-13.17,1.641,2)
   talk(5.333,-79.4,-1.132,3)
   watch(6.266,-126.38,32.68,-130.64,'pair',-.051)
   talk(-5.036,-144.823,1.727,2)
   talk(-5.027,-180.056,1.299,2)
 },
 perry({talk,watch}){
   watch(69.754,5.057,69.316,10.99,'view',-.148)
   talk(80.96,5.054,3.161,2)
   watch(85.023,4.981,84.741,11.62,'view',-.245)
   watch(94.119,4.927,92.91,12.141,'pair',-.247)
   watch(100.135,4.991,101.16,9.98,'view',-.218)
   watch(8.033,-5.068,7.97,-7.38,'pair',.126)
   watch(18.663,-5.095,19.11,-7.2,'browse',.143)
   watch(-10.385,-5.12,-10.86,-7.42,'browse',.182)
   talk(5.988,7.23,-1.26,2)
   watch(-6.345,13.016,-8.36,12.956,'pair',.114)
 },
 sohoDistrict({talk,watch}){
   // Stand beside the windows, leaving the middle of the entry clear.
   // One conversation opens towards Broome, another towards the road.
   watch(6.86,-82.64,7.92,-82.74,'pair',.095)
   // Look up at opposite façades through gaps in the parked cars.
   watch(4.961,-86.611,-8.06,-101.81,'photo',-.318)
   talk(5.012,-95.412,1.555,2)
   watch(-4.998,-86.273,7.82,-90.116,'pair',-.251)
   watch(6.84,-89.97,7.93,-89.84,'browse',.198)
   talk(-6.838,-80.699,1.594,2)
   watch(-6.95,-94.32,-8.04,-94.096,'pair',.006)
   talk(6.771,-105.865,-1.633,2)
   watch(-6.738,-107.966,7.61,-114.3,'photo',-.331)
   watch(6.908,-119.871,8.15,-119.56,'browse',.152)
   talk(-6.837,-123.142,1.772,2)
   watch(6.787,-136.426,8.15,-136.29,'pair',.056)
   watch(6.849,-68.438,8.03,-68.973,'browse',.171)
   watch(6.799,-66.22,8.02,-66.138,'pair',.121)
   watch(-6.804,-55.34,-8.1,-55.784,'browse',.159)
   talk(6.842,-42.7,-1.628,2)
   watch(-6.782,-34.83,-8.29,-34.594,'pair',-.071)
   talk(-6.787,-12.038,1.645,2)
   watch(6.865,-16.713,8.15,-16.937,'browse',.125)
   // The same cast-iron and retail walks continue towards Prince
   // and Grand, plus the shop rows along Spring and Broadway.
   for(const [x,stops] of [
     [6.82,[-287,-256,-204,-177,43,82,111]],
     [-6.85,[-296,-276,-231,-183,32,67,103]],
     [68.16,[-283,-232,-181,-114,-53,34,89]],
     [81.87,[-261,-202,-135,-71,-17,69,110]],
     [-68.14,[-294,-209,-118,-74,-16,74]],
     [-81.91,[-249,-186,-95,-39,46,94]],
     [148.63,[-288,-234,-181,-134,-92,-48,-17,52,96]],
     [-138.66,[-284,-215,-107,-27,87]]
   ]){
     const side=x< -115||x> -80&&x< -60||x>0&&x<10||x>80&&x<100?1:-1
     for(const z of stops){
       const key=seed(x,z)
       if(key%5<2)talk(x,z,-side*(1.441+.294*(key&255)/255),2)
       else watch(x,z,x+side*1.33,z+.18,key%7<4?'pair':'browse',.112)
     }
   }
   for(const [z,side,xs] of [
     [-306.827,1,[-107,-43,27,56,98,132]],
     [-162.149,-1,[-99,-52,-24,25,106]],
     [-145.843,1,[-114,-35,37,54,127]],
     [.842,-1,[-120,-53,-25,44,116]],
     [19.167,1,[-101,-35,22,94]],
     [126.851,-1,[-99,-28,39,128]]
   ])for(const x of xs){
     if(seed(x,z)%3===1)talk(x,z,side>0?3.017:.092,2)
     else watch(x,z,x-.142,z+side*1.39,x%2?'browse':'pair',.134)
   }
 }
}
// Along each block, u is the signed offset from the avenue and d is
// the distance south. Reserve these points in the same cells as their
// paving. The lateral gaps leave room for the actual racks and shop bays.
const fifthDisplays=[
  [[-17.28,46.26,'pair'],[-17.52,60.1,'talk'],[-17.76,73.93,'pair'],[-12.78,88.3,'view'],
   [-17.76,97.68,'browse'],[9,45.13,'view'],[9.71,62.21,'talk'],[9.48,72.28,'browse'],
   [9.71,89.1,'talk'],[9.71,99.76,'photo']],
  [[-18.23,127.11,'talk'],[-17.52,141.73,'pair'],[-17.52,151.13,'talk'],[-17.76,167.66,'pair'],
   [-17.76,179.29,'talk'],[7.58,124.23,'photo'],[10.19,142.39,'browse'],[9.24,152.69,'view'],
   [9.71,165.55,'talk'],[9.71,180.05,'browse']],
  [[-16.57,204.77,'view'],[-17.52,220.91,'browse'],[-12.78,232.29,'talk'],[-17.52,243.76,'pair'],
   [-17.52,258.59,'talk'],[9.71,209.64,'pair'],[9.71,218.75,'talk'],[9.48,233.84,'photo'],
   [9.48,243.1,'browse'],[9,256.46,'view']],
  [[-18.23,283.42,'browse'],[-15.86,296.99,'talk'],[-12.78,311.72,'view'],[-16.33,322.32,'phone'],
   [-16.57,334.69,'talk'],[9.95,284.3,'pair'],[9.71,296.47,'talk'],[9.48,311.03,'pair'],
   [9.95,324.47,'talk'],[9.24,334.07,'photo']],
  [[-17.28,363.46,'view'],[-17.76,375.74,'talk'],[-17.76,389.17,'browse'],[-17.76,403.97,'talk'],
   [-12.78,413.31,'photo'],[11.14,364.53,'phone'],[9.71,377.92,'browse'],[9.71,387.72,'pair'],
   [9.48,404.5,'talk'],[9.71,415.47,'pair']],
  [[-18.23,442.72,'photo'],[-17.52,457.4,'browse'],[-12.78,466.67,'view'],[-17.28,482.98,'talk'],
   [-17.05,494.97,'browse'],[12.32,443.83,'browse'],[8.77,457.78,'photo'],[10.43,468.42,'browse'],
   [9.71,480.8,'talk'],[9.71,495.44,'pair']],
  [[-18.23,523.37,'browse'],[-17.99,536.22,'pair'],[-12.78,548.01,'view'],[-17.99,559.06,'browse'],
   [-12.78,573.91,'view'],[9.24,534,'phone'],[9.24,549.34,'talk'],[9.24,558.67,'photo'],
   [9.71,571.71,'browse']],
  [[-18.23,603.61,'pair'],[-17.52,612.3,'talk'],[-18.23,628.1,'pair'],[-18.23,637.97,'talk'],
   [-12.78,649.99,'photo'],[12.32,601.48,'browse'],[9.24,612.06,'view'],[9.24,626.26,'talk'],
   [10.43,640.18,'browse'],[10.43,649.65,'talk']],
  [[-17.99,691.4,'talk'],[-17.99,704.41,'pair'],[-18.23,719.63,'talk'],[-18.23,728.96,'pair'],
   [8.29,693.62,'photo'],[9.71,703.2,'browse'],[9,719.88,'view'],[9.48,731.18,'talk']],
  [[-12.78,773.04,'photo'],[-17.99,782.23,'browse'],[-17.99,798.28,'talk'],[-17.99,810.62,'pair'],
   [12.32,761.49,'browse'],[9.95,773.14,'pair'],[9.95,784.14,'talk'],[9.24,796.05,'photo'],
   [9.95,810.81,'browse']],
  [[-18.23,840.98,'talk'],[-17.99,851.51,'browse'],[-12.78,863.72,'talk'],[-12.78,874.37,'photo'],
   [-17.76,889.2,'browse'],[12.32,841.44,'browse'],[8.53,849.27,'pair'],[9,864.82,'talk'],
   [9.24,874.27,'pair'],[9.71,886.97,'talk']]
]
const broadwayDisplays=[
  [[-9.35,12.09,'pair'],[-8.64,27.88,'photo'],[-9.83,38.64,'browse'],[-6.51,52.36,'view'],
   [-9.83,64.54,'talk'],[10.54,14.05,'browse'],[11.49,27.42,'talk'],[6.51,39.86,'view'],
   [11.49,50.59,'browse']],
  [[-11.01,28.85,'pair'],[-10.06,38.64,'talk'],[-8.64,51.39,'view'],[-10.78,66.48,'browse'],
   [6.51,14.05,'view'],[7.46,27.42,'talk'],[8.88,40.83,'browse'],[8.41,50.59,'talk'],
   [7.93,65.13,'photo']],
  [[-6.918,12.09,'talk'],[-6.75,27.88,'pair'],[-6.75,38.64,'talk'],[-6.75,52.36,'pair'],
   [-7.22,66.48,'talk'],[7.46,14.05,'photo'],[11.01,27.42,'browse'],[7.7,40.83,'view'],
   [10.54,50.59,'talk'],[10.3,65.13,'browse']],
  [[-7.22,12.09,'photo'],[-7.22,28.85,'browse'],[-7.22,38.64,'talk'],[-9.83,52.36,'pair'],
   [-7.69,67.45,'talk'],[8.17,14.05,'pair'],[7.7,28.39,'talk'],[7.7,39.86,'photo'],
   [10.07,50.59,'browse'],[7.46,65.13,'view']],
  [[-8.64,26.91,'talk'],[-9.12,51.39,'browse'],[-7.46,66.48,'talk'],[7.93,14.05,'pair'],
   [7.7,27.42,'talk'],[7.7,40.83,'pair'],[7.7,50.59,'talk'],[7.46,65.13,'photo']]
]
window.CitySeating=function CitySeating(k,crew,paths){
 const {eye}=k,cache=new WeakMap(),near=[],standing=[],social=[],stats={seated:0,idle:0,tables:0,refreshes:0}
 const terrain=k.height||(()=>0),range=k.eco?51:73,cap=k.eco?15:32
 const meadowRange=k.eco?127:189,field=[]
 // A district's building footprint is not a crowd bound. Include its
 // long approaches in the site query and cull each visitor in take().
 const extensions={library:166,libraryWay:169,timesPlaza:199,duffy:107,
   memorial:143,madisonSquare:263,met:136,bethesda:88,mall:162}
 let next=-Infinity,cx=-Infinity,cz=-Infinity
 const parkLife=new Set(['mall','mallConcert','washington','wollmanDeck','strawberryFields','madisonSquare',
   'bethesda','union','littleisland','tompkinsSquare','bowBridge','riverside','duanePark','schurz'])
 // Seated companions arrive together. Head turns and speaking gestures
 // alternate using the same timebase as passing pairs on the path.
 function together(q,n,index=0,flow){
   q.ticket=n/4294967296
   if(flow)q.flow=flow
   if(q.talk)q.pairPhase=(n&255)*.0245+PI*(index&1)
 }
 function sightLines(members){
   for(const m of members){
     m.span=members.map(p=>Math.hypot(m.x-p.x,m.z-p.z))
     m.sight=members.map(p=>{
       const yaw=Math.atan2(p.x-m.x,p.z-m.z)-m.a
       return Math.atan2(sin(yaw),cos(yaw))
     })
   }
 }
 // Neighbours on a bench or a row of steps face out into the plaza.
 // Let them take turns looking at a companion, including the person
 // sitting on the other side of a group of three. No extra draw calls.
 function seatChat(list,size,salt){
   const row={size,salt,eyes:[],activity:'seats',phase:(salt&255)*.0245,tempo:.221+(salt>>>16)%138*.001}
   const members=list.slice(-size)
   sightLines(members)
   for(let j=0;j<size;j++){
     const q=members[j]
     q.member=j;q.seatChat=row
     q.nod??=.019
     q.gaze=q.sight.map(y=>max(-.29,min(.29,y-q.lookTo)))
   }
 }
 // Registration runs inside the table builder's own frame. Landmarks
 // are cached by LOD, so the near group's lifetime owns the seat list.
 function diningSeat(dx,dz,angle,top,paving,indoors=false){
   const m=k.frame?.().elements
   if(!m||k.parent===k.scene)return
   const n=seed(m[12],m[14])
   if(n%100>=(indoors?43:69))return
   const x=m[12]+m[0]*dx+m[8]*dz,z=m[14]+m[2]*dx+m[10]*dz
   const a=Math.atan2(m[8],m[10])+angle,paired=(n>>>8)%6!==0
   if(!paired&&(dx<0||dz>0&&sin(a)<0))return
   const seats=k.parent.userData.diners??=[]
   seats.push([x,z,a,m[13]+paving,top-paving,true,0,paired,indoors?'diner':null])
 }
 k.diningSeat=diningSeat
 function batch(){
   const list=[]
   function place(x,z,a,ground,seat=0,dining=false,lookTo=0,talk=false,role=null,readHeight,meadow=false){
     const n=seed(x,z)
     list.push({x,z,a,ground,seat,dining,lookTo,talk,n,o:null,role,readHeight,meadow})
   }
   function bench(x,z,a,floorY,top,pitch=.379,rate=57){
     const n=seed(x,z)
     if(n%100>=rate)return
     const pair=(n>>>8)%10<6,side=n&1?1:-1
     for(let j=0;j<=(pair?1:0);j++){
       const s=j?-side:side,dx=pitch*s
       const u=x+dx*cos(a),v=z-dx*sin(a)
       const h=floorY??terrain(u,v)
       place(u,v,a-(pair?.145:.061)*s,h,top-h,false,pair?-.46*s:0,pair)
       together(list.at(-1),n,j)
     }
     if(pair)seatChat(list,2,n)
   }
   return {list,place,bench}
 }
 // Indoor poses in furniture coordinates, owned by the same near group
 // as the fit-out. Positive local Z faces the street for most shops.
 function roomSites(site,place){
   const {name,b,Y}=site
   // Offset relative to a landmark or a surveyed facade edge. The lower
   // level club and the market each have a different floor datum.
   function room(x,z,yaw,h){
     const [X,Z]=site.toWorld(x,z),a=b.ry+yaw
     return interior(place,X,Z,a,Y+h)
   }
   function front(bin,i,j,n=1,k=0,h=.024){
     const ring=b.members?.[bin]
     if(!ring?.[i]||!ring[j])return null
     // Mott's tenant order is left-to-right from the street. Its
     // original survey ring runs in the opposite direction.
     const [X,Z]=ring[i],[u,v]=ring[j],f=1-(k+.5)/n
     const w=Math.hypot(X-u,Z-v)/n
     return {w,at:interior(place,X+(u-X)*f,Z+(v-Z)*f,Math.atan2(v-Z,X-u),Y+h)}
   }
   if(name==='katz'){
     const at=room(0,0,0,.032)
     // Leave the entrance, through aisle and gaps between chair backs
     // clear. Counter staff are in the 1.1 m service lane.
     at(-1.995,.405,.106,'register')
     for(const z of [4.48,7.47,10.96,14.34,20.92]){
       at(-3.316,z,H+.066,'deli')
       if(z!==10.96)at(-1.358,z+.13,-H-.16,'order')
     }
     for(const [row,col,bias,pair] of [[1,1,-1,1],[2,0,-1,1],[3,1,1,0],[4,0,1,1],
          [5,1,-1,1],[6,0,-1,1],[7,1,1,0],[8,0,1,1],[10,1,-1,1]]){
       // The original chairs are pulled out between 0.549 and 0.639 m.
       const x=col?4.064:1.406,z=1.49+row*2.608
       at(x+.299*bias,z-.604,.064*bias,'diner',.4985-.032)
       if(pair)at(x+.299*bias,z+.604,PI-.082*bias,'diner',.4985-.032)
     }
   }else if(name==='russ'){
     const at=room(-82.53,0,0,.028)
     at(-2.487,1.809,H+.18,'deli')
     at(-2.464,3.99,H-.11,'deli')
     at(2.503,3.269,-H+.12,'register')
     at(1.148,9.391,PI,'register')
     at(-.787,3.909,-H-.109,'order')
     at(1.081,7.445,.174,'order')
   }else if(name==='stmarks'){
     // Poetica tables register in the furniture builder. Reserve the
     // service bar separately and keep the main entrance approach open.
     const at=room(0,0,0,.046)
     at(86.635,18.182,-2.978,'register')
     at(86.035,15.945,.012,'order')
   }else if(name==='heights181'){
     const floor=site.p.walk(-51.57,29)
     if(!Number.isFinite(floor))return
     const at=room(-51.57,29,-H,floor+.002)
     at(3.878,-1.871,-H,'market')
     at(2.061,-1.807,H-.11,'order')
     at(-3.433,-2.73,-H+.16,'browse')
     at(-1.134,-4.588,H+.11,'browse')
     at(2.824,-7.492,PI-.19,'browse')
     at(-2.072,-7.371,-PI+.11,'browse')
     at(3.39,-5.976,H-.091,'browse')
   }else if(name==='macdougal'){
     // The live set faces the raised booths across a broken-marble aisle.
     // The frame and the upper stair landing share the surveyed MacDougal
     // anchor. The keyboard and vocal platforms are 438 mm above the floor.
     const at=room(-7.68,-8.66,H,-3.77)
     at(-1.105,-18.95,H-.083,'vocal')
     at(-2.144,-16.91,H+.083,'keys')
     for(let i of [0,2,4])at(1.372,-8.773-i*1.174,H+.083,'bar',.7985)
     at(2.812,-10.374,-H+.31,'clerk')
     for(let i=0;i<6;i++){
       const z=-15.738-2.053*i
       at(1.876,z+.608,PI+.373,'booth',.6)
       if(i===0||i>1)at(i===5?2.647:2.007,z-.608,-.26,'booth',.6)
       if(i===1||i===3)at(2.656,z+.608,PI+.411,'booth',.6)
     }
     for(let [i,z] of [-12.269,-14.327,-23.486,-25.874].entries()){
       const s=i>1?-1:1
       at(-1.883,z+s*.577,s===1?PI-.144:.121,'diner',.4735)
       at(-.81,z+s*.577,s===1?PI+.127:-.236,'booth',.4735)
       if(i!==0)at(-2.526,z-s*.577,s===1?.14:PI-.19,'diner',.4735)
     }
     // Reggio occupies a 6.538 m slice of the 121 MacDougal facade.
     const f=front(1008746,10,13,1,0,.121)
     if(f){
       const d=6.58-f.w*.5
       f.at(d-1.04,-1.363,-H,'diner',.4655)
       f.at(d-2.228,-1.363,H,'diner',.4655)
       f.at(d-2.228,-3.139,H+.19,'diner',.4655)
       f.at(d+2.708,-2.767,.13,'diner',.4655)
       f.at(d-.641,-3.72,PI-.15,'order')
     }
   }else if(name==='orchard'){
     // Museum shop circular reading table and both sets of display islands.
     const shop=front(1005471,3,5)
     if(shop){
       const {at}=shop
       for(let i of [0,2,4]){
         const a=i*PI/3
         at(-4.173+1.134*sin(a),-5.325+1.134*cos(a),a+PI,'reader',.5225-.024)
       }
       at(.48,-10.452,-.099,'desk')
       at(-.684,-8.313,2.991,'order')
       at(4.503,-2.769,H+.16,'browse')
       at(4.628,-7.251,H-.245,'browse')
       at(-4.585,-10.235,PI+.122,'browse')
       at(-4.491,-2.331,-H+.12,'browse')
     }
     const shop93=front(1005476,0,1)
     if(shop93){
       shop93.at(.353,-7.142,.234,'desk')
       shop93.at(1.871,-3.941,H+.22,'browse')
     }
     const hotel=front(1005287,4,6)
     if(hotel){
       hotel.at(.872,-7.096,-.127,'desk')
       hotel.at(.642,-5.252,PI-.071,'order')
       hotel.at(-2.465,-2.513,H+.085,'reader',.735)
     }
   }else if(name==='mottCanal'||name==='mottBayard'){
     // Mott's rear shop counters and tables use identical dimensions
     // across both blocks. Follow each BIN edge and tenancy subdivision.
     const entries=name==='mottCanal'?[
       [1002393,1,2,1,0,'tea'],[1002395,0,1,2,1,'tea'],
       [1002396,6,7,2,0,'cafe'],[1002397,2,4,1,0,'wong'],[1002399,8,9,1,0,'cafe'],
       [1002409,3,4,1,0,'cake'],[1002402,13,14,3,0,'cafe']
     ]:[
       [1001814,1,3,1,0,'tea'],[1079238,2,3,1,0,'green'],[1001817,4,5,1,0,'cake'],
       [1001789,14,15,2,0,'shop'],[1001789,15,0,2,0,'cafe'],
       [1001786,2,3,2,0,'book'],[1001786,2,3,2,1,'cake']
     ]
     for(const [id,i,j,n,l,kind] of entries){
       if(site.p?.mottInteriors?.has(id))continue
       const f=front(id,i,j,n,l,.02)
       if(!f||f.w<4.87)continue
       const {at}=f,w=f.w-1.42
       const diner=kind==='cafe'||kind==='wong'
       if(diner||kind==='cake')at(-.195*w,-5.345,.024,'register')
       else at(-.168*w,-5.225,.016,'clerk')
       if(diner||kind==='green'){
         // Chairs are 592 mm from each table centre.
         const u=.297*w
         if(u<1.349)continue
         for(let side of kind==='green'?[-1]:[-1,1]){
           let z=side<0?-1.427:-3.29
           at(side*(u+.592),z,-side*H+.027,'diner',.476)
           at(side*(u-.592),z,side*H-.071,'diner',.476)
           if(kind==='wong')at(side*(u+.592),-4.717-z,-side*H-.22,'diner',.476)
         }
       }else{
         at(-.237*w,-3.815,PI+.072,'order')
         at(w*.5-1.045,-1.947,H+.092,'browse')
         if(kind==='book'||kind==='tea')at(-w*.5+1.142,-1.512,-H-.16,'browse')
       }
     }
   }
 }
 function interior(place,x,z,a,y){
   const C=cos(a),S=sin(a)
   return (u,v,yaw,role,seat=0)=>{
     const talk=['diner','deli','register','market','desk','clerk','order','vocal'].includes(role)
     const look=role==='bar'?.37:role==='booth'?.317:0
     const lift=role==='vocal'||role==='keys'?.438:0
     place(x+C*u+S*v,z-S*u+C*v,a+yaw,y+lift,seat,!!seat&&role!=='reader',look,talk,role)
   }
 }
 function gallery(room){
   let cached=cache.get(room)
   if(cached)return cached
   const {b}=room,{list,place}=batch()
   const at=interior(place,b.x,b.z,b.ry??-b.side*H,.012)
   at(1.91,-3.303,.093,'desk')
   at(1.51,-10.023,H-.184,'reader',.4675)
   at(-b.w*.5+1.211,-9.405,-H+.237,'view')
   at(b.w*.5-1.394,-5.45,H-.102,'view')
   at(-1.251,-11.934,PI+.212,'view')
   cache.set(room,list)
   return list
 }
 // A party shares one attendance threshold and a conversation rhythm.
 // Its members have independent clothes, gaze, stance and hand motion.
 function visitors(site,list,place,build=streetScenes[site.name],profile){
   if(!build)return
   const world=site.p.park?.origin||site.toWorld
   const flow=profile|| (site.name==='central'?'station':
     ['astor','paramount','theatres','apollo','radioCityMusicHall'].includes(site.name)?'lights':
     ['macdougal','stmarks','christopher','villageWest19'].includes(site.name)?'bar':
     site.name==='mulberry'||site.name==='villageWest15'?'dining':
     ['washington','mall','civicPark','pulitzer','seaport','memorial'].includes(site.name)?'park':
     site.name==='madisonSquare'||site.name==='cityHall'?'street':'shop')
   const a=site.p.park?.angle??site.b.ry,members=[]
   function party(x,z,activity,size){
     const n=seed(x,z)
     members.length=0
     return {source:site.name,activity,size,phase:(n&255)*.0245,ticket:n/4294967296,
       cast:(n>>>10)%6,chosen:0,salt:n,tempo:.254+(n>>>16)%151*.001}
   }
   function personAt(group,i,x,z,dir,gaze,talk,role,nod){
     if(role==='schedule'||role==='meet'||role==='luggage')role=null
     const [X,Z]=world(x,z),[u,v]=site.toLocal(X,Z)
     const deck=site.name==='memorial'?.049:site.p.walk?.(u,v,1.655)
     const ground=Number.isFinite(deck)?site.Y+deck:terrain(X,Z)+(k.world.measure?.(X,Z)??0)
     place(X,Z,a+dir,ground,0,false,gaze,talk,role)
     const q=list.at(-1)
     q.party=group;q.flow=flow;q.ticket=group.ticket;q.member=i
     if(site.name==='madisonSquare'&&x> -14.17&&z< -159.5)q.flow='park'
     members.push(q)
     if(i+1===group.size&&members.some(m=>m.talk)){
       // Save the real sight lines once at placement. In a group of three,
       // a listener must turn to the person who just started speaking.
       if(group.activity==='conversation'){
         group.eyes=[]
         sightLines(members)
       }
       for(const m of members)m.gaze=members.map(p=>{
         if(p===m)return 0
         const angle=Math.atan2(p.x-m.x,p.z-m.z)-m.a-m.lookTo
         return max(-.45,min(.45,Math.atan2(sin(angle),cos(angle))))
       })
     }
     if(!role){
       // Neighbours in a line or conversation wear distinct silhouettes.
       // One in each pair holds the canopy, with a gap in longer queues.
       q.outfit=[8,2,3,4,0,5][(group.cast+((group.salt&256)&&flow!=='station'?5:1)*i)%6]
       q.cover=group.activity==='lookout'?i===1:group.activity==='queue'?i%2===0:i===0
     }
     q.rainLoss=role==='photo'?.81:role==='browse'||role==='view'?.52:group.activity==='conversation'?.29:.117
     if(flow==='station'){
       q.station=q.plaza=true;q.cover=false;q.rainLoss=0
       q.case=group.activity==='schedule'&&group.cast%2===0||group.activity==='queue'&&i===0&&group.cast===1
     }
     if(group.activity==='luggage'){q.case=true;q.cover=false}
     if(group.activity==='tour'){q.rainLoss=.61;q.cover=i%2===0}
     if(site.name==='memorial'){
       // From a corner the opposite rail can be more than 80 m away.
       // Route distant readers through the same inexpensive cached-pose
       // mesh as the large plaza crowds. Fade before the true far limit.
       q.poolRange=k.eco?73:96
       q.plaza=true
     }
     if(flow==='lights'||site.name==='madisonSquare'&&z< -62)q.plaza=true
     q.pairPhase=talk?group.phase+i*2*PI/group.size:undefined
     q.nod=nod
     if(role==='photo')q.shoot=nod
   }
   function talk(x,z,yaw,size){
     const friends=party(x,z,'conversation',size)
     for(let i=0;i<size;i++){
       const side=i===2?0:i===0?1:-1
       const d=side*(size===3?.607:.522),bias=i===2?.844:side*.061
       const dir=yaw+(i===2?PI+.049:-side*(size===3?.814:1.174)+.063)+.151*sin(friends.phase+2.31*i)
       personAt(friends,i,x+d*cos(yaw)+bias*sin(yaw),z-d*sin(yaw)+bias*cos(yaw),
         dir,-.245*side,true,null,.017)
     }
   }
   function watch(x,z,tx,tz,kind,nod){
     const pair=kind==='pair'||kind==='quiet',size=pair?2:1
     const group=party(x,z,pair?'lookout':kind,size),a=Math.atan2(tx-x,tz-z)
     for(let i=0;i<size;i++){
       const s=pair?(i?1:-1):0
       const u=x+s*(.432*cos(a)+.062*sin(a)),v=z+s*(.062*cos(a)-.432*sin(a))
       const turn=s*(.176+.127*cos(group.phase+2.37*i))
       personAt(group,i,u,v,Math.atan2(tx-u,tz-v)-turn,-s*.079,kind==='pair',pair?null:kind,nod)
       if(kind==='pair'){
         const q=list.at(-1),range=max(.69,Math.hypot(tx-u,tz-v))
         // Keep the actual sight line of each visitor. A shop display
         // close to the right shoulder needs more parallax than a tower.
         const across=sin(turn)*range+.199,forward=cos(turn)*range
         const below=Math.tan(nod)*range-.182
         q.landmark={yaw:turn,pitch:nod,point:0,
           x:across-.199,y:-below-.182,z:forward,
           azimuth:Math.atan2(across,forward),elevation:Math.atan2(below,Math.hypot(across,forward)),
           reach:.368+.123*ramp((range-.943)*.42)}
         // A briefcase already has the index folded over its handle.
         if(q.outfit!==4&&range>.806)group.guides=(group.guides||0)|(1<<i)
       }
       if(kind==='phone'){
         const q=list.at(-1)
         q.role=null;q.queuePose='phone';q.outfit=1;q.cover=false
       }
     }
   }
   function line(x,z,tx,tz,size,gap,width=1){
     const queue=party(x,z,'queue',size),a=Math.atan2(tx-x,tz-z)
     const fixed=flow==='station',sideSign=queue.salt&1?-1:1
     const friends=queue.friends=fixed||size<3||size===3&&queue.salt%6===0?-2:1+(queue.salt>>>8)%(size-2)
     for(let i=0;i<size;i++){
       const jitter=seed(x+i*13,z-i*11),pair=i===friends||i===friends+1
       const offset=fixed||!i||i+1===size?0:((jitter&255)-127)*.00067
       const side=fixed?sin(2.72*i+queue.phase)*.173:
         width*(pair?sideSign*(i===friends?-.145:.131):(((jitter>>>8)&255)-127)*.00129)
       const u=x-(i*gap+offset)*sin(a)+side*cos(a),v=z-(i*gap+offset)*cos(a)-side*sin(a)
       // A companion farther up the queue turns partway around to answer.
       const turn=pair?sideSign*(i===friends?1.694:-.426):((jitter>>>16)%99-49)*.008
       const gaze=pair?sideSign*(i===friends?.345:.021):-turn*.41
       personAt(queue,i,u,v,a+turn,gaze,pair,null,i===0?.09:.012)
       if(!fixed&&!pair){
         const q=list.at(-1)
         if(i===1&&size>=4&&(jitter&1)){
           q.outfit=1;q.queuePose='phone'
         }else if(q.outfit!==4){
           q.queuePose=(queue.cast+i)%2?'folded':'pockets'
         }
       }
     }
   }
   function door(guests,friends){
     const queue=party(guests[0][0],guests[0][1],'queue',guests.length)
     queue.friends=friends
     for(let i=0;i<guests.length;i++){
       const [x,z,dir,gaze,outfit,pose]=guests[i]
       personAt(queue,i,x,z,dir,gaze,i===friends||i===friends+1,null,pose==='phone'?.181:i?.016:-.084)
       const q=list.at(-1)
       q.outfit=outfit;q.queuePose=pose
     }
   }
   function handler(x,z,yaw,side,coat){
     const friend=party(x,z,'dog',1)
     personAt(friend,0,x,z,yaw,.243*side,false,null,.142)
     const q=list.at(-1)
     q.pet={side,coat};q.cover=false;q.rainLoss=.37
   }
   function tour(x,z,yaw,count){
     const group=party(x,z,'tour',count+1)
     personAt(group,0,x,z,yaw,.056,true,null,.073)
     for(let i=0;i<count;i++){
       const r=1.862+.249*sin(group.phase+2.19*i)
       const a=yaw+(i-(count-1)*.5)*.587
       personAt(group,i+1,x+sin(a)*r,z+cos(a)*r,a+PI+.103*cos(group.phase+i),.059,true,null,-.148)
     }
   }
   build({talk,watch,line,tour,door,handler})
 }
 function ramp(x){
   return x<=0?0:x>=1?1:x*x*(3-2*x)
 }
 // Variable phrase lengths, short pauses and responses. The shared clock is
 // sampled once per visible party. Seeking or streaming back restores the
 // same speaker, gesture and reactions without saving any transient state.
 function exchange(q,t){
   const g=q.party||q.seatChat,o=q.o,i=q.member
   if(!q.talk){
     if(o.ticketGlass){
       // Read the display, choose route and quantity, then confirm.
       // Retarget the fingertip only once the arm has fully withdrawn.
       const glass=o.ticketGlass,phase=(t*(.927+.271*g.tempo)+g.phase)%9.746
       const start=phase<2.091?.65:phase<4.092?2.476:4.776,d=phase-start
       const u=phase<2.091?-.181:phase<4.092?-.069:-.108
       const h=phase<2.091?1.316:phase<4.092?1.238:1.169
       glass.x=q.glass.x+q.glass.dx*u;glass.z=q.glass.z+q.glass.dz*u
       glass.y=q.ground+h
       glass.amount=ramp(d*2.184)*ramp((1.157-d)*2.078)
       o.glance=u*.683+.068*sin(3.54*t)*(1-glass.amount)
       o.nod=.323+(1.238-h)*.774+.038*cos(2.82*t)
     }else if(g.activity==='queue'&&!q.station&&q.queuePose!=='phone'){
       const look=ramp((cos(.638*t+o.delay)-.568)*2.33)
       o.glance=look*(q.n&8?-.344:.344)
       o.nod=q.nod-.127*look
     }
     return
   }
   if(g.clock!==t){
     g.clock=t
     const age=t*g.tempo+g.phase+.087*sin(.728*t+g.phase)
     const turn=Math.floor(age),f=age-turn
     let bits=imul(turn^g.salt,0x45d9f3b)
     bits=(imul(bits^(bits>>>16),0x45d9f3b)>>>0)
     if(g.activity==='tour'){
       const guest=1+bits%(g.size-1)
       g.speaker=turn%4===3?guest:0
       g.address=g.speaker?0:guest
     }else{
       const size=g.activity==='queue'?2:g.size,first=g.friends||0
       g.speaker=first+(size===2?turn&1:((turn+(turn%5===2?1:0))%size+size)%size)
       g.address=first+(g.speaker-first+1+bits%(size-1))%size
     }
     const quiet=bits%7===0||(g.activity==='lookout'||q.seatChat)&&bits%3===0
     if(g.eyes||g.activity==='lookout'){
       // A gesture begins before the first syllable and settles after the
       // phrase, without twitching through the individual mouth shapes.
       g.motion=quiet?0:ramp(f*4.13)*ramp((1-f)*3.54)
       g.accent=(bits>>>8)%4
       g.beat=f
       if(g.guides){
         // The speaker occasionally identifies a detail. Both sets of
         // eyes follow it, the second a fraction after the first.
         const show=!quiet&&(g.guides&(1<<g.speaker))&&(bits>>>12)%7<3
         g.indicate=show?ramp((f-.061)*3.29)*ramp((.963-f)*3.01):0
         g.follow=show?ramp((f-.141)*4.02)*ramp((.989-f)*5.21):0
       }
     }
     // Seated friends turn farther to see each other. Give those larger
     // head turns more of the phrase to settle and release.
     g.focus=quiet?0:q.seatChat?ramp(f*3.71)*ramp((1-f)*4.27):ramp(f*6.8)*ramp((1-f)*5.67)
     g.speech=quiet?0:ramp((f-.064)*5.21)*ramp((.927-(bits%14)*.009-f)*4.22)*
       (.743+.142*sin(4.891*t+g.phase)+.104*cos(3.687*t-g.phase))
     g.response=quiet?0:ramp((f-.481)*5.62)*ramp((.963-f)*6.471)*sin(9.12*t+g.phase)
   }
   const speaking=i===g.speaker,lookout=g.activity==='lookout'
   const reply=g.address===i?1:.23
   o.chatWeight=speaking?g.speech*(1-.46*(o.wet||0)):0
   o.glance=q.gaze[speaking?g.address:g.speaker]*g.focus
   o.nod=q.nod*(lookout?1-.817*g.focus:1)+(speaking?.019*o.chatWeight:.066*g.response*reply)
   if(o.social?.landmark){
     const aim=o.social.landmark
     const point=speaking?g.indicate||0:0
     aim.point=point*(1-.873*(o.wet||0))
     o.social.focus=max(1.-g.focus,speaking?min(1,point*1.316):g.follow||0)
     o.social.motion=speaking?.738*g.motion*(1.-point):0
     o.social.answer=speaking?0:g.response
   }else if(o.social||o.seatedLook){
     const attention=o.social||o.seatedLook
     // In a three-person group the reply may come from either side.
     // The shorter guest looks up while the taller one looks down.
     const other=speaking?g.address:g.speaker
     const dy=g.eyes[i]-(g.eyes[other]??g.eyes[i])
     const elevation=max(-.265,min(.265,Math.atan2(dy,q.span[other])))
     o.nod+=elevation*(.681+.213*g.focus)-.057
     // Preserve the target itself, not just the limited turn of the
     // shoulders. Two listeners can be more than 50 degrees apart.
     attention.focus=g.focus
     attention.pitch=elevation
     attention.yaw=q.sight[other]
     attention.motion=speaking?g.motion*(1-.19*(o.wet||0)):0
     attention.answer=!speaking?g.response*reply:0
   }
 }
 // SoHo's two-way paths are baked after the storefronts and the street
 // furniture. Reserve each accepted group in that bake only. These soft
 // obstacles affect walkers and crossing approaches, never the player.
 let soho=null
 function streetGuests(){
   if(soho)return soho.discs
   const {list,place}=batch(),identity=(x,z)=>[x,z],discs=[]
   const scene={name:'sohoDistrict',p:{walk:()=>0},b:{ry:0},
     Y:k.sohoGrade??terrain(0,0),toWorld:identity,toLocal:identity}
   visitors(scene,list,place)
   const fixed=k.blocks||[],rows=[]
   function clear(x,z,d){
     for(const [u,v,r] of fixed){
       if(!(r>0&&r<=9)||abs(x-u)>r+d||abs(z-v)>r+d)continue
       if((x-u)**2+(z-v)**2<(r+d)**2)return false
     }
     return true
   }
   for(let j=0;j<list.length;){
     const {x,z,party}=list[j],end=j+party.size
     const X=k.survey?.X||[-150,-75,0,75,160],Z=k.survey?.Z||[-315,-154,10,135]
     const cross=X.find(v=>abs(v-x)<(abs(v)>100?12:7.3))
     const street=cross===undefined?Z.find(v=>abs(v-z)<(v===10?10:9)):null
     const curb=cross!==undefined&&abs(x-cross)<5.37
     const dx=cross!==undefined?Math.sign(cross-x)*(curb?-1:1):0,dz=dx?0:Math.sign(street-z)
     // Two clear passing lanes beside each group. Shift along the
     // window where a lamp, bicycle or planter narrows either lane.
     if(dx||dz)shift:for(const shift of [0,.71,-.64,1.26,-1.314]){
       for(let i=j;i<end;i++){
         const q=list[i],u=q.x-shift*dz,v=q.z+shift*dx
         if(!clear(u,v,.424)||!clear(u+.84*dx,v+.84*dz,.428)||!clear(u+1.553*dx,v+1.553*dz,.405))continue shift
       }
       for(let i=j;i<end;i++){
         const q=list[i]
         q.x-=shift*dz;q.z+=shift*dx
         discs.push([q.x,q.z,.254])
         rows.push(q)
       }
       break
     }
     j=end
   }
   soho={rows,discs}
   stats.sohoGuests=rows.length
   return discs
 }
 crew.streetGuests=streetGuests
 function pierGuests(piers){
   const key=piers.root||piers,pier=piers.pier,flow=pier?'landing':'park'
   let rows=cache.get(key)
   if(rows)return rows
   const {list,place}=batch()
   for(const [name,site] of piers.sites)visitors(site,list,place,({watch,line})=>{
     for(const stop of piers.stations){
       if(stop.name!==name)continue
       const {x,z,y,lookX,lookZ,pose}=stop
       if(pose==='sit'){
         const heading=Math.atan2(lookX-x,lookZ-z)
         const friend=stop.pair&&piers.stations.find(p=>p!==stop&&p.name===name&&p.pair===stop.pair)
         const side=friend?Math.sign((friend.x-x)*cos(heading)-(friend.z-z)*sin(heading)):0
         place(x,z,heading,y,stop.seatHeight,false,side?.186*side:.082,!!side)
         const q=list.at(-1)
         q.aisle=name;q.flow=flow;q.ticket=q.n/4294967296;q.rainLoss=pier?0:.91
         if(side)together(q,seed(x+friend.x,z+friend.z),side>0?1:0,flow)
       }else if(pier&&pose==='stand'){
         // At the ticket bank the head of the queue faces the screen.
         const first=list.length
         line(x,z,lookX,lookZ,pier.calls.length>1?3:2,1.186,.664)
         const q=list[first],yaw=Math.atan2(lookX-x,lookZ-z)
         const dx=sin(yaw),dz=cos(yaw)
         q.x=x+.034*dx;q.z=z+.034*dz;q.a=yaw;q.lookTo=0
         q.glass={x:x+.574*dx,z:z+.574*dz,dx:dz,dz:-dx}
         q.queuePose=null;q.outfit=[3,5,0,8][q.n%4]
         if(list[first+1]?.outfit===q.outfit)q.outfit=[5,0,8,3][q.n%4]
       }else{
         const view=pier?pose:pose==='pair'?'pair':seed(x,z)&16?'photo':'view'
         watch(x,z,lookX,lookZ,view,.077)
       }
     }
     if(pier){
       // Keep the middle of the yellow gate open and form the queue on
       // the far side of each arrival point. Friends wait side by side.
       const busy=pier.key==='east34Landing',v=pier.center+(busy?2.534:-2.357)
       line(...pier.xz(pier.end-1.338,v),...pier.xz(pier.end+1,v+.107),
         busy?5:pier.calls.length===2?4:3,1.113,1.278)
       for(const q of list){
         q.aisle=name
         if(window.CityEastLandings.covered(q.x,q.z)!=null){
           q.cover=false;q.sheltered=true;q.rainLoss=0
         }
       }
     }
   },flow)
   cache.set(key,list)
   return list
 }
 function broadwayGuests(avenue){
   let rows=cache.get(avenue)
   if(rows)return rows
   const {list,place}=batch()
   const scene={name:'ladiesMile',Y:0,b:{ry:avenue.a},
     toWorld:(u,d)=>avenue.at(d,u),toLocal:(x,z)=>[x,z],
     p:{walk:(x,z)=>terrain(x,z)+(k.world.measure?.(x,z)??0)}}
   visitors(scene,list,place,({talk,watch,line})=>{
     // Window shoppers stay against the east frontage. Leave the strip
     // between it and the café clear as far as the corner at E 17th.
     watch(9.778,17.218,11.612,17.115,'pair',.124)
     watch(9.963,26.733,11.417,26.938,'browse',.146)
     line(9.866,39.923,9.973,36.392,3,.971)
     watch(9.941,53.981,11.964,53.728,'pair',-.117)
     talk(9.658,63.781,-1.336,2)
     talk(4.634,20.618,.482,2)
     talk(4.127,40.816,-.843,3)
     watch(4.538,53.572,-10.675,42.327,'photo',-.171)
     watch(-7.298,20.382,-10.876,21.184,'pair',-.083)
     watch(-7.054,35.272,-10.771,34.671,'view',-.176)
     watch(-6.882,46.772,9.933,41.171,'photo',-.098)
   },'shop')
   for(const seat of avenue.seats){
     const table=avenue.tables[seat.table]
     // A solo diner and four shared tables. Reserve the full group
     // with one ticket so companions come and go at the same hour.
     const solo=seat.table===1
     if(solo&&seat.id%2)continue
     const {x,z,ry,h}=seat
     place(x,z,ry,terrain(x,z)+.007,h,true,solo?-.093:.046,!solo)
     const q=list.at(-1)
     q.aisle=scene.name;q.rainLoss=table.canopy?.172:.82
     together(q,seed(table.x,table.z),seat.id,'dining')
   }
   for(const seat of avenue.benches||[]){
     const {x,z,ry,h,bench,id}=seat
     const pair=bench===0
     if(!pair&&id%2)continue
     const middle=avenue.rests[bench]
     place(x,z,ry,terrain(x,z)+.007,h,false,pair?(id%2?-.27:.27):.193,pair)
     const q=list.at(-1)
     q.aisle='broadwayE22';q.rainLoss=.863
     together(q,seed(middle.x,middle.z),id,'street')
   }
   const group={get visible(){return avenue.active()}}
   rows={list,group};cache.set(avenue,rows)
   return rows
 }
 // An eatery can provide the exact edge, height and place settings
 // with each world-space seat. Use the furniture's own table key to
 // find companions, including the person diagonally across a booth.
 function diningRoom(rows,list,place){
   const tables=new Map()
   for(const row of rows){
     place(...row)
     const q=list.at(-1),layout=row[11]
     if(!q.dining||!layout?.group)continue
     let table=tables.get(layout.group)
     if(!table)tables.set(layout.group,table=[])
     q.setting=layout
     q.talk=false
     table.push(q)
   }
   for(const diners of tables.values()){
     const n=diners[0].n,bar=diners[0].setting.style==='bar'
     const coats=diners[0].setting.style==='street'
     const clothes=coats?[0,1,4,5,8,3]:[5,4,1,0,8]
     const first=n>>>13
     for(let j=0;j<diners.length;j++){
       const q=diners[j]
       q.outfit=bar?([0,5,4,8][j]??0):clothes[(first+j)%clothes.length]
       q.manner=bar?[1,3,4,2][j]??1:((n>>>23)+3*j)%5
       q.nod=bar?.104:q.manner===2?.12:.009
       q.lookTo=bar?.061:q.manner===1?-.084:.048
     }
     // Stool neighbours can talk. Leave the empty spaces in the row
     // for customers reading, looking over their plate or taking a sip.
     if(bar){
       for(let j=1;j<diners.length;j++){
         const a=diners[j-1],b=diners[j]
         if((a.x-b.x)**2+(a.z-b.z)**2>1.48**2)continue
         a.talk=b.talk=true
         a.lookTo=.182;b.lookTo=-.182
         seatChat([a,b],2,a.n)
         j++
       }
     }else if(diners.length>1){
       for(const q of diners)q.talk=true
       seatChat(diners,diners.length,n)
     }
   }
 }
 function siteSeats(site){
   let out=cache.get(site.group)
   if(out)return out
   const {list,bench,place}=batch()
   roomSites(site,place)
   visitors(site,list,place)
   // Separate levels of an atrium can share the same plan. An explicit
   // floor is local to the site, otherwise sample the public surface.
   for(const [profile,build,floor] of site.group.userData.parties||[]){
     const from=list.length
     visitors(site,list,place,build,profile)
     if(Number.isFinite(floor))for(let i=from;i<list.length;i++)list[i].ground=site.Y+floor
   }
   // Site-specific pavement guests use the same visitor clearance checks
   // as the benches, including walkers in front of the terminal windows.
   if(site.p.exteriorGroups){
     // Use the building frame, even for parks with their own garden
     // coordinates. The specified deck level may be above the terrain.
     const frame={name:site.name,b:site.b,p:{},Y:site.Y,toWorld:site.toWorld,toLocal:site.toLocal}
     visitors(frame,list,place,({talk})=>{
       for(const {x,z,y,yaw,size,formal} of site.p.exteriorGroups){
         const start=list.length
         talk(x,z,yaw,size)
         for(let i=start;i<list.length;i++){
           list[i].ground=site.Y+y
           list[i].pavementGuest='conversation'
           if(formal)list[i].formal=formal
         }
       }
     },'park')
   }
   for(const vendor of site.p.exteriorVendors||[]){
     // The vendor stands inside a recessed cart. Its local +Z axis
     // points through the service opening toward the customer.
     const {x,z,y,yaw}=vendor
     place(...site.toWorld(x,z),site.b.ry+yaw,site.Y+y,0,false,.023,true,'register')
     const q=list.at(-1)
     q.kiosk=vendor.apron==='canvas'?0xe2d9c8:vendor.apron==='forest'?0x225443:
       site.name==='timesPlaza'?0x18455d:0x922f36
     q.counter=vendor
     q.outfit=vendor.clerk?4:site.name==='timesPlaza'||vendor.apron==='forest'||vendor.apron==='red'?8:0
   }
   let lastFanPose=-1
   for(const guest of site.p.exteriorGuests||[]){
     const {x,z,y,yaw,role}=guest
     const [X,Z]=site.toWorld(x,z)
     const activity=role==='coffee'||role==='phone'?null:role==='shopping'?'browse':role
     place(X,Z,site.b.ry+yaw,site.Y+y,0,false,.034,role==='order',activity)
     const q=list.at(-1)
     q.pavementGuest=role
     if(guest.camber){
       // Sample the deck in world X/Z, once for the lifetime of this
       // landmark. The heel solver needs the gradient under both shoes.
       const c=.11*cos(site.b.ry),s=.11*sin(site.b.ry)
       const sx=(site.p.walk(x+c,z+s)-site.p.walk(x-c,z-s))/.22
       const sz=(site.p.walk(x-s,z+c)-site.p.walk(x+s,z-c))/.22
       q.slope={sx,sz}
     }
     if(role==='photo'&&Number.isFinite(guest.shot)){
       // The built-in one-hand phone has a moving shutter and display.
       q.outfit=1
       q.shoot=guest.shot
       q.height=guest.height
     }
     if(role==='view'&&!guest.roller){
       // A lookout and the person standing next to it rarely watch
       // exactly the same point on the horizon.
       q.lookTo=((q.n>>>15)%53-26)*.0075
       q.nod=((q.n>>>7)%41-30)*.005
     }
     // Exposed decks remain visible from a path below the bridge
     // or from the upper lookout. Indoor room culling would hide them.
     if(site.name==='bowBridge'||site.name==='belvedere'||site.name==='cherryHill')q.plaza=true
     if(role==='phone')q.outfit=window.CityWalkerProps?[0,1,2,3,4,5,8][q.n%7]:1
     if(role==='coffee')q.outfit=[0,2,4,3,8,5][q.n%6]
     if(role==='shopping')q.outfit=(q.n>>>7)%3?8:1
     if(guest.formal)q.formal=guest.formal
     if(role==='view'&&guest.roller){
       // Stationary travellers use the same wheeled cases, handle IK
       // and footprint as the moving concourse passengers. Keep the
       // observing hand pose from taking the handle's place.
       q.role=null;q.case=true;q.caseSide=guest.roller===-1?-1:1
       q.outfit=[0,1,4,8,3,2][(q.n>>>3)%6]
     }
     if(guest.team){
       q.team=guest
       // Preserve each guest's requested activity. Adjacent visitors
       // waiting at the door should not lean on the same hip in unison.
       const index=(q.n>>>8)%5
       if(role==='browse')q.fanPose=(index===lastFanPose?index+1:index)%5
       lastFanPose=q.fanPose??-1
       q.outfit=guest.cap?((q.n>>>7)%3===1?0:8):[1,1,8,5,1,0][(q.n>>>10)%6]
     }
   }
   if(site.name==='union')for(const job of site.p.jobs||[]){
     const {x,z,y,yaw,role}=job
     place(...site.toWorld(x,z),site.b.ry+yaw,site.Y+y,0,false,.06,true,role||'market')
   }
   if(site.name==='oneVanderbilt'&&window.VanderbiltPlaza?.local){
     const p=window.VanderbiltPlaza
     if(window.VanderbiltLobby){
       const reception=(u,v,y,a,role)=>place(...site.toWorld(u+p.du,v+p.dv),site.b.ry+a,site.Y+p.Y+y,0,false,.017,true,role)
       reception(15.284,-6.834,0,Math.PI/2,'desk')
       if(window.VanderbiltPassage){
         reception(-1.4,13.514,-5.882,0,'desk')
         reception(-1.3,15.462,-5.882,Math.PI,'browse')
       }
     }
     if(window.VanderbiltApres){
       for(let v of [-7.519,-3.821])place(...site.toWorld(-16.946+p.du,v+p.dv),site.b.ry-Math.PI/2,site.Y+p.Y+326.136,.502,false,.073,false,'spectator')
       const {chairs,bench}=window.VanderbiltApres
       for(let [u,v,a] of chairs)if((seed(u,v)&255)<153)
         place(...site.toWorld(u+p.du,v+p.dv),site.b.ry+a,site.Y+p.Y+332.72,.475,true,.138,true,'diner')
       for(let [u,v] of bench)if((seed(u,v)&255)<132)
         place(...site.toWorld(u+p.du,v+p.dv),site.b.ry-Math.PI/2,site.Y+p.Y+332.72,.49,false,.062,false,'spectator')
     }
     for(const chairs of [p.benches,p.moveable])for(const [u,v,a] of chairs){
       const table=chairs===p.moveable
       if((seed(u,v)&255)>(table?96:71))continue
       place(...site.toWorld(u+p.du,v+p.dv),site.b.ry+a,site.Y+p.Y,table?.449:.417,table,table?.084:-.141,table,table?'diner':null)
     }
   }
   if(site.name==='pershingPlaza'){
     const plaza=site.p,cafe=window.PershingCafe
     if(cafe){
       const dining=(arr,indices,seat)=>{for(const i of indices){
         if(!arr[i])continue
         const [x,z,a]=arr[i]
         place(...site.toWorld(x,z),site.b.ry+a,site.Y+plaza.offset-.011,seat,true,.047,true,'diner')
       }}
       dining(cafe.chairs,[0,2,3,4,7,8,12,13,17,20,21,23,25,26,32,37,39,41,42,47,54,55],.495)
       dining(cafe.stools,[1,5,6,8,12],.808)
     }
     for(const [i,[x,z,a,patio]] of plaza.chairs.entries()){
       const table=i>>1,occupied=seed(table,97)&255
       if(occupied>(patio?114:86)||i%2&&occupied>74)continue
       const h=plaza.offset+(patio?-.011:plaza.grade(x,z))
       const pair=occupied<=74
       place(...site.toWorld(x,z),site.b.ry+a+Math.sin(z*11.37)*.067,site.Y+h,.458,true,pair?.043:-.213,pair,'diner')
     }
   }
   if(site.name==='grandArmy'||site.name==='pulitzer'||site.name==='wienWalk')for(const [x,z,y,a,h] of site.p.seats||[]){
     bench(...site.toWorld(x,z),site.b.ry+a,y,y+h,.406,55)
   }
   if(site.name==='graybar'&&window.HyattLobby&&window.ChryslerStreet){
     const {du,dv}=window.ChryslerStreet
     const {seats,staff}=window.HyattLobby
     for(const [i,[x,z,a,y]] of staff.entries())
       place(...site.toWorld(x+du,z+dv),site.b.ry+a,y,0,false,.109,true,i===2?'counter':'desk')
     for(const [x,z,a,y,h,role] of seats){
       if(seed(x,z)%100>38)continue
       place(...site.toWorld(x+du,z+dv),site.b.ry+a,y,h,role==='diner',.062,true,role==='diner'?'diner':'spectator')
     }
   }
   if(site.name==='fifthPeninsula'){
     const desk=(y,x,z,a,role)=>place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,0,false,.094,true,role)
     desk(4.332,-49.134,-19.914,1.571,'desk')
     desk(4.332,-49.134,-18.17,1.571,'desk')
     desk(84.233,-20.187,-20.264,Math.PI,'register')
     for(const [x,z,a,y,h] of site.p.diners||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,true,.076,true,'diner')
   }
   if(site.name==='friedsam'){
     const patrons=[[-.378,13.44],[-.853,14.22],[-1.03,15.103],[.31,15.562],[3.56,16.72],[3.93,16.09]]
     for(let [i,[x,z]] of patrons.entries()){
       const h=site.p.walk(x,z),[tx,tz]=i<4?[0,12.63]:patrons[9-i]
       if(Number.isFinite(h))place(...site.toWorld(x,z),site.b.ry+Math.atan2(tx-x,tz-z),site.Y+h,0,false,i%2?.128:-.126,i===0||i>=4,'order')
     }
   }
   if(site.name==='chelseaCarousel'&&window.Pier62Carousel){
     const {deck,route}=site.p.access
     for(const [x,z,a] of window.Pier62Carousel.seats||[]){
       const [u,v]=route([[x,z]])[0]
       bench(...site.toWorld(u,v),site.b.ry+a,deck,deck+.471,.445,53)
     }
   }
   if(site.name==='twoBryant'){
     const q=site.p.desk
     if(q)place(...site.toWorld(q[0],q[1]),site.b.ry+q[2],q[3],0,false,.116,true,'desk')
     if(site.p.bench){
       const [x,z,a,w,top]=site.p.bench
       bench(...site.toWorld(x,z+w*.306),site.b.ry+a,top-.454,top,.461,57)
       bench(...site.toWorld(x,z-w*.209),site.b.ry+a,top-.454,top,.448,67)
     }
   }
   if(site.name==='gracePlaza'||site.name==='new42'){
     for(const [x,z,ry,w,y] of site.p.benches||[])bench(...site.toWorld(x,z),site.b.ry+ry,y-.466,y,Math.min(w*.182,.479),48)
     const q=site.p.coffee
     if(q)place(...site.toWorld(q[0],q[1]),site.b.ry+q[2],q[3],0,false,.083,true,'counter')
   }
   if(site.name==='chrysler'&&window.ChryslerCoffee){
     const {staff,seats}=window.ChryslerCoffee
     const [u,v,a]=staff[1]
     place(...site.toWorld(u,v),site.b.ry+a,site.Y+.11,0,false,.115,true,'counter')
     for(const n of [0,3,6,10]){
       const [x,z,yaw,h]=seats[n]
       place(...site.toWorld(x,z),site.b.ry+yaw,site.Y+(n>=6?.254:.11),h,true,n%2?.102:-.081,n<4,'diner')
     }
   }
   if(site.name==='gramercyPlayers'||site.name==='gramercyArts'){
     const hall=window.GramercyHalls?.[site.name==='gramercyPlayers'?'players':'arts']
     for(const [u,v,y,a,h,role] of hall?.people||[])place(...site.toWorld(u,v),site.b.ry+a,site.Y+y,h,role==='diner',.094,role==='diner'||role==='desk',role)
   }
   if(site.name==='millerBroadway'||site.name==='havanaCentral'||site.name==='lyceumBroadway'||site.name==='bowtie'||site.name==='times'||site.name==='paramount'||site.name==='astor'||site.name==='knickerbocker'||site.name==='threeTimes')for(const [u,v,y,a,seat,role] of site.p.spectators||[]){
     place(...site.toWorld(u,v),site.b.ry+a,site.Y+y,seat,role==='diner',0,role==='desk'||role==='diner',role)
   }
   if(site.name==='barnesNoble'||site.name==='strand')for(const [u,v,y,a,seat,role] of (site.name==='strand'?window.StrandBooks:window.UnionBooks)?.people||[]){
     place(...site.toWorld(u,v),site.b.ry+a,site.Y+y,seat,!!seat,.041,true,role)
   }
   if(site.name==='unionPavilion')for(const [u,v,y,a,seat,role] of window.UnionPavilion?.people||[]){
     place(...site.toWorld(u,v),site.b.ry+a,site.Y+y,seat,!!seat,.083,true,role)
   }
   if(site.name==='martinique'){
     for(const [x,z,a] of [[.93,-22.94,.04],[-1.547,-22.95,.1],[6.512,-23.061,-.068]]){
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+.189,0,false,-.097,true,'desk')
     }
   }
   if(site.name==='plaza'&&window.AppleGallery){
     const {forum,staff}=window.AppleGallery
     for(const [u,v,a] of staff||[]){
       place(...site.toWorld(u,v),site.b.ry+a,site.Y-5.794,0,false,.067,true,'specialist')
     }
     for(const [u,v,a] of forum||[]){
       if((seed(u,v)&255)>142)continue
       place(...site.toWorld(u,v),site.b.ry+a,site.Y-5.794,.434,false,.048,false,'forum')
     }
   }
   if(site.name==='gramercyGarden'&&window.GramercyGarden)for(const [n,[x,z,a]] of window.GramercyGarden.bench.entries()){
     if(n%9!==2)continue
     const [u,v]=site.toWorld(x,z)
     place(u,v,site.b.ry+a,terrain(u,v),.432,false,.067,false)
   }
   if(site.name==='northPool')for(const [i,[x,z,a,h]] of (site.p.seats||[]).entries()){
     if(i===2||i===5)continue
     const grade=terrain(x,z)+(h||0),pair=i===1
     for(const offset of pair?[-.653,.653]:[0])
       place(x+Math.cos(a)*offset,z-Math.sin(a)*offset,a,grade,.452,pair,pair?(offset>0?-.223:.223):.086,i!==0)
   }
   if(site.name==='cherryHill')for(const [i,[x,z,h,a,seat]] of (site.p.seats||[]).entries()){
     // Leave both seats on the other side of this small dock free.
     if(i>1)break
     const turn=i===0?-1:1
     place(...site.toWorld(x,z),site.b.ry+a+.138*turn,h,seat,false,.397*turn,true)
   }
   if(site.name==='kinderberg')for(const [index,[x,z,h,a,seat]] of (site.p.seats||[]).entries()){
     if(index>=4&&index>5&&index!==8&&index!==9&&(seed(x,z)&255)>105)continue
     place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,0,false,index<4?'chess':index<10?'checkers':null)
     if(index<4)list.at(-1).match=index
   }
   if(site.name==='fifthEast54'||site.name==='fifthSherry'||site.name==='fifthPierre'){
     for(const [x,z,a,y,h] of site.p.diners||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,true,.054,true,'diner')
     for(const [i,[x,z,a,y]] of (site.p.hosts||[]).entries())
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,0,false,.023,true,site.name==='fifthPierre'?(i<2?'desk':'counter'):site.name==='fifthSherry'?(i===0?'desk':'counter'):i===3?'desk':i===0?'clerk':'counter')
   }
   if(site.name==='fifthUniversity'){
     place(...site.toWorld(-52.077,14.409),site.b.ry+1.571,site.Y+2.459,0,false,0,false,'desk')
     for(const [x,z,a,h,seat,page=.789] of site.p.readers||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+h,seat,false,0,false,'reader',page)
     for(const [x,z,a,h,seat] of site.p.diners||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+h,seat,true,.025,true,'diner')
   }
   if(site.name==='sohoCipriani'){
     const base=k.sohoGrade??k.height(0,0)
     for(const [x,z,a,seat,index,h=0] of site.p.diners||[])
       place(...site.toWorld(x,z),site.b.ry+a,base+h,seat,true,index%2?-.044:.043,true,'diner')
   }
   if(site.name==='edition'||site.name==='madisonDining'||site.name==='madisonLife')for(const [x,z,h,a,seat,role] of (site.name==='edition'?window.EditionHotel:site.name==='madisonLife'?window.MadisonLife:window.MadisonDining)?.people||[]){
     place(...site.toWorld(x,z),site.b.ry+a,h,seat,role==='diner',0,role==='desk'||role==='diner',role)
   }
   if(site.name==='amnh'&&window.AmnhHayden?.crowd){
     for(const [i,[x,z,a,h,seat]] of AmnhHayden.crowd.entries())if(!k.eco||i%3){
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+h,seat,false,.043,false,'spectator')
     }
   }
   if(site.name==='centralTavern')for(const [x,z,a,h,seat] of site.p.diners||[])
      place(...site.toWorld(x,z),site.b.ry+a,site.Y+h,seat,true,.055,true,'diner')
   if(site.name==='regalCinema'&&window.RegalCinema){
     for(const [x,z,h,a,seat,role] of window.RegalCinema.people)
       place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,.038,role!=='diner',role==='diner'?'spectator':role)
     for(const [i,[x,z,a,size,h]] of window.RegalCinema.crowd.entries()){
       if(k.eco&&i%4>=2)continue
       place(...site.toWorld(x,z),site.b.ry+a,h,.574,false,(size-.901)*.422,false,'spectator')
     }
   }
   if(site.name==='west24Plaza')for(const [u,v,a,h,seat] of site.p.seats||[]){
     const [x,z]=site.toWorld(u,v)
     place(x,z,site.b.ry+a,k.height(x,z)+h,seat,true,.044,true,'diner')
   }
   if(site.name==='heckscher'||site.name==='kerbs'||site.name==='pilgrimHill')for(const [x,z,h,a,seat,role] of site.p.seats||[]){
     if(role==='reader'){
       place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,0,false,'reader',.817)
       continue
     }
     const n=seed(x,z)
     place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,n&1?.152:-.115,n%3!==1)
   }
   if(site.name==='wollmanDeck'||site.name==='strawberryFields')for(const [x,z,h,a,seat] of site.p.seats||[]){
     const n=seed(x,z)
     if((n&255)>148)continue
     place(...site.toWorld(x,z),site.b.ry+a,h,seat,false,n&1?.154:-.108,n%3!==1)
   }
   if(site.b.members?.['1025011']){
     place(-1281.379,-4022.6227,.064,12.32227,0,false,-.17,true,'register')
     place(-1282.7807,-4018.5858,-1.507,12.32227,0,false,-.23,false,'browse')
     place(-1280.3825,-4016.3616,.064,12.32227,.791,true,.28,false,'bar')
   }
   if(site.name==='timesPlaza'){
     let previous=null
     for(const [x,z,a,h,role,look,tilt] of site.p.plazaGuests||[]){
       const [X,Z]=site.toWorld(x,z)
       place(X,Z,site.b.ry+a,site.Y+.029,h,role==='diner',look,!!look,role)
       const q=list.at(-1)
       q.plaza=true
       const companion=previous&&(X-previous.x)**2+(Z-previous.z)**2<1.43**2
       together(q,companion?previous.n:q.n,companion?1:0,h&&role==='diner'?'dining':'lights')
       previous=companion?null:q
       if(tilt!==undefined)q.shoot=tilt
     }
   }
   if(site.name==='federalHall'){
     // The tread under the shoes is two risers below the seat. Face
     // Wall Street in small pairs and leave the stair rails open.
     for(const [x,z,level,side] of [[-9.4,24.611,1.432,1],[-8.72,24.611,1.432,-1],
       [-5.7,22.842,2.327,0],[4.7,26.38,.537,1],[5.38,26.38,.537,-1],[8.48,23.903,1.79,0]]){
       const [X,Z]=site.toWorld(x,z)
       place(X,Z,site.b.ry+.044*side,site.Y+level,.358,false,.189*side,!!side)
     }
   }
   window.CityPicnics?.seats?.(k,site,place)
   if(site.group.userData.bistro)diningRoom(site.group.userData.bistro,list,place)
   // Sightseers stand on the local plaza datum. Each pair of points
   // specifies where to stand and where the phone is aimed, in metres.
   // Keep centre lines, stair landings and moving routes open.
   function observer(x,z,tx,tz,angle=null,ground=null){
     const [u,v]=site.toLocal(x,z)
     const h=site.p.walk?.(u,v,1.655)
     const grade=Number.isFinite(h)?site.Y+h:ground??(terrain(x,z)+(k.world.measure?.(x,z)??-.173))
     const a=Math.atan2(tx-x,tz-z)
     place(x,z,a,grade,0,false,.134,false,angle===null?'view':'photo')
     list.at(-1).shoot=angle
   }
   for(const row of site.group.userData?.outlooks||[])observer(...row)
   if(site.name==='bull'){
     observer(161.875,2142.487,160.06,2146.24,.087)
     observer(162.38,2146.54,160.41,2146.31)
     observer(158.82,2151.53,159.71,2147.43)
     observer(163.89,2150.68,160.23,2147.61,.041)
     observer(158.51,2148.32,160.06,2147.29)
   }
   if(site.p.terraceGuests){
     // These chairs are surveyed in the same frame as the plaza. Pairs
     // sit 2.7 radians apart around the circular table, each looking just
     // past the centre toward the opposite chair.
     for(const chair of site.p.terraceGuests){
       const {x,z,yaw,y,seat,table,paired,side}=chair
       const ticket=seed(table+152,site.name==='duffy'?74:116)
       const look=chair.look??(paired?(side?1:-1)*(PI-2.7)*.5:.136*sin(table*3.127))
       place(...site.toWorld(x,z),site.b.ry+yaw,site.Y+y,seat,true,look,paired)
       const q=list.at(-1)
       q.terrace=chair
       q.outfit=[0,8,1,4,0,8][((ticket>>>11)+side)%6]
       q.plaza=true;q.rainLoss=.791;q.nod=paired?-.022:.286
       together(q,ticket,side,'dining')
       q.ticket=.083+.437*q.ticket
       if(paired&&list.at(-2)?.terrace?.table===table)seatChat(list,2,ticket)
     }
   }
   if(site.name==='duffy'){
     observer(-1011.732,-4145.455,-1015.1,-4198,-.247)
     observer(-1016.3,-4148.8,-1014.5,-4149.8)
     // The seating line is just behind the lip of each 590 mm tread.
     // Leave both long climbing lanes and the edge rails completely open.
     const rise=4.89/27
     const groups=[
       [1,15.27,15.982],
       [2,20.769],
       [3,17.38,18.116],
       [4,12.113],
       [6,15.687,16.44,17.225],
       [8,11.473,12.22],
       [9,16.988,17.712],
       [9,20.789],
       [11,11.077],
       [12,15.55,16.284],
       [13,18.108],
       [14,10.755,11.463,12.223],
       [15,20.671],
       [16,16.16,16.91],
       [17,17.819],
       [18,10.205,10.914],
       [19,15.278,15.983],
       [19,20.744],
       [20,12.297],
       [21,17.289,18.044],
       [22,9.98,10.67],
       [23,15.664],
       [23,20.802],
       [24,11.496,12.269],
       [25,16.328,17.05,17.779],
       [26,9.021,9.763],
       [26,20.64]
     ]
     for(const [j,...xs] of groups)for(let u=0;u<xs.length;u++){
       const x=xs[u],z=-9.55-.59*j-.095
       const [X,Z]=site.toWorld(x-14.66423806,z+18.08058137)
       const side=xs.length===1?0:u===0?1:u===xs.length-1?-1:j%2?1:-1
       const spin=(seed(X,Z)%13-6)*.023
       place(X,Z,site.b.ry+spin+.124*side,site.Y+.042+rise*j,rise,false,side?.324*side:-.075,true)
       const row=list.at(-1)
       row.talk=!!side
       row.steps=j
       const n=seed(xs[0],j)
       together(row,n,u,'lights')
       if(side&&u===xs.length-1)seatChat(list,xs.length,n)
     }
     // Couples taking pictures and small groups pausing between the
     // routes. Target points are the statue, steps, kiosk and video walls.
     let companion,member=0
     for(const [x,z,tx,tz,kind] of [
       [11.72,-6.88,15.45,-15.1,1],[12.44,-7,11.08,-6.1,0],
       [16.14,-7.49,14.61,-15.22,2],[16.984,-7.41,16.35,-13,0],
       [20.23,-4.45,16.89,-3.45,1],[19.7,-3.48,16.93,-3.38,2],
       [17.51,2.04,18.76,5.78,0],[18.44,2.115,17,5.58,0],
       [17.46,4.04,16.71,-.216,1],[18.21,4.152,17.42,3.36,0],
       [20.113,11.4,12.15,-17.4,1],[20.86,11.163,15.68,-4.448,0],
       [10.733,6.47,18.5,3.44,0],[11.59,6.98,10.732,6.49,0],
       [3.04,8.426,1.51,2.48,1],[2.36,8.179,1.73,1.14,0],
       [2.13,-6.56,1.1,2.46,0],[3.23,-6.635,2.09,-2.48,0],
       [5.448,-8.851,17.4,-15.56,1],[3.9,-9.11,17,-15.47,2],
       [11.53,14.66,13.44,33.56,0],[10.92,15.2,11.54,14.66,0],
       [14.56,20.96,14.01,22.13,0],[13.65,21.18,14.55,20.87,0],
       [17.109,27.86,21.12,24.76,1],[10.525,29.77,11.08,17.81,0]
     ]){
       const u=x-14.66423806,v=z+18.08058137
       const y=site.p.walk(u,v)
       if(y==null)continue
       place(...site.toWorld(u,v),site.b.ry+Math.atan2(tx-x,tz-z),site.Y+y,0,false,.05,kind===0,kind===1?'photo':null)
       const q=list.at(-1)
       q.plaza=true
       if(!(member&1))companion=q.n
       together(q,companion,member++,'lights')
       q.shoot=kind===1?(tz<-5?-.24:-.04):null
     }
   }
   if(site.name==='madisonSquare'){
     observer(-273,-2333,-278.71,-2284,-.329,terrain(-273,-2333)+.007)
     observer(-267,-2335,-278.71,-2284,null,terrain(-267,-2335)+.007)
     const {origin,angle}=site.p.park
     function local(x,z,a,y,seat,dining=false,look=0,talk=false,role=null){
       place(...origin(x,z),angle+a,site.Y+y,seat,dining,look,talk,role)
     }
     // Each table owns both bistro chairs. Make the decision per table so
     // couples face each other and there are also entirely free tables.
     if(window.MadisonCafe?.southSeats?.length)local(9.20,-20.108,-1.173,.035,0,false,0,false,'register')
     const cafe=window.MadisonCafe,chairs=[...(cafe?.seats||[]),...(cafe?.southSeats||[])]
     for(const kiosk of [cafe?.gelato,cafe?.gelatoBack])if(kiosk){
       local(kiosk.x,kiosk.z,kiosk.yaw,kiosk.y,0,false,.023,true,'register')
       const barista=list.at(-1)
       barista.kiosk=0x6d2228
       barista.counter={counter:1.146,reach:kiosk.setback,gelato:true}
       barista.outfit=kiosk===cafe.gelato?8:0
     }
     for(let i=0;i<chairs.length;i+=2){
       const n=seed(chairs[i][0],chairs[i][1])
       if(n%100>=(i<52?67:59))continue
       const pair=(n>>>10)%9<6
       for(let j=0;j<2;j++){
         if(!pair&&j!==(n>>>8&1))continue
         const [x,z,yaw,y]=chairs[i+j]
         local(x,z,yaw,y-.444,.444,true,j?.057:-.051,pair)
         together(list.at(-1),n,j,'dining')
       }
     }
     const benches=window.MadisonFixtures?.seats||[]
     for(let i=0;i<benches.length;i+=3){
       const n=seed(benches[i][0],benches[i][1])
       if(n%100>=64)continue
       const pair=(n>>>10)%10<4,first=(n>>>5)%2
       for(let j=0;j<(pair?2:1);j++){
         const [x,z,yaw,y]=benches[i+(pair?first+j:(n>>>18)%3)]
         const toward=j?-1:1
         local(x,z,yaw+(pair?.198*toward:.047),y-.454,.454,false,pair?.343*toward:-.129,pair)
         together(list.at(-1),n,j,'park')
       }
     }
     // Jemmy’s Run. Each owner's feet rest on the rubber surface and
     // the bench is at the same height as the real slat or round seat.
     const run=window.MadisonRun?.seats
     if(run){
       function owner(point,yaw,side=0,pair=false){
         const [x,z]=point,a=yaw??point[2],u=x+side*cos(a),v=z-side*sin(a)
         const face=a+(pair?.116*Math.sign(-side):0)
         local(u,v,face,run.floor,run.top-run.floor,false,pair?-.388*Math.sign(side):.094,pair)
         const q=list.at(-1)
         q.nod=pair?.022:.186;q.rainLoss=.86;q.aisle='jemmy'
         together(q,seed(x,z),side>0?1:0,'park')
       }
       // The slatted bench just outside the fence follows two straight
       // runs. Its lip is higher than the benches inside the enclosure.
       for(const [edge,d] of [[4,2.226],[5,5.929]]){
         const [x,z]=window.MadisonRun.footprint[edge],[X,Z]=window.MadisonRun.footprint[edge+1]
         const a=Math.atan2(Z-z,x-X),c=cos(a),s=sin(a)
         const u=x-c*d+.693*s,v=z+s*d+.693*c
         const pair=edge===5
         for(const side of pair?[-1,1]:[0]){
           local(u+c*side*.469,v-s*side*.469,a-.195*side,.014,.4945,false,-.419*side,pair)
           const q=list.at(-1)
           q.nod=pair?.032:.133;q.rainLoss=.89;q.aisle='jemmy'
           together(q,seed(u,v),side>0?1:0,'park')
         }
       }
       owner(run.benches[0],null,.237)
       owner(run.benches[2],null,-.082)
       owner(run.benches[4],null,-.382,true)
       owner(run.benches[4],null,.382,true)
       owner(run.benches[5],null,.103)
       for(const [i,a] of [[0,PI*2/3],[1,H],[2,-PI/6]]){
         const [x,z]=run.rings[i]
         owner([x+.918*sin(a),z+.918*cos(a)],a)
       }
     }
     // The Farragut exedra has a parabolic seat with a slightly raised
     // foot pad. Set the spine normal to the stone, clear of both returns.
     const farragut=terrain(...origin(48.65,-238.4))-site.Y
     for(const u of [-1.693,1.827]){
       const [x,z]=CityGeo.rotate(u,.218*u*u+.213,.01)
       local(48.65+x,-238.4+z,.01-Math.atan(.436*u),farragut+.029,.527,false,u>0?.116:-.132)
       const q=list.at(-1)
       q.nod=.091;q.rainLoss=.893;q.aisle='farragut'
       together(q,q.n,0,'park')
     }
     // Rotate with the kitchen. Leave a free lane in front of the second
     // order window and vary both the lengths and angles of the queues.
     for(const [u,v,yaw,staff] of [
       [-2.92,3.91,.07,'register'],[-1.36,3.984,.031,'register'],
       [1.29,3.91,.083,'deli'],[3.12,3.91,-.109,'deli'],[.08,2.96,1.09,'deli'],
       [-2.91,6.06,3.127],[-2.8,7.03,3.292],[-3.16,8.05,2.79],
       [-3.85,8.34,2.19],[-2.85,9.11,3.49],[1.64,6.07,3.08],
       [1.61,7.23,2.05],[2.43,7.09,-1.95],[3.29,6.11,3.46],[3.47,8.26,3.24]
     ]){
       const [a,d]=CityGeo.rotate(u,v,-.772)
       local(78.04+a,-100.84+d,yaw-.772,staff?.06:.032,0,false,0,!!staff||v<8.4,staff)
       if(staff)list.at(-1).shack=true
     }
   }
   if(site.name==='columbus'){
     // Back-to-back seats. Place small groups along the curved slats,
     // turning their heads towards one another. Leave the ends empty.
     const banks=[[.494,1.426],[2.414,3.396],[4.384,5.789]]
     for(let i=0;i<3;i++){
       const [a,b]=banks[i],under=site.Y+.088
       for(const side of [1,-1]){
         const outer=side===1,r=outer?13.099:12.581
         for(let j=0;j<(i===2?5:3);j++){
           const n=seed(i+27,side*(j+8))
           if(outer&&j%2===0||!outer&&j===1&&i===0)continue
           const t=a+.12+(b-a-.24)*(j+((n>>>10)%9-4)*.044)/(i===2?4:2)
           const pair=n%10<6
           if(t<a+.073||t>b-.073)continue
           for(const s of pair?[-1,1]:[0]){
             const angle=t+s*.03115,dir=H-angle+(outer?0:PI)
             const [x,z]=site.toWorld(r*cos(angle),r*sin(angle))
             place(x,z,dir+site.b.ry+.16*s,under,.454,false,s*.63,pair)
           }
         }
       }
     }
   }
   if(site.name==='rockefellerPlaza'){
     for(const [u,v,yaw] of [[57.56,-8.062,PI],[76.272,-3.092,0],[94.984,-8.062,PI]])
       place(...site.toWorld(u,v),site.b.ry+yaw,site.Y+.302,.556)
   }
   if(site.name==='fortySecond'){
     // The concessions share Grand Central's survey frame. Keep servers
     // off the counter equipment and customers clear of the corner posts.
     const a=.06274657314
     const spot=(u,v)=>[-83.56285855+u*cos(a)+v*sin(a),-3912.32478862-u*sin(a)+v*cos(a)]
     const base=terrain(...spot(-567,94))
     for(const [u,v,d,turn,tint,p,q] of [
       [-601.51,104.849,1,.028,0x245749,-601.504,107.521],
       [-594.24,97.472,1,.028,0x922f36,-594.184,100.144],
       [-562.04,215.42,-1,0,0x263245,-561.79,213.22],
       [-582.73,135.8,1,0,0x385c37,-582.7,138.05]
     ]){
       const yaw=a+turn+(d<0?PI:0)
       const [x,z]=spot(u,v)
       place(x,z,yaw,base+.057,0,false,0,true,'register')
       list.at(-1).kiosk=tint
       for(let i=0;i<(d>0?2:1);i++){
         const [x,z]=spot(p+(i?-.426:0),q+i*d*1.13)
         const deck=k.world.marks.step(x,z,base+1.655)
         place(x,z,yaw+PI+(i?.31:-.054),deck??terrain(x,z),0,false,0,i===0)
       }
     }
   }
   if(site.name==='libraryWay')for(const venue of [window.LibraryHotel,window.LibraryCorners,window.LibraryMadison]){
     if(!venue)continue
     const {guests,staff}=venue
     for(const [x,z,a,y,h,role] of guests)
       place(...site.toWorld(x,z),a+site.b.ry,y,h,role==='diner',-.091,role==='diner',role==='diner'?role:'spectator')
     for(const [x,z,a,y,h,role] of staff)
       place(...site.toWorld(x,z),a+site.b.ry,y,h,false,.043,true,role==='desk'?role:'register')
   }
   if(site.name==='sunyOptometry'){
     const [x,z,a,y]=site.p.desk
     place(...site.toWorld(x,z),a+site.b.ry,y,0,false,.102,true,'desk')
     for(const [j,[u,v,angle,top]] of site.p.seats.entries())if(j!==1)
       place(...site.toWorld(u,v),angle+site.b.ry,top-(j<2?.452:.454),j<2?.452:.454,false,j%2?.108:-.174,false,'spectator')
   }
   if(site.name==='graceHall'){
     const [x,z,a,y]=site.p.desk
     place(...site.toWorld(x,z),a+site.b.ry,y,0,false,.081,true,'desk')
     for(const [j,[u,v,angle,top]] of site.p.seats.entries())if(j!==1&&j!==5)
       place(...site.toWorld(u,v),angle+site.b.ry,y,top-y,false,j%2?-.129:.114,j>2,'spectator')
   }
   if(site.name==='stRegis'){
     const local=(x,z,a,y,h=0,talk=true,look=0)=>place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,h>0,look,talk,h?'diner':'desk')
     for(const x of [32.52,38.76])local(x,-29.126,0,.372,0,true,(x-35)*-.051)
     for(const z of [-23.533,-19.82])local(84.787,z,-H,.855,0,true,-.164)
     // Set boot soles on the brass footrest. The pelvis remains on
     // the stool cushion, independent of the guest's proportions.
     for(const j of [1,2,5,7])local(82.54,-25.448+j*1.067,H,1.139,.592,j!==5,j===1?-.224:.147)
     function tables(xs,zs,y,r,n,spin,guests){
       let index=0
       for(const z of zs)for(const x of xs){
         const mask=guests[index++]
         for(let j=0;j<n;j++)if(mask&(1<<j)){
           const a=spin+2*PI*j/n
           local(x+r*sin(a),z+r*cos(a),a+PI,y,.547,(mask&(mask-1))!==0,j%2?.127:-.098)
         }
       }
     }
     tables([73.496,76.635,79.682],[-24.531,-18.125],.855,.854,3,.436,[3,0,5,0,4,3])
     tables([54.093,60.042,65.991],[-24.994,-17.662],.372,.968,2,H,[0,3,2,3,0,3])
     tables([51.688,55.528,59.354],[-11.828,-6.808],.372,1.026,4,.436,[5,0,10,3,0,8])
   }
   if(site.name==='gardenBowl')for(const [x,z,y,a,role] of window.GardenBowl?.people||[]){
     place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,0,false,.078,role==='order',role)
   }
   if(site.name==='empire')for(const [x,z,y,a,role] of window.EmpireVisit?.people||[]){
     place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,0,false,role==='desk'?.114:-.072,role!=='spectator',role)
   }
   if(site.name==='eastRiverSouthGeorge')for(const [x,z,y,a,h] of window.GeorgeNave?.people||[]){
     place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,false,.085,true,'spectator')
   }
   if(site.name==='bethesda'){
     // Leave the centre aisle through the arcade open to the fountain.
     const angel=site.toWorld(0,0)
     observer(...site.toWorld(-3.58,51.18),...angel,.068)
     observer(...site.toWorld(-2.86,51.39),...site.toWorld(-10,17))
     observer(...site.toWorld(7.3,36.06),...angel)
     observer(...site.toWorld(8.05,35.79),...angel,.093)
   }
   // Sit just behind the nosing. The heels need to clear the next riser
   // even when a visitor turns sideways to face a companion.
   function stairVisitor(u,front,run,height,rise,yaw){
     place(...site.toWorld(u,front-.065),site.b.ry+yaw,site.Y+height-2*rise,2*rise,false,yaw*1.2,abs(yaw)>.17)
     list.at(-1).tread=run
   }
   if(site.name==='library'){
     for(const [upper,n,u,yaw] of [
       [0,2,-3.26,.22],[0,2,-2.47,-.26],[0,4,2.82,-.11],
       [0,1,5.48,.18],[0,1,6.32,-.24],[0,5,-8.17,.14],
       [1,9,-6.69,.24],[1,9,-5.87,-.09],[1,8,-5.07,-.25],
       [1,11,1.86,-.12],[1,4,5.25,.19],[1,4,6.08,-.27],[1,12,11.08,.08]
     ]){
       const run=upper?7.6/18:3.94/9,rise=upper?3.08/18:1.53/9
       stairVisitor(u,(upper?46.409:66.244)+run*(n+1),run,(upper?4.608:1.53)-n*rise,rise,yaw)
     }
     if(window.BryantCarousel?.seller){
       const [x,z,y,a,h]=window.BryantCarousel.seller
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+y,h,false,.111,true,'spectator')
     }
     for(const [x,z,a,floor,h,role] of window.BryantDining?.people||[])
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+floor,role==='diner'?h:0,role==='diner',.118,true,role)
     if(window.BryantDining?.guests)for(const n of [5,6,24,25,45]){
       const [x,,z,a]=window.BryantDining.guests[n]
       place(...site.toWorld(x,z),site.b.ry+a,site.Y+6.429,.481,false,n===5?.128:-.096,n!==45,'spectator')
     }
     // Readers share the chair centres with the desk pairs in Rose.
     // The main aisle stays free for the two walking routes.
     for(const [u,v] of [[8.44,-24.48],[15.9,-35.52],[19.63,-24.48],[30.82,-24.48],
         [34.55,-35.52],[42.01,-24.48],[-12.17,-35.52],[-15.9,-24.48],[-23.36,-35.52],
         [-34.55,-24.48],[-38.28,-35.52],[-42.01,-24.48]]){
       const s=Math.sign(u),z=v+(v< -30?.5635:-.5635)
       place(...site.toWorld(u+s*.929,z),site.b.ry-s*H,site.Y+17.27,.479,false,0,false,'reader',.864)
     }
     for(const [x,z,s] of window.RoseHall?.readers||[])
       place(...site.toWorld(x,z),site.b.ry-s*H,site.Y+17.27,.479,false,0,false,'reader',.864)
   }
   if(site.name==='met'){
     // Leave the five moving lanes on the Fifth Avenue steps clear.
     // A seated visitor's feet rest two risers below the occupied tread.
     for(const [u,j,n,yaw] of [[-19.1,1,2,.22],[-18.42,1,2,-.27],[-11.2,2,2,.12],
         [-3.1,1,3,.12],[2.35,0,4,-.13],[9.65,1,3,.22],[10.4,1,3,-.27],[15.21,1,1,-.07],
         [-12.2,0,2,.2],[-11.34,0,2,-.22],[-10.45,0,1,-.13],[-9.94,2,3,-.16],
         [-3.94,1,3,.23],[1.19,2,2,.26],[2.01,2,2,-.24],[8.78,1,2,.17],
         [14.52,2,4,.19],[15.35,2,4,-.26],[18.96,0,3,.06]]){
       stairVisitor(u,90.62+4.54*j+.48*(n+1),.48,3.656-1.204*j-(n+.5)*.172,.172,yaw)
     }
   }
   parkSeats(site.name,(u,v,a,h,y)=>{
     const [x,z]=site.toWorld(u,v)
     bench(x,z,site.b.ry+a,h+site.Y,y+site.Y)
   })
   for(const [u,v,yaw,h,browse] of pauses[site.name]||[]){
     const [x,z]=site.toWorld(u,v),a=site.b.ry+yaw
     const n=seed(x,z),gap=browse?.444:.502
     for(const s of [-1,1]){
       if(browse&&s<0&&n%4===0)continue
       const d=s*gap,bias=s<0?.061:-.052
       place(x+d*cos(a)+bias*sin(a),z-d*sin(a)+bias*cos(a),
         a-s*(browse?.159+(n%7)*.058:1.042+.134*s),site.Y+h,0,false,-s*(browse?.083:.317),true)
       together(list.at(-1),n,s>0?1:0)
     }
   }
   let partner,boardSeat=0
   for(const args of site.group.userData.diners||[]){
     place(...args)
     const q=list.at(-1)
     // Visitors in the sculpture can be seen across the open square
     // and from below. Keep Edge and the indoor shops on their own
     // elevation-sensitive limits, with the normal outdoor crowd cap.
     if(site.name==='hudson'&&(q.role==='photo'||q.role==='view')&&q.ground<site.Y+46&&
        (q.x-site.b.x)**2+(q.z-site.b.z)**2<42**2){
       q.plaza=true
       q.rainLoss=.737
       if(q.ground<site.Y+1.3){
         q.shoot=q.role==='photo'?-.276:0
         q.nod=q.role==='photo'?-.239:-.122
       }
     }
     if(site.name==='union'&&q.role==='checkers'){
       // Alternate opponents on the folding chairs and crates.
       const j=boardSeat++%8
       q.outfit=[5,0,0,4,1,8,5,0][j]
       q.boardPose=[1,3,2,1,4,2,3,4][j]
     }
     if(q.talk&&partner?.talk&&(q.x-partner.x)**2+(q.z-partner.z)**2<1.32**2){
       together(partner,partner.n)
       together(q,partner.n,1)
       if(!q.dining&&!partner.dining&&!q.role&&!partner.role)seatChat(list,2,partner.n)
       partner=null
     }else partner=q
   }
   const flow=parkLife.has(site.name)?'park':site.name==='duffy'?'lights':null
   if(flow)for(const q of list){
     if(q.flow||q.role&&q.role!=='view'&&q.role!=='photo'&&q.role!=='picnic')continue
     q.flow=q.dining?'dining':flow
     q.ticket??=q.n/4294967296
   }
   cache.set(site.group,list)
   return list
 }
 function storefronts(c,list,place){
   const fifth=c.x>=-640&&c.x<=-320&&c.z>=-5120&&c.z<=-4160
   const broadway=c.x>=-320&&c.x<0&&c.z>=-2400&&c.z<=-1920&&window.BroadwayCycles?.frame
   if(!(fifth||broadway))return
   const rows=fifth?fifthDisplays:broadwayDisplays
   for(let i=0;i<rows.length;i++){
     const section=fifth?null:window.BroadwayCycles.frame(i-2)
     const mark=section?.a??.06274657314
     const point=fifth?(d,u)=>[-467.46+u*cos(mark)+d*sin(mark),-5132.54-u*sin(mark)+d*cos(mark)]:
       section.at
     const frame={name:fifth?'fifthAvenue':'broadwayShops',Y:0,b:{ry:mark},
       toWorld:(u,d)=>point(d,u),toLocal:(x,z)=>[x,z],
       p:{walk:(x,z)=>terrain(x,z)+(k.world.measure?.(x,z)??0)}}
     visitors(frame,list,place,({talk,watch})=>{
       for(const [u,d,pose] of rows[i]){
         const [x,z]=point(d,u)
         if(x<c.x||x>=c.x+160||z<c.z||z>=c.z+160)continue
         const side=u>0?1:-1,wave=sin(d*2.47)
         if(pose==='talk')talk(u,d,side*H+.123*wave,2)
         else if(pose==='view'||pose==='photo'){
           watch(u,d,u-side*27.63,d+6.948*wave,pose,-.183-.124*wave)
         }else watch(u,d,u+side*1.85,d+.146*wave,pose,pose==='phone'?.16:.087+.128*wave)
       }
     },'shop')
   }
 }
 function curbSeats(c){
   let result=cache.get(c.detail)
   if(result)return result
   const {list,place,bench}=batch()
   storefronts(c,list,place)
   for(const fixture of c.used.has('f')?c.data?.d?.f||[]:[]){
     const [x,z,kind,a=0]=fixture
     if(kind!=='bench'&&kind!=='shelter'&&kind!=='stand')continue
     const n=seed(x,z),C=cos(a),S=sin(a),y=terrain(x,z)
     // Local +z faces the curb. Newsstand customers queue on its inland side.
     function actor(dx,dz,yaw,h=0,look=0,talk=false){
       const u=x+dx*C+dz*S,v=z-dx*S+dz*C
       const grade=kind==='bench'?(terrain(x+C,z-S)-terrain(x-C,z+S))*.5:0
       const floorY=terrain(u,v)
       place(u,v,a+yaw,floorY,h?y+h+dx*max(-.16,min(.16,grade))-floorY:0,false,look,talk)
       if(kind==='bench')list.at(-1).curb=fixture
       together(list.at(-1),n,dx>0?1:0,kind==='stand'?'shop':'street')
     }
     if(kind==='bench'&&n%100<62){
       // Leave the surveyed Bro Sis Green Youth Market setup clear.
       if(abs(x+2297.48)<.1&&abs(z+11897.7)<.1)continue
       const s=n&1?1:-1,pair=(n>>>9)%7<3
       actor(s*.732,0,PI+.032*s,.457,pair?.48*s:0,pair)
       if(pair)actor(0,0,PI-.032*s,.457,-.46*s,true)
     }else if(kind==='shelter'&&n%100<82){
       // Seat centres are halfway between the four individual arm rails.
       const i=(n>>>10)%3
       if((n>>>8)%4)actor(-1.245+i*.692,-.195,0,.503)
       if((n>>>13)%5<2)actor(-1.245+((i+1)%3)*.692,-.195,0,.503)
       if((n>>>16)%5<3)actor(1.143,-.132,-.36,0,-.32)
     }else if(kind==='stand'&&n%100<82){
       const s=n&1?1:-1,pair=(n>>>12)%3===0
       actor(s*.57,-1.249,-s*.21,0,-s*.085,pair)
       if(pair)actor(-s*.46,-1.388,s*.67,0,s*.24,true)
     }
   }
   for(const [x,z,kind,a,w] of c.used.has('a')?c.data.d.a:[]){
     if(kind==='bench'&&w>1.57)bench(x,z,a,terrain(x,z)-.173,terrain(x,z)-.173+.5075,min(.415,w*.205),54)
   }
   window.CityPicnics?.tile?.(k,c,place)
   cache.set(c.detail,list)
   return list
 }
 // Cars can displace only an empty curb bench. Identify the fixture by
 // its original centre, independent of which seat a resident occupies.
 function curbOccupied(x,z){
   for(const q of near){
     if(q.curb&&q.curb[0]===x&&q.curb[1]===z&&q.group.visible&&
       q.owner.detail===q.group&&q.o?.shopFade!==0)return true
   }
   return false
 }
 // The east volleyball courts build their own seats, outside the
 // ordinary landmark and survey-cell furniture groups. Reuse the same
 // seat/legroom tests and stop drawing as soon as the benches leave.
 function courtGuests(seats){
   let guests=cache.get(seats)
   if(guests)return guests
   const {list,place}=batch()
   for(let i=1;i<seats.length&&(!k.eco||i<5);i+=2){
     const [x,z,a,y,h]=seats[i]
     place(x,z,a,y,h,false,i===1?.116:i===3?-.089:.036)
     list[list.length-1].spectator=true
   }
   const group={get visible(){return seats===k.world.parkland?.spectatorSeats?.()}}
   guests={list,group};cache.set(seats,guests)
   return guests
 }
 function pineGuests(seats){
   let guests=cache.get(seats)
   if(guests)return guests
   const {list,place}=batch()
   for(let i=0;i<seats.length;i++){
     const [x,z,a,y,h]=seats[i],pair=i<2
     // The first two benches are opposite, with both guests slightly
     // to their partner's left. Leave the east guest facing the lawn.
     place(x,z,a,y,h,pair,pair?.279:-.166,pair)
     list[i].pine=true
   }
   const group={get visible(){return seats===k.world.parkland?.pineSeats?.()}}
   guests={list,group};cache.set(seats,guests)
   return guests
 }
 // Select a face once, when the actor is first cast. Score only other
 // people in the same group or within a few paces. A nearby friend has
 // more influence than someone several rows away. Never re-style a guest
 // on camera or advance the route's random stream to resolve a conflict.
 const faces=new Float32Array(16),cuts=new Float32Array(11)
 function portrait(o){
   return o.headTile??(o.type%2)+2*((o.look&7)===0?7:o.faceStyle??(o.look>>>12)%7)
 }
 function coiffure(type,row,style){
   if((type===0||type===8)&&!(style&2))return 0 // baseball cap
   if(type===3||type===7)return 1+((style+row)%4) // four ways of gathering the knot
   const cut=(3*style+row)%7
   if(type===1||type===5)return 5+(style%4<2?1:0)
   if((style+3*row)%6===0)return 7 // close crop
   return cut===1||cut===5?8:cut<4?9:10
 }
 function neighbour(o,weight){
   const tile=portrait(o)
   faces[tile]+=weight
   cuts[coiffure(o.type,tile>>1,o.headStyle??((o.look>>>7)&31))]+=weight
 }
 function distinguish(o){
   const original=portrait(o),sex=original&1
   let tile=original,style=(o.look>>>7)&31
   if(faces[tile]){
     // The last two portraits are older. Preserve age, hair pigment
     // and skin even if a second older guest needs another base face.
     const first=(o.id>>>10)%7
     for(let j=0;j<7;j++){
       const other=2*((first+3*j)%7)+sex
       if(faces[other]<faces[tile])tile=other
     }
   }
   const row=tile>>1
   let shape=coiffure(o.type,row,style)
   if(!shape&&cuts[shape]&&!o.role){
     style|=2;shape=coiffure(o.type,row,style)
   }
   if(shape&&cuts[shape]){
     // Keep hats and eyewear independent. The remaining style bits
     // change length, parting and wave, including tied and loose hair.
     const base=style,available=o.type===0||o.type===8?17:19
     for(let j=1;j<8&&cuts[shape];j++){
       const trial=base^(((j&3)|((j&4)<<2))&available)
       const other=coiffure(o.type,row,trial)
       if(other&&cuts[other]<cuts[shape]){style=trial;shape=other}
     }
   }
   o.headTile=tile;o.headStyle=style
 }
 function castWalker(o,actors,i,index,count){
   if(!i)return
   faces.fill(0);cuts.fill(0)
   neighbour(actors[index-1],1)
   if(i>1)neighbour(actors[index-2],.31)
   if(i===count-1&&i>2)neighbour(actors[index-i],.72)
   distinguish(o)
 }
 function stature(o,scale){
   const factor=scale/o.scale
   o.scale=scale;o.width*=factor;o.stride*=factor
 }
 // At railings the back of the head can fill more of the frame than
 // the face. Different portrait tiles still read as a matching dark cut.
 // Use the existing cap / taper and shoulder-length choices in the mesh.
 function varyGuest(q,o,p){
   const cut=coiffure(o.type,o.headTile>>1,o.headStyle)
   const other=coiffure(p.type,p.headTile>>1,p.headStyle)
   const short=cut>=8&&other>=8
   const similar=short||cut===other||cut>0&&cut<=4&&other>0&&other<=4||
     cut>=5&&cut<=6&&other>=5&&other<=6
   if(!q.team){
     if(short&&(o.type===0||o.type===8))o.headStyle&=~2
     else if(short){
       // A taper around the ears. Leave the glasses and the parting
       // direction alone. Crop uses mod(style + 3 * row, 6) in the rig.
       const row=o.headTile>>1
       for(let j=0;j<8;j++){
         const trial=o.headStyle^((j&3)|((j&4)<<2))
         if(coiffure(o.type,row,trial)===7){o.headStyle=trial;break}
       }
     }else if(!cut&&!other)o.headStyle|=2
   }
   if(!similar)return
   // Let the existing older visitor's colour show more of the silver
   // at the temples when both friends would have a near-black crown.
   const c=o.colors
   if(o.maturity>.46&&cut&&c[5]<.075&&p.colors[5]<.075){
     const silver=.074+.096*o.maturity
     c[4]+=1.06*silver;c[5]+=silver;c[6]+=.93*silver
   }
   if(q.party||q.case||q.talk||o.role==='photo')return
   // A touch of height contrast within the same wardrobe range. Never
   // stretch a limb or move a planted foot away from its surveyed mark.
   if(abs(o.scale-p.scale)<.026){
     const lo=(o.type%2?1.565:1.679)/1.791
     const h=p.scale+(p.scale<lo+.053?.043:-.043)
     stature(o,min(lo+.107,max(lo,h)))
   }
 }
 function guestSlope(o){return o.slope}
 function castGuest(q){
   let avoid,companion,radius=1.82**2
   faces.fill(0);cuts.fill(0)
   for(const p of near){
     if(!p.o||abs(p.x-q.x)>4||abs(p.z-q.z)>4)continue
     const d=(p.x-q.x)**2+(p.z-q.z)**2
     if(avoid===undefined&&d<1.7**2)avoid=p.o.type
     if(q.pavementGuest&&p.o.pavementGuest&&d<radius&&abs(p.ground-q.ground)<1.68){
       companion=p.o;radius=d
     }
     if(d<16&&abs(q.ground-p.ground)<1.68)neighbour(p.o,(16-d)/(d+.35))
   }
   const o=person(q,avoid)
   distinguish(o)
   if(companion)varyGuest(q,o,companion)
   return o
 }
 function person(q,avoid){
   // Avoid rigid hems, backpacks against backrests and running clothes.
   // Re-roll the outfit, never mutate the type after its colours are set.
   let n=q.n,o
   const role=q.role,uniform=role==='deli'||role==='register'||role==='market',desk=role==='desk'
   const jazz=q.owner?.name==='villageWest19'&&(role==='keys'||role==='drums'||role==='bass')
   const pool=q.spectator?[0,1,8]:jazz?[role==='bass'?5:0]:q.steps?(n%13===1?[4]:[0,1,6,7,8]):role==='photo'?[1]:role==='picnic'?[0,1,7,8]:role==='clerk'||role==='keys'||role==='market'?[0]:
     role==='specialist'?[1,8]:role==='chess'||role==='checkers'?[0,5]:role==='deli'?(n%3===0?[5]:[0]):uniform||desk||role==='vocal'?[0,5]:q.seat?[0,1,4,8]:null
   // Preserve the phone, cup or conversation pose while casting a
   // collared coat, tailored jacket or skirt suit at formal entrances.
   if(q.formal){
     const choices=avoid===4?[5,3,5,3]:avoid===5?[4,3,4,3]:avoid===3?[4,5,4,5]:[3,5,4,5]
     o=crew.create(n,q.formal==='suit'?4:choices[(n>>>11)&3])
   }else if(q.outfit!=null)o=crew.create(n,q.outfit)
   else for(let i=0;i<32;i++){
     o=crew.create(n)
     if((o.type!==avoid||i>12)&&(pool?pool.includes(o.type):o.type!==6&&o.type!==7))break
     n=imul(n,1664525)+1013904223>>>0
   }
   // Retain the original one-handed phone pose on some visitors.
   // The two-handed grip fits other outfits, including winter coats
   // and backpacks. Keep the original actor ID and attendance ticket.
   if(role==='photo'&&window.CityWalkerProps&&q.outfit==null){
     const type=[1,2,3,8,1,0,4,5][(q.n>>>8)&7]
     if(type!==1){
       o=crew.create(n,type)
       o.mobile={reader:true,camera:true,park:parkLife.has(q.owner?.name),alpha:0,
         pointer:{reader:true,amount:1}}
     }
   }
   const {x,z,seat,dining,lookTo,talk}=q
   if(q.aisle){o.aisle=q.aisle;o.fixedFloor=o.outdoor=true}
   if(q.pavementGuest){
     o.pavementGuest=q.pavementGuest
     if(q.slope){o.slope=q.slope;o.floorProbe=guestSlope}
     if(q.height)stature(o,q.height/1.791)
     o.outdoor=o.fixedFloor=true
     o.putAway=q.pavementGuest!=='phone'&&q.pavementGuest!=='shopping'
     if(!o.putAway)o.lightLoad=false
     if(q.pavementGuest==='coffee'&&window.CityWalkerProps){
       o.social={manner:n&1?2:5,hand:n&256?1:-1,motion:0,answer:0,drink:{tumbler:true,alpha:0}}
     }
   }
   if(q.team){
     // Visiting fans can wear home and away colourways. Reuse the
     // existing striped raglan, contrasting trim and six-panel cap.
     const away=q.team.jersey==='away',c=new k.T.Color()
     function dye(slot,hex){c.setHex(hex);o.colors.set([c.r,c.g,c.b],slot*4)}
     // Reserved shirt swatches 18–25 also select the cap patch,
     // sewn piping and contrast sleeve, without another instance field.
     const kit=(away?4:0)+((q.n>>>3)&3)
     o.garment=17+(q.n&3)
     o.colors[11]=18+kit
     dye(2,[0x15458b,0x1b589c,0x133261,0xd65324,0xf0efea,0xd8d7d2,0xacaeaf,0xf3e9d1][kit])
     dye(6,[0x173f86,0x215493,0x142e5a,0x094699][(q.n>>>13)&3])
     dye(8,kit===3?0x1a3973:kit===4?0xe2e4e2:0xeb6a2d)
     o.look=q.team.cap?o.look&~256:o.look|256
     if(!talk&&role==='browse'){
       const manner=[1,3,6,7,8][q.fanPose??(n>>>8)%5]
       o.social={manner,observer:true,hand:n&32?1:-1,motion:0,answer:0}
     }
   }
   if(q.spectator||q.pine){
     o.putAway=true
     o.fixedFloor=true
     o.aisle=q.pine?'pinetum':'volleyball'
     if(q.pine&&talk)o.pairPhase=1.372+(q.a>1?PI:0)
   }
   // Do not put dark sunglasses on readers or staff indoors.
   if(role&&role!=='picnic'&&role!=='photo')o.look|=1024
   if(q.meadow){
     o.meadow=true
     o.putAway=!!(n&512)||!seat
     // Summer cotton and running tops in mixed groups across the lawn.
     if((n>>>10)%5<3){
       const c=new k.T.Color([0xdac8a9,0x965650,0x4d788d,0x6c7961,0xede4d2,0x912f2b,0x435569,0x3a7372,0xe2b957,0xb8888e][(n>>>15)%10])
       o.colors.set([c.r,c.g,c.b],8)
     }
   }
   if(q.plaza){o.plaza=true;if(q.owner?.name==='timesPlaza')o.plazaSeat=true}
   if(q.tread){
     // Two shallow risers on museum stairs, one deep one at Duffy.
     o.stairReach=(q.tread+.169)/cos(q.a-q.owner.b.ry)
     o.fixedFloor=true
     o.putAway=q.talk
   }
   // Ordinary benches have their own height range. Do not steal the
   // hands of ferry riders, stage acts, readers or passengers with bags.
   if(q.owner&&!role&&!dining&&!q.meadow&&!q.steps&&!q.tread&&!q.pine&&!q.party&&
       !q.spectator&&!q.station&&seat>=.331&&seat<.625&&
       (o.type!==8&&o.type!==4||o.lightLoad||n%5<3)){
     const pose=(n>>>11)%5
     o.benchPose=!talk&&window.CityWalkerProps&&pose===4?4:1+pose%3
     o.putAway=true
     if(o.benchPose===4)o.mobile={reader:true,alpha:0,pointer:{reader:true,amount:1}}
   }
   if(q.setting){
     const p=q.setting,bar=p.style==='bar',street=p.style==='street',booth=p.style==='booth'
     const top=p.top??(bar?1.176:street?.759:.919)
     const edge=p.edge??(bar?.301:booth?.241:street?.376:.336)
     const side=p.pint?Math.sign(p.pint):n&1?1:-1
     const sip=window.CityWalkerProps&&(p.drink||street&&p.pint==null&&(n>>>9)%3===0)
     o.meal={top,edge,bar,booth,street,hem:p.hem,pint:p.pint,plate:!!p.plate,side,manner:q.manner,
       drink:sip?{tumbler:true,ale:true,side,alpha:0}:null}
     o.lightLoad=false
     o.putAway=o.fixedFloor=true
     o.outdoor=street
     if(!street)o.look|=256
   }
   if(q.terrace){
     o.terrace=q.terrace
     o.fixedFloor=o.outdoor=true
     o.putAway=o.type!==8&&(o.type!==4||n%3===1)
     o.lightLoad=false
   }
   if(q.steps||q.tread){
     if(q.steps){
       o.relax=.11+.33*o.relax
       o.stepRow=q.steps
       o.plaza=true
     }
     const a=q.owner.b.ry
     const receiver={sx:0,sz:0,dx:sin(a),dz:cos(a),clipped:true,
       back:q.tread?-(q.tread+.065):-.095,front:q.tread?2*q.tread+.065:.685}
     o.floorProbe=()=>receiver
     if((q.n>>>4)%5!==1&&o.type!==4){
       const c=new k.T.Color([0x4d819e,0xc86554,0x488578,0x222d34,0xe8d8bc,0x93b7cd,0xe7a648,0xc88982,0xf2ebe2,0x27517b,0xb22224,0xe9d0cc][(q.n>>>10)%12])
       o.colors.set([c.r,c.g,c.b],8)
     }
     if((q.n>>>6)%3)o.putAway=true
     // A hand supporting the body, two hands over the knees or an
     // asymmetrical lean. Keep both hands free for a solo phone reader.
     if(o.putAway||o.type!==1&&o.type!==4&&o.type!==8)o.stepPose=1+(n>>>8)%3
     if(window.CityWalkerProps&&!q.talk&&o.type!==1&&n%3===1){
       o.stepPose=4;o.putAway=true
       o.mobile={reader:true,alpha:0,pointer:{reader:true,amount:1}}
     }
   }
   if(role==='chess'||role==='checkers'){
     o.scale=.998+(q.n%30)*.001;o.putAway=true;o.fixedFloor=true
     if(role==='chess')o.table={site:q.owner,seat:q.match}
     if(q.boardPose){
       o.boardPose=q.boardPose
       o.outdoor=true
       o.scale=.965+((n>>>6)%72)*.001
       if(o.type===0)o.look|=256
     }
   }
   if(o.boardPose||o.meal)o.tablePrint=new Float32Array(8)
   if(role==='forum'||role==='spectator'||role==='specialist'){
     o.fixedFloor=o.enclosed=o.putAway=true
     if(role==='specialist'){
       // Sales-floor staff wear the same blue crewneck at either
       // store. Keep the cotton weave but skip prints and team hats.
       o.look|=256
       o.colors[11]=13
       const c=new k.T.Color((n&1)?0x205bc2:0x2361ce)
       o.colors.set([c.r,c.g,c.b],8);o.colors.set([c.r,c.g,c.b],32)
       c.setHex(n%3===0?0x263440:0x222026)
       o.colors.set([c.r,c.g,c.b],12)
     }
   }
   if(q.owner?.name==='stRegis'){
     o.enclosed=o.fixedFloor=o.putAway=true
     o.look|=1280
     if(desk)o.build=min(.98,o.build)
   }
   if(q.case&&window.CityWalkerProps){
     o.roller={side:q.caseSide??(o.type===4?-1:1)};o.putAway=true
   }
   if(q.party){
     o.outdoor=!q.station
     if(q.station){
       o.station=o.enclosed=o.fixedFloor=true
       if(q.party.activity!=='meet')o.putAway=true
     }
     if(q.glass){
       o.ticketGlass={x:0,y:0,z:0,amount:0};o.putAway=true
     }
     if(q.pet&&window.CityWalkerProps){
       o.lead={...q.pet,idle:true,size:.864+(n%113)*.001,feet:[{},{},{},{}]}
       o.putAway=true;o.fixedFloor=true
     }
     o.party=q.party
     if(q.party.eyes){
       // Friends never get the same habitual stance. Identity, handedness
       // and the cadence of speech survive a camera jump or tile reload.
       const manner=((q.party.salt>>>11)+5*q.member)%9
       const drink=(manner===2||manner===5)&&window.CityWalkerProps?{tumbler:true,alpha:0}:null
       o.social={manner,hand:n%7===0?1:-1,motion:0,answer:0,drink}
       q.party.eyes[q.member]=q.ground+1.626*o.scale
     }else if(q.landmark){
       const manner=[1,4,6,8,3][((q.party.salt>>>13)+3*q.member)%5]
       o.social={manner,hand:-1,motion:0,answer:0,focus:1,landmark:q.landmark,
         yaw:q.landmark.yaw,pitch:q.landmark.pitch}
     }
     o.cover=q.cover
     o.pairPhase=q.pairPhase
     if(q.queuePose){
       o.queuePose=q.queuePose
       o.putAway=o.queuePose!=='phone'
     }
     if(q.party.activity==='queue'&&!q.station&&o.type===2&&(o.garment-1)%8>=2){
       o.queuePose='strap';o.putAway=true
     }
     if(q.talk||role==='view'||role==='browse'||q.owner?.name==='memorial')o.putAway=true
     if(role==='photo'&&!o.mobile&&o.type!==1)o=Object.assign(crew.create(n,1),{outdoor:true,party:q.party})
   }
   // Keep the luggage, ticket glass, umbrellas and paired poses free
   // to own their hands. A traveller waiting in line can read a message
   // with the second hand or nurse a coffee while the queue advances.
   const line=q.station&&q.party?.activity==='queue'
   if(window.CityWalkerProps&&!q.case&&!q.glass&&!q.talk&&!seat&&!role&&o.type!==1){
     if(q.pavementGuest==='phone'||line&&q.member%4===1||
         q.station&&q.party?.activity==='schedule'&&n%5===1){
       o.putAway=true
       o.mobile={reader:true,alpha:0,pointer:{reader:true,amount:1}}
     }else if(line&&q.member){
       const manner=q.member%4===2?2:(n&1?0:6)
       o.social={manner,hand:n&16?1:-1,motion:0,answer:0,drink:manner===2?{tumbler:true,alpha:0}:null}
     }
   }
   // Quiet observers at a bridge, sculpture or memorial keep their
   // original gaze target. Hands can rest in pockets, together at the
   // waist or on a backpack strap, with no conversational gestures.
   if(!seat&&!talk&&role==='view'&&!o.social&&!o.lead&&!o.roller&&!o.ticketGlass&&
        (o.putAway||o.lightLoad||o.type!==1&&o.type!==4&&o.type!==8)){
     const manner=[0,1,6,7,8,3][(n>>>6)%(q.owner?.name==='memorial'?5:6)]
     o.putAway=true
     o.social={manner,observer:true,hand:n&32?1:-1,motion:0,answer:0}
   }
   if(q.seatChat){
     q.seatChat.eyes[q.member]=q.ground+seat+.703*o.scale
     o.seatedLook={focus:0,pitch:0,yaw:0,answer:0,motion:0}
     if(o.type===1)o.putAway=true
   }
   if(role==='photo')o.putAway=!!o.mobile
   if(q.pairPhase!==undefined)o.pairPhase=q.pairPhase
   if(role==='reader'){o.readHeight=q.readHeight;o.putAway=true}
   if(uniform||desk||role==='vocal'||role==='keys'||role==='clerk'){
     const comedian=role==='vocal'&&(q.x+400.3)**2+(q.z+740.3)**2<2.56
     const accent=comedian?0x363a43:q.kiosk|| (q.shack?0x264131:role==='market'||role==='clerk'?0x235b45:desk?0x343942:0x82272a)
     const c=new k.T.Color()
     function dye(i,hex){c.setHex(hex);o.colors.set([c.r,c.g,c.b],i*4)}
     dye(2,q.shack?(q.n&1?0x353837:0x2b2e2b):uniform?(q.n&1?0xede7d8:0xe0ded3):role==='vocal'||role==='clerk'?accent:0x282628)
     dye(3,0x28282b);dye(4,0x27221f);dye(6,accent)
     if(uniform){
       o.colors[27]=q.shack||q.kiosk&&q.kiosk!==0x922f36||role==='market'?3:2
       if(role==='deli')o.look&=~256
       if(q.counter){
         const {counter,reach,gelato,indoor,apron,clerk}=q.counter
         o.scale=gelato?(o.type===8?1.023:1.006):(o.type===8?.976:.994)
         o.build=.96;o.look&=~256
         o.putAway=o.fixedFloor=true;o.outdoor=!indoor
         o.parkWork={counter,reach,service:true,indoor}
         if(clerk){
           o.look|=256
           dye(2,0x282a38);dye(3,0x282a38);dye(6,0x7e2638);dye(8,0xe8e3db)
           o.colors[27]=1
         }else if(gelato||apron==='canvas'){dye(2,gelato?0x933934:0x292f31);o.colors[27]=4}
         else if(apron==='forest'){dye(2,0xeee4d0);o.colors[27]=3}
         else if(apron==='red'){
           dye(2,0xf3eee9);dye(6,0xbd2b28);dye(8,0xeee9de)
           o.garment=25+(q.n&1);o.colors[11]=13;o.colors[27]=2
         }else dye(2,o.type===8?0xcbd9e4:0xded5bf)
       }
     }
     if(role==='keys'){o.scale=1.018;o.look|=256}
     if(role==='vocal')o.scale=.994
     if(role==='clerk'){o.scale=.989;o.build=.847;o.look|=256}
   }
   if(role==='keys'&&Math.abs(x-499.916)<.31&&Math.abs(z-296.867)<.31){
     o.jazz=true;o.cortile=true;o.scale=1;o.putAway=true
   }
   if(jazz){
     o.jazz=true;o.scale=role==='bass'?1.029:1;o.putAway=true
     o.flatCourt=true;o.fixedFloor=true;o.build=.928
     if(role==='drums')o.sticks=q.group?.userData.jazzSticks
     const color=new k.T.Color(role==='bass'?0x743a32:role==='drums'?0xbba990:0x292831)
     o.colors.set([color.r,color.g,color.b],8)
     color.setHex(0x241f21);o.colors.set([color.r,color.g,color.b],12)
   }
   return Object.assign(o,{x,z,seat,dining,lookTo,talk,role,dir:q.a,rest:true,flatCourt:!!q.plaza||!!q.steps||q.shoot!==undefined||q.owner?.name==='library'||q.owner?.name==='columbus'||q.owner?.name==='union'||q.owner?.name==='washington'||!!q.kiosk,fadeFar:o.meadow?meadowRange:role&&role!=='picnic'&&!o.plaza&&!q.party?31:q.poolRange||range-2,platform:q.ground-terrain(x,z),
     hand:o.meal?-o.meal.side:q.terrace?(q.terrace.side?1:-1):o.type===4?1:-1,nod:q.nod??(role==='photo'?q.shoot:role==='browse'||role==='reader'||role==='keys'?.211:role==='view'?-.048:dining?.117:talk?.019:seat?.076:.029),
     stance:(n&1?-1:1)*(q.steps?.012:.025+(n>>>9)%37*.001)})
 }
 // Check each seat and its legroom against the actual route centre
 // lines, including spread and lane offset. No pedestrian is teleported
 // around an occupied seat and no new collision is imposed on the player.
 function filter(){
   const lines=[],trees=[]
   // A few survey points coincide with trunks. Include adjacent cells
   // here so a bench near a tile boundary is tested from both sides.
   for(const c of k.world.live.values()){
     if(c.dist>range+2||!c.data?.d?.t)continue
     for(const tree of c.data.d.t)if(abs(tree[0]-cx)<=range+2&&abs(tree[1]-cz)<=range+2)trees.push(tree)
   }
   for(const r of paths.candidates?.(range)||paths.values())for(const p of r.parts||r.pieces.values()){
     const d=range+2+(p.end-p.start)*.052
     if(abs(p.x-cx)>d||abs(p.z-cz)>d)continue
     const terminal=r.site&&(r.site.name==='central'||r.site.name==='whitehall'||r.site.name==='moma'||r.site.name==='plaza'||r.site.name==='unionPavilion'||r.site.name==='wollmanDeck'||r.site.name==='martinique'||r.site.name==='bethesda')?r:null
     const width=r.passageRoom??((r.lane??.388)+(r.spread||0))
     for(const l of p.legs)lines.push(l,width+.454,terminal,!r.site&&r.id<1000000)
   }
   const park=near.some(q=>q.owner?.name==='library'&&(q.role==='picnic'||q.owner.group?.userData?.bistro?.length)&&q.ground<q.owner.Y+1)
   const steps=near.some(q=>q.steps)
   const square=near.some(q=>q.plaza&&q.party)
   const budget=steps||square?(k.eco?42:81):near.some(q=>q.plaza||q.party)?(k.eco?26:58):park?(k.eco?26:57):cap
   let count=0
   candidates:for(let q of near){
     if(q.party&&(k.steam?.blocked?.(q.x,q.z,.412)||k.shopProps?.blocked?.(q.x,q.z,.412)))continue
     const dx=sin(q.a),dz=cos(q.a)
     for(const tree of trees){
       const u=tree[0]-q.x,v=tree[1]-q.z
       if(abs(u)>1.6||abs(v)>1.6)continue
       const r=.436+min(.47,(tree[2]||.17)*.5)
       if(u*u+v*v<r*r||q.seat&&(u-.38*dx)**2+(v-.38*dz)**2<r*r)continue candidates
     }
     // The hand-guided sidewalks on Mott replace the old survey loops.
     // Use exactly the same exclusion here as for the moving pedestrians.
     const replaced=q.party&&paths.replaced?.(q.x,q.z)
     for(let j=0;j<lines.length;j+=4){
       if(replaced&&lines[j+3])continue
       const l=lines[j],r=lines[j+1],len=(l.end-l.s)*l.f
       const u=q.x-l.x,v=q.z-l.z
       if(abs(u)>len+2||abs(v)>len+2)continue
       const t=min(len,max(0,l.dx*u+l.dz*v))
       // The Oyster Bar, main hall and platform concourse share a plan.
       // Only reject seats in a walking lane on the same storey. Sample
       // its actual nearest point, as the long approaches are inclined.
       const path=lines[j+2]
       if(path&&q.owner===path.site){
         const site=path.site
         const z=path.grade==='walk'?site.p.walk(...site.toLocal(l.x+t*l.dx,l.z+t*l.dz),path.hint):path.grade
         if(Number.isFinite(z)&&abs(site.Y+z-q.ground)>1.73)continue
       }
       if((u-t*l.dx)**2+(v-t*l.dz)**2<(q.party?(r+.161)**2:r*r))continue candidates
       if(!q.seat)continue
       const a=u+.37*dx,b=v+.37*dz,s=min(len,max(0,l.dx*a+l.dz*b))
       if((a-s*l.dx)**2+(b-s*l.dz)**2<(r-.066)**2)continue candidates
     }
     for(let i=0;i<count;i++){
       const p=near[i]
       if((p.x-q.x)**2+(p.z-q.z)**2<.61**2){
         // The Bethesda drive crosses directly over its populated
         // arcade. Clear a seat only against others on the same floor.
         if(q.owner?.name==='bethesda'&&p.owner===q.owner&&abs(p.ground-q.ground)>2.04)continue
         continue candidates
       }
     }
     // A crossing may turn into a broad apron before reaching the
     // sidewalk loop. Keep the waiting line and that merge clear.
     if(q.party&&k.crossings?.lines)for(const strip of k.crossings.lines)for(const lane of strip.lanes){
       const pts=lane.pts
       for(let i=1;i<pts.length;i++){
         const p=pts[i-1],dx=q.x-p.x,dz=q.z-p.z,len=pts[i].d-p.d
         if(abs(dx)>len+1||abs(dz)>len+1)continue
         const d=max(0,min(len,dx*p.dx+dz*p.dz))
         if((dx-d*p.dx)**2+(dz-d*p.dz)**2<.874**2)continue candidates
       }
     }
     if(q.party)q.party.chosen++
     near[count++]=q
     if(count===budget)break
   }
   let complete=0
   for(let i=0;i<count;i++){
     const q=near[i]
     if(!q.party||q.party.chosen===q.party.size)near[complete++]=q
   }
   near.length=complete
 }
 function refresh(time){
   const {world}=k
   next=time+.273;cx=eye.x;cz=eye.z
   for(const q of near)if(q.o?.sticks)for(const stick of q.o.sticks)stick.visible=false
   stats.refreshes++;near.length=field.length=0
   function take(rows,owner,group){
     for(const q of rows){
       q.dist=(q.x-cx)**2+(q.z-cz)**2
       if(q.meadow){
         if(q.dist+(q.ground-eye.y)**2<meadowRange**2){
           q.owner=owner;q.group=group
           field.push(q)
         }
         continue
       }
       const limit=q.poolRange||range
       if(q.dist>limit*limit||abs(q.ground-eye.y)>limit)continue
       if(q.curb&&world.motion?.f?.down?.(q.curb[0],q.curb[1]))continue
       if(q.role&&q.role!=='picnic'&&!q.plaza&&!q.party&&(q.dist>32*32||eye.y-q.ground>(q.role==='photo'||q.role==='view'?6.3:4.24)||eye.y-q.ground<-.7))continue
       if(q.station&&owner?.name==='central'&&paths.hall===false)continue
       if(q.party)q.party.chosen=0
       if(q.seatChat)q.seatChat.seen=0
       if(q.flow&&paths.outdoors&&attendance(q)<=0){
         if(q.o)q.o.shopFade=0
         continue
       }
       q.owner=owner;q.group=group
       near.push(q)
     }
   }
   for(const c of world.live.values()){
     if(!c.detail||c.lod!==0||c.dist>range&&(c.dist>meadowRange||!window.CityPicnics?.meadowCell?.(c.id)))continue
     take(curbSeats(c),c,c.detail)
   }
   if(soho&&k.districtReady&&k.district?.visible&&abs(cx)<174+range&&abs(cz+90)<237+range)
     take(soho.rows,null,k.district)
   const piers=paths.piers
   if(piers?.root?.visible&&cx> -1430-range&&cx< -636+range&&cz> -304-range&&cz<911+range)
     take(pierGuests(piers),null,piers.root)
   if(paths.landings)for(const dock of paths.landings){
     const {owner,x,z}=dock
     if(owner.current===0&&owner.group?.visible&&(cx-x)**2+(cz-z)**2<=dock.range*dock.range)
       take(pierGuests(dock),owner,owner.group)
   }
   const avenue=window.BroadwayCycles
   if(avenue?.at&&(abs(cx+91)<range+26&&abs(cz+1896)<range+41||
      abs(cx+223)<range+22&&abs(cz+2248)<range+18)&&avenue.active()){
     const {list,group}=broadwayGuests(avenue)
     take(list,null,group)
   }
   const seats=world.parkland?.spectatorSeats?.()
   if(seats?.length){
     const {list,group}=courtGuests(seats)
     take(list,null,group)
   }
   const pine=world.parkland?.pineSeats?.()
   if(pine?.length){
     const {list,group}=pineGuests(pine)
     take(list,null,group)
   }
   for(const site of world.marks.places){
     if(site.current!==0||!site.group)continue
     const limit=site.name==='greatLawn'?meadowRange:range+(extensions[site.name]||0)
     if(site.dist>limit)continue
     take(siteSeats(site),site,site.group)
   }
   if(k.rooms)for(const room of k.rooms){
     if(room.b?.num===66&&abs(cx-room.b.x)<45&&abs(cz-room.b.z)<45)
       take(gallery(room),null,k.scene)
   }
   // Keep the performers visible from the back of the room even on
   // the smaller eco budget. The nearest patrons fill the other seats.
   const rank=q=>q.role==='chess'||q.role==='keys'||q.role==='vocal'||q.role==='drums'||q.role==='bass'||(q.shack||q.kiosk)&&q.dist<22*22?-1:q.dist
   near.sort((a,b)=>rank(a)-rank(b))
   if(near.length)filter()
   // The meadow layout is checked offline against tree trunks and paths.
   // Avoid re-testing the entire lawn against every street in the park.
   for(const q of field){
     if(!q.o)q.o=person(q)
     near.push(q)
   }
   stats.meadow=field.length
   for(const q of near){
     if(q.seatChat)q.seatChat.seen++
     if(!q.o)q.o=castGuest(q)
   }
 }
 // Share the ordinary pedestrian rig with the moving decks. The route
 // supplies a fresh world pose every frame, while face, clothing and
 // gestures belong to a permanent slot on that particular vessel.
 const travelers=new Map()
 function deckCrowd(t,offer,far){
   const seats=k.world.ferries?.passengers?.(t)
   stats.afloat=0
   if(!seats?.length)return
   let previous
   for(const b of seats){
     const id=b.id+'#'+b.index
     let o=travelers.get(id)
     if(!o){
       let n=0x953c136d
       for(let i=0;i<id.length;i++)n=imul(n^id.charCodeAt(i),16777619)>>>0
       // The last two Liberty slots are a pair on the bridge promenade.
       // The observer calls attention to the view while the other frames it.
       const lib=b.model==='statue',si=b.model==='si',i=b.index
       const pair=lib&&i>=20?(b.px<0?1:-1):0
       const photo=!b.seat&&(pair?pair>0:lib?i===2||i===14:si?i===5||i===17:false)
       // Reserve only straight, unobstructed rail segments for hands. Stay
       // clear of life rings, pilothouse windows and stair landings.
       const flank=lib&&abs(b.px)>4,stern=lib&&(i===8||i===18)
       const end=si&&abs(b.pz)>42
       const rail=!photo&&(pair||stern||flank&&i%10!==1||end&&i%9!==7)
       const talk=!!pair
       const pose={n,seat:b.seat||0,x:b.x,z:b.z,ground:b.y,a:0,talk,
         role:photo?'photo':null,shoot:photo?-.062-((n>>>8)%17)*.008:0,lookTo:(n%37-18)*.009}
       o=person(pose,previous?.type)
       // A bounded outfit reroll can miss the only mesh with a handset.
       // Replace the complete seeded wardrobe, keeping this deck pose.
       if(photo&&o.type!==1)Object.assign(o,crew.create(n,1))
       // Most visitors are outdoors for the crossing. Keep fewer matching
       // suits and no duplicate phone holders shoulder to shoulder.
       if(!photo&&(o.type===4&&(!si||n%3)||pair&&o.type===1)){
         pose.n=imul(n^0x32be08f5,0x7feb352d)>>>0
         o=person(pose,o.type)
       }
       const variation=seed((n&65535)*.01,(n>>>16)*.01)
       const offset=(variation&255)/255-.5
       const angle=pair?pair*(pair>0?.235:.2):rail?.29*offset:b.seat?.105*offset:photo?.121*offset:.65*offset
       const a={pair,angle,shift:0,normal:0,rail:0,braced:0,distance:0,
         pace:9.3+(n>>>12)%31*.131,phase:(n>>>4)%83/83,side:n&1?1:-1}
       if(pair){
         const timing=seed(b.id.length,b.id.charCodeAt(b.id.length-1))
         a.phase=(timing%203)/203
         a.pace=10.17+((timing>>>11)%23)*.087
         o.pairPhase=timing%29*.313+(pair>0?PI:0)
       }
       if(rail){
         // Absolute cap elevations, including the thickness of the handrail.
         // The central Liberty pair starts on a raised mat, which ends just
         // short of the rail. Compensate for the step down onto the bow.
         const sign=(flank?b.px:b.pz)<0?-1:1
         a.normal=flank?sign*H:sign<0?PI:0
         a.rail=flank?1.104:end?1.2325:1.145
         a.distance=pair?.491:.366+.087*offset+.048*(o.scale-.963)
         a.along=flank?(i===12?-.702:i===4?.544:0):0
         a.shift=(flank?4.88:end?43.993:stern?19.554:15.571)-abs(flank?b.px:b.pz)-a.distance
         a.braced=pair?1:((variation>>>18)%3===0?2:angle<0?1:-1)
         a.cx=cos(angle);a.sx=sin(angle)
         a.spread=.182+((variation>>>12)%11)*.007
         o.putAway=true
       }
       o.voyage=a
       o.flatCourt=true;o.afloat=id
       o.fadeFar=min(65,far)
       if(!photo&&(n%3!==0||b.seat))o.putAway=true
       if(!b.seat)o.stance=(n&4?1:-1)*(.034+(pair?.015:.061)*o.relax)
       travelers.set(id,o)
     }
     previous=o
     const a=o.voyage
     if(a.rail){
       const yaw=b.heading+a.normal
       k.world.ferries?.visitor?.(b.id,b.index,b.px+sin(a.normal)*a.shift+cos(a.normal)*a.along,
         b.pz+cos(a.normal)*a.shift-sin(a.normal)*a.along)
       const dx=sin(yaw),dz=cos(yaw)
       o.x=b.x+dx*a.shift+dz*a.along;o.z=b.z+dz*a.shift-dx*a.along
       o.dir=yaw+a.angle
     }else{
       o.x=b.x;o.z=b.z;o.dir=(a.pair?b.heading:PI-b.yaw)+a.angle
     }
     o.platform=b.y-(a.rail&&a.pair?.033:0)-terrain(o.x,o.z)
     stats.afloat++
     offer(o)
   }
 }
 // Rotating restaurant guests are indexed by physical table position.
 // The venue supplies the current pose. Keep the same cut, dress and pair
 // conversation as the floor completes a turn or the car changes levels.
 const diners=new Map()
 function revolving(t,offer){
   const poses=window.MarquisDiners?.(eye)
   if(!poses?.length)return
   for(const b of poses){
      const n=b.index
      let o=diners.get(n)
      if(!o){
        const shade=seed(n+1,9178)
        o=person({n:shade,a:b.heading,x:b.x,z:b.z,ground:b.y,seat:b.seat,dining:!b.pianist,
          lookTo:b.pianist?0:(shade%299)*.001-.149,role:b.pianist?'keys':'diner',talk:!b.pianist})
        o.fixedFloor=o.enclosed=o.putAway=true
        if(b.pianist){o.jazz=true;o.lounge=true;o.scale=1.003}
        else o.pairPhase=(n%2?PI:0)+2.18*(n>>1)
        o.aisle='marquisDiners'
        diners.set(n,o)
      }
      o.x=b.x;o.z=b.z;o.dir=b.heading;o.seat=b.seat
      o.platform=b.y-terrain(o.x,o.z)
      stats.seated++;stats.tables++;offer(o)
   }
 }
 // Occupants use the same sampled car transform as the rider. Keep
 // each person's wardrobe and reading/idle phases through the tunnel.
 const commuters=new Map()
 // Island frame in metres, +X along the departing J and +Z toward its
 // doors. Each mark has unobstructed sidestep headings in degrees. Sitters
 // are centred between the armrests of the actual back-to-back benches.
 const canalMarks=[
   [-31.14,2.394,.265,4,[45,90,135,-180,-135,-90,-60]],[-24.15,-2.487,2.781,0,[60,90,120,-180,-135,-90,-60]],
   [-19.74,2.468,-.472,3,[0,60,90,-120,-90,-45]],[-12.84,2.594,.305,1,[45,90,135,-180,-135,-90]],
   [-10.33,-2.53,3.685,2,[60,90,120,-165,-150]],[-7.894,2.232,.68,5,[0,30,135,-180,-135,-90,-45]],
   [-3.327,2.568,.576,0,[0,30,-165,-135,-90]],[1.04,-2.701,3.663,8,[45,135,-90,-45]],
   [4.276,2.715,-.814,2,[90,135,165,-135,-90]],[7.71,2.532,-.495,3,[0,60,90,120]],
   [9.47,-2.371,-2.799,0,[0,45,90,135,-135,-90,-45]],[12.758,2.875,-.56,1,[90,135,-180,-135]],
   [13.029,-2.628,3.284,5,[15,45,90,-120,-90,-45]],[19.437,2.361,.624,8,[15,45,90,135,-180,-135,-90,-45]],
   [23.59,-2.42,-2.85,4,[0,45,90,120,-120,-90,-45]],[28.598,2.579,.167,0,[15,45,90,135,-180,-135,-90]],
   [35.648,2.365,-.534,3,[45,90,120,-90,-45]],
   [-35.55,-.26,PI,1],[-17.23,.26,0,4],[18.58,.26,0,0],[20.24,-.26,PI,1],[38.56,.26,0,8]
 ]
 const boweryMarks=[
   [-19.28,-1.428,3.55,2,[0,45,90]],[-10.539,-1.518,.597,1,[0,45,90,-180]],
   [-12.913,1.566,.482,4,[90,135,-180]],[-8.18,-1.443,3.913,0,[0,45,135,-30]],
   [-5.514,1.584,-.251,5,[-180,-135,-75]],[-1.189,1.565,-.379,8,[0,135,-180,-150,-30]],
   [3.38,-1.481,3.372,1,[0,45,105,-180,-150,-30]],[7.735,1.42,-.42,2,[0,90,135,-180]],
   [8.115,-1.529,3.607,4,[0,30,-135,-45]],[12.47,1.783,-.614,0,[135,-180,-150,-30]],
   [19.343,1.44,.374,3,[45,90,135,-180,-150]],[25.893,-1.453,3.023,5,[0,45,90,150,-180,-135,-90,-45]],
   [29.97,1.559,.49,1,[0,45,90,135,-180,-135,-90,-45]],
   [22.31,.266,0,1],[23.505,-.266,PI,0],[40.621,.266,0,8]
 ]
 // The station retains the same travellers in the same coach frame as
 // the player. There is no platform job in an exterior street tile.
 let island
 const unitRamp=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 function commuter(index,style,seat,a,p,u,v){
   const n=seed(index+19,8713)
   const o=person({n,a:p.a+a,x:p.x+u*p.c+v*p.s,z:p.z-u*p.s+v*p.c,ground:p.y-.014,seat,
     lookTo:(n%131-65)*.004,outfit:style,nod:(n%61-28)*.004})
   o.enclosed=o.fixedFloor=o.flatCourt=true;o.aisle='metroNorth'
   o.fadeFar=k.eco?32:41;o.jIndex=index
   if(style===1)o.lightLoad=false
   if(index<2970){
     // Keep shoulders and luggage inside the 1.27m clear door opening.
     o.putAway=true;o.build=min(o.build||1,.964);o.scale=min(o.scale,1.008)
   }
   return {index,o,u,v,angle:a,atU:u,atV:v,dir:a,amount:0,hold:0}
 }
 function baySteps(canal,s){
   return canal?[0,s*15,-s*60,-s*90,-s*105]:[0,s*15,-s*75,-s*90,-s*135,180]
 }
 function enterIsland(p,previous){
   const id=p.id,canal=id==='subway',front=canal?4.127:2.887
   const waiting=[],local=[],aboard=[]
   let index=canal?2970:3010
   for(const [x,z,a,style,slots] of (canal?canalMarks:boweryMarks)){
     const r=commuter(index++,style,slots?0:(canal?.5015:.4825),a,p,x-9.16,z-front)
     r.slots=slots
     waiting.push(r)
   }
   for(let j=0;j<2;j++){
     const side=j?-1:1,door=j?-25.19:6.87
     const r=commuter((canal?2960:2962)+j,canal?(j?5:2):(j?0:3),0,side*.43,p,door-side*.92,canal?-1.723:-1.519)
     r.from=id;r.car=4-j;r.door=door;r.side=side;r.mode='queue'
     r.slots=baySteps(canal,side)
     local.push(r)
   }
   // Service changes platforms behind the tunnel lining. Preserve riders
   // and their gait, discard the previous station's stationary commuters.
   const incoming=previous?.local.filter(r=>r.mode==='aboard'&&r.from!==id)||[]
   k.jDoorRiders=aboard
   return {id,p,waiting,local,incoming,aboard}
 }
 function standClear(r,clock,dt,x,z){
   const dx=x-r.atU,dz=z-r.atV
   const d2=dx*dx+dz*dz
   if(d2>12&&!r.amount)return r.angle
   const {vx,vz,pace}=island,cross=dx*vz-dz*vx
   const approach=(r.from&&r.from!==island.id?-1:1)*(dx*vx+dz*vz)
   const near=d2<2.64||d2<.481*pace&&approach<0&&cross*cross<.45*pace
   if(near&&!r.amount){
     // Pick the nearest clear step across the player's projected path.
     // A slight bias away prevents walking face-first into an oncomer.
     let best=Infinity
     for(const deg of r.slots){
       const u=sin(deg*PI/180),v=cos(deg*PI/180)
       const dot=dx*u+dz*v,score=abs(dot+.118)
       if(score<best){best=score;r.du=.742*u;r.dv=.742*v}
     }
   }
   if(near)r.hold=clock+1.33
   if(r.amount===0&&clock>=r.hold)return r.angle
   // A measured refuge with hysteresis, never step back into a follower.
   const away=clock<r.hold||near&&r.amount>.3
   r.amount=away?min(1,r.amount+dt*1.906):max(0,r.amount-dt*1.104)
   const a=unitRamp(r.amount)
   r.u=r.atU+a*r.du;r.v=r.atV+a*r.dv
   const o=r.o
   o.clearance=.269*a
   o.yieldSide=r.du*cos(r.angle)-r.dv*sin(r.angle)>0?1:-1
   return r.angle+o.yieldSide*(away?.625:-.338)*sin(PI*r.amount)
 }
 function emitJ(r,p,y,a,dt,fade,offer){
   const o=r.o
   const x=p.x+r.u*p.c+r.v*p.s,z=p.z-r.u*p.s+r.v*p.c
   if(!o.seat&&(r.wasU==null||dt>0)){
     // Only accumulate a stride from distance walked relative to the
     // coach. A turn, a station swap or the train rolling adds no steps.
     const du=r.u-(r.wasU??r.atU),dv=r.v-(r.wasV??r.atV)
     const d=Math.sqrt(du*du+dv*dv),pace=dt>0?min(1.82,d/dt):0
     o.gait=(o.gait+d/o.stride)%1;o.v=pace
     o.walkWeight=unitRamp(pace/1.197)
     o.rest=r.from?false:d<.0001
     if(r.dir!==a){
       const turn=Math.atan2(sin(a-r.dir),cos(a-r.dir))
       r.dir+=min(4.69*dt,max(-4.69*dt,turn))
     }
     r.wasU=r.u;r.wasV=r.v
   }
   o.x=x;o.z=z;o.dir=p.a+r.dir
   o.platform=y-terrain(x,z);o.shopFade=fade
   stats.byPlatform++
   if(o.seat)stats.seated++;else if(o.rest||o.walkWeight<.02)stats.idle++
   offer(o)
 }
 function exchangeJ(r,p,train,clock,dt,fade,offer){
   if(r.mode==='gone')return
   const dx=eye.x-p.x,dz=eye.z-p.z,x=dx*p.c-dz*p.s,v=dx*p.s+dz*p.c
   const side=r.side,canal=p.id==='subway',start=canal?-1.723:-1.519
   let a=r.angle,base=p
   if(r.mode==='queue'||r.mode==='landed')a=standClear(r,clock,dt,x,v)
   const inbound=p.id!==r.from
   if(train&&train.doors>.999&&abs(train.d)<.001&&
       (inbound?r.mode==='aboard':r.mode==='queue'&&r.amount===0)){
     const m=k.railRide?.motion
     const busy=m?.localSubway&&m.car===r.car&&abs((m.exitDoor??m.side*m.end)-side*6.87)<.2
     // Keep the player's chosen bay free. Last call is early enough to
     // finish a complete crossing before either set of leaves can move.
     // Before the player picks a door leave enough space for a 5.9 m/s
     // sprint. Once committed, other doorways can board in parallel.
     const reserve=m?.localSubway||inbound?3.44:14.72
     if(!busy&&abs(x-r.door)>reserve&&train.phase>=(inbound?(side>0?24.54:25.02):side>0?25:26.14)&&train.phase<(inbound?42.08:40.66)){
       r.mode=inbound?'off':'on';r.start=clock
     }
   }
   if(r.mode==='on'||r.mode==='off'){
     const on=r.mode==='on',t=min(1,max(0,(clock-r.start)/(side>0?3.67:3.91)))
     const w=(t<.1?5*t*t:t>.9?.9-5*(1-t)*(1-t):t-.05)/.9
     r.v=start+(2.455-start)*(on?w:1-w)
     const turn=min(1,max(0,(-.335-r.v)/(-.335-start)))
     r.u=r.door-.92*side*unitRamp(turn)
     a=side*Math.atan(.92*6*turn*(1-turn)/(-.335-start))
     if(on)a+=side*(PI-.19)*unitRamp((t-.849)/.17)
     else a+=side*PI
     if(t===1){
       r.mode=on?'aboard':'landed'
       r.angle=side*(on?PI-.19:PI+.436)
       if(!on){r.atU=r.u;r.atV=r.v;r.slots=baySteps(canal,side)}
     }
   }
   if(r.mode==='aboard'){
     // Pass through the same end curtain as the seated roster. No
     // repeated boarding when the ambient train wraps its service cycle.
     if(!train||abs(train.d+9.16+r.u)>p.ends+1.1){r.mode='gone';return}
     base=train.pose
   }
   if(r.v>-.4)island.aboard.push(r)
   const lip=unitRamp((r.v+1.04)/.31),threshold=unitRamp((r.v+.14)/.19)
   const floor=p.y-.014+lip*((canal?.021:.014)*(1-threshold)+.014*threshold)
   if(fade>.001||r.mode==='aboard')emitJ(r,base,floor,a,dt,r.mode==='aboard'&&k.subTrain.active?1:fade,offer)
 }
 function platformLife(clock,offer,service){
   const train=service?.current,p=train?.pose
   if(!p||k.flying||!service.active&&(abs(eye.y-p.y)>5.89||abs(eye.x-p.cx)>114||abs(eye.z-p.cz)>114)){
     if(island){island.aboard.length=0;island=null;delete k.jDoorRiders}
     return
   }
   const frame=service.platform(p.id,p.id)
   if(!island||island.id!==p.id)island=enterIsland(frame,island)
   const dt=max(0,min(.214,clock-(island.last??clock)))
   island.last=clock;island.aboard.length=0
   const dx=eye.x-frame.x,dz=eye.z-frame.z,x=dx*frame.c-dz*frame.s,v=dx*frame.s+dz*frame.c
   // Limit the anticipation to a human sprint, even across camera cuts.
   const vx=dt>0?(x-(island.x??x))/dt:0,vz=dt>0?(v-(island.v??v))/dt:0
   island.x=x;island.v=v;island.vx=vx;island.vz=vz
   island.pace=min(36,vx*vx+vz*vz)
   const fade=service.active?1-unitRamp((train.sealed-.17)/.756):1-unitRamp((abs(eye.y-p.y)-3.57)/2.32)
   if(fade>.001&&service.ready(p.id)){
     for(const r of island.waiting){
       const a=r.o.seat?r.angle:standClear(r,clock,dt,x,v)
       if(abs(r.u-x)<r.o.fadeFar+1)emitJ(r,frame,frame.y-.014,a,dt,fade,offer)
     }
   }
   for(const r of island.local)exchangeJ(r,frame,train.from===r.from?train:null,clock,dt,fade,offer)
   for(const r of island.incoming){
     const home=service.platform(p.id,r.from)
     const q=train.from===r.from?train:service.secondary
     exchangeJ(r,home,q?.from===r.from?q:null,clock,dt,fade,offer)
   }
 }
 function railCrowd(clock,offer){
   stats.byRail=0
   const poses=k.railRide?.passengers?.(clock)
   stats.byPlatform=0
   if(k.subTrain?.current||island)platformLife(clock,offer,k.subTrain)
   if(!poses?.length)return
   let last
   for(const b of poses){
     let o=commuters.get(b.index)
     if(!o){
       const n=seed(b.index+19,8713)
       o=person({n,a:b.dir,x:b.x,z:b.z,ground:b.y,seat:b.seat,lookTo:(n%97-48)*.003},last?.type)
       o.fixedFloor=o.enclosed=o.flatCourt=true
       o.aisle='metroNorth'
       o.build=Math.min(o.build||1,.954)
       o.scale=Math.min(o.scale,1.024)
       o.fadeFar=41
       commuters.set(b.index,o)
     }
     o.x=b.x;o.z=b.z;o.dir=b.dir;o.seat=b.seat
     o.platform=b.y-terrain(o.x,o.z)
     last=o
     stats.byRail++
     if(b.seat)stats.seated++;else stats.idle++
     offer(o)
   }
 }
 let salon
 function attendance(q){
   const a=paths.outdoors
   return a.fade(a[q.flow]*(1-a.rain*(q.rainLoss||0)),q.ticket,q.o)
 }
 function collect(t,offer,far){
   standing.length=social.length=0
   if(!k.world?.live)return
   const clock=Number.isFinite(t)?t:0
   if(clock>=next||clock<next-.29||(eye.x-cx)**2+(eye.z-cz)**2>16)refresh(clock)
   stats.seated=stats.idle=stats.tables=0
   deckCrowd(clock,offer,far)
   railCrowd(clock,offer)
   if(window.MarquisDiners)revolving(clock,offer)
   if(window.PlazaPalmCourt?.toSite&&window.CityTeaService){
     salon??=window.CityTeaService(k,person)
     salon?.collect(clock,offer,stats)
   }
   for(const q of near){
     if(q.owner&&(q.owner.detail||q.owner.group)!==q.group||!q.group.visible)continue
     if(q.flow&&paths.outdoors){
       q.o.shopFade=attendance(q)
       if(!q.o.shopFade)continue
       q.o.wet=q.station||q.sheltered?0:paths.outdoors.rain
     }
     if(q.party){exchange(q,clock);standing.push(q.o)}
     else if(q.seatChat){
       if(q.seatChat.seen===q.seatChat.size)exchange(q,clock)
       else{
         // An edge-of-budget visitor can still look over the square.
         q.o.chatWeight=q.o.glance=q.o.seatedLook.focus=0
         q.o.nod=q.nod
       }
     }
     if(q.o?.sticks)for(const stick of q.o.sticks)stick.visible=false
     if(q.seat)stats.seated++;else stats.idle++
     if(q.dining)stats.tables++
     const o=q.o
     if(o.table){
       const {site,seat}=o.table
       const r=site.p.reach?.(clock,seat)
       if(r&&r[3]>.0001){
         const [x,z]=site.toWorld(r[0],r[1])
         o.play={x,z,y:r[2],amount:r[3]}
       }else o.play=null
     }
     // The ambient crowd also includes seated guests behind the camera.
     // Standing groups are already counted by the pedestrian query.
     if(o.seat&&!o.party&&!o.enclosed&&(o.talk||o.dining||o.plaza))social.push(o)
     offer(o)
   }
 }
 return {collect,stats,destroy(){
   if(island&&k.jDoorRiders===island.aboard)delete k.jDoorRiders
   island=null
   salon?.dispose();salon=null;soho=null
   diners.clear();travelers.clear();standing.length=social.length=near.length=field.length=0
   if(k.diningSeat===diningSeat)delete k.diningSeat
   if(crew.streetGuests===streetGuests)delete crew.streetGuests
 },standing,social,curbOccupied,castWalker}
}
})()


})()
;
// city/sheds.js
;// Temporary sidewalk protection. Sites are a strict subset of active BIN
// matches, not every permit. Rebuild from sources/sheds.cjs --write.
;(()=>{
'use strict'
const {cos,sin,abs,hypot,PI,min,max,floor,round,ceil}=Math
// [BIN, wall x,z, outward yaw, length, sidewalk depth, job, address, age]
// BEGIN DOB
// 12/21/2026 daily active permits
const sites=[
 [1083631,-405.27,-3080.81,-3.07888,24,3.36,"M01445830-I1","10 West 33rd Street",118],
 [1043853,143.27,-5509.7,-1.50384,14.29,3.36,"M00997919-I1","1059 3rd Avenue",1048],
 [1028139,-1431.17,-5593.07,-3.07319,7.06,3.08,"M01395177-I1","10 West 65th Street",222],
 [1052384,76.36,-8784.22,-3.07781,18.28,2.94,"M00691360-I1","232 East 103rd Street",1670],
 [1004066,1957.93,-311.41,-2.95507,7.22,2.66,"M01308713-I1","285 Delancey Street",348],
 [1026319,-1702.67,-3640.67,-3.07644,19.5,2.6,"M01380871-I1","450 West 41st Street",263],
 [1010417,-1189.63,-514.87,-2.36336,10.5,3.64,"M01219510-S1","180 Christopher Street",100],
 [1013629,-1446.99,-3420.25,-3.07731,14.31,2.6,"M01384076-I1","350 West 38th Street",163],
 [1020565,641.92,-2270.15,-3.07963,11.33,3.22,"M01342484-I1","316 East 22nd Street",347],
 [1007106,-216,99.86,-1.57333,10.74,3.08,"M01361853-I1","26 Thompson Street",293],
 [1091983,-132.12,-3267.43,-3.07147,11.62,2.8,"M01210503-I1","38 East 35th Street",480],
 [1024748,-1230.21,-4159.11,-3.08123,7.22,2.74,"M01272415-I1","268 West 47th Street",479],
 [1001064,-184.62,1758.66,-1.29596,13.37,5.88,"M01415411-I1","90 West Street",192],
 [1015174,-900.41,-2871.13,-1.50765,7.79,5.32,"M00579513-I1","371 7th Avenue",1948],
 [1008419,170.93,-644.86,-1.57862,7.85,3.36,"M00726809-I1","648 Broadway",1690],
 [1043163,-121.06,-6569.09,-3.08307,7.21,3.5,"M01071138-I1","136 East 76th Street",900],
 [1010290,-713.97,96,-1.13751,7.22,2.6,"M01381799-I1","497 Greenwich Street",261],
 [1036151,-52.93,-3774.11,-1.50914,20.41,4,"M01427046-I1","125 Park Avenue",165],
 [1040055,528.89,-5238.7,-3.07827,16.19,2.94,"M01471025-I1","340 East 59th Street",67],
 [1057175,-2512.32,-8570.34,-1.50431,9.53,2.66,"M01192418-I1","300 Riverside Drive",622],
 [1076141,-849.82,-2344.82,-3.07835,7.06,2.94,"M01468668-S1","160 West 24th Street",41],
 [1087068,-917.88,-2340.64,-3.07813,7.69,2.6,"M01194474-S1","200 West 24th Street",241],
 [1081164,-129.8,-4994.85,-1.50869,19.81,3.36,"M01472851-I1","445 Park Avenue",32],
 [1036903,-134.57,-5071.24,-1.50696,13.1,3.36,"M00914145-I1","465 Park Avenue",1217],
 [1003086,436.63,218.02,-1.44203,12.47,2.74,"M01355472-I1","143 Baxter Street",114],
 [1087720,-2364.22,-5416.66,-1.70702,21.75,3.22,"M01452126-I1","80 Riverside Boulevard",111],
 [1008117,-578.66,-287.19,-1.1149,7.69,4.76,"M00997942-I1","180 Varick Street",1054],
 [1076166,609.66,-3549.98,-3.08841,7.06,2.6,"M01391969-I1","330 East 38th Street",114],
 [1028232,-1470.12,-5749.7,-3.07782,11.62,2.8,"M01379160-I1","30 West 67th Street",241],
 [1002341,195.47,350.72,2.9516,16.02,5.6,"M01499701-I1","276 Canal Street",9],
 [1032528,-1899.64,-7847.75,-3.07784,11.52,3.08,"M01458365-I1","134 West 93rd Street",68],
 [1056602,-2321.1,-8792.51,-3.07277,7.22,3.22,"M00825023-I1","248 West 105th Street",1405],
 [1051411,-996.16,-9448.58,-3.07835,8.7,2.8,"M01184526-I1","50 West 112th Street",664],
 [1057033,-2213.74,-9530.93,-3.08029,11.76,3.44,"M01432023-I1","508 West 114th Street",157],
 [1057209,-2521.99,-8730.11,-1.50463,7.22,3.08,"M01400794-I1","320 Riverside Drive",65],
 [1045154,348.86,-6599.42,-3.08509,17.25,2.94,"M00931319-I1","332 East 76th Street",1195],
 [1015131,-821.33,-2739.98,-3.0789,8.15,2.74,"M01411174-I1","146 West 29th Street",198],
 [1002802,-490.4,485.25,-2.69434,13.9,2.66,"M01459942-I1","11 Hubert Street",89],
 [1015049,-706.21,-2590.1,-3.07851,12.06,2.6,"M01399124-S1","114 West 27th Street",142],
 [1001245,166.12,1421.08,-1.58999,12.75,4.9,"M01176822-I1","222 Broadway",682],
 [1091745,-1016.47,-277.28,-2.69854,24,2.6,"M01034899-I1","80 Clarkson Street",971],
 [1030738,-2150.29,-6360.21,-3.07772,13.77,3.22,"M01302911-I1","240 West 75th Street",416],
 [1085725,-1605.05,-7866.38,-3.07823,9.46,3.36,"M01186590-I1","36 West 93rd Street",655],
 [1030847,-2185.64,-6438.7,-3.08041,15.09,3.22,"M01391643-I1","252 West 76th Street",230],
 [1017190,-348.17,-3386.67,-1.50706,20.42,3.92,"M00806074-I1","401 5th Avenue",1439],
 [1017191,-350.54,-3446.08,-1.50774,11.29,5.32,"M01443792-I1","411 5th Avenue",129],
 [1024926,-1378.87,-3739.43,-3.07511,7.22,4.34,"M00733235-I1","330 West 42nd Street",1656],
 [1056646,-2317.52,-8965.17,-3.0795,10.1,3.08,"M01437846-I1","272 West 107th Street",139],
 [1091866,-2069.64,-7438.02,-3.06691,7.22,2.94,"M01200286-I1","200 West 88th Street",548],
 [1017089,-180.08,-3163.27,-1.51261,7.22,4.2,"M00959755-I1","183 Madison Avenue",1133],
 [1036219,60.37,-4300.93,-1.50879,20.41,2.6,"M01038041-I1","511 Lexington Avenue",962],
 [1064255,-3093.47,-14560.22,-1.2877,13.79,4.76,"M00794680-I1","386 Fort Washington Avenue",1585],
 [1064292,-3126.72,-14586.77,1.85474,17.25,5.32,"M00298114-I1","395 Fort Washington Avenue",2525],
 [1036441,51.28,-4448.75,-1.50894,24,2.66,"M00605550-I1","541 Lexington Avenue",1879],
 [1030378,-2065.72,-6030.29,-3.07915,15,3.08,"M01410723-I1","228 West 71st Street",198],
 [1048335,-313.61,-7913.15,-1.5105,7.22,2.74,"M01483767-I1","1165 Park Avenue",41],
 [1036174,77.15,-4035.04,-1.51058,7.06,2.6,"M01390663-I1","441 Lexington Avenue",237],
 [1034814,-672.87,-4831.82,-3.07873,15.61,2.8,"M00910887-S2","60 West 55th Street",544],
 [1030522,-2079.57,-6203.03,-3.07887,11.52,3.36,"M00660063-I1","240 West 73rd Street",1802],
 [1001839,166.82,630.84,-1.57421,7.7,3.78,"M00977206-I1","354 Broadway",1059],
 [1044853,345.12,-6182.65,-3.07432,20.42,3.22,"M01409374-I1","300 East 71st Street",185],
 [1017815,153.34,-1786.89,-3.06906,9.38,4.2,"M01222910-I1","116 East 16th Street",587],
 [1063559,-2946.52,-14534.81,-1.22831,20.42,5.04,"M00900787-I1","4162 Broadway",1262],
 [1057807,-1334.7,-10398.98,-3.0748,16.02,2.74,"M01235611-I1","158 West 124th Street",562],
 [1022549,713.11,-3534.16,-1.50716,16.62,2.6,"M00837231-I1","660 1st Avenue",1389],
 [1086174,-702.08,1246.02,-1.13773,9.43,3.92,"M01367089-I1","20 River Terrace",151],
 [1085929,-705.97,1130.71,-3.10603,7.94,2.74,"M01388061-I1","212 Warren Street",247],
 [1040751,-461.47,-5218.11,-1.50789,11.62,5.74,"M01216517-I1","781 5th Avenue",586],
 [1031765,-1751.84,-6801.21,-3.07687,7.22,2.8,"M08026291-I1","102 West 80th Street",1507],
 [1000827,427.96,1903.43,-3.13071,24,4.06,"M01195013-I1","55 Wall Street",634],
 [1048915,-8.48,-7925.19,-1.50704,8.25,3.36,"M01421990-I1","1651 3rd Avenue",62],
 [1024909,-1230.41,-5021.23,-1.12121,7.22,5.6,"M00975439-I1","1790 Broadway",1102],
 [1077914,93.29,-1490.38,-1.17832,11.62,3.22,"M01457033-I1","832 Broadway",74],
 [1017597,-211.16,-3637.45,-1.50438,7.22,3.5,"M01485348-I1","275 Madison Avenue",37],
 [1017231,-205.11,-3547.54,-1.50827,24,3.36,"M08043372-I1","261 Madison Avenue",1489],
 [1006511,634.98,-1643.13,-3.07687,8.25,6.16,"M00827310-I1","310 East 14th Street",1404],
 [1002154,-183.45,553.93,-1.1301,15.24,5.04,"M01337494-I1","6 Varick Street",334],
 [1002017,-210.88,604.64,-2.69552,11.88,3.08,"M01321024-S3","139 Franklin Street",163],
 [1046856,-411.13,-7463.01,-3.07662,7.06,3.08,"M01417420-I1","50 East 87th Street",180],
 [1014417,-1139.12,-3203.73,-3.07774,21.46,2.6,"M00868021-I1","254 West 35th Street",1056],
 [1001126,589.51,1611.1,2.79416,15,2.74,"M01457134-I1","116 John Street",33],
 [1001971,-45.71,597.85,-3.1112,7.9,2.88,"M00719982-I1","101 Franklin Street",1707],
 [1054382,-218.55,-10229.34,-3.07906,7.22,3.92,"M00619903-I1","170 East 121st Street",1879],
 [1059061,-1757.58,-9845.52,-1.51208,10.5,4.2,"M01471542-I1","400 Manhattan Avenue",67],
 [1000436,-352.85,1880.91,-2.8614,13.43,3.78,"M01493554-S1","300 Albany Street",23],
 [1050770,828.67,-6964.63,-3.07852,16.02,3.22,"M01275691-I1","518 East 80th Street",482],
 [1057494,-1123.84,-10012,-3.08304,7.06,2.8,"M01320076-I1","100 West 119th Street",394],
 [1079839,513.78,-1240.48,-3.08221,18.23,3.22,"M01183481-I1","220 East 9th Street",661],
 [1025145,-1342.55,-4311.3,-3.07698,14.23,2.88,"M01204078-I1","304 West 49th Street",627],
 [1016110,-252.01,-1873.32,-1.50673,16.02,4.9,"M01081287-I1","101 5th Avenue",887],
 [1016139,-158.4,-1917.24,-3.07692,21.02,3.08,"M00532619-I1","18 East 18th Street",2027],
 [1014992,-798.57,-2426.92,-3.07837,7.22,2.88,"M01412069-I1","146 West 25th Street",166],
 [1015000,-875.56,-2477.8,-1.50783,12.75,5.6,"M01367986-I1","275 7th Avenue",277],
 [1035733,-226.57,-4780.29,-3.07876,15.46,3.08,"M01261741-I1","60 East 54th Street",494],
 [1063365,-2817.09,-13436.3,-1.29241,8.25,4.48,"M01368823-I1","86 Fort Washington Avenue",264],
 [1011689,-1198.49,-1433.38,-2.5836,16.8,4.06,"M00911997-I1","2 Gansevoort Street",1237],
 [1037546,406.47,-3852.07,-3.07926,24,5.04,"M00606441-I1","220 East 42nd Street",1894],
 [1082387,282.44,-8557.3,-3.07892,9.37,3.5,"M01180026-I1","326 East 100th Street",670],
 [1088912,-527.06,-9398.24,-3.06854,21.75,3.08,"M01208700-I1","64 East 111th Street",613],
 [1047654,-19.66,-7234.2,-3.07464,20.42,2.6,"M01470331-I1","160 East 84th Street",68],
 [1061861,-2338.4,-11846.2,-1.9186,7.32,5.32,"M00829951-I1","135 Hamilton Place",1402],
 [1008985,328.62,-1461.04,-3.06855,8.89,3.02,"M01140428-S2","130 East 12th Street",193],
 [1034228,-460.64,-4048.38,-3.07844,21.71,3.08,"M01476914-I1","2 West 45th Street",40],
 [1034264,-581.73,-4120.71,-3.07745,18.4,2.74,"M00302707-I1","38 West 46th Street",2501],
 [1014646,-748.17,-1805.15,-3.07803,11.49,2.74,"M00997019-I1","138 West 17th Street",1055],
 [1037568,235.12,-4054.53,-1.50448,8.25,3.64,"M01371145-I1","711 3rd Avenue",278],
 [1018326,228.76,-2964.02,-3.09088,24,2.6,"M00642359-I1","142 East 31st Street",1840],
 [1076267,-204.34,-4622.15,-3.0747,20.45,3.08,"M01297786-S3","38 East 52nd Street",313],
 [1016079,-244.01,-1756.28,-1.50212,7.12,5.32,"M01241459-I1","79 5th Avenue",545],
 [1014509,-1135.26,-3597.05,-3.0795,10.5,3.22,"M01458398-I1","250 West 40th Street",97],
 [1040935,-309.71,-5504.29,-3.06963,12.13,2.94,"M01447445-I1","26 East 63rd Street",111],
 [1083986,-1035.84,-11633.22,-3.07826,24,3.36,"M01254017-I1","50 West 139th Street",517],
 [1015398,-383.21,-1827.89,-3.0801,8.98,3.22,"M08019488-I1","20 West 17th Street",1522],
 [1016944,-248,-2854.84,-3.0781,20.96,2.8,"M01184156-I1","10 East 30th Street",667],
 [1046830,-507.93,-7364.92,-3.07976,8.25,4.34,"M01429955-I1","12 East 86th Street",131],
 [1088406,543.81,-6244.57,-1.52148,10.5,4.34,"M01467284-I1","1330 1st Avenue",80],
 [1012299,-1772.21,-2038.52,-3.07675,24,2.8,"M01355361-I1","510 West 21st Street",118],
 [1046412,783.54,-6788.26,-3.07609,7.21,3.08,"M01470171-I1","508 East 78th Street",65],
 [1063764,-2735.48,-15219.52,-3.07878,18.16,4.62,"M01440444-I1","560 West 185th Street",136],
 [1016896,-301.59,-2675.21,-1.51538,13.29,5.88,"M00706726-S1","245 5th Avenue",219],
 [1056913,-2316.14,-9284.92,-3.07482,9.37,3.22,"M01386349-I1","528 West 111th Street",247],
 [1016157,-261.11,-2032.94,-1.5048,9.5,5.6,"M01401046-I1","125 5th Avenue",220],
 [1026875,-1841.83,-4917.74,-3.08263,7.06,4.2,"M08015728-I1","458 West 57th Street",1536],
 [1080950,-1640.16,-4531.44,-3.07828,12.75,2.94,"M01341727-I1","416 West 52nd Street",342],
 [1015901,-429.66,-3327.68,-3.07329,8.86,2.6,"M01343223-I1","8 West 36th Street",334],
 [1042465,20.34,-5843.73,-3.0815,8.55,3.08,"M08046613-I1","136 East 67th Street",1479],
 [1036152,43.74,-3829.18,-3.07939,8.25,4.9,"M00384872-I1","122 East 42nd Street",2294],
 [1047662,-175.66,-7223.95,-3.08621,7.99,3.36,"M01209762-I1","124 East 84th Street",615],
 [1015587,-533.68,-2364.98,-3.07712,7.33,2.88,"M01398635-I1","40 West 24th Street",214],
 [1019906,395.5,-2817.32,-3.07954,7.23,2.6,"M00441468-I1","216 East 29th Street",2189],
 [1063370,-2837.56,-13508.98,-1.29308,7.06,4.62,"M01451473-I1","106 Fort Washington Avenue",83],
 [1015217,-915.63,-3111.37,-1.50714,11.62,4.76,"M01481910-I1","435 7th Avenue",12],
 [1052765,285.13,-9037.61,-3.0716,7.22,4.34,"M01255956-I1","340 East 106th Street",522],
 [1052774,205.49,-9032.02,-3.07508,8.23,5.04,"M01181002-I1","312 East 106th Street",643],
 [1038915,482.78,-4347.2,-3.07797,24,3.22,"M01094903-I1","310 East 48th Street",859],
 [1024832,-1259.83,-4715.07,-3.08072,11.85,2.6,"M01025561-I1","260 West 54th Street",999],
 [1024842,-1210.67,-4718.06,-3.08055,7.06,2.8,"M01287971-I1","250 West 54th Street",459],
 [1056466,-2301.66,-8394.06,-3.08361,21.75,2.6,"M01476744-I1","250 West 100th Street",51],
 [1015263,-906.73,-3454.3,-3.07993,24,2.6,"M01083334-I1","150 West 38th Street",877],
 [1081831,-2575.58,-12144.35,-1.50676,13.23,5.96,"M00378876-I1","3560 Broadway",2333],
 [1084803,-1433.09,-1119.04,-2.5774,7.32,2.74,"M01409087-I1","100 Jane Street",195],
 [1019664,387.26,-2332.44,-3.07678,11.62,4.62,"M01229542-I1","204 East 23rd Street",577],
 [1025013,-1336.98,-4072.64,-3.07722,10.71,3.5,"M01478056-I1","308 West 46th Street",59],
 [1083624,-1203.99,-3326.26,-1.50705,19.5,3.5,"M01291758-I1","520 8th Avenue",451],
 [1036461,40.75,-4614.3,-1.50751,13.04,2.6,"M01116239-I1","575 Lexington Avenue",816],
 [1037578,365.2,-4101.2,-3.07478,12.7,2.66,"M00900497-I1","228 East 45th Street",1242],
 [1077855,192.59,-1515.65,-1.0833,18.17,3.92,"M01445419-I1","127 4th Avenue",123],
 [1080745,-555.16,-3634.37,-3.07747,13.57,2.6,"M00524651-I1","40 West 40th Street",2040],
 [1056988,-2369.9,-9361.44,-3.07644,7.22,3.22,"M01393191-I1","542 West 112th Street",192],
 [1026893,-1715.47,-5017.13,-3.08024,24,2.66,"M00053444-I1","432 West 58th Street",3110],
 [1086230,-2081.35,-4583.24,-3.08528,7.22,2.6,"M01393483-I1","554 West 53rd Street",178],
 [1063252,-2843.91,-12968.33,-2.35141,9.37,3.92,"M01433036-I1","790 Riverside Drive",128],
 [1009107,53.76,-1361.98,-3.07778,11.91,3.36,"M01367351-I1","68 East 11th Street",257],
 [1030260,-1763.74,-6707.44,-3.08119,9.3,4.76,"M01280361-I1","118 West 79th Street",471],
 [1014572,-831.53,-1772.89,-1.50772,20.8,4.48,"M01496397-I1","101 7th Avenue",3],
 [1033310,-2092.95,-7595.89,-3.07576,7.22,3.5,"M01441871-I1","200 West 90th Street",96],
 [1014753,-682.8,-2107.2,-3.07823,17.25,2.8,"M01018049-I1","120 West 21st Street",1010],
 [1024820,-1219.47,-4558.08,-3.07899,24,2.74,"M01321739-I1","250 West 52nd Street",377],
 [1064502,-2550.29,-16928.55,-3.07938,7.89,2.8,"M01055929-I1","420 West 206th Street",935],
 [1015150,-781.67,-2820.94,-3.07822,7.82,2.88,"M01241341-I1","130 West 30th Street",530],
 [1038770,489.13,-4187.67,-3.07928,15.92,2.88,"M08041414-I1","310 East 46th Street",1482],
 [1083801,-1949.86,-4432.29,-3.07546,12.55,2.74,"M00963185-I1","518 West 51st Street",1116],
 [1023732,-819.63,-5073.62,-3.08099,7.52,2.6,"M01366970-I1","100 West 58th Street",290],
 [1087753,252.81,-5619.26,-3.07694,15,3.36,"M01416504-I1","222 East 64th Street",164],
 [1041195,-474.39,-5812.43,-3.07932,16.25,3.22,"M01470642-S1","2 East 67th Street",31],
 [1038579,318.17,-4974.01,-3.0765,18.17,2.74,"M01264770-I1","228 East 56th Street",495],
 [1009465,-414.72,-1256.42,-3.07863,16.02,3.22,"M01195636-S1","44 West 10th Street",191]
]
// END DOB
const white=0xffffff
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
// Ordinary surveyed façades checked over the full candidate width. Ground
// projections leave >= 1.79 m between shop details and the inside sole edge.
// See qa/sheds.cjs --browser. Never opt bespoke landmarks or portals back in.
const reviewed=new Set([1026319,1024748,1087720,1017191,1024926,1091866,1063559,1024909,1014417,1059061,1063365,1061861,1034228,1034264,1014646,1016079,1083986,1015398,1016944,1012299,1016896,1080950,1024832,1015263,1019664,1077855,1086230,1063252,1023732])
function* atlas(T,rows){
 const gap=ceil(rows.length/10)*76-768
 const sheet=document.createElement('canvas'),W=sheet.width=1536,H=sheet.height=1024+gap
 const ctx=sheet.getContext('2d'),cells={},r=random(9278453)
 function cell(key,x,y,w,h,draw){
   if(typeof key==='string')y+=gap
   cells[key]=[(x+1.7)/W,1-(y+h-1.7)/H,(w-3.4)/W,(h-3.4)/H]
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y)
   draw(w,h);ctx.restore()
 }
 const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function text(s,x,y,w,h,c,weight='bold',align='left'){
   ctx.fillStyle=c;ctx.font=weight+' '+h+'px Arial';ctx.textAlign=align;ctx.fillText(s,x,y,w)
 }
 for(let i=0;i<rows.length;i++){
   const row=rows[i],adr=row[7].toUpperCase(),job=row[6],navy='#0e2c54'
   cell(row[0],152*(i%10),floor(i/10)*76,152,76,()=>{
     ctx.scale(152/192,76/96)
     const w=192,h=96
     fill(0,0,w,h,'#eaece7');fill(5,5,w-10,h-10,navy);fill(6,6,w-12,h-12,'#f7f7f2')
     text(adr,11,24,170,17,navy,'900')
     fill(10,29,172,1,navy)
     text('SIDEWALK SHED',11,42,99,9,'#1d242b')
     text('NYC BUILDINGS',124,42,56,8,navy,'900')
     text('JOB NO.  '+job,11,57,144,11,'#181b22')
     text('KEEP PEDESTRIAN PASSAGE CLEAR',11,69,159,8,'#252727')
     fill(9,73,174,13,navy);text('FOR MORE INFORMATION CALL 311',12,83,161,8,'#f4f8fa')
   })
   if(i%6===5)yield
 }
 for(let j=0;j<3;j++){
   yield
   cell('board'+j,j*335,773,330,155,(w,h)=>{
    fill(0,0,w,h,['#195949','#19513f','#d3d6d4'][j])
    for(let i=0;i<4400;i++){
      const x=r()*w,y=r()*h
      fill(x,y,r()*3,r()*21,r()<.53?'#d4e8ce08':'#07180e0b')
    }
    for(let i=0;i<89;i++){
      const x=r()*w,y=r()*h
      fill(x,y,.2+r()*1.42,2+r()*39,'#0818134a')
      if(i%6===0)fill(x+.55,y,.44+r(),1+r()*5,'#b5905575')
    }
    for(let i=0;i<390;i++){
      const x=(r()-.25)*w,y=r()<.5?r()*6:h-r()*8
      fill(x,y,r()*19,.5+r()*1.74,r()<.53?'#ceb88c2a':'#060c0999')
    }
    // Gravity streaks below the cap, old brush marks and peeled plywood edges.
    for(let i=0;i<76;i++){
      const x=r()*w,l=4+62*r()**3
      fill(x,0,.5+3*r(),l,'#1e1f1d16')
      fill(x-.5,2,.65,l*.94,'#f9f5d61b')
      const n=1+9*r(),y=h-r()*4
      fill(x,y,n,.4+1.6*r(),'#a67c4eac')
      fill(x,y-.45,n,.54,'#212221a8')
    }
    for(let x=9;x<w;x+=61)for(let y of [8,h-8]){
      fill(x,y,3,3,'#082819');fill(x+.3,y+.3,2,1.6,'#909886')
      fill(x+1,y+3,.78,11*r(),'#83360b63')
    }
    fill(0,h-3,w,3,'#091e18')
   })
 }
 yield
 cell('wood',1010,774,302,147,(w,h)=>{
    fill(0,0,w,h,'#907353')
    for(let i=0;i<18;i++){
      fill(0,8.3*i,w,7.7,['#8e7758','#b49870','#a18363','#b78e65','#a28767'][i%5])
      fill(0,8.3*i,w,1,'#3a2e24')
    }
    for(let i=0;i<880;i++)fill(r()*w,r()*h,r()*64,1,r()<.51?'#553b261e':'#dad4aa26')
 })
 cell('steel',1316,774,212,148,(w,h)=>{
    fill(0,0,w,h,'#cdcecb')
    for(let i=0;i<2000;i++)fill(r()*w,r()*h,1+6*r(),1+6*r(),r()<.55?'#26272012':'#ffffff37')
    for(let i=0;i<38;i++)fill(r()*w,r()*h,1+3*r(),1+16*r(),r()<.5?'#83462042':'#83877d28')
    const g=ctx.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#33363430');g.addColorStop(.45,'#ffffff2f');g.addColorStop(1,'#191c1e24')
    fill(0,0,w,h,g)
 })
 yield
 cell('danger',0,933,160,83,(w,h)=>{
    fill(0,0,w,h,'#e6e5df');fill(4,4,w-8,26,'#a82e1c')
    text('DANGER',80,25,141,23,'#fffaec','900','center')
    text('CONSTRUCTION',80,51,142,20,'#232320','900','center')
    text('AREA',80,73,81,22,'#232320','900','center')
 })
 cell('caution',168,933,151,83,(w,h)=>{
    fill(0,0,w,h,'#e7ad28')
    for(let i=-3;i<6;i++){
      ctx.fillStyle='#282928';ctx.beginPath();ctx.moveTo(i*44,0);ctx.lineTo(i*44+19,0)
      ctx.lineTo(i*44+86,h);ctx.lineTo(i*44+67,h);ctx.fill()
    }
 })
 cell('serial',330,933,126,80,(w,h)=>{
    fill(0,0,w,h,'#e0dec8');text('INSPECTED',10,25,110,20,'#162d31','900')
    for(let i=0;i<41;i++)fill(10+i*2.6,33,r()*1.9+.24,25,'#29302e')
    text('M A N H A T T A N',11,72,98,10,'#29302e')
 })
 cell('notice',464,933,125,81,(w,h)=>{
    fill(0,0,w,h,'#f2ede5');fill(2,3,w-4,18,'#225187');text('NOTICE',62,18,82,17,'#ffffff','900','center')
    text('HARD HAT',62,39,103,18,'#202a2d','900','center')
    text('REQUIRED',62,58,104,18,'#202a2d','900','center')
    text('BEYOND WORK ZONE',62,73,103,10,'#292b29','bold','center')
 })
 cell('ply',600,934,328,83,(w,h)=>{
    fill(0,0,w,h,'#797b70')
    for(let i=0;i<21;i++){
      const x=i*16
      fill(x,0,10,h,'#afb1a9');fill(x,0,2,h,'#d3d6c8');fill(x+9,0,4,h,'#51544d')
    }
    for(let i=0;i<390;i++)fill(r()*w,r()*h,r()*3,r()*8,'#66432729')
 })
 cell('flat',944,934,210,83,(w,h)=>fill(0,0,w,h,'#ffffff'))
 cell('glow',1180,934,311,83,(w,h)=>fill(0,0,w,h,'#fff8ea'))
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.69,metalness:.14,side:T.DoubleSide})
 // A constant per-face emission flag prevents off-centre MSAA samples
 // on narrow tubes from crossing into the lamp's atlas region.
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float shedLight; varying float vShedLight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvShedLight=shedLight;')
   shader.fragmentShader='varying float vShedLight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',[
     '#include <emissivemap_fragment>',
     'totalEmissiveRadiance+=vShedLight*vec3(2.45,2.53,2.61);'
   ].join('\n'))
 }
 // Small per-fixture pools of light and occlusion at the feet share a draw.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=88
 const g=canvas.getContext('2d'),gradient=g.createRadialGradient(44,44,0,44,44,44)
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.48,'#ffffff84');gradient.addColorStop(1,'#ffffff00')
 g.fillStyle=gradient;g.fillRect(0,0,88,88)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,vertexColors:true})
 return {mat,cells,shade}
}

function build(k,row,atlas){
 const T=k.T,[id,X,Z,angle,L,D,,,age]=row,heights=k.height||(()=>0)
 const ry=cos(angle),rz=sin(angle),ground=heights(X,Z)
 const r=random(id),w=L/2,H=(reviewed.has(id)?3.94:D>4.4?3.77:3.48)+r()*.22,top=H+.29
 const deck=top+.09,rail=deck+1.06,column=D-.146
 const {cells,mat,shade}=atlas,colors=new Map()
 const P=[],C=[],UV=[],I=[],emission=[],A=[],B=[],U=[],F=[]
 const grade=(x,z)=>heights(X+x*ry+z*rz,Z-x*rz+z*ry)-ground
 const tint=col=>{
   if(!colors.has(col)){
     const c=new T.Color(col)
     colors.set(col,[round(c.r*255),round(c.g*255),round(c.b*255)])
   }
   return colors.get(col)
 }
 function face(a,b,c,d,col,tex='flat'){
   const n=P.length/3,[u,v,dw,dh]=cells[tex],q=tint(col)
   const e=tex==='glow'?1:0
   emission.push(e,e,e,e)
   P.push(...a,...b,...c,...d);C.push(...q,...q,...q,...q)
   UV.push(u,v,u+dw,v,u+dw,v+dh,u,v+dh)
   I.push(n,n+1,n+2,n,n+2,n+3)
 }
 function pool(x,z,w,d,light=false){
   const i=A.length/3
   for(let [s,t] of [[0,1],[1,1],[1,0],[0,0]]){
     const u=x+w*(s-.5),v=z+d*(t-.5)
     A.push(u,grade(u,v)+.009,v)
     if(light)B.push(206,226,245,22);else B.push(0,0,0,195)
     U.push(s,t)
   }
   F.push(i,i+1,i+2,i,i+2,i+3)
 }
 function plate(x,y,z,w,h,tex,col=white){
   const a=w*.5,b=h*.5
   face([x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],col,tex)
 }
 function box(x,y,z,w,h,d,col,tex='flat'){
   const i=x-w*.5,j=x+w*.5,a=y-h*.5,b=y+h*.5,m=z-d*.5,n=z+d*.5
   face([i,a,n],[j,a,n],[j,b,n],[i,b,n],col,tex)
   face([j,a,m],[i,a,m],[i,b,m],[j,b,m],col,tex)
   face([j,a,n],[j,a,m],[j,b,m],[j,b,n],col,tex)
   face([i,a,m],[i,a,n],[i,b,n],[i,b,m],col,tex)
   face([i,b,n],[j,b,n],[j,b,m],[i,b,m],col,tex)
   face([i,a,m],[j,a,m],[j,a,n],[i,a,n],col,tex)
 }
 // Round scaffold tubes. Flat end caps are hidden within couplers or plates.
 function pipe(x,y,z,u,v,q,d,col,n=7){
   const dir=new T.Vector3(u-x,v-y,q-z).normalize()
   const A=new T.Vector3().crossVectors(dir,abs(dir.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
   const B=new T.Vector3().crossVectors(dir,A)
   let a,b
   for(let i=0;i<=n;i++){
     const t=i*2*PI/n,h=d*.5*cos(t),l=d*.5*sin(t)
     const dx=h*A.x+l*B.x,dy=h*A.y+l*B.y,dz=h*A.z+l*B.z
     const c=[x+dx,y+dy,z+dz],e=[u+dx,v+dy,q+dz]
     if(i)face(a,c,e,b,col,'steel')
     a=c;b=e
   }
 }
 // LL 47 permits gray and white in addition to traditional hunter green.
 const pale=age<320&&id%3!==0,grey=pale&&id%2===0
 const board=()=>pale?'board2':'board'+floor(r()*2)
 const steel=0xbfc6c6,oxide=0x756052,dark=0x585d5d,bolt=0xc0c0b3,green=pale?(grey?0x676d70:0xbfc3be):0x193e33
 const N=ceil((L-.5)/(D>4.75?2.72:3.37)),span=(L-.48)/N
 const post=i=>-w+.24+span*i
 const panelCount=ceil(L/2.438),W=L/panelCount
 // Weathered paint variation and streaked timber. Open steel decking
 // under the deck is crossed by paired channels and individual joists.
 box(0,top+.012,D/2,L,.067,D,0xd9d7c3,'ply')
 for(let i=0;i<panelCount;i++){
   const x=-w+(i+.5)*W
   box(x,top+.063,D/2,W-.008,.046,D,0xe5dfd4,'wood')
   const paint=grey?0x989c9c:age>600?0xdddcd3:0xf7f6f3
   box(x,deck+.524,D-.033,W-.005,1.052,.06,paint,board())
   box(x-W/2+.02,deck+.509,D-.084,.044,1.09,.047,green)
   if(!k.eco){
    // Thin joining batten, metal fasteners and a weather-stained sill.
    const seam=x-W/2+.017
    box(seam,deck+.522,D+.001,.032,1.038,.022,green)
    for(let y of [.096,.517,.931])box(seam,deck+y,D+.016,.019,.018,.01,0x92988b)
    box(x,deck+.037,D+.001,W-.005,.041,.013,age>600?0x594632:green)
    box(x,deck+.553,D-.091,.061,1.06,.07,0xb1a18f,'wood')
    pipe(x,deck+.833,D-.124,x,deck+.013,D-.765,.035,steel,5)
   }
 }
 for(const f of [-1,1]){
   const n=ceil(D/2.5)
   for(let i=0;i<n;i++)box(f*(w-.026),deck+.519,(i+.5)*D/n,.053,1.049,D/n-.013,grey?0x989c9c:0xf7f8ed,board())
   box(f*(w-.042),rail,D/2,.08,.061,D,green)
 }
 box(0,rail,D-.049,L,.055,.104,green)
 box(0,deck-.012,D-.066,L,.101,.117,green)
 const place=L>13?w-1.64:0
 box(place,deck+.523,D+.027,1.85,.935,.032,0xc8d0c8)
 plate(place,deck+.523,D+.046,1.829,.914,id)
 for(let x of [place-.87,place+.87])for(let y of [deck+.122,deck+.923])box(x,y,D+.053,.024,.023,.013,dark)
 const edge=(z,color)=>{
   box(0,H+.173,z,L,.196,.017,color,'steel')
   for(let y of [H+.066,H+.273])box(0,y,z,L,.022,.177,color,'steel')
 }
 edge(column,0x687376);edge(.19,dark)
 for(let i=0;i<=N;i++){
   const x=post(i),z=column,base=grade(x,z)
   const color=(i%4===1&&age>=620)?0xa98c72:steel
   // Jack screw, sole board, baseplate with four holes and clamps.
   box(x,base+.032,z,.41,.064,.36,0xccb394,'wood')
   box(x,base+.076,z,.228,.028,.22,dark,'steel')
   pipe(x,base+.084,z,x,base+.344,z,.051,dark)
   pipe(x,base+.296,z,x,H+.057,z,.081,color,9)
   for(let y of [base+.267,base+.297])pipe(x,y,z,x,y+.018,z,.114,bolt,6)
   if(!k.eco){
    for(let a of [-.081,.081])for(let b of [-.078,.078])box(x+a,base+.1,z+b,.023,.025,.022,bolt)
    for(let h=.099;h<.244;h+=.032)pipe(x,base+h,z,x,base+h+.013,z,.061,steel,6)
    pipe(x-.12,base+.276,z,x+.12,base+.276,z,.019,bolt,6)
   }
   for(let y of [.55,2.48,H-.25]){
     const rust=r()<.35?oxide:0x989b98
     pipe(x,y-.046,z,x,y+.046,z,.113,rust,8)
     box(x,y,z-.047,.141,.061,.077,rust,'steel')
     box(x+.053,y,z-.094,.028,.029,.028,bolt)
   }
   if(!k.eco){
    pipe(x,base+.724,z,x,base+.91,z,.087,0xe39d2b,9)
    pipe(x,base+.795,z,x,base+.831,z,.09,0x35372e,9)
    if(i%2===0)plate(x,1.37,z+.046,.069,.105,'serial')
    if(!i||i===N){
     // Banding at the leading edges can be seen from both directions.
     for(let h of [1.09,1.53]){
       pipe(x,base+h,z,x,base+h+.077,z,.088,0xf18735,9)
       pipe(x,base+h+.077,z,x,base+h+.112,z,.088,0xf0efe4,9)
     }
    }
   }
   // Wall-ledger bracket. Nothing protrudes at pedestrian height from
   // the shopfront. Entry doors and the entire inside path stay open.
   box(x,H-.023,.107,.242,.61,.095,dark,'steel')
   box(x,H+.01,D*.5,.029,.207,D-.063,dark,'steel')
   for(const y of [H+.116,H-.101])box(x,y,D*.5,.178,.018,D-.049,steel,'steel')
   box(x,H-.13,z,.21,.043,.218,dark)
   pipe(x,H-.75,z-.024,x,H-.104,z-.716,.059,color)
   if(i%2===0)pipe(x,H-.277,.15,x,H-.117,.737,.047,dark)
   pool(x,z,.778,.658)
   if(i===N)break
   const q=x+span
   pipe(x,H-.25,z-.053,q,H-.25,z-.053,.048,steel)
   if(i%3!==1){
     pipe(x,.55,z-.063,q,2.48,z-.063,.042,color)
     pipe(x,2.48,z+.055,q,.55,z+.055,.042,steel)
     pipe(x,.555,z-.012,q,.555,z-.012,.038,steel)
     box(x+span/2,1.516,z,.047,.045,.16,dark)
     if(i===0){
       box(x+span/2,1.513,z+.104,.579,.334,.037,0xbdbcae)
       plate(x+span/2,1.513,z+.126,.561,.317,'danger')
       face([x+span/2+.28,1.355,z+.083],[x+span/2-.28,1.355,z+.083],[x+span/2-.28,1.67,z+.083],[x+span/2+.28,1.67,z+.083],white,'notice')
     }
   }
   const lightX=x+span*.5,lightZ=D*.548
   // Ribbed underside, electrical conduit, pendants and luminous strips.
   if(!k.eco)for(let j=1;j<4;j++){
     box(x+span*j/4,H+.195,D/2,.082,.143,D-.15,0xbeb5a1,'wood')
   }
   for(let f of [-1,1])pipe(lightX+f*.515,H-.029,lightZ,lightX+f*.515,H+.29,lightZ,.022,steel,5)
   box(lightX,H-.052,lightZ,1.343,.082,.19,0x898f8f,'steel')
   box(lightX,H-.113,lightZ,1.228,.049,.132,white,'glow')
   pool(lightX,lightZ,span*1.18,min(D*.92,2.6),true)
 }
 pipe(-w,H-.038,D*.55,w,H-.038,D*.55,.014,dark,5)
 for(let f of [-1,1]){
   const x=f*(w-.29)
   box(x,H-.206,column+.08,.41,.161,.034,0x2b3030)
   plate(x,H-.206,column+.102,.398,.146,'caution')
 }
 function mesh(pts,colors,uv,indices,material,alpha){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(colors,alpha?4:3,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   if(!alpha)g.setAttribute('shedLight',new T.Uint8BufferAttribute(emission,1))
   g.setIndex(indices);if(!alpha)g.computeVertexNormals()
   g.computeBoundingSphere()
   const obj=new T.Mesh(g,material)
   obj.receiveShadow=!alpha;obj.castShadow=!alpha&&!k.eco
   obj.matrixAutoUpdate=false
   return obj
 }
 const object=mesh(P,C,UV,I,mat,false)
 object.position.set(X,ground,Z);object.rotation.y=angle;object.updateMatrix()
 object.name='Sidewalk shed · '+row[7]
 object.userData.shed=id
 if(!k.eco)object.add(mesh(A,B,U,F,shade,true))
 return object
}
window.CitySheds=function(k,marks){
 const selected=new Map(),candidates=[]
 const bespoke=marks?.places.filter(o=>!o.p.survey)||[]
 for(const row of sites){
   const [bin,x,z,angle,L,D]=row
   if(marks?.skip.has(String(bin))&&(!reviewed.has(bin)||!marks.places.some(o=>o.p.survey&&o.b.members[bin])))continue
   if(k.originalPortals?.byBin(String(bin)))continue
   const a=cos(angle),b=sin(angle)
   // Avoid hand-built street scenes when loading a later landmark manifest.
   const cx=x+b*D/2,cz=z+a*D/2,rx=(abs(a)*L+abs(b)*D)/2+2,rz=(abs(b)*L+abs(a)*D)/2+2
   if(bespoke.some(o=>o.cover.some(({box:q})=>cx>q[0]-rx&&cx<q[2]+rx&&cz>q[1]-rz&&cz<q[3]+rz)))continue
   if(k.shared?.vendorAt?.(cx,cz,hypot(L,D)*.5+1))continue
   selected.set(bin,row);candidates.push({x,z,a,b,w:L*.5,d:D})
 }
 if(k.shared)k.shared.shedAt=(x,z,r)=>candidates.some(q=>{
   const u=x-q.x,v=z-q.z
   if(abs(u)>20||abs(v)>20)return false
   const depth=u*q.b+v*q.a
   return depth>=-r&&depth<=q.d+r&&abs(u*q.a-v*q.b)<=q.w+r
 })
 // Begin the shared sheet while loading the city. Each step preserves
 // the original paint order and random stream. Landing on a permit before
 // the last step finishes simply drains the very same drawing sequence.
 let sheet,job
 function prepare(budget=Infinity){
   if(sheet||!selected.size)return sheet
   const start=performance.now()
   job??=atlas(k.T,[...selected.values()])
   do{
     const result=job.next()
     if(!result.done)continue
     sheet=result.value;job=null
     if(k.shared)k.shared.shedPage=sheet.mat.map
     return sheet
   }while(performance.now()-start<budget)
 }
 if(selected.size&&k.renderer&&typeof document!=='undefined'&&typeof setTimeout==='function'){
   const paint=()=>{if(!prepare(2.2))setTimeout(paint,0)}
   setTimeout(paint,0)
 }
 function tile(c,branch){
   if(!c.data.b)return
   for(const b of c.data.b){
     const row=selected.get(b[0])
     if(!row)continue
     const [,x,z,a,L,D]=row,C=cos(a),S=sin(a)
     function overlap([u,v,,,w=0,d=0],solid=false){
       const r=solid?hypot(w,d):0
       const f=(u-x)*S+(v-z)*C
       return abs((u-x)*C-(v-z)*S)<L/2+r+1.5&&f>-1-r&&f<D+1.7+r
     }
     let stop=false
     for(const s of k.busStops?.active?.values()||[]){
       if(s.blocks.some(q=>overlap(q,true))||s.poles?.some(([u,v])=>overlap([u*.01,v*.01]))||s.stops?.some(q=>overlap(q))){stop=true;break}
     }
     if(!stop)branch.add(build(k,row,sheet||prepare()))
   }
 }
 return {tile}
}
if(typeof module==='object'&&module.exports)module.exports={sites,build}
})()


;
// city/shopCut.js
;;(()=>{
'use strict'
// Retrofit approved PRT1 room(s) into a district's closed ground floor.
// Call once at the end of its init(k,b). Supply BINs or {id, ...adjustments}.
// The facade is cut at build time in the kit's final world coordinates, so
// the existing upper stories, ornaments, views from afar and materials survive.
;(()=>{
const {min,max,abs,sin,cos}=Math
const installed=new WeakMap(),signs=new WeakMap()
// All retained names use one small alpha-tested lettering sheet.
function lettering(k,p){
 const T=k.T,rows=signs.get(k.shared)
 if(!rows.material){
   const n=2**Math.ceil(Math.log2(Math.max(4,Math.ceil(rows.length/3)*48)))
   const map=k.tex(1024,n,g=>{
     g.fillStyle='#fff4da';g.textAlign='center';g.textBaseline='middle'
     rows.forEach((q,i)=>{
       const text=(typeof q.fascia==='string'?q.fascia:q.label||'').toUpperCase()
       if(!text)return
       const y=Math.floor(i/3)*48+24,x=(i%3+.5)*340
       g.save();g.translate(x,y+1)
       g.font=q.seed%3?'bold 37px Arial':'bold 37px Georgia'
       g.scale(324/g.measureText(text).width,1)
       g.fillText(text,0,0)
       g.restore()
     })
   })
   rows.n=n;rows.material=new T.MeshBasicMaterial({map,alphaTest:.34})
   rows.material.userData.noShadow=true
 }
 const idx=p.cutSign,y=Math.floor(idx/3)*48,x=idx%3*340
 const g=new T.PlaneGeometry(),height=max(.205,min(.642,p.h-p.head+.054))
 const w=min(p.w-.255,max(1.61,(p.fascia||p.label||'').length*height*.655))
 for(let i=0;i<4;i++)g.attributes.uv.setXY(i,(x+(i%2?338:2))/1024,1-(y+(i>1?46:2))/rows.n)
 k.add(g,rows.material,new T.Matrix4().makeScale(w,height,1).setPosition(0,(p.h+p.head)*.5,.321))
}
// Most of each block face is well above the doors. Keep conservative
// bounds for contiguous batches of triangles across all room cuts. As a
// triangle is clipped, every remaining fragment is still inside its bounds.
function chunks(g){
 const idx=g?.index?.array,P=g?.attributes.position?.array
 if(!P||!idx||idx.length<3072)return
 const list=[]
 for(let i=0;i<idx.length;){
   const end=min(i+384,idx.length)
   let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
   for(;i<end;i++){
     const j=3*idx[i],x=P[j],y=P[j+1],z=P[j+2]
     x0=min(x0,x);x1=max(x1,x)
     y0=min(y0,y);y1=max(y1,y)
     z0=min(z0,z);z1=max(z1,z)
   }
   list.push({end,x0,x1,y0,y1,z0,z1})
 }
 return list
}
function cut(T,mesh,p,blocks){
 const g=mesh.geometry,idx=g?.index?.array,P=g?.attributes.position?.array
 if(!idx||!P||!idx.length)return
 if(mesh.userData?.localOrigin){
   const {x,y,z}=mesh.position
   p={...p,x:p.x-x,y:p.y-y,z:p.z-z}
 }
 const w=p.w*.5-.026,L=p.y-.054,H=p.y+p.h-.053,D=p.depth-.03,d=p.cutReach??1.37
 const X=abs(p.c)*w+abs(p.s)*max(D,d),Z=abs(p.s)*w+abs(p.c)*max(D,d)
 const xl=p.x-X,xh=p.x+X,zl=p.z-Z,zh=p.z+Z,r=g.boundingSphere
 if(r&&(r.center.x+r.radius<xl||r.center.x-r.radius>xh||r.center.z+r.radius<zl||r.center.z-r.radius>zh||r.center.y-r.radius>H||r.center.y+r.radius<L))return
 let out,attrs,extra,next=g.attributes.position.count,prev=0,removed=0,spans
 const distances=[v=>v[0]+w,v=>w-v[0],v=>v[1]-L,v=>H-v[1],v=>v[2]+D,v=>d-v[2]]
 function split(a,b,t){
   let pt=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,-1]
   for(let k=0;k<attrs.length;k++){
     const {array,itemSize:n}=attrs[k][1]
     for(let j=0;j<n;j++){
       const l=pt.length
       const v=a.length>4?a[l]:array[a[3]*n+j],q=b.length>4?b[l]:array[b[3]*n+j]
       pt.push(v+(q-v)*t)
     }
   }
   return pt
 }
 function emit(v){
   if(v[3]>=0)return v[3]
   let o=4
   for(let k=0;k<attrs.length;k++)for(let j=0;j<attrs[k][1].itemSize;j++)extra[k].push(v[o++])
   return v[3]=next++
 }
 // Subtract a doorway-sized cuboid from individual triangles. Keep any
 // pieces that leave the box, then discard the last polygon still inside.
 function subtract(start,end){
   for(let i=start;i<end;i+=3){
     const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2]
     // A portal typically crosses only a few of the facade triangles.
     // Reject separated triples before allocating vertices or a ring.
     const ay=P[a+1],by=P[b+1],cy=P[c+1]
     if(ay>=H&&by>=H&&cy>=H||ay<=L&&by<=L&&cy<=L)continue
     const ax=P[a],bx=P[b],cx=P[c]
     if(ax>=xh&&bx>=xh&&cx>=xh||ax<=xl&&bx<=xl&&cx<=xl)continue
     const az=P[a+2],bz=P[b+2],cz=P[c+2]
     if(az>=zh&&bz>=zh&&cz>=zh||az<=zl&&bz<=zl&&cz<=zl)continue
     const x0=ax-p.x,z0=az-p.z,x1=bx-p.x,z1=bz-p.z,x2=cx-p.x,z2=cz-p.z
     const u0=p.c*x0-p.s*z0,u1=p.c*x1-p.s*z1,u2=p.c*x2-p.s*z2
     if(u0>=w&&u1>=w&&u2>=w||u0<=-w&&u1<=-w&&u2<=-w)continue
     const v0=p.s*x0+p.c*z0,v1=p.s*x1+p.c*z1,v2=p.s*x2+p.c*z2
     if(v0>=d&&v1>=d&&v2>=d||v0<=-D&&v1<=-D&&v2<=-D)continue
     let ring=[[u0,ay,v0,idx[i]],[u1,by,v1,idx[i+1]],[u2,cy,v2,idx[i+2]]]
     if(!out){out=[];spans=[];attrs=Object.entries(g.attributes);extra=attrs.map(()=>[])}
     if(prev<i)spans.push(prev,i,out.length)
     removed+=3
     prev=i+3
     for(const fn of distances){
       if(!ring.length)break
       let inside=true
       for(let t=0;t<ring.length;t++)if(fn(ring[t])<0){inside=false;break}
       if(inside)continue
       const keep=[],rest=[]
       let last=ring[ring.length-1],before=fn(last)
       for(const v of ring){
         let now=fn(v)
         if((now<0)!==(before<0)){
           const pt=split(last,v,before/(before-now))
           keep.push(pt);rest.push(pt)
         }
         ;(now<0?keep:rest).push(v)
         before=now;last=v
       }
       for(let j=2;j<keep.length;j++)out.push(emit(keep[0]),emit(keep[j-1]),emit(keep[j]))
       ring=rest
     }
   }
 }
 if(blocks){
   let start=0
   for(const q of blocks){
     const end=q.end
     if(q.y0<H&&q.y1>L&&q.x0<xh&&q.x1>xl&&q.z0<zh&&q.z1>zl)subtract(start,end)
     if(out)q.end=end-removed+out.length
     start=end
   }
 }else subtract(0,idx.length)
 if(!out)return
 // Copy untouched index spans directly. The original ordering matters
 // for transparent storefronts and any later cut through the same wall.
 const Index=next>=65535?Uint32Array:Uint16Array
 const result=new Index(idx.length-removed+out.length)
 spans.push(prev,idx.length,out.length)
 let at=0,src=0
 for(let j=0;j<spans.length;j+=3){
   const from=spans[j],to=spans[j+1],stop=spans[j+2]
   while(src<stop)result[at++]=out[src++]
   result.set(idx.subarray(from,to),at)
   at+=to-from
 }
 for(let k=0;k<attrs.length;k++){
   const [name,attr]=attrs[k]
   if(!extra[k].length)continue
   const vals=new attr.array.constructor(attr.array.length+extra[k].length)
   vals.set(attr.array);vals.set(extra[k],attr.array.length)
   g.setAttribute(name,new T.BufferAttribute(vals,attr.itemSize,attr.normalized))
 }
 g.setIndex(new T.BufferAttribute(result,1))
}
window.CityDoorCut=function(k,b,site,requests){
 if(!k.originalPortals?.byBin||!window.CityShopRooms||!requests?.length)return []
 const prev=installed.get(site)||{build:site.build,walk:site.walk,block:site.block}
 installed.set(site,prev)
 const rooms=[],dy=site.absoluteY?0:k.height(b.x,b.z),c=cos(b.ry),s=sin(b.ry)
 const ignore=new Set((site.ignoreBins||[]).map(String))
 for(let v of requests){
   const q=typeof v==='object'?v:{id:v},id=String(q.id)
   const source=k.originalPortals.byBin(id),poly=b.members[id]
   if(!source||!poly)continue
   const p={...source,...q,id,landmark:true}
   p.c=cos(p.ry);p.s=sin(p.ry)
   p.walls=CityShopRooms.walls(p)
   p.label=q.label||q.name||p.label
   p.name=q.name||q.label||p.name
   p.floorOffset=p.y-dy
   p.outerRing=poly
   if(!signs.has(k.shared))signs.set(k.shared,[])
   if(p.fascia!==false)p.cutSign=signs.get(k.shared).push(p)-1
   ignore.add(id)
   rooms.push(p)
   ;(k.landmarkRetail??=[]).push(p)
 }
 if(!rooms.length)return []
 site.ignoreBins=[...ignore]
 function hit(u,v,blocking){
   const x=b.x+c*u+s*v,z=b.z-s*u+c*v
   for(const p of rooms){
     const a=x-p.x,d=z-p.z
     if(abs(a)<p.depth+p.w&&abs(d)<p.depth+p.w){
       const X=p.c*a-p.s*d,V=p.s*a+p.c*d
       if(abs(X)<p.w*.5&&V>=-p.depth&&V<=.04){
         if(!blocking)return p.floorOffset
         if(V>-.221)return abs(X)>.535
         return abs(X)>p.w*.5-.19||V<.21-p.depth||p.walls.some(([l,t,r,b])=>X>l-.164&&X<r+.164&&V>t-.164&&V<b+.164)
       }
       if(V>.04&&V<max(.28,p.gap+.167,p.stairs?.run||0)&&abs(X)<.845){
         if(blocking)return V<.18&&abs(X)>.551
         const y=p.stairs?CityPortals.stepHeight(p,V):p.y-.007
         return y===undefined?null:y-dy
       }
     }
   }
   if(blocking)for(let p of rooms)if(CityGeo.contains(p.outerRing,x,z))return true
   return null
 }
 site.walk=function(u,v,y){return hit(u,v,false)??prev.walk?.call(this,u,v,y)??null}
 site.block=function(u,v,y){return hit(u,v,true)??prev.block?.call(this,u,v,y)??false}
 site.build=function(k,b,lod=0){
   if(lod!==0||!k.portals?.build)return prev.build.call(this,k,b,lod)
   k.flush()
   const index=k.parent.children.length
   prev.build.call(this,k,b,lod)
   // All of a façade's children have to finish before the first opening.
   // Door meshes join the batch only after the last cut.
   const phases=site.phased&&k.phases
   function fit(p){
     k.portals.build({room:p})
     const tint=p.trim||[0x29382e,0x58362a,0x29333c,0x732a22][p.seed%4]
     k.group(p.x,p.y,p.z,p.ry,()=>{
       const H=p.h
       if(p.fascia!==false)lettering(k,p)
       k.box(0,(p.head+H)*.5,.127,p.w+.043,H-p.head+.111,.33,tint)
       for(let s of [-1,1])k.box(s*(p.w*.5-.041),H*.5-.047,.083,.135,H+.148,.287,tint)
     })
   }
   function openFacades(){
     k.flush()
     const pieces=k.parent.children.slice(index).filter(o=>o.isMesh)
     if(!phases){
       for(const obj of pieces)for(const p of rooms)cut(k.T,obj,p)
       return k.group(0,-dy,0,0,()=>rooms.forEach(fit))
     }
     // The larger two-door blocks also benefit from a shared rejection
     // table. Divide the cold scan and individual cuts into small chunks
     // of work, leaving index/attribute replacement atomic on each mesh.
     const bounds=[],batches=[]
     let total=0,first=0,n=0
     for(let i=0;i<pieces.length;i++){
       const count=pieces[i].geometry?.index?.count||0
       if(n&&n+count>66000){batches.push([first,i]);n=0;first=i}
       n+=count;total+=count
     }
     if(first<pieces.length)batches.push([first,pieces.length])
     if(rooms.length>=3||rooms.length>1&&total>=180000){
       phases(...batches.map(([a,b])=>function facadeBounds(){
         for(let i=a;i<b;i++)bounds[i]=chunks(pieces[i].geometry)
       }))
     }
     // Visit rooms in exactly the same order for every mesh, including
     // neighbouring openings cut through a common piece of frontage.
     for(const p of rooms)phases(...batches.map(([a,b])=>function cutEntrance(){
       for(let i=a;i<b;i++)cut(k.T,pieces[i],p,bounds[i])
     }))
     k.group(0,-dy,0,0,()=>phases(...rooms.map(p=>function fitShop(){fit(p)})))
   }
   if(phases)phases(openFacades)
   else openFacades()
 }
 return rooms
}
})()

})()

// city/parkland.js
;// Shared Central Park tulip lamp. The caller owns the geometry and can
// fit the same casting to a surveyed terrace or a lowered approach.
;window.CityTulipGeometry=function CityTulipGeometry(T){
 const {PI,sin,cos}=Math,TAU=2*PI
 const {turn,quad,finish}=CityBenches.mesh(T)
 const iron=0x2e3934
 turn(0,0,[[.182,-.069],[.182,.032],[.162,.052],[.16,.103],[.139,.123],
   [.133,.166],[.123,.173],[.119,.947],[.142,.968],[.145,1.009],
   [.132,1.044],[.083,1.086],[.092,1.118],[.066,1.146],[.047,3.162],
   [.075,3.186],[.071,3.226],[.097,3.244],[.111,3.296],[.14,3.338]],12,iron)
 // Catch the thin glints along the raised flutes of the pedestal.
 for(let i=0;i<12;i++){
   const a=TAU*(i+.5)/12
   const at=(off,r,h)=>[r*sin(a+off),h,r*cos(a+off)]
   for(let s of [-1,1]){
     const side=h=>at(s*.086,.123-h*.003,h),ridge=h=>at(0,.134-h*.004,h)
     const p=side(.169),q=side(.96),r=ridge(.96),t=ridge(.169)
     if(s>0)quad(t,p,q,r,0x353f39)
     else quad(p,t,r,q,0x313b35)
   }
 }
 turn(0,0,[[.109,3.319,.43],[.163,3.465,.872],[.201,3.656,1.056],[.213,3.761,.745]],16,0xdde4d6)
 turn(0,0,[[.211,3.745],[.241,3.768],[.241,3.797],[.218,3.817],
   [.176,3.825],[.142,3.863],[.076,3.936],[.041,3.957],[.044,4.011],
   [.051,4.03],[.02,4.087],[.001,4.112]],16,iron)
 for(let j=0;j<4;j++){
   const t=(j+.5)*PI*.5
   const p=(d,r,h,a=t)=>[r*sin(a)+d*cos(a),h,r*cos(a)-d*sin(a)]
   quad(p(-.014,.132,3.32),p(.014,.132,3.32),p(.017,.19,3.539),p(-.017,.19,3.539),iron)
   quad(p(-.017,.19,3.539),p(.017,.19,3.539),p(.021,.225,3.768),p(-.021,.225,3.768),iron)
 }
 return finish()
}

// A rolling garden around the eye. Ground cover follows the survey's actual
// park triangles. Natural stone positions and limitations in research/parkland.md.
;window.CityParkland=function CityParkland(k,road,canopy){
 const {T,scene}=k,{abs,sin,cos,floor,ceil,max,min,hypot,PI}=Math,TAU=2*PI,eco=!!k.eco
 const rnd=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const hash=(x,z)=>Math.imul(x,353299)^Math.imul(z,144029)^95653
 const clamp=x=>min(1,max(0,x))
 const height=(x,z)=>(k.height?.(x,z)||0)-.173
 const group=new T.Group();scene.add(group);group.name='Manhattan · parkland'
 const autumn=k.autumn||{value:0},windForce=k.wind||{value:1},spring=k.spring||{value:0}
 const bloom=window.CityCrownLayout?.season
 const skyFill=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
 const stats={cells:0,grass:0,shrubs:0,herbs:0,stone:0,worst:0}
 const lake=window.CityLakeGardens?.(k,group,raster)
 if(lake)stats.lake=lake.stats
 const field=new Uint8Array(480*480*4)
 const level={value:0}
 const context=new T.DataTexture(field,480,480)
 context.wrapS=context.wrapT=T.RepeatWrapping
 context.magFilter=context.minFilter=T.LinearFilter;context.needsUpdate=true
 // Pack a local, finer-scale penumbra beside the citywide density. No
 // new texture slot or permanent screen-space pass on the road shader.
 const shadeData=new Uint8Array(320*800*2),known=new Set()
 if(canopy?.density)for(let i=0;i<canopy.density.length;i++)shadeData[i*2]=canopy.density[i]
 const grove=new T.DataTexture(shadeData,320,800,T.RGFormat)
 grove.magFilter=grove.minFilter=T.LinearFilter;grove.needsUpdate=true
 // Fill the canopy penumbra in slices after nearby rail and lamp work.
 // Unpublished tiles share a single upload when all resident rows finish.
 let shadeScan,dirtyShade=false
 function meadowShade(live,x,z,deadline){
   if(known.size===12||abs(x+1065)>460||abs(z+5810)>430)return
   while(performance.now()<deadline){
     if(!shadeScan){
       for(let tile of live.values()){
         if(tile.dead||!tile.data?.d?.t||tile.x< -1280||tile.x> -960||tile.z< -6080||tile.z> -5600)continue
         const id=tile.x*64+tile.z
         if(known.has(id))continue
         shadeScan={id,rows:tile.data.d.t,i:0};break
       }
       if(!shadeScan)break
     }
     const {rows}=shadeScan,end=min(rows.length,shadeScan.i+16)
     while(shadeScan.i<end){
       const [u,v,d]=rows[shadeScan.i++]
       if(abs(u+1057)>207||abs(v+5810)>158)continue
       const growth=canopy?.growth?.(u,v)||0
       const r=2.15+min(6.7,4.345*d+3.42*growth)
       const a=(u+1260)*.8,b=(v+6060)*1.6
       const start=max(0,floor(a-r*.8)),stop=min(320,a+r*.8)
       for(let j=max(0,floor(b-r*1.6));j<min(800,b+1.6*r);j++){
         const Z=(j+.5-b)*.625
         for(let i=start;i<stop;i++){
           const X=(i+.5-a)*1.25
           const dist=(X*X+Z*Z)/(r*r)
           if(dist>=1)continue
           const n=2*(i+j*320)+1
           shadeData[n]=max(shadeData[n],floor(255*(1-dist)**2))
         }
       }
       dirtyShade=true
     }
     if(end===rows.length){
       known.add(shadeScan.id)
       shadeScan=null
     }
   }
   if(dirtyShade&&!shadeScan){grove.needsUpdate=true;dirtyShade=false}
 }
 const install=road.onBeforeCompile,originalKey=road.customProgramCacheKey,curbs=road.userData.curbs
 const balanced=k.quality==='balanced',compact=balanced||k.quality==='low'
 // Thin overrides run per visible curb tile. The shader source itself
 // is identical across their survey fields and pavement families.
 let groundText
 function upgrade(material){
 const original=material.onBeforeCompile
 const previous=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>previous+'-woodland10'
 material.onBeforeCompile=function(s,r){
   original.call(this,s,r)
   s.uniforms.pkLevel=level;s.uniforms.pkPatch={value:context};s.uniforms.pkStand={value:grove}
   s.uniforms.pkAutumn=autumn
   s.uniforms.pkSpring=spring
   if(bloom&&!compact)s.uniforms.fallenBuds=bloom.drifts(k)
   const base=s.fragmentShader,lawn=window.CityLawnNap,pilgrim=!!window.Landmarks?.pilgrimHill
   if(!k.rebuildGround&&groundText&&groundText.base===base&&groundText.lawn===lawn&&groundText.pilgrim===pilgrim){
     s.fragmentShader=groundText.fragment
     return
   }
   // Keep the surveyed verge, tree cover and seasonal tint on compact turf,
   // without adding per-pixel blades and fallen-leaf relief to every road.
   if(compact){
     s.fragmentShader='uniform float pkLevel,pkAutumn,pkSpring; uniform sampler2D pkPatch,pkStand;\n'+
       base.replace('// low turf',`
       if(kind==3.||kind==4.){
         vec4 pt=texture2D(pkPatch,cpMetres/480.);
         float known=pkLevel*smoothstep(.0,.482,pt.a)*(1.-smoothstep(72.,108.,length(cameraPosition.xz-cpMetres)));
         float bank=max(0.,(pt.a-.502)*2.)+.261*(wear.b-.5)+.381*(grain.w-.5)+.282*(chips.r-.5);
         float woods=smoothstep(.041,.264,texture2D(pkStand,(cpMetres/32.+vec2(160.,620.))/vec2(320.,800.)).r);
         float verge=kind==3.?1.-smoothstep(.38,.958,bank):smoothstep(.018,.547,bank);
         tint=mix(tint,vec3(.112,.077,.036)*patina,known*verge*.66);
         tint*=1.-.41*pt.g*known;
         if(kind==3.){
           vec2 rootUV=(cpMetres+vec2(1260.,6060.))/vec2(400.,500.);
           if(min(rootUV.x,rootUV.y)>.0&&max(rootUV.x,rootUV.y)<1.)
             tint*=1.-.548*texture2D(pkStand,rootUV).g;
           tint*=mix(vec3(1.),vec3(.768,.793,.648),woods);
           tint*=mix(vec3(1.),vec3(.981,1.127,1.036),pkSpring*(.733+.19*wear.g));
           tint=mix(tint,vec3(.151,.088,.031)*patina,pkAutumn*(.29+.27*woods+.16*wear.g));${balanced?`
           // Gentle cut swaths in the uncovered parts of the meadow. Use
           // actual worn ground and root clearings instead of a second lawn map.
           float sward=fract((p.x+.137*p.y)*.186+.084*large.b+.012*wear.g);
           float nap=clamp(17.*(.25-abs(sward-.5)),-1.,1.);
           float cleared=known*max(.41*(1.-smoothstep(.03,.41,pt.r)),.72*pt.b);
           float litter=woods*smoothstep(.526,.858,.41*wear.r+.34*grain.b+.25*chips.z+.31*known*pt.g);
           tint=mix(tint,vec3(.136,.086,.037)*patina,max(cleared,.561*litter));
           tint*=1.+.052*nap*(1.-woods)*(1.-smoothstep(.224,1.12,px))+.177*fine*(chips.x-.5);`:''}
         }${balanced?`else{
           // The packed path centre and loose angular gravel both keep the
           // original ground contour and the same trampled, shaded border.
           float wash=smoothstep(.357,.781,.38*large.b+.36*wear.w+.18*grain.g+.08*chips.y);
           float gritFade=1.-smoothstep(.005,.032,aa);
           tint*=.867+.231*wash+fine*(.339*(chips.z-.5)+gritFade*.629*(grit.x-.5));
           bump=.287*(chips.zx-.5)+.273*gritFade*(grit.rg-.5);
           rough=.937;
         }
         float rim=known*(1.-smoothstep(.103,.462,abs(2.*pt.a-1.504)));
         float plants=smoothstep(.47,.722,bank+.139*(grit.r-.5));
         vec3 vergeTone=mix(vec3(.119,.064,.028),vec3(.059,.107,.022),plants);
         tint=mix(tint,vergeTone*(.51+.77*chips.g+.41*grain.r)*(1.-.38*pt.g),.74*rim);`:''}
       }`)
     if(balanced)s.fragmentShader=s.fragmentShader.replace('// balanced walk',`
           if(inside){
             // The turf margin rolls onto the footpath; trees shade both.
             vec4 grassEdge=texture2D(pkPatch,cpMetres/480.);
             float cover=pkLevel*smoothstep(.0,.482,grassEdge.a)*(1.-smoothstep(72.,108.,length(cameraPosition.xz-cpMetres)));
             float bank=max(0.,(grassEdge.a-.502)*2.)+.261*(wear.b-.5)+.381*(grain.w-.5)+.282*(chips.r-.5);
             float margin=cover*(1.-smoothstep(.103,.462,abs(2.*grassEdge.a-1.504)));
             float green=smoothstep(.47,.722,bank+.139*(grit.r-.5));
             vec3 blades=mix(vec3(.119,.064,.028),vec3(.059,.107,.022),green);
             tint=mix(tint,blades*(.51+.77*chips.g+.41*grain.r),margin*.689);
             tint*=1.-.37*grassEdge.g*cover;
           }`)
     if(!k.rebuildGround)groundText={base,lawn,pilgrim,fragment:s.fragmentShader}
     return
   }
   // Vary the scan phase over the site, preserving colour/normal alignment.
   // The two oblique samples have independent, gently curved domain warps.
   s.fragmentShader=`
    uniform float pkLevel,pkAutumn,pkSpring;
    ${bloom?.carpet||'vec3 forestFloor(vec3 c,vec2 p,float u,float v){return c;}'}
    uniform sampler2D pkPatch,pkStand;
    // The original 50 cm turf coverage is separate from the clearance
    // around trunks, benches and buildings. Both sides of the walk read
    // the same broken shoreline, including the side under the dirt path.
    float pkBank(vec4 patchSample,vec4 growth,vec4 grit,vec4 grain){
      float edge=max(0.,(patchSample.a-.502)*2.);
      return edge+.261*(growth.b-.5)+.381*(grain.w-.5)+.282*(grit.r-.5);
    }
    // Share one band of trampled vegetation across the height step.
    // Anchor the width to the unperturbed coverage, then let the chips
    // and creepers in the band cross the nominal survey line.
    float pkRim(vec4 surface,float presence,vec4 wear,vec4 grain,vec4 chips,vec4 grit,
                inout vec3 tint,inout vec2 bump){
      float rim=presence*(1.-smoothstep(.103,.462,abs(2.*surface.a-1.504)));
      if(rim>.001){
        float edge=pkBank(surface,wear,chips,grain)+.139*(grit.r-.5);
        float plants=smoothstep(.47,.722,edge);
        float light=.419+.56*grain.r+.61*chips.w+.399*(grit.z-.5);
        vec3 litter=mix(vec3(.239,.168,.079),vec3(.062,.038,.016),smoothstep(.11,.52,edge));
        vec3 runners=mix(vec3(.067,.052,.027),vec3(.128,.193,.039),grain.y);
        vec3 verge=mix(litter,runners,plants)*light*(1.-.38*surface.g);
        tint=mix(tint,verge,rim);
        bump=mix(bump,(chips.yw-.5)*.458+(grit.rg-.5)*.387,rim);
      }
      return rim;
    }
    // Small curled leaves on disturbed ground. Each lies over a tight
    // contact shadow. The crease turns through the stem and into the tip.
    // Never sample outside the current cell or across a movement threshold.
    void pkFallen(sampler2D atlas,vec2 metres,float pixel,vec4 grit,
                  vec4 wear,float density,inout vec3 ground,inout vec2 bump){
      if(pixel>.024||density<.04)return;
      vec2 lattice=mat2(.872,-.49,.49,.872)*metres*vec2(5.8,6.34);
      vec4 sampleA=textureLod(atlas,(floor(lattice)+.5)/256.,0.);
      vec2 L=fract(lattice)-.5-.261*(sampleA.zw-.5);
      float chance=sampleA.x*.56+wear.z*.31+.13*grit.g;
      float leaf=min(1.,density+.241*pkAutumn)*smoothstep(.47-.215*pkAutumn,.66-.215*pkAutumn,chance)*(1.-smoothstep(.0085,.024,pixel));
      vec2 h=sampleA.rb-.5;
      vec2 axis=h*inversesqrt(.00003+dot(h,h));
      float t=dot(L,axis),v=dot(L,vec2(-axis.y,axis.x));
      float len=(.145+.153*sampleA.g)*(1.+.298*pkAutumn);
      float u=t/len;
      v+=(sampleA.w-.5)*.136*(1.-u*u);
      float radius=(.061+.087*sampleA.a)*max(0.,1.-u*u)*(1.-.29*u)*(1.+.32*pkAutumn);
      float sd=max(abs(t)-len,abs(v)-radius)+.039*(grit.y-.5);
      float aa=max(.008,pixel*5.98);
      float fill=1.-smoothstep(-aa,aa,sd);
      float shadow=1.-smoothstep(.017,.068+aa,sd);
      float ridge=(1.-smoothstep(0.,.011+aa,abs(v)))*.018/(.018+aa);
      float folded=mix(.63,1.13,smoothstep(-aa,aa,v));
      vec3 dead=mix(vec3(.039,.021,.009),vec3(.388,.188,.046),sampleA.w);
      dead=mix(dead,vec3(.121,.165,.033),smoothstep(.78,.93,sampleA.g)*.718);
      vec3 fresh=mix(vec3(.316,.085,.023),vec3(.646,.396,.054),sampleA.w);
      dead=mix(dead,fresh,pkAutumn*(.37+.51*sampleA.b));
      ground=mix(ground*(1.-.67*leaf*shadow),dead*(folded+.34*ridge),leaf*fill);
      bump+=leaf*fill*vec2(-axis.y,axis.x)*(.08+.25*folded);
    }
   `+(window.CityLawnNap||'')+s.fragmentShader
    .replace('vec2 q=p*.396;','vec2 q=p*.396+.186*large.xy+.084*wear.zw;')
    .replace('p.yx*.313+5.','p.yx*.313+5.+.29*large.zw-.079*wear.rb')
    .replace('rough=.916;',`
     rough=.916;
     if(kind==3.){
       float nTrees=texture2D(pkStand,(cpMetres/32.+vec2(160.,620.))/vec2(320.,800.)).r;
       float woods=smoothstep(.041,.264,nTrees);
       float pkFade=pkLevel*(1.-smoothstep(72.,108.,length(cameraPosition.xz-cpMetres)));
       vec4 pt=texture2D(pkPatch,cpMetres/480.);
       float known=pkFade*smoothstep(.0,.482,pt.a);
       vec4 pkLocal=mix(vec4(1.,0.,0.,0.),pt,known);
       float bank=known*(1.-smoothstep(.38,.958,pkBank(pt,wear,chips,grain)));
       // The manicured centre of Sheep Meadow. Crossfade to the forest
       // floor along the actual stand density and towards the park drives.
       vec2 local=cpMetres+vec2(1057.,5810.);
       vec2 centre=abs(local)/vec2(164.,123.);
       float sheep=1.-smoothstep(.825,1.136,max(centre.x,centre.y));
       // Preserve the bright open outfield right up to the bare infields.
       // Use the same park axis and oval as the actual lawn clumps.
       vec2 ball=cpMetres+vec2(1060.,6800.);
       vec2 oval=mat2(${parkC},${parkS},${-parkS},${parkC})*ball-vec2(42.,-272.);
       float outfield=1.-smoothstep(.844,1.12,length(oval/vec2(99.,142.)));
       // The south walk divides the closely mown oval from a smaller
       // lawn with uneven drainage, patchy shade and a softer cut.
       // Follow its broad curve towards the eastern inlet. The survey
       // still owns the actual edges around the paths and shoreline.
       vec2 bankLawn=oval-vec2(8.,172.);
       bankLawn.y-=bankLawn.x*.216;
       float south=1.-smoothstep(.674,1.033,length(bankLawn/vec2(91.,51.)));
       outfield=max(outfield,south);
       float meadow=max(sheep,outfield)*(1.-woods*(.88-.626*south));
       bool diamondLawn=abs(local.y)>800.&&outfield>.0;
       vec2 cutAxis=diamondLawn?vec2(${parkS},${parkC}):vec2(.936,.352);
       vec2 lawnPos=diamondLawn?ball:local;
       ${window.Landmarks?.pilgrimHill?`
       // The northwest face of Pilgrim Hill is an open sward in summer.
       // Keep the shaded bed under the lower spreading cherry crowns.
       vec2 phDelta=cpMetres-vec2(-708.765,-6283.303);
       float phRun=1.-smoothstep(.54,1.18,length(phDelta/vec2(28.5,23.7)));
       woods*=1.-.58*phRun;
       meadow=max(meadow,.72*phRun);
       `:''}
       // Mown lawns catch pale oblique stripes. Break larger clumps with
       // blue-green sheltered hollows, bleached straw and leaf mould.
       vec2 drift=vec2(dot(p,vec2(.326,.945)),dot(p,vec2(-.945,.326)));
       vec4 bed=cpRandom(.049*p+vec2(.41,-.27)*large.r);
       float turf=smoothstep(.39,.71,.37*bed.r+.31*large.g+.20*wear.b+.12*grain.z);
       // Wide passes with a faint overlap at the mower wheel. The rows
       // break up in sheltered patches and loose, drier soils.
       float lane=drift.x*.186+.086*bed.b+.012*wear.g;
       float cut=sin(6.283185*lane);
       float overlap=1.-smoothstep(.01,.032+areaPx*.42,abs(fract(lane*2.)-.5));
       float nap=clamp(2.71*cut,-1.,1.);
       float stripe=(.063*nap-.042*overlap)
                   *(1.-woods)*(1.-smoothstep(.286,1.4,px))*(.35+.76*bed.g);
       float dry=smoothstep(.519,.756,.32*large.b+.29*bed.a+.23*wear.g+.16*grain.y);
       float edge=max(bank,1.-smoothstep(.03,.41,pkLocal.r+.16*(wear.r-.5)+.04*(chips.r-.5)));
       float exposed=max(edge*.31,dry*mix(.48,.065,meadow));
       exposed=max(exposed,sheep*pkLocal.b*(.48+.657*grain.g+.396*wear.x));
       vec3 summer=mix(vec3(1.193,1.061,.786),vec3(.698,.962,.741),turf);
       if(meadow>.001){
         // Alternating swaths bend towards one another as the machine
         // follows the grade. Directional sheen reverses with the eye.
         vec2 along=cutAxis,across=vec2(-along.y,along.x);
         float run=dot(along,lawnPos);
         float line=dot(across,lawnPos)+.72*sin(.034*run+.031*lawnPos.y)+.073*(wear.r-.5);
         float cycle=line*.169;
         float turn=sin(6.283185*cycle);
         float lay=clamp(turn*1.735,-1.,1.);
         nap=mix(nap,lay,meadow);
         vec2 toward=(cameraPosition.xz-cpMetres);
         float up=cameraPosition.y-mix(23.,33.,outfield);
         float sheen=dot(along,toward)*inversesqrt(9.+.67*up*up+dot(toward,toward));
         float tracks=1.-smoothstep(.021,.041+areaPx*.51,abs(abs(fract(2.*cycle)-.5)-.432));
         float stripeFade=1.-smoothstep(.415,1.363,areaPx);
         // A quieter crossing pass survives below the fresh swaths.
         float oldCut=clamp(1.39*sin(run*.934+.163*line+.241*large.g),-1.,1.);
         float shear=lay*(.138+.067*sheen)+oldCut*.042-tracks*.168*(1.-smoothstep(.029,.196,areaPx));
         shear*=1.-.639*south;
         stripe=mix(stripe,shear*stripeFade*(.58+.51*large.y+.241*wear.y),meadow);
         // Separate sunny leaf tips, worn yellow thatch and the deeper
         // blue-green blades below. Preserve the relief triangle normals.
         // Broken bands of dry regrowth between deeper, cooler patches.
         // The two scales are tied to local drainage and the mower pass.
         float healthy=smoothstep(.297,.803,.19*grain.g+.33*wear.y+.24*bed.r+.24*large.w);
         vec3 hue=mix(vec3(.684,1.086,.21),vec3(.344,1.369,.337),healthy);
         float crush=smoothstep(.675,.91,grain.y*.432+.41*wear.w+.158*large.z+.225*edge);
         float exposedTips=smoothstep(.593,.781,.21*grain.b+.29*wear.w+.233*bed.b+
                                                .221*large.z+.036*lay+.12*dry);
         hue=mix(hue,vec3(.949,1.117,.309),.52*crush+.381*exposedTips);
         // Deeper rye-green in the open oval. Keep the more golden
         // summer tips and patchy thatch at the Sheep Meadow gates.
         hue*=mix(vec3(1.),vec3(.898,1.037,.573),sheep);
         hue*=mix(vec3(1.),vec3(.682,.792,.519),outfield);
         float value=.943+.319*(grain.y-.5)+.245*(large.w-.5)+.268*(wear.a-.5)+.103*exposedTips;
         if(south>.001){
           // The deck and inlet sides show drier, trampled turf.
           // Broken cooler bands collect in the shallow middle swale.
           float dip=1.-smoothstep(.23,1.,abs(bankLawn.y+.03*bankLawn.x)/26.);
           float soak=.397*bed.g+.278*large.w+.209*wear.r+.116*grain.w;
           float recovery=smoothstep(.346,.696,soak+.087*dip-.069*dry-.082*edge);
           float thin=smoothstep(.55,.806,wear.a*.387+large.b*.334+grain.r*.279+.17*edge);
           vec3 swale=mix(vec3(.758,.936,.247),vec3(.237,.916,.161),recovery);
           swale=mix(swale,vec3(.781,.91,.286),thin*.721);
           hue=mix(hue,swale,south);
           value*=1.+south*(.114-.237*recovery-.13*thin+.166*(grain.w-.5));
         }
         tint=mix(tint,natural*hue*value,meadow);
         // Soft summer shade at the survey roots remains while the
         // realtime light's depth map moves between distant clusters.
         vec2 rootUV=(cpMetres+vec2(1260.,6060.))/vec2(400.,500.);
         float penumbra=texture2D(pkStand,rootUV).g;
         float shaded=penumbra*(.812+.331*wear.g+.357*(large.y-.5));
         tint*=1.-min(.69,shaded*.584)*smoothstep(0.,.112,meadow*sheep);
         summer=mix(summer,vec3(1.),meadow);
         bump+=meadow*along*lay*.065*stripeFade;
       }
       tint*=summer*(.912+stripe+.217*(grain.r-.5)+.059*(bed.z-.5));
       float flecks=.38*grit.r+.21*grit.b+.41*chips.a;
       float pepper=smoothstep(.61,.82,flecks);
       float dark=.94+.24*(grain.a-.5)+.16*(wear.r-.5);
       tint*=max(.21,dark+fine*(.72*(grit.z-.5)-.24*pepper));
       float lit=.31*bed.g+.27*large.a+.27*wear.g+.15*grain.y;
       float leafbed=woods*smoothstep(.29,.746,lit+.41*pkLocal.g+.21*pkLocal.b);
       vec3 earth=mix(vec3(.093,.061,.032),vec3(.231,.164,.085),grain.r*.5+wear.a*.5);
       vec3 soil=earth*(.68+.52*chips.y+.31*grit.a);
       tint=mix(tint,soil,clamp(max(exposed,.64*leafbed)+.18*pkLocal.b,0.,1.));
       tint*=max(.26,1.-woods*(.17+.261*bed.b)-.42*pkLocal.g-.29*pkLocal.b);
       tint=mix(tint,earth*(.53+.89*flecks),edge*.17);
       ${window.CityLawnNap?`
       ctNap(cpNoise,local,cameraPosition.xz-cpMetres,footprint,
          vec2(.936,.352),nap,(1.13-.52*woods)*(1.-.42*edge),tint,bump);
       `:''}
       // Under the trees the thin outer strip is exposed, packed earth.
       // Use the same palette on the path side to hide the polygon edge.
       tint=mix(tint,soil*(.43+.39*grain.w),bank*(.493+.389*woods));
       pkRim(pt,known*woods,wear,grain,chips,grit,tint,bump);
       // Pale stalks on mown lawns, warmer litter beneath woodland.
       // Keep the maintained centre visibly greener than the margins.
       float turn=pkAutumn*(.381+.42*dry+.302*woods+.163*wear.g);
       tint*=mix(vec3(1.),vec3(1.43,.916,.843),turn);
       float spill=pkAutumn*min(1.,.471*edge+.713*woods+.23*dry);
       tint=mix(tint,tint*vec3(1.42,.873,.622)+vec3(.057,.016,.002),spill*(.31+.417*pepper));
       pkFallen(cpNoise,p,areaPx,grit,wear,woods*(.46+.52*edge)+.535*spill,tint,bump);
       tint*=mix(vec3(1.),vec3(.981,1.127,1.036),pkSpring*(.733+.19*wear.g));
       tint=forestFloor(tint,cpMetres,areaPx,pkSpring);
       tint+=vec3(.005,.006,.002);
       if(px<.051){
         vec2 q=drift*vec2(11.,8.);
         vec4 h=cpCell(floor(q));
         vec2 d=fract(q)-.5;
         d=mat2(h.x-.5,.33,.33,.5-h.x)*d;
         float straw=1.-smoothstep(.074,.079+px*6.,abs(d.x*3.59)+abs(d.y-.07*sin(19.*d.x)));
         float seed=step(.91-.25*leafbed,h.y)*smoothstep(.40,.68,wear.y)*straw*fine;
         tint=mix(tint,mix(vec3(.061,.032,.009),vec3(.36,.226,.071),h.z),seed);
         bump+=.095*(grit.rg-.5)+.2*seed*sign(d);
         // Shallow parallel furrows where clipped grass catches the sun.
         // At foot level vary their bearing cell by cell. Fade them long
         // before the pixel footprint makes the highlights flicker.
         if(areaPx<.018){
           vec2 tufts=drift*vec2(27.,19.);
           vec4 variation=cpCell(floor(tufts));
           vec2 axis=normalize(variation.xy-.5+vec2(.06,.118));
           vec2 at=fract(tufts)-.5;
           float u=dot(axis,at),v=dot(vec2(axis.y,-axis.x),at);
           float blade=abs(v+.43*u*u+.035*(grit.x-.5))+.042*u;
           float bladeWeight=(1.-smoothstep(.013,.048+areaPx*28.,blade))
                       *(1.-smoothstep(.182,.46,abs(u)))*(1.-smoothstep(.003,.016,areaPx));
           tint*=1.+bladeWeight*((variation.z-.49)*.835+u*.362);
           bump+=axis*(.067*bladeWeight);
         }
       }
     }
   `)
   .replace('tint=vec3(.329,.216,.119)*(.51+1.14*raw.g+.28*chips.w);',`
      // Type 4 is the Parks trail survey. The worn centre shows packed
      // sandy aggregate, with earth, litter and plant runners at its rim.
      vec4 pt=texture2D(pkPatch,cpMetres/480.);
      float known=pkLevel*smoothstep(.0,.482,pt.a)*
                  (1.-smoothstep(72.,108.,length(cameraPosition.xz-cpMetres)));
      float verge=smoothstep(.018,.547,pkBank(pt,wear,chips,grain))*known;
      float shade=pt.g*known;
      float wash=smoothstep(.357,.781,.38*large.b+.36*wear.w+.18*grain.g+.08*chips.y);
      float dust=.65+.296*raw.g+.112*grain.x+.178*wear.a+.243*(chips.g-.5);
      vec3 sand=mix(vec3(.227,.164,.101),vec3(.367,.261,.162),wash);
      vec3 earth=mix(vec3(.076,.048,.026),vec3(.142,.096,.051),grain.r*.5+wear.a*.5);
      tint=mix(sand,earth,verge)*dust*(1.-.41*shade);
      if(areaPx<.131){
        // Water sheds fine particles toward the lower heel of the track.
        // Chip highlights stay tied to the shape casting the small shadow.
        float stone=.41*chips.a+.37*chips.r+.22*grain.b;
        float facet=smoothstep(.61,.787,stone)-smoothstep(.256,.421,1.-stone);
        float gritFade=1.-smoothstep(.005,.032,areaPx);
        float grainFade=1.-smoothstep(.054,.131,areaPx);
        tint*=1.+grainFade*(.346*(chips.z-.5)+.119*facet)+
              gritFade*(.69*(grit.x-.5)+.361*(grit.y-.5));
        bump+=grainFade*((chips.zx-.5)*.294+gritFade*(grit.rg-.5)*.265);
        float rim=pkRim(pt,known,wear,grain,chips,grit,tint,bump);
        tint/=mix(1.,patina*(1.-.19*damp),rim);
        pkFallen(cpNoise,p,areaPx,grit,wear,.088+.886*verge,tint,bump);
        tint=forestFloor(tint,cpMetres,areaPx,pkSpring);
      }
      rough=.942;
   `)
   if(!k.rebuildGround)groundText={base,lawn,pilgrim,fragment:s.fragmentShader}
 }
 material.needsUpdate=true
 }
 upgrade(road)
 // Sidewalk tiles receive a separate curb-field material during groundBatch.
 // Preserve its surveying pass and apply the same grass shader afterwards.
 if(curbs)road.userData.curbs=(c,h)=>{
   const m=c.group.children.find(o=>o.material===road)
   curbs(c,h)
   if(m&&m.material!==road)upgrade(m.material)
 }
 // CPU collision and edge field at 50 cm spacing. Scan convert the exact
 // municipal ground triangles rather than estimating road and path widths.
 const R=320,N=160,tiles=new Map()
 const id=(x,z)=>floor(x/N)*200+floor(z/N)
 function raster(mask,s,v,I,start=0,end=I.length){
   for(let i=start;i<end;i+=3){
     let a=2*I[i],b=2*I[i+1],c=2*I[i+2]
     if(v[a+1]>v[b+1])[a,b]=[b,a]
     if(v[b+1]>v[c+1])[b,c]=[c,b]
     if(v[a+1]>v[b+1])[a,b]=[b,a]
     const x0=v[a]*.02-.5,y0=v[a+1]*.02-.5,x1=v[b]*.02-.5,y1=v[b+1]*.02-.5,x2=v[c]*.02-.5,y2=v[c+1]*.02-.5
     const main=(x2-x0)/(y2-y0||1),left=(x1-x0)/(y1-y0||1),right=(x2-x1)/(y2-y1||1)
     for(let j=max(0,ceil(y0));j<min(R,y2);j++){
       const x=x0+(j-y0)*main,u=j<y1?x0+(j-y0)*left:x1+(j-y1)*right
       const l=max(0,ceil(min(x,u))),h=min(R,ceil(max(x,u)))
       if(l<h)mask.fill(s,j*R+l,j*R+h)
     }
   }
 }
 function* surveyRows(mask,s,v,I){
   for(let i=0;i<I.length;i+=432){
     raster(mask,s,v,I,i,min(i+432,I.length))
     if(I.length>216)yield
   }
 }
 // Keep the original surveyed turf outside the Great Lawn infields,
 // team seats and backstops. The legacy six centres cover cached builds.
 const diamonds=[[-35,-255,.044],[-31,-357,.20],[-10,-181,-.05],
   [111,-369,PI-.04],[110,-312,PI-.307],[124,-212,PI+.071]]
   .map(([x,z,a])=>({x,z,c:cos(a),s:sin(a)}))
 const azimuth=(window.CityGeo?.theta??Math.atan2(.5387,.8425))-29*PI/180
 const parkC=cos(azimuth),parkS=sin(azimuth)
 const greatZone=(x,z)=>abs(x+1035)<121&&abs(z+7036)<188
 function openOutfield(x,z){
   const u=(x+1060)*parkC-(z+6800)*parkS,v=(z+6800)*parkC+(x+1060)*parkS
   if(((u-42)/99)**2+((v+272)/142)**2>=1)return false
   if(window.Landmarks?.greatLawn?.cuts)return !window.Landmarks.greatLawn.cuts(u,v)
   for(const b of diamonds){
     const dx=u-b.x,dz=v-b.z,t=dx*b.c+dz*b.s
     if(t> -9&&t<29&&abs(dz*b.c-dx*b.s)<26)return false
   }
   return true
 }
 // Keep the inner scan in an ordinary function. A large suspended
 // generator is expensive to resume in the middle of each row.
 function clearances(mask,j0,j1,reverse){
   const d=reverse?-1:1,up=d*R
   for(let j=j0;j<j1;j++){
     let t=reverse?mask.length-1-j*R:j*R,q=t-up
     if(!j){
       for(let i=1;i<R;i++){
         t+=d
         if(mask[t])mask[t]=min(mask[t],mask[t-d]+3)
       }
       continue
     }
     if(mask[t])mask[t]=min(mask[t],mask[q]+3,mask[q+d]+4)
     for(let i=1;i<R-1;i++){
       t+=d;q+=d
       if(mask[t])mask[t]=min(mask[t],mask[t-d]+3,mask[q]+3,mask[q-d]+4,mask[q+d]+4)
     }
     t+=d;q+=d
     if(mask[t])mask[t]=min(mask[t],mask[t-d]+3,mask[q]+3,mask[q-d]+4)
   }
 }
 function writeCells(mask,visible,shade,u,v){
   let j=0,h=4*N*(480*v+u),n=0
   for(;j<N*N;h+=4*(480-N),n+=R){
     const stop=j+N
     for(;j<stop;j++,h+=4,n+=2){
       field[h]=visible[n]&&!mask[n]?255:min(255,(mask[n]+mask[n+1]+mask[n+R]+mask[n+R+1])*3.4)
       // The high bit marks a resident tile. Remaining bits cover the
       // ground before furniture, shrubs or trunk buffers were removed.
       field[h+1]=shade[j];field[h+2]=0
       field[h+3]=128+((visible[n]+visible[n+1]+visible[n+R]+visible[n+R+1])>>3)
     }
   }
 }
 function* region(c){
   const {x,z}=c,mask=new Uint8Array(R*R),shade=new Uint8Array(N*N)
   const runs=window.CityLawnRows?.[floor(x/N)+512*floor(z/N)]
   let lawn=runs?new Uint8Array(1600):null
   if(runs)for(let i=0;i<runs.length;i+=2)lawn.fill(1,runs[i],runs[i]+runs[i+1])
   const ground=c.data.g
   for(const [s,v,I] of ground)if(s===3)yield* surveyRows(mask,255,v,I)
   let trails=null
   for(const [s,v,I] of ground)if(s!==3&&s!==2){
     yield* surveyRows(mask,0,v,I)
     // Only the wooded, unpaved trail network. Never bring verge
     // planting to a bike lane, a bridle road or a surfaced sidewalk.
     if(s===4&&x<=-580&&x+N>=-1530&&(z<=-8430&&z+N>=-9290||z<=-6290&&z+N>=-6700)){
       trails??=new Uint8Array(R*R)
       yield* surveyRows(trails,1,v,I)
     }
   }
   // Retain trees and beds on bridge decks. The Transverse cuts
   // remove planting on the two sunken roadbeds and their stairs only.
   // Apply at half-metre resolution before the clearance transform so
   // broad shrubs stop at the same coping as the much smaller turf.
   const cross=window.CityTransverse
   if(cross?.forPlantCuts&&x<=-570&&x+N>=-1480&&z<=-6700&&z+N>=-7400){
     // The later 5.1/6 m planting margin leaves almost half a metre
     // beyond the furthest point in a 50 cm sample cell.
     const quad=[0,1,2,0,2,3],points=new Float64Array(8)
     cross.forPlantCuts(c,ring=>{
       for(let i=0;i<4;i++){
         points[2*i]=(ring[i][0]-x)*100
         points[2*i+1]=(ring[i][1]-z)*100
       }
       raster(mask,0,points,quad)
     })
     yield
   }
   const visible=mask.slice();yield
   if(lawn&&window.Landmarks?.greatLawn?.clearPlanting&&
      abs(x+80+1035)<201&&abs(z+80+7075)<229){
     // The generalised 4 m run table omits most of the narrow strip
     // around each diamond. Restore only cells in the main oval that
     // contain actual surveyed turf. The half-metre mask remains final.
     for(let j=0;j<40;j++)for(let i=0;i<40;i++){
       const q=i+40*j
       if(lawn[q])continue
       const X=x+i*4+1062,Z=z+j*4+6802
       const u=X*parkC-Z*parkS-42,v=Z*parkC+X*parkS+272
       if((u/98)**2+(v/141)**2>1)continue
       const n=i*8+j*8*R
       if(visible[n]||visible[n+7]||visible[n+7*R]||visible[n+7*R+7])lawn[q]=1
     }
     yield
   }
   // The south side of the loop wraps around an open lawn facing
   // Turtle Pond. A second strip follows the Delacorte approach.
   // Preserve turf only where the survey actually found grass,
   // excluding the theatre, plinths and steps to the viewing deck.
   let southWalk
   if(abs(x+80+1066)<252&&abs(z+80+6914)<152){
     for(let j=0;j<40;j++)for(let i=0;i<40;i++){
       const X=x+2+i*4+1060,Z=z+2+j*4+6800
       const u=X*parkC-Z*parkS,v=Z*parkC+X*parkS
       if(v< -166||v> -66||u< -158||u>154)continue
       if(u< -111?v> -79:u< -1&&v> -107)continue
       const n=i*8+j*8*R
       if(!(visible[n]||visible[n+7]||visible[n+7*R]||visible[n+7*R+7]))continue
       southWalk??=new Uint8Array(1600)
       lawn??=new Uint8Array(1600)
       const q=i+40*j
       southWalk[q]=1
       if(u> -64||v< -102||u< -132)lawn[q]||=2
     }
     yield
   }
   function clear(X,Z,A,B,Y=0,keepOutfield=false,start=0,end=R){
     const a=X-x,b=Z-z
     if(abs(a-80)>80+A+B||abs(b-80)>80+A+B)return
     const C=cos(Y),S=sin(Y)
     const w=A*abs(C)+B*abs(S),d=A*abs(S)+B*abs(C)
     for(let j=max(start,floor((b-d)*2));j<min(end,(b+d)*2);j++){
       const u=j*.5+.25-b
       for(let i=max(0,floor((a-w)*2));i<min(R,(a+w)*2);i++){
         const v=i*.5+.25-a
         if(abs(C*v-S*u)>A||abs(C*u+S*v)>B)continue
         if(keepOutfield){
           const q=(i>>3)+40*(j>>3)
           if(southWalk?.[q]||lawn?.[q]&&openOutfield(v+X,u+Z))continue
         }
         mask[j*R+i]=0
       }
     }
   }
   // Leave a narrow strip of worn ground under each actual run of
   // benches. The metre-grid contact survives beyond the sun map.
   let seats
   function seat(X,Z,a,w){
     const r=w*.5
     if(abs(X-x-80)>82+r||abs(Z-z-80)>82+r)return
     clear(X,Z,r+.207,.741,a)
     ;(seats??=[]).push([X-x,Z-z,cos(a),sin(a),r])
   }
   function tree(X,Z,d){
     const a=X-x,b=Z-z
     const r=1.7+min(1,d*1.49)*2.9+(canopy?.stand(X,Z)||0)*1.3
     for(let j=max(0,floor(b-r));j<min(N,b+r);j++)for(let i=max(0,floor(a-r));i<min(N,a+r);i++){
       const n=j*N+i,k=((i+.5-a)**2+(j+.5-b)**2)/(r*r)
       if(k<1)shade[n]=max(shade[n],255*(1-k)**2)
     }
     clear(X,Z,.31+d*.55,.31+d*.55)
   }
   for(let neighbor of k.world.live.values()){
     if(abs(neighbor.x-x)>N||abs(neighbor.z-z)>N||!neighbor.data)continue
     yield
     for(const lot of neighbor.lots||[]){
       const {x0,z0,x1,z1}=lot
       clear((x0+x1)*.5,(z0+z1)*.5,(x1-x0)*.5+1.6,(z1-z0)*.5+1.6)
     }
     const data=neighbor.data.d||{}
     for(let [X,Z,kind,y,w,d] of data.a||[]){
       if(kind==='base')clear(X+sin(y)*d*.54,Z+cos(y)*d*.54,d*.95,d*.88,y)
       else clear(X,Z,w*.5+.68,d*.5+.75,y)
     }
     for(let [X,Z] of data.f||[])clear(X,Z,1.42,1.42)
     for(let [X,Z,d] of data.t||[])if(X>x-7&&X<x+167&&Z>z-7&&Z<z+167)tree(X,Z,d)
     for(const path of data.p||[]){
       for(let j=5;j<path.length-2;j+=2){
         const a=path[0]+path[j]*.1,b=path[1]+path[j+1]*.1,u=path[0]+path[j+2]*.1,v=path[1]+path[j+3]*.1
         clear((a+u)*.5,(b+v)*.5,1.34,hypot(a-u,b-v)*.5+.84,Math.atan2(u-a,v-b))
       }
     }
   }
   // Let the narrow Inscope beds retain a copy of the relevant path
   // and fixture clearances before the larger park exclusions below.
   if(x===-640&&(z===-5440||z===-5600))window.CityCrownLayout?.limits?.(c,mask)
   let place=0
   for(let {name,b,cover,p} of k.world.marks?.places||[]){
     if(!(++place&63))yield
     // A park may be grouped with its surrounding landmark buildings.
     // The footprint of that group is not a building clearance. Keep the
     // ground survey's lawn inside the park, minus the custom raised walks.
     const turf=p?.park?.turf
     if(turf){
       const [L,T,Ri,B]=turf
       if(x+N<L||x>Ri||z+N<T||z>B){
         clear(b.x,b.z,b.w*.5+1,b.depth*.5+1,b.ry);continue
       }
       const left=max(0,floor((L-x)*2)),right=min(R,ceil((Ri-x)*2))
       const top=max(0,floor((T-z)*2)),bottom=min(R,ceil((B-z)*2))
       const was=mask.slice()
       clear(b.x,b.z,b.w*.5+1,b.depth*.5+1,b.ry)
       for(let j=top;j<bottom;j++){
         if(j%16===0)yield
         for(let i=left;i<right;i++){
           const n=i+R*j
           if(!was[n])continue
           const a=x+(i+.5)*.5,d=z+(j+.5)*.5
           const [u,v]=p.park.local(a,d)
           if(p.park.grass(u,v))mask[n]=was[n]
         }
       }
       continue
     }
     if(name==='strawberryFields'&&p.clearPlanting){
       if(abs(x+80-b.x)<128&&abs(z+80-b.z)<128)p.clearPlanting(clear,seat)
       continue
     }
     if(name==='dakota'){
       // The 480 m CPW streaming envelope extends through the park as
       // far as West Drive. Stop clearing at the actual park wall.
       // Both gate returns and both signs extend beyond that boundary.
       const half=b.w*.5+1,depth=b.depth*.5+1
       if(abs(x+80-b.x)>80+half+depth||abs(z+80-b.z)>80+half+depth)continue
       const a=b.ry,c=cos(a),s=sin(a),shift=max(0,(half-19.86)*.5)
       clear(b.x-c*shift,b.z+s*shift,half-shift,depth,a)
       for(const [u,v,w,d,t] of [[27.84,-11.79,7.919,.823,0],[26.04,11.73,6.873,.823,0],
          [49.714,-15.913,1.227,.581,2.16],[27.27,-12.11,1.227,.581,0]])
         clear(b.x+u*c+v*s,b.z-u*s+v*c,w,d,a+t)
       continue
     }
     // Kinderberg clears the grade change, both walks and the trellis in
     // parkSouth.maskFurniture. Its rotated bounds include park woodland.
     if(name==='reservoir'||name==='riverside'||name==='highline'||name==='kinderberg')continue
      // Two landmark envelopes extend north over the Dene trail. Keep
      // a tapered patch of surveyed turf in this one tile. Preserve the
      // half-metre cutouts for every path, tree, fixture and other site.
      if(x===-800&&z===-5760&&(name==='gapstow'||name==='parkSouth')){
        const was=mask.slice()
        clear(b.x,b.z,b.w*.5+1,b.depth*.5+1,b.ry)
        for(let j=35;j<193;j++){
          const d=z+.25+.5*j+5703
          const half=34.5*Math.sqrt(max(0,1-(d/39.5)**2))
          if(!half)continue
          const u=-672+.429*d-x
          const a=ceil(2*(u-half)),b=min(R-3,floor(2*(u+half)))
          if(b>a)mask.set(was.subarray(j*R+a,j*R+b),j*R+a)
        }
        yield
        continue
      }
     if((name==='artistsGate'||name==='artisansGate'||name==='davisCenter')&&p.clearPlanting){
       const reach=81+.5*(b.w+b.depth)
       if(abs(b.x-x-80)<reach&&abs(b.z-z-80)<reach)p.clearPlanting(clear)
       continue
     }
     if(name==='fortWashington'&&p.clearPlanting){
       if(x< -3251&&x+N> -3404&&z< -15778&&z+N> -15895)p.clearPlanting(clear)
       continue
     }
     if((name==='fortTryonGarden'||name==='fortTryonBillings')&&p.clearPlanting){
       if(x< -3348&&x+N> -3610&&z< -15784&&z+N> -16198)p.clearPlanting(clear)
       continue
     }
     if(name==='northPool'&&p.clearPlanting){
       if(x< -1340&&x+N> -1519&&z< -8513&&z+N> -8664)p.clearPlanting(clear)
       continue
     }
     if(name==='northRavine'&&p.clearPlanting){
       if(x< -1088&&x+N> -1355&&z< -8628&&z+N> -8927)p.clearPlanting(clear)
       continue
     }
     if((name==='northWoods'||name==='northHuddlestone')&&p.clearPlanting){
       if(abs(b.x-x-80)<155&&abs(b.z-z-80)<155)p.clearPlanting(clear)
       continue
     }
     if(name==='greatLawn'){
       if(p.clearPlanting){
         if(abs(x+80+1037)<235&&abs(z+80+7126)<329)p.clearPlanting(clear,seat)
         continue
       }
       // The two northern practice grounds are outside the mown oval.
       for(const {X,Z} of p.fields)clear(X,Z,24,23,b.ry)
       continue
     }
     // The park pavilion batches span hundreds of metres between
     // buildings. Keep their individual sites clear without sterilising
     // the woods between them. Custom paths and gardens keep their masks.
     // Vista Rock's authored beds and mapped footpaths end 55 m
     // south of the anchor. Leave the southern Ramble to the survey.
     if(name==='belvedere'){
       const offset=(b.depth*.5-55)*.5
       const X=b.x-offset*sin(b.ry),Z=b.z-offset*cos(b.ry),w=b.w*.5+1,d=b.depth*.5-offset+1
       if(abs(X-x-80)>80+w+d||abs(Z-z-80)>80+w+d)continue
       // The ballfield exception tests six infield polygons per cell.
       // Yield between stripes of the Great Lawn instead of testing a
       // 160 m sheet in the same frame as a new batch of grass.
       if(lawn)for(let j=0;j<R;j+=12){clear(X,Z,w,d,b.ry,true,j,j+12);yield}
       else clear(X,Z,w,d,b.ry)
       continue
     }
     if(name==='isleMeer'&&abs(z+80+9234)<247){
       if(p.pathSeats)for(let a of p.pathSeats)seat(...a)
       if(p.pathLights)for(let [X,Z] of p.pathLights)clear(X,Z,.341,.341)
     }
     // Six pavilions share a 722 by 419 m envelope over North Woods.
     // Retain their local clearance and the larger garden and pool
     // sites, without removing the forest floor around the Ravine.
     if((name==='isleRamble'||name==='isleSheep'||name==='isleDairyOuter'||name==='isleMeer')&&cover?.length){
       for(const {box:[l,t,r,d]} of cover)clear((l+r)/2,(t+d)/2,(r-l)/2+5,(d-t)/2+5)
       if(name==='isleRamble')clear(-837,-6413,40,24,-.768)
       if(name==='isleMeer'){
         // Fallback footprints when the detailed sites are not loaded.
         if(!window.Landmarks?.davisCenter)clear(-1076,-9018,47,61,-.31)
         clear(-905,-9234,21,16,.346)
       }
       if(name==='isleDairyOuter'){
         clear(-1274,-5719,45,43,.28)
       }
       continue
     }
     clear(b.x,b.z,b.w*.5+1,b.depth*.5+1,b.ry)
   }
   if(abs(x+80+1032)<104&&abs(z+80+6889)<91){
     // Worn landings inside the two partial rings on Turtle Pond.
     // The same low-frequency earth channel darkens each stone foot.
     seat(-1015.48,-6885.1,1.178,5.02)
     seat(-1014.48,-6885.42,1.348,4.12)
     seat(-1016.45,-6885.36,.934,3.22)
     seat(-1048.11,-6893.69,.626,2.42)
     for(const [X,Z,w,d,,a]of turtleSites){
       seat(X,Z,a,w*1.29)
       clear(X,Z,w+.342,d+.342,a)
     }
     // Where the turf has worn through, lower its coverage before
     // the existing dirt-edge filter and half-metre clearance passes.
     function wear(X,Z,a,w,d){
       const C=cos(a),S=sin(a),reach=w+d
       for(let j=max(0,floor((Z-z-reach)*2));j<min(R,(Z-z+reach)*2);j++)
         for(let i=max(0,floor((X-x-reach)*2));i<min(R,(X-x+reach)*2);i++){
           const u=x+.25+.5*i-X,v=z+.25+.5*j-Z
           const r=((u*C-v*S)/w)**2+((v*C+u*S)/d)**2
           const n=i+j*R
           if(r<1.23){
             visible[n]*=clamp(1.62*r-.976)
             if(r<.766)mask[n]=0
           }
         }
     }
     wear(-1015.39,-6885.47,1.231,3.82,2.282)
     wear(-1015.32,-6882.56,1.566,2.16,1.128)
     wear(-1017.25,-6886.32,.538,1.923,1.403)
     wear(-1047.95,-6893.15,-.191,2.835,1.937)
     yield
   }
   clear(hard.x,hard.z,7.918,28.29,.1743)
   clear(soft.x,soft.z,7.62,23.76,.51141)
   clear(-908.76,-5780.65,2.771,22.736,.51141)
   if(pine&&abs(x+80+1168)<168&&abs(z+80+7237)<160){
     // The Pinetum is open even beneath the evergreen branches.
     // Keep the separate ground and trunk masks at half-metre scale.
     for(let j=0;j<40;j++)for(let i=0;i<40;i++){
       const n=i*8+j*8*R
       if(!(visible[n]||visible[n+7]||visible[n+7*R]||visible[n+7*R+7]))continue
       if(!pine.open(x+2+i*4,z+2+j*4))continue
       lawn??=new Uint8Array(1600)
       lawn[i+40*j]||=2
     }
     for(const [X,Z,a]of pine.tables){
       for(const side of [-.537,.537])seat(X+sin(a)*side,Z+cos(a)*side,a,1.985)
     }
     for(const [X,Z]of pine.posts)clear(X,Z,.38,.38)
     yield
   }
   if(abs(x+80+998)<135&&abs(z+80+5911)<133){
     const {X,Z,angle,bed}=lilacLayout()
     clear(X,Z,.805,.772,angle)
     for(const [x,z,w]of bed)tree(x,z,w*.036)
   }
   if(abs(x+80+1085)<239&&abs(z+80+5800)<242){
     const {lights,bays,gaps,strips}=meadowPaths()
     // Leaf-on survey omitted the grass beneath the perimeter trees.
     // The winter imagery shows open ground from every gate. Restore
     // these cells to short turf, still clipped by the actual paving.
     for(let j=0;j<40;j++){
       const strip=strips.get(z+2+j*4)
       if(!strip||strip[0]>=x+160||strip[1]<x)continue
       lawn??=new Uint8Array(1600)
       for(let i=max(0,floor((strip[0]-x)/4));i<=min(39,floor((strip[1]-x)/4));i++){
         const n=i*8+j*8*R
         if(visible[n]||visible[n+7]||visible[n+7*R]||visible[n+7*R+7])lawn[40*j+i]||=2
       }
     }
     for(const [X,Z]of lights)clear(X,Z,.384,.384)
     for(const {x:X,z:Z,w,c,s}of bays)clear(X+w*.5*c,Z-w*.5*s,w*.51,.316,Math.atan2(s,c))
     for(const [X,Z,a,r]of gaps){
       // Scattered worn patches become a softer trace beyond the gates.
       for(let j=0;j<3;j++){
         const d=.437+j*.789
         seat(X+d*sin(a),Z+d*cos(a),a,2*r*(1.-.317*j))
       }
     }
   }
   yield
   for(let index=0;index<rocksites.length;index++){
     const [X,Z,w,h,,a]=rocksites[index]
     if(abs(X-x-80)>80+w+h||abs(Z-z-80)>80+w+h)continue
     if(index<firstRock)clear(X,Z,w*1.07+.36,h*1.06+.36,a)
     else{
       // The planting line follows the exposed stone. A rectangular
       // clearing here used to leave a conspicuous lawn around every toe.
       const C=cos(a),S=sin(a),rad=w+h+.5
       for(let j=max(0,floor(2*(Z-z-rad)));j<min(R,2*(Z-z+rad));j++)
         for(let i=max(0,floor(2*(X-x-rad)));i<min(R,2*(X-x+rad));i++){
           const u=i*.5+.25+x-X,v=j*.5+.25+z-Z
           const U=(u*C-v*S)/(w+.046),V=(u*S+v*C)/(h+.046)
           if(U*U+V*V<edgeRadius(index,Math.atan2(V,U))**2)mask[j*R+i]=0
         }
     }
     for(let j=max(0,floor(Z-z-w-h));j<min(160,Z-z+w+h);j++)for(let i=max(0,floor(X-x-w-h));i<min(160,X-x+w+h);i++){
       const u=i+.5+x-X,v=j+.5+z-Z
       const d=((u*cos(a)-v*sin(a))/w)**2+((v*cos(a)+u*sin(a))/h)**2
       shade[j*N+i]=max(shade[j*N+i],255*clamp(2.54-1.57*d))
     }
   }
   // The shoulder of the low ledge has a close dark edge in the grass.
   // Keep this in the same field as the taller rocks. At oblique angles
   // the transition then survives outside the moving sun shadow.
   if(abs(x+80-ribX)<85&&abs(z+80-ribZ)<89){
     for(let i=0;i<ledgeCm.length;i++){
       const h=ledgeCm[i]
       if(h<0)continue
       const U=(i%11)*.5-2,V=floor(i/11)*.5-7.5
       const X=ribX-x+ribC*U+ribS*V,Z=ribZ-z+ribC*V-ribS*U
       for(let a=max(0,floor(X-1.61));a<min(N,X+1.61);a++)
         for(let b=max(0,floor(Z-1.61));b<min(N,Z+1.61);b++){
           const d=(a+.5-X)**2+(b+.5-Z)**2
           shade[b*N+a]=max(shade[b*N+a],min(255,(436+.7*h)*(1.-d*.491)))
         }
     }
   }
   yield
   // Two chamfer passes give path clearance in sixths of one metre.
   for(let j=0;j<R;j+=32){clearances(mask,j,j+32,false);yield}
   for(let j=0;j<R;j+=32){clearances(mask,j,j+32,true);yield}
   const u=(floor(x/N)%3+3)%3,v=(floor(z/N)%3+3)%3
   writeCells(mask,visible,shade,u,v)
   if(seats)for(const [X,Z,C,S,w] of seats){
     const A=abs(C)*w+1.66,B=abs(S)*w+1.66
     for(let j=max(0,floor(Z-B));j<min(N,ceil(Z+B));j++)for(let i=max(0,floor(X-A));i<min(N,ceil(X+A));i++){
       const a=i+.5-X,b=j+.5-Z,h=4*((j+N*v)*480+i+N*u)+2
       const d=max(0,abs(a*C-b*S)-w)**2+(a*S+b*C+.122)**2
       if(d<1.911)field[h]=max(field[h],177*(1.-d/1.911)**2)
     }
   }
   for(const site of flowerSites)if(x===site.X&&z===site.Z){
     const tile={x,z,u,v,mask,shade}
     if(!site.bed)yield* flowerRoots(tile,site)
     for(const [a,b,w] of site.bed)plantShade(tile,a,b,.612+.565*w,site.wood?237:142)
   }
   context.needsUpdate=true
   return {x,z,u,v,mask,shade,lawn,trails,source:c}
 }
 // Eight source sprays in a single cutout atlas. Leaves follow each stem.
 function* botanical(canvas,low=eco,random=rnd){
   const s=low?160:336,r=random(2502)
   const el=canvas?canvas(4*s,2*s):document.createElement('canvas')
   if(!canvas){el.width=4*s;el.height=2*s}
   const c=el.getContext('2d',canvas?{willReadFrequently:true}:undefined)
   c.scale(s/224,s/224)
   function stem(a,b,x,y,w,tone){
     c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=tone;c.lineWidth=w;c.stroke()
   }
   function leaf(x,y,t,w,h,color){
     // A slightly bowed lanceolate outline reads differently on the
     // feathered fronds, the broader bramble and the oval flower petals.
     c.fillStyle=color;c.beginPath()
     if(h<=w*1.09)c.ellipse(x,y,w,h,t,0,TAU)
     else{
       const u=cos(t)*w,v=sin(t)*w,p=sin(t)*h,q=-cos(t)*h
       c.moveTo(x-p,y-q)
       c.bezierCurveTo(x-p*.45+u*1.42,y-q*.45+v*1.42,x+p*.37+u,y+q*.37+v,x+p,y+q)
       c.bezierCurveTo(x+p*.27-u*.87,y+q*.27-v*.87,x-p*.32-u*1.57,y-q*.32-v*1.57,x-p,y-q)
     }
     c.fill()
   }
   // Two sides of an arched leaf tilt in different directions.
   // A small warm midrib remains on the broader, sunward faces.
   function folded(x,y,a,w,L,hue,sat,light){
     const p=sin(a)*L,q=-cos(a)*L,u=cos(a)*w,v=sin(a)*w
     const side=r()>.44?1:-1
     for(let s=-1;s<=1;s+=2){
       const bow=s*(.91+.69*r()),blend=s===side?1.15:.786
       c.fillStyle='hsl('+hue+','+sat+'%,'+light*blend+'%)'
       c.beginPath();c.moveTo(x,y)
       c.bezierCurveTo(x+.23*p+u*bow,y+.23*q+v*bow,x+.71*p+u*bow*.93,y+.71*q+v*bow,x+p,y+q)
       c.quadraticCurveTo(x+.5*p-.17*u,y+.5*q-.17*v,x,y);c.fill()
     }
     if(light>27&&L>8.4){
       stem(x,y,x+.83*p,y+.83*q,.399,'#e4da8c93')
       if(L>10.1){
         c.beginPath()
         for(let j=0;j<3;j++){
           const k=.161+.172*j
           c.moveTo(x+k*p,y+k*q)
           c.lineTo(x+(k+.174)*p+side*.677*u,y+(k+.174)*q+side*.677*v)
         }
         c.lineWidth=.311;c.strokeStyle='#f9eb9964';c.stroke()
       }
     }
   }
   function* tuft(species){
     if(species===3){
       // The central rachis continues through the arch of each frond.
       for(let b=0;b<11;b++){
         const p=(b+r())/11*2-1,k=1-abs(p),Y=97+k*82+r()*28
         const X=112+p*(73+r()*27),u=112+(r()-.5)*38
         let x=u,y=221
         for(let i=1;i<=17;i++){
           const f=i/17,q=f/(.47+.53*f)
           const a=u+(X-u)*f,B=221-Y*q+abs(p)*f*f*33
           stem(x,y,a,B,1.81-1.32*f,i<5?'#5c5629':'#94a548')
           if(i>3)for(let s of [-1,1]){
             const t=1.24*p*f+s*(1.17-.42*f)+r()*.36
             const L=(14+20*sin(PI*f))*(1.22-.53*f)*(.72+r()*.33)
             const lum=19+13*f+r()*14+3*s+5*k
             leaf(a+.46*sin(t)*L,B-.46*cos(t)*L,t,1.11+r()*1.88,.53*L,
               'hsl('+(80+r()*21)+',42%,'+lum+'%)')
           }
           x=a;y=B
         }
         if(b===5)yield
       }
     }else if(species===1||species===2){
       // Late seedheads, sedges and occasional branched white asters.
       const floret=species===2
       for(let i=0;i<71;i++){
         const s=r()-.5,u=112+s*103,v=222-r()*11
         const X=112+s*149+(r()-.5)*66,Y=44+r()*112+37*abs(s)
         const lean=(r()-.5)*98,dx=.51*(u+X)+lean,dy=Y-37*r()
         const w=.3+r()*1.72
         c.fillStyle='hsl('+(69+r()*27)+',42%,'+(19+22*r())+'%)'
         c.beginPath();c.moveTo(u-w,v)
         c.quadraticCurveTo(dx-w,dy,X,Y)
         c.quadraticCurveTo(dx+w,dy+1.53*w,u+w,v);c.fill()
       }
       for(let i=0;i<(floret?8:12);i++){
         let x=112+(r()-.5)*52,y=219
         const X=112+(r()-.5)*146,Y=16+r()*107
         for(let j=1;j<=7;j++){
           const t=j/7,U=x+(X-x)/(8-j),V=219-(219-Y)*t
           stem(x,y,U,V,1.47-.83*t,floret?'#718131':'#b79852')
           if(floret&&j>=3){
             const s=j%2?1:-1,a=U+17*s*r(),b=V-13*r()
             stem(U,V,a,b,.77,'#877a3d')
             folded(U,V,s*(1.2+r()),2.76,11,85,44,31+8*r())
             if(j>=5){
               for(let h=0;h<7;h++){
                 const a1=h*.897,l=1.82+r()*1.79
                 leaf(a+l*cos(a1),b+.67*l*sin(a1),a1,2.71,1.31,h<4?'#ddd0b2':'#fff5d4')
               }
               leaf(a,b,0,1.6,1.2,'#cb912e')
             }
           }
           x=U;y=V
         }
         if(!floret)for(let j=0;j<7;j++){
           const s=j%2?1:-1
           leaf(x+1.56*s,y+j*1.76,s*.68,.79,4.66,j>2?'#bcaf64':'#e8cf89')
         }
       }
     }else{
       const cane=species===7,young=species===0,cool=species===5,flower=species===6
       const count=young?3:cane?6:9
       const hue0=young?86:cane?81:cool?101:flower?82:76
       const phase=r()*TAU,offset=(r()-.5)*27
       for(let b=0;b<count;b++){
         const p=(b+.89*r())/count*2-1
         const lean=young?b===0?-.43:b===1?.61:.013:p
         const start=112+(young?offset:(r()-.5)*(cane?61:77))
         const X=112+lean*(young?77:cane?94:88)
         const reach=(young?199:cane?143:173)+19*sin(7*p+phase)-r()*28
         const rise=reach*(1-(young?.53:cane?.16:.33)*abs(lean))
         const bow=(r()-.5)*45,knee=cane?47:young?0:22
         let x=start,y=222
         const ch=sin(phase+2.81*b),hue=hue0+11*ch+r()*7
         const nodes=young?12:8
         for(let j=1;j<=nodes;j++){
           const f=j/nodes
           const u=start+(X-start)*f+bow*sin(PI*f)
           const v=222-rise*f*(1.73-.73*f)-knee*sin(PI*f)
           const wood=(young?3.18:1.93)*(1.11-.91*f)
           stem(x,y,u,v,wood,j<4?'#5b4933':'#746630')
           if(j>(young?3:0)){
             const arms=(young||!cane&&j<7)?2:1
             for(let a=0;a<arms;a++){
               const s=(a+j)%2?1:-1
               const extent=min(95-s*(u-112),(.58+.54*r())*(young?76:cane?33:41)*(.99-.29*f))
               const lift=1.4+r()*24+(young?5:0)
               let A=u,B=v
               const pair=young?8:cane?7:6
               for(let h=1;h<=pair;h++){
                 const t=h/pair
                 const U=u+extent*t*s,V=v-t*lift-6.7*sin(PI*t)+1.65*sin(3.09*h)
                 stem(A,B,U,V,.79+.33*(1.-t),'#676234')
                 const a0=h%2?1.71:.247
                 const bearing=s*(a0+.41*lean+.95*(r()-.5))
                 const L=(young?6.92:cane?10.53:cool?8.76:9.37)*(.61+.67*r())
                 const w=L*(cool?.242:cane?.323:.302)*(.81+.36*r())
                 const sun=sin(4.91*f+phase)+.76*ch
                 const lum=13.2+f*11.9+12.8*r()+sun*3.3+3.2*s+2.4*t
                 folded(U,V,bearing,w,L,hue+r()*11,36+12*r(),lum)
                 if(h===pair||h===2&&r()>.74)folded(U,V,bearing-1.17*s,.851*w,.89*L,hue+3,38,lum+3)
                 A=U;B=V
               }
             }
           }
           x=u;y=v
         }
         if(flower&&r()>.36){
           // Branched cream racemes above the outer shoots.
           const u=x-5+10*r(),v=y-8-r()*12
           stem(x,y,u,v,.72,'#8a8c40')
           for(let i=0;i<19;i++){
             const f=i/19
             leaf(x+f*(u-x)+(r()-.5)*(9-5*f),y+f*(v-y),r(),1.42,1.74,r()<f?'#f5e9c6':'#b7a483')
           }
         }
         if(b%3===1)yield
       }
     }
     const grad=c.createLinearGradient(0,19,0,222)
     grad.addColorStop(0,'rgba(226,242,153,.097)')
     grad.addColorStop(.57,'rgba(32,51,23,.076)')
     grad.addColorStop(1,'rgba(32,28,18,.394)')
     c.globalCompositeOperation='source-atop';c.fillStyle=grad;c.fillRect(0,0,224,224)
   }
   for(let i=0;i<8;i++){
     c.save();c.translate(i%4*224,(i>>2)*224);c.beginPath();c.rect(4,3,216,218);c.clip()
     yield*tuft(i);c.restore();yield
   }
   if(canvas)return c.getImageData(0,0,el.width,el.height).data
   const map=new T.CanvasTexture(el);map.anisotropy=low?1:2
   map.colorSpace=T.SRGBColorSpace;map.name='Park · summer understorey'
   return map
 }
 let foliage,atlas,brush,leafDepth,bank
 function acceptAtlas(map){
   atlas=map;brush=null
   if(bank){bank.map.dispose();bank.map=atlas;bank.needsUpdate=true}
 }
 const nursery=window.CityBotanical?.prepare?.(k,botanical,data=>{
   const s=eco?160:336
   if(atlas||data?.length!==s*s*32)return
   const map=new T.DataTexture(new Uint8Array(data.buffer),4*s,2*s,T.RGBAFormat)
   map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
   map.generateMipmaps=true;map.flipY=true;map.anisotropy=eco?1:2
   map.colorSpace=T.SRGBColorSpace;map.name='Park · summer understorey'
   map.needsUpdate=true
   acceptAtlas(map)
 })
 const time={value:0},reach={value:89},grassReach={value:15}
 let target=89,grassTarget=15
 function fronds(limit,range){
   if(range<=30)return lawn(limit,range)
   if(!foliage){
     foliage=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,alphaTest:.318,alphaToCoverage:!eco,vertexColors:false})
     function project(s,depth=false){
       s.uniforms.pkTime=time;s.uniforms.pkReach=reach;s.uniforms.pkEye={value:k.eye}
       s.uniforms.pkWind=windForce
       s.vertexShader='attribute vec4 foot,habit;uniform vec3 pkEye;uniform float pkTime,pkReach,pkWind;varying vec4 pkHue;\n'+s.vertexShader
       .replace('#include <uv_vertex>',`
         #include <uv_vertex>
         float id=floor(habit.z);
         // Mirror alternate fans while keeping each foot stationary.
         vec2 uvPlant=vec2(fract(habit.z*19.)>.5?1.-uv.x:uv.x,uv.y);
         vMapUv=(vec2(mod(id,4.),1.-floor(id*.25))+uvPlant)/vec2(4.,2.);
         // Through each stand, shift from cool sheltered shoots on the
         // lower bank to slightly warmer ridges catching the skyline.
         float bank=sin(.518*foot.x+.389*foot.z)+.69*cos(foot.x*.227-foot.z*.411);
         float canopy=sin(.104*foot.x+.293*foot.z)-.76*cos(.616*foot.z-.381*foot.x);
         float value=habit.w*(.932+.083*bank+.059*canopy);
         pkHue=vec4(value,clamp(.403+.27*fract(habit.z)+.158*canopy,0.,1.),uv.y,uv.x);
       `)
       .replace('#include <beginnormal_vertex>',`
         // Individual stems rise, then bow outward. A single plane normal
         // left a tube of constant brightness down each spray.
         float angle=floor(foot.w)/128.;
         float turn=fract(habit.z*17.)-.5;
         vec2 across=vec2(cos(angle),sin(angle));
         vec2 lean=across*(uv.x-.5)*1.55+vec2(-across.y,across.x)*(.539+.52*turn);
         vec3 objectNormal=normalize(vec3(lean.x,.331+.953*uv.y,lean.y));
       `)
       .replace('#include <begin_vertex>',`
         float a=floor(foot.w)/128.;
         vec2 tangent=vec2(cos(a),sin(a));
         float wind=pkTime*.894-dot(foot.xz,vec2(.2376,.1056))+.47*sin(pkTime*1.73-foot.x*.424-foot.z*.297);
         float sight=distance(foot.xyz,pkEye);
         float size=1.-smoothstep(pkReach*.76,pkReach,sight);
         // Let off-trail walkers part the nearest leaves without letting
         // camera-scale cards fill the view. Keep planted roots stationary.
         float clear=smoothstep(habit.x*.5+.47,habit.x*.75+1.02,distance(pkEye.xz,foot.xz));
         size*=mix(.29,1.,max(clear,smoothstep(2.4,5.6,abs(pkEye.y-foot.y))));
         float u=uv.x-.5;
         vec3 transformed=foot.xyz;
         float habitBias=fract(habit.z*31.)-.5;
         vec2 d=tangent*((.893+.107*uv.y)*u+.173*uv.y*habitBias)*habit.x;
         // Fold each half along the central stem, leaving a continuous
         // base. An isolated raised centre used to split a grazing fan
         // into four disconnected triangles on a downhill sight line.
         float fold=(1.-4.*u*u)*uv.y;
         float outward=fract(habit.z*13.6)-.5;
         transformed.xz+=size*(d+vec2(-tangent.y,tangent.x)*(uv.y*habit.y*(.201+.319*habitBias+.594*u*habitBias)+habit.x*fold*(.138+.169*outward)));
         transformed.xz+=size*uv.y*uv.y*habit.y*pkWind*vec2(.032,.014)*sin(wind);
         transformed.y+=habit.y*uv.y*size*(.968+.56*u*habitBias+(.084+.141*outward)*fold)+u*(fract(foot.w)-.5)*2.*size;
       `)
       if(!depth)summerLight(s)
     }
     foliage.onBeforeCompile=s=>project(s)
     foliage.customProgramCacheKey=()=> 'park-understorey9'
     // Share the cutout and the viewer's falloff with the shadow camera,
     // including wind. Flat grass clumps deliberately skip this pass.
     if(!eco){
       leafDepth=new T.MeshDepthMaterial({map:atlas,side:T.DoubleSide,alphaTest:.41,depthPacking:T.RGBADepthPacking})
       leafDepth.onBeforeCompile=s=>project(s,true)
       leafDepth.customProgramCacheKey=()=> 'park-understorey9-depth'
     }
   }
   const g=new T.InstancedBufferGeometry()
   const points=[-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],uv=[0,0,1,0,1,1,0,1],normals=[0,1,0,0,1,0,0,1,0,0,1,0]
   if(!eco){points.push(0,0,0,0,1,0);uv.push(.5,0,.5,1);normals.push(0,1,0,0,1,0)}
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(eco?[0,1,2,0,2,3]:[0,4,5,0,5,3,4,1,2,4,2,5])
   const buf=new T.InstancedInterleavedBuffer(new Float32Array(limit*8),8)
   buf.setUsage(T.DynamicDrawUsage)
   g.setAttribute('foot',new T.InterleavedBufferAttribute(buf,4,0))
   g.setAttribute('habit',new T.InterleavedBufferAttribute(buf,4,4))
   g.instanceCount=0
   const mesh=new T.Mesh(g,foliage)
   if(leafDepth){mesh.castShadow=true;mesh.customDepthMaterial=leafDepth}
   mesh.name='Understorey '+range+' m';mesh.frustumCulled=false
   mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.visible=false
   group.add(mesh)
   return {g,mesh,buf,limit,range}
 }
 // The stationary, hand-placed sprays around bridges share the same
 // sheet as the moving understorey. Their roots and bends are in the mesh.
 // A cold jump may request the banks while the sheet is still being drawn.
 function bankPlants(){
   if(bank)return bank
   const map=atlas||new T.DataTexture(new Uint8Array(4),1,1,T.RGBAFormat)
   if(!atlas)map.needsUpdate=true
   bank=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.318,alphaToCoverage:!eco,vertexColors:true})
   bank.name='Park · rooted sprays';bank.userData.parkPlantSheet=true
   bank.onBeforeCompile=s=>{
     s.vertexShader='varying vec4 pkHue;\n'+s.vertexShader
     .replace('#include <uv_vertex>',`
       #include <uv_vertex>
       pkHue=vec4(1.,.53,fract(2.*uv.y),fract(4.*uv.x));
     `).replace('#include <beginnormal_vertex>',`
       vec3 objectNormal=normalize(vec3(normal.x,.541+.37*pkHue.z+.41*normal.y,normal.z));
     `)
     summerLight(s)
   }
   bank.customProgramCacheKey=()=> 'park-rooted-2'
   return bank
 }
 function summerLight(s){
       s.uniforms.pkAutumn=autumn;s.uniforms.pkSpring=spring;s.uniforms.pkSky=skyFill
       const light=T.ShaderChunk.lights_lambert_pars_fragment.replace(
         'vec3 irradiance = dotNL * directLight.color;',`
           float turn=dot(geometryNormal,directLight.direction);
           float through=saturate(-dot(geometryViewDir,directLight.direction));
           float wrap=.76*saturate((turn+.26)*.82)+.089;
           float scatter=.114*saturate(-turn)+through*through*(.121+.174*through);
           vec3 irradiance=directLight.color*(wrap+vec3(.941,1.,.51)*scatter*(.37+.75*pkHue.z));
         `)
       s.fragmentShader='varying vec4 pkHue;uniform float pkAutumn,pkSpring;uniform vec3 pkSky;\n'+s.fragmentShader
       .replace('#include <lights_lambert_pars_fragment>',light)
       .replace('#include <alphatest_fragment>',`
         vec3 face=cross(dFdx(vViewPosition),dFdy(vViewPosition));
         float facing=abs(dot(normalize(face),normalize(vViewPosition)));
         float exposed=smoothstep(.036,.872,pkHue.z+.132*abs(pkHue.w-.5));
         vec3 flush=mix(vec3(.82,.926,1.202),vec3(1.149,1.033,.77),pkHue.y);
         // Correct the dark fringe where translucent leaf edges mix
         // with transparent black inside a small mip.
         diffuseColor.rgb*=pkHue.x*flush*(.701+.492*exposed)*(1.+.71*(1.-diffuseColor.a));
         float distanceFade=smoothstep(4.,38.,length(vViewPosition));
         diffuseColor.a*=smoothstep(.069,.274,facing)*(1.+.748*distanceFade);
         #include <alphatest_fragment>
       `).replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         normal*=faceDirection;
         if(pkAutumn>.001){
           float exposed=smoothstep(.12,.94,pkHue.z);
           float turn=pkAutumn*smoothstep(.137,.854,.641*pkHue.y+.37*exposed);
           float grass=smoothstep(.468,.721,vMapUv.y);
           vec3 straw=mix(vec3(1.48,.831,.736),vec3(2.153,1.116,.563),grass);
           diffuseColor.rgb*=mix(vec3(1.),straw,turn);
         }
         diffuseColor.rgb*=mix(vec3(1.),vec3(1.129,1.253,.947),pkSpring*(.62+.37*pkHue.z));
         totalEmissiveRadiance+=diffuseColor.rgb*vec3(.203,.216,.174)*pkSky;
       `)
       // In this Three revision opaque Lambert writes alpha one. Return
       // the thin leaf edge to the existing multisample target after it.
       if(!eco)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         float fringe=.39+.61*smoothstep(.297,.58,diffuseColor.a);
         #include <opaque_fragment>
         gl_FragColor.a=fringe;
       `)
 }
 let mown
 function lawn(limit,range){
   // Blades routinely cover only a small fraction of a pixel. Sampling
   // outside the triangle extrapolates a tip to white with MSAA.
   const varying=(k.renderer?.capabilities?.isWebGL2?'centroid ':'')+'varying vec3 pkTint;\n'
   mown=new T.MeshLambertMaterial({side:T.DoubleSide})
   mown.onBeforeCompile=s=>{
     s.uniforms.pkTime=time;s.uniforms.pkMown=grassReach
     s.uniforms.pkWind=windForce;s.uniforms.pkAutumn=autumn;s.uniforms.pkSpring=spring
     s.vertexShader='attribute vec4 foot,habit;uniform float pkTime,pkMown,pkWind,pkAutumn,pkSpring;'+varying+s.vertexShader
     .replace('#include <beginnormal_vertex>',`
       bool meadow=habit.z>896.;
       vec3 objectNormal=vec3(0.,1.,0.);
       vec3 fibre=vec3(.5);
       if(meadow){
         // Every vertex on one blade carries the same small seed. A
         // second seed comes from its clump, so the same twelve stems
         // never make a repeated silhouette across the whole field.
         vec3 key=fract(normal.y*vec3(.7581,.4173,.2377)+vec3(habit.w,fract(habit.z),foot.w*.011));
         key+=dot(key,key.yzx+12.67);
         fibre=fract((key.xxy+key.yzz)*key.zyx);
         vec2 azimuth=position.xz*.827+.747*(fibre.xy-.5);
         objectNormal=normalize(vec3(azimuth.x,1.,azimuth.y));
       }
     `)
     .replace('#include <begin_vertex>',`
       bool cutLawn=habit.z>=512.&&!meadow;
       float range=distance(foot.xyz,cameraPosition);
       // Individual tufts disappear at different ranges. Keep the
       // population under budget without exposing an 8 m patch boundary.
       float rank=mod(floor(foot.w),32.)/31.;
       float limit=3.91+10.72*rank*rank;
       float crown=1.-(cutLawn?smoothstep(.63*limit,limit,range):smoothstep(.529*pkMown,pkMown,range));
       if(meadow){
         // Pigment noise supplies a continuous rank. A long tail of
         // larger tufts bridges the projected texture into the distance.
         float tail=fract(habit.z*11.);
         tail*=tail;tail*=tail;tail*=tail;
         limit=3.487+11.151*tail;
         crown=1.-smoothstep(.59*limit,limit,range);
       }
       float a=floor(foot.w)/128.;
       vec2 tangent=vec2(cos(a),sin(a));
       // Widen the bases of individual leaves as they become subpixel.
       // The cluster footprint and the tip locations remain fixed.
       float span=smoothstep(2.,11.,range);
       vec2 stemXZ=position.xz+normal.xz*(.22+span*1.24);
       if(meadow){
         vec2 root=position.xz*.771+.381*(fibre.xy-.5);
         root*=inversesqrt(max(1.,dot(root,root)*3.351));
         stemXZ=root+normal.xz*(.224+span*1.184);
         // Keep a few tall tips while laying the rest closer to the
         // cut surface. Individual tips fade before the whole cluster.
         crown*=mix(.593,1.119,fibre.z)*mix(1.,.641+.419*fibre.x,span);
       }
       vec2 d=mat2(tangent.x,tangent.y,-tangent.y,tangent.x)*stemXZ;
       vec3 transformed=foot.xyz;
       float dy=position.y*habit.y*crown;
       transformed.xz+=d*habit.x;
       float gust=sin(pkTime*1.38-dot(foot.xz,vec2(.347,.154)));
       transformed.xz+=position.y*dy*(vec2(.117,.052)*pkWind*gust+vec2(0.,.124));
       // Each clump spans a plane, unlike a single upright flower card.
       // Match both components of the slope so no blade floats downhill.
       float across=cutLawn?0.:(floor(habit.z)-(meadow?1152.:128.))/256.;
       transformed.y+=dy+(fract(foot.w)-.5)*2.*stemXZ.x+across*stemXZ.y;
       float season=clamp(fract(habit.z)*.85+position.z*.48,0.,1.);
       float flush=fract(foot.w*.223+foot.x*.36);
       pkTint=mix(vec3(.128,.195,.046),vec3(.211,.252,.085),season)*habit.w*(.842+.459*position.y);
       pkTint*=mix(vec3(.893,.936,.881),vec3(1.16,1.052,.932),flush);
       // Short leaves transmit more daylight than the woodland fringe.
       // A low, warm underside keeps the roots visible as they taper.
       if(cutLawn){
         pkTint=mix(vec3(.17,.242,.076),pkTint,.71)*vec3(1.236,1.24,1.124);
       }
       if(meadow){
         bool diamondLawn=foot.z< -6500.;
         vec2 local=foot.xz+(diamondLawn?vec2(1060.,6800.):vec2(1057.,5810.));
         vec2 along=diamondLawn?vec2(${parkS},${parkC}):vec2(.936,.352);
         float line=dot(local,vec2(-along.y,along.x))+.72*sin(.034*dot(local,along)+.031*local.y);
         float lay=clamp(sin(1.062*line)*1.735,-1.,1.);
         transformed.xz+=dy*(along*.376*lay+.211*tangent+.223*(fibre.yx-.5));
         vec3 stem=mix(vec3(.067,.173,.012),vec3(.294,.415,.039),.57*season+.43*flush);
         float pale=step(.894,season)*.58;
         vec3 green=mix(stem,vec3(.318,.298,.074),pale);
         float tip=position.y*(.886+.214*fibre.x);
         vec3 shoot=green*habit.w*(.612+1.194*tip);
         vec3 mownTone=diamondLawn?vec3(.114,.207,.032):vec3(.143,.221,.041);
         float bank=diamondLawn?smoothstep(-6948.,-6923.,foot.z):0.;
         mownTone=mix(mownTone,vec3(.17,.242,.051),bank);
         float nearContrast=.84-.39*span-bank*(.179+.116*span);
         pkTint=mix(mownTone,shoot*(diamondLawn?.798:1.),nearContrast);
       }
       pkTint*=mix(vec3(1.),vec3(1.447,.926,.814),pkAutumn*(.217+.331*season+.393*position.y));
       pkTint*=mix(vec3(1.),vec3(1.038,1.187,.974),pkSpring*(.4+.57*position.y));
     `)
     // Limit subpixel contrast on the direct eco pass. The main colour
     // pass has an additional lens resolve and can carry stronger tips.
     const tint=eco?'clamp(mix(vec3(.083,.141,.026),pkTint*.75,.51),vec3(.038,.072,.009),vec3(.148,.229,.068))':
       'clamp(pkTint,vec3(.043,.08,.008),vec3(.396,.511,.143))'
     // The sun lights through the thin stem, especially across the lay
     // of the mow. Keep that contribution inside the direct light so
     // the same shadow test applies to the field and every blade.
     const light=T.ShaderChunk.lights_lambert_pars_fragment.replace(
       'vec3 irradiance = dotNL * directLight.color;',`
          float grazing=1.-abs(dot(geometryNormal,geometryViewDir));
          float back=saturate(-dot(geometryViewDir,directLight.direction));
          float roll=grazing*grazing*(.114+.248*back*back);
          vec3 irradiance=directLight.color*(.765*dotNL+.223+vec3(1.21,1.06,.392)*roll);
       `)
     s.fragmentShader=varying+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb='+tint+';')
       .replace('#include <lights_lambert_pars_fragment>',light)
       .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
   }
   mown.customProgramCacheKey=()=>eco?'ground-blades14-eco':'ground-blades14'
   const p=[],n=[],faces=[],r=rnd(825)
   for(let i=0;i<(eco?8:12);i++){
     const x=r()*.832-.417,z=r()*.79-.398,a=TAU*r(),dx=cos(a),dz=sin(a),u=.011+r()*.0196
     const j=p.length/3,U=x+(r()-.5)*.23,H=.56+.44*r(),V=z+.11*dz
     p.push(x-dx*u,0,z-dz*u,x+dx*u,0,z+dz*u)
     // Normals are generated from the growth habit in the shader. Store
     // the offsets in xz and the blade's shared seed in y.
     n.push(-dx*u,i+1,-dz*u,dx*u,i+1,dz*u)
     // One wider, folding shoot among the fine tips. Share its knee
     // vertices so the bend only costs two extra vertices per clump.
     if(!eco&&i===7){
       const a=x+.31*(U-x)-.041*dz,b=z+.31*(V-z)+.041*dx
       const l=dx*u*.69,m=dz*u*.69
       p.push(a-l,.61*H,b-m,a+l,.61*H,b+m)
       n.push(-l,i+1,-m,l,i+1,m)
       faces.push(j,j+1,j+2,j+2,j+1,j+3,j+2,j+3,j+4)
     }else faces.push(j,j+1,j+2)
     p.push(U,H,V);n.push(0,i+1,0)
   }
   const g=new T.InstancedBufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   if(!eco)g.setIndex(faces)
   const buf=new T.InstancedInterleavedBuffer(new Float32Array(limit*8),8)
   buf.setUsage(T.DynamicDrawUsage)
   g.setAttribute('foot',new T.InterleavedBufferAttribute(buf,4,0));g.setAttribute('habit',new T.InterleavedBufferAttribute(buf,4,4))
   g.instanceCount=0
   const mesh=new T.Mesh(g,mown)
   mesh.name='Park blades';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.visible=false
   group.add(mesh)
   return {g,mesh,buf,limit,range}
 }
 // Small patches generated once as the observer moves. Only their compact
 // instance records reach the two shared draws, with no object per plant.
 const patches=new Map()
 const meadowBins=new Map()
 // Upper bound of each GPU rank bin plus 1.2 m camera travel. The
 // meadow updates after one metre, before any cached leaf is exposed.
 const meadowCutoff=Float32Array.from({length:128},(_,i)=>(4.687+11.151*((i+1)/128)**8)**2)
 const meadowSite=(x,z)=>abs(x+1057)<166&&abs(z+5810)<122||greatZone(x,z)
 // The Battery aprons are thin overlays on the survey turf. Clip the
 // underlying shoots at the gravel edge, including the entrance taper.
 // Keep both kiosks in their own rotated frame.
 const kiosks=[
   [153.71,2555.32,cos(.388),sin(.388),6.801,8.064],
   [241.77,2598.4,cos(-.401),sin(-.401),7.561,6.661]
 ]
 function batteryApron(x,z,r){
   const dx=x-252.81,dz=z-2538.17
   if(dx*dx+dz*dz<=(13.72+r)**2||dz>12.7&&dz<19.72+r&&dx>-4.43-r&&dx<1.6+r)return true
   for(const [X,Z,c,s,a,b] of kiosks){
     const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c
     if((u/(a+r))**2+(v/(b+r))**2<1)return true
   }
   return false
 }
 function allowed(x,z,r,short=false,meadow=false,a=tiles.get(id(x,z)),bank=false){
   if(!a?.mask)return false
   const u=x-a.x,v=z-a.z,j=floor(u*2)+R*floor(v*2)
   if(a.mask[j]<(bank?3:meadow?6:r*6.7+5.1))return false
   if(!short&&a.lawn?.[floor(u/4)+40*floor(v/4)])return false
   if(!meadow&&min(u,v,N-u,N-v)<r+.42)return false
   if(z>2518&&z<2615&&x>140&&x<274&&window.Landmarks?.seaGlass&&batteryApron(x,z,r+.048))return false
   if(window.CityPicnics?.covers?.(x,z))return false
   // The mowing mask already excludes benches and walkways. Inside
   // the Great Lawn ellipse, test the actual infield outlines first.
   // Only fringe points need the broader landmark envelopes below.
   // East of the deck on the pond side there are no infields or
   // buildings. The half-metre mask already excludes every mat,
   // tree, stone, bench and path. Skip the district-wide tests.
   if(meadow&&(!greatZone(x,z)||x> -1060&&z> -6924))return true
   if(window.ReservoirMask?.(x,z))return false
   if(meadow&&openOutfield(x,z))return true
   if(window.HighLineTrees?.(x,z)||window.Landmarks?.belvedere?.maskTree?.(x,z)||
      window.Landmarks?.belvedere?.maskFurniture?.(x,z))return false
   if(window.Landmarks?.loebBoathouse?.maskTree?.(x,z)||window.Landmarks?.loebBoathouse?.maskFurniture?.(x,z))return false
   if(window.Landmarks?.parkSouth?.maskFurniture?.(x,z))return false
   if(!short&&window.Landmarks?.pilgrimHill?.lawn(x,z))return false
   if(window.Landmarks?.amnh?.maskTree?.(x,z))return false
   if(window.Landmarks?.cloisters?.maskTree?.(x,z)||!short&&window.MadisonGardenMask?.(x,z))return false
   if(window.Landmarks?.riverside?.maskFurniture?.(x,z))return false
   return true
 }
 function add(buffer,x,z,h,w,t,a,tint,r){
   const H=height(x,z),u=.48*w*cos(a),v=.48*w*sin(a)
   const dy=height(x+u,z+v)-height(x-u,z-v)
   if(abs(dy)>min(.92,w*.6))return
   buffer.push(x,H-(.025+.018*h),z,floor(a*128)+.5+.5*dy,w,h,t+r()*.999,tint)
 }
 // Keep the stem colour and both slope components in eight floats.
 // Filling the final layout directly avoids multiple growing arrays
 // and a format conversion for each of the field's clipped patches.
 function blade(out,i,x,z,h,w,a,tint,r,rank){
   const u=.48*w*cos(a),v=.48*w*sin(a)
   const dy=height(x+u,z+v)-height(x-u,z-v)
   const dz=height(x-v,z+u)-height(x+v,z-u)
   if(abs(dy)>w*.6||abs(dz)>w*.6)return i
   const pigment=rank<0?r()*.999:(floor(r()*11)+rank)/11
   out[i]=x;out[i+1]=height(x,z)-.009;out[i+2]=z;out[i+3]=floor(a*128)+.5+.5*dy
   out[i+4]=w;out[i+5]=h;out[i+6]=(rank<0?128:1152)+Math.round(dz*256)+pigment;out[i+7]=tint
   return i+8
 }
 // Low runners and bent sedges in the narrow strip between the main
 // thicket and the packed trail. Check the feet and full swept width
 // against visible ground, including any custom bridge or lower road.
 function fringe(t,X,Z,out){
   const mat=t.trails,r=rnd(hash(X,Z)^55417),ground=k.world.measure
   if(!ground)return
   const count=eco?194:353
   for(let i=0;i<count;i++){
     const x=X+r()*16,z=Z+r()*16,u=x-t.x,v=z-t.z
     if(u<1||v<1||u>=159||v>=159)continue
     const j=floor(u*2)+R*floor(v*2)
     if(t.mask[j]<3||t.mask[j]>7)continue
     if(!(mat[j+1]||mat[j-1]||mat[j+R]||mat[j-R]||
          mat[j+2]||mat[j-2]||mat[j+2*R]||mat[j-2*R]))continue
     const wet=clamp(.53+.19*sin(x*.971+z*.266)+.28*cos(z*.746-x*.182)+.18*sin(x*1.76-z*1.71))
     if(r()>.27+.84*wet)continue
     const a=r()*TAU,fern=r()<.668*wet
     const h=(fern?.169:.106)+wet*r()*(fern?.318:.201)
     const w=h*(fern?1.56:1.14),radius=w*.72
     if(!allowed(x,z,radius,false,false,t,true)||ground(x,z)!==-.173)continue
     let suitable=true
     for(let j=0;j<8;j++){
       const sx=x+radius*cos(.785398*j),sz=z+radius*sin(.785398*j)
       if(ground(sx,sz)!==-.173||blocked(sx,sz)){suitable=false;break}
     }
     if(!suitable)continue
     const type=fern?3:r()<.075?2:1
     const shade=t.shade[floor(u)+N*floor(v)]/255
     const colour=(.93+.43*r())*(1.-.283*shade)
     add(out,x,z,h,w,type,a,colour,r)
     add(out,x,z,h*.86,w,fern?3:1,a+1.73,colour*.912,r)
   }
 }
 // Two dry margins traced along the packed Turtle Pond shoreline.
 // Keep the inlet and deck open, placing only the low bank plants.
 // The wet stems, toe and reflection remain with the water layer.
 const turtleBanks=[
   [[-1061,-6873.38],[-1054,-6881.63],[-1052,-6883.25],[-1051,-6883.63],
    [-1050,-6883.63],[-1034,-6879.88],[-1030,-6879.25],[-1027,-6879.5],
    [-1025,-6881.5],[-1023,-6882.38],[-1020,-6881.88],[-1018,-6881]],
   [[-996,-6866.75],[-993,-6868.88],[-990,-6870.25],[-986,-6871.5],
    [-984,-6872],[-983,-6872],[-977,-6870.38],[-975,-6870.13],
    [-972,-6870.88],[-969,-6872.5],[-967,-6874],[-965,-6875.88],
    [-963,-6877],[-960,-6878],[-958,-6878.13],[-956,-6877.75],[-955,-6877.25]]
 ]
 function turtleFringe(t,X,Z,out){
   const ground=k.world.measure
   if(!ground)return
   for(const line of turtleBanks)for(let i=1;i<line.length;i++){
     const [x,z]=line[i-1],[a,b]=line[i]
     if(a<X||x>=X+16||min(z,b)>Z+19||max(z,b)<Z)continue
     const span=hypot(a-x,b-z)
     const r=rnd(hash(x,z)^6930),count=ceil(span*11.38)
     const p=rnd(hash(x,z)^6193)
     for(let j=0;j<count;j++){
       // Keep each clump stable on either side of the streaming grid.
       const f=(r()+j)/count,U=x+f*(a-x)
       const lush=clamp(.62+.267*cos(.47*U)+.208*sin(1.47*U)+.113*sin(2.83*U))
       const inland=r()**1.47
       const V=z+f*(b-z)-.624-inland*(.611+1.95*lush)
       const h=.148+lush*(1.-.441*inland)*(.181+r()*.393)
       const w=min(.824,h*(1.187+.561*r())),angle=r()*TAU
       const kind=r(),density=r(),tone=.967+.582*r()
       if(U<X||U>=X+16||V<Z||V>=Z+16||density>lush+(eco?-.124:.221))continue
       if(!allowed(U,V,w*.53,true,false,t,true)||ground(U,V)!==-.173||blocked(U,V))continue
       // Check the most waterward tip against the native shore.
       if(ground(U-w*.679*(b-z)/span,V+w*.679*(a-x)/span)!==-.173)continue
       const shade=t.shade[floor(U-t.x)+N*floor(V-t.z)]/255,light=tone*(1.-.306*shade)
       const type=kind<.103?2:kind<.236&&lush>.63?7:kind>.731?3:1
       add(out,U,V,h,w,type,angle,light,p)
       add(out,U,V,h*.845,w,kind>.884?3:1,angle+1.754,light*.832,p)
       plantShade(t,U,V,.788+.243*w,89+78*lush)
     }
   }
 }
 function rockEdge(t,X,Z,out){
   const ground=k.world.measure
   if(!ground)return
   for(let i=firstRock;i<rocksites.length;i++){
     const [x,z,w,d,,a]=rocksites[i],C=cos(a),S=sin(a)
     if(abs(x-X-8)>w+d+10||abs(z-Z-8)>w+d+10)continue
     const r=rnd(56331+243*i),steps=ceil((w+d)*(eco?6:11))
     const live=rnd(27126+173*i)
     for(let j=0;j<steps;j++){
       const angle=(j+.892*r())*TAU/steps,frond=r()<.311
       const shade=.424+.341*sin(2.936*angle+i)+.249*cos(6.365*angle+.634*i)
       const foot=clamp(shade+.226*r())
       const thick=frond?.18+.237*foot:.16+.211*foot
       const h=thick*(.581+.478*r()),width=thick*(frond?1.283:.94)
       const clear=.582+.398*r()+.311*foot
       if(r()>foot+.154)continue
       const edge=edgeRadius(i,angle)
       const U=(w*edge+clear)*cos(angle),V=(d*edge+clear)*sin(angle)
       const A=x+U*C+V*S,B=z-U*S+V*C
       if(A<X||B<Z||A>=X+16||B>=Z+16)continue
       if(!allowed(A,B,width*.657,false,false,t,true)||ground(A,B)!==-.173)continue
       let safe=true
       for(let j=0;j<8;j++){
         const u=A+.711*width*cos(j*PI/4),v=B+.711*width*sin(j*PI/4)
         if(ground(u,v)!==-.173||blocked(u,v)){safe=false;break}
       }
       if(!safe)continue
       const phi=angle-a,light=.797+.311*live()
       add(out,A,B,h,width,frond?3:1,phi+.164,light,live)
       add(out,A,B,.839*h,width,1,phi+1.727,light*.914,live)
     }
   }
 }
 // Follow the actual foot inside the metre cell. A single dark texel
 // could shift contact by up to 70 cm along a diagonal.
 function plantShade(t,x,z,reach,gain){
   if(x<t.x+1||x>=t.x+159||z<t.z+1||z>=t.z+159)return
   const ax=x-t.x-.5,az=z-t.z-.5,ix=floor(ax),iz=floor(az)
   const start=4*((t.v*N+iz)*480+t.u*N+ix)+2
   const extra=reach>1.51?1:0
   for(let j=max(-extra,-iz);j<=min(1+extra,159-iz);j++){
     const dz=(j+iz-az)**2
     for(let i=max(-extra,-ix);i<=min(1+extra,159-ix);i++){
       const q=1.-((i+ix-ax)**2+dz)/(reach*reach)
       if(q<=0)continue
       const at=start+4*(i+j*480)
       field[at]=max(field[at],min(255,gain*q*q))
     }
   }
 }
 // A pair of broad, folded leaves with an inconspicuous low bud.
 // Some colonies put up the white eight-petalled flowers of twinleaf
 // in spring. All parts share a planted stem and a single draw. See
 // research/spring.md for botanical references and assumptions.
 let herbs
 const herbSide=eco?7:11,herbLimit=eco?80:150,herbSites=[]
 function woodlandHerbs(){
   const p=[],c=[],uv=[],I=[]
   function point(x,y,z,s,t,shade,petal=false){
     p.push(x,y,z);uv.push(s,t);c.push(shade,shade,petal?-shade:shade)
     return p.length/3-1
   }
   function stalk(x,y,z,w,flower=false){
     const a=point(-w,0,0,.5,0,.57,flower)
     point(w,0,0,.5,0,.61,flower)
     point(x+w*.59,y,z,.5,.17,.932,flower)
     point(x-w*.59,y,z,.5,.17,1.06,flower)
     I.push(a,a+2,a+1,a,a+3,a+2)
   }
   for(const side of [-1,1]){
     const x=side*.049,z=side<0?.029:-.012,h=side<0?.092:.133
     stalk(x,h,z,.0027)
     const phi=side<0?2.91:.482,C=cos(phi),S=sin(phi)
     function leaf(u,v,y,tone){
       return point(x+.071*C*u+.119*S*v,h+y,z+.119*C*v-.071*S*u,.5+.5*u,v,tone)
     }
     const centre=leaf(0,.351,.012,1.174)
     const edge=[leaf(0,0,0,.733),leaf(-.551,-.102,.014,.82),leaf(-.94,.142,.03,.932),
       leaf(-.741,.536,.037,.986),leaf(0,1,.017,1.192),leaf(.753,.51,.019,1.075),
       leaf(.872,.096,.028,.948),leaf(.482,-.109,.016,.839)]
     for(let i=0;i<8;i++)I.push(centre,edge[i],edge[(i+1)%8])
   }
   stalk(.021,.198,-.029,.00197,true)
   for(let j=0;j<8;j++){
     const a=j*PI*.25,C=cos(a),S=sin(a),r=.016+.003*sin(j*2.388)
     const petal=(d,w,h,tone)=>point(.021+C*d-S*w,.198+h+S*d*.211,-.029+C*w+S*d,.5+w*78,.46+d*21,tone,true)
     const n=petal(0,0,0,.734)
     petal(r*.74,-.005,.002,.976);petal(r*.791,.005,.003,1.016)
     I.push(n,n+1,n+2)
     if(!eco){petal(r,0,.006,1.095);I.push(n+2,n+1,n+3)}
   }
   // Gold stamens rise through the flower's centre.
   const centre=point(.021,.205,-.029,.5,.34,1,true)
   point(.017,.202,-.026,.3,.34,1,true)
   point(.025,.202,-.026,.7,.34,.84,true)
   point(.021,.202,-.034,.5,.34,.719,true)
   I.push(centre,centre+1,centre+2,centre,centre+2,centre+3)
   const g=new T.InstancedBufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setIndex(I);g.computeVertexNormals()
   const buf=new T.InstancedInterleavedBuffer(new Float32Array(herbLimit*8),8)
   buf.setUsage(T.DynamicDrawUsage)
   g.setAttribute('rootStem',new T.InterleavedBufferAttribute(buf,4,0))
   g.setAttribute('growth',new T.InterleavedBufferAttribute(buf,4,4))
   g.instanceCount=0
   const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
   mat.customProgramCacheKey=()=> 'park-leaf-pair1'
   mat.onBeforeCompile=s=>{
     s.uniforms.herbTime=time;s.uniforms.herbSpring=spring;s.uniforms.herbAutumn=autumn
     s.uniforms.herbWind=windForce;s.uniforms.herbSky=skyFill
     s.vertexShader='attribute vec4 rootStem,growth;uniform float herbTime,herbSpring,herbAutumn,herbWind;\n'+s.vertexShader
      .replace('#include <color_vertex>',`
        float trait=fract(rootStem.w*.15915494);
        bool flower=color.b<0.;
        vec3 skin=mix(vec3(.047,.108,.023),vec3(.127,.19,.039),trait);
        skin*=mix(vec3(1.),vec3(1.25,1.45,1.02),herbSpring);
        skin=mix(skin,vec3(.194,.112,.033),herbAutumn*(.472+.396*trait));
        if(color.b<0.&&uv.y>.3){
          skin=uv.y<.4?vec3(.871,.512,.048):vec3(.764,.787,.728);
        }else{
          float rib=abs(uv.x-.5);
          skin*=mix(1.22,.875,smoothstep(.014,.29,rib));
        }
        vColor.rgb=skin*growth.y*color.r;
      `).replace('#include <beginnormal_vertex>',`
        float a=rootStem.w;
        mat2 spin=mat2(cos(a),-sin(a),sin(a),cos(a));
        vec2 axis=spin*normal.xz*sign(normal.y+.0001);
        vec3 objectNormal=normalize(vec3(axis.x,.38+abs(normal.y),axis.y));
      `).replace('#include <begin_vertex>',`
        float range=distance(cameraPosition.xz,rootStem.xz);
        float gain=(1.-smoothstep(2.81,4.78,range))*abs(growth.x);
        gain*=1.-smoothstep(5.6,11.,abs(cameraPosition.y-rootStem.y));
        if(flower)gain*=step(growth.x,0.)*smoothstep(.22,.877,herbSpring);
        vec3 transformed=position;
        transformed.y*=.888+.245*trait;
        transformed.xz=spin*transformed.xz;
        transformed.y+=dot(growth.zw,transformed.xz);
        float wind=.894*herbTime-dot(rootStem.xz,vec2(.2376,.1056));
        transformed.xz+=position.y*position.y*herbWind*vec2(.291,.129)*sin(wind+trait);
        transformed=transformed*gain+rootStem.xyz;
      `)
     s.fragmentShader='uniform vec3 herbSky;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
       totalEmissiveRadiance+=diffuseColor.rgb*vec3(.134,.154,.129)*herbSky;
     `)
   }
   const mesh=new T.Mesh(g,mat)
   mesh.name='Park · wild ginger and twinleaf'
   mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.frustumCulled=false
   group.add(mesh)
   return {mesh,g,mat,buf}
 }
 // An existing accepted tuft supplies the grade, bearing, and slope.
 // The two clump fields run across tile edges. No per-frame sampling
 // or new collision sites. One pair per cell is a density ceiling only.
 function woodlandCell(X,Z){
   return Z>=-9136&&Z< -8479&&X< -907&&X> -1540||
     Z>=-6816&&Z< -6352&&X> -1280&&X< -725||
     Z>=-8370&&Z< -7360&&X> -1480&&X< -1152
 }
 function herbBed(out,used,t,X,Z,f){
   const records=[],taken=new Uint8Array(herbSide*herbSide)
   for(let j=0;j<used;j+=8){
     const x=out[j],z=out[j+2],u=x-X,v=z-Z,w=out[j+4]
     const cell=floor(u*herbSide/16)+herbSide*floor(v*herbSide/16)
     if(taken[cell]||w<.243)continue
     const shade=t.shade[floor(x-t.x)+N*floor(z-t.z)]/255
     if(f+.69*shade<.29)continue
     const wet=.38*sin(.536*x-.811*z)+.21*cos(1.31*x+.75*z)+.171*cos(.61*z-.981*x)
     if(wet+.217*f+.27*shade<.294)continue
     const angle=floor(out[j+3])/128,A=cos(angle),B=sin(angle)
     const dx=2*(out[j+3]-floor(out[j+3])-.5)/w,dz=(floor(out[j+6])-128)/(256*w)
     if(dx*dx+dz*dz>.113)continue
     const x0=x+.178*A,z0=z+.178*B
     if(k.world.measure?.(x,z)!==-.173||k.world.measure(x0,z0)!==-.173||k.world.measure(x-.178*A,z-.178*B)!==-.173)continue
     const size=.781+.449*(out[j+6]%1)
     const twin=sin(x*.719+z*.491)+cos(.416*x-.677*z)>.694
     records.push(x,out[j+1],z,angle,twin?-size:size,out[j+7],A*dx-B*dz,B*dx+A*dz)
     taken[cell]=1
   }
   return records.length?Float32Array.from(records):null
 }
 function deployHerbs(x,z){
   let count=0
   // Fade ends at 4.78 m. The inner disk covers a 2.24 m refresh and
   // another fast frame. Its area plus the cell diagonal bounds the
   // upload below 150 plants or 80 in Eco. Use any remaining entries
   // for two further bicycle frames when terrain streaming is busy.
   for(let reserve=0;reserve<2&&count<herbLimit;reserve++){
     for(const sites of herbSites)for(let i=0;i<sites.length;i+=8){
       const d=(sites[i]-x)**2+(sites[i+2]-z)**2
       if(d>9.24**2||+(d>7.94**2)!==reserve||count>=herbLimit)continue
       herbs||=woodlandHerbs()
       for(let j=0;j<8;j++)herbs.buf.array[8*count+j]=sites[i+j]
       count++
     }
   }
   stats.herbs=count;herbSites.length=0
   if(!herbs)return
   herbs.g.instanceCount=count;herbs.mesh.visible=count>0
   if(count){
     herbs.buf.clearUpdateRanges?.();herbs.buf.addUpdateRange?.(0,count*8);herbs.buf.needsUpdate=true
   }
 }
 function* patch(t,X,Z,short,bin){
   const r=rnd(hash(X,Z)^(short?449:91538)),out=[]
   const forest=canopy?.stand(X+8,Z+8)||0
   if(!t?.mask)return null
   // All sixteen cells under a mown bin use the closer-pitched
   // meadow stream. There are no rough tips to grow or copy here.
   if(short&&t.lawn&&meadowSite(X,Z)&&meadowSite(X+16,Z+16)){
     const i=(X-t.x)*.25+(Z-t.z)*10
     let open=true
     for(let row=i;row<i+160;row+=40){
       if(!t.lawn[row]||!t.lawn[row+1]||!t.lawn[row+2]||!t.lawn[row+3]){open=false;break}
     }
     if(open)return null
   }
   const dene=X>=-736&&X< -640&&Z>=-5760&&Z< -5660
   const moist=.36*sin(X*.025-Z*.037)+.22*cos(X*.16+Z*.06)
   const f=clamp(forest+moist*.34)
   // The mown meadow retains clear turf. Irregular fringe vegetation
   // gathers by the outcrops, wooded slopes and the shaded verge.
   const rocky=rocksites.filter(([x,z,w,h])=>abs(x-X-8)<w+h+16&&abs(z-Z-8)<w+h+16)
   const n=short?(eco?1120:2190):(rocky.length?41:13)+floor(31*f)
   const blades=short?new Float32Array(n*8):null
   let used=0
   for(let i=0;i<n;i++){
     if(short&&i&&!(i&255))yield
     const x=X+16*r(),z=Z+16*r(),u=x-t.x,v=z-t.z
     
     const margin=t.mask[floor(2*u)+R*floor(2*v)]/6
     if(margin<.51)continue
     const open=short&&t.lawn?.[floor(u/4)+40*floor(v/4)]
     // Preserve the colour draw in a mixed bin's random sequence.
     if(open&&meadowSite(x,z)){r();continue}
     const shade=t.shade[floor(u)+N*floor(v)]/255
     const clump=sin(x*.316+z*.417)*.33+cos(x*.59-z*.793)*.197+.277*cos(.352*z-.226*x)+sin(.15*x+.26*z)*.23
     const strength=clamp(.47+.41*clump+.29*f+.32*shade)
     const tint=(.76+.379*r())*(1-.238*shade)
     if(short){
       const large=(f>.41||shade>.32||rocky.length&&margin<4.85)&&r()+.24*clump>.58&&!open
       const w=large?.233+.146*r():.186+.19*r()
       if(!allowed(x,z,w*.55,true,false,t))continue
       let h=.022+strength*(large?.087+.117*r():open?.023+.045*r():.026+.066*r())
       if(dene)h+=deneCover(x,z)*(.103+.135*strength+.067*clump)
       used=blade(blades,used,x,z,h,w,r()*TAU,tint,r,-1)
     }else{
       const verge=margin<3.93&&margin>1.01
       // Leave the native grasses room to open between shrub borders.
       if(dene&&deneCover(x,z)>.04)continue
       let ledge=0
       for(let [X,Z,w,d,,a] of rocky){
         const u=x-X,v=z-Z
         const dist=hypot((u*cos(a)-v*sin(a))/(w+4.11),(v*cos(a)+u*sin(a))/(d+4.11))
         ledge=max(ledge,clamp(2.49-1.64*dist))
       }
       const weight=f*.663+shade*.36+clump*.389+(verge?.219:.037)+ledge*.722
       if(weight<.293||r()>weight+.082)continue
       const meadow=clamp(1.86-hypot((x+1107)*.078,(z+5431)*.051))
       if(meadow>.34&&r()<meadow*.87)continue
       const sapling=f>.54&&!verge&&meadow<.1&&weight>.735&&r()<.118
       const bush=!sapling&&weight>.48&&r()>.47
       const species=sapling?0:bush?4+(r()*4|0):r()<.23?1:r()<.16?2:3
       // On wooded slopes the outer fans meet, while the lower herbs
       // remain separate beside the mown park lawns.
       const wild=clamp((f-.257)*1.59)
       const H=sapling?1.986+1.636*r():(bush?.748+1.217*r():.295+.541*r())*
         clamp(strength+.291)*(1-.57*meadow)*(1+.237*wild)
       const m=sapling?2:bush?(eco?4:7):(eco?4:6)
       const scale=sapling?1.97:(bush?1.57:.913)+r()*.887
       for(let j=0;j<m;j++){
         const a=2.4*j+r(),rad=scale*(j/m)**.68
         const xx=x+cos(a)*rad,zz=z+sin(a)*rad
         const h=H*(1-.57*j/m)*(.78+.446*r()),w=h*((sapling?.743:bush?1.246:1.394)+.369*r())
         if(!allowed(xx,zz,w*(sapling?.77:.65)))continue
         const steps=bush||sapling?3:2
         for(let s=0;s<steps;s++)add(out,xx,zz,h*(1-.091*s),w,s===0?species:bush&&s===2?7:species,a+s*1.888,tint,r)
         const reach=bush||sapling?min(2.13,1.046+.287*w):.908+.217*w
         plantShade(t,xx,zz,reach,bush||sapling?337:201)
       }
     }
   }
   if(short){
     if(used&&woodlandCell(X,Z)){
       yield
       bin.herbs=herbBed(blades,used,t,X,Z,f)
     }
     return used?blades.slice(0,used):null
   }
   if(t.trails)fringe(t,X,Z,out)
   if(dene)yield* deneSward(t,X,Z,out)
   if(X>=-1056&&X< -944&&Z>=-5968&&Z< -5888)yield* lilacSward(t,X,Z,out)
   if(rocky.length)rockEdge(t,X,Z,out)
   if(X>=-1072&&X<=-960&&Z>=-6896&&Z<=-6864)turtleFringe(t,X,Z,out)
   // The tree survey supplies a closer understory around the Meer,
   // Conservatory Water and Inscope. Share the local clearance checks
   // and the park's clipped draw instead of streaming another layer.
   if(X<=-478&&X>=-1168&&(
       Z>=-9312&&Z<=-8992&&X<=-752||
       Z>=-6560&&Z<=-6240&&X>=-784||
       Z>=-5504&&Z<=-5248&&X>=-768))
     window.CityCrownLayout?.fringe?.(k,t,X,Z,out,allowed,add,blocked,field)
   return out.length?new Float32Array(out):null
 }
 // Four metre bins let the existing grass draw spend most of its
 // budget on the few square metres around the player's feet.
 const perMeadow=eco?418:761
 function meadowPatch(b){
   // Long-lived tufts come first. Cache the PRNG state so approaching
   // the patch fills in the shorter-lived tufts without moving any
   // existing blades. Most 4 m bins only need a handful of tall tips.
   const {X,Z}=b,rand=b.random??=rnd(hash(X,Z)^173206)
   const shade=b.t.lawn[(X-b.t.x)/4+10*(Z-b.t.z)]===2
   const pond=Z< -6800&&Z> -6948
   let out=b.grass,used=out?.length||0
   if(!out||out.buffer.byteLength<8*4*(used/8+b.take-b.sent)){
     const copy=new Float32Array(8*min(perMeadow,ceil(b.take/64)*64))
     if(used)copy.set(out)
     out=copy
   }else out=new Float32Array(out.buffer)
   const end=min(b.take,b.sent+192)
   for(let i=b.sent;i<end;i++){
     const x=X+rand()*4,z=Z+rand()*4
     if(!meadowSite(x,z)||!allowed(x,z,.157,true,true,b.t))continue
     const dim=shade?b.t.shade[floor(x-b.t.x)+160*floor(z-b.t.z)]/255:0
     if(dim&&rand()<dim*.541)continue
     // The individual bank stones have a clearance mask wider than
     // their buried skirts. The long Sheep Meadow ledge needs a test.
     if(!pond&&lift(x,z)>.004)continue
     let h=.049+.038*rand()+.012*sin(x*1.728+z*.753)
     let w=.187+.09*rand(),tint=(.782+.417*rand())*(1.-.311*dim)
     if(pond){
       // Short, spread tips on this side of the loop. Break up the
       // outline without changing the seed sequence or the density.
       const lush=.491+.267*sin(.363*x-.192*z)+.216*cos(.232*x+.464*z)
       h*=.518+.351*lush;w*=1.224+.162*lush
       tint*=.957+.173*lush
     }
     const rank=max(.001,min(.999,1-(i+rand())/perMeadow))
     used=blade(out,used,x,z,h,w,TAU*rand(),tint,rand,rank)
   }
   b.sent=end
   return used?out.subarray(0,used):null
 }
 function includeMeadow(x,z,bins){
   if((abs(x+1057)>185||abs(z+5810)>141)&&(abs(x+1035)>140||abs(z+7036)>207)){meadowBins.clear();return}
   const ix=floor(x/4),iz=floor(z/4)
   for(let i=ix-5;i<=ix+5;i++)for(let j=iz-5;j<=iz+5;j++){
     const X=i*4,Z=j*4,d=(x-X-2)**2+(z-Z-2)**2
     if(d>18.8**2)continue
     const t=tiles.get(id(X,Z))
     if(!t?.lawn?.[(X-t.x)/4+10*(Z-t.z)])continue
     const key=i*5000+j
     let q=meadowBins.get(key)
     if(!q||q.t!==t)meadowBins.set(key,q={t,X,Z,meadow:true,shrubs:null,sent:0})
     // Invert the vertex shader's eighth-power range curve at the
     // nearest point of the bin. The margin covers the quantisation
     // of the pigment in a float, 128 cutoff bins and one metre of travel.
     const near=Math.sqrt(max(0,abs(x-X-2)-2)**2+max(0,abs(z-Z-2)-2)**2)
     const required=1-clamp((near-4.74)/11.151)**.125
     q.take=min(perMeadow,ceil((required+.011)*perMeadow))
     q.d=d;bins.push(q)
   }
   for(let [id,p] of meadowBins)if((p.X-x+2)**2+(p.Z-z+2)**2>20**2)meadowBins.delete(id)
 }
 // Rectangular lawns built above the DEM (e.g. the library grounds)
 // contribute to the same rolling grass buffer. Sample in lawn metres so
 // the rectangular edge and every occupied blanket remain exactly bare.
 const courtBins=new Map()
 function courtPatch(b){
   const {X,Z,court:q}=b,r=rnd(hash(X+43,Z+23)^4581)
   const {c,s,x,z,y,u,v,w,d,avoid,surface}=q
   const n=eco?618:1184
   const out=new Float32Array(n*8)
   let used=0
   for(let i=0;i<n;i++){
     const a=X+8*r(),l=Z+8*r(),edge=min(w-abs(a),d-abs(l))
     if(edge<.142||avoid&&avoid(a+u,l+v))continue
     const t=.5+.25*sin(.37*a+.67*l)+.184*sin(.936*a-.61*l+.32*cos(l))
     const h=.023+.011*t+r()*.018+.007*max(0,1-edge*.64)
     // A registered slope reads the already meshed height, once per
     // cached tuft. Flat courts retain their established constant level.
     const base=surface?surface(a+u,l+v):y
     out[used++]=x+a*c-l*s;out[used++]=base-.005;out[used++]=z+a*s+l*c
     out[used++]=floor(r()*TAU*128)+.5;out[used++]=.148+.117*r();out[used++]=h
     out[used++]=512+r()*.999;out[used++]=(.767+r()*.313)*(.87+.23*t)
   }
   return used?used===out.length?out:out.subarray(0,used):null
 }
 function includeCourts(x,z,y,bins){
   if(!k.shared?.cutLawns?.size)return
   const current=new Set()
   for(const [name,q] of k.shared.cutLawns){
     const {c,s,w,d}=q,dx=x-q.x,dz=z-q.z
     if(abs(y-q.y)>21||dx*dx+dz*dz>(w+d+23)**2)continue
     const u=dx*c+dz*s,v=-dx*s+dz*c
     const a=floor(u/8),b=floor(v/8)
     for(let i=a-3;i<=a+3;i++)for(let j=b-3;j<=b+3;j++){
       const X=i*8,Z=j*8,D=(X+4-u)**2+(Z+4-v)**2
       if(D>23**2||abs(X+4)>w+4||abs(Z+4)>d+4)continue
       const id=name+'_'+i+'_'+j
       current.add(id)
       let p=courtBins.get(id)
       if(!p||p.court!==q){
         p={X,Z,d:D,court:q,shrubs:null}
         courtBins.set(id,p)
       }
       p.d=D;bins.push(p)
     }
   }
   for(const id of courtBins.keys())if(!current.has(id))courtBins.delete(id)
 }
 // Cover the cut fields first. Along their boundary a small, dense
 // meadow bin can otherwise lose all its long-range tips when a single
 // 16 m woodland cell gets nearer. Fill the space left over by radius,
 // never by cell centre. No per-plant sorting or new draw is needed.
 const rough=[],rings=new Uint16Array(17*17)
 function roughGrass(row,x,z,used){
   grassTarget=15
   if(!rough.length)return used
   rings.fill(0)
   for(const a of rough)for(let j=0;j<a.length;j+=8){
     const d=(a[j]-x)**2+(a[j+2]-z)**2
     if(d<rings.length)rings[floor(d)]++
   }
   let free=row.limit-used/8,cut=0
   while(cut<rings.length&&rings[cut]<=free)free-=rings[cut++]
   if(cut<rings.length){
     grassTarget=max(1.5,Math.sqrt(cut)-(meadowBins.size?1.06:2.26))
     grassReach.value=min(grassReach.value,grassTarget)
   }
   const dest=row.buf.array
   for(const a of rough)for(let j=0;j<a.length;j+=8){
     if((a[j]-x)**2+(a[j+2]-z)**2>=cut)continue
     for(let r=0;r<8;r++)dest[used++]=a[j+r]
   }
   rough.length=0
   return used
 }
 // The distance sort decides membership and the exact cutoff, including
 // the partial last patch. Most selected sprays do not change on a step.
 // Retain their contiguous prefix on the GPU even when two distant bins
 // exchange rank. One transfer replaces only the changed tail.
 const sprayOrder=[],sprayChoice=[]
 let sprayTick=0
 function packSprays(row){
   const buf=row.buf
   let kept=0,end=0
   for(const b of sprayOrder){
     if(b.chosen!==sprayTick||b.drawn!==b.size)break
     b.kept=sprayTick
     end+=b.size;kept++
   }
   const start=end
   sprayOrder.length=kept
   for(const b of sprayChoice){
     if(b.kept===sprayTick)continue
     const data=b.shrubs,n=b.size
     buf.array.set(n===data.length?data:data.subarray(0,n),end)
     end+=n;b.drawn=n;sprayOrder.push(b)
   }
   sprayChoice.length=0
   if(start===end)return
   // Several streaming steps can precede one draw. Keep the earliest
   // still-dirty offset until Three has actually consumed that range.
   const first=min(start,buf.updateRanges?.[0]?.start??start)
   buf.clearUpdateRanges?.()
   buf.addUpdateRange?.(first,end-first)
   buf.needsUpdate=true
 }
 let using=false,grass,shrubs,lastX=1e9,lastZ=1e9,lastCheck=-1,revision=0,refreshing=false
 function refresh(x,z,eyeY,force,budget){
   const moved=force||lastCheck!==revision||(x-lastX)**2+(z-lastZ)**2>=(meadowBins.size?1:5)
   if(!moved&&!refreshing)return
   if(moved){lastX=x;lastZ=z;lastCheck=revision}
   const bins=[],ix=floor(x/16),iz=floor(z/16)
   for(let i=ix-6;i<=ix+6;i++)for(let j=iz-6;j<=iz+6;j++){
     const X=i*16,Z=j*16,d=(x-X-8)**2+(z-Z-8)**2
     if(d>101*101)continue
     const t=tiles.get(id(X,Z))
     if(!t?.mask)continue
     let p=patches.get(i*5000+j)
     if(!p||p.t!==t){
       p={X,Z,t,d}
       patches.set(i*5000+j,p)
     }
     p.d=d;bins.push(p)
   }
   for(let [key,b] of patches)if((b.X-x)**2+(b.Z-z)**2>131*131)patches.delete(key)
   includeCourts(x,z,eyeY,bins)
   includeMeadow(x,z,bins)
   if(!bins.length&&!grass)return
   if(!grass){grass=fronds(eco?3648:6912,15);shrubs=fronds(eco?6656:13312,89)}
   bins.sort((a,b)=>a.d-b.d)
   let touched=false
   refreshing=false
   // If a woodland patch has not finished along the upcoming walk,
   // resume its generator before building the 89 m shrub ring. Both
   // still share the same per-frame time budget.
   let nearFirst=false
   for(const b of bins){
     if(b.d>22**2)break
     if(b.grass===undefined&&!b.court&&!b.meadow&&woodlandCell(b.X,b.Z)){nearFirst=true;break}
   }
   for(let row of nearFirst?[grass,shrubs]:[shrubs,grass]){
     if(!moved&&!row.pending)continue
     if(!moved&&performance.now()>=budget){refreshing=true;continue}
     let pending=false
     const short=row===grass,name=short?'grass':'shrubs',limit=row.limit*8
     if(!short)sprayTick++
     let used=0
     for(let b of bins){
       if(b.d>(row.range+13)**2)break
       if(b[name]===undefined||b.meadow&&short&&b.sent<b.take){
         // Retain every old meadow tip when the next ring needs a
         // second frame. Larger woodland patches resume their own
         // iterator, preserving the roots and the local random stream.
         if(performance.now()>=budget)pending=true
         else if(b.meadow){
           do b.grass=meadowPatch(b)
           while(b.sent<b.take&&performance.now()<budget)
           if(b.sent<b.take)pending=true
         }else if(b.court)b.grass=courtPatch(b)
         else{
           const key=short?'sward':'copse'
           const grow=b[key]??=patch(b.t,b.X,b.Z,short,b)
           let step
           do step=grow.next()
           while(!step.done&&performance.now()<budget)
           if(step.done){
             b[key]=null;b[name]=step.value
             if(!short&&b[name])touched=true
           }else pending=true
         }
       }
       const data=b[name]
       if(!data)continue
       if(!short){
         b.size=min(data.length,limit-used);b.chosen=sprayTick
         sprayChoice.push(b)
         used+=b.size
       }else if(b.meadow||b.court){
         // Approaching a bin appends short-lived tips in decreasing
         // range order. On departure the saved tail beyond the current
         // conservative rank cutoff cannot contribute to this frame.
         const end=b.meadow?min(data.length,8*b.take):data.length
         for(let j=0;j<end&&used<limit;j+=8){
           // Reserve enough space for any tuft that may reappear before
           // the next 2.24 m refresh, including the near side of a bin.
           const D=(data[j]-x)**2+(data[j+2]-z)**2
           if(D>17**2)continue
           if(b.court&&D>(6.22+10.72*((floor(data[j+3])%32)/31)**2)**2)continue
           if(b.meadow&&D>meadowCutoff[floor(data[j+6]*1408)&127])continue
           for(let r=0;r<8;r++)row.buf.array[used++]=data[j+r]
         }
       }else{
         rough.push(data)
         if(b.herbs&&b.d<21**2)herbSites.push(b.herbs)
       }
       if(used>=limit){if(!short)target=max(29,min(89,Math.sqrt(b.d)-4.1));break}
     }
     if(short){used=roughGrass(row,x,z,used);deployHerbs(x,z)}
     if(!short&&used<limit&&!pending)target=89
     row.pending=pending;refreshing||=pending
     row.g.instanceCount=stats[name]=used/8;row.mesh.visible=used>0
     if(!short)packSprays(row)
     else if(used){
       row.buf.clearUpdateRanges?.()
       row.buf.addUpdateRange?.(0,used)
       row.buf.needsUpdate=true
     }
   }
   if(touched)context.needsUpdate=true
 }
 // Glacially smoothed bedrock. Semi-axes and heights are estimates,
 // constrained to the exposed survey ground around the field stops.
 const rocksites=[
   [-1108.81,-5426.79,10.63,9.02,4.13,.231],
   [-1102.35,-5418.9,8.94,6.14,2.31,.305],
   [-1115.2,-5422.35,7.13,4.13,1.82,-.39],
   [-1394.1,-7107.97,3.5,2.21,1.63,-.38],
   [-973.9,-9133.11,5.06,2.85,2.43,.25],
   [-988.51,-8728.6,6.12,3.14,1.96,.14],
   [-682.11,-6722.2,5.43,4.16,2.75,-.351],
   [-1201.99,-7012.15,4.22,3.67,2.66,.322],
   [-1243.25,-8680.4,2.46,1.88,1.21,-.19],
   [-1462.1,-8677.12,2.42,1.78,1.71,-.38],
   [-1468.24,-8644.52,3.12,1.75,1.16,-.46]
 ]
 // Share the asymmetric rock perimeter with collision. No broad box or
 // radial dead zone in front of the visible bedrock.
 function rim(i,r){
   const n=i<3?45:26
   return Array.from({length:n},(_,j)=>.877+.094*r()+.05*sin(5.49*j*TAU/n))
 }
 // The three lobes of Umpire Rock share one surveyed, climbable
 // surface at Heckscher. Retain their planting masks for both builds.
 const firstRock=window.Landmarks?.heckscher?3:0
 const outlines=rocksites.map((s,i)=>rim(i,rnd(251+i*90)))
 function edgeRadius(i,angle){
   const edge=outlines[i],n=edge.length
   const f=(angle/TAU+1)*n%n,j=floor(f)
   return edge[j]+(edge[(j+1)%n]-edge[j])*(f-j)
 }
 // Follow the inclined trail south of Balto with meadow grass and
 // loose islands of flowers. The two sites fit wholly inside one
 // survey cell each. Store points, never the owning landscape tile.
 const flowerSites=[
   {X:-800,Z:-5760,x:-674,z:-5704,name:'Dene Slope',wood:false},
   {X:-1120,Z:-6560,x:-1091,z:-6509,name:'Ramble • Azalea Pond',wood:true}
 ]
 function deneCover(x,z){
   const d=z+5703
   const rim=1.-((x+672-.429*d)/34.5)**2-(d/39.5)**2
   return clamp(3.86*rim-.414+.256*sin(.38*x-.183*z)+.172*cos(.527*x+.721*z))
 }
 function* deneSward(t,X,Z,out){
   const random=rnd(hash(X,Z)^87461),paint=rnd(hash(X,Z)^18526)
   // Preserve the same large seed heads in both modes. The smaller
   // lateral stems cost one instance in the existing understorey draw.
   const n=eco?377:678
   for(let j=0;j<n;j++){
     if(!(j%64))yield
     const x=X+16*random(),z=Z+16*random(),cover=deneCover(x,z)
     const wet=.51+.22*sin(.613*x+.218*z)+.213*cos(.478*z-.363*x)+.167*sin(.824*z+.347*x)
     const q=random(),h=(.207+.306*random()+.389*wet)*(.41+.59*cover)
     const w=h*(1.193+1.172*random()),a=TAU*random(),seed=random()
     if(q>cover*(.64+.62*wet)||!allowed(x,z,.666*w,true,false,t,true))continue
     const margin=t.mask[floor((x-t.x)*2)+R*floor((z-t.z)*2)]
     if(margin<4.6*w+3.05)continue
     const tone=(.871+.518*paint())*(.86+.16*wet)
     const fern=seed<.157+.116*wet
     add(out,x,z,fern?.721*h:h,w,fern?3:seed>.781?2:1,a,tone,paint)
     if(seed>.581)add(out,x,z,.71*h,.879*w,wet>.61?3:1,a+1.49+.533*paint(),.892*tone,paint)
   }
 }
 function* flowerRoots(t,site){
   const bed=[],wood=site.wood,r=rnd(wood?778901:206491)
   const cells=new Set(),spacing=wood?1.11:.418
   // Mask values count sixths of a metre from the closest path,
   // building, trunk or furnishing. Keep a wind margin on either side.
   const accept=(x,z,w)=>{
     const u=x-t.x,v=z-t.z
     if(min(u,v,160-u,160-v)<w+.43)return false
     if(t.mask[floor(u*2)+R*floor(v*2)]<6*(.824*w+.591))return false
     if(window.Landmarks?.parkSouth?.maskFurniture?.(x,z)||blocked(x,z))return false
     if(k.world.measure?.(x,z)!==-.173)return false
     const key=floor(u/spacing)*500+floor(v/spacing)
     if(cells.has(key))return false
     cells.add(key);return true
   }
   if(!wood){
     // Surveyed dirt trail and two short forks. Stationing follows the
     // bends. Displace the flower islands sideways and along the trail.
     const lines=[
       [[-692.9,-5727],[-688.9,-5721],[-684.8,-5712],[-681.6,-5709],
        [-675.2,-5706],[-670.9,-5697],[-668.8,-5691],[-667.3,-5685],[-666.1,-5679]],
       [[-675.2,-5706],[-668.5,-5712],[-663.7,-5715],[-654.8,-5721]],
       [[-654.8,-5721],[-652.9,-5718],[-649.6,-5715],[-646.5,-5712]]
     ]
     const paint=[0xffc526,0xf9be2c,0xfaf3da,0xff8023,0x9980cd,0xb592dd]
     for(const line of lines)for(let i=1;i<line.length;i++){
       const [X,Z]=line[i-1],[U,V]=line[i]
       const d=hypot(U-X,V-Z),A=(U-X)/d,B=(V-Z)/d
       const steps=ceil(1.18*d)
       for(let j=0;j<steps;j++){
         if(!(j%4))yield
         const along=(j+r())*d/steps
         for(let side of [-1,1])for(let n=0;n<8;n++){
           const f=along+1.7*r()-.87,b=side*(1.297+Math.pow(r(),1.51)*7.38)
           const x=X+A*f-B*b,z=Z+B*f+A*b
           const lush=clamp(.72+.23*sin(.488*x+.372*z)+.26*cos(.541*z-.434*x))
           const s=r(),v=r(),yaw=r()*TAU,phase=r(),lean=r(),q=r()
           if(s>deneCover(x,z)*lush||q>(eco?.269:.548))continue
           const w=(.559+.389*v)*(eco?1.146:1)
           if(!accept(x,z,w))continue
           const tone=sin(.349*x+.571*z)+.76*cos(.52*x-.307*z)+.53*(phase-.5)
           const species=tone<-.83?3:tone<-.367?4:tone<.196?2:tone<.591?1:tone>1.35?5:0
           const h=(.39+.287*lush+.283*lean)*(species>=4?1.235:species===2?.842:1.)
           bed.push([x,z,w,h,paint[species],yaw,.81+.31*phase])
         }
       }
     }
   }else{
     // Thickets flank the lower path and the ascent into the Ramble.
     // Leave the hollow at the Conservancy's map pin clear.
     const groups=[
       [-1103.2,-6512.5,2.13,6.71,.214,0],[-1097.9,-6511.9,3.22,4.71,-.28,3],
       [-1091.1,-6515,4.44,2.72,.116,1],[-1083.6,-6517.4,5.12,3.82,.664,2],
       [-1077.4,-6504.3,3.16,6.15,.407,4],[-1093.7,-6498.6,5.41,2.23,-.164,3],
       [-1086.5,-6495.1,2.99,5.16,.589,0],[-1109,-6501.3,3.07,2.29,.37,1]
     ]
     const paint=[0xffb8ce,0xfbe7ef,0xde84b7,0xff9fa9,0xc399d4,0xf5cdef]
     for(const [X,Z,U,V,a,i] of groups){
       yield
       for(let j=0;j<38;j++){
         const angle=r()*TAU,f=Math.sqrt(r()),u=U*f*cos(angle),v=V*f*sin(angle)
         const x=X+u*cos(a)+v*sin(a),z=Z-u*sin(a)+v*cos(a)
         const w=(1.67+1.23*r())*(1.-.239*f),h=w*(.643+.369*r())
         const yaw=r()*TAU,tone=r()>.218?i:5,aspect=.81+.24*r(),keep=r()
         if(keep>(eco?.217:.463)||hypot(x+1085.03,z+6508.03)<5.1+w*.74||!accept(x,z,w))continue
         bed.push([x,z,w,h,paint[tone],yaw,aspect])
       }
     }
   }
   site.bed=bed
 }
 function wildflowers(x,y,z,before){
   for(const s of flowerSites){
     const near=abs(x-s.x)<(eco?153:196)&&abs(z-s.z)<(eco?161:202)&&y<159
     if(near&&s.bed?.length&&!s.group&&window.CityBotanical&&k.stageGroup&&!nursery?.pending&&performance.now()-before<1.12){
       s.job??=k.stageGroup(s.name,()=>{
         const p=CityBotanical(k,{name:s.name,world:true,seed:s.wood?982:737,close:eco?4:6})
         for(const [x,z,w,h,tint,yaw,aspect] of s.bed){
           p.add(s.wood?'azalea':'meadow',x,height(x,z)-.023,z,w,h,tint,{yaw,aspect,phase:aspect*2.061})
         }
         p.flush()
       })
       do{s.group=s.job.step()}while(!s.group&&performance.now()-before<.812)
       if(s.group){s.job=null;group.add(s.group)}
     }
     if(s.group)s.group.visible=near
   }
 }
 // On the Great Lawn loop the municipal street layer has no seats
 // or lights. Feed measured bench runs to the city's normal pooled
 // settees and share one turned Central Park fixture across the walk.
 const loop=window.Landmarks?.greatLawn?.loop
 const pine=window.Landmarks?.greatLawn?.pinetumSite
 let pineStage,pineGroup,pinePlaces
 // Table-local stations share each seat slab's actual level. The two
 // people at the southern turn face in across the table. A third
 // looks towards the lawn from the pair under the eastern pines.
 function pineSeats(){
   if(!pineGroup?.visible)return null
   if(pinePlaces)return pinePlaces
   pinePlaces=[]
   for(const [i,u,v]of [[7,-.22,-.655],[7,.22,.655],[0,-.236,.655]]){
     const [x,z,a]=pine.tables[i]
     pinePlaces.push([x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v,
       a+(v>0&&i===7?PI:0),height(x,z),.463])
   }
   return pinePlaces
 }
 function pineWork(x,y,z,before){
   const near=abs(x+1167)<(eco?203:235)&&abs(z+7237)<(eco?204:227)&&y<177
   if(near&&!pineGroup&&k.stageGroup&&performance.now()-before<1.24){
     pineStage??=k.stageGroup('Arthur Ross Pinetum',()=>pine.build(k,surfaceFinish))
     do{pineGroup=pineStage.step()}while(!pineGroup&&performance.now()-before<.896)
     if(pineGroup){pineStage=null;group.add(pineGroup)}
   }
   if(pineGroup)pineGroup.visible=near
 }
 let seating,loopLights,loopVisible=false
 function tulip(){
   const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.154,roughness:.571})
   const lights=new T.InstancedMesh(window.CityTulipGeometry(T),mat,48)
   lights.castShadow=!eco;lights.receiveShadow=true
   lights.name='Central Park · tulip lamps'
   lights.matrixAutoUpdate=false
   group.add(lights)
   return lights
 }
 // The walk occupies the bank north of the Meadow fence. These islands
 // use the same stations as the rail below and stay on measured turf.
 // The dedication boulder presents its inclined face to the walk.
 let lilacBeds,lilacJob,lilacs,lilacStone,inscription,tablet
 function lilacLayout(){
   if(lilacBeds)return lilacBeds
   const angle=-.589,C=cos(angle),S=sin(angle)
   const point=(u,v)=>[-998.438+C*u+S*v,-5911.433-S*u+C*v]
   const bed=[
     [-41.06,-3.92,3.72,3.123,1],[-38.456,-4.89,2.973,2.389,3],[-36.77,-3.177,3.947,3.277,4],
     [-34.72,-3.966,2.537,2.113,5],[-14.38,-5.125,3.17,3.417,2],[-12.265,-7.827,3.065,2.764,1],
     [-9.396,-10.182,3.743,3.62,3],[-7.339,-7.246,3.321,2.931,5],[-5.851,-4.125,2.924,2.61,0],
     [-3.195,-8.451,4.161,3.78,4],[-1.128,-4.947,3.164,2.744,2],[1.616,-5.446,3.49,3.36,3],
     [3.558,-7.124,3.823,3.117,0],[8.483,-5.018,3.112,3.14,4],[10.276,-6.604,3.215,2.597,3],
     [11.497,-5.051,2.664,2.182,1],[13.319,-5.294,2.547,2.84,1],[15.889,-16.765,3.51,3.568,5],
     [17.473,-13.843,4.016,3.239,4],[16.5,-10.99,3.152,3.084,0],[23.175,-16.085,3.089,2.988,3],
     [25.218,-13.458,3.528,2.761,2],[27.739,-11.596,3.939,3.268,4],[30.241,-9.182,2.982,2.634,3],
     [26.424,-8.359,3.679,3.174,0]
   ].map(([u,v,w,h,i])=>[...point(u,v),w,h,i])
   const [X,Z]=point(1.4,-2.735)
   return lilacBeds={bed,X,Z,angle,C,S}
 }
 function* lilacSward(t,X,Z,out){
   // Around the shade of each multistem shrub, break up the outer
   // edge with irregular pockets of low foliage. The existing turf
   // mask reserves the path, lampposts and face of the dedication rock.
   const {bed,X:px,Z:pz}=lilacLayout()
   for(let i=0;i<bed.length;i++){
     const [x,z,width]=bed[i]
     if(abs(x-X-8)>12||abs(z-Z-8)>12)continue
     const r=rnd(387711+27479*i),paint=rnd(5628+17*i)
     const length=.73*r()+.52,yaw=r()*TAU
     yield
     for(let j=0;j<(eco?21:39);j++){
       const a=yaw+2.39996*j+.497*r(),d=width*(.186+.475*r())
       const u=x+cos(a)*d,v=z+sin(a)*d
       const spread=.62+.34*cos(a-yaw)+.171*sin(3.62*u+.87*v)
       const h=(.137+.213*r()+.092*spread)*length,w=h*(1.391+1.164*r())
       const fern=r()>.53,q=r(),angle=a+1.69*r(),lit=r()
       if(u<X||u>=X+16||v<Z||v>=Z+16||q>spread)continue
       if((u-px)**2+(v-pz)**2<(1.413+.49*w)**2||!allowed(u,v,.67*w,true,false,t,true))continue
       if(t.mask[floor((u-t.x)*2)+R*floor((v-t.z)*2)]<4.6*w+3.21)continue
       const tone=.616+.521*lit
       add(out,u,v,h,w,fern?3:1,angle,tone,paint)
       if(fern||q<.29)add(out,u,v,h*.868,w*.817,3,angle+1.5+paint()*.61,tone*.913,paint)
     }
   }
 }
 function lilacMarker(){
   const {X,Z,angle}=lilacLayout(),Y=height(X,Z)
   const stone=new T.IcosahedronGeometry(1,4)
   const p=stone.attributes.position,tones=new T.Float32BufferAttribute(new Float32Array(p.count*3),3)
   const tone=new T.Color(0x817461)
   for(let i=0;i<p.count;i++){
     const a=p.getX(i),b=p.getY(i),d=p.getZ(i)
     const f=sin(11.45*a+5*b-2.78*d)+.61*cos(16.64*b-8.73*d)
     const h=.305+.522*b+.0218*f
     const u=.577*a*(.908-.419*b+.064*f)+.083*b+.023*cos(8.13*b+4.08*d)
     const v=min(.592*d*(.993-.236*b+.061*f),.387-.438*h)
     // The inscribed face runs across the stone's bedding plane. Keep
     // it on local +Y where the schist texture has both rock axes.
     p.setXYZ(i,u,v,-h)
     const ao=(.374+.64*clamp((h+.12)*1.91))*(.998+.076*f)
     tones.setXYZ(i,ao*tone.r,ao*tone.g,(ao-.034*b)*tone.b)
   }
   stone.setAttribute('color',tones)
   stone.computeVertexNormals()
   lilacStone=new T.Mesh(stone,material)
   lilacStone.name='Lilac Walk · dedication stone'
   lilacStone.castShadow=!eco;lilacStone.receiveShadow=true
   lilacStone.rotation.set(PI/2,angle,0,'YXZ')
   lilacStone.position.set(X,Y,Z)
   lilacStone.updateMatrix()
   lilacStone.matrixAutoUpdate=false
   k.parent.add(lilacStone)
 }
 function lilacTablet(){
   const {X,Z,angle,C,S}=lilacLayout(),Y=height(X,Z)
   // The inscription is abbreviated for the size of the in-world type.
   const map=k.tex(256,160,c=>{
     c.fillStyle='#46433c';c.fillRect(0,0,256,160)
     c.fillStyle='#afa189';c.fillRect(3,3,250,154)
     c.fillStyle='#605b50';c.fillRect(8,9,240,145)
     c.fillStyle='#928979';c.fillRect(10,12,236,138)
     for(const x of [23,233])for(const y of [23,136]){
       c.fillStyle='#3b392f';c.beginPath();c.arc(x,y,7,0,TAU);c.fill()
       c.fillStyle='#786a56';c.beginPath();c.arc(x+.3,y-1.5,5,0,TAU);c.fill()
       c.fillStyle='#c3b292';c.fillRect(x-2,y-5,4,1)
     }
     c.textAlign='center';c.font='bold 17px Georgia'
     for(let j=1;j>=0;j--){
       c.fillStyle=j?'#c6bba7':'#312e26'
       c.fillText('NELL SINGER',128,57+j)
       c.fillText('LILAC WALK',128,83+j)
       c.fillRect(79,96+j,98,1)
       c.font='bold 12px Georgia';c.fillText('CENTRAL PARK',128,118+j)
       c.font='bold 17px Georgia'
     }
   },true)
   const panel=new T.BoxGeometry(.34,.211,.016)
   const uv=panel.attributes.uv
   for(let i=0;i<uv.count;i++)if(i<16||i>19)uv.setXY(i,.003,.003)
   panel.clearGroups()
   tablet=new T.MeshStandardMaterial({map,metalness:.403,roughness:.568})
   inscription=new T.Mesh(panel,tablet)
   const h=.386,v=.387-.438*h+.008
   inscription.name='Lilac Walk · plaque'
   inscription.receiveShadow=true
   inscription.rotation.set(-Math.atan(.438),angle,0,'YXZ')
   inscription.position.set(X+S*v,Y+h,Z+C*v)
   inscription.updateMatrix();inscription.matrixAutoUpdate=false
   k.parent.add(inscription)
 }
 function lilacWork(x,y,z,before){
   const near=abs(x+998)<(eco?165:204)&&abs(z+5911)<(eco?156:189)&&y<162
   if(near&&!lilacs&&window.CityBotanical&&k.stageGroup&&!nursery?.pending&&performance.now()-before<1.265){
     lilacJob??=k.stageGroup('Nell Singer Lilac Walk',()=>{
       const g=CityBotanical(k,{name:'Nell Singer Lilac Walk',seed:373,world:true})
       const blooms=[0xd3b4d6,0xe3d5df,0xa586c6,0xc59cce,0xf3e7df,0xb3b589]
       for(const [X,Z,w,h,i]of lilacLayout().bed)g.add('lilac',X,height(X,Z)-.016,Z,w,h,blooms[i])
       g.flush()
       k.phases(lilacMarker,lilacTablet)
     })
     do{lilacs=lilacJob.step()}while(!lilacs&&performance.now()-before<.89)
     if(lilacs){lilacJob=null;group.add(lilacs)}
   }
   if(!lilacs)return
   lilacs.visible=near
   if(near)lilacStone.visible=inscription.visible=(x-lilacBeds.X)**2+(z-lilacBeds.Z)**2+(y-27)**2<79**2
 }
 // The five paths follow different grades. Stations are metres down
 // each walk, with perpendicular offsets into the meadow. They track
 // the turf edge surveyed in the ground archive. Gaps include the worn
 // approaches visible in the 2022 and 2024 city orthophotos.
 let approaches,railJob,railGroup
 function meadowPaths(){
   if(approaches)return approaches
   const lights=[],bays=[],gaps=[],boards=[],arcs=[]
   let runs=0
   function side(x,z,a,lamps,lines){
     runs+=lines.length
     const c=cos(a),s=sin(a)
     const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
     const arc=[]
     arcs.push(arc)
     for(let p of lamps)lights.push(point(...p))
     let last
     for(let [gate,...row] of lines){
       const [u,v]=row
       if(last){
         const X=(last[0]+u)*.5,Z=(last[1]+v)*.5
         gaps.push([...point(X,Z),a,min(1.731,(u-last[0])*.361)])
       }
       last=row.slice(-2)
       const count=max(2,Math.round((last[0]-u)/2.78))
       let n=2,p
       for(let j=0;j<=count;j++){
         const U=u+(last[0]-u)*j/count
         while(n+2<row.length&&U>row[n])n+=2
         const V=row[n-1]+(row[n+1]-row[n-1])*(U-row[n-2])/(row[n]-row[n-2])
         const q=point(U,V)
         arc.push(q)
         if(j){
           const X=q[0]-p[0],Z=q[1]-p[1],w=hypot(X,Z)
           const side={x:p[0],z:p[1],c:X/w,s:-Z/w,w,start:j===1,end:j===count}
           bays.push(side)
           if(gate>0&&j===1||gate<0&&j===count)boards.push(side)
         }
         p=q
       }
     }
   }
   side(-1142.295,-5895.295,.589,[
     [-74.96,3.8],[-52.41,.728],[-29.75,-1.61],[-7.84,-2.271],[14.78,-2.713],[36.25,-2.441]
   ],[
     [0,-98.2,12.261,-85,10.31,-75,8.728,-65.72,7.082],
     [1,-60.71,6.241,-49,4.81,-36,3.659,-26.67,3.171],
     [0,-22,2.915,-13,2.577,-.21,2.224],
     [1,5,2.073,19,1.862,32,1.883,39.75,1.937],
     [0,45.07,2.479,48.29,2.699,53,2.489,61.19,2.914]
   ])
   side(-998.438,-5911.433,-.589,[
     [-39.91,.493],[-19.3,-.218],[3.846,-2.441],[22.41,-4.462],[50.81,-8.804]
   ],[
     [-1,-60.79,3.186,-53.48,3.591],
     [0,-48.85,3.938,-42,4.352,-30,4.499,-16.43,3.184],
     [1,-11.39,2.817,3,1.689,7,1.374,11,.971,15,.64,22.45,-.396],
     [0,27.47,-1.338,34,-2.693,43,-4.347,47.74,-4.822],
     [0,52.91,-4.9,57.37,-4.524,59.9,-4.12]
   ])
   // West Drive, the exposed rock and the two bends north of the
   // transverse. The narrow West Drive verge has its own line of
   // trees. Leave gaps by the two large stems beside the crossing.
   side(-1211,-5769,1.7166,[
     [-52,-2.04],[-26,-0.94],[-5,-0.74],[18,-1.84],[43,-5.94]
   ],[
     [0,-56,2.723,-55,2.548,-44,2.934,-31,3.876],
     [-1,-25,4.483,2,4.323],
     [0,14,3.332,32,1.683,35,1.126],
     [1,41,-0.289,54,-3.109]
   ])
   side(-1130,-5686,2.898,[
     [-58,-1.11],[-35,-8.06],[-11,-9.66],[15,-3.26],[38,6.49],[62,3.99]
   ],[
     [0,-62,5.427,-56,4.322,-46,1.237],
     [1,-40,-0.517,-30,-3.518,-23,-4.623,-18,-4.711,-12,-3.867],
     [0,-6,-2.824,8,0.425,18,4.297],
     [1,24,7.543,30,10.881,33,12.32,35,12.982,39,13.816,42,14.079,45,14.015,47,13.669],
     [0,52,12.595,58,11.229,65,8.931]
   ])
   side(-992,-5681,-2.994,[
     [-50,-0.96],[-27,5.59],[-8,3.28],[19,-3.66],[42,-7.36],[64,-3.66]
   ],[
     [0,-54,3.2,-45,7.559,-41,8.869,-33,10.963],
     [1,-27,11.618,-23,11.532,-19,10.864,-15,10.635,-6,9.044],
     [0,0,8.08,12,5.03,18,2.895,22,1.747],
     [1,28,0.329,32,-0.556,37,-1.279,44,-1.712,47,-1.671],
     [0,55,-0.465,61,1.228]
   ])
   // The south edge curves inward under the line of trees. Bridge
   // gaps and follow the east edge of the turf west of the courts.
   const trace=[...arcs[0],...arcs[1],[-952,-5841],[-934,-5775],
     ...arcs[4],...arcs[3],...arcs[2]],strips=new Map()
   for(let j=0,p=trace[trace.length-1];j<trace.length;p=trace[j++]){
     const q=trace[j],top=min(p[1],q[1]),bottom=max(p[1],q[1])
     for(let y=ceil((top-2)/4)*4+2;y<bottom;y+=4){
       const x=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])
       const line=strips.get(y)
       if(!line)strips.set(y,[x,x])
       else{line[0]=min(line[0],x);line[1]=max(line[1],x)}
     }
   }
   return approaches={lights,bays,gaps,boards,runs,strips}
 }
 // Four parks records immediately east of Sheep Meadow. The two
 // northern records are the striped parts of one paved strip. The
 // southern pair share one bed of sand. Bounds include only shoulders
 // measured between existing courts, trees and the public walk.
 const hardEnd=[
   [-27.932,-7.84,6.15],[-25.91,-7.81,6.451],[-20.35,-7.66,5.993],
   [-19.63,-7.56,4.451],[-18.68,-7.53,4.392],[-17.92,-7.512,4.368],[-16.79,-7.487,5.697],
   [-16.12,-6.603,6.129],[-14.18,-6.51,6.513],[-13.19,-7.517,6.714],
   [-6.22,-7.576,6.796],[-4.38,-7.47,6.806],[-2.975,-5.359,6.813],
   [.52,-5.284,6.808],[2.63,-7.281,6.793],[7,-7.224,6.746],
   [13.76,-6.87,7.321],[15.42,-6.73,6.814],[15.993,-6.66,5.611],
   [17.839,-6.46,5.531],[18.54,-6.345,6.937],[21.74,-6.04,7.717],
   [25.31,-5.571,7.966],[26.87,-5.203,7.801]
 ]
 const softEnd=[[-22.433,-6.772,7.027],[-.98,-6.48,7.027],[23.45,-6.161,7.027]]
 const apron=[[-21.98,-11.264,-6.738],[-15.6,-10.97,-6.652],
   [-15.448,-10.96,-7.194],[-14.697,-10.93,-7.161],[-14.539,-10.921,-6.632],
   [-3.649,-10.582,-6.476],[5.19,-10.076,-6.355],[13.26,-9.706,-6.26],[21.69,-9.146,-6.145]]
 function courtPad(x,z,yaw,span,h){
   const c=cos(yaw),s=sin(yaw)
   return {x,z,c,s,h,span}
 }
 const hard=courtPad(-927,-5846,.1743,hardEnd,.043)
 const soft=courtPad(-901,-5785,.51141,softEnd,.044)
 const lane=courtPad(-901,-5785,.51141,apron,-.012)
 function bounds(p,x,z){
   const dx=x-p.x,dz=z-p.z,v=dx*p.s+dz*p.c
   if(v<p.span[0][0]||v>p.span[p.span.length-1][0])return false
   const u=dx*p.c-dz*p.s
   for(let i=1;i<p.span.length;i++){
     const b=p.span[i]
     if(v>b[0])continue
     const a=p.span[i-1],t=(v-a[0])/(b[0]-a[0])
     return u>=a[1]+t*(b[1]-a[1])&&u<=a[2]+t*(b[2]-a[2])
   }
   return false
 }
 function courtLevel(x,z){
   if(abs(x+915)>36||abs(z+5817)>62)return null
   if(bounds(hard,x,z))return hard.h
   if(bounds(soft,x,z))return soft.h
   if(bounds(lane,x,z))return lane.h
   return null
 }
 const matches=[
   [-924.25,-5831.73,.31076,5.346,false],[-930.3,-5861.43,.119817,5.23,false],
   [-895.33,-5775.39,.51141,5.419,true],[-906.6,-5795.19,.511447,5.415,true]
 ]
 function ownsVolleyball(x,z){
   if(abs(x+915)>32||abs(z+5817)>51)return false
   return matches.some(a=>abs(x-a[0])<.025&&abs(z-a[1])<.025)
 }
 // Cooperative rally across the southern net. Both rigs consume this
 // clock and the same contact points, including the actual court grade.
 // The ball appears only after the actor collector reserves both slots.
 let exchanges,period,practiceBall,practiceTick,lastPractice
 const ballShade={value:new T.Vector4(90,90,0,0)}
 function practiceMarks(){
   const [X,Z,a]=matches[2],c=cos(a),s=sin(a)
   const shots=[
     [-.723,-4.36,0,4.272],[.36,4.72,1,4.039],[.17,-4.72,1,4.316],
     [.983,4.238,0,4.192],[.74,-4.161,0,3.969],[-.359,4.61,0,4.26],
     [.072,-4.413,1,4.119],[-.868,4.799,1,4.375],[-.947,-4.765,1,4.021],
     [-.088,4.216,0,4.189],[-.07,-4.415,0,4.095],[.847,4.682,1,4.344]
   ]
   const ground=height(X,Z)+.173+soft.h
   exchanges=shots.map(([u,v,high,rise],j)=>{
     const x=X+c*u+s*v,z=Z-s*u+c*v,y=height(x,z)+.173+soft.h
     const yaw=a+(j%2?PI+.117*u:-.117*u),dx=sin(yaw),dz=cos(yaw)
     const reach=high?.30:.56
     const hit={x:x+dx*reach,y:y+(high?1.89:1.22),z:z+dz*reach}
     const ball={x:hit.x+dx*.042,y:hit.y+.09625,z:hit.z+dz*.042}
     return {x,y,z,yaw,hit,ball,kind:high?'set':'bump',rise:ground+rise,spin:j%2?3.894+.431*u:.543-.276*v}
   })
   period=0
   for(let i=0;i<exchanges.length;i++){
     const p=exchanges[i],q=exchanges[(i+1)%exchanges.length]
     p.at=period
     p.duration=Math.sqrt((p.rise-p.ball.y)/4.905)+Math.sqrt((p.rise-q.ball.y)/4.905)
     period+=p.duration
   }
 }
 function positionFor(a,b,elapsed,gap){
   const near=elapsed<gap*.5?a:b,dt=near===a?elapsed:elapsed-gap
   const t=clamp((elapsed-.327)/(gap-.739)),phase=t*t*(3-2*t)
   const x=a.x+(b.x-a.x)*phase,z=a.z+(b.z-a.z)*phase
   return {x,y:height(x,z)+.173+soft.h,z,yaw:a.yaw+(b.yaw-a.yaw)*phase,
     hit:near.hit,kind:near.kind,dt,speed:hypot(b.x-a.x,b.z-a.z)*6*t*(1-t)/(gap-.739)}
 }
 function practice(t=k.time?.value??0,show=false){
   if(!courtOn||!practiceBall)return null
   const d=hypot(k.eye.x+895.33,k.eye.z+5775.39)/(eco?38:57)
   if(d>=1||!Number.isFinite(t))return null
   if(!exchanges)practiceMarks()
   const edge=clamp((1.-d)/.16),fade=edge*edge*(3-2*edge)
   if(lastPractice?.time!==t){
     const q=(t%period+period)%period,n=exchanges.length
     let i=0
     while(i+1<n&&exchanges[i+1].at<=q)i++
     const a=exchanges[i],b=exchanges[(i+1)%n]
     const prev=exchanges[(i+n-1)%n],next=exchanges[(i+2)%n]
     const elapsed=q-a.at,span=a.duration
     // A little horizontal drag with a ballistic vertical component.
     // Flight time is solved from the selected apex and both hand heights.
     const f=(1.-Math.exp(-.121*elapsed))/(1.-Math.exp(-.121*span))
     const ball={x:a.ball.x+(b.ball.x-a.ball.x)*f,z:a.ball.z+(b.ball.z-a.ball.z)*f,
       y:a.ball.y+(b.ball.y-a.ball.y)*elapsed/span+4.905*elapsed*(span-elapsed)}
     const players=[]
     players[i%2]=positionFor(a,next,elapsed,span+b.duration)
     players[1-i%2]=positionFor(prev,b,prev.duration+elapsed,prev.duration+span)
     lastPractice={time:t,ball,players,fade,spin:a.spin+(b.spin-a.spin)*elapsed/span}
   }
   lastPractice.fade=fade
   if(show){
     const {ball,spin}=lastPractice
     practiceTick=t;practiceBall.visible=true
     practiceBall.material.opacity=fade
     practiceBall.position.set(ball.x,ball.y,ball.z)
     practiceBall.rotation.set(spin,.427*t,.412+.093*sin(1.12*t))
     // The city shadow map is still between camera moves. Project only
     // this small moving contact onto its receiving surface each frame.
     const solar=k.sun
     if(solar?.castShadow&&solar.position.y>solar.target.position.y+.5){
       const a=solar.position,b=solar.target.position
       const c=(a.x-b.x)/(a.y-b.y),s=(a.z-b.z)/(a.y-b.y)
       let x=ball.x,z=ball.z,h
       for(let i=0;i<2;i++){
         h=ball.y-height(x,z)-.173-soft.h;x=ball.x-c*h;z=ball.z-s*h
       }
       const u=x-soft.x,v=z-soft.z
       ballShade.value.set(u*soft.c-v*soft.s,u*soft.s+v*soft.c,h,fade)
     }else ballShade.value.w=0
   }
   return lastPractice
 }
 function ballMesh(){
   // Eighteen slightly inset panels, all in one smooth indexed mesh.
   const p=[],normals=[],colors=[],index=[],ink=new T.Color()
   const width=eco?5:8,rows=eco?3:4
   for(let face=0;face<6;face++)for(let panel=0;panel<3;panel++){
     const axis=face%3,swap=(face&1)===1,sign=face<3?1:-1
     const n=panel===1?0xfdfaf1:swap===(panel===0)?0xf0b534:0x236baf
     ink.setHex(n)
     for(let j=0;j<=rows;j++)for(let i=0;i<=width;i++){
       const u=i*2/width-1,v=(panel+j/rows)*2/3-1
       const a=1/hypot(u,v,1),edge=!i||i===width||!j||j===rows
       const d=edge?.1035:.105,light=edge?.843:1.
       const id=p.length/3
       p.push(0,0,0);normals.push(0,0,0)
       for(let k=0;k<3;k++){
         const t=3*id+(axis+k)%3
         const r=k===0?sign:k===1?(swap?v:u):sign*(swap?-u:v)
         normals[t]=r*a;p[t]=r*a*d
       }
       colors.push(ink.r*light,ink.g*light,ink.b*light)
       if(i&&j)index.push(id-width-2,id-width-1,id,id-width-2,id,id-1)
     }
   }
   const g=new T.BufferGeometry()
   for(const [key,a]of [['position',p],['normal',normals],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
   g.setIndex(index)
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.584,transparent:true}))
   mesh.name='Sheep Meadow · volleyball practice'
   mesh.visible=false;mesh.receiveShadow=true
   return mesh
 }
 const groundPoint=(p,u,v)=>[p.x+p.c*u+p.s*v,p.z-p.s*u+p.c*v]
 const benchPositions=[[-9.703,-17.37],[-9.562,-14.03],[-9.441,-10.658],[-8.921,7.613],[-8.806,10.994],[-8.66,14.385]]
 // Six generous entries break the metre-high green mesh, opposite
 // the two ends and between the nets. Match the visible posts exactly.
 const sandRails=[[-16.952,-1.46],[1.522,17.946]]
 const sandRim=(side,v)=>side<0?-6.726+.01355*(v+22.433):6.932
 let courtGroup,courtJob,courtOn=false,watchers=null
 function spectatorSeats(){return courtOn?watchers:null}
 function hitCourt(x,z){
   if(!courtOn||abs(x+915)>36||abs(z+5817)>62)return false
   for(const [X,Z,a,w]of matches){
     const u=x-X,v=z-Z
     if(abs(u)>6||abs(v)>4)continue
     if(abs(u*sin(a)+v*cos(a))<.141&&abs(u*cos(a)-v*sin(a))<w+.144)return true
   }
   const dx=x-soft.x,dz=z-soft.z,u=dx*soft.c-dz*soft.s,v=dx*soft.s+dz*soft.c
   // Two end screens turn in for one bay.
   const l=sandRim(-1,v),r=sandRim(1,v)
   if(u>l-.132&&u<r+.132&&v> -22.489&&v<23.498&&
      (v< -19.831||v>20.884)&&(v< -22.177||v>23.186||u<l+.129||u>r-.129))return true
   if(abs(u-l)<.126||abs(u-r)<.126)for(const [a,b]of sandRails)if(v>a-.127&&v<b+.127)return true
   if(seating)for(const [a,b]of benchPositions)if(abs(b-v)<1.265&&abs(u-a+.04)<.374)return true
   return false
 }
 function courtWork(x,y,z,before){
   const near=abs(x+915)<204&&abs(z+5817)<233&&y<186
   if(near&&!courtGroup&&performance.now()-before<1.431){
     courtJob??=railFittings(null)
     do{
       const step=courtJob.next()
       if(step.done){courtGroup=step.value;courtJob=null;break}
     }while(performance.now()-before<1.136)
   }
   if(!courtGroup||courtOn===near)return
   courtGroup.visible=courtOn=near
   if(!near){seating?.release(courtGroup,'a');return}
   seating??=window.CityBenches?.use(k)
   if(!seating)return
   const first=!watchers
   watchers??=[]
   for(let i=0;i<benchPositions.length;i++){
     const [a,b]=benchPositions[i],[X,Z]=groundPoint(soft,a,b)
     seating.trail(courtGroup,X,Z,-soft.s,soft.c,2.394,lane.h,31+i*5)
     if(first)watchers.push([X,Z,.51141+PI*.5,height(X,Z)+.173+lane.h,.51])
   }
 }
 // One draped sheet carries the sand, raked footprints, bleached tape
 // and weathered hard court strip. All top triangles and edge faces use
 // the same elevation subdivisions as the surrounding meadow.
 function* courtGround(){
   const pos=[],uv=[],idx=[],kind=[],colors=[],ink=new T.Color()
   for(let site of [soft,lane,hard]){
     const {x,z,c,s,h,span}=site
     const type=site===hard?1:site===soft?2:3
     function vertex(p,drop=false,edge=false){
       const [X,Z]=p,u=(X-x)*c-(Z-z)*s,v=(X-x)*s+(Z-z)*c
       pos.push(X,height(X,Z)+.173+(drop?-.193:h),Z)
       kind.push(edge?0:type)
       ink.setHex(edge?0x716658:type===1?0x716f6c:type===2?0xcab084:0x838074)
       if(drop)ink.multiplyScalar(.287)
       colors.push(ink.r,ink.g,ink.b);uv.push(u,v)
     }
     function top(ring){
       const n=kind.length
       for(let v of ring)vertex(v)
       for(let i=2;i<ring.length;i++)idx.push(n,n+i-1,n+i)
     }
     function wall(p,q){
       const n=kind.length
       vertex(p,false,true);vertex(p,true,true);vertex(q,true,true);vertex(q,false,true)
       idx.push(n,n+1,n+2,n,n+2,n+3)
     }
     const side=(a,b)=>k.height?.line?k.height?.line(a,b,wall):wall(a,b)
     for(let i=1;i<span.length;i++){
       const [v,a,b]=span[i-1],[V,A,B]=span[i]
       const l=groundPoint(site,a,v),r=groundPoint(site,b,v)
       const L=groundPoint(site,A,V),R=groundPoint(site,B,V)
       const quad=[l,L,R,r]
       if(k.height?.polygon)k.height?.polygon(quad,top)
       else top(quad)
       side(l,L);side(R,r)
       if(i===1)side(r,l)
       if(i===span.length-1)side(L,R)
       if(!(i%5))yield
     }
     yield
   }
   const g=new T.BufferGeometry()
   for(let [key,src,w]of [['position',pos,3],['uv',uv,2],['color',colors,3],['csType',kind,1]])g.setAttribute(key,new T.Float32BufferAttribute(src,w))
   g.setIndex(idx);g.computeVertexNormals()
   const mat=new T.MeshStandardMaterial({roughness:.873,vertexColors:true,side:T.DoubleSide})
   mat.name='Sheep Meadow · court finish'
   const noise=k.shared?.grassScan?.noise
   if(noise)surfaceFinish(mat,noise)
   const shell=new T.Mesh(g,mat)
   shell.name='Sheep Meadow · volleyball surfaces'
   shell.receiveShadow=true
   return shell
 }
 function surfaceFinish(mat,noise){
   mat.customProgramCacheKey=()=> 'park-play-surfaces-7'
   mat.onBeforeCompile=s=>{
     s.uniforms.csNoise={value:noise}
     s.uniforms.csTurf={value:k.shared?.grassScan?.color||noise}
     s.uniforms.csShadow=ballShade
     const scope='varying vec3 courtMetres;\n'
     s.vertexShader=scope+'attribute float csType;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n courtMetres=vec3(uv,csType);')
     s.fragmentShader=scope+`
       uniform sampler2D csNoise,csTurf;
       uniform vec4 csShadow;
       vec4 courtGrain(vec2 p){return texture2D(csNoise,p/256.,-.34);}
     `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 p=courtMetres.xy;
       vec4 stain=courtGrain(p*.637),rub=courtGrain(p*4.711+stain.bg);
       vec4 grains=courtGrain(p*33.17+rub.gr*.571),flecks=courtGrain(p*134.14);
       float width=max(.001,length(fwidth(p)));
       float speed=1.-smoothstep(.058,.201,width);
       float sand=float(courtMetres.z>1.5&&courtMetres.z<2.5);
       float relief=0.;
       float fineGrain=.337*(grains.y-.5)+.488*(flecks.z-.5);
       vec3 base=diffuseColor.rgb*(.82+.128*stain.a+.231*rub.y+fineGrain*(1.-.47*sand));
       if(courtMetres.z>.5&&courtMetres.z<2.5){
         vec2 q;
         if(sand>.5)q=p-(p.y>-.98?vec2(.241349,11.155391):vec2(.103551,-11.626925));
         else if(p.y>0.)q=mat2(.990704,.136037,-.136037,.990704)*(p-vec2(.233646,14.530685));
         else q=mat2(.998516,-.054456,.054456,.998516)*(p-vec2(-.574147,-15.768489));
         vec2 limit=sand>.5?vec2(4.,8.):vec2(4.5,9.);
         vec2 edge=abs(q)-limit;
         float line=abs(max(edge.x,edge.y));
         float post=length(vec2(abs(q.x)-mix(5.28,5.416,sand),q.y));
         float shade=1.-smoothstep(.052,.512,post);
         if(sand>.5){
           // The held edges of the tape drift slightly where players
           // have disturbed them. Churn and heel marks sit over the
           // same base elevation seen by the walker and both athletes.
           vec2 wobble=.072*(stain.bg-.5)+.023*(rub.rb-.5);
           line=abs(max(edge.x+wobble.x,edge.y+wobble.y));
           vec4 lumps=courtGrain(p*vec2(7.816,8.418)+.716*rub.gr);
           // The broader offset bends several steps together, keeping
           // rows of prints from lining up with one another or the tape.
           vec2 cell=mat2(1.672,1.084,-.945,1.701)*q+.219*(rub.bg-.5)+1.244*(stain.br-.5);
           vec4 pose=texture2D(csNoise,(floor(cell)+.5)/256.,-12.);
           vec2 local=fract(cell)-.5-.418*(pose.xy-.5);
           vec2 d=normalize(pose.zw-vec2(.497,.51));
           vec2 stepUV=vec2(dot(d,local),dot(vec2(d.y,-d.x),local));
           float toe=length((stepUV-vec2(.089,0.))*vec2(5.88,9.51));
           float heel=length((stepUV+vec2(.151,0.))*vec2(11.,10.53));
           float track=min(toe,heel)+.196*(grains.g-.5);
           // Most of the uneven sand is between the tapes in the
           // landing zones of the two receivers. Leave both aprons
           // combed, without imprints right up to the fence.
           float play=1.-smoothstep(-1.471,-.052,max(edge.x,edge.y)+.277*(stain.b-.5));
           float lane=abs(abs(q.y)-4.427)+.481*abs(q.x)+.39*(stain.g-.5);
           float run=play*(.394+.606*(1.-smoothstep(.711,3.694,lane)));
           float print=speed*run*smoothstep(.026,.612,pose.b+.217*run-.152*stain.b);
           float scoop=(.723*exp(-track*track*1.123)-.321*exp(-15.*pow(abs(track-1.103),2.)))*print;
           float rake=sin(77.*p.y+1.461*p.x+1.45*stain.g+.447*rub.x)*(1.-play)*(1.-smoothstep(.013,.061,width));
           float churn=(.076+.924*run)*(1.-smoothstep(.066,.327,width));
           float ridge=.25-abs(lumps.r-.5);
           float pile=churn*(.779*(rub.z-.5)+.593*(lumps.g-.5)+.29*(lumps.a-.5)+.383*ridge+.056*(grains.b-.5));
           float buried=smoothstep(.006,.058,line);
           relief=(.093*pile-.037*scoop+.0019*(grains.r-.5))*(.361+.639*buried)+.0012*rake;
           base*=.972+.103*(grains.r-.5)+.024*rake+.246*pile-.317*scoop-.084*run;
           base*=1.-.126*smoothstep(.056,.439,-pile);
           float border=min(6.932-p.x,p.x+6.726-.01355*(p.y+22.433));
           base*=.621+.379*smoothstep(-.036,.342,border);
         }else{
           line=min(line,max(edge.x,min(abs(q.y),abs(abs(q.y)-3.))));
           float pale=smoothstep(.52,.691,.45*stain.g+.39*rub.r+.16*grains.b);
           base*=.932+.257*pale-.372*smoothstep(.698,.87,.28*grains.g+.72*flecks.a);
         }
         float paint=(1.-smoothstep(.013,.034+width*.375,line))*(1.-smoothstep(.026,.197,width));
         float ragged=smoothstep(.29,.614,.218*stain.y+.34*rub.z+.258*grains.x+.184*flecks.r);
         vec3 tape=mix(vec3(.673,.636,.561),vec3(.015,.067,.216),sand);
         base=mix(base,tape*(.763+.424*grains.y),paint*min(1.,.536+.124*sand+.442*ragged));
         base*=1.-.637*shade;
         float spread=.019+min(.083,.009*csShadow.z+.304*width);
         float spot=length((p-csShadow.xy)*vec2(.796,.967));
         base*=1.-.613*csShadow.w*sand*(1.-smoothstep(.104-spread,.104+spread,spot));
       }else if(courtMetres.z>6.5){
         float id=(courtMetres.z-7.)*31.;
         vec2 knot=(p-vec2(.643*sin(id*.813),.034*cos(id*.615)))*vec2(1.,2.82);
         float r=length(knot);
         float warp=.006*sin(id+p.x*3.238)+.008*stain.r+.0028*grains.a;
         float grain=(p.y+warp+.436*id+.019*exp(-r*11.2)*sign(knot.y));
         vec4 radial=courtGrain(vec2(p.x*9.8+id,grain*488.));
         vec4 growth=courtGrain(vec2(p.x*3.71,grain*126.));
         float fleck=1.-smoothstep(.008,.045,width);
         float check=1.-smoothstep(.001,.003+.36*width,abs(grain-.436*id-.03*cos(id)));
         float end=smoothstep(.829,.987,abs(p.x)+.032*rub.b);
         float weather=smoothstep(.423,.776,growth.r*.686+radial.g*.316+.127*end);
         float value=1.+.46*(growth.a-.5)+.69*(radial.b-.5);
         value*=1.-.41*(1.-smoothstep(.024,.068,r+.018*grains.g));
         value*=1.-.429*end*check*fleck;
         vec3 dry=mix(diffuseColor.rgb,vec3(.269,.191,.119),weather*.596);
         base=dry*value*(.888+.169*grains.b);
         float d=length(vec2(abs(p.x)-.617,p.y));
         float screw=1.-smoothstep(.007,.011+width*.371,d);
         base=mix(base,vec3(.161,.146,.108)*(.63+.52*radial.r),fleck*screw);
         base*=1.-.519*fleck*(1.-smoothstep(.001,.0045+width*.326,abs(d-.011)));
       }else if(courtMetres.z>3.5){
         // Drifted wood chips in two islands. Kicked-out hollows
         // appear beneath individual seats, away from the footings.
         vec2 q=p-(p.x<0.?vec2(-13.6,1.15):vec2(14.7,-1.65));
         float radius=length(vec2(max(0.,abs(q.x)-5.99),q.y*1.079));
         float fray=(rub.y-.5)*.604+(grains.z-.5)*.218+(stain.b-.5)*1.473;
         float chips=1.-smoothstep(4.016,4.498,radius+fray);
         float bare=length((p-vec2(24.7,-2.1))*vec2(.784,1.061));
         float exercise=1.-smoothstep(1.653,3.178,bare+fray);
         float east=step(0.,p.x);
         float traffic=length(vec2(max(0.,abs(p.x-1.)-15.),p.y+(.089*p.x)));
         float green=smoothstep(2.,11.,traffic+fray*5.36+3.6*(stain.z-.5));
         vec3 leaves=mix(vec3(1.,.93,.797),vec3(.492,.824,.426),green);
         float offset=mod(q.x,2.06)-1.03;
         float wear=length(vec2(offset*1.87,q.y-.154+.24*fray));
         float hollow=(1.-smoothstep(.448,1.508,wear+fray*.467))*step(abs(q.x),8.24);
         vec4 bark=courtGrain(mat2(23.5,15.9,-53.5,78.9)*p+stain.rg);
         float flake=(bark.g-.5)*.27+smoothstep(.57,.86,bark.a)*.31;
         vec3 fiber=vec3(1.074,.88,.758)*(.912+flake+.157*(rub.r-.5));
         fiber=mix(fiber,vec3(1.388,1.327,1.266),hollow*(.633-.216*east));
         float shoulder=smoothstep(4.755,5.647,courtMetres.z+.083*fray);
         vec3 growth=mix(leaves,vec3(1.287,1.178,1.091),exercise);
         vec3 edge=mix(vec3(.273,.391,.157),vec3(.421,.398,.266),smoothstep(.17,.62,rub.g*.58+grains.y*.42));
         float leg=abs(mod(q.x+2.06,4.12)-2.06);
         float foot=abs(q.y)-mix(0.,mix(1.299,1.021,east),max(east,step(7.,abs(q.x))));
         float contact=max(0.,1.-length(vec2(leg,foot))/.427)*step(abs(q.x),8.7);
         contact=max(contact,max(0.,1.-length(vec2(offset,q.y)*vec2(.975,1.25))/.717)*.369*step(abs(q.x),8.24));
         base*=mix(mix(growth,fiber,chips),edge,shoulder)*(1.-.636*contact*contact);
         // The same rye scan used on the adjacent park survey, with
         // darker needles and a broken margin below the tree line.
         vec3 lawn=texture2D(csTurf,p*.391+.087*stain.rg).rgb;
         float regrowth=smoothstep(.193,.974,green+.457*shoulder+.122*fray)*(1.-chips)*(1.-.94*exercise);
         vec3 tufts=lawn*mix(vec3(.829,1.,.583),vec3(.571,.829,.487),shoulder);
         base=mix(base,tufts*(.812+.293*rub.g+.419*(grains.a-.5)),.701*regrowth);
       }else if(courtMetres.z>2.5){
         float seam=abs(fract((p.y+.728)*.363)-.5);
         float cut=1.-smoothstep(.002,.01+width*.319,seam);
         base*=1.-.577*cut*speed;
       }
       diffuseColor.rgb=max(base,vec3(.007));
     `).replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       vec3 grainSlope=(grains.bgr-.5)*.246+(flecks.abg-.5)*.371;
       if(sand>.5){
         // Differentiate metre-scale sand relief, then rotate both
         // slopes into world space. The texture mips keep distant
         // troughs from sparkling at grazing angles.
         vec2 dx=dFdx(p),dy=dFdy(p);
         float det=dx.x*dy.y-dy.x*dx.y;
         vec2 tilt=(dFdx(relief)*dy.yx-dFdy(relief)*dx.yx)*vec2(-1.,1.);
         tilt=clamp(tilt*det/(det*det+1.e-11),vec2(-.606),vec2(.606));
         grainSlope*=.61;
         grainSlope.xz+=mat2(.87206,-.4894,.4894,.87206)*tilt;
       }
       normal=normalize(normal+mat3(viewMatrix)*grainSlope);
     `)
   }
 }
 // A square net on each court, with a sagging top cable, antennae
 // and short end screens around the sand. The woven texture is shared
 // with the meadow fence, rotated to make a square rather than a diamond.
 function* gameNets(rod,p,uv,index){
   function fabric(a,b,A,B,u,v,w,chain=false){
     const n=p.length/3
     p.push(...a,...b,...B,...A)
     for(const [x,z]of [[u,0],[v,0],[v,w],[u,w]]){
       if(chain)uv.push(x,z)
       else uv.push(.366*(x+z),.4186*(z-x))
     }
     index.push(n,n+2,n+1,n,n+3,n+2)
   }
   for(const [x,z,a,r,sand]of matches){
     const c=cos(a),s=sin(a),offset=sand?soft.h:hard.h
     const point=(u,h,b=0)=>{
       const X=x+u*c+b*s,Z=z-u*s+b*c
       return [X,height(X,Z)+.173+offset+h,Z]
     }
     const tone=sand?0x8f9494:0x444c4c,white=0xebeadb
     for(const sign of [-1,1]){
       const u=sign*r
       const bar=(y,h,d,t)=>rod(...point(u,y),...point(u,h),d,t)
       bar(-.081,.051,.115,0x8a8377)
       bar(.048,2.633,.049,tone)
       if(sand){
         bar(.207,1.686,.053,0x7b8485)
         bar(1.378,1.484,.065,0x222929)
         bar(2.577,2.629,.059,0x313435)
       }else{
         bar(.126,1.688,.091,0x335949)
         bar(1.661,1.711,.094,0x365966)
       }
       bar(2.611,2.655,.056,0x888982)
       const end=sign*(sand?4.38:4.72)
       for(let h of [1.467,2.409]){
         bar(h-.071,h+.062,.061,0x7e837e)
         rod(...point(u,h),...point(end,h),.0139,0xbab5a5)
         rod(...point(u,h-.063),...point((u+end)*.5,h),.0086,tone)
       }
       for(let j=0;j<8;j++)rod(...point(end,2.396+j*.1),...point(end,2.496+j*.1),.0097,j%2?0xb22e19:white)
       rod(...point(end,1.461),...point(end,2.413),.022,white)
     }
     const end=sand?4.38:4.72,N=eco?6:10
     let lower,upper
     for(let j=0;j<=N;j++){
       const v=2*j/N-1,u=v*end,fall=(1-v*v)*.073
       const low=point(u,1.466-fall*.687,.035*fall),high=point(u,2.408-fall)
       if(j){
         const t=2*end/N
         rod(...lower,...low,.0146,white);rod(...upper,...high,.032,white)
         fabric(lower,low,upper,high,u-t,u,.96)
       }
       lower=low;upper=high
     }
     yield
   }
   const mark=(u,v,h)=>{
     const [X,Z]=groundPoint(soft,u,v)
     return [X,height(X,Z)+.173+soft.h+h,Z]
   }
   for(const sign of [-1,1]){
     const z=sign===-1?-22.333:23.348,l=sandRim(-1,z),r=sandRim(1,z)
     let base,top
     for(let j=-1;j<=6;j++){
       const v=j===-1||j===6?z-sign*2.39:z
       const u=l+(r-l)*clamp(j/5),b=mark(u,v,.086),a=mark(u,v,2.971)
       rod(...mark(u,v,-.094),...mark(u,v,3.018),.047,0x384641)
       rod(...mark(u,v,-.029),...mark(u,v,.11),.083,0x5a5951)
       if(base){
         rod(...base,...b,.021,0x404a45);rod(...top,...a,.031,0x3e4943)
         fabric(base,b,top,a,0,hypot(base[0]-b[0],base[2]-b[2]),2.884,true)
       }
       base=b;top=a
     }
     yield
     for(const [start,end]of sandRails){
       let base,top
       for(let j=0;j<=6;j++){
         const v=start+(end-start)*j/6,u=sandRim(sign,v),gate=!j||j===6
         const b=mark(u,v,.054),a=mark(u,v,1.073)
         rod(...mark(u,v,-.08),...mark(u,v,1.097),gate?.048:.036,0x1f4038)
         rod(...mark(u,v,-.024),...mark(u,v,.073),.061,0x514f47)
         if(gate)rod(...mark(u,v,1.062),...mark(u,v,1.117),.054,0x23483e)
         if(base){
           rod(...base,...b,.0132,0x33453d);rod(...top,...a,.041,0x225547)
           fabric(base,b,top,a,0,hypot(base[0]-b[0],base[2]-b[2]),1.019,true)
         }
         base=b;top=a
       }
     }
     yield
   }
 }
 let parkWire
 // One shared tube, one small woven texture and one group of enamel
 // signs for both paths. Build the metal off scene in short strips.
 // A post never becomes solid before it can be seen.
 function* railFittings(data){
   const ball=!data
   const g=new T.Group()
   g.name=ball?'Sheep Meadow · volleyball':'Sheep Meadow · perimeter walks'
   if(ball){
     g.add(yield* courtGround())
     yield
     g.add(practiceBall=ballMesh())
     yield
   }
   const tube=new T.CylinderGeometry(1,1,1,eco?5:8,1,false)
   // Five members per bay plus the end posts and diagonal returns.
   const cap=ball?432:data.bays.length*5+data.runs*11
   const rail=new T.InstancedMesh(tube,new T.MeshStandardMaterial({roughness:.609,metalness:.217}),cap)
   const up=new T.Vector3(0,1,0),axis=new T.Vector3(),centre=new T.Vector3(),scale=new T.Vector3()
   const q=new T.Quaternion(),ink=new T.Color(),matrix=new T.Matrix4(),r=rnd(592111)
   let n=0
   function rod(x,y,z,u,v,w,d,tone){
     const L=axis.set(u-x,v-y,w-z).length()
     q.setFromUnitVectors(up,axis.multiplyScalar(1/L))
     centre.set((x+u)*.5,(y+v)*.5,(z+w)*.5)
     rail.setMatrixAt(n,matrix.compose(centre,q,scale.set(d,L,d)))
     rail.setColorAt(n++,ink.setHex(tone).multiplyScalar(.811+.386*r()))
   }
   const p=[],uv=[],index=[]
   function post(x,z,h,end){
     const radius=end?.046:.028
     rod(x,h-.083,z,x,h+1.181,z,radius,0x333931)
     rod(x,h+1.144,z,x,h+1.201,z,radius+.005,0x41453f)
     rod(x,h-.052,z,x,h+.024,z,.091,0x6f685a)
     if(end)for(let j of [.244,.877])rod(x,h+j,z,x,h+j+.059,z,.061,0x605e53)
   }
   if(ball)yield* gameNets(rod,p,uv,index)
   else{
     const {bays}=data
     const H=1.124,L=.096
     yield
     for(let j=0;j<bays.length;j++){
       const {x,z,c,s,w,start,end}=bays[j],X=x+w*c,Z=z-w*s
       const h=height(x,z),y=height(X,Z)
       post(x,z,h,start)
       if(end)post(X,Z,y,true)
       rod(x,h+H,z,X,y+H,Z,.0213,0x393e38)
       rod(x,h+L,z,X,y+L,Z,.0091,0x48493f)
       if(start||end){
         const u=s*.029,v=c*.029
         rod(x+u,h+(start?.953:.205),z+v,X+u,y+(start?.205:.953),Z+v,.0146,0x494a41)
         rod(x+u,h+.239,z+v,X+u,y+.239,Z+v,.0149,0x373a36)
       }
       const a=p.length/3
       p.push(x,h+L,z,X,y+L,Z,X,y+H,Z,x,h+H,z)
       uv.push(0,0,w,0,w,H-L,0,H-L)
       index.push(a,a+2,a+1,a,a+3,a+2)
       if(j%12===11)yield
     }
   }
   rail.count=n;rail.name=ball?'Sheep Meadow · posts and tapes':'Sheep Meadow · iron fittings'
   rail.receiveShadow=true;rail.castShadow=!eco;g.add(rail)
   yield
   const wire=parkWire??=k.tex(128,128,c=>{
     c.lineWidth=1.646
     for(let j=0;j<2;j++){
       c.strokeStyle=j?'#202621':'#3d463f'
       for(let i=-4;i<=8;i++){
         c.beginPath()
         c.moveTo(i*32,0);c.lineTo(i*32+(j?-128:128),128);c.stroke()
       }
     }
   },true)
   wire.wrapS=wire.wrapT=T.RepeatWrapping;wire.repeat.set(3.637,3.18)
   const mat=new T.MeshLambertMaterial({map:wire,transparent:true,depthWrite:false,side:T.DoubleSide})
   mat.forceSinglePass=true
   const net=new T.BufferGeometry()
   net.setAttribute('position',new T.Float32BufferAttribute(p,3));net.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   net.setIndex(index);net.computeVertexNormals()
   const mesh=new T.Mesh(net,mat)
   mesh.name=ball?'Sheep Meadow · nets':'Sheep Meadow · low wire'
   mesh.receiveShadow=true;g.add(mesh)
   if(ball){
     for(const m of g.children)m.matrixAutoUpdate=m===practiceBall
     group.add(g)
     return g
   }
   const {boards}=data
   yield
   // A single portrait panel shared by the ten marked entrances.
   // Short, original wording keeps seasonal hours out of the scene.
   const map=k.tex(320,448,c=>{
     c.fillStyle='#55645c';c.fillRect(0,0,320,448)
     c.fillStyle='#145140';c.fillRect(6,6,308,436)
     c.strokeStyle='#d4e2ce';c.lineWidth=2.1;c.strokeRect(19,19,282,410)
     c.textAlign='center'
     c.fillStyle='#eff1df';c.font='italic 19px Georgia';c.fillText('Central Park',160,61)
     c.font='bold 28px Georgia';c.fillText('SHEEP MEADOW',160,101)
     c.fillRect(49,125,222,2)
     c.font='bold 21px Georgia';c.fillText('Quiet Zone',160,173)
     c.font='17px Georgia'
     c.fillText('Leave room for others',160,213)
     c.fillText('to rest and read.',160,236)
     c.font='italic 17px Georgia'
     c.fillText('Take your litter with you.',160,281)
     c.fillText('Let the grass recover',160,318)
     c.fillText('when the gates are closed.',160,341)
     c.fillRect(69,372,182,1)
     c.font='bold 14px Georgia';c.fillText('NEW YORK CITY',160,403)
     for(let x of [27,293])for(let y of [27,421]){
       c.fillStyle='#1c2b26';c.fillRect(x-4,y-2,8,7)
       c.fillStyle='#9bada4';c.fillRect(x-3,y-3,6,5)
     }
   },true)
   const board=new T.BoxGeometry(.429,.601,.018)
   const st=board.attributes.uv
   for(let i=0;i<st.count;i++)if(i<16||i>19)st.setXY(i,.003,.003)
   board.clearGroups()
   const signs=new T.InstancedMesh(board,new T.MeshStandardMaterial({map,roughness:.476}),boards.length)
   signs.name='Sheep Meadow · entrance signs'
   for(let j=0;j<boards.length;j++){
     const {x,z,c,s,w,start}=boards[j],u=start?.661:w-.661
     const X=x+c*u-.042*s,Z=z-s*u-.042*c
     signs.setMatrixAt(j,matrix.makeRotationY(Math.atan2(-s,-c)).setPosition(X,height(X,Z)+.775,Z))
   }
   signs.receiveShadow=true;signs.castShadow=!eco;g.add(signs)
   for(let m of g.children)m.matrixAutoUpdate=false
   group.add(g)
   return g
 }
 function approachWork(x,y,z,before){
   const near=abs(x+1085)<317&&abs(z+5800)<314&&y<186
   if(near&&!railGroup&&performance.now()-before<1.316){
     railJob??=railFittings(meadowPaths())
     do{
       const q=railJob.next()
       if(q.done){railGroup=q.value;railJob=null;break}
     }while(performance.now()-before<.846)
   }
   if(railGroup)railGroup.visible=near
 }
 function inRail(x,z){
   if(!approaches||abs(x+1085)>158||abs(z+5800)>162)return false
   if(loopLights?.visible)for(const [X,Z] of activePosts)if((x-X)**2+(z-Z)**2<.235**2)return true
   if(railGroup?.visible)for(const b of approaches.bays){
     const u=x-b.x,v=z-b.z
     if(abs(u)>4||abs(v)>4)continue
     const a=u*b.c-v*b.s
     if(a>=-.147&&a<=b.w+.147&&abs(u*b.s+v*b.c)<.158)return true
   }
   return false
 }
 const lm=new T.Matrix4(),activePosts=[],candidates=[]
 let lightX=Infinity,lightZ=Infinity,lightY=Infinity,meerPosts,pondLane=null,pondPosts
 function furnish(x,y,z){
   if(!window.CityBenches?.mesh)return
   const d=max(0,abs(x+1035)-119)**2+max(0,abs(z+7075)-161)**2+(y-35)**2
   const near=!!loop&&d<(loopVisible?196:181)**2
   if(near!==loopVisible){
     loopVisible=near
     if(near){
       seating??=CityBenches.use(k)
       if(seating)for(let {x,z,c,s,w,seed,base} of loop.chairs)seating.trail(group,x,z,c,s,w,base??loop.base,seed)
     }else seating?.release(group,'a')
   }
   // Gapstow owns the terrain offsets and clearances on both shores.
   // Use its loop as a distinct seat owner so a crossing of the park
   // releases only that promenade. It may load after the first frame.
   const pond=window.Landmarks?.gapstow?.loop
   const pondD=max(0,abs(x+717)-155)**2+max(0,abs(z+5395)-201)**2+(y-23)**2
   const lane=pond?.chairs?.length&&pondD<(pondLane?199:183)**2?pond:null
   if(lane!==pondLane){
     if(pondLane)seating?.release(pondLane,'a')
     pondLane=lane;pondPosts=null;lightX=Infinity
     if(lane){
       seating??=CityBenches.use(k)
       const h=lane.base??0
       if(seating)for(let {x,z,c,s,w,seed,base}of lane.chairs)seating.trail(lane,x,z,c,s,w,base??h,seed)
       pondPosts=lane.posts.map(([x,z,base])=>[x,z,base??h])
     }
   }
   const north=window.Landmarks?.isleMeer?.pathLights
   const sheep=abs(x+1085)<338&&abs(z+5800)<341
   const grove=pine&&abs(x+1168)<259&&abs(z+7237)<256
   if(!near&&!grove&&!sheep&&!pondPosts&&!activePosts.length&&(!north||abs(z+9234)>269))return
   if(north===meerPosts&&(x-lightX)**2+(y-lightY)**2+(z-lightZ)**2<5**2)return
   lightX=x;lightY=y;lightZ=z;meerPosts=north
   candidates.length=0
   if(near)for(let p of loop.posts)if((x-p[0])**2+(z-p[1])**2+(y-35)**2<178**2)candidates.push(p)
   if(grove)for(let p of pine.posts)if((x-p[0])**2+(z-p[1])**2+(y-35)**2<178**2)candidates.push(p)
   if(north)for(let p of north)if((x-p[0])**2+(z-p[1])**2+(y-13)**2<178**2)candidates.push(p)
   if(pondPosts)for(let p of pondPosts)if((x-p[0])**2+(z-p[1])**2+(y-23)**2<178**2)candidates.push(p)
   if(sheep)for(let p of meadowPaths().lights)if((x-p[0])**2+(z-p[1])**2+(y-24)**2<178**2)candidates.push(p)
   if(candidates.length===activePosts.length&&candidates.every((p,i)=>p===activePosts[i]))return
   loopLights??=tulip()
   activePosts.length=0
   for(let p of candidates){
     const [X,Z]=p,i=activePosts.length
     loopLights.setMatrixAt(i,lm.makeRotationY(X+.817*Z).setPosition(X,height(X,Z)+.173+(p[2]??-.173),Z))
     activePosts.push(p)
   }
   loopLights.count=activePosts.length
   loopLights.visible=loopLights.count>0
   loopLights.instanceMatrix.needsUpdate=true
   if(loopLights.visible)loopLights.computeBoundingSphere()
 }
 function hitsLoop(x,z){
   if(abs(x+1059)>164||abs(z+7060)>181)return false
   if(seating)for(let p of loop.chairs){
     const u=x-p.x,v=z-p.z
     if(abs(u)>1.62||abs(v)>1.62)continue
     if(abs(u*p.c-v*p.s)<p.w*.5+.06&&abs(u*p.s+v*p.c+.04)<.369)return true
   }
   for(let p of loop.posts)if((x-p[0])**2+(z-p[1])**2<.235**2)return true
   return false
 }
 // Only the footprint directly under an actual walker uses the top of
 // the schist. Placement, flight and building probes keep their original
 // margins. Resolve the exact triangles, including overlapping rock plates.
 function surfaceOfRock(mesh,x,z){
   const g=mesh.geometry,p=g.attributes.position.array,ix=g.index.array
   let top=-Infinity
   for(let j=0;j<ix.length;j+=3){
     const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3
     const X=p[a],Z=p[a+2]
     if((x<X&&x<p[b]&&x<p[c])||(x>X&&x>p[b]&&x>p[c])||
        (z<Z&&z<p[b+2]&&z<p[c+2])||(z>Z&&z>p[b+2]&&z>p[c+2]))continue
     const dx=x-X,dz=z-Z,u=p[b]-X,v=p[b+2]-Z,U=p[c]-X,V=p[c+2]-Z
     const area=u*V-v*U
     if(abs(area)<1e-9)continue
     const r=(dx*V-dz*U)/area,s=(dz*u-dx*v)/area
     if(r>=-1e-7&&s>=-1e-7&&r+s<1.0000001)
       top=max(top,p[a+1]*(1-r-s)+p[b+1]*r+p[c+1]*s)
   }
   return top
 }
 function rockFloor(x,z){
   if(x< -1480||x> -669||z< -9144||z> -5403)return -Infinity
   let y=-Infinity
   for(let i=firstRock;i<rocksites.length;i++){
     const site=rocksites[i],span=site[2]+site[3]
     if(abs(z-site[1])>span||abs(x-site[0])>span||!rocks[i]?.visible)continue
     y=max(y,surfaceOfRock(rocks[i],x,z))
   }
   return y
 }
 function blocked(x,z,feet,step=.266){
   if(lake?.blocked(x,z))return true
   if(pine&&abs(x+1168)<78&&abs(z+7237)<69){
     if(pineGroup?.visible&&pine.blocked(x,z))return true
     if(loopLights?.visible)for(const p of pine.posts)if((p[0]-x)**2+(p[1]-z)**2<.235**2)return true
   }
   if(loopVisible&&hitsLoop(x,z))return true
   if(inRail(x,z)||hitCourt(x,z))return true
   if(lilacStone?.visible&&lilacs?.visible&&
      ((x-lilacBeds.X)/.742)**2+((z-lilacBeds.Z)/.685)**2<1)return true
   if(x< -1480||x> -669||z< -9144||z> -5403)return false
   if(Number.isFinite(feet))return rockFloor(x,z)>feet+step
   for(let i=firstRock;i<rocksites.length;i++){
     const [u,v,w,h,,a]=rocksites[i]
     if(abs(z-v)>w+h+1||abs(x-u)>w+h+1)continue
     const X=x-u,Z=z-v,U=(X*cos(a)-Z*sin(a))/(w+.17),V=(X*sin(a)+Z*cos(a))/(h+.17)
     if(U*U+V*V<edgeRadius(i,Math.atan2(V,U))**2)return true
   }
   return false
 }
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.782,side:T.DoubleSide})
 material.name='Foliated schist'
 const schistNoise=k.shared?.grassScan?.noise
 material.onBeforeCompile=s=>{
   if(schistNoise)s.uniforms.pkSchist={value:schistNoise}
   s.vertexShader='varying vec3 pkXYZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pkXYZ=position;')
   s.fragmentShader=`
      varying vec3 pkXYZ;
      ${schistNoise?'uniform sampler2D pkSchist;':''}
      float mica(vec2 q){
        vec3 p=fract(vec3(q.xyx)*vec3(.1111,.1079,.1319));
        p+=dot(p,p.yzx+19.19);
        return fract((p.x+p.y)*p.z);
      }
      float feldspar(vec2 p){
        vec2 q=floor(p),u=fract(p);u=u*u*(3.-2.*u);
        return mix(mix(mica(q),mica(q+vec2(1.,0.)),u.x),mix(mica(q+vec2(0.,1.)),mica(q+1.),u.x),u.y);
      }
      vec4 striae(vec2 p){
        ${schistNoise?'return texture2D(pkSchist,p/256.,-.28);':'return vec4(feldspar(p));'}
      }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 rock=pkXYZ;
     vec2 p=rock.xz+rock.y*vec2(.437,.745);
     vec2 q=vec2(dot(rock,vec3(.29,.73,.149)),dot(rock,vec3(-.17,.197,.74)));
     float m=feldspar(p*.58),n=feldspar(p*2.78),v=feldspar(p*9.73);
     float pixel=length(fwidth(p));
     // Scrapes parallel to the grain and finer garnet and mica chips.
     // The shared aggregate's mip levels keep both quiet in motion.
     vec2 scrape=vec2(.957*p.x+.289*p.y,.957*p.y-.289*p.x);
     vec4 cleave=striae(scrape*vec2(39.81,9.33)+vec2(2.19*n+v*.421,.88*m));
     vec4 flake=striae(p*104.381+cleave.ba*.771);
     float fleck=flake.a-.5;
     float wave=q.x+.29*m+.129*n+.038*v+.004*fleck;
     float stripes=feldspar(vec2(q.y*3.89,wave*47.));
     stripes=mix(stripes,.5,smoothstep(.012,.052,pixel));
     float band=feldspar(vec2(q.y*1.87,wave*6.));
     float wet=feldspar((q.yx+.41*m)*12.37);
     float width=max(.002,min(.047,fwidth(wave)));
     float split=abs(fract(wave*1.184+.299*m+.019*(cleave.r-.5))-.5);
     float fissure=(1.-smoothstep(.001,.007+width,split))*smoothstep(.274,.531,n)*(.018/(.015+width));
     float quartz=(1.-smoothstep(.004,.019+width,abs(fract(.719*q.y-.329*wave+.229*n)-.5)))
        *smoothstep(.33,.536,v)*(.031/(.028+width));
     float moss=smoothstep(.589,.846,.41*m+.311*n+.16*v+.107*wet+.159*cleave.g+.218*fleck);
     float patina=smoothstep(.631,.879,.451*wet+.199*n+.202*v+.142*cleave.a+.131*fleck);
     float abrasion=smoothstep(.692,.881,.38*cleave.r+.62*flake.g);
     float crystal=smoothstep(.693,.913,.771*flake.r+.229*cleave.b);
     float layers=.142+.517*band+.423*stripes+.298*v+.29*wet;
     diffuseColor.rgb*=max(.209,layers+.419*(cleave.b-.5)+.652*fleck-.451*abrasion);
     diffuseColor.rgb*=1.-.82*fissure;
     diffuseColor.rgb+=vec3(.168,.158,.127)*(.67*quartz+crystal);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.039,.055,.018)*(.36+.71*v+.59*cleave.b),moss*.867);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.162,.152,.1)*(.66+.61*flake.b),patina*.729);
   `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor+=.144*moss-.181*quartz-.151*wet-.197*crystal;
   `).replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     vec3 ridge=vec3((wet-.5)*.198+.093*fleck,(stripes-.5)*.268,(v-.5)*.148-.113*fleck);
     ridge+=(cleave.gab-.5)*.226+(flake.rgb-.5)*.376;
     normal=normalize(normal+mat3(viewMatrix)*ridge);
   `)
 }
 material.customProgramCacheKey=()=> schistNoise?'schist-3':'schist-3-basic'
 function ledge(site,i){
   const [x,z,w,d,h,a]=site,p=[],ix=[],colors=[],r=rnd(251+i*90)
   const ring=rim(i,r),n=ring.length
   const base=height(x,z),u=.107+.042*r(),turn=r()*1.831-.915
   const C=cos(a),S=sin(a),tilt=cos(turn),roll=sin(turn),phase=TAU*r()
   // A long, scraped leading slope, fractured back and two oblique
   // ledges. The cuts cross the radial sampling lines instead of
   // following them, even on the steepest faces.
   const rings=[.973,1,.971,.938,.895,.838,.802,.744,.65,.535,.414,.334,.229,.119]
   function vertex(s,t,j,edge){
     const U=s*edge*cos(t),V=s*edge*sin(t)
     const A=x+w*U*C+d*V*S,B=z-w*U*S+d*V*C
     const along=U*tilt-V*roll,across=U*roll+V*tilt
     const fault=along+.418*across+.064*sin(9.*across+phase)
     const seam=across-.19*along+.061*sin(along*11.7-phase)
     const first=clamp((fault+.392)*22.2),last=clamp((.386-seam)*28)
     const summit=.593+.289*first+.262*last-.147*abs(across+.017)-.039*abs(along+.1)
     const plane=summit-.117+.123*along+.094*across+.021*sin(fault*14.7+phase)
     const slope=1.28+.915*clamp(.49+seam)+6.15*clamp(.66+1.176*along)
     const rough=s*(.038*sin(5*t+.496*j+phase)+.041*(r()-.5))
     const extent=.067+(plane-.076)*(1.-s**slope)+rough
     const local=j<3?height(A,B):base
     const y=j===0?local-.38:j===1?local+.044:base+extent*h
     p.push(A,j>1?max(y,local+.037):y,B)
     const joint=1.-.381*max(1.-abs(2*first-1),1.-abs(2*last-1))
     const shade=j===0?.21:j===1?.34:.539+.524*clamp(extent)
     const tone=u*(.843+.296*r())*joint*shade
     const lichen=j<5?.53*r():0
     colors.push(tone*(1.042-.622*lichen),tone*(1.021-.341*lichen),tone*(.981-.651*lichen))
   }
   for(let j=0;j<rings.length;j++){
     for(let l=0;l<n;l++){
       vertex(rings[j],l*TAU/n,j,ring[l])
       const b=j*n+l,c=j*n+(l+1)%n
       if(j)ix.push(b-n,b,c-n,c-n,b,c)
     }
   }
   const top=p.length/3
   vertex(0,0,rings.length,1)
   for(let i=0;i<n;i++)ix.push(top-n+i,top,top-n+(i+1)%n)
   // Discrete, overlapping plates break the profile on the shoulders.
   // Inset every corner from the collision outline, including the outer
   // beveled lip. Join each toe below the sampled ground.
   const pieces=eco?4:7
   for(let j=0;j<pieces;j++){
     const angle=phase+TAU*(j+.141*r())/pieces
     const D=cos(angle),E=sin(angle),slope=.293+.171*r()
     const spread=.249+.216*r(),shift=.578+.149*r()
     const across=E*tilt+D*roll,along=D*tilt-E*roll
     const crown=.483+.331*clamp(.621+along)+.163*r()-.094*abs(across)
     const lateral=.251*(r()-.5),tone=u*(.768+.322*r())
     const count=8,foot=p.length/3
     const arch=[[.831,-.144],[1,.38],[.873,.743],[.758,.926]]
     for(let m=0;m<arch.length;m++){
       const [rho,lift]=arch[m]
       for(let l=0;l<count;l++){
         const t=(l+.481)*TAU/count,U=cos(t),V=sin(t)
         const box=rho*(.934+.069*r())/max(abs(U),abs(V))
         const side=box*spread*V,bend=box*.329*U-.087*lift
         const dx=(shift+bend)*D-side*E,dz=(shift+bend)*E+side*D
         const reach=min(1,.991*edgeRadius(i,Math.atan2(dz,dx))/hypot(dx,dz))
         const A=x+reach*(w*dx*C+d*dz*S),B=z+reach*(d*dz*C-w*dx*S)
         const level=height(A,B),Y=base+h*(crown*lift-bend*slope+side*lateral+.023*(r()-.5))
         p.push(A,m?max(level+.034,Y):level-.27,B)
         const pigment=tone*(.851+.211*r())*(m===0?.21:m===1?.451:m===2?.837:1.)
         colors.push(1.063*pigment,pigment,.893*pigment)
         const b=foot+m*count+l,c=foot+m*count+(l+1)%count
         if(m)ix.push(b-count,b,c-count,c-count,b,c)
       }
     }
     const last=p.length/3-count
     for(let j=1;j<count-1;j++)ix.push(last,last+j+1,last+j)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
   const o=new T.Mesh(g,material);o.matrixAutoUpdate=false;o.name='Schist · '+i
   o.castShadow=!eco;o.receiveShadow=true;group.add(o);return o
 }
 // Low, exposed schist on the southwest side of Sheep Meadow.
 // Half-metre samples are centimetres of relief above the surrounding
 // sward, estimated from the 2017 NOAA returns. Negative margins turn
 // below turf. The coarse city terrain supplies the absolute datum.
 const ledgeCm=new Int8Array([
   -6,-6,-6,-6,-6,-6,-6,-6,-6,-6,-6,
   -6,-6,-6,-6,-6,-6,-6,-6,-6,-6,-6,
   -6,-6,-6,-6,-6, 6, 7, 5, 5,-6,-6,
   -6,-6,-6,-6,-6, 7, 9, 9, 9,-6,-6,
   -6,-6,13,12, 8,11,16,16,14,-6,-6,
   -6,-6,14,23,25,18,25,11, 6,-6,-6,
   -6,11,20,25,30,30,31,19,-6,-6,-6,
   -6, 8,18,26,30,35,30, 8,-6,-6,-6,
   -6,-6,-6,26,29,32,35,-6,-6,-6,-6,
   -6,-6,13,23,31,33,32,-6,-6,-6,-6,
   -6, 4,13,24,29,33,31,32,-6,-6,-6,
   -6, 4,11,18,24,32,32,31,28,-6,-6,
   -6,-6, 9,19,24,30,30,31,25,10,-6,
   -6,-6, 6,13,21,26,25,27,21, 9,-6,
   -6,-6, 8,14,18,22,23,22,19,-6,-6,
   -6,-6, 8,10,16,21,23,21, 9, 4,-6,
   -6,-6, 4,12,15,23,22,18,11, 4,-6,
   -6,-6,11,15,21,26,27,23,18, 8,-6,
   -6,-6, 8,15,23,24,23,27,20, 6,-6,
   -6, 6,10,16,25,27,27,29,26, 6,-6,
   -6, 4,15,20,24,28,31,31,28,-6,-6,
   -6,-6,13,18,26,32,33,32,27, 6,-6,
   -6, 8,13,22,26,29,31,32,29,11,-6,
   -6,-6,10,21,27,27,31,30,28,17,-6,
   -6, 4, 7,19,25,29,28,28,28,-6,-6,
   -6,-6, 5,16,22,26,26,26,24,-6,-6,
   -6,-6,-6,11,18,24,25,23,20,-6,-6,
   -6,-6,-6, 8,14,18,20,22,20,-6,-6,
   -6,-6,-6,-6, 8,11,13,17,11,-6,-6,
   -6,-6,-6,-6,-6, 4, 9,11, 9,-6,-6,
   -6,-6,-6,-6,-6,-6,-6,-6,-6,-6,-6
 ])
 const ribC=cos(.064),ribS=sin(.064),ribX=-1135.57,ribZ=-5740
 // The two partial rings on the north bank are deliberately low.
 // Extents follow the winter city orthos. The tops and split planes
 // interpolate the very shallow returns above their local turf.
 const turtleSites=[
   [-1051.33,-6896.33,.75,.58,.157,-.884],
   [-1049.67,-6896.75,.68,.48,.166,.698],
   [-1048.08,-6896.42,.62,.42,.109,-.136],
   [-1046.17,-6896.08,.889,.587,.194,1.164],
   [-1044.67,-6896.17,.668,.619,.207,.161],
   [-1044.58,-6894.58,.602,.412,.121,-.462],
   [-1045.17,-6892.83,.831,.751,.208,.598],
   [-1044.67,-6891,.633,.507,.167,.244],
   [-1046.5,-6889.25,.792,.607,.23,-.217],
   [-1047.92,-6890.42,.781,.518,.207,1.348],
   [-1049.58,-6890.42,.676,.413,.172,.036],
   [-1023.17,-6886.17,.728,.46,.136,1.137],
   [-1025.42,-6884,.737,.418,.178,.606],
   [-1022.08,-6883.92,.628,.409,.123,-.931],
   [-1018.83,-6885.17,.829,.663,.23,.762],
   [-1018.25,-6887.33,.73,.542,.155,.279],
   [-1017.42,-6889.5,.723,.612,.121,.864],
   [-1015.75,-6889.5,.587,.419,.141,.273],
   [-1014.33,-6889.25,.883,.39,.162,.054],
   [-1012.08,-6887,.641,.493,.196,-.375],
   [-1011.42,-6885.83,.609,.414,.178,.425],
   [-1012.42,-6884.58,.657,.478,.207,.819],
   [-1013.33,-6883,.716,.452,.236,-.984],
   [-1014.33,-6881.25,.823,.526,.184,1.134],
   [-1016.17,-6881.92,.917,.503,.196,-.466],
   [-1017.5,-6883.75,.828,.592,.187,-.34]
 ]
 let shelf,shelfJob
 function* bankStones(){
   const p=new Float32Array(63*3*turtleSites.length),color=new Float32Array(p.length),index=[]
   const r=rnd(68893)
   for(let t=0;t<turtleSites.length;t++){
     const [x,z,w,d,h,yaw]=turtleSites[t],c=cos(yaw),s=sin(yaw)
     const tilt=r()*.419-.21,cross=r()*.263-.132,grain=r()-.5,mica=.118+.147*r()
     const phase=r()*TAU,cut=r()*.481-.247,flaw=r()>.44?.18:.036
     const skew=.173*sin(phase),back=.138*cos(phase),notch=.311+.276*sin(phase*3)
     for(let j=0;j<=6;j++)for(let i=0;i<=8;i++){
       const a=(i-4)*.25,b=(j-3)/3,u=a*w,v=b*d
       const X=x+u*c+v*s,Z=z-u*s+v*c
       const edge=max(abs(a+skew*b),abs(b-back*a),abs(a-b)-.661,abs(a+b)-.457-notch)
       const rough=.069*sin(6.4*a+phase-3.89*b)+.087*(r()-.5)
       const rim=!i||!j||i===8||j===6?0:clamp((.947-edge+rough)*4.836)
       const seam=clamp(1.-6.38*abs(a-cut+b*grain+.052*sin(6*b+phase)))
       const step=clamp((b-.537*a+skew)*12.)
       const crown=.958+a*tilt-b*cross+.037*cos(6*a+3*b+phase)+.092*(r()-.5)-flaw*seam-.192*step
       const n=t*63+9*j+i
       p[n*3]=X;p[n*3+1]=height(X,Z)+h*crown*rim-.034*(1.-rim);p[n*3+2]=Z
       const light=mica*(.159+.841*rim)*(.825+.311*r())*(1.-flaw*2.46*seam)
       color[n*3]=light*(.714+.368*rim)
       color[n*3+1]=light*(1.113-.113*rim)
       color[n*3+2]=light*(.532+.344*rim)
       if(i&&j)index.push(n-10,n-1,n-9,n-9,n-1,n)
     }
     if(t%4===3)yield
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(color,3))
   g.setIndex(index);g.computeVertexNormals()
   yield
   g.computeBoundingSphere()
   shelf=new T.Mesh(g,material)
   shelf.name='Turtle Pond · bank stones'
   shelf.matrixAutoUpdate=false;shelf.castShadow=!eco;shelf.receiveShadow=true
   group.add(shelf)
 }
 function bankWork(x,y,z,before){
   const near=y<174&&(x+1032)**2+(z+6889)**2<158**2
   if(shelf){shelf.visible=near;return}
   if(!near)return
   while(performance.now()-before<1.087){
     shelfJob??=bankStones()
     if(shelfJob.next().done){shelfJob=null;return}
   }
 }
 function shelfLift(x,z){
   const p=shelf.geometry.attributes.position.array
   let rise=0
   for(let t=0;t<turtleSites.length;t++){
     const site=turtleSites[t],dx=x-site[0],dz=z-site[1]
     if(abs(dx)>1.161||abs(dz)>1.161)continue
     const c=cos(site[5]),s=sin(site[5])
     const U=4+(dx*c-dz*s)*4/site[2],V=3+(dz*c+dx*s)*3/site[3]
     if(U<0||V<0||U>=8||V>=6)continue
     const i=floor(U),j=floor(V),a=U-i,b=V-j,n=(t*63+i+9*j)*3+1
     const y=a+b<=1?p[n]*(1-a-b)+p[n+3]*a+p[n+27]*b:
       p[n+30]*(a+b-1)+p[n+3]*(1-b)+p[n+27]*(1-a)
     rise=max(rise,y-height(x,z))
   }
   return rise
 }
 let sheepRock
 function exposeRock(){
   const p=new Float32Array(21*61*3),colors=new Float32Array(p.length),index=[]
   const r=rnd(73517)
   for(let j=0;j<=60;j++)for(let i=0;i<=20;i++){
     const u=i*.25-2,v=j*.25-7.5
     const x=ribX+ribC*u+ribS*v,z=ribZ+ribC*v-ribS*u
     const at=(i>>1)+(j>>1)*11,a=i%2,b=j%2
     const base=(ledgeCm[at]+ledgeCm[at+a]+ledgeCm[at+11*b]+ledgeCm[at+a+11*b])*.0025
     const seam=abs(v+3.671+.931*u-.165*sin(4.6*u))
     const split=clamp(1.-4.25*seam)*clamp(3.+v*.35)
     const h=base+.024*(r()-.5)-.039*split+.014*sin(6.42*u-v*.24)
     const n=21*j+i
     p[3*n]=x;p[3*n+1]=height(x,z)+h;p[3*n+2]=z
     const high=clamp(.091+h*4.83),value=(.091+.071*r())*(.241+.773*high)*(1-.624*split)
     colors[3*n]=value*(.792+.269*high);colors[3*n+1]=value*(1.327-.363*high);colors[3*n+2]=value*(.579+.331*high)
     if(i&&j)index.push(n-22,n-1,n-21,n-21,n-1,n)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(colors,3))
   g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
   sheepRock=new T.Mesh(g,material)
   sheepRock.name='Sheep Meadow · exposed schist'
   sheepRock.matrixAutoUpdate=false;sheepRock.castShadow=!eco;sheepRock.receiveShadow=true
   group.add(sheepRock)
 }
 // Share the actual triangle diagonal and all sampled heights with
 // foot placement. This ledge can be crossed from either direction.
 function lift(x,z,ground=-.173){
   if(abs(x+1201)<28&&abs(z+7218)<22&&ground===-.173&&pineGroup?.visible)return pine.lift(x,z)
   if(abs(x+1032)<23&&abs(z+6889)<11&&ground===-.173&&shelf?.visible)return shelfLift(x,z)
   const court=courtLevel(x,z)
   if(court!==null)return court-ground
   if(abs(x-ribX)>3.51||abs(z-ribZ)>7.72)return 0
   const dx=x-ribX,dz=z-ribZ,U=(dx*ribC-dz*ribS+2)*4,V=(dz*ribC+dx*ribS+7.5)*4
   if(U<0||U>=20||V<0||V>=60)return 0
   if(!sheepRock)exposeRock()
   const p=sheepRock.geometry.attributes.position.array,i=floor(U),j=floor(V)
   const a=U-i,b=V-j,n=(i+21*j)*3+1
   const y=a+b<=1?p[n]*(1-a-b)+p[n+3]*a+p[n+63]*b:
     p[n+66]*(a+b-1)+p[n+3]*(1-b)+p[n+63]*(1-a)
   return max(0,y-height(x,z))
 }
 const rocks=[]
 let survey
 // Completed patches point back to the source city cell through their
 // terrain mask. Empty the whole chain once on takeoff, including lanes
 // where there was no turf and the plant atlas was never started.
 function leaveGround(){
   survey=null
   patches.clear();meadowBins.clear();tiles.clear()
   sprayOrder.length=sprayChoice.length=herbSites.length=0
   if(revision){field.fill(0);context.needsUpdate=true}
   lastX=lastZ=1e9;lastCheck=-1;refreshing=false;using=false
   if(grass)grass.mesh.visible=shrubs.mesh.visible=false
   if(herbs)herbs.mesh.visible=false
   stats.cells=stats.grass=stats.shrubs=stats.herbs=0
 }
 function update(t){
   time.value=Number.isFinite(t)?t:k.time?.value||0
   reach.value+=(target-reach.value)*.085
   grassReach.value+=(grassTarget-grassReach.value)*.184
   const live=k.world?.live
   if(!live)return
   lake?.update()
   const {x,y,z}=k.eye
   const before=performance.now()
   if(practiceBall?.visible&&practiceTick!==(k.time?.value??t)){
     practiceBall.visible=false;ballShade.value.w=0
   }
   furnish(x,y,z)
   courtWork(x,y,z,before)
   approachWork(x,y,z,before)
   lilacWork(x,y,z,before)
   wildflowers(x,y,z,before)
   if(pine)pineWork(x,y,z,before)
   bankWork(x,y,z,before)
   if(!sheepRock&&abs(x-ribX)<141&&abs(z-ribZ)<152&&y<197&&
       (abs(x-ribX)<13&&abs(z-ribZ)<16||performance.now()-before<1.136))exposeRock()
   meadowShade(live,x,z,before+1.433)
   if(sheepRock)sheepRock.visible=(x-ribX)**2+(z-ribZ)**2<186**2&&y<197
   stats.stone=0
   let nearest=-1,distance=Infinity
   for(let i=firstRock;i<rocksites.length;i++){
     const a=rocksites[i],d=(x-a[0])**2+(z-a[1])**2,near=d<344**2&&y<219
     if(near&&!rocks[i]&&d<distance){distance=d;nearest=i}
     if(near&&rocks[i])stats.stone++
     if(rocks[i])rocks[i].visible=near
   }
   // A jump across the Reservoir can expose five new outcrops at once.
   // Build the one below the eye first and let distant shoulders follow.
   if(nearest!==-1){rocks[nearest]=ledge(rocksites[nearest],nearest);stats.stone++}
   const altitude=y-height(x,z),active=altitude<108
   level.value=clamp((108-altitude)/42)
   if(!active){
     if(using||tiles.size||survey||patches.size)leaveGround()
     return
   }
   let closest
   if(revision&&lastX<1e8&&hypot(lastX-x,lastZ-z)>151)leaveGround()
   for(let [key,v] of tiles)if(v.source.dead||v.source.dist>149)tiles.delete(key)
   for(let c of live.values()){
     if(!c.group||!c.data?.g||c.dead||c.dist>115||tiles.has(id(c.x,c.z)))continue
     if(!c.data.g.some(row=>row[0]===3)){tiles.set(id(c.x,c.z),{source:c});continue}
     if(!closest||c.dist<closest.dist)closest=c
   }
   if(closest||using||revision||bank||k.shared?.cutLawns?.size){
     if(!atlas&&!nursery?.pending){
       brush||=botanical()
       while(performance.now()-before<1.82){
         const next=brush.next()
         if(next.done){acceptAtlas(next.value);break}
       }
     }
   }
   if(survey&&(survey.source.dead||survey.source.dist>125))survey=null
   if(!survey&&closest)survey={source:closest,work:region(closest)}
   while(survey&&performance.now()-before<1.78){
     const {done,value:a}=survey.work.next()
     if(!done)continue
     survey=null
     tiles.set(id(a.x,a.z),a);revision++
     for(let [key,b] of patches)if(abs(b.X+8-a.x-80)<90&&abs(b.Z+8-a.z-80)<90)patches.delete(key)
   }
   stats.cells=tiles.size
   if(atlas&&performance.now()-before<2.19){refresh(x,z,y,!using,before+2.39);using=true}
   if(grass){
     grass.mesh.visible=stats.grass>0&&altitude<24
     shrubs.mesh.visible=stats.shrubs>0&&altitude<102
     if(herbs)herbs.mesh.visible=stats.herbs>0&&altitude<11
   }
   stats.worst=max(stats.worst,Math.round(performance.now()-before))
 }
 function dispose(){
   nursery?.close()
   pineStage?.cancel()
   shelfJob?.return();shelfJob=shelf=null
   pineGroup?.getObjectByName('Pinetum · earth')?.material.dispose()
   lilacJob?.cancel();tablet?.map?.dispose();tablet?.dispose()
   for(const site of flowerSites){site.job?.cancel();site.job=site.group=site.bed=null}
   lake?.dispose()
   seating?.release(group,'a')
   if(pondLane)seating?.release(pondLane,'a')
   if(loopLights){loopLights.dispose();loopLights.material.dispose()}
   if(courtGroup)seating?.release(courtGroup,'a')
   for(const g of [railGroup,courtGroup])if(g)for(let m of g.children){
     if(m.isInstancedMesh)m.dispose()
     if(m.material.map!==parkWire)m.material.map?.dispose()
     m.material.dispose()
   }
   parkWire?.dispose()
   railGroup=railJob=courtGroup=courtJob=null
   survey=null
   sprayOrder.length=sprayChoice.length=0
   road.userData.curbs=curbs;road.onBeforeCompile=install;road.customProgramCacheKey=originalKey;road.needsUpdate=true
   group.removeFromParent();group.traverse(o=>o.geometry?.dispose())
   if(bank&&!atlas)bank.map.dispose()
   bank?.dispose()
   group.clear();atlas?.dispose();foliage?.dispose();leafDepth?.dispose();mown?.dispose();material.dispose()
   herbs?.mat.dispose();herbSites.length=0
   grove.dispose();context.dispose();tiles.clear();patches.clear();courtBins.clear();meadowBins.clear()
 }
 return {update,dispose,blocked,lift,rockFloor,ownsVolleyball,spectatorSeats,pineSeats,practice,stats,schist:material,bankPlants}
}

// The Mall atlas has two stripes. Belvedere uses a full image and a
// shorter fly. Keep each ripple in its original coordinates, selected
// once per draw without compiling a second Lambert program.
window.CityParkland.flagWind=function(k,m,vista){
 m.customProgramCacheKey=()=>'ParkFlagWind1'
 m.onBeforeCompile=s=>{
   s.uniforms.parkFlagTime=k.time||{value:0}
   s.uniforms.parkFlagWind=k.wind||{value:1}
   s.uniforms.parkFlagVista={value:vista}
   s.vertexShader='uniform float parkFlagTime,parkFlagWind; uniform bool parkFlagVista;\n'+
     s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       if(parkFlagVista){
         float gust=2.26*parkFlagTime-7.9*uv.x+.55*uv.y;
         float weight=uv.x*min(1.66,parkFlagWind);
         float bend=weight*(.173*sin(gust)+.093*sin(1.73*gust+.9*uv.y));
         transformed+=vec3(.843*bend,.063*weight*cos(1.17*gust),-.538*bend);
       }else{
         float f=uv.x,v=fract(2.*uv.y);
         float a=10.*f+1.17*v-parkFlagTime*2.47+.73*sin(parkFlagTime*1.71);
         float q=16.*f-1.96*v-parkFlagTime*4.21;
         float h=f*(.241*sin(a)+.083*sin(q));
         transformed+=vec3(.258*h,-.094*f*cos(a),.965*h);
       }
     `)
 }
}

;
// city/pavement.js
;// Borough ground. Geometry uses world x,z metres as UVs. See research/paving-shader.md.
;(()=>{
 // The two dividers of the Queens–Midtown approach are below Second
 // Avenue. Planimetrics carry them across both street and pavements.
 // Trim only their above-grade projection under the dual-span bridge.
 const tunnelDeck=new WeakMap()
 function trimDivider(c,[type,p,I,S],planes){
   const P=p.slice(),idx=[],sides=[]
   for(const distance of planes){
     const signed=i=>distance(c.x+p[2*i]*.01,c.z+p[2*i+1]*.01)
     function split(a,b,u,v){
       const t=u/(u-v)
       return P.push(p[2*a]+t*(p[2*b]-p[2*a]),p[2*a+1]+t*(p[2*b+1]-p[2*a+1]))/2-1
     }
     for(let j=0;j<I.length;j+=3){
       let a=I[j+2],u=signed(a)
       const kept=[],wall=[]
       for(let k=j;k<j+3;k++){
         const b=I[k],v=signed(b)
         if(u*v<0){const i=split(a,b,u,v);kept.push(i);wall.push(i)}
         if(v>=0)kept.push(b)
         u=v;a=b
       }
       for(let i=2;i<kept.length;i++)idx.push(kept[0],kept[i-1],kept[i])
       if(wall.length===2)sides.push(...wall)
     }
     for(let i=0;i<S.length;i+=2){
       const a=S[i],b=S[i+1],u=signed(a),v=signed(b)
       if(u>=0&&v>=0)sides.push(a,b)
       else if(u*v<0){
         const k=split(a,b,u,v)
         if(u>=0)sides.push(a,k);else sides.push(k,b)
       }
     }
   }
   return [type,P,idx,sides]
 }
 function trimDeck(c,...planes){
   const g=c.data?.g
   if(!g)return
   let out=tunnelDeck.get(g)
   if(!out){
     out=g.map(s=>s[0]===11?trimDivider(c,s,planes):s)
     tunnelDeck.set(g,out);tunnelDeck.set(out,out)
   }
   if(out!==g){c.data={...c.data,g:out};c.groundAt=null}
 }
 function secondAvenue(c){
   if(c.z!==-3520||c.x!==320&&c.x!==480)return
   if(!c.data?.g)return
   const west=c.x===320,X=west?460.067:490.123,slope=west?.0663:.06875
   trimDeck(c,(x,z)=>{
     if(z< -3457||z> -3438)return 1
     return (west?-1:1)*(x-X-(z+3450)*slope)
   })
 }
 // The expressway divider near W 178th lies below the avenue decks.
 // Keep it on both sides, exposing the original roadway and pavements
 // across each span. Offsets are measured to either edge of that deck
 // from the two CSCL vertices which bracket the buried median.
 const spans=[
   [-3040,-14720,-2993.6,-14698.5,-2992.3,-14712.5,-15.1,15.45], // Broadway
   [-3200,-14720,-3130.8,-14647.3,-3134.9,-14661.3,-9.35,11.15], // Fort Washington
   [-2560,-14880,-2486.7,-14734.3,-2486.9,-14744.1,-14.5,13.8] // Amsterdam
 ]
 function overpasses(c){
   if(c.z!==-14720&&c.z!==-14880)return
   for(const [cx,cz,x,z,X,Z,l,r] of spans){
     if(c.x!==cx||c.z!==cz)continue
     const d=Math.hypot(X-x,Z-z),dx=(X-x)/d,dz=(Z-z)/d
     const v=(a,b)=>(b-z)*dx-(a-x)*dz
     trimDeck(c,(a,b)=>l-v(a,b),(a,b)=>v(a,b)-r)
   }
 }
 window.CityOverpasses={surface:overpasses}
 window.CityQMT={surface:secondAvenue}
 // Begin the optional survey request before the first ground batch.
 // Keep only byte offsets for distant tiles. No request in offline tools.
 let inlets
 if(typeof document!=='undefined'&&typeof fetch==='function'){
   fetch('data/inlets.bin').then(r=>r.ok?r.arrayBuffer():null).then(buffer=>{
     if(buffer)inlets=basins(buffer)
   }).catch(()=>{})
 }
 function basins(buffer){
   const b=new DataView(buffer),starts=new Map()
   if(b.byteLength<4||b.getUint32(0)!==0x43423031)throw Error('Invalid CB01')
   let j=4
   while(j<b.byteLength){
     starts.set(b.getUint16(j,true),j+2)
     j+=4+6*b.getUint16(j+2,true)
   }
   if(j!==b.byteLength)throw Error('Truncated CB01')
   return function add(c,drains,ramps){
     let pos=starts.get((c.z/160+128)*64+c.x/160+32)
     if(!pos)return
     const count=b.getUint16(pos,true)
     pos+=2
     for(let i=0;i<count;i++,pos+=6){
       const x=c.x+b.getUint16(pos,true)*.01,z=c.z+b.getUint16(pos+2,true)*.01
       const angle=b.getUint16(pos+4,true)*Math.PI/32768,a=Math.cos(angle),t=Math.sin(angle)
       if(ramps.some(r=>Math.abs(x-r.x)<2.05&&Math.abs(z-r.z)<2.05&&
           Math.abs((x-r.x)*r.a+(z-r.z)*r.b)<1.63&&Math.abs((x-r.x)*r.i+(z-r.z)*r.j)<1.18))continue
       drains.push({x,z,a,b:t,i:-t,j:a})
     }
   }
 }
 // OTI surveyed street gratings. SG01 duplicates a frame in each
 // touched cell so it can be cut before neighbouring terrain arrives.
 let sidewalkGrates
 if(typeof document!=='undefined'&&typeof fetch==='function'&&typeof DecompressionStream==='function'){
   fetch('data/sidewalk-grates.bin').then(r=>r.ok&&r.body?
     new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer():null
   ).then(buf=>{if(buf)sidewalkGrates=decodeGrates(buf)}).catch(()=>{})
 }
 function decodeGrates(buffer){
   const data=new DataView(buffer),starts=new Map()
   if(data.byteLength<4||data.getUint32(0)!==0x53473031)throw Error('Invalid SG01')
   let j=4
   while(j<data.byteLength){
     starts.set(data.getUint16(j,true),j+2)
     j+=4+10*data.getUint16(j+2,true)
   }
   if(j!==data.byteLength)throw Error('Truncated SG01')
   return c=>{
     let pos=starts.get((c.z/160+128)*64+c.x/160+32)
     if(!pos)return []
     const n=data.getUint16(pos,true),out=[]
     pos+=2
     for(let i=0;i<n;i++,pos+=10){
       const x=c.x+data.getInt16(pos,true)*.01,z=c.z+data.getInt16(pos+2,true)*.01
       const angle=data.getUint16(pos+4,true)*Math.PI/65536
       const a=Math.cos(angle),b=Math.sin(angle)
       const u=data.getUint16(pos+6,true)*.01,v=data.getUint16(pos+8,true)*.01
       if(u<=0||v<=0)continue
       const rx=Math.abs(a)*u+Math.abs(b)*v,rz=Math.abs(b)*u+Math.abs(a)*v
       out.push({x,z,a,b,i:-b,j:a,u,v,x0:x-rx,x1:x+rx,z0:z-rz,z1:z+rz})
     }
     return out
   }
 }
 // OTI mid-block curb cuts. Keep active ramps on the terrain batch
 // and retain only offsets into the centimetre survey for unloaded cells.
 let driveways
 if(typeof document!=='undefined'&&typeof fetch==='function'&&typeof DecompressionStream==='function'){
   fetch('data/driveways.bin').then(r=>r.ok&&r.body?
     new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer():null
   ).then(buf=>{if(buf)driveways=decodeDriveways(buf)}).catch(()=>{})
 }
 function decodeDriveways(buffer){
   const data=new DataView(buffer),starts=new Map()
   if(data.byteLength<4||data.getUint32(0)!==0x44523031)throw Error('Invalid DR01')
   let j=4
   while(j<data.byteLength){
     starts.set(data.getUint16(j,true),j+2)
     j+=4+8*data.getUint16(j+2,true)
   }
   if(j!==data.byteLength)throw Error('Truncated DR01')
   return (c,ramps)=>{
     let pos=starts.get((c.z/160+128)*64+c.x/160+32)
     if(!pos)return
     const n=data.getUint16(pos,true)
     pos+=2
     for(let i=0;i<n;i++,pos+=8){
       const x=c.x+data.getUint16(pos,true)*.01,z=c.z+data.getUint16(pos+2,true)*.01
       const angle=data.getUint16(pos+4,true)*Math.PI/32768
       const a=Math.cos(angle),b=Math.sin(angle),width=data.getUint16(pos+6,true)*.01
       if(width<1.95||width>6.)continue
       // Three former shoulder cuts on the park drives are now the
       // accessible landings of the repainted crosswalks.
       if(ramps.some(r=>r.park&&Math.hypot(r.x-x,r.z-z)<width+r.width-.25))continue
       // Plain suppresses pedestrian warning studs. Only DR01 openings
       // get the scored driveway finish, independent of the broad cycle
       // returns and tactile landings that also carry a fitted width.
       ramps.push({x,z,a,b,i:-b,j:a,width,plain:true,apron:true,reach:Math.hypot(width,1.83)+.05})
     }
   }
 }
 // RP01 includes the same frame on both sides of a streaming seam.
 // Shipped as a small independent table so a tile need not wait for all
 // eight neighbours before baking its sidewalk. Keep the older fitter
 // for offline projects and incomplete loads.
 let returns
 if(typeof document!=='undefined'&&typeof fetch==='function'){
   fetch('data/returns.bin').then(r=>r.ok?r.arrayBuffer():null).then(b=>{
     if(b)returns=decodeReturns(b)
   }).catch(()=>{})
 }
 function decodeReturns(buffer){
   const data=new DataView(buffer),starts=new Map()
   if(data.byteLength<4||data.getUint32(0)!==0x52503031)throw Error('Invalid RP01')
   let j=4
   while(j<data.byteLength){
     starts.set(data.getUint16(j,true),j+2)
     j+=4+data.getUint16(j+2,true)*7
   }
   if(j!==data.byteLength)throw Error('Truncated RP01')
   const scale=[.855,1.033,1.239]
   return (c,paint)=>{
     const out=[]
     let pos=starts.get((c.z/160+128)*64+c.x/160+32)
     if(!pos)return out
     const n=data.getUint16(pos,true)
     pos+=2
     for(let i=0;i<n;i++,pos+=7){
       const x=c.x+data.getInt16(pos,true)*.01,z=c.z+data.getInt16(pos+2,true)*.01
       const angle=data.getUint16(pos+4,true)*Math.PI/32768
       const flags=data.getUint8(pos+6),style=flags&3
       const a=Math.cos(angle),b=Math.sin(angle),s=scale[style]
       // Match the two specified contrast combinations. Determine a
       // consistent finish for each pour at the street rather than
       // evaluating the tint independently on each truncated dome.
       const palette=paint(x-b*.86,z+a*.86)
       out.push({x,z,a:a/s,b:b/s,i:-b,j:a,square:s*s,shared:!!(flags&4),style,palette})
     }
     return out
   }
 }
 // Block-scale asphalt condition and recency of completed resurfacing.
 // One byte plus a commercial bit per 10 m node. Adjacent tiles share endpoint values.
 // No dependency on a network request to an external service at runtime.
 let wearing
 if(typeof document!=='undefined'&&typeof fetch==='function'&&typeof DecompressionStream==='function'){
   fetch('data/wearing.bin').then(r=>r.ok&&r.body?
     new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer():null
   ).then(buf=>{
     if(!buf)return
     const b=new DataView(buf)
     if(b.byteLength<4||b.getUint32(0)!==0x57523032||(b.byteLength-4)%328)return
     const layers=new Map()
     for(let i=4;i<b.byteLength;i+=328)layers.set(b.getUint16(i,true),new Uint8Array(buf,i+2,326))
     wearing=layers
   }).catch(()=>{})
 }
 function wearCell(i,j){return wearing?.get((j+128)*64+i+32)}
 function zoned(cell,n){return (cell[289+(n>>3)]>>(n&7))&1}
 function commercialAt(x,z){
   const i=Math.floor(x/160),j=Math.floor(z/160),cell=wearCell(i,j)
   if(!cell)return 0
   const u=(x-i*160)*.1,v=(z-j*160)*.1,a=Math.floor(u),b=Math.floor(v)
   const n=a+17*b,r=u-a,t=v-b
   return (1-t)*((1-r)*zoned(cell,n)+r*zoned(cell,n+1))+t*((1-r)*zoned(cell,n+17)+r*zoned(cell,n+18))
 }
 // One consistent wear age per marking so all strips in a crossing match.
 function stripeAge(x,z){
   const i=Math.floor(x/160),j=Math.floor(z/160),cell=wearCell(i,j)
   if(!cell)return .5
   const p=cell[Math.round((x-i*160)*.1)+17*Math.round((z-j*160)*.1)]
   return (.71*(p>>4)+.29*(p&15))/15
 }
 // One RGBA texel holds all four corners of the bilinear footprint.
 // Two rows each for the street condition and sidewalk finish.
 function addWearing(c,field){
   const v=wearCell(c.x/160,c.z/160)
   let dst=128*168*4
   if(!v){field.fill(0x88,dst,dst+1024);return}
   for(let j=0;j<16;j++)for(let i=0;i<16;i++){
     const n=j*17+i
     field[dst+1024]=255*zoned(v,n);field[dst+1025]=255*zoned(v,n+1)
     field[dst+1026]=255*zoned(v,n+17);field[dst+1027]=255*zoned(v,n+18)
     field[dst++]=v[n];field[dst++]=v[n+1]
     field[dst++]=v[n+17];field[dst++]=v[n+18]
   }
 }
 // Selected Belgian-block corridors. Source lines are in CityGeo metres,
 // shortened to the crossing returns. The survey supplies the final edge.
 // Each row is start, end, half-width limit, wear, style (0 old, 1 plaza, 2 reset).
 // Sources, exclusions and verification in research/pavementWear.md.
 const courseLimit=12,emptyCourses=new Float32Array(courseLimit*8)
 const coursesByTile=new Map()
 for(const [x,z,X,Z,r,wear,plaza] of [
    // Wooster, Greene and Mercer outside the hand-modelled core
    [-76.51,272.7,-75.55,142.4,5.8,0.72,0],
    [-74.25,-450.5,-73.82,-321.9,5.8,0.48,0],
    [-0.31,286.9,-0.4,142.6,6,0.73,0],
    [1.97,-449.9,0.96,-321.3,6,0.48,0],
    [75.14,303.2,75.75,259,5.8,0.57,0],
    [75.77,251,74.95,141.5,5.8,0.64,0],
    [77.57,-449.5,76.56,-320.8,5.8,0.38,0],
    // Crosby from Howard to Houston, and Bond across NoHo
    [236.85,250.9,237.83,146.2,5.4,0.56,0],
    [238.28,15.7,237.92,132.2,5.4,0.61,0],
    [238.32,1.7,238.78,-149.4,5.4,0.51,0],
    [238.82,-161.4,239.28,-311.1,5.7,0.46,0],
    [238.57,-474.7,239.28,-321.1,6.4,0.44,0],
    [168.7,-704.18,263.1,-702.96,7.6,0.39,0],
    [287.1,-702.86,469.9,-703.84,8.7,0.46,0],
    // Gansevoort, Little West 12th, West 13th and West 14th
    [-1372.34,-1331.63,-1472.92,-1263.95,7.5,0.48,0],
    [-1585.76,-1192.16,-1482.97,-1257.39,7,0.6,0],
    [-1378.98,-1362.14,-1519.21,-1352.22,7,0.26,2],
    [-1611.04,-1344.26,-1531.18,-1351.28,7,0.39,0],
    [-1383.28,-1442.49,-1525.21,-1433.38,7,0.23,2],
    [-1529.81,-1520.78,-1389.68,-1529.63,10.6,0.28,2],
    [-1644.72,-1513.62,-1541.79,-1520.03,11.1,0.44,0],
    // Jane Street from Hudson Street to West Street
    [-1286.44,-1220.03,-1234.8,-1253.03,5.8,0.69,0],
    [-1296.56,-1213.58,-1406.44,-1143.62,5.8,0.64,0],
    [-1416.57,-1137.19,-1510.79,-1077.61,5.8,0.67,0],
    // Front, Water and Beekman, plus the split roads along Peck Slip
    [871.3,1398.04,823.7,1506.8,5.8,0.28,2],
    [914.74,1302.15,871.1,1398.5,5.5,0.42,0],
    [821.01,1368.49,770.5,1480.8,5.8,0.37,2],
    [820.19,1370.31,861.55,1278.16,5.3,0.49,0],
    [823.43,1506.67,878.01,1532.73,5.9,0.32,2],
    [770.5,1480.8,824.01,1506.95,5.9,0.26,2],
    [730.15,1458.5,770.5,1480.8,5.8,0.32,2],
    [749.08,1345.22,821.55,1369.72,7.2,0.29,2],
    [819.73,1368.9,872.83,1399.5,17.7,0.32,2],
    [870.18,1398.1,921,1420.3,20.5,0.29,2],
    // Fulton and Front pedestrian sections, isolated from the roadway
    [742.8,1665.1,771.92,1575.05,9,0.3,1],
    [786.78,1590.36,823.7,1506.8,9,0.25,1],
    [717,1545.9,840.83,1611.27,19,0.19,1],
    // West 12th between Hudson and West, Perry and Clarkson on the waterfront
    [-1206.48,-1193.71,-1252.36,-1164.15,6.3,0.55,0],
    [-1262.47,-1157.69,-1374.93,-1086.31,6.5,0.56,0],
    [-1385.09,-1079.92,-1486.82,-1016.3,6.6,0.41,0],
    [-1236.99,-812.21,-1326.19,-728.92,6.6,0.59,0],
    [-1074.73,-257.71,-987.39,-300.56,6.9,0.74,0],
    [-925.22,-330.13,-976.58,-305.77,6.8,0.72,0],
    // Vestry, Laight and Collister, clear of West Street
    [-736.38,428.82,-665.54,396.19,6.3,0.39,0],
    [-604.21,366.86,-656.49,391.94,6.3,0.38,0],
    [-485.34,311.61,-593.35,361.75,6.3,0.31,2],
    [-567.39,431.68,-456.75,379.99,6.9,0.32,2],
    [-568.3,432.1,-624.06,458.07,7.1,0.36,2],
    [-451.19,541.67,-481.51,476.43,4.5,0.72,0],
    [-484.86,469.16,-512.04,409.34,4.5,0.71,0],
    // Hubert, Beach, North Moore, Franklin and Leonard
    [-534.1,497.88,-425.3,445.06,6.1,0.46,0],
    [-502.6,570.99,-391.7,517.44,6.2,0.39,0],
    [-360.45,584.05,-472.26,636.07,7.3,0.48,0],
    [-224.44,520.01,-347.77,578.12,7.3,0.57,0],
    [-329.43,650.69,-440.48,703.23,7.3,0.55,0],
    // Franklin from the Hudson crossing to the stop line at Varick.
    [-311.225,642.1164,-201.7242,590.1852,6.46,0.52,0],
    [-303.5,674.64,-152.29,669.09,7.4,0.62,0],
    // Franklin Place. The surveyed private lane narrows to 4.4 m.
    [93.201,516.92,93.716,577.68,2.461,0.59,0],
    // Duane Street remains asphalt. The Belgian blocks belong at the garden gates.
 ]){
    const length=Math.hypot(X-x,Z-z),a=(X-x)/length,b=(Z-z)/length
    const x0=Math.floor((Math.min(x,X)-r)/160),x1=Math.floor((Math.max(x,X)+r)/160)
    const z0=Math.floor((Math.min(z,Z)-r)/160),z1=Math.floor((Math.max(z,Z)+r)/160)
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
       const id=i*1024+j
       let page=coursesByTile.get(id)
       if(!page)coursesByTile.set(id,page={lines:new Float32Array(courseLimit*8),count:0})
       page.lines.set([x,z,a,b,length,r,wear,plaza],8*page.count++)
    }
 }
 // The low-frequency radiance field captures diffuse light from stone and
 // brick. A mirror return is directional. Keep the actual plate glass in
 // a short-range table and intersect each receiving point with its pane.
 function shopLight(k){
   if(!k.sun?.shadow?.matrix||!k.daylight?.sunDir||!k.animate||!k.shared||
      !k.renderer?.capabilities?.isWebGL2||k.renderer.capabilities.maxTextures<16)return
   const {T}=k,{floor,min,max,abs}=Math
   const step=.6875,side=64,cells=side*side,limit=256
   const data=new Float32Array((cells+limit*2)*4)
   const map=new T.DataTexture(data,side,side+limit*2/side,T.RGBAFormat,T.FloatType)
   map.name='Plate glass · street returns'
   map.needsUpdate=true
   const field=new T.Vector4(),mask=new T.Vector4(),sun=new T.Vector3()
   const u={pgBoxes:{value:map},pgRegion:{value:field},pgActive:{value:mask},
            pgSun:{value:k.daylight.sunDir},pgCast:{value:k.sun.shadow.matrix}}
   const sample=new Uint32Array(4),stored=new WeakMap(),walls=[],seen=new Set()
   const stats={active:0,rebuilds:0,cast:0,buried:0,overflow:0,last:0}
   let gridX=Infinity,gridZ=Infinity,last=-Infinity,rows=0,loaded=0,district=false
   // Etched entry plates, gates and apartment blinds share a material
   // with the shopfronts. Use its encoded room category.
   function panes(o){
     const geom=o.geometry
     let out=stored.get(geom)
     if(out)return out
     out=[]
     const a=geom.attributes,p=a.position?.array,n=a.normal?.array,c=a.color?.array
     const shop=o.material===k.shared.shopDepth
     if(!p||!n||shop&&!c)return out
     // The kit preserves four consecutive vertices per plane after it
     // applies each local storefront transform. Boxes use six such faces.
     for(let i=0;i+11<p.length;i+=12){
       if(abs(n[i+1])>.015)continue
       if(shop){
         const id=floor((c[i+2]+.5)/1024)
         if(id>=12&&id<19)continue
       }
       let y0=p[i+1],y1=y0,x=0,z=0,w0=Infinity,w1=-Infinity
       const nx=n[i],nz=n[i+2]
       let flat=true
       for(let j=i;j<i+12;j+=3){
         const X=p[j],Z=p[j+2],s=X*nz-Z*nx
         if(abs((X-p[i])*nx+(Z-p[i+2])*nz)>.014)flat=false
         x+=X;z+=Z;w0=min(w0,s);w1=max(w1,s)
         y0=min(y0,p[j+1]);y1=max(y1,p[j+1])
       }
       const w=w1-w0,h=y1-y0
       if(!flat||w<.378||w>10||h<.295||h>7||w*h<.42)continue
       // A curved fanlight can be triangulated into the same batch.
       // Require four distinct corners of a real rectangular opening.
       let corners=0
       for(let j=i;j<i+12;j+=3){
         const u=p[j]*nz-p[j+2]*nx,v=p[j+1]
         if(min(abs(w0-u),abs(w1-u))>.016||min(abs(v-y0),abs(v-y1))>.016)break
         corners|=1<<((u>w0+w*.5?2:0)+(v>y0+h*.5?1:0))
       }
       if(corners!==15)continue
       out.push({x:x*.25,z:z*.25,y:(y0+y1)*.5,nx,nz,w:w*.5,h:h*.5})
     }
     stored.set(geom,out)
     return out
   }
   // In the plane spanned by the reflected ray and the glass width,
   // solid lot edges become ordinary line segments. Clip their X span
   // to the shop opening and stop at the first opaque wall beyond it.
   function clearance(x,z,nx,nz,w,skew,reach){
     const tx=nz*skew+nx,tz=nz-nx*skew
     for(const lot of walls){
       if(max(x,x+reach*tx)+w<lot.x0||min(x,x+reach*tx)-w>lot.x1||
          max(z,z+reach*tz)+w<lot.z0||min(z,z+reach*tz)-w>lot.z1)continue
       const shape=lot.shape
       let lastS,lastT
       for(let j=0;j<=shape.length;j++){
         const v=shape[j===shape.length?0:j],X=v[0]-x,Z=v[1]-z
         const t=X*nx+Z*nz,s=X*nz-Z*nx-t*skew
         if(j&&max(t,lastT)>.069&&min(t,lastT)<reach&&min(s,lastS)<w&&max(s,lastS)>-w){
            const denom=s-lastS
            const l=abs(denom)<.00001?0:max(0,min((-w-lastS)/denom,(w-lastS)/denom))
            const r=abs(denom)<.00001?1:min(1,max((-w-lastS)/denom,(w-lastS)/denom))
            const a=lastT+(t-lastT)*l,b=lastT+(t-lastT)*r
            // A cadastral face can be the line of a door threshold.
            // Do not treat a parallel reveal around this very window
            // as a wall in front of the finished glass.
            if(max(a,b)>.069&&!(lot.facade&&max(a,b)<.62&&abs(t-lastT)<.061*abs(s-lastS)&&CityGeo.contains(shape,x,z)))
              reach=min(reach,max(.069,min(a,b)))
         }
         lastS=s;lastT=t
       }
     }
     return reach
   }
   function record(x,y,z,nx,nz,w,h){
     if(abs(x-gridX)>33||abs(z-gridZ)>33)return
     const mu=nx*sun.x+nz*sun.z
     if(mu<.115)return
     const base=k.height?.(x,z)||0,lo=y-base-h,hi=y-base+h
     if(hi<.38||lo>7.5||lo< -1.1)return
     stats.cast++
     const tx=(2*mu*nx-sun.x)/sun.y,tz=(2*mu*nz-sun.z)/sun.y
     const dur=mu/sun.y
     const height=min(hi+.65,11*sun.y)
     const skew=(tx*nz-tz*nx)/dur
     const reach=clearance(x,z,nx,nz,w*.965,skew,height*dur)
     if(reach<max(.103,(lo-.3)*dur)){stats.buried++;return}
     const far=reach/dur,near=max(0,lo-.56)
     const cx=(x-field.x)/step,cz=(z-field.y)/step
     const wx=(w*abs(nz)+.19)/step,wz=(w*abs(nx)+.19)/step
     const xa=max(0,floor(cx+min(near*tx,far*tx)/step-wx)),xb=min(63,floor(cx+max(near*tx,far*tx)/step+wx))
     const za=max(0,floor(cz+min(near*tz,far*tz)/step-wz)),zb=min(63,floor(cz+max(near*tz,far*tz)/step+wz))
     if(xa>xb||za>zb)return
     if(stats.active>=limit){stats.overflow++;return}
     const id=stats.active++,b=(cells+2*id)*4
     data[b]=x;data[b+1]=y;data[b+2]=z;data[b+3]=w
     data[b+4]=nx;data[b+5]=nz;data[b+6]=h;data[b+7]=reach
     // Rasterize only a conservative footprint. Each covered texel
     // points back to the true plane, never to quantized light values.
     const pad=.5*step*(abs(nx)+abs(nz))+.105
     const sidePad=.5*step*(abs(nz-skew*nx)+abs(nx+skew*nz))+.11
     for(let j=za;j<=zb;j++)for(let i=xa;i<=xb;i++){
       const X=(i+.5-cx)*step,Z=(j+.5-cz)*step,t=X*nx+Z*nz
       if(t<near*dur-pad||t>reach+pad||abs(X*nz-Z*nx-skew*t)>w+sidePad)continue
       const cell=(i+64*j)*4
       // Two 9-bit plane indices fit exactly in each Float32 channel.
       let q=cell
       while(q<cell+4&&data[q]>=512)q++
       if(q===cell+4){stats.overflow++;continue}
       if(data[q]>0)data[q]+=(id+1)*512
       else data[q]=id+1
       const bit=(i>>3)+(j>>3)*8
       sample[bit>>4]|=1<<(bit&15)
     }
   }
   function glass(o){
     const m=o.material
     if(!o.isMesh||o.isInstancedMesh||!m?.visible||seen.has(o))return
     if(m!==k.shared.shopDepth&&m.name!=='SoHo | shopglass'&&!m.userData.shopGlass)return
     seen.add(o)
     o.updateWorldMatrix(true,false)
     const e=o.matrixWorld.elements,s=o.geometry.boundingSphere
     if(s){
       const {x,z}=s.center
       if(abs(x*e[0]+z*e[8]+e[12]-gridX)>33+s.radius||abs(x*e[2]+z*e[10]+e[14]-gridZ)>33+s.radius)return
     }
     for(const q of panes(o)){
       const x=q.x*e[0]+q.z*e[8]+e[12],z=q.x*e[2]+q.z*e[10]+e[14]
       const nx=q.nx*e[0]+q.nz*e[8],nz=q.nx*e[2]+q.nz*e[10]
       record(x,q.y+e[13],z,nx,nz,q.w,q.h)
     }
   }
   function rebuild(x,z){
     const then=performance.now(),world=k.world
     gridX=Math.round(x/4)*4;gridZ=Math.round(z/4)*4
     field.set(gridX-22,gridZ-22,0,0)
     sun.copy(k.daylight.sunDir)
     loaded=world.stats?.loads;rows=world.stats?.near;district=k.district?.visible
     stats.active=stats.buried=stats.cast=stats.overflow=0
     data.fill(0,0,cells*4);sample.fill(0)
     if(world.marks?.places)for(const site of world.marks.places){
       if(site.dist>=66||!site.collision)continue
       for(const {box,a} of site.collision){
         if(box[0]>gridX+36||box[1]>gridZ+36||box[2]<gridX-36||box[3]<gridZ-36)continue
         walls.push({shape:a,facade:true,x0:box[0],z0:box[1],x1:box[2],z1:box[3]})
       }
     }
     for(const tile of world.live.values()){
       if(tile.dist>115||!tile.lots||tile.dead)continue
       for(const lot of tile.lots){
         if(lot.x0>gridX+36||lot.z0>gridZ+36||lot.x1<gridX-36||lot.z1<gridZ-36||
            lot.clearance>4||!lot.shape?.length)continue
         walls.push(lot)
       }
     }
     for(const tile of world.live.values())if(!(tile.dist>115)&&tile.near&&!tile.dead){
       for(const row of tile.near.values()){
         if(!row.group?.visible||abs(row.x-gridX)>68||abs(row.z-gridZ)>68)continue
         row.group.traverseVisible(glass)
       }
     }
     if(district)k.district.traverseVisible(glass)
     if(world.marks?.places)for(const site of world.marks.places){
       if(site.dist<66&&site.group?.visible)site.group.traverseVisible(glass)
     }
     walls.length=0;seen.clear()
     mask.fromArray(sample)
     if(stats.active)map.needsUpdate=true
     stats.rebuilds++
     stats.last=performance.now()-then
   }
   function update(time){
     field.z=0
     if(!k.world?.live||!k.sun.castShadow||k.daylight.direct<.096||k.daylight.sunDir.y<.155)return
     const {x,z,y}=k.eye,elevation=y-(k.height?.(x,z)||0)
     if(elevation>27||elevation< -1)return
     if(abs(x-gridX)>2.72||abs(z-gridZ)>2.72||sun.distanceToSquared(k.daylight.sunDir)>.000014||
        district!==k.district?.visible||time<last||time-last>2.48||
        time-last>.216&&(loaded!==k.world.stats?.loads||rows!==k.world.stats?.near)){
       last=time;rebuild(x,z)
     }
     if(!stats.active)return
     field.z=T.MathUtils.smoothstep(k.daylight.direct,.096,.46)*
             T.MathUtils.smoothstep(k.daylight.sunDir.y,.155,.315)*
             (1-T.MathUtils.smoothstep(elevation,14,27))
   }
   function bind(s){
     if(s.defines?.CP_FAMILY===3||s.uniforms.pgRegion===u.pgRegion)return
     Object.assign(s.uniforms,u)
     s.fragmentShader=s.fragmentShader.replace('#include <shadowmap_pars_fragment>',`
        #include <shadowmap_pars_fragment>
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
        uniform vec4 pgRegion,pgActive;
        uniform vec3 pgSun;
        uniform mat4 pgCast;
        uniform sampler2D pgBoxes;
        float pgLight(vec3 point,vec3 n){
          vec2 grid=(point.xz-pgRegion.xy)*(1./.6875);
          if(min(grid.x,grid.y)<.0||max(grid.x,grid.y)>=64.)return .0;
          ivec2 cell=ivec2(grid);
          int bit=(cell.x>>3)+(cell.y>>3)*8;
          if((int(pgActive[bit>>4])&(1<<(bit&15)))==0)return .0;
          vec4 ids=texelFetch(pgBoxes,cell,0);
          float gathered=.0;
          for(int j=0;j<8;j++){
            int code=int(ids[j>>1]);
            int slot=((code>>((j&1)*9))&511)-1;
            if(slot<0)break;
            ivec2 ix=ivec2((slot&31)*2,64+(slot>>5));
            vec4 a=texelFetch(pgBoxes,ix,0),b=texelFetch(pgBoxes,ix+ivec2(1,0),0);
            vec2 face=b.xy;
            float mu=dot(pgSun.xz,face);
            float offset=dot(point.xz-a.xz,face);
            if(offset<=.02||offset>b.w||mu<.1)continue;
            // A vertical mirror changes azimuth only. Intersecting back
            // from the actual receiver also handles road grade and steps.
            vec3 ray=pgSun-2.*mu*vec3(face.x,.0,face.y);
            float travel=offset/mu;
            vec3 hit=point+travel*ray;
            vec2 aperture=vec2(dot(hit.xz-a.xz,vec2(face.y,-face.x)),hit.y-a.y);
            vec2 size=vec2(a.w,b.z);
            // Weak plate bow, with the sheet held flat in the frame.
            // Back-project the small angular change in both directions.
            // The normal remains that of the measured shop wall.
            vec2 sunUV=vec2(dot(pgSun.xz,vec2(face.y,-face.x)),pgSun.y);
            vec2 at=clamp(aperture/size,-1.,1.);
            float bend=.0056*(fract(abs(dot(a.xz,vec2(.371,.427))))-.632);
            vec2 slope=at*(1.-at.yx*at.yx)*bend;
            aperture-=2.*travel*(mu*slope+sunUV*(dot(sunUV,slope)/mu));
            vec2 gap=size-abs(aperture);
            float penumbra=.016+.0091*travel;
            // A grazing ray sees the solar disc stretched across glass.
            vec2 blur=penumbra*vec2(min(3.,.921/mu),1.11);
            vec2 rim=smoothstep(-blur,blur,gap-.022);
            float beam=rim.x*rim.y;
            if(beam<.004)continue;
            // Sample light *at* this pane. Parapets, awnings, trees and
            // opposing buildings are present in the existing sun atlas.
            vec4 uv=pgCast*vec4(hit+vec3(face.x,.0,face.y)*.049,1.);
            if(max(abs(uv.x-.5),abs(uv.y-.5))>.496||uv.z<.0||uv.z>1.)continue;
            float sky=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,-.000028,1.,uv);
            float frost=1.-mu;
            // The two coated faces make distinct, nearly coincident
            // paths. The inside return crosses the outer face twice.
            float coat=.122+.59*frost*frost*frost;
            float reflection=coat*(1.+.693*(1.-coat)*(1.-coat));
            beam*=smoothstep(.0,.107,b.w-offset)*smoothstep(.019,.126,offset);
            beam*=smoothstep(.115,.214,mu)*(1.-smoothstep(7.,10.6,travel));
            gathered=max(gathered,beam*sky*reflection*max(.0,dot(n,ray)));
          }
          return gathered;
        }
        #endif
     `).replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
        if(pgRegion.z>.0&&dot(vViewPosition,vViewPosition)<361.){
          vec3 pgN=normal*mat3(viewMatrix);
          if(pgN.y>.74){
            vec3 pgAt=cameraPosition-vViewPosition*mat3(viewMatrix);
            float pgFall=1.-smoothstep(13.7,19.,length(vViewPosition));
            float pg=pgRegion.z*pgLight(pgAt,pgN)*pgFall;
            reflectedLight.indirectDiffuse+=pg*RECIPROCAL_PI*material.diffuseColor*directionalLights[0].color*vec3(.924,.984,.995);
          }
        }
        #endif
     `)
   }
   function dispose(){
     const i=k.animations.indexOf(update)
     if(i!==-1)k.animations.splice(i,1)
     map.dispose()
     if(k.shared.shopLight===self)delete k.shared.shopLight
   }
   const self={bind,update,dispose,stats,uniforms:u}
   k.animate(update)
   return k.shared.shopLight=self
 }
 window.CityPavement=function CityPavement(k){
 // Keep both direct-render tiers on one material for the entire survey.
 // Balanced adds detail at the existing sampling sites, with no new samplers.
 const balanced=k.quality==='balanced',compact=balanced||k.quality==='low'
 const shopReturn=compact?null:shopLight(k)
 if(k.shared)k.shared.stripeAge=stripeAge
 const T=k.T||window.THREE,loader=new T.TextureLoader(),owned=[]
 const keys=['asphalt','flags','land','park','trail','stone','water','playing','turf','sand','rail','curb']
 function load(name,srgb=true,ready){
   const tex=loader.load('./data/'+name,ready)
   if(srgb)tex.colorSpace=T.SRGBColorSpace
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.anisotropy=k.eco?2:name.includes('asphalt')||name.startsWith('greene-')?8:4
   owned.push(tex)
   return tex
 }
 // Share the district aggregate and sett maps when available. No mutation.
 const slab=k.roadAssets?.asphalt?.map||load('greene-street-slab.jpg')
 const sett=k.roadAssets?.street?.map||load('greene-street-pave.jpg')
 const asphalt=load('city-pave-asphalt-diff.webp')
 const asphaltN=load('city-pave-asphalt-nor_gl.webp',false)
 const grass=load('city-pave-grass-diff.webp')
 const grassN=load('city-pave-grass-nor_gl.webp',false)
 let state=8613
 const data=new Uint8Array(256*256*4)
 for(let i=0;i<data.length;i++){
    state=(Math.imul(1664525,state)+1013904223)>>>0
    data[i]=state>>>24
 }
 // Evaluate the same broad concrete-pigmentation field as the
 // sidewalk shader. One colour per panel, shared across tile edges.
 function panelColour(x,z){
   const a=.998027*x-.062791*z,b=.062791*x+.998027*z
   function noise(u,v){
     const i=Math.floor(u-.5),j=Math.floor(v-.5),x=u-.5-i,z=v-.5-j
     const tap=(i,j,n)=>data[(((j&255)*256+(i&255))*4)+n]/255
     return n=>(1-z)*(tap(i,j,n)*(1-x)+tap(i+1,j,n)*x)+z*(tap(i,j+1,n)*(1-x)+tap(i+1,j+1,n)*x)
   }
   const local=noise(a*.119,b*.119)
   const pigment=.471*noise(a*.0261+5,b*.0261+5)(0)+.204*local(0)+.325*commercialAt(x,z)
   return pigment>.636?2:local(1)>.584?1:0
 }
 const jitter=new T.DataTexture(data,256,256,T.RGBAFormat)
 jitter.wrapS=jitter.wrapT=T.RepeatWrapping
 jitter.generateMipmaps=jitter.needsUpdate=true
 jitter.magFilter=T.LinearFilter;jitter.minFilter=T.LinearMipmapLinearFilter
 owned.push(jitter)
 if(k.shared)k.shared.grassScan={color:grass,normal:grassN,noise:jitter}
 // Four castings in one linear height atlas, downsampled by the GPU.
 // Black denotes the deepest grooves, white the polished tread and letters.
 // Generated once at load. Geometry-only tools don't need a raster context.
 function foundry(){
   if(typeof document==='undefined')return jitter
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=512
   const g=canvas.getContext('2d',{alpha:false})
   if(!g?.arc)return jitter
   const ink=v=>'rgb('+v+','+v+','+v+')'
   const rect=(x,y,w,h,v)=>{g.fillStyle=ink(v);g.fillRect(x,y,w,h)}
   const circle=(x,y,r,v)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=ink(v);g.fill()}
   const stud=(x,y)=>{circle(x,y,5,229);circle(x,y,4,47);circle(x,y,2,191)}
   const line=(x,y,X,Y,w,v)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=ink(v);g.lineWidth=w;g.stroke()}
   const stamp=(str,y,size,w)=>{
      g.font='900 '+size+'px Arial';g.textAlign='center';g.textBaseline='middle'
      g.fillStyle=ink(9);g.fillText(str,1,y+2,w)
      g.fillStyle=ink(207);g.fillText(str,0,y,w)
   }
   for(let id=0;id<4;id++){
      g.save();g.translate(128+256*(id%2),128+256*Math.floor(id/2))
      g.beginPath();g.rect(-128,-128,256,256);g.clip()
      rect(-128,-128,256,256,19)
      if(id===2){
         // A two-leaf sidewalk utility hatch with pinned strap hinges.
         for(let [r,v] of [[119,162],[113,31],[111,127],[107,8],[103,82]])rect(-r,-r,r*2,r*2,v)
         for(let y=-95;y<103;y+=9)for(let x=-97;x<103;x+=11){
           const s=((y%2===0)?1:-1)*((x%2===0)?1:-1)
           line(x-2.7,y-2.2*s,x+2.7,y+2.2*s,3,168)
         }
         rect(-2,-106,4,212,5)
         for(let s of [-1,1]){
           for(let t of [-1,1]){
             rect(s*101-12,t*69-8,24,16,53)
             rect(s*101-11,t*69-6,22,12,170)
             rect(s*105-3,t*69-8,6,16,212)
             stud(s*95,t*69);stud(s*114,t*114)
           }
           rect(s*15-8,3,16,38,38);rect(s*15-6,5,12,34,151)
           rect(s*15-4,8,8,28,9);rect(s*15-3,9,6,26,73)
         }
         rect(-72,-67,49,22,63)
         g.save();g.translate(-47,-55);stamp('NYC',0,15,41);g.restore()
      }else{
         if(id===1){
           for(let [r,v] of [[120,49],[118,131],[116,68],[113,12],[110,176],[106,155]])circle(0,0,r,v)
           // Ventilated iron. The slots are grouped in four columns
           // around the small central plug, as on Third Avenue at 51st.
           g.save();g.beginPath();g.arc(0,0,101,0,Math.PI*2);g.clip()
           for(let j=-15;j<=15;j++){
             const y=j*6.49
             for(let i=-2;i<2;i++){
               const x=i*51.4+3.5,d=44
               if(Math.hypot(Math.max(0,Math.abs(x+d/2)-d/2),y)>99)continue
               rect(x-1,y-2.34,d+2,5.02,192)
               rect(x,y-1.92,d,3.58,7)
               rect(x,y-1.98,d,.74,42)
             }
           }
           g.restore()
           for(let l of [-1,1]){
             for(let t of [-1,1]){
               const x=59*t,y=83*l
               rect(x-4,y-5,8,10,64)
               rect(x-2,y-4,4,8,12)
             }
             circle(l*81,0,11,151);circle(l*81,0,7,21)
             circle(l*81,0,5,89);rect(l*81-2,-2,4,4,9)
           }
           circle(0,0,21,162);circle(0,0,18,85)
           circle(0,0,15,117);stamp('NYC',-4,8,22);stamp('ELEC',5,9,22)
         }else if(id===0){
           for(let [r,v] of [[120,43],[118,150],[114,178],[111,26],[109,15],[106,172],[103,103]])circle(0,0,r,v)
           // Paired bars alternate direction each row. A darker collar
           // surrounds the proud cast letters and the worn bar tops.
           g.save();g.beginPath();g.arc(0,0,101,0,Math.PI*2);g.clip()
           for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
             if(!j||j===3&&Math.abs(i)<=4)continue
             if(i*i+j*j>35)continue
             g.save();g.translate(i*17.6,Math.sign(j)*(Math.abs(j)*17.94+2.43))
             if((i+j)&1)g.rotate(Math.PI*.5)
             for(let v of [-6.,1.47]){
               rect(v-1.21,-7.91,6.84,15.82,44)
               rect(v,-6.59,4.46,13.18,181)
               rect(v+.61,-6.58,1.02,12.71,212)
               rect(v+.21,-6.47,4.13,1.06,219)
             }
             g.restore()
           }
           g.restore()
           rect(-102,-11.53,204,23.06,103)
           stamp('N.Y.C.  S E W E R',.48,20.72,172)
           rect(-77,47.8,154,17.49,103)
           stamp('MADE IN INDIA',56.1,14.87,126)
           for(let l of [-1,1]){
             circle(l*107,0,11,24);circle(l*104,0,8.8,17)
             circle(l*105,0,5.3,2)
             for(let j of [-1,1])circle(l*104,8*j,1.99,183)
           }
         }else{
           for(let [r,v] of [[119,97],[116,149],[109,188],[107,31],[105,129],[103,5],[99,170],[94,131],[91,36],[89,73]])circle(0,0,r,v)
           circle(0,0,85,153);circle(0,0,79,93)
           for(let s of [-1,1]){
             rect(-19,s*85-7,38,14,21)
             rect(-15,s*85-4,30,8,3)
             stud(s*82,0)
           }
           stamp('N Y C',-21,33,106);stamp('WATER',19,28,122)
         }
      }
      g.restore()
   }
   // Keep the red height channel. Green holds four branched fracture
   // patterns. Blue stores worn locator chalk, not actual utility positions.
   // Share the existing mip pyramid, including its anisotropic filtering.
   g.save()
   g.globalCompositeOperation='multiply'
   g.fillStyle='#f00';g.fillRect(0,0,512,512)
   g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round'
   let seed=29791
   const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
   function split(x,y,X,Y){
      const a=X-x,b=Y-y
      if(a*a+b*b<7.4){g.lineTo(X,Y);return}
      const v=(rnd()-.5)*.326,u=.382+.238*rnd()
      const q=x+a*u-b*v,r=y+b*u+a*v
      split(x,y,q,r);split(q,r,X,Y)
   }
   function seam(width,...p){
      g.beginPath();g.moveTo(p[0],p[1])
      for(let i=2;i<p.length;i+=2)split(p[i-2],p[i-1],p[i],p[i+1])
      for(const [scale,n] of [[5.63,14],[2.62,46],[1,179]]){
         g.lineWidth=width*scale;g.strokeStyle='rgb(0,'+n+',0)';g.stroke()
      }
   }
   function chalk(width,...p){
      g.beginPath();g.moveTo(p[0],p[1])
      for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
      for(const [scale,n] of [[2.6,17],[1.41,42],[1,177]]){
         g.lineWidth=width*scale;g.strokeStyle='rgb(0,0,'+n+')';g.stroke()
      }
   }
   for(let i=0;i<4;i++){
      g.save();g.translate(256*(i%2),256*Math.floor(i/2))
      g.beginPath();g.rect(4,4,248,248);g.clip()
      if(i===0){
         seam(1.27,13,119,40,119,83,140,117,129,151,150,210,146,244,184)
         seam(.69,56,179,83,140,78,91,91,51)
         seam(.73,117,129,133,95,158,87,206,69)
         seam(.62,181,209,174,183,151,150,188,114)
         chalk(3.9,37,79,36,104,39,138,38,153)
         chalk(4.4,49,146,50,117,47,93)
         chalk(3.7,18,141,39,163,62,144)
         chalk(4.1,30,53,57,53)
         chalk(4.5,201,131,200,182)
      }else if(i===1){
         seam(1.33,15,81,71,118,105,124,137,113,141,82,177,61,225,48)
         seam(1.04,71,118,81,155,111,158,128,186,129,236)
         seam(1.18,111,158,105,124,118,101,141,82)
         seam(.91,128,186,171,162,177,118,137,113,118,101)
         seam(.77,171,162,188,185,223,169)
         seam(.79,81,155,59,174,43,203)
         seam(.68,120,40,141,82,174,88,177,118,235,108)
         chalk(4.4,43,56,59,43,93,37,154,36,212,40)
         chalk(3.4,91,20,88,52)
         chalk(3.5,123,25,122,43)
         chalk(3.6,149,24,150,47)
         chalk(3.4,207,57,203,26)
      }else if(i===2){
         seam(1.76,57,22,66,75,89,127,80,151,85,186,126,216,138,235)
         seam(.92,80,151,123,136,161,153,208,132,239,149)
         seam(.77,123,136,148,88,161,83,194,27)
         seam(.78,85,186,60,197,27,191)
         chalk(4.6,189,68,202,99,202,139,192,172,181,185)
         chalk(4.1,160,192,129,198,96,195,74,187)
         chalk(5.1,122,205,126,241)
         chalk(3.9,139,211,102,234)
      }else{
         seam(1.41,36,128,63,101,89,104,107,136,136,138,156,157,143,200,124,219)
         seam(.86,48,70,63,101,79,139,107,136,119,170,87,170,70,187)
         seam(.78,36,128,50,169,87,170,79,139,36,128)
         seam(1.17,89,104,126,85,144,104,136,138,177,128,199,158,156,157,119,170,143,200)
         seam(.93,99,43,126,85,158,63,194,86,177,128,144,104,194,86)
         seam(.82,143,200,195,184,199,158,230,168)
         seam(.84,194,86,226,79)
         chalk(4.7,31,159,55,138,66,108,58,75,46,56)
         chalk(3.8,38,98,70,93)
         chalk(3.7,52,168,80,147)
         chalk(4.2,157,207,204,204,215,212)
      }
      g.restore()
   }
   g.restore()
   const tex=new T.CanvasTexture(canvas)
   tex.anisotropy=k.eco?1:4
   owned.push(tex)
   return tex
 }
 // Corner returns, in metres. Positive v points away from the road.
 // Work only with reasonably straight edges of the actual sidewalk polygon.
 const seamsByTile=new Map(),rampsByTile=new Map(),lip=.1415,toe=.13,depth=1.83,half=.738,flare=.745,wide=half+flare
 const key=(x,z)=>Math.floor(x/160)*4096+Math.floor(z/160)
 // West Street crossings. The 2022 road polygons carry the raised
 // median continuously through several pedestrian routes. Fit short gaps
 // at the 2024 crossing positions before the terrain is triangulated.
 // Along is west to east, across is positive towards the south.
 const west=new Map(),prepared=new WeakMap(),clearHalf=2.214
 function crossing(x,z,X,Z,lo,hi,paint,ramps,replace=false,apron=0){
   const L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   const point=(u,v)=>[x+a*u-b*v,z+b*u+a*v]
   const local=(u,v)=>[(u-x)*a+(v-z)*b,(v-z)*a-(u-x)*b]
   const q={x,z,a,b,L,lo,hi,point,local,paint,ramps,replace,apron}
   const cells=new Set()
   for(const u of [lo,hi])for(const v of [-clearHalf,clearHalf])cells.add(key(...point(u,v)))
   q.cells=cells
   const add=id=>{
     if(!west.has(id))west.set(id,[])
     if(!west.get(id).includes(q))west.get(id).push(q)
   }
   for(let t=-6;t<L+7;t+=4)for(let v of [-8,0,8])add(key(...point(t,v)))
 }
 // Each paint arm lists first/last stripe centres then an optional
 // stop line [near edge,far edge,crossing offset]. Separate the paths
 // at the Gansevoort refuge so its eastern leg can change direction.
 crossing(-1682.942,-1412.181,-1658.171,-1422.388,9.65,13.34,
   [[.44,9.08,-.01,9.32,-4.60],[13.93,26.09,13.57,26.34,4.60]],
   [[-.18,0,.022,-1,1],[26.79,.12,-.072,1,1]])
 crossing(-1715.6704,-1486.337,-1685.8884,-1498.203,10.12,15.51,
   [[.53,9.52,-.04,9.77,-4.60],[16.14,31.38,15.81,31.71,4.60]],
   [[-.115,.31,.043,-1,0],[32.13,1.27,-.141,1,0]])
 crossing(-1618.577,-1156.293,-1594.212,-1168.22,10.12,13.38,
   [[.81,9.54,.37,9.87,-4.60],[13.96,25.31,13.29,26.11,4.60]],
   [[.122,.51,-.103,-1,0]])
 crossing(-1594.212,-1168.22,-1585.84,-1174.294,-1.04,2.18,
   [[2.71,9.46]],[])
 crossing(-1577.8845,-1083.7011,-1552.0343,-1101.3762,10.57,15.95,
   [[.77,9.96,.19,10.23,-4.60],[16.55,29.01,16.39,29.58,4.60]],
   [[.041,0,.045,-1,1],[29.732,-.72,.066,1,0]])
 // Pier 51 to Christopher
 crossing(-1519.139,-1005.8749,-1492.7316,-1023.2056,10.03,16.7,
   [[.66,9.43,.09,9.99,-4.6],[17.3,30.65]],
   [[.009,0,.027,-1,1],[31.552,0,.131,1,0]],true)
 crossing(-1509.2395,-990.9427,-1481.6604,-1006.2916,9.78,16.65,
   [[.73,9.18],[17.25,30.81,16.99,32.67,4.6]],
   [[-.011,-.86,.057,-1,0],[31.573,.25,.183,1,0]],true)
 crossing(-1397.3748,-790.6747,-1369.7411,-806.1005,9.65,16.27,
   [[.57,9.05,.22,9.5,-4.6],[16.87,31.04]],
   [[-.02,0,0,-1,1],[31.661,0,-.009,1,1]],true)
 crossing(-1388.0058,-773.8428,-1360.1168,-789.0716,9.6,16.23,
   [[.57,9],[16.83,31.15,16.43,31.46,4.6]],
   [[-.02,-.3,0,-1,0],[31.764,0,-.007,1,1]],true)
 crossing(-1319.8582,-649.7537,-1292.96,-664.6566,10.17,16.67,
   [[.61,9.57,.26,9.99,-4.6],[17.27,29.97]],
   [[.009,0,-.005,-1,1],[30.998,-.85,-.365,1,0]],true)
 crossing(-1311.6371,-634.7943,-1282.861,-650.5983,10.4,16.38,
   [[.57,9.8],[16.98,31.79,16.53,32.04,4.6]],
   [[-.015,0,0,-1,1],[32.476,1.2,-.165,1,0]],true)
 // Clarkson to Houston
 crossing(-1246.9314,-514.6016,-1218.074,-529.3778,10.66,17.08,
   [[.71,10.06,.13,10.4,-4.6],[17.68,31.78]],
   [[.029,0,.04,-1,1],[32.404,0,.008,1,1]],true)
 crossing(-1231.4148,-487.114,-1203.2144,-501.595,10.12,16.59,
   [[.67,9.52],[17.19,30.9,16.83,31.75,4.6]],
   [[0,0,.038,-1,1],[31.68,0,.079,1,1]],true)
 crossing(-1183.5894,-397.6324,-1155.4535,-412.4765,10.47,17.07,
   [[.59,9.87,.21,10.6,-4.6],[17.67,31.12]],
   [[-.01,0,0,-1,1],[31.825,.05,.047,1,1]],true)
 crossing(-1173.6217,-378.8941,-1144.7443,-393.8303,10.56,17.63,
   [[.66,9.96],[18.23,31.84,17.98,32.35,4.6]],
   [[.023,0,.02,-1,1],[32.482,0,.033,1,1]],true)
 // The southern approaches to Canal
 crossing(-1095.1329,-235.1174,-1067.6433,-249.4324,10.26,16.33,
   [[.67,9.66,.15,10.15,-4.6],[16.93,30.35,16.54,32.64,4.6]],
   [[.019,-.3,.027,-1,0],[30.966,.05,.004,1,1]],true)
 crossing(-1072.4651,-185.2492,-1040.6662,-200.0369,13.64,20.09,
   [[.71,13.04,.01,13.36,-4.6],[20.69,34.34,20.3,35.85,4.6]],
   [[.16,0,0,-1,1],[35.029,-.45,.048,1,0]],true,-3.08)
 crossing(-1004.1581,-64.3677,-973.7044,-79.4727,10.3,17.59,
   [[.64,9.7,.16,10.04,-4.6],[18.19,33.31,17.85,33.89,4.6]],
   [[.08,0,0,-1,1],[33.999,0,.038,1,1]],true,-3.59)
 crossing(-860.468,225.7172,-828.8747,211.8926,10.39,18.21,
   [[.63,9.79,.28,10.13,-4.6],[18.81,33.71,18.34,33.92,4.6]],
   [[.024,0,-.005,-1,1],[34.382,.85,-.047,1,0]],true)
 // Watts and Vestry
 crossing(-827.9243,297.3298,-798.349,284.4861,10.77,17.3,
   [[.63,10.17,.15,10.55,-4.6],[17.9,31.57]],
   [[-.003,0,.019,-1,1],[32.213,0,.08,1,1]],true)
 crossing(-819.1176,316.7139,-789.5739,304.0025,10.58,17.04,
   [[.66,9.98],[17.64,31.55,17.24,32.18,4.6]],
   [[.015,0,.021,-1,1],[32.145,.25,0,1,1]],true)
 crossing(-759.7407,451.322,-730.1885,438.4229,10.57,16.77,
   [[.62,9.97,.23,10.31,-4.6],[17.37,31.6,16.97,32.08,4.6]],
   [[.003,0,.013,-1,1],[32.233,0,.029,1,1]],true)
 // Laight to Harrison
 crossing(-739.203,498.6757,-709.5739,485.9612,10.41,17.13,
   [[.59,9.81,.15,10.21,-4.6],[17.73,31.57]],
   [[-.037,0,.018,-1,1],[32.227,0,-.067,1,1]],true)
 crossing(-730.4363,517.8598,-701.018,505.4714,10.17,16.98,
   [[.62,9.57],[17.58,31.27,17.19,31.93,4.6]],
   [[-.037,0,.031,-1,1],[31.934,0,-.027,1,1]],true)
 crossing(-650.1439,702.394,-620.3333,689.9073,10.15,17.36,
   [[.58,9.55,.21,10.05,-4.6],[17.96,31.68]],
   [[-.015,1.18,.006,-1,0],[32.326,1.1,.073,1,0]],true)
 crossing(-639.8956,726.5939,-609.618,713.7719,10.61,17.88,
   [[.61,10.01],[18.48,32.23,17.87,32.85,4.6]],
   [[.015,0,0,-1,1],[32.864,.15,.062,1,1]],true)
 crossing(-595.0773,835.2869,-564.0356,821.5945,10.63,20.2,
   [[.63,10.03,.33,10.58,-4.6],[20.8,33.34]],
   [[-.021,0,-.024,-1,1],[33.94,-.8,0,1,0]],true)
 crossing(-585.5002,858.499,-553.4893,845.0529,10.74,20.5,
   [[.6,10.14],[21.1,33.96,20.69,35.01,4.6]],
   [[.01,0,0,-1,1],[34.663,.25,-.144,1,0]],true)
 // Chambers to Murray
 crossing(-513.583,1044.9276,-469.2003,1043.7921,14.67,26.5,
   [[1.42,14.07,.33,14.4,-4.6],[27.1,43.68,29,45.01,4.6]],
   [[.002,0,.368,-1,0],[44.307,.91,-.065,1,0]],true)
 crossing(-490.1641,1104.1452,-447.4529,1097.5638,13.67,27.16,
   [[.98,13.07,-.75,12.86,-4.6],[27.76,42.56]],
   [[-.006,0,.229,-1,0],[43.226,.05,.109,1,1]],true)
 crossing(-482.3722,1124.136,-438.8749,1117.5956,14.46,24.18,
   [[1.11,13.86],[24.78,43.3,24.87,44.33,4.6]],
   [[-.002,0,.232,-1,0],[44.137,-.9,-.346,1,0]],true)
 crossing(-439.5996,1233.6915,-398.0975,1218.6121,21.22,29.27,
   [[.63,20.62,.32,20.95,-4.6],[29.87,43.52]],
   [[.003,0,-.016,-1,1],[44.174,0,.05,1,1]],true)
 crossing(-429.6083,1258.3667,-388.076,1242.6573,14.75,22.65,
   [[.62,14.15],[23.25,43.62,22.88,44.09,4.6]],
   [[.002,0,.012,-1,1],[44.264,.95,-.038,1,0]],true)
 // Vesey to Albany. The eastern landings at Vesey and Liberty meet the plaza 7 mm above the sidewalk datum.
 crossing(-379.9772,1391.8112,-339.1839,1385.9308,14.98,25.63,
   [[.93,14.38,.29,14.34,-4.6],[26.23,40.49]],
   [[-.049,.3,-.325,-1,0],[41.169,.05,.086,1,1]],true)
 crossing(-372.2006,1414.0289,-333.561,1410.0524,14.48,24.57,
   [[1.02,13.88],[25.17,38.07,25.23,39.07,4.6]],
   [[-.073,-.4,.193,-1,0],[38.678,-.1,-.006,1,1,1]],true)
 crossing(-273.9503,1669.1206,-230.0577,1665.4811,21.49,28.38,
   [[1.32,20.89,-1.2,20.39,-4.6],[28.98,42.57,29.35,45.43,4.6]],
   [[-.162,-.45,.331,-1,0],[44.041,0,.386,1,0,1]],true)
 crossing(-219.3319,1814.3104,-182.0005,1793.5582,17.22,26.77,
   [[1.05,16.62,1.24,18.36,-4.6],[27.37,41.56]],
   [[.004,0,-.205,-1,0],[42.71,0,-.243,1,0]],true)
 crossing(-212.8366,1835.74,-175.9898,1815.1246,18.13,26.59,
   [[.67,17.53],[27.19,41.2,25.45,41.63,4.6]],
   [[.016,.9,-.125,-1,0],[41.981,.9,-.189,1,0]],true)
 // Northern Chelsea crossings
 crossing(-2295.1968,-2661.2521,-2263.6649,-2668.8758,10.78,17.57,
   [[.74,10.18,.15,10.53,-4.6],[18.17,31.94]],
   [[.051,.1,.05,-1,1],[32.576,0,-.016,1,1]],true)
 crossing(-2288.1725,-2637.4853,-2257.3937,-2646.7355,10.5,16.68,
   [[.6,9.9],[17.28,31.48,16.85,32.15,4.6]],
   [[-.007,0,-.006,-1,1],[32.104,.95,-.012,1,0]],true)
 crossing(-2148.3869,-2234.5191,-2127.0768,-2252.4683,10.13,16.71,
   [[.53,9.53,.16,9.96,-4.6],[17.31,26.76,16.98,26.77,4.6]],
   [[-.223,.25,-.035,-1,1],[27.844,1.2,-.565,1,0]],true)
 crossing(-1932.3208,-1962.7072,-1906.877,-1973.5167,10.68,15.42,
   [[.61,10.08,.14,10.49,-4.6],[16.02,27,16.2,28.28,4.6]],
   [[-.025,0,.031,-1,1],[27.655,0,.025,1,1]],true)
 crossing(-1856.114,-1797.223,-1832.2688,-1807.9226,10.77,16.29,
   [[.63,10.17,.21,10.81,-4.6],[16.89,25.47,15.97,25.91,4.6]],
   [[.019,0,.005,-1,1],[26.128,1.14,.017,1,0]],true)
 crossing(-1826.0737,-1729.6982,-1800.8664,-1739.6186,11.77,16.89,
   [[.73,11.17,.23,11.51,-4.6],[17.49,26.35,17.22,27.09,4.6]],
   [[-.009,0,.104,-1,1],[27.074,0,.123,1,1]],true)
 // West 30th to 54th. Use both 42nd Street approaches around the ferry turn.
 crossing(-2305.3454,-2722.5488,-2270.501,-2727.1332,10.29,20.61,
   [[.67,9.69,.62,10.55,-4.6],[21.21,34.36,19.84,34.35,4.6]],
   [[-.037,0,-.075,-1,1],[35.19,.33,-.123,1,0]],true)
 crossing(-2359.5982,-3522.3472,-2319.6857,-3522.4233,13.62,24.24,
   [[1.03,13.02,.23,13.68,-4.6],[24.84,39.19,24.26,39.66,4.6]],
   [[.159,.63,.189,-1,0],[39.827,1.27,.058,1,0]],true)
 crossing(-2363.4675,-3678.938,-2324.2305,-3678.7035,10.54,23.48,
   [[1.26,9.94],[24.08,38.38,22.72,38.41,4.6]],
   [[.514,.63,.144,-1,0],[39.385,-.72,-.199,1,0]],true)
 crossing(-2358.8442,-3708.4162,-2319.5836,-3710.2377,16.53,24.48,
   [[1.06,15.93,1.33,18.25,-4.6],[25.08,38.65]],
   [[-.257,1,-.208,-1,0],[39.307,-.82,-.136,1,0]],true)
 crossing(-2341.0466,-3792.4406,-2302.0198,-3791.3084,20.68,25.96,
   [[1.17,20.08,1.55,21.89,-4.6],[26.56,38.33,24.24,38.72,4.6]],
   [[.049,-.2,-.254,-1,0],[39.06,-.72,-.159,1,0]],true)
 crossing(-2320.9134,-3850.7636,-2287.3829,-3852.7386,13.58,19.45,
   [[1.34,12.98,1.91,13.54,-4.6],[20.05,32.21,17.87,31.67,4.6]],
   [[-.003,0,-.333,-1,0],[33.23,.877,-.313,1,0]],true)
 crossing(-2311.4844,-4010.7503,-2276.686,-4013.5771,13.45,20.49,
   [[.68,12.85,.23,13.5,-4.6],[21.09,34.28,20.13,34.56,4.6]],
   [[.067,1.1,-.019,-1,0],[34.889,.98,-.005,1,0]],true)
 crossing(-2321.6924,-4168.8497,-2286.4032,-4171.9988,13.73,20.47,
   [[.64,13.13,.21,13.84,-4.6],[21.07,34.66,20.25,34.98,4.6]],
   [[.004,1.18,-.022,-1,0],[35.267,1.58,-.007,1,0]],true)
 crossing(-2331.6358,-4328.1088,-2296.1597,-4330.4215,13.12,20.3,
   [[.63,12.52,.28,13.38,-4.6],[20.9,34.83,20.03,35.06,4.6]],
   [[.022,0,.002,-1,1],[35.503,.73,-.043,1,0]],true)
 crossing(-2341.8372,-4487.8314,-2306.4231,-4489.45,13.71,20.61,
   [[.65,13.11,.26,13.94,-4.6],[21.21,34.3,20.52,34.71,4.6]],
   [[.014,0,.016,-1,1],[35.444,-.07,-.362,1,0]],true)
 crossing(-2355.7063,-4645.8212,-2316.18,-4648.8128,17.48,24.44,
   [[.71,16.88,.28,17.41,-4.6],[25.04,38.76,24.27,39.01,4.6]],
   [[-.017,0,.068,-1,0],[39.395,1.17,-.035,1,0]],true)
 if(k.shared)k.shared.westCrossings=west
 function crossingsFor(c){return west.get(key(c.x,c.z))}
 // At four west landings OTI shows a paved fan where the older survey
 // stops at the outer cycle path. Preserve the full south ramp. In the
 // remaining northern half, use the real oblique curb as the front edge.
 const northFill=new Map([
    [-2359.5982,[-4.08,.025,.103]],[-2358.8442,[-4.64,-.013,-.22]],
    [-2320.9134,[-4.945,.008,-.333]],[-2355.7063,[-3.68,.026,.093]]
 ])
 function landingFan(c,g,q){
   const [lo,d,m]=northFill.get(q.x)
   const v0=-clearHalf,v1=-.10,v=(v1+v0)*.5,s=(v1-v0)*.5/clearHalf
   const point=(a,b)=>q.point(a+d+m*(v+b*s),v+b*s)
   const local=(x,z)=>{
      const [u,t]=q.local(x,z)
      return [u-d-m*t,(t-v)/s]
   }
   return cutPassage(c,g,{lo,hi:0,point,local},true)
 }
 function landings(c,returns){
   // Remove only superseded returns. A perpendicular side street can
   // still have an intact crossing a few metres beyond the east curb.
   for(const q of crossingsFor(c)||[])if(q.replace){
     for(let n=returns.length-1;n>=0;n--){
       const r=returns[n],[u,v]=q.local(r.x,r.z)
       if(Math.abs(v)>6.23||Math.min(Math.abs(u),Math.abs(u-q.L))>2.55)continue
       if(Math.abs(q.a*r.i+q.b*r.j)>.65)returns.splice(n,1)
     }
   }
   for(const q of crossingsFor(c)||[])for(const [u,v,m,side,style,plaza] of q.ramps){
     const [x,z]=q.point(u,v)
     const shared=Math.min(Math.abs(x-160*Math.round(x/160)),Math.abs(z-160*Math.round(z/160)))<2.67
     if(shared?(Math.abs(c.x+80-x)>82.67||Math.abs(c.z+80-z)>82.67):key(x,z)!==key(c.x,c.z))continue
     const size=[.855,1.033][style],s=side/Math.hypot(1,m)
     const i=(q.a+m*q.b)*s,j=(q.b-m*q.a)*s
     returns.push({x,z,a:j/size,b:-i/size,i,j,shared,style,plaza,palette:panelColour(x+i*.88,z+j*.88),square:size*size})
   }
 }
 // Split the archived polygons themselves, including their vertical
 // sides. The resulting surfaceGrid governs walking and paint as well
 // as rendering. Other tiles retain the original data and spatial key.
 let clipFlags=new Uint8Array(0)
 function cutPassage(c,src,q,apron=false){
   const {lo,hi,point,local}=q
   const planes=[[1,0,-lo],[-1,0,hi],[0,1,clearHalf],[0,-1,clearHalf]]
   const distance=(p,r)=>p[0]*r[0]+p[1]*r[1]+r[2]
   const interpolate=(p,r,t)=>[p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t]
   function append(p,[u,v]){
     const [x,z]=point(u,v)
     p.push((x-c.x)*100,(z-c.z)*100)
     return p.length/2-1
   }
   function split(poly,plane){
     const inside=[],out=[]
     let old=poly.at(-1),f=distance(old,plane)
     for(const cur of poly){
       const g=distance(cur,plane)
       if(f*g<0){
         const p=interpolate(old,cur,f/(f-g))
         inside.push(p);out.push(p)
       }
       if(g>=0)inside.push(cur)
       if(g<=0)out.push(cur)
       old=cur;f=g
     }
     return [inside,out]
   }
   function copy(poly,p,ids){
     if(poly.length<3)return
     const first=p.length/2
     for(const pt of poly)append(p,pt)
     const [x,y]=poly[0]
     for(let j=2;j<poly.length;j++){
       const [a,b]=poly[j-1],[d,e]=poly[j]
       if((b-y)*(d-x)-(a-x)*(e-y)>1.e-8)ids.push(first,first+j-1,first+j)
     }
   }
   const walls=[[],[]]
   const layers=src.map(([kind,raw,I,S])=>{
     if(![0,1,8,11].includes(kind))return [kind,raw,I,S]
     // A refuge clips a few square metres of a 160 m tile. Classify
     // each vertex once against its four sides. Re-evaluate the local
     // position only for the handful of faces that touch the aperture.
     // A shared outside bit reproduces the former inclusive plane test.
     const p=raw.slice(),n=raw.length/2
     if(clipFlags.length<n)clipFlags=new Uint8Array(Math.max(1024,n*2))
     const outside=clipFlags
     const at=i=>local(c.x+raw[2*i]*.01,c.z+raw[2*i+1]*.01)
     const {a:dx,b:dz,x:X,z:Z}=q
     for(let i=0;i<n;i++){
       let u,v
       if(dx!==undefined){
         // Rigid median frame. Avoid constructing a point for every
         // vertex of an entire park tile. Aprons can use a skew frame.
         const x=c.x+raw[i*2]*.01-X,z=c.z+raw[i*2+1]*.01-Z
         u=x*dx+z*dz;v=z*dx-x*dz
       }else{
         const pt=at(i)
         u=pt[0];v=pt[1]
       }
       outside[i]=(u<=lo?1:0)|(u>=hi?2:0)|(v<=-clearHalf?4:0)|(v>=clearHalf?8:0)
     }
     let ids,edges
     for(let j=0;j<I.length;j+=3){
       const a=I[j],b=I[j+1],d=I[j+2]
       if(outside[a]&outside[b]&outside[d]){
         if(ids)ids.push(a,b,d)
         continue
       }
       if(!ids)ids=I.slice(0,j)
       let poly=[at(a),at(b),at(d)]
       const pieces=[]
       for(const line of planes){
         const [kept,out]=split(poly,line)
         if(kept.length<3){poly=null;break}
         if(out.length>=3)pieces.push(out)
         poly=kept
       }
       if(!poly){ids.push(a,b,d);continue}
       for(const piece of pieces)copy(piece,p,ids)
       if(kind===0)continue
       for(let i=0;i<poly.length;i++){
         const [u,v]=poly[i],[U,V]=poly[(i+1)%poly.length]
         if(Math.abs(v-V)>1.e-6||Math.abs(Math.abs(v)-clearHalf)>1.e-6)continue
         if(Math.abs(u-U)>.0001)walls[v<0?0:1].push([Math.min(u,U),Math.max(u,U),kind])
       }
     }
     // Retain the part of each previous side outside the cutout.
     for(let j=0;j<S.length;j+=2){
       const a=S[j],b=S[j+1]
       if(outside[a]&outside[b]){
         if(edges)edges.push(a,b)
         continue
       }
       if(!edges)edges=S.slice(0,j)
       const A=at(a),B=at(b)
       let l=0,r=1
       for(const line of planes){
         const u=distance(A,line),v=distance(B,line)
         if(u<=0&&v<=0){r=-1;break}
         if(u<0)l=Math.max(l,u/(u-v))
         if(v<0)r=Math.min(r,u/(u-v))
       }
       if(l>=r){edges.push(a,b);continue}
       if(l>1.e-8)edges.push(a,append(p,interpolate(A,B,l)))
       if(r<.99999999)edges.push(append(p,interpolate(A,B,r)),b)
     }
     return [kind,p,ids||I.slice(),edges||S.slice()]
   })
   // Grass and stone can overlap on a median. Keep only the highest
   // exposed return at each position, avoiding coplanar vertical faces.
   for(let side=0;side<2;side++){
     const segments=walls[side],v=side?clearHalf:-clearHalf
     if(apron)segments.push([lo,hi,1])
     const ends=segments.flatMap(([l,r])=>[l,r]).sort((a,b)=>a-b)
     for(let i=1;i<ends.length;i++){
       const u=ends[i-1],U=ends[i],mid=(u+U)*.5
       if(U-u<.0002)continue
       const kind=[8,11,1].find(k=>segments.some(([l,r,s])=>k===s&&mid>=l&&mid<=r))
       if(!kind)continue
       if(apron&&segments.slice(0,-1).some(([l,r])=>mid>=l&&mid<=r))continue
       const [,p,,edges]=layers.find(g=>g[0]===kind)
       const a=append(p,[u,v]),b=append(p,[U,v])
       if(side)edges.push(a,b);else edges.push(b,a)
     }
   }
   // Six independent panels avoid a discontinuity in the warning dots
   // at either the longitudinal or transverse centreline.
   const [,p,ids,edges]=layers.find(g=>g[0]===(apron?1:0))
   if(apron){
     // These two landings occupy the narrow gap between the bike
     // path pavement and the curb. Their flares use the same ramp
     // planes as the pre-existing sidewalk corners.
     copy([[lo,-clearHalf],[lo,clearHalf],[hi,clearHalf],[hi,-clearHalf]],p,ids)
     edges.push(append(p,[hi,clearHalf]),append(p,[hi,-clearHalf]))
     return layers
   }
   const limits=[[q.a,-q.b,q.x-c.x],[-q.a,q.b,c.x+160-q.x],
     [q.b,q.a,q.z-c.z],[-q.b,-q.a,c.z+160-q.z]]
   for(const u of [lo,hi])for(let i=-1;i<=1;i++){
     const l=Math.min(u,(lo+hi)*.5),r=Math.max(u,(lo+hi)*.5)
     const v=(i-.5)*1.476,V=(i+.5)*1.476
     let poly=[[l,v],[l,V],[r,V],[r,v]]
     for(const plane of limits){
       if(poly.length<3)break
       poly=split(poly,plane)[0]
     }
     copy(poly,p,ids)
   }
   return layers
 }
 // The two mid-block crossings on West 42nd Street. Each signal has
 // one vehicle indication, one countdown and no intersection blades.
 // Rails and temporary planters outside the painted arms keep their place.
 const mid42={
    '-640':{
       signals:[[-542.94102,-3815.58893],[-530.80805,-3799.17743]],
       curbs:[[-537.35619,-3815.04963,.05585,-1],[-536.39391,-3799.73371,.06610,1]],
       modules:[-2,-1,0,1,2]
    },
    '-1120':{
       signals:[[-1119.5853,-3779.5393],[-1109.8736,-3762.4346]],
       curbs:[[-1115.23665,-3779.05847,.06465,-1],[-1114.22561,-3762.96806,.04828,1]],
       modules:[-1,0,1]
    }
 }
 // The former roadway south of Vanderbilt Plaza is now a continuous
 // sidewalk. Replace its last asphalt mouth with a true zero-grade
 // landing. The old street beneath the plaza remains untouched.
 const E42=new WeakMap()
 function terminalGround(c){
   const {g,d}=c.data
   if(!d?.f||!d?.m||!g)return
   const north=c.z===-4000
   const C=.99803207957,S=.06270540765
   const point=(u,v)=>[-83.56285855+C*u+S*v,-3912.32478862-S*u+C*v]
   // The 2025 south plaza also covers the old curb return. Move
   // the ramp to the actual edge of the granite, before the posts.
   let paved=E42.get(g)
   if(!paved){
     const center=north?-67.12:.37,scale=(north?8.31:5.16)/clearHalf
     const dir=north?1:-1
     paved=cutPassage(c,g,{
       lo:north?59.98:-90.19,hi:north?67.675:-85.206,
       point:(a,b)=>point(center-dir*b*scale,dir*a),
       local:(x,z)=>{
         x+=83.56285855;z+=3912.32478862
         return [dir*(x*S+z*C),dir*(center-x*C+z*S)/scale]
       }
     },true)
     E42.set(g,paved);E42.set(paved,paved)
   }
   if(g!==paved){c.data={...c.data,g:paved};c.groundAt=null}
   const [x,z]=north?point(-77.48,67.02):point(-54.91,85.99)
   if(d.f.some(q=>q[2]==='signal'&&Math.abs(q[0]-x)<.002))return
   const toward=north?-3.078846:.062747
   const head=[[north?1.633543:-1.50805],'','',toward,toward,0,0,'',0,'midblock']
   const f=d.f.concat([[x,z,'signal',north?.062747:-3.078846,head]])
   // Both wide stripes have a single survey axis. Give pedestrians
   // the same clear span and approach as the painted arm.
   let m=d.m
   if(!north){
     m=m.filter(q=>q[2]!==0||Math.abs((q[0]+83.56285855)*C-(q[1]+3912.32478862)*S+4.66)>.06||
         Math.abs((q[0]+83.56285855)*S+(q[1]+3912.32478862)*C-76.35)>.06)
     for(const [name,u,v,L,W] of [['Vanderbilt42',-66.26,76.4675,20.532,16.47],['Pershing42',1.5,76.725,18.624,16.28]]){
       const n=Math.round(W/.9144),lines=[]
       for(let i=0;i<=n;i++)lines.push([0,W*(i/n-.5),L,.3048])
       m.push([...point(u,v),0,15080.497536,L*100,W*100,0,{priority:true,name,lines}])
     }
   }
   c.data={...c.data,d:{...d,m,f}}
 }
 // Fifth at the Met, looking south across the east end of the 79th
 // Street transverse. The 2024 split zebra runs nearly due +Z in this
 // frame. Its western stripes follow the older section of straight curb.
 // The short extensions on the eastern side fit the two curved returns.
 const metIsland=new WeakMap()
 const metArm={
   x:-587.7081,z:-6805.705,a:0,b:1,L:19.388,lo:7.025,hi:9.783,axis:'Z',
   ramps:[[0,0,.184,-1],[19.388,0,-.081,1]],
   point:(u,v)=>[-587.7081-v,-6805.705+u],
   local:(x,z)=>[z+6805.705,-587.7081-x]
 }
 const metPassages=[metArm]
 function metGround(c){
   const {d,g}=c.data
   if(!d?.m||!g)return
   const i=d.m.findIndex(q=>q[2]===0&&q[4]===380&&q[5]===1219&&Math.abs(q[0]+576)<4)
   if(i<0)return
   let carved=metIsland.get(g)
   if(!carved){
      carved=cutPassage(c,g,metArm)
      metIsland.set(g,carved);metIsland.set(carved,carved)
   }
   // The wider north zebra follows the approach stop bar. Retire
   // both narrow diagonal arms and the lane dash across the new line.
   const m=d.m.slice(),q=m[i]=m[i].slice()
   q[0]-=.02572;q[1]-=.40919;q[4]=581.4
   const rows=m.filter(([x,z,t,a])=>!(x>-635&&x< -580&&z> -6805&&z< -6789&&
     (a===-22697||a===-10346||t===3&&(a===15749||a===16595||a===17445))))
   const {x,z,L}=metArm,y=z+L*.5,lines=[]
   function stripe(at,lo=-591.016,hi=-582.819,w=.3048){
     lines.push([(lo+hi)*.5-x,at-y,hi-lo,w])
   }
   for(let n=0;n<9;n++)stripe(-6805.19+n*.795)
   stripe(-6805.99,-586.288);stripe(-6806.79,-584.777);stripe(-6807.59,-584.037)
   for(let n=0;n<12;n++)stripe(-6795.765+n*.812)
   stripe(-6786.021,-584.437)
   // Eastbound vehicles now stop on the transverse side of the refuge.
   lines.push([-595.415-x,-6791.555-y,.6096,8.824])
   rows.push([x,y,0,Math.PI*5000,820,L*100,0,{priority:true,lines,refuge:metArm}])
   c.data={...c.data,g:carved,d:{...d,m:rows}}
   c.groundAt=null
 }
 // The two 86th Street Transverse mouths flare into Fifth. At the
 // north arm the archived sidewalk follows the lawn all the way to
 // its corner. OTI shows an apron behind the zebra, before the elm.
 // Widen that return only. The south arm meets the museum's +7 mm
 // plaza. Share its edge with the asphalt to close the grass sliver.
 const mouth86=new WeakMap()
 const station86=(u,v)=>[-83.56285855+.99803207957*u+.06270540765*v,
                           -3912.32478862-.06270540765*u+.99803207957*v]
 function flares86(c,g){
   const road=g.findIndex(q=>q[0]===0),walk=g.findIndex(q=>q[0]===1)
   const plaza=g.find(q=>q[0]===5)?.[1]
   if(road<0||walk<0||!plaza)return
   const pavement=g[walk],surface=g[road],P=pavement[1],ground=surface[1]
   const find=(p,x,z)=>{
     for(let i=0;i<p.length;i+=2)if(p[i]===x&&p[i+1]===z)return i/2
     return -1
   }
   const start=find(P,2376,7962)
   const end=pavement[3].findIndex((v,n)=>n%2&&v===start)
   const top=find(P,2624,14364),bottom=find(plaza,1834,15162)
   if(end<0||top<0||bottom<0)return
   const side=pavement[3][end-1]
   const v=P.slice(),t=pavement[2].slice(),e=pavement[3].slice(),p=ground.slice()
   const push=(x,z)=>{v.push(x,z);return v.length/2-1}
   const a=start*2,s=side*2
   const b=push(v[a]+(v[s]-v[a])*.0849,v[a+1]+(v[s+1]-v[a+1])*.0849)
   const step=(u,h)=>{
     const [x,z]=station86(u,h)
     return push((x-c.x)*100,(z-c.z)*100)
   }
   const west=step(-324.88,-3394.80565),bend=step(-323.942,-3392.567)
   t.push(start,west,bend,start,bend,b)
   e[end]=b;e.push(b,bend,bend,west,west,start)
   const join=(x,z,q,j)=>{
     const i=find(p,x,z)*2
     if(i>=0){p[i]=q[2*j];p[i+1]=q[2*j+1]}
   }
   join(1830,15161,plaza,bottom)
   join(2934,15486,plaza,bottom+1)
   join(2341,14310,P,top+1)
   join(2721,14377,P,top)
   join(2871,14384,P,top-1)
   const out=g.slice()
   out[road]=[0,p,surface[2],surface[3]]
   out[walk]=[1,v,t,e]
   return out
 }
 function upperGround(c){
   const {d,g}=c.data
   if(!window.CityTransverse?.east84||!d?.m||!g||d.m.some(q=>q[7]?.mouth86))return
   let carved=mouth86.get(g)
   if(!carved){
     carved=flares86(c,g)
     if(!carved)return
     mouth86.set(g,carved);mouth86.set(carved,carved)
   }
   // The south sidewalk at the northern mouth turns around an elm and
   // a signal pole on a narrow elbow. Keep each direction on its own
   // side of that bend until both reach the through path along Fifth.
   const elbow=(start,u,v)=>{
     const row=start.map(([s,t])=>station86(s,t))
     for(let i=0;i<22;i++)row.push(station86(u+.019*i,v+i))
     return row
   }
   const turns=[
     elbow([[-322.26,-3393.57],[-321.71,-3393.12],[-320.86,-3392.92],
       [-320.06,-3392.71],[-319.585,-3392.265],[-319.293,-3391.608]],-319.206,-3390.72),
     elbow([[-321.19,-3393.932],[-320.59,-3393.758],[-319.97,-3393.604],
       [-319.48,-3393.312],[-318.914,-3392.913],[-318.631,-3392.251]],-318.417,-3391.339)]
   // Shift away from the benches and wall on the north side. Keep
   // a full lane of elbow room between the wall and the mature elms.
   for(const side of [1,-1]){
     const u=-320.586+side*.456
     const line=[station86(u-1.226,-3406.08),station86(u-.729,-3406.59),station86(u-.207,-3407.215)]
     for(let i=0;i<23;i++)line.push(station86(u-.006*i,-3408.02-i))
     turns.push(line)
   }
   const m=d.m.map(q=>{
     if(q[2]!==0)return q
     const south=q[3]===-12261&&q[5]===720
     if(!south&&!(q[3]===-17154&&q[5]===744))return q
     const at=south?station86(-322.47,-3325.664):station86(-321.99,-3399.854)
     return [...at,0,15080.497536,375,902,0,{priority:true,mouth86:south?84:85,elbow:south?null:turns}]
   })
   c.data={...c.data,g:carved,d:{...d,m}}
   c.groundAt=null
 }
 // The two park passes can cut the same corner in sequence. A
 // separate cache in each pass recognises only its own output.
 // Remember the combined result so a repeat upload cannot cut it again.
 const finishedDrives=new WeakSet()
 function prepareGround(c){
   if(c.x===-640&&c.z===-7360)upperGround(c)
   secondAvenue(c)
   overpasses(c)
   // The terminal landing replaces the fixture array. Fit it before
   // caching the Vanderbilt crossings so a repeat ground build cannot
   // append a second copy of the N43 bars on top of the original.
   if(c.x===-160&&(c.z===-3840||c.z===-4000))terminalGround(c)
   window.PriorityCrossings?.prepare(c)
   if(!finishedDrives.has(c.data)){
     const input=c.data
     window.ParkDrive?.prepare?.(c)
     window.CityDrivePaint?.prepare?.(c,cutPassage)
     if(c.data!==input&&window.ParkDrive&&window.CityDrivePaint)finishedDrives.add(c.data)
   }
   if(c.x===-640&&c.z===-6880)metGround(c)
   if(c.x===-480&&c.z===-2560)window.Landmarks?.west24Plaza?.journey?.(c)
   if((c.x>=-320&&c.x<=160)&&c.z>=-480&&c.z<=0)window.SohoStreet?.prepare(c)
   // Copy only the affected tile. Retain the south lamp beyond the
   // accessible opening and avoid duplicate masts on subsequent uploads.
   const crossing=c.z===-3840&&mid42[c.x]
   if(crossing&&c.data?.d?.f){
      const d=c.data.d,[north,south]=crossing.signals
      if(!d.f.some(row=>row[2]==='signal'&&row[0]===north[0])){
         const m=(dir,across)=>[[dir],'','',across,across,0,0,'',0,'midblock']
         const f=d.f.concat([
            [...north,'signal',.062747,m(1.633543,-3.078846)],
            [...south,'signal',-3.078846,m(-1.50805,.062747)]
         ])
         for(let j=0;j<d.f.length;j++){
            const [x,z,type,...rest]=d.f[j]
            if(x===-1112.41&&z===-3762.47&&type==='lamp')f[j]=[-1106.7417,-3762.6614,type,...rest]
         }
         c.data={...c.data,d:{...d,f}}
      }
   }
   const surveys=crossingsFor(c),base=c.data?.g
   if(!surveys||!base)return
   let g=prepared.get(base)
   if(!g){
     g=base
     for(const q of surveys){
       if(northFill.has(q.x)&&key(q.x,q.z)===key(c.x,c.z))g=landingFan(c,g,q)
       if(q.apron&&key(q.x,q.z)===key(c.x,c.z)){
         g=cutPassage(c,g,{...q,lo:q.apron,hi:q.ramps[0][0]},true)
       }
       if(!q.cells.has(key(c.x,c.z)))continue
       g=cutPassage(c,g,q)
     }
     prepared.set(base,g);prepared.set(g,g)
   }
   if(base!==g){c.data={...c.data,g};c.groundAt=null}
   // Retain the furniture records on their own verge or refuge.
   // Shift the four baskets and the Albany lamp clear of the new
   // paint. Copies are local to this tile and survive repeat builds.
   const d=c.data.d
   if(d?.f){
     let f
     for(let j=0;j<d.f.length;j++){
       const [x,z,type,...rest]=d.f[j]
       let next
       if(type==='bin'){
         if(x===-513.54&&z===1046.57)next=[-513.037,1048.295]
         if(x===-440.13&&z===1233.88)next=[-440.894,1238.405]
         if(x===-1842.01&&z===-1803.50)next=[-1840.825,-1800.083]
         if(x===-1811.08&&z===-1735.40)next=[-1809.755,-1732.198]
       }
       if(type==='lamp'&&x===-196.82&&z===1801.61)next=[-198.675,1798.617]
       if(type==='lamp'&&x===-2336.02&&z===-3710.26)next=[-2337.081,-3714.031]
       if(next){
         f||=d.f.slice()
         f[j]=[...next,type,...rest]
       }
     }
     if(f)c.data={...c.data,d:{...d,f}}
   }
   // Replace skewed legacy crosswalks and their stop bars as a pair.
   // Retain object identity for all other rows and never mutate the
   // shared archive, since city walkers consume the same records.
   if(d?.m&&surveys.some(q=>q.replace)){
     const m=d.m.filter(([x,z,t,angle])=>{
       if(t>1)return true
       for(const q of surveys)if(q.replace){
         const [u,v]=q.local(x,z)
         if(Math.abs(v)>6.23||u<1.03||u>q.L-.81)continue
         if(Math.abs(q.a*Math.cos(angle*.0001)+q.b*Math.sin(angle*.0001))>.86)return false
       }
       return true
     })
     if(m.length!==d.m.length)c.data={...c.data,d:{...c.data.d,m}}
   }
 }
 function tactilePassage(c,geo){
   const passages=c.x===-640&&c.z===-6880&&metIsland.has(c.data.g)?
     metPassages:crossingsFor(c)||window.CityDrivePaint?.median?.(c)
   if(!passages)return
   const {position,surface,uv}=geo.attributes
   const p=position.array,s=surface.array,I=geo.index.array,visited=new Set()
   for(let i=0;i<I.length;i+=3){
     const a=I[i],b=I[i+1],d=I[i+2]
     if(s[a]!==0&&!visited.has(a))continue
     const x=(p[a*3]+p[b*3]+p[d*3])/3,z=(p[a*3+2]+p[b*3+2]+p[d*3+2])/3
     for(const q of passages){
       const [u,v]=q.local(x,z)
       if(u<=q.lo||u>=q.hi||Math.abs(v)>=clearHalf)continue
       const center=Math.round(v/1.476)*1.476,left=u<(q.lo+q.hi)*.5
       for(const j of [a,b,d]){
         const [U,V]=q.local(p[j*3],p[j*3+2])
         uv.array[2*j]=V-center;uv.array[2*j+1]=left?U-q.lo:q.hi-U
         s[j]=12.02;visited.add(j)
       }
       break
     }
   }
 }
 // At confirmed driveway interruptions, only infer where two opposite
 // sidewalk ends still face one another across continuous asphalt. These
 // are search centres in city metres. An unmatched survey pair is skipped.
 const drives=new Map()
 for(const xy of [
   [-1650.98,-11529.55],[-1558,-11523.9],[-1562.6,-11614],[-1650.1,-11516.8],
   [-1726.1,-11558.4],[-1481.45,-11573.7],[14.3,-8142.7],[141.3,-7991.1],
   [-1961.1,-5254.6],[-2111.3,-5393.3],[137.5,-8059.5],[-1940.8,-2986],
   [-2512.5,-12677.6],[406.9,-3709.3],[1842.1,48],[-2006.2,-2912.3],
   [339.2,-627.3],
 ]){
  const id=key(...xy)
  if(!drives.has(id))drives.set(id,[])
  drives.get(id).push(xy)
 }
 // a,b project the flared return onto normalized survey coordinates.
 // On a compact return use the inverse scale when sampling its footprint.
 const site=(r,u,v)=>{
   u*=r.square||1
   return [r.x+r.a*u+r.i*v,r.z+r.b*u+r.j*v]
 }
 const offset=(u,v,r)=>-(r.plaza?lip+.007:lip)*Math.max(0,Math.min(1,(depth-v)/(depth-toe),1+Math.min(v+.095,0)/.165,((r.width||wide)-Math.abs(u))/flare))
 const bed=-.1468
 function cityRamp(x,z,base=0){
   const park=base===-.173||base===-.158
   if(base!==0&&base!==-.19&&base!==.007&&!park)return base
   const list=rampsByTile.get(key(x,z))
   if(list)for(let r of list){
     let a=x-r.x,b=z-r.z
     if(park&&!r.park)continue
     const limit=r.reach||2.68
     if(Math.abs(a)>limit||Math.abs(b)>limit)continue
     const v=a*r.i+b*r.j,u=a*r.a+b*r.b
     if(base===-.19||park){
       if(v>=-.188&&v<=.22&&Math.abs(u)<=(r.width?r.width-flare:half))return bed
       continue
     }
     if(v>-.26&&v<depth){
       if((base===.007)!==!!r.plaza)continue
       let dy=offset(u,v,r)
       if(dy<0)return base+dy
     }
   }
   if(base===-.19){
     const seams=seamsByTile.get(key(x,z))
     if(seams)for(const patch of seams)if(CityGeo.contains(patch,x,z))return -.145
   }
   return base
 }
 cityRamp.version=0
 cityRamp.panels=(x,z)=>rampsByTile.get(key(x,z))
 cityRamp.lip=lip
 cityRamp.toe=toe
 cityRamp.depth=depth
 if(k.shared)k.shared.cityRamp=cityRamp
 if(k.shared)k.shared.streetSetts=coursesByTile
 function fittings(c,sides){
   const ramps=returns?returns(c,panelColour):[],drains=[],lines=returns?[]:c.data.d?.m||[]
   landings(c,ramps)
   // Follow each curb tangent independently. Keep joints at 738 mm
   // spacing and flare only the outer cheeks of a shared landing.
   function broad(x,z,angle,side,modules,plaza=false,shared=false,margin=0){
      const i=side*Math.sin(angle),j=side*Math.cos(angle)
      const width=modules.length*.738+flare+margin
      for(let n=ramps.length-1;n>=0;n--){
         if(Math.hypot(ramps[n].x-x,ramps[n].z-z)<width+.48)ramps.splice(n,1)
      }
      const r={x,z,i,j,a:j,b:-i,width,reach:Math.hypot(width,depth)+.09,style:3,large:true,plaza,shared,palette:panelColour(x+i*.88,z+j*.88)}
      // Only the nearest two pairs receive raised dome geometry.
      // The shader continues the entire field at the identical pitch.
      r.modules=shared?[]:modules.map(n=>({
         x:x+n*1.476*j,z:z-n*1.476*i,a:j,b:-i,i,j,style:3,square:1,plaza,palette:r.palette
      }))
      ramps.push(r)
      return r
   }
   window.PriorityCrossings?.fit(c,broad)
   window.CityDrivePaint?.fit?.(c,broad)
   if(c.x===-640&&c.z===-6880&&metIsland.has(c.data.g)){
     for(const [u,v,m,side] of metArm.ramps)
       broad(...metArm.point(u,v),Math.atan(m),side,[0])
   }
   if(c.x===-640&&c.z===-7360&&mouth86.has(c.data.g)){
     const A=.06274657314
     // Clear the original diagonal ramp before fitting the north
     // edge of the exit. Its flare would meet the next tactile strip.
     const [x,z]=station86(-319.84,-3330.445)
     for(let i=ramps.length-1;i>=0;i--)if(Math.hypot(ramps[i].x-x,ramps[i].z-z)<.65)ramps.splice(i,1)
     broad(...station86(-321.99,-3404.887),A+.04643,-1,[0])
     broad(...station86(-321.99,-3394.822),A+.00336,1,[0])
     broad(...station86(-322.47,-3330.916),A-.26883,-1,[0])
     broad(...station86(-322.47,-3320.434),A-.34976,1,[0],true)
   }
   const mid=c.z===-3840&&mid42[c.x]
   if(mid)for(const [x,z,angle,side] of mid.curbs)broad(x,z,angle,side,mid.modules)
   if(c.x===-160&&c.z===-4000){
     broad(-145.448876,-3840.628107,.06274657,-1,[-2,-1,0,1,2])
     broad(-77.811249,-3844.702370,.06274657,-1,[-1,0,1])
   }
   if(c.x===-160&&c.z===-3840){
     broad(-144.346201,-3823.077713,.06274657,1,[-2,-1,0,1,2])
     broad(-77.850710,-3827.309668,.06274657,1,[-2,-1,0,1,2])
   }
   if(c.x===320&&c.z===960){
      // Centre Street in front of the Brooklyn Bridge. The eastern
      // curb bends through the crossing. Fit its central tangent,
      // leaving the signal pole and the bollards on flat pavement.
      broad(355.74113,1111.45144,1.28327,-1,[-1,0,1])
      const x=365.58303,z=1113.85015,i=Math.sin(1.81831),j=Math.cos(1.81831),size=1.239
      for(let n=ramps.length-1;n>=0;n--){
         if(Math.hypot(ramps[n].x-x,ramps[n].z-z)<2.25)ramps.splice(n,1)
      }
      ramps.push({x,z,i,j,a:j/size,b:-i/size,square:size*size,style:2,palette:panelColour(x+i*.88,z+j*.88)})
      // Companion cycle returns are plain and extend the full usable
      // cycle-box width, leaving the adjacent warning fields untouched.
      for(const [x,z,angle,sign] of [[357.06002,1106.44125,1.34353,-1],[366.00711,1108.62188,1.34118,1]]){
         const i=sign*Math.sin(angle),j=sign*Math.cos(angle)
         ramps.push({x,z,i,j,a:j,b:-i,width:2.035,reach:2.88,plain:true})
      }
   }
   const drive=drives.get(key(c.x,c.z))
   // The single broad apparatus driveway at Ladder 8, North Moore.
   // Project the centre of the bay onto the unbroken curb survey. Keep
   // the same flared sidewalk mesh and collision profile as a corner
   // ramp, without a pedestrian tactile panel across the truck lane.
   if(c.x===-320&&c.z===480){
     const [,p,,edges]=sides,X=-198.10,Z=513.31,scale=2.527
     for(let i=0;i<edges.length;i+=2){
       const j=edges[i]*2,t=edges[i+1]*2
       const x=c.x+p[j]*.01,z=c.z+p[j+1]*.01
       const u=(p[t]-p[j])*.01,v=(p[t+1]-p[j+1])*.01,len=Math.hypot(u,v)
       if(len<7.61)continue
       const dx=u/len,dz=v/len,along=(X-x)*dx+(Z-z)*dz
       if(along<3.76||along>len-3.76||Math.abs((Z-z)*dx-(X-x)*dz)>.085)continue
       const sign=dx<0?-1:1
       ramps.push({x:x+dx*along,z:z+dz*along,a:dx/scale,b:dz/scale,i:-dz*sign,j:dx*sign,
         square:scale*scale,reach:4.21,plain:true})
       break
     }
   }
   const seam=(c.z===-8480||c.z===-8640)&&(c.x===160||c.x===320)
   if(!lines.length&&!drive&&!seam){
     inlets?.(c,drains,ramps)
     return {ramps,drains}
   }
   const [,p,,edges]=sides,{abs,min,max,hypot}=Math
   const layer=c.data.g.find(g=>g[0]===0)
   if(!layer)return {ramps,drains}
   // Test a point against one surface only. Reject candidates at the
   // tile boundary so their grade cannot tear across an unloaded tile.
   function inLayer(surface,x,z){
     x=(x-c.x)*100;z=(z-c.z)*100
     if(x<3||z<3||x>15997||z>15997)return false
     const [,p,I]=surface
     for(let n=0;n<I.length;n+=3){
       const a=2*I[n],b=2*I[n+1],d=2*I[n+2]
       if((p[b]-p[a])*(z-p[a+1])>(p[b+1]-p[a+1])*(x-p[a]))continue
       if((p[d]-p[b])*(z-p[b+1])>(p[d+1]-p[b+1])*(x-p[b]))continue
       if((p[a]-p[d])*(z-p[d+1])>(p[a+1]-p[d+1])*(x-p[d]))continue
       return true
     }
     return false
   }
   const fixtures=[...c.data.d?.f||[],...c.data.d?.t||[]]
   function fit(r){
     const [x,z]=site(r,0,depth*.5)
     if(ramps.some(t=>hypot(t.x+depth*.5*t.i-x,t.z+depth*.5*t.j-z)<3.68))return false
     for(let u of [-wide,wide]){
       const [X,Z]=site(r,u,-.26)
       if(abs(X-c.x-80)>79.98||abs(Z-c.z-80)>79.98)return false
     }
     for(let j=0;j<fixtures.length;j++){
       let q=fixtures[j],X=q[0]-x,Z=q[1]-z
       if(abs(X)>3||abs(Z)>3)continue
       // Keep the surveyed trunk radius plus shoulder at the narrowest
       // carriage gates. Tree-bed placement later checks this grading.
       const reach=typeof q[2]==='number'?(r.plain?min(.61,.19+q[2]*.5):.61):.33
       if(abs(X*r.a+Z*r.b)<.87+reach&&abs(X*r.i+Z*r.j)<.82+reach)return false
     }
     if(r.square){
       // Raised islands, park surfacing or overlaid paving take precedence
       // over the base sidewalk. Never cut only the hidden lower surface.
       for(const g of c.data.g)if(g[0]>=5&&g[0]!==6&&g[0]!==10){
         for(const u of [0,-.76,.76,-1.44,1.44])for(const v of [.011,.17,.66,1.16,1.86]){
           if(inLayer(g,...site(r,u,v)))return false
         }
       }
       for(const u of [0,-.75,.75]){
         if(!inLayer(sides,...site(r,u,.036))||inLayer(sides,...site(r,u,-.074)))return false
       }
       // Clear the top landing beyond the grade break as well.
       for(const u of [0,-.74,.74])if(!inLayer(sides,...site(r,u,2.19)))return false
     }
     for(let u of [0,-.76,.76,-1.47,1.47]){
       if(!inLayer(sides,...site(r,u,abs(u)>1?.61:.191))||!inLayer(sides,...site(r,u,1.864)))return false
       if(!inLayer(layer,...site(r,u,-.177)))return false
     }
     return true
   }
   const segments=[]
   for(let j=0;j<edges.length;j+=2){
     let a=edges[j]*2,b=edges[j+1]*2
     let x=c.x+p[a]*.01,z=c.z+p[a+1]*.01,u=(p[b]-p[a])*.01,v=(p[b+1]-p[a+1])*.01
     let len=Math.sqrt(u*u+v*v)
     if(len>.47)segments.push({x,z,a:u/len,b:v/len,len})
   }
   const missed=[]
   for(const [x,z,type,ang,L,W,skew] of lines){
     if(type!==0)continue
     const dx=Math.sin(ang*.0001),dz=-Math.cos(ang*.0001)
     for(let sign of [-1,1]){
       const X=x+sign*W*.005*(dx*skew*.01-dz),Z=z+sign*W*.005*(dz*skew*.01+dx)
       let best=null,score=5.38
       for(let s of segments){
         const {a,b}=s,cos=(a*dx+b*dz)*sign
         if(abs(cos)<.641)continue
         const i=cos>0?-b:b,j=cos>0?a:-a
         const side=(X-s.x)*a+(Z-s.z)*b,d=(s.x-X)*i+(s.z-Z)*j
         if(d<-.26||d>3.95||side< -1.55||side>s.len+1.55)continue
         const reach=min(1.52,s.len*.47),u=max(reach,min(s.len-reach,side)),swing=abs(u-side)
         const q=abs(d)+swing*.8+(1-abs(cos))*3.4
         if(swing>1.83||q-.72>=score)continue
         for(let shift of [0,-.68,.68,-1.22,1.22]){
           const m=u+shift,e=abs(m-side),cost=q-swing*.8+e*.8+abs(shift)*.24
           if(m<.06||m>s.len-.06||e>1.83||cost>=score)continue
           const r={x:s.x+a*m,z:s.z+b*m,a,b,i,j}
           if(!fit(r))continue
           best=r;score=cost
         }
       }
       if(best)ramps.push(best)
       else if(W>240&&L>=315)missed.push([X,Z,dx,dz,sign,L*.005])
     }
   }
   function compact(s,m,i,j,plain=false){
     const width=.855 // 1.26 m clear tread plus two 64 cm flares
     return {x:s.x+s.a*m,z:s.z+s.b*m,a:s.a/width,b:s.b/width,i,j,square:width*width,plain}
   }
   // Resolve only missed endpoints after trying every normal-width ramp.
   // A shifted landing may clear a pole at the corner. Retain a full metre
   // of overlap with the painted crossing at the *actual* curb.
   for(const [X,Z,dx,dz,sign,band] of missed){
     let best=null,score=4.7
     if(ramps.some(r=>hypot(r.x-X,r.z-Z)<2.35))continue
     for(const s of segments){
       const {a,b}=s,cos=(a*dx+b*dz)*sign
       if(abs(cos)<.853||s.len<1.52)continue
       const i=cos>0?-b:b,j=cos>0?a:-a
       const side=(X-s.x)*a+(Z-s.z)*b,d=(s.x-X)*i+(s.z-Z)*j
       if(d<-.16||d>2.76||side< -2.18||side>s.len+2.18)continue
       for(const shift of [0,-.36,.36,-.81,.81,-1.28,1.28,-1.64,1.64,-2,2]){
         const m=max(.71,min(s.len-.71,side+shift))
         const r=compact(s,m,i,j)
         const drift=abs((r.x-X)*dx+(r.z-Z)*dz)
         const cost=abs(d)+drift+3*(1-abs(cos))
         if(cost>=score||drift>band-.40||!fit(r))continue
         best=r;score=cost
       }
     }
     if(best)ramps.push(best)
   }
   if(drive)for(const [X,Z] of drive){
     const ends=[]
     for(const s of segments){
       const {a,b,len}=s
       if(len<2.59||len>7.55)continue
       const along=(X-s.x)*a+(Z-s.z)*b,across=(Z-s.z)*a-(X-s.x)*b
       if(abs(across)<2||abs(across)>7.68||along<-.22||along>len+.22)continue
       const i=across>0?b:-b,j=across>0?-a:a
       for(const shift of [0,-.48,.48,-.91,.91]){
         const m=max(1.29,min(len-1.29,along+shift))
         const r=compact(s,m,i,j,true)
         if(ends.some(t=>hypot(t.x-r.x,t.z-r.z)<.09)||!fit(r))continue
         ends.push(r)
       }
     }
     let pair=null,score=3.6
     for(const a of ends)for(const b of ends){
       if(a===b||a.i*b.i+a.j*b.j>-.973)continue
       const x=b.x-a.x,z=b.z-a.z,d=hypot(x,z)
       if(d<4.1||d>14.6||x*a.i+z*a.j>-.976*d||x*b.i+z*b.j<.976*d)continue
       const f=hypot((a.x+b.x)*.5-X,(a.z+b.z)*.5-Z)+abs(x*a.j-z*a.i)+abs(x*b.j-z*b.i)
       if(f>score)continue
       let ok=true
       for(let j=1;ok&&j<=9;j++)for(const u of [0,-.51,.51]){
         const U=a.x+x*j*.1+z*u/d,V=a.z+z*j*.1-x*u/d
         if(!inLayer(layer,U,V)||inLayer(sides,U,V)){ok=false;break}
       }
       if(ok){pair=[a,b];score=f}
     }
     if(pair)ramps.push(...pair)
   }
   // East 99th at the Washington Houses drive. Both surveyed returns
   // straddle a tile join, and the two ends of the drive belong to
   // different columns. Derive the same plane on either side even when
   // the neighbouring cell has not been streamed yet. Both surfaces here
   // share an exact perimeter, so no asphalt seam panel is necessary.
   if(seam){
     const [x,v,w,h,s]=c.x===160?[315.44,.84,-.22,2.98,-1]:[329.37,.38,-.31,2.29,1]
     const a=w/hypot(w,h),b=h/hypot(w,h)
     const joins=segments.some(t=>abs(t.a*b-t.b*a)<.007&&
       (hypot(t.x-x,t.z+8480)<.014||hypot(t.x+t.a*t.len-x,t.z+t.b*t.len+8480)<.014))
     if(joins){
       const r=compact({x,z:-8480,a,b},v/b,b*s,-a*s,true)
       r.shared=true
       ramps.push(r)
     }
   }
   if(inlets){
     inlets(c,drains,ramps)
     return {ramps,drains}
   }
   // Optional offline fallback for builds without the survey.
   for(const s of segments){
     if(s.len<9.5)continue
     const {x,z,a,b}=s
     let u=(.19+.62*(.5+.5*Math.sin(x*133+z*17)))*s.len
     const r={x:x+u*a,z:z+u*b,a,b,i:-b,j:a}
     if(!inLayer(sides,...site(r,0,.15))){r.i=b;r.j=-a}
     if(!inLayer(sides,...site(r,0,.15)))continue
     const [X,Z]=site(r,0,-.36)
     if(!inLayer(layer,X,Z)||ramps.some(t=>hypot(t.x-X,t.z-Z)<2.45)||
        drains.some(t=>hypot(t.x-X,t.z-Z)<26))continue
     if(lines.some(([x,z,type,ang,L,W])=>{
       const dx=Math.sin(ang*.0001),dz=-Math.cos(ang*.0001)
       return abs((x-X)*dx+(z-Z)*dz)<L*.005+1&&abs((x-X)*dz-(z-Z)*dx)<W*.005+.82
     }))continue
     if(![-.48,.48].every(u=>inLayer(layer,...site(r,u,-.08))&&inLayer(layer,...site(r,u,-.65))))continue
     r.x=X;r.z=Z;drains.push(r)
   }
   return {ramps,drains}
 }
 // Independently rounded vertices on opposite sides of a long road cut
 // can leave centimetre-wide openings at T junctions. Only bridge pairs
 // of facing, nearly parallel exterior edges above exposed background.
 function roadSeams(c){
   const road=c.data.g.find(q=>q[0]===0)
   if(!road)return
   const [,p,I]=road,n=p.length/2
   const outside=new Map()
   function add(a,b){
     if(!outside.delete(b*n+a))outside.set(a*n+b,1)
   }
   for(let i=0;i<I.length;i+=3){
     add(I[i],I[i+1]);add(I[i+1],I[i+2]);add(I[i+2],I[i])
   }
   const edges=[]
   for(let index of outside.keys()){
     const i=2*Math.floor(index/n),j=(index%n)*2
     const x=p[i],z=p[i+1],u=p[j],v=p[j+1]
     if(x===u&&(x===0||x===16000)||z===v&&(z===0||z===16000))continue
     const dx=u-x,dz=v-z,len=Math.sqrt(dx*dx+dz*dz)
     if(len<25)continue
     edges.push({x,z,u,v,len,a:dx/len,b:dz/len,left:Math.min(x,u),right:Math.max(x,u),
                 top:Math.min(z,v),bottom:Math.max(z,v)})
   }
   edges.sort((e,f)=>e.left-f.left)
   let seams
   for(let i=0;i<edges.length;i++){
     const e=edges[i],{x,z,len,a,b}=e
     for(let j=i+1;j<edges.length;j++){
       const f=edges[j]
       if(f.left>e.right+5)break
       if(f.top>e.bottom+5||e.top>f.bottom+5||a*f.a+b*f.b>-.9995)continue
       const from=(f.u-x)*a+(f.v-z)*b,to=(f.x-x)*a+(f.z-z)*b
       let lo=Math.max(0,from),hi=Math.min(len,to)
       if(hi-lo<21)continue
       const start=(f.v-z)*a-(f.u-x)*b,rate=(b*f.a-a*f.b)*f.len/(to-from)
       let l=start+(lo-from)*rate,h=start+(hi-from)*rate
       if(Math.max(l,h)<.055||Math.max(l,h)>4.24||Math.min(l,h)<-4.24)continue
       if(l<0){lo-=l/rate;l=0}
       if(h<0){hi-=h/rate;h=0}
       if(hi-lo<21)continue
       const meter=(lo+hi)*.5,gap=(l+h)*.25
       const surface=c.groundAt??=CityGeometry.surfaceGrid(c.data.g)
       if(surface(x+a*meter-b*gap,z+b*meter+a*gap)!==-.19)continue
       const open=f=>{
         const t=lo+(hi-lo)*f,d=.5*((1-f)*l+f*h)
         return surface(x+a*t-b*d,z+b*t+a*d)===-.19
       }
       if(!open(.01)||!open(.18)||!open(.35)||!open(.52)||!open(.69)||!open(.86)||!open(.99))continue
       const point=(t,d)=>[c.x+(x+t*a-d*b)*.01,c.z+(z+t*b+d*a)*.01]
       const poly=[point(lo,0)]
       if(l>0)poly.push(point(lo,l))
       if(h>0)poly.push(point(hi,h))
       poly.push(point(hi,0))
       if(!seams)seams=[]
       seams.push(poly)
     }
   }
   return seams
 }
 let curbWork
 // Clip the existing survey triangles in place before the first GPU
 // upload. No extra draw call, coplanar overlay or hidden full-height curb.
 function* carve(geo,ramps,drains,seams,grates=[],clock){
   if(!ramps.length&&!drains.length&&!seams&&!grates.length)return
   const {position,normal,surface}=geo.attributes
   const p=position.array,n=normal.array,s=surface.array,I=geo.index.array
   const count=position.count,h=k.height||(()=>0)
   // Survey records come from several sources. Give the tight clipping
   // loops one shape for every projection and retain their exact axes.
   const frame=r=>({
     x:r.x,z:r.z,a:r.a,b:r.b,i:r.i,j:r.j,width:r.width||0,plaza:!!r.plaza,square:r.square||1,
     reach:r.reach||0,plain:!!r.plain,apron:!!r.apron,shared:!!r.shared,style:r.style,
     palette:r.palette,modules:r.modules,u:r.u||0,v:r.v||0,kind:r.kind||0,x0:r.x0||0,x1:r.x1||0,z0:r.z0||0,z1:r.z1||0
   })
   ramps=ramps.map(frame);grates=grates.map(frame);drains=drains.map(frame)
   // Only the additional vertices and revised triangle list need staging.
   // Keep the clipping calculation in doubles until the GPU attributes are
   // written. Do not build large JS number arrays on each streamed block.
   let {xyz,norm,uv,type,idx,points=[],sides=[]}=curbWork||{},added=0,items=0
   curbWork=null
   function grow(src,length){
     const out=new Float32Array(length)
     if(src)out.set(src)
     return out
   }
   function reserve(size){
     xyz=grow(xyz,3*size);norm=grow(norm,3*size);uv=grow(uv,2*size);type=grow(type,size)
   }
   if(!type){reserve(1024);idx=new Uint32Array(8192)}
   function tri(a,b,c){
     if(items+3>idx.length){
       const out=new Uint32Array(idx.length*2)
       out.set(idx);idx=out
     }
     idx[items++]=a;idx[items++]=b;idx[items++]=c
   }
   function retain(keep){
     for(let i=0;i<keep.length;i+=3)tri(keep[i],keep[i+1],keep[i+2])
   }
   function emit(poly,r,kind,nx,ny,nz,size=poly.length){
     const start=count+added
     const tag=kind===23?23+.01*r.width:kind===12&&r.style!=null?12+.01*((r.modules?8*(r.modules.length-1):1+r.style)+4*r.palette):kind
     for(let i=0;i<size;i++){
       const p=poly[i],x=p[0],y=p[1],z=p[2]
       if(added===type.length)reserve(added*2)
       const j=added*3,t=added*2
       let u=x,v=z
       if(r){
         u=(x-r.x)*r.a+(z-r.z)*r.b
         v=(x-r.x)*r.i+(z-r.z)*r.j
       }
       xyz[j]=x;xyz[j+1]=y+(r&&(kind<13||kind===23)?offset(u,v,r):0);xyz[j+2]=z
       norm[j]=nx;norm[j+1]=ny;norm[j+2]=nz
       if(kind<12){uv[t]=x;uv[t+1]=z}
       // Store dimensions in the whole part, local UV in a padded fraction.
       else if(kind===22||kind===24||kind===25){uv[t]=Math.round(r.u*20)+.5+.45*u/r.u;uv[t+1]=Math.round(r.v*100)+.5+.45*v/r.v}
       else {uv[t]=u;uv[t+1]=v}
       type[added++]=tag
       if(i>=2){
         // North of Harlem, Float32 world Z resolves to about 2 mm.
         // Cull sub-precision slivers before uploading the index list.
         if(kind!==11){
           const a=(start-count)*3,b=a+(i-1)*3
           const X=xyz[a],Z=xyz[a+2]
           if((xyz[b+2]-Z)*(xyz[j]-X)<=(xyz[b]-X)*(xyz[j+2]-Z))continue
         }
         tri(start,start+i-1,start+i)
         if(kind===11)tri(start+i,start+i-1,start)
       }
     }
   }
   // One original survey triangle (or skirt) owns its clip vertices
   // until both sides of every cut have been emitted. No point escapes
   // into a retained mesh. Keep intersections in double precision.
   let tip=0,rings=0
   // A ring's count excludes spare slots. Both split results are
   // captured by the caller before it recurses into either side.
   const pair=[null,null],empty={count:0},deltas=[]
   function point(x,y,z){
     const index=tip++,v=points[index]
     if(!v)return points[index]=[x,y,z]
     v[0]=x;v[1]=y;v[2]=z
     return v
   }
   function ring(){
     const v=sides[rings]||(sides[rings]=[])
     rings++
     return v
   }
   function origin(a,b,c,d){
     tip=0;rings=0
     const v=ring()
     v[0]=pt(a);v[1]=pt(b);v[2]=pt(c)
     if(d!==undefined)v[3]=pt(d)
     v.count=d===undefined?3:4
     return v
   }
   function split(poly,r,a,b,d){
     const w=a*r.a+b*r.i,t=a*r.b+b*r.j
     let lo=Infinity,hi=-Infinity
     for(let i=0;i<poly.count;i++){
       const p=poly[i],s=(p[0]-r.x)*w+(p[2]-r.z)*t+d
       deltas[i]=s
       lo=Math.min(lo,s);hi=Math.max(hi,s)
     }
     // Most half-planes do not cut this polygon. Preserve exact zeros
     // on both sides unless the whole face lies in the clipping plane.
     if(lo>0||lo===0&&hi===0){pair[0]=poly;pair[1]=empty;return pair}
     if(hi<0){pair[0]=empty;pair[1]=poly;return pair}
     const left=ring(),right=ring()
     let q=poly[poly.count-1],old=deltas[poly.count-1],l=0,h=0
     for(let i=0;i<poly.count;i++){
       const p=poly[i],dist=deltas[i]
       if(dist*old<0){
         const f=old/(old-dist)
         const cut=point(q[0]+(p[0]-q[0])*f,q[1]+(p[1]-q[1])*f,q[2]+(p[2]-q[2])*f)
         left[l++]=cut;right[h++]=cut
       }
       if(dist>=0)left[l++]=p
       if(dist<=0)right[h++]=p
       old=dist;q=p
     }
     left.count=l;right.count=h
     pair[0]=left;pair[1]=right
     return pair
   }
   // Replace only flat flags left after cutting the pedestrian ramps.
   // The ironwork inherits the actual relief, without an offset decal,
   // a second depth layer or an additional draw per block.
   function gradeGrate(poly,start,id,keep){
     const j=id*3,nx=n[j],ny=n[j+1],nz=n[j+2]
     for(let i=start;i<grates.length;i++){
       const r=grates[i]
       let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity
       for(let t=0;t<poly.count;t++){
         const x=poly[t][0]-r.x,z=poly[t][2]-r.z
         const u=x*r.a+z*r.b,v=x*r.i+z*r.j
         a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v)
       }
       if(a>=r.u||b<=-r.u||c>=r.v||d<=-r.v)continue
       for(let k=0;k<4;k++){
         const axis=box[k]
         const [inside,out]=split(poly,r,axis[0],axis[1],k<2?r.u:r.v)
         if(out.count>=3)gradeGrate(out,i+1,id)
         if(inside.count<3)return
         poly=inside
       }
       emit(poly,r,r.kind||22,nx,ny,nz,poly.count)
       return
     }
     if(keep){retain(keep);return}
     emit(poly,null,1,nx,ny,nz,poly.count)
   }
   function cutGrate(a,b,d,A,B,C){
     const x=Math.min(p[a],p[b],p[d]),X=Math.max(p[a],p[b],p[d])
     const z=Math.min(p[a+2],p[b+2],p[d+2]),Z=Math.max(p[a+2],p[b+2],p[d+2])
     for(let i=0;i<grates.length;i++){
       const r=grates[i]
       if(r.x1<=x||r.x0>=X||r.z1<=z||r.z0>=Z)continue
       gradeGrate(origin(a,b,d),i,A,[A,B,C])
       return true
     }
     return false
   }
   const box=[[1,0,0],[-1,0,0],[0,1,.26],[0,-1,depth]]
   function shape(poly,r,wall,nx,ny,nz,c,d,throat){
     function face(q,u,v){
       if(q.count<3)return
       if(wall){emit(q,r,11,nx,0,nz,q.count);return}
       const x=nx-ny*(u*r.a+v*r.i),z=nz-ny*(u*r.b+v*r.j)
       const f=1/Math.sqrt(x*x+ny*ny+z*z)
       emit(q,r,r.apron?23:r.plain?1:12,x*f,ny*f,z*f,q.count)
     }
     function wings(q,m,b){
       if(q.count<3)return
       const [center,left]=split(q,r,1,m,b)
       face(left,-lip/flare,0)
       if(center.count<3)return
       const [ramp,right]=split(center,r,-1,m,b)
       face(right,lip/flare,0)
       face(ramp,0,m*lip/flare)
     }
     // The first 130 mm are the nearly flush kerb nose. A tangent
     // landing on two survey chords still meets both edges without
     // projecting a wedge or a 15–20 mm step into the toe. The
     // remaining nominal central run rises 141.5 mm over 1700 mm.
     const grade=flare/(depth-toe)
     if(c<toe&&d>toe){
       let [slope,foot]=split(poly,r,0,1,-toe)
       wings(slope,grade,throat-grade*toe)
       poly=foot
     }else if(c>=toe){wings(poly,grade,throat-grade*toe);return}
     // Where a curb bows out, feather the last centimetres into
     // the road, keeping a continuous transition at oblique corners.
     if(c<-.095&&poly.count>=3){
       const [flat,foot]=split(poly,r,0,1,.095)
       wings(foot,-flare/.165,throat-.095*flare/.165)
       poly=flat
     }
     wings(poly,0,throat)
   }
   function carveRegion(poly,start,id,keep){
     if(poly.count<3)return
     const j=id*3,wall=s[id]===11
     const nx=n[j],ny=n[j+1],nz=n[j+2]
     for(let i=start;i<ramps.length;i++){
       const r=ramps[i]
       if(!wall&&(s[id]===5)!==!!r.plaza)continue
       let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity
       for(let t=0;t<poly.count;t++){
         const x=poly[t][0]-r.x,z=poly[t][2]-r.z
         const u=x*r.a+z*r.b,v=x*r.i+z*r.j
         a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v)
       }
       const total=r.width||wide,throat=r.width?total-flare:half
       if(a>=total||b<=-total||c>=depth||d<=-.26)continue
       for(let j=0;j<4;j++){
         const axis=box[j]
         const [inside,out]=split(poly,r,axis[0],axis[1],j<2?total:axis[2])
         if(out.count>=3)carveRegion(out,i+1,id)
         if(inside.count<3)return
         poly=inside
       }
       shape(poly,r,wall,nx,ny,nz,c,d,throat)
       return
     }
     if(!wall&&s[id]===1&&grates.length){gradeGrate(poly,0,id,keep);return}
     if(keep)retain(keep)
     else emit(poly,null,s[id],nx,ny,nz,poly.count)
   }
   const pt=i=>point(p[i],p[i+1],p[i+2])
   const reach=ramps.reduce((v,r)=>Math.max(v,r.reach||0),2.68)
   const plazas=ramps.some(r=>r.plaza)
   function cutRange(start,end){
     let j=start
     for(;j<end;j+=3){
       const A=I[j],B=I[j+1],C=I[j+2],a=A*3,b=B*3,d=C*3
       if(ramps.length&&(s[A]===1||plazas&&s[A]===5||s[A]===11&&n[a+1]===0)){
         const x=Math.min(p[a],p[b],p[d])-reach,X=Math.max(p[a],p[b],p[d])+reach
         const z=Math.min(p[a+2],p[b+2],p[d+2])-reach,Z=Math.max(p[a+2],p[b+2],p[d+2])+reach
         let i=0
         while(i<ramps.length){
           const r=ramps[i]
           if(r.x>=x&&r.x<=X&&r.z>=z&&r.z<=Z)break
           i++
         }
         if(i<ramps.length){
           // Other survey layers also have skirts. Only the sidewalk
           // returns start exactly at grade and extend 240–245 mm below.
           const y=s[A]===1?0:p[a+1]-h(p[a],p[a+2])
           if(Math.abs(y)<.003||Math.abs(y+.2425)<.006||plazas&&(Math.abs(y-.007)<.003||Math.abs(y+.233)<.003)){
             // The compiler emits four skirt vertices, then both winding
             // orders. Split that quad once rather than four triangles.
             if(s[A]===11&&B===A+1&&C===A+2&&I[j+4]===A+3&&I[j+11]===B){
               carveRegion(origin(a,b,b+6,d),i,A,I.subarray(j,j+12));j+=9
             }else carveRegion(origin(a,b,d),i,A,[A,B,C])
             continue
           }
         }else if(s[A]===11&&B===A+1&&C===A+2&&I[j+4]===A+3&&I[j+11]===B){
           // All four skirt faces have the same x/z bounds. If no fitting
           // reached one, skip the three repeat searches on the reverse faces.
           for(let t=0;t<12;t+=3)tri(I[j+t],I[j+t+1],I[j+t+2])
           j+=9
           continue
         }
       }
       if(s[A]===1&&grates.length&&cutGrate(a,b,d,A,B,C))continue
       tri(A,B,C)
     }
     // A complete skirt can extend beyond the requested range.
     return j
   }
   if(!clock)cutRange(0,I.length)
   else for(let j=0;j<I.length;){
     j=cutRange(j,Math.min(I.length,j+1152))
     if(performance.now()-clock.start>=.63){yield;clock.start=performance.now()}
   }
   function panel(r,width,front,back,y,kind){
     const corners=[site(r,-width,front),site(r,-width,back),site(r,width,back),site(r,width,front)]
     if(r.a*r.j<r.b*r.i)corners.reverse()
     const draw=q=>emit(q.map(([x,z])=>[x,h(x,z)+y,z]),kind===0?null:r,kind,0,1,0)
     if(h.polygon)h.polygon(corners,draw)
     else draw(corners)
   }
   // Street and sidewalk surveys can leave a few centimetres of
   // bare ground at the seam. Return the asphalt under the curb.
   for(const r of ramps)if(!r.shared)panel(r,r.width?r.width-flare:half,-.188,.22,bed,0)
   for(const r of drains)panel(r,.441,-.289,.289,-.1415,13)
   if(seams){
     function close(poly){
       const q=poly.map(([x,z])=>[x,h(x,z)-.145,z])
       const [x,y,z]=q[0]
       for(let i=2;i<q.length;i++){
         const [a,b,c]=q[i-1],[u,v,w]=q[i]
         const nx=(b-y)*(w-z)-(c-z)*(v-y),ny=(c-z)*(u-x)-(a-x)*(w-z),nz=(a-x)*(v-y)-(b-y)*(u-x)
         if(ny<1e-10)continue
         const f=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
         emit(q,null,0,nx*f,ny*f,nz*f)
         break
       }
     }
     for(const patch of seams)if(h.polygon)h.polygon(patch,close);else close(patch)
   }
   if(added)for(const [name,data] of [['position',xyz],['normal',norm],['uv',uv],['surface',type]]){
     const {array,itemSize}=geo.attributes[name]
     const out=new Float32Array(array.length+added*itemSize)
     out.set(array);out.set(data.subarray(0,added*itemSize),array.length)
     geo.setAttribute(name,new T.BufferAttribute(out,itemSize))
   }
   const index=count+added>65535?idx.slice(0,items):new Uint16Array(idx.subarray(0,items))
   geo.setIndex(new T.BufferAttribute(index,1))
   if(type.length<=16384&&idx.length<=131072){
     curbWork={xyz,norm,uv,type,idx}
     if(points.length<=256&&sides.length<=512){curbWork.points=points;curbWork.sides=sides}
   }
 }
 // The ground compiler keeps actual sidewalk perimeters in g[].sides.
 // Bin their nearest line into a tiny metric field. Each fragment can then
 // evaluate the distance across its cell instead of blurring a narrow curb
 // over metres. Local cut triangles use separate material IDs 12 and 13.
 // A long jump can unload the last instance of the ground program
 // before the first cell at the destination exists. Retain one reference
 // to the compiled material. The tile atlas still leaves the GPU immediately.
 let warmGround
 const active=new Set(),N=128,mpp=160/N
 const noSurvey=new T.Vector4(0,0,.998027,.062791)
 // 64 x 64 guide cells packed below the curb field. Project from the
 // cell centre onto an actual vehicle lane in the fragment shader. An
 // affine distance preserves the narrow tyre paths at low resolution.
 const laneSize=64,laneScale=160/laneSize,rows=N+(laneSize*laneSize)/N+12
 // One 5 m cell can carry the frame of a drain across road, upright curb
 // and top lip. Eight extra rows in the existing atlas, 4 KiB per tile.
 // Occupied or ambiguous cells keep the original horizontal casting.
 function inletFrames(c,field,drains,geo,sides){
   // The curb walls can use the duplicated UV channel for local depth.
   // This lets stone, wheel rub and splash marks continue down a slope
   // even on a block without an inlet casting.
   const {position,uv,surface}=geo.attributes,p=position.array,s=surface.array
   const h=k.height
   for(let i=0;i<s.length;i++)if(s[i]===11){
     const j=i*3
     uv.array[2*i]=p[j+1]-(h?h(p[j],p[j+2]):0)
   }
   if(!drains.length)return
   c.inletFrames=drains
   const start=160*N
   const [,points,,edges]=sides
   const samples=[-.471,-.285,0,.285,.471]
   // A grate can fit the road while the curb behind it turns a corner.
   // Require a compatible upright edge along the full casting width.
   function supported(r,x,z){
     let ok=0
     for(let j=0;j<edges.length;j+=2){
       const a=2*edges[j],b=2*edges[j+1]
       const dx=points[a]*.01-x,dz=points[a+1]*.01-z
       const ex=points[b]*.01-x,ez=points[b+1]*.01-z
       if(dx>.85&&ex>.85||dx<-.85&&ex<-.85||dz>.85&&ez>.85||dz<-.85&&ez<-.85)continue
       const u=dx*r.a+dz*r.b,v=dx*r.i+dz*r.j
       const du=ex*r.a+ez*r.b-u,dv=ex*r.i+ez*r.j-v
       if(!du)continue
       const aligned=Math.abs(dv)<=.782*Math.abs(du)
       for(let i=0;i<5;i++){
         const t=(samples[i]-u)/du
         if(t<-.0001||t>1.0001)continue
         const distance=v+t*dv
         if(distance<=.15||distance>=.574)continue
         if(distance<=.256||!aligned)return false
         ok|=1<<i
       }
     }
     return ok===31
   }
   for(const r of drains){
     const X=r.x-c.x,Z=r.z-c.z
     if(Math.min(X,Z,160-X,160-Z)<.81||!supported(r,X,Z))continue
     const x0=Math.max(0,Math.floor((X-1.3)/5)),x1=Math.min(31,Math.floor((X+1.3)/5))
     const z0=Math.max(0,Math.floor((Z-1.3)/5)),z1=Math.min(31,Math.floor((Z+1.3)/5))
     let occupied=false
     for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++)if(field[(start+i+j*32)*4])occupied=true
     if(occupied)continue
     const turn=Math.round(Math.atan2(-r.i,r.j)*512/Math.PI)&1023
     for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
       const at=(start+i+j*32)*4
       const u=Math.round((X-i*5)*240)+384,v=Math.round((Z-j*5)*240)+384
       field[at]=u>>3;field[at+1]=v>>3
       field[at+2]=(u&7)*32+(v&7)*4+(turn&3);field[at+3]=turn>>2
     }
   }

 }
 const scores=new Float32Array(laneSize*laneSize),best=new Float32Array(N*N)
 function lanes(c,field){
   scores.fill(3.86*3.86)
   const loaded=k.world?.live,i=Math.floor(c.x/160),j=Math.floor(c.z/160)
   for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
     const lines=(u===i&&v===j?c:loaded?.get(u+'_'+v))?.data?.d?.v
     if(!lines)continue
     for(const [X,Z,,,,,,path] of lines){
       let a=X-c.x,b=Z-c.z
       for(let n=0;n<path.length;n+=2){
         const x=a,z=b
         a=X-c.x+.1*path[n];b=Z-c.z+.1*path[n+1]
         if(x< -4&&a< -4||x>164&&a>164||z< -4&&b< -4||z>164&&b>164)continue
         const U=a-x,V=b-z,len=Math.sqrt(U*U+V*V)
         if(len<.7)continue
         const dx=U/len,dz=V/len
         const i0=Math.max(0,Math.floor((Math.min(x,a)-4)/laneScale))
         const j0=Math.max(0,Math.floor((Math.min(z,b)-4)/laneScale))
         const i1=Math.min(63,Math.floor((Math.max(x,a)+4)/laneScale))
         const j1=Math.min(63,Math.floor((Math.max(z,b)+4)/laneScale))
         for(let iy=j0;iy<=j1;iy++){
           const t=(iy+.5)*laneScale-z
           for(let ix=i0;ix<=i1;ix++){
             const s=(ix+.5)*laneScale-x,d=t*dx-s*dz
             if(Math.abs(d)>3.86)continue
             const along=s*dx+t*dz,end=Math.max(0,-along,along-len)
             const score=d*d+end*end*1.9,idx=iy*laneSize+ix
             if(score>=scores[idx])continue
             scores[idx]=score
             const p=4*(N*N+idx)
             field[p]=128+Math.round(dx*127)
             field[p+1]=128+Math.round(dz*127)
             const offset=Math.round(1024*d)+4096
             field[p+2]=offset>>5
             field[p+3]=(offset&31)*8+Math.max(0,7-Math.round(2.18*end*end))
           }
         }
       }
     }
   }
   // The traffic stream only needs one spline for many two to five
   // lane roads. Centre the additional rub paths on the actual spans
   // between paint dividers. Carry their tracks beyond the last dash
   // to the stop line and across the zebra, tapering into the junction.
   function press(x,z,dx,dz,length,shift,strength,priority){
     const reach=7.72,half=.5*length+reach
     x-=dz*shift;z+=dx*shift
     const rx=Math.abs(dx)*half+3,rz=Math.abs(dz)*half+3
     if(x+rx<=0||x-rx>=160||z+rz<=0||z-rz>=160)return
     const i0=Math.max(0,Math.floor((x-rx)/laneScale)),i1=Math.min(63,Math.floor((x+rx)/laneScale))
     const j0=Math.max(0,Math.floor((z-rz)/laneScale)),j1=Math.min(63,Math.floor((z+rz)/laneScale))
     const X=128+Math.round(dx*127),Z=128+Math.round(dz*127)
     for(let y=j0;y<=j1;y++){
       const t=(y+.5)*laneScale-z
       for(let ix=i0;ix<=i1;ix++){
         const s=(ix+.5)*laneScale-x,d=t*dx-s*dz
         if(Math.abs(d)>2.27)continue
         const beyond=Math.max(0,Math.abs(s*dx+t*dz)-length*.5)
         if(beyond>=reach+1.)continue
         const end=Math.max(0,beyond-5.4)
         const score=d*d+.16*end*end-priority,idx=y*laneSize+ix
         if(score>=scores[idx])continue
         const fade=Math.round(strength-Math.max(0,beyond-4.82)*1.38)
         if(fade<1)continue
         scores[idx]=score
         const p=4*(N*N+idx),offset=Math.round(1024*d)+4096
         field[p]=X;field[p+1]=Z
         field[p+2]=offset>>5
         field[p+3]=(offset&31)*8+fade
       }
     }
   }
   for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
     const marks=(u===i&&v===j?c:loaded?.get(u+'_'+v))?.data?.d?.m
     if(!marks)continue
     for(let r=0;r<marks.length;r++){
       const m=marks[r],type=m[2]
       if(type!==2&&type!==3&&type!==7&&type!==8)continue
       const X=m[0],Z=m[1],x=X-c.x,z=Z-c.z,L=m[4]*.01
       if(L<6.53||Math.max(Math.abs(x-80),Math.abs(z-80))>L*.5+98)continue
       const dx=Math.sin(m[3]*.0001),dz=-Math.cos(m[3]*.0001)
       // Fifth has two southbound bus lanes at this station. Follow
       // the current configuration, including the retired centre dash.
       if(dz>.99&&X> -490&&X< -335&&Z> -5280&&Z< -3180){
         const t=(X+83.56285855)*.99803207957-(Z+3912.32478862)*.06270540765
         const s=(X+83.56285855)*.06270540765+(Z+3912.32478862)*.99803207957
         if(s> -1361&&s<701){
           if(type===3&&t> -312.35&&t< -311.08)continue
           if(type===7&&t> -316.9&&t< -315.6)press(x,z,dx,dz,L,-3.048,7,3.12)
         }
       }
       if(type===7||type===8){press(x,z,dx,dz,L,0,7,3.12);continue}
       const pitch=type===2?1.739:1.562
       let left=-pitch,right=pitch
       for(let n=0;n<marks.length;n++){
         const b=marks[n]
         if(n===r||b[2]<2||b[2]>8||Math.abs(m[3]-b[3])>58)continue
         if(Math.abs((b[0]-X)*dx+(b[1]-Z)*dz)>1.28)continue
         const d=dx*(b[1]-Z)-dz*(b[0]-X),dist=Math.abs(d)
         if(dist<1.875||dist>4.31)continue
         if(b[2]===2||b[2]===3){
            if(d<0)left=d*.5
            else right=d*.5
         }else if(dist<2.79){
            // A buffered cycleway already owns the outside lane.
            if(d<0)left=0
            else right=0
         }
       }
       if(left)press(x,z,dx,dz,L,left,type===2?6:5,2.54)
       if(right)press(x,z,dx,dz,L,right,type===2?5:6,2.54)
     }
   }
 }
 // Public-facing ironwork on older commercial lots. Keep the surveyed
 // subway gratings first, then test the actual flags, curb return cuts
 // and portals before accepting a flush panel at a frontage. The iron
 // inherits grade and never adds a walk obstacle or a coplanar decal.
 const occupiedCellars=new Set([1007585,1079262])
 for(const [name,o] of Object.entries(window.Landmarks||{})){
    if(/^(marksMiddle|marksEast|avenueA|orchard|mottCanal|mottBayard|miyake|libraryHotel|grandArmy|seaport|broomeEast|broomeWest|mulberryGrand|mulberryCanal|fifthBergdorf|staple|franklin|tribecaWest\d+)$/.test(name)){
       for(const bin of o.bins||[])occupiedCellars.add(+bin)
    }
 }
 function cellarAprons(c,panels,ramps){
    if(!c.data.b?.length||!window.CityGeometry?.surfaceGrid)return
    let measure
    const trees=c.data.d?.t
    const near=(r,x,z,rx,rz)=>Math.abs(r.x-x)<rx&&Math.abs(r.z-z)<rz
    const close=(r,x,z,rx,rz)=>x+rx>r.x0&&x-rx<r.x1&&z+rz>r.z0&&z-rz<r.z1
    const inTile=(x,z,rx,rz)=>Math.abs(x-c.x-80)+rx<79.96&&Math.abs(z-c.z-80)+rz<79.96
    const oldCore=c.z<780&&c.z>=-3300&&c.x>=-1290&&c.x<475
    const max=panels.length+14
    for(let j=0;j<c.data.b.length&&panels.length<max;j++){
      const row=c.data.b[j],yr=row[4],use=row[7]
      if(!yr||yr>1937||row[5]>14||!row[11]?.length)continue
      const bin=row[0]
      // A former warehouse may since have been converted to apartments.
      // Keep cast-iron frontages even after the land-use code changed.
      const iron=oldCore&&yr<=1912&&/cast.?iron/i.test(row[14]||'')
      const restored=bin===1002990 // 20-26 Greene
      if(!iron&&(use<4||use>6))continue
      const loft=iron||oldCore&&yr<=1912&&(row[2]===3||use===6||/Cast.Iron|Loft/.test(row[13]||''))
      const mixed=use!==6&&/^(C7|D7|S[1-9]|K[1-9]|O5)/.test(row[8])
      if(!loft&&!mixed)continue
      // Leave hand-built dock steps and vault-light aprons intact.
      if(occupiedCellars.has(+bin)||row[9]==='15 Mott Street')continue
      const seed=(Math.imul(bin,0x6efda613)+937)>>>0
      const compare=seed>>>24
      if(!restored&&compare>=(iron?176:loft?132:yr<1913?86:55))continue
      const lights=restored||loft&&compare<(iron?149:98)
      const P=row[10],sides=row[11]
      for(let m=0;m<sides.length;m++){
         if(sides[m]<0)continue
         const k0=m*2,k1=(k0+2)%P.length
         const dx=(P[k1]-P[k0])*.01,dz=(P[k1+1]-P[k0+1])*.01
         const l=Math.sqrt(dx*dx+dz*dz)
         if(l<(lights?4.17:5.21))continue
         const X=(P[k0]+P[k1])*.005,Z=(P[k0+1]+P[k1+1])*.005
         const a=dx/l,b=dz/l,i=-b,t=a
         const entry=k.portals?.face?.(bin,X,Z)
         const door=entry?(entry.x-X)*a+(entry.z-Z)*b:0
         const u=restored?2.95:lights?.05*Math.floor(10*Math.min(l-1.37,2.4+1.26*((seed>>5)&3))):.85+.1*((seed>>4)&3)
         const v=restored?.39:lights&&iron?.38+.05*((seed>>8)&3):lights?.51+.09*((seed>>8)&3):.53+.08*((seed>>8)&3)
         const left=l*.5-u-.57
         if(left<.1)continue
         const reach=v+(lights?.709:.591)
         const rx=Math.abs(a)*u+Math.abs(b)*v,rz=Math.abs(b)*u+Math.abs(a)*v
         let made=false
         for(let side=0;side<2;side++){
            const s=left*((seed+side)&1?1:-1)
            if(!lights&&Math.abs(s-door)<u+.79)continue
            const x=X+a*s+i*reach,z=Z+b*s+t*reach
            if(!inTile(x,z,rx,rz)||panels.some(r=>close(r,x,z,rx+.086,rz+.086)))continue
            if(ramps.some(r=>near(r,x,z,rx+Math.max(3.46,r.width||0),rz+Math.max(3.46,r.width||0))))continue
            if(trees?.some(q=>Math.abs(q[0]-x)<rx+.97&&Math.abs(q[1]-z)<rz+.97))continue
            if(k.docks?.blocked?.(x,z,u+.75))continue
            if(!measure)measure=c.groundAt??=window.CityGeometry.surfaceGrid(c.data.g)
            let ok=true
            // Reject warped or steep locations, even where the coarse
            // sidewalk survey itself would cover the complete rectangle.
            if(k.height){
              const h=k.height,base=h(x,z)
              const L=h(x-a*u,z-b*u),R=h(x+a*u,z+b*u)
              const F=h(x+i*v,z+t*v),B=h(x-i*v,z-t*v)
              if(Math.abs(L-R)>.253*u||Math.abs(F-B)>.239*v||
                 Math.abs((L+R)*.5-base)>.026||Math.abs((F+B)*.5-base)>.021)continue
            }
            const n=Math.ceil(u*2/.683)
            for(let j=0;j<=n&&ok;j++){
               const along=(2*j/n-1)*(u+.049)
               for(const d of [-v-.033,0,v+.057,v+(lights?.281:.494)]){
                  const A=x+a*along+i*d,B=z+b*along+t*d
                  if(!inTile(A,B,0,0)||measure((A-c.x)*100,(B-c.z)*100)!==0){
                     ok=false;break
                  }
               }
            }
            if(!ok)continue
            panels.push({x,z,a,b,i,j:t,u,v,x0:x-rx,x1:x+rx,z0:z-rz,z1:z+rz,kind:lights?25:24})
            made=true;if(!restored)break
         }
         if(made)break
      }
    }
 }
 // A roadway can meet a plaza or the edge of a park without a curb.
 // The curb survey alone then cannot reject a plate that would straddle
 // two materials. Visit just the rare qualifying reinstatements. Reject
 // the whole plate by reserving its centre in the existing casting mask.
 function maskUnsupportedCuts(c,field){
    const ca=.998027,sa=.062791,inv=1/(ca*ca+sa*sa)
    const X=c.x+80,Z=c.z+80,P=ca*X-sa*Z,Q=sa*X+ca*Z
    const noise=jitter.image.data
    const minI=Math.floor((P-85)/8.56),maxI=Math.floor((P+85)/8.56)
    const minJ=Math.floor((Q-85)/12.82),maxJ=Math.floor((Q+85)/12.82)
    const span=(n,v)=>n*19%1>=.5?-v:v
    let measure=c.groundAt
    for(let j=minJ;j<=maxJ;j++)for(let i=minI;i<=maxI;i++){
       const at=4*((i&255)+256*(j&255))
       // Same seed interval and centre jitter as cpDeck and cpRestore.
       const red=noise[at]/255
       if(red<.675||red>.736||noise[at+3]<.516*255||noise[at+2]<.877*255)continue
       const green=noise[at+1]/255,blue=noise[at+2]/255,alpha=noise[at+3]/255
       const a=.448+1.162*alpha,b=.93+2.417*blue
       const u=green<.42?b:a,v=green<.42?a:b
       const p=(i+.5)*8.56+span(blue,(red-.5)*(8.56-2*u-1.124))
       const q=(j+.5)*12.82+span(alpha,(green-.5)*(12.82-2*v-1.124))
       const x=(ca*p+sa*q)*inv-c.x,z=(ca*q-sa*p)*inv-c.z
       if(Math.max(Math.abs(x-80),Math.abs(z-80))>78.18)continue
       const ix=Math.floor(.8*x),iz=Math.floor(.8*z),site=4*(ix+iz*N)+1
       if(field[site]&1)continue
       if(!measure)measure=c.groundAt??=window.CityGeometry.surfaceGrid(c.data.g)
       let ok=measure(x*100,z*100)===-.145
       for(let s=0;s<16&&ok;s++){
          const angle=s*(Math.PI/8)
          ok=measure(x*100+169*Math.cos(angle),z*100+169*Math.sin(angle))===-.145
       }
       if(!ok){
          field[site]|=1
          // Rounded GPU coordinates can fall either side of the cell.
          const a=x*.8-ix,b=z*.8-iz
          if(a<.012)field[site-4]|=1
          if(a>.988)field[site+4]|=1
          if(b<.012)field[site-4*N]|=1
          if(b>.988)field[site+4*N]|=1
       }
    }
 }
 // Cut only the private survey geometry while a job is pausable. The
 // ground material is wrapped by parkland, so its ordinary synchronous
 // curb pass must still run once the mesh is attached. Defer all shared
 // ramp, inlet, seam and atlas publication to that last pass.
 const preparedCuts=new WeakMap()
 function* cutSurvey(c,geo,clock){
   const sides=c.data?.g?.find(layer=>layer[0]===1)
   const seams=roadSeams(c)
   if(!sides?.[3]?.length){
     if(seams)yield* carve(geo,[],[],seams,[],clock)
     return {sides,seams}
   }
   const {ramps,drains}=fittings(c,sides)
   if(returns)driveways?.(c,ramps)
   const grates=sidewalkGrates?.(c)||[]
   // The 79th and 86th Street transverses have a separate lower bed.
   // Do not rebuild former sidewalk fittings above the new road cut.
   const transverse=c.x< -570&&c.x+160> -1480&&c.z< -6700&&c.z+160> -7400&&window.CityTransverse?.mask
   if(transverse){
      for(const list of [ramps,drains,grates])for(let i=list.length-1;i>=0;i--){
         const r=list[i]
         if(transverse(r.x,r.z))list.splice(i,1)
      }
   }
   cellarAprons(c,grates,ramps)
   yield* carve(geo,ramps,drains,seams,grates,clock)
   return {sides,seams,ramps,drains,grates,transverse}
 }
 function* prepareCuts(c,geo,start){
   const clock={start}
   const survey=yield* cutSurvey(c,geo,clock)
   if(performance.now()-clock.start>=.39)yield
   preparedCuts.set(geo,survey)
 }
 function curbs(c){
   const mesh=c.group.children.find(m=>m.material===materials.mixed)
   if(!mesh)return
   const id=key(c.x,c.z)
   const {sides,seams,ramps,drains,grates,transverse}=preparedCuts.get(mesh.geometry)||cutSurvey(c,mesh.geometry).next().value
   preparedCuts.delete(mesh.geometry)
   if(seams){
     seamsByTile.set(id,seams)
     const release=()=>{
       if(seamsByTile.get(id)===seams)seamsByTile.delete(id)
       mesh.geometry.removeEventListener('dispose',release)
     }
     mesh.geometry.addEventListener('dispose',release)
   }
   if(!sides?.[3]?.length){
     window.CityWestMedians?.paint?.(c,mesh.geometry)
     yards?.add(c,mesh)
     return
   }
   tactilePassage(c,mesh.geometry)
   if(ramps.length){rampsByTile.set(id,ramps);cityRamp.version++}
   const [,p,,edges]=sides,field=new Uint8Array(N*rows*4)
   lanes(c,field)
   addWearing(c,field)
   inletFrames(c,field,drains,mesh.geometry,sides)
   const modes=[0,.062832,.19635,.27489,.76184],votes=[0,0,0,0,0]
   let length=0
   best.fill(2.25)
   for(let j=0;j<edges.length;j+=2){
     const a=edges[j]*2,b=edges[j+1]*2
     const x=p[a]*.01,z=p[a+1]*.01,X=p[b]*.01,Z=p[b+1]*.01
     const u=X-x,v=Z-z,len=Math.sqrt(u*u+v*v)
     if(len<.014)continue
     const dx=u/len,dz=v/len
     if(len>4){
       // Snap the prevailing direction to a shared neighbourhood grid.
       // Short corner chords and driveway splays should not rotate it.
       const angle=Math.atan2(-v,u)
       let m=0,err=1
       for(let i=0;i<modes.length;i++){
         const d=Math.abs(Math.sin((angle-modes[i])*2))
         if(d<err){err=d;m=i}
       }
       if(err<.112)votes[m]+=len
       length+=len
     }
     const i0=Math.max(0,Math.floor((Math.min(x,X)-1.5)/mpp))
     const i1=Math.min(N-1,Math.floor((Math.max(x,X)+1.5)/mpp))
     const j0=Math.max(0,Math.floor((Math.min(z,Z)-1.5)/mpp))
     const j1=Math.min(N-1,Math.floor((Math.max(z,Z)+1.5)/mpp))
     for(let iy=j0;iy<=j1;iy++){
       const q=(iy+.5)*mpp-z
       for(let ix=i0;ix<=i1;ix++){
         const s=(ix+.5)*mpp-x,d=q*dx-s*dz
         if(d>1.5||d< -1.5)continue
         const offset=s*dx+q*dz,end=Math.max(0,-offset,offset-len)
         const dist=d*d+end*end,id=iy*N+ix
         if(dist>=best[id])continue
         // Suppress the old ground-level curb gradient over the cut.
         // A long sidewalk edge can cross both the bridge and its bed.
         if(transverse&&best[id]===2.25&&transverse(c.x+(ix+.5)*mpp,c.z+(iy+.5)*mpp)){
           best[id]=0
           continue
         }
         best[id]=dist
         const t=id*4
         if(end>.136){
           // A hard corner can leave the next cell facing the end of a
           // curb rather than its side. Encode that point in polar form.
           // Extrapolating the line would darken a square of open asphalt.
           const r=Math.sqrt(dist),val=Math.round(r*4096)*4+32768
           const u=s-dx*Math.max(0,Math.min(offset,len))
           const v=q-dz*Math.max(0,Math.min(offset,len))
           field[t]=val>>8;field[t+1]=(val&252)|2
           field[t+2]=Math.round(127*v/r)+128;field[t+3]=Math.round(-127*u/r)+128
         }else{
           const val=Math.round(d*4096)*4+32768
           field[t]=val>>8;field[t+1]=val&252
           field[t+2]=Math.round(127*dx)+128;field[t+3]=Math.round(127*dz)+128
         }
       }
     }
   }
   // Reserve the bottom bit of signed curb distance (0.061 mm) for
   // exclusion. A casting must never be clipped against a lowered ramp
   // or appear under a catch basin. Reject whole covers at their centre.
   function reserve(r,v,hu,hv,express=false){
     const {a,b,i:ax,j:az}=r
     const x=r.x+v*ax-c.x,z=r.z+v*az-c.z
     const reach=Math.sqrt(hu*hu*Math.max(1,r.square||1)+hv*hv)
     const left=Math.max(0,Math.floor((x-reach)/mpp))
     const right=Math.min(N-1,Math.floor((x+reach)/mpp))
     const bottom=Math.max(0,Math.floor((z-reach)/mpp))
     const top=Math.min(N-1,Math.floor((z+reach)/mpp))
     for(let iz=bottom;iz<=top;iz++)for(let ix=left;ix<=right;ix++){
       const dx=(ix+.5)*mpp-x,dz=(iz+.5)*mpp-z
       if(Math.abs(dx*a+dz*b)<=hu&&Math.abs(dx*ax+dz*az)<=hv){
         field[(iz*N+ix)*4+1]|=1
         if(express){
           // CSCL spans several express lanes. Keep only faint wear
           // along those guides when striping has better alignment.
           const i=4*(N*N+(iz>>1)*laneSize+(ix>>1))+3
           field[i]=(field[i]&248)|Math.min(2,field[i]&7)
         }
       }
     }
   }
   for(let r of ramps)reserve(r,.785,r.width?r.width+1.42:r.reach?1.99:3.02,2.59)
   for(let r of drains)reserve(r,0,1.95,1.81)
   for(const r of grates)reserve(r,0,r.u+1.42,r.v+1.42)
   // Keep procedural hatch covers clear of the surveyed trunk and its bed.
   for(const [x,z] of c.data.d?.t||[])reserve({x,z,a:1,b:0,i:0,j:1},0,2.03,2.03)
   // FDR & Henry Hudson Parkway. Extend across the skipped part
   // of each dash to keep municipal castings off through lanes.
   for(const q of c.data.d?.m||[])if(q[2]===9){
     const [x,z,,angle,len]=q,a=Math.sin(angle*.0001),b=-Math.cos(angle*.0001)
     reserve({x,z,a,b,i:-b,j:a},0,len*.005+6.48,3.39,true)
   }
   if(window.CityGeometry?.surfaceGrid)maskUnsupportedCuts(c,field)
   const tally=Math.max(...votes)
   let angle=.062832
   if(c.z>=-2080&&tally>length*.45)angle=modes[votes.indexOf(tally)]
   const atlas=new T.DataTexture(field,N,rows,T.RGBAFormat)
   atlas.needsUpdate=true
   const grid=new T.Vector4(c.x,c.z,Math.cos(angle),Math.sin(angle))
   const m=mesh.material=make(-1,atlas,grid,drains.length>0)
   // The matching road-marking pass can borrow the existing traffic
   // field at no extra upload cost. Keep ownership with the ground.
   roadWorks.surveys.set(id,{atlas,grid})
   if(c.x===800&&c.z===1280)window.Landmarks?.peckSlipPark?.surface?.(k,c,mesh,uniforms)
   if(c.x===-320&&c.z===800)window.Landmarks?.duanePark?.surface?.(k,c,mesh,uniforms)
   if((c.x===-480||c.x===-320)&&(c.z===-2560||c.z===-2400))window.Landmarks?.west24Plaza?.surface?.(k,c,mesh,uniforms)
   if((c.x===0||c.x===160)&&c.z===-2240)window.Landmarks?.gramercyGarden?.surface?.(k,c,mesh,uniforms)
   if((c.x===480||c.x===640)&&(c.z===-1920||c.z===-1760))window.Landmarks?.stuyvesantSquare?.surface?.(k,c,mesh,uniforms)
   window.CityWestMedians?.paint?.(c,mesh.geometry)
   function release(){
     mesh.geometry.removeEventListener('dispose',release)
     active.delete(release)
     if(rampsByTile.get(id)===ramps){rampsByTile.delete(id);cityRamp.version++}
     if(c.inletFrames===drains)delete c.inletFrames
     if(roadWorks.surveys.get(id)?.atlas===atlas)roadWorks.surveys.delete(id)
     atlas.dispose()
     if(k.retire&&!warmGround&&k.renderer?.properties?.get(m)?.currentProgram?.program){
       warmGround=m
     }else if(k.retire)k.retire(m);else m.dispose()
   }
   active.add(release);mesh.geometry.addEventListener('dispose',release)
   yards?.add(c,mesh)
 }
 let profile=k.roadAssets?.settProfile
 const uniforms={cpNoise:{value:jitter},cpFoundry:{value:foundry()},cpSlab:{value:slab},cpSett:{value:sett},cpAsphalt:{value:asphalt},
                 cpProfile:{value:profile&&!k.eco?profile:sett},cpProfileReady:{value:profile&&!k.eco?1:0},
                 cpWeather:{value:k.weather?.uniforms?.wxState?.value||new T.Vector4()},
                 cpLight:{value:k.daylight?.sunDir||new T.Vector3(-.25,.81,.529)},
                 cpAsphaltN:{value:asphaltN},cpGrass:{value:grass},cpGrassN:{value:grassN}}
 // Load Greene Street's existing packed AO, roughness and height scan
 // only once an old stone street is requested. District and city share it.
 function settProfile(){
   if(!profile){
     profile=load('greene-street-aoh.jpg',false,t=>{
        if(k.eco)return
        uniforms.cpProfile.value=t
        uniforms.cpProfileReady.value=1
     })
   }
   return profile
 }
 const madison=window.MadisonPaving?.bindGround?.(k,uniforms)
 // One footprint for the road and its thermoplastic coat. Positions use
 // the uninterrupted borough grid, including across 160 m streaming
 // seams. The road can therefore lose paint at exactly the saw cut.
 // The jitter map is already resident. No decal mesh or per-tile state.
 // An entrance apron is a single district slab, with no per-tile
 // survey or casting table. At Riverside the crossing can reclassify
 // the slab as asphalt. Keep that asphalt and the same repair field.
 const roadSource=apron=>`
${apron?"":`   // Wheel pressure crosses paint, repaired binder and the older wearing
   // course. Reconstruct four *individual* lane offsets at the pixel, then
   // blend their contributions. Averaging signed offsets first invents an
   // extra axle at every opposing traffic stream and turning junction.
   vec4 cpAxle(vec2 st,vec2 cell,vec2 dx,vec2 dy,float wobble){
      vec2 ij=clamp(cell,vec2(0.),vec2(63.));
      ivec2 index=ivec2(ij.x+64.*mod(ij.y,2.),128.+floor(ij.y*.5));
      vec4 data=floor(texelFetch(cpLips,index,0)*255.+.5);
      vec2 axis=(data.xy-128.)/127.;
      float station=(32.*data.b+floor(data.a*.125)-4096.)/1024.;
      vec2 n=vec2(-axis.y,axis.x);
      float lane=station+dot((st-ij-.5)*2.5,n);
      float footprint=max(.001,.52*(abs(dot(dx,n))+abs(dot(dy,n))));
      float d=abs(lane)-.806-wobble;
      float a=abs(d);
      float wash=1.-smoothstep(.091,.471+footprint,a);
      float contact=(1.-smoothstep(.077,.186+footprint,a))*min(1.,.193/footprint);
      float centre=1.-smoothstep(.09,.576+footprint,abs(lane));
      float edge=(1.-smoothstep(.013,.054+footprint,abs(a-.081)))*min(1.,.054/footprint);
      return vec4(wash,contact,centre,edge)*(mod(data.a,8.)/7.);
   }
   vec4 cpPressure(vec2 at,vec2 dx,vec2 dy,vec4 broad,vec4 chip,float areaPx){
      vec2 st=(at-cpBasis.xy)*.4;
      float margin=min(min(st.x,st.y),64.-max(st.x,st.y));
      if(cpSurvey<.5||margin<=.03||areaPx>.255)return vec4(0.);
      vec2 cell=floor(st-.5),f=st-cell-.5;
      vec2 east=vec2(1.,0.),north=east.yx;
      float offset=.163*(broad.w-.5)+.031*(chip.w-.5);
      vec4 marks=mix(mix(cpAxle(st,cell,dx,dy,offset),cpAxle(st,cell+east,dx,dy,offset),f.x),
                     mix(cpAxle(st,cell+north,dx,dy,offset),cpAxle(st,cell+1.,dx,dy,offset),f.x),f.y);
      float weight=smoothstep(.03,1.25,margin)*(1.-smoothstep(.097,.255,areaPx));
      return min(vec4(1.),marks*1.34)*weight;
   }
`}   struct CpRepair{
      vec4 seed;
      vec2 delta,extent,face;
      float cut,aa,fill,rim;
   };
   CpRepair cpRestore(vec2 p,vec2 dx,vec2 dy,vec4 grain,vec4 chips){
      CpRepair r;
      vec2 block=vec2(8.56,12.82);
      vec2 tile=floor(p/block);
      vec4 row=cpCell(tile);
      r.seed=row;
      float trench=smoothstep(.765,.929,row.x);
      vec2 e=mix(vec2(.448+1.162*row.w,.93+2.417*row.z),
                 vec2(.151+.249*row.w,2.28+1.492*row.z),trench);
      bool across=row.y<.42;
      vec2 extent=across?e.yx:e;
      r.extent=extent;
      // Offset independently of cut selection and orientation. Reusing
      // the raw threshold channels pushes every cut into the eastern
      // half of its cell. Keep the spur and its chipped lip inside too.
      vec2 flip=1.-2.*step(.5,fract(19.*row.zw));
      vec2 center=(tile+.5)*block+flip*(row.xy-.5)*max(vec2(0.),block-2.*extent-1.124);
      r.delta=p-center;
      vec2 a=across?r.delta.yx:r.delta;
      float turn=.066*row.w-.033;
      a+=vec2(a.y,-a.x)*turn;
      // A spalled corner, shifted second lift or staggered utility return
      // varies the silhouette of the otherwise straight milled trench.
      float torn=smoothstep(.52,.872,row.a)*(1.-trench);
      float radius=.012+(.126+.204*row.y)*torn;
      vec2 d=abs(a)-e+radius;
      float outside=length(max(d,0.));
      float cut=min(max(d.x,d.y),0.)+outside-radius;
      vec2 face=sign(a)*(outside>.0001?max(d,0.)/outside:step(d.yx,d));
      float chip=(.082+.142*torn)*(grain.g-.5)+.059*(chips.r-.5);
      cut+=chip*(.175+.836*row.a);
      if(row.b>.517){
         float hand=sign(row.w-.497);
         vec2 b=a-vec2(hand*.613*e.x,(.42+.175*row.g)*e.y);
         vec2 spur=abs(b)-vec2(.387*e.x+.071+.222*row.g,.335*e.y);
         float joint=max(spur.x,spur.y)+.369*chip;
         if(joint<cut){face=sign(b)*step(spur.yx,spur);cut=joint;}
      }
      face+=turn*vec2(-face.y,face.x);
      r.face=across?face.yx:face;
      // An oblique pixel can still resolve both edges of a long,
      // narrow trench. Filter across the cut instead of along it.
      float aa=max(.0008,.5*(abs(dot(dx,r.face))+abs(dot(dy,r.face))));
      float span=.013+.019*row.g+.012*(chips.z-.5);
      r.cut=cut;r.aa=aa;
      float activeCut=step(.539,row.x);
      r.fill=activeCut*(1.-smoothstep(-aa,.012+aa,cut));
      r.rim=activeCut*(1.-smoothstep(max(0.,span-aa),span+aa,abs(cut)))*min(1.,span/aa);
      return r;
   }
${apron?"":`   // A few recent broad excavations retain a 6 by 8 foot steel plate.
   // Reject any candidate without clearance from the street edge,
   // reserved covers or a tile boundary. Use this identical test for
   // the underlying road and paint so no stripe crosses the plate.
   bool cpDeck(CpRepair r,vec2 at,mat2 grid){
      if(cpSurvey<.5||r.seed.x<.675||r.seed.x>.736||r.seed.a<.516||r.seed.b<.877)return false;
      if(max(abs(r.delta.x),abs(r.delta.y))>1.57)return false;
      vec2 center=at-r.delta*grid-cpBasis.xy;
      if(max(abs(center.x-80.),abs(center.y-80.))>78.17)return false;
      vec2 st=center*.8;
      vec4 rail=floor(texelFetch(cpLips,ivec2(st),0)*255.+.5);
      if(mod(rail.g,2.)>.5)return false;
      if(rail.a+rail.b<.5)return true;
      vec2 n=(vec2(-rail.a,rail.b)+vec2(128.,-128.))/127.;
      float d=(dot(rail.rg,vec2(256.,1.))-mod(rail.g,4.)-32768.)/16384.;
      vec2 delta=(fract(st)-.5)*1.25;
      float clear=mod(rail.g,4.)>=2.?length(delta+d*n):abs(d+dot(delta,n));
      return clear>1.712;
   }
   vec2 cpPlateCoord(CpRepair r){
      vec2 t=(r.seed.y<.42?r.delta.yx:r.delta);
      return t+vec2(t.y,-t.x)*(.066*r.seed.w-.033);
   }
   bool cpHasLid(CpRepair r){
      // A large rectangular reinstatement can surround a reset cover.
      return r.seed.x<.533||(r.seed.x<.662&&r.seed.a>.44&&min(r.extent.x,r.extent.y)>.693);
   }
`}   // A crack may traverse a thermoplastic stripe. Keep both passes
   // on the same fracture path down to the individual chipped edges.
   vec2 cpBreaks(vec2 p,vec4 large,vec4 wear,vec4 grain,vec4 chips,vec4 grit){
      vec2 ripple=1.64*(large.zy-.5)+.616*(wear.zx-.5)+.137*(grain.zy-.5)+.039*(chips.gb-.5)+.013*(grit.xz-.5);
      vec2 lines=vec2(3.58,5.71);
      return abs(fract((p+ripple)/lines)-.5)*lines;
   }
   vec4 cpWeb(vec2 p,vec4 grain,vec4 chips,vec4 grit){
      vec2 cell=(p+vec2(7.261,4.838))/4.87;
      vec4 seed=cpCell(floor(cell)+167.);
      float span=2.79+1.375*seed.w;
      vec2 point=(fract(cell)-.5)*4.87-(seed.yz-.5)*(4.52-span);
      point+=.039*(grain.xy-.5)+.017*(chips.zw-.5)+.009*(grit.yz-.5);
      vec2 spot=(seed.z>.5?point.yx:point)*sign(seed.wy-.5)/span;
      float id=floor(seed.g*3.999);
      vec2 uv=vec2(.25+.5*mod(id,2.),.75-.5*floor(id*.5))+.5*spot;
      return vec4(uv,seed.r,max(abs(spot.x),abs(spot.y)));
   }
 `
 const restoration=roadSource(false)
 const roadWorks={source:restoration,noise:jitter,relief:asphaltN,foundry:uniforms.cpFoundry.value,
                  surveys:new Map()}
 if(k.shared)k.shared.roadWorks=roadWorks
 const groundSource=apron=>`
   #ifndef CP_FAMILY
   #define CP_FAMILY 0
   #endif
   varying vec2 cpMetres,cpLocal;
   varying float cpType,cpWall;
   uniform vec4 cpBasis;
${apron?"   uniform sampler2D cpNoise,cpSlab,cpAsphalt,cpAsphaltN;\n":`   uniform sampler2D cpLips,cpFoundry;
   uniform float cpSurvey;
   uniform sampler2D cpNoise,cpSlab,cpSett,cpAsphalt,cpAsphaltN,cpGrass,cpGrassN;
   uniform sampler2D cpProfile;
   uniform float cpProfileReady;
   uniform vec3 cpLight;
   uniform vec4 cpWeather;
`}   vec2 cpShoulder=vec2(0.);
   // Read by the weather pass after the material and drainage channels
   // have been resolved. Zero sheds water, one is a local depression.
   float cpDrainage=.0;
   // Only the burnished tread exposes bare metal through dirt and oxide.
   float cpMetal=.0;
   vec4 cpRandom(vec2 p){return texture2D(cpNoise,p/256.);}
   vec4 cpCell(vec2 id){return texture2D(cpNoise,(id+.5)/256.,-16.);}
   #if CP_FAMILY == 0 || CP_FAMILY == 1
   ${apron?roadSource(true):restoration}
   #endif
   float cpLine(float dist,float w,float aa){
      return (1.-smoothstep(max(0.,w-aa),w+aa,abs(dist)))*min(1.,w/aa);
   }
${apron?"":`   // The closest edge at the centre of a 1.25 m cell isn't necessarily
   // the closest at a pixel. At a fillet, select the envelope of the
   // neighbouring support lines. A blend of their distances rounds off
   // the actual polygon and bisects narrow paving islands instead.
   vec3 cpRail(vec4 b){
     return vec3((vec2(-b.a,b.b)+vec2(128.,-128.))/127.,
                 (dot(b.rg,vec2(256.,1.))-mod(b.g,4.)-32768.)/16384.);
   }
   float cpFillet(vec2 tile,vec2 stepTo,vec2 local,vec3 base,float d){
     vec2 ij=tile+stepTo;
     if(max(abs(ij.x-64.),abs(ij.y-64.))>63.5)return d;
     vec4 b=floor(texture2D(cpLips,ij/vec2(128.,172.))*255.+.5);
     vec3 edge=cpRail(b);
     vec2 span=1.25*stepTo;
     float turn=dot(edge.xy-base.xy,span);
     float error=edge.z-base.z-.5*dot(base.xy+edge.xy,span);
     float v=edge.z+dot(local-span,edge.xy),delta=v-d;
     // Reject unrelated, missing and opposing boundaries. Crossing of
     // the support lines has to be between the two reference stations.
     if(b.b+b.a>.5&&mod(b.g,4.)<2.&&dot(base.xy,edge.xy)>.66&&abs(delta)<.245&&
        abs(error)<.5*abs(turn)+.004&&abs(turn)>.018&&delta*turn>0.)return v;
     return d;
   }
   float cpEdge(vec2 at,bool casting,float px,out vec2 fromLip){
     fromLip=vec2(0.);
     vec2 st=clamp((at-cpBasis.xy)*.8,vec2(.0),vec2(127.99999));
     vec4 survey=floor(texture2D(cpLips,st/vec2(128.,172.))*255.+.5);
     if(casting&&mod(survey.g,2.)>.5)return -1.;
     if(survey.a+survey.b<.5)return 4.;
     vec3 plane=cpRail(survey);
     vec2 local=(fract(st)-.5)*1.25;
     if(mod(survey.g,4.)>=2.){
       vec2 delta=local+plane.xy*plane.z;
       float dist=length(delta);
       fromLip=delta/max(.001,dist);
       return dist;
     }
     float d=plane.z+dot(local,plane.xy);
     if(!casting&&px<.119&&abs(d)<.54){
       vec2 tile=floor(st)+.5,s=sign(local);
       float a=cpFillet(tile,vec2(s.x,0.),local,plane,d);
       a=cpFillet(tile,vec2(0.,s.y),local,plane,a);
       a=cpFillet(tile,s,local,plane,a);
       d=mix(a,d,smoothstep(.047,.119,px));
     }
     fromLip=d<0.?-plane.xy:plane.xy;
     return abs(d);
   }
   float cpCasting(vec2 at){
     vec2 ignored;
     return cpEdge(at,true,1.,ignored);
   }
   // Red through alpha hold the four corners of a 10 m cell. The
   // upper nibble encodes oxidation, the lower the condition index.
   vec2 cpWearing(vec2 at){
     if(cpSurvey<.5)return vec2(.53333);
     vec2 st=clamp((at-cpBasis.xy)*.1,vec2(0.),vec2(15.9999));
     vec2 f=fract(st);
     vec2 ij=floor(st);
     vec2 texel=vec2(ij.x+16.*mod(ij.y,8.),168.+floor(ij.y*.125));
     vec4 taps=floor(texture2D(cpLips,(texel+.5)/vec2(128.,172.))*255.+.5);
     vec4 high=floor(taps*.0625);
     vec4 weights=vec4(1.-f.x,f.x,1.-f.x,f.x)*vec4(1.-f.y,1.-f.y,f.y,f.y);
     return vec2(dot(weights,high),dot(weights,taps-16.*high))/15.;
   }
   // NYC commercial-district frontage, blended at the street edge.
   // Use the identical weights in commercialAt for tactile panel contrast.
   float cpDistrict(vec2 at){
     if(cpSurvey<.5)return 0.;
     vec2 st=clamp((at-cpBasis.xy)*.1,vec2(0.),vec2(15.9999));
     vec2 f=fract(st),ij=floor(st);
     vec2 texel=vec2(ij.x+16.*mod(ij.y,8.),170.+floor(ij.y*.125));
     vec4 taps=texture2D(cpLips,(texel+.5)/vec2(128.,172.));
     return mix(mix(taps.r,taps.g,f.x),mix(taps.b,taps.a,f.x),f.y);
   }
   // Red and green encode the travel tangent. Blue and the top five
   // alpha bits hold signed metres, the other three bits taper endpoints.
   vec4 cpTravel(vec2 at){
     vec2 st=clamp((at-cpBasis.xy)*.4,vec2(0.),vec2(63.9999));
     vec2 ij=floor(st);
     vec2 texel=vec2(ij.x+64.*mod(ij.y,2.),128.+floor(ij.y*.5));
     vec4 c=floor(texture2D(cpLips,(texel+.5)/vec2(128.,172.))*255.+.5);
     vec2 tangent=(c.xy-128.)/127.;
     float offset=(32.*c.b+floor(c.a*.125)-4096.)/1024.;
     float d=offset+dot((fract(st)-.5)*2.5,vec2(-tangent.y,tangent.x));
     float fade=smoothstep(.03,1.28,min(min(st.x,st.y),64.-max(st.x,st.y)));
     return vec4(tangent,d,fade*mod(c.a,8.)/7.);
   }
   // Decode the rotated frame of the nearest supported curb inlet.
   // Its two planar coordinates continue up the actual face of the curb.
   vec2 cpInlet(){
     vec2 local=cpMetres-cpBasis.xy;
     vec2 cell=clamp(floor(local*.2),vec2(0.),vec2(31.));
     vec2 sampleAt=vec2(cell.x+32.*mod(cell.y,4.),160.+floor(cell.y*.25));
     vec4 v=floor(texture2D(cpLips,(sampleAt+.5)/vec2(128.,172.))*255.+.5);
     if(v.r<.5)return vec2(8.);
     float a=(v.a*4.+mod(v.b,4.))*.006135923;
     vec2 t=vec2(cos(a),sin(a));
     vec2 origin=(8.*v.rg+mod(floor(v.b/vec2(32.,4.)),8.)-384.)/240.;
     vec2 d=local-cell*5.-origin;
     return vec2(dot(t,d),dot(vec2(-t.y,t.x),d));
   }`}
`+(compact?`${apron?"":`   // Low uses one surveyed surface program per tile. Share the edge tables and
   // repair coordinates with paint, but shade the scans at one scale and keep
   // the carving legible at ~640k pixels without re-tracing each relief layer.
   uniform int cpCourseCount;
   uniform vec4 cpCourses[${2*courseLimit}];
   #ifdef PARK_GROUND
   uniform vec4 pkEdge[16],pkInfo;
   float cpParkZone(vec2 q){
     q=clamp(q,vec2(0.),vec2(159.99998));
     float zone=pkInfo.z;
     for(int i=0;i<int(pkInfo.x);++i){
       vec4 e=pkEdge[i];
       if(q.y>=e.y&&q.y<e.z&&q.x<e.x+(q.y-e.y)*e.w)zone=pkInfo.y-zone;
     }
     return zone;
   }
   #endif
`}   void cpSample(out vec3 tint,out float rough,out vec2 bump,vec3 eye){
${apron?"     float kind=1.;":`     float kind=floor(cpType+.5);
     if(kind==23.)kind=1.;`}
     ${window.RiversidePaving?.('cpMetres','kind')||''}
     mat2 grid=mat2(.998027,.062791,-.062791,.998027);
     vec2 p=grid*cpMetres+cpWall*(kind==11.?grid*cpLocal:vec2(.79,.64));
     vec2 dx=dFdx(p),dy=dFdy(p);
     float px=max(.0005,.52*max(length(dx),length(dy)));
     float aa=clamp(.51*sqrt(abs(dx.x*dy.y-dx.y*dy.x)),.32*px,px);
     float fine=1.-smoothstep(.021,.12,px);
     vec4 large=cpRandom(p*.119),wear=cpRandom(p*.578+13.);
     vec4 grain=cpRandom(p*2.17),chips=cpRandom(p*27.),grit=cpRandom(p*131.);
     float damp=smoothstep(.56,.804,.37*wear.b+.28*grain.r+.28*large.g+.07*chips.r);
     float patina=.844+.178*large.x+.094*wear.y+.055*grain.b;
     cpDrainage=.143+.166*damp;
     bump=.128*(grit.zw-.5)+.063*(chips.yw-.5)+.036*(grain.xy-.5);
     rough=.81+.12*(grain.a-.5);
     float edge=4.;
${apron?"":`     vec2 fromLip=vec2(0.);
     if(cpSurvey>.5&&(kind<1.5||kind==12.)&&aa<.602)
       edge=mix(cpEdge(cpMetres,false,aa,fromLip),4.,smoothstep(.265,.602,aa));
`}     if(kind<.5){
${apron?"       vec2 history=vec2(.53333);\n       vec4 lane=vec4(0.);\n":`       vec2 history=cpWearing(cpMetres);
       vec4 lane=cpSurvey>.5?cpTravel(cpMetres):vec4(0.);
`}       float wheel=lane.w*cpLine(abs(lane.z+.121*(large.w-.5))-.802,.215,aa);
       float gutter=1.-smoothstep(.033,.417+aa,edge);
       CpRepair job=cpRestore(p,dx,dy,grain,chips);
       vec2 split=cpBreaks(p,large,wear,grain,chips,grit);
       float crack=cpLine(split.x,.009,aa)*smoothstep(.47,.715,wear.r)
                  +cpLine(split.y,.010,aa)*smoothstep(.46,.72,grain.g);
       vec3 rock=texture2D(cpAsphalt,p*.314,-.39).rgb;
       vec2 n=texture2D(cpAsphaltN,p*.314,-.22).xy*2.-1.;
       tint=max(vec3(.022),rock+(rock-vec3(.197,.184,.172))*.23);
       tint*=mix(vec3(.248,.277,.294),vec3(.493,.512,.521),history.x)*patina;
       tint*=(1.-.216*wheel-.25*gutter-.176*damp)*(1.-.33*job.fill-.364*job.rim);
       tint*=1.+.246*(grit.b-.5)+.172*(chips.a-.5)-.63*min(1.,crack)*history.y*(1.-job.fill);
       cpDrainage=.19+.128*wheel+.439*gutter+.155*damp;
       bump+=.57*n+.111*job.face*job.rim;
       rough-=.122*wheel+.086*damp;${balanced?`
${apron?"":`       // Carry the pressure tracks through the thermoplastic crosswalks.
       // The same fractured-paint atlas is already bound for the iron covers.
       if(cpSurvey>.5&&aa<.247){
         vec2 axle=vec2(-lane.y,lane.x);
         float across=max(.0007,.52*(abs(dot(dx*grid,axle))+abs(dot(dy*grid,axle))));
         float offset=.163*(large.w-.5)+.031*(chips.w-.5);
         float tire=abs(lane.z)-.806-offset;
         float roadUse=lane.w*(1.-smoothstep(.092,.247,aa))*(1.-.61*job.fill);
         float press=cpLine(tire,.142,across)*roadUse;
         float drip=cpLine(lane.z,.375,across)*smoothstep(.426,.751,.46*wear.w+.352*grain.g+.188*chips.b);
         float tread=cpLine(abs(tire)-.081,.024,across)*roadUse;
         float tar=drip*roadUse*.148+press*.139+tread*.078;
         tint*=1.-tar+.093*press*grit.g-.237*cpLine(edge-.065,.018,aa);
         rough-=.43*tar;cpDrainage+=.271*tar;
         if(px<.088&&job.fill<.98){
           vec4 net=cpWeb(p,grain,chips,grit);
           if(net.w<.49){
             float web=texture2D(cpFoundry,net.xy).g;
             float splitSeal=smoothstep(.227,.731,web+.196*(chips.w-.5))*(.57+.43*net.z);
             splitSeal*=(1.-smoothstep(.019,.088,px))*(1.-job.fill);
             tint*=1.-.66*splitSeal;rough-=.114*splitSeal;
           }
         }
       }
`}       bump+=n*.327*fine;
       tint*=1.+.119*(grain.g-.5)-.183*cpLine(job.cut-.067,.027,job.aa)*step(.539,job.seed.x)*fine;`:''}
${apron?"     }else{\n":`       if(aa<.202&&cpDeck(job,cpMetres,grid)){
         vec2 d=abs(cpPlateCoord(job))-vec2(.9144,1.2192);
         float lip=max(d.x,d.y),steel=1.-smoothstep(-aa,aa,lip);
         tint=mix(tint,vec3(.107,.081,.066)*(.431+grain.r+.37*chips.z),steel);
         tint*=1.-.71*cpLine(lip,.018,aa);
         cpMetal=.46*steel;
       }else if(cpSurvey>.5&&aa<.169&&cpHasLid(job)&&dot(job.delta,job.delta)<.428){
         vec2 center=cpMetres-job.delta*grid;
         vec2 margin=abs(center-cpBasis.xy-80.);
         if(max(margin.x,margin.y)<79.35&&cpCasting(center)>.786){
           vec2 v=normalize(vec2(1.,1.79*(job.seed.w-.5)));
           float radius=.361+.063*job.seed.y;
           vec2 u=mat2(v.x,v.y,-v.y,v.x)*job.delta;
           float id=step(.326,job.seed.x)*(1.-step(.539,job.seed.x));
           float h=texture2D(cpFoundry,vec2(.25+.5*id,.75)+vec2(.231,-.231)*u/radius).r;
           float lip=length(u)-radius,lid=1.-smoothstep(-aa,aa,lip);
           tint=mix(tint,mix(vec3(.021,.021,.024),vec3(.157,.132,.112),h)*patina,lid);
           tint*=1.-.68*cpLine(lip,.026,aa);
           rough-=.21*lid;cpMetal=.442*lid;
         }
       }
     }else if(kind==1.||kind==11.||kind==12.||kind==2.||kind==15.||kind==17.){
`}       // Five-foot New York flags, scored wing aprons and the actual survey lip.
       mat2 slabGrid=mat2(cpBasis.z,cpBasis.w,-cpBasis.w,cpBasis.z);
       vec2 pitch=kind==2.?vec2(3.048):kind==15.?vec2(1.223,.711):vec2(1.524);
       vec2 station=kind==15.?cpLocal:slabGrid*cpMetres;
       vec2 tile=station/pitch,off=(fract(tile)-.5)*pitch,gap=.5*pitch-abs(off);
       vec4 seed=cpCell(floor(tile));
       vec2 side=gap.x<gap.y?vec2(sign(off.x),0.):vec2(0.,sign(off.y));
       vec2 axis=grid*(side*slabGrid);
       float across=clamp(.52*(abs(dot(dx,axis))+abs(dot(dy,axis))),.0005,1.32*px);
       float joint=max(.0,min(gap.x,gap.y)-.013*(chips.g-.423)-.008*(grit.b-.5));
       float saw=${apron?'0.':'cpDistrict(cpMetres)'};
       float seam=cpLine(joint,.008-.003*saw,across),bevel=cpLine(joint,.018-.007*saw,across);
       float skirt=cpLine(joint,.061-.036*saw,across);
       float soak=smoothstep(.48,.805,.36*wear.z+.31*grain.b+.27*chips.x+.06*grit.g);
       vec3 raw=textureGrad(cpSlab,p*.47+seed.zx,dx*.47,dy*.47).rgb;
       tint=mix(vec3(raw.g),raw,.163)*mix(vec3(.965,.981,1.019),vec3(1.073,1.026,.944),seed.a);
       tint*=(.753+.344*seed.x+.146*seed.z)*patina*.912*(1.-.319*damp-.122*soak);
       tint*=1.-.218*bevel-.566*seam-.189*skirt*soak;
       tint+=.038*(grit.g-.5);
       bump=.66*bump+axis*bevel*(1.-seam)*.28;
       cpDrainage=.119+.137*damp+.117*soak+.154*skirt;
       rough=clamp(.812-.162*damp+.123*(seed.z-.5)-.159*skirt*soak,.49,.94);${balanced?`
       if(kind==1.&&aa<.147){
         // Chipped arrises, trowelled rims and sidewalk fractures. The seed
         // belongs to the pour, so damage stops at the next expansion joint.
         float nearFlag=1.-smoothstep(.045,.147,aa);
         float porous=smoothstep(.529,.846,.46*chips.r+.34*grain.g+.2*grit.a);
         float rim=cpLine(joint-.031,.014,across)*(1.-saw*.637);
         float nick=skirt*porous;
         float trace=off.x+(.42+seed.z)*off.y*sign(seed.a-.5)+.179*(grain.x-.5)+.035*(chips.y-.5)+.012*(grit.b-.5);
         float fault=cpLine(trace,.004+.005*porous,aa)*smoothstep(.732,.963,seed.y);
         vec2 tool=vec2(station.x+seed.a,station.y+.009*(grain.b-.5));
         vec2 brush=vec2(2.3,86.)/256.;
         float drag=textureGrad(cpNoise,tool*brush,slabGrid*(dx*grid)*brush,slabGrid*(dy*grid)*brush).g-.5;
         tint*=1.+nearFlag*(.119*rim-.37*nick-.617*fault+.146*drag+.136*(chips.a-.5));
         bump+=nearFlag*(axis*(.173*nick-.099*rim)+.114*drag*grid*cpBasis.wz);
         rough=clamp(rough+nearFlag*(.134*porous-.124*rim),.41,.956);
       }`:''}
${apron?"     }\n":`       #ifdef PARK_GROUND
       if(kind==1.&&(pkInfo.x>0.||pkInfo.z>0.)){
         float site=cpParkZone(cpMetres-cpBasis.xy);
         if(site>.5){
           vec2 q=mat2(.99803206,.06270541,-.06270541,.99803206)*(cpMetres+(site==1.?vec2(262.832635,2260.408019):vec2(0.)));
           bool inside=site!=1.||(q.y>=-284.&&q.y<=-54.&&q.x<123.&&q.x>max(-21.,.324*(q.y+120.)-10.1));
           bool rolled=site==3.||(site==5.&&q.x>=-991.&&q.x<=-162.&&q.y<=-5229.&&q.y>=-9326.);
           if(rolled)${balanced?`{
             // Central Park's asphalt paths have bleached shoulders and
             // thin sealed fissures. There are no vehicular rut tracks here.
             float shoulder=1.-smoothstep(.201,.943,edge+.183*(grain.w-.5));
             float tar=smoothstep(.292,.743,.57*large.w+.43*wear.y);
             float binder=texture2D(cpAsphalt,q*.493+vec2(17.,0.)).g;
             float fault=abs(fract((q.x+.469*q.y+.34*wear.x+.132*grain.g+.025*chips.y)/6.151)-.5)*6.151;
             float seal=cpLine(fault,.0085,aa)*smoothstep(.481,.837,.63*large.y+.37*grain.x);
             tint=mix(vec3(.212,.233,.251),vec3(.419,.398,.348),tar)*(.99*binder+.054)*patina;
             tint*=1.+.097*shoulder+.159*(grain.x-.5)+.256*(chips.x-.5)-.611*seal;
             tint+=.021*shoulder*vec3(1.21,.914,.68)*smoothstep(.522,.802,wear.z);
             rough=.826-.229*seal-.073*damp;
             bump=.267*(texture2D(cpAsphaltN,q*.493+vec2(17.,0.)).rg-.5)+.172*(chips.wz-.5);
             cpDrainage=.12+.218*shoulder+.194*damp;
           }`:`tint=texture2D(cpAsphalt,p*.398).rgb*vec3(.326,.341,.355)*patina;`}
           else if(site==6.||site==8.)tint*=vec3(.63,.711,.768);
           else if(inside){
             // Eight-inch Parks hex, clipped by the same public walk polygons.
             vec2 unit=vec2(.2032,.35195272);
             vec2 at=site==2.?mat2(.99779,-.06635,.06635,.99779)*q:q+.6383;
             vec2 a=mod(at,unit)-unit*.5,b=mod(at+unit*.5,unit)-unit*.5;
             vec2 sideHex=abs(dot(a,a)<dot(b,b)?a:b);
             float hex=.1016-max(sideHex.x,dot(sideHex,vec2(.5,.8660254)));
             tint=raw*vec3(.543,.535,.495)*patina*(1.-.52*cpLine(hex,.003,aa));${balanced?`
             vec2 h=dot(a,a)<dot(b,b)?a:b;
             vec4 lot=cpCell(floor((at-h)*2./unit+.5));
             vec2 face=sign(h)*(sideHex.x>1.73205*sideHex.y?vec2(1.,0.):vec2(.5,.8660254));
             float shoulder=cpLine(hex,.009,aa);
             tint*=1.+fine*(.294*(lot.r-.5)+.151*(chips.x-.5)-.189*shoulder);
             bump=.153*(chips.zw-.5)+.173*face*shoulder;`:''}
           }${balanced?`
           // balanced walk`:''}
         }
       }
       #endif
       if(kind==17.){
         float stripe=abs(mod(cpLocal.y,22.34)-11.17);
         tint=mix(texture2D(cpAsphalt,p*.291).rgb*vec3(.264,.303,.323),tint,step(2.68,stripe));
         tint=mix(tint,vec3(.55,.371,.067),cpLine(stripe-2.62,.064,px)*(.25+.49*grain.a));
       }else if(kind==12.){
         vec2 u=cpLocal;
         float extra=1.476*floor(6.25*(cpType-12.)+.01);
         float code=floor(100.*(cpType-12.)+.5),plate=mod(floor(code*.25),4.);
         float wing=abs(u.x)-.738-extra-max(0.,u.y-.13)*.43824;
         tint=mix(vec3(raw.g),raw,.16)*vec3(.942,.932,.892)*patina*(plate>1.5?.44:1.);
         tint*=1.-.55*cpLine(wing,.008,aa);
         float lip=max(abs(u.x)-.738-extra,abs(u.y-.506)-.305);
         float foldedX=abs(u.x)-.738*min(extra/.738,floor(abs(u.x)/.738));
         vec2 pitchD=vec2(.0584,.0568);
         vec2 q=mod(vec2(foldedX-.369,u.y-.506),pitchD)-.5*pitchD;
         float dome=cpLine(length(q),.0157,aa),rim=cpLine(length(q)-.017,.004,aa);
         vec3 red=plate>1.5?vec3(.604,.591,.543):plate>.5?vec3(.395,.058,.027):vec3(.299,.022,.016);
         red*=.981+.17*dome-.331*rim+.121*(grain.r-.5)-.45*cpLine(foldedX,.006,aa);
         float warn=1.-smoothstep(-aa,aa,lip);
         tint=mix(tint,red,warn)*(1.-.447*cpLine(lip,.009,aa));
         bump+=warn*dome*q*16.;
       }else if(cpType>22.5){
         float sideGap=100.*(cpType-23.)-abs(cpLocal.x);
         float wing=sideGap-.43824*(1.83-max(cpLocal.y,.13));
         tint*=1.-.465*cpLine(wing,.009,aa)-.22*cpLine(abs(cpLocal.x)-.861,.243,px);
       }else if(kind==11.||edge<.337){
         bool wall=kind==11.;
         float v=wall?-cpWall:edge;
         float bevelL=wall?1.:1.-smoothstep(.145-aa,.172+aa,v);
         vec3 cap=vec3(.331,.322,.296)*(.543+.61*raw.r+.371*chips.g+.24*grit.b);
         cap*=wall?1.-.47*smoothstep(.025,.149,v):1.-.527*cpLine(v-.153,.012,aa);
         tint=mix(tint,cap,bevelL);
         cpShoulder=vec2(.182*cpLine(v,.023,aa),wall?.141:0.);
         if(cpSurvey>1.5&&aa<.126){
           vec2 f=cpInlet();
           if(abs(f.x)<.59&&f.y>.241&&f.y<.802){
             float lip=max(abs(f.x)-.493,v-.157);
             float frame=1.-smoothstep(-aa,aa,lip);
             float throat=wall?1.-smoothstep(-aa,aa,max(abs(f.x)-.383,abs(v-.088)-.036)):0.;
             tint=mix(tint,vec3(.094,.078,.064)*patina*(1.-.964*throat),frame);
             tint*=1.-.619*cpLine(lip,.012,aa);cpMetal=.247*frame;
           }
         }
       }
     }else if(kind==13.||kind==22.||kind==24.||kind==25.){
       // Preserve the surveyed dimensions of inlet grates, subway gratings,
       // diamond-plate hatches and cast glass vault lights.
       vec2 span=kind==13.?vec2(.844,.538):floor(cpLocal)*vec2(.1,.02);
       vec2 q=kind==13.?cpLocal+.5*span:(fract(cpLocal)-.05)*(span/.9);
       vec2 lip=min(q,span-q);
       float margin=min(lip.x,lip.y);
       float rim=cpLine(margin-.031,.01,aa);
       tint=vec3(.098,.084,.076)*(.697+.447*grain.z+.283*grit.g);
       if(kind==13.||kind==22.){
         vec2 pitch=kind==13.?vec2(.063,.207):vec2(.083,.031);
         vec2 d=abs(fract(q/pitch+.5)-.5)*pitch;
         float web=max(cpLine(d.x,kind==13.?.011:.0045,aa),cpLine(d.y,kind==13.?.006:.0025,aa));
         web=mix(web,.243,smoothstep(.006,.023,aa));
         float hole=smoothstep(.038-aa,.056+aa,margin)*(1.-web);
         tint*=1.-.906*hole;
         cpMetal=.31*web;
       }else if(kind==24.){
         vec2 t=mat2(1.,1.,-1.,1.)*q;
         vec2 d=abs(fract(t/.053+.5)-.5)*.053;
         float tread=cpLine(min(d.x,d.y),.004,aa);
         tint*=1.+.299*tread-.81*cpLine(q.x-span.x*.5,.009,aa);
         cpMetal=.483+.156*tread;
       }else{
         float d=length((fract(q/.102)-.5)*.102);
         float lens=cpLine(d,.037,aa);
         tint=mix(tint,vec3(.121,.174,.169),lens);
         rough-=.51*lens;
       }
       tint*=1.-.705*rim+.394*cpLine(margin-.016,.008,aa);
     }else if(kind==3.||kind==4.||kind==8.||kind==14.||kind==16.||kind==20.||kind==21.){
       vec2 uvGrass=p*.396+.186*large.xy+.084*wear.zw;
       vec3 lawn=texture2D(cpGrass,uvGrass).rgb;
       vec2 n=texture2D(cpGrassN,uvGrass).rg*2.-1.;
       tint=lawn*mix(vec3(.465,1.20,.76),vec3(.894,1.12,.73),smoothstep(.51,.93,large.b))*patina;
       rough=.916;bump+=.613*n;
       if(kind==4.)tint=vec3(.329,.216,.119)*(.51+1.14*texture2D(cpSlab,p*.54).g+.28*chips.w);
       if(kind==8.)tint=mix(tint*vec3(.48,.82,1.33),vec3(.026,.101,.048),.46);
       if(kind==20.)tint*=.317+.744*smoothstep(.04,.33,min(cpLocal.y,.98-cpLocal.y));
       if(kind==21.)tint=mix(vec3(.077,.047,.024),tint,smoothstep(.53,.97,length(cpLocal)));
       if(kind==14.){
         float seed=mod(floor(cpLocal.y/32.+.00024),256.);
         float width=floor(cpLocal.x/32.)*.05;
         vec2 q=mod(cpLocal,32.);
         float path=abs(q.x-16.+(mod(seed,2.)<1.?-1.:1.)*(width-.936-.579*fract(seed*.37831)));
         if(mod(seed,3.)>=1.&&mod(seed,8.)<7.){
           float joint=cpLine((fract(q.y/.662+.5)-.5)*.662,.032,px);
           tint=mix(tint,vec3(.267,.251,.233)*patina,(1.-joint)*(1.-smoothstep(.35-aa,.386+aa,path)));
         }
       }
       // low turf
     }else if(kind==18.){
       tint=texture2D(cpAsphalt,p*.291).rgb*vec3(.264,.303,.323)*patina;
       float gap=abs(mod(cpLocal.y,16.24)-8.12);
       float lane=cpLine((fract(cpLocal.x/2.625)-.5)*2.625,.052,px)*smoothstep(2.92-px,3.092+px,gap);
       tint=mix(tint,vec3(.581,.554,.503),max(lane,cpLine(8.12-gap,.055,px))*.714);
     }else if(kind==19.){
       float seam=cpLine((fract(cpLocal.x/.149)-.5)*.149,.004,px);
       tint=mix(vec3(.089,.075,.064),vec3(.259,.165,.097),fract(floor(cpLocal.x/32.)*.739));
       tint*=patina*(.66+.34*smoothstep(0.,.32,cpLocal.y))*(1.-.57*seam);
     }else if(kind==6.){
       vec4 r=cpRandom(p*vec2(.97,5.31));
       bump=.088*(r.xy-.5)+.026*(grain.rg-.5);
       tint=mix(vec3(.021,.067,.052),vec3(.096,.181,.216),.24+.32*large.r);
       rough=.217+.071*wear.b;
     }else{
       vec3 raw=texture2D(cpSlab,p*.54).rgb;
       if(kind==7.)tint=mix(vec3(.09,.136,.138),vec3(.19,.213,.182),.22*large.g)*(.69+raw.g);
       else if(kind==9.)tint=vec3(.558,.426,.247)*(.56+1.21*raw.g+.16*grain.b);
       else if(kind==10.)tint=vec3(.14,.116,.104)*(.53+raw.r+.26*chips.x);
       else tint=mix(raw,vec3(.169,.156,.122),.52)*vec3(.827,.813,.797);
       tint*=patina*(1.-.19*damp);
     }
     // Scanned Belgian block courses on Greene, Stone and Fulton, aligned
     // to the surveyed street axis. Preserve the granite plaza flag layout.
     if((kind<.5&&cpCourseCount>0)||kind==5.){
       float best=-1.,width=0.;${balanced?`
       mat2 stoneFrame=mat2(1.);`:''}
       vec2 bed=p,du=dx,dv=dy;
       bool plaza=kind==5.;
       for(int i=0;i<${courseLimit};i++){
         if(i>=cpCourseCount)break;
         vec4 line=cpCourses[2*i],info=cpCourses[2*i+1];
         if(mod(info.w,2.)!=step(.5,kind))continue;
         vec2 delta=cpMetres-line.xy;
         mat2 frame=mat2(line.w,line.z,-line.z,line.w);
         vec2 local=frame*delta;
         float d=min(min(local.y,info.x-local.y),info.y-abs(local.x));
         if(d>best){
           best=d;bed=local;width=info.y;
           du=frame*(dx*grid);dv=frame*(dy*grid);${balanced?`
           stoneFrame=grid*transpose(frame);`:''}
         }
       }
       bool grace=cpMetres.x> -689.&&cpMetres.x< -576.&&cpMetres.y> -3882.&&cpMetres.y< -3839.;
       bool wtc=cpMetres.x> -340.&&cpMetres.x< -203.&&cpMetres.y>1390.&&cpMetres.y<1689.;
       bool penn=cpMetres.x> -1449.&&cpMetres.x< -932.&&cpMetres.y> -3058.&&cpMetres.y< -2883.;
       if(plaza&&(grace||wtc||penn)){
         mat2 g=wtc?mat2(.99824493,.05922124,-.05922124,.99824493):mat2(.99803206,.06270541,-.06270541,.99803206);
         vec2 origin=grace?vec2(-83.56286,-3912.32479):penn?vec2(-1103.491,-2966.902):vec2(-143.84597,1554.92064);
         vec2 q=g*(cpMetres-origin);
         bool farley=penn&&q.x< -95.;
         vec2 pitch=penn?(farley?vec2(.9144):vec2(1.2192,.6096)):grace?vec2(1.2192):vec2(.4572,1.3716);
         vec2 cell=(q+vec2(.274,.558))/pitch;
         if(wtc)cell.y+=.5*mod(floor(cell.x),2.);
         if(penn&&!farley)cell.x+=.5*mod(floor(cell.y),2.);
         vec2 joint=abs(fract(cell+.5)-.5)*pitch;
         tint*=.93+.31*cpCell(floor(cell)).r-.62*cpLine(min(joint.x,joint.y),.007,aa);
       }else if(plaza&&best>0.&&(abs(bed.x)>(width>12.?5.76:3.42)||
                   (width>12.&&min(abs(bed.y-56.3),abs(bed.y-87.5))<1.48))){
         vec2 pitch=vec2(1.021,.725);
         vec2 seam=abs(fract(bed/pitch+.5)-.5)*pitch;
         tint*=1.23-.704*cpLine(min(seam.x,seam.y),.006,aa);
       }else if(plaza||best> -aa){
         vec2 unit=vec2(.341,.494);${balanced?`
         // Preserve the two gutter courses perpendicular to the traffic.
         float traffic=width>0.&&!plaza?1.:0.;
         float strip=traffic*step(edge+.024*(grain.g-.5),.258);
         float track=traffic*(1.-smoothstep(.11,.41,abs(abs(bed.x-.21*(large.z-.5))-.842)));
         float seep=traffic*(1.-smoothstep(.023,.54,edge));
         vec2 shift=vec2(.129,.031)*(wear.yz-.5)+vec2(.024,.011)*(grain.xy-.5);
         bed+=traffic*shift;
         if(strip>.5){
           bed=vec2(bed.y,edge+.073);du=vec2(du.y,dot(dx*grid,fromLip));dv=vec2(dv.y,dot(dy*grid,fromLip));
           stoneFrame=mat2(stoneFrame[1],grid*fromLip);
         }`:''}
         vec2 uvSet=bed*unit;
         if(width>0.){
           // Same twelve-course scan, stagger and pitch as the district mesh.
           unit=vec2(.253,.577)*(plaza?.922:1.);
           vec2 bond=fract((floor(bed.y*12.*unit.y+.5)+.29)*vec2(.36819,.73141));
           unit.x*=.829+.306*bond.x;
           uvSet=bed*unit+vec2(bond.y,0.);
         }
         vec3 block=textureGrad(cpSett,uvSet,du*unit,dv*unit).rgb;
         float bed=1.-smoothstep(.076,.263,block.g);
         float amount=plaza?1.:smoothstep(-aa,aa,best);
         vec3 stone=mix(vec3(block.g),block,.517)*mix(vec3(.61,.653,.68),vec3(.808,.776,.712),large.b);
         tint=mix(tint,stone*patina*(1.-.246*bed),amount);
         rough=mix(rough,.69+.154*grain.y+.091*bed,amount);
         bump=mix(bump,.168*(grain.yx-.5),amount);${balanced?`
         // Derive the bevel from two adjacent colour samples instead of
         // uploading a separate AO/height map for the citywide renderer.
         float closeSetts=1.-smoothstep(.016,.058,aa);
         if(closeSetts>.0){
           vec2 gx=du*unit,gy=dv*unit;
           float sx=textureGrad(cpSett,uvSet+unit*vec2(.009,.0),gx,gy).g;
           float sy=textureGrad(cpSett,uvSet+unit*vec2(.0,.009),gx,gy).g;
           vec2 slope=clamp((block.g-vec2(sx,sy))*1.67,vec2(-.37),vec2(.37));
           bump+=stoneFrame*slope*amount*closeSetts;
           tint*=1.-amount*closeSetts*clamp(.58*(sx+sy-2.*block.g),0.,.236);
         }
         float rake=traffic*cpLine(edge-.258,.006,aa);
         tint*=1.-amount*(.134*track+.264*seep+.49*rake+.17*cpLine(best,.02,aa));
         rough-=amount*(.098*track+.038*seep);
         cpDrainage=mix(cpDrainage,.14+.346*bed+.33*seep,amount);
         cpMetal*=1.-amount;`:''}
       }
     }
`}     bump=bump*grid*(.29+.71*fine);
     tint=max(tint,vec3(.007));
   }
`:`   // A cast frame inside a rough cold-patch skirt. Use normalized
   // metres here so both vault doors and small valves get anti-aliasing.
   void cpIron(vec2 delta,mat2 basis,float id,vec2 size,float px,vec4 grit,vec4 chips,float age,
      inout vec3 tint,inout float rough,inout vec2 bump){
     vec2 at=delta/size;
     vec2 D=abs(delta)-size;
     float r=id==2.?max(D.x,D.y):(length(at)-1.)*size.x;
     float scale=min(size.x,size.y);
     float fade=1.-smoothstep(.145,.429,px/scale);
     float skirt=.081+.137*age;
     float edge=r+(.013*(grit.a-.5)+.053*(chips.g-.5))*(id<2.?1.:.42);
     // Some castings have a square milled patch, others a feathered
     // ring of binder. Keep the scar inside the reserved road area.
     float seated=id<2.?smoothstep(.185,.76,age):1.;
     float square=(id<2.&&age>.68)?1.:0.;
     float rim=max(D.x,D.y)-.053+.042*(chips.w-.5)+.031*(grit.y-.5);
     float disturbed=mix(cpLine(edge,skirt,px),1.-smoothstep(-.041,.051,rim),square);
     float binder=cpLine(mix(edge-.014,rim,square),.016+.009*chips.r,px);
     float chip=smoothstep(.422,.81,.52*grit.z+.48*chips.w);
     float gritBand=cpLine(edge-.063,.067,px)*chip;
     float bed=cpLine(r-.028,.047,px);
     tint*=max(.057,1.-fade*((.188+.273*seated)*disturbed+.416*binder+.391*bed));
     tint+=vec3(.047,.036,.028)*(gritBand+.114*disturbed)*fade;
     rough-=.157*fade*binder;
     if(r>px)return;
     vec2 uv=vec2(.25+.5*mod(id,2.),.75-.5*floor(id*.5));
     uv+=vec2(.231,-.231)*clamp(at,vec2(-1.053),vec2(1.053));
     // Some covers have a foundry line below the letters. On older
     // unmarked versions, the upper tread continues below the legend.
     bool plain=id<.5&&age<.578&&at.y>.185;
     if(plain)uv.y=1.5-uv.y;
     float h=texture2D(cpFoundry,uv).r;
     float mask=(1.-smoothstep(-px,px,r))*fade;
     float oxide=smoothstep(.19,.76,.59*age+.233*chips.r+.177*grit.x);
     float crown=smoothstep(.242,.49,h);
     float patina=smoothstep(.291,.679,.537*chips.z+.296*grit.g+.167*age);
     float polish=smoothstep(.392,.834,h)*(.58+.42*grit.w);
     float streak=smoothstep(.636,.862,.56*chips.w+.44*grit.a);
     vec3 metal=mix(vec3(.156,.163,.168),vec3(.193,.131,.097),oxide);
     metal=mix(metal,vec3(.285,.278,.251),polish*.71);
     metal*=.082+h*h*(.852+.309*chips.y+.539*grit.g);
     metal=mix(metal,vec3(.077,.044,.023),.412*patina*(1.-polish));
     metal+=.108*streak*vec3(.841,.856,.852)*polish;
     metal*=1.-.242*chip*(1.-polish);
     vec2 slope=vec2(.054*(grit.x-.5),.057*(grit.y-.5));
     if(id<2.){
       // The annular joint traps dirt. The proud toe of the casting
       // is burnished even when the inset tread has oxidised.
       float slot=cpLine(r+.026,.008,px);
       float toe=cpLine(r+.012,.009,px);
       float burnish=toe*(.414+.569*chips.w);
       metal*=1.-.772*slot;
       metal+=vec3(.171,.165,.148)*burnish;
       slope+=at*(.218*toe-.165*slot);
       polish=max(polish,burnish);
     }
     if(px<.045*scale){
       vec2 normalXY=vec2(h-texture2D(cpFoundry,uv+vec2(.002,0.)).r,
                            texture2D(cpFoundry,uv+vec2(0.,.002)).r-h);
       normalXY.y*=plain?-1.:1.;
       slope+=normalXY*1.123*(1.-smoothstep(.01,.045,px/scale));
     }
     // The occasional pink locate stroke can continue over the lip.
     if(id<.5&&age>.953){
       float stripe=abs(delta.y+.017+.039*delta.x+.019*(grit.z-.5));
       float film=(1.-smoothstep(.029,.072,stripe))*(1.-smoothstep(.178,.29,abs(delta.x)));
       film*=crown*smoothstep(.218,.681,.63*chips.w+.37*grit.x);
       metal=mix(metal,vec3(.582,.072,.19),film*.627);
     }
     tint=mix(tint,metal,mask);
     rough=mix(rough,.606-.317*polish+.106*oxide,mask);
     cpMetal=mask*(.064+.461*polish)*(1.-.617*oxide);
     bump=mix(bump,slope*basis,mask);
     cpDrainage*=1.-.614*mask;
   }
   #ifdef PARK_GROUND
   ${madison?.shader||''}
   #endif
   // Only the current tile's road centres are sent to WebGL. Use world
   // coordinates on both sides of a tile seam. No second street plane.
   uniform int cpCourseCount;
   uniform vec4 cpCourses[${2*courseLimit}];
   void cpBelgian(float plaza,mat2 grid,vec2 dx,vec2 dy,float areaPx,float edge,vec3 eye,
                  vec4 large,vec4 wear,vec4 grain,vec4 chips,vec4 grit,
                  inout vec4 stone,inout vec3 normalAmount){
      vec2 local=vec2(0.),axis=vec2(1.,0.);
      float best=-1.,age=0.,width=0.,fitted=0.;
      for(int j=0;j<${courseLimit};j++){
         if(j>=cpCourseCount)break;
         vec4 line=cpCourses[2*j],info=cpCourses[2*j+1];
         if(mod(info.w,2.)!=plaza)continue;
         vec2 p=cpMetres-line.xy;
         float x=dot(p,vec2(line.w,-line.z)),z=dot(p,line.zw);
         float d=min(min(z,info.x-z),info.y-abs(x));
         if(d>best){
            local=vec2(x,z);
            best=d;age=info.z;axis=line.zw;width=info.y;fitted=step(1.5,info.w);
         }
      }
      if(best<-.43)return;
      float aa=max(.0021,areaPx);
      float mask=smoothstep(-aa,aa,best+.152*(grain.x-.5)+.053*(chips.z-.5));
      if(mask<=.0)return;
      mat2 frame=grid*mat2(axis.y,-axis.x,axis.x,axis.y);
      float detail=1.-smoothstep(.023,.126,areaPx);
      float seep=1.-smoothstep(.023,.54,edge);
      // Slabs to the storefronts and grade-level granite crossings at
      // Fulton and Front. The edge course is cut from long curb stones.
      float side=abs(local.x)-(width>12.?5.76:3.42);
      float crossCut=width>12.?min(abs(local.y-56.3),abs(local.y-87.5))-1.48:20.;
      bool paving=plaza>.5&&(side>=0.||crossCut<0.);
      if(plaza>.5)edge=abs(side);
      float strip=step(edge+.024*(grain.g-.5),.258)*(1.-plaza);
      float wheel=abs(abs(local.x-.21*(large.z-.5))-.842);
      float polish=(1.-smoothstep(.11,.41,wheel))*(1.-plaza);
      vec2 shift=(.57+.61*age)*(vec2(.177,.044)*(wear.yz-.5)+vec2(.032,.014)*(grain.xy-.5));
      vec2 bed=mix(local+shift,vec2(local.y+shift.x,edge+.073),strip);
      vec2 gx=dx*frame,gy=dy*frame;
      if(fitted>.5||paving){
         // Recent granite work uses tighter joints and more regular
         // bedding. Keep the chisel rolls, corner chips and varied lengths.
         bool coping=paving&&side>=0.&&side<.273&&crossCut>=0.;
         vec2 size=coping?vec2(1.831,.273):paving?vec2(1.021,.725):vec2(.262,.129);
         vec2 q=bed-.57*shift;
         if(strip>.5)q=vec2(local.y+.21*shift.x,edge);
         if(paving)q=coping?vec2(local.y,side):local;
         float j=floor(q.y/size.y);
         float hash=fract(j*.723514+axis.x*3.137);
         size.x*=.88+.24*hash;
         vec2 st=vec2(q.x/size.x+.5*mod(j,2.)+.19*hash,q.y/size.y);
         vec2 d=(fract(st)-.5)*size;
         vec4 lot=cpCell(floor(st)+vec2(163.,73.));
         float radius=paving?.004:.005+.013*lot.x;
         vec2 wall=abs(d)-.5*size+radius;
         vec2 corner=max(wall,vec2(0.));
         vec2 N=dot(corner,corner)>.00000001?normalize(corner):
                  wall.x>wall.y?vec2(1.,0.):vec2(0.,1.);
         N*=sign(d);
         float chip=smoothstep(.527,.869,.33*chips.x+.295*grit.a+.375*lot.b);
         float gap=radius-length(corner)-min(0.,max(wall.x,wall.y));
         gap-=.0027*(grit.z-.5)+.0042*(chips.g-.5)+.0067*chip;
         if(coping)N=N.yx*vec2(sign(local.x),1.);
         if(strip>.5)N=N.yx*vec2(-sign(local.x),1.);
         float spread=max(.00052,.49*(abs(dot(N,gx))+abs(dot(N,gy))));
         float joint=cpLine(max(0.,gap),paving?.0034:.003+.0026*lot.z,spread);
         float crown=cpLine(max(0.,gap),paving?.012:.011,spread);
         float hem=cpLine(edge-(paving?.0:.258),.0064,aa);
         vec3 dark=vec3(.113,.124,.135),buff=vec3(.281,.263,.242);
         float tone=clamp(.78*lot.g+.235*lot.b+.196*(wear.z-.5),.0,1.);
         vec3 block=mix(dark,buff,tone);
         vec3 granite=textureGrad(cpSlab,local*.43,gx*.43,gy*.43).rgb;
         block*=vec3(.819)+.529*mix(vec3(granite.g),granite,.294);
         float wash=smoothstep(.454,.783,.46*large.x+.293*wear.b+.247*grain.z);
         block*=1.048-.251*wash+.232*(grain.z-.5)-.087*polish;
         block*=mix(vec3(1.),vec3(.739,.697,.611),age*wash);
         if(paving){
            block*=coping?vec3(1.388,1.36,1.32):vec3(1.254,1.268,1.302);
            hem=cpLine(min(abs(crossCut),abs(side)),.0041,aa);
         }
         float shell=smoothstep(.584,.836,.61*grit.z+.39*chips.r);
         block*=1.+detail*(.176*(chips.x-.5)+.413*shell-.247*chip+.362*(grit.g-.5));
         float pits=smoothstep(.635,.87,.51*chips.z+.31*grit.b+.18*grain.y);
         block*=1.-detail*(.523*pits+.149*smoothstep(.687,.824,.58*wear.g+.42*lot.y));
         float shade=.599*joint+.153*crown+.353*hem;
         float visible=1.-smoothstep(.025,.129,areaPx);
         block*=1.-mix(paving?.016:.083,shade,visible)-.333*seep;
         vec2 slope=.069*(chips.rg-.5)+.097*(grit.yz-.5)+.065*(lot.xw-.5);
         slope+=N*(crown-.647*joint)*(.295+.079*lot.z);
         float gloss=.707+.084*lot.a-.137*polish+.067*joint-.137*wash;
         stone=vec4(block,gloss);
         normalAmount=vec3(frame*slope,mask);
         return;
      }
      // A scanned tile has twelve courses. Displace the bed slowly,
      // turn two rows along the gutter and vary stone length by course.
      vec2 freq=vec2(.253,.577)*mix(1.,.922,plaza);
      float row=bed.y*12.*freq.y+.5;
      vec2 bond=fract((floor(row)+.29)*vec2(.36819,.73141));
      freq.x*=.829+.306*bond.x;
      vec2 u=bed*freq+vec2(bond.y,0.);
      gx=mix(gx,gx.yx,strip)*freq;
      gy=mix(gy,gy.yx,strip)*freq;
      // The measured stone faces stand proud of the mortar. Walk a
      // short view ray into the same packed scan used in SoHo, fading
      // out well before the footprints span a whole block. No parallax
      // across the bond boundaries, where adjacent courses have new UVs.
      float distanceToJoint=min(fract(row),1.-fract(row))*.144;
      float close=1.-smoothstep(.016,.055,areaPx);
      float heightFade=cpProfileReady*close;
      vec3 face=vec3(1.,.878,.681);
      if(heightFade>.001&&dot(eye,eye)<94.3){
         vec2 localEye=(grid*eye.xz)*frame;
         vec2 ray=mix(localEye,localEye.yx*vec2(1.,-sign(local.x)),strip)/max(.57,abs(eye.y));
         float focus=(1.-smoothstep(4.32,9.71,length(eye)))*smoothstep(.0,.023,distanceToJoint);
         vec2 stride=clamp(ray*.026,vec2(-.064),vec2(.064))*freq*focus*heightFade;
         if(focus>.01){
           vec2 upper=u+.144*stride;
           float top=textureGrad(cpProfile,upper,gx,gy).b;
            u+=(top-.684)*stride;
         }
      }
      // Fit a plane to a triangle of 10 mm samples. The same three
      // taps give us slope, contact shade and polish, including when
      // a warm-coloured stone is actually flush with its neighbour.
      // Eco reuses the colour scan here instead of loading a height map.
      vec2 N=vec2(0.);
      if(close>.001){
         vec3 a=textureGrad(cpProfile,u-freq*vec2(.009,.0052),gx,gy).rgb;
         vec3 b=textureGrad(cpProfile,u+freq*vec2(.009,-.0052),gx,gy).rgb;
         vec3 c=textureGrad(cpProfile,u+freq*vec2(0.,.0104),gx,gy).rgb;
         face=(a+b+c)/3.;
         vec3 levels=mix(vec3(a.g,b.g,c.g),vec3(a.b,b.b,c.b),cpProfileReady);
         N=vec2(levels.x-levels.y,.5*(levels.x+levels.y)-levels.z)*vec2(1.87,2.16);
         N=clamp(N,vec2(-.43),vec2(.43));
      }
      vec3 block=textureGrad(cpSett,u,gx,gy).rgb;
      float joint=1.-smoothstep(.082,.257,block.g);
      float rake=max(cpLine(edge-.292,.007,aa),cpLine(distanceToJoint,.0058,aa))*detail;
      float warm=clamp(.416+2.97*(block.r-block.b)+.163*(wear.y-.5),0.,1.);
      vec3 granite=mix(vec3(block.g),block,.453);
      granite*=mix(vec3(.595,.699,.816),vec3(.804,.774,.732),warm);
      granite*=.821+.211*wear.z+.124*(large.y-.5)-.091*polish-.113*age;
      granite*=1.-.216*joint-.237*rake-.368*seep;
      float throat=1.-smoothstep(.374,.645,face.b);
      float crown=smoothstep(.563,.874,face.b)*smoothstep(.724,.984,face.r);
      float shade=smoothstep(.53,.923,face.r);
      granite*=1.+heightFade*(.177*crown-.289*throat-.241*(1.-shade));
      granite+=heightFade*vec3(.029,.024,.019)*throat*grit.a;
      vec2 slope=.113*(chips.zw-.5)+.094*(grain.xy-.5);
      slope+=mix(N,N.yx*vec2(-sign(local.x),1.),strip)*close*(1.-.57*joint);
      float recess=clamp(mix(face.g-block.g,.133*throat,cpProfileReady),0.,.36);
      granite*=1.+close*(.246*(grit.b-.5)-.94*recess);
      // Earlier bituminous repairs persist in individual recessed joints.
      float seal=smoothstep(.723,.907,.431*wear.a+.294*large.r+.183*grain.z+.092*chips.r+.129*joint+.212*age);
      float lip=cpLine(best,.023,aa);
      granite*=1.-.242*seal-.351*lip;
      granite+=seep*.093*smoothstep(.63,.84,.71*chips.a+.29*grit.r)*vec3(1.,.751,.496);
      float gloss=.663+.161*grain.a-.209*polish+.084*joint-.081*seal;
      gloss=clamp(gloss+heightFade*(.52*(face.g-.864)-.134*crown+.047*throat),.333,.962);
      stone=vec4(granite,gloss);
      normalAmount=vec3(frame*slope,mask*(1.-.947*seal));
   }
   void cpSample(out vec3 tint,out float rough,out vec2 bump,vec3 eye){
     float kind=floor(cpType+.5);
     float cpFilm=cpWeather.x*cpWeather.w;
     if(kind==23.)kind=1.;
     ${window.RiversidePaving?.('cpMetres','kind')||''}
     #if CP_FAMILY == 1
       if(kind==1.||kind==11.)discard;
     #elif CP_FAMILY == 2
       if(kind<.5)discard;
     #endif
     // Keep the scans, utility patches and noise continuous across tiles.
     // Rotate only the sidewalk flags to the local street grid.
     mat2 grid=mat2(.998027,.062791,-.062791,.998027);
     // Unroll the curb texture perpendicular to this return. A fixed
     // diagonal projection collapses to stripes where it runs parallel.
     vec2 p=grid*cpMetres+cpWall*(kind==11.?grid*cpLocal:vec2(.79,.64));
     vec2 dx=dFdx(p),dy=dFdy(p);
     // Long, oblique road pixels can still resolve a feature across a
     // kerb or wheel path. Use the projected footprint between the axes
     // for broad wear, and keep the long axis for anti-aliasing fine cuts.
     vec2 footprint=vec2(length(dx),length(dy));
     float px=max(.0005,.52*max(footprint.x,footprint.y));
     float areaPx=clamp(.51*sqrt(abs(dx.x*dy.y-dx.y*dy.x)),.32*px,px);
     float middle=1.-smoothstep(.065,.252,areaPx);
     float fine=1.-smoothstep(.021,.12,px);
     vec4 large=cpRandom(p*.119);
     vec4 wear=cpRandom(p*.578+13.);
     vec4 grain=cpRandom(p*2.17);
     vec4 chips=cpRandom(p*27.);
     vec4 grit=cpRandom(p*131.);
     float damp=smoothstep(.56,.804,.37*wear.b+.28*grain.r+.28*large.g+.07*chips.r);
     float patina=.844+.178*large.x+.094*wear.y+.055*grain.b;
     cpDrainage=.143+.166*damp;
     bump=.128*(grit.zw-.5)+.063*(chips.yw-.5)+.036*(grain.xy-.5);
     rough=.81+.12*(grain.a-.5);

     float distanceToEdge=4.;
     vec2 fromLip=vec2(0.);
     if(cpSurvey>.5&&(kind<1.5||kind==12.)&&areaPx<.602){
       distanceToEdge=mix(cpEdge(cpMetres,false,areaPx,fromLip),4.,smoothstep(.265,.602,areaPx));
     }
     #if defined(PARK_GROUND) && (CP_FAMILY == 0 || CP_FAMILY == 2)
     if(kind==1.&&(pkInfo.x>0.||pkInfo.z>0.)){
       float site=pkArea(cpMetres-cpBasis.xy);
       vec2 at=cpMetres;
       if(site==1.)at+=vec2(262.832635,2260.408019);
       vec2 local=mat2(.99803206,.06270541,-.06270541,.99803206)*at;
       if(site>.5&&(site!=1.||msInside(local))){
         // Inscope's lowered footway (1.2) has its own narrow curb.
         // Ignore the flat survey's wider sett band on that path.
         float margin=abs(cpType-1.2)<.01?3.:distanceToEdge;
         msPark(local,margin,dx,dy,px,areaPx,tint,rough,bump,site);
         bump=bump*grid*(.29+.71*fine);
         return;
       }
     }
     #endif
     #if CP_FAMILY == 0 || CP_FAMILY == 1
     vec4 graniteCourse=vec4(0.);
     vec3 cobble=vec3(0.);
     if(cpCourseCount>0&&(kind<.5||kind==5.)){
       cpBelgian(step(.5,kind),grid,dx,dy,areaPx,distanceToEdge,eye,
                  large,wear,grain,chips,grit,graniteCourse,cobble);
     }
     if(kind<.5){
       // A block can have newer dark binder or a grey, oxidised wearing
       // course. Keep this field in a continuous frame across the island.
       vec4 district=cpRandom(p*.0186+29.);
       vec2 history=cpWearing(cpMetres);
       float condition=history.y;
       float oxidation=clamp(.713*history.x+.287*smoothstep(.24,.754,.56*district.r+.32*district.b+.12*large.r),0.,1.);
       vec2 q=p*.314;
       vec3 t=texture2D(cpAsphalt,q,-.39).rgb;
       vec3 alt=texture2D(cpAsphalt,mat2(.71,-.94,.94,.71)*q+51.).rgb;
       vec2 n=texture2D(cpAsphaltN,q,-.22).xy*2.-1.;
       // Keep the scanned aggregate in phase with the paint. Low
       // frequencies come from oxidation and the last paving pass.
       vec3 rock=mix(t,alt,.103+.319*large.w);
       rock=max(vec3(.022),rock+(rock-vec3(.197,.184,.172))*.23);
       float guide=0.,wheel=0.,dress=0.,warm=0.,joint=0.,bleed=0.,polish=0.,dripSite=0.;
       float brake=0.,grooves=0.;
       vec4 pressure=cpPressure(cpMetres,dx*grid,dy*grid,large,chips,areaPx);
       // Pavement breakup between the sub-centimetre scan and half-
       // metre drainage stains. Grain remains legible at a walking angle.
       vec4 scaleNoise=texture2D(cpNoise,(p*8.93+.24*grain.yw)/256.,-.43);
       float mineralAge=.42*scaleNoise.a+.29*grain.w+.19*wear.y+.1*chips.b;
       float eroded=smoothstep(.571,.782,mineralAge+.172*(condition-.5));
       if(cpSurvey>.5&&areaPx<.384){
         vec4 lane=cpTravel(cpMetres);
         float lateral=lane.z;
         float D=abs(lateral);
         guide=lane.w*(1.-smoothstep(1.43,2.12,D))*(1.-smoothstep(.158,.384,areaPx));
         vec2 normal2=grid*vec2(-lane.y,lane.x);
         float crossPx=clamp(.52*(abs(dot(dx,normal2))+abs(dot(dy,normal2))),.001,1.32*px);
         // Long swipes along the local traffic direction. The transverse
         // sample coordinate follows the local lane through bends.
         float along=abs(lane.x)>abs(lane.y)?p.x:p.y;
         vec4 roll=cpRandom(vec2(lateral*3.95,along*.136)+14.);
         vec4 drag=texture2D(cpNoise,(vec2(lateral*25.3,along*.941)+8.)/256.,-.42);
         float axle=abs(D-.802-.167*(large.w-.5)-.122*(roll.x-.5)-.031*(scaleNoise.g-.5));
         float line=(1.-smoothstep(.046,.448+crossPx,axle))*min(1.,.256/crossPx);
         float useRate=smoothstep(.22,.711,.35*roll.g+.35*large.b+.30*district.y);
         // Keep both track widths coherent across a lane, then feather
         // the print away as the local binder or aggregate changes.
         float coat=smoothstep(.295,.659,.47*large.r+.329*wear.w+.201*district.b);
         float traffic=guide*(.481+.711*useRate)*(.633+.561*coat);
         float exposure=.536+.394*history.x+.208*condition;
         wheel=traffic*line*exposure;
         float rubber=cpLine(axle-.081,.024,crossPx)*smoothstep(.389,.789,roll.g);
         polish=traffic*(.716*line+.284*rubber)*(.51+.43*roll.w+.16*drag.g);
         // Engine and transmission spots collect between the paths,
         // usually in small broken clusters rather than an unbroken line.
         float drip=smoothstep(.472,.775,.38*wear.g+.32*scaleNoise.x+.19*chips.x+.11*grain.z);
         float center=1.-smoothstep(.057,.557+px,abs(lateral+.47*(grain.a-.5)));
         dripSite=guide*center;
         bleed=dripSite*(.129+.842*drip+.278*wear.x)*smoothstep(.244,.724,roll.r);
         float edge=abs(D-(1.414+.068*(roll.a-.5)+.017*(chips.b-.5)));
         joint=guide*cpLine(edge,.014,crossPx)*smoothstep(.38,.7,large.y)*smoothstep(.22,.68,wear.w);
         float polishFringe=cpLine(axle-.299,.141,crossPx);
         dress=guide*.18*(roll.b-.5)+traffic*((.132+.494*line)*(drag.a-.5)*middle-.215*rubber+.136*polishFringe)*exposure;
         warm=guide*smoothstep(.41,.8,large.g)*smoothstep(.38,.723,roll.w);
         // Dark strips of embedded rubber alternate with lighter
         // polished stone. The contact is about a tyre wide and breaks
         // up toward the edge of each traffic guide.
         float shoulder=1.-smoothstep(.031,.158+crossPx,axle);
         float dragMark=smoothstep(.471,.707,.381*roll.r+.364*wear.b+.255*large.g);
         brake=guide*shoulder*dragMark*(.44+.56*useRate)*middle;
         grooves=brake*(.32+.68*drag.b)*(.763+.294*scaleNoise.r);
         dress+=middle*traffic*(.154*line*(drag.g-.584)-.113*rubber)-.206*grooves;
       }
       CpRepair job=cpRestore(p,dx,dy,grain,chips);
       vec4 row=job.seed;
       vec2 centerDelta=job.delta,extent=job.extent;
       float cut=job.cut;
       float intact=(.63+.37*smoothstep(.04,.63,condition))*(1.-smoothstep(.16,.51,areaPx));
       float present=step(.539,row.x)*intact;
       float relaid=job.fill*intact;
       float seam=job.rim*intact;
       float scar=cpLine(cut-.056,.042,job.aa)*present;
       vec2 fracture=cpBreaks(p,large,wear,grain,chips,grit);
       vec2 aa=max(vec2(.42*areaPx),.54*(abs(dx)+abs(dy)));
       float crack=cpLine(fracture.x,.009,aa.x)*smoothstep(.47,.715,wear.r);
       crack+=cpLine(fracture.y,.01,aa.y)*smoothstep(.46,.72,grain.g);
       // Some fractures have been routed and filled with rubberised
       // asphalt. A short overband flows out beyond the original lip.
       float spread=.024+.019*grain.w+.012*(chips.x-.5);
       float fillX=cpLine(fracture.x,spread,aa.x)*smoothstep(.435,.732,.53*large.z+.47*wear.r);
       float fillY=cpLine(fracture.y,spread*.68,aa.y)*smoothstep(.532,.764,.38*large.b+.62*wear.g);
       float sealed=max(fillX,fillY)*(.541+.48*grain.a)*(1.-relaid)*middle;
       float spall=cpLine(fracture.x-.065,.057,px)*smoothstep(.58,.82,wear.r);
       float oil=damp*smoothstep(.47,.7,large.b);
       float stain=smoothstep(.513,.808,.37*wear.a+.303*grain.b+.22*chips.b+.107*grit.g);
       float edge=distanceToEdge+.102*(grain.g-.5)+.054*(chips.a-.5);
       float gutter=1.-smoothstep(.087,.601+.306*(wear.x-.5),edge);
       float dirt=clamp(gutter*(.38+.627*wear.x)+.56*oil+.43*seam,0.,1.);
       float tar=cpLine(edge-.087,.067,areaPx)*(.362+.706*wear.z);
       // Water drains toward the surveyed curb but can hang in the
       // wheel ruts and at either edge of a sealed cut. A new lift is
       // usually proud of the older course. Leave its crown drier.
       float hollow=smoothstep(.257,.751,.37*large.g+.29*wear.g+.187*wear.b+.153*grain.z);
       cpDrainage=clamp(.123+.349*hollow+.153*wheel+.079*bleed+.466*gutter+
                        .272*seam+.167*scar+.084*sealed-.142*relaid,.043,1.);
       float fineDust=smoothstep(.74,.96,grit.g)*smoothstep(.54,.73,grain.x);
       float bond=smoothstep(.406,.706,.437*large.a+.295*wear.r+.177*grain.b+.091*scaleNoise.x);
       float weather=(.821+.194*large.a+.127*wear.x+.084*bond)*(1.-(.158+.223*condition)*stain);
       float repair=(1.-(.192+.474*row.z)*relaid)*(1.-(.31+.263*wear.w)*seam+.142*scar);
       float age=1.-(.653*min(1.,crack)+.214*spall)*(1.-relaid)*(.106+.854*condition);
       vec3 base=mix(vec3(.248,.277,.294),vec3(.493,.512,.521),oxidation);
       base*=mix(vec3(.952,.982,1.026),vec3(1.093,1.026,.933),district.a);
       // Abraded lanes scatter paler aggregate under a shallow, dusty
       // tyre print. Preserve the natural grain even on very new asphalt.
       float scale=1.029+dress-(.324+.153*condition)*wheel-.614*joint-.106*warm-.514*bleed;
       float mineral=(grit.b-.5)*.344+(chips.a-.5)*.245+(scaleNoise.g-.5)*.116;
       // The tread presses a darker path into the road. Between axles
       // only the intermittent engine drips collect. A fresh lift has
       // yet to acquire quite the same pressure stain as the old course.
       float printed=smoothstep(.246,.719,.56*large.g+.28*wear.w+.16*grain.w);
       float rubberPress=(.88-.36*relaid)*(.57+.49*printed+.29*condition);
       float wornCourse=.231*pressure.x+.124*pressure.y+.097*pressure.w;
       wornCourse*=.83+.481*scaleNoise.z+.392*(grit.x-.5);
       float middleOil=pressure.z*smoothstep(.403,.722,.528*wear.z+.228*grain.g+.244*large.x);
       wornCourse+=middleOil*(.179+.213*chips.a);
       float rollingScale=max(.253,scale+mineral*middle);
       rollingScale*=max(.43,1.-rubberPress*wornCourse);
       tint=mix(rock,alt,.41*relaid)*base*rollingScale*repair*weather*age;
       tint*=mix(vec3(1.),vec3(1.086,.981,.868),middleOil);
       tint=mix(tint,vec3(.013,.014,.016)*(.617+.741*grit.r),sealed*.812);
       float sluice=smoothstep(.41,.773,.596*wear.b+.404*large.r);
       tint*=max(.19,1.-.308*dirt-.266*tar-gutter*(.086+.123*sluice));
       tint*=mix(vec3(1.),vec3(.837,.779,.726),eroded);
       tint+=vec3(.068,.061,.053)*fineDust*(1.+gutter);
       // Resolve pale stone faces, dark sockets and flecks of mica from
       // the same scanned aggregate as the paint. Keep the average at
       // distance instead of amplifying individual subpixel grains.
       float relief=1.-smoothstep(.008,.065,areaPx);
       float tooth=t.g+.078*(grit.b-.5)+.043*(chips.b-.5);
       float quartz=smoothstep(.217,.338,tooth);
       float pocket=1.-smoothstep(.081,.165,tooth);
       float exposedStone=relief*(.43+.382*oxidation+.261*condition+.173*eroded)*(1.-.683*sealed-.214*relaid);
       tint*=1.+exposedStone*(.27*quartz-.414*pocket);
       tint+=vec3(.035,.034,.033)*quartz*exposedStone*(.23+.611*grit.x+.392*polish);
       tint*=mix(vec3(1.),vec3(.857,.802,.767),grooves);
       float litter=gutter*smoothstep(.67,.805,grain.g*.22+chips.y*.39+grit.x*.39);
       tint+=vec3(.179,.129,.058)*litter;
       // Along the gutter, traffic leaves isolated patches of pale silt
       // on a dark swept seam. The water line is discontinuous and varies
       // slowly along the block. No open-water or mirror effect.
       if(gutter>.001&&middle>0.){
         float tide=.231+.397*(wear.z-.5)+.137*(grain.z-.5)+.027*(chips.b-.5);
         float crust=cpLine(edge-tide,.032,areaPx)*smoothstep(.502,.763,wear.g);
         float muck=smoothstep(.407,.745,.43*grain.x+.39*wear.y+.18*scaleNoise.z);
         float splash=gutter*middle*(.28+.72*muck);
         float debris=smoothstep(.602,.808,.56*chips.a+.27*grit.r+.17*grain.g);
         tint=mix(tint,tint*vec3(.783,.687,.577),splash);
         tint+=vec3(.074,.061,.046)*(.142*crust*middle+.74*debris*splash);
         float grout=distanceToEdge+.009*(grit.x-.5)+.027*(chips.z-.5);
         float caulk=cpLine(grout-.018,.024,areaPx);
         float pitch=cpLine(grout-.063,.017,areaPx)*smoothstep(.42,.77,wear.z);
         tint*=1.-fine*(.426*caulk+.251*pitch);
         bump+=fine*(.162*caulk-.098*pitch)*(grid*fromLip);
         tint*=1.-(.338+.229*sluice)*(1.-smoothstep(.009,.112+areaPx,distanceToEdge))*middle;
         // A broken line of fines accumulates beyond the caulk. Thin
         // runoff carries the lighter crushed stone a little farther.
         float bank=smoothstep(.383,.721,.489*wear.r+.331*grain.y+.18*chips.z);
         float deposit=cpLine(grout-.122-.132*(grain.x-.5),.083,areaPx)*bank*fine;
         float ballast=smoothstep(.54,.806,.594*chips.b+.406*grit.r);
         tint*=1.-deposit*(.462-.235*ballast);
         tint+=deposit*ballast*vec3(.198,.153,.092)*(.535+.654*grit.y);
         bump+=.283*deposit*(chips.yw-.5);
         // Flood residue behind compacted grit has a scalloped edge.
         // The next pass of a wheel sweeps the outer shoulder clean.
         float shell=grout-.204-.186*(grain.g-.5)-.367*(wear.b-.5);
         float sweep=cpLine(shell,.044,areaPx)*fine*bank;
         float grains=smoothstep(.55,.812,.66*chips.b+.34*grit.z);
         float scour=smoothstep(.44,.784,.573*wear.x+.254*grain.x+.173*scaleNoise.x);
         float band=(1.-smoothstep(-.055,.044,shell))*gutter*scour;
         tint*=1.-band*vec3(.184,.228,.269)-.098*sweep;
         tint+=vec3(.149,.127,.097)*grains*(sweep+.418*band)*(.674+.466*grit.a);
       }
       // Patched shoulder, low ferric wash and cast iron transition
       // strip continue from the edge of the grate up to the actual curb.
       if(cpSurvey>1.5&&distanceToEdge<1.064&&areaPx<.15){
         vec2 f=cpInlet();
         if(abs(f.x)<1.081&&abs(f.y)<.756){
           float fade=1.-smoothstep(.046,.144,areaPx);
           float border=max(abs(f.x)-.475,-f.y-.348);
           float run=border+.072*(scaleNoise.g-.5)+.043*(chips.y-.5);
           float lift=1.-smoothstep(.009,.157,run);
           float bitumen=cpLine(run-.006,.013+.016*grain.z,areaPx)*(.41+.59*scaleNoise.x);
           float wash=(1.-smoothstep(.02,.375,border))*smoothstep(.33,.772,.467*wear.g+.533*grain.b);
           cpDrainage*=1.-.733*fade*(1.-smoothstep(.016,.389,border));
           tint*=1.-fade*(.423*bitumen+.227*lift+.131*wash);
           tint+=vec3(.061,.033,.012)*wash*(.513+.49*grit.y)*fade;
           float strap=(1.-smoothstep(.439-areaPx,.463+areaPx,abs(f.x)))*smoothstep(.256,.29,f.y);
           vec3 plate=vec3(.058,.053,.048)*(.42+.77*grit.g+.358*grain.r);
           plate*=1.-.692*cpLine(distanceToEdge-.016,.012,areaPx);
           tint=mix(tint,plate,strap*fade);
         }
       }
       // Binder reflects at a shallower angle than dusty aggregate.
       rough=clamp(.789-.147*relaid-.077*dirt-.215*seam-.133*tar+.155*(wear.r-.5)+.058*crack-.243*polish-.157*bleed-.137*joint+.115*eroded-.319*sealed,.402,.968);
       rough=clamp(rough+exposedStone*(.104*pocket-.116*quartz)-.084*grooves,.351,.971);
       bump+=((1.084+.32*exposedStone)*n+.059*(wear.rg-.5)+.022*(large.rb-.5)+.109*(scaleNoise.zx-.5))*(1.-.47*polish);
       bump+=.155*seam*job.face-.153*sealed*(chips.xy-.5);
       // Milling and cold patch age unevenly. Darken the sealant
       // bleed and catch the pale aggregate thrown beyond the cut.
       float exposed=cpLine(cut-.102,.085,px)*present*smoothstep(.526,.731,grain.r*.46+chips.a*.54);
       tint*=1.+.25*exposed-.27*scar*smoothstep(.52,.63,.72*grain.z+.28*grit.y);
       tint=mix(tint,tint*mix(vec3(.871,.939,1.012),vec3(1.149,1.051,.949),row.y),relaid);
       if(present>.01&&cut<.264&&areaPx<.115){
         // Roll a replacement course along its long axis. The cold
         // shoulder stays rough. The ironed centre picks up irregular
         // lines in the rubber and fine grooves in the binder.
         float visible=present*(1.-smoothstep(.032,.115,areaPx));
         vec2 local=(row.y<.42?centerDelta.yx:centerDelta);
         local+=vec2(local.y,-local.x)*(.066*row.w-.033);
         vec2 uv=local*vec2(38.21,1.83)+.184*grain.xy;
         vec4 ribs=cpRandom(uv+row.ba*156.);
         float ridge=(.561*ribs.g+.439*ribs.r-.5)*visible;
         float compaction=1.-smoothstep(.018,.181,-cut);
         float scatter=smoothstep(.39,.734,.378*scaleNoise.a+.392*wear.w+.23*grain.b);
         float press=job.fill*visible*(.372+.628*scatter);
         // Broader reinstatements take two or more passes. The flanks
         // of the roller overlap and pick up grit from the old surface.
         float section=abs(fract((local.x+.035*(grain.g-.5))/(.631+.459*row.x)+row.g)-.5);
         float overlap=cpLine(section,.041+.031*ribs.w,areaPx)*smoothstep(.512,.843,min(extent.x,extent.y));
         float fines=smoothstep(.483,.774,.526*chips.w+.367*grain.g+.107*grit.x);
         float drag=.269*(ribs.z-.5)+.264*(wear.g-.5)+.537*(section-.25)*scatter;
         tint*=1.+press*(.764*ridge+drag-.198*compaction-.242*overlap);
         tint+=press*vec3(.044,.039,.031)*fines*(.747*overlap+.598*compaction);
         rough-=press*(.071+.152*ridge+.067*overlap-.123*compaction);
         bump+=(row.y<.42?vec2(0.,ridge):vec2(ridge,0.))*.362*press;
         // A thin bitumen bead seals the vertical sawn face. Flat
         // surfaces meet its two shoulders with opposite slopes.
         float width=.012+.021*scaleNoise.w+.014*scatter;
         float lip=cut-.008-.022*(grit.r-.5)-.033*(chips.b-.5);
         float bead=visible*cpLine(lip,width,job.aa)*(.469+.531*scatter);
         float stepIn=visible*cpLine(lip+width+.011,.018,job.aa);
         float stepOut=visible*cpLine(lip-width-.006,.019,job.aa);
         float chatter=cpLine(cut-.113-.031*(grain.g-.5),.009,job.aa)*scatter*visible;
         float crumb=smoothstep(.573,.813,.59*chips.g+.41*grit.z);
         tint*=1.-.322*bead-.171*stepIn-.398*chatter;
         tint+=vec3(.071,.065,.056)*stepOut*(.223+.892*crumb);
         float blown=cpLine(lip-.068,.092,job.aa)*visible;
         tint+=blown*vec3(.103,.093,.078)*(.436*crumb+.263*fines+.257*quartz)*(.42+.568*scatter);
         // The disk can run past a square corner as it lifts at the end.
         // Align that fine cut with the same tilted axis as the patch.
         vec2 box=row.y<.42?extent.yx:extent;
         float end=abs(local.y)-box.y;
         if(end>-.053){
           float rim=abs(local.x)-box.x;
           float saw=cpLine(rim+.009*(grit.g-.5),.007,job.aa)*(1.-smoothstep(.017,.119+.16*row.w,end));
           tint*=1.-.567*saw*visible*(.31+.69*scatter);
         }
         bump+=job.face*(.342*stepOut-.319*stepIn-.101*chatter);
         rough=mix(rough,.319+.119*grain.x,bead);
         cpDrainage=clamp(cpDrainage+.115*stepOut+.066*chatter-.081*bead,.026,1.);
       }
       if(px<.092){
         float chip=.371*grit.g+.334*chips.z+.295*grain.g;
         float pock=smoothstep(.671,.855,chip);
         float grease=smoothstep(.631,.749,.53*wear.a+.29*grain.x+.13*chips.r+.05*grit.x);
         float debris=edge-.154-.331*(grain.x-.5)-.112*(wear.b-.5);
         float silt=(1.-smoothstep(-.017,.134,debris))*smoothstep(.214,.678,wear.g);
         float salts=cpLine(debris,.021,areaPx)*smoothstep(.402,.778,wear.g)*smoothstep(.293,.747,scaleNoise.r);
         float flint=smoothstep(.762,.954,grit.r+.097*(chips.w-.5));
         float pores=smoothstep(.692,.869,grit.w+.132*(grain.z-.5));
         float dark=smoothstep(.524,.721,.46*scaleNoise.w+.31*grain.b+.23*chips.g)*grease;
         float gritEdge=gutter*smoothstep(.587,.811,.62*chips.w+.38*scaleNoise.r);
         float pit=cpLine(min(fracture.x,fracture.y),.057,px)*eroded*(1.-relaid);
         float chipOut=smoothstep(.513,.746,.43*chips.r+.57*scaleNoise.y)*pit;
         tint*=1.-fine*min(.824,.375*pock+.134*grease+.299*dark+.316*silt+.401*pores+.368*chipOut);
         tint+=vec3(.062,.059,.055)*(.292*salts+.836*flint+.141*silt+.244*pit)*fine;
         tint+=vec3(.064,.056,.045)*gritEdge*(.26+1.03*grit.y)*fine;
         tint*=1.+.294*(scaleNoise.b-.5)*fine*(.41+eroded+gutter);
         rough=max(.402,rough-.072*fine*grease);
         bump+=.127*(flint-pores)*(chips.ra-.5)*fine;
       }
       // Engine drips collect between the wheel paths and around the
       // parking strip. Separate the dull, absorbed halo from a glossier
       // dark centre. The scattered smaller drops are bound to its seed.
       float parking=smoothstep(.397,.712,edge)*(1.-smoothstep(1.128,1.463,edge));
       float spillSite=max(dripSite,parking)*(.354+.646*middle)*(1.-.82*relaid);
       if(spillSite>.018&&areaPx<.094){
         vec2 pitch=vec2(1.822,2.397),cell=(p+vec2(17.2,-4.76))/pitch;
         vec4 seed=cpCell(floor(cell)+vec2(37.,71.));
         if(seed.a>.372){
           vec2 spot=(fract(cell)-.5)*pitch-(seed.xy-.5)*(pitch-vec2(.932,1.09));
           spot+=.061*(scaleNoise.zx-.5)+.027*(chips.ga-.5)+.009*(grit.rb-.5);
           float radius=.036+.166*seed.z*seed.z;
           vec2 shift=vec2(.177+.087*seed.b,.482*(seed.x-.5))*sign(seed.y-.501);
           vec2 blob=spot*vec2(1.17,.89);
           float d=length(blob)-radius;
           d=min(d,length(blob-.493*shift)-.522*radius);
           d=min(d,length(spot-shift)-.236*radius);
           // A spritz of much smaller drops beyond the main stain.
           // Bind both the drips and the absorbed film to the same spot.
           vec2 tip=spot+.578*shift.yx;
           float splash=length(tip+vec2(.017,.114))-.024*seed.b-.007;
           splash=min(splash,length(tip+vec2(.094,.143))-.014*seed.x-.008);
           splash=min(splash,length(tip+vec2(-.031,.221))-.021*seed.a);
           d=min(d,splash+.008);
           float mark=spillSite*smoothstep(.372,.721,seed.w)*(1.-smoothstep(.039,.094,areaPx));
           float film=(1.-smoothstep(-areaPx,.011+areaPx,d))*mark;
           float halo=(1.-smoothstep(.006,.063+areaPx,d))*mark;
           float edgeDark=cpLine(d,.013,areaPx)*mark;
           tint*=1.-vec3(.263,.325,.397)*halo-(.289+.182*grain.r)*film-.118*edgeDark;
           tint+=vec3(.021,.015,.008)*edgeDark*(.24+.71*grit.a);
           rough=mix(rough,.287+.192*chips.g,film);
           bump*=1.-.317*film;
         }
       }
       // Fatigue fractures branch into clusters. Position and orient each
       // web independently of paint, traffic and utility-cut coordinates.
       // Weather and the observed block rating control local visibility.
       if(px<.086&&condition>.09){
         vec4 net=cpWeb(p,grain,chips,grit);
         float worn=smoothstep(.204,.854,condition+.482*(net.z-.5));
         if(worn>.0&&net.w<.49){
           float web=texture2D(cpFoundry,net.xy).g;
           float shoulder=smoothstep(.051,.223,web)*(1.-smoothstep(.275,.589,web));
           float split=smoothstep(.187,.783,web+.196*(chips.w-.5));
           float amount=worn*(1.-relaid)*(1.-smoothstep(.021,.086,px))*(.532+.374*grain.w+.134*scaleNoise.r);
           float rake=.51*chips.z+.31*grain.g+.18*grit.r;
           tint*=1.-amount*(.883*split+.396*shoulder*(1.-rake));
           tint+=vec3(.102,.087,.071)*amount*shoulder*smoothstep(.431,.736,rake);
           rough=min(.971,rough+.097*amount*split);
           bump+=.387*amount*(shoulder+split)*(chips.rb-.5);
         }
       }
       if(cobble.z>.0){
         float apply=cobble.z*(1.-.69*relaid);
         if(cpSurvey>1.5&&distanceToEdge<1.064&&areaPx<.15){
           vec2 d=abs(cpInlet())-vec2(.48,.354);
           apply*=smoothstep(.015,.194,max(d.x,d.y));
         }
         tint=mix(tint,graniteCourse.rgb,apply);
         rough=mix(rough,graniteCourse.a,apply);
         bump=mix(bump,cobble.xy,apply);
         cpDrainage=mix(cpDrainage,.196+.154*damp+.375*gutter,apply);
       }
       // Side light at night makes the shallow ruts in a wearing course
       // legible. In the depressions a connected film hides the roughest
       // stone faces. On raised sealant and the crown, more grain shows.
       rough=clamp(rough-.093*pressure.x-.056*pressure.y-.082*middleOil,.349,1.);
       cpDrainage=min(1.,cpDrainage+.084*pressure.x+.095*pressure.y);
       if(cpFilm>.001&&areaPx<.219){
         float local=cpFilm*(1.-smoothstep(.087,.219,areaPx));
         float bed=cpDrainage+.187*wheel+.058*polish+.106*crack*(1.-relaid)
                    -.083*sealed-.051*relaid+.165*(scaleNoise.w-.5)+.112*(grain.b-.5);
         float low=smoothstep(.167,.693,bed);
         cpDrainage=mix(cpDrainage,low,.788*local);
         float pool=local*smoothstep(.295,.818,cpDrainage);
         bump*=1.-.591*pool;
         tint*=1.-.106*pool;
         rough=mix(rough,min(rough,.278+.104*scaleNoise.b),.684*pool);
       }
       if(areaPx<.202&&cpDeck(job,cpMetres,grid)){
         // A feathered asphalt shoulder follows the square steel cut.
         // The face is worn through on the wheel paths, still oxidised
         // along its sheltered rim. Two recessed eyes accept plate hooks.
         vec2 q=cpPlateCoord(job);
         vec2 d=abs(q)-vec2(.9144,1.2192);
         float end=max(d.x,d.y),aa=max(.00093,mix(areaPx,px,.211));
         float close=1.-smoothstep(.096,.202,areaPx);
         float steel=(1.-smoothstep(-aa,aa,end))*close;
         float outer=end+.086*(chips.b-.5)+.053*(grain.z-.5)+.059*(grit.y-.5);
         float seal=(1.-smoothstep(.019,.137+aa,outer))*close;
         float throat=cpLine(end-.009,.016,aa)*close;
         float gleam=cpLine(end+.016,.009,aa);
         float flange=cpLine(end+.048,.033,aa);
         float gritBand=smoothstep(.619,.852,.393*grain.x+.349*chips.a+.258*grit.r);
         float rust=smoothstep(.328,.787,.334*grain.z+.272*large.a+.224*wear.a+.17*chips.x+.173*flange);
         float polished=pressure.x*(.359+.477*wear.a+.362*grain.r);
         float score=smoothstep(.516,.749,.341*scaleNoise.g+.291*grain.a+.207*grit.x+.161*chips.y);
         vec3 iron=mix(vec3(.063,.065,.073),vec3(.157,.067,.028),rust);
         iron=mix(iron,vec3(.117,.111,.099),polished*.634);
         iron*=.683+.412*wear.r+.353*chips.g+.421*(grit.r-.5)+.482*score;
         // Yellow wash often remains only on the outer shoulder.
         float film=smoothstep(.364,.731,.337*chips.x+.29*grain.y+.18*grit.y+.193*wear.g);
         float heel=flange*(.113+.781*film)*smoothstep(.31,.611,.587*grain.x+.413*wear.a);
         float wash=heel*(1.-.51*polished)+.053*film;
         if(row.g<.287)wash=max(wash,.694*film+.159*gritBand-.303*polished);
         iron=mix(iron,vec3(.663,.354,.035)*(.68+.337*grain.g+.216*chips.x),wash*.763);
         vec2 handle=vec2(q.x,abs(q.y)-.823);
         float vein=length(vec2(max(0.,abs(handle.x)-.047),handle.y))-.019;
         float hook=1.-smoothstep(-aa,.006+aa,vein);
         float rim=cpLine(vein-.007,.013,aa);
         // Heat and pinning scars remain around the four corners.
         vec2 pin=abs(q)-vec2(.804,1.111);
         float cup=cpLine(length(pin),.031,aa);
         float lip=cpLine(length(pin)-.029,.006,aa);
         iron*=max(.042,1.-.733*rim-.857*hook-.632*cup);
         iron+=vec3(.097,.081,.069)*lip;
         iron+=vec3(.179,.161,.137)*(gleam+.471*rim)*(.629+.428*grain.x);
         vec3 pitch=vec3(.019,.018,.017)*(.679+.811*grit.z+.23*grain.y);
         tint=mix(tint,pitch+.031*gritBand,.816*seal);
         tint=mix(tint,iron,steel);
         tint*=1.-.73*throat;
         float slope=cpLine(end-.056,.062,aa)-cpLine(end-.125,.023,aa);
         vec2 axis=sign(q)*step(d.yx,d);
         if(row.g<.42)axis=axis.yx;
         bump=mix(bump,.102*(grit.ga-.5)+.059*(chips.zy-.5),steel);
         bump+=axis*close*seal*(.182*slope+.23*throat);
         cpMetal=mix(cpMetal,clamp(.432+.31*polished-.236*wash-.194*rust,.061,.79),steel);
         rough=mix(rough,.498+.192*rust-.19*polished+.048*wash,steel);
         cpDrainage=mix(cpDrainage,.226+.137*rust-.081*polished,steel)+.17*throat;
       }
       if(cpHasLid(job)&&max(abs(centerDelta.x),abs(centerDelta.y))<(row.b>.744?1.39:.662)&&areaPx<.169&&cpSurvey>.5){
         vec2 center=cpMetres-centerDelta*grid;
         vec2 margin=abs(center-cpBasis.xy-80.);
         if(max(margin.x,margin.y)<79.35&&cpCasting(center)>.786){
           vec2 v=normalize(vec2(1.,1.79*(row.w-.5)));
           mat2 angle=mat2(v.x,v.y,-v.y,v.x);
           // Isolated, abraded utility locate strokes just outside the
           // casting. The casting and its reserve always take precedence.
           if(row.b>.744&&px<.063&&max(margin.x,margin.y)<78.61&&min(extent.x,extent.y)>.913){
             float id=floor(row.y*3.999);
             vec2 uv=vec2(.25+.5*mod(id,2.),.75-.5*floor(id*.5));
             vec2 st=angle*centerDelta;
             st+=.016*(chips.xy-.5)+.011*(grit.zw-.5);
             if(max(abs(st.x),abs(st.y))<.972){
               float line=texture2D(cpFoundry,uv+.25*st).b;
               float film=smoothstep(.19,.77,.47*chips.a+.32*grain.x+.21*grit.r);
               vec3 ochre=vec3(.904,.517,.061),orange=vec3(.949,.138,.036);
               vec3 paint=row.z<.808?vec3(.047,.313,.591):row.z<.922?ochre:orange;
               tint=mix(tint,paint,line*(.129+.563*film)*(1.-smoothstep(.019,.063,px)));
             }
           }
           cpIron(angle*centerDelta,angle,step(.326,row.x)*(1.-step(.539,row.x)),vec2(.361+.063*row.y),
             mix(areaPx,px,.364),grit,chips,row.b,tint,rough,bump);
         }
       }
     #else
     if(false){
     #endif
     #if CP_FAMILY == 0 || CP_FAMILY == 3
     }else if(kind==22.){
       // A flush steel lattice. The outside dimensions come from the
       // survey. The panel and bar spacing follow W 46th at Sixth.
       vec2 span=floor(cpLocal)*vec2(.10,.02);
       vec2 q=(fract(cpLocal)-.05)*(span/.9);
       vec2 qx=dFdx(q),qy=dFdy(q);
       vec2 aa=max(vec2(.00035),.55*(abs(qx)+abs(qy)));
       vec2 panels=max(vec2(1.),floor(span/vec2(2.55,.411)+.5));
       vec2 pitch=span/panels;
       vec2 joint=abs(fract(q/pitch+.5)-.5)*pitch;
       vec2 period=pitch/max(vec2(1.),floor(pitch/vec2(.083,.031)+.5));
       vec2 bars=abs(fract(q/period+.5)-.5)*period;
       // Integrate the fine grid at sub-pixel distances. For oblique
       // rays, project the dark sides of the bars into the openings.
       vec2 resolved=1.-smoothstep(.13*period,.61*period,aa);
       vec2 ribs=mix(vec2(.009,.005)/period,
         vec2(cpLine(bars.x,.0045,aa.x),cpLine(bars.y,.0025,aa.y)),resolved);
       vec2 ray=grid*eye.xz/max(abs(eye.y),.7);
       vec2 uvRay=qx*(ray.x*dy.y-ray.y*dy.x)+qy*(dx.x*ray.y-dx.y*ray.x);
       float det=dx.x*dy.y-dx.y*dy.x;
       vec2 shift=clamp(uvRay*vec2(.008,.021)*sign(det)/max(1.e-10,abs(det)),-period,period);
       vec2 halfWall=.5*abs(shift);
       vec2 wall=abs(fract((q-.5*shift)/period+.5)-.5)*period;
       vec2 sides=mix(abs(shift)/period,
         vec2(cpLine(wall.x,halfWall.x,aa.x),cpLine(wall.y,halfWall.y,aa.y)),resolved);
       float slit=1.-(1.-sides.x)*(1.-sides.y);
       float grate=1.-(1.-ribs.x)*(1.-ribs.y);
       float seam=cpLine(joint.x,.047,aa.x);
       float rib=max(cpLine(joint.y,.011,aa.y),cpLine(joint.x,.027,aa.x));
       vec2 end=min(q,span-q);
       float socket=max(cpLine(end.x,.059,aa.x),cpLine(end.y,.059,aa.y));
       float rim=max(cpLine(end.x,.038,aa.x),cpLine(end.y,.038,aa.y));
       float seat=max(cpLine(end.x,.015,aa.x),cpLine(end.y,.015,aa.y));
       float bolt=cpLine(length(joint),.014,areaPx);
       float sheen=fract(dot(floor(q/pitch),vec2(.625,.117)));
       float dirt=smoothstep(.46,.79,wear.b*.46+large.x*.24+chips.a*.3);
       vec3 oxide=mix(vec3(.103,.094,.079),vec3(.201,.074,.026),dirt);
       vec3 steel=mix(vec3(.336,.353,.372),oxide,.13+.36*dirt+.22*sheen);
       vec3 lower=mix(vec3(.011,.013,.015),steel*.274,slit);
       lower*=.48+.42*wear.y+.18*grain.x+.21*chips.z;
       tint=mix(lower,steel,grate);
       tint=mix(tint,oxide*.48,seam);
       tint=mix(tint,steel*.85,rib);
       tint=mix(tint,oxide*.417,socket);
       tint=mix(tint,steel*.666,rim);
       tint=mix(tint,vec3(.222,.205,.188)*patina,seat);
       tint=mix(tint,vec3(.079,.069,.051),bolt);
       tint*=.681+.306*patina+.39*(grit.z-.5)+.21*(chips.x-.5);
       rough=.691-.22*max(grate,rib)+.121*dirt;
       cpMetal=max(max(grate,rib),rim)*(.37-.26*dirt);
       bump*=.38;
     }else if(kind==20.){
       vec3 foliage=texture2D(cpGrass,p*.792+cpLocal*.49).rgb;
       float crown=smoothstep(.04,.33,min(cpLocal.y,.98-cpLocal.y));
       float leaf=smoothstep(.431,.704,.41*chips.w+.34*grit.y+.25*grain.r);
       tint=foliage*mix(vec3(.214,.593,.409),vec3(.946,1.49,.715),leaf);
       tint*=.356+.541*crown+.241*(grain.b-.5);
       bump+=.34*(chips.rb-.5);
       rough=.811;
     }else if(kind==19.){
       // Low privacy boards between fitted rear gardens. Different lots
       // weather differently, with clean caps and darkened feet.
       vec2 q=cpLocal;
       float pitch=.149;
       float seam=cpLine((fract(q.x/pitch)-.5)*pitch,.004,px);
       float foot=1.-smoothstep(.0,.32,q.y);
       float top=smoothstep(.64,1.44,q.y);
       vec4 plank=cpCell(vec2(floor(q.x/pitch),142.));
       vec4 fibre=cpRandom(q*vec2(52.,1.64));
       tint=mix(vec3(.089,.075,.064),vec3(.259,.165,.097),fract(floor(q.x/32.)*.739));
       tint*=.702+.36*plank.y+.26*fibre.x+.14*chips.x+.103*top;
       tint*=1.-.57*seam-.34*foot;
       rough=.864;bump*=.38;
     }else if(kind==14.){
       float code=floor(cpLocal.y/32.+.00024);
       float seed=mod(code,256.);
       vec2 q=vec2(mod(cpLocal.x,32.),max(0.,cpLocal.y-32.*code));
       float W=floor(cpLocal.x/32.)*.05;
       float treatment=mod(seed,8.);
       float x=q.x-16.,edge=W-abs(x),back=q.y;
       float signX=mod(treatment,2.)<1.?-1.:1.;
       float depth=fract(seed*.37831);
       float path=abs(x+signX*(W-.936-.579*depth))-.372;
       if(mod(seed,3.)<1.||treatment>6.5)path=8.;
       float plot=min(edge-.194-.379*depth,back-.513-.768*fract(seed*.4267))+.071*(chips.w-.5);
       float herb=1.-smoothstep(-.048-px,.048+px,plot);
       float yard=smoothstep(-.083-px,.083+px,min(path,plot));
       float band=mod(back,.662);
       float joint=cpLine(min(band,.662-band),.032,px);
       float stepGap=(1.-smoothstep(-px,px,path))*(1.-joint);
       vec3 lawn=texture2D(cpGrass,p*.543).rgb;
       vec3 concrete=texture2D(cpSlab,p*.518).rgb;
       vec3 turf=lawn*mix(vec3(.431,.753,.416),vec3(.894,1.22,.689),wear.b);
       turf*=.581+.316*large.w+.314*grain.x+.207*chips.r;
       turf*=mix(vec3(.625,.793,.892),vec3(1.15,1.053,.731),depth);
       if(treatment<2.){
         // Salvaged brick or pale patio slabs, alternating half bonds.
         vec2 pitch=treatment<1.?vec2(.245,.111):vec2(.58,.58);
         vec2 at=q/pitch;at.x+=.5*mod(floor(at.y),2.);
         vec2 jointSize=abs(fract(at)-.5)*pitch;
         float grout=cpLine(min(jointSize.x,jointSize.y),.005,px);
         vec3 tone=treatment<1.?vec3(.758,.335,.215):vec3(.726,.72,.689);
         turf=concrete*tone*(.764+.354*cpCell(floor(at)).y)*(1.-.542*grout);
       }
       if(treatment>6.5||back>6.53+3.2*depth&&treatment>3.5){
         float slot=cpLine((fract(q.x/.133)-.5)*.133,.006,px);
         vec4 wood=cpRandom(q*vec2(71.,1.45));
         turf=vec3(.194,.129,.076)*(.69+.389*wood.z+.21*grain.x)*(1.-.64*slot);
       }
       vec3 soil=vec3(.084,.057,.028)*(.411+.48*grain.z+.513*chips.a+.51*grit.g);
       vec3 herbs=mix(soil,lawn*vec3(.292,.636,.32),smoothstep(.361,.648,.51*grain.b+.49*chips.z));
       tint=mix(mix(soil,turf,yard),concrete*vec3(.843,.826,.779),stepGap*.888);
       tint=mix(tint,herbs,herb);
       float edgeShade=1.-smoothstep(.037,.349,min(edge,back));
       tint*=patina*(1.-.395*edgeShade-.372*cpLine(plot,.031,px));
       if(code>255.){
         vec2 root=vec2(x-signX*max(0.,W-1.63),back-1.66-.69*mod(seed,5.));
         float cover=length(root)+.252*(chips.x-.5)+.4*(grain.y-.5);
         float crown=1.-smoothstep(.491,2.31,cover);
         float ring=1.-smoothstep(.39,.498,cover);
         tint=mix(tint,soil*.74,ring)*(1.-.387*crown-.136*ring);
       }
       rough=.861-.102*stepGap;
       bump+=.126*(chips.xy-.5)*herb;
     }else if(kind==2.||kind>=15.){
       // Bare ground between mapped paths becomes laid slabs. Preserve
       // parcel orientation on public forecourts and service hardstands.
       vec2 q=kind==2.?p:cpLocal;
       // The PENN 2 footprint includes the former service lane under the
       // cantilever. Match the exposed grade and that overlay to the same
       // course lines. Leave actual road, kerb and plaza faces intact.
       bool eastStation=false;
       if((kind==2.||kind==17.)&&cpMetres.x> -997.&&cpMetres.x< -922.&&
           cpMetres.y> -3059.&&cpMetres.y< -2900.){
          vec2 arrival=mat2(.99803206,.06270541,-.06270541,.99803206)*
                       (cpMetres+vec2(1103.491,2966.902));
          eastStation=arrival.x>=118.21&&arrival.x<174.14&&
                      arrival.y>=-77.304&&arrival.y<=66.802;
          if(eastStation)q=arrival+vec2(-141.63,.378);
       }
       vec2 module=eastStation?vec2(1.2192,.762):
                   kind==15.?vec2(1.223,.711):kind==17.?vec2(5.84,4.41):vec2(3.048,3.048);
       vec2 at=q/module;
       vec2 gaps=abs(fract(at)-.5)*module;
       float groove=min(gaps.x,gaps.y)-.021*(chips.g-.5)-.012*(grit.b-.5);
       float relief=cpLine(groove,.011,px),grime=cpLine(groove,.101,px);
       vec4 finish=cpCell(floor(at+.5));
       vec3 gritStone=texture2D(cpSlab,p*.408).rgb;
       float scuff=smoothstep(.42,.754,.55*wear.w+.34*grain.y+.11*chips.x);
       float spent=.788+.149*large.z+.189*wear.r+.112*grain.a;
       vec3 walk=mix(vec3(gritStone.g),gritStone,.28)*vec3(.534,.548,.563);
       walk*=spent*(.911+.181*finish.b)*(1.-.553*relief-.113*grime-.21*scuff);
       walk*=mix(vec3(.939,.967,1.041),vec3(1.074,1.041,.951),finish.g);
       tint=kind==15.?walk*1.34:walk;
       if(eastStation){
         // Close-laid granite interrupted by dark perimeter stones and
         // the narrow linear drains parallel to Seventh Avenue.
         vec2 row=mod(floor(at+.5),vec2(6.,9.));
         float course=max(1.-step(1.,row.x),1.-step(1.,row.y));
         float drain=cpLine(abs(q.x-26.217)-.011,.036,px);
         float slot=cpLine(abs(q.x-26.217)-.011,.017,px);
         float bound=min(abs(abs(q.y)-11.811),abs(q.x-3.048));
         float foot=smoothstep(.0,1.64,max(.0,q.x-1.23));
         float salt=.66*gritStone.g+.21*gritStone.r+.13*gritStone.b;
         vec3 gray=mix(vec3(.158,.164,.169),vec3(.276,.272,.253),finish.x*.54+.46*wear.g);
         gray*=.62+.876*salt+.176*grain.b+.15*(chips.g-.5);
         float narrow=cpLine(groove,.005,px);
         tint=gray*(.741+.259*foot)*(1.-.206*course-.148*grime-.488*narrow-.08*scuff);
         tint*=1.-.204*cpLine(bound,.164,px);
         tint=mix(tint,vec3(.164,.173,.184)*(1.-.856*slot),drain);
       }else if(kind==16.||kind==21.){
         // The existing survey already includes the inner walks. Add
         // a broken lawn in between, with sun-bleached patches and
         // shaded, worn soil around the roots of larger courtyard trees.
         vec4 soil=cpRandom(p*.051+vec2(.111,-.241)*large.g);
         vec3 turf=texture2D(cpGrass,p*.39).rgb;
         vec3 thatch=texture2D(cpGrass,p.yx*.308+1.71).rgb;
         float dry=smoothstep(.426,.773,.46*soil.r+.29*large.w+.16*wear.b+.09*grain.g);
         float mulch=smoothstep(.57,.831,.42*soil.b+.33*large.g+.17*wear.r+.08*chips.y);
         float stripe=sin(dot(p,vec2(.1032,1.764))+.81*soil.g+.048*wear.a);
         turf=mix(turf,thatch,.17+.29*wear.a);
         turf*=mix(vec3(.367,.816,.562),vec3(.986,1.097,.726),dry);
         vec3 earth=vec3(.136,.083,.043)*(.728+.36*chips.z+.24*grit.b);
         tint=mix(turf,earth,mulch*.572)*spent;
         tint*=.96+.041*stripe+.231*(large.g-.5)+.143*(grain.a-.5);
         if(kind==21.){
           float r=length(q)+.267*(grain.b-.5)+.071*(chips.g-.5);
           tint=mix(earth*.569,tint,smoothstep(.53,.97,r));
           tint*=.63+.37*smoothstep(.732,2.81,r);
         }
         bump+=(texture2D(cpGrassN,p*.39).rg-.5)*.941;
         rough=.92;
       }else if(kind>=17.){
         vec3 bed=texture2D(cpAsphalt,p*.291).rgb*vec3(.264,.303,.323);
         tint=bed*spent*(1.-.242*scuff-.229*relief);
         if(kind==18.){
           float stall=mod(q.y,16.24);
           float gap=abs(stall-8.12);
           float zone=smoothstep(2.92-px,3.092+px,gap);
           float mark=cpLine((fract(q.x/2.625)-.5)*2.625,.052,px)*zone;
           mark+=cpLine(8.12-gap,.055,px);
           float fleck=smoothstep(.269,.642,.55*wear.r+.232*grain.y+.218*chips.r);
           float oil=zone*smoothstep(.52,.716,.54*wear.b+.46*grain.x);
           tint*=1.-.253*oil;
           tint=mix(tint,vec3(.581,.554,.503),clamp(mark,0.,1.)*fleck*.87);
         }else{
           float stripe=abs(mod(q.y,22.34)-11.17);
           float wheel=cpLine(stripe-.933,.161,px);
           float line=cpLine(stripe-2.62,.064,px);
           tint=mix(tint,walk*.91,step(2.68,stripe))*(1.-.239*wheel);
           tint=mix(tint,vec3(.55,.371,.067),line*(.25+.49*grain.a));
         }
       }
       tint*=patina;if(kind!=16.&&kind!=21.)rough=.813-.091*scuff;
       bump+=.102*(chips.rg-.5);
     }else if(kind>11.5){
       vec2 u=cpLocal;
       vec2 axis=abs(u);
       vec2 dirX=dFdx(u),dirY=dFdy(u);
       // Convert local gradients into world-space slope. The fallback
       // handles shallow grazing rays and small helper triangles.
       float det=dirX.x*dirY.y-dirX.y*dirY.x;
       vec2 U=vec2(1.,0.),V=vec2(0.,1.);
       if(abs(det)>.00000001){
         U=(dx*dirY.y-dy*dirX.y)/det;
         V=(dy*dirX.x-dx*dirY.x)/det;
       }
       if(kind<12.5){
         // Broom-finished concrete. Keep the two wing scores precisely
         // over the gradient changes of the actual carved ramp mesh.
         vec3 raw=texture2D(cpSlab,p*.42).rgb;
         float sx=sign(u.x),salt=.41*chips.z+.41*grit.r+.18*grain.w;
         vec2 localPx=max(vec2(.00062),.52*(abs(dirX)+abs(dirY)));
         float halfAA=min(px,areaPx+.00015);
         // Each additional pair on either side uses code 16.
         float extra=1.476*floor(6.25*(cpType-12.)+.01);
         vec2 joint=vec2(axis.x-1.483-extra,u.y-1.83);
         float code=floor(100.*(cpType-12.)+.5);
         float profile=mod(code,4.);
         float plate=mod(floor(code*.25),4.);
         float slopeCut=(axis.x-.738-extra-max(0.,u.y-.13)*.43824)*.916;
         float wing=smoothstep(-halfAA,halfAA,slopeCut);
         float rimDist=min(abs(joint.x),abs(joint.y));
         float sawDist=min(rimDist,abs(slopeCut));
         float walkEdge=smoothstep(.756,1.118,axis.x-extra);
         float base=mix(u.y,distanceToEdge,walkEdge);
         float flush=1.-smoothstep(.019,.433,base+.068*(grain.z-.5));
         cpDrainage+=.189*flush;
         float spill=smoothstep(.429,.786,.34*wear.a+.38*grain.g+.28*chips.w);
         float abrade=smoothstep(.53,.791,salt*.47+.34*grain.r+.19*wear.b);
         float line=sawDist-.008*(chips.w-.5)-.006*(grit.z-.5)-.012*abrade;
         float edge=cpLine(line,.0057,halfAA);
         float bevel=cpLine(line,.019,halfAA);
         float tool=cpLine(line-.047,.027,halfAA);
         float lip=cpLine(base-.168,.0065,localPx.y);
         tint=mix(vec3(raw.g),raw,.16)*vec3(.942,.932,.892)*patina;
         tint*=1.-.247*damp-.283*flush+.326*(salt-.5)-.169*spill;
         tint*=1.-.069*wing-.446*edge-.187*bevel+.113*tool-.436*lip;
         tint*=1.-.41*abrade*fine-.247*spill*cpLine(sawDist,.092,halfAA);
         // Use the white warning field on a pigmented dark grey
         // concrete return. Ordinary concrete receives iron-oxide red.
         if(plate>1.5)tint*=vec3(.411,.444,.486);
         rough=.857-.165*damp-.132*flush-.146*abrade;
         vec2 cut=rimDist<abs(slopeCut)?(joint.x>joint.y?sx*U:V):
                  (.916*sx*U-.401*V)*(-sign(slopeCut));
         bump+=.251*cut*(bevel-edge);
         if(px<.018){
           float stroke=cpRandom(vec2(u.x*1.722,u.y*122.+1.37*grain.w)).g-.5;
           float fade=(1.-smoothstep(.002,.018,px))*(1.-tool);
           tint*=1.+.341*stroke*fade;
           bump+=.157*V*stroke*fade;
         }
         // The curb return follows the fillet, narrowing down each
         // wing to the flush lip behind the warning strip.
         float rock=1.-smoothstep(.161-localPx.y,.179+localPx.y,base);
         float splash=cpLine(base-.078,.083,localPx.y);
         tint*=1.-.113*splash-.178*rock-.179*walkEdge*rock;
         tint+=rock*fine*.093*(grit.b-.5);
         tint*=1.-.624*cpLine(base,.013,halfAA);
         float side=axis.x-.738-extra,end=abs(u.y-.506)-.305;
         float d=max(side,end);
         if(d<.065+px){
           // H-1011 red polymer panel in light concrete, 610 mm deep.
           // 2 x 12 columns, 10 rows. Separate the two grids so the
           // outermost truncated domes don't split on a panel joint.
           // https://www.nycstreetdesign.info/index.php/material/detectable-warning-surface
           // https://www.access-board.gov/guidelines-and-standards/buildings-and-sites/about-the-ada-standards/ada-standards/
           // Square dome arrays with two moulded halves. Scale only
           // the local U coordinates, keeping caps round in real metres.
           float h=profile<.5?1.:profile<1.5?.855:profile<2.5?1.033:1.239;
           float pitchX=profile<.5?.0584:profile<1.5?.0664:profile<2.5?.0551:.0454;
           vec2 pitch=vec2(pitchX,.0568);
           float foldedX=extra>.5?axis.x-.738*min(extra/.738,floor(axis.x/.738)):axis.x;
           vec2 q=mod(vec2((foldedX-.369)*sx,u.y-.506),pitch)-.5*pitch;
           q.x*=h;
           float r=length(q);
           float aa=max(.00069,areaPx);
           float rim=max(d+.021,.021-min(foldedX,.738-foldedX));
           float field=1.-smoothstep(-aa,aa,rim);
           float sharp=1.-smoothstep(.005,.022,px);
           // Project the raised cap separately from its foot. A single
           // dark disk makes these read as holes, especially on white.
           vec2 eyePlane=grid*eye.xz;
           vec2 lightPlane=grid*cpLight.xz;
           vec2 shift=vec2(h*dot(eyePlane,U),dot(eyePlane,V))*.0051/max(.51,abs(eye.y));
           vec2 shadeRay=vec2(h*dot(lightPlane,U),dot(lightPlane,V))*.0051/max(.241,cpLight.y);
           shift=clamp(shift,vec2(-.011),vec2(.011))*sharp;
           shadeRay=clamp(shadeRay,vec2(-.009),vec2(.009));
           vec2 mid=q+.47*shift;
           float cap=cpLine(length(q+shift),.0087,aa)*field;
           float dome=max(cap,cpLine(min(r,length(mid)+.0034),.0157,aa)*field);
           float root=cpLine(r-.0168,.0031,aa)*field*(1.-.754*dome);
           float self=cpLine(length(q+shadeRay),.0156,aa)*field*(1.-dome);
           float gritDot=cpLine(length(mod(vec2(u.x*h,u.y)+.003,.007)-.0035),.00135,aa);
           float anti=1.-smoothstep(.0014,.0046,px);
           float corrode=smoothstep(.481,.754,.42*wear.y+.29*chips.x+.29*grain.r);
           float tread=cpLine(abs(u.x)-.38+.081*(wear.g-.5),.171,localPx.x);
           vec2 pin=vec2(min(abs(foldedX-.715),abs(foldedX-.023)),end+.022);
           float bolt=cpLine(length(pin),.008,aa);
           float grout=min(min(foldedX,.738-foldedX),abs(d));
           float groove=cpLine(abs(d)-.013,.0026,aa)+cpLine(foldedX-.012,.0026,aa);
           float seam=cpLine(grout,.0044,aa);
           float stain=cpLine(grout,.029,aa)*(.423+.577*spill);
           float shoe=smoothstep(.402,.73,.331*wear.g+.264*grain.x+.311*chips.b+.094*grit.z);
           float smear=tread*(.21+.54*shoe+.25*spill)*sharp;
           float surface=.816+.318*salt+.266*(wear.y-.5)-.219*damp-.231*smear;
           vec3 red=plate>1.5?vec3(.604,.591,.543):
                    plate>.5?vec3(.395,.058,.027):vec3(.299,.022,.016);
           vec3 dust=plate>1.5?vec3(.449,.384,.313):vec3(.477,.169,.092);
           red=mix(red,dust,.287*abrade+.195*tread*corrode)*surface;
           red*=1.-.409*stain-.473*groove-.66*seam-.218*corrode;
           red*=1.+.18*(grit.a-.5)+.117*(grain.b-.5)-.252*anti*gritDot;
           red*=1.+sharp*(.067*dome-.463*root-.421*self-.172*(dome-cap));
           red+=mix(vec3(.111,.048,.026),vec3(.087),step(1.5,plate))*cap*sharp;
           red*=1.-.349*root*smear-.116*spill*stain;
           red=mix(red,vec3(.162,.134,.104),stain*shoe*.366);
           // Countersunk fixing sockets with a small rub halo.
           float shoulder=cpLine(length(pin)-.009,.0024,aa);
           red*=1.-.59*shoulder;
           red=mix(red,vec3(.184,.159,.129)*(.593+.55*salt),bolt);
           float mask=1.-smoothstep(-aa,aa,d);
           tint=mix(tint,red,mask)*(1.-.567*cpLine(d,.0053,aa));
           tint*=1.-.241*spill*cpLine(d,.034,aa);
           vec2 wall=(mid.x*U/h+mid.y*V)*(63.*sharp*(dome-cap));
           bump=mix(bump,.079*(grit.xz-.5)+wall,mask);
           rough=mix(rough,.622-.246*cap*sharp+.093*salt+.11*seam,mask);
         }
       }else{
         // DEP-style cast slotted frames. The survey gives position
         // and tangent, but not casting type. Select a pattern by block.
         vec2 center=cpMetres-(u.x*U+u.y*V)*grid;
         vec4 lot=cpCell(floor(center*.117));
         vec2 q=axis-vec2(.422,.269);
         float border=max(q.x,q.y)+.008*(chips.a-.5);
         bool across=lot.r>.632;
         vec2 f=across?u.yx:u;
         float longSlots=step(.338,lot.r);
         vec2 size=across?vec2(.205,.367):vec2(.367,.205);
         vec2 count=across?vec2(8.,4.):vec2(12.+2.*step(.476,lot.b),3.-longSlots);
         vec2 pitch=size*2./count;
         vec2 g=(fract((f+size)/pitch)-.5)*pitch;
         float bar=across?0.:.067*longSlots;
         g.x+=bar*g.y;
         // Round the ends of a slot, give its leeward wall a glint and
         // resolve the average open fraction at grazing incidence.
         vec2 D=abs(g)-.5*pitch*vec2(.512,.779)+.008;
         float cut=length(max(D,0.))+min(max(D.x,D.y),0.)-.0085+.0016*(grit.x-.5);
         float reveal=cpLine(cut-.003,.004,areaPx);
         float bevel=cpLine(border+.009,.006,areaPx);
         float field=max(abs(f.x)-size.x,abs(f.y)-size.y);
         float fill=1.-smoothstep(-areaPx,areaPx,field);
         float crisp=1.-smoothstep(.005,.041,areaPx);
         float holes=mix(.39,1.-smoothstep(-areaPx,areaPx,cut),crisp)*fill;
         float recess=cpLine(max(q.x+.029,q.y+.035),.007,areaPx);
         float bolts=cpLine(length(q+vec2(.027,.026)),.011,areaPx);
         float rust=smoothstep(.273,.788,.327*lot.a+.27*grain.b+.29*chips.g+.113*grit.x);
         vec3 frame=mix(vec3(.079,.084,.088),vec3(.158,.084,.039),rust);
         frame*=.557+.658*grit.b+.25*grain.x+reveal*fill*(.53+.421*sign(g.x));
         frame*=1.-.845*recess+.66*bolts;
         float skiff=smoothstep(.126,.272,u.y+.138*(grain.z-.5));
         tint=mix(frame,vec3(.003,.003,.004),holes);
         tint*=1.-.741*smoothstep(-.003,.005,border)+.563*bevel-.337*skiff;
         float silt=smoothstep(.612,.814,.49*chips.w+.27*grain.x+.24*grit.w)*(.163+.837*skiff);
         tint+=vec3(.171,.098,.038)*silt;
         rough=.586+.217*holes-.226*reveal+.13*rust;
         cpMetal=(.175+.197*reveal+.13*bevel)*(1.-holes)*(1.-.741*rust);
         vec2 A=across?V:U,B=across?U:V;
         bump=.166*(grit.xy-.5)-.436*reveal*fill*(D.x>D.y?A*sign(g.x):B*sign(g.y));
         bump+=.292*bevel*(q.x>q.y?sign(u.x)*U:sign(u.y)*V);
       }
     #endif
     #if CP_FAMILY == 0 || CP_FAMILY == 2
     }else if(kind==24.||kind==25.){
       // Two real-size cellar leaves, or a continuous bank of cast
       // pavement lenses. Dimensions come from the clipped sidewalk.
       vec2 span=floor(cpLocal)*vec2(.1,.02);
       vec2 q=(fract(cpLocal)-.05)*(span/.9);
       vec2 qx=dFdx(q),qy=dFdy(q);
       vec2 aa=max(vec2(.00045),.53*(abs(qx)+abs(qy)));
       vec2 ends=min(q,span-q);
       vec2 localN=vec2(0.);
       float border=min(ends.x,ends.y);
       float soft=ends.x<ends.y?aa.x:aa.y;
       float joint=cpLine(border,.011,soft);
       float collar=cpLine(border-.035,.026,soft);
       float reveal=cpLine(border-.064,.008,soft);
       float edge=max(collar,max(joint,reveal));
       float film=smoothstep(.373,.79,.45*wear.w+.345*grain.g+.205*chips.r);
       float scrape=smoothstep(.329,.803,.48*grain.w+.36*chips.r+.16*grit.g);
       vec3 rust=mix(vec3(.064,.048,.039),vec3(.191,.072,.03),grain.w);
       vec3 iron=mix(vec3(.078,.085,.096),rust,film*.71);
       vec3 bright=mix(vec3(.203,.197,.18),vec3(.37,.361,.348),scrape);
       float polish=0.;
       if(kind==24.){
          // Hinged cellar leaves. Alternating diagonal treads recede
          // into the steel before they become subpixel at grazing angles.
          vec2 tile=q/.031;
          vec2 tooth=fract(tile)-.5;
          float flip=2.*mod(dot(floor(tile),vec2(1.)),2.)-1.;
          float u=.7071*(tooth.x+flip*tooth.y);
          float v=.7071*(tooth.y-flip*tooth.x);
          float resolve=1.-smoothstep(.0031,.0122,areaPx);
          float ridge=(1.-smoothstep(.067,.171,abs(v)+.171*abs(u)))*(1.-smoothstep(.30,.53,abs(u)));
          float grainLip=(1.-smoothstep(.046,.188,abs(v-.112)+.217*abs(u)))*resolve;
          float grip=mix(.101,ridge,resolve)*(.69+.61*grit.r);
          vec2 face=abs(q-span*.5);
          float split=cpLine(face.x,.011,aa.x);
          float band=cpLine(face.x,.028,aa.x);
          float lip=cpLine(face.x-.017,.005,aa.x);
          tint=iron*(.72+.29*wear.z+.26*chips.b)*(.74+.53*grain.z);
          tint=mix(tint,bright,grip*(.633+.257*wear.x));
          tint*=1.-.439*grainLip-.32*band-.45*split;
          tint+=lip*bright*.423;
          polish=.68*grip+.41*lip;
          localN=vec2(-flip,1.)*resolve*(.397*ridge-.325*grainLip);
          // Each lifting ring is recessed into a dark socket.
          vec2 ring=vec2(face.x-.103,q.y-.5*span.y);
          float r=length(ring);
          float socket=cpLine(r,.071,areaPx);
          float pin=cpLine(ring.x,.044,aa.x)*cpLine(ring.y-.041,.012,aa.y);
          float arc=max(cpLine(r-.046,.007,areaPx),pin);
          float bezel=cpLine(r-.071,.008,areaPx);
          tint=mix(tint,vec3(.008,.011,.012),socket);
          tint=mix(tint,bright*mix(.86,.48,smoothstep(.021,.04,ring.y)),max(arc,bezel*.71));
          polish+=.73*arc+.53*bezel;
          // Knuckles have a faint polished stripe on the barrel.
          float station=abs(ends.y-.227);
          float barrel=cpLine(ends.x-.093,.026,aa.x)*cpLine(station,.097,aa.y);
          float gap=cpLine(station-.032,.006,aa.y);
          float gleam=cpLine(ends.x-.09,.01,aa.x)*(1.-gap);
          tint=mix(tint,mix(iron*.51,bright,gleam*.81),barrel);
          polish+=barrel*gleam;
       }else{
          // Cast pavement prisms. Age and repairs change the glass and
          // the amount of the polished rim visible through dirt.
          vec2 panels=max(vec2(1.),floor(span/vec2(1.09,.592)+.41));
          vec2 size=span/panels;
          vec2 at=mod(q,size);
          vec2 rem=min(at,size-at);
          float rim=max(cpLine(rem.x,.059,aa.x),cpLine(rem.y,.059,aa.y));
          float hair=max(cpLine(rem.x,.0049,aa.x),cpLine(rem.y,.0049,aa.y));
          // Original pressed lenses sit inside each frame. A second
          // run of glass belongs to a later repair, not a random mix.
          vec4 stock=cpCell(floor(q/size)+floor(span*27.31));
          float nominal=span.y<1.09?.058:.079;
          vec2 pitch=(size-.127)/floor((size-.127)/nominal+.5);
          vec2 cell=(at-.0635)/pitch;
          vec2 lens=(fract(cell)-.5)*pitch;
          vec4 seed=cpCell(floor(cell)+floor(183.*stock.xy));
          float old=smoothstep(.812,.948,seed.x+.119*stock.a+.089*(wear.x-.5));
          float radius=min(.0271,min(pitch.x,pitch.y)*.335);
          float face=length(lens);
          float resolve=1.-smoothstep(.211*radius,.92*radius,areaPx);
          float inset=cpLine(face,radius,areaPx);
          float crown=cpLine(face-.843*radius,.0031,areaPx);
          float edgeGlass=cpLine(face-radius,.0032,areaPx);
          float glint=cpLine(length(lens-radius*vec2(-.292,.431)),.228*radius,areaPx);
          vec3 glass=mix(vec3(.103,.151,.143),vec3(.129,.086,.118),smoothstep(.19,.723,.83*stock.z+.17*seed.w));
          glass=mix(glass,vec3(.013,.017,.019),old);
          vec3 pane=(.372+.376*seed.g+.326*scrape+.14*chips.x)*glass;
          pane*=1.-.59*crown;
          pane+=vec3(.261,.274,.253)*glint*(1.-old)*(.46+.54*seed.y);
          tint=mix(iron*(.647+.287*film),pane,inset);
          tint+=edgeGlass*bright*.227;
          tint=mix(iron*.628+vec3(.013,.017,.018),tint,resolve);
          tint=mix(tint,iron*(.792+.231*wear.x),rim);
          tint*=1.-.638*hair;
          float lug=cpLine(length(rem-.026),.0115,areaPx);
          tint=mix(tint,bright,.65*lug);
          polish=(.29+.178*resolve*inset)*(1.-rim)+.68*lug;
          localN=resolve*(lens/radius)*(inset*.163-.286*edgeGlass)*(1.-rim);
       }
       tint=mix(tint,vec3(.032,.026,.021),edge);
       tint=mix(tint,iron*(.82+.51*scrape),collar);
       tint*=.763+.321*patina+(.298*(grit.r-.5)+.219*(chips.b-.5))*fine;
       cpMetal=clamp(.37+.39*polish-.194*film-.222*joint,.07,.78);
       cpDrainage=.221+.39*reveal+.31*joint+.133*film;
       rough=clamp(.583-.293*polish+.137*film+.073*(grain.r-.5),.261,.825);
       // Project the pressed pattern into the same ground frame as
       // the flags. The fitted prism rims retain their own orientation.
       vec2 slope=vec2(dot(localN,qx),dot(localN,qy));
       float area=dx.x*dy.y-dx.y*dy.x;
       vec2 tilt=(slope.x*dy.yx-slope.y*dx.yx)*vec2(1.,-1.)*sign(area)/max(.0000001,abs(area));
       bump=.084*(grit.xz-.5)*fine+clamp(tilt,vec2(-.417),vec2(.417))*fine;
     }else if(kind<1.5||kind>10.5){
       bool edge=kind>10.5;
       mat2 slabGrid=mat2(cpBasis.z,cpBasis.w,-cpBasis.w,cpBasis.z);
       vec2 station=slabGrid*cpMetres;
       vec2 scale=vec2(1.524);
       vec2 slabPos=station/scale;
       vec2 off=(fract(slabPos)-.5)*scale;
       vec2 gap=.5*scale-abs(off);
       vec4 slabSeed=cpCell(floor(slabPos));
       float panelPx=mix(areaPx,px,.425);
       vec4 stone=mix(slabSeed,vec4(.5),smoothstep(.143,.436,panelPx));
       float chip=smoothstep(.53,.773,.44*grain.g+.41*chips.r+.15*grit.a);
       // Commercial frontages favour narrow saw scoring. Tooled pours
       // have rounder shoulders and a 25 mm trowelled border. Both use
       // the same five-foot pitch and the existing measured curb edge.
       float commercial=cpDistrict(cpMetres);
       float pigment=smoothstep(.463,.718,cpRandom(p*.0261+5.).x*.471+large.r*.204+commercial*.325);
       float saw=smoothstep(.269,.83,.727*pigment+.273*commercial);
       float decay=smoothstep(.342,.743,.52*large.g+.31*wear.w+.17*grain.w);
       float cutWidth=.798+.711*decay-.466*saw;
       // A chipped edge widens the exposed joint. A signed distance
       // mirrored across zero would draw two crisp lines around a chip.
       float joint=max(0.,min(gap.x,gap.y)-cutWidth*(.009*(chips.g-.5)+.011*(grit.x-.5)+.014*chip));
       vec2 side=gap.x<gap.y?vec2(sign(off.x),0.):vec2(0.,sign(off.y));
       vec2 crossJoint=grid*(side*slabGrid);
       float perpendicular=clamp(.52*(abs(dot(dx,crossJoint))+abs(dot(dy,crossJoint))),.0005,1.32*px);
       float seam=cpLine(joint,.0054+.003*stone.a-.0038*saw,perpendicular);
       float bevel=cpLine(joint,.019-.011*saw,perpendicular);
       float skirt=cpLine(joint,.061-.036*saw,perpendicular);
       float fissure=abs(off.x+(.42+stone.z)*off.y*sign(stone.a-.5)+.179*(grain.x-.5)+.035*(chips.y-.5)+.012*(grit.b-.5));
       float crack=cpLine(fissure,.005,px)*smoothstep(.789,.961,stone.y)*smoothstep(.02,.147,joint)*(.907-.321*saw);
       // Start each flag on a different part of the aggregate scan.
       // Explicit, continuous gradients keep the coarse mip at a seam
       // from bleeding across its two independently positioned pours.
       vec2 bed=p*.47+slabSeed.zx;
       vec3 paste=textureGrad(cpSlab,bed,dx*.47,dy*.47).rgb;
       vec3 raw=paste;
       if(!edge&&middle>0.){
         mat2 turn=mat2(.164,-.177,.177,.164);
         vec3 mortar=textureGrad(cpSlab,turn*p+slabSeed.yw,turn*dx,turn*dy).rgb;
         raw=mix(raw,mortar,(.156+.358*stone.g)*middle);
       }
       float fleck=smoothstep(.799,.951,chips.g+.119*(grit.a-.5))*smoothstep(.35,.674,grain.z);
       float soak=smoothstep(.48,.805,.36*wear.z+.31*grain.b+.27*chips.x+.06*grit.g);
       float shade=(1.-.319*damp-.122*soak)*(1.-.662*fleck);
       cpDrainage=.119+.137*damp+.117*soak+.154*skirt;
       float course=mix(.753+.344*stone.x+.146*stone.z,.822+.216*stone.x+.163*large.g,saw);
       vec3 stoneTint=mix(vec3(raw.g),raw,.163)*mix(vec3(.965,.981,1.019),vec3(1.073,1.026,.944),stone.a);
       tint=stoneTint*course*shade*patina*.912;
       tint*=mix(vec3(1.054,1.039,1.021),vec3(.908,.901,.894),pigment);
       tint*=(1.-.49*crack)*(1.-.218*bevel-.566*seam-.189*skirt*soak);
       tint+=.038*(grit.g-.5);
       bump=.66*bump+crossJoint*bevel*(1.-seam)*.28;
       rough=clamp(.812-.162*damp+.123*(stone.z-.5)-.159*skirt*soak,.49,.94);
       if(!edge&&panelPx<.151){
         // Adjacent pours darken together. Preserve the exposed aggregate
         // but break up the repeating scan with old spalls and tool marks.
         vec4 pour=cpCell(floor(slabPos*.3333333));
         float old=smoothstep(.32,.87,.42*stone.r+.58*pour.b);
         float fresh=smoothstep(.671,.878,.45*stone.g+.55*pour.r);
         float porous=smoothstep(.652,.847,.59*grit.g+.41*chips.r);
         float mottled=.39*grain.a+.38*wear.x+.23*chips.z;
         float bloom=smoothstep(.614,.813,mottled);
         float markAge=smoothstep(.39,.78,.438*wear.r+.35*grain.g+.212*chips.y);
         float buildup=(1.-smoothstep(.145,.824,distanceToEdge+.207*(grain.z-.5)))*markAge;
         // Casts installed at different dates form short runs of cooler
         // commercial grey or exposed warm paste. Hold the broad contrast
         // at walking angles, receding to the average diffuse at distance.
         float panel=1.-smoothstep(.039,.151,panelPx);
         float graphite=smoothstep(.437,.784,.33*commercial+.46*pour.w+.21*large.g);
         tint*=mix(vec3(1.),mix(vec3(1.063,1.037,1.012),vec3(.716,.773,.817),graphite),panel);
         tint*=1.+panel*(.212*fresh-.273*old)+fine*(-.48*porous*(.303+.697*old)+.188*bloom-.271*buildup);
         tint*=mix(vec3(1.),vec3(1.041,1.002,.913),old*panel);
         // Elastic expansion strips alternate with narrower scored joints.
         // A shallow rubbed border lightens the paste along the tool pass.
         vec2 slab=mod(slabPos,3.)*scale;
         float expansion=min(min(slab.x,slab.y),min(4.572-slab.x,4.572-slab.y));
         float rubber=cpLine(expansion,.011-.0041*saw,perpendicular);
         float rubbed=cpLine(joint-.021,.013,perpendicular)*(1.-.731*chip)*(1.-.826*saw);
         float toolRim=cpLine(joint-.035,.0039,perpendicular)*smoothstep(.26,.638,pour.a)*(1.-.84*saw);
         float streak=smoothstep(.54,.788,.467*grain.y+.276*chips.r+.257*wear.b);
         tint*=1.+fine*(.179*rubbed-.283*toolRim-.299*rubber-.206*streak*(.39+.61*old));
         bump+=fine*.067*crossJoint*(toolRim-bevel);
         // A set edge is often a millimetre proud of the neighbouring
         // slab. Darken a single shoulder and pick up the polished arris
         // on the other. Old flexible joints retain a wider dirt halo.
         float sludge=cpLine(expansion-.019,.041,perpendicular)*(.196+.804*markAge);
         float worn=panel*(.357+.427*old+.176*graphite);
         tint*=1.-worn*(.51*sludge+.27*bevel);
         if(joint<.134){
           // Compare the two pours from either side. The signed offset
           // reverses across the cut, so a high lip always meets a low
           // shoulder even where two terrain cells share the joint.
           float rise=clamp((slabSeed.b-cpCell(floor(slabPos)+side).b)*1.71,-1.,1.);
           float shoulder=cpLine(joint-.013,.014,perpendicular)*(1.-.73*chip);
           float hollow=max(-rise,0.)*(1.-smoothstep(.008,.077+.031*soak,joint));
           tint*=1.+worn*(.264*rise*shoulder-.296*hollow*(.65+.35*soak));
           bump+=worn*crossJoint*shoulder*(.045+.181*rise);
         }
         // Aggregate loss begins at the arris. Leave the occasional
         // little wedge of aggregate below a broken corner and darken
         // the actual recess. Coarse grit catches light on the far rim.
         if(joint<.159&&panel>.01){
           float chipped=smoothstep(.31,.719,.56*grain.y+.21*chips.r+.23*wear.a);
           float pop=chipped*(.023+.071*old+.026*markAge);
           float gouge=joint-pop*(.572+.519*chips.x+.223*(grit.g-.5));
           float recess=(1.-smoothstep(-.012,.009+perpendicular,gouge))*panel;
           float rim=cpLine(gouge-.008,.0054,perpendicular)*chipped*panel;
           float shards=smoothstep(.569,.841,.448*grit.b+.214*chips.a+.338*paste.g);
           tint*=1.-recess*(.144+.173*old+.147*grit.g);
           tint+=.154*recess*shards;
           tint*=1.+rim*(.153+.23*shards);
           bump+=crossJoint*(.129*rim-.115*recess)*fine;
           cpDrainage+=.139*recess;
         }
         // Along the walking line, years of shoes wear away soft paste
         // and smooth the exposed grains. Keep dust and warm runoff in
         // the sheltered strip just inside the granite coping.
         float track=distanceToEdge+.39*(wear.a-.5)+.145*(grain.z-.5);
         float traffic=panel*(.53+.47*commercial)*smoothstep(.36,1.26,track)
                      *(1.-smoothstep(2.18,3.67,track))*(1.-.71*fresh)*(1.-skirt);
         float runoff=panel*(1.-smoothstep(.196,.544,track))*(.24+.76*markAge);
         tint*=1.-traffic*.106-runoff*vec3(.095,.157,.206);
         // Splash marks collect on the low side of a flag. Successive
         // dry-down rings break at the trowelled margin of each pour.
         float wash=distanceToEdge-.315-.268*(wear.r-.5)-.146*(grain.z-.5)-.029*(chips.g-.5);
         float tide=cpLine(wash,.033,areaPx)*markAge*panel;
         float splash=(1.-smoothstep(.012,.222,wash))*panel*soak;
         tint*=1.-.263*tide-.214*splash;
         tint+=vec3(.066,.059,.047)*tide*(.213+.863*chips.x);
         cpDrainage+=.098*splash+.075*sludge;
         // Siliceous flecks in the paste, most visible on dark grey
         // pours. A few grains polish flush. Most sit in the soft matrix.
         float exposed=smoothstep(.23,.439,paste.g);
         float flake=smoothstep(.675,.919,.564*grit.x+.436*exposed+.15*(chips.y-.5));
         float socket=smoothstep(.646,.924,.65*grit.a+.35*(1.-smoothstep(.083,.196,paste.g))+.12*(chips.g-.5));
         float mineral=fine*(.437+.457*saw+.339*old);
         tint*=1.+mineral*(.29*flake-.428*socket+.111*(grit.y-.5));
         tint+=vec3(.055,.054,.05)*flake*mineral;
         // A grinder leaves a flat exposed strip across the higher
         // edge of a displaced flag. Follow each measured side through
         // the bevel and fade before its corners. Only older pours.
         float ends=side.x==0.?gap.x:gap.y;
         vec2 lifted=stone.r>.5?vec2(1.,0.):vec2(0.,1.);
         float high=step(.5,dot(side,lifted)*sign(stone.a-.5));
         float repair=high*old*panel*smoothstep(.71,.862,stone.z)*smoothstep(.142,.396,ends);
         if(repair>.001){
           float width=.108+.145*stone.g+.067*(grain.g-.5);
           float wedge=1.-smoothstep(.0,.021+panelPx,joint-width-.013*(chips.y-.5));
           float dust=smoothstep(.473,.803,.57*grit.b+.43*chips.r);
           float ground=repair*wedge*smoothstep(.02,.078,joint);
           tint=mix(tint,vec3(.382,.368,.341)*(.624+.318*raw.g+.311*dust),ground*.759);
           rough=mix(rough,.738+.123*chips.r,ground);
           bump*=1.-.413*ground;
         }
         rough=clamp(rough+fine*(.112*(mottled-.5)-.112*fresh-.119*rubber-.073*saw)
                     -.127*flake*mineral-.137*traffic+.064*runoff,.431,.957);
         if(areaPx<.006){
           // Recover shallow relief from the same two-millimetre grains
           // as the colour. Fade before a pixel covers several stones.
           vec2 delta=vec2(.000977,0.);
           vec2 heights=vec2(textureGrad(cpSlab,bed+delta,dx*.47,dy*.47).g,
                             textureGrad(cpSlab,bed+delta.yx,dx*.47,dy*.47).g);
           float relief=(1.-smoothstep(.0011,.006,areaPx))*(.61+.41*old-.28*traffic);
           bump+=relief*clamp((paste.g-heights)*.833,vec2(-.144),vec2(.144));
         }
         if(px<.017){
           vec2 tool=pour.a<.5?off:off.yx;
           float brushed=cpRandom(vec2(tool.x*2.34,tool.y*96.+1.64*grain.w)).g-.5;
           float stroke=(1.-smoothstep(.002,.017,px))*(1.-skirt)*(.56+.44*fresh);
           tint*=1.+.439*brushed*stroke;
           bump+=(pour.a<.5?vec2(0.,1.):vec2(1.,0.))*.157*brushed*stroke;
         }
         // Older slabs retain corner breaks, patch color, sealant
         // and scattered flattened gum, anchored in world metres.
         float corner=gap.x+gap.y-.18-.33*stone.b+.111*(grain.r-.5)+.051*(chips.y-.5)+.027*(grit.z-.5);
         float age=smoothstep(.527,.794,stone.y)*smoothstep(.33,.596,wear.g)*step(.0,off.x*off.y)*(.97-.393*saw);
         float line=cpLine(corner,.006,px)*age;
         tint*=1.-fine*(.603*line+.186*age*(1.-smoothstep(-.04,.061,corner)));
         float fault=cpLine(joint-.027,.021,px)*smoothstep(.493,.743,grain.y)*smoothstep(.469,.753,chips.a)*cutWidth;
         tint*=1.-.415*fault*fine;
         // Flattened gum accumulates at the edge of the walking line.
         // A few pieces have only a grey scraping mark left behind.
         vec2 m=p*4.27;
         vec4 g=cpCell(floor(m));
         vec2 delta=(fract(m)-.224-.552*g.xy)*vec2(.237,.307);
         delta.y+=delta.x*(g.z-.711);
         float r=length(delta)+.014*(grit.a-.5)+.009*(chips.g-.5);
         float wornLine=smoothstep(.199,.641,.57*wear.a+.28*large.b+.15*markAge);
         float chance=.041+.061*old+.093*commercial+.063*traffic+.066*runoff;
         float present=step(1.-chance,g.z)*fine*(.43+.57*wornLine)*(1.-.683*fresh);
         float radius=.012+.022*g.y;
         float gumPx=mix(areaPx,px,.217);
         float residue=cpLine(r,radius,gumPx)*present;
         float ring=cpLine(r-radius,.0034,gumPx)*present;
         vec3 mark=mix(vec3(.014,.013,.012)+.042*g.x,vec3(.369,.342,.313),smoothstep(.746,.962,g.w));
         tint=mix(tint,mark,residue*.934);
         tint+=ring*.069*grit.x;
         rough-=.128*residue;
         bump+=.132*line*sign(off)+.202*fault*side;
         // Partial utility infill. Squared service cuts stay inside a
         // single flag and leave the curb, ironwork and access ramps intact.
         if(stone.y<.039&&stone.z<.902&&distanceToEdge>.212){
           float keep=fine*smoothstep(.212,.714,distanceToEdge);
           vec2 shape=stone.w>.5?off.yx:off;
           vec2 extent=vec2(.146+.184*stone.x,.237+.304*stone.z);
           vec2 d=abs(shape-(.561-extent)*sign(stone.xw-.5))-extent;
           float skim=max(d.x,d.y)+.018*(chips.b-.5)+.011*(grit.w-.5);
           float infill=(1.-smoothstep(-areaPx,.012+areaPx,skim))*keep;
           float pitch=cpLine(skim-.003,.007+.005*chip,areaPx)*keep;
           vec3 paste=vec3(.853,.833,.804)*(.752+.486*pour.w)*raw.g;
           tint=mix(tint,paste*(1.-.21*soak),infill*.83);
           tint*=1.-.458*pitch;
           rough=mix(rough,.79+grit.r*.114,infill);
           bump+=pitch*.184*(chips.ga-.5);
         }
         // A few patched flags retain a torn service-locate stroke.
         // The artwork is procedural. Reject protected curb and grate
         // positions with the same clearance test as a valve cover.
         if(stone.z<.059&&panel>.016&&cpSurvey>.5&&distanceToEdge>.187){
           vec2 centre=cpMetres-off*slabGrid;
           vec2 margin=abs(centre-cpBasis.xy-80.);
           if(max(margin.x,margin.y)<79.18&&cpCasting(centre)>.76){
             float idx=floor(3.99*stone.a);
             vec2 tile=vec2(.25+.5*mod(idx,2.),.75-.5*floor(idx*.5));
             vec2 pos=(stone.y>.5?off:off.yx)*sign(stone.xy-.5);
             pos+=.018*(chips.ra-.5)+.009*(grit.ga-.5);
             if(max(abs(pos.x),abs(pos.y))<.712){
               float pigment=texture2D(cpFoundry,tile+.337*pos).b;
               float abrasion=smoothstep(.231,.814,.47*chips.a+.29*grain.y+.24*grit.r);
               vec3 mark=stone.x<.301?vec3(.801,.725,.634):stone.x<.601?
                  vec3(.072,.269,.608):stone.x<.826?vec3(.874,.136,.031):vec3(.847,.371,.067);
               float amount=panel*(.199+.677*abrasion)*pigment*(1.-.641*seam);
               tint=mix(tint,mark,amount);
               rough=mix(rough,.677,amount);
             }
           }
         }
         if(stone.z>.926&&cpSurvey>.5&&px<.12){
           bool hatch=stone.z>.983;
           vec2 size=hatch?(stone.r>.5?vec2(.511,.328):vec2(.334,.503)):vec2(.104+.041*stone.y);
           vec2 shift=(stone.rg-.5)*(hatch?.172:.738);
           vec2 delta=off-shift;
           if(all(lessThan(abs(delta),size+.185))){
             mat2 axis=mat2(cpBasis.z,cpBasis.w,-cpBasis.w,cpBasis.z);
             vec2 center=cpMetres-delta*axis;
             vec2 margin=abs(center-cpBasis.xy-80.);
             float clearance=hatch?.807:.387;
             if(max(margin.x,margin.y)<80.-clearance&&cpCasting(center)>clearance){
               cpIron(delta,axis*mat2(.998027,-.062791,.062791,.998027),hatch?2.:3.,
                    size,px,grit,chips,stone.w,tint,rough,bump);
             }
           }
         }
       }
       // Saw-finished granite lip over the existing raised perimeter,
       // with aggregate wrapped down its exposed vertical face.
       float w=distanceToEdge+.014*chip+.005*(grit.b-.5);
       float cap=edge?1.:1.-smoothstep(.164-px,.179+px,w);
       if(edge||w<.25+px){
         vec2 position2=p;
         vec3 granite=texture2D(cpSlab,position2*.83).rgb;
         // Cut the granite coping and its exposed 145 mm return from
         // the same joints. Their lengths remain independent of the flags.
         // Score across a curb. The skirt stores the actual edge normal.
         vec2 travel=edge?vec2(-cpLocal.y,cpLocal.x):vec2(-fromLip.y,fromLip.x);
         vec2 align=abs(slabGrid*travel);
         // Offset successive 8–10 foot stones within the same 18 foot
         // repeat. The top and vertical face use the same integral cuts.
         vec2 coursing=mod(station+vec2(.281,1.192),5.4864);
         vec2 lip=min(min(coursing,5.4864-coursing),abs(coursing-vec2(2.432,3.032)));
         vec2 runs=lip+.065*(1.-smoothstep(vec2(.273),vec2(.612),align));
         float split=min(runs.x,runs.y)+.004*(chips.g-.5);
         float pinch=smoothstep(.541,.774,.421*chips.x+.342*grain.r+.237*grit.g);
         float join=cpLine(split,.0054+.0087*pinch,areaPx);
         float grime=cpLine(w-.18,.043,px);
         vec3 cutStone=mix(vec3(granite.g),granite,.29)*vec3(.722,.749,.778);
         cutStone*=patina*(.633+.466*grain.z+.177*chips.r-.215*damp);
         float erosion=smoothstep(.571,.808,.42*chips.x+.31*grit.w+.27*grain.b);
         float spall=cpLine(split-.021,.023,areaPx)*max(erosion,.71*pinch);
         cutStone*=1.-.617*join-.182*erosion-.424*spall;
         cutStone+=.063*cpLine(split-.012,.005,areaPx)*(1.-pinch);
         // Cool blue and pale rose inclusions interrupt the gray salt
         // and pepper texture. The hard surface picks up a little oxide.
         float inclusions=smoothstep(.548,.762,.48*chips.w+.31*grit.y+.21*grain.x);
         vec3 flecks=mix(vec3(.83,.88,.979),vec3(1.139,.944,.81),grain.g);
         cutStone*=mix(vec3(1.),flecks,inclusions);
         cutStone+=.168*(grit.b-.5);
         float pitting=smoothstep(.631,.834,.49*chips.x+.51*grit.z);
         cutStone*=1.-.43*pitting*fine;
         // The top arris picks up intermittent rubber and abrasion.
         // Carry the joint and stains around the exposed vertical lip.
         float streak=smoothstep(.572,.783,.39*grain.y+.394*wear.z+.216*chips.g);
         float scuff=edge?1.:1.-smoothstep(.011,.078,w+.019*(chips.a-.5));
         cutStone*=1.-.371*streak*scuff*middle;
         // Coherent rubber marks wrap over the shoulder and trail down
         // the upright. Short pale facets show through in a chipped run.
         if(middle>0.){
            float along=align.x>align.y?station.x:station.y;
            float bruiseMark=smoothstep(.543,.83,.394*wear.b+.396*grain.x+.21*chips.g);
            float fall=edge?max(.0,-cpWall):-.74*w;
            float reach=1.-smoothstep(.017,.071,abs(fall-.036+.037*(grain.g-.5)));
            vec2 drag=cpRandom(vec2(.961*along+8.991,fall*93.+.67*grain.y)).yz;
            float scrape=bruiseMark*reach*middle*(.433+.74*drag.y);
            float run=cpLine(fall-.058-.025*(wear.a-.5),.006,areaPx);
            float grainFace=smoothstep(.517,.816,.497*grit.r+.342*chips.z+.161*granite.g);
            cutStone*=1.-scrape*(.517+.172*run);
            cutStone+=vec3(.139,.125,.109)*fine*grainFace*(.61+.39*drag.x);
            rough=clamp(rough-.117*scrape+.091*fine*(grainFace-.4),.404,.974);
         }
         if(edge&&dot(cpLocal,cpLocal)>.5&&cpSurvey>.5){
            float depth=max(0.,-cpWall);
            float spray=smoothstep(.071,.144,depth+.048*(grain.g-.5)+.043*(chips.g-.5));
            float oxide=smoothstep(.397,.747,.572*grain.r+.309*wear.x+.119*grit.a);
            float wash=cpLine(depth-.129-.031*(grain.z-.5),.017,areaPx);
            cutStone*=1.-.256*spray-.167*wash;
            cutStone*=mix(vec3(1.),vec3(.927,.742,.601),oxide*(.198+.802*spray));
            // A worn, slightly rolled shoulder above the vertical cut.
            float bevel=1.-smoothstep(.005,.026+areaPx,depth+.013*(chips.r-.5));
            cutStone*=1.+.278*bevel*(1.-erosion);
            rough-=.152*bevel;
            // The road reflection stops at the vertical face. The rolled
            // top still catches downlight and the wet gutter returns a
            // softer band of it onto the exposed granite below.
            float high=1.-smoothstep(.019,.151,depth+.021*(grain.r-.5));
            float coat=cpFilm*middle*(1.-.54*join-.31*erosion);
            cpShoulder=coat*vec2(.422*bevel,.048+.146*high+.159*bevel);
         }
         cutStone+=vec3(.087,.082,.073)*smoothstep(.697,.972,grit.x)*fine;
         vec2 worn=vec2(0.);
         if(!edge){
           float radius=cpLine(w-.018,.017,areaPx);
           float roll=1.-smoothstep(.003,.031+areaPx,w+.018*(grit.a-.5));
           cutStone*=1.+.284*radius*(1.-erosion);
           float bruise=smoothstep(.573,.782,.364*grain.z+.357*chips.b+.279*grit.y);
           float shear=cpLine(w-.028,.039,areaPx)*bruise;
           cutStone*=1.-.321*shear;
           cutStone+=vec3(.054,.047,.039)*pinch*radius;
           worn=(grid*fromLip)*fine*(.141*grime-.483*roll-.198*shear);
         }
         // A steel-faced curb on selected commercial runs. Coordinate
         // both halves by station, so the worn nosing follows the same
         // alignment on the 145 mm return and on the top of the stone.
         // Include the southbound Fifth bus corridor. Leave the actual
         // inlet frame, curb cuts and tactile panels unobstructed.
         if(middle>.003&&(edge||w<.096+px)){
           vec2 at=grid*cpMetres;
           bool avenue=align.y>align.x;
           float along=avenue?station.y+1.192:station.x+.281;
           float transverse=avenue?station.x:station.y;
           vec4 bay=cpCell(vec2(floor(along/27.432),floor(transverse/19.7)));
           float across=at.x-162.30,run=at.y+3909.84;
           bool bus=across> -323.4&&across< -316.8&&run> -1362.&&run<692.;
           if(bus||commercial>.51&&bay.g>.719){
             float armour=edge?1.:1.-smoothstep(.025-areaPx,.041+areaPx,w);
             float upright=edge?-cpWall:-w;
             float lip=cpLine(upright+.011,.012,areaPx);
             float oxide=smoothstep(.428,.793,.312*grain.r+.302*wear.a+.164*chips.x+.222*bay.z);
             float streak=smoothstep(.452,.69,.49*wear.r+.29*chips.z+.22*grain.a);
             float score=cpLine(upright-.047-.029*(wear.a-.5),.014,areaPx)*streak;
             float dry=edge?smoothstep(.034,.135,-cpWall):0.;
             vec3 shoe=mix(vec3(.087,.092,.104),vec3(.129,.061,.031),oxide*(.53+.47*dry));
             shoe*=.744+.268*grain.y+.246*chips.a+.219*(grit.r-.5)-.327*dry;
             shoe=mix(shoe,vec3(.318,.292,.254),.411*score+.583*lip*(1.-oxide));
             shoe*=1.-.493*join;
             float top=armour*cap*middle;
             cutStone=mix(cutStone,shoe,top);
             rough=mix(rough,.536+.136*oxide-.179*lip-.124*score,top);
             cpMetal=mix(cpMetal,.397+.281*lip-.119*oxide,top);
             worn*=1.-.587*top;
           }
         }
         tint=mix(tint,cutStone,cap);
         cpDrainage=mix(cpDrainage,.065+.092*join,cap);
         if(!edge){
           float openJoint=cpLine(w-.18,.009+.011*erosion,areaPx);
           tint*=max(.149,1.-.657*openJoint-.164*grime-.133*cpLine(w,.016,areaPx));
           cpDrainage+=.229*openJoint+.105*grime;
           rough-=.122*grime;
         }
         bump=mix(bump,.216*(grit.gb-.5)+.125*(chips.ra-.5)+worn,cap);
         // Integral curb inlet casting. Measure the reveal from grade,
         // including where the concrete follows a street's slope.
         if(cpSurvey>1.5&&areaPx<.126&&(edge||distanceToEdge<.226)){
           vec2 f=cpInlet();
           if(abs(f.x)<.59&&f.y>.241&&f.y<.802){
             float aa=min(px,.047);
             float w=abs(f.x),v=edge?-cpWall:distanceToEdge;
             float rim=max(w-.493,v-(edge?.152:.157));
             float mask=(1.-smoothstep(-aa,aa,rim))*(1.-smoothstep(.05,.126,areaPx));
             float rust=smoothstep(.309,.786,.53*wear.b+.308*grain.g+.162*grit.w);
             vec3 iron=mix(vec3(.073,.082,.088),vec3(.14,.065,.033),rust);
             iron*=.549+.73*grit.b+.33*chips.y+.15*grain.z;
             float seal=cpLine(rim,.012,areaPx);
             tint*=1.-seal*.762;
             iron*=1.+.73*cpLine(v-.01,.007,areaPx)+.34*cpLine(rim+.018,.008,areaPx);
             if(edge){
               vec2 q=vec2(w-.38,abs(v-.088)-.031);
               float slot=length(max(q,0.))+min(max(q.x,q.y),0.)-.01;
               iron*=1.+.61*cpLine(slot-.007,.006,areaPx);
               iron=mix(iron,vec3(.003),1.-smoothstep(-aa,aa,slot));
               iron*=1.-.83*smoothstep(.112,.16,v);
             }else{
               float pin=length(vec2(w-.418,v-.076));
               iron*=1.+.419*cpLine(pin-.015,.004,areaPx)-.66*cpLine(pin,.012,areaPx);
             }
             tint=mix(tint,iron,mask);
             cpShoulder*=1.-mask;
             rough=mix(rough,.544+.15*rust,mask);
             cpMetal=mix(cpMetal,.247-.197*rust,mask);
           }
         }
       }
       if(cpType>22.5&&cpType<23.5&&middle>0.){
         // The surveyed wings stay at a fixed width as a driveway widens.
         // A broom pass follows the pitch. Tyres darken one or two tracks.
         vec2 apron=cpLocal;
         float width=100.*(cpType-23.);
         float side=width-abs(apron.x),run=1.83-max(apron.y,.13);
         float cut=min(abs(side-.43824*run),min(side,1.83-apron.y));
         float lane=abs(apron.x)-(width>4.08?(width-.745)*.5:0.);
         float wheel=abs(abs(lane+.137*(grain.w-.5)+.29*(wear.x-.5))-.861);
         float tire=(1.-smoothstep(.036,.286+px,wheel))*(.287+.84*grain.r);
         float fade=middle*smoothstep(0.,.127,side)*smoothstep(0.,.298,1.83-apron.y);
         float rub=cpLine(cut,.039,px),joint=cpLine(cut,.0078,areaPx);
         float gritLine=cpLine(apron.y-.148,.046,px);
         tint*=1.-middle*(.46*joint+.083*rub)-fade*(.118+.31*tire+.172*gritLine);
         rough-=.144*tire*fade;
         cpDrainage+=fade*(.166*gritLine+.101*tire);
       }
     #endif
     #if CP_FAMILY == 0 || CP_FAMILY == 1
     }else if(kind==3.||kind==8.){
       vec2 q=p*.396;
       vec3 lawn=texture2D(cpGrass,q).rgb;
       vec3 thatch=texture2D(cpGrass,p.yx*.313+5.).rgb;
       vec2 n=texture2D(cpGrassN,q).rg*2.-1.;
       vec3 natural=mix(lawn,thatch,.12+.42*wear.a);
       vec3 hue=mix(vec3(.465,1.20,.76),vec3(.894,1.12,.73),smoothstep(.51,.93,large.b));
       tint=natural*hue*(.81+.22*large.a+.11*wear.y+.121*grain.r);
       if(kind==8.){
         if(cpType>8.05){
           // The West Street beds have shredded bark under the roses.
           // Use the same maps as the rest of the grass. Dapple the
           // bare patches to keep the course visible at flight height.
           float sprig=dot(natural,vec3(.214,.695,.091));
           float root=smoothstep(.362,.867,.24*grain.b+.34*chips.g+.31*wear.a+.11*large.r);
           float humus=max(.32,-.173+.56*grit.r+1.05*chips.g+.41*grain.g+.29*thatch.g);
           tint=mix(vec3(.052,.032,.017)*humus,vec3(.031,.041,.016)*(.76+2.07*sprig),root);
           tint*=.745+.48*large.g+.15*thatch.r;
         }else tint=mix(tint*vec3(.48,.82,1.33),vec3(.026,.101,.048),.46);
       }
       bump+=n*.63+.17*(chips.xz-.5);
       rough=.916;
     }else if(kind==6.){
       // Ponds only. The city river layer owns shoreline and open water.
       vec4 r=cpRandom(p*vec2(.97,5.31));
       vec4 s=cpRandom(p*vec2(4.46,24.3));
       bump=.088*(r.xy-.5)+.047*(s.zw-.5)+.026*(grain.rg-.5);

       tint=mix(vec3(.021,.067,.052),vec3(.096,.181,.216),.24+.32*large.r);
       rough=.217+.071*wear.b;
     }else{
       vec3 raw=texture2D(cpSlab,p*.54).rgb;
       // The granite at Grace and the two World Trade Center
       // plaza entrances changes pitch at the survey boundary.
       bool grace=cpMetres.x> -689.&&cpMetres.x< -576.&&
                  cpMetres.y> -3882.&&cpMetres.y< -3839.;
       bool wtc=cpMetres.x> -340.&&cpMetres.x< -203.&&
                cpMetres.y>1390.&&cpMetres.y<1689.;
       // Eighth Avenue and the train hall have large granite flags.
       // Restrict this to survey plaza triangles on the station parcels.
       bool penn=cpMetres.x> -1449.&&cpMetres.x< -932.&&
                 cpMetres.y> -3058.&&cpMetres.y< -2883.;
       if(kind==5.&&(grace||wtc||penn)){
          mat2 g=(grace||penn)?mat2(.99803206,.06270541,-.06270541,.99803206)
                      :mat2(.99824493,.05922124,-.05922124,.99824493);
          vec2 origin=grace?vec2(-83.56286,-3912.32479):penn?vec2(-1103.491,-2966.902):vec2(-143.84597,1554.92064);
          vec2 q=g*(cpMetres-origin);
          bool farley=penn&&q.x< -95.;
          vec2 pitch=penn?(farley?vec2(.9144):vec2(1.2192,.6096)):
                     grace?vec2(1.2192):vec2(.4572,1.3716);
          vec2 cell=(q+vec2(.274,.558))/pitch;
          if(wtc)cell.y+=.5*mod(floor(cell.x),2.);
          if(penn&&!farley)cell.x+=.5*mod(floor(cell.y),2.);
          vec2 tile=floor(cell);
          vec2 local=(fract(cell)-.5)*pitch;
          vec2 lip=.5*pitch-abs(local);
          vec4 alloy=cpRandom(tile*vec2(5.17,13.59)+.5);
          vec2 aa=max(vec2(.0008),.51*(abs(dx)+abs(dy)));
          vec2 seam=vec2(cpLine(lip.x,.004,aa.x),cpLine(lip.y,.004,aa.y));
          vec2 bevel=vec2(cpLine(lip.x-.006,.005,aa.x),cpLine(lip.y-.006,.005,aa.y));
          float ash=.61*alloy.b+.27*alloy.g+.12*wear.r;
          vec3 base=grace?mix(vec3(.293,.261,.221),vec3(.417,.386,.321),ash)
                         :mix(vec3(.151,.155,.164),vec3(.257,.264,.281),ash);
          if(penn){
             // Long cross bands follow the entrance grid. A thin wet
             // edge remains around joints at the foot of the canopy.
             vec2 lane=farley?vec2(4.,4.):vec2(5.,7.);
             vec2 row=mod(tile,lane);
             float band=1.-step(1.,row.y);
             float granite=.69*ash+.19*wear.g+.12*large.b;
             base=mix(vec3(.191,.184,.172),vec3(.332,.324,.312),granite);
             base*=farley?vec3(.858,.873,.904):vec3(.961,.955,.942);
             base*=1.-.179*band-.072*(1.-step(1.,row.x))-.096*wear.b;
          }
          float fleck=.67+.79*raw.g+.23*grain.g+.211*(grit.r-.5)+.135*(chips.b-.5);
          float gap=max(seam.x,seam.y);
          float dust=cpLine(min(lip.x,lip.y),.039+.012*grain.r,px);
          tint=base*fleck*(1.-.71*gap-.104*dust+.143*max(bevel.x,bevel.y));
          rough=.658+.106*grain.b+.086*alloy.a+.074*gap;
          bump=.66*bump+sign(local)*(.193*bevel+.054*seam);
       }else if(kind==5.){
          // Existing sett scan. Read a shallow height profile from the
          // dark joints without loading a separate large normal texture.
          vec2 unit=vec2(.341,.494),uvSet=p*unit;
          vec3 block=texture2D(cpSett,uvSet).rgb;
          float bed=1.-smoothstep(.076,.263,block.g);
          float shoulder=(1.-smoothstep(.021,.055,px))*(1.-.69*bed);
          vec3 granite=mix(vec3(block.g),block,.517);
          tint=granite*mix(vec3(.61,.653,.68),vec3(.808,.776,.712),large.b);
          tint*=.864+.231*wear.z+.216*(raw.g-.29)-.246*bed;
          rough=.69+.154*grain.y+.091*bed;
          if(px<.055){
            vec2 h=unit*.011;
            float l=texture2D(cpSett,uvSet-vec2(h.x,0.)).g;
            float r=texture2D(cpSett,uvSet+vec2(h.x,0.)).g;
            float u=texture2D(cpSett,uvSet-vec2(0.,h.y)).g;
            float v=texture2D(cpSett,uvSet+vec2(0.,h.y)).g;
            vec2 slope=clamp(vec2(l-r,u-v)*1.052,vec2(-.294),vec2(.294));
            bump+=shoulder*(slope+.13*(grain.yx-.5));
            float recess=clamp((l+r+u+v)*.25-block.g,0.,.34);
            tint*=1.-.83*recess*fine;
          }
       }else if(kind==7.){
          tint=mix(vec3(.09,.136,.138),vec3(.19,.213,.182),.22*large.g)*(.69+raw.g);
       }else if(kind==9.){
          tint=vec3(.558,.426,.247)*(.56+1.21*raw.g+.16*grain.b);
       }else if(kind==10.){
          tint=vec3(.14,.116,.104)*(.53+raw.r+.26*chips.x);
       }else if(kind==4.){
          tint=vec3(.329,.216,.119)*(.51+1.14*raw.g+.28*chips.w);
       }else{
          tint=mix(raw,vec3(.169,.156,.122),.52)*vec3(.827,.813,.797);
       }
       tint*=patina*(1.-.19*damp);
       if(cobble.z>.0){
         tint=mix(tint,graniteCourse.rgb,cobble.z);
         rough=mix(rough,graniteCourse.a,cobble.z);
         bump=mix(bump,cobble.xy,cobble.z);
       }
     #endif
     }
     bump=bump*grid*(.29+.71*fine);
     tint=max(tint,vec3(.007));
   }
 `)
 const common=groundSource(false),slabSource=compact?groundSource(true):null
 // One terrain program for street and park cells. A zero-length zone
 // table skips the park treatment on ordinary pavement. Loading an
 // unvisited park should never hide the foreground pending an extra link.
 const noZone={edges:new Float32Array(64),info:new Float32Array(4)}
 // Every curb tile has its own survey textures and edge constants, but
 // direct entrance aprons have a third dedicated source. Build each text
 // once per city after all entrance masks have registered. Never share
 // Three's mutable uniforms or any program objects between materials.
 const streetSource=[null,null,null]
 // Bind after the shared source cache on both compile paths. Time of day
 // and surface water use live uniforms, independent of each tile survey.
 function atmosphere(s){
    shopReturn?.bind(s)
    k.weather?.bind(s,'ground')
    k.night?.ground(s,'ground')
    const type=s.defines?.CP_FAMILY
    if(!type||type===2)k.night?.bind?.(s)
 }
 function make(index,survey=null,basis=noSurvey,hasInlets=false){
   const combined=index<0
   const apron=compact&&index===1&&!survey&&!hasInlets
   const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,side:T.FrontSide})
   mat.name='Ground · '+(combined?'mixed':keys[index])
   mat.defines={...mat.defines,TERRAIN_DEPTH:1}
   const region=combined&&madison?((survey&&madison.tile(basis.x,basis.y))||noZone):null
   const course=survey&&coursesByTile.get((basis.x*1024+basis.y)/160)
   if(course&&!k.eco&&!profile)settProfile()
   if(region)mat.defines.PARK_GROUND=1
   mat.userData.noShadow=true
   mat.customProgramCacheKey=()=>apron?'Manhattan-paving-apron-'+k.quality+'-1':
     balanced?(combined?'Manhattan-paving-balanced-1':'Manhattan-paving-single-balanced-1'):
     compact?(combined?'Manhattan-paving-compact-1':'Manhattan-paving-single-compact-1'):
     combined?'Manhattan-paving-20-mixed':'Manhattan-paving-20-single'
   mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms,{cpBasis:{value:basis},cpLips:{value:survey||jitter},cpSurvey:{value:hasInlets?2:survey?1:0}})
      s.uniforms.cpCourseCount={value:course?.count||0}
      s.uniforms.cpCourses={value:course?.lines||emptyCourses}
      if(!combined)s.uniforms.cpIndex={value:index}
      if(region)Object.assign(s.uniforms,{pkEdge:{value:region.edges},pkInfo:{value:region.info}})
      const i=apron?2:combined?1:0,old=streetSource[i]
      const vertex=s.vertexShader,fragment=s.fragmentShader,depth=T.ShaderChunk.logdepthbuf_fragment
      if(!k.rebuildGround&&old&&old.vertex===vertex&&old.fragment===fragment&&old.depth===depth){
        s.vertexShader=old.v;s.fragmentShader=old.f
        atmosphere(s)
        return
      }
      s.vertexShader=(combined?'attribute float surface;':'uniform float cpIndex;')+
        'varying vec2 cpMetres,cpLocal; varying float cpType,cpWall; uniform float cpSurvey;\n'+s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        cpType=${combined?'surface':'cpIndex'};
        cpWall=cpType==11.&&cpSurvey>.5?uv.x:abs(normal.y)<.67?position.y:0.;
        cpLocal=cpType==11.?normal.xz:uv;
        cpMetres=cpType>10.5?position.xz:uv;
        `)
      s.fragmentShader=(apron?slabSource:common)+s.fragmentShader
      // Match paint and the lens's pixel-centre depth reconstruction.
      // Centroid sampling on long, narrow ground triangles otherwise
      // carves dark lines across the asphalt and through crossing bars.
      // Keep centroid at grazing distances and for unstable slivers.
      .replace('#include <logdepthbuf_fragment>',T.ShaderChunk.logdepthbuf_fragment.replace(
        /\bvFragDepth\b/g,'mix(max(.01,1.+vViewPosition.z),vFragDepth,max(smoothstep(465.,770.,vFragDepth),smoothstep(.027,.078,abs(vFragDepth-1.-vViewPosition.z)/max(vFragDepth,1.))))'))
      .replace('#include <map_fragment>',`
        ${window.RiversideOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.CityTribecaPiers?.opening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.VillageWestOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.StrandOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.PlayersOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.MunicipalOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.ChristopherOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.RadioCityOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.MoMAOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.BergdorfOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.AtlasOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.IsseyOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.StudioMuseumOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.AmnhOceanOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.FortWashingtonOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.AstorOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.GrandCentralOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.AppleFifthOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.SohoRoomsOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.ParamountClub?.opening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.VanderbiltOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        vec3 cpTint;float cpR;vec2 cpNormal;
        cpSample(cpTint,cpR,cpNormal,vViewPosition*mat3(viewMatrix));
        diffuseColor.rgb*=cpTint;
${apron?"":`        if(abs(cpType-6.)<.5){
           float cpSky=pow(1.-clamp(abs(dot(normalize(vViewPosition),viewMatrix[1].xyz)),.0,1.),3.);
           totalEmissiveRadiance+=vec3(.128,.237,.324)*cpSky;
        }`}
      `)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=cpR;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=cpMetal;')
      .replace('#include <normal_fragment_maps>',`
         normal=normalize(normal+mat3(viewMatrix)*vec3(cpNormal.x,cpShoulder.x,cpNormal.y));
      `)
      .replace('#include <lights_fragment_end>',`
         #include <lights_fragment_end>
${apron?"":`         #if defined(CITY_NIGHT) && (CP_FAMILY == 0 || CP_FAMILY == 2)
           if(nxRetail.y>.001&&cpShoulder.y>.001){
              vec3 cpFoot=cameraPosition-vViewPosition*mat3(viewMatrix);
              cpFoot.xz+=.142*(normal*mat3(viewMatrix)).xz;
              cpFoot.y-=max(0.,.132+cpWall);
              vec3 cpBounce=nxIncident(cpFoot,vec3(0.,1.,0.))*nxRetail.w;
              reflectedLight.indirectDiffuse+=cpShoulder.y*sqrt(cpTint)*min(cpBounce,vec3(.376));
           }
         #endif`}
      `)
      if(!k.rebuildGround)streetSource[i]={vertex,fragment,depth,v:s.vertexShader,f:s.fragmentShader}
      atmosphere(s)
   }
   return mat
 }
 const materials={mixed:make(-1)}
 // A full Manhattan terrain material contains more than a thousand
 // lines of local surfacing in addition to the physical light model.
 // Link the three independent paths in parallel. Geometry, UVs, survey
 // textures and triangle winding remain shared. The original construction
 // pass stays single-material so curb and courtyard cuts remain exact.
 const byMaterial=new WeakMap()
 function partitions(base){
   let choices=byMaterial.get(base)
   if(choices)return choices
   const key=base.customProgramCacheKey()
   choices=[1,2,3].map(type=>{
     const m=base.clone()
     m.defines={...base.defines,CP_FAMILY:type}
     m.name=base.name+' / '+['','streets','sidewalks','land'][type]
     m.customProgramCacheKey=()=>key+'-surface-'+type
     m.onBeforeCompile=base.onBeforeCompile
     return m
   })
   byMaterial.set(base,choices)
   const release=()=>{
     base.removeEventListener('dispose',release)
     byMaterial.delete(base)
     for(const m of choices)if(k.retire)k.retire(m);else m.dispose()
   }
   base.addEventListener('dispose',release)
   return choices
 }
 const family=n=>n===1||n===11||n===23||n===24||n===25?1:n===0||n>=3&&n<=10?0:2
 let sorted
 function partition(c){
   for(const mesh of c.group.children){
     const g=mesh.geometry,m=mesh.material
     if(!g?.attributes.surface||!g.index||m?.name!=='Ground · mixed'||g.groups.length)continue
     const a=g.attributes.surface.array,idx=g.index.array
     const size=[0,0,0]
     for(let j=0;j<idx.length;j+=3)size[family(Math.round(a[idx[j]]))]+=3
     const choices=partitions(m)
     // At the elevated Riverside Drive crossing, part of the sidewalk
     // polygon is reclassified as asphalt per pixel. The two passes use
     // the same indices and mutually exclusive clipping planes.
     const deck=c.x===-2720&&c.z===-7840&&window.RiversidePaving&&size[1]>0
     if(!deck&&size.includes(idx.length)){
       mesh.material=choices[size.indexOf(idx.length)]
       continue
     }
     const base=[0,size[0],size[0]+size[1]],next=base.slice()
     if(!sorted||sorted.length<idx.length)sorted=new Uint32Array(Math.max(32768,idx.length))
     for(let j=0;j<idx.length;j+=3){
       const type=family(Math.round(a[idx[j]])),i=next[type]
       sorted[i]=idx[j];sorted[i+1]=idx[j+1];sorted[i+2]=idx[j+2]
       next[type]=i+3
     }
     idx.set(sorted.subarray(0,idx.length))
     const used=[]
     for(let i=0;i<3;i++)if(size[i]||i===0&&deck){
       if(size[i])g.addGroup(base[i],size[i],used.length)
       if(deck&&i===0)g.addGroup(base[1],size[1],used.length)
       used.push(choices[i])
     }
     mesh.material=used
     if(sorted.length>160000)sorted=null
   }
 }
 if(!compact)materials.mixed.userData.partition=partition
 materials.mixed.userData.programs=()=>compact?[materials.mixed]:partitions(materials.mixed)
 // Landmark lawns use a single surveyed surface, outside the normal
 // tile partitioner. Reuse the same shader and uniforms as a whole
 // tile of that kind. Reaching the East River can otherwise link the
 // entire unpartitioned terrain shader for one distant lawn.
 materials.mixed.userData.forSurface=type=>!compact&&k.pavingGroups?
   partitions(materials.mixed)[family(Math.round(type))]:materials.mixed
 const yards=window.CityCourtyards?.(k)
 materials.mixed.userData.prepareGround=prepareGround
 materials.mixed.userData.prepareCuts=prepareCuts
 materials.mixed.userData.curbs=curbs
 keys.forEach((name,index)=>materials[name]=make(index))
 if(!compact&&k.pavingGroups)materials.flags.defines.CP_FAMILY=2
 // Share bare sidewalk flags with district entry aprons when present.
 if(k.shared)k.shared.cityFlags=materials.flags
 if(k.shared){
   k.shared.citySettMap=sett
   k.shared.citySettProfile=settProfile
   k.shared.citySlabMap=slab
 }
 if(k.shared)k.shared.cityAsphalt=asphalt
 Object.defineProperty(materials,'dispose',{value(){
    if(k.shared?.cityFlags===materials.flags)delete k.shared.cityFlags
    if(k.shared?.citySettMap===sett)delete k.shared.citySettMap
    if(k.shared?.citySettProfile===settProfile)delete k.shared.citySettProfile
    if(k.shared?.citySlabMap===slab)delete k.shared.citySlabMap
    if(k.shared?.cityAsphalt===asphalt)delete k.shared.cityAsphalt
    roadWorks.surveys.clear()
    if(k.shared?.roadWorks===roadWorks)delete k.shared.roadWorks
    if(k.shared?.cityRamp===cityRamp)delete k.shared.cityRamp
    if(k.shared?.westCrossings===west)delete k.shared.westCrossings
    if(k.shared?.streetSetts===coursesByTile)delete k.shared.streetSetts
    if(k.shared?.stripeAge===stripeAge)delete k.shared.stripeAge
    if(yards&&k.shared?.courtyards===yards)delete k.shared.courtyards
    seamsByTile.clear()
    shopReturn?.dispose()
    madison?.dispose()
    yards?.dispose()
    for(const release of active)release()
    if(warmGround)k.retire(warmGround)
    curbWork=null
    warmGround=null
    for(const m of Object.values(materials))m.dispose()
    for(const t of owned)t.dispose()
 }})
 return materials
}
})();



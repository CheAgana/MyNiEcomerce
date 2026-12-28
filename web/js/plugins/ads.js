/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
!function(){
const A=window.__CFG&&window.__CFG.ads,S=document.getElementById('ad-slot'),P=/CheAganaPlay\/\d+(?: \(i=([\w\-\/]*); r=([\w\-\/]*)\))?/.exec(navigator.userAgent);
if(!A||!S||window.__AD||A[P?'appPlayStore':window.__AP1?'appGeneral':'web']!==true)return;window.__AD=1;
const H=P?!!(P[1]||P[2]):!window.__AP1&&A.h5===true;
let L,T,D,MT=-1e9,MB=0,HI=0,J=0,X=null,G=null,RO=0,RB=null,NX=0;
function AD_L(){
  return L??=new Promise((ok,no)=>{
    const s=document.createElement('script');
    s.async=!0;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+A.c;
    if(H)Object.assign(s.dataset,{adClient:A.c,adFrequencyHint:'30s',...(P&&P[1]?{admobInterstitialSlot:P[1]}:{}),...(P&&P[2]?{admobRewardedSlot:P[2]}:{})});
    s.onload=ok;s.onerror=()=>{L=null;no()};document.head.append(s);
  });
}
function AD_P(){
  let r=window.__RUTA||'';try{r=decodeURIComponent(r)}catch(e){}
  return !r.endsWith('Grilla.vr.html')&&A.p.some(p=>r.startsWith(p));
}
function AD_I(d,m){
  const i=document.createElement('ins'),t=document.createElement('p');
  t.className='RD_K1';t.textContent='Anuncios';
  i.className='adsbygoogle';i.style.display='block';i.dataset.adClient=A.c;
  if(!m)Object.assign(i.dataset,{adFormat:'auto',fullWidthResponsive:String(d===S)});
  i.dataset.adSlot=A.s; // 803221090
  d.append(t,i);
}
const AB=o=>(window.adsbygoogle=window.adsbygoogle||[]).push(o);
function AD_S(){
  const r=window.__RUTA,d=D;
  AD_L().then(()=>{
    if(r!==window.__RUTA||d!==D||d.firstChild)return;
    AD_I(d);AB({});
  }).catch(()=>{});
}
function AD_R(){
  clearTimeout(T);D?.replaceChildren();MB=0;MT=-1e9;if(!J)HI=0;
  D=document.querySelector('#content #ads:not(.AD_M)')||(AD_P()?S:null);
  if(D)T=setTimeout(AD_S,500);
}
function AD_N(){
  const d=document.querySelector('#content #ads.AD_M'),n=performance.now();
  if(!d||d===D)return;D=d;clearTimeout(T);if(MB||H&&d.parentNode.querySelector('[data-h5=next]'))return;
  AD_I(d,1);
  T=setTimeout(()=>{if(d!==D||!d.isConnected)return;MT=performance.now();AD_L().then(()=>{if(d===D&&d.isConnected)AB({});}).catch(()=>{MB=1;d.replaceChildren();});},Math.max(400,MT+5000-n));
}
const EV=v=>document.dispatchEvent(new CustomEvent('h5',{detail:v})),PA={beforeAd:()=>EV(true),afterAd:()=>EV(false)};
function H1(){
  const b=document.querySelector('#content [data-h5]');if(!b)return;
  if(HI)return H2();HI=1;
  AD_L().then(()=>{J=1;AB({preloadAdBreaks:'on',sound:'on',onReady:H2});}).catch(()=>{});
}
function H2(){
  if(RO||!J||!document.querySelector('#content [data-h5=reward]'))return;
  let v=0;RO=1;
  AB({type:'reward',name:'premio',...PA,beforeReward:f=>{G=f;document.body.classList.add('AD_RW');},adDismissed(){},adViewed(){v=1;},
    adBreakDone(){G=null;document.body.classList.remove('AD_RW');if(v&&RB)H3(RB);RB=null;setTimeout(()=>{RO=0;H2();},15000);}});
}
function H3(b){if(b.isConnected){X=b;b.click();X=null;}}
if(H)document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-h5]');if(!b||b===X)return;
  const t=b.dataset.h5,p=()=>{e.preventDefault();e.stopImmediatePropagation();};
  if(t==='reward'){p();if(G){RB=b;const f=G;G=null;f();}return;}
  if(!J)return;p();if(NX)return;NX=1;
  const s=()=>{if(!NX)return;NX=0;clearTimeout(k);H3(b);},k=setTimeout(s,1500);
  AB({type:t,name:t,beforeAd(){clearTimeout(k);EV(true);},afterAd:PA.afterAd,adBreakDone:s});
},true);
AD_R();
document.addEventListener('contentLoaded',AD_R);
new MutationObserver(()=>{AD_N();if(H)H1();}).observe(document.getElementById('content'),{childList:true,subtree:true});
AD_N();if(H)H1();
}();

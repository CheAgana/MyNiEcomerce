/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
const B=new URL('../../../',import.meta.url).href,D=document,EV=(n,d)=>(D.getElementById('content')||D).dispatchEvent(new CustomEvent(n,{bubbles:true,detail:d})),CO=()=>{try{return decodeURIComponent(location.hash.slice(1)).toUpperCase();}catch(e){return'';}};
D.body.classList.add('VD1');D.body.classList.toggle('mob',matchMedia('(pointer:coarse)').matches);
window.__PL=Promise.resolve();window.__AN1=CO();window.__RUTA='juego';
if(window.__APP||/CheAgana(PC)?\//.test(navigator.userAgent))window.__AP1=window.__PL;
window.__BG1=u=>{const b=D.body;b.classList.toggle('BG1',!!u);b.classList.toggle('BG0',u===0);if(u)b.style.setProperty('--BG1',`url("${new URL(u,D.baseURI)}")`);};
window.__HS3=(k,v)=>history.pushState({...history.state,[k]:v},'');
addEventListener('popstate',()=>EV('contentState',history.state));
addEventListener('hashchange',()=>{if(/^[A-Z0-9]{4,8}$/.test(CO()))location.reload();});
addEventListener('pagehide',()=>EV('contentUnload'));
addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
D.addEventListener('contextmenu',e=>{if(D.body.classList.contains('mob')&&!/^(INPUT|A)$/.test(e.target.tagName))e.preventDefault();});
D.addEventListener('dragstart',e=>e.preventDefault());
if(navigator.serviceWorker&&!/^(localhost|127\.)/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
fetch(B+'index.html').then(r=>r.text()).then(t=>{
  const c=JSON.parse(/<script[^>]*id="app-config"[^>]*>([^]*?)<\/script>/.exec(t)[1]);if(!c.ads)return;
  window.__CFG={ads:c.ads};if(!D.getElementById('ad-slot'))D.body.append(Object.assign(D.createElement('div'),{id:'ad-slot',hidden:true}));
  D.head.append(Object.assign(D.createElement('script'),{src:B+'web/js/plugins/ads.js'}));
}).catch(()=>{});
export const JG_P=()=>{const p=D.createElement('p'),a=(t,u)=>{const x=D.createElement('a');x.textContent=t;x.href=u;x.style.color='inherit';return x;};p.append(a('🎮 Mas juegos','https://cheagana.com/'),' · ',a('Privacidad','https://cheagana.com/#web/paginas/PoliticaPrivacidad.html'));return p;};
export*from'./Mando.js';
export*from'./Carga.js';
export*from'./JuegoNormas.js';
export*from'./Atras.js';

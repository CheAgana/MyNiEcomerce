/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
export const CG1=(j,kb,t)=>{
  const d=j.querySelector('.CG1'),i=d?.firstElementChild;if(!i)return;let n=0;d.setAttribute('role','progressbar');d.setAttribute('aria-label','Cargando');
  new PerformanceObserver((l,o)=>{if(!d.isConnected)return o.disconnect();for(const e of l.getEntries())if(e.startTime>=t&&e.name.startsWith(location.origin))n+=e.decodedBodySize;const p=Math.min(97,n/kb/10);i.style.width=p+'%';d.setAttribute('aria-valuenow',Math.round(p));}).observe({type:'resource',buffered:true});
};

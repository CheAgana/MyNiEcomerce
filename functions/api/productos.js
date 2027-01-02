/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
const OR_1=['https://cheagana.com','https://git.cheagana.com'];
const H={'Content-Type':'application/json','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'};

export async function onRequest(context){
  const{request,env}=context,o=request.headers.get('origin'),HD={...H,'Access-Control-Allow-Origin':OR_1.includes(o)?o:OR_1[0]};
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:HD});
  if(request.method!=='POST')return new Response('',{status:405,headers:{...HD,Allow:'POST, OPTIONS'}});
  const qs=new URL(request.url).search;
  const ip=request.headers.get('cf-connecting-ip')||'';
  const init={method:request.method,headers:{'x-bridge-key':env.BRIDGE_KEY,'Content-Type':'application/json','x-fwip':ip}};
  init.body=await request.text();
  const res=await fetch(`${env.SERVER_URL}/productos${qs}`,init);
  return new Response(res.body,{status:res.status,headers:{...HD,'Content-Type':res.headers.get('Content-Type')||'application/json'}});
}
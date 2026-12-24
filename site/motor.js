/* Movva: contagem de repetições pela câmera. Tudo roda no aparelho. */
export const LIG=[[11,12],[23,24],[11,23],[12,24],[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28]];
const JUN=[11,12,13,14,15,16,23,24,25,26,27,28];
const ang3=(a,b,c)=>{const u=[a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0)],w=[c.x-b.x,c.y-b.y,(c.z||0)-(b.z||0)],p=u[0]*w[0]+u[1]*w[1]+u[2]*w[2];return Math.acos(Math.max(-1,Math.min(1,p/(Math.hypot(...u)*Math.hypot(...w)||1))))*180/Math.PI};
const media=(P,W,tr)=>{let s=0,k=0;for(const [a,b,c] of tr){const v=Math.min(...[a,b,c].map(i=>P[i]?.visibility??0));if(v>.4){s+=ang3(W[a],W[b],W[c])*v;k+=v}}return k?s/k:null};
const cot=[[11,13,15],[12,14,16]],pern=[[23,25,27],[24,26,28]];

const vet=(W,a,b)=>[W[b].x-W[a].x,W[b].y-W[a].y,(W[b].z||0)-(W[a].z||0)],meio=(W,a,b)=>({x:(W[a].x+W[b].x)/2,y:(W[a].y+W[b].y)/2,z:((W[a].z||0)+(W[b].z||0))/2});
const entreV=(u,w)=>{const p=u[0]*w[0]+u[1]*w[1]+u[2]*w[2];return Math.acos(Math.max(-1,Math.min(1,p/(Math.hypot(...u)*Math.hypot(...w)||1))))*180/Math.PI};
/* postura do quadro: direção do tronco e o quanto o braço se afasta dele */
export function postura(P,W){
  const v=i=>P[i]?.visibility??0;if(Math.min(v(11),v(12))<.4||Math.max(v(23),v(24))<.4)return null;
  const t=vet([meio(W,23,24),meio(W,11,12)],0,1),b=t.map(x=>-x);let c=0,n=0;for(const [o,e] of [[11,13],[12,14]])if(v(e)>.5){c+=entreV(vet(W,o,e),b);n++}
  return{t,c:n?c/n:null};
}
/* Cada exercício vira um número que cai até a meta e volta ao repouso.
   ini: começou a repetição | volta: terminou | alvo: meta | meia: tentou e não chegou */
export const EXS={
  agachamento:{nome:'Agachamento',grupo:'Pernas e glúteos',un:'agachamentos',ini:138,volta:150,alvo:112,meia:132,rep:170,pronto:145,minT:480,tronco:66,
    mede:(P,W)=>media(P,W,pern),ve:[[11,12],[23,24],[25,26],[27,28]],pose:'Fique em pé para começar',falta:'Desça mais um pouco',longe:'Afaste-se: preciso ver dos ombros aos pés',
    guia:['Fique de lado ou na diagonal','A câmera enxerga melhor o quanto você desce.']},
  rosca:{nome:'Rosca com halteres',grupo:'Bíceps',un:'roscas',ini:125,volta:138,alvo:70,meia:98,rep:165,pronto:140,minT:450,tronco:30,cotovelo:42,
    mede:(P,W)=>media(P,W,cot),ve:[[11,12],[13,14],[15,16]],pose:'Braços estendidos para começar',falta:'Suba até perto do ombro',longe:'Afaste-se: preciso ver seus braços',
    guia:['Fique de frente ou na diagonal','Os dois braços precisam aparecer inteiros.']},
  desenvolvimento:{nome:'Desenvolvimento',grupo:'Ombros',un:'repetições',ini:78,volta:90,alvo:34,meia:58,rep:110,pronto:80,minT:520,tronco:30,
    mede:(P,W)=>{const a=media(P,W,cot);if(a==null)return null;const alto=[[15,11],[16,12]].some(([p,o])=>P[p]&&P[o]&&P[p].y<P[o].y+.03);return alto?180-a:110},
    ve:[[11,12],[13,14],[15,16]],pose:'Mãos na altura dos ombros',falta:'Estenda mais os braços',longe:'Afaste-se: preciso ver seus braços',
    guia:['Fique de frente para a câmera','Deixe espaço acima da cabeça.']}
};
export class Contador{
  constructor(ex){this.ex=ex;this.base=null;this.z()}
  referencia(p){if(p)this.base=this.base?{t:this.base.t.map((x,i)=>x*.8+p.t[i]*.2),c:p.c==null?this.base.c:this.base.c==null?p.c:this.base.c*.8+p.c*.2}:p}
  z(){this.a=null;this.min=999;this.ativo=false;this.reps=0;this.meias=0;this.t=-1e4;this.t0=0;this.tr=0;this.co=0;this.pt=0;this.pc=0;this.faltas={}}
  /* devolve null, 'rep' ou o motivo de não valer: curta, rapida, tronco, cotovelo */
  passo(v,t,p){
    const e=this.ex;this.a=this.a==null?v:this.a*.45+v*.55;const a=this.a;let ev=null;
    if(p&&this.base){this.tr=this.tr*.6+entreV(p.t,this.base.t)*.4;if(p.c!=null&&this.base.c!=null)this.co=this.co*.6+Math.max(0,p.c-this.base.c)*.4}
    if(a<e.ini){
      if(!this.ativo){this.ativo=true;this.min=a;this.t0=t;this.pt=this.pc=0}
      this.min=Math.min(this.min,a);this.pt=Math.max(this.pt,this.tr);this.pc=Math.max(this.pc,this.co);
    }else if(a>e.volta&&this.ativo){
      this.ativo=false;
      if(this.min>=e.alvo){if(this.min<e.meia)ev='curta'}
      else if(t-this.t0<e.minT||t-this.t<e.minT)ev='rapida';
      else if(e.cotovelo&&this.pc>e.cotovelo)ev='cotovelo';
      else if(this.pt>e.tronco)ev='tronco';
      else ev='rep';
      if(ev)this.t=t;
      if(ev==='rep')this.reps++;else if(ev){this.meias++;this.faltas[ev]=(this.faltas[ev]||0)+1}
    }
    return ev;
  }
  get prof(){const e=this.ex,fim=e.alvo-(e.rep-e.alvo)*.3;return Math.max(0,Math.min(1,(e.rep-(this.a??e.rep))/(e.rep-fim)))}
  get chegou(){return(this.a??999)<this.ex.alvo}
}
export const META=1/1.3; // posição da meta na barra de amplitude
export const enquadrado=(P,ex)=>!!P&&ex.ve.every(p=>p.some(i=>P[i]&&(P[i].visibility??0)>.5&&P[i].x>-.02&&P[i].x<1.02&&P[i].y>-.02&&P[i].y<1.02));

/* leitura do corpo: volume suave, linhas finas e juntas. f leva ponto a pixel, u é a escala */
export function leitura(c,P,f,u,{cor='#d4f269',vol=.13,alfa=1}={}){
  const ok=i=>P[i]&&(P[i].visibility??1)>.35;c.save();c.globalAlpha=alfa;c.lineCap=c.lineJoin='round';
  const seg=(s,w,k)=>{if(!ok(s[0])||!ok(s[1]))return;c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(...f(P[s[0]]));c.lineTo(...f(P[s[1]]));c.stroke()};
  if(vol)for(const s of LIG)seg(s,u*13,`rgba(255,255,255,${vol})`);
  for(const s of LIG)seg(s,u*2.6,'rgba(255,255,255,.95)');
  for(const i of JUN)if(ok(i)){const [x,y]=f(P[i]);c.fillStyle='rgba(16,39,30,.85)';c.beginPath();c.arc(x,y,u*5.6,0,7);c.fill();c.fillStyle=cor;c.beginPath();c.arc(x,y,u*3.7,0,7);c.fill()}
  if(vol&&ok(0)){const h=ok(7)&&ok(8)?{x:(P[7].x+P[8].x)/2,y:(P[7].y+P[8].y)/2}:P[0],[x,y]=f(h);c.fillStyle=`rgba(255,255,255,${vol})`;c.beginPath();c.arc(x,y,u*15,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=u*2.6;c.stroke()}
  c.restore();
}
/* movimento de demonstração, d de 0 (repouso) a 1 (meta) */
export function demo(id,d){
  const r=Math.PI/180,P=[],v=(p,l,a)=>({x:p.x+l*Math.sin(a*r),y:p.y-l*Math.cos(a*r),visibility:1});
  const ag=id==='agachamento'?d:0;
  [[-.045,-.012,[11,13,15,23,25,27]],[.03,.012,[12,14,16,24,26,28]]].forEach(([o,oy,ps])=>{
    const an={x:.45+o,y:.93+oy,visibility:1},jo=v(an,.225,30*ag),qu=v(jo,.235,-88*ag),om=v(qu,.27,3+36*ag);
    let co,pu;
    if(id==='rosca'){co=v(om,.14,172);pu=v(co,.13,165-140*d)}
    else if(id==='desenvolvimento'){co=v(om,.14,120-105*d);pu=v(co,.13,10-5*d)}
    else{co=v(om,.14,165-70*d);pu=v(co,.12,120-105*d)}
    [om,co,pu,qu,jo,an].forEach((p,i)=>P[ps[i]]=p)});
  const m={x:(P[11].x+P[12].x)/2,y:(P[11].y+P[12].y)/2};P[0]=P[7]=P[8]=v(m,.115,3+16*ag);return P;
}
let detP=null;export let det=null;
export function carregar(prog){
  return detP??=(async()=>{
    const pega=async(u,peso,base)=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const tam=peso*1e6,R=r.body.getReader(),ps=[];let n=0;for(;;){const{done,value}=await R.read();if(done)break;ps.push(value);n+=value.length;carregar.p[base]=Math.min(1,n/tam);carregar.f?.()}return new Uint8Array(await new Blob(ps).arrayBuffer())};
    const [mod,wasm,lib]=await Promise.all([pega('pose/modelo.json',7.7,0).then(b=>Uint8Array.from(atob(JSON.parse(new TextDecoder().decode(b)).b64),c=>c.charCodeAt(0))),pega('pose/vision_wasm_internal.wasm',9.57,1),import('./pose/vision_bundle.js')]);
    const wu=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'})),of=window.fetch; // entrega o arquivo já baixado
    window.fetch=(u,o)=>String(u?.url||u)===wu?Promise.resolve(new Response(wasm,{headers:{'Content-Type':'application/wasm'}})):of.call(window,u,o);
    const cria=d=>lib.PoseLandmarker.createFromOptions({wasmLoaderPath:new URL('pose/vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:wu},{baseOptions:{modelAssetBuffer:mod.slice(),delegate:d},runningMode:'VIDEO',numPoses:1});
    try{det=await cria('GPU')}catch{det=await cria('CPU')}
    window.fetch=of;return det;
  })().catch(e=>{detP=null;throw e});
}
carregar.p=[0,0];


/* Treinador por voz. As falas podem vir da IA (nuvem.js); estas são a reserva, sempre disponíveis. */
const PADRAO={
  abertura:'Vamos lá! Capricha em cada repetição.',
  acertos:['Boa!','Isso aí!','Perfeito!','Continua assim!','Que controle!','Muito bom!','Firme!','Você está voando!','Essa foi linda!','Mantém o ritmo!'],
  metade:'Metade do tempo. Segue firme!',final:'Dez segundos! Dá tudo agora!',passou:'Meta batida! Quero mais!',
  agachamento:{curta:['Desça até a marca.','Mais fundo na próxima.','Quadril para trás e desce mais.','Desce como se fosse sentar.'],rapida:['Desça com controle.','Mais devagar, sente a perna.'],tronco:['Peito aberto, tronco mais em pé.','Olha para frente e segura o tronco.']},
  rosca:{curta:['Suba o peso até perto do ombro.','Movimento completo, até em cima.','Sobe mais na próxima.'],rapida:['Mais devagar, controla a descida.','Sem embalo, devagar.'],tronco:['Não jogue o corpo para trás.','Corpo parado, só o braço trabalha.'],cotovelo:['Prenda o cotovelo ao lado do corpo.','Cotovelo parado, só o antebraço sobe.']},
  desenvolvimento:{curta:['Estenda os braços até o fim.','Empurra até em cima.','Mais alto na próxima.'],rapida:['Mais devagar, controla o peso.','Sem pressa na descida.'],tronco:['Não arqueie as costas.','Barriga firme, tronco parado.']}
};
export const CURTO={curta:'Movimento incompleto',rapida:'Rápido demais',tronco:'Corpo balançou',cotovelo:'Cotovelo saiu do lugar'};
export function criarVoz(){
  let ligada=true,voz=null,F=null,ex='agachamento',usados={},seguidas=0,rep=0,ate=0,nivel=0;
  const S=globalThis.speechSynthesis;
  const escolhe=()=>{const v=(S?.getVoices()||[]).filter(x=>/^pt[-_]BR/i.test(x.lang));const nota=x=>(/natural|neural|enhanced|premium|siri/i.test(x.name)?4:0)+(/google|luciana|francisca|thalita|felipe/i.test(x.name)?2:0)+(x.localService?1:0);voz=v.sort((a,b)=>nota(b)-nota(a))[0]||null};
  if(S){escolhe();S.addEventListener?.('voiceschanged',escolhe)}
  const tira=(chave,l)=>{if(!l?.length)return'';const u=usados[chave]??=[];if(u.length>=l.length)u.length=0;const livres=l.filter(x=>!u.includes(x)),x=livres[Math.floor(Math.random()*livres.length)];u.push(x);return x};
  /* nível: 1 contagem, 2 recado, 3 correção. Uma fala só corta outra de nível igual ou menor. */
  function diz(t,n=1,ritmo=1.12){
    if(!t)return;api.ultima=t;if(!ligada||!S)return;const agora=performance.now();
    if(agora<ate&&n<nivel)return;
    try{S.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';if(voz)u.voice=voz;u.rate=ritmo;u.pitch=1.02;nivel=n;ate=agora+Math.max(500,t.length*62/ritmo);u.onend=()=>{if(api.ultima===t){ate=0;nivel=0}};S.speak(u)}catch{}
  }
  const api={ultima:'',
    acorda(){try{S?.resume();const u=new SpeechSynthesisUtterance(' ');u.volume=0;S?.speak(u)}catch{}},
    prepara(e,falas){ex=e;F=falas||null;usados={};seguidas=0;rep=0},
    falas(f){F=f},
    abre(){diz(F?.abertura||PADRAO.abertura,2)},
    acertou(n,passou){seguidas=0;rep++;if(passou)return diz(`${n}! ${F?.passou||PADRAO.passou}`,3);
      /* incentiva na primeira, depois a cada duas ou três, para não cansar */
      diz(rep===1||rep%3===0||n%10===0?`${n}! ${tira('ok',F?.acertos?.length>3?F.acertos:PADRAO.acertos)}`:String(n),1,1.2)},
    errou(m){seguidas++;const l=F?.[m]?.length?F[m]:PADRAO[ex][m]||PADRAO[ex].curta;
      if(seguidas===4)return diz('Não valeu. Para um segundo, respira e recomeça devagar.',3);
      diz(`Não valeu! ${tira(m,l)}`,3,1.15)},
    metade(){diz(F?.metade||PADRAO.metade,2)},final(){diz(F?.final||PADRAO.final,2)},
    diz,cala(){try{S?.cancel()}catch{}ate=0;nivel=0},
    set ligada(v){ligada=v;if(!v)api.cala()},get ligada(){return ligada},get temIA(){return!!F}};
  return api;
}

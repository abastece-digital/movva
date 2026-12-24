/* Treinador por voz: falas gravadas em português do Brasil (voz/mulher.mp3 e voz/homem.mp3, uma faixa só com índice).
   A gravação sai de servidor/voz.py, que lê FALAS daqui. Se ela não carregar, a voz do aparelho assume. */
export const FALAS={
  abertura:['Vamos lá! Capricha em cada repetição.','Bora! Um minuto, sem parar.','Preparado? Esse minuto é seu.'],
  acertos:['Boa!','Isso aí!','Perfeito!','Continua assim!','Que controle!','Muito bom!','Firme!','Você está voando!','Essa foi linda!','Mantém o ritmo!','Excelente!','Bora, bora!'],
  metade:['Metade do tempo. Segue firme!','Já foi metade! Não para agora.'],final:['Dez segundos! Dá tudo agora!','Últimos dez segundos! Vai!'],passou:['Meta batida! Quero mais!','Passou! Agora aumenta essa marca!'],
  nao:['Não valeu!','Essa não valeu!'],pausa:['Não valeu. Para um segundo, respira e recomeça devagar.'],
  tres:['Três','Dois','Um','Valendo!'],volta:['Volte para a imagem.'],
  fim:['Tempo! Treino concluído.'],validas:['repetições válidas.'],valida:['repetição válida.'],limpo:['Movimento limpo do começo ao fim. Na próxima, busque mais uma!'],proxima:['Na próxima, foco nisso:'],nada:['Não consegui contar desta vez. Confira se o corpo aparece inteiro e tente de novo.'],
  agachamento:{curta:['Desça até a marca.','Mais fundo na próxima.','Quadril para trás e desce mais.','Desce como se fosse sentar.'],rapida:['Desça com controle.','Mais devagar, sente a perna.'],tronco:['Peito aberto, tronco mais em pé.','Olha para frente e segura o tronco.']},
  rosca:{curta:['Suba o peso até perto do ombro.','Movimento completo, até em cima.','Sobe mais na próxima.'],rapida:['Mais devagar, controla a descida.','Sem embalo, devagar.'],tronco:['Não jogue o corpo para trás.','Corpo parado, só o braço trabalha.'],cotovelo:['Prenda o cotovelo ao lado do corpo.','Cotovelo parado, só o antebraço sobe.']},
  desenvolvimento:{curta:['Estenda os braços até o fim.','Empurra até em cima.','Mais alto na próxima.'],rapida:['Mais devagar, controla o peso.','Sem pressa na descida.'],tronco:['Não arqueie as costas.','Barriga firme, tronco parado.']}
};
export const NUMEROS=80;
export const CURTO={curta:'Movimento incompleto',rapida:'Rápido demais',tronco:'Corpo balançou',cotovelo:'Cotovelo saiu do lugar'};
export function criarVoz(){
  const S=globalThis.speechSynthesis,faixas={};
  let ligada=true,ac=null,quem='mulher',ex='agachamento',usados={},seguidas=0,rep=0,ate=0,nivel=0,tocando=[];
  const audio=()=>{try{ac??=new(window.AudioContext||webkitAudioContext)();if(ac.state!=='running')ac.resume();if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}return ac};
  const carrega=q=>faixas[q]??={p:(async()=>{
    const [i,b]=await Promise.all([fetch(`voz/${q}.json`),fetch(`voz/${q}.mp3`)]);if(!i.ok||!b.ok)throw Error('voz');
    const f=faixas[q];f.i=await i.json();f.b=await new Promise(async(ok,no)=>audio().decodeAudioData(await b.arrayBuffer(),ok,no));
  })().catch(e=>{console.warn('voz',e);faixas[q].erro=true})};
  const tira=(chave,l)=>{const u=usados[chave]??=[];if(u.length>=l.length)u.length=0;const livres=l.filter(x=>!u.includes(x)),x=livres[Math.floor(Math.random()*livres.length)];u.push(x);return x};
  function para(){for(const n of tocando)try{n.stop()}catch{}tocando=[];try{S?.cancel()}catch{}}
  /* partes tocadas em sequência. nível: 1 contagem, 2 recado, 3 correção. Uma fala só corta outra de nível igual ou menor. */
  function diz(partes,n=1){
    const l=[].concat(partes).map(String);api.ultima=l.at(-1);if(!ligada)return;
    const agora=performance.now();if(agora<ate&&n<nivel)return;
    const f=faixas[quem];
    if(f?.b&&l.every(x=>f.i[x])){
      para();const c=audio();let t=c.currentTime+.02;
      for(const x of l){const [i,d]=f.i[x],s=c.createBufferSource();s.buffer=f.b;s.connect(c.destination);s.start(t,i,d);tocando.push(s);t+=d+.03}
      nivel=n;ate=agora+(t-c.currentTime)*1000;
    }else if(f?.erro&&S){para();const u=new SpeechSynthesisUtterance(l.join(' '));u.lang='pt-BR';u.rate=1.12;S.speak(u);nivel=n;ate=agora+Math.max(500,l.join(' ').length*58)}
  }
  const api={ultima:'',
    acorda(){audio()},
    prepara(e,q){ex=e;quem=q==='homem'?'homem':'mulher';usados={};seguidas=0;rep=0;carrega(quem)},
    abre(){diz(tira('ab',FALAS.abertura),2)},
    conta(n){diz(FALAS.tres[3-n],2)},
    acertou(n,passou){seguidas=0;rep++;const num=n<=NUMEROS?[n]:[];if(passou)return diz([...num,tira('pa',FALAS.passou)],3);
      /* incentiva na primeira e depois a cada três, para não cansar */
      diz(rep===1||rep%3===0||n%10===0?[...num,tira('ok',FALAS.acertos)]:num,1)},
    errou(m){seguidas++;if(seguidas===4)return diz(FALAS.pausa,3);diz([tira('na',FALAS.nao),tira(m,FALAS[ex][m]||FALAS[ex].curta)],3)},
    metade(){diz(tira('me',FALAS.metade),2)},final(){diz(tira('fi',FALAS.final),2)},volta(){diz(FALAS.volta,2)},
    resultado(n,falta){diz(!n&&!falta?FALAS.nada:[FALAS.fim[0],...(n&&n<=NUMEROS?[n,n===1?FALAS.valida[0]:FALAS.validas[0]]:[]),...(falta?[FALAS.proxima[0],(FALAS[ex][falta]||FALAS[ex].curta)[0]]:FALAS.limpo)],2)},
    cala(){para();ate=0;nivel=0},
    set ligada(v){ligada=v;if(!v)api.cala()},get ligada(){return ligada}};
  return api;
}

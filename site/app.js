import {EXS,Contador,META,enquadrado,leitura,demo,det,carregar,postura} from './motor.js';
import {criarVoz,CURTO} from './voz.js';
import {LIGADA,nuvem} from './nuvem.js';
const voz=criarVoz();
document.querySelectorAll('.so-local').forEach(e=>e.hidden=LIGADA);document.querySelectorAll('.so-nuvem').forEach(e=>e.hidden=!LIGADA);
let TR=null,trP=null,trQ='';
/* personagem escolhido: só um fica na memória */
const treinadora=()=>{const q=D.quem||'mulher';if(trP&&trQ===q)return trP;TR?.fim();TR=null;trQ=q;return trP=import('./treinadora.js').then(async m=>{const n=await m.criarTreinadora(q);if(trQ!==q){n.fim();return}TR={...n,poseDemo:m.poseDemo,poseCamera:m.poseCamera}}).catch(e=>{console.warn('personagem',e);if(trQ===q)trP=null})};
const $=i=>document.getElementById(i),DUR=60,VOLTA=276.5,TELAS=['porta','login','convite','app','prep','treino','fim','entra'];
const ic=n=>`<svg class="i"><use href="#${n}"/></svg>`,esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const inicial=n=>(n||'?').trim()[0].toUpperCase();

/* dados guardados só neste aparelho */
const CH='movva-app-2',novo=()=>({nome:null,exemplo:false,sess:[],conv:[{},{},{}],de:{nome:'Alex',n:20,uso:null}});
let D=novo();try{D={...D,...JSON.parse(localStorage.getItem(CH)||'{}')}}catch{}
const guarda=()=>{try{localStorage.setItem(CH,JSON.stringify(D))}catch{}};
const R={ex:'agachamento',reps:0,meias:0,demo:false,pose:null,foto:null,convite:false};

let atual='';
const membro=()=>!!D.nome&&!R.convite,raiz=()=>atual==='porta'||atual==='convite'||(atual==='app'&&!$('a-inicio').hidden);
/* a barra fica em toda tela do membro, menos durante o treino com a câmera */
function barra(a){const v=atual==='app'||(membro()&&(atual==='prep'||atual==='fim'));const n=document.querySelector('nav');n.hidden=!v;document.body.classList.toggle('nb',v);n.querySelectorAll('button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.aba===a))}
/* um passo atrás: vale para os botões Voltar e para o voltar do celular */
function volta(){
  if(atual==='treino')return terminar();
  voz.cala();
  if(atual==='entra')return ir(R.ses?'fim':'convite');
  if(atual==='login')return ir(D.de.codigo?'convite':'porta');
  if(membro())return aba('inicio');
  ir(D.de.codigo||!LIGADA?'convite':'porta');
}
const marcaVolta=()=>{if(LIGADA&&!raiz()&&!history.state?.dentro)try{history.pushState({dentro:1},'')}catch{}};
addEventListener('popstate',()=>{if(LIGADA&&!raiz()){volta();marcaVolta()}});
function ir(t){atual=t;for(const x of TELAS)$(x).hidden=x!==t;barra('treinos');scrollTo(0,0);if(t!=='app')marcaVolta();if(t==='convite'){$('direto').hidden=!(LIGADA&&D.de.nome==='Movva');$('cDe').textContent=D.de.nome;$('cA').textContent=inicial(D.de.nome);$('cN').textContent=D.de.n||60;$('cU').innerHTML=D.de.n?'agachamentos<br>em 60 segundos':'segundos. Quantos<br>agachamentos você faz?'}}

/* ---------- convite: foto com a leitura do corpo ---------- */
const foto=src=>{const i=new Image();i.src=src;return i},fStudio=foto('img/foto-studio.jpg'),parede=foto('img/parede.jpg'),logo=foto('img/logo-neg.png');
const PF=[];[[0,.7603,.2272],[7,.798,.2201],[8,.7538,.2255],[11,.8496,.3591],[12,.7448,.3609],[13,.8129,.5167],[14,.6845,.497],[15,.7466,.3552],[16,.7082,.3383],[23,.8801,.6178],[24,.8177,.63],[25,.8651,.6062],[26,.7078,.5933],[27,.8987,.8547],[28,.7581,.8193]].forEach(([i,x,y])=>PF[i]={x,y,visibility:1});
const cobre=(iw,ih,w,h,px,py,z=1)=>{const s=Math.max(w/iw,h/ih)*z;return{x:(w-iw*s)*px,y:(h-ih*s)*py,w:iw*s,h:ih*s}};
const ajusta=c=>{const r=Math.min(devicePixelRatio||1,2),w=Math.round(c.clientWidth*r),h=Math.round(c.clientHeight*r);if(c.width!==w||c.height!==h){c.width=w;c.height=h}return[w,h,r]};
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
(function capa(t=0){
  requestAnimationFrame(capa);if(atual!=='convite'||!fStudio.naturalWidth)return;
  const c=$('cv'),[w,h,r]=ajusta(c),x=c.getContext('2d'),largo=c.clientWidth>=760,q=cobre(fStudio.naturalWidth,fStudio.naturalHeight,w,h,largo?1:.985,largo?.4:.5);
  x.drawImage(fStudio,q.x,q.y,q.w,q.h);
  let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0d1f18b0');g.addColorStop(.3,'#0d1f1800');g.addColorStop(.72,'#0d1f1800');g.addColorStop(1,'#0d1f18');x.fillStyle=g;x.fillRect(0,0,w,h);
  const f=p=>[q.x+p.x*q.w,q.y+p.y*q.h],u=q.h/560;leitura(x,PF,f,u,{vol:0,alfa:calmo?1:.8+.2*Math.sin(t/500)});
  /* medida do joelho */
  const [jx,jy]=f(PF[26]),[qx,qy]=f(PF[24]),[ax,ay]=f(PF[28]),a1=Math.atan2(qy-jy,qx-jx),a2=Math.atan2(ay-jy,ax-jx);
  x.strokeStyle='#d4f269';x.lineWidth=3*r;x.beginPath();x.arc(jx,jy,30*u,a1,a2);x.stroke();
  x.font=`700 ${15*r}px Inter,system-ui,sans-serif`;const tx='Meta atingida',tw=x.measureText(tx).width+26*r,bx=Math.max(16*r,jx-tw-14*r),by=jy-17*r;
  x.fillStyle='#d4f269';x.beginPath();x.roundRect(bx,by,tw,34*r,17*r);x.fill();x.fillStyle='#10271e';x.textBaseline='middle';x.fillText(tx,bx+13*r,by+17.5*r);x.textBaseline='alphabetic';
})();
$('aceitar').onclick=()=>{R.convite=true;abre('agachamento')};
$('membro').onclick=()=>{
  if(LIGADA)return ir('login');
  if(!D.nome){const h=new Date(),d=n=>{const x=new Date(h);x.setDate(h.getDate()-n);return x.getTime()};
    D={...novo(),quem:D.quem,nome:'Alex',exemplo:true,sess:[{ex:'agachamento',n:22,t:d(1)},{ex:'rosca',n:18,t:d(1)},{ex:'agachamento',n:24,t:d(3)}]};guarda()}
  D.de=novo().de;guarda();aba('inicio')};

/* ---------- app ---------- */
const ABAS=[['inicio','house','Início'],['treinos','dumbbell','Treinos'],['placar','trophy','Placar'],['convites','ticket','Convites']];
document.querySelector('nav').innerHTML=ABAS.map(([a,i,n])=>`<button data-aba="${a}">${ic(i)}${n}</button>`).join('');
const melhor=ex=>D.marcas?D.marcas[ex]||0:Math.max(0,...D.sess.filter(s=>s.ex===ex).map(s=>s.n));
const ICO={agachamento:'',rosca:'biceps-flexed',desenvolvimento:'arrow-up-from-line'};
function aba(a){
  R.convite=false;voz.cala();ir('app');for(const s of document.querySelectorAll('.aba'))s.hidden=s.id!=='a-'+a;
  barra(a);marcaVolta();
  document.querySelectorAll('[data-nome]').forEach(e=>e.textContent=D.nome);$('hA').textContent=$('pA').textContent=inicial(D.nome);
  const m=melhor('agachamento'),hoje=new Date(),seg=new Date(hoje.getFullYear(),hoje.getMonth(),hoje.getDate()-(hoje.getDay()+6)%7),sem=D.sess.filter(s=>s.t>=seg.getTime()),dias=new Set(sem.map(s=>new Date(s.t).toDateString()));
  const treinou=dias.has(hoje.toDateString());
  $('iS').textContent=treinou?'Treino de hoje feito. Quer mais um?':'Um minuto já conta. Bora?';
  $('iC').innerHTML=m?`${ic('trophy')}Sua marca: ${m}`:'Agachamento';
  $('wT').textContent=`${dias.size}/3`;$('wR').style.strokeDashoffset=VOLTA*(1-Math.min(1,dias.size/3));$('wR').style.opacity=dias.size?1:0;
  $('wN').textContent=sem.reduce((a,s)=>a+s.n,0);$('wM').textContent=Math.max(0,...sem.map(s=>s.n));
  $('wD').innerHTML=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map((n,i)=>{const d=new Date(seg);d.setDate(seg.getDate()+i);const k=d.toDateString();return`<div class="${dias.has(k)?'f':k===hoje.toDateString()?'h':''}">${n}<b>${d.getDate()}</b></div>`}).join('');
  const am=D.placar?D.placar.filter(p=>!p.eu).map(p=>({...p})):[['Marina',31],['Rafa',23],['Bia',19],['Caio',15]].filter(([n])=>n!==D.nome&&!(D.rede||[]).some(a=>a.n===n)).map(([n,q])=>({n,q}));if(!D.placar){am.push(...(D.rede||[]));D.conv.forEach(c=>c.quem&&am.push({n:c.quem,q:c.fez}))}
  const pl=[...am,{n:D.nome,q:m,eu:1}].sort((a,b)=>b.q-a.q),lin=(p)=>`<div class="ln${p.eu?' eu':''}"><span class="ps">${pl.indexOf(p)+1}</span><span class="av">${esc(inicial(p.n))}</span><h3 class="x">${p.eu?'Você':esc(p.n)}</h3><b class="q">${p.q}</b></div>`;
  $('pP').innerHTML=pl.map(lin).join('');const me=pl.findIndex(p=>p.eu),a0=Math.max(0,Math.min(me-1,pl.length-3));$('iP').innerHTML=pl.slice(a0,a0+3).map(lin).join('')+(pl.length<2?'<p class="mu p" style="padding:8px 0 4px">Seus amigos aparecem aqui quando aceitarem seu convite.</p>':'');
  document.querySelectorAll('.lex').forEach(l=>l.innerHTML=Object.entries(EXS).map(([k,e])=>`<button class="ex" data-ex="${k}"><span class="ic"${ICO[k]?'':' style="background-image:url(img/foto-verde.jpg);background-size:210%;background-position:88% 35%"'}>${ICO[k]?ic(ICO[k]):''}</span><span class="x"><h3>${e.nome}</h3><span class="mu p">${e.grupo}</span></span><em>${melhor(k)||''}</em>${ic('chevron-right')}</button>`).join(''));
  const livres=D.conv.filter(c=>!c.quem).length;
  $('cS').textContent=livres?`${livres===1?'Resta 1':`Restam ${livres}`}. Quem você quer desafiar?`:'Todos usados. Bom time.';
  $('conv').innerHTML=D.conv.map((c,i)=>c.quem?`<div class="tk u"><div class="t"><div class="ln"><span class="av" style="background:#fff">${esc(inicial(c.quem))}</span><div><h3>${esc(c.quem)} aceitou e fez ${c.fez}</h3><p class="mu p">${c.fez>m?'Passou você. Vai deixar?':'Você continua na frente.'}</p></div></div></div></div>`
    :`<div class="tk"><div class="t"><img src="img/logo-neg.png" alt="" width="640" height="113"><h3>${m?`Passe de ${m} agachamentos em 60 segundos`:'Faça seu desafio para liberar'}</h3><button class="b l" ${m?`data-${LIGADA?'envia':'conv'}="${i}"`:'data-ex="agachamento"'}>${m?LIGADA?c.enviado?'Enviar de novo':'Enviar convite':'Passar para um amigo':'Fazer agora'}</button>${LIGADA&&m?`<button class="lk" style="color:#b9d8cc;min-height:32px" data-copia="${i}">${c.enviado?'Enviado. Copiar link':'Copiar link'}</button>`:''}</div><div class="f"></div></div>`).join('');
  $('volta').hidden=!D.antes;if(D.antes)$('volta').textContent=`Ver o aviso que ${D.antes.nome} recebeu`;
  $('pS').textContent=`${D.sess.length} ${D.sess.length===1?'desafio feito':'desafios feitos'}`;$('nE').textContent=LIGADA?'':D.exemplo?'Conta de exemplo. Os treinos e amigos mostrados são ilustrativos.':'Os amigos do placar são de exemplo.';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-aba],[data-ex],[data-conv],[data-envia],[data-copia]');if(!b)return;
  if(b.dataset.envia||b.dataset.copia)return envia(+(b.dataset.envia??b.dataset.copia),!b.dataset.envia,b);
  if(b.dataset.aba)aba(b.dataset.aba);
  else if(b.dataset.ex){R.convite=false;abre(b.dataset.ex)}
  else{D.de={nome:D.nome,n:melhor('agachamento'),uso:+b.dataset.conv};guarda();ir('convite')}});
$('reset').onclick=()=>{D=novo();guarda();ir('convite')};

/* ---------- convite de verdade: link pessoal ---------- */
async function envia(i,copia,b){
  const c=D.conv[i],m=melhor('agachamento'),link=`${location.origin}${location.pathname}?c=${c.codigo}`,t=`${D.nome} te desafiou no Movva: passe de ${m} agachamentos em 60 segundos. A câmera do celular conta para você. Este convite é só seu:`;
  try{
    if(copia){await navigator.clipboard.writeText(`${t} ${link}`);b.textContent='Link copiado'}
    else if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({text:t,url:link});
    else window.open('https://wa.me/?text='+encodeURIComponent(`${t} ${link}`),'_blank','noopener');
    c.enviado=true;guarda();nuvem.enviado(c.id).catch(()=>{});if(!copia)aba('convites');
  }catch(e){if(e?.name!=='AbortError')b.textContent='Não deu. Tente de novo'}
}
/* ---------- conta ---------- */
const ERROS={nome:'Escreva seu primeiro nome.',email:'Confira o e-mail.',senha:'Use uma senha com pelo menos 8 caracteres, menos comum.',aceite:'Marque que você tem 18 anos ou mais e aceita os termos.',email_existe:'Este e-mail já tem conta. Use “Já sou membro”.',convite_usado:'Este convite já foi usado. Peça outro para quem te chamou.',convite_invalido:'Este convite não existe. Confira o código.',muitas_tentativas:'Muitas tentativas. Espere uma hora e tente de novo.',invalid_credentials:'E-mail ou senha não conferem.',rede:'Sem conexão. Confira a internet e tente de novo.'};
const erroDe=e=>ERROS[e?.erro]||'Algo falhou aqui. Tente de novo em instantes.';
async function traz(){const n=await nuvem.tudo();D={...novo(),...n,exemplo:false};guarda();marca()}
async function comBotao(b,txt,fn,msg){const o=b.textContent;b.disabled=true;b.textContent=txt;msg.hidden=true;try{await fn()}catch(e){console.warn(e);msg.textContent=erroDe(e);msg.hidden=false}finally{b.disabled=false;b.textContent=o}}
$('fL').onsubmit=e=>{e.preventDefault();comBotao($('bL'),'Entrando',async()=>{await nuvem.entrar($('lE').value,$('lS').value);$('lS').value='';await traz();aba('inicio')},$('mL'))};
$('fP').onsubmit=e=>{e.preventDefault();comBotao($('bP'),'Conferindo',()=>usaConvite($('pC').value.trim().split('c=').pop()),$('mP'))};
$('pE').onclick=()=>ir('login');$('lV').onclick=volta;
$('sair').onclick=async()=>{await nuvem.sair().catch(()=>{});D=novo();guarda();ir('porta')};
$('apaga').onclick=()=>{const b=$('apaga');if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toque de novo para apagar tudo';setTimeout(()=>{delete b.dataset.ok;b.textContent='Excluir minha conta'},5000);return}comBotao(b,'Excluindo',async()=>{await nuvem.excluir();D=novo();guarda();ir('porta')},$('mA'))};
async function usaConvite(c){const v=await nuvem.verConvite(c);if(v.estado!=='livre')throw{erro:v.estado==='usado'?'convite_usado':'convite_invalido'};D={...novo(),quem:D.quem,de:{nome:v.nome,n:v.marca||0,codigo:c.toUpperCase(),uso:null}};guarda();ir('convite')}

/* ---------- preparar ---------- */
function abre(k){R.ex=k;const e=EXS[k];marca();falasIA(k);$('eN').textContent=e.nome;$('eG').textContent=R.convite?(D.de.n?`Faça mais de ${D.de.n} em 60 segundos e passe ${D.de.nome}.`:'Quantos você faz em 60 segundos?'):`${e.grupo}. Quantos você faz em 60 segundos?`;[$('eA').textContent,$('eB').textContent]=e.guia;$('aviso').hidden=true;ir('prep');treinadora()}
document.querySelectorAll('.quem').forEach((f,k)=>{f.innerHTML=[['mulher','Mulher'],['homem','Homem']].map(([v,n])=>`<label for="q${k}${v}"><input type="radio" name="quem${k}" id="q${k}${v}" value="${v}"><img src="img/rosto-${v}.webp" alt="" width="44" height="44">${n}</label>`).join('');f.onchange=e=>{D.quem=e.target.value;guarda();if(LIGADA&&D.marcas)nuvem.personagem(D.quem).catch(()=>{});marca();treinadora()}});
const marca=()=>document.querySelectorAll('.quem input').forEach(i=>i.checked=i.value===(D.quem||'mulher'));marca();
$('pV').onclick=$('fV').onclick=$('nV').onclick=volta;

/* ---------- som ---------- */
let som=true,ac=null;
const bip=(f,d=.09)=>{if(!som||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)};
const falasP={};
/* a IA escreve as falas deste desafio enquanto a pessoa se prepara; se demorar, a reserva assume */
function falasIA(k){voz.prepara(k,null);if(!LIGADA)return;const ch=k+(R.convite?D.de.codigo:'')+alvo();(falasP[ch]??=nuvem.ia({modo:'frases',exercicio:k,convite:D.de.codigo,nome:D.nome||'',rival:R.convite?D.de.nome:'',alvo:alvo(),marca:R.convite?0:melhor(k)}).catch(e=>{console.warn('ia',e.erro);delete falasP[ch];return null})).then(f=>{if(f&&R.ex===k)voz.falas(f)})}
$('som').onclick=()=>{som=!som;voz.ligada=som;$('som').innerHTML=ic(som?'volume-2':'volume-x');$('som').setAttribute('aria-pressed',som)};

/* ---------- arte para compartilhar ---------- */
function texto(c,W,H,n,sub,fim){
  const u=W/1080;let g=c.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,'#0d1f1800');g.addColorStop(.45,'#0d1f18a8');g.addColorStop(.66,'#0d1f18');g.addColorStop(1,'#0d1f18');c.fillStyle=g;c.fillRect(0,H*.45,W,H*.55);
  g=c.createLinearGradient(0,0,0,H*.2);g.addColorStop(0,'#0d1f18b0');g.addColorStop(1,'#0d1f1800');c.fillStyle=g;c.fillRect(0,0,W,H*.2);
  if(logo.naturalWidth)c.drawImage(logo,72*u,84*u,360*u,360*u*logo.naturalHeight/logo.naturalWidth);
  c.fillStyle='#fff';c.textAlign='left';c.textBaseline='alphabetic';c.letterSpacing=-28*u+'px';c.font=`800 ${430*u}px Inter,system-ui,sans-serif`;c.fillText(n,56*u,1600*u);const l=c.measureText(n).width;
  c.letterSpacing=-1.5*u+'px';c.font=`700 ${50*u}px Inter,system-ui,sans-serif`;c.fillText(EXS[R.ex].un,l+92*u,1536*u);c.fillStyle='#b9d8cc';c.fillText(sub,l+92*u,1598*u);
  if(fim){c.font=`750 ${52*u}px Inter,system-ui,sans-serif`;const w=c.measureText(fim).width+88*u;c.fillStyle='#d4f269';c.beginPath();c.roundRect(72*u,1680*u,w,112*u,56*u);c.fill();c.fillStyle='#10271e';c.fillText(fim,116*u,1754*u)}
  if(R.demo){c.font=`500 ${34*u}px Inter,system-ui,sans-serif`;c.fillStyle='#b9d8cc';c.textAlign='right';c.fillText('Demonstração',W-72*u,140*u);c.textAlign='left'}
  c.letterSpacing='0px';
}
function estudio(c,W,H){const g=c.createRadialGradient(W*.55,H*.36,0,W*.55,H*.36,H*.62);g.addColorStop(0,'#0f8f6d');g.addColorStop(.55,'#0b4a38');g.addColorStop(1,'#0d1f18');c.fillStyle=g;c.fillRect(0,0,W,H)}
function cenario(c,W,H,h){if(!parede.naturalWidth){estudio(c,W,H);return}const q=cobre(parede.naturalWidth,parede.naturalHeight,W,h,.8,1);c.fillStyle='#9db596';c.fillRect(0,0,W,H);c.drawImage(parede,q.x,q.y,q.w,q.h)}
const VISTA={agachamento:{giro:42},rosca:{giro:30,halter:true},desenvolvimento:{giro:24,halter:true,dist:6.1,sobe:.27}};
function chao(c,x,y,r){c.save();c.translate(x,y);c.scale(1,.16);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#04110caa');g.addColorStop(1,'#04110c00');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore()}
function movimento(c,P,k,cx,base,alt){ // só o movimento, centralizado
  if(!P)return;const v=[0,11,12,13,14,15,16,23,24,25,26,27,28].map(i=>P[i]).filter(p=>p&&(p.visibility??1)>.35);if(!v.length)return;
  const xs=v.map(p=>p.x*k),x0=(Math.min(...xs)+Math.max(...xs))/2,y1=Math.max(...v.map(p=>p.y)),s=alt/Math.max(.4,S?.alt||R.alt||.85);chao(c,cx,base+alt*.02,alt*.34);leitura(c,P,p=>[cx+(p.x*k-x0)*s,base+(p.y-y1)*s],alt/420,{vol:.16})}
function pintaCartao(){
  const c=$('cart').getContext('2d'),W=1080,H=1920;c.clearRect(0,0,W,H);
  if(R.foto){const q=cobre(R.foto.width,R.foto.height,W,H*.8,.5,.5);c.fillStyle='#0d1f18';c.fillRect(0,0,W,H);c.drawImage(R.foto,q.x,q.y,q.w,q.h);if(R.pose)leitura(c,R.pose,p=>[q.x+(1-p.x)*q.w,q.y+p.y*q.h],3,{vol:0})}
  else if(R.ex==='agachamento'){const q=cobre(fStudio.naturalWidth,fStudio.naturalHeight,W,H*.78,.985,.5);c.fillStyle='#0d1f18';c.fillRect(0,0,W,H);c.drawImage(fStudio,q.x,q.y,q.w,q.h);leitura(c,PF,p=>[q.x+p.x*q.w,q.y+p.y*q.h],q.h/560,{vol:0})}
  else if(TR){cenario(c,W,H,H*.8);TR.aplica(TR.poseDemo(R.ex,.96));c.drawImage(TR.desenha(W,Math.round(H*.78),VISTA[R.ex]),0,0)}
  else{estudio(c,W,H);movimento(c,R.pose||demo(R.ex,1),R.k||1,W/2,H*.62,H*.42)}
  texto(c,W,H,R.reps,`em ${R.seg} segundos`,'Me supera?');
}

/* ---------- treino ---------- */
let S=null;const recC=document.createElement('canvas');recC.width=540;recC.height=960;
const dica=(x,ms,ok)=>{$('dica').textContent=x||'';$('dica').hidden=!x;$('dica').classList.toggle('ok',!!ok);if(S)S.dicaAte=ms?performance.now()+ms:0};
const alvo=()=>R.convite?D.de.n?D.de.n+1:0:melhor(R.ex)?melhor(R.ex)+1:0;
function painel(n){const a=alvo();$('pgT').textContent=!a?`Sua primeira marca em ${EXS[R.ex].nome.toLowerCase()}`:n>=a?(R.convite?`Você passou ${D.de.nome}`:'Nova marca pessoal'):`${a-n===1?'Falta 1':`Faltam ${a-n}`} para ${R.convite?`passar ${D.de.nome}`:'bater sua marca'}`;document.querySelector('#pg i').style.setProperty('--q',(a?Math.min(100,n/a*100):0)+'%')}
async function iniciar(dm){
  try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}voz.acorda();
  $('aviso').hidden=true;R.demo=dm;let st=null;const lb=$('ligar').querySelector('span');
  if(!dm){$('ligar').disabled=true;lb.textContent='Pedindo acesso';
    try{if(!navigator.mediaDevices?.getUserMedia)throw{name:'Sem'};st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});$('cam').srcObject=st;await $('cam').play()}
    catch(e){st?.getTracks().forEach(t=>t.stop());$('aviso').textContent=e.name==='NotFoundError'?'Não encontrei câmera neste aparelho. Abra no celular ou veja a demonstração.':'A câmera não foi liberada aqui. Abra no navegador do celular (Chrome ou Safari), permita a câmera e tente de novo.';$('aviso').hidden=false;$('aviso').scrollIntoView({block:'center'});return}
    finally{$('ligar').disabled=false;lb.textContent='Ligar a câmera'}}
  R.reps=R.meias=0;R.pose=R.foto=null;R.alt=0;R.video=null;const ex=EXS[R.ex];
  S={demo:dm,st,ex,cont:new Contador(ex),fase:'carrega',t0:0,vt:-1,P:null,menor:999,cheio:$('mCam').checked&&!dm,k:1,alt:0,tempos:[]};
  $('cont').textContent='0';$('rel').textContent=DUR;$('tR').style.strokeDashoffset=0;$('tN').textContent=dm?'Demonstração':ex.nome;document.querySelector('#am u').style.top=META*100+'%';painel(0);voz.prepara(R.ex,null);falasIA(R.ex);$('ruins').textContent='';dica('Preparando');ir('treino');
  try{S.lock=await navigator.wakeLock?.request('screen')}catch{}
  const s=S;if(!s)return;
  if(dm){dica('Preparando o personagem');await treinadora();if(S!==s)return}
  TR?.zera();
  if(!dm&&!det){carregar.f=()=>{const p=(carregar.p[0]*7.7+carregar.p[1]*9.57)/17.27;if(S===s&&s.fase==='carrega')dica(p<.995?`Baixando o contador: ${Math.round(p*100)}%`:'Quase pronto')};
    try{await carregar()}catch(e){console.warn(e);if(S===s){encerrar();ir('prep');$('aviso').textContent='O contador não carregou. Confira a internet e tente de novo.';$('aviso').hidden=false}return}if(S!==s)return}
  s.fase='busca';s.desde=0;requestAnimationFrame(laco);
}
$('ligar').onclick=()=>iniciar(false);$('demo').onclick=()=>iniciar(true);
function gravar(s){
  try{const tp=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));if(!tp||!recC.captureStream)return;
    const g=new MediaRecorder(recC.captureStream(24),{mimeType:tp,videoBitsPerSecond:2.2e6}),ps=[];g.ondataavailable=e=>e.data.size&&ps.push(e.data);
    s.gravou=new Promise(r=>g.onstop=()=>r(ps.length?new Blob(ps,{type:tp.split(';')[0]}):null));g.start(1000);s.g=g}catch(e){console.warn(e)}
}
const onda=t=>(1-Math.cos(t/1000*2.55))/2;
function laco(t){
  const s=S;if(!s)return;requestAnimationFrame(laco);
  const v=$('cam'),c=$('palco'),[w,h,r]=ajusta(c),x=c.getContext('2d');let W3=null,nv=false;
  if(s.demo){s.ini??=t;s.d=s.fase==='vale'?onda(t-s.ini):0;s.P=W3=demo(R.ex,s.d);nv=true}
  else if(v.readyState>=2&&v.currentTime!==s.vt){s.vt=v.currentTime;s.k=v.videoWidth/v.videoHeight;try{const q=det.detectForVideo(v,t);s.P=q.landmarks[0]||null;W3=q.worldLandmarks[0]||null;nv=true}catch(e){console.warn(e)}}
  const ph=$('pn').offsetHeight*r+24*r;
  if(s.demo&&TR){const hh=Math.round(h-ph+30*r);x.fillStyle='#0d1f18';x.fillRect(0,0,w,h);cenario(x,w,hh,hh);TR.aplica(TR.poseDemo(R.ex,s.d,t));const e=Math.min(1,1400/Math.max(w,hh));x.drawImage(TR.desenha(Math.round(w*e),Math.round(hh*e),VISTA[R.ex]),0,0,w,hh)}
  else if(s.demo){estudio(x,w,h);const al=Math.min((h-ph)*.66,w*1.15);s.alt=.88;movimento(x,s.P,1,w*.5,h-ph-al*.08,al)}
  else if(v.videoWidth){const hh=h-ph+34*r,q=cobre(v.videoWidth,v.videoHeight,w,hh,.5,.5);x.fillStyle='#0d1f18';x.fillRect(0,0,w,h);x.save();x.beginPath();x.rect(0,0,w,hh);x.clip();x.translate(w,0);x.scale(-1,1);x.drawImage(v,q.x,q.y,q.w,q.h);x.restore();if(s.P)leitura(x,s.P,p=>[w-(q.x+p.x*q.w),q.y+p.y*q.h],Math.max(1.3*r,h/760),{vol:0})}
  const po=nv&&W3?postura(s.P,W3):null,md=nv&&W3?s.ex.mede(s.P,W3):null,ok=s.demo||enquadrado(s.P,s.ex);
  if(s.fase==='busca'){
    if(ok&&(s.demo||(md??0)>s.ex.pronto)){s.desde||=t;s.cont.referencia(po);if(!s.oi){s.oi=1;voz.abre()}dica('Perfeito, fique assim',0,1);if(t-s.desde>1000){s.fase='tres';s.t0=t;s.n=4;dica('')}}
    else if(nv){if(!ok)s.desde=0;dica(!s.P?'Entre na imagem':!ok?s.ex.longe:s.ex.pose)}
  }else if(s.fase==='tres'){
    const n=3-Math.floor((t-s.t0)/800);if(n!==s.n&&n>0){s.n=n;$('tres').hidden=false;$('tres').textContent=n;bip(520,.12)}
    if(n<=0){$('tres').hidden=true;s.fase='vale';s.t0=t;s.cont.z();if(s.demo)s.ini=t;bip(880,.3);dica('Valendo!',900,1);gravar(s)}
  }else if(s.fase==='vale'){
    const resta=Math.max(0,DUR-(t-s.t0)/1000);$('rel').textContent=Math.ceil(resta);$('tR').style.strokeDashoffset=VOLTA*(1-resta/DUR);
    if(md!=null&&ok){
      s.sumiu=0;const ev=s.cont.passo(md,t,po);
      if(md<s.menor){s.menor=md;R.pose=structuredClone(s.P);R.k=s.k;if(s.cheio){const f=R.foto||=document.createElement('canvas');f.width=v.videoWidth;f.height=v.videoHeight;const y=f.getContext('2d');y.translate(f.width,0);y.scale(-1,1);y.drawImage(v,0,0)}}
      const ys=[0,...s.ex.ve.at(-1)].map(i=>s.P[i]?.y).filter(y=>y!=null);if(ys.length>1)s.alt=Math.max(s.alt,Math.max(...ys)-Math.min(...ys));
      if(ev==='rep'){const n=s.cont.reps,bateu=n===alvo();s.tempos.push(Math.round((t-s.t0)/1000));$('cont').textContent=n;$('cont').classList.remove('p');void $('cont').offsetWidth;$('cont').classList.add('p');bip(bateu?1040:740);voz.acertou(n,bateu);painel(n);juiz(true,bateu?R.convite?`Passou ${D.de.nome}!`:'Nova marca!':'Valeu!');dica('')}
      else if(ev){bip(190,.22);navigator.vibrate?.(180);voz.errou(ev);juiz(false,CURTO[ev]);dica(voz.ultima.replace(/^Não valeu[!.] /,''),2600);$('ruins').textContent=`${s.cont.meias} ${s.cont.meias>1?'não valeram':'não valeu'}`}
    }else if(nv&&!ok){s.sumiu||=t;if(t-s.sumiu>700)dica('Volte para a imagem',800)}
    document.querySelector('#am i').style.height=s.cont.prof*100+'%';$('am').classList.toggle('ok',s.cont.chegou);
    if(s.dicaAte&&t>s.dicaAte)dica('');
    if(s.g&&t-(s.rt||0)>38){s.rt=t;const y=recC.getContext('2d');
      if(s.cheio){const q=cobre(v.videoWidth,v.videoHeight,540,780,.5,.5);y.fillStyle='#0d1f18';y.fillRect(0,0,540,960);y.save();y.translate(540,0);y.scale(-1,1);y.drawImage(v,q.x,q.y,q.w,q.h);y.restore();if(s.P)leitura(y,s.P,p=>[540-(q.x+p.x*q.w),q.y+p.y*q.h],1.5,{vol:0})}
      else if(TR&&(s.demo||W3||s.viu)){
        y.fillStyle='#0d1f18';y.fillRect(0,0,540,960);cenario(y,540,780,780);
        if(s.demo){const c=TR.canvas,z=750/c.height;y.drawImage(c,270-c.width*z/2,0,c.width*z,750)}
        else{if(W3&&ok){TR.aplica(TR.suave(TR.poseCamera(W3)));s.viu=1}y.drawImage(TR.desenha(540,750,{giro:14,halter:false,dist:R.ex==='desenvolvimento'?6.1:4.7,sobe:R.ex==='desenvolvimento'?.27:0}),0,0)}}
      else{estudio(y,540,960);movimento(y,s.P,s.k,270,600,420)}
      texto(y,540,960,s.cont.reps,`${Math.ceil(resta)} s`,'Me supera?')}
    if(!s.m1&&resta<=30&&resta>25){s.m1=1;voz.metade()}if(!s.m2&&resta<=10){s.m2=1;voz.final()}
    if(resta<=0)terminar();
  }
}
function juiz(ok,t){const j=$('juiz');j.className=ok?'ok':'no';j.innerHTML=ok?'':'<b>Não valeu</b>';const x=document.createElement('span');x.textContent=t;j.append(x);j.hidden=false;clearTimeout(juiz.t);j.style.animation='none';void j.offsetWidth;j.style.animation='';juiz.t=setTimeout(()=>j.hidden=true,ok?650:1700)}
function encerrar(){$('juiz').hidden=true;const s=S;if(s)R.alt=s.alt;S=null;s?.st?.getTracks().forEach(t=>t.stop());$('cam').srcObject=null;s?.lock?.release?.().catch(()=>{});$('tres').hidden=true;voz.cala();return s}

/* ---------- resultado ---------- */
async function terminar(){
  const s=encerrar();if(!s)return;if(s.fase!=='vale'){ir('prep');return}
  const n=R.reps=s.cont.reps;R.seg=Math.max(1,Math.min(DUR,Math.round((performance.now()-s.t0)/1000)));R.meias=s.cont.meias;bip(980,.35);
  const antes=melhor(R.ex),cv=R.convite,rv=cv?D.de.n:antes,livre=cv&&!D.de.n,quem=cv?D.de.nome:'Sua marca';
  R.seg=R.seg;const ses={ex:R.ex,n,meias:s.cont.meias,seg:R.seg,faltas:s.cont.faltas,tempos:s.tempos};R.ses=ses;
  let grava=null;if(!cv&&(n||(LIGADA&&ses.meias))&&!(LIGADA&&R.demo)){D.sess.push({ex:R.ex,n,t:Date.now()});if(D.marcas)D.marcas[R.ex]=Math.max(antes,n);guarda();if(LIGADA)grava=nuvem.salvar(ses).then(id=>{traz().catch(()=>{});return id},e=>{console.warn(e);$('sM').textContent='O resultado não foi salvo: '+erroDe(e)})}
  comenta(ses,{rival:cv?D.de.nome:'',alvo:cv&&D.de.n?D.de.n+1:0,marca:cv?0:antes},grava);
  ir('fim');$('fT').textContent=R.demo&&LIGADA?'Demonstração concluída':!n?'Nada contado desta vez':livre?'Desafio feito':cv?(n>rv?`Você passou ${quem}`:n===rv?`Empate com ${quem}`:`Quase. ${quem} fez ${rv}`):!antes?'Primeira marca feita':n>antes?'Nova marca pessoal':'Mais um na conta';
  $('fO').textContent=(R.demo?'Demonstração, sem câmera. ':'')+(R.meias?`${R.meias} ${R.meias>1?'repetições não valeram':'repetição não valeu'}.`:n?'Todas valeram.':'Confira a posição e se o corpo aparece inteiro.');
  const mx=Math.max(n,rv,1);$('placar').hidden=!rv;$('placar').innerHTML=[['Você',n,'eu',cv?'V':inicial(D.nome)],[cv?quem:'Marca anterior',rv,'',cv?inicial(quem):'M']].map(([a,q,k,i])=>`<div class="ln ${k}"><span class="av" title="${esc(a)}">${esc(i)}</span><div class="x" role="img" aria-label="${esc(a)}: ${q}"><i style="width:${q/mx*100}%"></i></div><b>${q}</b></div>`).join('');
  $('vaga').hidden=!n||(LIGADA&&cv&&R.demo);if(LIGADA&&cv&&R.demo)$('fO').textContent='Isto foi só a demonstração. Ligue a câmera e faça o seu para liberar a vaga.';$('vaga').textContent=cv?'Liberar minha vaga':'Convidar um amigo';$('sM').textContent='';$('mid').hidden=!n;$('sI').parentElement.hidden=!n;$('sV').disabled=true;$('vid').hidden=true;$('cart').hidden=false;
  if(n){await Promise.all(['800 40px Inter','700 40px Inter'].map(f=>document.fonts.load(f))).catch(()=>{});pintaCartao()}
  if(s.g){s.g.state!=='inactive'&&s.g.stop();const b=await s.gravou;if(b&&n&&atual==='fim'){R.video=b;const v=$('vid');if(v.src)URL.revokeObjectURL(v.src);v.src=URL.createObjectURL(b);$('sV').disabled=false}}
}
$('parar').onclick=()=>terminar();$('dnv').onclick=()=>abre(R.ex);
/* convite da própria Movva (fundadores): cria a conta sem passar pelo desafio */
$('direto').onclick=()=>{R.ses=null;$('nome').value='';ir('entra')};
$('vaga').onclick=()=>R.convite?($('nome').value='',ir('entra')):aba('convites');
const dl=window.claude?.use?window.claude.use('downloads').catch(()=>null):null;
async function salvar(b,nome){
  $('sM').textContent='';
  try{if(window.claude?.use){const d=await Promise.race([dl,new Promise(r=>setTimeout(r,4000,null))]);if(!d)throw 0;await d.save({filename:nome,data:b});$('sM').textContent='Pronto. Procure nos downloads.';return}
    const a=new File([b],nome,{type:b.type});if(navigator.canShare?.({files:[a]})){await navigator.share({files:[a]});return}
    const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download=nome;l.click();$('sM').textContent='Pronto. Procure nos downloads.'}
  catch(e){if(e?.name!=='AbortError')$('sM').textContent='Não deu para salvar por aqui. Faça uma captura da tela.'}
}
$('sI').onclick=()=>{$('vid').hidden=true;$('cart').hidden=false;$('cart').toBlob(b=>salvar(b,'desafio-movva.png'),'image/png')};
$('sV').onclick=()=>{$('vid').hidden=false;$('cart').hidden=true;$('vid').play().catch(()=>{});salvar(R.video,'desafio-movva.'+(R.video.type.includes('mp4')?'mp4':'webm'))};

/* o treinador comenta: IA quando disponível, senão um resumo feito com os próprios números */
function resumo(x){const nm={curta:EXS[x.ex].falta.toLowerCase(),rapida:'faça mais devagar',tronco:'segure o corpo parado',cotovelo:'prenda o cotovelo ao lado do corpo'},p=Object.entries(x.faltas).sort((a,b)=>b[1]-a[1])[0]?.[0];return!x.n&&!x.meias?'Não consegui contar desta vez. Confira se o corpo aparece inteiro e tente de novo.':`Você fez ${x.n} ${x.n===1?'válida':'válidas'} em ${x.seg} segundos.`+(p?` Na próxima, ${nm[p]}.`:' Movimento limpo do começo ao fim. Na próxima, busque mais uma.')}
async function comenta(x,d,grava){
  const k=comenta.k=Symbol();$('ia').hidden=false;$('iaT').textContent='Analisando seus movimentos';$('iaQ').textContent='Seu treinador';let t='',ia=false;
  if(LIGADA&&!R.demo)try{const id=await grava;t=(await nuvem.ia({modo:'analise',exercicio:x.ex,convite:D.de.codigo,nome:D.nome||'',validas:x.n,invalidas:x.meias,segundos:x.seg,faltas:x.faltas,tempos:x.tempos,sessao:id||'',...d},14000)).fala;ia=!!t}catch(e){console.warn('ia',e.erro)}
  await new Promise(r=>setTimeout(r,300));if(comenta.k!==k||atual!=='fim')return;$('iaT').textContent=t||=resumo(x);$('iaQ').textContent=ia?'Seu treinador de IA':'Seu treinador';voz.diz(t,2,1.05)}
/* ---------- entrada: quem convidou recebe o aviso no placar ---------- */
$('fN').onsubmit=e=>{e.preventDefault();const n=$('nome').value.trim();if(!n)return;
  if(LIGADA)return comBotao($('bN'),'Criando sua conta',async()=>{
    await nuvem.cadastrar({nome:n,email:$('email').value,senha:$('senha').value,aceite:$('aceite').checked,convite:D.de.codigo,personagem:D.quem||'mulher'});$('senha').value='';
    if(R.ses)await nuvem.salvar(R.ses).catch(e=>console.warn(e));R.convite=false;await traz();aba('convites')},$('mN'));
  const de=D.de,an=D.nome?{...D,antes:null,de:novo().de,conv:D.conv.map((c,i)=>i===de.uso?{quem:n,fez:R.reps}:c)}:null;
  D={...novo(),quem:D.quem,nome:n,sess:[{ex:'agachamento',n:R.reps,t:Date.now()}],rede:[{n:de.nome,q:de.n}],antes:an};R.convite=false;guarda();aba('convites')};
$('volta').onclick=()=>{D=D.antes;guarda();aba('convites')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S)terminar()});
(async()=>{
  if(!LIGADA)return D.nome&&D.de.uso==null?aba('inicio'):ir('convite');
  const cod=new URLSearchParams(location.search).get('c');
  try{
    if(await nuvem.logado()){if(D.marcas)aba('inicio');await traz();if(atual===''||atual==='app')aba('inicio');history.replaceState(null,'',location.pathname);return}
    if(cod)return await usaConvite(cod);
    if(D.nome||D.marcas){D=novo();guarda()}ir('porta');
  }catch(e){console.warn(e);if(D.marcas&&e.erro!=='sessao')return aba('inicio');ir('porta');$('mP').textContent=erroDe(e);$('mP').hidden=false}
})().finally(()=>$('abre').classList.add('foi'));
if(LIGADA&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
/* instalar como app */
let inst=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;$('inst').hidden=false});
$('bI').onclick=async()=>{if(inst){inst.prompt();await inst.userChoice;inst=null;$('inst').hidden=true}};
if(LIGADA&&/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone){$('inst').hidden=false;$('bI').hidden=true;$('tI').textContent='No Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.'}

/* Ligação com o servidor da Movva. Fora do site publicado (página de prévia) ele fica desligado e o app usa só o aparelho. */
const URL_='https://eqnqogucxkxgephlztya.supabase.co',CHAVE='sb_publishable_7O_OxaEi_Hry9yvXopwW9g_7dvahR5d';
export const LIGADA=!window.claude&&!/[?&]local\b/.test(location.search);
let sb=null;
const cria=()=>new Promise((ok,no)=>{if(window.supabase)return ok();const s=document.createElement('script');s.src='nuvem/supabase.js';s.onload=ok;s.onerror=()=>no(Error('rede'));document.head.append(s)}).then(()=>sb??=window.supabase.createClient(URL_,CHAVE,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}}));
const certo=({data,error})=>{if(error)throw Object.assign(Error(error.message),{erro:error.code||'rede'});return data};
async function funcao(nome,corpo,ms=25000){
  await cria();const t=(await sb.auth.getSession()).data.session?.access_token;let r;
  try{r=await fetch(`${URL_}/functions/v1/${nome}`,{method:'POST',signal:AbortSignal.timeout(ms),headers:{'content-type':'application/json',apikey:CHAVE,...(t?{authorization:'Bearer '+t}:{})},body:JSON.stringify(corpo)})}catch{throw Object.assign(Error('rede'),{erro:'rede'})}
  const j=await r.json().catch(()=>({erro:'rede'}));if(!r.ok)throw Object.assign(Error(j.erro),{erro:j.erro});return j;
}
export const nuvem={
  async logado(){await cria();return!!(await sb.auth.getSession()).data.session},
  async verConvite(c){await cria();return certo(await sb.rpc('ver_convite',{p_codigo:c}))},
  async entrar(email,senha){await cria();certo(await sb.auth.signInWithPassword({email:email.trim().toLowerCase(),password:senha}))},
  async cadastrar(d){await funcao('cadastro',{acao:'criar',...d});await nuvem.entrar(d.email,d.senha)},
  async sair(){await cria();await sb.auth.signOut({scope:'local'})},
  async excluir(){await funcao('cadastro',{acao:'excluir'});await sb.auth.signOut({scope:'local'}).catch(()=>{})},
  async tudo(){await cria();const desde=new Date(Date.now()-40*864e5).toISOString();
    const [p,s,m,l,c]=await Promise.all([sb.from('perfis').select('nome,personagem').maybeSingle(),sb.from('sessoes').select('exercicio,validas,criado_em').gte('criado_em',desde).order('criado_em',{ascending:false}).limit(400),Promise.all(['agachamento','rosca','desenvolvimento'].map(async e=>[e,certo(await sb.from('sessoes').select('validas').eq('exercicio',e).order('validas',{ascending:false}).limit(1))[0]?.validas||0])),sb.rpc('meu_placar',{p_exercicio:'agachamento'}),sb.rpc('meus_convites')]);
    const pf=certo(p);if(!pf)throw Object.assign(Error('sem perfil'),{erro:'sessao'});
    return{nome:pf.nome,quem:pf.personagem,sess:certo(s).map(x=>({ex:x.exercicio,n:x.validas,t:Date.parse(x.criado_em)})),marcas:Object.fromEntries(m),placar:certo(l).map(x=>({n:x.nome,q:x.melhor,eu:x.eu})),conv:certo(c).map(x=>({id:x.id,codigo:x.codigo,enviado:!!x.enviado_em,quem:x.usado_em?x.amigo||'Seu amigo':null,fez:x.marca||0}))}},
  async salvar(s){await cria();return certo(await sb.from('sessoes').insert({exercicio:s.ex,validas:s.n,invalidas:s.meias,segundos:s.seg,faltas:s.faltas}).select('id').single()).id},
  async personagem(q){await cria();const u=(await sb.auth.getSession()).data.session?.user.id;if(u)certo(await sb.from('perfis').update({personagem:q}).eq('id',u))},
  async enviado(id){await cria();await sb.rpc('marcar_enviado',{p_convite:id})},
  ia:(d,ms)=>funcao('treinador',d,ms)
};

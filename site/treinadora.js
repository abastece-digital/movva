/* Personagem 3D da Movva. Recebe direções do corpo (demonstração ou câmera) e move um esqueleto humano. */
import * as T from './avatar/three.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),G=Math.PI/180,LADOS=[['L',1],['R',-1]];
const BASE=new URL('avatar/',import.meta.url).href;
const entre=(a,b)=>Q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize());
function quadro(lat,cima){const x=lat.clone().normalize(),z=x.clone().cross(cima).normalize(),y=z.clone().cross(x).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
const guina=v=>Q().setFromAxisAngle(V(0,1,0),Math.atan2(v.x,v.z));

/* poses de demonstração: d vai de 0 (repouso) a 1 (meta) */
export function poseDemo(id,d,t=0){
  const p={lat:V(1,0,0),latO:V(1,0,0),resp:Math.sin(t/900)*.012},o={};
  const ag=id==='agachamento'?d:0,le=(3+37*ag)*G;p.cima=V(0,Math.cos(le),Math.sin(le));p.olha=V(0,-.06-.1*ag,1);
  for(const [l,s] of LADOS){
    const a=(3+93*ag)*G,b=(4+27*ag)*G,cx=V(s*(.13+.36*Math.sin(a)*ag),-Math.cos(a),Math.sin(a)).normalize(),xs=s*.17-cx.x,r=Math.sqrt(1-xs*xs);
    o.coxa=cx;o.canela=V(xs,-r*Math.cos(b),-r*Math.sin(b));o.pe=V(s*Math.sin(17*G),0,Math.cos(17*G));
    if(id==='rosca'){const h=(12+128*d)*G;o.braco=V(s*.13,-1,.02+.1*d);o.ante=V(s*(.16-.1*d),-Math.cos(h),Math.sin(h));o.palma=V(-s*.1*(1-d),Math.sin(h),Math.cos(h)).normalize()}
    else if(id==='desenvolvimento'){o.braco=V(s*(.88-.34*d),-.42+1.32*d,.26-.12*d);o.ante=V(s*(.06-.26*d),1,.1-.02*d);o.palma=V(0,0,1)}
    else{const bq=Q().setFromAxisAngle(V(1,0,0),le*.75);o.braco=V(s*.2,-.86+.22*d,.52+.2*d).applyQuaternion(bq);o.ante=V(-s*.66,.62-.05*d,.5).applyQuaternion(bq);o.palma=V(-s*.8,.1,-.5).applyQuaternion(bq)}
    p[l]={...o}}
  p.fecha=id==='agachamento'?.55:1;return p;
}
/* pose a partir dos 33 pontos da câmera (coordenadas em metros) */
export function poseCamera(W){
  const v=i=>V(W[i].x,-W[i].y,-W[i].z),d=(a,b)=>v(b).sub(v(a)),m=(a,b)=>v(a).add(v(b)).multiplyScalar(.5);
  const p={lat:d(24,23),latO:d(12,11),cima:m(11,12).sub(m(23,24)),fecha:.45,resp:0};
  const fr=p.lat.clone().cross(p.cima);p.olha=V(fr.x,-.05,fr.z).normalize();
  for(const [l,,o,c,u,q,j,a,h,pe] of [['L',1,11,13,15,23,25,27,29,31],['R',-1,12,14,16,24,26,28,30,32]]){const f=d(h,pe);f.y=0;p[l]={coxa:d(q,j),canela:d(j,a),braco:d(o,c),ante:d(c,u),pe:f.length()>.05?f:V(fr.x,0,fr.z)}}
  return p;
}

export async function criarTreinadora(quem='mulher'){
  const PASTA=BASE+(quem==='homem'?'h/':'');
  const [D,...tx]=await Promise.all([fetch(PASTA+'treinadora.json').then(r=>{if(!r.ok)throw Error('personagem');return r.json()}),...['pele','roupa','roupa-n','tenis','cabelo','olhos','sobrancelha','cilios'].map(async n=>{const t=await new T.TextureLoader().loadAsync(PASTA+n+'.webp');if(!n.endsWith('-n'))t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return[n,t]})]);
  const X=Object.fromEntries(tx),bin=Uint8Array.from(atob(D.b64),c=>c.charCodeAt(0)).buffer;D.b64='';
  const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
  R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const cena=new T.Scene();
  { /* luz de estúdio: caixas grandes e suaves */
    const e=new T.Scene(),cx=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,1,0);e.add(m)};
    e.background=new T.Color('#7f9a80');cx('#fff6e8',5,4,5,4,4,4);cx('#dff5e6',2.2,-6,3,2,3,6);cx('#ffffff',3,0,7,-3,8,3);cx('#5d7560',.6,0,-3,0,14,14);
    const pm=new T.PMREMGenerator(R);cena.environment=pm.fromScene(e,.03).texture;cena.environmentIntensity=.62}
  const sol=new T.DirectionalLight('#fff1dc',2.5);sol.position.set(2.4,4.2,3);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-1.5,right:1.5,top:2.4,bottom:-1.2,near:.5,far:11});sol.shadow.bias=-.0004;sol.shadow.normalBias=.012;sol.shadow.radius=5;sol.target.position.set(0,.8,0);cena.add(sol,sol.target);
  const contra=new T.DirectionalLight('#e8ffd8',1.5);contra.position.set(-3,3,-3.2);cena.add(contra);
  const chao=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({color:'#1d3324',opacity:.34}));chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;cena.add(chao);
  /* esqueleto: em repouso, todos os ossos sem rotação */
  const O={},ossos=D.ossos.map((b,i)=>{const o=new T.Bone();o.name=b.n;O[b.n]=o;o.r=V(...b.h);return o}),raiz=new T.Group();
  D.ossos.forEach((b,i)=>{const o=ossos[i];if(b.p<0){raiz.add(o);o.position.copy(o.r)}else{ossos[b.p].add(o);o.position.copy(o.r).sub(ossos[b.p].r)}o.pai=b.p<0?null:ossos[b.p];o.q=Q()});
  raiz.updateMatrixWorld(true);const esq=new T.Skeleton(ossos);
  const M={corpo:new T.MeshPhysicalMaterial({map:X.pele,roughness:.52,sheen:.35,sheenRoughness:.5,sheenColor:new T.Color('#ffb48a'),clearcoat:.06,clearcoatRoughness:.5}),
    roupa:new T.MeshStandardMaterial({map:X.roupa,normalMap:X['roupa-n'],roughness:.78,side:T.DoubleSide}),tenis:new T.MeshStandardMaterial({map:X.tenis,roughness:.6}),
    cabelo:new T.MeshStandardMaterial({map:X.cabelo,roughness:.48,alphaTest:.12,alphaToCoverage:true,side:T.DoubleSide}),olhos:new T.MeshPhysicalMaterial({map:X.olhos,alphaTest:.5,roughness:.12,clearcoat:1,clearcoatRoughness:.04}),
    sobrancelha:new T.MeshStandardMaterial({map:X.sobrancelha,color:'#3a2b24',roughness:.9,transparent:true,depthWrite:false,side:T.DoubleSide}),cilios:new T.MeshStandardMaterial({map:X.cilios,color:'#1a1210',roughness:.9,transparent:true,depthWrite:false,side:T.DoubleSide})};
  for(const m of D.malhas){
    const g=new T.BufferGeometry(),p16=new Int16Array(bin,m.p,m.nv*4),p=new Float32Array(m.nv*3);for(let i=0;i<m.nv;i++)for(let k=0;k<3;k++)p[i*3+k]=p16[i*4+k]/32767*D.escala;
    const n8=new Int8Array(bin,m.n,m.nv*4),n=new Float32Array(m.nv*3);for(let i=0;i<m.nv;i++)for(let k=0;k<3;k++)n[i*3+k]=n8[i*4+k]/127;
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bin,m.u,m.nv*2),2,true));
    g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(bin,m.j,m.nv*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(bin,m.w,m.nv*4),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(bin,m.i,m.ni),1));
    const s=new T.SkinnedMesh(g,M[m.nome]);s.bind(esq,new T.Matrix4());s.frustumCulled=false;s.castShadow=!['cilios','sobrancelha','olhos'].includes(m.nome);s.receiveShadow=m.nome!=='olhos';if(m.nome==='cilios')s.renderOrder=2;if(m.nome==='sobrancelha')s.renderOrder=1;raiz.add(s)}
  cena.add(raiz);
  /* halteres */
  const hal=new T.Group(),fe=new T.MeshStandardMaterial({color:'#c9cfcb',metalness:.95,roughness:.28}),bo=new T.MeshStandardMaterial({color:'#1b201d',roughness:.62});
  {const b=new T.Mesh(new T.CylinderGeometry(.0145,.0145,.15,20),fe);hal.add(b);for(const s of[-1,1]){const c=new T.Mesh(new T.CylinderGeometry(.052,.052,.062,6),bo);c.position.y=s*.098;hal.add(c)}hal.traverse(o=>{o.castShadow=o.receiveShadow=true})}
  const HL={L:hal,R:hal.clone()};
  /* medidas de repouso */
  const dir=(a,b)=>O[b].r.clone().sub(O[a].r).normalize(),d0={},mao={};
  for(const [l,s] of LADOS){
    d0[l]={coxa:dir('upperleg01.'+l,'lowerleg01.'+l),canela:dir('lowerleg01.'+l,'foot.'+l),braco:dir('upperarm01.'+l,'lowerarm01.'+l),ante:dir('lowerarm01.'+l,'wrist.'+l)};
    const larg=O['finger2-1.'+l].r.clone().sub(O['finger5-1.'+l].r).normalize(),meio=O['finger3-1.'+l].r.clone().sub(O['wrist.'+l].r).normalize(),n=meio.clone().cross(larg).normalize();if(n.x*s>0)n.negate(); // palma voltada para dentro
    mao[l]={larg,palma:n,meio};const g=HL[l],w=O['wrist.'+l];w.add(g);g.position.copy(O['finger3-1.'+l].r).sub(w.r).multiplyScalar(.93).addScaledVector(n,.03);g.quaternion.copy(entre(V(0,1,0),larg));g.visible=false}
  const cima0=O['upperarm01.L'].r.clone().add(O['upperarm01.R'].r).sub(O['upperleg01.L'].r).sub(O['upperleg01.R'].r).normalize(),qT=entre(cima0,V(0,1,0)),yPe=O['foot.L'].r.y;
  const COL=['spine05','spine04','spine03','spine02','spine01'];
  function aplica(p){
    const poe=(o,q)=>o.q.copy(q),bac=quadro(p.lat,p.cima).multiply(qT),pei=quadro(p.latO,p.cima).multiply(qT);poe(O.root,bac);
    COL.forEach((n,i)=>poe(O[n],bac.clone().slerp(pei,(i+1)/5)));if(p.resp)O.spine02.q.multiply(Q().setFromAxisAngle(V(1,0,0),-p.resp));
    const olha=guina(p.olha).multiply(Q().setFromAxisAngle(V(1,0,0),-p.olha.y*1.1));poe(O.neck01,pei.clone().slerp(olha,.45));poe(O.head,pei.clone().slerp(olha,.92));
    for(const [l,s] of LADOS){
      const m=p[l],osso=(n,pq,d,alvo)=>{const c=d.clone().applyQuaternion(pq);poe(O[n+'.'+l],entre(c,alvo).multiply(pq));return O[n+'.'+l].q};
      const cx=osso('upperleg01',bac,d0[l].coxa,m.coxa);osso('lowerleg01',cx,d0[l].canela,m.canela);
      poe(O['foot.'+l],guina(m.pe).multiply(guina(V(s*.12,0,1)).invert()));
      const sw=entre(d0[l].braco.clone().applyQuaternion(pei),m.braco),parte=k=>Q().slerp(sw,k).multiply(pei),sobe=Math.max(0,Math.min(1,(m.braco.clone().normalize().y+.75)/1.6));
      poe(O['clavicle.'+l],parte(.3*sobe));poe(O['shoulder01.'+l],parte(.12+.5*sobe));
      const br=osso('upperarm01',O['shoulder01.'+l].q,d0[l].braco,m.braco),an=osso('lowerarm01',br,d0[l].ante,m.ante);let mq=an.clone();
      if(m.palma){ /* gira antebraço e mão para a palma apontar certo */
        const ei=m.ante.clone().normalize(),a=mao[l].palma.clone().applyQuaternion(an).projectOnPlane(ei).normalize(),b=m.palma.clone().projectOnPlane(ei).normalize();let g=Math.atan2(a.clone().cross(b).dot(ei),a.dot(b));
        an.premultiply(Q().setFromAxisAngle(ei,g*.5));mq=Q().setFromAxisAngle(ei,g*.5).multiply(an)}
      poe(O['wrist.'+l],mq);const f=p.fecha??.4;
      for(let i=1;i<6;i++){let ac=0;for(let j=1;j<4;j++){const o=O[`finger${i}-${j}.${l}`],prox=O[`finger${i}-${j+1}.${l}`];if(prox)o.d??=prox.r.clone().sub(o.r).normalize();else o.d??=O[`finger${i}-2.${l}`].d;
        ac+=(i===1?[12,28,30]:[62,78,42])[j-1]*f*G;const ax=o.d.clone().cross(mao[l].palma).normalize();poe(o,mq.clone().multiply(Q().setFromAxisAngle(ax,ac)))}}
    }
    for(const o of ossos)o.quaternion.copy(o.pai?o.pai.q.clone().invert().multiply(o.q):o.q);
    O.root.position.copy(O.root.r);raiz.updateMatrixWorld(true);
    const a=V().setFromMatrixPosition(O['foot.L'].matrixWorld),b=V().setFromMatrixPosition(O['foot.R'].matrixWorld);O.root.position.y+=yPe-Math.min(a.y,b.y);O.root.position.x-=(a.x+b.x)/2;O.root.position.z-=(a.z+b.z)/2;raiz.updateMatrixWorld(true);
  }
  /* suaviza os dados da câmera */
  let ant=null;const mist=(a,b,k)=>a.clone().normalize().lerp(b.clone().normalize(),k).normalize();
  function suave(p,k=.45){if(ant){for(const n of['lat','latO','cima','olha'])p[n]=mist(ant[n],p[n],k);for(const [l] of LADOS)for(const n in p[l])if(ant[l][n])p[l][n]=mist(ant[l][n],p[l][n],k)}ant=p;return p}
  const cam=new T.PerspectiveCamera(27,1,.1,40);
  function desenha(w,h,{halter=false,giro=38,altura=1.02,dist=4.7,sobe=0}={}){
    HL.L.visible=HL.R.visible=halter;const s=R.getSize(new T.Vector2());if(s.x!==w||s.y!==h){R.setPixelRatio(1);R.setSize(w,h,false)}
    cam.aspect=w/h;const z=dist*Math.max(1,.62/cam.aspect),g=giro*G;cam.position.set(Math.sin(g)*z,altura+.28,Math.cos(g)*z);cam.lookAt(0,.84+sobe,0);cam.updateProjectionMatrix();R.render(cena,cam);return R.domElement}
  return{aplica,suave,desenha,zera(){ant=null},fim(){R.dispose();R.forceContextLoss()},canvas:R.domElement,O,cam};
}

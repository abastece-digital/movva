"""Grava as falas do treinador com Kokoro-82M (Apache 2.0). Uso: python3 voz.py PASTA_DO_MODELO (com k.onnx e v.bin)."""
import json,os,re,subprocess,sys,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from num2words import num2words
A=os.path.dirname(os.path.abspath(__file__));SITE=A+'/../site';M=sys.argv[1]
js="import {FALAS,NUMEROS} from %s;const o=[];const v=x=>typeof x==='string'?o.push(x):Object.values(x).forEach(v);v(FALAS);console.log(JSON.stringify([o,NUMEROS]))"
tmp=M+'/f.mjs';open(M+'/voz.mjs','w').write(open(SITE+'/voz.js').read());open(tmp,'w').write(js%json.dumps('./voz.mjs'))
falas,N=json.loads(subprocess.check_output(['node',tmp]))
itens=[(str(i),num2words(i,lang='pt_BR').capitalize()+'!') for i in range(1,N+1)]+[(f,f) for f in dict.fromkeys(falas)]
k=Kokoro(M+'/k.onnx',M+'/v.bin')
for nome,voz in (('mulher','pf_dora'),('homem','pm_alex')):
    faixa=[];idx={};t=0
    for chave,texto in itens:
        a,r=k.create(texto,voice=voz,speed=(1.0 if int(chave)<20 else 1.12) if chave.isdigit() else (.95 if len(texto)<12 else 1.05),lang='pt-br')
        # corta o silêncio das pontas, iguala o volume e suaviza a emenda
        e=np.convolve(np.abs(a),np.ones(240)/240,'same');q=np.where(e>.025*e.max())[0]
        a=a[max(0,q[0]-600):q[-1]+1800].astype('float32');fala=a[np.abs(a)>.02]
        a=np.clip(a*min(4,.13/np.sqrt((fala**2).mean())),-.97,.97);n=120;a[:n]*=np.linspace(0,1,n);a[-600:]*=np.linspace(1,0,600)
        idx[chave]=[round(t/r,3),round(len(a)/r,3)];z=np.zeros(int(.12*r),'float32');faixa+=[a,z];t+=len(a)+len(z)
    sf.write(M+f'/{nome}.wav',np.concatenate(faixa),r)
    subprocess.check_call(['ffmpeg','-v','error','-y','-i',M+f'/{nome}.wav','-c:a','libmp3lame','-b:a','56k',SITE+f'/voz/{nome}.mp3'])
    json.dump(idx,open(SITE+f'/voz/{nome}.json','w'),ensure_ascii=False,separators=(',',':'));print(nome,round(t/r,1),'s')

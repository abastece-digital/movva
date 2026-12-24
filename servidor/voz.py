"""Grava as falas do treinador. Mulher: Kokoro-82M (Apache 2.0), voz pf_dora. Homem: Piper, voz pt_BR cadu, jeff ou faber (dados CC0).
Uso: python3 voz.py PASTA [mulher|homem] [voz do homem]. A PASTA tem k.onnx, v.bin e vits-piper-pt_BR-<voz>-medium/."""
import json,os,re,subprocess,sys,numpy as np,soundfile as sf
from num2words import num2words
A=os.path.dirname(os.path.abspath(__file__));SITE=A+'/../site';M=sys.argv[1]
js="import {FALAS,NUMEROS} from %s;const o=[];const v=x=>typeof x==='string'?o.push(x):Object.values(x).forEach(v);v(FALAS);console.log(JSON.stringify([o,NUMEROS]))"
tmp=M+'/f.mjs';open(M+'/voz.mjs','w').write(open(SITE+'/voz.js').read());open(tmp,'w').write(js%json.dumps('./voz.mjs'))
falas,N=json.loads(subprocess.check_output(['node',tmp]))
itens=[(str(i),num2words(i,lang='pt_BR').capitalize()+'!') for i in range(1,N+1)]+[(f,f) for f in dict.fromkeys(falas)]
SO=sys.argv[2] if len(sys.argv)>2 else None;H=sys.argv[3] if len(sys.argv)>3 else 'cadu'
def kokoro():
    from kokoro_onnx import Kokoro
    k=Kokoro(M+'/k.onnx',M+'/v.bin')
    return lambda t,vel:k.create(t,voice='pf_dora',speed=vel,lang='pt-br')
def piper():
    from piper_tts import PiperVoice,SynthesisConfig
    p=PiperVoice.load(f'{M}/vits-piper-pt_BR-{H}-medium/pt_BR-{H}-medium.onnx')
    def fala(t,vel):
        c=list(p.synthesize(t,SynthesisConfig(length_scale=((1 if H=='faber' else .82)+(.14 if len(t)<14 else 0))/vel)));return np.concatenate([x.audio_float_array for x in c]),c[0].sample_rate
    return fala
for nome,motor in (('mulher',kokoro),('homem',piper)):
    if SO and SO!=nome:continue
    cria=motor()
    faixa=[];idx={};t=0
    for chave,texto in itens:
        a,r=cria(texto,(1.0 if int(chave)<20 else 1.12) if chave.isdigit() else (.95 if len(texto)<12 else 1.05))
        # corta o silêncio das pontas, iguala o volume e suaviza a emenda
        e=np.convolve(np.abs(a),np.ones(240)/240,'same');q=np.where(e>.025*e.max())[0]
        a=a[max(0,q[0]-600):q[-1]+1800].astype('float32');fala=a[np.abs(a)>.02]
        a=np.clip(a*min(4,.13/np.sqrt((fala**2).mean())),-.97,.97);n=120;a[:n]*=np.linspace(0,1,n);a[-600:]*=np.linspace(1,0,600)
        idx[chave]=[round(t/r,3),round(len(a)/r,3)];z=np.zeros(int(.12*r),'float32');faixa+=[a,z];t+=len(a)+len(z)
    sf.write(M+f'/{nome}.wav',np.concatenate(faixa),r)
    subprocess.check_call(['ffmpeg','-v','error','-y','-i',M+f'/{nome}.wav','-c:a','libmp3lame','-b:a','56k',SITE+f'/voz/{nome}.mp3'])
    json.dump(idx,open(SITE+f'/voz/{nome}.json','w'),ensure_ascii=False,separators=(',',':'));print(nome,round(t/r,1),'s')

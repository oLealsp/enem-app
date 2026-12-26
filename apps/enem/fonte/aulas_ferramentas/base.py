# Peças para escrever aula: cita() copia a fala da prova, palavra por palavra; quest() copia a questão e o gabarito oficiais.
import json,re,unicodedata as u
import glob,os
AQUI=os.path.dirname(os.path.abspath(__file__)); APP=os.path.dirname(os.path.dirname(AQUI))
Q={q['id']:q for f in sorted(glob.glob(APP+'/packs/enem-20*.json')) for q in json.load(open(f,encoding='utf-8'))['questoes']}
def limpo(t): 
    t=re.sub(r'\[\[img:\d+\]\]','',t); t=re.sub(r'\*+|(?<!\w)_|_(?!\w)','',t); t=t.replace('\\[','[').replace('\\]',']'); return u.normalize('NFC',re.sub(r'\s+',' ',t)).strip()
def cita(id,a,z,quem,fonte,tr=None):
    t=limpo((Q[id].get('textoBase')or'')+' '+(Q[id].get('enunciado')or''))
    if tr: assert tr[0] in t,(id,tr); t=t.replace(*tr)
    i=t.find(a); assert i>=0,(id,'início',a); j=t.find(z,i); assert j>=0,(id,'fim',z)
    f=t[i:j+len(z)]
    if f[0]=='“' and f.count('“')==f.count('”')==1: f=f.replace('“','').replace('”','') # a tela já põe aspas
    f=('[…] ' if f[0].islower() else '')+f+('' if f[-1] in '.?!' else ' […]')
    return ['fala',quem,f,fonte+f' Trecho usado no ENEM {Q[id]["ano"]}.']
def quest(id,com):
    q=Q[id]; return [['p',f'ENEM {q["ano"]}. '+limpo(q['enunciado'])],['questao',[[a['letra'],limpo(a['texto'])] for a in q['alternativas']],q['gabarito'],com]]
P=lambda *l:[['p',x] for x in l]
H=lambda x:['h',x]; K=lambda x:['chave',x]; Pa=lambda a,b:['pausa',a,b]
def svg(rot,corpo): return f'<svg viewBox="0 0 680 300" role="img" aria-label="{rot}" style="display:block;width:100%;max-width:860px;margin:0 auto">{corpo}</svg>'
def capa(cor,rot,corpo,t,s): return ['capa',cor,svg(rot,corpo),t,s]
def R(x,y,w,h,f,e=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}" {e}></rect>'
def C(x,y,r,f,e=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {e}></circle>'
def D(d,f,e=''): return f'<path d="{d}" fill="{f}" {e}></path>'
def L(x1,y1,x2,y2,c,w=3): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{w}"></line>'
def gente(y,cs,n=13,dx=56): 
    return ''.join(C(i*dx,y+(i%3)*8,17,cs[i%len(cs)])+D(f'M{i*dx-30} 300 Q{i*dx-28} {y+20+(i%3)*8} {i*dx} {y+20+(i%3)*8} Q{i*dx+28} {y+20+(i%3)*8} {i*dx+30} 300 Z',cs[i%len(cs)]) for i in range(n))
def castelo(x,y,s,c,c2):
    return R(x,y,90*s,70*s,c)+''.join(R(x+i*30*s,y-14*s,18*s,16*s,c) for i in range(4) if i<3 or 1)[:0]+R(x-14*s,y-34*s,30*s,104*s,c2)+R(x+74*s,y-34*s,30*s,104*s,c2)+''.join(R(x+(14+i*24)*s,y-12*s,14*s,13*s,c) for i in range(3))+D(f'M{x+32*s} {y+70*s} V{y+42*s} A{13*s} {13*s} 0 0 1 {x+58*s} {y+42*s} V{y+70*s} Z',c2)
O='#E9DFC4'
def X(x,y,t,c=O,s=26): return f'<text x="{x}" y="{y}" fill="{c}" font-size="{s}" text-anchor="middle" font-family="sans-serif">{t}</text>'
def seta(x1,y1,x2,y2,c,w=9):
    import math
    a=math.atan2(y2-y1,x2-x1); p=lambda d,g:(round(x2+d*math.cos(a+g)),round(y2+d*math.sin(a+g)))
    q,r=p(26,2.6),p(26,-2.6); m=(round(x2-14*math.cos(a)),round(y2-14*math.sin(a)))
    return L(x1,y1,m[0],m[1],c,w)+D(f'M{x2} {y2} L{q[0]} {q[1]} L{r[0]} {r[1]} Z',c)

def pessoa(x,y,c,e=1.0):
    """uma pessoa de pé: x é o meio, y é a linha do chão, e é o tamanho"""
    return C(x,round(y-86*e),round(17*e),c)+D(f'M{round(x-24*e)} {y} V{round(y-38*e)} Q{round(x-24*e)} {round(y-64*e)} {x} {round(y-64*e)} Q{round(x+24*e)} {round(y-64*e)} {round(x+24*e)} {round(y-38*e)} V{y} Z',c)

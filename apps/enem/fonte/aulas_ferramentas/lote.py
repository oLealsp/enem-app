# O lote do dia. Uso (de apps/enem/): python3 fonte/aulas_ferramentas/lote.py falta | junta | confere
#   falta:   aulas até hoje (São Paulo) que ainda não estão em aulas.json, com o que cada uma cai na prova
#   junta:   põe novas/*.py em aulas.json. Cada arquivo tem conteudo="Nome exato" e aula={...}
#   confere: tamanho, ligações e nomes das aulas em novas/
import sys,os,json,glob,re,importlib,datetime
from zoneinfo import ZoneInfo
A=os.path.dirname(os.path.abspath(__file__)); D=os.path.dirname(A)+'/dados/'; sys.path[:0]=[A,A+'/novas']
le=lambda f: json.load(open(f,encoding='utf-8'))
T=le(D+'trilha-ordem.json'); N=[x[0] for a in T['areas'].values() for l in a.values() for x in l]
def novas():
    for f in sorted(glob.glob(A+'/novas/*.py')):
        m=importlib.import_module(os.path.basename(f)[:-3]); assert m.conteudo in N,(f,'nome fora da Trilha',m.conteudo); yield f,m.conteudo,m.aula
o=sys.argv[1]
if o=='falta':
    J=le(D+'aulas.json'); h=datetime.datetime.now(ZoneInfo('America/Sao_Paulo')).date().isoformat(); L=le(A+'/lotes.json')
    l=[(d,c) for d in sorted(L) if d<=h for c in L[d] if c not in J]
    print('hoje',h,'| prontas',len(J),'de',len(N),'| faltam até hoje',len(l),'| no total',len(N)-len(J)); [print(d,c) for d,c in l]
elif o=='junta':
    f=D+'aulas.json'; bruto=open(f,encoding='utf-8').read(); J=json.loads(bruto); n=0
    def cola(x): # número grande e R$ não quebram de linha (menos em desenho e citação)
        if isinstance(x,list): return x if x and x[0]=='fala' else [cola(y) for y in x]
        return re.sub(r'(?<=\d) (?=\d{3}(?!\d))|(?<=R\$) (?=\d)','\u00a0',x) if isinstance(x,str) and '<svg' not in x else x
    for _,c,a in novas():
        for p in a['partes']:
            p['b']=[cola(b) for b in p['b']]
            for b in p['b']:
                if b[0]=='fluxo': b[1]=[x.replace('**','') for x in b[1]] # fluxo não aceita negrito
        J[c]=a; n+=1
    k=0 if '\n' in bruto.strip() else None
    open(f,'w',encoding='utf-8').write(json.dumps(J,ensure_ascii=False,indent=k,separators=None if k==0 else (',',':'))+('\n' if bruto.endswith('\n') else '')); print(n,'juntadas;',len(J),'no total')
elif o=='confere':
    ruim=0
    for f,c,a in novas():
        s=json.dumps(a,ensure_ascii=False); w=len(re.sub(r'<svg.*?</svg>','',s).split()); q=sum(b[0]=='questao' for p in a['partes'] for b in p['b'])
        e=[x for x in set(re.findall(r'\[\[c:([^|]*)\|',s)) if x not in N or x==c]
        if not 5<=len(a['partes'])<=7: e.append('partes: %d'%len(a['partes']))
        if q!=1: e.append('questões oficiais: %d'%q)
        if w<1000: e.append('curta demais')
        ruim+=bool(e); print('PROBLEMA' if e else 'ok',c,w,'palavras',e or '')
    sys.exit(bool(ruim))

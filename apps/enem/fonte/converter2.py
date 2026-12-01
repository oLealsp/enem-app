import json,re,base64,os,sys,pathlib
SRC=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/home/claude/ext/enem-api/public');ANOS=[int(a) for a in sys.argv[2].split(',')] if len(sys.argv)>2 else None;OUT=pathlib.Path('/home/claude/enem-hub/packs')
AR={'linguagens':'LC','ciencias-humanas':'CH','ciencias-natureza':'CN','matematica':'MT'}
MIME={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.svg':'image/svg+xml','.webp':'image/webp'}
IMG=re.compile(r'!\[[^\]]*\]\((https?://enem\.dev/[^)\s]+)\)')
def durl(u,stat):
    p=SRC/u.split('enem.dev/',1)[1]
    if not p.exists():stat['faltaImg']+=1;return None
    return 'data:'+MIME.get(p.suffix.lower(),'image/png')+';base64,'+base64.b64encode(p.read_bytes()).decode()
import collections
ORD={}
for yd in SRC.iterdir():
    if not yd.name.isdigit() or (ANOS and int(yd.name) not in ANOS):continue
    c=[collections.Counter() for _ in range(4)]
    for qd in (yd/'questions').iterdir():
        f=qd/'details.json'
        if f.exists():
            d=json.load(open(f));i=d['index']
            if 1<=i<=180:c[(i-1)//45][AR.get(d['discipline'])]+=1
    ORD[int(yd.name)]=[x.most_common(1)[0][0] for x in c]
    print(yd.name,ORD[int(yd.name)],[round(x.most_common(1)[0][1]/sum(x.values()),2) for x in c])
ORD[2010]=['CH','CN','LC','MT']  # maioria da fonte errou o bloco de Linguagens
idx=json.load(open(OUT/'index.json')) if ANOS else []
idx=[i for i in idx if not ANOS or i['ano'] not in ANOS]
for y in sorted(int(d.name) for d in SRC.iterdir() if d.name.isdigit() and (not ANOS or int(d.name) in ANOS)):
    qs=[];stat=dict(total=0,anul=0,faltaImg=0,semTexto=0)
    for qd in sorted((SRC/str(y)/'questions').iterdir(),key=lambda d:(int(d.name.split('-')[0]),d.name)):
        f=qd/'details.json'
        if not f.exists():continue
        d=json.load(open(f));stat['total']+=1
        area=AR.get(d['discipline']);lang=d.get('language')
        imgs=[];ok=True
        def sub(m):
            u=durl(m.group(1),stat)
            if u is None:return ''
            imgs.append({'src':u,'alt':'Imagem da questão'});return '[[img:%d]]'%(len(imgs)-1)
        ctx=IMG.sub(sub,d.get('context') or '').strip()
        intro=IMG.sub(sub,d.get('alternativesIntroduction') or '').strip()
        alts=[]
        for a in d['alternatives']:
            o={'letra':a['letter'],'texto':(a.get('text') or '').strip()}
            if a.get('file'):
                u=durl(a['file'],stat)
                if u:o['img']=u
                else:ok=False
            if not o['texto'] and not o.get('img'):ok=False
            alts.append(o)
        gab=d.get('correctAlternative')
        anul=not gab
        if anul:stat['anul']+=1
        if not ok or len(alts)!=5:stat['semTexto']+=1;continue   # incompleta: não entra
        i=d['index']
        if 1<=i<=180:
            pa=ORD[y][(i-1)//45]
            if pa!=area:stat['areaCorrigida']=stat.get('areaCorrigida',0)+1;area=pa
        dia=1 if i<=90 else 2
        q={'id':f'enem{y}-{qd.name}','ano':y,'aplicacao':'regular','dia':dia,'posicao':i,'area':area,
           'fonte':f'ENEM {y}, questão {i}'+(f' ({lang})' if lang else '')+' · transcrição enem.dev',
           'textoBase':ctx,'enunciado':intro,'alternativas':alts,'gabarito':gab or '','anulada':anul,'imagens':imgs,
           'conferencia':{'status':'pendente','fonte':'enem.dev'}}
        if area=='MT':q['disciplina']='Matemática'
        if lang:q['disciplina']={'ingles':'Inglês','espanhol':'Espanhol'}.get(lang,lang);q['lingua']=lang
        if imgs:q['exigeImagem']=True
        qs.append(q)
    pk={'pacoteId':f'enem-{y}','versao':1,'nome':f'ENEM {y} (oficial, transcrito)','origem':'INEP, via github.com/yunger7/enem-api (GPL-2.0)'+(' e github.com/migueldsants/updated-enem-api' if y>=2024 else ''),'questoes':qs}
    s=json.dumps(pk,ensure_ascii=False,separators=(',',':'))
    (OUT/f'enem-{y}.json').write_text(s,encoding='utf-8')
    idx.append({'ano':y,'arquivo':f'enem-{y}.json','questoes':len(qs),'mb':round(len(s)/1048576,1),'anuladas':stat['anul'],'descartadas':stat['semTexto']})
    print(y,stat,len(qs),round(len(s)/1048576,1),'MB')
idx.sort(key=lambda i:i['ano']);(OUT/'index.json').write_text(json.dumps(idx,ensure_ascii=False),encoding='utf-8')

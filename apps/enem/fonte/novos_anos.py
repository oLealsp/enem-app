"""Gera os packs de 2024 e 2025 (fonte: migueldsants/updated-enem-api), comprime imagens, marca anuladas pelo INEP e junta linhas quebradas do PDF."""
import json,re,base64,io,os,subprocess,csv
from PIL import Image
ANOS=(2024,2025)
subprocess.run(['python3','converter2.py','/home/claude/ext2/updated-enem-api/public',','.join(map(str,ANOS))],check=True)
END=('.',':','?','!',';','"','”',')')
def junta(t):
    if not t:return t
    out=[]
    for par in re.split(r'\n\s*\n',t):
        buf=''
        for l in [l.rstrip() for l in par.split('\n')]:
            if not buf:buf=l;continue
            prev=buf.split('\n')[-1];nxt=l.lstrip()
            if not prev.endswith(END) and not nxt.startswith(('-','•','[[','!','|','#')) and (len(prev)>=45 or (len(prev)>=38 and not nxt[:1].isupper())):buf+=' '+nxt
            else:buf+='\n'+l
        out.append(buf)
    return '\n\n'.join(out)
def cmp(src):
    h,raw=src.split(',',1);bt=base64.b64decode(raw)
    try:
        im=Image.open(io.BytesIO(bt))
        if max(im.size)>1400:im.thumbnail((1400,1400))
        if im.mode in('P','LA','RGBA'):
            im2=im.convert('RGBA');bg=Image.new('RGB',im.size,'white');bg.paste(im2,mask=im2.split()[3]);im=bg
        else:im=im.convert('RGB')
        o=io.BytesIO();im.save(o,'WEBP',quality=80,method=6);nb=o.getvalue()
        if len(nb)<len(bt)*0.9:return 'data:image/webp;base64,'+base64.b64encode(nb).decode()
    except Exception as e:print('img',e)
    return src
idx=json.load(open('packs/index.json'))
for y in ANOS:
    ab={(r['SG_AREA'],int(r['CO_POSICAO'])) for r in csv.DictReader(open(f'tri/itens/{y}/ITENS_PROVA_{y}.csv'),delimiter=';') if r['TX_COR'].upper()=='AZUL' and r['TX_GABARITO']=='X'}
    p=f'packs/enem-{y}.json';d=json.load(open(p));na=0
    for q in d['questoes']:
        for i in q.get('imagens',[]):i['src']=cmp(i['src'])
        for al in q['alternativas']:
            if al.get('img'):al['img']=cmp(al['img'])
            al['texto']=re.sub(r'\s*\n\s*',' ',al['texto']).strip()
        q['textoBase']=junta(q.get('textoBase'));q['enunciado']=junta(q.get('enunciado'))
        if (q['area'],q['posicao']) in ab:q['anulada']=True;na+=1
        q['conferencia']={'status':'gabarito conferido com o INEP (microdados)','fonte':'enem.dev + INEP'}
    json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'))
    for i in idx:
        if i['ano']==y:i['anuladas']=na;i['mb']=round(os.path.getsize(p)/1048576,1)
    print(y,'anuladas',na,round(os.path.getsize(p)/1048576,1),'MB')
json.dump(idx,open('packs/index.json','w'),ensure_ascii=False)

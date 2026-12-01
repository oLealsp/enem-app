"""Casa cada questão dos packs com o item oficial do INEP (parâmetros TRI e habilidade)."""
import csv,json,collections,sys,os
PK='/home/claude/enem-hub/packs'; IT='/home/claude/enem-hub/tri/itens'
out={}; rel=[]
for ano in range(2009,2026):
    pack=json.load(open(f'{PK}/enem-{ano}.json'))
    prov=collections.defaultdict(dict);raw=[]
    with open(f'{IT}/{ano}/ITENS_PROVA_{ano}.csv',encoding='utf-8') as f:
        for r in csv.DictReader(f,delimiter=';'):
            try:b=float(r['NU_PARAM_B']) if r['NU_PARAM_B'] else None
            except:b=None
            lg=r.get('TP_LINGUA') or ''
            lg={'0.0':'ingles','1.0':'espanhol','0':'ingles','1':'espanhol'}.get(lg,'')
            raw.append((r['CO_PROVA'],r['SG_AREA'],int(r['CO_POSICAO']),lg,dict(g=r['TX_GABARITO'],it=r['CO_ITEM'],a=r['NU_PARAM_A'],b=b,c=r['NU_PARAM_C'],h=r['CO_HABILIDADE'],ar=r['SG_AREA'],ab=r['IN_ITEM_ABAN'],ad=r.get('IN_ITEM_ADAPTADO'),cor=r['TX_COR'])))
    mn=collections.defaultdict(lambda:999);mx=collections.defaultdict(int)
    for cp,ar,p,lg,v in raw: mn[cp]=min(mn[cp],p);mx[cp]=max(mx[cp],p)
    for cp,ar,p,lg,v in raw:
        rp=p-mn[cp]+1
        if ar=='LC' and mx[cp]-mn[cp]==49:
            if rp<=5: lg='ingles'
            elif rp<=10: rp-=5;lg='espanhol'
            else: rp-=5
        prov[cp][(rp,lg)]=v
    porArea=collections.defaultdict(list)
    for q in pack['questoes']: porArea[q['area']].append(q)
    for ar,qs in porArea.items():
        m0=min(q['posicao'] for q in qs)
        for q in qs: q['rp']=q['posicao']-m0+1
    for ar,qs in porArea.items():
        melhor=None
        for cp,m in prov.items():
            if not any(v['ar']==ar for v in m.values()): continue
            if any(v['ad']=='1' for v in m.values()): continue
            ok=0;n=0
            for q in qs:
                lg=q.get('lingua') or ''
                v=m.get((q['rp'],lg)) or m.get((q['rp'],''))
                if v is None:
                    for (p,l),vv in m.items():
                        if p==q['rp']:v=vv;break
                if v is None or not q.get('gabarito'):continue
                n+=1; ok+= v['g']==q['gabarito']
            if n and (melhor is None or ok/n>melhor[0]): melhor=(ok/n,cp,n,ok)
        if not melhor: rel.append((ano,ar,'sem prova'));continue
        tx,cp,n,ok=melhor; m=prov[cp]
        rel.append((ano,ar,cp,m[next(iter(m))]['cor'],f'{ok}/{n}'))
        if tx<.8: continue
        for q in qs:
            lg=q.get('lingua') or ''
            v=m.get((q['rp'],lg)) or m.get((q['rp'],''))
            if v is None:
                for (p,l),vv in m.items():
                    if p==q['rp']:v=vv;break
            if v and v['b'] is not None and v['g']==q['gabarito']:
                out[q['id']]=[round(v['b'],3),int(float(v['h'])) if v['h'] else 0,round(float(v['a']),3),round(float(v['c']),3)]
            elif v and v['h']:
                out[q['id']]=[None,int(float(v['h'])),None,None]
for r in rel: print(*r)
tot=sum(len(json.load(open(f'{PK}/enem-{a}.json'))['questoes']) for a in range(2009,2026))
cb=sum(1 for v in out.values() if v[0] is not None)
print('questões',tot,'com item',len(out),'com dificuldade',cb)
json.dump(out,open('/home/claude/enem-hub/dados/tri.json','w'),separators=(',',':'))

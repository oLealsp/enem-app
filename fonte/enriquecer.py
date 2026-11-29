"""Aplica a classificação v3 e os dados oficiais do INEP (TRI e habilidade) nos packs."""
import json,glob
r=json.load(open('/tmp/res3.json'));t=json.load(open('dados/tri.json'))
idx=json.load(open('packs/index.json'))
for f in sorted(glob.glob('packs/enem-20*.json')):
    d=json.load(open(f));n=0
    for q in d['questoes']:
        v=r.get(q['id'])
        if v:
            q['assunto'],disc,conf=v
            if q['area']!='LC' or disc: q['disciplina']=disc
            q['classificacao']={'metodo':'automatica','confianca':conf};n+=1
        else:
            q['assunto']=None;q['classificacao']=None
        p=t.get(q['id'])
        q.pop('tri',None);q.pop('habilidade',None)
        if p:
            if p[1]:q['habilidade']='H'+str(p[1])
            if p[0] is not None:q['tri']={'a':p[2],'b':p[0],'c':p[3]}
    d['versao']=3
    json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'))
    for it in idx:
        if it['arquivo']==f.split('/')[-1]:it['versao']=3;it['classificadas']=n
json.dump(idx,open('packs/index.json','w'),ensure_ascii=False)
print([(i['ano'],i['classificadas']) for i in idx])

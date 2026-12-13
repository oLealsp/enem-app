"""Passo 2 da conferência: aplica fonte/inep/gabaritos-inep.json aos pacotes de packs/.
- Toda questão casada com o INEP fica com conferencia.status "gabarito conferido com o INEP (microdados)".
- Gabarito diferente do INEP: vale o do INEP; o da transcrição fica em "gabaritoTranscrito".
- Item que o INEP anulou (gabarito X): anulada = true e "motivoAnulacao".
Sobe a versão de cada pacote alterado (quem já baixou recebe a atualização). Rodar de apps/enem/."""
import json, os

AQUI = os.path.dirname(os.path.abspath(__file__))
PACKS = os.path.join(AQUI, '..', '..', 'packs')
G = json.load(open(os.path.join(AQUI, 'gabaritos-inep.json'), encoding='utf-8'))
STATUS = 'gabarito conferido com o INEP (microdados)'
idx = json.load(open(os.path.join(PACKS, 'index.json'), encoding='utf-8'))
tot = {'conferidas': 0, 'corrigidas': 0, 'anuladas': 0}
for ano in range(2009, 2026):
    f = os.path.join(PACKS, f'enem-{ano}.json')
    d = json.load(open(f, encoding='utf-8'))
    mudou = 0
    for q in d['questoes']:
        o = G.get(q['id'])
        if not o or not o.get('g'):
            continue
        conf = {'status': STATUS, 'fonte': f"INEP, ITENS_PROVA_{ano} (prova {o['prova']})"}
        if o['g'] == 'X':
            if not q.get('anulada') or q.get('motivoAnulacao') != o.get('mot', 'Anulado pelo INEP'):
                q['anulada'] = True
                q['motivoAnulacao'] = o.get('mot') or 'Anulado pelo INEP'
                mudou += 1; tot['anuladas'] += 1
        elif q.get('gabarito') != o['g']:
            q.setdefault('gabaritoTranscrito', q.get('gabarito'))
            q['gabarito'] = o['g']
            mudou += 1; tot['corrigidas'] += 1
        if q.get('conferencia') != conf:
            q['conferencia'] = conf
            mudou += 1
        tot['conferidas'] += 1
    if mudou:
        d['versao'] = d['versao'] + 1
        for o in idx:
            if o['ano'] == ano:
                o['versao'] = d['versao']
        open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
    print(ano, mudou, 'mudanças, versão', d['versao'])
json.dump(idx, open(os.path.join(PACKS, 'index.json'), 'w'), ensure_ascii=False)
print(tot)

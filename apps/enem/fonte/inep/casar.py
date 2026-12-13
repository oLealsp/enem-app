"""Passo 1 da conferência: casa cada questão dos packs com o item oficial do INEP (ITENS_PROVA_AAAA.csv,
baixado por itens.py em /tmp/inep-itens) e grava o gabarito oficial em fonte/inep/gabaritos-inep.json.
Mesma lógica de casamento do casar_tri2.py: para cada área, escolhe a prova (cor) cujos gabaritos mais batem
pela posição; depois lê o gabarito oficial de cada questão. Rodar de apps/enem/: python3 fonte/inep/casar.py
Passo 2: python3 fonte/inep/aplicar.py"""
import csv, json, collections, io, os

AQUI = os.path.dirname(os.path.abspath(__file__))
PK = os.path.join(AQUI, '..', '..', 'packs'); IT = '/tmp/inep-itens'
out = {}; rel = []


def le(ano):
    b = open(f'{IT}/ITENS_PROVA_{ano}.csv', 'rb').read()
    try: t = b.decode('utf-8')
    except UnicodeDecodeError: t = b.decode('latin-1')
    return csv.DictReader(io.StringIO(t), delimiter=';')


for ano in range(2009, 2026):
    pack = json.load(open(f'{PK}/enem-{ano}.json'))
    prov = collections.defaultdict(dict); raw = []
    for r in le(ano):
        r = {k.upper(): v for k, v in r.items()}
        lg = {'0.0': 'ingles', '1.0': 'espanhol', '0': 'ingles', '1': 'espanhol'}.get(r.get('TP_LINGUA') or '', '')
        raw.append((r['CO_PROVA'], r['SG_AREA'], int(float(r['CO_POSICAO'])), lg,
                    dict(g=r['TX_GABARITO'], ar=r['SG_AREA'], ab=r.get('IN_ITEM_ABAN'), mot=r.get('TX_MOTIVO_ABAN'),
                         ad=r.get('IN_ITEM_ADAPTADO'), cor=r['TX_COR'], h=r.get('CO_HABILIDADE'))))
    mn = collections.defaultdict(lambda: 999); mx = collections.defaultdict(int)
    for cp, ar, p, lg, v in raw: mn[cp] = min(mn[cp], p); mx[cp] = max(mx[cp], p)
    for cp, ar, p, lg, v in raw:
        rp = p - mn[cp] + 1
        if ar == 'LC' and mx[cp] - mn[cp] == 49:
            if rp <= 5: lg = 'ingles'
            elif rp <= 10: rp -= 5; lg = 'espanhol'
            else: rp -= 5
        prov[cp][(rp, lg)] = v
    porArea = collections.defaultdict(list)
    for q in pack['questoes']: porArea[q['area']].append(q)
    for ar, qs in porArea.items():
        m0 = min(int(q['posicao']) for q in qs)
        for q in qs: q['rp'] = int(q['posicao']) - m0 + 1

    def item(m, q):
        lg = q.get('lingua') or ''
        v = m.get((q['rp'], lg)) or m.get((q['rp'], ''))
        if v is None:
            for (p, l), vv in m.items():
                if p == q['rp']: return vv
        return v

    for ar, qs in porArea.items():
        melhor = None
        for cp, m in prov.items():
            if not any(v['ar'] == ar for v in m.values()): continue
            if any(v['ad'] == '1' for v in m.values()): continue
            ok = n = 0
            for q in qs:
                v = item(m, q)
                if v is None or not q.get('gabarito'): continue
                n += 1; ok += v['g'] == q['gabarito']
            if n and (melhor is None or ok / n > melhor[0]): melhor = (ok / n, cp, n, ok)
        tx, cp, n, ok = melhor; m = prov[cp]
        rel.append((ano, ar, cp, f'{ok}/{n}'))
        for q in qs:
            v = item(m, q)
            out[q['id']] = dict(ano=ano, area=ar, inep=v['g'] if v else None, pack=q.get('gabarito'), anulada=bool(q.get('anulada')),
                                aban=(v or {}).get('ab'), mot=(v or {}).get('mot'), prova=cp, taxa=round(tx, 3),
                                lingua=q.get('lingua'), h=(v or {}).get('h'), hpack=q.get('habilidade'))

for r in rel:
    if not r[3].split('/')[0] == r[3].split('/')[1]: print(*r)
json.dump({k: {'g': v['inep'], 'prova': v['prova'], **({'mot': v['mot']} if v['inep'] == 'X' and v['mot'] else {})} for k, v in sorted(out.items())},
          open(os.path.join(AQUI, 'gabaritos-inep.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
c = collections.Counter()
for k, v in out.items():
    c['confere' if v['inep'] == v['pack'] else ('X' if v['inep'] == 'X' else ('sem item' if v['inep'] is None else 'difere'))] += 1
print(c)

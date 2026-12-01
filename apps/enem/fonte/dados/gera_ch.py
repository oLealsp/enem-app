import re
import json
D={};S={}
for i in range(1,6):
    g={};exec(open(f'fonte_ch{i}.py').read(),g);D.update(g['D']);S.update(g['S'])
g={};exec(open('fonte_saber.py').read(),g);S.update(g['S'])
V={
'Conceitos e Cultura':[['_rfgkVMOgYI','Introdução à História: fontes, tempo e método (História ao Quadrado)'],['ccX3BDu7B9k','O que são as fontes históricas? (Prof. Diego Oliveira)']],
'História Antiga e Medieval':[['-hZOmeW12iM','Antiguidade Oriental: Egito, Mesopotâmia, hebreus, fenícios e persas'],['9weu53jUEPw','Egito Antigo: aula completa (Débora Aladim)']],
'História Clássica':[['HI1RKfic_yE','A Grécia Antiga (Parabólica)'],['QNK9uTncolU','Roma Antiga: monarquia, república e império']],
'Baixa Idade Média':[['n55RNeKl_oc','Baixa Idade Média: crise do feudalismo e cultura medieval'],['6dqmWqmdqJk','Cruzadas: resumo (Débora Aladim)']],
'Formação dos Estados Modernos':[['BBk3z2_LShw','Absolutismo e mercantilismo'],['Z8sh6TR62pU','Mercantilismo e Antigo Regime']],
'Cultura e Sociedade na Idade Moderna':[['fxqxH5A3Ok8','Renascimento: aula completa (Débora Aladim)'],['4eHP0WBvU_4','Reforma Protestante e Contrarreforma (Débora Aladim)'],['1IChUwbKsOg','Iluminismo: resumo (Débora Aladim)']],
'Revolução Francesa e Industrial':[['ppInSLfkRWo','Revolução Francesa: aula completa (Débora Aladim)'],['eg47cCMcQr0','A Revolução Francesa em 5 minutos (Débora Aladim)']],
'História da América':[['mh8xlyNFPCI','Astecas e a chegada dos espanhóis (Débora Aladim)'],['VCXJJ7vBO9w','Independência dos Estados Unidos (Débora Aladim)'],['t9Xlntk-2Dg','Independência da América Espanhola (Brasil Escola)']],
'Brasil Colônia, Império e República':[['cuHddXfinDE','Toda a História do Brasil no ENEM: revisão (Débora Aladim)'],['I8sRO8QlN4c','Capitanias hereditárias e Brasil Colônia (Débora Aladim)'],['qqSRyVsbjXE','Escravidão no Brasil e Proclamação da República (Débora Aladim)'],['Vw4HGHDWMjs','República Velha']],
'Primeira e Segunda Guerra Mundial':[['Xi8Vj7aDcvg','Primeira Guerra Mundial: aula completa (Débora Aladim)'],['Mzb-TIfKeW0','Nazismo e fascismo: entreguerras (Débora Aladim)'],['75eeykQFbdU','Segunda Guerra Mundial: resumo (Débora Aladim)']],
'Era Vargas':[['jQU6Ojetq8M','Tudo sobre a Era Vargas (Débora Aladim)'],['am2tMD_Vnjc','Era Vargas em 5 minutos (Débora Aladim)']],
'Ditadura Militar':[['HGrq8Eit31E','Ditadura Militar no Brasil'],['e4NSULgBVqQ','Ditadura civil-militar brasileira (1964-1985): repressão e resistência']],
'Cultura afro-brasileira e indígena':[['UdcKVhu_ilk','História do racismo estrutural e ações afirmativas (Débora Aladim)'],['IdGJmVAunNQ','Revisão ENEM: história indígena e afro-brasileira']],
'Cidadania e direitos humanos':[['sH6Pvowg1U8','Cidadania e direitos humanos'],['n2UQY0_H6EM','Direitos civis, políticos e sociais: revisão ENEM']],
'Cartografia e leitura de mapas':[['LpNzFhdhx6Q','Cartografia, coordenadas e projeções em 36 minutos'],['tFDiM_gWgQ0','Fusos horários: como calcular (Prof. Silvester)'],['45kUHLsn_sk','Projeções cartográficas: Mercator e Peters (Prof. Silvester)']],
'Clima, vegetação e relevo do Brasil':[['qcL_-ysgkSQ','Climas do Brasil e massas de ar'],['hWt5ZnCWMjI','Domínios morfoclimáticos brasileiros (Prof. Silvester)']],
'Recursos naturais e impactos ambientais':[['M_e78kxShZ0','Problemas ambientais: aquecimento global, ilha de calor, El Niño'],['Ijxf5vvQgY4','Ilhas de calor, inversão térmica e chuva ácida no ENEM (Brasil Escola)']],
'Demografia':[['TcjV2vRkSJU','População brasileira e mundial, transição demográfica e teorias'],['v0l4W4IfroY','Demografia (Brasil Escola)']],
'Urbanização e problemas urbanos':[['HpaLKYnY3AQ','Urbanização brasileira: causas, consequências e problemas sociais'],['7emK3dowkA8','Problemas socioambientais urbanos no ENEM (Brasil Escola)']],
'Agropecuária e indústria no Brasil':[['08KFnMKDfoQ','Agropecuária e Revolução Verde'],['kBQ1yWf8oBE','Transformações no campo brasileiro']],
'Industrialização e revoluções industriais':[['9vivawWfsYc','Taylorismo, fordismo e toyotismo: aula completa (Diego Sperle)'],['fdpacDdLBXk','Modelos de organização industrial']],
'Energia, transportes e economia global':[['kgw_W0SmAac','Matriz energética e matriz elétrica brasileira (Prof. Rafael Barreto)'],['RUPoFIJHn-Y','Fontes de energia: fósseis, solar, eólica, nuclear']],
'Geopolítica e globalização':[['_fHo-xGtDh8','Multipolarização e globalização'],['WNDyCmznAnc','Geopolítica e globalização (Prof. Saulo Takami)']],
'Conhecimentos Gerais Antigos (Filosofia)':[['l63--vZ-OTU','A passagem do mito ao logos'],['gXaLBGQTkrw','Origem da filosofia']],
'Filosofia Pré-Socrática':[['j0BXieL1FF8','Pré-socráticos: Tales, Anaximandro, Heráclito, Pitágoras, Parmênides'],['4b9SIugMsUU','Ser e devir: Heráclito e Parmênides']],
'Pré-socráticos e Sócrates':[['fm2idwS8vk4','Método socrático: ironia e maiêutica'],['C1QSEap-sGY','Sócrates e os sofistas']],
'Platão e Aristóteles':[['qObxxc0LRNc','Platão e Aristóteles no ENEM (Brasil Escola)'],['HB1pWa58BaA','Diferenças entre Platão e Aristóteles']],
'Filosofia medieval (Santo Agostinho e Tomás de Aquino)':[['s01sHsaackc','Filosofia medieval: Agostinho e Tomás de Aquino'],['Ndyz7rVpLi4','Quadro comparativo: Agostinho x Tomás']],
'Filosofia moderna (Descartes, Kant, Rousseau)':[['8X8-sQOA0J0','Racionalistas x empiristas e Kant'],['GLgiS6tmvaw','Contrato social: Hobbes, Locke e Rousseau (Brasil Escola)']],
'Ética e moral':[['9j7hpfq5gIc','Ética filosófica: Aristóteles, Kant e Bentham'],['Ce3VhmF57D0','Ética e moral: definição e diferença']],
'Existencialismo, marxismo, niilismo':[['j9qIiUG9ZM4','Schopenhauer, Nietzsche e Sartre'],['g26I8ufn2xc','A filosofia existencialista (Parabólica)']],
'Surgimento da Sociologia':[['eaa0qDcI9II','Da filosofia social à Sociologia: Comte e o positivismo'],['ze7DKJpl4Ug','Auguste Comte: megarresumo']],
'Processo de Socialização':[['X-vLIpcF9Pw','Processo de socialização e instituições sociais'],['CWqYTyx80lI','Socialização e controle social']],
'Cultura e identidade':[['1OGgnqkMLH8','Cultura e Antropologia: revisão ENEM'],['884oTHBrImU','Etnocentrismo e relativismo cultural']],
'Teorias sociológicas (Durkheim, Weber, Marx)':[['s-i1R4VBCqI','Introdução aos clássicos: Durkheim, Weber e Marx'],['aNswDAe3Cfo','Sociologia ENEM 2026: indústria cultural, Marx, Weber e Durkheim']],
'Trabalho e produção':[['LQPffshbEvE','Mundo do trabalho e sociedade no ENEM (Brasil Escola)'],['2ifg2U8A9rI','O que é uberização do trabalho? (Ricardo Antunes)']],
'Estratificação social e desigualdade':[['Svn_UOtXQOc','Classes sociais, castas e estamentos (Brasil Escola)'],['d7BeCopGqP4','Desigualdade social e estratificação social']],
'Cidadania e democracia':[['WxRiN_PGOfI','Revisão de Sociologia: democracia (Se Liga no Enem)'],['-_Bu66AOmBg','Plebiscito e referendo: diferenças']],
'Movimentos sociais':[['gSk0JFYvi9o','Novos movimentos sociais (Brasil Escola)'],['N6FSOCflYMc','Movimentos sociais']],
}
assert set(V)==set(D),set(D)^set(V)
out={k:{'texto':re.sub(r'(?m)^  +- ','- ',D[k]),'videos':V[k]} for k in D}
json.dump(out,open('conteudos-CH.json','w'),ensure_ascii=False,indent=1)
t=json.load(open('trilha-ordem.json'))['areas']
todos=[c for ds in t.values() for l in ds.values() for c,_ in l]
falta=[c for c in todos if c not in S];extra=[c for c in S if c not in todos]
print('saber',len(S),'faltam',falta,'extras',extra)
json.dump({k:S[k] for k in todos if k in S},open('saber.json','w'),ensure_ascii=False)

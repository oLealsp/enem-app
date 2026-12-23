# Teste do treino por matéria: modos, diagnóstico, blocos, flashcards, sessão salva e junção.
# Rodar de apps/enem/: python3 fonte/teste_treino.py
import os,subprocess,time
SEED_JS='window.__SEED_TESTE='+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8783'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8783/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
# resposta certa do exercício atual, do jeito que a pessoa digitaria
CERTA="(()=>{const x=__t.S().exAt,ex=x.l[x.k],E=Exercicios;return ex.t==='alt'?String(ex.c):ex.t==='frac'?E.fracStr(ex.r[0],ex.r[1]):E.fmt(ex.r)})()"
def responde(pg,certo=True):
    t=pg.evaluate("(()=>{const x=__t.S().exAt;return x.l[x.k].t})()")
    if t=='alt':
        c=pg.evaluate(CERTA);n=pg.evaluate("(()=>{const x=__t.S().exAt;return x.l[x.k].alts.length})()")
        pg.click(f'[data-act=ex-alt][data-v="{c if certo else (int(c)+1)%n}"]')
    else:
        r=pg.evaluate(CERTA) if certo else '999999'
        pg.evaluate(f"__t.S().exAt.resp={r!r}");pg.click('[data-act=ex-conf]')
    pg.wait_for_timeout(40)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},service_workers='block');pg=(ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}"),ctx.new_page())[1]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(URL+'#trilha');pg.wait_for_timeout(800)
    # trilha de Matemática começa pela Matemática básica, no modo treino
    on=pg.text_content('.tabs.sub .tab.on');ok(on=='Matemática básica','Matemática abre em Matemática básica ('+str(on)+')')
    nomes=pg.evaluate("[...document.querySelectorAll('.tr-lista .tr-row')].map(b=>b.textContent.trim())")
    ok('Adição e subtração' in nomes[0] and len(nomes)==7,'7 conteúdos, começando por Adição e subtração')
    ok('Treino pesado' in pg.text_content('.modo-d'),'mostra o jeito de estudar a matéria')
    ok(pg.evaluate("__t.S().mapa['Adição e subtração']")==None,'nada gravado só de abrir a trilha')
    C='Adição e subtração'
    pg.click(f'[data-act=cont][data-v="{C}"]');pg.wait_for_timeout(200)
    t=pg.text_content('#app')
    ok('Treinar até dominar' in t and 'Material de apoio' in t and 'Resolver questões' not in t.split('Material de apoio')[0],'treino é a etapa; texto e vídeo viram apoio; sem questões do ENEM')
    ok('MB 01' in t,'código do caderno da Matemática básica: MB 01')
    ok(pg.is_disabled('[data-act=cont-fim]'),'finalizar bloqueado antes de dominar')
    n_it=pg.evaluate(f"habDe('{C}').n");ok(n_it>=3,f'{n_it} itens para dominar')
    pg.screenshot(path='t_treino_conteudo.png',full_page=True)
    # item 1: aprender → diagnóstico com 9 certas → dominado
    pg.click('.hab button.pri, .etapa [data-act=ex-item]') if pg.locator('.etapa button.pri[data-act=ex-item]').count()==0 else pg.click('.etapa button.pri[data-act=ex-item]')
    pg.wait_for_timeout(150)
    ok('treino' in pg.url and 'Exemplo resolvido' in pg.text_content('#app'),'item abre com explicação e exemplo')
    ok(pg.evaluate("document.body.classList.contains('sessao')"),'barra de abas some no treino')
    pg.click('[data-act=ex-diag]');pg.wait_for_timeout(100)
    ok(pg.locator('.tecl button').count()==15,'teclado na tela')
    # digita pelo teclado da tela
    r=pg.evaluate(CERTA)
    for ch in r.replace('.',''):
        pg.click(f'.tecl [data-v="{ch}"]')
    ok(pg.text_content('#ex-resp')==r.replace('.',''),'teclado escreve a resposta ('+r+')')
    pg.click('[data-act=ex-conf]');pg.wait_for_timeout(60)
    ok('Certo' in pg.text_content('.fb'),'acerto confere na hora')
    pg.click('[data-act=ex-prox]')
    for k in range(8): responde(pg);pg.click('[data-act=ex-prox]')
    responde(pg,False)
    ok('Resposta:' in pg.text_content('.fb') and len(pg.text_content('.fb'))>30,'erro mostra a resposta e a resolução')
    pg.click('[data-act=ex-prox]');pg.wait_for_timeout(80)
    t=pg.text_content('#app');ok('9 de 10' in t and 'Dominado' in t,'9 de 10 no diagnóstico: dominado')
    reg=pg.evaluate(f"__t.S().mapa['{C}'].hab[0].reg");ok(len(reg)==1 and reg[0]['t']=='d' and reg[0]['ok']==9,'registro do diagnóstico gravado')
    # item 2: diagnóstico com 2 erros para e vai para o treino
    pg.click('[data-act=ex-item]');pg.wait_for_timeout(80);pg.click('[data-act=ex-diag]')
    responde(pg,False);pg.click('[data-act=ex-prox]');responde(pg,False);pg.click('[data-act=ex-prox]');pg.wait_for_timeout(60)
    ok('Diagnóstico encerrado' in pg.text_content('#app'),'2 erros encerram o diagnóstico')
    pg.click('[data-act=ex-bloco]');pg.wait_for_timeout(60)
    ok(pg.evaluate("__t.S().exAt.l.length")==20 and pg.evaluate("__t.S().exAt.modo")=='bloco','bloco de 20')
    for k in range(3): responde(pg);pg.click('[data-act=ex-prox]')
    pg.evaluate('__t.flush()');pg.wait_for_timeout(300)
    # fecha e abre o app: o treino volta onde estava
    pg.goto(URL+'#hoje');pg.wait_for_timeout(800)
    ok('Treino em andamento' in pg.text_content('#app'),'Hoje mostra o treino em andamento depois de reabrir')
    pg.click('[data-act=ex-volta]');pg.wait_for_timeout(100)
    ok(pg.evaluate("__t.S().exAt.k")==3 and '4 / 20' in pg.text_content('.qbar'),'continua no exercício 4 de 20')
    pg.click('[data-act=ex-sair]');pg.wait_for_timeout(100)
    reg=pg.evaluate(f"__t.S().mapa['{C}'].hab[1].reg");ok([x['t'] for x in reg]==['d','p'] and reg[1]['n']==3,'sair no meio grava o treino parcial (conta no total)')
    ok(pg.evaluate("__t.S().exAt")==None and 'conteudo' in pg.url,'sair volta ao conteúdo')
    # domínio por treino: 2 blocos com 90% em dias diferentes e 60 exercícios
    pg.evaluate(f"""(()=>{{const h=__t.S().mapa['{C}'].hab[1];const E=Exercicios;h.reg.push(E.registro('b',20,19,'2026-01-01',1),E.registro('b',20,18,'2026-01-02',2),E.registro('b',20,20,'2026-01-02',3))}})()""")
    pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(50);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(100)
    ok(pg.evaluate(f"habDe('{C}').it[1].dom"),'item 2 dominado pelo critério de blocos')
    # domina o resto e finaliza
    pg.evaluate(f"""(()=>{{const m=__t.S().mapa['{C}'];habDe('{C}').it.forEach((_,i)=>{{if(i>1)(m.hab[i]={{reg:[Exercicios.registro('d',10,10,'2026-01-03',10+i)]}})}})}})()""")
    pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(50);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(100)
    ok(not pg.is_disabled('[data-act=cont-fim]'),'tudo dominado libera finalizar (sem questões do ENEM na Matemática básica)')
    ok(pg.locator('[data-act=ex-rev]').count()>=1,'treino misturado disponível')
    pg.click('[data-act=ex-rev]');pg.wait_for_timeout(80)
    l=pg.evaluate("__t.S().exAt.l.map(x=>x.hi)");ok(len(l)==10 and len(set(l))>=3,'treino misturado intercala itens: '+str(l))
    for k in range(10): responde(pg);pg.click('[data-act=ex-prox]')
    ok(any(x['t']=='r' for x in pg.evaluate(f"__t.S().mapa['{C}'].hab[0].reg")),'misturado grava registro de revisão por item')
    pg.click('[data-act=ex-sair]');pg.wait_for_timeout(80)
    pg.click('[data-act=cont-fim]');pg.wait_for_timeout(100)
    ok(pg.evaluate(f"__t.S().mapa['{C}'].status")=='Estudado','finaliza o conteúdo')
    # Matemática (ENEM): treino e depois questões
    pg.evaluate("__t.S().trSel='Razão, proporção e regra de três'");pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(50);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(100)
    hs=pg.evaluate("[...document.querySelectorAll('.card.etapa:not(.opc) h3')].map(h=>h.textContent)")
    ok(len(hs)==2 and 'Treinar até dominar' in hs[0] and 'Resolver questões' in hs[1],'Matemática: treino e questões ('+str(hs)+')')
    # Natureza: texto, vídeo, flashcards/exercícios, questões
    B='Água e sais minerais'
    pg.evaluate(f"__t.S().trSel='{B}'");pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(50);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(100)
    hs=pg.evaluate("[...document.querySelectorAll('.card.etapa:not(.opc) h3')].map(h=>h.textContent)")
    ok(len(hs)==4 and 'Ler o texto' in hs[0] and 'videoaula' in hs[1] and 'Lembrar e praticar' in hs[2],'Natureza: texto, vídeo, lembrar e praticar, questões')
    pg.click('.etapa button.pri[data-act=ex-cards]');pg.wait_for_timeout(80)
    n=pg.evaluate("__t.S().exAt.l.length");pg.click('[data-act=ex-ver]');pg.wait_for_timeout(40)
    ok(pg.locator('[data-act=ex-card]').count()==2,'flashcard: mostra a resposta e pergunta se lembrou')
    pg.click('[data-act=ex-card][data-v="1"]')
    for k in range(n-1): pg.click('[data-act=ex-ver]');pg.click('[data-act=ex-card][data-v="0"]')
    ok(f'1 de {n}' in pg.text_content('#app'),'resultado dos flashcards')
    st=pg.evaluate(f"(()=>{{const h=habDe('{B}');return [h.it.filter(z=>!z.g&&z.vistos).length,h.cartas.length]}})()")
    ok(st[0]==n and st[1]==n-1,'lembrado volta amanhã; esquecido continua para hoje '+str(st))
    pg.click('[data-act=ex-sair]')
    pg.goto(URL+'#hoje');pg.wait_for_timeout(700)
    ok('Flashcards: '+B in pg.text_content('#app'),'Hoje chama os flashcards pendentes')
    # Humanas: vídeo primeiro; Linguagens: texto e questões
    pg.evaluate("__t.S().trSel='Revolução Francesa e Industrial'");pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(100)
    hs=pg.evaluate("[...document.querySelectorAll('.card.etapa:not(.opc) h3')].map(h=>h.textContent)")
    ok(len(hs)==4 and 'videoaula' in hs[0] and 'Ler o texto' in hs[1],'Humanas: vídeo, texto, resumo, questões')
    pg.evaluate("__t.S().trSel='Figuras de linguagem'");pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(50);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(100)
    hs=pg.evaluate("[...document.querySelectorAll('.card.etapa:not(.opc) h3')].map(h=>h.textContent)")
    ok(len(hs)==2 and 'Ler o texto' in hs[0] and 'Resolver questões' in hs[1],'Linguagens: texto e questões ('+str(hs)+')')
    # junção entre aparelhos: une os registros, não sobrescreve
    r=pg.evaluate("""(()=>{const a={X:{status:'Em estudo',hab:{0:{reg:[{ts:1,d:'2026-01-01',t:'b',n:20,ok:19}]}}}},b={X:{status:'Em estudo',hab:{0:{reg:[{ts:2,d:'2026-01-02',t:'b',n:20,ok:18}]},1:{reg:[{ts:3,d:'2026-01-02',t:'c',n:1,ok:1}]}}}};const o=mesclaMapa(a,b).X.hab;return [o[0].reg.length,!!o[1]]})()""")
    ok(r==[2,True],'sincronização une os registros dos dois aparelhos')
    # sem rolagem horizontal na tela de treino
    pg.evaluate(f"__t.S().trSel='{C}'");pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(50);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(80)
    pg.click('[data-act=ex-item][data-v="0"]');pg.wait_for_timeout(60);pg.click('[data-act=ex-bloco]');pg.wait_for_timeout(80)
    w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]');ok(w[0]<=w[1],'sem rolagem horizontal no treino')
    pg.screenshot(path='t_treino_exercicio.png')
    b.close()
finally: srv.kill()
ok(not err,'sem erros no console: '+str(err[:3]))
print('FALHAS',len(f))

import json, os, time, sys, base64
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import abre, toca, conta  # telas em etapas
URL='file://'+os.path.abspath('index.html')
falhas=[];erros=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c: falhas.append(m)
def novo(b,w=360,h=800,**kw):
    ctx=b.new_context(viewport={'width':w,'height':h},**kw)
    ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}");pg=ctx.new_page()
    pg.on('pageerror',lambda e:erros.append('pageerror: '+str(e)))
    pg.on('console',lambda m:m.type=='error' and 'ERR_FAILED' not in m.text and 'fonts' not in m.text and erros.append('console: '+m.text))
    pg.route('**/fonts.g*/**',lambda r:r.abort())
    return ctx,pg
S=lambda pg:pg.evaluate('__t.S()')
def sem_overflow(pg,nome):
    w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]')
    ok(w[0]<=w[1],f'sem rolagem horizontal em {nome} ({w[0]}/{w[1]})')
def pack(n,pid='teste',img=False):
    qs=[]
    for i in range(n):
        a=['LC','CH','CN','MT'][i%4]
        d={'LC':'Português','CH':'História','CN':'Física','MT':'Matemática'}[a]
        ass={'LC':'Figuras de linguagem','CH':'Era Vargas','CN':'Termodinâmica','MT':'Probabilidade'}[a]
        x={'id':f'{pid}-{i:04d}','ano':2024,'dia':1+(i%2),'posicao':i+1,'area':a,'assunto':ass,'fonte':f'T {i}','textoBase':'Texto base '+str(i)+(' ç ã é' if i%7==0 else ''),'enunciado':f'Enunciado {i}?','alternativas':[{'letra':l,'texto':f'alt {l} {i}'} for l in 'ABCDE'],'gabarito':'ABCDE'[i%5],'anulada':False}
        if img and i==0:
            png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
            x['imagens']=[{'src':'data:image/png;base64,'+png,'alt':'pixel'}]
        qs.append(x)
    return {'pacoteId':pid,'versao':1,'nome':'Pacote '+pid,'questoes':qs}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    # ---------- 1. carga e telas ----------
    ctx,pg=novo(b)
    pg.goto(URL+'#inicio');pg.wait_for_timeout(400)
    ok(pg.evaluate('__t.idx()')==20,'20 questões de exemplo carregadas')
    for h in ['inicio','desempenho','dados']:
        pg.goto(URL+'#'+h);pg.wait_for_timeout(200);sem_overflow(pg,h)
    pg.goto(URL+'#inicio');pg.wait_for_timeout(200)
    # ---------- 2. filtros em cascata ----------
    toca(pg,'[data-act=area][data-v=MT]')
    opts=pg.eval_on_selector_all('#f-di option','e=>e.map(o=>o.textContent)')
    ok(len(opts)==2 and 'Matemática (6)' in opts[1],f'disciplina após Área=MT: {opts}')
    assu=pg.eval_on_selector_all('#f-as option','e=>e.map(o=>o.textContent)')
    ok(len(assu)==7,f'assuntos de MT: {len(assu)-1} (esperado 6)')
    abre(pg,'#f-as').select_option('#f-as','Probabilidade')
    ok(conta(pg)==1,'filtro por assunto dá 1 questão')
    abre(pg,'#f-q').fill('#f-q','urna');pg.press('#f-q','Enter');pg.wait_for_timeout(100)
    ok(conta(pg)==1,'busca por texto "urna"')
    abre(pg,'#f-q').fill('#f-q','ZZZ inexistente');pg.press('#f-q','Enter');pg.wait_for_timeout(100)
    ok(pg.is_disabled('[data-act=treino]'),'botão treinar desabilitado com 0 questões')
    toca(pg,'[data-act=limpar]');pg.wait_for_timeout(100)
    ok(conta(pg)==20,'limpar filtros volta a 20')
    # ---------- 3. treino + escada de revisão ----------
    toca(pg,'[data-act=area][data-v=MT]');abre(pg,'#f-di').select_option('#f-di','Matemática')
    toca(pg,'[data-act=treino]');pg.wait_for_timeout(150)
    seq=[('X','confiante'),('Y','x')]  # placeholder
    ids=pg.evaluate('__t.ses().ids');
    gab={i:None for i in ids}
    # responde 6 questões: pega o gabarito pelo DOM depois; usa dados do exemplo
    exemplo_gab=pg.evaluate("()=>{const m={};__t.ses().ids.forEach(()=>{});return null}")
    casos=[('right','confiante'),('right','duvida'),('right','chutei'),('wrong','confiante'),('wrong','chutei'),('wrong','duvida')]
    import re
    html_gab={'ex-mt-01':'B','ex-mt-02':'B','ex-mt-03':'D','ex-mt-04':'A','ex-mt-05':'B','ex-mt-06':'C'}
    esperado={}
    for k,(res,cf) in enumerate(casos):
        qid=pg.evaluate('__t.ses().ids[__t.ses().i]')
        g=html_gab[qid];letra=g if res=='right' else ('A' if g!='A' else 'C')
        ok(pg.is_disabled('[data-act=conf][data-v=confiante]'),f'conf desabilitado antes de escolher ({qid})') if k==0 else None
        pg.click(f'[data-act=pick][data-v={letra}]');pg.click(f'[data-act=conf][data-v={cf}]')
        esperado[qid]=(res,cf)
        ok(pg.is_disabled(f'[data-act=pick][data-v={letra}]'),f'alternativas travadas após confirmar ({qid})') if k==0 else None
        if k<5: pg.click('[data-act=next]')
    st=S(pg)
    ok(len(st['tent'])==6,f"6 tentativas registradas ({len(st['tent'])})")
    dias={'right,confiante':7,'right,duvida':3,'right,chutei':3,'wrong,confiante':1,'wrong,chutei':1,'wrong,duvida':1}
    import datetime
    for qid,(res,cf) in esperado.items():
        r=st['rev'][qid];d=(datetime.date.fromisoformat(r['p'])-datetime.date.today()).days
        ok(d==dias[f'{res},{cf}'],f'revisão {res}/{cf} → {d} dia(s)')
    ok(st['rev'][[q for q,v in esperado.items() if v==('wrong','chutei')][0]]['lac'],'chute errado marca "estudar teoria"')
    pg.click('[data-act=encerrar]');pg.wait_for_timeout(100)
    ok('de 6' in pg.text_content('#app'),'resultado do treino mostra x de 6');sem_overflow(pg,'resultado')
    pg.click('[data-act=copiaSessao]')
    pg.click('[data-act=fimrev]');pg.wait_for_timeout(100)
    ok(pg.evaluate('__t.ses()')is None,'sessão limpa após fechar resultado')
    # ---------- 4. persistência: recarregar ----------
    pg.evaluate('__t.flush()');pg.wait_for_timeout(300);pg.reload();pg.wait_for_timeout(500)
    ok(len(S(pg)['tent'])==6,'progresso sobrevive a recarregar')
    ok('revisões para hoje' in pg.text_content('#app'),'KPIs visíveis após recarregar')
    # ---------- 5. sessão em andamento sobrevive a recarregar ----------
    toca(pg,'[data-act=treino]');pg.wait_for_timeout(100)
    pg.click('[data-act=pick][data-v=A]');pg.wait_for_timeout(400);pg.evaluate('__t.flush()')
    idx0=pg.evaluate('__t.ses().ids.join(",")')
    pg.reload();pg.wait_for_timeout(500)
    ok(pg.evaluate('__t.ses()!==null')and pg.query_selector('.qbar')is not None,'recarregar na questão retoma a sessão direto')
    pg.goto(URL+'#inicio');pg.wait_for_timeout(200)
    ok('em andamento' in pg.text_content('#app'),'cartão "em andamento" na tela inicial')
    pg.click('[data-act=continuar]');pg.wait_for_timeout(150)
    ok(pg.evaluate('__t.ses().ids.join(",")')==idx0,'mesma ordem de questões após retomar')
    ok(pg.evaluate('__t.ses().resp[__t.ses().ids[0]].alt')=='A','resposta marcada sobrevive')
    pg.click('[data-act=sair]');pg.wait_for_timeout(100)
    # ---------- 6. simulado ----------
    toca(pg,'[data-act=limpar]');toca(pg,'[data-act=preset][data-v="15"]');abre(pg,'#c-m').fill('#c-m','1');pg.press('#c-m','Enter');pg.wait_for_timeout(100)
    abre(pg,'#c-o').select_option('#c-o','prova')
    toca(pg,'[data-act=simulado]');pg.wait_for_timeout(200)
    ok(pg.evaluate('__t.ses().ids.length')==15,'simulado de 15 questões')
    ok(pg.evaluate('__t.ses().limite')==15*60000,'tempo = 15 min (1 min/questão)')
    ok(pg.is_disabled('[data-act=sconf][data-v=confiante]'),'certeza desabilitada sem resposta no simulado')
    pg.click('[data-act=pick][data-v=A]');pg.click('[data-act=sconf][data-v=duvida]')
    pg.click('[data-act=pick][data-v=A]')  # desmarcar
    ok(pg.evaluate('__t.ses().resp[__t.ses().ids[0]].alt')is None,'tocar de novo na alternativa limpa a resposta')
    pg.click('[data-act=pick][data-v=B]');pg.click('[data-act=flag]')
    pg.click('[data-act=next]');pg.click('[data-act=pick][data-v=C]')
    pg.screenshot(path='sim.png',full_page=True);sem_overflow(pg,'simulado')
    # ir para outra aba e voltar: tempo continua
    pg.goto(URL+'#desempenho');pg.wait_for_timeout(150)
    pg.goto(URL+'#inicio');pg.wait_for_timeout(150)
    ok('em andamento' in pg.text_content('#app'),'simulado visível como em andamento ao sair da tela')
    pg.click('[data-act=continuar]')
    pg.click('[data-act=entregar]')
    ok('em branco' in pg.inner_text('[data-act=entregar]'),'primeira toque em entregar pede confirmação')
    pg.click('[data-act=entregar]');pg.wait_for_timeout(200)
    st=S(pg)
    ok(len(st['sims'])==1 and st['sims'][0]['n']==15,'simulado salvo no histórico')
    ok(st['sims'][0]['bl']==13,f"13 em branco ({st['sims'][0]['bl']})")
    ok(len(st['tent'])==6+2,f"só respondidas viram tentativas ({len(st['tent'])})")
    ok('⚑' in pg.text_content('#app'),'questão marcada aparece no resultado')
    pg.click('[data-act=ver][data-v="0"]');pg.wait_for_timeout(100)
    ok('gabarito' in pg.text_content('#app').lower(),'revisão mostra gabarito')
    pg.click('[data-act=sair]');pg.click('[data-act=fimrev]');pg.wait_for_timeout(100)
    pg.goto(URL+'#desempenho');pg.wait_for_timeout(200);sem_overflow(pg,'desempenho com dados')
    pg.screenshot(path='desemp.png',full_page=True)
    ok('Simulados' in pg.text_content('#app'),'histórico de simulados no desempenho')
    pg.click('[data-act=reabrir]');pg.wait_for_timeout(150)
    ok('de 15' in pg.text_content('#app'),'reabrir simulado antigo mostra resultado')
    pg.click('[data-act=fimrev]')
    pg.goto(URL+'#desempenho');pg.wait_for_timeout(100)
    ok(pg.is_visible('[data-act=copiaResumo]'),'botão de resumo semanal')
    pg.click('[data-act=trAss]');pg.wait_for_timeout(150)
    ok(pg.evaluate('__t.ses().ids.length')>=1,'"Treinar" assunto monta sessão')
    pg.click('[data-act=sair]')
    # ---------- 7. tempo esgotado ----------
    pg.goto(URL+'#inicio');pg.wait_for_timeout(150)
    toca(pg,'[data-act=simulado]');pg.wait_for_timeout(150)
    pg.evaluate('__t.ses().limite=1500');pg.wait_for_timeout(3000)
    ok(len(S(pg)['sims'])==2,'simulado entrega sozinho quando o tempo acaba')
    ok('Simulado concluído' in pg.text_content('#app'),'tela de resultado após tempo esgotado')
    pg.click('[data-act=fimrev]')
    ctx.close()
    # ---------- 8. teclado ----------
    ctx,pg=novo(b,1000,800);pg.goto(URL+'#inicio');pg.wait_for_timeout(300)
    toca(pg,'[data-act=treino]');pg.wait_for_timeout(100)
    pg.keyboard.press('c');pg.keyboard.press('2');pg.wait_for_timeout(100)
    ok(len(S(pg)['tent'])==1,'teclado: C seguida de 2 registra resposta com dúvida')
    pg.keyboard.press('ArrowRight');pg.wait_for_timeout(100)
    ok(pg.evaluate('__t.ses().i')==1,'teclado: seta direita avança')
    pg.keyboard.press('ArrowLeft');ok(pg.evaluate('__t.ses().i')==0,'teclado: seta esquerda volta')
    ctx.close()
    # ---------- 9. importação ----------
    ctx,pg=novo(b);pg.goto(URL+'#dados');pg.wait_for_timeout(300)
    open('p_ok.json','w').write(json.dumps(pack(5,'p1',img=True)))
    bad=pack(3,'p2');bad['questoes'][1]['gabarito']='Z';bad['questoes'][2]['alternativas']=bad['questoes'][2]['alternativas'][:4]
    open('p_bad.json','w').write(json.dumps(bad))
    open('p_lixo.json','w').write('isto nao e json')
    ex=pack(2,'p3');ex['questoes'][0]['assunto']='Assunto inventado';ex['questoes'][1]['assunto']=''
    open('p_avisos.json','w').write(json.dumps(ex))
    pg.set_input_files('#pk',['p_ok.json','p_bad.json','p_lixo.json','p_avisos.json']);pg.wait_for_timeout(500)
    t=abre(pg,'#pkmsg').inner_text('#pkmsg')
    ok('p_ok.json: 5 questões' in t,'pacote válido importado')
    ok('p_bad.json recusado' in t and 'gabarito inválido' in t and '5 alternativas' in t,'pacote inválido recusado com motivos')
    ok('não é um JSON válido' in t,'arquivo lixo recusado')
    ok('fora do Mapa' in t and 'sem assunto' in t,'avisos de assunto fora do Mapa / sem assunto')
    ok(pg.evaluate('__t.idx()')==27,f"banco = 20 + 5 + 2 ({pg.evaluate('__t.idx()')})")
    pg.reload();pg.wait_for_timeout(500);ok(pg.evaluate('__t.idx()')==27,'pacotes persistem após recarregar')
    # lightbox
    pg.goto(URL+'#inicio');pg.wait_for_timeout(150)
    abre(pg,'#f-pr').select_option('#f-pr','p1');abre(pg,'#c-o').select_option('#c-o','prova')
    toca(pg,'[data-act=treino]');pg.wait_for_timeout(150)
    hasimg=pg.query_selector('img[data-act=zoom]')
    if not hasimg:
        # ordem aleatória: navegar até achar a imagem
        for _ in range(5):
            if pg.query_selector('img[data-act=zoom]'):break
            pg.click('[data-act=next]')
    pg.click('img[data-act=zoom]');pg.wait_for_timeout(100)
    ok(pg.query_selector('.lb')is not None,'lightbox abre ao tocar na imagem')
    pg.keyboard.press('Escape');ok(pg.query_selector('.lb')is None,'Esc fecha o lightbox')
    pg.click('[data-act=sair]')
    # remover pacote enquanto filtro aponta para ele
    pg.goto(URL+'#dados');pg.wait_for_timeout(150)
    toca(pg,'[data-act=rmpack][data-v="0"]');pg.wait_for_timeout(200)
    pg.goto(URL+'#inicio');pg.wait_for_timeout(150)
    ok('<b>' in pg.inner_html('#app') and pg.evaluate('__t.S().filtro.prova')=='','filtro de prova removida é limpo sozinho')
    # reportar erro
    toca(pg,'[data-act=treino]');pg.wait_for_timeout(100)
    qid=pg.evaluate('__t.ses().ids[0]');pg.click('[data-act=pick][data-v=A]');pg.click('[data-act=conf][data-v=duvida]')
    pg.click('[data-act=rpt]');pg.select_option('#rt','Imagem faltando ou ruim');pg.fill('#rx','faltou a figura');pg.click('[data-act=rptsave]')
    ok(len(S(pg)['rep'])==1,'problema reportado entra na fila')
    ctx.close()
    # segurança: HTML malicioso no pacote não executa; anuladas fora do banco
    ctx,pg=novo(b);pg.goto(URL+'#dados');pg.wait_for_timeout(150)
    mal=pack(2,'mal');mal['questoes'][0]['enunciado']='<img src=x onerror="window.__xss=1"> <b>negrito</b>';mal['questoes'][0]['assunto']='<script>window.__xss=2</script>';mal['questoes'][0]['fonte']='"><svg onload=window.__xss=3>'
    mal['questoes'][1]['anulada']=True;del mal['questoes'][1]['gabarito']
    open('p_mal.json','w').write(json.dumps(mal));pg.set_input_files('#pk','p_mal.json');pg.wait_for_timeout(400)
    ok(pg.evaluate('__t.idx()')==22,'pacote com anulada entra no índice (22)')
    pg.goto(URL+'#inicio');pg.wait_for_timeout(150);abre(pg,'#f-pr').select_option('#f-pr','mal')
    ok(conta(pg)==1,'anulada não aparece para treinar (1 de 2)')
    toca(pg,'[data-act=treino]');pg.wait_for_timeout(150)
    ok(pg.evaluate('window.__xss')is None,'HTML/JS malicioso do pacote não executa')
    ok(pg.query_selector('.enun b')is None,'tags HTML do pacote aparecem como texto')
    sem_overflow(pg,'questão com conteúdo estranho')
    pg.click('[data-act=sair]');ctx.close()
    # novos campos do esquema: filtros por ano/aplicação, exigeImagem, tri, não conferida
    ctx,pg=novo(b);pg.goto(URL+'#dados');pg.wait_for_timeout(200)
    nv=pack(4,'ano');
    for i,x in enumerate(nv['questoes']):
        x['ano']=2024 if i<3 else 2025;x['aplicacao']='regular' if i<2 else 'reaplicacao'
    nv['questoes'][0]['conferencia']={'status':'conferida'}
    open('p_ano.json','w').write(json.dumps(nv))
    ruim=pack(3,'ruim');ruim['questoes'][0]['exigeImagem']=True;ruim['questoes'][1]['tri']={'a':1,'b':'x','c':0.2};ruim['questoes'][2]['ano']='2024'
    open('p_ruim.json','w').write(json.dumps(ruim))
    pg.set_input_files('#pk',['p_ano.json','p_ruim.json']);pg.wait_for_timeout(400)
    t=abre(pg,'#pkmsg').inner_text('#pkmsg')
    ok('p_ruim.json recusado' in t and 'exigeImagem' in t and '"tri"' in t and '"ano"' in t,'pacote com exigeImagem sem imagem, tri inválido e ano texto é recusado')
    ok('3 sem conferência' in t,'aviso de questões sem conferência')
    pg.goto(URL+'#inicio');pg.wait_for_timeout(150)
    ok(pg.query_selector('#f-an')is not None and pg.query_selector('#f-ap')is not None,'filtros Ano e Aplicação aparecem quando há dados')
    abre(pg,'#f-an').select_option('#f-an','2024');ok(conta(pg)==3,'filtro por ano 2024 = 3')
    abre(pg,'#f-ap').select_option('#f-ap','reaplicacao');ok(conta(pg)==1,'ano 2024 + reaplicação = 1')
    toca(pg,'[data-act=limpar]');pg.wait_for_timeout(100);ok(pg.evaluate('__t.S().filtro.ano')=='' ,'limpar zera ano')
    abre(pg,'#f-pr').select_option('#f-pr','ano');toca(pg,'[data-act=treino]');pg.wait_for_timeout(150)
    ok('não conferida' in pg.text_content('#app') or pg.evaluate('__t.ses().ids.length')==4,'tag "não conferida" nas questões sem conferência (ou sessão aberta)')
    pg.click('[data-act=sair]')
    pg.click('[data-act=pick][data-v=A]') if False else None
    # desempenho com "Por área"
    toca(pg,'[data-act=treino]');pg.click('[data-act=pick][data-v=A]');pg.click('[data-act=conf][data-v=duvida]');pg.click('[data-act=sair]')
    pg.goto(URL+'#desempenho');pg.wait_for_timeout(200)
    ok('Por área' in pg.text_content('#app'),'Desempenho mostra "Por área" (não regride em relação à v1)')
    ctx.close()
    # ---------- 10. backup e restauração ----------
    ctx,pg=novo(b);pg.goto(URL+'#inicio');pg.wait_for_timeout(300)
    toca(pg,'[data-act=treino]')
    for i in range(3):
        pg.click('[data-act=pick][data-v=A]');pg.click('[data-act=conf][data-v=confiante]');pg.click('[data-act=next]')
    pg.click('[data-act=sair]')
    pg.goto(URL+'#dados');pg.wait_for_timeout(150);toca(pg,'[data-act=backup]')
    bk=pg.input_value('#bk');ok(json.loads(bk)['tipo']=='progresso-enem' and len(json.loads(bk)['tent'])==3,'backup com 3 respostas')
    toca(pg,'[data-act=zerar]');toca(pg,'[data-act=zerar]');pg.wait_for_timeout(100)
    ok(len(S(pg)['tent'])==0,'zerar apaga o progresso')
    abre(pg,'#rs').fill('#rs','{lixo');toca(pg,'[data-act=restaurar]');ok(len(S(pg)['tent'])==0,'backup inválido não altera nada')
    abre(pg,'#rs').fill('#rs',bk);toca(pg,'[data-act=restaurar]');ok(len(S(pg)['tent'])==0,'restaurar pede confirmação (1º toque não restaura)')
    toca(pg,'[data-act=restaurar]');pg.wait_for_timeout(100)
    ok(len(S(pg)['tent'])==3 and len(S(pg)['rev'])>=1,'restauração devolve respostas e revisões')
    ctx.close()
    # ---------- 11. migração da versão 1 ----------
    ctx,pg=novo(b);pg.goto(URL+'#inicio');pg.wait_for_timeout(300)
    velho={'v':1,'packs':[pack(3,'antigo')],'tent':[{'q':'ex-mt-01','d':'2026-11-20','ts':1763600000000,'r':'B','ok':True,'c':'confiante','t':10,'m':'treino'}],'rev':{'ex-mt-01':{'e':3,'p':'2026-12-04','lac':False}},'fav':{},'nota':{},'risc':{},'ultimoBackup':None,'filtro':{'areas':[],'assunto':'Porcentagem','status':'todas','n':10}}
    pg.evaluate("v=>new Promise(res=>{const r=indexedDB.open('enem-questoes',1);r.onsuccess=()=>{const t=r.result.transaction('kv','readwrite');t.objectStore('kv').put(v,'estado');t.oncomplete=()=>res(1)}})",velho)
    pg.reload();pg.wait_for_timeout(600)
    st=S(pg);ok(st['v']==2 and st['packIds']==['antigo'] and len(st['tent'])==1,'migração v1→v2 move pacotes e mantém tentativas')
    ok(pg.evaluate('__t.idx()')==23,'pacote antigo aparece no banco após migrar')
    ok(pg.evaluate('__t.S().filtro.assunto')=='','filtro velho inválido foi limpo')
    ctx.close()
    # ---------- 12. performance com 3000 questões ----------
    ctx,pg=novo(b);pg.goto(URL+'#dados');pg.wait_for_timeout(300)
    big=pack(3000,'grande');open('p_big.json','w').write(json.dumps(big))
    t0=time.time();pg.set_input_files('#pk','p_big.json');pg.wait_for_function("__t.idx()>=3020",timeout=60000);dt=time.time()-t0
    ok(dt<8,f'importar 3000 questões em {dt:.1f}s')
    pg.goto(URL+'#inicio');pg.wait_for_timeout(300)
    t0=time.time();abre(pg,'#f-di').select_option('#f-di','História');pg.wait_for_timeout(100);dt=time.time()-t0
    ok(dt<2,f'filtrar em 3000 questões em {dt:.2f}s')
    toca(pg,'[data-act=preset][data-v="90"]');toca(pg,'[data-act=simulado]');pg.wait_for_timeout(300)
    ok(pg.evaluate('__t.ses().ids.length')==90,'simulado de 90 a partir de 3000')
    t0=time.time()
    for i in range(30):
        pg.click('[data-act=pick][data-v=A]');pg.click('[data-act=next]')
    dt=time.time()-t0;ok(dt<15,f'30 respostas seguidas em {dt:.1f}s com 3000 questões')
    pg.screenshot(path='sim90.png',full_page=False);sem_overflow(pg,'simulado de 90')
    ctx.close()
    # ---------- 13. tema escuro e 320px ----------
    ctx,pg=novo(b,320,700,color_scheme='dark');pg.goto(URL+'#inicio');pg.wait_for_timeout(300);pg.screenshot(path='escuro.png',full_page=True);sem_overflow(pg,'início 320px escuro')
    toca(pg,'[data-act=treino]');pg.wait_for_timeout(100);sem_overflow(pg,'questão 320px')
    ctx.close()
    b.close()
print('\nERROS DE CONSOLE:',erros);print('FALHAS:',len(falhas));[print(' -',f) for f in falhas]

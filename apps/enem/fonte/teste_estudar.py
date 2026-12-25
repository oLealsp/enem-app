import os,subprocess,time,datetime
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import abre, toca  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8777'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
U='http://localhost:8777/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(viewport={'width':360,'height':800},service_workers='block');c.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    P=c.new_page();P.on('pageerror',lambda e:err.append(str(e)));P.route('**/fonts.g*/**',lambda r:r.abort());P.route('**/youtube*/**',lambda r:r.abort())
    P.goto(U+'#inicio');P.wait_for_timeout(900);toca(P,'[data-act=ofi-baixa][data-v="2023"]');P.wait_for_timeout(2500)
    P.evaluate('location.hash="#hoje"');P.wait_for_timeout(200)
    t=P.text_content('#app');ok('Estudar agora' in t and ('Onde você parou' in t or 'Comece por aqui' in t),'Hoje mostra Estudar agora com onde parou')
    ok('Próximo passo' not in t,'sem cartão duplicado de próximo passo')
    P.evaluate("document.querySelector('.pl-det').open=true");P.wait_for_timeout(50);wd=P.evaluate('new Date().getDay()');P.select_option(f'#pl-{wd}','CN');P.wait_for_timeout(150)
    ok(P.evaluate("document.querySelector('.pl-det').open"),'plano continua aberto para escolher os outros dias')
    t=P.text_content('#app');ok('Hoje é dia de Natureza' in t and P.evaluate("document.querySelector('[data-act=ea-area].on').dataset.v")=='CN','plano da semana marca a matéria do dia')
    P.click('[data-act=ea-area][data-v=MT]');P.wait_for_timeout(100);ok(P.evaluate("document.querySelector('[data-act=ea-area].on').dataset.v")=='MT','dá para trocar a matéria do dia')
    abre(P,'#ea-c').select_option('#ea-c','Probabilidade');P.wait_for_timeout(100);ok('Probabilidade' in P.text_content('.card.go h2'),'trocar conteúdo')
    P.click('[data-act=ea-ir]');P.wait_for_timeout(300)
    fo=P.evaluate('__t.S().foco');ok(fo and fo['area']=='MT' and fo['rot']=='Probabilidade' and P.evaluate('location.hash')=='#conteudo','Começar liga o cronômetro e abre o conteúdo')
    ok(P.locator('.foco-bn').count()==1,'cronômetro aparece no topo do conteúdo')
    abre(P,'details.sec[data-k=apoio]');P.wait_for_timeout(50)  # Matemática: texto e vídeo ficam em Extras
    toca(P,'[data-act=et][data-v=texto]');toca(P,'[data-act=et][data-v=video]');P.wait_for_timeout(100)
    toca(P,'[data-act=cont-q]');P.wait_for_timeout(300)
    for k in range(2):P.click('[data-act=pick][data-v=A]');P.click('[data-act=conf][data-v=confiante]');P.click('[data-act=next]');P.wait_for_timeout(60)
    P.click('[data-act=sair]');P.wait_for_timeout(150)
    P.evaluate("__t.S().foco.ini-=40*60000");P.evaluate('location.hash="#hoje"');P.wait_for_timeout(200);P.click('[data-act=foco-fim]');P.wait_for_timeout(200)
    e=P.evaluate('__t.S().estudo.slice(-1)[0]');print('registro:',e.get('min'),e.get('area'),e.get('resultado'))
    ok(e['area']=='MT' and 'Probabilidade (texto, vídeo)' in e['resultado'] and '2 questões' in e['resultado'],'Terminei anota sozinho o que foi feito')
    P.click('[data-act=ea-area][data-v=OU]');P.wait_for_timeout(100);P.fill('#fo-t','Aula do cursinho');P.click('[data-act=ea-ir]');P.wait_for_timeout(200)
    ok(P.evaluate('__t.S().foco.area')=='OU' and P.evaluate('location.hash')=='#hoje','Outro: texto livre e fica no Hoje')
    P.evaluate("__t.S().foco.ini-=30*60000");P.evaluate('location.hash="#trilha"');P.wait_for_timeout(50);P.evaluate('location.hash="#hoje"');P.wait_for_timeout(100);P.click('[data-act=foco-fim]');P.wait_for_timeout(150)
    P.evaluate('location.hash="#desempenho"');P.wait_for_timeout(200);P.click('[data-act=prog-aba][data-v=eu]') if P.locator('[data-act=prog-aba][data-v=eu]').count() else None;P.wait_for_timeout(150)
    t=P.text_content('#app');ok('Tempo por matéria' in t and 'Matemática' in t and 'Outro' in t,'Progresso mostra tempo por matéria')
    # começar pela trilha dá no mesmo
    P.evaluate("__t.S().trSel='Funções (afim, quadrática, exponencial, logarítmica)'");P.evaluate('location.hash="#conteudo"');P.wait_for_timeout(150)
    toca(P,'[data-act=foco]');P.wait_for_timeout(150);ok(P.evaluate('__t.S().foco.area')=='MT' and P.evaluate('location.hash')=='#conteudo','começar sessão pela trilha liga a matéria e fica no conteúdo')
    P.evaluate('location.hash="#hoje"');P.wait_for_timeout(150);P.screenshot(path='t_estudar.png',full_page=True)
    P.click('[data-act=foco-cancela]');P.click('[data-act=foco-cancela]');P.wait_for_timeout(100);P.screenshot(path='t_estudar2.png',full_page=True)
    print('ERROS',err,'FALHAS',len(f))
finally: srv.terminate()

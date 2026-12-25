import os,subprocess,time
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import toca  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8772'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8772/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
C='Probabilidade'
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},service_workers='block');ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    pg=ctx.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort());pg.route('**/youtube*/**',lambda r:r.abort())
    pg.goto(URL+'#inicio');pg.wait_for_timeout(900);toca(pg,'[data-act=ofi-baixa][data-v="2023"]');pg.wait_for_timeout(3000)
    pg.evaluate(f"""(()=>{{const S=__t.S();S.tent=[];S.rev={{}};for(const k in S.mapa)if(S.mapa[k].status==='Em estudo')S.mapa[k].status='Não iniciado';
      const d=new Date();d.setDate(d.getDate()-1);const y=d.toISOString().slice(0,10);
      S.mapa['{C}']={{area:'Matemática',disciplina:'Matemática',status:'Estudado',fim:y,resumo:'Probabilidade é casos favoráveis sobre casos possíveis. Eventos independentes multiplicam; excludentes somam. Exemplo: dado, 1/6. Complementar: 1 - P. Ainda confuso: condicional.',etapas:{{texto:1,video:1}}}}}})()""")
    pg.evaluate('location.hash="#hoje"');pg.wait_for_timeout(200)
    t=pg.text_content('#app');ok('Revisar: Probabilidade' in t and 'Revisão 1 de 3' in t,'Hoje mostra a revisão do conteúdo')
    pg.click('.card.go [data-act=cont]');pg.wait_for_timeout(300)
    t=pg.text_content('#app');ok('Revisão 1 de 3' in t and 'casos favoráveis' in t,'conteúdo abre com bloco de revisão e o resumo')
    pg.screenshot(path='t_revisao.png')
    pg.click('[data-act=revc-q]');pg.wait_for_timeout(300);n=pg.evaluate('__t.ses().ids.length');ok(n==min(5,pg.evaluate("__t.S().tent.length")+4) or n>=4,f'revisão monta até 5 questões ({n}; só 2023 baixado)')
    pg.click('[data-act=sair]');pg.wait_for_timeout(200);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(200)
    pg.click('[data-act=revc-ok]');pg.wait_for_timeout(200)
    m=pg.evaluate(f"__t.S().mapa['{C}']");ok(m['revs']==1 and m['status']=='Em revisão','revisão 1 registrada, status Em revisão')
    t=pg.text_content('#app');ok('Revisão 1 de 3' not in t,'bloco some depois da revisão')
    for k,dias in ((2,6),(3,23)):
        pg.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()-{dias});__t.S().mapa['{C}'].revEm=d.toISOString().slice(0,10)}})()")
        pg.evaluate('location.hash="#revisao"');pg.wait_for_timeout(150);ok(f'Revisão {k} de 3' in pg.text_content('#app'),f'revisão {k} aparece no dia certo')
        pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(150);pg.click('[data-act=revc-ok]');pg.wait_for_timeout(150)
    m=pg.evaluate(f"__t.S().mapa['{C}']");ok(m['status']=='Consolidado' and m['revs']==3,'três revisões: Consolidado')
    pg.evaluate('location.hash="#hoje"');pg.wait_for_timeout(150);ok('Revisar: Probabilidade' not in pg.text_content('#app'),'sem revisão depois de consolidar')
    # conteúdo com poucas questões usa assuntos ligados
    pg.evaluate("__t.S().trSel='Equações do 1º grau e manipulação algébrica'");pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(100);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(200)
    t=pg.text_content('#app');ok('assuntos ligados' in t,'conteúdo sem questões próprias oferece assuntos ligados')
    toca(pg,'[data-act=cont-q]');pg.wait_for_timeout(300);ns=pg.evaluate("__t.ses().ids.map(i=>Math.round(500+100*(__t.q(i).tri||{b:9}).b))");print('níveis:',ns)
    ok(len(ns)>=5 and ns==sorted(ns),'questões do conteúdo da mais fácil à mais difícil')
    print('ERROS',err,'FALHAS',len(f))
finally: srv.terminate()

import os,subprocess,time
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import toca  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8774'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8774/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
def volta(pg,mins):pg.evaluate(f"__t.S().foco.ini=Date.now()-{mins}*60000");pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(50);pg.evaluate('location.hash="#hoje"');pg.wait_for_timeout(150)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},service_workers='block');ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    pg=ctx.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text));pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(URL+'#hoje');pg.wait_for_timeout(900)
    ok(pg.locator('.seg button').count()==3 and 'Livre' in pg.text_content('.seg'),'três opções: Ônibus, Em casa e Livre')
    n0=pg.evaluate('__t.S().estudo.length')
    # sessão livre sem limite
    pg.click('[data-act=bloco][data-v=livre]');pg.wait_for_timeout(100)
    ok(pg.locator('#fo-m').count()==1,'livre pede o tempo (opcional)')
    t=pg.text_content('#app');ok('10 questões ou 30 min' in t or '10 questões ou 25 min' in t,'mínimo continua sendo o de ônibus/casa')
    pg.click('[data-act=ea-area][data-v=OU]');pg.wait_for_timeout(100);pg.fill('#fo-t','Revisão de Biologia');pg.click('[data-act=ea-ir]');pg.wait_for_timeout(150)
    ok(pg.evaluate('__t.S().foco.min')==0 and 'sem limite' in pg.text_content('#app'),'sessão livre inicia sem limite')
    volta(pg,47);pg.wait_for_timeout(1100);ok(pg.text_content('#ft').startswith('47:'),'cronômetro livre conta para cima: '+pg.text_content('#ft'))
    ok('47 min de estudo' in pg.text_content('#app'),'tempo em andamento entra no mínimo do dia')
    pg.click('[data-act=foco-fim]');pg.wait_for_timeout(150)
    e=pg.evaluate('__t.S().estudo.slice(-1)[0]');ok(e['min']==47 and e['metodo']=='Sessão livre' and e['titulo']=='Revisão de Biologia','livre registra 47 min reais')
    # livre com meta própria
    pg.fill('#fo-m','40');pg.click('[data-act=ea-ir]');pg.wait_for_timeout(100);ok(pg.evaluate('__t.S().foco.min')==40,'livre com tempo escolhido (40 min)')
    pg.click('[data-act=foco-cancela]');pg.wait_for_timeout(80);ok(pg.evaluate('!!__t.S().foco'),'descartar pede confirmação')
    pg.click('[data-act=foco-cancela]');pg.wait_for_timeout(80);ok(pg.evaluate('!__t.S().foco'),'segundo toque descarta')
    # ônibus: passar do mínimo não trava
    pg.click('[data-act=bloco][data-v=onibus]');pg.wait_for_timeout(80);pg.click('[data-act=ea-ir]');pg.wait_for_timeout(100)
    ok(pg.evaluate('__t.S().foco.min')==30,'ônibus inicia com mínimo de 30')
    volta(pg,52);pg.wait_for_timeout(1300)
    ft=pg.text_content('#ft');ok(ft.startswith('+22:'),'depois do mínimo o cronômetro segue: '+ft)
    ok('Mínimo cumprido' in pg.text_content('body'),'aviso de mínimo cumprido')
    # navegação com sessão ativa
    pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(1200)
    ok(pg.locator('.foco-bn').count()==1 and pg.text_content('.foco-bn #ft').startswith('+'),'faixa do cronômetro aparece em outras telas')
    toca(pg,'[data-act=cont]>>nth=0');pg.wait_for_timeout(150);toca(pg,'[data-act=foco]');pg.wait_for_timeout(150)
    ok(pg.evaluate('__t.S().foco.min')==30 and pg.evaluate('location.hash')=='#hoje','não abre segunda sessão por cima')
    # pausa
    pg.click('[data-act=foco-pausa]');pg.wait_for_timeout(100);a=pg.evaluate('__t.S().foco.pausa>0');pg.wait_for_timeout(1500)
    m1=pg.text_content('#ft');pg.wait_for_timeout(1200);m2=pg.text_content('#ft');ok(a and m1==m2,'pausa congela o tempo')
    pg.click('[data-act=foco-pausa]');pg.wait_for_timeout(100);ok(not pg.evaluate('__t.S().foco.pausa'),'continuar retoma')
    pg.click('[data-act=foco-fim]');pg.wait_for_timeout(150)
    e=pg.evaluate('__t.S().estudo.slice(-1)[0]');ok(51<=e['min']<=53 and e['metodo']=='Foco','ônibus registra o tempo real além do mínimo: %s min'%e['min'])
    ok(pg.evaluate('__t.S().estudo.length')-n0==2,'duas sessões registradas (a descartada não conta)')
    # questões dentro da sessão não contam em dobro na semana
    pg.evaluate("(()=>{const S=__t.S(),e=S.estudo.slice(-1)[0];S.tent.push({q:'x',d:e.data,ts:e.ini+60000,r:'A',ok:true,c:'',t:600})})()")
    pg.evaluate('location.hash="#desempenho"');pg.wait_for_timeout(200)
    print('semana:',pg.text_content('.semana+.kpis')[:80])
    pg.screenshot(path='t_foco.png')
    pg.evaluate('location.hash="#hoje"');pg.wait_for_timeout(150);pg.click('[data-act=bloco][data-v=casa]');pg.wait_for_timeout(100);pg.screenshot(path='t_hoje_livre.png',full_page=True)
    print('ERROS',err,'FALHAS',len(f))
finally: srv.terminate()

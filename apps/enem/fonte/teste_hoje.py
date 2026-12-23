import os,json
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import abre  # telas em etapas
URL='file://'+os.path.abspath('index.html');f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':800},device_scale_factor=2);pg=(ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}"),ctx.new_page())[1]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(URL);pg.wait_for_timeout(400)
    ok('Estudar agora' in pg.text_content('#app'),'abre direto na tela Hoje')
    S=pg.evaluate('__t.S()')
    ok(len(S['estudo'])==4 and len(S['lac'])==3 and len(S['mapa'])>=30,'dados do Notion carregados (4 sessões, 3 lacunas, mapa)')
    ok('próxima etapa' in pg.text_content('#app').lower(),'sem revisões, prioriza o conteúdo da trilha em estudo')
    pg.evaluate("Object.values(__t.S().mapa).forEach(m=>{if(m.status==='Em estudo')m.status='Estudado'})");pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(100);pg.evaluate('location.hash="#hoje"');pg.wait_for_timeout(200)
    ok('Lacuna' in pg.text_content('#app'),'sem conteúdo em estudo, mostra a lacuna aberta')
    pg.screenshot(path='h_hoje.png')
    pg.click('[data-act=foco]');pg.wait_for_timeout(300)
    ok(pg.query_selector('#ft') is not None and 'Estudando' in pg.text_content('#app'),'foco inicia com timer')
    pg.reload();pg.wait_for_timeout(400)
    ok(pg.query_selector('#ft') is not None,'foco sobrevive a recarregar')
    pg.click('[data-act=foco-fim]');pg.wait_for_timeout(200)
    S=pg.evaluate('__t.S()');ok(len(S['estudo'])==5 and S['estudo'][-1]['metodo']=='Foco','terminar registra sessão')
    ok('1 min' in pg.text_content('#app') or '1 min de foco' in pg.text_content('#app'),'mínimo de hoje mostra minutos')
    pg.click('[data-act=lac-ok]');pg.wait_for_timeout(200)
    ok(pg.evaluate('__t.S().lac.filter(l=>l.status!="Resolvida").length')==2,'marcar lacuna como resolvida')
    pg.click('[data-act=bloco][data-v=casa]');ok('25 min' in pg.text_content('#app'),'bloco Em casa = 25 min')
    pg.goto(URL+'#dados');pg.wait_for_timeout(200);abre(pg,'#perfil').fill('#perfil','Rafa');pg.goto(URL+'#hoje');pg.wait_for_timeout(200)
    ok('Olá, Rafa' in pg.text_content('#app'),'nome do perfil aparece')
    w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]');ok(w[0]<=w[1],'sem rolagem horizontal')
    pg.screenshot(path='h_hoje2.png')
    b.close()
print('ERROS',err,'FALHAS',len(f))

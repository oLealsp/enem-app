# Canais de referência: Física → Universo Narrado, Biologia → Biologia com Samuel Cunha. Rodar de apps/enem/: python3 fonte/teste_canais.py
import os
from urllib.parse import unquote
SEED_JS='window.__SEED_TESTE='+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
URL='file://'+os.path.abspath('index.html');f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
def abre(pg,c):
    pg.evaluate(f"__t.S().trSel={c!r};location.hash='#hoje'");pg.wait_for_timeout(80);pg.evaluate("location.hash='#conteudo'");pg.wait_for_timeout(250)
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844})
    ctx.add_init_script(SEED_JS+"try{localStorage.setItem('quem','adm')}catch(e){}")
    pg=ctx.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort());pg.route('**/youtube*/**',lambda r:r.abort())
    pg.goto(URL+'#hoje');pg.wait_for_timeout(700)
    abre(pg,'Cinemática (MRU, MRUV)')
    a=pg.query_selector('.ref-canal a');h=a.get_attribute('href') if a else ''
    ok(a is not None and '@UniversoNarrado/search?query=' in h and 'cinem' in unquote(h).lower(),'Física: botão do Universo Narrado pesquisando o tema ('+unquote(h)[-40:]+')')
    ok('Universo Narrado' in pg.text_content('.ref-canal'),'Física: Universo Narrado aparece como referência principal')
    pg.locator('.ref-canal').scroll_into_view_if_needed();pg.screenshot(path='t_canal_fisica.png')
    abre(pg,'Imunologia')
    h=pg.get_attribute('.ref-canal a','href') or ''
    ok('UCdLt2OhiWNLRsGNF-0DE4-A/search?query=' in h,'Biologia: botão do canal do Samuel Cunha')
    src=pg.get_attribute('.vid iframe','src') or ''
    ok('pJnPe3M013w' in src and 'Samuel Cunha' in pg.text_content('#app'),'Biologia: a primeira aula é a do Samuel Cunha')
    ok(pg.locator('[data-act=vid-troca]').count()==1,'as aulas antigas continuam como alternativa (Outra aula)')
    abre(pg,'Química orgânica (funções, reações, hidrocarbonetos)')
    ok(pg.query_selector('.ref-canal') is None,'Química: sem canal de referência (nada muda)')
    w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]');ok(w[0]<=w[1],'conteúdo sem rolagem horizontal')
    b.close()
print('ERROS',err,'FALHAS',len(f))

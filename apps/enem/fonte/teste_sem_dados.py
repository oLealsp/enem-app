# Garante que o app publicado não traz dados pessoais: quem abre pela primeira vez começa vazio.
import os
from playwright.sync_api import sync_playwright
URL='file://'+os.path.abspath('index.html');f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
html=open('index.html',encoding='utf-8').read()
ok('Notion Diário' not in html and 'Notion Dúvidas' not in html and 'Notion Mapa' not in html,'index.html sem dados exportados do Notion')
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':800})
    ctx.add_init_script("try{localStorage.setItem('quem','adm')}catch(e){}");pg=ctx.new_page()
    pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(URL+'#hoje');pg.wait_for_timeout(500)
    S=pg.evaluate('__t.S()')
    ok(S['estudo']==[] and S['lac']==[],'primeira abertura sem diário nem lacunas')
    ok(not any(m.get('inicio') for m in S['mapa'].values()),'trilha sem progresso pré-carregado')
    ok('Estudar agora' in pg.text_content('#app'),'tela Hoje abre normalmente')
    for h in ['hoje','trilha','questoes','desempenho','dados']:
        pg.evaluate(f'location.hash="#{h}"');pg.wait_for_timeout(200)
        w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]');ok(w[0]<=w[1],f'#{h} sem rolagem horizontal')
    b.close()
print('ERROS',err,'FALHAS',len(f))

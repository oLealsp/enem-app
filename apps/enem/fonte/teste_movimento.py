# Animações da Trilha (shared/movimento.*): só visual, os dados continuam iguais. Rodar de apps/enem/: python3 fonte/teste_movimento.py
import os,subprocess,time
SEED_JS='window.__SEED_TESTE='+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import abre, toca  # telas em etapas
RAIZ=os.path.abspath(os.path.join(os.getcwd(),'..','..'))  # servidor na raiz do repositório, para achar ../../shared/
srv=subprocess.Popen(['python3','-m','http.server','8771'],cwd=RAIZ,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8771/apps/enem/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
def contexto(b,**kw):
    ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block',**kw)
    ctx.add_init_script(SEED_JS+"try{localStorage.setItem('quem','adm')}catch(e){}")
    pg=ctx.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text));pg.route('**/fonts.g*/**',lambda r:r.abort())
    return ctx,pg
def sessao(pg):
    pg.goto(URL+'#inicio');pg.wait_for_timeout(900);toca(pg,'[data-act=ofi-baixa][data-v="2023"]');pg.wait_for_timeout(3000)
    pg.goto(URL+'#hoje');pg.wait_for_timeout(500)
    pg.click('[data-act=ea-area][data-v=MT]');pg.wait_for_timeout(100);abre(pg,'#ea-c').select_option('#ea-c','Números inteiros, racionais, irracionais');pg.wait_for_timeout(100);pg.click('[data-act=ea-ir]');pg.wait_for_timeout(300)
    abre(pg,'details.sec[data-k=apoio]');pg.wait_for_timeout(50)  # Matemática: texto e vídeo ficam em Extras
    toca(pg,'[data-act=et][data-v=texto]');toca(pg,'[data-act=et][data-v=video]');pg.wait_for_timeout(100)
    toca(pg,'[data-act=cont-q]');pg.wait_for_timeout(300)
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    ctx,pg=contexto(b);sessao(pg)
    ok(pg.evaluate('!!window.AtlasMovimento'),'peça de animações carregada')
    pg.click('[data-act=pick][data-v=A]');pg.wait_for_timeout(60)
    ok(pg.evaluate("!!document.querySelector('.alt.mv-pop')"),'alternativa marcada dá um pulo')
    pg.click('[data-act=conf][data-v=confiante]');pg.wait_for_timeout(100)
    ok(pg.evaluate('__t.S().tent.length')>=1,'a resposta é registrada normalmente')
    pg.click('[data-act=encerrar]');pg.wait_for_timeout(80)
    ok(pg.evaluate("document.querySelectorAll('.mv-confete').length")>=10,'fim da sessão: celebração discreta')
    pg.wait_for_timeout(1500);ok(pg.evaluate("!document.querySelector('.mv-confete')"),'o confete some sozinho')
    pg.evaluate("location.hash='#trilha'");pg.wait_for_timeout(50)
    ok(pg.evaluate("document.querySelector('#app').classList.contains('mv-seq')"),'trocar de tela: cartões entram em sequência')
    pg.evaluate("location.hash='#dados'");pg.wait_for_timeout(300)
    ok(pg.is_checked('#vibOn'),'Dados › Perfil e toque: vibração começa ligada')
    abre(pg,'#vibOn').uncheck('#vibOn');ok(pg.evaluate("localStorage.getItem('atlas:vibrar')")=='0','desligar a vibração fica guardado')
    w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]');ok(w[0]<=w[1],'Dados sem rolagem horizontal')
    ctx.close()
    ctx,pg=contexto(b,reduced_motion='reduce');sessao(pg)
    pg.click('[data-act=pick][data-v=B]');pg.click('[data-act=conf][data-v=confiante]');pg.wait_for_timeout(100)
    pg.click('[data-act=encerrar]');pg.wait_for_timeout(80)
    ok(pg.evaluate("!document.querySelector('.mv-confete')") and pg.evaluate('__t.S().tent.length')>=1,'reduzir movimento: sem confete, resposta registrada igual')
    ctx.close();b.close()
finally:
  srv.terminate()
print('ERROS',err,'FALHAS',len(f))

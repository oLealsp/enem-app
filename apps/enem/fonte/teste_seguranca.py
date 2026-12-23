# Segurança dos dados da Trilha: nada se perde. Rodar de apps/enem/: python3 fonte/teste_seguranca.py
import os
SEED_JS='window.__SEED_TESTE='+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import toca  # telas em etapas
URL='file://'+os.path.abspath('index.html');f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
COPIAS="new Promise(r=>{const q=indexedDB.open('enem-questoes',1);q.onsuccess=()=>{const g=q.result.transaction('kv').objectStore('kv').get('copias');g.onsuccess=()=>r(g.result||[])}})"
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844})
    ctx.add_init_script(SEED_JS+"try{localStorage.setItem('quem','adm')}catch(e){}")
    pg=ctx.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(URL+'#hoje');pg.wait_for_timeout(700)
    c=pg.evaluate(COPIAS)
    ok(len(c)==1 and len(c[0]['dados']['estudo'])==4,'ao abrir, guarda a cópia do dia com o progresso')
    pg.reload();pg.wait_for_timeout(600)
    ok(len(pg.evaluate(COPIAS))==1,'só uma cópia por dia')
    # zerar guarda uma cópia antes; restaurar devolve tudo
    pg.evaluate("__t.S().tent.push({q:'x',d:'2026-12-01',ts:1,r:'A',ok:true,c:'confiante',t:5,m:'treino'})");antes=pg.evaluate('__t.S().tent.length');pg.evaluate("location.hash='#dados'");pg.wait_for_timeout(300)
    toca(pg,'[data-act=zerar]');pg.wait_for_timeout(200);toca(pg,'[data-act=zerar]');pg.wait_for_timeout(400)
    ok(pg.evaluate('__t.S().tent.length')==0,'zerar apaga as respostas')
    c=pg.evaluate(COPIAS)
    ok(any(x.get('rot')=='antes de zerar' for x in c),'antes de zerar, o estado vira cópia')
    pg.evaluate("location.hash='#hoje'");pg.wait_for_timeout(100);pg.evaluate("location.hash='#dados'");pg.wait_for_timeout(300)
    i=[k for k,x in enumerate(c) if x.get('rot')=='antes de zerar'][0]
    pg.once('dialog',lambda d:d.accept());toca(pg,f'[data-act=rest-copia][data-v="{i}"]');pg.wait_for_timeout(500)
    ok(pg.evaluate('__t.S().tent.length')==antes and antes>=1,'restaurar a cópia devolve todas as respostas apagadas (%d)'%antes)
    # versão nova: aviso, sem recarregar sozinho
    pg.evaluate("window.__marca=1;avisoVersao()");pg.wait_for_timeout(300)
    ok(pg.evaluate('window.__marca')==1 and pg.is_visible('#nova-versao'),'versão nova mostra aviso e não recarrega sozinha')
    b.close()
print('ERROS',err,'FALHAS',len(f))

# Teste dos níveis, da dica, da resolução nova e dos visuais do treino (08/12/2026).
# Rodar de apps/enem/: python3 fonte/teste_niveis.py
import os,subprocess,time
SEED_JS='window.__SEED_TESTE='+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import toca  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8784'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8784/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
CERTA="(()=>{const x=__t.S().exAt,ex=x.l[x.k],E=Exercicios;return ex.t==='alt'?String(ex.c):ex.t==='frac'?E.fracStr(ex.r[0],ex.r[1]):E.fmt(ex.r,8)})()"
def responde(pg,certo=True):
    t=pg.evaluate("(()=>{const x=__t.S().exAt;return x.l[x.k].t})()")
    if t=='alt':
        c=pg.evaluate(CERTA);n=pg.evaluate("(()=>{const x=__t.S().exAt;return x.l[x.k].alts.length})()")
        pg.click(f'[data-act=ex-alt][data-v="{c if certo else (int(c)+1)%n}"]')
    else:
        r=pg.evaluate(CERTA) if certo else '999999'
        pg.evaluate(f"__t.S().exAt.resp={r!r}");pg.click('[data-act=ex-conf]')
    pg.wait_for_timeout(40)
NV="__t.S().exAt.l[__t.S().exAt.k].nv"
C='Números inteiros, racionais, irracionais'
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},service_workers='block');pg=(ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}"),ctx.new_page())[1]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text and err.append(m.text))
    pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(URL+'#trilha');pg.wait_for_timeout(800)
    pg.evaluate(f"(()=>{{__t.S().trSel={C!r};location.hash='#conteudo';render()}})()");pg.wait_for_timeout(200)
    ok('3 níveis' in pg.text_content('#app'),'cartão do treino explica os níveis')
    # item 3 (localizar na reta): explorador com controle deslizante
    toca(pg,'[data-act=ex-item][data-v="3"]');pg.wait_for_timeout(150)
    ok(pg.locator('.vis.vis-int input[type=range]').count()==2,'Aprender mostra o explorador com 2 controles')
    antes=pg.text_content('.vis .vis-leg')
    pg.locator('.vis input[type=range]').first.fill('5');pg.wait_for_timeout(60)
    depois=pg.text_content('.vis .vis-leg')
    ok(antes!=depois and 'Começa em 5' in depois,'mexer no controle muda a legenda ('+depois[:40]+')')
    ok(pg.evaluate("__t.S().exAt.modo")=='aprender','controle não sai da tela')
    pg.click('[data-act=ex-sair]');pg.wait_for_timeout(100)
    # item 0: diagnóstico começa no nível 2, dica, sobe para o 3
    pg.evaluate(f"(()=>{{__t.S().trSel={C!r};location.hash='#conteudo';render()}})()");pg.wait_for_timeout(100)
    toca(pg,'[data-act=ex-item][data-v="0"]');pg.wait_for_timeout(100)
    ok(pg.locator('.vis svg').count()>=1,'Aprender de "classificar" mostra os conjuntos')
    pg.click('[data-act=ex-diag]');pg.wait_for_timeout(100)
    ok(pg.evaluate(NV)==2 and 'Nível 2' in pg.text_content('.ex-nv'),'diagnóstico começa no nível 2')
    pg.click('[data-act=ex-dica]');pg.wait_for_timeout(50)
    ok(pg.locator('.ex-dica').count()==1 and len(pg.text_content('.ex-dica'))>10,'dica aparece antes de responder')
    responde(pg,False)
    t=pg.text_content('.fb')
    ok('Como pensar' in t.upper().title() or 'COMO PENSAR' in t.upper(),'erro mostra "Como pensar"')
    ok(pg.locator('.res-alt').count()>=4 and pg.locator('.res-alt.voce').count()==1,'mostra o porquê de cada alternativa e marca a sua')
    ok(pg.locator('.fb .vis svg').count()>=1,'resolução tem desenho')
    pg.click('[data-act=ex-prox]');pg.wait_for_timeout(60)
    for k in range(3): responde(pg);pg.click('[data-act=ex-prox]') if k<2 else None
    ok('Subiu' in pg.text_content('.fb'),'avisa que o nível subiu')
    pg.click('[data-act=ex-prox]');pg.wait_for_timeout(60)
    ok(pg.evaluate(NV)==3 and 'ENEM' in pg.text_content('.ex-nv'),'depois de 3 acertos seguidos, nível 3')
    for k in range(6): responde(pg);pg.click('[data-act=ex-prox]');pg.wait_for_timeout(30)
    reg=pg.evaluate(f"__t.S().mapa[{C!r}].hab[0].reg")
    ok(len(reg)==1 and reg[0]['t']=='d' and reg[0].get('n3')==6 and reg[0]['ok']==9,'registro do diagnóstico com n3 (acertos no nível 3): '+str(reg))
    ok('Dominado' in pg.text_content('#app'),'9 de 10 com 6 no nível 3: dominado')
    pg.click('[data-act=ex-sair]');pg.wait_for_timeout(100)
    # bloco: começa no 1; frações empilhadas aparecem desenhadas
    pg.evaluate(f"(()=>{{__t.S().trSel={C!r};location.hash='#conteudo';render()}})()");pg.wait_for_timeout(100)
    toca(pg,'[data-act=ex-item][data-v="2"]');pg.wait_for_timeout(100);pg.click('[data-act=ex-bloco]');pg.wait_for_timeout(100)
    ok(pg.evaluate(NV)==1,'bloco começa no nível 1')
    achou=False
    for k in range(12):
        if pg.locator('.ex-p .fr, .ex-alt .fr').count(): achou=True;break
        responde(pg);pg.click('[data-act=ex-prox]');pg.wait_for_timeout(30)
    ok(achou,'fração aparece empilhada no enunciado')
    pg.screenshot(path='t_niveis_bloco.png',full_page=True)
    # treino antigo em andamento (sem nv0, exercícios sem nível) continua funcionando
    pg.evaluate("(()=>{const S=__t.S();S.exAt={c:'Adição e subtração',i:0,modo:'bloco',l:Exercicios.lista('soma',20,3),k:0,res:[],resp:'',ini:Date.now()};location.hash='#treino';render()})()");pg.wait_for_timeout(100)
    responde(pg);pg.click('[data-act=ex-prox]');pg.wait_for_timeout(50)
    ok(pg.evaluate("__t.S().exAt.k")==1,'treino antigo em andamento segue normalmente')
    ok(pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"),'sem rolagem horizontal')
    ok(not err,'sem erros no console: '+str(err))
    b.close()
finally:
  srv.terminate()
print('FALHAS',len(f))

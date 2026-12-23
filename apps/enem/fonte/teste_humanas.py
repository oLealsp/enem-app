import os,subprocess,time,json
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import abre  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8783'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},service_workers='block');c.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    P=c.new_page();P.on('pageerror',lambda e:err.append(str(e)));P.route('**/youtube*/**',lambda r:r.abort());P.route('**/fonts.g*/**',lambda r:r.abort())
    P.goto('http://localhost:8783/index.html#hoje');P.wait_for_timeout(900)
    nomes=P.evaluate("Object.keys(SABER)") if False else None
    C='História Antiga e Medieval'
    P.evaluate(f"__t.S().trSel={json.dumps(C)}");P.evaluate('location.hash="#conteudo"');P.wait_for_timeout(300)
    t=P.text_content('#app')
    ok('O que você vai aprender' in t and 'Código de Hamurabi' in t,'roteiro aparece no conteúdo')
    ok('Mesopotâmia (entre os rios' in t,'texto de Humanas aparece')
    ok(P.locator('iframe').count()>=1 or 'Abrir no YouTube' in t,'vídeo aparece')
    abre(P,'[data-act=sab]').locator('[data-act=sab]').nth(0).click();P.wait_for_timeout(150);P.locator('[data-act=sab]').nth(2).click();P.wait_for_timeout(150)
    ok('2/6' in P.text_content('.saber h4'),'marcar itens conta 2/6')
    P.locator('[data-act=sab]').nth(2).click();P.wait_for_timeout(150)
    ok('1/6' in P.text_content('.saber h4'),'desmarcar funciona')
    P.wait_for_timeout(600);P.reload();P.wait_for_timeout(1200);P.evaluate(f"__t.S().trSel={json.dumps(C)}");P.evaluate('location.hash="#conteudo"');P.wait_for_timeout(300)
    ok('1/6' in P.text_content('.saber h4'),'marcação continua após reabrir')
    ok('roteiro: cada item' in P.text_content('#app'),'resumo cita o roteiro')
    P.screenshot(path='/tmp/ch1.png',full_page=False)
    # todos os 122 conteúdos abrem sem erro
    nomes=P.evaluate("Object.keys(__t.S().mapa).length>=0 && [...document.querySelectorAll('x')].length===0")
    todos=json.load(open('dados/saber.json'))
    ruins=[]
    for n in todos:
        P.evaluate(f"__t.S().trSel={json.dumps(n)};location.hash='#x';location.hash='#conteudo'");P.wait_for_timeout(40)
        if P.locator('.saber, .hab-l').count()==0: ruins.append(n)
    ok(not ruins,'roteiro (ou itens de treino) em todos os %d conteúdos %s'%(len(todos),ruins[:3]))
    sem=[n for n in json.load(open('dados/conteudos-CH.json'))]
    P.evaluate(f"__t.S().trSel={json.dumps('Revolução Francesa e Industrial')};location.hash='#x';location.hash='#conteudo'");P.wait_for_timeout(200)
    abre(P,'.txt-c')
    P.locator('.txt-c').scroll_into_view_if_needed();P.screenshot(path='/tmp/ch2.png',full_page=False)
    # merge
    r=P.evaluate("mesclaMapa({a:{sab:{0:5,1:-9}}},{a:{sab:{0:-7,1:8,2:3}}}).a.sab")
    ok(r=={'0':-7,'1':-9,'2':3},'mescla do roteiro entre aparelhos usa a marcação mais recente %s'%r)
finally:srv.kill()
print('ERROS',err,'FALHAS',len(f))

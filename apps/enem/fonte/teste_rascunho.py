import os,subprocess,time,json
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8779'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
U='http://localhost:8779/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
C='Números inteiros, racionais, irracionais'
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(viewport={'width':360,'height':800},service_workers='block');c.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    P=c.new_page();P.on('pageerror',lambda e:err.append(str(e)));P.route('**/fonts.g*/**',lambda r:r.abort());P.route('**/youtube*/**',lambda r:r.abort())
    P.goto(U+'#inicio');P.wait_for_timeout(900)
    for a in ('2014','2011'):P.click(f'[data-act=ofi-baixa][data-v="{a}"]');P.wait_for_timeout(2500)
    P.evaluate(f"__t.S().trSel={json.dumps(C)}");P.evaluate('location.hash="#conteudo"');P.wait_for_timeout(200)
    P.evaluate("document.querySelector('details.apoio').open=true");P.wait_for_timeout(50);  # Matemática: resumo fica no Material de apoio
    P.click('#rs-t');P.keyboard.type('Naturais servem para contar, inteiros incluem negativos')
    P.evaluate('document.activeElement.blur()');P.evaluate('location.hash="#hoje"');P.wait_for_timeout(200);P.evaluate('location.hash="#conteudo"');P.wait_for_timeout(200)
    ok('Naturais servem' in P.input_value('#rs-t'),'texto continua depois de sair da tela sem salvar')
    ok('rascunho guardado' in P.text_content('#app'),'avisa que é rascunho')
    P.wait_for_timeout(800);P.reload();P.wait_for_timeout(1500);P.evaluate(f"__t.S().trSel={json.dumps(C)}");P.evaluate('location.hash="#conteudo"');P.wait_for_timeout(300)
    ok('Naturais servem' in P.input_value('#rs-t'),'texto continua depois de fechar e abrir o app')
    P.evaluate("document.querySelector('details.apoio').open=true");P.wait_for_timeout(50)
    P.fill('#rs-t','x'*90);P.click('[data-act=rs]');P.wait_for_timeout(200)
    ok(P.evaluate(f"__t.S().mapa[{json.dumps(C)}].resumo")=='x'*90 and not (P.evaluate(f"(__t.S().rasc||{{}})[{json.dumps(C)}]")),'salvar grava o resumo e limpa o rascunho')
    lst=P.evaluate("(()=>{const L=new Set();return 1})()")
    n=P.evaluate("['enem2014-174','enem2011-136'].map(id=>!!(__t.porId?__t.porId(id):null))")
    ok(P.evaluate("__t.LIST().length>300&&!__t.LIST().some(x=>x.id==='enem2014-174'||x.id==='enem2011-136')"),'questões sem figura saem dos treinos (%d no banco)'%P.evaluate("__t.LIST().length"))
    ok(P.evaluate("__t.q('enem2014-174')._inc.length>5"),'questão continua marcada como incompleta')
    print('erros',err)
finally:srv.kill()
print('FALHAS',len(f))

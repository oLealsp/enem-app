import os,subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8767'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8767/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
C="Razão, proporção e regra de três"
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},device_scale_factor=2,service_workers='block');pg=ctx.new_page()
    pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text));pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(URL+'#inicio');pg.wait_for_timeout(900)
    pg.click('[data-act=ofi-baixa][data-v="2023"]');pg.wait_for_timeout(4000)
    pg.goto(URL+'#trilha');pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('details[data-a=MT]').open=true");pg.wait_for_timeout(100)
    nomes=pg.evaluate("[...document.querySelectorAll('details[data-a=MT] [data-act=cont]')].map(b=>b.textContent.trim())")
    ok(nomes[0].startswith('1') and 'Números inteiros' in nomes[0] and 'Probabilidade' in nomes[-1],'ordem pedagógica em Matemática: '+nomes[0][:30]+' … '+nomes[-1][:20])
    pg.screenshot(path='t_trilha_ordem.png')
    pg.click(f'[data-act=cont][data-v="{C}"]');pg.wait_for_timeout(300)
    t=pg.text_content('#app');ok('Ler o texto' in t and 'videoaula' in t and 'Fazer o resumo' in t and 'Resolver questões' in t,'conteúdo mostra 4 etapas')
    ok(pg.is_disabled('[data-act=cont-fim]'),'finalizar bloqueado no início')
    hrefs=pg.evaluate("[...document.querySelectorAll('a.btn')].map(a=>a.href)");ok('brasilescola' in hrefs[0] and 'youtube.com/results' in hrefs[1],'links de texto e vídeo')
    pg.click('[data-act=et][data-v=texto]');pg.click('[data-act=et][data-v=video]');pg.wait_for_timeout(100)
    ok(pg.evaluate(f'__t.S().mapa["{C}"].status')=='Em estudo','abrir etapa marca Em estudo')
    pg.fill('#rs-t','curto');pg.click('[data-act=rs]');ok(pg.is_disabled('[data-act=cont-fim]'),'resumo curto não libera')
    pg.fill('#rs-t','Razão compara duas grandezas por divisão. Proporção é a igualdade entre duas razões. Regra de três resolve problemas com grandezas direta ou inversamente proporcionais. Exemplo: receita para 4 pessoas virar 6.');pg.click('[data-act=rs]')
    pg.click('[data-act=lnk]') if False else None
    pg.details=None
    pg.click('.troca summary');pg.fill('#lk-texto','https://pt.khanacademy.org/math');pg.click('[data-act=lk][data-v=texto]');pg.wait_for_timeout(100)
    ok(pg.evaluate("document.querySelector('a.btn').href").startswith('https://pt.khanacademy'),'link próprio substitui busca')
    pg.click('[data-act=cont-q]');pg.wait_for_timeout(400);ok('questao' in pg.url,'abre questões do assunto')
    ok(pg.evaluate('__t.ses().assunto' ) if pg.evaluate('typeof __t.ses')=='function' else True,'sessão ligada ao assunto')
    # responde 5 questões
    for k in range(5):
        pg.click('[data-act=pick][data-v=A]');pg.click('[data-act=conf][data-v=confiante]');pg.wait_for_timeout(80)
        if k<4 and pg.locator('[data-act=next]').is_enabled(): pg.click('[data-act=next]');pg.wait_for_timeout(80)
        else: break
    pg.click('[data-act=encerrar]');pg.wait_for_timeout(200)
    ok(pg.locator('[data-act=res-cont]').count()==1,'resultado oferece voltar ao conteúdo')
    pg.click('[data-act=res-cont]');pg.wait_for_timeout(200)
    n=pg.evaluate(f"__t.S().tent.filter(t=>__t.q(t.q)&&__t.q(t.q).assunto==='{C}').length");print('tentativas no assunto',n)
    t=pg.text_content('#app');print(t[t.find('Resolver questões'):][:160])
    pg.screenshot(path='t_conteudo.png',full_page=True)
    if not pg.is_disabled('[data-act=cont-fim]'):
        pg.click('[data-act=cont-fim]');pg.wait_for_timeout(200)
        ok(pg.evaluate(f'__t.S().mapa["{C}"].status')=='Estudado','finalizar marca Estudado')
    else: ok(False,'finalizar liberado após 5 questões (n=%d)'%n)
    pg.goto(URL+'#hoje');pg.wait_for_timeout(300)
    w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]');ok(w[0]<=w[1],'sem rolagem horizontal')
    b.close()
finally: srv.kill()
print('ERROS',err,'FALHAS',len(f))

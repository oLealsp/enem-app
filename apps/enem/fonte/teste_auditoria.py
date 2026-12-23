import os,subprocess,time,json
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8771'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8771/index.html';err=[];achados=[]
AUD="""(()=>{const W=innerWidth,o=[];
 if(document.documentElement.scrollWidth>W+1)o.push('overflow-x '+document.documentElement.scrollWidth);
 const peq=[];document.querySelectorAll('button,a,input,select,summary,[role=tab]').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(e).visibility=='hidden')return;
  if(r.right>W+1)o.push('fora da tela: '+(e.textContent||e.id||e.tagName).trim().slice(0,30));
  if((r.height<40||r.width<40)&&e.type!=='checkbox'&&e.type!=='radio')peq.push((e.textContent||e.getAttribute('aria-label')||e.id||e.tagName).trim().slice(0,22)+' '+Math.round(r.width)+'x'+Math.round(r.height))});
 if(peq.length)o.push('alvos <40px ('+peq.length+'): '+peq.slice(0,8).join(' | '));
 const mini=[];document.querySelectorAll('#app *').forEach(e=>{if(e.children.length||!e.textContent.trim())return;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<12.5)mini.push(e.textContent.trim().slice(0,18)+' '+fs)});
 if(mini.length)o.push('texto <13px ('+mini.length+'): '+mini.slice(0,6).join(' | '));
 return o})()"""
def aud(pg,nome):
    pg.wait_for_timeout(250);r=pg.evaluate(AUD)
    for x in r: achados.append(nome+': '+x)
    pg.screenshot(path=f'aud_{nome}.png',full_page=True)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':780},device_scale_factor=1,service_workers='block')
    ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    pg=ctx.new_page();pg.on('pageerror',lambda e:err.append('pageerror '+str(e)));pg.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and err.append(m.text));pg.route('**/fonts.g*/**',lambda r:r.abort());pg.route('**/youtube*/**',lambda r:r.abort())
    pg.goto(URL+'#inicio');pg.wait_for_timeout(900)
    for a in ('2023','2022','2019'):
        pg.click(f'[data-act=ofi-baixa][data-v="{a}"]');pg.wait_for_timeout(2500)
    for r in ('hoje','trilha','inicio','desempenho','dados'):
        pg.evaluate(f'location.hash="#{r}"');aud(pg,r)
    # trilha: todas as áreas e disciplinas abrem
    pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(200)
    for ar in pg.evaluate("[...document.querySelectorAll('[data-act=tr-area]')].map(b=>b.dataset.v)"):
        pg.click(f'[data-act=tr-area][data-v="{ar}"]');pg.wait_for_timeout(120)
        for d in pg.evaluate("[...document.querySelectorAll('[data-act=tr-disc]')].map(b=>b.dataset.v)"):
            pg.click(f'[data-act=tr-disc][data-v="{d}"]');pg.wait_for_timeout(80)
            n=pg.locator('.tr-lista .tr-row').count()
            if n==0: achados.append(f'trilha {ar}/{d}: sem conteúdos')
    print('apos loop',pg.url,err[-3:],pg.text_content('#app')[:200])
    # conteúdo sem texto próprio (fallback)
    pg.evaluate('location.hash="#trilha"');pg.wait_for_timeout(100)
    areas=pg.evaluate("[...document.querySelectorAll('[data-act=tr-area]')].map(b=>b.dataset.v)")
    pg.click(f'[data-act=tr-area][data-v="{areas[-1]}"]');pg.wait_for_timeout(100)
    pg.locator('.tr-lista .tr-row').first.click();pg.wait_for_timeout(300);aud(pg,'conteudo_outra_area')
    # treino completo com cada situação
    pg.evaluate('location.hash="#inicio"');pg.wait_for_timeout(200)
    pg.click('[data-act=treino]');pg.wait_for_timeout(300);aud(pg,'questao_treino')
    for k in range(6):
        pg.click('[data-act=pick][data-v=B]');pg.click('[data-act=conf][data-v=duvida]' if k%2 else '[data-act=conf][data-v=confiante]');pg.wait_for_timeout(60)
        if k==0: aud(pg,'questao_corrigida')
        pg.click('[data-act=next]');pg.wait_for_timeout(60)
    pg.click('[data-act=encerrar]');pg.wait_for_timeout(200);aud(pg,'resultado_treino')
    pg.click('[data-act=fimrev]');pg.wait_for_timeout(200)
    for st in ('erradas','frageis','chutes','favoritas','revisao','ineditas','todas'):
        pg.evaluate('location.hash="#inicio"');pg.wait_for_timeout(80);pg.click(f'[data-act=status][data-v={st}]');pg.wait_for_timeout(80)
    # simulado mini: reload no meio mantém sessão
    pg.click('[data-act=preset][data-v="15"]');pg.wait_for_timeout(80);pg.click('[data-act=simulado]');pg.wait_for_timeout(300);aud(pg,'simulado')
    for k in range(5):
        pg.click('[data-act=pick][data-v=C]');pg.click('[data-act=next]');pg.wait_for_timeout(50)
    pg.reload();pg.wait_for_timeout(1200)
    pg.evaluate('location.hash="#inicio"');pg.wait_for_timeout(200)
    if pg.locator('[data-act=continuar]').count()==0: achados.append('simulado: sessão perdida após recarregar')
    else:
        pg.click('[data-act=continuar]');pg.wait_for_timeout(200)
        nr=pg.evaluate("Object.values(__t.ses().resp).filter(v=>v.alt).length") if pg.evaluate("typeof __t!='undefined'&&typeof __t.ses=='function'") else -1
        if nr not in (5,-1): achados.append(f'simulado: respostas perdidas após recarregar ({nr})')
    pg.click('[data-act=entregar]');pg.click('[data-act=entregar]');pg.wait_for_timeout(300);aud(pg,'resultado_simulado')
    sims=pg.evaluate("__t.S().sims.length");
    if sims!=1: achados.append(f'simulado registrado {sims} vezes')
    pg.evaluate('location.hash="#desempenho"');aud(pg,'desempenho_cheio')
    pg.click('[data-act=prog-aba][data-v=fatima]');pg.wait_for_timeout(200);aud(pg,'prog_fatima')
    # ---- TRI ----
    pg.evaluate('location.hash="#inicio"');pg.wait_for_timeout(200)
    pg.click('[data-act=limpar]') if pg.locator('[data-act=limpar]').count() else None
    pg.click('[data-act=area][data-v=MT]');pg.click('[data-act=dif][data-v=f]');pg.wait_for_timeout(150)
    nf=pg.evaluate("__t.S().filtro.dif");ok_f=pg.evaluate("[...document.querySelectorAll('#app p.mut b')].map(b=>b.textContent)[0]")
    print('fáceis de MT no banco:',ok_f)
    pg.click('[data-act=ord][data-v=facil]');pg.click('[data-act=treino]');pg.wait_for_timeout(300)
    tg=pg.text_content('.q');print('tag questão:',[t for t in pg.evaluate("[...document.querySelectorAll('.q .tag')].map(t=>t.textContent)")])
    if 'nível' not in tg: achados.append('treino: sem tag de dificuldade')
    pg.click('[data-act=sair]');pg.wait_for_timeout(150)
    pg.evaluate('location.hash="#inicio"');pg.wait_for_timeout(150);pg.click('[data-act=dif][data-v=f]');pg.wait_for_timeout(100)
    pg.click('[data-act=preset][data-v="45"]');pg.click('[data-act=simulado]');pg.wait_for_timeout(300)
    if pg.locator('.q .tag.dif').count(): achados.append('simulado mostra dificuldade (não devia)')
    import random
    for k in range(45):
        pg.click('[data-act=pick][data-v=%s]'%random.choice('ABCDE'))
        if k<44: pg.click('[data-act=next]')
    pg.click('[data-act=entregar]');pg.click('[data-act=entregar]');pg.wait_for_timeout(400)
    t=pg.text_content('#app');print('resultado tem nota estimada:', 'Nota estimada nesta sessão' in t, '| fáceis erradas:', 'Fáceis que você errou' in t)
    if 'Nota estimada nesta sessão' not in t: achados.append('resultado sem nota TRI')
    aud(pg,'resultado_tri')
    pg.evaluate('location.hash="#desempenho"');pg.wait_for_timeout(300);pg.click('[data-act=prog-aba][data-v=eu]');pg.wait_for_timeout(300);t=pg.text_content('#app')
    print('desempenho:', 'Nota estimada (TRI)' in t, 'Acerto por dificuldade' in t);aud(pg,'desempenho_tri')
    # migração do Mapa
    pg.evaluate("__t.S().mapa['Geometria plana e espacial']={status:'Em estudo',etapas:{texto:true},area:'Matemática',disciplina:'Matemática'};__t.flush()");pg.wait_for_timeout(300)
    pg.reload();pg.wait_for_timeout(1500)
    m=pg.evaluate("[!!__t.S().mapa['Geometria plana e espacial'], (__t.S().mapa['Geometria plana: áreas e perímetros']||{}).status]")
    print('migração:',m)
    if m[0] or m[1]!='Em estudo': achados.append('migração do Mapa falhou '+str(m))
    # negrito renderizado
    has=pg.evaluate("(()=>{const q=[...__t.S().tent].map(t=>__t.q(t.q)).find(x=>x&&/\\*\\*/.test(x.textoBase||''));return !!q})()")
    print('ACHADOS');[print(' -',a) for a in achados]
    print('ERROS',err)
finally: srv.terminate()

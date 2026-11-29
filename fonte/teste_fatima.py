import os,subprocess,time,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8771'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
U='http://localhost:8771/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
def resolve(pg,acertar=True):
    """responde o cartão atual (certo ou errado) e avança"""
    a=pg.evaluate('__f.aula()');c=a['cards'][a['pos']];t=c['t']
    if t in('ver','passos'):pass
    elif t=='pratica':pg.click('[data-f=pratica][data-v="1"]')
    elif t=='esc':
        alvo=c['cert'] if acertar else [o for o in c['ops'] if o!=c['cert']][0]
        pg.locator('[data-f=resp]').filter(has_text=alvo).first.click() if not c.get('grande') else pg.click(f'[data-f=resp][data-v="{alvo}"]')
    elif t=='golpe':pg.click('[data-f=resp][data-v="%s"]'%('É golpe' if c['golpe']==acertar else 'Parece normal'))
    elif t=='tecl':
        for d in (c['cert'] if acertar else '1'):pg.click(f'[data-f=dig][data-v="{d}"]')
        pg.click('[data-f=dig][data-v=ok]')
    elif t=='montar':
        for s in c['cert']:
            i=[k for k,p in enumerate(c['pecas']) if p==s and k not in (pg.evaluate('__f.aula().mont')or[])][0];pg.click(f'[data-f=peca][data-v="{i}"]')
    elif t=='digitar':pg.fill('#f-esc',c['cert'] if acertar else 'xx');pg.click('[data-f=digitou]')
    elif t=='escrever':pg.fill('#f-esc',c['cert'].lower() if acertar else 'xx');pg.click('[data-f=escreveu]')
    elif t=='pix':
        tf=c['tarefa']
        for d in str(tf['valor']):pg.click(f'[data-f=pixd][data-v="{d}"]')
        pg.click('[data-f=pixd][data-v=ok]');pg.click(f'[data-f=pixk][data-v="{tf["chave"]}"]')
        certo='confirmar' if tf['mostra']==tf['quem'] else 'cancelar'
        pg.click(f'[data-f=pixfim][data-v={certo if acertar else ("cancelar" if certo=="confirmar" else "confirmar")}]')
    pg.wait_for_timeout(40);pg.click('[data-f=seguir]');pg.wait_for_timeout(40)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':780},service_workers='block');pg=ctx.new_page()
  pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort())
  pg.goto(U);pg.wait_for_timeout(700)
  ok(pg.is_visible('#gate') and 'Quem vai estudar' in pg.text_content('#gate') and 'Trilha do' in pg.text_content('#gate'),'primeira vez: escolha de pessoa com a identidade do app')
  ok(not pg.is_visible('body>header'),'app do Adm escondido atrás da escolha')
  pg.screenshot(path='f_gate.png')
  pg.click('[data-g=fatima]');pg.wait_for_timeout(400)
  t=pg.text_content('#fat');ok('Fátima.' in t and 'Estudo de hoje' in t and 'Leitura e escrita' in t and 'Matemática do dia a dia' in t and 'Celular e internet' in t,'casa da Fátima com 3 matérias')
  import re
  ok(not re.search('[\U0001F300-\U0001FAFF]',t),'sem emojis na tela dela')
  ok('Everton' in pg.text_content('#gate') and 'Adm' not in pg.text_content('#gate') and 'Acompanhar' not in pg.text_content('#gate'),'escolha mostra Everton e não tem Acompanhar')
  pg.screenshot(path='f_casa.png',full_page=True)
  pg.reload();pg.wait_for_timeout(600);ok(pg.is_visible('#fat') and not pg.is_visible('#gate'),'lembra que é a Fátima ao reabrir')
  w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]');ok(w[0]<=w[1],'sem rolagem horizontal')
  # percorrer TODAS as lições de todas as matérias (acertando)
  pg.evaluate("__f.ir('materia','mat')");pg.wait_for_timeout(80);pg.screenshot(path='f_mat0.png',full_page=True)
  for m in ['ler','mat','cel']:
    n=pg.evaluate(f"__f.MATERIAS.{m}.lic.length")
    for i in range(n):
      pg.evaluate(f"__f.ir('materia','{m}')");pg.wait_for_timeout(30);pg.click(f'[data-f=licao][data-i="{i}"]');pg.wait_for_timeout(30)
      g=0
      while pg.evaluate('__f.aula()') and g<60:
        resolve(pg,True);g+=1
      if i==0 and m=='ler':pg.screenshot(path='f_fim.png')
    ok(pg.evaluate(f"Object.keys(__f.F().lic).filter(k=>k.startsWith('{m}:')).length")==n,f'{m}: todas as {n} lições concluídas sem travar')
  # ajuda em etapas
  pg.evaluate("__f.ir('materia','ler')");pg.click('[data-f=licao][data-i="0"]');pg.wait_for_timeout(50)
  for _ in range(20):
    a=pg.evaluate('__f.aula()');c=a['cards'][a['pos']]
    if c['t']=='esc' and len(c['ops'])>2:break
    resolve(pg,True)
  pg.click('[data-f=ajuda]');pg.wait_for_timeout(50)
  ok(pg.locator('#fat .bt.fora').count()==1,'ajuda risca uma alternativa errada')
  pg.click(f'[data-f=resp][data-v="{c["cert"]}"]');pg.wait_for_timeout(50)
  ok('com ajuda' in pg.text_content('#fat'),'acerto com ajuda é sinalizado')
  ok(pg.evaluate(f'__f.F().itens["{c["k"]}"].aj')>=1,'ajuda registrada no item')
  pg.click('[data-f=seguir]')
  for _ in range(30):
    a=pg.evaluate('__f.aula()');c=a['cards'][a['pos']]
    if c['t']=='escrever':break
    resolve(pg,True)
  pg.fill('#f-esc','CA');pg.click('[data-f=ajuda]');pg.click('[data-f=ajuda]');pg.click('[data-f=ajuda]');pg.wait_for_timeout(100)
  ok(c['cert'] in pg.text_content('.dica'),'última dica mostra a palavra')
  ok(pg.input_value('#f-esc')=='CA','o que ela já escreveu não se perde ao pedir dica')
  pg.wait_for_timeout(3800);ok(c['cert'] not in pg.text_content('.dica'),'a palavra some depois de alguns segundos')
  pg.click('[data-f=parar]');pg.wait_for_timeout(50)
  # teclado
  pg.evaluate("__f.ir('materia','cel')");pg.click('[data-f=licao][data-i="0"]');pg.click('[data-f=seguir]');pg.wait_for_timeout(50)
  pg.click('[data-f=seguir]') if pg.evaluate("__f.aula().cards[__f.aula().pos].t")!='digitar' else None
  a=pg.evaluate('__f.aula()')
  for _ in range(3):
    if a['cards'][a['pos']]['k']=='cel:dig-apagar':break
    resolve(pg,True);a=pg.evaluate('__f.aula()')
  ok(pg.input_value('#f-esc')=='CHAVR','exercício de correção começa com o erro escrito')
  pg.fill('#f-esc','CHAVE');pg.click('[data-f=digitou]');ok('Correto' in pg.text_content('#fat'),'corrigir CHAVR para CHAVE')
  pg.click('[data-f=parar]')
  # aula de hoje com erro: errado volta na mesma aula e entra na revisão
  pg.evaluate("__f.ir('casa')");pg.click('[data-f=hoje]');pg.wait_for_timeout(100)
  pg.screenshot(path='f_aula.png',full_page=True)
  for _ in range(30):
    a=pg.evaluate('__f.aula()');c=a['cards'][a['pos']]
    if c['t'] in('esc',):break
    resolve(pg,True)
  n0=pg.evaluate('__f.aula().cards.length');k=c.get('k');resolve(pg,False)
  ok(pg.evaluate('__f.aula().cards.length')==n0+1,'erro: o item volta na mesma aula')
  ok(pg.evaluate(f'__f.F().itens["{k}"].b')==0 if k else True,'erro: item volta para revisão amanhã')
  pg.click('[data-f=parar]');pg.wait_for_timeout(100)
  # revisão espaçada no dia seguinte
  pg.evaluate("Object.values(__f.F().itens).forEach(i=>i.due='2000-01-01')");pg.click('[data-f=hoje]');pg.wait_for_timeout(100)
  ok('Revisão' in pg.text_content('#fat'),'aula começa com revisão do que venceu')
  pg.click('[data-f=parar]');pg.wait_for_timeout(100)
  # voz e letra
  pg.click('[data-f=ajustes]');pg.click('[data-f=letra][data-v="2"]');ok(pg.evaluate('__f.F().letra')==23,'aumentar letra')
  # relatório WhatsApp → painel do Adm em outro aparelho
  txt=pg.evaluate('__f.textoRelatorio()');ok('FATIMA1:' in txt and len(txt)<6000,'relatório com código (%d caracteres)'%len(txt))
  ok(pg.evaluate("__f.ext(1985)")=='mil novecentos e oitenta e cinco' and pg.evaluate("__f.extR(2.5)")=='dois reais e cinquenta centavos','números por extenso para a voz')
  F=pg.evaluate('__f.F()');ok(len(F['sess'])>=20,'sessões registradas (%d)'%len(F['sess']))
  pg.evaluate("__f.ir('casa')");pg.click('[data-f=trocar]');pg.wait_for_timeout(100);ok(pg.is_visible('#gate'),'trocar pessoa volta para a escolha')
  pg.click('[data-g=adm]');pg.wait_for_timeout(300);ok(pg.is_visible('body>header') and 'Próximo passo' in pg.text_content('#app'),'Everton abre o app de estudos sem mudança')
  ok(pg.locator('.troca-hd').count()==1,'Adm tem botão Trocar no topo')
  pg.reload();pg.wait_for_timeout(500);ok(not pg.is_visible('#gate'),'Adm lembrado ao reabrir')
  # outro aparelho (Adm), importa o relatório
  ctx2=b.new_context(viewport={'width':360,'height':780},service_workers='block');p2=ctx2.new_page();p2.on('pageerror',lambda e:err.append(str(e)));p2.route('**/fonts.g*/**',lambda r:r.abort())
  p2.goto(U);p2.wait_for_timeout(500);p2.click('[data-g=adm]');p2.wait_for_timeout(200);p2.evaluate('location.hash="#desempenho"');p2.wait_for_timeout(200)
  p2.click('[data-act=prog-aba][data-v=fatima]');p2.wait_for_timeout(300)
  p2.fill('#fp-rel',txt);p2.click('[data-fp=importar]');p2.wait_for_timeout(300)
  t=p2.text_content('#app');ok('Fátima' in t and 'relatório' in t and '17/17' in t and 'Pontos de atenção' in t,'aba Fátima no Progresso do Everton lê o relatório')
  p2.click('[data-act=prog-aba][data-v=eu]');p2.wait_for_timeout(200);ok('Responda' in p2.text_content('#app') or 'Desempenho' in p2.text_content('#app'),'volta para o próprio progresso')
  p2.click('[data-act=prog-aba][data-v=fatima]');p2.wait_for_timeout(200)
  p2.screenshot(path='f_painel.png',full_page=True)
  b.close()
finally:srv.kill()
print('ERROS',err,'FALHAS',len(f))

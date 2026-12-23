# Correções da análise de usabilidade (dez/2026). Rodar de apps/enem/: python3 fonte/teste_usabilidade.py
import os,subprocess,time,json
from playwright.sync_api import sync_playwright
from teste_apoio import toca  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8766'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8766/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block',accept_downloads=True)
    ctx.add_init_script("try{localStorage.setItem('quem','adm');localStorage.setItem('atlas:hub',JSON.stringify({nome:'Pessoa do Atlas'}))}catch(e){}")
    pg=ctx.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort());pg.route('**/youtube*/**',lambda r:r.abort())
    pg.goto(URL+'#hoje');pg.wait_for_timeout(600)
    t=pg.text_content('#app')
    ok('Onde você parou' not in t and 'Comece por aqui' in t,'aparelho novo: "Comece por aqui", não "Onde você parou"')
    ok('Olá, Pessoa do Atlas.' in t,'sem nome na Trilha, usa o nome do ATLAS')
    pg.goto(URL+'#trilha');pg.wait_for_timeout(300)
    ok(pg.query_selector('#sem-provas') is not None,'sem provas baixadas, a Trilha avisa e leva para baixar')
    ok('1 questões' not in pg.text_content('#app'),'sem "1 questões"')
    # visual Gravura: barra de navegação embaixo, fontes do repositório, letra mínima de 12 px
    nb=pg.evaluate("(()=>{const r=document.getElementById('nav').getBoundingClientRect();return [Math.round(r.bottom),innerHeight,getComputedStyle(document.getElementById('nav')).position]})()")
    ok(nb[2]=='fixed' and abs(nb[0]-nb[1])<=1,'barra de navegação fixa embaixo: '+str(nb))
    ok('fonts.googleapis' not in pg.content(),'sem fontes do Google')
    peq=pg.evaluate("[...document.querySelectorAll('header *,nav *')].filter(e=>e.offsetParent&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim())")
    ok(not peq,'cabeçalho e barra sem letra menor que 12 px: '+str(peq))
    pg.goto(URL+'#dados');pg.wait_for_timeout(300);t=pg.text_content('#app')
    with pg.expect_download() as dl: toca(pg,'[data-act=baixabk]')
    bk=json.load(open(dl.value.path()))
    ok(bk.get('tipo')=='progresso-enem' and dl.value.suggested_filename.startswith('trilha-enem-'),'backup baixa um arquivo: '+dl.value.suggested_filename)
    ok('Notion' not in t and 'Painel ENEM' not in t and 'claude.ai' not in pg.inner_html('#app'),'aba Dados sem Notion e sem link para artefato do Claude')
    # baixa 2024 e confere a conferência com o INEP
    pg.goto(URL+'#inicio');pg.wait_for_timeout(400);toca(pg,'[data-act=ofi-baixa][data-v="2024"]')
    for i in range(40):
        pg.wait_for_timeout(500)
        if pg.query_selector('[data-act=ofi-dia]'):break
    ok(pg.query_selector('#sem-provas') is None,'aviso some depois de baixar')
    toca(pg,'[data-act=area][data-v=MT]');pg.wait_for_timeout(100);toca(pg,'[data-act=treino]');pg.wait_for_timeout(600)
    tags=pg.eval_on_selector_all('.q .tag','e=>e.map(x=>x.textContent)')
    ok(not pg.is_visible('#nav'),'barra de navegação some durante as questões')
    ok('não conferida' not in tags,'questão de 2024 (conferida com o INEP) não aparece como "não conferida": '+', '.join(tags))
    ok(tags.count('Matemática')==1,'sem chip "Matemática" repetido')
    cls=pg.get_attribute('[data-act=conf][data-v=confiante]','class') or ''
    ok('pri' not in cls,'"Confiante" não parece marcado antes de escolher a alternativa')
    pg.click('[data-act=pick][data-v=A]');pg.wait_for_timeout(100)
    ok('pri' in (pg.get_attribute('[data-act=conf][data-v=confiante]','class') or ''),'depois de escolher, "Confiante" fica destacado')
    # conteúdos que não tinham texto: agora têm texto-base e videoaula, com itálico renderizado
    pg.goto(URL+'#trilha');pg.wait_for_timeout(300);pg.click('[data-act=tr-area][data-v=LC]');pg.wait_for_timeout(150);pg.click('[data-act=tr-disc][data-v="Inglês"]');pg.wait_for_timeout(150)
    toca(pg,'[data-act=cont][data-v="Falsos cognatos"]');pg.wait_for_timeout(400);t=pg.text_content('#app')
    ok('ainda não escrito' not in t and 'pretend' in t and '*' not in t,'Falsos cognatos tem texto-base, sem asteriscos soltos')
    ok(pg.query_selector('#app i') is not None and pg.query_selector('iframe[src*="youtube"]') is not None,'itálico renderizado e videoaula embutida')
    pg.goto(URL+'#trilha');pg.wait_for_timeout(300);pg.click('[data-act=tr-area][data-v=CN]');pg.wait_for_timeout(150);pg.click('[data-act=tr-disc][data-v="Física"]');pg.wait_for_timeout(150)
    toca(pg,'[data-act=cont][data-v^="Termodin"]');pg.wait_for_timeout(400);t=pg.text_content('#app')
    ok('ainda não escrito' not in t and 'Carnot' in t,'Termodinâmica tem texto-base')
    # figuras nos textos-base
    pg.evaluate("__t.S().trSel='Triângulos';location.hash='#x';location.hash='#conteudo'");pg.wait_for_timeout(400)
    ok(pg.query_selector('figure.figt svg') is not None and '[[fig' not in pg.text_content('#app'),'Triângulos mostra a figura do teorema de Pitágoras')
    # explicações das questões erradas, com o pacote em nova versão
    ex=json.load(open('fonte/dados/explicacoes.json'))
    for qid,v in ex.items():
        dd=json.load(open('packs/enem-%s.json'%qid[4:8]));qq=[x for x in dd['questoes'] if x['id']==qid][0]
        ok(qq.get('explicacao')==v['explicacao'] and ('**Resposta: %s'%qq['gabarito']) in v['explicacao'],qid+': explicação no pacote e de acordo com o gabarito')
        if 'assunto' in v: ok(qq['assunto']==v['assunto'],qid+': assunto corrigido para '+v['assunto'])
    d=json.load(open('packs/enem-2024.json'))
    q=[x for x in d['questoes'] if x['id']=='enem2024-166'][0]
    ok('d(Q) e d(R)' in q['textoBase'],'Q166 de 2024 sem quebra de linha no meio da frase')
    inc=json.load(open('fonte/dados/incompletas.json'))
    ok('enem2024-180' in inc and 'enem2024-159' in inc,'Q159 e Q180 de 2024 (imagens cortadas) saem dos treinos')
    ix=json.load(open('packs/index.json'));v={o['ano']:o['versao'] for o in ix}
    ok(v[2024]==d['versao'] and v[2024]>=4,'versão nova do pacote 2024 no índice (quem já baixou recebe a correção)')
    b.close()
finally:srv.terminate()
print('ERROS',[e for e in err],'FALHAS',len(f))

"""Apoio dos testes em Python (não é um teste): as telas são em etapas que abrem e fecham (23/12/2026)."""
ABRIR = """el=>{const f=[];for(let d=el.closest('details');d;d=d.parentElement.closest('details'))if(!d.open)f.unshift(d);f.forEach(d=>d.querySelector(':scope > summary').click())}"""
# títulos das etapas numeradas do conteúdo, sem "Antes de começar", "Finalizar" e "Extras"
ETAPAS = "[...document.querySelectorAll('.etapa[data-k]')].filter(d=>!['antes','fim','extras'].includes(d.dataset.k)).map(d=>d.querySelector('.et-t').textContent)"


def abre(pg, sel):
    """Abre, tocando nos títulos, tudo o que esconde o elemento. Devolve a página: abre(pg, '#x').fill('#x', 'a')."""
    pg.locator(sel).first.evaluate(ABRIR)
    return pg


def toca(pg, sel):
    abre(pg, sel).click(sel)


def conta(pg):
    """Quantas questões passam nos filtros (linha da etapa Treinar)."""
    return int(pg.text_content('.etapa[data-k=treinar] > summary .tr-sub').split()[0])

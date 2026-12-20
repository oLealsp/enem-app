# Gravura: guia para propagar a estética do ATLAS
Preparado em 03/12/2026. Aplicado em todos os apps em 03/12/2026, por ordem do dono (todos no tema escuro; a área da Fátima no tema claro do ATLAS).

## O que é
A estética do ATLAS (veja `apps/hub/CLAUDE.md`, "Visual (Gravura)"):
- Carvão quente `#1A1917` de fundo, cartões `#23211F`, texto marfim `#EDE6D6`, linhas `#36332F`.
- **Fraunces** nos títulos (com `font-variation-settings:"SOFT" 100`) e **Figtree** no texto, servidas de `shared/fontes.css` (funcionam sem internet).
- Botões em pílula; ação principal em pílula marfim `#D9D3C7` com texto carvão.
- Cartões com cantos de 24 px; cartão principal na cor profunda do emblema, com texto marfim.
- Barra de navegação embaixo, com ícone e rótulo; aviso flutuante acima dela.
- Letra mínima de 12 px e alvos de toque de pelo menos 44 px.
- Cada app tem a cor do seu emblema no ATLAS (moeda, coruja, luva, pergaminho) como cor profunda, e a mesma cor clareada como acento.

## Peças prontas
- `shared/gravura.css`: variáveis `--g-*` e classes com prefixo `g-` (`g-card`, `g-hero`, `g-btn`, `g-btn pri`, `g-chip`, `g-tag`, `g-in`, `g-nav`, `g-toast`, `g-voltar`). O acento vem de `data-app` no `<html>`: `trilha`, `financeiro`, `treino`, `ingles`. Incluir o arquivo não muda nada até alguém usar essas classes.
- `shared/gravura-demo.html`: prévia no celular, com troca de acento por app. Abra em `<pages>/atlas/shared/gravura-demo.html`.

| App | Cor profunda (emblema) | Acento |
|---|---|---|
| ATLAS | #123B22 (verde) | #7CC49A |
| Trilha | #14295F (coruja) | #8FA9E0 |
| Financeiro | #5A4410 (moeda) | #D9B45A |
| Treino | Gravura desde 03/12 (`gravura.css`, acento laranja da luva, abas embaixo) | nada |
| Inglês | Gravura desde 03/12, tema escuro (`gravura.css`, acento verde-água do pergaminho, abas embaixo) | nada |
| Dieta | #5A1A2E (beterraba, emblema romã `pom`) | #E89AAE |

## Onde cada app está hoje
| App | Estado | O que falta para ficar Gravura |
|---|---|---|
| ATLAS (`apps/hub`) | É a referência | nada |
| Financeiro | Já nasceu Gravura (acento dourado) | nada; poderia passar a usar `gravura.css` em vez das cores próprias |
| Trilha (`apps/enem`) | Gravura desde 03/12 (camada `v6` no CSS, acento azul, barra embaixo) | nada no app do dono |
| Área da Fátima (`apps/enem/fonte/fatima.html`) | Tema claro do ATLAS desde 03/12 (ordem do dono), letra grande mantida | nada |
| Treino | Gravura desde 03/12 (`gravura.css`, acento laranja da luva, abas embaixo) | nada |
| Inglês | Gravura desde 03/12, tema escuro (`gravura.css`, acento verde-água do pergaminho, abas embaixo) | nada |
| Dieta (`apps/dieta`) | Já nasceu Gravura em 20/12/2026 (`gravura.css` com `data-app="dieta"`, cores no próprio `index.html`, abas embaixo) | nada |

## Como propagar, app por app (quando houver a ordem)
1. No `<head>`: `fontes.css` e `gravura.css`; no `<html>`: `data-app="<nome>"`.
2. Ligar as variáveis do app às da Gravura no fim do CSS dele (ex.: `--accent:var(--g-acc)`), em vez de reescrever as regras. É o mesmo método usado na Trilha (camada `v6`).
3. Abas em barra fixa embaixo (`g-nav`, com ícones) e `padding-bottom` no corpo (`g-com-nav`); esconder a barra em telas de foco (cronômetro, prova).
4. Conferir letra mínima de 12 px e alvos de 44 px; aviso flutuante acima da barra.
5. Testes: rodar o teste de navegador do app e acrescentar verificações de barra embaixo, fontes locais e letra mínima (como em `apps/enem/fonte/teste_usabilidade.py`).
6. Subir a versão do cache no `sw.js` do app e guardar `gravura.css` nele.
7. Um commit por app.

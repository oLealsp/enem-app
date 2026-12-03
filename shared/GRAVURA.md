# Gravura: guia para propagar a estética do ATLAS
Preparado em 03/12/2026. **Ainda não aplicado** em Treino, Inglês nem na área da Fátima: espera a ordem do dono.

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
| Treino | #5E2210 (luva) | #E8804A |
| Inglês | #0C4A4C (pergaminho) | #4FC9C4 |

## Onde cada app está hoje
| App | Estado | O que falta para ficar Gravura |
|---|---|---|
| ATLAS (`apps/hub`) | É a referência | nada |
| Financeiro | Já nasceu Gravura (acento dourado) | nada; poderia passar a usar `gravura.css` em vez das cores próprias |
| Trilha (`apps/enem`) | Gravura desde 03/12 (camada `v6` no CSS, acento azul, barra embaixo) | nada no app do dono |
| Área da Fátima (`apps/enem/fonte/fatima.html`) | Tema claro próprio (escolhido para ela), só as fontes mudaram | decidir se fica claro (acessibilidade para ela) ou passa ao tema claro do ATLAS (`data-theme=light`) |
| Treino | Escuro mais frio (`#0d0d0f`), acento vermelho `#c93a30`, abas em cima; Fraunces + Figtree | trocar as variáveis (`--bg`, `--surface`, `--accent`…) pelas `--g-*` com `data-app="treino"`, abas para uma barra embaixo, botões em pílula |
| Inglês | Tema de papel claro/escuro do artefato ("carvão, grafite, branco envelhecido, vermelho queimado"), abas em cima; Fraunces + Figtree | trocar as variáveis (`--bg`, `--card`, `--ink`, `--red`…) pelas `--g-*` com `data-app="ingles"`, abas embaixo, botões em pílula |

## Pergunta para o dono antes de propagar
A "estética planejada" é a **Gravura do ATLAS** (acima), ou a paleta escrita no Inglês ("carvão, grafite, branco envelhecido, vermelho queimado", com Cormorant e Source Serif), que era a das trilhas antes da Gravura? O kit pressupõe a Gravura; se for a outra, é só trocar os valores em `gravura.css`.

## Como propagar, app por app (quando houver a ordem)
1. No `<head>`: `fontes.css` e `gravura.css`; no `<html>`: `data-app="<nome>"`.
2. Ligar as variáveis do app às da Gravura no fim do CSS dele (ex.: `--accent:var(--g-acc)`), em vez de reescrever as regras. É o mesmo método usado na Trilha (camada `v6`).
3. Abas em barra fixa embaixo (`g-nav`, com ícones) e `padding-bottom` no corpo (`g-com-nav`); esconder a barra em telas de foco (cronômetro, prova).
4. Conferir letra mínima de 12 px e alvos de 44 px; aviso flutuante acima da barra.
5. Testes: rodar o teste de navegador do app e acrescentar verificações de barra embaixo, fontes locais e letra mínima (como em `apps/enem/fonte/teste_usabilidade.py`).
6. Subir a versão do cache no `sw.js` do app e guardar `gravura.css` nele.
7. Um commit por app.

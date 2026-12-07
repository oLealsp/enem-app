# treino: Trilha de Treino
Boxe e peso do corpo, 12 semanas de segunda a sexta, 30 min por dia. Veio do artefato "Trilha de Treino" do claude.ai (migrado em 03/12/2026), agora sem nada do Claude.
Endereço no GitHub Pages: `<pages>/atlas/apps/treino/`. Abre pelo ATLAS; o **← ATLAS** no topo volta para `../hub/`.

## O que faz
- **Trilha**: categoria (Mosca a Pesado) pela prova de nível, XP, sequência, calendário das 12 semanas em 3 fases (a fase seguinte libera com a prova da semana 4 e 8).
- **Treino**: o treino do dia (aquecimento, força com séries prescritas pela última prova, sombra de boxe com rounds, circuito, alongamento), cronômetro e descanso, figuras animadas dos exercícios.
- **Exercícios extras** (desde 07/12/2026): dá para pôr mais exercício no treino do dia, **antes** (botão "Antes do treino", no topo) ou **depois** (cartão "Sobrou gás?", na cor profunda da luva, no fim). Atalhos: Abdominal 3×15, Round de boxe (tocar de novo soma um round), Alongamento guiado (5 movimentos), Prancha 3×30 s, Flexões 3×10; ou qualquer exercício da biblioteca (os de tempo de aquecimento, flexibilidade, cardio e boxe viram guiados pelo cronômetro; os outros, séries). Cada extra é um bloco tracejado "Extra · antes/depois" com + e − (séries ou rounds) e **Tirar** (pergunta se já tem anotação e apaga só o que foi anotado nele). Extras contam no "feitos", no tempo, no XP, no cartão e na evolução por exercício; no CSV aparecem com "(extra)".
- **Biblioteca**: todos os exercícios com passos, erros comuns, versão mais fácil e mais difícil.
- **Dados**: resumo, provas de nível, evolução por exercício, histórico, sincronização, exportar/importar JSON e CSV.

## Visual
- Gravura do ATLAS (desde 03/12/2026), tema escuro: `shared/gravura.css` com `data-app="treino"` (acento #E8804A, do emblema da luva). O bloco "Gravura do ATLAS" no fim do CSS liga as variáveis do app às `--g-*`, deixa os botões em pílula e põe as abas numa barra embaixo com ícones.

## Animações
- `shared/movimento.css/js` (desde 03/12/2026, só visual): onda e vibração leve ao tocar, série/guia/round marcado dá um pulo com anel, descanso vira um anel que esvazia e o número pulsa nos últimos 3 s (no fim brilha e vibra 3 vezes), mesmo pulso no runner, confete no treino completo, no fim de um bloco e na prova, XP da Trilha conta até o valor novo, cartões entram em sequência ao trocar de aba.
- Aba Dados › Toque: "Vibração ao tocar" (`atlas:vibrar`, vale para todos os apps). Com "reduzir movimento" no celular, nada anima.

## Arquivos
- `index.html`: interface (HTML, CSS e JS num arquivo só, sem build). As figuras e a biblioteca estão aqui.
- `logica.js`: datas, calendário das 12 semanas (`montarSlots`), níveis e categorias da prova (`lvl`, `provaCats`), sequência, validação (`limpar`, aceita o JSON do artefato antigo) e junção da sincronização (`mesclar`). Vale no navegador (`window.TreinoLogica`) e no Node.
- `sw.js`: modo offline (cache `atlas-treino-vN`, só apaga caches `atlas-treino-`). Procura versão nova ao abrir e ao voltar para a tela; mostra "Versão nova pronta · Atualizar" e só recarrega quando o dono toca, depois de salvar (desde 05/12/2026; teste em `apps/hub/testes/versao-nova.js`).
- Fontes e sincronização vêm de `../../shared/`.

## Onde ficam os dados
- **Cronômetro em andamento** (`cron`): gravado ao iniciar; se o app fechar, continua de onde estava ao abrir. Cópias automáticas em `atlas:treino:copias` (aba Dados › Cópias automáticas).
- **Extras** ficam na sessão do dia, em `extras` (`{id, q: antes|depois, k: serie|guia|round, ...}`; validados por `limparExtra`, sessão sem extras fica igual a antes). Os registros usam chaves próprias, que não colidem com as do plano: séries `"<ex>#x<id>.<n>"`, guiados `chk["x<id>#<i>"]`, rounds `rounds["x<id>#<r>"]`. Os blocos do plano continuam `b0`, `b1`… (cada bloco tem `bk`), então pôr ou tirar extra não mexe no que já foi anotado. Vão na sincronização junto com o treino do dia.
- **localStorage** `atlas:treino`: todo o estado. `atlas:treino:sync`: última sincronização.
- **Sincronização**: arquivo `atlas/treino.json` no repositório privado `oLealsp/enem-dados`, com a mesma chave do ATLAS (`atlas:sync-token`, ou a da Trilha). Cada treino vence pelo horário da última mudança; conquistas se somam.
- **Exportar/Importar** na aba Dados: `atlas-treino-AAAA-MM-DD.json` (`{tipo:"atlas-treino", dados}`). A importação aceita o JSON do artefato antigo (`{inicio, sessoes}`).
- O código começa vazio: a trilha começa no dia em que o app é aberto pela primeira vez (dá para mudar a data na aba Trilha).

## Testes
- Lógica: `node --test` na raiz (roda `testes/logica.test.js`).
- Navegador: `node apps/treino/testes/navegador.js` (abas, anotar e recarregar, exportar, importar o formato antigo, sincronização entre dois aparelhos, animações e reduzir movimento, exercícios extras, offline).

## Como usar (tutorial das abas)
- Cada aba abre com um "Como usar" fechado no topo (desde 05/12/2026): passos curtos em `AJUDA_ABAS`, no `index.html`. Só texto; nada é salvo (aberto ou fechado vale só enquanto o app está aberto).
- Mudou um botão ou uma função de uma aba? Atualize o texto dela. Teste: `node apps/hub/testes/ajuda.js` (os 5 apps).

## Cartão para o story (desde 05/12/2026)
- Botão **Compartilhar no story**: imagem 1080×1920 no estilo capa do ATLAS (aprovado em 05/12/2026: cor profunda do app no alto, símbolo do ATLAS grande com brilho, números num painel escuro, assinatura com o símbolo e o lema; o símbolo vem de `shared/atlas-emblema.js`, guardado pelo `sw.js`) com o resumo do dia ou da semana (`shared/cartao.js` desenha; o resumo vem de `resumoCartao`). Fundo Gravura ou sem fundo (adesivo sobre foto). Compartilha pelo celular (Instagram › Stories) ou salva o PNG. Não grava nada.
- Treino: abre sozinho ao marcar **Completa**; no dia de prova mostra a categoria. Inglês: no cartão "Seus 30 minutos". Trilha: no "Mínimo de hoje" e em Progresso › Sua semana.
- Teste: `node apps/hub/testes/cartao.js` (com `CARTAO_SAIDA=pasta` guarda as imagens).

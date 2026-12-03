# hub: ATLAS
App principal do repositório. É ele que o dono instala no celular: abre os outros apps e guia o dia.
Endereço no GitHub Pages: `<pages>/atlas/apps/hub/`. O `index.html` da raiz do repositório só redireciona para cá.

## O que faz
- **Início**: bloco "Agora" (uma tarefa em foco e o próximo compromisso), Reset e Refoco da noite, **Meus apps** (abrem dentro do ATLAS), Hoje, Hábitos, uma meta "Para sonhar" e **Projetos** (links que abrem fora do ATLAS).
- **Agenda**: mês, semana e dia; compromissos com repetição (diária, dias úteis, semanal, mensal, anual), exceções e categorias.
- **Tarefas**: caixa de entrada, Hoje (até 3), Depois e Feito; estrela marca o foco.
- **Metas**: metas do mês, do ano e sonhos, com o porquê e os passos.
- **Rotina**: hábitos sim/não e mensuráveis (estabilidade, histórico, calendário, sequências, anotações), revisão da semana e modo recomeço.
- **Reset** (ansiedade, 2 min) e **Refoco da noite** (7 min): respiração, aterramento e "ordem da noite".
- **Ajustes** (botão de engrenagem): nome, itens da revisão, o que evitar no Refoco, impulso para segurar no Reset, sincronização, exportar e importar.
- Botão + captura rápido; ditado por voz pelo próprio Chrome.

## Apps
- **Meus apps** abrem dentro do ATLAS: Trilha (`../enem/`), Financeiro (`../financeiro/`), Treino (`../treino/`) e Inglês (`../ingles/`). Aparelho novo já vem com os quatro.
- Links antigos salvos para os artefatos do claude.ai (Financeiro, Treino, Inglês) viram os apps daqui sozinhos (`linkApp` em `logica.js`, pelo nome ou pelo emblema). Projetos continuam abrindo fora.

## Visual (Gravura)
- Carvão quente (#1A1917), títulos em Fraunces, texto em Figtree, botões em pílula, escuro como padrão.
- Abertura com a gravura e o lema "O sonho é impossível até se tornar inevitável." (uma vez por sessão). O lema também fica no topo do Início.
- Emblemas dos apps (`EMB` no index.html): moeda (Financeiro), coruja (Trilha), pergaminho (Inglês), luva (Treino), blocos (Projetos), cada um sobre a cor profunda do app.
- O botão + fica dentro da barra de baixo, para não cobrir nada.

## Animações
- `shared/movimento.css/js` (desde 03/12/2026, só visual): onda e vibração leve ao tocar, hábito marcado dá um pulo com anel, tarefa concluída é riscada e sai deslizando antes de mudar de lista (com "reduzir movimento" conclui na hora), vibração ao terminar o Reset/Refoco, cartões entram em sequência ao trocar de tela, aviso sobe de baixo.
- Ajustes: "Vibração ao tocar" (`atlas:vibrar`, vale para todos os apps). Com "reduzir movimento" no celular, nada anima.

## Arquivos
- `index.html`: interface (HTML, CSS e JS). Veio do artefato "Hub da vida" do claude.ai.
- `logica.js`: datas, agenda (repetições, próximo compromisso), hábitos (estabilidade, sequências, totais), validação dos dados (`clean`) e decisão e junção da sincronização (`decidirSync`, `mesclar`). Sem interface; vale no navegador (`window.HubLogica`) e no Node.
- `../../shared/sync.js`: leitura e gravação do arquivo no repositório privado (usado aqui e pelos outros apps). `../../shared/fontes.css`: Fraunces e Figtree servidas do repositório.
- `sw.js`: modo offline (rede primeiro, cópia em cache `atlas-hub-vN`; só apaga caches `atlas-hub-`).
- `manifest.webmanifest`: instalável, com escopo da raiz do repositório (um ícone só para todos os apps). `icone.svg`, `icone-192.png`, `icone-512.png`: a gravura do Atlas (marfim sobre verde #123B22), vetorizada da imagem do dono. O 512 tem margem para o recorte do Android.

## Onde ficam os dados
- Cópias automáticas em `atlas:hub:copias` (Ajustes › Cópias automáticas); cópia antes de importar.
- **localStorage** `atlas:hub`: todo o estado (tarefas, agenda, metas, hábitos, ajustes). `atlas:hub:sync`: versão da última sincronização.
- **Sincronização**: arquivo `atlas/hub.json` no repositório privado `oLealsp/enem-dados`. Usa a chave colada no ATLAS (`atlas:sync-token`) ou, se não houver, a que já foi colada na Trilha (`sync-token`, mesmo domínio). Ao abrir, ao voltar para o app e 4 s depois de cada mudança.
  Se os dois aparelhos mudaram, junta pelo id: o mais novo vence em conflito, os registros dos hábitos se somam dia a dia e o que foi apagado (`apagados`) não volta.
- **Exportar/Importar** nos Ajustes: arquivo `atlas-hub-AAAA-MM-DD.json` (`{tipo:"atlas-hub", dados}`). A importação também aceita o formato do artefato antigo.
- O código começa **vazio**: nada pessoal no repositório. Nome, revisão, impulso e afins são dados do aparelho.

## Testes
- Lógica: `node --test` na raiz do repositório (roda `apps/hub/testes/*.test.js` e `shared/testes/*.test.js`).
- Navegador: `node apps/hub/testes/navegador.js` (tela de celular, dados fictícios, GitHub simulado). Testa abrir, tarefas, Ajustes, importar, exportar, abrir a Trilha e voltar, modo offline e a sincronização entre dois aparelhos.

## O que não existe fora do claude.ai
- "Organizar com IA" (precisa do claude.ai): os botões não aparecem.

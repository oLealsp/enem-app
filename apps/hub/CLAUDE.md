# hub: ATLAS
App principal do repositório. É ele que o dono instala no celular: abre os outros apps e guia o dia.
Endereço no GitHub Pages: `<pages>/atlas/apps/hub/`. O `index.html` da raiz do repositório só redireciona para cá.

## O que faz
- **Início**: bloco "Agora" (uma tarefa em foco e o próximo compromisso), Reset e Refoco da noite, **Meus apps** (abrem dentro do ATLAS), Hoje, Hábitos, uma meta "Para sonhar" e **Projetos** (links que abrem fora do ATLAS).
- **Contagem regressiva** (desde 07/12/2026): cartão no Início, logo abaixo do "Agora". A data **principal** é uma gravura em verde profundo (#123B22): nome em Fraunces, **ampulheta** desenhada a traço (vidro hachurado em marfim, areia em âmbar `#E3B95B` que escorre conforme o caminho desde o dia em que a contagem começou, `ini`), dias, horas e minutos grandes separados por linhas finas, data por extenso em itálico e barra "X% do caminho". O número que muda desce de leve e o fio de areia corre (nada anima com "reduzir movimento"). As outras ficam em linhas discretas (opacidade .62) num cartão embaixo, com os dias em Fraunces; "+ Nova data" no fim (as que vêm por data, depois as que já passaram). Sem principal marcada, vale a próxima. Data com hora opcional (sem hora = começo do dia). Toque abre editar/excluir; + Data cria (a primeira já vem com a meta principal, se ela tiver data alvo). Atualiza sozinha a cada 15 s, só o cartão. Lógica em `logica.js` (`cleanContagem`, `faltaPara`, `ordemContagens`, `caminhoContagem`).
- **Obra da semana** (desde 15/12/2026; pedido do dono: placar semanal no estilo "construção chinesa"): cartão no Início, logo abaixo da contagem regressiva. Cada dia em que um hábito ativo teve registro (> 0; nos de limite, dentro do limite) é um **andar**; o alvo de cada hábito na semana vem da frequência dele (todo dia = 7; 3 vezes por semana = 3) e andar a mais não conta. Semana de segunda a domingo. Mostra o prédio desenhado a traço (andares feitos em âmbar `--acc-c`, o próximo pontilhado, guindaste até completar, bandeira quando completa), "X de Y andares", semana passada e recorde (26 semanas), quantos andares ainda dá para subir hoje e uma linha por hábito com os 7 dias (tocar abre o hábito em Rotina).
  - **Revisão de domingo** (2 minutos): no domingo (e na segunda, se ficou para trás) aparece o botão; três perguntas (o que funcionou, o que travou, um ajuste para a próxima semana) e os andares da semana ficam guardados em `semanas`. O ajuste aparece no cartão durante a semana seguinte ("Ajuste desta semana"). A revisão longa de 20 minutos continua em Rotina.
  - Lógica em `logica.js` (`andarDia`, `alvoSemana`, `placarSemana`, `semanasAntes`, `semanaParaRevisar`, `cleanSemana`, `juntaSemanas`, `ajusteAtual`). Testes: `testes/obra.test.js` e `node apps/hub/testes/obra.js` (`FOTO=1` salva capturas em /tmp).
- **Agenda**: mês, semana e dia; compromissos com repetição (diária, dias úteis, semanal, mensal, anual), exceções e categorias.
- **Tarefas**: caixa de entrada, Hoje (até 3), Depois e Feito; estrela marca o foco.
- **Metas** (refeita em 05/12/2026): no topo a **meta principal** em destaque (gravura ou foto, porquê, dias até a data alvo, progresso e submetas). Abas **Metas · Ir · Comprar · Fazer**: Metas são as outras metas (mês, ano, sonho) com passos; Ir e Fazer são um mural de cartões com imagem; Comprar aponta para o Financeiro (a lista de compras mora lá).
  - **Submetas com números**: até 5 indicadores com alvo. Automáticos, lidos da Trilha: conteúdos vistos, questões feitas, acerto (%), nota prevista (TRI) e simulados, por área ou disciplina. "Outro" é contado à mão com + e −. Modelos prontos ("Matemática afiada", "Física afiada"…) preenchem os 5 com alvos sugeridos.
  - Progresso da meta = média das submetas e dos passos (`progMeta` em `logica.js`).
  - **Sugerir para Economia** (desde 05/12/2026): em + Submeta, botão **Sugerir** escolhe a universidade (USP · FEA ~839, Unifesp Osasco ~792, UFSCar Sorocaba ~754; ampla concorrência, pesquisa de 05/12/2026) e cria as 5 submetas (4 áreas com nota TRI, questões, acerto, simulados e conteúdos; Redação com "Nota da redação" e "Redações escritas" à mão). Submeta com o mesmo nome só troca os alvos; nada contado à mão se perde. A meta guarda a escolha em `ref` e mostra "Corte · Sua média · faltam X" (média simples das notas que já existem). Tabela em `CORTES_ECONOMIA` no `logica.js`: atualize a cada ano (os alvos por prova precisam somar o corte; há teste).
  - Indicador "Outro" aceita digitar o valor (Anotar), além de + e −.
- **Rotina**: hábitos sim/não e mensuráveis (estabilidade, histórico, calendário, sequências, anotações), revisão da semana e modo recomeço.
- **Reset** (ansiedade, 2 min) e **Refoco da noite** (7 min): respiração, aterramento e "ordem da noite".
- **Ressaca** (desde 06/12/2026): botão abaixo do Reset e do Refoco, com o emblema do sol nascendo sobre o mar (âmbar `--acc-c`) e símbolos em traço fino (`RES_ICO`), sem emoji. Lista do que fazer para melhorar (água, soro, comida leve, cuidado com paracetamol, caminhada leve no lugar do treino, mínimo leve do ENEM, dormir no horário), atalho para o Reset, sinais de alerta (SAMU 192) e "da próxima vez". O que foi marcado fica em localStorage `atlas:ressaca` só até o fim do dia; não entra no estado nem na sincronização. Teste em `testes/navegador.js`.
- **Destino** (desde 13/12/2026; pedido do dono: "largar maus hábitos, sigiloso e sucinto"): linha discreta com cadeado abaixo da Ressaca, sem nenhum dado à vista. Abre com **PIN** de 4 a 8 números, só deste aparelho (`atlas:destino:pin` guarda o resumo PBKDF2, nunca o PIN; 5 erros = espera de 30 s; "Esqueci o PIN" faz um pedido em `atlas:destino:reset` que libera PIN novo em 24 h, sem perder nada). Tranca ao fechar e na hora em que o app sai da tela. Cada item tem um **tipo** (Bebida, Cigarro, Pornografia, Redes sociais, Apostas, Açúcar, Jogos, Outro; `DEST_TIPOS`) com emblema a traço marfim sobre a cor profunda do tipo (`DEST_ICO`, `DEST_COR`); o Destino tem o próprio emblema (caminho pontilhado em âmbar até a bandeira no cume). Nome opcional (vazio = nome do tipo). Tipos de gasto pedem "quanto gastava por dia" (`custo`, centavos) e mostram o dinheiro que ficou na sequência; tipos de tempo pedem minutos por dia (`min`) e mostram o tempo de volta (`ganho`). A tela do item tem a contagem grande sobre a cor do tipo, recorde, recaídas em 30 dias e 10 medalhas dos marcos (1 dia… 2 anos), com o próximo marco em barra. **Recaí** zera a contagem e guarda o recorde; marcos ganhos ficam. Atalhos: "Vontade forte: Reset" e "Escrever no Diário". Lógica em `logica.js` (`cleanDestino`, `tempoLimpo`, `conquistas`, `proximoMarco`, `recair`, `juntaDestino`, `criarPin`, `conferePin`). Testes: `testes/destino.test.js` e `node apps/hub/testes/destino.js`.
- **Ajustes** (botão de engrenagem): nome, itens da revisão, o que evitar no Refoco, impulso para segurar no Reset, sincronização, exportar e importar.
- Botão + captura rápido; ditado por voz pelo próprio Chrome.

## Apps
- **Meus apps** abrem dentro do ATLAS: Trilha (`../enem/`), Financeiro (`../financeiro/`), Treino (`../treino/`), Inglês (`../ingles/`), Diário (`../diario/`) e Dieta (`../dieta/`, desde 20/12/2026). Aparelho novo já vem com os seis.
- **App novo para quem já usa** (desde 10/12/2026): `APPS_NOVOS` no `logica.js` lista os apps criados depois (hoje: Diário e Dieta). O `clean` acrescenta cada um uma vez só no fim de Meus apps (se não houver app com o mesmo id ou endereço e se não foi apagado) e anota o id em `oferecidos`; apagou, não volta. Na sincronização, `oferecidos` se soma.
- Links antigos salvos para os artefatos do claude.ai (Financeiro, Treino, Inglês) viram os apps daqui sozinhos (`linkApp` em `logica.js`, pelo nome ou pelo emblema). Projetos continuam abrindo fora.

## Visual (Gravura)
- Carvão quente (#1A1917), títulos em Fraunces, texto em Figtree, botões em pílula, escuro como padrão.
- Abertura com a gravura e o lema "O sonho é impossível até se tornar inevitável." (uma vez por sessão). O lema também fica no topo do Início.
- Emblemas dos apps (`EMB` no index.html): moeda (Financeiro), coruja (Trilha), pergaminho (Inglês), luva (Treino), papiro com pena e tinteiro (`quill`, Diário), romã (`pom`, Dieta, sobre beterraba #5A1A2E), blocos (Projetos), cada um sobre a cor profunda do app.
- O botão + fica dentro da barra de baixo, para não cobrir nada.

## Animações
- `shared/movimento.css/js` (desde 03/12/2026, só visual): onda e vibração leve ao tocar, hábito marcado dá um pulo com anel, tarefa concluída é riscada e sai deslizando antes de mudar de lista (com "reduzir movimento" conclui na hora), vibração ao terminar o Reset/Refoco, cartões entram em sequência ao trocar de tela, aviso sobe de baixo.
- Ajustes: "Vibração ao tocar" (`atlas:vibrar`, vale para todos os apps). Com "reduzir movimento" no celular, nada anima.

## Arquivos
- `index.html`: interface (HTML, CSS e JS). Veio do artefato "Hub da vida" do claude.ai.
- `logica.js`: datas, agenda (repetições, próximo compromisso), hábitos (estabilidade, sequências, totais), validação dos dados (`clean`) e decisão e junção da sincronização (`decidirSync`, `mesclar`). Sem interface; vale no navegador (`window.HubLogica`) e no Node.
- `../../shared/sync.js`: leitura e gravação do arquivo no repositório privado (usado aqui e pelos outros apps). `../../shared/fontes.css`: Fraunces e Figtree servidas do repositório.
- `sw.js`: modo offline (rede primeiro, sempre conferindo com o servidor; cópia em cache `atlas-hub-vN`; só apaga caches `atlas-hub-`). Suba o `vN` a cada mudança publicada.
- **Versão nova** (desde 05/12/2026): o app procura versão nova ao abrir e sempre que volta para a tela; quando chega, mostra o aviso "Versão nova pronta · Atualizar" e só recarrega quando a pessoa toca (depois de salvar). Nunca recarrega sozinho.
- `manifest.webmanifest`: instalável, com escopo da raiz do repositório (um ícone só para todos os apps). `icone.svg`, `icone-192.png`, `icone-512.png`: a gravura do Atlas (marfim sobre verde #123B22), vetorizada da imagem do dono. O 512 tem margem para o recorte do Android.

## Onde ficam os dados
- Cópias automáticas em `atlas:hub:copias` (Ajustes › Cópias automáticas); cópia antes de importar.
- **localStorage** `atlas:hub`: todo o estado (tarefas, agenda, metas, hábitos, contagens, Destino, ajustes). `destino`: `[{id, n, ini, rec, quedas, criado, tipo, custo?, min?}]` (ms; sem tipo vira "outro"); sincroniza (junta pelo id: contagem mais recente, maior recorde, recaídas somadas) e vai no arquivo exportado. O PIN não sincroniza: cada aparelho tem o seu. As datas da contagem ficam em `contagens` (`{id, t, d, h, p, ini}`; `ini` vazio nas criadas antes da ampulheta, e ganha a data de hoje ao editar), vão na sincronização (juntam pelo id; só uma principal, a do aparelho que mudou por último) e no arquivo exportado. `semanas`: revisões de domingo `[{w, ok, trav, aj, andares, meta, u}]` (w = segunda da semana; sincroniza juntando pela semana, vale a mais recente; vai no arquivo exportado). `atlas:hub:sync`: versão da última sincronização.
- **IndexedDB** `atlas-hub`, store `fotos`: as fotos das metas (chave = id da meta), reduzidas para 900 px. Não vão na sincronização (são grandes): em outro aparelho a meta mostra a gravura. Vão no arquivo exportado (`fotos`) e voltam na importação.
- Lê (só lê) `atlas:trilha:resumo`, que a Trilha grava: números agregados por área e disciplina para os indicadores das submetas.
- **Sincronização**: arquivo `atlas/hub.json` no repositório privado `oLealsp/enem-dados`. Usa a chave colada no ATLAS (`atlas:sync-token`) ou, se não houver, a que já foi colada na Trilha (`sync-token`, mesmo domínio). Ao abrir, ao voltar para o app e 4 s depois de cada mudança.
  Se os dois aparelhos mudaram, junta pelo id: o mais novo vence em conflito, os registros dos hábitos se somam dia a dia e o que foi apagado (`apagados`) não volta.
- **Exportar/Importar** nos Ajustes: arquivo `atlas-hub-AAAA-MM-DD.json` (`{tipo:"atlas-hub", dados}`). A importação também aceita o formato do artefato antigo.
- O código começa **vazio**: nada pessoal no repositório. Nome, revisão, impulso e afins são dados do aparelho.

## Testes
- Lógica: `node --test` na raiz do repositório (roda `apps/hub/testes/*.test.js` e `shared/testes/*.test.js`).
- Versão nova em todos os apps (Diário e Dieta incluídos): `node apps/hub/testes/versao-nova.js` (serve um sw.js diferente e confere o aviso, que nada recarrega sozinho e que tocar atualiza; confere também que, com o modo offline ativo, o pedido ao GitHub chega com a chave).
- Obra da semana no navegador: `node apps/hub/testes/obra.js`.
- Navegador: `node apps/hub/testes/navegador.js` (tela de celular, dados fictícios, GitHub simulado). Testa abrir, tarefas, Ajustes, importar, metas (destaque com foto, submeta pelo modelo com números da Trilha, mural Ir, recarregar), exportar (com fotos), abrir a Trilha e voltar, modo offline, a sincronização entre dois aparelhos e abrir o Diário (tela da senha) e voltar, e abrir a Dieta (formulário da meta).

## O que não existe fora do claude.ai
- "Organizar com IA" (precisa do claude.ai): os botões não aparecem.

## Como usar (tutorial das abas)
- Cada aba abre com um "Como usar" fechado no topo (desde 05/12/2026): passos curtos em `AJUDA_ABAS`, no `index.html`. Só texto; nada é salvo (aberto ou fechado vale só enquanto o app está aberto).
- Mudou um botão ou uma função de uma aba? Atualize o texto dela. Teste: `node apps/hub/testes/ajuda.js` (os 7 apps: hub, Trilha, Financeiro, Treino, Inglês, Diário e Dieta).

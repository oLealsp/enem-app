# treino: Trilha de Treino
Boxe e peso do corpo, 12 semanas de segunda a sexta, 30 min por dia. Veio do artefato "Trilha de Treino" do claude.ai (migrado em 03/12/2026), agora sem nada do Claude.
Endereço no GitHub Pages: `<pages>/atlas/apps/treino/`. Abre pelo ATLAS; o **← ATLAS** no topo volta para `../hub/`.

## O que faz
- **Trilha**: categoria (Mosca a Pesado) pela prova de nível, XP, sequência, calendário das 12 semanas em 3 fases (a fase seguinte libera com a prova da semana 4 e 8).
- **Treino**: o treino do dia (aquecimento, força com séries prescritas pela última prova, sombra de boxe com rounds, circuito, alongamento), cronômetro e descanso, figuras animadas dos exercícios.
- **Biblioteca**: todos os exercícios com passos, erros comuns, versão mais fácil e mais difícil.
- **Dados**: resumo, provas de nível, evolução por exercício, histórico, sincronização, exportar/importar JSON e CSV.

## Visual
- Gravura do ATLAS (desde 03/12/2026), tema escuro: `shared/gravura.css` com `data-app="treino"` (acento #E8804A, do emblema da luva). O bloco "Gravura do ATLAS" no fim do CSS liga as variáveis do app às `--g-*`, deixa os botões em pílula e põe as abas numa barra embaixo com ícones.

## Arquivos
- `index.html`: interface (HTML, CSS e JS num arquivo só, sem build). As figuras e a biblioteca estão aqui.
- `logica.js`: datas, calendário das 12 semanas (`montarSlots`), níveis e categorias da prova (`lvl`, `provaCats`), sequência, validação (`limpar`, aceita o JSON do artefato antigo) e junção da sincronização (`mesclar`). Vale no navegador (`window.TreinoLogica`) e no Node.
- `sw.js`: modo offline (cache `atlas-treino-vN`, só apaga caches `atlas-treino-`).
- Fontes e sincronização vêm de `../../shared/`.

## Onde ficam os dados
- **Cronômetro em andamento** (`cron`): gravado ao iniciar; se o app fechar, continua de onde estava ao abrir. Cópias automáticas em `atlas:treino:copias` (aba Dados › Cópias automáticas).
- **localStorage** `atlas:treino`: todo o estado. `atlas:treino:sync`: última sincronização.
- **Sincronização**: arquivo `atlas/treino.json` no repositório privado `oLealsp/enem-dados`, com a mesma chave do ATLAS (`atlas:sync-token`, ou a da Trilha). Cada treino vence pelo horário da última mudança; conquistas se somam.
- **Exportar/Importar** na aba Dados: `atlas-treino-AAAA-MM-DD.json` (`{tipo:"atlas-treino", dados}`). A importação aceita o JSON do artefato antigo (`{inicio, sessoes}`).
- O código começa vazio: a trilha começa no dia em que o app é aberto pela primeira vez (dá para mudar a data na aba Trilha).

## Testes
- Lógica: `node --test` na raiz (roda `testes/logica.test.js`).
- Navegador: `node apps/treino/testes/navegador.js` (abas, anotar e recarregar, exportar, importar o formato antigo, sincronização entre dois aparelhos, offline).

# ingles: Trilha de Inglês
Gramática e leitura do A1 ao C1 em 50 unidades, 30 min por dia (trilha + Duolingo + conversa no Gemini). Veio do artefato "Trilha de Inglês" do claude.ai (migrado em 03/12/2026), agora sem depender do Claude.
Endereço no GitHub Pages: `<pages>/atlas/apps/ingles/`. Abre pelo ATLAS; o **← ATLAS** no topo volta para `../hub/`.

## O que faz
- **Hoje**: prova de nível, sessão do dia (gramática, leitura, avaliação da semana, revisão), minutos da trilha, Duolingo e Gemini.
- **Trilha**: 50 unidades com 7 etapas (aquecimento, base, videoaula, texto em contexto, dúvidas, questões, lacunas).
- **Leitura**: textos graduados A2–B2 com glossário e perguntas, mais os criados com IA.
- **Progresso**: nível, horas até o domínio, calibração da certeza, minutos por dia, acerto por unidade, sincronização, exportar/importar.
- **Método**: as técnicas e as fontes.

## IA sem dependência
Os 4 recursos que usavam a IA do Claude (dúvida da lição, dúvida da unidade, texto novo, orientação) agora **montam o pedido e copiam** para colar no Gemini ou em outra IA. A resposta pode ser colada de volta: dúvidas ficam guardadas na unidade, e o texto novo (JSON) entra na lista de leitura (`lerTextoGerado` valida).

## Visual
- Gravura do ATLAS (desde 03/12/2026), tema escuro: `shared/gravura.css` com `data-app="ingles"` (acento #4FC9C4, do emblema da pergaminho). O bloco "Gravura do ATLAS" no fim do CSS liga as variáveis do app às `--g-*`, deixa os botões em pílula e põe as abas numa barra embaixo com ícones.

## Animações
- `shared/movimento.css/js` (desde 03/12/2026, só visual): onda e vibração leve ao tocar, alternativa escolhida e palavra montada dão um pulo, ao conferir a certa ganha anel e a vibração muda entre acerto e erro, celebração discreta no fim da sessão (completa quando a unidade é concluída), cartões entram em sequência ao trocar de aba, aviso sobe de baixo.
- Progresso › Toque: "Vibração ao tocar" (`atlas:vibrar`, vale para todos os apps). Com "reduzir movimento" no celular, nada anima.

## Arquivos
- `index.html`: interface e conteúdo (unidades, questões, textos), sem build.
- `logica.js`: datas, nível, revisão espaçada (`registrarResposta`), leitura do texto colado (`lerTextoGerado`), validação (`limpar`, aceita o backup do artefato antigo) e junção da sincronização (`mesclar`). Vale no navegador (`window.InglesLogica`) e no Node.
- `sw.js`: modo offline (cache `atlas-ingles-vN`). Procura versão nova ao abrir e ao voltar para a tela; mostra "Versão nova pronta · Atualizar" e só recarrega quando o dono toca, depois de salvar (desde 05/12/2026; teste em `apps/hub/testes/versao-nova.js`).
- Fontes e sincronização vêm de `../../shared/`.

## Onde ficam os dados
- Cópias automáticas em `atlas:ingles:copias` (Progresso › Cópias automáticas); cópia antes de importar e de recomeçar do zero.
- **localStorage** `atlas:ingles`: todo o estado. `atlas:ingles:sync`: última sincronização.
- **Sincronização**: `atlas/ingles.json` no repositório privado `oLealsp/enem-dados`, com a chave do ATLAS. Na junção, minutos do dia ficam com o maior valor, questões com o histórico maior, textos criados e avaliações se somam.
- **Exportar/Importar** em Progresso: `atlas-ingles-AAAA-MM-DD.json` (`{tipo:"atlas-ingles", dados}`). A importação aceita o texto do "Copiar backup" do app antigo salvo como .json.

## Testes
- Lógica: `node --test` na raiz.
- Navegador: `node apps/ingles/testes/navegador.js` (abas, dúvida copiada e resposta guardada, texto novo colado, exportar, importar o backup antigo, sincronização entre dois aparelhos, animações e reduzir movimento, offline).

## Como usar (tutorial das abas)
- Cada aba abre com um "Como usar" fechado no topo (desde 05/12/2026): passos curtos em `AJUDA_ABAS`, no `index.html`. Só texto; nada é salvo (aberto ou fechado vale só enquanto o app está aberto).
- Mudou um botão ou uma função de uma aba? Atualize o texto dela. Teste: `node apps/hub/testes/ajuda.js` (os 5 apps).

## Cartão para o story (desde 05/12/2026)
- Botão **Compartilhar no story**: imagem 1080×1920 no estilo capa do ATLAS (aprovado em 05/12/2026: cor profunda do app no alto, símbolo do ATLAS grande com brilho, números num painel escuro, assinatura com o símbolo e o lema; o símbolo vem de `shared/atlas-emblema.js`, guardado pelo `sw.js`) com o resumo do dia ou da semana (`shared/cartao.js` desenha; o resumo vem de `resumoCartao`). Fundo Gravura ou sem fundo (adesivo sobre foto). Compartilha pelo celular (Instagram › Stories) ou salva o PNG. Não grava nada.
- Treino: abre sozinho ao marcar **Completa**; no dia de prova mostra a categoria. Inglês: no cartão "Seus 30 minutos". Trilha: no "Mínimo de hoje" e em Progresso › Sua semana.
- Teste: `node apps/hub/testes/cartao.js` (com `CARTAO_SAIDA=pasta` guarda as imagens).

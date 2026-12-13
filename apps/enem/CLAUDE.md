# enem: Trilha do Conhecimento
App de estudo para o ENEM, usado principalmente no celular e instalável como PWA (funciona offline).
Endereço no GitHub Pages: `<pages>/atlas/apps/enem/`. Abre pelo hub (ATLAS); o link **← ATLAS** no topo volta para ele (`../hub/`).

## O que faz
- **Hoje**: próximo passo do dia ("Estudar agora"), sessão livre, foco com cronômetro, plano da semana.
- **Trilha**: 129 conteúdos (122 + 7 de Matemática básica) em 4 áreas (LC, CH, CN, MT), todos com status, texto-base, videoaula e roteiro "O que você precisa saber". Os 40 que faltavam (Português, Literatura, Leitura, Inglês, Biologia, Física, Química) foram escritos em 03/12/2026 (`fonte_lc2.py`, `fonte_cn2.py`). O texto-base aceita `## título`, `- lista`, `> exemplo`, `**negrito**`, `*itálico*` e `[[fig:nome]]` (figura SVG de `fonte/dados/figuras.json`, gerado por `figuras.py`, que também põe o marcador no texto; 12 figuras em Matemática e Natureza).
- **Jeito de estudar por matéria** (desde 05/12/2026; `exercicios-logica.js`, `MODO`): cada disciplina tem um modo, que decide as etapas numeradas do conteúdo (as outras ficam em **Material de apoio**, opcional):
  - **Treino pesado** (Matemática básica, Matemática): treino até dominar e, na Matemática, questões do ENEM.
  - **Conceito e memória** (Biologia, Física, Química): texto, vídeo, lembrar e praticar (flashcards e exercícios), questões.
  - **Ver e aplicar** (Humanas, Redação): vídeo, texto, resumo, questões.
  - **Interpretação** (Linguagens): texto e pelo menos 10 questões.
- **Treino até dominar**: cada item de "O que você precisa saber" vira um treino (`fonte/dados/habilidades.json`). Item de exercício: explicação curta, exemplo resolvido, diagnóstico de 10 (acertou 9, pula; errou 2, para) e blocos de 20 com teclado na tela e correção na hora. Domina com 90% em 2 blocos de dias diferentes e 60 exercícios no total. Item de memória: flashcard; domina ao lembrar em 2 dias diferentes (volta em 1 e 3 dias). **Treino misturado** (10 exercícios de todos os itens) na revisão. Os exercícios são infinitos: geradores em `geradores-mt.js` e `geradores-cn.js`.
- **Níveis, dica e resolução que ensina** (desde 08/12/2026; pedido do dono: resolução era frase pronta, perguntas repetiam e o nível era baixo): geradores marcados com `comNiveis` têm 3 níveis (1 fixar, 2 aplicar, 3 ENEM). O nível sobe com 3 acertos seguidos e desce com 2 erros seguidos (`nivelAgora`); o diagnóstico e o misturado começam no 2, o bloco no 1 (no 2 se já teve bloco bom). Cada exercício traz `dica` (botão antes de responder, sem a resposta), `como` (como pensar), `passos`, `porque` (motivo de cada alternativa) e `vis` (desenhos). Nesses itens o domínio também exige acertos no nível 3: o registro ganha `n3`; diagnóstico precisa de 5 e bloco de 8 (`CRIT.n3Diag`, `CRIT.n3Bloco`). Registros antigos, sem `n3`, valem como antes. A sessão não repete pergunta+alternativas e não repete a mesma resposta em seguida (`sessao`, `ajustar`).
  - **Todos os 166 geradores têm níveis** (terminado em 08/12/2026): Matemática básica, Matemática e Natureza. Cada conteúdo tem um teste de "casos conhecidos" em `testes/exercicios.test.js` (Punnett, Carnot em kelvin, ângulo entre ponteiros às 3h40, escada que escorrega, diagonal da caixa, bissetriz, BANANA, Bayes do teste de doença etc.).
  - Nível 3 traz problema no estilo ENEM (contexto, mais de um passo, pegadinha comum dita no passo a passo: "erro comum: ...").
  - `r2` arredonda com correção de ponto flutuante (28,875 → 28,88) e os textos usam ponto no milhar (1.000), nunca espaço, que quebrava linha no celular.
  - As questões oficiais do ENEM quase não têm resolução (1 de 182 no pacote de 2023): ponto aberto, fora desta etapa.
- **Visuais** (`visual.js`, desde 08/12/2026): desenhos em SVG feitos por funções puras: reta numérica com saltos, MMC com saltos que se encontram, barras de fração, pizza, conjuntos numéricos, tabela, fatoração em coluna, conta armada, Venn, gráfico de função, colunas, grade de 100, retângulo, triângulo, círculo e bloco; na Matemática (08/12/2026): retas de um sistema, parábola, ângulos (complementares, suplementares, opostos pelo vértice, paralelas com transversal, polígono), triângulo qualquer (ângulos, lados, paralela à base, altura), feixe de Tales, figuras planas (paralelogramo, trapézio, losango, L, fachada, coroa), sólidos (cilindro com água, cone, pirâmide, esfera, prisma), relógio de ponteiros, ciclo trigonométrico, casinhas do princípio multiplicativo, urna e grade de dois dados; em Natureza: quadro de Punnett (letras ou gametas prontos `ga`/`gb`, casas destacadas em `marca`), pirâmide de energia, escala de pH, termômetros °C/K/°F, átomo em camadas, circuito em série/paralelo, olho com lente, onda, forças num bloco, doação de sangue, béquer com fases e linha do tempo. Os desenhos (`vis`) só aparecem na resolução, nunca antes de responder (a legenda pode trazer a conta). Exceção: `fig` é o desenho que a própria pergunta precisa (ex.: "os ângulos α e β marcados") e aparece junto do enunciado, sem dar a resposta. Fração empilhada no texto com `fr(n, d)` (vira `⟦n∕d⟧`; `plano()` volta para n/d). Exploradores com controle deslizante no "Aprender" (`EXPLORA`, por gerador); mexer no controle só redesenha, não salva nada.
- **Matemática básica** (desde 05/12/2026): primeira disciplina de Matemática (7 conteúdos, código do caderno `MB`), só treino, sem questões do ENEM. Ficou separada para não mudar os códigos `MAT` do caderno.
- **Revisão** (aba própria desde 13/12/2026, entre Trilha e Questões, com o número do que vence hoje): **cards de memória** (de todos os conteúdos começados e as "Minhas perguntas"), **questões do ENEM** da revisão espaçada e **conteúdos** que voltam em 1, 7 e 30 dias. A sessão de cards mistura matérias (`embaralhaMat`, sem repetir matéria em sequência quando dá), em tela cheia (`body.sessao`). Novos entram no máximo 15 por vez (`NOVOS_DIA`), primeiro os dos conteúdos em estudo e alternando matérias. **Baralhos** por matéria para revisar quando quiser (sem nada vencendo: revisão livre de 20). "Próximos 7 dias" mostra quanto vence em cada dia. Lógica em `filaCards`, `baralhos`, `semanaRev`, `respondeCard` (o card do conteúdo grava `{t:'c'}` em `mapa[c].hab[i].reg`, como no treino). Teste: `fonte/teste_revisao_cards.py`.
- **Cards de memória em Humanas e Linguagens** (13/12/2026): 348 cards novos (247 de Humanas, 101 de Linguagens), um por item de "O que você precisa saber", em `fonte/dados/fonte_hab_ch.py`, `fonte_hab_ch2.py` e `fonte_hab_lc.py` (pergunta, resposta). Total: 430 cards em 129 conteúdos. Nesses modos ("Ver e aplicar" e "Interpretação") os cards são **opcionais** (cartão "Cards de memória · opcional", classe `.opc`): não entram nas etapas para finalizar.
- **Manutenção dos cards** (`EX.INT_CARD`, 13/12/2026): o card volta em 1 e 3 dias até fixar (2 dias lembrados) e depois em 7, 21 e 60 dias (`manut`); esqueceu, volta para o treino. Antes, card dominado não voltava nunca.
- **Prioridade no ENEM** (13/12/2026, cartão dobrável acima da lista da Trilha): os 6 conteúdos não finalizados da área com maior `peso × (1 − acerto)`, em que peso é a parte das questões oficiais da área ligadas ao conteúdo (`prioridade`; sem questões feitas, acerto 0; precisa de pelo menos 40 questões da área baixadas).
- **Recuperar as fáceis** (13/12/2026, aba Questões): questões fáceis e médias (dificuldade do INEP) cuja última resposta foi errada, da mais fácil, até 15 por sessão (`faceisErradas`, `FACEIS_N`). Teste dos dois: `fonte/teste_prioridade.py`.
- **Questões**: banco de questões com filtros em cascata, simulados, revisão espaçada, favoritas, notas e caderno de erros (ponte com o caderno físico: código e foto da página).
- **Progresso**: desempenho por área, nota estimada pela TRI e aba da Fátima.
- **Dados**: provas oficiais do ENEM (2009–2025) baixadas sob demanda, backup e restauração, sincronização entre aparelhos.
- Tela de entrada escolhe a pessoa: o dono (`adm`) ou a Fátima (`fatima`), que tem uma área própria em tema claro.

## Visual
- Gravura do ATLAS (desde 03/12/2026): carvão quente, Fraunces nos títulos, Figtree no texto, botões em pílula, cartões arredondados, azul da coruja (#8FA9E0) como acento. É a última camada do CSS (`v6`) no `app.src.html`; as camadas antigas ficaram por baixo.
- Abas numa barra fixa embaixo, com ícones; a barra e o cabeçalho somem durante a resolução de questões e do treino (`body.sessao`; desde 13/12/2026 o cabeçalho também, porque a barra da sessão cortava o título). Tabelas largas ficam dentro de `.tab-rola` (rolam no cartão, não na tela). Teste: `fonte/teste_tela_dez.py`.
- Área da Fátima: tema claro do ATLAS (fundo #F4F0E8, cartões #FFFDF8, pílula escura, acento azul-coruja #14295F, erro #B23A2B), letra grande e botões altos mantidos. Bloco "Gravura clara" no fim do primeiro `<style>` de `fonte/fatima.html`.
- Fontes de `../../shared/fontes.css` (funcionam offline; o `sw.js` guarda).

## Animações
- `shared/movimento.css/js` (desde 03/12/2026, só visual; carregados no `app.src.html`): onda e vibração leve ao tocar, alternativa marcada dá um pulo, vibração diferente para acerto e erro ao conferir, celebração discreta no fim da sessão de questões e do foco, celebração completa ao finalizar um conteúdo, brilho e 3 vibrações quando o foco cumpre o mínimo, relógio do simulado pulsa nos últimos 10 s, minutos de hoje contam até o valor novo, cartões entram em sequência ao trocar de tela.
- Área da Fátima: a resposta aparece com um pulo e a lição concluída tem celebração discreta.
- Dados › Toque: "Vibração ao tocar" (`atlas:vibrar`, vale para todos os apps). Com "reduzir movimento" no celular, nada anima.

## Arquivos principais
- `index.html`: o app inteiro, **gerado**. Não edite à mão.
- `fonte/app.src.html`: código-fonte do app (HTML, CSS e JS num arquivo só). A lógica e a interface estão misturadas aqui.
- `fonte/fatima.html`: tela de escolha de pessoa e área da Fátima, embutida no index pelo build.
- `fonte/build.py`: monta o app. Troca os marcadores `/*TAX*/`, `/*SEED*/`, `/*TERMO*/`, `/*CONT*/`, `/*SABER*/`, `/*HAB*/`, `/*INC*/` e `/*FIG*/` pelos JSON de `fonte/dados/` e embute o fatima.html.
  Fluxo: `cd fonte && python3 build.py && cp index.html ../index.html` (o `fonte/index.html` não vai para o repositório).
- `fonte/dados/`: trilha (`trilha-ordem.json`), taxonomia, TRI, textos e vídeos por conteúdo (`conteudos-*.json`, `saber.json`), questões incompletas, além dos scripts que geram esses JSON (`fonte_*.py`, `gera_ch.py`). Nada pessoal: o app publicado começa vazio.
- `fonte/converter*.py`, `classificar*.py`, `casar_tri*.py`, `enriquecer.py`, `novos_anos.py`: scripts que geram os pacotes de provas.
- **Gabaritos do INEP** (13/12/2026, `fonte/inep/`): `itens.py` baixa só o `ITENS_PROVA_AAAA.csv` de dentro do zip de microdados do INEP com pedidos de intervalo (8 s por ano, nada vai para o repositório; o servidor do INEP não manda o certificado intermediário, que está em `rnp-icpedu-gr46-ov-tls-ca-2025.pem` e é somado às autoridades do sistema). `casar.py` casa cada questão com o item oficial (mesma lógica do `casar_tri2.py`) e grava `gabaritos-inep.json`; `aplicar.py` põe nos pacotes: conferência do INEP em todas, 16 gabaritos corrigidos (o da transcrição fica em `gabaritoTranscrito`) e 10 itens anulados pelo INEP (`anulada`, `motivoAnulacao`). No app, o acerto de respostas antigas segue o gabarito atual (`reindex`), a resposta marcada fica. Testes: `testes/pacotes.test.js` e `fonte/teste_gabarito_inep.py`.
- **Questão ligada ao conteúdo** (13/12/2026): `fonte/dados/questoes-conteudo.json` (id → conteúdo da `trilha-ordem.json`), revisado questão por questão, e `fonte/ligar_conteudos.py`, que põe `assunto`, `disciplina` e `classificacao.metodo = "revisada"` e sobe a versão dos pacotes. Antes os assuntos vinham de palavras-chave (cerca de 1 em 5 errado) e 636 questões estavam sem assunto; mudaram 1.505. Ficam sem assunto só as 77 de espanhol e 2 sem conteúdo que sirva. Educação Física fica em "Linguagem verbal e não-verbal"; artes visuais, dança, música e teatro em "Arte e Literatura: conceitos iniciais". Questão nova: acrescente no JSON e rode o script.
- `fonte/dados/explicacoes.json` + `fonte/explicar.py`: explicações escritas à mão (e correções de assunto) aplicadas aos pacotes; sobem a versão do pacote. Começaram pelas 11 questões erradas até 03/12/2026.
- `packs/`: provas oficiais em JSON (`enem-AAAA.json`, cerca de 115 MB) e `index.json`. O app baixa via `fetch('packs/…')`.
- `exercicios-logica.js`: modos por matéria, critério de domínio, conferência de respostas (aceita 3,5 · 7/2 · −4 · 1.200), flashcards e junção (`mesclarHab`). `geradores-mt.js` e `geradores-cn.js` registram os geradores de exercícios. Testes: `testes/exercicios.test.js` (todo gerador aceita a própria resposta; todo item do `habilidades.json` aponta para um gerador que existe; níveis, domínio com `n3`, sessão sem repetição) e `testes/visual.test.js`.
- `fonte/dados/fonte_habilidades.py` (+ `fonte_hab_mt.py`, `fonte_hab_cn.py`): gera `habilidades.json` (explicação e exemplo de cada item de exercício, pergunta e resposta de cada flashcard) e põe a Matemática básica no `saber.json` e no `trilha-ordem.json`. Rodar de dentro de `fonte/dados/`.
- `fatima-logica.js`: validação e junção do progresso da Fátima (`limparF`, `mesclarF`, `pacote`). Carregado pelo `fatima.html`.
- `sw.js`: service worker. Cache `enem-app-vN` (só apaga caches com prefixo `enem-`); a página vem sempre da rede primeiro e os packs não passam pelo cache. Só mexe em pedidos do próprio endereço: os do GitHub passam direto (desde 07/12/2026; antes ele refazia o pedido sem a chave e a sincronização não funcionava com o modo offline ativo). Suba o número da versão quando mudar os arquivos fixos. Procura versão nova ao abrir e ao voltar para a tela; mostra "Versão nova pronta · Atualizar" e só recarrega quando o dono toca, depois de salvar (desde 05/12/2026; teste em `apps/hub/testes/versao-nova.js`).
- `manifest.webmanifest`, `icon.svg`: PWA.

## Onde ficam os dados
- **IndexedDB** `enem-questoes`, store `kv`: `estado` (todo o progresso: tentativas, revisões, favoritas, notas, simulados, estudo, mapa da trilha, lacunas, preferências), `ses` (sessão em andamento), `pack:<id>` (provas importadas) e `foto:<id>` (fotos do caderno).
- **Treino** (desde 05/12/2026): `estado.mapa[conteúdo].hab[i].reg` = lista de `{ts, d, t, n, ok}` (t: `d` diagnóstico, `b` bloco, `p` treino interrompido, `r` misturado, `c` flashcard). A sincronização une as listas (`mesclarHab`), nunca sobrescreve. O treino em andamento fica em `estado.exAt` (só neste aparelho) e volta se o app fechar; sair no meio grava o que foi feito como `p`.
- **localStorage** `atlas:trilha:resumo` (desde 05/12/2026): a cada salvamento, `resumoAtlas()` grava números agregados (por área e disciplina: conteúdos finalizados/total, questões, acertos, nota TRI; e o total de simulados) para as submetas do ATLAS. Só leitura do lado do hub; o progresso continua só no IndexedDB.
- **localStorage**: o hub reaproveita a `sync-token` daqui para sincronizar. `quem` (pessoa escolhida), `fatima-rel` (área da Fátima), `sync-token`, `sync-repo` e `sync-ult` (sincronização).
- **Progresso da Fátima**: IndexedDB `fatima` no aparelho dela (+ `copias-fatima`, uma por dia). Com a chave do Everton colada em Ajustes de leitura (fica em `atlas:sync-token`), cada lição vai sozinha para `atlas/fatima.json` (estado completo + resumo); a junção (`fatima-logica.js`, `mesclarF`) une sessões e nunca apaga nada, e um celular novo recupera tudo. A aba Progresso › Fátima do Everton busca esse arquivo sozinha. O envio pelo WhatsApp continua como alternativa.
- **Sincronização**: com uma chave do GitHub colada no app, o progresso é juntado no repositório privado `oLealsp/enem-dados` (`progresso.json`). A chave fica só no localStorage do aparelho.
- **Cópias automáticas**: IndexedDB `copias` (uma por dia, últimos 3 dias, mais cópias "antes de restaurar/zerar"); aba Dados › Cópias automáticas.
- **Versão nova**: o app não recarrega sozinho; mostra "Versão nova pronta · Atualizar" e só recarrega ao tocar, depois de salvar.
- **Backup**: a aba Dados baixa um arquivo `trilha-enem-AAAA-MM-DD.json` (`tipo: progresso-enem`) ou gera o texto para copiar, e restaura a partir de arquivo ou texto colado.

## Testes
Ficam em `fonte/teste*.py` e usam Python + Playwright (navegador real, viewport de celular).
- A maioria roda a partir de `apps/enem/` e abre `index.html`: `python3 fonte/teste_hoje.py`.
- `teste_conteudos.py` e `teste_humanas.py` rodam de dentro de `fonte/`, com um `index.html` copiado para lá (o `.gitignore` já ignora essa cópia).
- Os testes usam os dados fictícios de `fonte/teste_seed.json`, injetados em `window.__SEED_TESTE`. O app publicado não tem dados iniciais; `teste_sem_dados.py` garante isso.
- As capturas de tela que os testes geram são ignoradas pelo `.gitignore`.
- `teste_fatima_sync.py` cobre o envio automático da Fátima com GitHub simulado (envio, recebimento no painel, celular novo). A lógica da junção tem testes `node --test` em `testes/fatima.test.js`.
- `teste_seguranca.py` cobre as cópias automáticas, a restauração e o aviso de versão nova.
- `teste_movimento.py` cobre as animações e o "reduzir movimento" (o servidor dele começa na raiz do repositório, para achar `../../shared/`). Nos outros testes, o servidor começa em `apps/enem/` e os arquivos de `shared/` aparecem como 404 no console, sem falhar.
- `teste_niveis.py` cobre os níveis (começa no 2, sobe para o 3), a dica, a resolução com o porquê das alternativas, os exploradores, o `n3` gravado e o treino antigo em andamento.
- `teste_treino.py` cobre os modos por matéria, o diagnóstico, os blocos, o teclado, o treino que volta depois de fechar, os flashcards e a junção do `hab`.
- `teste_usabilidade.py` cobre as correções da análise de dez/2026 (conferência do INEP, "Comece por aqui", conteúdos completos).
- `teste_auditoria.py` é um relatório (tamanho dos alvos de toque, rolagem horizontal), não um teste de passa/falha.
- Neste ambiente: `pip install playwright==<versão do Playwright do Node>` e `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.

## Pendências em relação às regras da raiz
Ainda não resolvidas. Não mude sem combinar antes.
- Os testes são Python/Playwright, não `node --test`, e a lógica não está separada da interface.
- Existe etapa de build (`build.py`), embora o `index.html` gerado fique no repositório e abra direto no navegador.
- O diário, as lacunas e o progresso exportados do Notion saíram do app em 01/12/2026, mas continuam no histórico do git.
- O progresso fica no IndexedDB, não no localStorage.
- As chaves genéricas de localStorage (`quem`, `sync-*`) podem colidir com outros apps no mesmo domínio do GitHub Pages.

## Como usar (tutorial das abas)
- Cada aba abre com um "Como usar" fechado no topo (desde 05/12/2026): passos curtos em `AJUDA_ABAS`, no `fonte/app.src.html`. Só texto; nada é salvo (aberto ou fechado vale só enquanto o app está aberto).
- Mudou um botão ou uma função de uma aba? Atualize o texto dela. Teste: `node apps/hub/testes/ajuda.js` (os 5 apps).

## Cartão para o story (desde 05/12/2026)
- Botão **Compartilhar no story**: imagem 1080×1920 no estilo capa do ATLAS (aprovado em 05/12/2026: cor profunda do app no alto, símbolo do ATLAS grande com brilho, números num painel escuro, assinatura com o símbolo e o lema; o símbolo vem de `shared/atlas-emblema.js`, guardado pelo `sw.js`) com o resumo do dia ou da semana (`shared/cartao.js` desenha; o resumo vem de `resumoCartao`; na Trilha, em `resumo-logica.js`). Fundo Gravura ou sem fundo (adesivo sobre foto). Compartilha pelo celular (Instagram › Stories) ou salva o PNG. Não grava nada.
- Treino: abre sozinho ao marcar **Completa**; no dia de prova mostra a categoria. Inglês: no cartão "Seus 30 minutos". Trilha: no "Mínimo de hoje" e em Progresso › Sua semana.
- Teste: `node apps/hub/testes/cartao.js` (com `CARTAO_SAIDA=pasta` guarda as imagens).

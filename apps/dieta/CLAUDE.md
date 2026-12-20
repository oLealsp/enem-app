# dieta: Dieta
Diário de calorias, cardápio da semana e peso (criado em 20/12/2026). Pedido do dono: "app de dieta com acompanhamento, cardápio sugerido, tabela da semana, refeições do dia, gráfico, animação; no menu do ATLAS". Casa com parar de beber.
Endereço no GitHub Pages: `<pages>/atlas/apps/dieta/`. Abre pelo ATLAS (Meus apps, emblema `pom`); o **← ATLAS** no topo volta para `../hub/`.

## O que faz
Cinco abas numa barra embaixo, no padrão dos outros apps:
- **Primeira vez** (formulário da meta, em 5 passos que deslizam): Você (sexo, idade, altura, peso) · Objetivo (perder, manter, ganhar; peso alvo opcional) · Atividade (5 níveis) · Ritmo (% do peso por semana; em Avançado, proteína em g/kg) · Meta (a conta explicada linha a linha). Barra de passos no alto: tocar vai direto ao passo; erro volta ao passo do campo. "Pular por agora" fica guardado (`atlas:dieta:pulou`). Ao começar: meta, primeira pesagem e cardápio da semana prontos, com confete. Em Ajustes, o mesmo formulário edita o perfil.
- **Hoje**: data com ‹ › para outros dias.
  - **Anéis concêntricos**: o de fora são as calorias (no centro, "restam X kcal" ou "X kcal acima"); dentro, proteína, carboidrato e gordura. Cada anel enche do valor anterior até o novo; completo, ganha um brilho no fim. Passou da meta: âmbar e "a média da semana conta mais que um dia", sem bronca. Legenda com os números e a fibra. Sem meta: só os totais e "Montar minha meta".
  - "X dias anotados seguidos" (`sequencia`).
  - **Faixa da semana** (seg…dom): um mini-anel por dia com quanto da meta foi anotado e um ponto no meio quando ficou perto da meta (10%). Tocar abre Semana › Registro naquela semana.
  - **Comemoração**: quando o total do dia entra na faixa de 10% da meta pela primeira vez no dia, o Hoje brilha uma vez, vibra e mostra "Na medida". Só em memória e em sessionStorage `atlas:dieta:festa`; nada no estado.
  - **Revisão da semana** (cartão, quando está pronta): gasto real, meta de → para, **Aplicar** ou **Manter**.
  - **Pesou hoje?**: anota o peso do dia (some depois de anotado).
  - **Refeições** (as ligadas em Ajustes, mais as que têm algo anotado no dia), cada uma com o carimbo dela (sol nascendo, fruta, sol a pino, xícara, lua, estrela). O cartão "Do cardápio" mostra a sugestão do dia com **Comi** (anota tudo, marcado como do cardápio) e **Troquei** (cada item vira uma lista de trocas do mesmo grupo com quase as mesmas calorias, ou "Não comi este"). Embaixo: **Adicionar** (busca, grupos, refeições salvas, recentes de 30 dias, **Rápido** só com nome, calorias e proteína, e Novo alimento), **Repetir de ontem/dia** (a mesma refeição da última vez, até 7 dias antes) e **Salvar refeição**. Tocar num item anotado muda a quantidade (medida caseira ou gramas), a refeição ou apaga (com Desfazer). Toda anotação tem Desfazer.
  - **Água em ml** (20/12/2026, pedido do dono: "várias opções além de copo, escolher ml, ver quantos ml tenho que tomar"): uma garrafa que enche, "X de Y ml", "faltam" e o último gole. Um botão por recipiente (um toque soma o recipiente inteiro). **Parte ou outro valor** abre uma folha com recipiente, fração (¼ ½ ¾ inteira) ou ml digitados. **−** tira o último gole, com Desfazer. Todo gole tem Desfazer, que tira aquele gole exato (`tirarAgua` com `t`). Um brilho quando bate a meta.
  - Meta de água (`metaAgua`): 35 ml por kg do peso de referência da proteína, arredondada a 50 ml, entre 1,5 e 4 L. Sem peso, 2 L.
  - **O que o copo custava** (só no dia de hoje, se a bebida foi contada em Ajustes).
- **Semana**: **Cardápio** (tabela dos 7 dias × refeições, rola sozinha até a coluna de hoje; tocar numa refeição mostra as quantidades e, se for hoje, Comi/Troquei; total por dia embaixo), **Gerar outro cardápio**, **Não como…** (grupos e alimentos soltos; a família Lactose aparece como "Lactose (troca por zero lactose)", com a dica `#dicaLactose`), aviso "Sua meta mudou" com **Atualizar cardápio** quando a meta se afastou mais de 100 kcal do cardápio. **Registro**: semana a semana (‹ ›), média de calorias e de proteína, dias anotados, dias perto da meta, gráfico de barras com a linha da meta e tabela dia a dia.
- **Evolução**: peso (tendência, ritmo em kg por semana, previsão de chegar ao alvo, gráfico com pesagens, tendência, alvo e previsão; períodos 30 dias, 90 dias e tudo), **Degraus**, pesagens (as 10 últimas, apagar com Desfazer, pesagem de outro dia), calorias dos últimos 14 dias, revisões da semana (o que falta para a primeira, histórico) e bebida.
  - **Degraus** (como o Happy Scale): a escada de 2 em 2 kg do peso do começo até o alvo, em números redondos (o primeiro pelo menos 1 kg depois do começo; o de cima é o alvo, com bandeira; no máximo 12). Cada degrau mostra a data em que a tendência chegou nele ou a data prevista no ritmo atual. Barra "% do caminho". Sem alvo: convite "Pôr o peso alvo" (abre o passo Objetivo).
- **Comida**: busca nos alimentos (sem acento, por grupo), ficha de cada um (por 100 g, medidas caseiras, fonte, **Anotar hoje** na refeição da hora), **Meus alimentos** (novo, editar, apagar; o formulário converte a porção do rótulo para 100 g e guarda um rascunho enquanto digita) e **Refeições salvas** (renomear, apagar).
- **Ajustes**: perfil e meta (a conta explicada), **Meta à mão** (800 a 6.000 kcal, para o número de um nutricionista), refeições do dia (ligar, desligar, renomear; o cardápio se refaz), **Água**, **Bebida**, sincronização, exportar/importar, cópias automáticas, vibração e "Sobre e fontes".
  - **Água** (20/12/2026): meta **Automática**, **À mão** (500 a 8.000 ml) ou **Sem cartão**. Recipientes editáveis, de 1 a 8 (padrão: copo 250, copo americano 190, garrafinha 500, garrafa 1.000 ml).
  - **Bebida** ("o que o copo custava"): quanto bebia por semana (latas de cerveja, doses de destilado, taças de vinho, caipirinhas) e desde quando parou ou diminuiu. Mostra as calorias que deixou de beber, descontando o álcool anotado depois, em latas e em gramas de gordura (`bebidaPoupada`). Aviso de abstinência com SAMU 192. **Não lê o Destino do ATLAS, de propósito**: o Destino é sigiloso e fica atrás do PIN.

## Cálculo e fontes
- Gasto em repouso: **Mifflin-St Jeor** (`tmb`). Gasto do dia = repouso × atividade: 1,2 · 1,375 · 1,45 · 1,55 · 1,725 (`ATIVIDADES`).
- Ritmo: perder 0,25%, 0,5% (padrão), 0,75% ou 1% do peso por semana; ganhar 0,25% ou 0,5% (Helms, 2014). Déficit = ritmo × peso × 7.700 / 7, no máximo 25% do gasto e 1.000 kcal; superávit no máximo 500 kcal (`ajusteDia`, `metaDe`).
- **Piso**: a meta nunca fica abaixo do gasto em repouso, nem de 1.500 (homem) ou 1.200 (mulher); aviso "mínimo seguro". IMC abaixo de 18,5 com objetivo perder: a meta fica no gasto, com aviso.
- Proteína 1,8 g/kg por padrão (1,2 a 2,5 no Avançado; ISSN 2017). Com IMC ≥ 30, a conta usa o peso de IMC 27 (`pesoProteina`). Gordura 25% das calorias (mínimo 0,6 g/kg). Carboidrato no resto. Fibra 14 g a cada 1.000 kcal, no mínimo 25 g (`macros`).
- Editar o perfil: se só mudou objetivo, ritmo, alvo ou proteína, mantém o gasto aprendido; se mudou sexo, idade, altura ou atividade, recalcula (`recalcularMeta`).
- **Tendência do peso**: média móvel exponencial de 10% por dia, como no Hacker's Diet; num intervalo sem pesagem, o passo cresce como se fossem vários dias (`tendencia`). Ritmo = regressão dos últimos 21 dias, com 3 pesagens em pelo menos 7 dias (`ritmo`). Previsão até 3 anos (`previsao`).
- **Gasto real** (`gastoObservado`): últimos 21 dias até ontem; precisa de 10 dias válidos (anotados com pelo menos 40% da meta) e 4 pesagens cobrindo pelo menos 10 dias. Gasto = média do que comeu − variação da tendência × 7.700 / dias (1 kg ≈ 7.700 kcal).
- **Revisão semanal** (`checkin`): 7 dias depois da última (ou do começo da meta). O gasto anda metade do caminho até o observado, no máximo 250 kcal por semana. Aplicar troca a meta; Manter fica com as calorias, mas guarda o gasto ajustado (`registrarCheckin`).

## Base de alimentos
- `alimentos.js`: 317 alimentos (eram 175 até 20/12/2026) em 11 grupos de troca (cereais, feijões, carnes, leite, frutas, verduras, gorduras, doces, prontos, bebidas, álcool), por 100 g (ou 100 ml): kcal, proteína, carboidrato, gordura, fibra e álcool.
- Fonte de cada item (`s`): T = TACO 4ª ed. (NEPA/UNICAMP, 2011; reprodução permitida citando a fonte), U = USDA FoodData Central, R = média de rótulos, E = estimativa pelos ingredientes. Os alimentos do dono têm `s: "P"`.
- **Os valores foram transcritos de memória da TACO, sem baixar a planilha** (a rede da sessão não alcançava o arquivo). São aproximados. Conferir com a planilha oficial quando a rede permitir (referência: `raulfdm/taco-api`, pasta `references`).
- Medidas caseiras aproximadas, com base no IBGE (POF 2008-2009, Tabela de Medidas Referidas).
- A TBCA não pode ser embutida: a licença é CC BY-NC-ND.
- Em 20/12/2026 (pedido do dono: "sou intolerante a lactose, só desnatado ou zero lactose"; "mais alimentos"):
  - 18 versões zero lactose e bebidas vegetais: leite desnatado, semidesnatado e integral zero lactose; iogurte natural, grego e proteico zero lactose; bebida láctea proteica; minas light, mussarela, requeijão light e creme de leite zero lactose; whey isolado; café com leite e vitamina zero lactose; bebida de amêndoas e de soja.
  - Mais carnes, peixes, frutas, verduras, pratos prontos e bebidas.
- **Os ids nunca mudam.** Cada item anotado guarda o id e uma cópia dos números: mudar a lista não muda o histórico.

## Cardápio
- `MODELOS`: refeições com comida brasileira comum e barata (Guia Alimentar), alguns por refeição (café, lanche da manhã, almoço, lanche da tarde, jantar, ceia). As calorias e a proteína do dia se dividem entre as refeições ligadas (`PARTE_KCAL`, `PARTE_PROT`).
- Cada item tem um papel: **p** (fonte de proteína, cresce ou encolhe pela proteína), **c** (base, ajusta pelas calorias) e **x** (fixo). Quantidades em meias medidas; muitas colheres viram uma medida maior (`montarRefeicao`, `medidaPara`). Fica a ±15% da meta (há teste).
- Modelos novos (20/12/2026): crepioca com frango, alcatra com legumes, iogurte proteico com banana e aveia, wrap de frango. A ceia "Fruta" virou "Iogurte com mamão" (a fruta sozinha crescia demais). A castanha-do-pará é sempre 1 unidade fixa (selênio).
- **Não como**: famílias prontas (ovo, lactose, glúten, peixe, porco, carne vermelha, amendoim e castanhas; `FAMILIAS`) ou alimentos soltos. Valem no cardápio e nas trocas.
  - **Lactose** ("Lactose (troca por zero lactose)", desde 20/12/2026): não perde a refeição. `SUBSTITUTOS` e `podeComer` trocam o item pela versão zero lactose (desnatada ou light quando existe). O omelete vira omelete simples. Manteiga e pão na chapa ficam fora da lactose, de propósito.
  - As famílias ganharam itens: ovo (maionese, salpicão etc.), glúten (agora "trigo, cevada", com as cervejas), amendoim (bebida de amêndoas) e carne vermelha.
  - Nas trocas, os itens da mesma família vêm primeiro (ovo por ovo).
- **Semente**: a mesma semente dá o mesmo cardápio. "Gerar outro" usa a seguinte; mudar refeições, "Não como" ou atualizar a meta refaz com a mesma.
- O cardápio vale para todas as semanas: o dia da semana escolhe a coluna (`diaPlano`). Comi e Troquei marcam os itens com `pl: "pl:AAAA-MM-DD:refeição"` (`comeuDoPlano`).

## Visual
- Gravura do ATLAS com `data-app="dieta"`: beterraba profunda #5A1A2E e acento rosa #E89AAE (definidos no próprio `index.html`, sem mexer em `shared/gravura.css`).
- Emblema `pom` (no ATLAS e no topo do app): romã com coroa, em marfim sobre a beterraba, com uma metade aberta mostrando as sementes.
- Cores dos macros: proteína #E89AAE, carboidrato #E3B95B, gordura #8FB7A8, fibra #A8CF8A, água #8FB0D9.
- Pontinho na cor do grupo em cada alimento: cereal #E3B95B, feijão #B88C6E, carne #DE8A6E, leite #E9DFC4, fruta #F0A065, verdura #A8CF8A, gordura #C9C77E, doce #E89AAE, pronto #A39D92, bebida #8FB0D9, álcool #B193D9.
- Estados vazios com gravuras a traço (balança, pote, prato, escada). Animações de `shared/movimento.js` (anéis, barras e números que contam); com "reduzir movimento", nada anima.

## Arquivos
- `index.html`: interface, sem build.
- `logica.js`: datas, refeições, meta (`tmb`, `metaDe`, `metaInicial`, `recalcularMeta`, `metaManual`), alimentos e itens (`itemDe`, `itemRapido`, `requantificar`, `totais`, `buscar`, `recentes`, `repetirDe`, `trocas`), cardápio (`montarCardapio`, `expandeEvitar`, `podeComer`, `SUBSTITUTOS`), água (`metaAgua`, `tirarAgua`), peso (`tendencia`, `ritmo`, `previsao`, `degraus`), revisão (`gastoObservado`, `checkin`, `registrarCheckin`), semana (`semana`, `sequencia`, `serieKcal`), bebida (`bebidaPoupada`), validação (`limpar` e os `limpar*`) e junção (`mesclar`). Vale no navegador (`window.DietaLogica`) e no Node.
- `alimentos.js`: a base de alimentos (`window.DietaAlimentos`).
- `sw.js`: modo offline (rede primeiro, cache `atlas-dieta-vN`, só apaga caches `atlas-dieta-`). Aviso de versão nova; só atualiza quando o dono toca, depois de salvar. Suba o `vN` a cada mudança publicada (v4 em 20/12/2026).

## Onde ficam os dados
- **localStorage** `atlas:dieta`: `{v, atualizado, perfil, meta, cfg, dias, pesos, meus, salvas, plano, bebida, checkins, apagados}`.
  - `perfil`: `{sexo, ano, alt, peso, alvo, ativ, obj, ritmo, prot, u}` (peso e alvo 0 = não informado).
  - `meta`: `{kcal, p, c, g, f, gasto, tmb, avisos, manual, desde, u}`.
  - `cfg`: `{refeicoes: [{id, n, on}], evitar: [], copos, aguaMeta, recip, u}`.
    - `aguaMeta`: 0 = automática, -1 = sem cartão, 500 a 8000 = à mão. Migrada de `copos`: 0 → -1, 8 → automática, outro valor → copos × 250 (mínimo 500). `copos` continua guardado.
    - `recip`: `[{id, n, ml}]` (de 1 a 8).
  - `dias`: `{AAAA-MM-DD: {itens: [{id, r, a, n, t, q, m, gr, kcal, p, c, g, f, alc, pl, u}], agua?: {ml, n, reg: [{t, ml, n}], u}}}`. Item rápido tem `a` vazio.
    - Água: o formato antigo `{n, u}` vale como n × 250 ml. Ao anotar, `n` vira o espelho ml ÷ 250, para um aparelho com a versão antiga ver um valor perto do certo.
  - `pesos`: `{AAAA-MM-DD: {kg, u}}`. Aceita o formato antigo (só o número).
  - `meus`: `[{id, n, t, kcal, p, c, g, f, med: [{n, q}], s: "P", ml, alc, u}]`. `salvas`: `[{id, n, r, itens, u}]`.
  - `plano`: `{ini, kcal, prot, semente, dias: [7 × {refeição: {n, itens}}], u}`.
  - `bebida`: `{desde, cerveja, destilado, vinho, caipirinha, u}` (por semana). `checkins`: `[{d, de, para, gasto, obs, ok: aplicado|mantido, u}]` (sem `u` vira 0).
- `atlas:dieta:copias` (uma por dia, e antes de importar ou restaurar), `atlas:dieta:sync` (última sincronização), `atlas:dieta:pulou` ("1" = pulou a primeira vez), `atlas:dieta:rascunho` (`{id, rasc}` do formulário de alimento; fora do estado e da sincronização; sai ao salvar ou cancelar). sessionStorage `atlas:dieta:festa` (dia já comemorado).
- **Sincronização**: arquivo `atlas/dieta.json` no repositório privado, com a chave do ATLAS (`atlas:sync-token`, ou a da Trilha). Ao abrir, ao voltar para o app e 4 s depois de cada mudança. Junta pelo `id` e pelo `u`: cada item, alimento próprio e refeição salva vence pelo horário da última mudança; pesagem e água vencem por dia; revisões juntam por data. Se a `cfg` vencedora veio de uma versão antiga (sem `recip`), `aguaMeta` e `recip` vêm do lado novo. O que está em `apagados` não volta.
- **Apagar**: o id vai para `apagados`. Desfazer devolve com **id novo** (o antigo continua apagado). Pesagem apagada vira `kg: 0` com `u` novo, para o apagamento chegar ao outro aparelho; a tendência ignora `kg 0`.
- **Exportar/Importar** em Ajustes: `atlas-dieta-AAAA-MM-DD.json` (`{tipo:"atlas-dieta", versao, dados}`). Importar **junta** (mesma regra da sincronização), com cópia antes. Arquivo sem nada da dieta é recusado.
- **Limites conhecidos** (apontados pelo guardião):
  - Água do dia, `cfg`, `plano` (e também `perfil`, `meta` e `bebida`) são objetos inteiros: se dois aparelhos mudarem o mesmo, vence quem mudou por último (a água do dia continua um objeto inteiro: os goles de dois aparelhos não se somam).
  - O arquivo exportado não traz de volta o que foi apagado de propósito, porque importar junta. Para voltar no tempo, use as cópias automáticas.

## Testes
- Lógica: `node --test` na raiz (roda `apps/dieta/testes/logica.test.js` e `shared/testes/dados-preservados.test.js`).
- Navegador: `node apps/dieta/testes/navegador.js` (primeira vez em passos, Hoje, Semana, Evolução, Comida, Ajustes, Como usar, exportar/importar e restaurar, estado semeado com 30 dias e revisão, tela de 360 px, reduzir movimento, comemoração, estados vazios e peso alvo, sincronização entre dois aparelhos, offline; desde 20/12/2026, água em ml, recipientes, meta de água, lactose e o formato antigo da água e de `copos`). Só dados fictícios.
- Também entra em `node apps/hub/testes/ajuda.js` e `node apps/hub/testes/versao-nova.js`.

## Como usar (tutorial das abas)
- Cada aba abre com um "Como usar" fechado no topo (`AJUDA_ABAS`, no `index.html`). Mudou uma aba? Atualize o texto. Teste: `node apps/hub/testes/ajuda.js`.
- Não substitui nutricionista ou médico (dito no Hoje, na meta e em Ajustes).

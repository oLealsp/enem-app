/* Conteúdo da Trilha do dinheiro (desde 14/12/2026). Só texto: nada de dados do dono aqui.
   Módulos > etapas (uma por semana, 20 a 30 min) > lições (leitura + perguntas). O tempo é calculado do texto, no fim do arquivo.
   Blocos da lição: ["p", texto] parágrafo · ["h", título] · ["fato"|"evid"|"deb"|"autor", texto] quadros · ["lista", [itens]] ·
   ["seu", chave] quadro "Com o seu dinheiro" (FinLogica.seuDinheiro) · ["calc", "juros"|"horas"|"parcelado"] calculadora.
   No texto: **negrito**, [[palavra|id do glossário]], x^{12} (expoente).
   Regras (seriedade): fato com fonte e data; evidência só de pesquisa publicada; debate quando estudiosos discordam;
   visão de autor marcada como tal; nenhum número sem fonte; "rev" = data da última revisão. Educação, não recomendação. */
(function (raiz) {
  "use strict";
  const REV = "2026-12-14";
  const C = {
    versao: 1,
    total: 45,
    modulos: [
      /* ====================================================================== */
      { id: "m1", n: "Dinheiro na mão", etapas: [
        { id: "m1e1", n: "Para onde vai o dinheiro", sub: "Contas, dia a dia e o que sobra", licoes: [
          { id: "m1e1l1", t: "O mapa do seu dinheiro", rev: REV, b: [
            ["p", "Todo mês, o dinheiro que entra se divide em três partes: o que já tem dono antes de chegar (as **contas fixas**: aluguel, telefone, parcelas), o que vai sendo gasto aos poucos (o **dia a dia**: condução, lanche, mercado) e o que sobra. Um [[orçamento|orcamento]] é só o mapa dessas três partes. Não é castigo nem planilha perfeita: é saber, antes do mês acabar, para onde o dinheiro está indo."],
            ["p", "Parece óbvio, mas quase ninguém sabe responder de cabeça quanto gastou no mês com condução ou com comida fora. E isso não é falta de inteligência: é como a memória funciona com dinheiro."],
            ["evid", "Num estudo publicado no Journal of Consumer Research, Dilip Soman (2001) mostrou que quem pagava com cartão lembrava pior quanto tinha gastado do que quem pagava em dinheiro vivo. E lembrar do que já tinha saído diminuía a vontade de gastar mais. O pagamento “sem dor” apaga o rastro."],
            ["evid", "Drazen Prelec e Duncan Simester (2001) fizeram leilões de ingressos: quem ia pagar com cartão de crédito ofereceu muito mais do que quem ia pagar em dinheiro, chegando a quase o dobro em um dos testes. O meio de pagamento muda quanto achamos que algo vale."],
            ["h", "O que entra no mapa"],
            ["lista", ["**Entradas**: salário, adiantamento, extras (13º, férias), ajudas.", "**Contas fixas**: o que sai todo mês com valor parecido, com data.", "**Dia a dia**: o que varia e acontece toda semana.", "**Sobra**: o que fica depois disso, e que precisa de destino antes de sumir."]],
            ["seu", "contas"],
            ["p", "Repare no tamanho das contas fixas em relação ao que entra. Quanto maior essa fatia, menor a margem para errar no dia a dia, e mais um gasto pequeno pesa."],
            ["h", "Por que pagar “dói” menos no cartão"],
            ["evid", "Drazen Prelec e George Loewenstein (1998) descreveram a “dor de pagar”: entregar dinheiro gera um desconforto que funciona como freio natural. Meios de pagamento que separam o momento de pagar do momento de consumir (cartão de crédito, débito automático, Pix por aproximação) reduzem essa dor, e com ela o freio."],
            ["p", "Isso não quer dizer que o certo é voltar ao dinheiro vivo. Quer dizer que, com cartão e Pix, o freio precisa ser construído de outro jeito: olhando o mapa com frequência. É por isso que este módulo começa pelo mapa, e não pelo corte."],
            ["h", "Um exemplo com números"],
            ["p", "Imagine alguém que recebe R$ 1.800 por mês. As contas fixas somam R$ 1.400. Sobram R$ 400 para 30 dias: uns R$ 13 por dia para condução, lanche, mercado e tudo o que não estava previsto. Visto assim, um rolê de R$ 120 não é “um gasto de sábado”: são nove dias de dia a dia. O mapa não muda o preço do rolê; muda a forma de enxergá-lo."],
            ["p", "Montar o mapa leva poucos minutos: some o que entra, liste as contas fixas com valor e data, e veja o que sobra. O resto do módulo trata do que fazer com essa sobra."]
          ], fontes: [
            "Prelec, D.; Loewenstein, G. (1998). The red and the black: mental accounting of savings and debt. Marketing Science, 17(1), 4–28.",
            "Soman, D. (2001). Effects of payment mechanism on spending behavior: the role of rehearsal and immediacy of payments. Journal of Consumer Research, 27(4), 460–474.",
            "Prelec, D.; Simester, D. (2001). Always leave home without it: a further investigation of the credit-card effect on willingness to pay. Marketing Letters, 12(1), 5–12."
          ], perguntas: [
            { id: "m1e1l1q1", q: "O que caracteriza uma conta fixa?", ops: ["Sai todo mês, com valor parecido e data", "É qualquer gasto acima de R$ 100", "É o que sobra no fim do mês"], ok: 0, ex: "Conta fixa é a que já tem dono antes do dinheiro chegar: repete todo mês, com valor e data previsíveis. O tamanho do valor não importa." },
            { id: "m1e1l1q2", q: "No estudo de Soman (2001), o que aconteceu com quem pagava com cartão?", ops: ["Gastava menos que os outros", "Lembrava pior quanto tinha gastado", "Lembrava melhor dos gastos"], ok: 1, ex: "Pagar com cartão tira a “dor” do pagamento e apaga o rastro na memória. Lembrar do que já saiu ajuda a frear o próximo gasto, por isso registrar funciona." },
            { id: "m1e1l1q3", q: "Para que serve um orçamento, segundo a lição?", ops: ["Proibir gastos com lazer", "Saber para onde o dinheiro vai antes do mês acabar", "Juntar dinheiro para investir"], ok: 1, ex: "O orçamento é o mapa: entradas, contas fixas, dia a dia e sobra. Ele não decide por você; mostra o terreno para você decidir." }
          ] },
          { id: "m1e1l2", t: "Fixo, variável e a regra 50/30/20", rev: REV, b: [
            ["p", "Uma vez separado o que é fixo e o que é dia a dia, aparece a pergunta: quanto de cada é razoável? Existem regras de bolso para isso. A mais conhecida é a 50/30/20."],
            ["autor", "Elizabeth Warren (professora de Harvard, especialista em falência de famílias) e Amelia Tyagi propuseram no livro “All Your Worth” (2005): no máximo 50% da renda líquida para necessidades (moradia, contas, transporte, comida básica), 30% para desejos e 20% para poupança e dívidas."],
            ["p", "É uma referência, não uma lei. Ela nasceu da realidade americana de classe média e não leva em conta, por exemplo, quem ajuda em casa ou quem ganha perto do mínimo, onde as necessidades sozinhas já passam de 50%."],
            ["deb", "Regras fixas são criticadas por ignorarem a situação de cada um: com renda baixa, a fatia das necessidades é naturalmente maior, e a pergunta útil passa a ser “o que dá para mexer?”. O valor da regra está em servir de termômetro: se as contas fixas passam muito de metade, qualquer imprevisto vira dívida."],
            ["seu", "sobra"],
            ["h", "O que fazer com essa informação"],
            ["p", "Se a fatia fixa está alta, há três caminhos: reduzir uma conta fixa (renegociar plano, trocar serviço), aumentar a entrada, ou aceitar que o dia a dia precisa ser bem apertado por um tempo. Saber em qual situação você está já muda as decisões da semana."],
            ["h", "Necessidade ou desejo?"],
            ["p", "A fronteira nem sempre é clara. Celular é necessidade, mas o plano mais caro pode ser desejo. Comida é necessidade, mas comer fora todo dia é desejo. Transporte é necessidade, mas o carro de aplicativo no lugar do ônibus, na maior parte das vezes, é desejo. A regra não resolve essas dúvidas; ela só obriga a fazer a pergunta."],
            ["p", "Uma forma prática de separar: necessidade é o que, se faltar, causa um problema concreto (perder o emprego, ficar sem comer, ficar sem casa). Desejo é o resto, mesmo que seja importante para você. Desejo não é proibido; é o que se ajusta primeiro quando o dinheiro aperta."],
            ["h", "Os três caminhos, com números"],
            ["p", "Voltando ao exemplo de quem recebe R$ 1.800 com R$ 1.400 de contas fixas (78%):"],
            ["lista", ["**Reduzir uma conta fixa**: trocar um plano de R$ 150 por um de R$ 80 libera R$ 70 por mês, R$ 840 por ano, sem esforço depois da troca.", "**Aumentar a entrada**: um extra de R$ 200 por mês aumenta a sobra em 50%.", "**Apertar o dia a dia**: possível por alguns meses, mas é o caminho que mais depende de força de vontade e o que menos dura."]],
            ["p", "Mexer numa conta fixa costuma ser o caminho mais eficiente: decide-se uma vez e o efeito se repete todo mês. É o mesmo princípio do “pague-se primeiro” da etapa 4: o que acontece sozinho vence o que depende de decidir de novo."]
          ], fontes: [
            "Warren, E.; Tyagi, A. W. (2005). All Your Worth: The Ultimate Lifetime Money Plan. Nova York: Free Press."
          ], perguntas: [
            { id: "m1e1l2q1", q: "Na regra 50/30/20, os 20% são para:", ops: ["Lazer e desejos", "Poupança e pagamento de dívidas", "Moradia"], ok: 1, ex: "50% necessidades, 30% desejos, 20% poupança e dívidas. É uma referência de Warren e Tyagi (2005), não uma lei." },
            { id: "m1e1l2q2", q: "Qual a principal crítica a regras fixas como a 50/30/20?", ops: ["Elas são complicadas demais", "Ignoram a realidade de cada renda", "Elas mandam gastar muito em lazer"], ok: 1, ex: "Com renda baixa, só as necessidades já podem passar de 50%. A regra serve mais como termômetro do que como meta." },
            { id: "m1e1l2q3", q: "Se as contas fixas passam bem de metade da renda, o maior risco é:", ops: ["Qualquer imprevisto virar dívida", "Pagar mais imposto", "Nenhum, se o resto for bem usado"], ok: 0, ex: "Com pouca margem, o primeiro gasto fora do plano já empurra o saldo para o vermelho." }
          ] },
          { id: "m1e1l3", t: "Registrar sem virar escravo", rev: REV, b: [
            ["p", "Saber para onde o dinheiro vai exige algum registro. A dúvida é quanto: anotar cada bala ou só olhar o extrato no fim do mês? A pesquisa sobre metas ajuda a responder."],
            ["evid", "Benjamin Harkin e colegas (2016) juntaram 138 estudos experimentais sobre acompanhar o próprio progresso numa meta. Conclusão: acompanhar ajuda a atingir a meta, e ajuda mais quando o progresso é registrado de forma concreta ou contado a outra pessoa."],
            ["p", "Isso não pede uma planilha diária. Pede uma rotina curta e fixa, em que você olha o que aconteceu e compara com o que planejou. Lançar o gasto na hora (um toque) e revisar uma vez por semana cobre o essencial."],
            ["h", "Um sistema que dura"],
            ["lista", ["**Na hora**: gasto fora das contas (rolê, lanche, compra) entra com valor e categoria. Leva 10 segundos.", "**Uma vez por semana**: comparar com o banco, corrigir o que faltou e ver se a semana ficou no plano.", "**Uma vez por mês**: olhar as categorias que mais cresceram e decidir uma coisa para mudar."]],
            ["p", "O fechamento de domingo é exatamente essa revisão semanal, com alguém do lado. O que torna isso útil não é a precisão do centavo, e sim a regularidade."],
            ["seu", "gastos"],
            ["h", "Por que a gente abandona"],
            ["p", "A maioria das pessoas que começa a anotar gastos para em poucas semanas. Um motivo comum é o perfeccionismo: um dia sem registrar vira uma semana, e a semana vira “já perdi o controle, não adianta mais”."],
            ["evid", "Janet Polivy e Peter Herman (1985), estudando dietas, descreveram esse padrão: quem quebra uma regra rígida uma vez tende a abandonar a regra de vez e exagerar (“já que estraguei, tanto faz”). Na literatura, isso ficou conhecido como efeito “que se dane” (what-the-hell effect). Vale para dieta, para orçamento e para qualquer meta com regra rígida."],
            ["p", "A saída é tratar a falha como dado, não como fim do plano. Esqueceu de lançar três dias? Olhe o extrato, lance o que der e siga. Um orçamento com 90% dos gastos registrados é muito mais útil do que um perfeito que foi abandonado."],
            ["h", "O que não precisa registrar"],
            ["p", "Contas fixas que já estão no planejamento não precisam ser lançadas como gasto avulso: marcar como paga basta. O registro na hora é para o que não estava no mapa: rolê, compra, lanche, corrida de aplicativo, Pix para alguém. É ali que o mês se perde, e é ali que vale a pena olhar."]
          ], fontes: [
            "Polivy, J.; Herman, C. P. (1985). Dieting and binging: a causal analysis. American Psychologist, 40(2), 193–201.",
            "Harkin, B. et al. (2016). Does monitoring goal progress promote goal attainment? A meta-analysis of the experimental evidence. Psychological Bulletin, 142(2), 198–229."
          ], perguntas: [
            { id: "m1e1l3q1", q: "Segundo Harkin e colegas (2016), acompanhar o progresso ajuda mais quando:", ops: ["É feito de cabeça", "É registrado de forma concreta ou contado a alguém", "É feito todo dia, sem falta"], ok: 1, ex: "A meta-análise achou efeito maior quando o progresso é registrado fisicamente ou relatado a outra pessoa." },
            { id: "m1e1l3q2", q: "O que torna um registro de gastos útil, segundo a lição?", ops: ["Precisão de centavo", "Regularidade", "Usar várias categorias"], ok: 1, ex: "Uma revisão curta e fixa toda semana vale mais que um registro perfeito abandonado em duas semanas." },
            { id: "m1e1l3q3", q: "Qual destes NÃO faz parte do sistema mínimo da lição?", ops: ["Lançar na hora o gasto fora das contas", "Revisar uma vez por semana", "Anotar cada centavo num caderno todo dia"], ok: 2, ex: "Anotar tudo à mão todo dia costuma durar pouco. Lançar na hora e revisar por semana resolve com menos esforço." }
          ] }
        ], resumo: [
          "O mapa do dinheiro tem quatro partes: entradas, contas fixas, dia a dia e sobra.",
          "Cartão e Pix tiram a “dor” do pagamento e apagam o rastro na memória (Soman, 2001).",
          "A regra 50/30/20 é um termômetro: com renda baixa, as necessidades passam de 50% naturalmente.",
          "Contas fixas altas deixam pouca margem: qualquer imprevisto vira dívida.",
          "Acompanhar o progresso ajuda a cumprir metas, mais ainda quando registrado (Harkin et al., 2016)."
        ], missao: "Nesta semana, lance no Financeiro todo gasto fora das contas na hora em que acontecer, mesmo os pequenos. No domingo, compare com o extrato e veja o que ficou de fora." },

        { id: "m1e2", n: "Gasto por emoção", sub: "Por que o “agora” vence o “depois”", licoes: [
          { id: "m1e2l1", t: "O agora vence o depois", rev: REV, b: [
            ["p", "Pergunte a alguém se prefere R$ 100 hoje ou R$ 110 daqui a uma semana, e muita gente escolhe os R$ 100 agora. Pergunte se prefere R$ 100 daqui a 52 semanas ou R$ 110 daqui a 53, e quase todos esperam a semana a mais. É a mesma semana de espera e os mesmos R$ 10. O que mudou é que, no primeiro caso, uma das opções é **agora**."],
            ["p", "Os economistas chamam isso de [[viés do presente|vies-presente]]: o imediato pesa muito mais do que deveria em relação ao futuro. O problema não é gostar do presente; é que o “eu de amanhã” sempre paga a conta das escolhas do “eu de hoje”, e o eu de hoje não está lá para sentir."],
            ["fato", "O economista David Laibson, de Harvard, formalizou essa ideia em 1997 com o desconto “quase hiperbólico”: valorizamos muito pouco tudo o que não é imediato, mas a diferença entre dois momentos distantes quase não importa."],
            ["evid", "Stephan Meier e Charles Sprenger (2010) mediram o viés do presente de clientes de um programa de orientação financeira nos EUA e cruzaram com os dados de crédito. Quem tinha mais viés do presente tinha mais chance de ter dívida no cartão, e dívidas maiores."],
            ["h", "O que funciona contra"],
            ["p", "Saber do viés ajuda pouco no momento da tentação. O que funciona é decidir **antes**, quando o momento ainda é “futuro”: definir a verba do rolê antes de sair, pagar as contas no dia em que o salário cai, deixar o dinheiro da reserva num lugar que dê trabalho para tirar."],
            ["h", "O cartão como máquina do tempo"],
            ["p", "O crédito permite que o eu de hoje gaste o dinheiro do eu de daqui a um mês. É útil numa emergência, mas, para quem tem viés do presente forte, é como dar a chave do cofre do futuro para alguém que só pensa no agora. O cheque especial funciona do mesmo jeito: o limite aparece como se fosse saldo disponível."],
            ["h", "Aproximar o eu do futuro"],
            ["p", "Parte do problema é que o “eu do futuro” parece um estranho. Pesquisas de neurociência e psicologia mostram que pensar em si mesmo daqui a anos ativa padrões parecidos com pensar em outra pessoa."],
            ["evid", "Hal Hershfield e colegas (2011) mostraram a participantes imagens deles mesmos envelhecidos por computador. Quem viu a própria imagem envelhecida separou mais dinheiro para a aposentadoria, numa tarefa hipotética, do que quem viu a própria imagem atual. Tornar o eu do futuro concreto mudou a escolha."],
            ["p", "Uma versão simples disso: antes de um gasto grande, imagine o dia 7 do mês que vem, quando o aluguel vence. O que o você daquele dia diria sobre essa compra? Não é para sentir culpa; é para dar voz a quem vai pagar a conta."]
          ], fontes: [
            "Hershfield, H. et al. (2011). Increasing saving behavior through age-progressed renderings of the future self. Journal of Marketing Research, 48(SPL), S23–S37.",
            "Laibson, D. (1997). Golden eggs and hyperbolic discounting. The Quarterly Journal of Economics, 112(2), 443–478.",
            "Meier, S.; Sprenger, C. (2010). Present-biased preferences and credit card borrowing. American Economic Journal: Applied Economics, 2(1), 193–210."
          ], perguntas: [
            { id: "m1e2l1q1", q: "O viés do presente é:", ops: ["Preferir sempre gastar a guardar", "Dar peso exagerado ao imediato em relação ao futuro", "Esquecer as contas do mês"], ok: 1, ex: "A mesma espera de uma semana parece enorme quando uma das opções é agora, e irrelevante quando as duas estão longe." },
            { id: "m1e2l1q2", q: "O que Meier e Sprenger (2010) encontraram?", ops: ["Viés do presente não tem relação com dívida", "Quem tinha mais viés do presente tinha mais dívida no cartão", "Quem ganhava mais tinha mais viés"], ok: 1, ex: "Eles cruzaram medidas de viés do presente com dados reais de crédito: mais viés, mais chance de dívida no cartão e dívidas maiores." },
            { id: "m1e2l1q3", q: "Qual estratégia a lição indica contra o viés do presente?", ops: ["Força de vontade na hora", "Decidir antes, quando a escolha ainda é futura", "Evitar olhar o saldo"], ok: 1, ex: "No momento da tentação o viés vence. Decidir antes (verba do rolê, contas pagas no dia do salário) tira a decisão desse momento." }
          ] },
          { id: "m1e2l2", t: "Contabilidade mental", rev: REV, b: [
            ["p", "Dinheiro é dinheiro, mas a cabeça não trata assim. Criamos “contas” separadas: o dinheiro do salário, o do 13º, o “dinheiro do rolê”, o troco. E gastamos cada um com regras diferentes. Richard Thaler, Nobel de Economia em 2017, chamou isso de [[contabilidade mental|contabilidade-mental]]."],
            ["evid", "Hal Arkes e colegas (1994) deram dinheiro a participantes de duas formas: uma parte sabia que receberia, outra recebeu de surpresa. Quem recebeu de surpresa gastou mais. Dinheiro inesperado parece “dinheiro de brinde”, e brinde sai mais fácil."],
            ["p", "Isso explica por que um 13º, uma devolução ou um Pix inesperado somem tão rápido: entram numa conta mental de “extra”. Do ponto de vista do saldo, porém, R$ 100 do 13º pagam o mesmo cheque especial que R$ 100 do salário."],
            ["h", "Usar a seu favor"],
            ["p", "A contabilidade mental não é só defeito. Ela pode ser usada de propósito: dar nome e destino ao dinheiro antes dele chegar (reserva, roupa, contas) faz a cabeça proteger esse dinheiro. É a ideia por trás da verba por categoria, que aparece na etapa 4."],
            ["fato", "Thaler descreveu a contabilidade mental em 1985 e revisou o tema em 1999 (“Mental accounting matters”). O prêmio Nobel de 2017 citou essas contribuições para a economia comportamental."],
            ["h", "Pagar antes ou depois muda o prazer"],
            ["p", "Prelec e Loewenstein (1998), os mesmos da “dor de pagar” da etapa 1, mostraram outro lado da contabilidade mental: preferimos pagar antes de consumir algo bom (como uma viagem paga com antecedência, que depois parece “de graça”) e detestamos continuar pagando por algo que já acabou."],
            ["p", "Isso explica por que parcelas de uma festa ou de um rolê incomodam tanto: o prazer acabou, a conta continua. É um bom teste para compras parceladas: você vai gostar de pagar a última parcela disso daqui a 10 meses?"],
            ["h", "Contas mentais que ajudam e que atrapalham"],
            ["lista", ["**Ajuda**: “o 13º tem destino: primeiro tirar o saldo do vermelho”. A conta mental protege um uso que você escolheu.", "**Atrapalha**: “esse Pix que recebi é extra, posso gastar”. O dinheiro foi para a gaveta errada.", "**Ajuda**: “o dinheiro da roupa está separado”. Fica mais difícil gastar com outra coisa.", "**Atrapalha**: “no cartão não conta, eu pago depois”. O cartão vira uma conta separada do saldo, mas é o mesmo dinheiro."]],
            ["p", "A pergunta que corrige a contabilidade mental é sempre a mesma: se esse dinheiro estivesse no meu salário, eu gastaria assim?"]
          ], fontes: [
            "Thaler, R. (1985). Mental accounting and consumer choice. Marketing Science, 4(3), 199–214.",
            "Thaler, R. (1999). Mental accounting matters. Journal of Behavioral Decision Making, 12(3), 183–206.",
            "Arkes, H. et al. (1994). The psychology of windfall gains. Organizational Behavior and Human Decision Processes, 59(3), 331–347."
          ], perguntas: [
            { id: "m1e2l2q1", q: "Por que dinheiro inesperado costuma sumir mais rápido?", ops: ["Porque vem com imposto", "Porque a cabeça o põe numa conta de “extra” e gasta com regras mais frouxas", "Porque chega no fim do mês"], ok: 1, ex: "No estudo de Arkes e colegas (1994), quem recebeu de surpresa gastou mais. Mas para o saldo, todo real vale o mesmo." },
            { id: "m1e2l2q2", q: "R$ 100 do 13º e R$ 100 do salário, para pagar o cheque especial:", ops: ["Valem o mesmo", "O do 13º vale menos", "O do salário vale menos"], ok: 0, ex: "Dinheiro é intercambiável. A diferença está só na conta mental que criamos para cada um." },
            { id: "m1e2l2q3", q: "Como usar a contabilidade mental a seu favor?", ops: ["Misturar todo o dinheiro numa conta só na cabeça", "Dar nome e destino ao dinheiro antes dele chegar", "Gastar primeiro o dinheiro extra"], ok: 1, ex: "Rotular o dinheiro (reserva, roupa, contas) faz a cabeça protegê-lo. É o princípio da verba por categoria." }
          ] },
          { id: "m1e2l3", t: "Quente e frio: decidir antes do rolê", rev: REV, b: [
            ["p", "Existe uma diferença grande entre o que achamos que faremos e o que fazemos quando estamos com fome, cansados, animados ou depois de alguns copos. George Loewenstein, de Carnegie Mellon, estuda isso há décadas e chama esses estados de “quentes”."],
            ["evid", "Loewenstein (1996) reuniu evidências de que estados viscerais (fome, desejo, cansaço, emoção forte) estreitam o foco no que é imediato. E, em estado “frio”, subestimamos o quanto esses estados vão mandar nas nossas escolhas: é o chamado intervalo de empatia quente-frio."],
            ["evid", "Sobre álcool, Claude Steele e Robert Josephs (1990) propuseram a teoria da “miopia alcoólica”: o álcool reduz a atenção aos sinais mais distantes, como consequências de amanhã, e deixa o comportamento guiado pelo que está na frente. O copo seguinte, a rodada dos amigos, o Uber de volta."],
            ["h", "Amarrar-se ao mastro"],
            ["p", "Na Odisseia, Ulisses pede para ser amarrado ao mastro para ouvir as sereias sem pular no mar. Economistas chamam de [[mecanismo de compromisso|compromisso]] qualquer arranjo feito no estado frio que limita o estado quente."],
            ["evid", "Nava Ashraf, Dean Karlan e Wesley Yin (2006) ofereceram a clientes de um banco nas Filipinas uma conta de poupança com saque travado até uma data ou valor escolhidos pela própria pessoa. Quem recebeu a oferta aumentou a poupança em um ano bem mais do que o grupo de comparação."],
            ["p", "Na prática: levar só a verba do rolê, decidir o horário de ir embora antes de sair, deixar o cartão em casa, não ter a reserva no mesmo app do dia a dia. Nada disso depende de força de vontade na hora."],
            ["h", "Regras simples vencem decisões caso a caso"],
            ["evid", "O psiquiatra George Ainslie (1975) propôs que regras pessoais claras (“linhas brilhantes”, como “não compro nada parcelado” ou “não levo o cartão para a balada”) funcionam melhor que decidir caso a caso, porque cada exceção abre precedente para a próxima. Uma regra que vale sempre não precisa ser negociada a cada vez."],
            ["p", "A regra precisa ser simples a ponto de não deixar dúvida na hora. “Vou beber pouco” é negociável; “não bebo” ou “dois copos e vou embora” não são. Quanto mais clara, menos energia ela gasta."],
            ["h", "Um plano para a próxima saída"],
            ["lista", ["**Antes**: definir o valor máximo e levar só ele (ou ter só ele disponível no app).", "**Volta**: decidir como volta para casa e quanto custa. Corrida de madrugada costuma sair mais cara.", "**Hora**: escolher a hora de ir embora antes de sair.", "**Depois**: no dia seguinte, lançar o que gastou. Sem julgamento; só o registro."]],
            ["p", "Nada disso é sobre deixar de sair. É sobre a pessoa que planeja (calma, no domingo à tarde) deixar as decisões prontas para a pessoa que vai estar lá (animada, cansada, no meio dos amigos)."]
          ], fontes: [
            "Ainslie, G. (1975). Specious reward: a behavioral theory of impulsiveness and impulse control. Psychological Bulletin, 82(4), 463–496.",
            "Loewenstein, G. (1996). Out of control: visceral influences on behavior. Organizational Behavior and Human Decision Processes, 65(3), 272–292.",
            "Steele, C.; Josephs, R. (1990). Alcohol myopia: its prized and dangerous effects. American Psychologist, 45(8), 921–933.",
            "Ashraf, N.; Karlan, D.; Yin, W. (2006). Tying Odysseus to the mast: evidence from a commitment savings product in the Philippines. The Quarterly Journal of Economics, 121(2), 635–672."
          ], perguntas: [
            { id: "m1e2l3q1", q: "O intervalo de empatia quente-frio é:", ops: ["Gastar mais no verão", "Subestimar, no estado calmo, o quanto emoção e desejo vão mandar nas escolhas", "Preferir pagar em dinheiro"], ok: 1, ex: "No estado “frio” achamos que vamos resistir; no “quente” o imediato domina (Loewenstein, 1996)." },
            { id: "m1e2l3q2", q: "Segundo a teoria da miopia alcoólica, o álcool:", ops: ["Melhora o planejamento", "Reduz a atenção às consequências mais distantes", "Não afeta decisões de gasto"], ok: 1, ex: "Steele e Josephs (1990): o comportamento passa a ser guiado pelo que está na frente, não pelo amanhã." },
            { id: "m1e2l3q3", q: "Qual destes é um mecanismo de compromisso?", ops: ["Prometer a si mesmo que vai gastar pouco", "Levar ao rolê só o dinheiro da verba e deixar o cartão em casa", "Conferir o saldo no dia seguinte"], ok: 1, ex: "Compromisso é um arranjo feito no estado frio que limita o estado quente, sem depender de força de vontade na hora." }
          ] }
        ], resumo: [
          "O imediato pesa demais em relação ao futuro: é o viés do presente (Laibson, 1997).",
          "Mais viés do presente anda junto com mais dívida no cartão (Meier e Sprenger, 2010).",
          "Dinheiro inesperado vai para uma conta mental de “extra” e some mais rápido (Arkes et al., 1994).",
          "Emoção, cansaço e álcool estreitam o foco no agora (Loewenstein, 1996; Steele e Josephs, 1990).",
          "O que funciona é decidir antes e se amarrar ao mastro (Ashraf, Karlan e Yin, 2006)."
        ], missao: "Antes do próximo rolê ou saída, decida no estado “frio” três coisas: quanto pode gastar, como volta para casa e a hora de ir embora. No domingo, conte se deu certo." },

        { id: "m1e3", n: "O custo real das coisas", sub: "Custo de oportunidade e horas de trabalho", licoes: [
          { id: "m1e3l1", t: "Custo de oportunidade", rev: REV, b: [
            ["p", "Todo real gasto numa coisa é um real que não vai para outra. Parece óbvio, e é o conceito mais básico da economia: o [[custo de oportunidade|custo-oportunidade]]. O custo de verdade de uma compra não é só o preço; é a melhor alternativa de que você abre mão."],
            ["p", "O curioso é que, na hora de comprar, quase nunca pensamos na alternativa. A comparação fica entre “levar” e “não levar”, como se “não levar” fosse um vazio, e não o dinheiro disponível para outra coisa."],
            ["evid", "Shane Frederick e colegas (2009) testaram isso de um jeito simples. Num dos experimentos, metade das pessoas escolhia entre comprar um filme ou não comprar; a outra metade escolhia entre comprar o filme ou “ficar com o dinheiro para outras compras”. Só de lembrar a alternativa, a parcela que comprava caiu de forma clara. Os autores chamaram o fenômeno de “negligência do custo de oportunidade”."],
            ["h", "Uma pergunta que resolve"],
            ["p", "Antes de um gasto fora do plano, troque “eu quero isso?” por “eu quero isso **mais do que** o quê?”. Mais do que a roupa de fim de ano, mais do que uma semana sem cheque especial, mais do que chegar em janeiro tranquilo. A pergunta não proíbe nada; ela coloca a alternativa na mesa."],
            ["seu", "limite"],
            ["h", "Um exemplo concreto"],
            ["p", "R$ 126 numa noite de sábado podem ser: uma peça de roupa para o fim de ano; mais de uma semana de dia a dia; ou, para quem está no cheque especial, alguns dias a menos no vermelho pagando juros. Nenhuma das opções é proibida. Mas só uma delas acontece, e as outras deixam de acontecer."],
            ["h", "Quando o desconto engana"],
            ["evid", "Amos Tversky e Daniel Kahneman (1981) perguntaram se as pessoas dirigiriam 20 minutos até outra loja para economizar US$ 5. Quando o produto custava US$ 15, a maioria disse que sim; quando custava US$ 125, a maioria disse que não. Os mesmos US$ 5 e os mesmos 20 minutos, mas o valor foi julgado em relação ao preço, e não em relação ao que se ganha com ele."],
            ["p", "O mesmo raciocínio torto aparece na promoção: “economizei R$ 50” numa compra de R$ 200 que não estava nos planos é, na verdade, gastar R$ 150 a mais. O custo de oportunidade conta o que saiu do bolso, não o desconto em relação a um preço que você nunca pagaria."],
            ["p", "Regra prática: um real economizado vale o mesmo em qualquer compra, e uma compra que não estava no plano não vira economia por estar em promoção."]
          ], fontes: [
            "Tversky, A.; Kahneman, D. (1981). The framing of decisions and the psychology of choice. Science, 211(4481), 453–458.",
            "Frederick, S. et al. (2009). Opportunity cost neglect. Journal of Consumer Research, 36(4), 553–561."
          ], perguntas: [
            { id: "m1e3l1q1", q: "O custo de oportunidade de uma compra é:", ops: ["O preço mais os impostos", "A melhor alternativa de que você abre mão", "O frete"], ok: 1, ex: "O custo real é o que aquele dinheiro deixaria de fazer em outro lugar." },
            { id: "m1e3l1q2", q: "No estudo de Frederick e colegas (2009), o que reduziu a compra?", ops: ["Aumentar o preço", "Lembrar que o dinheiro podia ir para outras compras", "Pagar em dinheiro"], ok: 1, ex: "Só mencionar a alternativa (“ficar com o dinheiro para outras compras”) já reduziu a parcela que comprava." },
            { id: "m1e3l1q3", q: "Qual pergunta a lição sugere antes de um gasto fora do plano?", ops: ["“Está em promoção?”", "“Eu quero isso mais do que o quê?”", "“Alguém vai ver?”"], ok: 1, ex: "Comparar com uma alternativa concreta ativa o custo de oportunidade que a cabeça costuma esquecer." }
          ] },
          { id: "m1e3l2", t: "Quanto custa em horas de vida", rev: REV, b: [
            ["p", "Uma forma concreta de enxergar o custo de oportunidade é traduzir o preço em tempo de trabalho. Se você ganha por mês um certo valor trabalhando um certo número de horas, cada compra custa um pedaço desse tempo."],
            ["autor", "Vicki Robin e Joe Dominguez popularizaram essa ideia no livro “Your Money or Your Life” (1992): dinheiro é algo pelo qual trocamos “energia de vida”. Eles propõem calcular o valor real da sua hora (descontando o tempo e o dinheiro gastos para trabalhar) e perguntar se cada gasto vale aquelas horas."],
            ["fato", "Pela CLT, a jornada padrão é de 44 horas por semana, e o divisor usado para calcular o valor da hora de quem trabalha nessa jornada é 220 horas por mês."],
            ["seu", "hora"],
            ["calc", "horas"],
            ["p", "A conta não serve para culpa. Muitas coisas valem as horas: um presente, um curso, um momento com quem você gosta. Ela serve para que a decisão seja feita com o preço inteiro à vista, e não só com o número da etiqueta."],
            ["h", "A sua hora real"],
            ["p", "Robin e Dominguez sugerem um ajuste: o trabalho custa mais tempo do que a jornada (deslocamento, preparação) e também custa dinheiro (passagem, comida fora). A hora real desconta os dois."],
            ["p", "Exemplo: quem ganha R$ 2.000 por mês em 220 horas recebe, no papel, R$ 9,09 por hora. Se gasta mais 40 horas por mês em deslocamento e R$ 200 com passagem, a conta fica (R$ 2.000 − R$ 200) ÷ (220 + 40) horas ≈ R$ 6,92 por hora. Um gasto de R$ 70 custa umas 10 horas da vida dessa pessoa, não 7,7."],
            ["h", "Usando na prática"],
            ["lista", ["Antes de uma compra fora do plano, converta o preço em horas.", "Para assinaturas, converta o custo do ano: R$ 40 por mês viram R$ 480, umas 70 horas reais no exemplo acima.", "Para um rolê, some tudo (entrada, bebida, corrida de volta) antes de converter."]],
            ["p", "A conta funciona também ao contrário: uma hora extra de trabalho vale essa mesma hora real. Saber quanto vale a sua hora ajuda a decidir quando vale a pena trabalhar mais e quando não vale."]
          ], fontes: [
            "Dominguez, J.; Robin, V. (1992). Your Money or Your Life. Nova York: Viking.",
            "Consolidação das Leis do Trabalho (CLT), art. 58, e Constituição Federal, art. 7º, XIII (jornada de 44 horas semanais)."
          ], perguntas: [
            { id: "m1e3l2q1", q: "Quem ganha R$ 2.200 por mês em 220 horas recebe por hora:", ops: ["R$ 22", "R$ 10", "R$ 100"], ok: 1, ex: "R$ 2.200 ÷ 220 = R$ 10 por hora. Uma compra de R$ 100 custa 10 horas de trabalho." },
            { id: "m1e3l2q2", q: "De onde vem o divisor de 220 horas?", ops: ["Da jornada de 44 horas semanais", "De uma regra do banco", "Da média de dias úteis do ano"], ok: 0, ex: "É o divisor usado para a jornada padrão de 44 horas por semana." },
            { id: "m1e3l2q3", q: "Qual o objetivo de converter o preço em horas, segundo a lição?", ops: ["Nunca comprar nada", "Decidir com o preço inteiro à vista", "Calcular o imposto"], ok: 1, ex: "Muitas compras valem as horas. A conversão só deixa o custo real visível." }
          ] },
          { id: "m1e3l3", t: "Pequenos gastos, grande soma", rev: REV, b: [
            ["p", "R$ 15 parece pouco. R$ 15 três vezes por semana são R$ 180 por mês, mais de R$ 2.000 por ano. O gasto pequeno e frequente é o mais difícil de ver, porque cada vez, sozinho, não pesa."],
            ["evid", "John Gourville (1998) mostrou o efeito “centavos por dia”: o mesmo valor parece menor quando apresentado por dia (“só R$ 1 por dia”) do que pelo total (“R$ 365 por ano”). A cabeça compara o valor diário com gastos pequenos e esquece de multiplicar."],
            ["p", "É a mesma conta, ao contrário, da lição anterior: um gasto pequeno repetido vira um gasto grande no ano, e um gasto grande parece aceitável quando quebrado em pedaços (assinaturas, parcelas, “é só um copo”)."],
            ["h", "Como enxergar"],
            ["lista", ["Pegue os gastos que se repetem toda semana e multiplique por 52.", "Faça o mesmo com assinaturas: valor mensal × 12.", "Compare o total do ano com algo concreto: uma roupa, uma conta paga, um mês de reserva."]],
            ["seu", "gastos"],
            ["p", "Cortar um gasto repetido não é obrigatório. Mas, quando você precisa achar dinheiro, é quase sempre ali que ele está."],
            ["h", "Assinaturas: pagar para não usar"],
            ["evid", "Stefano DellaVigna e Ulrike Malmendier (2006) analisaram milhares de contratos de academias nos EUA. Quem escolhia o plano mensal pagava, em média, mais por visita do que pagaria no avulso, porque superestimava quantas vezes iria. E demorava meses para cancelar depois de parar de ir. O mesmo padrão vale para streaming, aplicativos e clubes de assinatura."],
            ["p", "O custo da assinatura não é só o valor: é o valor vezes os meses em que ela continua ativa sem uso. Por isso vale revisar as assinaturas de tempos em tempos e cancelar o que não foi usado no último mês."],
            ["h", "O que fazer com o que achou"],
            ["p", "Quando aparecer um gasto repetido grande, há três opções: manter (porque vale o que custa), reduzir (menos vezes ou mais barato) ou cortar. A pior opção é a quarta, a mais comum: não decidir e deixar continuar no automático. Escolher conscientemente qualquer uma das três já é um avanço."]
          ], fontes: [
            "DellaVigna, S.; Malmendier, U. (2006). Paying not to go to the gym. American Economic Review, 96(3), 694–719.",
            "Gourville, J. (1998). Pennies-a-day: the effect of temporal reframing on transaction evaluation. Journal of Consumer Research, 24(4), 395–408."
          ], perguntas: [
            { id: "m1e3l3q1", q: "R$ 15, três vezes por semana, dão por ano cerca de:", ops: ["R$ 780", "R$ 2.340", "R$ 180"], ok: 1, ex: "15 × 3 × 52 = R$ 2.340. R$ 180 é o valor de um mês." },
            { id: "m1e3l3q2", q: "O efeito “centavos por dia” (Gourville, 1998) diz que:", ops: ["Valores diários parecem menores que o mesmo total anual", "Pagar todo dia sai mais barato", "Centavos não fazem diferença"], ok: 0, ex: "“Só R$ 1 por dia” parece menor que “R$ 365 por ano”, mesmo sendo a mesma coisa." },
            { id: "m1e3l3q3", q: "Uma assinatura de R$ 40,90 por mês custa por ano:", ops: ["R$ 409", "R$ 490,80", "R$ 4.090"], ok: 1, ex: "40,90 × 12 = R$ 490,80." }
          ] }
        ], resumo: [
          "O custo real de algo é a melhor alternativa de que você abre mão.",
          "Lembrar a alternativa reduz compras por impulso (Frederick et al., 2009).",
          "Traduzir o preço em horas de trabalho deixa o custo inteiro visível (Robin e Dominguez).",
          "Valores por dia parecem menores do que são (Gourville, 1998): multiplique por 52 ou por 12.",
          "Quando falta dinheiro, ele costuma estar nos gastos pequenos que se repetem."
        ], missao: "Liste três gastos que se repetem toda semana ou todo mês e calcule quanto cada um custa por ano. Escolha um para decidir conscientemente: manter, reduzir ou cortar." },

        { id: "m1e4", n: "O plano do mês", sub: "Verba por categoria, pague-se primeiro", licoes: [
          { id: "m1e4l1", t: "Pague-se primeiro", rev: REV, b: [
            ["p", "A ordem natural é: o salário cai, as contas saem, o dia a dia acontece e, se sobrar, guarda-se. O problema é que quase nunca sobra. “Pague-se primeiro” inverte a ordem: no dia em que o dinheiro chega, a parte da reserva (ou da dívida) sai antes de tudo, como se fosse uma conta."],
            ["evid", "Brigitte Madrian e Dennis Shea (2001) estudaram uma empresa americana que passou a inscrever automaticamente os novos funcionários no plano de aposentadoria (quem quisesse podia sair). A adesão dos novos saltou de cerca de 37% para 86%. Nada mudou no dinheiro; mudou o padrão."],
            ["evid", "Richard Thaler e Shlomo Benartzi (2004) criaram o programa “Save More Tomorrow”: em vez de pedir para poupar mais agora, pediam para destinar parte dos próximos aumentos. Em 40 meses, a taxa de poupança dos participantes foi de 3,5% para 13,6% do salário."],
            ["p", "Os dois estudos mostram a mesma coisa: o que acontece **sem precisar decidir de novo** vence a força de vontade. Por isso guardar funciona melhor quando é automático e acontece no dia do pagamento."],
            ["h", "Quando ainda há dívida cara"],
            ["p", "Se você está no cheque especial, “pagar-se primeiro” significa primeiro tirar o saldo do vermelho. Os juros do limite são muito maiores que o rendimento de qualquer aplicação segura: é o melhor “investimento” disponível. O módulo 2 mostra os números."],
            ["h", "Como fazer no dia do pagamento"],
            ["lista", ["**1.** O salário cai. No mesmo dia, as contas que vencem até o próximo pagamento já têm o dinheiro separado.", "**2.** A parte da reserva (ou da dívida) sai em seguida: transferência para outra conta, aplicação ou pagamento do saldo negativo.", "**3.** O que sobra é a verba do mês, dividida por categoria (próxima lição)."]],
            ["h", "Começar pequeno"],
            ["p", "O “Save More Tomorrow” funcionou porque não pedia um sacrifício grande de uma vez: começava pequeno e aumentava com o tempo. Para quem está apertado, o mesmo vale: separar R$ 20 por pagamento é melhor do que planejar R$ 200 e desistir no segundo mês. O hábito vem antes do valor."],
            ["p", "Quando o dinheiro aumentar (13º, aumento, fim de uma parcela), uma parte do aumento vai direto para a reserva antes de virar padrão de vida. Uma parcela que termina é a melhor hora: você já estava acostumado a viver sem aquele dinheiro."]
          ], fontes: [
            "Madrian, B.; Shea, D. (2001). The power of suggestion: inertia in 401(k) participation and savings behavior. The Quarterly Journal of Economics, 116(4), 1149–1187.",
            "Thaler, R.; Benartzi, S. (2004). Save More Tomorrow™: using behavioral economics to increase employee saving. Journal of Political Economy, 112(S1), S164–S187."
          ], perguntas: [
            { id: "m1e4l1q1", q: "“Pague-se primeiro” significa:", ops: ["Comprar algo para si no dia do salário", "Separar a reserva (ou a dívida) antes dos outros gastos", "Pagar as contas atrasadas por último"], ok: 1, ex: "A parte da reserva sai no dia do pagamento, como uma conta, em vez de esperar sobrar." },
            { id: "m1e4l1q2", q: "No estudo de Madrian e Shea (2001), o que fez a adesão saltar para 86%?", ops: ["Aumento de salário", "Inscrição automática, com opção de sair", "Uma palestra sobre aposentadoria"], ok: 1, ex: "Só mudar o padrão (de “entrar” para “sair se quiser”) mudou o comportamento da maioria." },
            { id: "m1e4l1q3", q: "Com dívida no cheque especial, “pagar-se primeiro” significa:", ops: ["Investir em ações", "Tirar primeiro o saldo do vermelho", "Guardar em casa"], ok: 1, ex: "Os juros do limite são muito maiores que qualquer rendimento seguro. Quitar é o melhor retorno." }
          ] },
          { id: "m1e4l2", t: "Verba por categoria", rev: REV, b: [
            ["p", "Depois das contas fixas, sobra um valor para o mês. Se ele fica num bolo só, o que acontece primeiro leva tudo: o rolê de sábado come a roupa, o lanche come a reserva. A alternativa é dividir o que sobra em [[verbas|verba]] com nome, em ordem de prioridade."],
            ["evid", "Dilip Soman e Amar Cheema (2011) testaram isso com trabalhadores de baixa renda na Índia. Parte deles recebeu o dinheiro a ser poupado separado em envelopes; para alguns, os envelopes traziam a foto dos filhos. Separar o dinheiro aumentou a poupança, e a foto aumentou mais: rótulo e separação fazem a cabeça proteger aquele dinheiro."],
            ["p", "É a contabilidade mental da etapa 2 usada de propósito. A verba não precisa ser exata. O que importa é: cada parte tem nome, tem limite e tem ordem. Se o dinheiro não dá para todas, as últimas da lista ficam sem, e você sabe disso antes."],
            ["seu", "verba"],
            ["h", "Como montar"],
            ["lista", ["**Primeiro o que não pode faltar**: dia a dia (condução, comida).", "**Depois a proteção**: imprevistos ou reserva.", "**Depois os desejos com data**: roupa, presente, algo para casa.", "**Por último o resto**: saídas, investir quando a dívida acabar."]],
            ["p", "No Financeiro, a verba fica nas categorias: lançar um gasto numa categoria vai consumindo a verba dela, e o app avisa quando passa."],
            ["h", "Um exemplo"],
            ["p", "Suponha que sobrem R$ 368 por mês depois das contas fixas, e a verba esteja nesta ordem: Dia a dia R$ 260, Imprevistos 10% da sobra, Roupa R$ 100, Quarto R$ 50."],
            ["lista", ["Dia a dia recebe R$ 260 (sobram R$ 108).", "Imprevistos recebe 10% de R$ 368, cerca de R$ 37 (sobram R$ 71).", "Roupa queria R$ 100, mas só recebe R$ 71: faltam R$ 29.", "Quarto não recebe nada neste mês."]],
            ["p", "O exemplo mostra o valor da ordem: fica claro, antes do mês começar, o que cabe e o que não cabe. Em vez de descobrir no dia 25 que não sobrou para a roupa, você sabe no dia 5, e pode decidir se ajusta outra categoria ou adia a compra."],
            ["h", "Rígido ou flexível?"],
            ["p", "Mexer na verba toda hora tira a força do sistema; nunca mexer o torna irreal. Uma regra que funciona: durante a semana, a verba de cada categoria é fixa; na revisão de domingo, pode-se mover dinheiro de uma categoria para outra, conscientemente."]
          ], fontes: [
            "Soman, D.; Cheema, A. (2011). Earmarking and partitioning: increasing saving by low-income households. Journal of Marketing Research, 48(SPL), S14–S22."
          ], perguntas: [
            { id: "m1e4l2q1", q: "O que Soman e Cheema (2011) encontraram ao separar o dinheiro em envelopes?", ops: ["Nenhum efeito", "A poupança aumentou, mais ainda com a foto dos filhos", "As pessoas gastaram mais"], ok: 1, ex: "Separar e rotular o dinheiro faz a cabeça protegê-lo. A foto dos filhos reforçou o rótulo." },
            { id: "m1e4l2q2", q: "Por que a verba é organizada em ordem de prioridade?", ops: ["Para ficar bonito", "Para saber de antemão o que fica sem quando o dinheiro não dá para tudo", "Porque o banco exige"], ok: 1, ex: "Com ordem, quem fica sem são as últimas categorias, e isso é decidido antes, no estado frio." },
            { id: "m1e4l2q3", q: "O que vem primeiro na ordem sugerida?", ops: ["Saídas", "Investir", "Dia a dia (condução, comida)"], ok: 2, ex: "Primeiro o que não pode faltar, depois a proteção, depois os desejos e por último o resto." }
          ] },
          { id: "m1e4l3", t: "A revisão da semana", rev: REV, b: [
            ["p", "Um plano mensal só funciona se for conferido no meio do caminho. Esperar o fim do mês para olhar é descobrir o problema quando já não dá para mudar nada. Uma revisão curta por semana permite corrigir a rota: se a verba do dia a dia acabou na segunda semana, ainda dá para ajustar as outras duas."],
            ["evid", "Peter Gollwitzer e Paschal Sheeran (2006) reuniram 94 estudos sobre [[intenções de implementação|intencao-implementacao]], planos no formato “quando acontecer X, eu faço Y”. Esse formato aumentou de forma consistente a chance de cumprir metas, com efeito de tamanho médio a grande."],
            ["p", "Aplicado ao dinheiro: “quando for domingo às 18h, eu confiro o extrato e fecho a semana”, ou “quando a verba do rolê acabar, eu volto para casa”. A regra precisa ter gatilho claro e ação concreta."],
            ["h", "Roteiro de 10 minutos"],
            ["lista", ["O saldo bate com o banco?", "O que saiu fora do plano, e por quê?", "Alguma verba passou? Qual vai compensar?", "O que vence na próxima semana?", "Uma coisa para fazer diferente."]],
            ["p", "É o roteiro do fechamento de domingo. Ele fecha o ciclo deste módulo: mapa (etapa 1), emoções (etapa 2), custo real (etapa 3) e plano com revisão (etapa 4)."],
            ["h", "Quando o plano falha"],
            ["p", "Ele vai falhar algumas vezes. Uma semana com gasto fora do plano não é o fim do plano; é informação. A revisão serve para perguntar o que aconteceu (foi um imprevisto real, foi emoção, a verba era irreal?) e ajustar uma coisa de cada vez."],
            ["lista", ["**Imprevisto real** (remédio, conserto): é para isso que existe a categoria de imprevistos.", "**Emoção** (rolê, compra por impulso): rever as regras de compromisso da etapa 2.", "**Verba irreal** (o dia a dia nunca cabe nos R$ 60): corrigir o plano, não a pessoa."]],
            ["p", "Mudar uma coisa por semana funciona melhor que tentar consertar tudo de uma vez. Pequenos ajustes repetidos são exatamente o que a pesquisa sobre acompanhamento de metas (Harkin et al., 2016) e sobre intenções de implementação mostra que funciona."],
            ["h", "Próximo passo"],
            ["p", "Com o mapa, a verba e a revisão semanal, você tem o sistema completo. O módulo 2 usa esse sistema para o objetivo mais urgente de quem está no vermelho: entender os juros e sair do cheque especial."]
          ], fontes: [
            "Gollwitzer, P.; Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69–119."
          ], perguntas: [
            { id: "m1e4l3q1", q: "Uma intenção de implementação tem o formato:", ops: ["“Vou gastar menos”", "“Quando acontecer X, eu faço Y”", "“Este mês vai ser diferente”"], ok: 1, ex: "Gatilho claro e ação concreta. A meta-análise de Gollwitzer e Sheeran (2006) mostrou efeito consistente desse formato." },
            { id: "m1e4l3q2", q: "Por que revisar por semana, e não só no fim do mês?", ops: ["Porque o banco cobra menos", "Para corrigir a rota enquanto ainda dá tempo", "Porque o salário é semanal"], ok: 1, ex: "No fim do mês o problema já aconteceu. Na semana, ainda dá para ajustar as próximas." },
            { id: "m1e4l3q3", q: "Qual destas é uma intenção de implementação bem formulada?", ops: ["“Vou economizar mais”", "“Quando a verba do rolê acabar, eu volto para casa”", "“Vou tentar beber menos”"], ok: 1, ex: "Tem gatilho (a verba acabar) e ação concreta (voltar para casa)." }
          ] }
        ], resumo: [
          "Guardar funciona melhor quando é automático e acontece no dia do pagamento (Madrian e Shea, 2001).",
          "Comprometer aumentos futuros elevou a poupança de 3,5% para 13,6% (Thaler e Benartzi, 2004).",
          "Com dívida cara, pagar-se primeiro é quitar a dívida.",
          "Separar e rotular o dinheiro aumenta a poupança (Soman e Cheema, 2011): verba por categoria, em ordem.",
          "Planos “quando X, faço Y” aumentam a chance de cumprir metas (Gollwitzer e Sheeran, 2006)."
        ], missao: "Monte a verba do mês no Financeiro (Planejar › Categorias): dia a dia primeiro, depois imprevistos, depois o resto. Escreva uma regra “quando X, eu faço Y” para a próxima saída." }
      ] },

      /* ====================================================================== */
      { id: "m2", n: "Dívidas e juros", etapas: [
        { id: "m2e1", n: "Juros compostos", sub: "O dinheiro que cresce sobre ele mesmo", licoes: [
          { id: "m2e1l1", t: "Juros compostos: o dinheiro que cresce sobre ele mesmo", rev: REV, b: [
            ["p", "Nos [[juros simples|juros-simples]], o juro de cada mês é calculado só sobre o valor original. Nos [[juros compostos|juros-compostos]], o juro de um mês entra na conta e passa a render juro no mês seguinte. Parece detalhe. Não é."],
            ["p", "A conta é uma só: valor final = valor inicial × (1 + taxa)^{meses}. Com 7% ao mês, cada mês multiplica a dívida por 1,07. Em 12 meses, são 12 multiplicações: 1,07^{12} ≈ 2,25. A dívida mais que dobra."],
            ["calc", "juros"],
            ["fato", "Desde 6 de janeiro de 2020, os bancos não podem cobrar mais que 8% ao mês no cheque especial de pessoa física (Resolução CMN nº 4.765/2019). Mesmo no teto, isso dá mais de 150% ao ano."],
            ["h", "Por que a gente erra essa conta"],
            ["p", "Quando estimamos um crescimento, a cabeça soma em vez de multiplicar. Os economistas Victor Stango e Jonathan Zinman chamaram isso de [[viés do crescimento exponencial|vies-exponencial]]."],
            ["evid", "Em dados de famílias dos EUA, quem mais subestimava o crescimento exponencial pegava mais empréstimos, guardava menos e escolhia crédito mais caro (Stango e Zinman, 2009). Errar a conta não é só um erro de matemática: muda decisões."],
            ["p", "Por isso, uma das três perguntas que Annamaria Lusardi e Olivia Mitchell usam para medir educação financeira em dezenas de países é justamente sobre juros compostos (Lusardi e Mitchell, 2014)."],
            ["seu", "juros"],
            ["h", "O outro lado"],
            ["p", "A mesma conta trabalha a seu favor quando o dinheiro está aplicado. A diferença é a taxa: dívida cara cresce muito mais rápido que qualquer aplicação segura. Por isso, sair do cheque especial vem antes de investir: é o “rendimento” mais alto que existe."],
            ["h", "A regra de 72"],
            ["p", "Uma aproximação útil para fazer de cabeça: divida 72 pela taxa e você tem, mais ou menos, o número de períodos para o valor dobrar. A 7% ao mês, 72 ÷ 7 ≈ 10 meses. A conta exata dá 10,2 meses. A 1% ao mês (perto do que rende uma aplicação segura), 72 ÷ 1 = 72 meses, seis anos."],
            ["p", "A comparação diz tudo: no cheque especial, uma dívida dobra em menos de um ano; numa aplicação segura, o dinheiro leva anos para dobrar. É por isso que nenhum investimento compensa manter uma dívida cara."]
          ], fontes: [
            "Stango, V.; Zinman, J. (2009). Exponential growth bias and household finance. The Journal of Finance, 64(6), 2807–2849.",
            "Lusardi, A.; Mitchell, O. (2014). The economic importance of financial literacy: theory and evidence. Journal of Economic Literature, 52(1), 5–44.",
            "Conselho Monetário Nacional. Resolução nº 4.765, de 27/11/2019 (limite de juros do cheque especial)."
          ], perguntas: [
            { id: "m2e1l1q1", q: "R$ 300 no cheque especial, a 7% ao mês, sem pagar nada. Em 12 meses, a dívida vira mais ou menos:", ops: ["R$ 552", "R$ 676", "R$ 384", "R$ 321"], ok: 1, ex: "300 × 1,07^{12} ≈ 300 × 2,25 = R$ 676. Os R$ 552 são a conta de juros simples (300 + 12 × R$ 21): é exatamente o erro que a lição mostra." },
            { id: "m2e1l1q2", q: "O viés do crescimento exponencial faz a pessoa:", ops: ["Superestimar quanto uma dívida cresce", "Subestimar quanto uma dívida cresce", "Calcular certo, mas ignorar o resultado"], ok: 1, ex: "A cabeça soma em vez de multiplicar, e o resultado parece menor do que é (Stango e Zinman, 2009)." },
            { id: "m2e1l1q3", q: "Qual o teto de juros do cheque especial para pessoa física desde 2020?", ops: ["2% ao mês", "8% ao mês", "Não existe teto"], ok: 1, ex: "Resolução CMN nº 4.765/2019, em vigor desde 06/01/2020: até 8% ao mês." }
          ] },
          { id: "m2e1l2", t: "Taxa ao mês, taxa ao ano e CET", rev: REV, b: [
            ["p", "Crédito no Brasil costuma ser anunciado com taxa ao mês: “só 3,9% ao mês”. A taxa mensal parece pequena porque a cabeça multiplica por 12 (dá 46,8%) quando a conta certa, com juros compostos, é outra."],
            ["p", "Para passar de mensal para anual: (1 + taxa ao mês)^{12} − 1. Com 3,9% ao mês: 1,039^{12} − 1 ≈ 58% ao ano. Com 7%: cerca de 125%. Com 8%: cerca de 152%."],
            ["fato", "O banco é obrigado a informar o [[Custo Efetivo Total (CET)|cet]] antes de contratar qualquer crédito para pessoa física: juros mais tarifas, seguros, impostos e outras despesas, em taxa ao mês e ao ano (Resolução CMN nº 3.517/2007)."],
            ["p", "Por isso a pergunta certa nunca é “qual a taxa de juros?”, e sim “qual o CET ao ano?”. Dois empréstimos com a mesma taxa de juros podem ter CETs bem diferentes por causa de seguros e tarifas embutidos."],
            ["h", "Juro diário"],
            ["p", "No cheque especial, os juros são calculados sobre o saldo negativo de cada dia e cobrados de uma vez, no começo do mês seguinte, junto com o [[IOF|iof]], um imposto sobre crédito. Ficar dois dias no vermelho custa pouco; ficar o mês inteiro custa o mês inteiro."],
            ["seu", "limite"],
            ["h", "Mesma taxa, custo diferente"],
            ["p", "Dois empréstimos de R$ 1.000 com a mesma taxa de juros de 3% ao mês podem ter CETs diferentes. Se um deles inclui um seguro prestamista de R$ 80 e uma tarifa de cadastro de R$ 50, o valor que de fato chega à sua mão é menor, mas as parcelas são calculadas sobre o valor total. O CET desse empréstimo fica bem acima de 3% ao mês."],
            ["fato", "A venda casada (condicionar o empréstimo à compra de um seguro ou outro produto) é proibida pelo Código de Defesa do Consumidor (art. 39, I). Se o seguro vier embutido, você pode pedir para tirar."],
            ["h", "Como ler uma oferta"],
            ["lista", ["“a.m.” é ao mês; “a.a.” é ao ano. Converta sempre para ao ano antes de comparar.", "Procure o CET, não só a taxa de juros.", "Some todas as parcelas e compare com o valor que vai receber: a diferença é o custo total em reais."]]
          ], fontes: [
            "Brasil. Lei nº 8.078, de 11/09/1990 (Código de Defesa do Consumidor), art. 39, I.",
            "Conselho Monetário Nacional. Resolução nº 3.517, de 06/12/2007 (Custo Efetivo Total nas operações de crédito com pessoas físicas).",
            "Banco Central do Brasil. Taxas de juros por modalidade de crédito (consulta pública no site do BCB)."
          ], perguntas: [
            { id: "m2e1l2q1", q: "3,9% ao mês equivalem a quanto ao ano, com juros compostos?", ops: ["46,8%", "Cerca de 58%", "39%"], ok: 1, ex: "1,039^{12} − 1 ≈ 58%. Os 46,8% vêm de multiplicar por 12, que é a conta de juros simples." },
            { id: "m2e1l2q2", q: "O CET inclui:", ops: ["Só os juros", "Juros, tarifas, seguros, impostos e outras despesas", "Só as tarifas"], ok: 1, ex: "O Custo Efetivo Total é o custo completo do crédito, em taxa ao mês e ao ano. O banco é obrigado a informar." },
            { id: "m2e1l2q3", q: "Como os juros do cheque especial são calculados?", ops: ["Sobre o limite total, todo mês", "Sobre o saldo negativo de cada dia, cobrados no mês seguinte", "Só quando você paga"], ok: 1, ex: "O juro corre por dia sobre o que está negativo. Por isso, o tempo no vermelho pesa tanto quanto o valor." }
          ] },
          { id: "m2e1l3", t: "Inflação: o juro que come o dinheiro parado", rev: REV, b: [
            ["p", "Juros compostos também agem sobre o dinheiro parado, só que ao contrário. A [[inflação|inflacao]] é a alta geral dos preços: com o tempo, o mesmo dinheiro compra menos. R$ 100 guardados na gaveta continuam sendo R$ 100 no papel, mas compram menos coisas a cada ano."],
            ["fato", "No Brasil, a inflação oficial é medida pelo IPCA, calculado pelo IBGE. O Conselho Monetário Nacional define a meta de inflação, que o Banco Central persegue mexendo na taxa Selic; desde 2025 a meta é de 3% ao ano, com tolerância de 1,5 ponto para cima ou para baixo."],
            ["p", "Daí a diferença entre rendimento [[nominal|nominal]] e [[real|real]]. Se uma aplicação rende 10% num ano em que a inflação foi 5%, o ganho real é de cerca de 4,8%, não 10%. A conta exata é (1 + rendimento) ÷ (1 + inflação) − 1."],
            ["evid", "Eldar Shafir, Peter Diamond e Amos Tversky (1997) documentaram a [[ilusão monetária|ilusao-monetaria]]: as pessoas avaliam ganhos e perdas pelo valor nominal, mesmo quando sabem da inflação. Um aumento de 2% com inflação de 4% costuma parecer melhor do que um corte de 2% sem inflação, embora o poder de compra caia mais no primeiro caso."],
            ["h", "O que isso muda"],
            ["p", "Duas consequências práticas: dinheiro guardado por muito tempo precisa render pelo menos a inflação, senão encolhe; e reajustes e rendimentos devem ser comparados com a inflação do período, não com zero. O módulo 4 mostra aplicações que acompanham a inflação."],
            ["h", "Um exemplo"],
            ["p", "R$ 1.000 guardados na gaveta por três anos, com inflação de 4% ao ano, continuam sendo R$ 1.000. Mas compram o que R$ 1.000 ÷ 1,04^{3} ≈ R$ 889 compravam no começo. Em três anos, o dinheiro parado perdeu mais de 10% do poder de compra, sem que nenhum número no papel mudasse."],
            ["h", "Selic e inflação"],
            ["p", "Quando a inflação sobe acima da meta, o Banco Central aumenta a Selic, a taxa básica de juros. Juros mais altos encarecem o crédito e tornam mais atraente guardar dinheiro, o que reduz o consumo e ajuda a segurar os preços. Por isso, em períodos de inflação alta, o crédito fica mais caro e as aplicações de renda fixa rendem mais. As duas coisas andam juntas."]
          ], fontes: [
            "Shafir, E.; Diamond, P.; Tversky, A. (1997). Money illusion. The Quarterly Journal of Economics, 112(2), 341–374.",
            "IBGE. Índice Nacional de Preços ao Consumidor Amplo (IPCA): metodologia.",
            "Brasil. Decreto nº 12.079, de 26/06/2024 (sistema de meta contínua de inflação, a partir de 2025)."
          ], perguntas: [
            { id: "m2e1l3q1", q: "Uma aplicação rendeu 10% num ano de inflação de 5%. O ganho real foi de cerca de:", ops: ["10%", "5%", "4,8%"], ok: 2, ex: "1,10 ÷ 1,05 − 1 ≈ 4,8%. Subtrair direto (10 − 5 = 5%) é uma aproximação; a conta exata dá um pouco menos." },
            { id: "m2e1l3q2", q: "Quem mede a inflação oficial (IPCA) no Brasil?", ops: ["O Banco Central", "O IBGE", "A Receita Federal"], ok: 1, ex: "O IBGE calcula o IPCA. O CMN define a meta e o Banco Central atua com a Selic para cumpri-la." },
            { id: "m2e1l3q3", q: "A ilusão monetária é:", ops: ["Achar que dinheiro guardado não perde valor", "Avaliar ganhos pelo valor nominal, ignorando a inflação", "Acreditar em promessas de ganho fácil"], ok: 1, ex: "Shafir, Diamond e Tversky (1997): olhamos o número no papel, não o poder de compra." }
          ] }
        ], resumo: [
          "Juro composto multiplica: 7% ao mês mais que dobra uma dívida em um ano.",
          "A cabeça soma em vez de multiplicar, e isso leva a decisões piores (Stango e Zinman, 2009).",
          "Taxa anual = (1 + taxa ao mês)^{12} − 1. A pergunta certa é “qual o CET ao ano?”.",
          "O cheque especial cobra por dia no vermelho, com teto de 8% ao mês desde 2020.",
          "A inflação é o juro contra o dinheiro parado: compare sempre o ganho real (Shafir et al., 1997)."
        ], missao: "No app do Itaú, ache a taxa mensal do seu cheque especial e o CET ao ano. Se a taxa for diferente da cadastrada no Financeiro, corrija em Planejar › Juros." },

        { id: "m2e2", n: "Cheque especial e rotativo", sub: "Regras, limites e por que são tão caros", licoes: [
          { id: "m2e2l1", t: "Como o cheque especial funciona", rev: REV, b: [
            ["p", "O [[cheque especial|cheque-especial]] é um empréstimo automático: quando o saldo da conta passa de zero para baixo, o banco cobre a diferença até um limite. Não precisa pedir, não precisa assinar nada na hora. Essa facilidade é exatamente o que o torna perigoso."],
            ["fato", "Pela Resolução CMN nº 4.765/2019, os juros do cheque especial de pessoa física e de microempreendedor individual (MEI) estão limitados a 8% ao mês desde 6 de janeiro de 2020. Antes do teto, a taxa média passava de 12% ao mês."],
            ["p", "Os juros correm sobre o saldo negativo de cada dia e são cobrados no mês seguinte, junto com o IOF. Ou seja: o cheque especial cobra pelo **tempo** no vermelho. Entrar no limite por dois dias, antes do salário, custa pouco; morar nele custa muito."],
            ["seu", "limite"],
            ["h", "Os três sinais de alerta"],
            ["lista", ["O saldo passa a maior parte do mês negativo.", "O salário entra e o saldo continua no vermelho poucos dias depois.", "A linha de juros e IOF aparece no extrato todo mês."]],
            ["p", "Se dois desses três aparecem, o cheque especial deixou de ser emergência e virou uma dívida fixa, que só é mais cara que as outras."],
            ["h", "Prestar atenção já reduz o uso"],
            ["evid", "Victor Stango e Jonathan Zinman (2014) acompanharam milhares de clientes de bancos nos EUA. Quando as pessoas respondiam a pesquisas que mencionavam as tarifas por ficar no negativo, passavam a pagar menos dessas tarifas nos meses seguintes. O efeito diminuía com o tempo, mas voltava quando o assunto era lembrado de novo. A atenção, por si só, muda o comportamento."],
            ["p", "É um argumento a favor da revisão semanal: olhar regularmente para os juros pagos mantém o assunto na atenção, e isso já reduz o uso do limite."],
            ["h", "O limite não é seu dinheiro"],
            ["p", "Muitos aplicativos de banco mostram o “saldo disponível” somando o saldo com o limite. Isso faz o limite parecer dinheiro seu. Vale olhar sempre o saldo de verdade, sem o limite, e, se o app permitir, esconder o limite da tela principal."],
            ["h", "Um exemplo de quanto custa"],
            ["p", "Ficar R$ 300 no negativo por um mês inteiro, a 7% ao mês, custa uns R$ 21 de juros, mais o IOF. Parece pouco, mas é o preço de um dia a dia inteiro de uma semana, e se repete todo mês em que o saldo continuar negativo. Em um ano, sem que a dívida cresça, são mais de R$ 250 só de juros: quase o valor original de volta para o banco."],
            ["p", "Por isso, sair do cheque especial costuma ser o melhor “investimento” disponível para quem está nele: cada real que tira o saldo do vermelho rende, na prática, os juros que deixa de pagar, sem risco nenhum."]
          ], fontes: [
            "Stango, V.; Zinman, J. (2014). Limited and varying consumer attention: evidence from shocks to the salience of bank overdraft fees. The Review of Financial Studies, 27(4), 990–1030.",
            "Conselho Monetário Nacional. Resolução nº 4.765, de 27/11/2019.",
            "Banco Central do Brasil. Relatório de Economia Bancária (edições 2019 e 2020: efeitos do limite de juros do cheque especial)."
          ], perguntas: [
            { id: "m2e2l1q1", q: "O cheque especial cobra principalmente pelo:", ops: ["Tamanho do limite", "Tempo e valor no vermelho", "Número de transações"], ok: 1, ex: "O juro corre por dia sobre o saldo negativo. Dois dias custam pouco; o mês inteiro custa o mês inteiro." },
            { id: "m2e2l1q2", q: "Desde 2020, o teto de juros do cheque especial de pessoa física é:", ops: ["8% ao mês", "12% ao mês", "8% ao ano"], ok: 0, ex: "Resolução CMN nº 4.765/2019. Antes, a média passava de 12% ao mês." },
            { id: "m2e2l1q3", q: "Qual destes é sinal de que o cheque especial virou dívida fixa?", ops: ["Usar o limite uma vez no ano", "O salário entra e poucos dias depois o saldo volta ao vermelho", "Ter limite alto"], ok: 1, ex: "Quando o salário não tira o saldo do vermelho por muito tempo, o limite virou parte do orçamento." }
          ] },
          { id: "m2e2l2", t: "Rotativo do cartão e parcelamento da fatura", rev: REV, b: [
            ["p", "No cartão de crédito, pagar menos que o total da fatura joga o resto no [[rotativo|rotativo]], historicamente o crédito mais caro do país. Nos últimos anos, as regras mudaram para limitar o estrago."],
            ["fato", "Desde abril de 2017 (Resolução CMN nº 4.549/2017), o saldo só pode ficar no rotativo até o vencimento da fatura seguinte. Depois disso, o banco precisa oferecer um parcelamento, normalmente com juros menores."],
            ["fato", "Desde janeiro de 2024, pela Lei nº 14.690/2023 (a lei do Desenrola), os juros e encargos do rotativo e do parcelamento da fatura não podem passar de 100% do valor original da dívida. Uma dívida de R$ 500 não pode virar mais que R$ 1.000 por juros e encargos."],
            ["p", "O teto ajuda, mas não torna o rotativo barato: dobrar a dívida continua sendo um custo enorme. E o [[pagamento mínimo|pagamento-minimo]] é a porta de entrada: pagar só o mínimo é entrar no rotativo com o resto."],
            ["evid", "Usar crédito caro com frequência está ligado a mais dificuldade financeira depois. Brian Melzer (2011) comparou regiões dos EUA com e sem acesso a empréstimos de curtíssimo prazo e juros altos: onde havia acesso, as famílias tinham mais dificuldade para pagar contas básicas, como aluguel e luz."],
            ["h", "Regra prática"],
            ["p", "Fatura de cartão se paga inteira. Se não der, o parcelamento oferecido pelo banco quase sempre sai mais barato que o rotativo, e um empréstimo pessoal com CET menor pode ser ainda melhor. Compare sempre pelo CET ao ano."],
            ["h", "O caminho de uma fatura não paga"],
            ["lista", ["**Vencimento**: a fatura é de R$ 500, você paga R$ 150. Os R$ 350 restantes entram no rotativo.", "**Fatura seguinte**: os R$ 350 vêm com juros e IOF. A partir daqui, o saldo não pode continuar no rotativo: o banco precisa oferecer parcelamento.", "**Parcelamento**: a dívida vira parcelas fixas, que se somam às compras novas da fatura."]],
            ["p", "O ciclo se alimenta: as parcelas do parcelamento ocupam espaço na fatura seguinte, que fica mais difícil de pagar inteira, e assim por diante. Por isso, quando a fatura não fecha, o primeiro passo é parar de usar o cartão até que ela volte a caber no orçamento."]
          ], fontes: [
            "Conselho Monetário Nacional. Resolução nº 4.549, de 26/01/2017 (rotativo do cartão de crédito).",
            "Brasil. Lei nº 14.690, de 03/10/2023 (limite de juros e encargos do rotativo e do parcelamento da fatura).",
            "Melzer, B. (2011). The real costs of credit access: evidence from the payday lending market. The Quarterly Journal of Economics, 126(1), 517–555."
          ], perguntas: [
            { id: "m2e2l2q1", q: "Pela Lei nº 14.690/2023, uma dívida de R$ 500 no rotativo pode chegar, no máximo, a:", ops: ["R$ 750", "R$ 1.000", "Não há limite"], ok: 1, ex: "Juros e encargos não podem passar de 100% do valor original: R$ 500 + R$ 500." },
            { id: "m2e2l2q2", q: "Pagar só o mínimo da fatura significa:", ops: ["Quitar a fatura", "Jogar o resto no rotativo", "Ganhar desconto"], ok: 1, ex: "O que não foi pago vai para o rotativo, o crédito mais caro, até a próxima fatura." },
            { id: "m2e2l2q3", q: "Por quanto tempo o saldo pode ficar no rotativo, desde 2017?", ops: ["Sem limite", "Até o vencimento da fatura seguinte", "Um ano"], ok: 1, ex: "Resolução CMN nº 4.549/2017: depois disso, o banco deve oferecer parcelamento." }
          ] },
          { id: "m2e2l3", t: "Por que essas taxas são tão altas", rev: REV, b: [
            ["p", "Juros de 8% ao mês parecem abuso puro, e a discussão sobre isso é antiga no Brasil. Mas a taxa que o cliente paga tem partes que dá para medir. A diferença entre o que o banco paga para captar o dinheiro e o que cobra no empréstimo se chama [[spread|spread]]."],
            ["fato", "O Banco Central publica todo ano o Relatório de Economia Bancária, que decompõe o spread em partes: o custo da inadimplência (quem não paga), as despesas administrativas, os tributos e compulsórios, e a margem do banco. Nas edições recentes, a inadimplência aparece como o maior componente."],
            ["p", "O cheque especial e o rotativo são créditos **sem garantia**: se o cliente não paga, o banco não tem um bem para tomar. Crédito com garantia (consignado, que desconta do salário; financiamento de imóvel, que tem o imóvel como garantia) tem taxas bem menores pelo mesmo motivo."],
            ["deb", "Há debate sobre quanto do spread se explica por risco e custos, e quanto por pouca concorrência entre bancos. O próprio Banco Central tem apostado em medidas para aumentar a concorrência (cadastro positivo, portabilidade de crédito, Pix, open finance). Os dois lados concordam num ponto: para quem toma emprestado, o crédito sem garantia vai continuar caro."],
            ["h", "O que fazer com isso"],
            ["p", "A lição prática é simples: se for preciso dever, dever no crédito mais barato. A ordem costuma ser: com garantia (consignado) < empréstimo pessoal < parcelamento da fatura < cheque especial < rotativo. A etapa seguinte mostra como trocar uma dívida cara por uma barata sem cair na armadilha de dever duas vezes."],
            ["h", "Comparar taxas entre bancos"],
            ["p", "O Banco Central publica, no site dele, as taxas médias de juros cobradas por cada banco em cada modalidade (cheque especial, crédito pessoal, consignado, cartão). A diferença entre o banco mais caro e o mais barato na mesma modalidade costuma ser grande. Antes de contratar ou de trocar uma dívida, vale consultar."],
            ["h", "O que isso muda para você"],
            ["p", "Você não controla a Selic nem o spread. Mas controla três coisas: qual linha de crédito usa (a mais barata disponível, não a mais fácil), por quanto tempo fica nela (cada dia conta, porque o juro é diário) e se compara antes de contratar. A diferença entre a linha mais cara e a mais barata pode ser de várias vezes o valor dos juros."]
          ], fontes: [
            "Banco Central do Brasil. Taxas de juros de operações de crédito por instituição financeira (consulta no site do BCB).",
            "Banco Central do Brasil. Relatório de Economia Bancária (publicação anual; decomposição do spread do crédito).",
            "Brasil. Lei Complementar nº 166/2019 (cadastro positivo) e Resolução CMN nº 4.292/2013 (portabilidade de crédito)."
          ], perguntas: [
            { id: "m2e2l3q1", q: "O spread bancário é:", ops: ["A tarifa da conta", "A diferença entre o custo de captação do banco e a taxa do empréstimo", "O limite do cheque especial"], ok: 1, ex: "É o que o banco cobra acima do que paga para ter o dinheiro: cobre inadimplência, custos, impostos e a margem." },
            { id: "m2e2l3q2", q: "Por que o consignado é mais barato que o cheque especial?", ops: ["Porque tem garantia: a parcela sai direto do salário", "Porque é do governo", "Porque é mais curto"], ok: 0, ex: "Com garantia, o risco de calote cai, e a taxa cai junto." },
            { id: "m2e2l3q3", q: "Segundo os relatórios do Banco Central, o maior componente do spread tem sido:", ops: ["A margem do banco", "A inadimplência", "As tarifas"], ok: 1, ex: "O custo de quem não paga aparece como o maior pedaço nas edições recentes do Relatório de Economia Bancária." }
          ] }
        ], resumo: [
          "O cheque especial cobra pelo tempo no vermelho; o teto é de 8% ao mês desde 2020.",
          "Fatura de cartão se paga inteira; o rotativo dura no máximo até a próxima fatura (Res. CMN 4.549/2017).",
          "Desde 2024, juros e encargos do rotativo não passam de 100% da dívida original (Lei 14.690/2023).",
          "Crédito caro e frequente anda junto com mais dificuldade para pagar contas (Melzer, 2011).",
          "Crédito sem garantia é caro porque o risco é alto. Se precisar dever, deva no mais barato."
        ], missao: "Abra o extrato dos últimos três meses e anote quantos dias por mês o saldo ficou negativo. No domingo, compare com o plano de sair do vermelho." },

        { id: "m2e3", n: "Sair do vermelho", sub: "Avalanche ou bola de neve: o que os estudos dizem", licoes: [
          { id: "m2e3l1", t: "Avalanche ou bola de neve", rev: REV, b: [
            ["p", "Quem tem mais de uma dívida precisa decidir qual atacar primeiro. Existem dois métodos famosos. Na [[avalanche|avalanche]], paga-se o mínimo de todas e coloca-se o resto na de **juros mais altos**. Na [[bola de neve|bola-de-neve]], o resto vai para a de **menor saldo**, para eliminar uma dívida inteira o quanto antes."],
            ["p", "Na matemática, não há disputa: a avalanche paga menos juros no total, porque ataca primeiro o que mais cresce. A disputa está no comportamento: quem consegue manter o plano até o fim?"],
            ["evid", "Moty Amar e colegas (2011) mostraram em experimentos que as pessoas tendem a quitar primeiro as dívidas pequenas, mesmo quando isso custa mais juros. Eles chamaram isso de aversão a ter muitas contas de dívida abertas."],
            ["evid", "Por outro lado, David Gal e Blakeley McShane (2012), analisando dados reais de um programa de renegociação de dívidas, viram que quem fechava contas inteiras no começo tinha mais chance de terminar de pagar tudo. E Kettle e colegas (2016) mostraram que concentrar os pagamentos numa dívida só aumenta a motivação para sair do vermelho."],
            ["deb", "Avalanche minimiza juros; bola de neve pode aumentar a chance de não desistir. Uma saída intermediária é começar pela avalanche e, se a motivação cair, quitar uma dívida pequena para ganhar fôlego. Com uma dívida só (por exemplo, só o cheque especial), a questão desaparece: concentre tudo nela."],
            ["seu", "limite"],
            ["h", "Um exemplo"],
            ["p", "Imagine duas dívidas: R$ 300 no cheque especial a 8% ao mês e R$ 1.000 num empréstimo a 3% ao mês, com R$ 150 por mês para pagar além das parcelas mínimas. A avalanche manda os R$ 150 para o cheque especial (juros maiores), que acaba em dois ou três meses; depois, tudo vai para o empréstimo. A bola de neve faria o mesmo aqui, porque a dívida menor também é a mais cara."],
            ["p", "O conflito só aparece quando a dívida menor é a mais barata. Aí a avalanche economiza juros e a bola de neve dá a vitória rápida. Na dúvida, calcule quanto custa a diferença: se for pequena, escolha o método que você vai conseguir manter."],
            ["h", "O que a pesquisa diz sobre motivação"],
            ["p", "Os dois estudos se completam: a avalanche é a resposta da matemática, e a bola de neve é uma resposta da psicologia para quem tem dificuldade de manter o plano. Nenhum dos estudos diz que um método é errado; dizem que a melhor escolha depende do que faz você continuar pagando."]
          ], fontes: [
            "Amar, M. et al. (2011). Winning the battle but losing the war: the psychology of debt management. Journal of Marketing Research, 48(SPL), S38–S50.",
            "Gal, D.; McShane, B. (2012). Can small victories help win the war? Evidence from consumer debt management. Journal of Marketing Research, 49(4), 487–501.",
            "Kettle, K. et al. (2016). Repayment concentration and consumer motivation to get out of debt. Journal of Consumer Research, 43(3), 460–477."
          ], perguntas: [
            { id: "m2e3l1q1", q: "No método avalanche, o dinheiro extra vai primeiro para a dívida:", ops: ["De menor saldo", "De juros mais altos", "Mais antiga"], ok: 1, ex: "Avalanche ataca o que mais cresce. É o método que paga menos juros no total." },
            { id: "m2e3l1q2", q: "Qual a vantagem que os estudos apontam para a bola de neve?", ops: ["Paga menos juros", "Fechar dívidas inteiras pode ajudar a não desistir", "É exigida por lei"], ok: 1, ex: "Gal e McShane (2012): quem fechava contas inteiras no começo tinha mais chance de terminar." },
            { id: "m2e3l1q3", q: "Com uma dívida só, qual método usar?", ops: ["Avalanche", "Bola de neve", "Tanto faz: concentre tudo nela"], ok: 2, ex: "Os dois métodos são formas de escolher entre várias dívidas. Com uma só, basta concentrar." }
          ] },
          { id: "m2e3l2", t: "Trocar dívida cara por barata", rev: REV, b: [
            ["p", "Se não dá para quitar de uma vez, a segunda melhor coisa é trocar a dívida cara por uma mais barata: pagar o cheque especial com um empréstimo pessoal, um consignado ou o parcelamento oferecido pelo banco. A dívida continua lá, mas passa a crescer mais devagar."],
            ["fato", "Desde 2018, pela autorregulação dos bancos (Febraban), quem usa mais de 15% do limite do cheque especial por 30 dias seguidos deve receber uma oferta de parcelamento com juros menores que os do cheque especial."],
            ["fato", "A [[portabilidade de crédito|portabilidade]] permite levar uma dívida para outro banco que ofereça condições melhores, sem custo de transferência (Resolução CMN nº 4.292/2013). O banco original pode cobrir a oferta."],
            ["h", "A armadilha"],
            ["p", "Trocar a dívida tem um risco claro: o limite do cheque especial fica livre de novo. Se o hábito que levou ao vermelho continuar, em poucos meses a pessoa tem o empréstimo **e** o cheque especial. Por isso a troca só ajuda junto com duas coisas: um orçamento que fecha sem o limite e, se possível, reduzir o limite."],
            ["p", "Antes de contratar, compare pelo CET ao ano, não pela parcela. Parcela pequena com prazo longo pode sair mais cara no total. Uma conta simples: some todas as parcelas e compare com o valor da dívida hoje."],
            ["calc", "parcelado"],
            ["h", "Um exemplo com números"],
            ["p", "R$ 300 no cheque especial a 7% ao mês, pagos em 6 parcelas iguais, custam cerca de R$ 62,94 por mês: R$ 377,63 no total. Os mesmos R$ 300 num crédito pessoal a 3% ao mês, também em 6 parcelas, custam cerca de R$ 55,38 por mês: R$ 332,28 no total. A troca economiza uns R$ 45 em seis meses, desde que o limite não volte a ser usado."],
            ["p", "Para valores pequenos, a economia é pequena, e a disciplina de não voltar ao limite vale mais do que a troca. Para valores maiores ou por mais tempo, a diferença cresce rápido, por causa dos juros compostos."]
          ], fontes: [
            "Febraban. Autorregulação do cheque especial (2018): oferta de parcelamento para uso acima de 15% do limite por 30 dias.",
            "Conselho Monetário Nacional. Resolução nº 4.292, de 20/12/2013 (portabilidade de operações de crédito)."
          ], perguntas: [
            { id: "m2e3l2q1", q: "Qual o maior risco de trocar o cheque especial por um empréstimo?", ops: ["Pagar imposto", "O limite ficar livre e a pessoa voltar a usá-lo, ficando com as duas dívidas", "O banco cancelar a conta"], ok: 1, ex: "A troca só funciona se o orçamento fechar sem o limite. Senão, a dívida dobra." },
            { id: "m2e3l2q2", q: "Para comparar duas ofertas de crédito, o melhor critério é:", ops: ["O valor da parcela", "O CET ao ano e o total pago", "O prazo mais longo"], ok: 1, ex: "Parcela pequena com prazo longo pode custar mais no total. O CET mostra o custo completo." },
            { id: "m2e3l2q3", q: "A portabilidade de crédito permite:", ops: ["Levar a dívida para outro banco com condições melhores", "Não pagar a dívida", "Aumentar o limite"], ok: 0, ex: "Resolução CMN nº 4.292/2013: sem custo de transferência, e o banco original pode cobrir a oferta." }
          ] },
          { id: "m2e3l3", t: "O plano de saída", rev: REV, b: [
            ["p", "Sair do vermelho tem três partes: parar de afundar, sair e não voltar. A primeira é a mais difícil, porque exige que o mês feche sem usar o limite, ou usando cada vez menos."],
            ["h", "1. Parar de afundar"],
            ["p", "O orçamento do mês precisa fechar com sobra, mesmo que pequena. Isso normalmente pede cortar ou suspender algo por um tempo. É o momento de usar a verba por categoria e a revisão semanal do módulo 1."],
            ["h", "2. Sair"],
            ["p", "Toda sobra, e todo dinheiro extra (13º, férias, restituição), vai primeiro para tirar o saldo do vermelho. Lembre da contabilidade mental: o 13º não é “dinheiro de brinde”, é a forma mais rápida de parar de pagar 7% ao mês."],
            ["h", "3. Não voltar"],
            ["p", "Depois de sair, o próximo objetivo é um pequeno colchão na conta, para que um imprevisto não leve o saldo de volta ao negativo. O módulo 3 trata da reserva de emergência."],
            ["evid", "Hengchen Dai, Katherine Milkman e Jason Riis (2014) mostraram o [[efeito recomeço|efeito-recomeco]]: marcos de tempo (começo de semana, de mês, de ano, aniversário) aumentam a disposição para começar comportamentos ligados a metas. Buscas por “dieta” e idas à academia sobem nesses momentos. Um começo de mês ou de ano é um bom gatilho para iniciar o plano, desde que o plano já esteja pronto."],
            ["seu", "limite"],
            ["h", "Um plano em uma página"],
            ["lista", ["**Onde estou**: saldo negativo de hoje e juros pagos no último mês.", "**O que corto ou suspendo**: um ou dois gastos, por um prazo definido.", "**Para onde vai o próximo dinheiro extra**: tirar o saldo do vermelho primeiro.", "**Quando espero sair**: uma data realista, conferida toda semana.", "**Como não volto**: um valor mínimo de colchão na conta."]],
            ["p", "Escrever o plano tem efeito próprio: transforma uma intenção vaga (“preciso sair do vermelho”) em passos com gatilho e data, o formato que a pesquisa sobre intenções de implementação mostra que funciona (etapa 4 do módulo 1)."],
            ["h", "Quando surge um dinheiro inesperado"],
            ["p", "Um Pix de alguém, uma hora extra ou um valor que não estava previsto é exatamente o dinheiro que a contabilidade mental quer gastar (módulo 1, etapa 2). Com um plano escrito, a decisão já está tomada: o primeiro destino é o saldo negativo. Depois que a conta sai do vermelho, a parte seguinte vai para o colchão, para não voltar a precisar do limite no próximo imprevisto."]
          ], fontes: [
            "Dai, H.; Milkman, K.; Riis, J. (2014). The fresh start effect: temporal landmarks motivate aspirational behavior. Management Science, 60(10), 2563–2582."
          ], perguntas: [
            { id: "m2e3l3q1", q: "Qual a primeira parte do plano de saída?", ops: ["Investir", "Parar de afundar: o mês fechar sem usar mais o limite", "Trocar de banco"], ok: 1, ex: "Sem parar de afundar, todo pagamento extra é anulado pelo próximo mês no vermelho." },
            { id: "m2e3l3q2", q: "O efeito recomeço (Dai, Milkman e Riis, 2014) diz que:", ops: ["Começos de mês ou ano aumentam a disposição para começar metas", "Recomeçar do zero é sempre melhor", "Metas de ano novo nunca funcionam"], ok: 0, ex: "Marcos de tempo motivam começos. Funciona melhor se o plano já estiver pronto quando o marco chegar." },
            { id: "m2e3l3q3", q: "Depois de sair do vermelho, o próximo passo indicado é:", ops: ["Aumentar o limite", "Montar um pequeno colchão para imprevistos", "Fazer um empréstimo para investir"], ok: 1, ex: "Sem colchão, o primeiro imprevisto leva o saldo de volta ao negativo." }
          ] }
        ], resumo: [
          "Avalanche (juros maiores primeiro) paga menos juros; bola de neve (menor saldo) pode ajudar a não desistir.",
          "Concentrar os pagamentos numa dívida aumenta a motivação (Kettle et al., 2016).",
          "Trocar dívida cara por barata só ajuda se o orçamento fechar sem o limite.",
          "Compare crédito pelo CET ao ano e pelo total pago, não pela parcela.",
          "Plano de saída: parar de afundar, sair e montar um colchão para não voltar."
        ], missao: "Escreva o seu plano de saída em três linhas: o que vai cortar ou suspender, para onde vai o próximo dinheiro extra e quando espera sair do vermelho. Confira no domingo." },

        { id: "m2e4", n: "Crédito com cabeça", sub: "Quando dívida faz sentido", licoes: [
          { id: "m2e4l1", t: "Quando dívida faz sentido", rev: REV, b: [
            ["p", "Dívida não é sempre ruim. Ela permite antecipar no tempo algo que você pagaria de qualquer forma: uma casa, um curso, uma ferramenta de trabalho. O problema é dever para consumir o que acaba logo, a juros que crescem mais que a sua renda."],
            ["fato", "A [[hipótese do ciclo de vida|ciclo-de-vida]], de Franco Modigliani e Richard Brumberg (1954), descreve que as pessoas tentam manter um padrão de consumo estável ao longo da vida: tomam emprestado quando a renda é baixa, poupam quando é alta e usam a poupança na velhice. Modigliani recebeu o Nobel de Economia em 1985."],
            ["p", "Por essa lógica, faz sentido dever quando a dívida aumenta a sua renda ou o seu patrimônio no futuro, ou evita um custo maior, e quando a taxa é baixa o bastante para isso compensar."],
            ["h", "Um filtro de três perguntas"],
            ["lista", ["Isso vai durar mais do que a dívida? (Uma roupa paga em 10 vezes pode acabar antes da última parcela.)", "Isso aumenta minha renda ou evita um custo maior? (Um curso, uma ferramenta, consertar algo que daria prejuízo.)", "O CET cabe? Somando todas as parcelas, o total ainda vale a pena?"]],
            ["p", "Se a resposta às três for sim, a dívida pode ser uma ferramenta. Se for não, ela é só consumo antecipado com sobrepreço."],
            ["h", "Exemplos do filtro"],
            ["lista", ["**Celular de trabalho em 10 vezes sem juros, sem desconto à vista**: dura mais que a dívida, é usado para trabalhar e não tem custo extra. Passa.", "**Roupa de festa em 6 vezes no cartão**: o uso acaba antes das parcelas. Não passa, a não ser que caiba na verba do mês.", "**Rodada de bebida no cheque especial**: não dura, não gera renda e custa 7% ao mês. Não passa.", "**Curso que aumenta a chance de uma promoção, com CET baixo**: passa, se o orçamento comportar a parcela."]],
            ["p", "O filtro não diz que é proibido comprar o que não passa. Diz que, se for comprar, o certo é juntar antes e pagar à vista, em vez de pagar mais caro para ter antes."]
          ], fontes: [
            "Modigliani, F.; Brumberg, R. (1954). Utility analysis and the consumption function: an interpretation of cross-section data. In: Kurihara, K. (org.). Post-Keynesian Economics. New Brunswick: Rutgers University Press."
          ], perguntas: [
            { id: "m2e4l1q1", q: "Segundo a hipótese do ciclo de vida, as pessoas tendem a:", ops: ["Gastar tudo o que ganham", "Manter o consumo estável, tomando emprestado na renda baixa e poupando na alta", "Nunca tomar emprestado"], ok: 1, ex: "Modigliani e Brumberg (1954): a dívida e a poupança servem para suavizar o consumo ao longo da vida." },
            { id: "m2e4l1q2", q: "Qual destas dívidas passa melhor no filtro das três perguntas?", ops: ["Roupa de festa em 10 vezes", "Um curso que aumenta a renda, com CET baixo", "Rodada de bebida no cartão"], ok: 1, ex: "Dura mais que a dívida, aumenta a renda e o custo cabe." },
            { id: "m2e4l1q3", q: "Dever para consumir o que acaba logo, a juros altos, é:", ops: ["Investimento", "Consumo antecipado com sobrepreço", "Sempre proibido"], ok: 1, ex: "Não é proibido, mas é pagar mais caro para ter antes algo que não deixa nada depois." }
          ] },
          { id: "m2e4l2", t: "Parcelado “sem juros” existe?", rev: REV, b: [
            ["p", "“10 vezes sem juros” é uma das frases mais comuns do comércio brasileiro. Às vezes é verdade. Muitas vezes o juro está escondido no preço: o preço parcelado é o mesmo para todo mundo, mas quem paga à vista poderia ter um desconto."],
            ["fato", "Desde 2017, a Lei nº 13.455 permite que a loja cobre preços diferentes conforme a forma de pagamento. Ou seja, é legal dar desconto à vista, e vale sempre perguntar."],
            ["p", "Se o produto custa R$ 1.000 em 10 vezes “sem juros”, mas sai por R$ 900 à vista, o parcelado embute juros. Quanto? Dá para calcular a taxa ao mês que faz 10 parcelas de R$ 100 valerem R$ 900 hoje: cerca de 1,96% ao mês, ou uns 26% ao ano."],
            ["calc", "parcelado"],
            ["h", "Quando parcelar sem juros é bom"],
            ["p", "Se não existe desconto à vista de verdade, parcelar sem juros não custa nada a mais, e o dinheiro que ficaria parado pode render enquanto as parcelas vencem. O risco é outro: parcelas se acumulam. Cinco compras de 10 vezes viram uma conta fixa grande por meses, que reduz a margem do orçamento (etapa 1)."],
            ["p", "Regra prática: pergunte o preço à vista, calcule a taxa embutida e some as parcelas que já estão correndo antes de assumir uma nova."],
            ["h", "Por que a loja pode dar desconto"],
            ["p", "Quando você paga no cartão, a loja paga uma taxa à empresa do cartão e, no parcelado, recebe o dinheiro aos poucos ou paga mais uma taxa para receber antes. Pagamento à vista no Pix ou em dinheiro chega inteiro e na hora. É por isso que muitas lojas aceitam dar desconto à vista quando o cliente pergunta."],
            ["h", "Como usar a calculadora"],
            ["p", "Coloque o preço à vista, o número de parcelas e o valor de cada parcela. A calculadora mostra a taxa ao mês e ao ano que faz as parcelas valerem o preço à vista hoje. Se der zero, o parcelado é de fato sem juros. Se der acima do que o seu dinheiro renderia guardado, pagar à vista sai melhor."]
          ], fontes: [
            "Brasil. Lei nº 13.455, de 26/06/2017 (diferenciação de preços por prazo e meio de pagamento)."
          ], perguntas: [
            { id: "m2e4l2q1", q: "Um produto custa R$ 1.000 em 10× “sem juros” ou R$ 900 à vista. O parcelado:", ops: ["Não tem juros", "Embute juros de cerca de 2% ao mês", "Sai mais barato"], ok: 1, ex: "10 parcelas de R$ 100 valendo R$ 900 hoje correspondem a cerca de 1,96% ao mês." },
            { id: "m2e4l2q2", q: "A loja pode dar desconto para pagamento à vista?", ops: ["Não, é proibido", "Sim, desde a Lei nº 13.455/2017", "Só no Pix"], ok: 1, ex: "A lei permite preços diferentes por forma e prazo de pagamento." },
            { id: "m2e4l2q3", q: "Qual o principal risco de parcelar sem juros?", ops: ["Pagar juros escondidos sempre", "As parcelas se acumularem e virarem uma conta fixa grande", "O banco cobrar tarifa"], ok: 1, ex: "Várias compras parceladas ao mesmo tempo comem a margem do orçamento por meses." }
          ] },
          { id: "m2e4l3", t: "Score, nome sujo e golpes de crédito", rev: REV, b: [
            ["p", "Quem está apertado vira alvo de duas coisas: crédito caro e golpe. Entender como funciona o histórico de crédito ajuda a evitar os dois."],
            ["fato", "O [[Cadastro Positivo|cadastro-positivo]] (Lei nº 12.414/2011) registra o histórico de pagamentos em dia, não só as dívidas atrasadas. Desde a Lei Complementar nº 166/2019, a inclusão é automática; quem quiser pode pedir para sair. O [[score|score]] de crédito é uma nota calculada pelos birôs a partir desse histórico."],
            ["p", "Pagar contas em dia, não usar todo o limite e não pedir crédito em vários lugares ao mesmo tempo tendem a melhorar o score com o tempo. Não existe atalho pago: serviços que prometem “limpar o nome” ou “aumentar o score” mediante pagamento costumam ser golpe."],
            ["fato", "Banco Central e Febraban alertam: nenhuma instituição séria pede pagamento antecipado (taxa, seguro, “depósito de garantia”) para liberar um empréstimo. Esse é o golpe mais comum contra quem precisa de crédito. Antes de contratar, confira se a empresa é autorizada a funcionar pelo Banco Central."],
            ["h", "Fechando o módulo"],
            ["p", "Você viu como os juros compostos fazem uma dívida crescer (etapa 1), por que o cheque especial e o rotativo são tão caros (etapa 2), como sair do vermelho (etapa 3) e quando dívida faz sentido (etapa 4). O próximo módulo trata do passo seguinte: a reserva de emergência, para não voltar."],
            ["h", "Onde conferir o seu histórico"],
            ["fato", "O Registrato, do Banco Central, é gratuito e mostra os empréstimos e financiamentos em seu nome em todos os bancos, as contas abertas, as chaves Pix e as dívidas com o governo. É a forma mais segura de conferir se existe alguma dívida que você não reconhece."],
            ["p", "Os birôs de crédito (Serasa, Boa Vista, SPC, Quod) também permitem consultar o próprio score e as dívidas registradas, de graça, nos sites oficiais deles. Desconfie de qualquer intermediário que cobre para fazer essa consulta."],
            ["p", "Vale conferir o Registrato de tempos em tempos, mesmo sem suspeita: é a forma de descobrir cedo um empréstimo feito no seu nome por golpe, antes que vire cobrança. Se aparecer algo que você não reconhece, o caminho é registrar boletim de ocorrência e contestar com o banco que concedeu o crédito."]
          ], fontes: [
            "Banco Central do Brasil. Registrato: relatório gratuito de empréstimos, contas e chaves Pix.",
            "Brasil. Lei nº 12.414, de 09/06/2011 (Cadastro Positivo), alterada pela Lei Complementar nº 166, de 08/04/2019.",
            "Banco Central do Brasil. Orientações ao cidadão sobre golpes: falso empréstimo com pagamento antecipado.",
            "Febraban. Alertas sobre golpes do falso empréstimo."
          ], perguntas: [
            { id: "m2e4l3q1", q: "Uma empresa pede um “depósito de garantia” para liberar o seu empréstimo. Isso é:", ops: ["Normal no mercado", "Sinal clássico de golpe", "Exigência do Banco Central"], ok: 1, ex: "Nenhuma instituição séria cobra antes de liberar o crédito. BCB e Febraban alertam para esse golpe." },
            { id: "m2e4l3q2", q: "O Cadastro Positivo registra:", ops: ["Só as dívidas atrasadas", "O histórico de pagamentos, inclusive os em dia", "O seu salário"], ok: 1, ex: "Desde a LC 166/2019, a inclusão é automática e o histórico de bons pagamentos também conta." },
            { id: "m2e4l3q3", q: "O que tende a melhorar o score com o tempo?", ops: ["Pagar um serviço que “aumenta o score”", "Pagar em dia e não pedir crédito em vários lugares ao mesmo tempo", "Usar todo o limite todo mês"], ok: 1, ex: "Não existe atalho pago. O score reflete o comportamento de pagamento ao longo do tempo." }
          ] }
        ], resumo: [
          "Dívida faz sentido quando dura mais que ela, aumenta a renda ou evita um custo maior, e o CET cabe.",
          "A hipótese do ciclo de vida explica por que tomar emprestado pode ser racional (Modigliani e Brumberg, 1954).",
          "“Sem juros” muitas vezes embute juros: pergunte o preço à vista (Lei 13.455/2017 permite o desconto).",
          "Parcelas se acumulam e viram conta fixa: some as que já correm antes de assumir outra.",
          "Ninguém sério cobra antes de liberar empréstimo; score não se compra."
        ], missao: "Pergunte o preço à vista na próxima compra parcelada que pensar em fazer e calcule a taxa embutida na calculadora da etapa. Conte no domingo o que descobriu." }
      ] },

      /* ====================================================================== */
      { id: "m3", n: "Reserva de emergência", sub: "Quanto guardar, onde, liquidez", etapas: [] },
      { id: "m4", n: "Renda fixa", sub: "Selic, CDI, Tesouro, CDB, FGC e imposto", etapas: [] },
      { id: "m5", n: "Bolsa do zero", sub: "Ação, B3, corretora, mercado fracionário", etapas: [] },
      { id: "m6", n: "Pensar como dono", sub: "Graham, Buffett, Kobori: círculo de competência", etapas: [] },
      { id: "m7", n: "Ler uma empresa", sub: "Receita, lucro, margem e dívida", etapas: [] },
      { id: "m8", n: "Preço e valor", sub: "P/L, P/VP, dividendos, ROE e armadilhas", etapas: [] },
      { id: "m9", n: "Carteira e risco", sub: "Diversificação e equilíbrio", etapas: [] },
      { id: "m10", n: "Imposto", sub: "Imposto de renda sobre investimentos", etapas: [] },
      { id: "m11", n: "Comportamento", sub: "Vieses, influenciadores e golpes", etapas: [] },
      { id: "m12", n: "Estudo de caso", sub: "Empresas que você usa", etapas: [] }
    ],
    glossario: {
      "orcamento": ["Orçamento", "O mapa do dinheiro do mês: o que entra, as contas fixas, o dia a dia e o que sobra. Serve para decidir antes, não para punir."],
      "vies-presente": ["Viés do presente", "Tendência a dar peso exagerado ao que é imediato em relação ao futuro. Formalizado por Laibson (1997)."],
      "contabilidade-mental": ["Contabilidade mental", "Hábito de separar o dinheiro em “contas” na cabeça (salário, extra, rolê) e gastar cada uma com regras diferentes. Termo de Richard Thaler."],
      "compromisso": ["Mecanismo de compromisso", "Arranjo feito com a cabeça fria que limita as escolhas na hora da tentação. Ex.: levar só a verba do rolê."],
      "custo-oportunidade": ["Custo de oportunidade", "O valor da melhor alternativa de que você abre mão ao escolher algo."],
      "verba": ["Verba", "Parte do dinheiro do mês com nome, limite e lugar na ordem de prioridade (ex.: Dia a dia, Roupa)."],
      "intencao-implementacao": ["Intenção de implementação", "Plano no formato “quando acontecer X, eu faço Y”. Aumenta a chance de cumprir metas (Gollwitzer e Sheeran, 2006)."],
      "juros-simples": ["Juros simples", "O juro de cada período é calculado só sobre o valor inicial. R$ 300 a 7% ao mês rende R$ 21 todo mês, sempre igual."],
      "juros-compostos": ["Juros compostos", "O juro de cada período é calculado sobre o valor do período anterior, já com os juros. É como funcionam o cheque especial, o cartão e as aplicações."],
      "vies-exponencial": ["Viés do crescimento exponencial", "Tendência a imaginar que algo que cresce por multiplicação cresce por soma, e por isso subestimar quanto fica grande. Termo de Stango e Zinman (2009)."],
      "cet": ["Custo Efetivo Total (CET)", "Custo completo de um crédito: juros, tarifas, seguros, impostos e outras despesas, em taxa ao mês e ao ano. O banco é obrigado a informar antes da contratação."],
      "iof": ["IOF", "Imposto sobre Operações Financeiras. No crédito, é cobrado por dia de uso mais uma parte fixa."],
      "inflacao": ["Inflação", "Alta geral dos preços. Com ela, o mesmo dinheiro compra menos com o tempo. No Brasil, a oficial é o IPCA, do IBGE."],
      "nominal": ["Rendimento nominal", "O rendimento em reais, sem descontar a inflação."],
      "real": ["Rendimento real", "O rendimento depois de descontar a inflação: (1 + nominal) ÷ (1 + inflação) − 1."],
      "ilusao-monetaria": ["Ilusão monetária", "Avaliar ganhos e perdas pelo valor nominal, ignorando a inflação (Shafir, Diamond e Tversky, 1997)."],
      "cheque-especial": ["Cheque especial", "Limite de crédito automático na conta corrente: quando o saldo fica negativo, o banco cobre até o limite e cobra juros por dia de uso."],
      "rotativo": ["Rotativo do cartão", "Crédito automático quando se paga menos que o total da fatura. Desde 2017, dura no máximo até a fatura seguinte."],
      "pagamento-minimo": ["Pagamento mínimo", "Menor valor que o banco aceita para a fatura do cartão. O que não for pago vai para o rotativo."],
      "spread": ["Spread bancário", "Diferença entre a taxa que o banco cobra no empréstimo e o custo que ele tem para captar o dinheiro."],
      "avalanche": ["Método avalanche", "Pagar o mínimo de todas as dívidas e pôr o extra na de juros mais altos. Paga menos juros no total."],
      "bola-de-neve": ["Método bola de neve", "Pagar o mínimo de todas e pôr o extra na de menor saldo, para fechar dívidas inteiras mais cedo."],
      "portabilidade": ["Portabilidade de crédito", "Levar uma dívida para outro banco com condições melhores, sem custo de transferência (Res. CMN 4.292/2013)."],
      "efeito-recomeco": ["Efeito recomeço", "Marcos de tempo (começo de mês, ano, aniversário) aumentam a disposição para começar metas (Dai, Milkman e Riis, 2014)."],
      "ciclo-de-vida": ["Hipótese do ciclo de vida", "Ideia de Modigliani e Brumberg (1954): as pessoas tentam manter o consumo estável ao longo da vida, tomando emprestado e poupando conforme a renda."],
      "cadastro-positivo": ["Cadastro Positivo", "Registro do histórico de pagamentos, inclusive os em dia. Inclusão automática desde a LC 166/2019."],
      "score": ["Score de crédito", "Nota calculada pelos birôs de crédito a partir do histórico de pagamentos. Não se compra."]
    }
  };
  /* Tempo estimado, calculado do próprio texto (não escrito à mão): leitura de estudo a ~140 palavras por minuto,
     ~40 s por pergunta; a etapa soma as lições + 3 min de aquecimento + 2 min de resumo e missão. */
  const palavras = b => b[0] === "seu" || b[0] === "calc" ? 0 : (Array.isArray(b[1]) ? b[1].join(" ") : String(b[1])).split(/\s+/).filter(Boolean).length;
  C.modulos.forEach(m => m.etapas.forEach(et => {
    et.licoes.forEach(l => { const w = l.b.reduce((s, b) => s + palavras(b), 0); l.min = Math.max(1, Math.round(w / 140 + l.perguntas.length * 0.7 + (l.b.some(b => b[0] === "calc") ? 1 : 0))); });
    et.min = et.licoes.reduce((s, l) => s + l.min, 0) + 5;
  }));
  if (typeof module !== "undefined" && module.exports) module.exports = C; else raiz.FinTrilhaConteudo = C;
})(typeof window !== "undefined" ? window : this);

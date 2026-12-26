from base import *
B='#E3B95B'
conteudo="Eletroquímica"
aula={"t":"Elétrons em fuga","min":27,"partes":[
{"n":"Quem dá e quem toma","b":[
 capa('#14295F','Uma placa de zinco num líquido azul ganhando cobre',D('M210 60 L226 262 H454 L470 60','none',f'stroke="{O}" stroke-width="7"')+D('M215 110 L228 258 H452 L465 110 Z','#3E8FC9')+R(312,30,56,180,'#C9C3B4')+R(306,110,68,104,'#B5713A','rx="8"')+X(580,150,'cobre',B,26)+seta(540,142,386,158,B,5),'O zinco fica marrom, o azul some','Ninguém ligou nada na tomada.'),
 *P('Mergulhe uma placa de zinco numa solução azul de sulfato de cobre. Em minutos, a placa se cobre de uma crosta marrom, e o azul vai sumindo. A crosta é **cobre metálico**. O azul eram os íons Cu²⁺, que saíram da água.',
 'O que aconteceu? O zinco **deu dois elétrons** ao cobre. Virou Zn²⁺ e se dissolveu. O Cu²⁺ recebeu os dois e virou metal. Alguém perdeu, alguém ganhou: é uma reação de **oxirredução**.'),
 ['cartoes',[['Oxidação','**Perder** elétrons. Zn → Zn²⁺ + 2 e⁻. O número de oxidação sobe.','#5E1A20'],['Redução','**Ganhar** elétrons. Cu²⁺ + 2 e⁻ → Cu. O número de oxidação desce, "reduz".','#1F4A3A']]],
 K('Quem oxida, perde. Quem reduz, ganha. Um não existe sem o outro.'),
 *P('Cuidado com os nomes trocados: quem **se oxida** é o agente **redutor**, porque faz o outro se reduzir. O cloro da piscina é oxidante: ele ganha elétrons e oxida a sujeira.'),
 Pa('Em 2 Mg + O₂ → 2 MgO, quem oxidou?','O **magnésio**, de 0 para +2. O oxigênio foi de 0 para −2: reduziu.')]},
{"n":"A pilha: fazer o elétron passear","b":[
 capa('#0B1838','Dois copos com placas ligadas por um fio e uma lâmpada',''.join(D(f'M{x} 130 L{x+10} 270 H{x+130} L{x+140} 130','none',f'stroke="{O}" stroke-width="5"')+D(f'M{x+4} 170 L{x+10} 267 H{x+130} L{x+136} 170 Z',c) for x,c in ((110,'#8C8A85'),(430,'#3E8FC9')))+R(160,90,34,150,'#C9C3B4')+R(486,90,34,150,'#B5713A')+D('M177 90 V46 H320 M360 46 H503 V90','none',f'stroke="{B}" stroke-width="6"')+C(340,46,20,B)+D('M226 200 V112 H454 V200','none',f'stroke="{O}" stroke-width="16"')+seta(212,30,284,30,'#8FC0DE',5)+X(130,80,'Zn −',O,24)+X(560,80,'Cu +',O,24),'Separe os dois e ponha um fio','Para chegar ao cobre, o elétron tem que passar pela lâmpada.'),
 *P('Se o zinco e o cobre se tocam, a troca acontece ali mesmo e a energia vira calor. O inglês John **Daniell** separou os dois em copos e os ligou por um fio. Agora o elétron precisa **caminhar** até o cobre. Elétron caminhando em fio é corrente elétrica.'),
 ['lista',['**Ânodo**: onde ocorre a **oxidação**. Na pilha, é o polo **negativo**. O zinco se gasta.','**Cátodo**: onde ocorre a **redução**. Polo **positivo**. O cobre engorda.','**Ponte salina**: deixa íons passarem e mantém os copos neutros. Sem ela, a pilha para.']],
 H('Quantos volts?'),
 *P('Cada metal tem um **potencial de redução**, a vontade de ganhar elétrons. Cobre: +0,34 V. Zinco: −0,76 V. Quem tem o maior, reduz. A voltagem é o maior menos o menor: 0,34 − (−0,76) = **1,10 V**. Não se multiplica pelo número de elétrons.'),
 K('ΔE = maior − menor. Deu positivo, acontece sozinho.'),
 Pa('Uma pilha de prata (+0,80 V) e zinco (−0,76 V). Qual é a voltagem? Quem se gasta?','0,80 + 0,76 = **1,56 V**. Gasta-se o **zinco**, que oxida.')]},
{"n":"Ferrugem é uma pilha sem querer","b":[
 capa('#5A4312','Um casco de navio com blocos de zinco presos',D('M70 90 H610 L540 230 H140 Z','#5B5751')+R(0,190,680,110,'#3E6FA3','fill-opacity="0.75"')+''.join(R(200+i*100,200,46,20,O,'rx="4"') for i in range(4))+R(250,40,150,50,O)+X(340,275,'zinco de sacrifício',O,24),'O zinco morre pelo navio','Ele se oxida primeiro. O aço espera.'),
 *P('O ferro oxida na presença de **água e oxigênio**, juntos. Sal acelera, porque ajuda a corrente a circular: por isso carro de praia enferruja mais. E a ferrugem é porosa: não protege o que está embaixo, e o buraco continua.',
 'O alumínio também oxida, até mais fácil. Mas o óxido dele é uma película fina e grudada, que **sela** o metal. Por isso a janela de alumínio não apodrece.'),
 H('Três defesas'),
 ['cartoes',[['Barreira','Tinta, óleo, verniz ou **estanho**. Isola do ar. Se riscar, acabou: com estanho riscado, o ferro oxida até mais rápido.','#14295F'],['Sacrifício','**Zinco** ou magnésio, que oxidam com mais facilidade. Mesmo riscado, o zinco se gasta no lugar do ferro. É o aço galvanizado.','#1F4A3A'],['Mudar a liga','Aço **inox**: ferro com cromo, que forma uma película protetora.','#5E1A20']]],
 K('Quem tem o menor potencial de redução se sacrifica.'),
 Pa('Por que estanho protege lata, se ele oxida com mais dificuldade que o ferro?','Porque ele funciona só como **capa**. Enquanto está inteira, nada toca o ferro. Riscou, o ferro vira o lado que se gasta.')]},
{"n":"Eletrólise: o caminho de volta","b":[
 capa('#5E1A20','Água sendo separada em dois gases por uma bateria',R(180,150,320,120,'#3E8FC9')+''.join(R(x,60,56,170,'#C9D6F2','rx="20" fill-opacity="0.55"') for x in (230,394))+R(230,120,56,110,'#3E8FC9')+R(394,90,56,140,'#3E8FC9')+''.join(C(258+(i%3-1)*13,200-i*20,5,O) for i in range(5))+''.join(C(422+(i%2)*12-6,200-i*34,5,O) for i in range(3))+X(258,48,'H₂',O,28)+X(422,48,'O₂',O,28)+X(585,150,'2 para 1',B,28),'Agora a tomada empurra','O que não acontece sozinho, a corrente obriga.'),
 *P('Na pilha, a reação gera corrente. Na **eletrólise**, a corrente força a reação que não aconteceria. É a pilha ao contrário, e é o que você faz ao carregar o celular.'),
 ['legenda'],
 cita('enem2013-74','Lembro o prazer','o hidrogênio no outro','Oliver Sacks, neurologista e escritor, sobre a infância','Tio Tungstênio: memórias de uma infância química. São Paulo: Cia. das Letras, 2002.'),
 *P('"Vendo-a separar-se": a água se desfaz em **hidrogênio**, no cátodo, e **oxigênio**, no ânodo. Sai o dobro de hidrogênio, como manda a fórmula H₂O. Era preciso a água ter sal ou ácido, porque pura ela quase não conduz.'),
 *P('A indústria usa o mesmo princípio para tirar **alumínio** da bauxita, fazer cloro e soda da água salgada, purificar cobre e dar banho de ouro e de cromo em peças, a **galvanoplastia**. O alumínio gasta tanta energia que as fábricas ficam perto de hidrelétricas, e reciclar uma lata economiza cerca de 95% dela.'),
 H('Quanto metal?'),
 ['fluxo',['Carga = corrente × tempo: 10 A × 10 800 s = 108 000 C','1 mol de elétrons = 96 500 C: temos 1,12 mol','Cada Cu²⁺ pede 2 elétrons: 0,56 mol de cobre','0,56 × 63,5 = 35,5 g']],
 K('Pilha: reação dá energia. Eletrólise: energia dá reação. Nas duas, a oxidação é no ânodo.'),
 Pa('Num banho de prata, a colher deve ser o cátodo ou o ânodo?','O **cátodo**. É lá que a prata da solução ganha elétrons e vira metal, grudada na colher.')]},
{"n":"Sua vez","b":[
 H('Treino, do fácil ao difícil'),
 ['lista',['Fe²⁺ → Fe³⁺ + e⁻ é oxidação ou redução?','Em Zn + 2 HCl → ZnCl₂ + H₂, quem é o agente redutor?','Uma pilha usa níquel (−0,25 V) e prata (+0,80 V). Qual é a voltagem, e qual é o ânodo?','Por que se pinta um portão de ferro?','O que protege melhor um cano de aço enterrado: placas de cobre ou de magnésio?','Uma eletrólise da água produziu 40 mL de oxigênio. Quanto de hidrogênio?','Ferva água para tirar o ar, ponha um prego e cubra com óleo. Ele enferruja?']],
 Pa('Faça as sete.','1) Oxidação. 2) O zinco, que se oxida. 3) 1,05 V; o níquel. 4) Para isolar da água e do oxigênio. 5) Magnésio, que oxida antes do ferro; o cobre pioraria. 6) 80 mL. 7) Quase nada: falta oxigênio.'),
 H('Agora no ENEM'),
 *P('A lata de conserva é feita de **folha de flandres**: aço coberto com uma camada fina de **estanho**, brilhante e difícil de oxidar. Muitas têm ainda um verniz por dentro. A questão pergunta por que não se deve comprar lata **amassada**. Pense no que o amassado faz com a capa.'),
 *quest('enem2015-58',['Letra B. O amassado pode **trincar o estanho**. O ferro fica em contato com o alimento úmido e se corrói, e o alimento se altera.','A letra D é a tentação, porque também fala em romper uma camada. Mas ela culpa o estanho por ser tóxico, e o estanho está ali justamente para proteger. A A fala em pressão, que não é o problema do metal.']),
 H('De onde vem, para onde vai'),
 *P('**Antes desta aula:** [[c:Reações químicas e balanceamento|Reações químicas]] e [[c:Química físico-química (soluções, pH, concentração, estequiometria)|Soluções e estequiometria]].','**Próxima:** [[c:Química orgânica (funções, reações, hidrocarbonetos)|Química orgânica]]. Agora, faça o treino.','**Volta em:** [[c:Eletricidade e eletromagnetismo|Eletricidade]] e em [[c:Citologia (células, organelas, DNA/RNA)|Citologia]]: a respiração da célula também passa elétrons de mão em mão.'),
 H('Fontes'),
 *P('**Palavras reais:** a lembrança de Oliver Sacks foi copiada da prova do ENEM de 2013, com a referência que ela traz. O resto é explicação nossa. Os potenciais de redução são os das tabelas usuais, a 25 °C. A conta do cobre usa os números de uma questão do ENEM de 2010. A questão final é da prova oficial do ENEM de 2015.')]}
]}

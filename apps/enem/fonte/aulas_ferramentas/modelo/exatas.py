from base import *
O,B='#E9DFC4','#E3B95B'
aula={"t":"Dobrar até a Lua","min":28,"partes":[
{"n":"A folha dobrada","b":[
 capa('#0B1838','Pilhas de papel que dobram de altura até a Lua',C(560,76,46,O)+C(546,66,9,'#CFC29A')+C(574,92,7,'#CFC29A')+''.join(R(60+i*62,262-2**i*3,50,2**i*3,B) for i in range(7))+''.join(C(x,y,2.5,O) for x,y in ((80,60),(180,40),(280,90),(380,40),(470,160),(640,180),(610,240)))+R(0,262,680,38,'#1B1917'),'Quantas dobras até a Lua?','Uma folha de papel, fina como 0,1 milímetro. Chute um número.'),
 *P('Dobre uma folha: 2 camadas. De novo: 4. Depois 8, 16, 32. Com 10 dobras são 1 024 camadas, uns 10 centímetros. Se fosse possível continuar, com **42 dobras** a pilha teria perto de 440 mil quilômetros. Passaria da Lua.',
 'Ninguém acredita de primeira. É que a nossa cabeça pensa em **somar**, e aqui se **multiplica**. A escrita para isso é a potência: 2 × 2 × 2 × 2 × 2 = **2⁵** = 32.'),
 ['lista',['A **base** (2) é o que se multiplica.','O **expoente** (5) é **quantas vezes** ela aparece.']],
 *P('O erro mais comum é fazer 2⁵ = 10. Isso é 2 × 5. E atenção ao sinal: (−3)² = (−3) × (−3) = **9**. Mas −3² = **−9**: sem parênteses, o expoente só vê o 3.'),
 K('Expoente não multiplica a base. Ele conta quantas vezes ela aparece.'),
 Pa('Calcule 3⁴, (−2)³ e (1/2)³.','81. Depois, (−2) × (−2) × (−2) = −8: expoente **ímpar** mantém o sinal; par, apaga. Por fim, 1/8: a potência de um número entre 0 e 1 **diminui**. Metade da metade da metade.')]},
{"n":"As regras saem da contagem","b":[
 capa('#1F4A3A','Três fichas mais duas fichas com o número cinco',''.join(R(80+i*64,100,54,70,O)+X(107+i*64,148,'5','#1F4A3A',40) for i in range(3))+X(296,150,'×',O,44)+''.join(R(330+i*64,100,54,70,B)+X(357+i*64,148,'5','#33302C',40) for i in range(2))+X(490,150,'=',O,44)+X(570,154,'5⁵',B,64)+X(172,212,'5³',O,34)+X(389,212,'5²',O,34),'Conte as fichas','5³ × 5². Não decore: escreva por extenso.'),
 ['cartoes',[['Multiplicar: some','5³ × 5² = (5·5·5)·(5·5) = 5⁵. Três mais dois.','#14295F'],['Dividir: subtraia','5⁶ ÷ 5² = 5⁴. Dois de cima cortam dois de baixo.','#5E1A20'],['Potência de potência: multiplique','(5²)³ = 5² · 5² · 5² = 5⁶.','#5A4312'],['Produto: distribua','(2 · 5)³ = 2³ · 5³ = 8 · 125 = 1 000.','#33302C']]],
 *P('Só vale para a **mesma base**, multiplicando ou dividindo. Na soma, **não há regra**: 2³ + 2² = 8 + 4 = 12, e não 2⁵. E (3 + 4)² = 49, e não 9 + 16 = 25.'),
 H('Expoente zero, expoente negativo'),
 *P('Desça a escada: 2³ = 8, 2² = 4, 2¹ = 2. A cada degrau, **divide-se por 2**. O próximo é 2⁰ = **1**. E segue: 2⁻¹ = 1/2, 2⁻² = 1/4, 2⁻³ = 1/8.'),
 *P('Expoente negativo, então, não dá número negativo. Dá o **inverso**: 5⁻² = 1/25. E (2/3)⁻¹ = 3/2: a fração vira de cabeça para baixo.'),
 K('Negativo no expoente quer dizer: passe para baixo da fração.'),
 Pa('Simplifique (2⁵ × 2³) ÷ 2⁶. E escreva 8 × 4 como potência de 2.','2⁸ ÷ 2⁶ = 2² = **4**. E 8 × 4 = 2³ × 2² = **2⁵**. Esse é o grande truque das provas: escrever tudo na **mesma base**. 4, 8, 16, 32 são todos o 2 disfarçado.')]},
{"n":"Muito grande, muito pequeno","b":[
 capa('#14295F','Um planeta grande de um lado e um vírus do outro',C(180,150,96,'#2E7D54')+D('M110 120 Q160 90 190 130 T270 140 Q250 200 190 190 T110 120 Z','#8FC0DE')+C(500,150,34,'#A3524E')+''.join(D('M500 150 L500 96','none',f'stroke="#A3524E" stroke-width="7" transform="rotate({a} 500 150)"') for a in range(0,360,45))+X(180,284,'10⁷ m',O,30)+X(500,284,'10⁻⁷ m',O,30),'Notação científica','Do planeta ao vírus, sem contar zeros nos dedos.'),
 *P('A forma é **um número de 1 até menos de 10, vezes uma potência de 10**. 45 000 = 4,5 × 10⁴: a vírgula andou 4 casas. 0,0032 = 3,2 × 10⁻³: andou 3 para o outro lado. Número pequeno, expoente negativo.'),
 *P('No ENEM de 2019, o vírus da gripe tinha 0,00011 mm de diâmetro. Leve a vírgula até depois do primeiro 1: quatro casas. **1,1 × 10⁻⁴ mm**. Era só isso.'),
 H('Calcular com elas'),
 *P('Números com números, potências com potências: (3 × 10⁴) × (2 × 10⁵) = **6 × 10⁹**. Para somar, iguale os expoentes antes: 3 × 10⁴ + 2 × 10³ = 3 × 10⁴ + 0,2 × 10⁴ = 3,2 × 10⁴.'),
 *P('Agora uma de verdade, do ENEM de 2009. O aquífero Guarani guarda 30 mil km³ de água, e um reservatório, 20 milhões de litros. Quantas vezes maior é o aquífero?'),
 ['fluxo',['1 km = 10³ m, então 1 km³ = (10³)³ = 10⁹ m³','1 m³ = 10³ litros, então 1 km³ = 10¹² litros','Aquífero: 3 × 10⁴ × 10¹² = 3 × 10¹⁶ litros','Reservatório: 20 milhões = 2 × 10⁷ litros','3 × 10¹⁶ ÷ 2 × 10⁷ = 1,5 × 10⁹ vezes']],
 K('A vírgula anda, o expoente conta os passos.'),
 Pa('12 × 10⁵ está em notação científica? Conserte.','Não: 12 passa de 10. 12 = 1,2 × 10, então **1,2 × 10⁶**. Diminuiu na frente, aumentou no expoente. O valor não pode mudar.')]},
{"n":"Raiz é a pergunta de volta","b":[
 capa('#5A4312','Um quadrado de área 25 com a pergunta sobre o lado',R(230,40,200,200,'#8A6A2A')+X(330,156,'25',O,70)+D('M230 262 L430 262','none',f'stroke="{B}" stroke-width="6"')+X(330,292,'lado = ?',B,28)+R(500,130,80,80,'#8A6A2A')+X(540,182,'9',O,40)+X(540,242,'lado 3',B,24),'Que lado tem o quadrado?','A área é 25. Você acabou de tirar uma raiz.'),
 *P('**√25**: que número **ao quadrado** dá 25? Cinco. **∛8**: que número **ao cubo** dá 8? Dois, a aresta do cubo de volume 8. A raiz desfaz a potência.'),
 *P('Por convenção, √25 é **só o 5**, o positivo. Já a equação x² = 25 tem duas respostas, 5 e −5. E √(−25) não existe nos reais: nenhum número ao quadrado dá negativo.'),
 H('Simplificar'),
 *P('Procure um quadrado perfeito escondido: √72 = √(36 × 2) = 6√2. √50 = 5√2. Aí dá para somar: 6√2 + 5√2 = **11√2**, como 6 laranjas e 5 laranjas. Mas √9 + √16 = 7, enquanto √25 = 5: **não se junta soma dentro da raiz**.'),
 H('A raiz também é potência'),
 *P('Que expoente, somado a si mesmo, dá 1? Meio. Então 9 elevado a 1/2, vezes ele mesmo, é 9: logo, **9 elevado a 1/2 é √9**. O de baixo da fração é o índice da raiz; o de cima, a potência. 8 elevado a 2/3 é ∛8 ao quadrado: 2² = **4**.'),
 H('Tirar a raiz de baixo'),
 *P('6/√3 incomoda na hora da conta. Multiplique em cima e embaixo por √3: 6√3/3 = **2√3**. É a fração equivalente da aula passada. Chama-se racionalizar.'),
 K('√(a × b) = √a × √b. Com mais, não vale.'),
 Pa('Um terreno quadrado tem 180 m². Quanto mede o lado? Use √5 = 2,24.','√180 = √(36 × 5) = 6√5 = 6 × 2,24 = **13,44 m**. Confira: 13² = 169 e 14² = 196. Está no lugar certo.')]},
{"n":"Sua vez","b":[
 H('Treino, do fácil ao difícil'),
 ['lista',['2⁶, 10⁰, (−5)² e −5².','3⁷ ÷ 3⁵ e (2²)³.','4⁻¹ + 2⁻².','Notação científica: 7 300 000 e 0,00056.','√98 e √12 + √27.','Racionalize 10/√5.','Numa mensagem, a 1ª etapa tem 3 figuras, e cada etapa dobra o total da anterior. Quantas há na 20ª?']],
 ['pausa','Faça as sete. A última é do ENEM de 2024.','1) 64; 1; 25; −25. 2) 9; 64. 3) 1/4 + 1/4 = 1/2. 4) 7,3 × 10⁶; 5,6 × 10⁻⁴. 5) 7√2; 2√3 + 3√3 = 5√3. 6) 10√5/5 = 2√5. 7) Na 2ª, 3 × 2¹; na 3ª, 3 × 2². Na 20ª, **3 × 2¹⁹**. O expoente é um a menos que a etapa.'],
 H('Agora no ENEM'),
 *P('Num torneio de tênis, quem perde sai. Em cada fase, os jogadores se enfrentam dois a dois, e metade vai embora, até a final. Participam **128 tenistas**, que é 2⁷. A pergunta é que conta dá o número de partidas até haver um campeão.'),
 *quest('enem2018-162',['Letra E. Com 128 jogadores, a 1ª fase tem **64** partidas, porque cada uma usa dois. Depois 32, 16, 8, 4, 2 e a final, **1**. São potências de 2 descendo a escada até 2⁰.','A letra D somou **jogadores**, e não partidas. A B esqueceu a final. Quer um caminho lindo? Cada partida elimina **uma** pessoa. Para sobrar 1 de 128, é preciso eliminar 127. E 64 + 32 + 16 + 8 + 4 + 2 + 1 = **127**.']),
 H('De onde vem, para onde vai'),
 *P('**Antes desta aula:** [[c:Frações e operações fundamentais|Frações]].','**Próxima:** [[c:Razão, proporção e regra de três|Razão, proporção e regra de três]]. Agora, faça o treino.','**Volta em:** [[c:Funções (afim, quadrática, exponencial, logarítmica)|Função exponencial]], em Química e em Física, sempre que aparecer 10 com expoente.'),
 H('Fontes'),
 *P('Esta aula é toda explicação nossa, sem palavras de outros autores. As questões são das provas oficiais do ENEM de 2009, 2018, 2019 e 2024.')]}
]}

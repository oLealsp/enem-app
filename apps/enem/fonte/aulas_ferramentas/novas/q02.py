from base import *
B='#E3B95B'
conteudo="Reações químicas e balanceamento"
aula={"t":"Nada some da panela","min":26,"partes":[
{"n":"A madeira que emagrece, o ferro que engorda","b":[
 capa('#5E1A20','Duas balanças, uma com lenha queimando e outra com palha de aço',''.join(R(x,200,180,16,O)+D(f'M{x+90} 216 l-40 50 h80 Z',O) for x in (100,400))+R(140,168,100,30,'#8A6A2A','rx="10"')+D('M190 166 q-30 -40 0 -84 q32 44 0 84 Z','#E8804A')+C(490,166,34,'#8C8A85')+D('M464 158 q14 -20 28 0 q14 20 28 0 M464 176 q14 -20 28 0 q14 20 28 0','none','stroke="#33302C" stroke-width="4"')+seta(60,120,60,190,B,7)+seta(630,190,630,120,B,7),'Queime os dois','A lenha fica mais leve. A palha de aço, mais pesada.'),
 *P('Você queima um quilo de lenha e sobra um punhado de cinzas. Parece que a matéria sumiu. Agora queime palha de aço: ela fica **mais pesada**. Como as duas coisas podem ser verdade?',
 'No fim do século XVIII, o francês Antoine **Lavoisier** fez o que faltava: queimou em recipiente **fechado** e pesou tudo, inclusive o ar. O total não mudou. A lenha perdeu gás carbônico e vapor, que foram embora. O ferro **ganhou** oxigênio do ar, que se prendeu nele.'),
 K('Numa reação em sistema fechado, a massa de antes é igual à massa de depois.'),
 *P('A explicação cabe numa frase: os **átomos** são os mesmos, só mudam de parceiro. Reação química é troca de vizinhos. É por isso que ninguém transforma chumbo em ouro na panela.'),
 Pa('12 g de carvão puro queimam com 32 g de oxigênio, sem sobra. Quanto gás carbônico se forma?','12 + 32 = **44 g**. A massa não some: voa.')]},
{"n":"Fazer a conta fechar","b":[
 capa('#0B1838','Bolinhas representando a queima do metano',C(90,140,26,'#8C8A85')+''.join(C(90+dx,140+dy,13,O) for dx,dy in ((-32,-20),(32,-20),(-32,20),(32,20)))+X(160,150,'+',O,36)+''.join(C(210+i*70,y,20,'#C9736E')+C(240+i*70,y,20,'#C9736E') for i,y in ((0,100),(0,190)))+seta(290,145,370,145,B,7)+C(430,145,24,'#8C8A85')+C(394,145,19,'#C9736E')+C(466,145,19,'#C9736E')+X(510,155,'+',O,36)+''.join(C(580,y,20,'#C9736E')+C(558,y+20,12,O)+C(602,y+20,12,O) for y in (95,185)),'CH₄ + 2 O₂ → CO₂ + 2 H₂O','Conte as bolinhas dos dois lados.'),
 *P('**Balancear** é pôr números na frente das fórmulas até haver a mesma quantidade de cada átomo dos dois lados. Duas regras: só se mexe no número **da frente**, nunca no pequeno de baixo (H₂O com outro número já é outra coisa); e se deixa o que aparece **sozinho** por último.'),
 ['fluxo',['Queimar álcool: C₂H₆O + O₂ → CO₂ + H₂O','Carbono: 2 à esquerda. Ponha 2 no CO₂','Hidrogênio: 6 à esquerda. Ponha 3 na água (3 × 2 = 6)','Oxigênio à direita: 4 + 3 = 7. No álcool já há 1: faltam 6, isto é, 3 O₂','C₂H₆O + 3 O₂ → 2 CO₂ + 3 H₂O']],
 *P('A ordem que quase sempre funciona: **metais, ametais, carbono, hidrogênio, oxigênio**. E no fim confira átomo por átomo.'),
 H('Quando dá fração'),
 *P('Fe + O₂ → Fe₂O₃. Com 2 Fe, faltam 3 oxigênios, que são 1,5 O₂. Multiplique tudo por 2: **4 Fe + 3 O₂ → 2 Fe₂O₃**. É a ferrugem, simplificada.'),
 K('Número da frente: quantas moléculas. Número de baixo: não se toca.'),
 Pa('Balanceie N₂ + H₂ → NH₃, a reação que faz o adubo do mundo.','**N₂ + 3 H₂ → 2 NH₃**. Nitrogênio: 2 e 2. Hidrogênio: 6 e 6.')]},
{"n":"Quatro tipos de dança","b":[
 capa('#1F4A3A','Quatro esquemas de troca entre blocos coloridos',''.join(X(x,y,t,O,30) for x,y,t in ((175,90,'A + B → AB'),(505,90,'AB → A + B'),(175,215,'A + BC → AC + B'),(505,215,'AB + CD → AD + CB')))+X(175,48,'síntese',B,22)+X(505,48,'decomposição',B,22)+X(175,173,'simples troca',B,22)+X(505,173,'dupla troca',B,22),'Como num baile','Juntar, separar, roubar o par, trocar os pares.'),
 ['cartoes',[['Síntese','Vários viram um. 2 H₂ + O₂ → 2 H₂O.','#14295F'],['Decomposição','Um vira vários. CaCO₃ → CaO + CO₂, o calcário virando cal no forno.','#5E1A20'],['Simples troca','Um elemento toma o lugar de outro. Zn + 2 HCl → ZnCl₂ + H₂.','#5A4312'],['Dupla troca','Os dois trocam de par. HCl + NaOH → NaCl + H₂O, o ácido e a base se anulando.','#33302C']]],
 H('A dupla troca que faz pedra'),
 *P('Misture dois líquidos transparentes e veja aparecer um pó no fundo. É a **precipitação**: um dos produtos quase não se dissolve em água. Nitrato de prata com água salgada dá cloreto de prata, um sólido branco. É um **teste**: apareceu o pó, havia cloreto ali.'),
 *P('Na simples troca, quem manda é a **reatividade**. O zinco expulsa o cobre de uma solução. O cobre não expulsa o zinco. A fila de quem entrega elétrons mais fácil é a mesma da aula de eletroquímica.'),
 K('Formou sólido, gás ou água? A dupla troca aconteceu.'),
 Pa('Bicarbonato com vinagre borbulha. Que gás é, e que tipo de reação começa a história?','É **CO₂**. Há uma dupla troca, que forma acetato de sódio e ácido carbônico, e este logo se **decompõe** em água e gás.')]},
{"n":"Mais depressa, mais devagar","b":[
 capa('#5A4312','Um comprimido inteiro e um em pó num copo de água',''.join(D(f'M{x} 70 L{x+16} 250 H{x+134} L{x+150} 70','none',f'stroke="{O}" stroke-width="6"')+D(f'M{x+5} 120 L{x+16} 247 H{x+134} L{x+145} 120 Z','#8FC0DE') for x in (120,410))+R(165,216,60,22,O,'rx="6"')+''.join(C(430+i*17,230-(i%3)*18,5,O) for i in range(7))+''.join(C(185+i*18,190-i*16,5,O) for i in range(3))+''.join(C(440+(i*37)%96,200-(i*23)%74,6,O) for i in range(12)),'O pó ganha','A mesma massa, o mesmo copo. Muda o contato.'),
 *P('Uma reação acontece quando as partículas **batem** umas nas outras com força suficiente. Tudo que aumenta as batidas acelera:'),
 ['lista',['**Temperatura**: partículas mais rápidas. É por isso que a geladeira conserva: não mata, atrasa.','**Superfície de contato**: o pó reage mais que a pedra. Mastigar é isso.','**Concentração**: mais gente no salão, mais esbarrão.','**Catalisador**: abre um caminho que pede menos energia, a **energia de ativação**. Participa e sai inteiro. As enzimas do seu corpo são catalisadores.']],
 *P('O catalisador do carro transforma gases tóxicos do motor em outros menos nocivos. Ele não se gasta na reação. E não aumenta a quantidade de produto: só faz chegar antes.'),
 H('Oxidar é perder elétrons'),
 *P('Muitas reações passam elétrons de um para o outro. Queimar, enferrujar e respirar são **oxidações**. O ozônio e o cloro matam micróbios porque são bons **oxidantes**: arrancam elétrons das células deles.'),
 K('Catalisador abaixa a barreira. Não muda a chegada.'),
 Pa('Por que a serragem pega fogo mais fácil que um tronco?','Pela **superfície de contato** com o oxigênio, muito maior. Por isso silos de grãos, cheios de pó, podem explodir.')]},
{"n":"Sua vez","b":[
 H('Treino, do fácil ao difícil'),
 ['lista',['Balanceie: H₂ + O₂ → H₂O.','Balanceie: Al + O₂ → Al₂O₃.','Balanceie a queima do gás de cozinha: C₃H₈ + O₂ → CO₂ + H₂O.','Classifique: Mg + 2 HCl → MgCl₂ + H₂.','10 g de calcário aquecidos deixam 5,6 g de cal. Quanto gás saiu?','Um remédio efervescente dissolve mais rápido em água morna. Por quê?','Uma reação leva 20 minutos e, com catalisador, 2. A quantidade de produto aumenta dez vezes?']],
 Pa('Faça as sete.','1) 2, 1, 2. 2) 4, 3, 2. 3) 1, 5, 3, 4. 4) Simples troca. 5) 4,4 g. 6) Partículas mais rápidas, mais colisões com energia suficiente. 7) Não. É a mesma quantidade, em menos tempo.'),
 H('Agora no ENEM'),
 *P('Em 2003, pessoas morreram no Brasil depois de beber um contraste para radiografia. O produto deveria ser **sulfato de bário**, que não se dissolve nem em ácido e passa direto pelo corpo. Estava contaminado com **carbonato de bário**, que se dissolve em ácido, como o do estômago, e solta íons de bário, tóxicos.'),
 *P('Um teste simples teria evitado: pôr **HCl** na amostra, **filtrar** o que não dissolveu e juntar **H₂SO₄** ao líquido. Se houver bário solúvel ali, o que ele fará com o sulfato? Olhe de novo o nome do produto seguro.'),
 *quest('enem2016-51',['Letra C. O bário solúvel encontra o sulfato e forma **sulfato de bário**, que não se dissolve: aparece um **pó branco**. É dupla troca: BaCl₂ + H₂SO₄ → BaSO₄ + 2 HCl.','A resposta estava no próprio enunciado: "um sólido pouquíssimo solúvel". A letra D confunde com metal em ácido; ali o bário já é íon, não metal.']),
 H('De onde vem, para onde vai'),
 *P('**Antes desta aula:** [[c:Tabela periódica e ligações químicas|Tabela periódica e ligações químicas]].','**Próxima:** [[c:Química físico-química (soluções, pH, concentração, estequiometria)|Soluções, pH e estequiometria]]: os números da frente viram gramas. Agora, faça o treino.','**Volta em:** [[c:Eletroquímica|Eletroquímica]], com os elétrons em fuga.'),
 H('Fontes'),
 *P('Esta aula é toda explicação nossa. A expressão entre aspas no comentário é do enunciado. O caso do contraste é contado pela prova, a partir de um artigo da revista Química Nova. A questão é da prova oficial do ENEM de 2016.')]}
]}

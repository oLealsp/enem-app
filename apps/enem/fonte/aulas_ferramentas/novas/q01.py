from base import *
B='#E3B95B'
conteudo="Tabela periódica e ligações químicas"
def cel(x,y,s,c,w=56,h=44): return R(x,y,w-4,h-4,c,'rx="5"')+(X(x+w//2-2,y+h//2+6,s,'#0B1838',21) if s else '')
aula={"t":"O mapa e as mãos dadas","min":29,"partes":[
{"n":"O homem que deixou buracos","b":[
 capa('#33302C','Cartas arrumadas em fileiras, com uma faltando',''.join(cel(130+i*72,50+j*76,s,O if s!='?' else B,68,72) for j,l in enumerate((('B','C','N','O','F','' ),('Al','Si','P','S','Cl',''),('?','?','As','Se','Br',''))) for i,s in enumerate(l) if s),'Rússia, 1869','Mendeleiev arrumou os elementos como cartas. E deixou dois lugares vazios.'),
 *P('Conheciam-se pouco mais de 60 elementos, e ninguém via ordem neles. O russo Dmitri **Mendeleiev** os pôs em fila pela massa e reparou que, de tempos em tempos, as propriedades **se repetiam**. Fez então novas fileiras, com os parecidos embaixo uns dos outros.',
 'Aqui vem a coragem. Quando faltava alguém para a fila dar certo, ele não forçou: deixou o lugar **vazio** e descreveu o elemento que um dia apareceria. O gálio surgiu em 1875 e o germânio em 1886, muito parecidos com o que ele previra. Uma tabela que adivinha o que falta não é uma lista. É um mapa.'),
 K('Periódica quer dizer: que se repete de tempos em tempos.'),
 *P('Hoje a ordem é pelo **número atômico**, a quantidade de prótons. O motivo da repetição, que ele não conhecia, são os elétrons da última camada.'),
 Pa('Por que deixar um buraco valeu mais do que preencher tudo?','Porque a previsão podia ser **testada**. Se o elemento descoberto não batesse, a tabela estaria errada. Bateu.')]},
{"n":"Ler o mapa","b":[
 capa('#14295F','A forma da tabela periódica com famílias coloridas',cel(60,40,'H',O,32,34)+''.join(cel(60,74+j*34,'','#C9736E',32,34)+cel(92,74+j*34,'','#E8804A',32,34) for j in range(5))+''.join(cel(124+i*32,142+j*34,'','#C9C3B4',32,34) for i in range(10) for j in range(3))+''.join(cel(444+i*32,74+j*34,'',['#8FA9E0','#8FA9E0','#8FA9E0','#8FA9E0',B,'#7CC49A'][i],32,34) for i in range(6) for j in range(5))+cel(604,40,'','#7CC49A',32,34)+X(200,270,'metais',O,24)+X(520,270,'ametais e gases nobres',O,22),'Coluna é família. Linha é camada','Quem está na mesma coluna se comporta parecido.'),
 ['lista',['**Colunas (grupos ou famílias)**: mesmo número de elétrons na última camada, nos grupos principais. Por isso reagem de modo parecido.','**Linhas (períodos)**: mesmo número de camadas. Potássio está na 4ª linha: 4 camadas.']],
 ['cartoes',[['Grupo 1: alcalinos','Li, Na, K. **1** elétron para dar. Explodem na água.','#5E1A20'],['Grupo 2: alcalinoterrosos','Mg, Ca. **2** elétrons para dar. Osso, giz, casca de ovo.','#5A4312'],['Grupo 17: halogênios','F, Cl, I. **7** elétrons: falta 1. Agressivos. Matam micróbios.','#14295F'],['Grupo 18: gases nobres','He, Ne, Ar. Camada **cheia**. Quase não reagem.','#1F4A3A']]],
 H('Duas tendências que caem'),
 *P('**Tamanho do átomo**: cresce para **baixo** (mais camadas) e para a **esquerda** (menos prótons puxando a mesma camada). **Eletronegatividade**, a força para puxar elétrons, faz o contrário: cresce para **cima** e para a **direita**. O campeão é o **flúor**.'),
 ['legenda'],
 cita('enem2018-105','O elemento químico de número atômico','chegaram a ser confundidos','Sam Kean, escritor de ciência','A colher que desaparece. Rio de Janeiro: Zahar, 2011 (adaptado pela prova).'),
 *P('São o nióbio (41) e o tântalo (73). Olhe onde estão: um em cima do outro. Guarde essa cena para o fim da aula.'),
 Pa('O que é maior, o átomo de sódio ou o de potássio? E o de sódio ou o de cloro?','**Potássio**: mesma família, uma camada a mais. **Sódio**: mesma linha do cloro, mais à esquerda.')]},
{"n":"Três jeitos de se unir","b":[
 capa('#1F4A3A','Um elétron passando do sódio para o cloro',C(190,150,62,'#C9736E')+X(190,162,'Na',O,38)+C(470,150,84,'#8FA9E0')+X(470,162,'Cl','#0B1838',40)+C(300,100,12,B)+seta(318,100,382,100,B,6)+X(300,76,'elétron',B,22),'Um dá, o outro recebe','E os dois ficam com a última camada cheia.'),
 *P('Os gases nobres vivem em paz com **8 elétrons** na última camada (o hélio, com 2). Os outros se unem para chegar lá. É a **regra do octeto**. Há três caminhos.'),
 ['cartoes',[['Iônica: doar e receber','**Metal + ametal**. O sódio perde 1 e vira Na⁺; o cloro ganha 1 e vira Cl⁻. Cargas opostas se grudam. Sal de cozinha. Sólido duro, que quebra; conduz só **dissolvido ou fundido**.','#5E1A20'],['Covalente: compartilhar','**Ametal + ametal**. Cada um empresta um elétron, e o par é dos dois. H₂O, CO₂, açúcar. Costuma derreter fácil e não conduzir.','#14295F'],['Metálica: mar de elétrons','**Metal + metal**. Os elétrons de fora ficam soltos entre todos. Por isso o metal **conduz**, brilha e amassa sem quebrar.','#5A4312']]],
 H('Montar a fórmula sem decorar'),
 *P('O alumínio perde 3 (Al³⁺). O oxigênio ganha 2 (O²⁻). Quantos de cada para dar **zero**? Dois alumínios dão +6, três oxigênios dão −6: **Al₂O₃**. É só cruzar os números: o 3 vai para o oxigênio, o 2 para o alumínio.'),
 K('Metal com ametal: doa. Ametal com ametal: divide. Metal com metal: solta.'),
 Pa('Qual é a fórmula do cloreto de cálcio? Cálcio é do grupo 2 e cloro, do 17.','Ca²⁺ e Cl⁻: são precisos dois cloros. **CaCl₂**.')]},
{"n":"Por que a água é estranha","b":[
 capa('#0B1838','Moléculas de água ligadas por linhas pontilhadas',''.join(C(x,y,34,'#C9736E')+C(x-34,y+30,18,O)+C(x+34,y+30,18,O)+X(x,y+9,'O',O,26) for x,y in ((180,90),(340,170),(500,90)))+D('M226 128 L304 160 M454 128 L376 160','none',f'stroke="{B}" stroke-width="5" stroke-dasharray="8 8"')+X(340,262,'ligação de hidrogênio',B,24),'Moléculas que se seguram','A água deveria ser gás na sua cozinha. Não é, por causa disso.'),
 *P('No par compartilhado, o oxigênio puxa mais. Os elétrons ficam mais perto dele, que fica meio negativo, e os hidrogênios, meio positivos. A molécula tem **polos**. É **polar**. No CO₂, os dois oxigênios puxam para lados opostos, em linha, e empatam: a molécula é **apolar**.',
 'As moléculas polares se atraem. Quando o hidrogênio está ligado a **F, O ou N**, a atração é bem forte e ganha nome: **ligação de hidrogênio**. Para ferver a água, é preciso vencer essa atração. Por isso ela só ferve a 100 °C, enquanto moléculas de tamanho parecido, sem isso, já são gás.'),
 H('Semelhante dissolve semelhante'),
 *P('Polar se mistura com polar; apolar, com apolar. Sal e açúcar somem na água. Óleo, não. O **sabão** tem uma ponta polar e uma cauda apolar: segura a gordura de um lado e a água do outro. E o agrotóxico **apolar** não sai na urina: se acumula na gordura do peixe, assunto da aula de Química ambiental.'),
 *P('Quando um sal se dissolve, a água cerca cada íon com o polo certo virado para ele. É a interação **íon-dipolo**.'),
 K('Entre átomos: ligação. Entre moléculas: interação. Ferver quebra a segunda, não a primeira.'),
 Pa('Quando a água ferve, ela vira hidrogênio e oxigênio?','Não. As **moléculas** se separam umas das outras, inteiras. O vapor continua H₂O.')]},
{"n":"Sua vez","b":[
 H('Treino, do fácil ao difícil'),
 ['lista',['Um átomo tem elétrons distribuídos em 2, 8 e 7. Em que período e família está?','Que tipo de ligação há em: KBr, NH₃, cobre, CO₂?','Qual é a fórmula entre magnésio (grupo 2) e nitrogênio (que ganha 3)?','Por que o sal sólido não conduz eletricidade e a água com sal conduz?','Coloque em ordem de tamanho: Li, K, F.','O que ferve em temperatura mais alta: H₂O ou H₂S? Por quê?','Uma mancha de graxa sai com água, com gasolina ou com as duas?']],
 Pa('Faça as sete.','1) 3º período, grupo 17: é o cloro. 2) Iônica, covalente, metálica, covalente. 3) Mg₃N₂. 4) No sólido, os íons estão presos; na água, se movem. 5) F < Li < K. 6) H₂O: ligações de hidrogênio. 7) Com gasolina: as duas são apolares. (E com sabão, que é a escolha segura.)'),
 H('Agora no ENEM'),
 *P('Volte ao texto de Sam Kean: nióbio, 41, e tântalo, 73, eram tão parecidos que chegaram a ser confundidos. Os dois são valiosos na metalurgia e nos supercondutores, justamente por essa semelhança.'),
 *quest('enem2018-105',['Letra C. Propriedades químicas parecidas são sinal de **mesma coluna**. Conta rápida: 73 − 41 = 32, exatamente a distância entre a 5ª e a 6ª linha nessa região da tabela.','A letra D diz algo sobre as camadas, e os níveis estão errados (são 5 e 6). Mesmo certos, seriam a **diferença** entre eles, não a razão da semelhança. A E cita famílias que nenhum dos dois frequenta.']),
 H('De onde vem, para onde vai'),
 *P('**Antes desta aula:** [[c:Atomística|Atomística]].','**Próxima:** [[c:Reações químicas e balanceamento|Reações químicas e balanceamento]]. Agora, faça o treino.','**Volta em:** [[c:Água e sais minerais|Água e sais minerais]] e em [[c:Química orgânica (funções, reações, hidrocarbonetos)|Química orgânica]].'),
 H('Fontes'),
 *P('**Palavras reais:** o trecho de Sam Kean foi copiado da prova do ENEM de 2018, com a referência que ela traz; a própria prova avisa que o adaptou. O resto é explicação nossa. As datas de Mendeleiev, do gálio e do germânio são as usuais nos livros de Química. A questão é da mesma prova.')]}
]}

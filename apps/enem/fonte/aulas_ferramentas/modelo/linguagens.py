from base import *
O,B='#E9DFC4','#E3B95B'
aula={"t":"O gráfico também argumenta","min":28,"partes":[
{"n":"Seis mil por cento","b":[
 capa('#5E1A20','Uma barra minúscula ao lado de uma barra enorme',L(80,262,600,262,O,5)+R(170,254,90,8,B)+R(400,24,90,238,B)+X(215,238,'antes',O,24)+X(445,290,'depois',O,24)+X(570,110,'+6 000%',O,34),'Um experimento numa rede social','A autora era a mesma. Mudou a cor da pele de quem aparecia nas fotos.'),
 *P('Uma criadora de conteúdo negra percebeu que suas postagens alcançavam cada vez menos gente. Fez então um teste: publicou no próprio perfil fotos de modelos brancas e acompanhou os números. O resultado:'),
 ['legenda'],
 cita('enem2024-17','Surpreendentemente, a ferramenta','em seu alcance.','uma reportagem do Le Monde Diplomatique Brasil','Disponível em diplomatique.org.br. Acesso em 21 jan. 2024 (adaptado).'),
 *P('Sem o número, seria uma impressão: "parece que me mostram menos". Com o número, virou uma **prova** a ser discutida. É para isso que um dado entra num texto: ele não enfeita, ele sustenta.',
 'Mas um leitor bom faz as perguntas também para o número de que gostou. Seis mil por cento de quanto? Durante quanto tempo? Foi um perfil ou mil? O teste mostra um caso forte; para dizer que é regra, faltam mais casos.'),
 K('Dado é argumento. E argumento se examina.'),
 Pa('Um aumento de 100% é o dobro. E de 6 000%?','É o que havia **mais** 60 vezes isso: 61 vezes o valor inicial. Se eram 100 pessoas, viraram 6 100. Aumento de 100% não é "ficar igual a 100%". Esse erro aparece em jornal e na prova de Matemática.')]},
{"n":"As quatro famílias","b":[
 capa('#14295F','Quatro gráficos pequenos: barras, linha, pizza e tabela',''.join(R(50+i*34,220-h,24,h,B) for i,h in enumerate((60,110,80)))+D('M200 200 L240 150 L280 170 L320 90','none',f'stroke="{O}" stroke-width="8"')+C(430,160,58,'#5F6FA2')+D('M430 160 V102 A58 58 0 0 1 488 160 Z',B)+''.join(R(530,100+i*32,110,26,'#5F6FA2' if i else B) for i in range(4))+L(584,100,584,222,'#14295F',4)+X(98,262,'barras',O,22)+X(260,262,'linha',O,22)+X(430,262,'setores',O,22)+X(585,262,'tabela',O,22),'Cada pergunta pede um desenho','Escolher errado confunde. Às vezes é o que se quer.'),
 ['cartoes',[['Barras','**Comparar** coisas diferentes: cidades, produtos, times.','#5A4312'],['Linha','**Mudança no tempo**. Olhe a inclinação.','#1F4A3A'],['Setores (pizza)','**Partes de um todo**. A soma tem que dar 100%.','#5E1A20'],['Tabela','**Valor exato**. Boa para achar um número, ruim para ver tendência.','#33302C']]],
 *P('E o **infográfico** mistura tudo: números, ícones, setas, texto curto. Foi feito para o olho passear. A intenção costuma ser explicar algo complicado depressa, como o caminho de um vírus. Por ser bonito, engana fácil.'),
 H('A ordem certa de leitura'),
 ['fluxo',['Título: do que se trata, onde e quando','Eixos e unidade: mil? milhões? por cento?','Legenda: o que é cada cor','Fonte: quem mediu? tem interesse no resultado?','Só agora os dados: maior, menor, mudança brusca','Por fim, a pergunta da questão']],
 *P('Quem pula direto para a barra mais alta erra as questões fáceis. Metade das respostas está no **título e nos eixos**.'),
 K('Primeiro a moldura, depois o quadro.'),
 Pa('Quero mostrar como a conta de luz variou nos doze meses do ano. Pizza, linha ou barras?','Linha, porque é mudança no tempo. Barras também servem. Pizza não: os meses não são "fatias" que interessem comparar com o total do ano, e ninguém veria a subida do verão.')]},
{"n":"Como mentir sem mentir","b":[
 capa('#33302C','O mesmo dado em dois gráficos, um exagerado',R(40,40,280,220,'#1B1917')+R(360,40,280,220,'#1B1917')+R(100,60,60,190,B)+R(200,56,60,194,B)+R(420,192,60,58,B)+R(520,76,60,174,B)+X(130,34,'98',O,24)+X(230,34,'100',O,24)+X(450,182,'98',O,24)+X(550,66,'100',O,24)+X(180,290,'eixo do 0',O,22)+X(500,290,'eixo do 97',O,22),'98 e 100','Os dois gráficos mostram os mesmos números. Um deles parece um escândalo.'),
 *P('À esquerda, o eixo começa no zero, e quase não há diferença. À direita, começa em 97, e uma barra parece o triplo da outra. Nenhum número é falso. O **desenho** mentiu.'),
 ['lista',['**Eixo cortado**: a barra não começa no zero.','**Período escolhido**: "O crime caiu desde março!" E desde janeiro?','**Total escondido**: "80% aprovam". De quantas pessoas ouvidas?','**Porcentagem sem base**: "Dobrou!" De 1 para 2.','**Figura inchada**: para dobrar o valor, dobram a altura **e** a largura do boneco. A área fica quatro vezes maior.','**Coincidência vendida como causa**: duas linhas sobem juntas.']],
 *P('Esse último merece um exemplo. No verão, aumentam a venda de sorvete e os afogamentos. Sorvete afoga? Não: o **calor** aumenta os dois. **Correlação** é andar junto. **Causa** é provocar. A diferença resolve questões em Natureza, Humanas e na redação.'),
 K('Antes de se espantar com a barra, olhe onde ela começa.'),
 Pa('"Quem toma café da manhã tira notas melhores." O café aumenta a nota?','Pode ajudar. Mas talvez quem toma café tenha mais renda, mais tempo e uma família que acompanha, e **isso** melhore a nota. Os dados andam juntos; a causa precisa de outra investigação. Dizer "está associado a" é mais honesto que "causa".')]},
{"n":"Do número ao texto","b":[
 capa('#1F4A3A','Uma candidata num palco com um microfone e números no fundo',D('M340 0 L200 250 H480 Z','#2E6B54','opacity=".7"')+C(340,110,22,'#A87450')+D('M318 96 Q322 80 340 80 Q358 80 362 96 Z',B)+D('M316 250 L324 150 Q328 136 340 134 Q352 136 356 150 L364 250 Z',O)+L(322,140,358,240,B,10)+L(382,180,382,250,'#0F0E0D',6)+C(382,172,9,'#0F0E0D')+''.join(X(x,y,t,'#8FB8A4',30) for x,y,t in ((110,90,'%'),(570,80,'nº'),(90,190,'dados'),(580,190,'%')))+R(0,250,680,50,'#0F2A20'),'As medidas eram outras','Em 2017, no Peru, um concurso de miss virou protesto.'),
 *P('Nesse concurso, cada candidata costuma dizer altura, busto, cintura e quadril. Em 2017, foi diferente:'),
 cita('enem2018-14','No lugar das medidas','mulheres no Peru.','uma reportagem da CartaCapital','29 nov. 2017.'),
 *P('Os dados eram públicos e conhecidos. O que mudou foi o **lugar** em que foram ditos. No momento em que todos esperavam números sobre o corpo, vieram números sobre a violência contra o corpo. O dado ganhou força pelo **contexto**.'),
 H('Usar dados na redação'),
 ['fluxo',['Apresente: segundo quem?','Dê o número, com a unidade','Explique o que ele mostra. O dado não fala sozinho','Ligue ao seu argumento: portanto…']],
 *P('E a regra de ouro: **não invente**. Se você não lembra o número, escreva sem ele: "grande parte da população ainda não tem coleta de esgoto". É melhor uma verdade sem número que um número falso, e o corretor conhece os dados famosos.'),
 K('Número sem explicação é enfeite. Com explicação, é argumento.'),
 Pa('Melhore: "72% dos jovens usam redes sociais, portanto devemos agir".','Falta a ponte. Por que isso é problema? "72% dos jovens usam redes sociais todos os dias. Isso significa que uma informação falsa pode alcançar a maioria deles em poucas horas. Portanto, a escola precisa ensinar a verificar fontes." (O número é inventado para o exemplo.)')]},
{"n":"Sua vez","b":[
 H('Pare e escreva no caderno'),
 ['lista',['Que gráfico você usaria para: gastos da casa por categoria; temperatura da semana; altura de cinco montanhas?','Um valor vai de 40 para 50. Qual foi o aumento em porcentagem?','Cite três truques que enganam num gráfico.','"Cidades com mais igrejas têm mais crimes." Que explicação honesta você daria?','O que se lê antes dos dados?','Escreva duas frases usando um dado que você saiba com certeza, com a ponte para uma conclusão.']],
 ['pausa','Compare com o caminho da aula.','1) Setores ou barras; linha; barras. 2) Aumentou 10 em 40: 25%. 3) Eixo cortado, período escolhido, base escondida, figura inchada. 4) Cidades maiores têm mais de tudo: mais gente, mais igrejas, mais crimes. 5) Título, eixos com unidade, legenda e fonte. A sexta é sua.'],
 H('Agora no ENEM'),
 *P('É o experimento da parte 1. O texto começa dizendo que influenciadores negros têm "muito menos repercussão" que os brancos, mesmo com conteúdos parecidos, e fecha com o aumento de 6 000%.'),
 *quest('enem2024-17',['Letra E. O dado fica no fim para **comprovar** a tese do começo: há viés racial no alcance.','A letra B confunde o que o número mede: ele não conta postagens. A A trata o dado como propaganda do projeto. Pergunta sobre a **intenção** de um dado se responde achando a tese que ele apoia.']),
 H('De onde vem, para onde vai'),
 *P('**Antes desta aula:** [[c:Linguagem verbal e não-verbal|Linguagem verbal e não verbal]].','**Próxima:** [[c:Publicidade e propaganda|Publicidade e propaganda]].','**Volta em:** [[c:Porcentagem e juros simples|Porcentagem]] e [[c:Razão, escalas e gráficos|Razão, escalas e gráficos]].'),
 H('Fontes'),
 *P('As falas em papel claro foram copiadas das provas oficiais do ENEM de 2018 e 2024. Os outros números e gráficos foram inventados por nós para ensinar.')]}
]}

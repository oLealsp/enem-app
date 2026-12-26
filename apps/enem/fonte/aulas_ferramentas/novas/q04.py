from base import *
B='#E3B95B'
conteudo="Química ambiental (poluentes, água, solo)"
aula={"t":"Para onde vai o que se joga fora","min":27,"partes":[
{"n":"A chuva que come estátua","b":[
 capa('#33302C','Fábrica soltando fumaça, nuvem e estátua corroída',R(70,150,110,110,'#5B5751')+R(90,90,24,60,'#5B5751')+R(136,70,24,80,'#5B5751')+D('M100 84 q30 -40 90 -34 q50 -40 110 0 q60 0 60 40 q0 30 -60 30 H190 q-60 6 -90 -36 Z','#8C8A85')+''.join(L(230+i*34,130,218+i*34,170,'#8FC0DE',4) for i in range(5))+R(470,220,120,40,O)+C(530,110,26,O)+D('M496 220 q-4 -70 34 -78 q38 8 34 78 Z',O)+C(520,176,7,'#33302C')+C(546,196,9,'#33302C')+C(522,116,5,'#33302C'),'O mármore virou gesso','Uma chaminé aqui, uma estátua furada ali.'),
 *P('Toda chuva é um pouco ácida: o gás carbônico do ar se dissolve na gota e forma ácido carbônico, com pH perto de **5,6**. **Chuva ácida** é a que passa muito disso. Os culpados são dois gases da queima de combustíveis.'),
 ['fluxo',['Carvão e diesel têm enxofre: S + O₂ → SO₂','No ar, SO₂ vira SO₃','SO₃ + H₂O → H₂SO₄, ácido sulfúrico','Motores quentes fazem óxidos de nitrogênio, que dão ácido nítrico, HNO₃']],
 *P('O ácido ataca o mármore, que é carbonato de cálcio, corrói metal, tira nutriente do solo e mata peixe em lago. E o vento leva: a chaminé está num país, e a floresta morta, em outro. Nos anos 1980, **Cubatão**, em São Paulo, virou exemplo mundial do problema. A encosta da serra perdeu árvores e deslizou.'),
 K('Enxofre e nitrogênio no ar viram ácido na chuva.'),
 Pa('Como se corrige solo ou lago ácido, e com que tipo de reação?','Com **calcário** (CaCO₃) ou cal, que neutralizam o ácido. Mas o conserto de verdade é tirar o enxofre do combustível e pôr filtro na chaminé.')]},
{"n":"Dois problemas que todo mundo confunde","b":[
 capa('#0B1838','Terra com uma camada azul no alto e uma névoa embaixo',C(340,330,170,'#3E6FA3')+C(340,330,196,'none',f'stroke="#E8804A" stroke-width="18" stroke-opacity="0.7"')+C(340,330,262,'none',f'stroke="#8FA9E0" stroke-width="8" stroke-dasharray="26 6"')+X(150,60,'ozônio: filtra UV','#8FA9E0',24)+X(560,150,'estufa: segura calor','#E8804A',24),'Um é filtro. O outro é cobertor','Buraco no filtro não é o que aquece o planeta.'),
 ['cartoes',[['Efeito estufa','CO₂, metano e outros gases deixam a luz entrar e seguram parte do **calor** que sairia. É natural e necessário: sem ele, a Terra seria gelada. O problema é o **excesso**, da queima de petróleo, do desmatamento e do gado.','#5E1A20'],['Camada de ozônio','O O₃, lá no alto, filtra o **ultravioleta**. Os **CFCs**, de geladeiras e sprays antigos, soltam cloro, que destrói o ozônio. Mais UV: mais câncer de pele e catarata.','#14295F']]],
 *P('Por que tão pouco CFC faz tanto estrago? Porque o cloro é **catalisador**: destrói uma molécula de ozônio, sai inteiro e vai para a próxima, milhares de vezes. Em 1987, os países assinaram o **Protocolo de Montreal** e cortaram os CFCs. A camada vem se recuperando. É a prova de que acordo ambiental funciona.'),
 H('O ozônio que faz mal'),
 *P('Lá em cima, protege. Aqui embaixo, na rua, é poluente: irrita olhos e pulmões. Forma-se com sol e gases do escapamento, a **névoa fotoquímica**. No inverno piora, por causa da **inversão térmica**: uma camada de ar quente fica por cima do ar frio e tampa a cidade.'),
 K('Estufa: calor. Ozônio: ultravioleta. Chuva ácida: enxofre e nitrogênio. Não misture os três.'),
 Pa('"O buraco na camada de ozônio causa o aquecimento global porque deixa entrar mais sol." O que está errado?','São fenômenos diferentes. O aquecimento vem dos gases que **seguram o calor**. O buraco deixa passar mais **ultravioleta**, que faz mal à vida, mas quase não aquece.')]},
{"n":"A viagem da água até a torneira","b":[
 capa('#14295F','Tanques em sequência clareando a água',''.join(R(50+i*122,110,106,130,O,'rx="6"')+R(56+i*122,130,94,104,c) for i,c in enumerate(('#8A6A2A','#A98F4E','#8FB0B8','#8FC0DE','#BFE0F0')))+''.join(X(103+i*122,275,t,O,20) for i,t in enumerate(('coagular','decantar','filtrar','cloro','flúor')))+''.join(C(188+i*18,222-(i%2)*8,8,'#5A4312') for i in range(5)),'Do rio ao copo','Cada tanque resolve um problema.'),
 ['fluxo',['Coagulação: um sal de alumínio faz a sujeira fina se juntar em flocos','Decantação: os flocos pesados descem para o fundo','Filtração: areia e carvão seguram o que restou','Desinfecção: o cloro mata micróbios','Fluoretação: flúor contra cárie']],
 *P('Repare na divisão de trabalho. O sulfato de alumínio não retira nada: ele **junta**. Quem tira o grosso é a gravidade, na decantação. O filtro pega o resto. E água limpa aos olhos ainda pode ter bactéria: transparência não é saúde, por isso o cloro.'),
 H('Esgoto: o rio fica sem ar'),
 *P('Esgoto traz matéria orgânica. As bactérias a comem e, para isso, **gastam o oxigênio** da água. Os peixes morrem sufocados, não envenenados. A **DBO**, demanda bioquímica de oxigênio, mede essa fome: DBO alta, rio doente. No tratamento, põe-se essa comilança para acontecer num tanque com ar soprado, antes de devolver a água.'),
 *P('Adubo e detergente fazem parecido por outro caminho: o nitrogênio e o fósforo alimentam **algas** demais, a **eutrofização**. Elas cobrem a superfície, morrem, apodrecem, e o oxigênio some.'),
 K('Excesso de comida na água acaba em falta de oxigênio.'),
 Pa('Um lago fica verde depois das chuvas numa região de lavoura. O que aconteceu, em três passos?','A chuva levou **adubo** ao lago; as **algas** se multiplicaram; quando morrerem, a decomposição vai consumir o **oxigênio**.')]},
{"n":"O que não vai embora","b":[
 capa('#5A4312','Peixes cada vez maiores com mais pontos de veneno',''.join(D(f'M{x} 150 q{w//2} -{h} {w} 0 q-{w//2} {h} -{w} 0 Z',c)+D(f'M{x} 150 l-{w//5} -{h//3} v{2*h//3} Z',c) for x,w,h,c in ((90,60,34,'#8FC0DE'),(230,110,62,'#7CC49A'),(430,190,108,'#8FA9E0')))+C(118,150,5,'#C9736E')+''.join(C(258+i*18,146+(i%2)*10,5,'#C9736E') for i in range(4))+''.join(C(470+(i%6)*20,132+(i//6)*20,5,'#C9736E') for i in range(18))+X(340,262,'o veneno se concentra em quem come',O,24),'O maior carrega mais','O mercúrio sobe pela cadeia alimentar.'),
 *P('Alguns poluentes não se desfazem nem saem do corpo. **Metais pesados**, como mercúrio e chumbo, e pesticidas **apolares**, que ficam na gordura. Cada peixe pequeno tem um pouco. O grande come centenas de pequenos e guarda tudo. É a **magnificação trófica**: quanto mais alto na cadeia, mais veneno. No garimpo, o mercúrio usado para juntar o ouro vai parar no rio, no peixe e em quem come o peixe.'),
 H('Meia-vida de pesticida'),
 *P('Um pesticida com meia-vida de 5 anos no solo cai à metade a cada 5. De 500 g, depois de 35 anos, passaram **7** meias-vidas: 500 ÷ 2⁷ = 500 ÷ 128 = **3,9 g**. Ainda resta. Foi por isso que os organoclorados foram banidos.'),
 H('E o lixo?'),
 ['lista',['**Lixão**: a céu aberto. O **chorume**, líquido escuro, infiltra e contamina o lençol de água.','**Aterro sanitário**: fundo impermeável, chorume tratado, metano captado e, às vezes, queimado para gerar energia.','**Incineração**: reduz o volume, mas exige filtro nos gases.','A ordem dos três erres importa: **reduzir**, depois **reutilizar**, depois **reciclar**. Reciclar é virar matéria-prima de novo, como lata que vira lingote. Usar o pote de sorvete para feijão é reutilizar.']],
 K('Não existe "fora". Só existe outro lugar.'),
 Pa('Garrafa de vidro retornável é reciclagem?','Não: é **reutilização**. Ela é lavada e usada de novo como garrafa.')]},
{"n":"Sua vez","b":[
 H('Treino, do fácil ao difícil'),
 ['lista',['Quais gases causam chuva ácida, efeito estufa e destruição do ozônio?','Por que catalisador e gasolina com pouco enxofre melhoram o ar?','O que o sulfato de alumínio faz na estação de água?','Um rio recebe esgoto. Por que os peixes morrem?','De 800 g de um pesticida com meia-vida de 3 anos, quanto resta em 12 anos?','Quem deve ter mais mercúrio: a sardinha ou o tubarão? Por quê?','Proponha, para uma cidade com lixão, uma mudança técnica e uma de hábito.']],
 Pa('Faça as sete.','1) SO₂ e óxidos de nitrogênio; CO₂ e metano; CFCs. 2) Diminuem os gases que viram ácido. 3) Junta a sujeira fina em flocos. 4) As bactérias consomem o oxigênio. 5) 4 meias-vidas: 50 g. 6) O tubarão: está no alto da cadeia. 7) Resposta livre; por exemplo, aterro sanitário com captação de metano, e coleta seletiva com cooperativa de catadores. Serve para a sua redação.'),
 H('Agora no ENEM'),
 *P('A água que chega do rio vem **turva**, cheia de sólidos suspensos. O enunciado lista as etapas na ordem: coagulação, decantação, filtração, desinfecção e fluoretação. A pergunta é qual delas **retira** a maior parte dos sólidos. Atenção ao verbo.'),
 *quest('enem2022-126',['Letra B. Na **decantação**, os flocos afundam e ficam no fundo do tanque: a maior parte sai aí.','Quem marca coagulação viu a etapa que **junta**, não a que retira. Quem marca filtração escolheu a que pega o **restinho**. Se o filtro recebesse tudo, entupiria em minutos.']),
 H('De onde vem, para onde vai'),
 *P('**Antes desta aula:** [[c:Química orgânica (funções, reações, hidrocarbonetos)|Química orgânica]] e [[c:Reações químicas e balanceamento|Reações químicas]].','**Próxima:** é a última de Química. Agora, faça o treino.','**Volta em:** [[c:Ecologia (cadeias, ciclos, impactos)|Ecologia]] e em [[c:Recursos naturais e impactos ambientais|Recursos naturais e impactos ambientais]], na Geografia.'),
 H('Fontes'),
 *P('Esta aula é toda explicação nossa, sem palavras de outros autores. A conta do pesticida usa os números de uma questão do ENEM de 2021. O pH da chuva comum e as datas são os usuais nos livros didáticos. A questão é da prova oficial do ENEM de 2022.')]}
]}

# Conteúdos de Linguagens que faltavam (texto-base + 2 videoaulas), escritos em 03/12/2026.
# Acrescenta ao conteudos-LC.json sem mexer nos que já existem. Rodar de fonte/dados/: python3 fonte_lc2.py
# Videoaulas escolhidas por busca na web (título e endereço confirmados no resultado da busca).
import json, os
D = {}

D["Substantivo e artigo"] = ("""## Ideia central
**Substantivo** é a palavra que dá nome a seres, coisas, lugares, sentimentos e ações. **Artigo** vem antes dele e diz se estamos falando de algo já conhecido ou não. No ENEM, mais do que classificar, importa perceber o **efeito de sentido** dessas escolhas.
## Classificação do substantivo
- Comum (cidade) e próprio (Recife).
- Concreto: existe por si (mesa, Deus, fada). Abstrato: depende de outro ser para existir (saudade, beleza, corrida).
- Coletivo: indica um conjunto (cardume, multidão, elenco).
- Simples (couve) e composto (couve-flor); primitivo (pedra) e derivado (pedreiro).
## Flexões
- Gênero: o menino, a menina; biformes e uniformes (o/a estudante).
- Número: cidadão → cidadãos, pão → pães, mão → mãos.
- Grau: casinha, casarão. Muitas vezes o diminutivo mostra **carinho ou desprezo**, não tamanho ("que filminho...").
## Artigo
- Definido (o, a, os, as): algo já conhecido do leitor. "O professor chegou."
- Indefinido (um, uma, uns, umas): algo novo ou genérico. "Um professor chegou."
- **Substantivação**: o artigo transforma qualquer palavra em substantivo: "o não", "o porquê", "o andar dela".
## Exemplo resolvido
> "Um dia ela volta" e "O dia em que ela voltou". No primeiro, "um" deixa o dia vago, indefinido. No segundo, "o" aponta um dia específico, já conhecido. A troca do artigo muda a certeza da frase.
## Como cai no ENEM
Questões pedem o efeito de um diminutivo, de um coletivo ou da troca de artigo em poemas, anúncios e crônicas.
## Erros comuns
- Achar que substantivo abstrato é "o que não se vê" (fada é concreto).
- Ler todo diminutivo como tamanho pequeno.""", [["8iXiBgCnGv4", "Substantivo (Prof. Noslen)"], ["lkxc-hStcuE", "Numeral e artigo (Prof. Noslen)"]])

D["Adjetivo e numeral"] = ("""## Ideia central
**Adjetivo** caracteriza o substantivo: dá qualidade, estado ou origem. É a classe que mais revela a **opinião** de quem escreve. **Numeral** indica quantidade, ordem, multiplicação ou fração.
## Adjetivo e locução adjetiva
- Adjetivo: amor materno, água potável.
- Locução adjetiva (preposição + palavra): amor de mãe, dia de chuva. Muitas têm adjetivo equivalente: de chuva = chuvoso; de aluno = discente.
## Graus
- Comparativo: de superioridade (mais alto que), igualdade (tão alto quanto), inferioridade (menos alto que).
- Superlativo: absoluto analítico (muito alto), absoluto sintético (altíssimo), relativo (o mais alto da turma).
- Formas especiais: bom → melhor → ótimo; mau → pior → péssimo.
## Adjetivo e subjetividade
Compare "O governo anunciou a medida" com "O governo anunciou a desastrosa medida". O adjetivo **desastrosa** mostra a opinião do autor. Textos jornalísticos que querem parecer neutros evitam adjetivos avaliativos; artigos de opinião e propagandas abusam deles.
## Numeral
- Cardinal: dois, cem. Ordinal: segundo, centésimo.
- Multiplicativo: dobro, triplo. Fracionário: meio, terço.
- "Um" pode ser artigo (algo indefinido) ou numeral (quantidade): "Comprei um livro, não dois."
## Exemplo resolvido
> Num anúncio: "o colchão mais macio do Brasil". O superlativo relativo tenta convencer o leitor de que o produto é superior a todos. É uma estratégia de persuasão, não uma informação comprovada.
## Como cai no ENEM
Identificar marcas de opinião em notícias e artigos, o efeito de superlativos na publicidade e a diferença entre linguagem objetiva e subjetiva.
## Erros comuns
- Confundir locução adjetiva com locução adverbial.
- Achar que todo texto com adjetivos é literário.""", [["2d6PW3xp2pA", "Adjetivo (Prof. Noslen)"], ["lkxc-hStcuE", "Numeral e artigo (Prof. Noslen)"]])

D["Advérbio"] = ("""## Ideia central
**Advérbio** modifica um verbo, um adjetivo ou outro advérbio, acrescentando uma **circunstância**: tempo, lugar, modo, intensidade, dúvida. Ele não varia (não tem plural nem feminino).
## Tipos principais
- Tempo: hoje, ontem, já, sempre, nunca.
- Lugar: aqui, ali, longe, perto.
- Modo: bem, mal, assim, rapidamente (a maioria dos terminados em -mente).
- Intensidade: muito, pouco, bastante, tão, demais.
- Negação: não, nunca, jamais. Afirmação: sim, certamente.
- Dúvida: talvez, provavelmente, possivelmente.
Locução adverbial: grupo com valor de advérbio (às pressas, de repente, com certeza).
## Advérbio ou adjetivo?
- "O homem **alto**": alto caracteriza o substantivo homem, é adjetivo e pode variar (a mulher alta).
- "Ele falou **alto**": alto modifica o verbo falar, é advérbio e não varia (elas falaram alto).
Pergunte: a palavra se refere a um ser (adjetivo) ou a uma ação (advérbio)?
## Efeito de sentido
- Advérbios de dúvida suavizam afirmações e mostram cautela: "Talvez a medida funcione."
- Advérbios de intensidade reforçam emoções: "Estou **muito** cansado."
- Advérbios de modo podem carregar opinião: "Ele respondeu **grosseiramente**."
## Exemplo resolvido
> "Infelizmente, o projeto foi aprovado." O advérbio não indica tempo nem lugar: revela a avaliação negativa do autor sobre o fato. É um advérbio de opinião, muito usado para marcar posicionamento.
## Como cai no ENEM
Questões perguntam que sentido um advérbio acrescenta, ou como ele revela o ponto de vista em notícias, crônicas e poemas.
## Erros comuns
- Flexionar o advérbio: "Elas estão meias cansadas" (o certo é "meio cansadas").
- Classificar pela forma, sem olhar a função na frase.""", [["hOQl9wrtSbo", "O que é advérbio? Com exemplos e exercícios (Prof. Noslen)"], ["eoZ0aEJQACg", "Advérbio (Prof. Noslen)"]])

D["Pontuação e ortografia"] = ("""## Ideia central
Pontuação não é "pausa para respirar": ela organiza a estrutura da frase e **muda o sentido**. "Não, espere." é diferente de "Não espere."
## Quando usar vírgula
- Enumeração: "Comprei arroz, feijão e óleo."
- Vocativo: "Maria, venha cá."
- Aposto explicativo: "Recife, capital de Pernambuco, é quente."
- Adjunto adverbial deslocado: "Ontem à noite, choveu."
- Orações intercaladas e explicativas: "O aluno, que estudou, passou."
- Antes de mas, porém, pois (explicativo) e entre orações coordenadas.
## Quando NÃO usar
Nunca separe **sujeito e verbo**, nem verbo e complemento: "Os alunos da escola, chegaram" está errado.
## Outros sinais
- Dois-pontos: anunciam explicação, lista ou fala.
- Travessão: marca fala em diálogos ou destaca um trecho.
- Aspas: citação, ironia ou palavra estrangeira.
- Reticências: hesitação, suspense, ideia em aberto.
## Ortografia que mais cai
- Porquês: por que (pergunta: "Por que saiu?"), porque (resposta), por quê (fim de frase), porquê (substantivo: "o porquê").
- Acentuação: oxítonas terminadas em a, e, o, em (sofá, café, também); paroxítonas terminadas em l, r, x, ão, i, us (fácil, caráter, órfão); todas as proparoxítonas (lâmpada).
## Exemplo resolvido
> "Vamos comer, crianças!" e "Vamos comer crianças!". A vírgula indica vocativo: na primeira, as crianças são chamadas para comer. Sem ela, viram o que será comido.
## Como cai no ENEM
Efeito de sentido de reticências, aspas e travessões em textos literários e publicitários, e ambiguidades criadas pela falta de vírgula.
## Erros comuns
- Vírgula entre sujeito longo e verbo.
- Trocar "por que" e "porque".""", [["9tdpcfdr244", "Pontuação: vírgula, ponto e vírgula e dois-pontos (Prof. Noslen)"], ["HwMYC5pFJGo", "Pontuação: aspas, travessão e parênteses (Prof. Noslen)"]])

D["Sintaxe básica (período simples e composto)"] = ("""## Ideia central
Sintaxe estuda como as palavras se organizam na frase. No ENEM, o que importa é entender a **relação de sentido** entre as partes: quem faz, o que faz e por quê.
## Termos essenciais
- **Sujeito**: de quem se fala. "**Os alunos** estudaram."
- **Predicado**: o que se diz do sujeito. "Os alunos **estudaram muito**."
- Complementos: objeto direto (sem preposição: "Li **o livro**"), objeto indireto (com preposição: "Gosto **de música**"), predicativo ("Ela está **cansada**").
## Período simples e composto
- Simples: um verbo, uma oração. "Choveu ontem."
- Composto: dois ou mais verbos. "Choveu ontem, mas o jogo aconteceu."
## Coordenação e subordinação
- **Coordenação**: orações independentes, ligadas por e, mas, ou, portanto, pois. Cada uma tem sentido completo.
- **Subordinação**: uma oração depende da outra (a principal). "Saí **porque estava atrasado**."
## Relações de sentido (as que mais caem)
- Causa: porque, já que, visto que.
- Condição: se, caso, desde que.
- Concessão: embora, ainda que, mesmo que (o fato não impede o outro).
- Finalidade: para que, a fim de que.
- Consequência: tão... que.
- Oposição: mas, porém, no entanto.
## Exemplo resolvido
> "Embora estivesse cansado, terminou a prova." "Embora" introduz uma concessão: o cansaço era um obstáculo, mas não impediu a ação. Pode ser trocado por "mesmo cansado" sem mudar o sentido.
## Como cai no ENEM
Pedem a relação de sentido de um conectivo, a substituição por outro equivalente ou o efeito de inverter a ordem das orações.
## Erros comuns
- Confundir concessão (embora) com oposição (mas): o sentido é parecido, mas a construção muda.
- Achar que todo "que" introduz a mesma relação.""", [["UbrR7An5ZfY", "Período composto por coordenação (Prof. Noslen)"], ["-3_yHhrjHwI", "Período composto por coordenação e subordinação"]])

D["Semântica e ambiguidade"] = ("""## Ideia central
Semântica estuda o **sentido** das palavras e frases. O ENEM adora mostrar que uma mesma palavra muda de significado conforme o contexto, e que a ambiguidade pode ser um erro ou um recurso proposital.
## Relações entre palavras
- Sinônimos: sentido parecido (casa, lar). Antônimos: sentidos opostos (claro, escuro).
- Homônimos: mesma pronúncia ou escrita, sentidos diferentes (cela/sela; manga fruta e manga da camisa).
- Parônimos: parecidos, mas diferentes (eminente = importante; iminente = prestes a acontecer).
- Polissemia: uma palavra com vários sentidos relacionados (a "cabeça" do grupo).
## Denotação e conotação
- Denotação: sentido literal, de dicionário. "O coração bombeia sangue."
- Conotação: sentido figurado, depende do contexto. "Ela tem um coração de ouro."
## Ambiguidade
Acontece quando a frase permite duas leituras.
- "Vi o homem com o binóculo." (eu usava o binóculo, ou o homem?)
- "O policial prendeu o ladrão em sua casa." (casa de quem?)
Pode ser **erro** (em textos que precisam ser claros, como notícias e leis) ou **recurso** (em piadas, poemas e propagandas, que brincam com os dois sentidos de propósito).
## Exemplo resolvido
> Anúncio de ótica: "Nossos clientes têm uma visão diferente do mundo." "Visão" tem duplo sentido: enxergar bem e ter outra opinião. A ambiguidade é proposital e ajuda a vender.
## Como cai no ENEM
Explicar a construção do humor em tirinhas e anúncios, identificar a palavra responsável pelo duplo sentido e reescrever uma frase ambígua.
## Erros comuns
- Achar que toda ambiguidade é erro.
- Confundir parônimos (descrição/discrição, ratificar/retificar).""", [["seHDO4IM_ik", "Exercícios de denotação e conotação (Prof. Noslen)"], ["or0JWKRS-SY", "Semântica: ambiguidade, conotação e denotação"]])

D["Coesão e coerência (Português)"] = ("""## Ideia central
**Coesão** é a ligação visível entre as partes do texto (pronomes, conectivos, sinônimos). **Coerência** é o sentido lógico do todo. Um texto pode ter coesão e não ter coerência: as frases se ligam, mas a ideia não fecha.
## Coesão por referência
Evita repetir palavras retomando o que já foi dito.
- Pronomes: "Ana chegou. **Ela** estava feliz."
- Sinônimos e expressões: "O presidente... **O chefe do Executivo**..."
- Elipse (omitir o termo já claro): "Pedro estuda Direito; Ana, Medicina."
A pergunta clássica do ENEM: "o pronome **isso** retoma que ideia?"
## Coesão por conectivos
- Adição: e, além disso, também.
- Oposição: mas, porém, contudo, no entanto, entretanto.
- Causa: porque, pois, já que.
- Conclusão: portanto, logo, assim, por isso.
- Concessão: embora, ainda que.
Trocar um conectivo por outro de **mesmo valor** mantém o sentido; trocar por outro de valor diferente estraga o texto.
## Coerência
Depende de lógica interna, de não haver contradição e de combinar com o conhecimento de mundo. "Era meio-dia e as estrelas brilhavam forte" só é coerente num contexto especial (um eclipse, um texto fantástico).
## Exemplo resolvido
> "O remédio é caro. **No entanto**, muitos pacientes o compram." "No entanto" indica oposição: apesar do preço, há compra. Pode ser trocado por "contudo" ou "mesmo assim", mas não por "portanto".
## Como cai no ENEM
Identificar o referente de um pronome, o valor de um conectivo, um conectivo equivalente, ou a quebra de coerência num trecho. Também vale para a redação (competência 4).
## Erros comuns
- Usar "onde" para algo que não é lugar.
- Trocar "mas" por "portanto" (oposição virou conclusão).""", [["IIU6i3UXyi0", "Coesão e coerência (Prof. Noslen)"], ["YuIz2Q2mbnQ", "Coesão e coerência textual: conectores e referentes"]])

D["Norma culta x linguagem coloquial"] = ("""## Ideia central
Não existe um único jeito "certo" de falar português. Existem **variedades**, e cada situação pede uma. Para o ENEM, o problema não é o "erro", e sim a **inadequação**: usar uma linguagem que não combina com a situação.
## Conceitos
- **Norma-padrão**: o modelo ideal das gramáticas, usado em leis, provas e documentos.
- **Norma culta**: como falam e escrevem, de fato, as pessoas escolarizadas. É mais flexível que a norma-padrão.
- **Linguagem coloquial**: a do dia a dia, espontânea, com gírias, abreviações e construções como "a gente vai", "tô", "pra".
## Adequação
A escolha depende de: quem fala, com quem fala, onde e com que objetivo.
- Mensagem para um amigo: "Bora no cinema?" é adequado.
- Requerimento à prefeitura: "Venho, por meio deste, solicitar..." é adequado.
Trocar as duas é inadequado, mesmo que nenhuma tenha "erro".
## Marcas de oralidade na escrita
Repetições, "aí", "né", frases curtas, gírias, reduções ("cê", "tá"). Cronistas, poetas e publicitários usam essas marcas **de propósito** para aproximar o texto do leitor ou caracterizar personagens.
## Preconceito linguístico
Julgar alguém inferior pelo jeito de falar (sotaque, região, classe social). O ENEM cobra com frequência a ideia de que todas as variedades são legítimas e têm regras próprias.
## Exemplo resolvido
> Num poema, um personagem diz "Nóis vai". O uso não é descuido do autor: caracteriza a fala popular do personagem e valoriza essa variedade. A questão pede o efeito de sentido, não a correção.
## Como cai no ENEM
Textos com regionalismos, gírias ou falas populares, pedindo a função dessas marcas ou a crítica ao preconceito linguístico.
## Erros comuns
- Marcar como "erro" toda forma fora da norma-padrão.
- Esquecer que a redação do ENEM exige a norma-padrão.""", [["NVyNofgWiTY", "Norma culta e preconceito linguístico"], ["9wM2Q8MY6cQ", "Linguagem coloquial e norma culta"]])

D["Arte e Literatura: conceitos iniciais"] = ("""## Ideia central
Arte é uma forma de expressar e interpretar o mundo por meio da criação estética: pintura, música, dança, cinema, literatura. A **literatura** é a arte que tem a palavra como matéria-prima. Ela não serve para informar, e sim para provocar reflexão, emoção e novos olhares.
## Texto literário x não literário
- Não literário: objetivo, informativo, linguagem denotativa, um sentido principal. Notícia, bula, manual, verbete.
- Literário: subjetivo, linguagem **conotativa**, vários sentidos possíveis (**plurissignificação**), preocupação com a forma. Poema, conto, romance, crônica.
O mesmo tema pode aparecer nos dois: uma notícia sobre a seca informa números; o romance *Vidas secas* faz sentir a fome e o silêncio da família.
## Função da literatura
- Estética: o prazer da forma, do ritmo, da imagem.
- Humanizadora: colocar o leitor no lugar do outro.
- Crítica: denunciar injustiças e questionar a realidade.
## Ficção e verossimilhança
- **Ficção**: o texto literário cria um mundo próprio, que não precisa ter acontecido.
- **Verossimilhança**: coerência interna. Uma história fantástica é verossímil se segue as próprias regras.
## Gêneros literários
- Lírico: expressão do eu, sentimentos (poemas).
- Narrativo/épico: conta uma história (contos, romances, epopeias).
- Dramático: feito para ser encenado (teatro).
## Exemplo resolvido
> "Tinha uma pedra no meio do caminho" (Drummond). Num texto informativo, seria um aviso. No poema, a pedra vira símbolo de obstáculo, repetição, cansaço da vida. A repetição e a ambiguidade são marcas literárias.
## Como cai no ENEM
Diferenciar funções de textos, reconhecer recursos literários e comparar o tratamento de um tema na literatura e em outro gênero.
## Erros comuns
- Achar que literatura é só texto antigo ou difícil.
- Confundir ficção com mentira.""", [["v76k35IK3X8", "Texto literário e não literário (QG do ENEM)"], ["FwwUO6etm2g", "O que é literatura? (Prof. Beto Brito)"]])

D["Escolas literárias (Trovadorismo ao Modernismo)"] = ("""## Ideia central
Escolas literárias são conjuntos de obras de uma mesma época com características parecidas. Cada uma **reage à anterior** e reflete o contexto histórico. No ENEM, vale mais reconhecer características num texto do que decorar datas.
## Linha do tempo resumida
- **Trovadorismo** (Idade Média, Portugal): cantigas de amor, de amigo e satíricas.
- **Quinhentismo** (1500): textos sobre o Brasil, como a Carta de Caminha. Informativo e catequético.
- **Barroco** (séc. XVII): conflito entre fé e prazer, antíteses, linguagem rebuscada. Gregório de Matos, Padre Vieira.
- **Arcadismo** (séc. XVIII): natureza, vida simples no campo, equilíbrio. Tomás Antônio Gonzaga.
- **Romantismo** (séc. XIX): sentimento, idealização, nacionalismo, indianismo. José de Alencar, Gonçalves Dias, Castro Alves (poesia social).
- **Realismo/Naturalismo** (fim do séc. XIX): crítica à sociedade, análise psicológica, determinismo. Machado de Assis, Aluísio Azevedo.
- **Parnasianismo**: arte pela arte, forma perfeita, soneto. Olavo Bilac.
- **Simbolismo**: musicalidade, mistério, espiritualidade. Cruz e Sousa.
- **Pré-Modernismo**: denúncia social. Euclides da Cunha, Lima Barreto.
- **Modernismo** (a partir de 1922): ruptura, verso livre, linguagem coloquial, identidade brasileira.
## Modernismo em três fases
- 1ª (1922-1930): Semana de Arte Moderna, rebeldia, humor. Oswald e Mário de Andrade.
- 2ª (1930-1945): romance regionalista e poesia madura. Graciliano, Drummond, Rachel de Queiroz.
- 3ª (1945 em diante): experimentação. Guimarães Rosa, Clarice Lispector, João Cabral.
## Exemplo resolvido
> Um poema exalta a vida no campo, com pastores e tranquilidade. Natureza idealizada + simplicidade = Arcadismo.
## Como cai no ENEM
Trechos para reconhecer a escola pelas marcas, ou comparar dois textos de épocas diferentes.
## Erros comuns
- Confundir Romantismo (idealiza) com Realismo (critica).
- Achar que o Modernismo só começou em 1922 por acaso: foi reação ao Parnasianismo.""", [["WGZFBePibF0", "Linha do tempo das escolas literárias (Prof. Noslen)"], ["WmOICqpg4Rg", "Modernismo, 1ª geração e a Semana de 1922 (Prof. Noslen)"]])

D["Obras clássicas brasileiras"] = ("""## Ideia central
Os clássicos brasileiros ajudam a entender o país: escravidão, desigualdade, seca, formação da identidade nacional. O ENEM não exige ter lido livros inteiros, mas reconhecer **temas, contextos e autores** a partir de trechos.
## Autores e obras centrais
- **José de Alencar** (Romantismo): *Iracema*, *O guarani*. Indianismo e mito de fundação do Brasil.
- **Machado de Assis** (Realismo): *Memórias póstumas de Brás Cubas*, *Dom Casmurro*, *Quincas Borba*. Ironia, narrador não confiável, crítica à elite do Rio.
- **Aluísio Azevedo** (Naturalismo): *O cortiço*. O meio e a raça determinando as pessoas; vida coletiva pobre.
- **Euclides da Cunha**: *Os sertões*. A Guerra de Canudos e o sertanejo ("é, antes de tudo, um forte").
- **Graciliano Ramos** (Modernismo, 2ª fase): *Vidas secas*, *São Bernardo*. Seca, miséria e linguagem seca, econômica.
- **Rachel de Queiroz**: *O Quinze*. A seca de 1915.
- **Jorge Amado**: *Capitães da areia*. Infância abandonada em Salvador.
- **Guimarães Rosa**: *Grande sertão: veredas*. Linguagem inventiva, o sertão como o mundo.
- **Clarice Lispector**: *A hora da estrela*. Introspecção e a nordestina Macabéa no Rio.
## Temas recorrentes
- Seca e migração nordestina.
- Escravidão e herança racial.
- Desigualdade social e violência urbana.
- Identidade nacional (o índio, o sertanejo, o malandro).
## Exemplo resolvido
> Trecho: Fabiano não consegue se expressar e se sente um bicho. Graciliano mostra como a miséria tira até a linguagem do personagem: a pobreza também é falta de voz.
## Como cai no ENEM
Trecho de obra relacionado ao contexto histórico, a uma questão social atual ou a outra linguagem (pintura, música, filme).
## Erros comuns
- Achar que Dom Casmurro "prova" a traição: o narrador é suspeito.
- Confundir regionalismo romântico (idealizado) com o modernista (crítico).""", [["FZBKY7Y8WBc", "Machado de Assis e suas obras (Trilha ENEM)"], ["YlqUollEjyo", "Modernismo, 2ª geração em prosa: Graciliano e o romance de 30 (Prof. Noslen)"]])

D["Literatura contemporânea"] = ("""## Ideia central
É a literatura produzida das últimas décadas até hoje. Não há uma escola única: convivem estilos diferentes. O que marca o período é a **diversidade de vozes** e o diálogo com temas sociais atuais.
## Características
- **Fragmentação**: narrativas em pedaços, sem ordem linear.
- **Metalinguagem**: o texto fala de si mesmo ou do ato de escrever.
- **Temas urbanos**: violência, solidão, consumo, desigualdade nas grandes cidades.
- Mistura de gêneros: crônica que parece conto, poema em prosa, romance com documentos.
- Linguagem próxima da fala, às vezes com gírias e oralidade.
## Vozes antes silenciadas
- **Literatura negra**: Conceição Evaristo (*Olhos d'água*, a ideia de "escrevivência"), Carolina Maria de Jesus (*Quarto de despejo*, diário da favela).
- **Literatura indígena**: Daniel Munduruku, Ailton Krenak, Eliane Potiguara.
- **Literatura periférica**: Ferréz (*Capão pecado*), saraus e slams nas periferias.
- **Autoria feminina**: Lygia Fagundes Telles, Adélia Prado, e muitas autoras atuais.
- Romances de sucesso recente, como *Torto arado*, de Itamar Vieira Junior, sobre trabalhadores rurais na Bahia.
## Poesia
Poesia marginal dos anos 1970 (feita à mão, distribuída fora das editoras), poesia concreta (o poema como forma visual) e a poesia falada dos slams.
## Exemplo resolvido
> Um poema de slam denuncia a violência policial na periferia, em primeira pessoa e com linguagem oral. A questão pede: o texto dá voz a um grupo marginalizado e relaciona arte e protesto social.
## Como cai no ENEM
Muito presente: textos de autoria negra, indígena e feminina, ligados a debates sobre racismo, desigualdade e identidade.
## Erros comuns
- Achar que literatura contemporânea "não tem regras".
- Ignorar a relação entre o texto e o contexto social em que foi escrito.""", [["dWmGwQCl32s", "Literatura contemporânea (Prof. Noslen)"], ["zo4ABcSAO_0", "Revisão ENEM: literatura e tendências contemporâneas"]])

D["Linguagem verbal e não-verbal"] = ("""## Ideia central
**Linguagem verbal** usa palavras (faladas ou escritas). **Não verbal** usa imagens, cores, gestos, sons, símbolos. **Mista** (ou multimodal) junta as duas: tirinhas, charges, cartazes, memes, infográficos. No ENEM, quase toda prova tem textos mistos.
## Exemplos
- Verbal: notícia, poema, conversa.
- Não verbal: placa de trânsito, emoji, pintura, sinal de "proibido fumar".
- Mista: propaganda, charge, história em quadrinhos, post de rede social.
## Como ler um texto misto
1. Observe a imagem sozinha: quem aparece, onde, fazendo o quê.
2. Leia o texto verbal.
3. Pergunte: a imagem **confirma**, **completa** ou **contradiz** as palavras? O humor e a crítica costumam nascer da contradição.
## Recursos visuais e efeitos
- Cor: vermelho chama atenção, alerta; tons cinzas sugerem tristeza.
- Tamanho e posição: o que está maior e no centro é o mais importante.
- Enquadramento: close aproxima e emociona; plano aberto mostra contexto.
- Expressão facial e gestos: revelam ironia, raiva, cansaço.
## Charge, cartum e tirinha
- **Charge**: critica um fato atual e específico (precisa de contexto).
- **Cartum**: critica algo universal, atemporal.
- **Tirinha**: sequência de quadrinhos, geralmente com humor no último.
## Exemplo resolvido
> Charge: um homem diz "O país está crescendo!" enquanto afunda num buraco cheio de lixo. A imagem contradiz a fala e cria ironia: a crítica é ao discurso otimista que ignora problemas reais.
## Como cai no ENEM
Explicar a crítica de uma charge, a relação entre imagem e texto de um cartaz de campanha, ou o efeito de um elemento visual.
## Erros comuns
- Ler só as palavras e ignorar a imagem.
- Não perceber a ironia criada pela contradição entre os dois.""", [["f5Sk0KmaehQ", "Texto verbal e não verbal (No Enem com Noslen)"], ["i5NSReCImb4", "Charge, cartum, tira e meme são textos? (Prof. Noslen)"]])

D["Leitura de imagens, gráficos e tabelas"] = ("""## Ideia central
Em Linguagens, gráficos, tabelas e infográficos aparecem como **textos**: eles têm autor, objetivo e público. A questão raramente pede cálculo; pede **relacionar os dados com o texto verbal** e perceber a intenção de quem os produziu.
## Tipos e para que servem
- Gráfico de barras: comparar quantidades entre categorias.
- Gráfico de linha: mostrar evolução no tempo (subiu, caiu, estabilizou).
- Gráfico de pizza: mostrar partes de um todo (percentuais).
- Tabela: organizar muitos dados com precisão.
- **Infográfico**: mistura texto, números, ícones e ilustrações para explicar um tema de forma rápida e visual.
## Passo a passo
1. Leia o **título**: ele diz o assunto e, às vezes, a opinião.
2. Veja a **fonte** e a data: quem produziu e quando.
3. Observe eixos, legendas e unidades (mil, milhões, %).
4. Identifique a informação principal: o maior, o menor, a tendência.
5. Compare com o texto verbal: o gráfico confirma ou contradiz o que se afirma?
## Intenção do infográfico
Campanhas de saúde, matérias de jornal e ONGs usam infográficos para **convencer**. A escolha das cores, dos ícones e dos dados destacados revela o objetivo: alertar, informar ou mobilizar.
## Exemplo resolvido
> Infográfico de campanha: "70% dos acidentes envolvem celular ao volante", com ícone de celular vermelho e a frase "Desligue antes de dirigir". A intenção não é só informar o número: é mudar o comportamento do leitor.
## Como cai no ENEM
Relacionar dados a um texto, identificar o objetivo de um infográfico, perceber uma conclusão que os dados permitem ou não permitem.
## Erros comuns
- Tirar conclusões que vão além dos dados.
- Ignorar a escala do gráfico, que pode exagerar diferenças pequenas.""", [["ntqSLU3RqJY", "Como ler gráficos e tabelas no ENEM"], ["F3nR3g5Ol4g", "Infográfico, como fazer? (Prof. Noslen)"]])

D["Vocabulário em contexto"] = ("""## Ideia central
No ENEM você não precisa saber todas as palavras do texto em inglês. Precisa **deduzir o sentido pelo contexto** e usar as palavras que já conhece como pistas.
## Pistas que ajudam
- **Cognatos**: palavras parecidas com o português e com o mesmo sentido: *important, information, technology, problem, family*. Costumam ser 30% ou mais de um texto.
- Palavras repetidas: o que se repete é o tema.
- Título, subtítulo, imagens e fonte (site, jornal, revista).
- Números, datas e nomes próprios.
## Deduzir pelo contexto
Leia a frase inteira e pergunte: que tipo de palavra cabe aqui (ação, coisa, qualidade)? É positiva ou negativa?
- "The city was **flooded** after three days of heavy rain." Chuva forte por três dias → a cidade ficou **inundada**.
- Prefixos e sufixos ajudam: *un-* (negação: unhappy), *-less* (sem: homeless = sem-teto), *-ful* (cheio: careful), *-er* (quem faz: teacher).
## Estratégias de leitura
- **Skimming**: leitura rápida para pegar a ideia geral.
- **Scanning**: procurar uma informação específica (um número, um nome).
- Leia **primeiro a pergunta** (em português) e depois procure a resposta no texto.
## Exemplo resolvido
> "Millions of people around the world are **struggling** to afford basic food." Pistas: *millions of people*, *afford basic food* (conseguir pagar comida básica). Conclusão: *struggling* = "lutando, com dificuldade". Não foi preciso saber a palavra antes.
## Como cai no ENEM
Questões pedem o sentido de uma expressão no texto ou a ideia central de uma notícia, poema, cartum ou anúncio.
## Erros comuns
- Travar numa palavra desconhecida e perder o tempo da prova.
- Confiar em todo cognato sem conferir o contexto (veja falsos cognatos).""", [["7qfvay4BbWQ", "Vocabulário de inglês no Enem (Brasil Escola)"], ["ptnXmETVKw0", "Inglês: estratégias de leitura, cognatos e falsos cognatos"]])

D["Falsos cognatos"] = ("""## Ideia central
**Falsos cognatos** (*false friends*) são palavras que parecem com o português, mas têm outro sentido. O ENEM usa isso como pegadinha: a alternativa errada costuma traduzir pela aparência.
## Os que mais aparecem
- *actually* = na verdade (não "atualmente", que é *currently, nowadays*).
- *pretend* = fingir (não "pretender", que é *intend*).
- *push* = empurrar (não "puxar", que é *pull*).
- *library* = biblioteca (livraria é *bookstore*).
- *college* = faculdade (colégio é *school*).
- *eventually* = finalmente, no fim (não "eventualmente").
- *assist* = ajudar (assistir é *watch* ou *attend*).
- *attend* = frequentar, comparecer.
- *parents* = pais (parentes são *relatives*).
- *exquisite* = requintado, delicioso (não "esquisito", que é *weird*).
- *realize* = perceber (realizar é *accomplish*).
- *sensible* = sensato (sensível é *sensitive*).
- *lecture* = palestra (leitura é *reading*).
- *prejudice* = preconceito.
- *argument* = discussão, briga (também argumento).
## Como não cair
1. Desconfie quando a tradução "pela cara" deixa a frase estranha.
2. Confira com o contexto: o sentido precisa combinar com o resto do texto.
3. Lembre: a maioria dos cognatos é verdadeira, mas os falsos aparecem justamente nas alternativas.
## Exemplo resolvido
> "She **pretended** to be asleep when her mother came in." Se fosse "pretendia estar dormindo", a frase não faria sentido. O certo: ela **fingiu** estar dormindo.
## Como cai no ENEM
Em textos curtos, cartuns e anúncios, a pergunta depende do sentido correto de uma dessas palavras, e uma alternativa traz a tradução falsa.
## Erros comuns
- Traduzir *actually* como "atualmente".
- Confundir *push* e *pull* em placas e instruções.""", [["kVUKDwPMwd0", "Cognatos e falsos cognatos: inglês ENEM, aula 15"], ["8O_9NK3iUJ0", "Falsos cognatos em inglês (English in Brazil)"]])

D["Elementos coesivos (língua estrangeira)"] = ("""## Ideia central
Conectivos (*linking words*) e pronomes mostram como as ideias do texto se ligam. Entender um *however* ou um *therefore* muitas vezes basta para acertar a questão, mesmo sem entender todas as palavras.
## Conectivos por função
- Adição: *and, also, moreover, furthermore, in addition, besides*.
- Oposição/contraste: *but, however, although, though, even though, nevertheless, whereas, on the other hand*.
- Causa: *because, since, as, due to, because of*.
- Consequência/conclusão: *so, therefore, thus, as a result, consequently*.
- Exemplo: *for example, for instance, such as*.
- Tempo/sequência: *first, then, after that, finally, meanwhile*.
## Pronomes e referência
O ENEM pergunta "a palavra *it/they/this/which* se refere a quê?".
- *it*: coisa ou ideia no singular. *they/them*: plural.
- *this/that*: retoma uma ideia inteira já dita.
- *who* (pessoas), *which* (coisas), *that* (ambos): introduzem explicações.
Volte à frase anterior e procure o termo que combina em número e sentido.
## Usando os conectivos para ler
O argumento principal costuma vir **depois** de um conectivo de oposição. "Many people think social media is harmful. **However**, recent studies show..." A ideia que o autor defende vem depois do *however*.
## Exemplo resolvido
> "The project was expensive. **Nevertheless**, the city approved it." *Nevertheless* = apesar disso (oposição). O sentido: mesmo caro, foi aprovado. Uma alternativa que diga "foi aprovado porque era caro" está errada.
## Como cai no ENEM
Identificar a relação entre ideias, o referente de um pronome ou a opinião do autor marcada por um conectivo.
## Erros comuns
- Confundir *since* (desde/porque) e *so* (então).
- Achar que *although* indica conclusão: indica concessão.""", [["CC8lZiwe5Vs", "Conectivos: inglês ENEM, aula 7"], ["vUW8M--0YnE", "Linking words: despite, although, however, meanwhile"]])

D["Inferência textual (língua estrangeira)"] = ("""## Ideia central
**Inferir** é tirar uma conclusão a partir de pistas do texto, sem que ela esteja escrita com todas as letras. O ENEM cobra muito isso em cartuns, tirinhas, poemas e anúncios em inglês: o sentido está na relação entre o que é dito e o contexto.
## Escrito x sugerido
- Escrito (explícito): "The store closes at 9 p.m."
- Sugerido (implícito): numa tirinha, o personagem chega correndo às 9h01 e vê a porta fechada, com cara de desespero. O texto não diz "ele chegou atrasado", mas você infere.
A inferência precisa ter **base no texto**. Se a alternativa exige imaginar coisas que o texto não sustenta, ela está errada.
## Humor e ironia
- O humor costuma vir da **quebra de expectativa** no último quadrinho.
- Ironia: dizer o contrário do que se pensa. "Great! Another Monday!" com cara de cansaço = a pessoa não gosta de segunda.
- Observe expressões faciais, cenário e a diferença entre fala e imagem.
## Opinião e intenção do autor
Palavras avaliativas (*unfortunately, surprisingly, should, must*), adjetivos fortes e a escolha do que mostrar revelam o ponto de vista. Pergunte: o autor está informando, criticando, aconselhando ou vendendo?
## Passo a passo
1. Leia a pergunta em português.
2. Identifique o gênero (cartum, notícia, poema, anúncio).
3. Junte as pistas: imagem, palavras-chave, título, fonte.
4. Escolha a alternativa que as pistas sustentam, nem mais nem menos.
## Exemplo resolvido
> Cartum: um pai diz ao filho, ambos olhando o celular, "We need to talk more". Os dois continuam sem se olhar. Inferência: crítica ao uso excessivo do celular, que afasta a família mesmo quando todos estão juntos.
## Como cai no ENEM
Explicar o humor, a crítica ou a intenção de um texto curto em inglês.
## Erros comuns
- Escolher a alternativa que traduz uma frase literal, mas ignora o sentido.
- Inventar além do que o texto permite.""", [["0yWn_Zn7rcA", "Inferência e leitura crítica em inglês no ENEM"], ["Wea_mE2mBhE", "ENEM 2013: inferência em tirinha do Calvin"]])

ARQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "conteudos-LC.json")
out = json.load(open(ARQ, encoding="utf-8"))
novos = [k for k in D if k not in out]
for k, v in D.items():
    out[k] = {"texto": v[0], "videos": v[1]}
json.dump(out, open(ARQ, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(D), "conteúdos LC escritos;", len(novos), "novos; total", len(out))

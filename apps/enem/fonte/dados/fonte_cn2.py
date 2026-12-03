# Conteúdos de Natureza que faltavam (texto-base + 2 videoaulas), escritos em 03/12/2026.
# Acrescenta ao conteudos-CN.json sem mexer nos que já existem. Rodar de fonte/dados/: python3 fonte_cn2.py
# Videoaulas escolhidas por busca na web (título e endereço confirmados no resultado da busca).
import json, os
D = {}

D["A Ciência da Biologia"] = ("""## Ideia central
Biologia é a ciência que estuda a **vida**: como os seres vivos são, funcionam, se reproduzem, se relacionam e evoluem. Para começar, é preciso saber o que separa um ser vivo de algo não vivo.
## Características dos seres vivos
- **Célula**: todo ser vivo é formado por uma ou mais células.
- **Metabolismo**: transformam matéria e energia (nutrição, respiração).
- **Reprodução**: geram descendentes, de forma sexuada ou assexuada.
- **Hereditariedade**: passam características pelo DNA.
- **Resposta a estímulos**: reagem ao ambiente (a planta cresce em direção à luz).
- **Homeostase**: mantêm o meio interno estável (temperatura, água, sais).
- **Evolução**: as populações mudam ao longo das gerações.
Os **vírus** são o caso polêmico: não têm célula nem metabolismo próprio e só se reproduzem dentro de uma célula hospedeira.
## Níveis de organização
Átomo → molécula → organela → **célula** → tecido → órgão → sistema → **organismo** → população → comunidade → ecossistema → biosfera.
Cada nível tem propriedades novas que não existem no anterior.
## Áreas da Biologia
- Citologia (células), Histologia (tecidos), Fisiologia (funcionamento do corpo).
- Genética (hereditariedade), Evolução, Ecologia (relações com o ambiente).
- Botânica (plantas), Zoologia (animais), Microbiologia (micro-organismos).
## Exemplo resolvido
> Um cristal de sal cresce em água saturada. É vida? Não: não tem célula, metabolismo nem reprodução com hereditariedade. Crescer sozinho não basta para ser vivo.
## Como cai no ENEM
Questões pedem critérios para considerar algo vivo (vírus, príons, vida em outros planetas) ou o nível de organização afetado por um problema.
## Erros comuns
- Achar que só movimento já indica vida.
- Esquecer que população é uma espécie só, e comunidade reúne várias.""", [["e4ZaW2gpSHE", "Introdução à Biologia: seres vivos e divisões (Prof. Emerson Inácio)"], ["-IK-hgC8oSo", "Organização dos seres vivos (Mundo Biologia)"]])

D["Método Científico e Origem da Vida"] = ("""## Ideia central
O **método científico** é a forma de testar ideias com experimentos controlados. Foi com ele que a ciência derrubou a ideia de que a vida surge do nada e passou a investigar como a primeira vida apareceu na Terra.
## Etapas do método
1. Observação de um fenômeno.
2. Pergunta.
3. **Hipótese**: uma explicação que pode ser testada.
4. **Experimento**, com grupo experimental e **grupo controle**.
5. Análise dos resultados e conclusão (a hipótese é aceita ou rejeitada).
O **grupo controle** é idêntico ao experimental, menos na variável testada. Sem ele, não dá para saber se o efeito veio daquela variável.
## Abiogênese x biogênese
- **Abiogênese** (geração espontânea): a vida surgiria da matéria não viva (larvas da carne podre).
- **Biogênese**: todo ser vivo vem de outro ser vivo.
- **Redi** (séc. XVII): carne em frascos abertos e fechados com gaze. Só a carne exposta às moscas teve larvas.
- **Needham** ferveu caldos e viu micróbios aparecerem; **Spallanzani** ferveu por mais tempo e fechou os frascos: nada cresceu.
- **Pasteur** (1860): frascos com **pescoço de cisne**. O ar entrava, mas os micróbios ficavam presos na curva. O caldo só estragou quando o pescoço foi quebrado. Fim da abiogênese.
## Origem da primeira vida
- Hipótese de **Oparin e Haldane**: na Terra primitiva, gases (metano, amônia, hidrogênio, vapor d'água) e energia (raios, radiação) formaram moléculas orgânicas, que se acumularam nos mares ("sopa primordial").
- **Miller e Urey** (1953) simularam essa atmosfera com descargas elétricas e obtiveram **aminoácidos**. Isso mostrou que moléculas orgânicas podem se formar sem seres vivos.
## Exemplo resolvido
> Para testar se um fertilizante faz a planta crescer, um grupo recebe fertilizante e outro não, com mesma luz, água e solo. O grupo sem fertilizante é o controle.
## Como cai no ENEM
Analisar experimentos, achar a variável testada e o grupo controle, interpretar Redi, Pasteur e Miller.
## Erros comuns
- Achar que Miller criou vida: criou moléculas.
- Esquecer de manter iguais as outras condições do experimento.""", [["Io18M4kepRs", "Origem da vida: biogênese x abiogênese e evolução molecular"], ["mgydZnbIBEc", "Origem da vida: Redi, Needham, Spallanzani e Pasteur (Prof. Jonatas Fontinele)"]])

D["Água e sais minerais"] = ("""## Ideia central
Água e sais minerais são as **substâncias inorgânicas** da célula. A água é o componente mais abundante dos seres vivos (cerca de 70% do corpo humano), e os sais, mesmo em pequena quantidade, são indispensáveis.
## Propriedades da água importantes para a vida
- **Solvente universal**: dissolve muitas substâncias polares, permitindo as reações químicas e o transporte (sangue, seiva).
- **Alto calor específico**: esquenta e esfria devagar, estabilizando a temperatura dos organismos e do planeta.
- **Alto calor de vaporização**: o suor, ao evaporar, retira muito calor da pele.
- **Coesão e adesão**: ajudam a água a subir nos vasos das plantas.
- Participa de reações (hidrólise, fotossíntese) e lubrifica articulações.
A quantidade de água varia: é maior em tecidos ativos e em jovens; menor em ossos e idosos.
## Sais minerais e funções
- **Cálcio**: ossos, dentes, contração muscular e coagulação.
- **Ferro**: hemoglobina (transporte de oxigênio). Falta causa **anemia ferropriva**.
- **Iodo**: hormônios da tireoide. Falta causa **bócio** (por isso o sal de cozinha é iodado no Brasil).
- **Sódio e potássio**: impulso nervoso e equilíbrio de água.
- **Fósforo**: ossos, ATP, DNA.
- **Flúor**: protege o esmalte dos dentes.
- **Magnésio**: faz parte da clorofila.
## Exemplo resolvido
> Uma população com dieta pobre em carnes e verduras escuras apresenta cansaço e palidez. A causa provável é falta de ferro, que reduz a hemoglobina e o transporte de oxigênio: anemia.
## Como cai no ENEM
Relacionar carências minerais a doenças, explicar a iodação do sal, o soro caseiro na desidratação ou a regulação térmica pela água.
## Erros comuns
- Confundir calor específico (aquecer) com calor de vaporização (evaporar).
- Achar que sais são necessários em grandes quantidades.""", [["WT_cR4rZeGQ", "Revisão ENEM: água e sais minerais"], ["qZAnxUqPNFA", "Bioquímica: água e sais minerais"]])

D["Reinos dos seres vivos"] = ("""## Ideia central
Classificar os seres vivos organiza a enorme diversidade da vida em grupos com parentesco evolutivo. A classificação mais cobrada no ensino médio é a dos **cinco reinos** (Whittaker). A ciência atual também usa três **domínios**: Bacteria, Archaea e Eukarya.
## Os cinco reinos
- **Monera**: bactérias e cianobactérias. Procariontes (sem núcleo definido), unicelulares.
- **Protista**: protozoários (ameba, plasmódio) e algas unicelulares. Eucariontes, maioria unicelular.
- **Fungi**: cogumelos, bolores, leveduras. Eucariontes, heterótrofos por absorção, parede de quitina. São decompositores.
- **Plantae**: plantas. Eucariontes, pluricelulares, autótrofas (fotossíntese), parede de celulose.
- **Animalia**: animais. Eucariontes, pluricelulares, heterótrofos por ingestão.
## Critérios de classificação
Tipo de célula (procarionte ou eucarionte), número de células, nutrição (autótrofo ou heterótrofo) e organização do corpo.
## Vírus
Não entram em nenhum reino: não têm célula e só se reproduzem dentro de outras células.
## Grupos de plantas
- **Briófitas** (musgos): sem vasos condutores, pequenas, dependem de água para reproduzir.
- **Pteridófitas** (samambaias): com vasos, sem sementes.
- **Gimnospermas** (pinheiros, araucária): com sementes nuas, sem fruto.
- **Angiospermas**: com flores, frutos e sementes protegidas. A maioria das plantas.
## Grandes grupos de animais
Poríferos (esponjas), cnidários (águas-vivas), platelmintos e nematelmintos (vermes), moluscos, anelídeos, artrópodes (insetos, aranhas, crustáceos), equinodermos (estrela-do-mar) e cordados (peixes, anfíbios, répteis, aves, mamíferos).
## Exemplo resolvido
> Um organismo eucarionte, pluricelular, heterótrofo, que se alimenta por absorção e tem parede de quitina. É um fungo, não uma planta.
## Como cai no ENEM
Classificar um organismo por características, ou relacionar grupos a papéis ecológicos (fungos e bactérias decompositores).
## Erros comuns
- Colocar fungos junto com as plantas.
- Achar que vírus são bactérias.""", [["TZzuR_qC1Ng", "Sistema dos 5 reinos (Biologia com o Tubarão)"], ["GF-qXB-IIKQ", "Cinco reinos e três domínios (Biologia com Samuel Cunha)"]])

D["Imunologia"] = ("""## Ideia central
O sistema imunológico defende o corpo contra **antígenos**: vírus, bactérias, toxinas e qualquer substância reconhecida como estranha. Entender a diferença entre **vacina e soro** é o tema que mais cai.
## Imunidade inata e adquirida
- **Inata**: já nasce com a pessoa, age rápido e da mesma forma contra qualquer invasor. Pele, mucosas, febre, inflamação, células que "comem" invasores (fagócitos).
- **Adquirida**: específica para cada antígeno, mais lenta na primeira vez. Os **linfócitos** produzem **anticorpos** e guardam **células de memória**.
## Anticorpos e memória
- Anticorpos são proteínas que se ligam a um antígeno específico e ajudam a neutralizá-lo.
- No primeiro contato, a resposta demora dias. No segundo, as células de memória respondem **mais rápido e mais forte**. É por isso que muitas doenças só pegamos uma vez.
## Vacina x soro
- **Vacina**: contém antígenos enfraquecidos, inativados ou partes deles (ou instruções para produzi-los, como as vacinas de RNA). O corpo produz os próprios anticorpos e memória. **Imunização ativa**, preventiva e duradoura, mas demora para fazer efeito.
- **Soro**: contém **anticorpos prontos** (produzidos em outro animal, como cavalos). **Imunização passiva**, ação imediata, mas temporária e sem memória. Usado em picadas de cobra, tétano já instalado, raiva.
## Imunidade coletiva
Quando grande parte da população está vacinada, o agente circula menos e protege quem não pode se vacinar (bebês, imunossuprimidos). Queda na cobertura vacinal faz doenças voltarem, como o sarampo.
## Exemplo resolvido
> Uma pessoa picada por uma jararaca deve receber soro ou vacina? Soro: ela precisa de anticorpos prontos imediatamente. A vacina levaria semanas para gerar resposta.
## Como cai no ENEM
Escolher entre soro e vacina numa situação, interpretar gráficos de resposta imune (primária e secundária) e discutir campanhas de vacinação.
## Erros comuns
- Dizer que a vacina tem anticorpos (tem antígenos).
- Achar que o soro dá proteção duradoura.""", [["ycY8UGhpRqs", "Vacina e soro: principais diferenças (Biologia com o Tubarão)"], ["DhYJu96eO14", "Vacina e soro no Enem (Brasil Escola)"]])

D["Parasitologia"] = ("""## Ideia central
Parasitologia estuda as doenças causadas por organismos que vivem às custas de outro. No Brasil, várias estão ligadas à **falta de saneamento** e ao controle de **vetores**. A prevenção sempre depende de como a doença é transmitida.
## Agentes e doenças que mais caem
- **Vírus**: dengue, zika, chikungunya e febre amarela (transmitidas pelo mosquito *Aedes aegypti*), gripe, sarampo, HIV.
- **Bactérias**: tuberculose, cólera, leptospirose (urina de rato em enchentes), tétano.
- **Protozoários**: malária, doença de Chagas, leishmaniose, amebíase, giardíase.
- **Vermes**: esquistossomose, ascaridíase (lombriga), teníase, ancilostomose (amarelão).
## Ciclos importantes
- **Dengue**: vírus transmitido pela picada da fêmea do *Aedes aegypti*, que se reproduz em água parada. Prevenção: eliminar criadouros.
- **Malária**: protozoário *Plasmodium*, transmitido pelo mosquito *Anopheles* (mosquito-prego), comum na Amazônia. Prevenção: mosquiteiros, repelentes, controle do mosquito.
- **Doença de Chagas**: protozoário *Trypanosoma cruzi*, transmitido pelas fezes do **barbeiro**, que vive em frestas de casas de pau a pique, ou por alimentos contaminados (caldo de cana, açaí). Prevenção: melhorar moradias, higiene dos alimentos.
- **Esquistossomose**: verme *Schistosoma mansoni*. Ovos saem nas fezes, larvas se desenvolvem no **caramujo** e penetram a pele de quem entra em água contaminada. Prevenção: saneamento básico e evitar banho em lagoas suspeitas.
## Prevenção por tipo de transmissão
- Por vetor: controlar o inseto.
- Por água e alimentos: saneamento, água tratada, higiene.
- Pela pele em água: saneamento e evitar contato.
## Exemplo resolvido
> Numa cidade, os casos de esquistossomose caem após a construção de rede de esgoto. Motivo: os ovos deixam de chegar às lagoas e os caramujos não se infectam.
## Como cai no ENEM
Associar doença, agente e transmissão; propor a medida de prevenção mais eficaz.
## Erros comuns
- Achar que antibiótico trata dengue (é vírus).
- Confundir o vetor (transmite) com o agente (causa).""", [["nc2Z5e85x7o", "As doenças que mais caem no ENEM (Prof. Paulo Jubilut)"], ["oyPxXKnwiq8", "Revisão ENEM: viroses, bacterioses, parasitoses e vacinas (Descomplica)"]])

D["Biotecnologia e bioética"] = ("""## Ideia central
Biotecnologia é o uso de seres vivos ou de suas moléculas para produzir algo útil: remédios, alimentos, diagnósticos. A **engenharia genética** permite cortar e colar DNA entre espécies. A **bioética** discute os limites dessas técnicas.
## Técnicas principais
- **DNA recombinante e transgênicos**: um gene de uma espécie é inserido em outra. Exemplo clássico: bactérias com o gene humano da **insulina**, que passaram a produzir o hormônio para diabéticos. Plantas transgênicas resistentes a pragas ou a herbicidas.
- **Clonagem**: produzir um indivíduo geneticamente idêntico a outro. A ovelha **Dolly** (1996) foi clonada transferindo o núcleo de uma célula adulta para um óvulo sem núcleo. Na natureza, gêmeos idênticos e plantas por estaquia também são clones.
- **Células-tronco**: células capazes de se transformar em outros tipos de célula. As **embrionárias** viram qualquer tecido; as **adultas** (medula óssea, cordão umbilical) têm capacidade mais limitada. Prometem tratar lesões e doenças degenerativas.
- **PCR**: multiplica um trecho de DNA milhões de vezes, usado em testes (inclusive de covid).
- **DNA fingerprint**: compara regiões do DNA que variam entre pessoas. Usado em **teste de paternidade** (o filho tem metade do DNA de cada pai) e em perícia criminal.
## Questões éticas
- Transgênicos: benefícios (produtividade, menos agrotóxico) x riscos (impacto ambiental, dependência de sementes de grandes empresas). No Brasil, devem ser rotulados.
- Células-tronco embrionárias: uso de embriões gera debate moral.
- Clonagem humana reprodutiva: proibida em muitos países.
- Privacidade genética: quem pode ter acesso ao seu DNA?
## Exemplo resolvido
> Num teste de paternidade, as bandas de DNA da criança que não vêm da mãe precisam aparecer no suposto pai. Se várias não aparecem, ele não é o pai biológico.
## Como cai no ENEM
Explicar como uma técnica funciona, interpretar um teste de DNA ou avaliar riscos e benefícios de uma biotecnologia.
## Erros comuns
- Achar que clone tem a mesma idade ou memória do original.
- Confundir transgênico com qualquer alimento modificado por cruzamento.""", [["Jr-OP0kEwG0", "Biotecnologia no ENEM: revisão completa"], ["3eN_rcUZpsg", "Biotecnologia para o ENEM: clonagem, transgênicos e DNA"]])

D["Conceitos básicos em Ecologia e dinâmica de populações"] = ("""## Ideia central
Ecologia estuda as relações dos seres vivos entre si e com o ambiente. Para entender qualquer questão ambiental, é preciso dominar alguns conceitos e saber como as populações crescem e interagem.
## Conceitos básicos
- **População**: indivíduos da mesma espécie, num mesmo lugar e tempo.
- **Comunidade**: todas as populações de um lugar.
- **Ecossistema**: comunidade + ambiente físico (água, solo, clima).
- **Habitat**: o "endereço" da espécie, onde ela vive.
- **Nicho ecológico**: a "profissão": o que come, quando age, como se relaciona.
## Crescimento populacional
- **Potencial biótico**: crescimento sem limites, curva em J (exponencial).
- **Resistência do meio**: falta de alimento, espaço, predadores e doenças limitam o crescimento.
- **Capacidade de suporte**: o tamanho máximo que o ambiente sustenta. A curva real tem forma de S e se estabiliza.
- Taxas: natalidade e imigração aumentam a população; mortalidade e emigração diminuem.
## Relações ecológicas
Harmônicas (ninguém é prejudicado):
- **Mutualismo**: ambos ganham e dependem um do outro (líquen = alga + fungo).
- **Comensalismo**: um ganha, o outro não se importa (rêmora e tubarão).
- Sociedade e colônia (abelhas, corais).
Desarmônicas (alguém é prejudicado):
- **Predação**: um mata e come o outro.
- **Parasitismo**: um vive às custas do outro, geralmente sem matá-lo logo.
- **Competição**: disputa pelo mesmo recurso (dentro da espécie ou entre espécies).
- Amensalismo: um libera substâncias que prejudicam o outro.
## Exemplo resolvido
> Em um gráfico, a população de lebres sobe e, logo depois, a de linces sobe; quando as lebres caem, os linces caem também. É uma relação predador-presa: os ciclos se alternam com atraso.
## Como cai no ENEM
Interpretar curvas de crescimento, explicar o efeito de introduzir uma espécie exótica ou identificar a relação ecológica num texto.
## Erros comuns
- Confundir habitat com nicho.
- Achar que a curva em J acontece para sempre na natureza.""", [["AY7rrPmcH90", "As 5 relações ecológicas que mais caem no ENEM (Prof. Paulo Jubilut)"], ["D7TCvCyAbEg", "Dinâmica populacional (Biologia do zero)"]])

D["Conceito básico da física"] = ("""## Ideia central
Física estuda os fenômenos naturais e os descreve com **grandezas** que podem ser medidas. Antes de qualquer fórmula, é preciso saber que tipo de grandeza se mede e em que unidade.
## Grandezas escalares e vetoriais
- **Escalar**: fica completa com número e unidade. Massa (5 kg), tempo (10 s), temperatura (30 °C), energia.
- **Vetorial**: precisa também de **direção e sentido**. Velocidade, aceleração, força, deslocamento.
"Andei 3 km" não diz onde você foi parar; "andei 3 km para o norte" diz.
## Sistema Internacional (SI)
- Comprimento: metro (m). Massa: quilograma (kg). Tempo: segundo (s).
- Temperatura: kelvin (K). Corrente elétrica: ampère (A).
- Derivadas: velocidade (m/s), força (newton, N), energia (joule, J), potência (watt, W).
## Prefixos
quilo (k) = 10³, mega (M) = 10⁶, giga (G) = 10⁹; centi (c) = 10⁻², mili (m) = 10⁻³, micro (μ) = 10⁻⁶, nano (n) = 10⁻⁹.
## Conversões que mais caem
- **km/h para m/s**: divide por 3,6. **m/s para km/h**: multiplica por 3,6. (72 km/h = 20 m/s.)
- 1 h = 60 min = 3 600 s.
- 1 m = 100 cm; 1 km = 1 000 m.
- 1 m³ = 1 000 L; 1 L = 1 000 mL = 1 000 cm³.
## Notação científica
Número entre 1 e 10 vezes potência de 10: 300 000 000 m/s = 3 × 10⁸ m/s.
## Exemplo resolvido
> Um carro a 108 km/h. Em m/s: 108 ÷ 3,6 = 30 m/s. Em 2 s ele percorre 60 m, o que ajuda a entender a distância de frenagem.
## Como cai no ENEM
Quase toda questão de física exige converter unidades antes de calcular. Também aparecem rótulos (kWh, mAh) e escalas de medida.
## Erros comuns
- Misturar km/h com metros e segundos na mesma conta.
- Tratar força como escalar e somar sem considerar a direção.""", [["gZcebRl0AR8", "Grandezas vetoriais x escalares (Prof. Boaro)"], ["yxb9hX_6JFg", "Grandezas físicas: conversão de unidades"]])

D["Análise Dimensional"] = ("""## Ideia central
Análise dimensional verifica se uma fórmula faz sentido olhando só as **unidades**. Se do lado esquerdo há metros, do direito também precisa haver metros. É um jeito rápido de conferir contas e eliminar alternativas.
## Grandezas fundamentais e dimensões
- Comprimento: [L] (metro).
- Massa: [M] (quilograma).
- Tempo: [T] (segundo).
Todas as outras são combinações:
- Velocidade = distância/tempo → [L][T]⁻¹ (m/s).
- Aceleração → [L][T]⁻² (m/s²).
- Força = massa × aceleração → [M][L][T]⁻² (N = kg·m/s²).
- Energia = força × distância → [M][L]²[T]⁻² (J = kg·m²/s²).
- Potência = energia/tempo → [M][L]²[T]⁻³ (W = J/s).
## Regras
1. Só se soma ou subtrai grandezas de **mesma dimensão** (não dá para somar metros com segundos).
2. Os dois lados de uma igualdade têm a mesma dimensão.
3. Números puros (2, π, ½) não têm dimensão.
## Ordem de grandeza
É a potência de 10 mais próxima do valor. Serve para estimativas: a população do Brasil (cerca de 2 × 10⁸) tem ordem de grandeza 10⁸. Regra prática: se o número em notação científica for maior que cerca de 3,16, arredonde a potência para cima.
## Exemplo resolvido
> A fórmula da energia cinética é E = m·v²/2. Confira: [M]·([L][T]⁻¹)² = [M][L]²[T]⁻², que é a dimensão de energia. Se alguém escrevesse E = m·v/2, daria [M][L][T]⁻¹, que é quantidade de movimento, não energia. A fórmula estaria errada.
## Como cai no ENEM
Descobrir a unidade de uma constante, conferir qual fórmula é coerente ou fazer estimativas de ordem de grandeza (gotas num oceano, batimentos numa vida).
## Erros comuns
- Esquecer que kWh é unidade de energia, não de potência.
- Achar que análise dimensional confere os números (ela confere só as unidades).""", [["z0kCk9DKmGs", "Análise dimensional, ordem de grandeza e SI (Prof. Boaro)"], ["3gH4BNBKyHk", "Análise dimensional e previsão de fórmulas (Prof. Boaro)"]])

D["Energia, trabalho e potência"] = ("""## Ideia central
Energia é a capacidade de realizar trabalho. Ela não se cria nem se destrói: **se transforma**. É um dos temas que mais caem no ENEM, quase sempre ligado ao dia a dia (usinas, carros, conta de luz).
## Formas de energia mecânica
- **Cinética** (movimento): Ec = m·v²/2.
- **Potencial gravitacional** (altura): Ep = m·g·h.
- **Potencial elástica** (mola): Ee = k·x²/2.
Unidade no SI: joule (J).
## Conservação da energia mecânica
Sem atrito, a energia mecânica total (Ec + Ep) se mantém. Uma bola que cai troca altura por velocidade: m·g·h = m·v²/2, então v = √(2·g·h). Com atrito, parte vira calor e som.
## Trabalho
Trabalho é a energia transferida por uma força ao longo de um deslocamento: τ = F·d·cos θ. O trabalho total é igual à variação da energia cinética.
## Potência e rendimento
- **Potência** = energia/tempo (P = E/t). Unidade: watt (W) = J/s.
- **Rendimento** = energia útil/energia total. Nenhuma máquina tem 100%: parte se perde como calor.
## Energia elétrica e conta de luz
E = P·t. Em kWh: potência em quilowatts vezes horas de uso.
Um chuveiro de 5 000 W (5 kW) ligado 20 min por dia (1/3 h): 5 × 1/3 ≈ 1,67 kWh por dia, cerca de 50 kWh por mês.
## Exemplo resolvido
> Uma pedra de 2 kg cai de 5 m (g = 10 m/s²), sem atrito. Ep = 2 × 10 × 5 = 100 J. Ao chegar ao chão, essa energia virou cinética: 100 = 2·v²/2, então v = 10 m/s.
## Como cai no ENEM
Transformações de energia em usinas (hidrelétrica: potencial → cinética → elétrica), cálculo de consumo em kWh, rendimento de motores e lâmpadas.
## Erros comuns
- Confundir potência (W) com energia (J ou kWh).
- Esquecer de converter minutos em horas no cálculo do kWh.""", [["s6fdKd4oPX4", "Potência e energia mecânica para o ENEM (Prof. Boaro)"], ["MhaGUBcAy-Y", "Trabalho e energia mecânica: teoria e exercícios (Prof. Boaro)"]])

D["Termometria"] = ("""## Ideia central
Termometria estuda como medir a **temperatura**. Antes de tudo, é preciso separar dois conceitos que o senso comum mistura: **calor** e **temperatura**.
## Calor x temperatura
- **Temperatura**: mede o grau de agitação das partículas de um corpo. É uma propriedade do corpo.
- **Calor**: energia térmica **em trânsito**, que passa espontaneamente do corpo mais quente para o mais frio.
Um corpo não "tem" calor; ele tem temperatura e troca calor. "Está calor" é linguagem do dia a dia, não da física.
## Equilíbrio térmico
Dois corpos em contato trocam calor até ficarem com a **mesma temperatura**. É por isso que o termômetro funciona: ele entra em equilíbrio com o corpo e mostra a temperatura dele.
## Escalas termométricas
- **Celsius (°C)**: gelo fundente = 0 °C; água fervendo = 100 °C (ao nível do mar).
- **Fahrenheit (°F)**: gelo = 32 °F; água fervendo = 212 °F. Usada nos EUA.
- **Kelvin (K)**: escala absoluta do SI. 0 K é o **zero absoluto**, a menor temperatura possível. Gelo = 273 K; água fervendo = 373 K. Não usa grau nem valores negativos.
## Conversões
- C/5 = (F − 32)/9 = (K − 273)/5.
- Kelvin: K = C + 273.
- Variações: uma variação de 1 °C = 1 K = 1,8 °F.
## Exemplo resolvido
> Um turista vê 86 °F num termômetro. C/5 = (86 − 32)/9 → C/5 = 6 → C = 30 °C. Um dia quente.
## Como cai no ENEM
Conversão entre escalas (febre em °F, temperatura de um forno), interpretação de equilíbrio térmico e a diferença entre calor e temperatura em situações do cotidiano.
## Erros comuns
- Dizer que um cobertor "dá calor": ele isola e reduz a perda do calor do corpo.
- Converter variações como se fossem temperaturas (somar 273 a uma variação).""", [["QUvmXOY2WvI", "Termologia: conceitos fundamentais (Prof. Boaro)"], ["oGgzaSG5wjI", "Escalas termométricas e dilatação térmica (Prof. Boaro)"]])

D["Dilatometria"] = ("""## Ideia central
Quase todos os materiais **aumentam de tamanho quando esquentam** e diminuem quando esfriam. Com mais temperatura, as partículas vibram mais e se afastam. Isso explica juntas em pontes, trilhos e calçadas.
## Fórmulas
- **Linear** (uma dimensão: fios, trilhos, barras): ΔL = L₀·α·ΔT.
- **Superficial** (área: chapas): ΔA = A₀·β·ΔT, com β = 2α.
- **Volumétrica** (volume: líquidos, sólidos): ΔV = V₀·γ·ΔT, com γ = 3α.
α é o coeficiente de dilatação linear, típico de cada material (unidade: °C⁻¹).
## Aplicações
- **Juntas de dilatação** em pontes, viadutos e trilhos: espaços que deixam o material crescer sem trincar ou entortar.
- **Lâmina bimetálica**: dois metais com α diferentes, colados. Ao esquentar, entorta para o lado do que dilata menos. É usada em termostatos e ferros de passar.
- Tampa de vidro emperrada: água quente na tampa metálica faz o metal dilatar mais que o vidro e soltar.
- Fios de alta tensão ficam mais "barrigudos" no verão.
## Dilatação dos líquidos
O líquido dilata mais que o recipiente. Por isso o tanque de combustível cheio pode transbordar num dia quente (dilatação aparente).
## Comportamento anômalo da água
Entre **0 °C e 4 °C**, a água **diminui** de volume ao esquentar. Sua densidade é máxima a 4 °C. Consequências:
- O gelo é menos denso que a água e **boia**.
- Lagos congelam só na superfície; embaixo a água fica a cerca de 4 °C e a vida aquática sobrevive.
- Garrafas cheias de água estouram no congelador.
## Exemplo resolvido
> Um trilho de aço de 10 m (α = 1,2 × 10⁻⁵ °C⁻¹) aquece de 10 °C para 40 °C. ΔL = 10 × 1,2 × 10⁻⁵ × 30 = 0,0036 m = 3,6 mm. Sem folga, o trilho entortaria.
## Como cai no ENEM
Explicar juntas de dilatação, lâminas bimetálicas, o gelo boiando e calcular a dilatação de um material.
## Erros comuns
- Esquecer que β = 2α e γ = 3α.
- Achar que a água se comporta como os outros líquidos perto de 0 °C.""", [["ffpogGrWyFY", "Dilatação térmica para o ENEM (Prof. Boaro)"], ["9ETlFtspCTI", "Experiência: a esfera que cresce no fogo (Prof. Boaro)"]])

D["Termodinâmica"] = ("""## Ideia central
Termodinâmica estuda as trocas entre **calor e trabalho**, principalmente em gases. Explica motores de carro, usinas térmicas e geladeiras, e por que nenhuma máquina aproveita toda a energia que recebe.
## 1ª lei da termodinâmica
É a conservação da energia: **Q = τ + ΔU**.
- Q: calor trocado (positivo se o gás recebe).
- τ: trabalho (positivo se o gás se expande e empurra algo).
- ΔU: variação da energia interna (ligada à temperatura do gás).
Se o gás recebe 100 J de calor e realiza 60 J de trabalho, sua energia interna aumenta 40 J (ele esquenta).
## Transformações especiais
- Isotérmica (temperatura constante): ΔU = 0, então Q = τ.
- Isobárica (pressão constante): τ = p·ΔV.
- Isovolumétrica (volume constante): τ = 0, então Q = ΔU.
- Adiabática (sem troca de calor): Q = 0. Compressão rápida esquenta o gás (bomba de bicicleta).
## Máquinas térmicas
Recebem calor de uma **fonte quente** (Q₁), transformam parte em **trabalho** (τ) e rejeitam o resto para uma **fonte fria** (Q₂): τ = Q₁ − Q₂.
**Rendimento**: η = τ/Q₁ = 1 − Q₂/Q₁. O máximo teórico é o do ciclo de **Carnot**: η = 1 − T_fria/T_quente (temperaturas em kelvin).
## 2ª lei da termodinâmica
- O calor passa **espontaneamente** do quente para o frio, nunca o contrário.
- Nenhuma máquina térmica transforma 100% do calor em trabalho: sempre há perda para a fonte fria.
## Geladeira
Faz o contrário de um motor: retira calor de dentro (frio) e joga para fora (quente), mas só **gastando trabalho** (energia elétrica do compressor). Por isso a parte de trás esquenta.
## Exemplo resolvido
> Um motor recebe 1 000 J de calor por ciclo e rejeita 700 J. Trabalho: 300 J. Rendimento: 300/1 000 = 30%. Os 70% restantes viram calor no ambiente.
## Como cai no ENEM
Rendimento de motores e usinas, funcionamento da geladeira, aplicação da 1ª lei e por que não existe moto-perpétuo.
## Erros comuns
- Usar temperatura em °C no rendimento de Carnot (tem que ser kelvin).
- Achar que a geladeira "produz frio": ela retira calor.""", [["0HYKoSEDG_A", "1ª lei da termodinâmica (Prof. Boaro)"], ["utRovTzYL18", "Termodinâmica, parte 2 (Prof. Boaro)"]])

D["Óptica (espelhos, lentes)"] = ("""## Ideia central
Óptica estuda o comportamento da **luz**: como ela se reflete, se desvia e forma imagens. Explica espelhos, lentes, óculos, câmeras e o próprio olho humano.
## Reflexão e refração
- **Reflexão**: a luz bate numa superfície e volta. O ângulo de incidência é igual ao de reflexão.
- **Refração**: a luz muda de velocidade ao passar de um meio para outro (ar → água) e, se chegar inclinada, muda de direção. Por isso o canudo parece "quebrado" no copo e a piscina parece mais rasa. O arco-íris vem da refração e dispersão da luz nas gotas de chuva.
## Espelhos
- **Plano**: imagem do mesmo tamanho, direita, à mesma distância atrás do espelho, e invertida da esquerda para a direita (por isso "AMBULÂNCIA" é escrito ao contrário nas viaturas).
- **Côncavo** (curvado para dentro): pode ampliar (espelho de maquiagem, de dentista) ou concentrar luz (fogão solar, farol).
- **Convexo** (curvado para fora): imagem menor e direita, com campo de visão maior. Retrovisores de moto, espelhos de garagem e de ônibus.
## Lentes
- **Convergentes** (bordas finas): concentram a luz. Lupa, câmera, projetor, correção da hipermetropia.
- **Divergentes** (bordas grossas): espalham a luz. Correção da miopia.
- Vergência (grau) = 1/f, em dioptrias ("graus"), com f em metros.
## O olho e os defeitos da visão
O cristalino é uma lente convergente que forma a imagem na retina.
- **Miopia**: olho alongado; a imagem se forma **antes** da retina. Dificuldade de ver de longe. Lente **divergente**.
- **Hipermetropia**: olho curto; imagem **depois** da retina. Dificuldade de ver de perto. Lente **convergente**.
- **Presbiopia** (vista cansada): o cristalino perde elasticidade com a idade. Lente convergente para leitura.
- **Astigmatismo**: córnea irregular. Lente cilíndrica.
## Exemplo resolvido
> Uma pessoa enxerga bem o livro, mas não lê a placa do ônibus. É míope: precisa de lente divergente.
## Como cai no ENEM
Escolher espelho ou lente para uma função, explicar fenômenos de refração e relacionar defeitos da visão com lentes.
## Erros comuns
- Trocar as lentes da miopia e da hipermetropia.
- Achar que espelho convexo aumenta a imagem.""", [["Kp_J_jhv5LI", "Revisão de óptica para o ENEM: teoria e exercícios (Prof. Boaro)"], ["CJ08cirBZkI", "Como funciona o olho humano: óptica da visão (Prof. Boaro)"]])

D["Física moderna (relatividade, radioatividade)"] = ("""## Ideia central
Física moderna é a física do século XX: o mundo do muito pequeno (átomos, núcleos) e do muito rápido (perto da velocidade da luz). No ENEM, o foco está em **radioatividade, energia nuclear e efeito fotoelétrico**, sempre ligados a usos e riscos.
## Radiações
Núcleos instáveis emitem radiação para ficar estáveis.
- **Alfa (α)**: 2 prótons e 2 nêutrons. Pouco penetrante: uma folha de papel barra. Perigosa se ingerida.
- **Beta (β)**: elétron emitido pelo núcleo. Atravessa papel, é barrada por alumínio.
- **Gama (γ)**: onda eletromagnética de alta energia. Muito penetrante: exige chumbo ou concreto grosso.
## Meia-vida
Tempo para **metade** dos núcleos radioativos de uma amostra decair. Depois de 1 meia-vida resta 1/2; de 2, resta 1/4; de 3, resta 1/8. O carbono-14 (meia-vida de cerca de 5 730 anos) é usado para datar fósseis e objetos antigos.
## Fissão e fusão
- **Fissão**: um núcleo pesado (urânio-235) é quebrado por um nêutron, liberando energia e mais nêutrons (reação em cadeia). Usinas nucleares como Angra e bombas atômicas.
- **Fusão**: núcleos leves (hidrogênio) se unem formando hélio. Libera ainda mais energia. É o que acontece no **Sol**.
## Efeito fotoelétrico
Luz incidindo num metal pode arrancar elétrons, mas só se a **frequência** for alta o suficiente; aumentar a intensidade de uma luz de baixa frequência não adianta. Einstein explicou isso tratando a luz como pacotes de energia (**fótons**), com E = h·f. Aplicações: células fotoelétricas, portas automáticas, sensores, base dos painéis solares.
## Relatividade (o essencial)
A velocidade da luz no vácuo é a mesma para todos (cerca de 300 000 km/s) e nada viaja mais rápido. Massa e energia se equivalem: **E = m·c²**, que explica a enorme energia das reações nucleares.
## Usos e cuidados
Radioterapia e medicina nuclear (diagnóstico e tratamento de câncer), esterilização de alimentos e materiais, raios X. Cuidados: tempo curto de exposição, distância e blindagem. O acidente de **Goiânia** (1987, césio-137) é exemplo de descarte errado.
## Exemplo resolvido
> Uma amostra de 80 g de um isótopo com meia-vida de 2 dias. Após 6 dias (3 meias-vidas): 80 → 40 → 20 → 10 g.
## Como cai no ENEM
Meia-vida, tipos de radiação e blindagem, prós e contras da energia nuclear, efeito fotoelétrico em sensores e placas solares.
## Erros comuns
- Achar que alimento irradiado fica radioativo (não fica).
- Achar que luz mais forte sempre arranca elétrons.""", [["aYwkmcyMwKQ", "Física moderna: efeito fotoelétrico e relatividade"], ["pygdhqfKHI8", "Revisão ENEM: radioatividade"]])

D["Matéria e suas transformações"] = ("""## Ideia central
**Matéria** é tudo o que tem massa e ocupa espaço. Ela pode mudar de forma (transformação física) ou virar outra substância (transformação química). Saber diferenciar as duas é a base de toda a química.
## Fenômenos físicos e químicos
- **Físico**: a substância continua a mesma. Derreter gelo, quebrar vidro, dissolver açúcar na água, amassar papel.
- **Químico**: surgem substâncias novas, com outras propriedades. Queimar papel, enferrujar ferro, cozinhar um ovo, fermentar a massa do pão, digerir alimentos.
Pistas de transformação química: liberação de gás, mudança de cor, formação de sólido (precipitado), produção de luz ou calor. São pistas, não provas: é preciso verificar se surgiu uma substância nova.
## Estados físicos
- **Sólido**: forma e volume fixos; partículas organizadas e próximas.
- **Líquido**: volume fixo, forma do recipiente.
- **Gasoso**: forma e volume variáveis; partículas afastadas e agitadas.
## Mudanças de estado
- Fusão (sólido → líquido) e solidificação (líquido → sólido).
- Vaporização (líquido → gás) e condensação ou liquefação (gás → líquido). A vaporização pode ser evaporação (lenta, na superfície), ebulição (rápida, em todo o líquido) ou calefação (brusca).
- Sublimação (sólido → gás direto: naftalina, gelo-seco) e ressublimação.
Durante a mudança de estado de uma substância pura, a **temperatura fica constante**.
## Propriedades da matéria
- Gerais: massa, volume (todas as matérias têm).
- Específicas (identificam a substância): ponto de fusão, ponto de ebulição, **densidade** (d = m/V). O óleo boia na água porque é menos denso.
## Exemplo resolvido
> Gelo-seco (CO₂ sólido) "solta fumaça" numa festa. É sublimação, um fenômeno físico: o CO₂ continua sendo CO₂, só passou para gás.
## Como cai no ENEM
Classificar fenômenos do cotidiano, interpretar curvas de aquecimento e usar densidade para separar ou identificar materiais.
## Erros comuns
- Achar que dissolver é transformação química.
- Achar que a "fumaça" da chaleira é vapor (é gotículas de água já condensada).""", [["n6lcjSneAWM", "Fenômenos físicos e químicos: aula completa (Olhar Químico)"], ["XnxvVOK_-PM", "Estados físicos da matéria: guia para o ENEM"]])

D["Química geral (matéria, substâncias, misturas)"] = ("""## Ideia central
Quase nada na natureza é puro: ar, água do mar, petróleo e sangue são **misturas**. A química precisa saber reconhecê-las e **separar seus componentes**, o que aparece no ENEM em tratamento de água, refino de petróleo e reciclagem.
## Substância pura x mistura
- **Substância pura**: um só componente, com propriedades constantes. Simples (um só elemento: O₂, Fe) ou composta (dois ou mais elementos: H₂O, NaCl).
- **Mistura**: dois ou mais componentes.
  - **Homogênea** (solução): uma só fase, aspecto uniforme. Água com sal, ar, álcool 70%, ligas metálicas.
  - **Heterogênea**: duas ou mais fases visíveis. Água e óleo, areia e água, granito.
## Gráficos de mudança de estado
- Substância pura: **dois patamares** (fusão e ebulição com temperatura constante).
- Mistura comum: temperatura varia durante as mudanças, sem patamares.
- Exceções: mistura eutética (fusão constante) e azeotrópica (ebulição constante).
## Separação de misturas heterogêneas
- **Filtração**: sólido de líquido (coar café, filtro de água).
- **Decantação**: deixar o mais denso assentar (água e areia); funil de separação para líquidos imiscíveis (água e óleo).
- **Centrifugação**: acelera a decantação (separar componentes do sangue, lavadora de roupa).
- **Peneiração**, **catação**, **separação magnética** (ferro com ímã), **flotação**.
## Separação de misturas homogêneas
- **Destilação simples**: sólido dissolvido em líquido (água do mar → água doce). O líquido evapora e é condensado.
- **Destilação fracionada**: líquidos com pontos de ebulição diferentes (refino do **petróleo**, separação do ar líquido).
- **Evaporação**: obter o sólido (sal nas salinas).
- **Cromatografia**: separar pigmentos.
## Tratamento de água
Coagulação e floculação → decantação → filtração → desinfecção com cloro → fluoretação.
## Exemplo resolvido
> Para obter água potável de água do mar num barco, o processo adequado é a destilação simples: a água evapora, o sal fica, e o vapor condensado é água doce.
## Como cai no ENEM
Escolher o método de separação para uma situação real, interpretar gráficos de aquecimento e as etapas do tratamento de água.
## Erros comuns
- Achar que filtração separa sal da água (sal dissolvido passa pelo filtro).
- Confundir substância composta com mistura.""", [["1yc9Fhykk4I", "Substâncias puras e misturas"], ["-oBzojZSxI4", "Separação de misturas no Enem (Brasil Escola)"]])

D["Atomística"] = ("""## Ideia central
O átomo é a unidade que forma toda a matéria. Ninguém o vê diretamente: os **modelos atômicos** foram sendo construídos e corrigidos conforme novos experimentos mostravam o que o modelo anterior não explicava.
## Evolução dos modelos
- **Dalton** (1808): esfera maciça, indivisível e indestrutível ("bola de bilhar"). Átomos de um mesmo elemento são iguais.
- **Thomson** (1897): descobre o **elétron**. Esfera positiva com elétrons espalhados ("pudim de passas").
- **Rutherford** (1911): bombardeia uma folha de ouro com partículas alfa. A maioria atravessa, poucas desviam. Conclusão: o átomo é quase todo **vazio**, com um **núcleo** pequeno, denso e positivo, e elétrons girando em volta (modelo planetário).
- **Bohr** (1913): os elétrons ficam em **camadas de energia** definidas. Ao receber energia, o elétron salta para uma camada mais externa; ao voltar, libera essa energia como **luz** de cor específica. Explica fogos de artifício, teste de chama e letreiros de neon.
- Modelo atual (quântico): o elétron é descrito por regiões de probabilidade (orbitais).
## Partículas e números
- **Prótons** (+, no núcleo), **nêutrons** (sem carga, no núcleo), **elétrons** (−, na eletrosfera).
- **Número atômico (Z)** = número de prótons. Define o elemento.
- **Número de massa (A)** = prótons + nêutrons. Nêutrons = A − Z.
- Átomo neutro: elétrons = prótons. Íons: cátion perdeu elétrons (+), ânion ganhou elétrons (−).
## Isótopos, isóbaros e isótonos
- **Isótopos**: mesmo Z, massas diferentes (carbono-12 e carbono-14). São o mesmo elemento.
- **Isóbaros**: mesmo A, Z diferente.
- **Isótonos**: mesmo número de nêutrons.
## Exemplo resolvido
> O sódio tem Z = 11 e A = 23. Prótons: 11; nêutrons: 23 − 11 = 12; elétrons (átomo neutro): 11. O íon Na⁺ tem 10 elétrons.
## Como cai no ENEM
Interpretar o experimento de Rutherford, explicar cores de fogos e lâmpadas pelo modelo de Bohr, usar isótopos em datação e medicina.
## Erros comuns
- Achar que o número de massa inclui elétrons.
- Achar que isótopos são elementos diferentes.""", [["5-fa4IKp5bU", "Modelos atômicos: tudo que você precisa saber (Toda Matéria)"], ["AQ-plldZnEc", "Modelos atômicos: atomística, aula 1"]])

D["Tabela periódica e ligações químicas"] = ("""## Ideia central
A tabela periódica organiza os elementos por **número atômico** e agrupa os que têm comportamento parecido. Pela posição de um elemento dá para prever que tipo de **ligação** ele faz e as propriedades da substância formada.
## Organização da tabela
- **Períodos** (linhas): número de camadas eletrônicas.
- **Famílias** (colunas): mesmo número de elétrons na última camada, propriedades parecidas.
  - 1: metais alcalinos (Na, K), muito reativos.
  - 2: alcalinoterrosos (Ca, Mg).
  - 17: halogênios (F, Cl).
  - 18: gases nobres (He, Ne, Ar), estáveis, quase não reagem.
- **Metais** à esquerda (maioria), **ametais** à direita, hidrogênio à parte.
- **Eletronegatividade** (tendência de atrair elétrons) cresce para a direita e para cima. O flúor é o mais eletronegativo.
## Regra do octeto
Os átomos tendem a ficar com 8 elétrons na última camada, como os gases nobres. Para isso, ganham, perdem ou compartilham elétrons.
## Tipos de ligação
- **Iônica**: metal + ametal. O metal **doa** elétrons (vira cátion) e o ametal **recebe** (vira ânion). Ex.: NaCl. Compostos sólidos, alto ponto de fusão, conduzem eletricidade **fundidos ou dissolvidos** em água.
- **Covalente**: ametal + ametal (ou H). Os átomos **compartilham** elétrons. Ex.: H₂O, CO₂, O₂. Formam moléculas; em geral pontos de fusão mais baixos e não conduzem eletricidade.
- **Metálica**: metal + metal. Cátions mergulhados num "mar de elétrons" livres. Explica brilho, maleabilidade e boa condução de calor e eletricidade.
## Polaridade e solubilidade
- Ligação polar: elétrons puxados para o átomo mais eletronegativo (H₂O).
- Molécula polar dissolve polar; apolar dissolve apolar: **"semelhante dissolve semelhante"**. Água (polar) dissolve sal e açúcar; óleo e gasolina (apolares) não se misturam com água. O sabão tem uma parte polar e outra apolar e por isso remove gordura.
## Exemplo resolvido
> O sal de cozinha não conduz eletricidade sólido, mas conduz dissolvido em água. Motivo: é iônico; na água, os íons Na⁺ e Cl⁻ ficam livres para se mover.
## Como cai no ENEM
Prever propriedades pela ligação, explicar solubilidade e a ação do sabão, interpretar a posição dos elementos na tabela.
## Erros comuns
- Achar que todo composto iônico conduz no estado sólido.
- Achar que a água dissolve qualquer coisa.""", [["ajcXyjmJs9s", "Ligação química: iônica, covalente, coordenada e metálica"], ["UR7mFWrnCPk", "Ligações iônica, covalente e metálica: resumo"]])

D["Reações químicas e balanceamento"] = ("""## Ideia central
Numa reação química, os átomos dos **reagentes** se reorganizam e formam **produtos**. Nenhum átomo some ou aparece: por isso a equação precisa ser **balanceada**.
## Lei de Lavoisier
"Na natureza, nada se cria, nada se perde, tudo se transforma." Em sistema fechado, a **massa dos reagentes é igual à massa dos produtos**. Se queimamos papel num sistema aberto, a massa parece diminuir porque gases (CO₂, vapor) escapam.
## Balanceamento por tentativas
Ajustar os **coeficientes** (números na frente das fórmulas) até que cada elemento tenha a mesma quantidade de átomos dos dois lados. Nunca se mudam os índices (números pequenos dentro da fórmula).
Ordem prática (regra "MACHO"): Metais, Ametais, Carbono, Hidrogênio, Oxigênio.
Exemplo: combustão do metano.
CH₄ + O₂ → CO₂ + H₂O (desbalanceada)
CH₄ + **2** O₂ → CO₂ + **2** H₂O
Confira: C: 1 = 1; H: 4 = 4; O: 4 = 2 + 2.
## Tipos de reação
- **Síntese** (adição): A + B → AB. Ex.: 2 H₂ + O₂ → 2 H₂O.
- **Decomposição** (análise): AB → A + B. Ex.: 2 H₂O₂ → 2 H₂O + O₂ (água oxigenada).
- **Simples troca**: A + BC → AC + B. Ex.: Zn + 2 HCl → ZnCl₂ + H₂.
- **Dupla troca**: AB + CD → AD + CB. Ex.: neutralização, ácido + base → sal + água: HCl + NaOH → NaCl + H₂O.
- **Combustão**: combustível + O₂ → CO₂ + H₂O + energia. Se faltar oxigênio, forma CO (monóxido de carbono, tóxico) e fuligem: combustão incompleta.
## Exemplo resolvido
> Balancear: Al + O₂ → Al₂O₃. Ajuste o O: 3 O₂ → 2 Al₂O₃ (6 O dos dois lados). Agora há 4 Al à direita: 4 Al. Resultado: 4 Al + 3 O₂ → 2 Al₂O₃.
## Como cai no ENEM
Balancear equações de combustão, fotossíntese ou processos industriais, aplicar a lei de Lavoisier e reconhecer o tipo de reação. É a base da estequiometria.
## Erros comuns
- Mudar o índice da fórmula em vez do coeficiente.
- Achar que a massa "some" quando um gás escapa.""", [["u7NSnN9UBB4", "Tipos de reação: síntese, decomposição, simples e dupla troca"], ["oOwYFsD3TRg", "Balanceamento pelo método das tentativas"]])

D["Eletroquímica"] = ("""## Ideia central
Eletroquímica estuda a relação entre **reações químicas e eletricidade**. Numa **pilha**, uma reação espontânea gera corrente elétrica. Na **eletrólise**, a corrente elétrica força uma reação que não aconteceria sozinha.
## Oxidação e redução
- **Oxidação**: perda de elétrons (o número de oxidação aumenta).
- **Redução**: ganho de elétrons (o número de oxidação diminui).
- **Agente redutor**: a espécie que se oxida (doa elétrons). **Agente oxidante**: a que se reduz (recebe).
As duas acontecem juntas: reações **redox**.
## Pilha (célula galvânica)
Exemplo clássico: pilha de Daniell, zinco e cobre.
- **Ânodo**: polo **negativo**, onde ocorre a **oxidação**. O zinco se desgasta: Zn → Zn²⁺ + 2e⁻.
- **Cátodo**: polo **positivo**, onde ocorre a **redução**. O cobre se deposita: Cu²⁺ + 2e⁻ → Cu.
- Os elétrons vão do ânodo para o cátodo pelo fio. A **ponte salina** fecha o circuito.
- Quem tem maior **potencial de redução** se reduz (cátodo). A ddp (voltagem) é a diferença entre os potenciais.
Baterias de celular (íon-lítio), de carro (chumbo-ácido) e pilhas comuns funcionam com esse princípio.
## Eletrólise
Usa uma fonte de energia para provocar uma reação não espontânea. Aplicações: obtenção de alumínio, cloro e soda cáustica; **galvanoplastia** (cobrir objetos com uma camada de metal: cromagem, folheados).
## Pilha x eletrólise
- Pilha: química → elétrica, espontânea, ânodo negativo.
- Eletrólise: elétrica → química, não espontânea, ânodo positivo.
Nos dois casos, **oxidação no ânodo e redução no cátodo**.
## Corrosão e proteção
A ferrugem é a oxidação do ferro com oxigênio e água. Proteções:
- Pintura e graxa (isolam o metal).
- **Galvanização**: cobrir o ferro com zinco.
- **Metal de sacrifício**: ligar um metal mais fácil de oxidar (zinco, magnésio) a cascos de navios e tubulações. Ele se oxida no lugar do ferro.
## Exemplo resolvido
> Num navio, placas de zinco são presas ao casco de aço. O zinco tem menor potencial de redução, então se oxida primeiro e protege o ferro. Precisa ser trocado de tempos em tempos.
## Como cai no ENEM
Identificar ânodo e cátodo, o metal que se desgasta, métodos contra corrosão e o descarte correto de pilhas e baterias (metais pesados).
## Erros comuns
- Achar que o ânodo é sempre positivo (na pilha é negativo).
- Confundir agente oxidante com a espécie que se oxida.""", [["WnwxTBiBoVU", "Pilha e eletrólise: aula completa"], ["qh7_pJ123C0", "Eletroquímica: pilhas e eletrólise em 10 minutos"]])

ARQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "conteudos-CN.json")
out = json.load(open(ARQ, encoding="utf-8"))
novos = [k for k in D if k not in out]
for k, v in D.items():
    out[k] = {"texto": v[0], "videos": v[1]}
json.dump(out, open(ARQ, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(D), "conteúdos CN escritos;", len(novos), "novos; total", len(out))

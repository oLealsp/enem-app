# Classificador v2: termos específicos + peso por raridade (IDF) + margem mínima.
import json,re,glob,unicodedata,math,collections
def norm(s):return unicodedata.normalize('NFD',(s or '').lower()).encode('ascii','ignore').decode()
T={
# ---------- MATEMÁTICA ----------
"Frações e operações fundamentais":"fracao|fracoes|numerador|denominador|mmc|mdc|minimo multiplo comum|maximo divisor comum|divisivel|divisores|multiplos de|numero primo|numeros primos|fatoracao em primos|resto da divisao",
"Razão, proporção e regra de três":"regra de tres|diretamente proporcional|inversamente proporcional|proporcionalmente|grandezas proporcionais|na razao de|na proporcao de|razao entre|proporcao entre|constante de proporcionalidade|divisao proporcional|km por litro|quilometros por litro|rendimento de|por litro|vazao|densidade demografica",
"Razão, escalas e gráficos":"escala de 1|escala 1|na escala|em escala|maquete|planta baixa|distancia real|cm no mapa|centimetro no mapa|ampliacao|reducao de|grafico de setores|grafico de barras|grafico de linhas",
"Porcentagem e juros simples":"porcentagem|percentual|por cento|desconto de|acrescimo de|aumento de \\d|reajuste|juros simples|lucro de|prejuizo|\\d+ ?%",
"Juros compostos e financiamentos":"juros compostos|montante|capitalizacao|taxa de juros|ao mes|a\\.m\\.|financiamento|emprestimo|prestac|parcelas de|aplicacao financeira|investimento de r",
"Potenciação, radiciação e propriedades":"notacao cientifica|potencia de 10|potencias de 10|10\\^|raiz quadrada|raiz cubica|radiciacao|potenciacao|expoente|ordem de grandeza",
"Equações do 1º grau e manipulação algébrica":"equacao do primeiro grau|equacao do 1|sistema de equacoes|sistema linear|expressao algebrica|incognita|valor de x|produto notavel",
"Equação do 2º grau e inequações":"inequacao|desigualdade|equacao do segundo grau|equacao do 2|bhaskara|discriminante|raizes da equacao|no maximo|no minimo|pelo menos",
"Funções (afim, quadrática, exponencial, logarítmica)":"a partir do instante|em funcao do tempo|expressao|funcao|f\\(x\\)|f\\(t\\)|parabola|vertice da parabola|logaritmo|log |exponencial|grafico que representa|coeficiente angular|taxa de variacao|lei de formacao|em funcao d|custo fixo|valor maximo|valor minimo|ponto maximo|meia-vida|escala richter",
"Geometria espacial: volumes e sólidos":"volume|cilindr|cone|esfera|piramide|prisma|cubo|paralelepipedo|poliedro|planificacao|m3|cm3|capacidade de|litros|reservatorio|caixa d.agua|piscina|embalagem|vista superior|vista lateral|vista frontal|projecao ortogonal|solido|aresta|faces|vertices|recipiente|tanque|silo",
"Geometria plana: áreas e perímetros":"area|perimetro|circunferencia|circulo|raio de|diametro|trapezio|losango|hexagono|pentagono|octogono|poligono|metro quadrado|metros quadrados|m2|cm2|km2|hectare|piso|lajota|azulejo|ladrilho|cerca|terreno|quadrado|retangul|figura plana",
"__velho_geo":"area|perimetro|volume|cilindr|cone|esfera|piramide|prisma|cubo|paralelepipedo|poliedro|planificacao|circunferencia|circulo|raio de|diametro|trapezio|losango|hexagono|pentagono|octogono|poligono|metro quadrado|metros quadrados|m2|m3|cm3|cm2|capacidade de|litros de agua|reservatorio|vista superior|vista lateral|projecao ortogonal|solido|aresta|faces|vertices",
"Introdução à Geometria Plana":"angulo de \\d|angulos|graus|retas paralelas|perpendicular|bissetriz|rotacao de|giro de|simetria|eixo de simetria|plano cartesiano|coordenadas|translacao",
"Triângulos":"triangulo|hipotenusa|cateto|pitagoras|equilatero|isosceles|semelhanca de triangulos|triangulos semelhantes",
"Teorema de Tales":"teorema de tales|sombra|sombras|feixe de paralelas",
"Trigonometria básica":"seno|cosseno|tangente|trigonometr|radiano|angulo de inclinacao|inclinacao de|rampa",
"Análise combinatória":"de quantas maneiras|quantas maneiras|maneiras distintas|maneiras diferentes|modos distintos|modos diferentes|combinacoes possiveis|anagrama|permutac|arranjo|fatorial|combinac|principio multiplicativo|senhas|placas|quantos numeros|quantas possibilidades|possibilidades de",
"Probabilidade":"probabilidade|chance|ao acaso|aleatoriamente|sorteio|sortead|equiprovave|espaco amostral|evento",
"Estatística (média, mediana, moda, desvio padrão)":"media aritmetica|media das|media dos|media de|mediana|moda|desvio padrao|desvio-padrao|variancia|media ponderada|frequencia|histograma|boxplot|quartil|amplitude",
"Números inteiros, racionais, irracionais":"numero inteiro|numeros inteiros|numero racional|numeros irracionais|numero irracional|dizima|reta numerica|casas decimais|numero decimal|saldo negativo|negativo",
"Conjuntos e operações":"diagrama de venn|conjunto|conjuntos|uniao|intersecao|interseccao|ambos|apenas um|nenhum dos dois",
"Regra de três composta":"regra de tres composta|operarios|horas por dia|h por dia|horas diarias|trabalhando \\d+ horas|maquinas iguais|maquinas trabalhando|torneiras iguais",
# ---------- FÍSICA ----------
"Cinemática (MRU, MRUV)":"velocidade media|velocidade constante|aceleracao|km/h|m/s|movimento uniforme|movimento retilineo|queda livre|lancamento|trajetoria|deslocamento|velocidade escalar|velocidade angular|movimento circular|tempo de percurso|ultrapass|frenagem|tempo de reacao|velocimetro|radar",
"Dinâmica (leis de Newton)":"forca|atrito|inercia|lei de newton|leis de newton|tracao|forca normal|forca resultante|plano inclinado|polia|alavanca|torque|empuxo|pressao|hidrostatic|arquimedes|pascal|stevin|impulso|quantidade de movimento|colisao|mola|lei de hooke|gravitacion|orbita|satelite|kepler|peso de|densidade",
"Energia, trabalho e potência":"energia cinetica|energia potencial|energia mecanica|conservacao da energia|trabalho realizado|potencia de|potencia media|rendimento|kwh|quilowatt|watts|joules|eficiencia energetica|transformacao de energia|conversao de energia|usina",
"Termodinâmica":"termodinamic|maquina termica|ciclo de carnot|transformacao isotermica|isobaric|adiabatic|isovolumetric|gas ideal|energia interna|entropia|refrigerador|geladeira|motor a combustao|motores a combustao|segunda lei",
"Termometria":"termometro|escala termometrica|fahrenheit|kelvin|escala celsius|graus celsius",
"Calorimetria":"radiacao solar|variacao de temperatura|aquecimento|resfriamento|calor especifico|calor latente|capacidade termica|quantidade de calor|calorimetr|conducao termica|conveccao|irradiacao termica|isolante termico|condutividade termica|garrafa termica|troca de calor|trocas de calor|equilibrio termico|mudanca de estado|ebulicao|fusao do gelo",
"Dilatometria":"dilatacao|coeficiente de dilatacao|lamina bimetalica|bimetal|junta de dilatacao|dilata",
"Óptica (espelhos, lentes)":"espelho|lente|refracao da luz|reflexao da luz|indice de refracao|reflexao total|fibra optica|prisma|miopia|hipermetropia|astigmatismo|presbiopia|convergente|divergente|imagem virtual|imagem real|distancia focal|camara escura|camera escura|feixe de luz|raio de luz|raios de luz|cor do objeto|luz branca|arco-iris|dispersao da luz",
"Ondas e acústica":"onda|ondas|frequencia|comprimento de onda|amplitude|som|sonor|eco|ressonancia|efeito doppler|ultrassom|decibe|timbre|altura do som|hertz|hz|interferencia|difracao|vibra|corda|instrumento musical|radiacao eletromagnetica|micro-ondas|espectro eletromagnetico|antena|sinal de radio",
"Eletricidade e eletromagnetismo":"corrente eletrica|resistencia eletrica|resistor|circuito|tensao eletrica|voltagem|ddp|ohm|ampere|volts|carga eletrica|campo eletrico|campo magnetico|ima|imas|eletroima|inducao|transformador|gerador|motor eletrico|fusivel|disjuntor|curto-circuito|chuveiro eletrico|lampada|potencia eletrica|capacitor|eletrizac|para-raios|descarga eletrica|bobina|bussola|magnet|eletrico",
"Física moderna (relatividade, radioatividade)":"relatividade|einstein|radioativ|fissao|fusao nuclear|meia-vida|decaimento|efeito fotoeletrico|foton|quantic|particula alfa|particula beta|radiacao gama|raios gama|isotopo|energia nuclear|usina nuclear|reator|cesio|uranio|carbono-14|radiacao ionizante|raios x|raio x",
"Conceito básico da física":"notacao cientifica|ordem de grandeza|sistema internacional|algarismos significativos|grandeza vetorial|grandeza escalar|conversao de unidades",
"Análise Dimensional":"analise dimensional|dimensional|unidade de medida da constante|unidades no si",
# ---------- QUÍMICA ----------
"Eletroquímica":"pilha|bateria|eletrolise|anodo|catodo|potencial de reducao|potencial padrao|eletrodo|semirreac|ponte salina|galvaniz|galvanoplast|protecao catodica|metal de sacrificio|corrosao|ferrugem|celula a combustivel|celula combustivel",
"Tabela periódica e ligações químicas":"tabela periodica|ligacao ionica|ligacoes ionicas|ligacao covalente|ligacao metalica|eletronegativ|raio atomico|energia de ionizacao|geometria molecular|polaridade|polar|apolar|forcas intermoleculares|interacoes intermoleculares|ligacao de hidrogenio|ligacoes de hidrogenio|dipolo|van der waals|familia|halogenio|gas nobre|metais alcalinos",
"Reações químicas e balanceamento":"equacao quimica|balanceament|velocidade da reacao|velocidade de reacao|cinetica|catalisador|energia de ativacao|equilibrio quimico|le chatelier|constante de equilibrio|deslocamento do equilibrio|exotermic|endotermic|entalpia|lei de hess|calor de combustao|oxidacao|reducao|oxirreducao|numero de oxidacao|nox|agente oxidante|agente redutor",
"Atomística":"modelo atomico|dalton|thomson|rutherford|bohr|proton|neutron|eletron|numero atomico|numero de massa|isotopo|distribuicao eletronica|camada de valencia|nivel de energia|niveis de energia|teste de chama|emissao de luz|excitad",
"Matéria e suas transformações":"fenomeno quimico|fenomeno fisico|transformacao quimica|transformacao fisica|estados fisicos|estado fisico|mudanca de estado|sublimacao|lei de lavoisier|conservacao da massa|lei de proust",
"Química geral (matéria, substâncias, misturas)":"mistura|substancia pura|homogene|heterogene|separacao|filtracao|decantacao|destilacao|centrifugac|cromatografia|flotacao|cristalizacao|alotrop|coloide|emulsao|tratamento de agua|floculacao|coagulacao",
"Química físico-química (soluções, pH, concentração, estequiometria)":"concentracao|mol/l|mol por litro|molaridade|g/l|mg/l|ppm|diluicao|titulacao|solucao aquosa|soluto|solvente|ph|acido|acida|basic|alcalin|indicador|neutraliza|tampao|solubilidade|kps|estequiometr|massa molar|mol de|mols|quantidade de materia|reagente limitante|rendimento da reacao|pureza|propriedades coligativas|pressao osmotica|crioscop|ebulioscop|tonoscop",
"Química orgânica (funções, reações, hidrocarbonetos)":"organic|hidrocarboneto|alcano|alceno|alcino|aromatic|benzeno|alcool|aldeido|cetona|acido carboxilico|ester|eter|amina|amida|fenol|funcao organica|funcoes organicas|grupo funcional|cadeia carbonica|isomer|quiral|polimer|plastico|polietileno|pvc|nailon|nylon|poliester|borracha|sabao|sabões|detergente|saponifica|biodiesel|triglicer|acidos graxos|acido graxo|gordura|hidrogenacao|petroleo|gasolina|craqueamento|octanagem|etanol|metanol|metano|eteno|formula estrutural",
"Química ambiental (poluentes, água, solo)":"poluente|poluicao|chuva acida|efeito estufa|camada de ozonio|cfc|smog|inversao termica|material particulado|dioxido de enxofre|oxidos de nitrogenio|monoxido de carbono|metais pesados|mercurio|chumbo|cadmio|eutrofiza|chorume|aterro sanitario|lixao|esgoto|efluente|contaminac|agrotoxic|pesticida|fertilizante|derramamento|microplastic|reciclagem|descarte",
# ---------- BIOLOGIA ----------
"Genética e evolução":"gene|genes|genetic|alelo|cromossom|mendel|dominante|recessiv|heranca|hereditar|genotipo|fenotipo|heredograma|mutacao|mutacoes|evolucao|evolutiv|selecao natural|darwin|lamarck|especiacao|deriva genetica|ancestral|filogen|cladograma|fossil|fosseis|adaptacao|adaptativ|grupo sanguineo|tipo sanguineo|fator rh|daltonismo|hemofilia|sindrome de down|trissomia|aconselhamento genetico",
"Imunologia":"vacina|anticorpo|antigeno|sistema imun|imunidade|imunizac|imunolog|soro antiofidico|soroterapia|linfocito|leucocito|macrofago|hiv|aids|alergi|autoimun|celulas de defesa|resposta imune",
"Conceitos básicos em Ecologia e dinâmica de populações":"dinamica populacional|crescimento populacional|densidade populacional|capacidade de suporte|nicho ecologico|habitat|competicao|predacao|predador|presa|mutualismo|comensalismo|parasitismo|inquilinismo|protocooperacao|relacao ecologica|relacoes ecologicas|interacao ecologica|interacoes ecologicas|sucessao ecologica|especie invasora|especies invasoras|especie exotica|controle biologico|polinizador|polinizacao|dispersao de sementes",
"Ecologia (cadeias, ciclos, impactos)":"desmatamento|poluicao|agrotoxico|controle biologico|aquecimento global|efeito estufa|camada de ozonio|chuva acida|queimada|mata atlantica|cerrado|caatinga|amazonia|pantanal|recife|serrapilheira|especies nativas|especie nativa|impacto ambiental|impactos ambientais|preservacao|conservacao ambiental|unidade de conservacao|fragmentacao|corredor ecologico|cadeia alimentar|cadeias alimentares|teia alimentar|nivel trofico|niveis troficos|produtor|consumidor primario|consumidores|decompositor|ciclo do carbono|ciclo do nitrogenio|ciclo biogeoquimico|ciclo da agua|fixacao de nitrogenio|bacterias nitrificantes|piramide de|bioacumulac|magnificacao trofica|eutrofizac|biodiversidade|extincao|bioma|ecossistema|manguezal|desmatamento|fluxo de energia|biomassa|fitoplancton|plancton|bioindicador",
"Reinos dos seres vivos":"bacteria|bacterias|fungo|fungos|protozoario|alga|algas|briofita|pteridofita|gimnosperma|angiosperma|vertebrad|invertebrad|artropode|inseto|insetos|molusco|anelideo|platelminto|nematoide|equinoderm|cnidario|porifer|mamifero|aves|reptil|repteis|anfibio|peixe|planta|plantas|vegetal|vegetais|folha|raiz|caule|flor|flores|fruto|frutos|semente|germinac|estomato|estomatos|xilema|floema|fotoperiod|hormonio vegetal|auxina|liquen|taxonomia|classificacao biologica|virus",
"Biotecnologia e bioética":"genoma|genomas|inserindo genes|insercao de genes|biotecnolog|transgenic|clonagem|clone|celula-tronco|celulas-tronco|celulas tronco|engenharia genetica|dna recombinante|pcr|crispr|terapia genica|bioetica|geneticamente modificad|ogm|enzima de restricao|enzimas de restricao|plasmideo|sequenciamento|teste de dna|exame de dna|fertilizacao in vitro|melhoramento genetico|biorremediac|biodigestor|biogas|vacina de rna|rna mensageiro",
"Método Científico e Origem da Vida":"metodo cientifico|origem da vida|abiogenese|biogenese|geracao espontanea|miller|oparin|redi|pasteur|panspermia|coacervado|hipotese|experimento controle|grupo controle",
"Citologia (células, organelas, DNA/RNA)":"celula|celulas|celular|organela|mitocondri|cloroplast|ribossom|reticulo endoplasmatico|complexo golgiense|golgi|lisossom|vacuolo|membrana plasmatica|parede celular|citoplasma|nucleo celular|mitose|meiose|divisao celular|ciclo celular|dna|rna|transcricao|traducao|sintese proteica|sintese de proteinas|codon|aminoacido|proteina|enzima|atp|respiracao celular|fotossintese|fermentacao|glicolise|osmose|difusao|transporte ativo|cancer|tumor",
"Parasitologia":"parasit|verminose|malaria|dengue|chagas|esquistossom|leishmaniose|toxoplasm|ascaridiase|teniase|cisticercose|ancilostom|amarelao|giardiase|amebiase|filariose|zika|chikungunya|febre amarela|aedes|anopheles|barbeiro|plasmodium|trypanosoma|caramujo|hospedeiro|mosquito vetor|vetor da|vetores de doen|hepatite|tuberculose|colera|leptospirose|doenca infecciosa|doencas infecciosas|epidemia|pandemia|covid|coronavirus|saneamento basico",
"Fisiologia humana":"sistema digestorio|sistema respiratorio|sistema circulatorio|sistema cardiovascular|sistema nervoso|sistema endocrino|sistema excretor|sistema urinario|sistema reprodutor|coracao|pulmao|pulmoes|rim|rins|figado|pancreas|estomago|intestino|cerebro|neuronio|sinapse|neurotransmissor|hormonio|insulina|diabetes|glicemia|glicose no sangue|pressao arterial|hipertensao|hemacia|hemoglobina|plaqueta|anemia|musculo|muscular|ossos|tireoide|hipofise|hipotalamo|adrenalina|cortisol|melatonina|estrogenio|testosterona|progesterona|anticoncepcional|ciclo menstrual|ovulacao|gestacao|gravidez|placenta|espermatozoide|ovulo|fecundacao|digestao|vitamina|nutricional|nutrientes|obesidade|colesterol|retina|visao|audicao|urina|dialise|transplante|sangue|organismo humano|corpo humano|saude",
"A Ciência da Biologia":"niveis de organizacao|caracteristicas dos seres vivos|ramos da biologia",
"Água e sais minerais":"sais minerais|calcio|iodo|bocio|ferro na alimentacao|anemia ferropriva|osteoporose|desidratacao|soro caseiro|reidratacao|sodio",
}
# disciplina por assunto
tax=json.load(open('dados/taxonomia-mapa.json'))['areas']
ASD={}
for a,ds in tax.items():
    for d,l in ds.items():
        for c in l:ASD[c]=(a,d)
AMAP={'Linguagens':'LC','Ciências Humanas':'CH','Ciências da Natureza':'CN','Matemática':'MT'}
# Humanas e Linguagens reaproveitam o v1 (termos de lá são mais específicos), com ajustes
import classificar as v1
HUM={c:'|'.join(re.escape(v1.norm(w)) for w in ws) for c,ws in v1.K.items() if c in ASD and AMAP[ASD[c][0]] in('CH','LC')}
GENERIC_LC={"Interpretação de texto (narrativo, dissertativo, argumentativo)","Leitura de imagens, gráficos e tabelas","Linguagem verbal e não-verbal"}
T.update(HUM)
REG={c:[re.compile(r'(?<![a-z0-9])(?:'+p+')'+(r'(?![a-z])' if len(p)<=4 else '')) for p in pats.split('|') if p] for c,pats in T.items() if c in ASD and pats}
def textos(q):
    return norm(q.get('textoBase','')),norm(q.get('enunciado','')),' '.join(norm(a.get('texto','')) for a in q['alternativas'])
TRI=json.load(open('dados/tri.json'))
MTC={1:['Números inteiros, racionais, irracionais','Frações e operações fundamentais','Potenciação, radiciação e propriedades','Conjuntos e operações','Porcentagem e juros simples','Juros compostos e financiamentos','Análise combinatória'],
 2:['Introdução à Geometria Plana','Triângulos','Teorema de Tales','Geometria plana: áreas e perímetros','Geometria espacial: volumes e sólidos','Trigonometria básica'],
 3:['Razão, escalas e gráficos','Geometria plana: áreas e perímetros','Geometria espacial: volumes e sólidos','Razão, proporção e regra de três','Potenciação, radiciação e propriedades','Triângulos','Teorema de Tales','Trigonometria básica'],
 4:['Razão, proporção e regra de três','Regra de três composta','Porcentagem e juros simples','Juros compostos e financiamentos','Razão, escalas e gráficos'],
 5:['Equações do 1º grau e manipulação algébrica','Equação do 2º grau e inequações','Funções (afim, quadrática, exponencial, logarítmica)','Juros compostos e financiamentos','Conjuntos e operações'],
 6:['Razão, escalas e gráficos','Estatística (média, mediana, moda, desvio padrão)','Funções (afim, quadrática, exponencial, logarítmica)','Porcentagem e juros simples'],
 7:['Estatística (média, mediana, moda, desvio padrão)','Probabilidade','Análise combinatória']}
MTF={1:'Números inteiros, racionais, irracionais',2:'Geometria plana: áreas e perímetros',3:'Razão, escalas e gráficos',4:'Razão, proporção e regra de três',5:'Funções (afim, quadrática, exponencial, logarítmica)',6:'Razão, escalas e gráficos',7:'Estatística (média, mediana, moda, desvio padrão)'}
def compMT(h):return 1 if h<=5 else 2 if h<=9 else 3 if h<=14 else 4 if h<=18 else 5 if h<=23 else 6 if h<=26 else 7
def discCN(h):return 'Física' if 20<=h<=23 else 'Química' if 24<=h<=27 else 'Biologia' if (13<=h<=16 or 28<=h<=30) else None
def hab(q):
    v=TRI.get(q['id']);return v[1] if v else 0
def candidatos(q):
    ar=q['area'];lg=q.get('lingua')
    c=[k for k in REG if AMAP[ASD[k][0]]==ar]
    h=hab(q)
    if ar=='MT' and h:c=[k for k in c if k in MTC[compMT(h)]]
    if ar=='CN' and h and discCN(h):c=[k for k in c if ASD[k][1]==discCN(h)]
    if ar=='LC':
        if lg=='espanhol':return []
        if lg=='ingles':return [k for k in c if ASD[k][1]=='Inglês']
        c=[k for k in c if ASD[k][1]!='Inglês']
    return c
def hits(q):
    b,e,a=textos(q);out={}
    for k in candidatos(q):
        for i,rx in enumerate(REG[k]):
            nb=len(rx.findall(b));ne=len(rx.findall(e));na=len(rx.findall(a))
            if nb+ne+na:out[(k,i)]=(nb,ne,na)
    return out
QS=[]
for f in sorted(glob.glob('packs/enem-20*.json')):QS+=json.load(open(f))['questoes']
# IDF por termo dentro da área
DF=collections.Counter();NA=collections.Counter()
H={}
for q in QS:
    h=hits(q);H[q['id']]=h;NA[q['area']]+=1
    for key in h:DF[(q['area'],key)]+=1
def score(q):
    h=H[q['id']];s=collections.Counter()
    if False:pass
    for (k,i),(nb,ne,na) in h.items():
        idf=math.log((NA[q['area']]+1)/(DF[(q['area'],(k,i))]+1))
        idf=max(idf,0.15)
        s[k]+=idf*(min(nb,2)*1.0+min(ne,2)*5.0+min(na,3)*0.8)*(0.6 if k=='Reinos dos seres vivos' else 1)
    return s.most_common()
def classifica(q):
    r=score(q)
    if q['area']=='LC' and q.get('lingua')=='ingles':
        # questões de inglês no ENEM são essencialmente compreensão
        top=r[0][1] if r else 0
        return ('Compreensão de textos (língua estrangeira)','Inglês',0.7)
    h=hab(q)
    if q['area']=='MT' and h and (not r or r[0][1]<2.5):
        return (MTF[compMT(h)],'Matemática',0.5)
    if not r:return None
    (k1,s1)=r[0];s2=r[1][1] if len(r)>1 else 0
    # Linguagens: tópicos genéricos só vencem se nada específico pontuar bem
    if q['area']=='LC' and k1 in GENERIC_LC:
        esp=[(k,s) for k,s in r if k not in GENERIC_LC]
        if esp and esp[0][1]>=0.6*s1:(k1,s1)=esp[0];s2=max([s for k,s in r if k!=k1] or [0])
    marg=s1/(s2+1e-9) if s2 else 9
    conf=min(1.0,(s1/8)*min(marg,3)/3)
    if s1<2.5 or marg<1.25:return None
    return (k1,ASD[k1][1],round(conf,2))
if __name__=='__main__':
    res={q['id']:classifica(q) for q in QS}
    ok=sum(1 for v in res.values() if v);print(len(QS),'classificadas',ok,round(100*ok/len(QS)),'%')
    by=collections.Counter((q['area'],bool(res[q['id']])) for q in QS);print(sorted(by.items()))
    json.dump({k:v for k,v in res.items()},open('/tmp/res3.json','w'),ensure_ascii=False)

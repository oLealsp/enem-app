/* Conteúdo do Plano de 6 meses (desde 24/12/2026): teste inicial e Bloco 1. Só texto; a lógica está em logica.js e a tela em curso-tela.js.
   Os passos são guardados pela POSIÇÃO na aula (respostas e revisão). Não reordene nem apague passo de aula publicada: corrija no lugar ou acrescente no fim.
   Tipos de passo: nota (explicação) · q (alternativas) · f (montar frase) · dit (ditado) · ler · ouvir · trans (texto do áudio) · video · papo (conversa) · ia (pedido) · fala.
   Todos os textos e áudios foram escritos para o app. Os vídeos abrem no YouTube e as tarefas deles são abertas. */
(function (raiz) {
  "use strict";
  const q = (p, o, a, w, c) => Object.assign({ k: "q", p, o, a, w }, c ? { c } : {});
  const f = (pt, en, x, w) => ({ k: "f", pt, en: en.split(" || "), x: x ? x.split(" ") : [], w: w || "" });
  const dit = (en, x, pt) => ({ k: "dit", en: [en], x: x.split(" "), pt });
  const nota = (t, l) => ({ k: "nota", t, l });
  const fala = (p, pt, com, seg) => ({ k: "fala", p, pt, com, seg: seg || 60 });
  const papo = (cena, ele, pt, r) => ({ k: "papo", cena, ele, pt, r });
  const ler = (t, p, qs) => [{ k: "ler", t, p }].concat(qs.map(x => Object.assign(x, { tx: 1 })));
  const ouvir = (t, fr, qs) => [{ k: "ouvir", t, f: fr }].concat(qs.map(x => Object.assign(x, { ou: 1 })), [{ k: "trans" }]);
  const video = (id, t, canal, ate, tar) => ({ k: "video", id, t, canal, ate, tar });
  const TAREFA = ["Em uma frase, do que ele fala?", "3 palavras ou frases que você reconheceu", "Onde você se perdeu? Palavra nova, velocidade ou frase comprida?"];
  const FALA_TESTE = () => fala("What did you do today?", "O que você fez hoje? Conte seu dia do jeito que sair, mesmo com erro. É a mesma pergunta em todos os testes, para você comparar.", [], 60);

  /* ================= teste inicial ================= */
  const T0 = { id: "t0", tipo: "teste", t: "Teste inicial", foco: "Ponto de partida", min: 12, passos: [].concat(
    [nota("Antes de começar", ["Este teste não é para passar. É a foto de hoje, para comparar daqui a 4 semanas.", "- 10 frases para montar", "- 1 áudio com 5 perguntas", "- 1 texto com 5 perguntas", "- 1 minuto falando", "As respostas certas aparecem só no fim. Se não souber, responda o que parecer melhor."])],
    [f("Ele treina toda noite.", "he trains every night", "train training", "He pede -s: trains."),
      f("Eu não trabalho aos domingos.", "I don't work on Sundays", "doesn't works", "Com I, a negativa é don't + verbo puro."),
      f("Ela está escrevendo um e-mail.", "she is writing an email", "writes write", "Agora: is + writing."),
      f("Seu amigo fala inglês?", "does your friend speak English", "do speaks is", "Does já leva o -s; o verbo volta ao normal: speak."),
      f("Eu quero dormir, mas estou trabalhando.", "I want to sleep but I am working", "sleeping work", "To + verbo puro; am + -ing."),
      f("Ele não bebe café porque dorme mal.", "he doesn't drink coffee because he sleeps badly", "don't drinks sleep", "Doesn't + drink; depois, he sleeps."),
      f("Ler é importante.", "reading is important", "read reads", "Atividade como assunto da frase: -ing."),
      f("Eu leio antes de dormir.", "I read before sleeping", "sleep reads reading", "Depois de before, o verbo vai para -ing."),
      f("Está tarde, então ela não pode esperar.", "it is late so she can't wait", "waits waiting because", "So traz o resultado; can't + verbo puro."),
      f("O que eles estão fazendo?", "what are they doing", "do does", "Na pergunta, are vem antes de they.")],
    ouvir("At the hotel", [["Daniel", "Hi, I have a reservation. My name is Daniel Costa."], ["Clerk", "Welcome, Mr. Costa. You're staying for three nights, right?"], ["Daniel", "Yes. What time does breakfast start?"], ["Clerk", "It starts at seven and ends at ten, but on Sundays it starts at eight."], ["Daniel", "Great. Is the pool open?"], ["Clerk", "It's closed now because we are cleaning it. It opens tomorrow."], ["Daniel", "No problem. My wife is coming tomorrow, so we can use it together."], ["Clerk", "Do you need help with your bags?"], ["Daniel", "No, thanks. I only have a backpack."]], [
      q("Quantas noites o Daniel vai ficar?", ["Duas", "Três", "Sete"], 1, "\"You're staying for three nights\"."),
      q("A que horas o café começa no domingo?", ["Às sete", "Às oito", "Às dez"], 1, "\"On Sundays it starts at eight\"."),
      q("Por que a piscina está fechada?", ["Estão limpando", "Está frio", "Está quebrada"], 0, "\"Because we are cleaning it\"."),
      q("Quem chega amanhã?", ["Um amigo", "A esposa", "O gerente"], 1, "\"My wife is coming tomorrow\"."),
      q("Por que ele não precisa de ajuda?", ["Só tem uma mochila", "Já está no quarto", "Perdeu as malas"], 0, "\"I only have a backpack\".")]),
    ler("The library on wheels", ["Rosa drives an old yellow van, but she doesn't sell anything. The van is a library. Every morning, she chooses two villages and fills the shelves with books.", "The children hear the van before they see it, because Rosa plays the same song every time. They run to the road and wait in line. Some children can't read yet, so they look at the pictures, and the older ones tell them the story.", "Rosa writes every title in a notebook, but she doesn't write the children's names. \"If a book doesn't come back, it is working,\" she says. \"Someone is still reading it.\""], [
      q("What does Rosa carry in the van?", ["Food", "Books", "Toys"], 1, "\"The van is a library\"."),
      q("How do the children know she is coming?", ["They hear a song", "She calls them", "They see the van first"], 0, "Ela toca sempre a mesma música."),
      q("What do the older children do?", ["They drive the van", "They tell the story to the others", "They write the titles"], 1, "\"The older ones tell them the story\"."),
      q("What doesn't Rosa write?", ["The titles", "The children's names", "The villages"], 1, "\"She doesn't write the children's names\"."),
      q("O que Rosa pensa quando um livro não volta?", ["Que alguém o roubou", "Que ele está cumprindo seu papel", "Que precisa cobrar"], 1, "\"It is working\": alguém ainda está lendo.")]),
    [FALA_TESTE()]) };

  /* ================= semana 1: luta ================= */
  const S1 = { t: "Luta", regra: "I fight, he fights", con: "because", dias: [
    { id: "b1s1d1", foco: "Ler", t: "A week with Rafael", min: 20, passos: [].concat(
      [nota("Esta semana: luta", ["Você já conhece este assunto. Então a energia vai para a frase.", "- **Forma da semana:** o verbo com he e she. I fight, he fights.", "- **Conectivo da semana:** because (porque).", "Antes do texto, deduza 3 palavras só pelo contexto. Errar aqui não tem problema."])],
      [q("Aqui, \"weak\" quer dizer:", ["forte", "fraco", "favorito"], 1, "Ele trabalha mais nisso justamente porque é o ponto fraco.", "He works on his wrestling because it is his [[weak]] point."),
        q("\"Spars\" é:", ["treina lutando com alguém", "descansa", "assiste a lutas"], 0, "Sparring é o treino de luta contra um parceiro.", "In the afternoon, he [[spars]] with bigger opponents."),
        q("\"Trust\" quer dizer:", ["pagar", "confiar", "ajudar"], 1, "O treinador estuda por ele; ele confia.", "\"I [[trust]] my coach,\" he says. \"He studies, and I fight.\"")],
      ler("A week with Rafael", ["Rafael is a professional fighter from Manaus. He lives and trains in Las Vegas now. He wakes up at six, drinks coffee and writes his goals in a small notebook.", "He trains twice a day. In the morning, he works on his wrestling because it is his weak point. In the afternoon, he spars with bigger opponents. He doesn't spar on Fridays because his body needs rest.", "Before a fight, his coach watches videos and finds the opponent's mistakes. Rafael doesn't like videos. \"I trust my coach,\" he says. \"He studies, and I fight.\""], [
        q("Why doesn't Rafael spar on Fridays?", ["He watches videos", "His body needs rest", "His coach is away"], 1, "\"Because his body needs rest\"."),
        q("Who watches the videos?", ["Rafael", "The coach", "The opponent"], 1, "\"His coach watches videos\"."),
        q("\"He studies, and I fight.\" O que Rafael quer dizer?", ["Cada um tem seu papel", "Ele não gosta do treinador", "Ele quer estudar também"], 0, "Um estuda o adversário, o outro luta.")]),
      [q("My coach ___ videos.", ["watch", "watches", "watching"], 1, "My coach = he. O verbo ganha -s (aqui, -es)."),
        q("They ___ in Las Vegas.", ["live", "lives", "living"], 0, "They não leva -s."),
        q("He ___ his goals every morning.", ["write", "writes", "writing"], 1, "He + writes."),
        f("Ele treina duas vezes por dia.", "he trains twice a day", "train training", "He trains."),
        f("Meu treinador assiste a vídeos.", "my coach watches videos", "watch watching", "My coach = he: watches."),
        f("Eu confio no meu treinador.", "I trust my coach", "trusts trusting", "Com I, o verbo fica puro."),
        f("Ele escreve os objetivos dele.", "he writes his goals", "write writing", "He writes. Dele = his."),
        f("Ele não luta hoje porque está cansado.", "he doesn't fight today because he is tired || today he doesn't fight because he is tired", "fights don't", "Doesn't já tem o -s, então fight volta ao normal."),
        fala("Who is your favorite fighter? What does he or she do well?", "Quem é seu lutador ou lutadora favorito? O que faz bem?", ["My favorite fighter is...", "He fights... / She fights...", "I like him because..."])]) },
    { id: "b1s1d2", foco: "Ouvir", t: "Post-fight interview", min: 20, passos: [].concat(
      [nota("Ouvir sem se desesperar", ["Primeira vez: só pegue a ideia geral. Quem fala? Está feliz?", "Segunda vez: procure as respostas.", "Perdeu uma palavra? Deixe passar. Quem para numa palavra perde as cinco seguintes."])],
      ouvir("Post-fight interview", [["Reporter", "Great fight tonight! How do you feel?"], ["Fighter", "I feel amazing. My hands hurt, but I feel amazing."], ["Reporter", "You win a lot of fights in the first round. What is your secret?"], ["Fighter", "There is no secret. I work hard, and my team works harder."], ["Reporter", "Do you watch your opponents before a fight?"], ["Fighter", "My coach watches them. I don't, because I get nervous."], ["Reporter", "Who do you want next?"], ["Fighter", "I want the champion. He talks a lot, but he doesn't fight me."]], [
        q("O que dói?", ["A cabeça", "As mãos", "As pernas"], 1, "\"My hands hurt\"."),
        q("Qual é o segredo dele?", ["Uma dieta", "Nenhum: ele e a equipe trabalham muito", "Assistir aos adversários"], 1, "\"There is no secret\"."),
        q("Por que ele não assiste aos adversários?", ["Fica nervoso", "Não tem tempo", "O treinador não deixa"], 0, "\"Because I get nervous\"."),
        q("O que ele diz do campeão?", ["Que é amigo dele", "Que fala muito e não luta com ele", "Que está machucado"], 1, "\"He talks a lot, but he doesn't fight me\".")]),
      [dit("my team works harder", "work hard", "Minha equipe trabalha mais ainda."),
        dit("he doesn't fight me", "don't fights", "Ele não luta comigo."),
        dit("my coach watches them", "watch him", "Meu treinador assiste a eles."),
        video("aDp6dUdOmSc", "Rotina da manhã no camp do UFC 299", "Suga Sean O'Malley", "Veja só os 3 primeiros minutos, sem legenda. Se quiser, repita com legenda em inglês.", TAREFA),
        f("Eu me sinto bem, porque treino muito.", "I feel good because I train a lot", "feels trains", "I feel, I train: sem -s."),
        f("Ele fala muito.", "he talks a lot", "talk talking", "He talks."),
        f("Ela não assiste à luta porque fica nervosa.", "she doesn't watch the fight because she gets nervous", "watches get don't", "Doesn't watch, mas she gets."),
        f("O campeão não quer lutar.", "the champion doesn't want to fight", "wants fights", "Doesn't want; depois de to, fight."),
        fala("You win the fight. The reporter asks: How do you feel? Who do you want next?", "Você ganhou a luta. Responda ao repórter, sem ler nada.", ["I feel...", "My team works...", "I want... because..."])]) },
    { id: "b1s1d3", foco: "Gramática", t: "I write, he writes", min: 20, passos: [
      nota("Descubra antes da regra", ["Compare:", "- I **trust** my coach. / He **trusts** his coach.", "- They **watch** videos. / She **watches** videos.", "O que muda, e quando? Responda a próxima antes de ler a explicação."]),
      q("Quando o verbo ganha -s?", ["Quando é no plural", "Quando quem faz é he, she ou it", "Quando é no passado"], 1, "He, she, it: uma pessoa ou coisa de quem se fala."),
      nota("O -s é um só", ["He, she e it pedem um -s. Mas só existe **um** por frase, e ele muda de lugar:", "- Afirmação: He **writes**.", "- Negação: He **doesn't** write. (does levou o -s)", "- Pergunta: **Does** he write? (does levou o -s)", "Por isso \"he doesn't writes\" está errado: seriam dois.", "## Na escrita", "- watch → watch**es**, go → go**es**, study → stud**ies**, have → **has**"]),
      q("She ___ every month.", ["fight", "fights", "fighting"], 1, "She fights."),
      q("He doesn't ___ on Fridays.", ["train", "trains", "training"], 0, "Doesn't já levou o -s."),
      q("___ your brother watch the UFC?", ["Do", "Does", "Is"], 1, "Your brother = he: does."),
      q("My friends ___ boxing.", ["like", "likes", "liking"], 0, "My friends = they: sem -s."),
      q("Qual está escrita certo?", ["He studys", "He studies", "He studyes"], 1, "Consoante + y vira -ies."),
      q("Qual está ERRADA?", ["She don't like boxing.", "She doesn't like boxing.", "They don't like boxing."], 0, "Com she, é doesn't."),
      nota("Because, o porquê da frase", ["Because liga o fato ao motivo: **fato** because **motivo**.", "- He is tired **because** he trains twice a day.", "Depois dele vem uma frase inteira, com quem faz e o verbo. Não diga \"because is hard\": diga \"because **it** is hard\"."]),
      q("He is tired ___ he trains twice a day.", ["because", "but", "or"], 0, "A segunda parte é o motivo."),
      q("Qual está certa?", ["I like it because is fun.", "I like it because it is fun.", "I like because it fun."], 1, "Em inglês o it não pode sumir."),
      f("Ela não gosta de boxe porque é violento.", "she doesn't like boxing because it is violent", "don't likes", "Doesn't like; because it is."),
      f("Seu irmão treina aqui?", "does your brother train here", "do trains is", "Does + train."),
      f("Nós não assistimos a todas as lutas.", "we don't watch every fight", "doesn't watches", "We: don't."),
      f("O que ele faz de manhã?", "what does he do in the morning", "is makes", "What does he do: does pergunta, do é o fazer."),
      f("Ele estuda os adversários dele.", "he studies his opponents", "study studying", "Study vira studies."),
      f("Eu escrevo em inglês todo dia.", "I write in English every day || every day I write in English", "writes writing", "Com I: write."),
      fala("Talk about a friend. What does he or she do every day?", "Fale de um amigo ou amiga. Cuidado com o -s: he works, she studies.", ["My friend lives...", "He works... / She works...", "He doesn't... because..."])] },
    { id: "b1s1d4", foco: "Conversar", t: "Watching the fight at a bar", min: 20, passos: [
      nota("Frases que te salvam", ["Travar é normal. Quem conversa bem ganha tempo falando, não em silêncio:", "- **Let me think.** Deixa eu pensar.", "- **Can you say that again?** Pode repetir?", "- **What do you mean?** Como assim?", "- **How do you say ... in English?** Como se diz...?", "Diga cada uma em voz alta 2 vezes antes de seguir."]),
      papo("Você está num bar vendo o UFC. Alguém de fora chega.", "Hi! Is this seat free?", "Oi! Este lugar está livre?", ["Yes, it is. Sit down!", "Sure. Do you like the UFC?"]),
      papo("", "Yes, I love it! Who do you think wins tonight?", "Sim, adoro! Quem você acha que ganha hoje?", ["I think the champion wins because he is faster.", "I don't know. Both fighters are good."]),
      papo("", "Really? Why do you like him?", "Sério? Por que você gosta dele?", ["Because he trains hard and he doesn't talk too much.", "I like him because he never gives up."]),
      papo("", "Do you train too?", "Você treina também?", ["Yes, I do. I train three times a week.", "No, I don't, but I want to start."]),
      papo("", "What does your family think about fights?", "O que sua família acha de luta?", ["My mother hates them because they are violent.", "My brother watches every fight with me."]),
      papo("", "Sorry, the music is loud. Can you say that again?", "Desculpa, a música está alta. Pode repetir?", ["Sure. I said my brother watches every fight.", "No problem. My mother doesn't like fights."]),
      q("Do you train? — Yes, I ___.", ["do", "am", "train it"], 0, "Do na pergunta, do na resposta curta."),
      q("Does he fight tonight? — No, he ___.", ["don't", "doesn't", "isn't"], 1, "Does na pergunta, doesn't na resposta."),
      f("Eu acho que ele ganha porque é mais rápido.", "I think he wins because he is faster", "win thinks", "I think, he wins."),
      f("Minha mãe odeia lutas.", "my mother hates fights", "hate fight hating", "My mother = she: hates."),
      f("Você pode repetir isso?", "can you say that again", "says do", "Can + verbo puro."),
      f("Ele nunca desiste.", "he never gives up", "give giving", "Never não mexe no -s: he never gives up."),
      { k: "ia", t: "Quer continuar a conversa?", txt: "Let's have a 5-minute conversation in English. You are a tourist watching the UFC with me at a bar in São Paulo. My level is about A2/B1. Ask one short question at a time and wait for my answer. Make me talk about other people (he, she) and use \"because\". Don't correct me during the conversation. At the end, show my 3 most important mistakes with the corrections and explain them in Portuguese." },
      fala("Tell the story: you are at a bar, and a tourist talks to you about the fight.", "Conte a cena no presente: quem chega, o que pergunta, o que você responde.", ["A tourist asks...", "He likes... because...", "I say..."])] },
    { id: "b1s1d5", foco: "Prova real", t: "The man with sixty seconds", min: 20, passos: [].concat(
      [nota("Material novo", ["Mesmo assunto, texto e áudio que você nunca viu. É aqui que dá para ver se a semana ficou."])],
      ler("The man with sixty seconds", ["Nobody buys a ticket to see Danny. He doesn't punch or kick, but fighters need him. Danny is a cutman. Between rounds, he has only sixty seconds. He cleans the cuts, stops the blood and puts ice on the fighter's face.", "He carries everything in a small black bag. He never drinks coffee before an event because his hands need to be calm. \"Some nights the fighter sees two opponents,\" he jokes. \"I see only one: the clock.\"", "After the last fight, the arena goes quiet. Danny washes his hands, closes his bag and calls his daughter. She always asks the same question: \"Who won?\" He always gives the same answer: \"Everyone who goes home.\""], [
        q("What is Danny's job?", ["He fights", "He takes care of cuts between rounds", "He sells tickets"], 1, "\"He cleans the cuts, stops the blood\"."),
        q("Why doesn't he drink coffee before an event?", ["His hands need to be calm", "He doesn't like it", "He has no time"], 0, "\"Because his hands need to be calm\"."),
        q("Por que o relógio é o adversário dele?", ["Ele chega atrasado", "Tem só 60 segundos para trabalhar", "Ele vende relógios"], 1, "\"He has only sixty seconds\"."),
        q("\"Everyone who goes home.\" O que ele valoriza?", ["O cinturão", "Que todos saiam bem", "Ir embora cedo"], 1, "Para ele, vencer é voltar para casa inteiro.")]),
      ouvir("Weigh-in day", [["", "Today is the weigh-in. The fighter doesn't eat breakfast."], ["", "She drinks a little water and waits."], ["", "Her coach checks the weight. It is perfect."], ["", "She smiles because now she can eat."], ["", "Her mother brings rice, beans and chicken."], ["", "\"Eat slowly,\" her mother says. \"The fight is tomorrow.\""]], [
        q("Por que a lutadora sorri?", ["Ganhou a luta", "Agora pode comer", "A mãe chegou"], 1, "\"Because now she can eat\"."),
        q("Quem leva a comida?", ["O treinador", "A mãe", "Ela mesma"], 1, "\"Her mother brings rice, beans and chicken\"."),
        q("Quando é a luta?", ["Hoje", "Amanhã", "Sexta"], 1, "\"The fight is tomorrow\".")]),
      [f("Ele carrega tudo numa mochila.", "he carries everything in a backpack", "carry carrying", "Carry vira carries."),
        f("Ela não come porque a pesagem é hoje.", "she doesn't eat because the weigh-in is today", "eats don't", "Doesn't eat."),
        f("Ele sempre faz a mesma pergunta.", "he always asks the same question", "ask makes", "Fazer pergunta = ask a question."),
        f("Os lutadores precisam dele.", "the fighters need him", "needs he", "Fighters = they: need. Dele, aqui: him."),
        f("A filha dele liga toda noite?", "does his daughter call every night", "do calls her", "Does + call."),
        fala("Who is your favorite fighter? What does he or she do well?", "A mesma pergunta de segunda. Desta vez, tente falar mais e usar because.", ["My favorite fighter is...", "He doesn't...", "I like... because..."])]) }
  ] };

  /* ================= semana 2: treino e saúde ================= */
  const S2 = { t: "Treino e saúde", regra: "He writes x he is writing", con: "but", dias: [
    { id: "b1s2d1", foco: "Ler", t: "The gym at six", min: 20, passos: [].concat(
      [nota("Esta semana: treino e saúde", ["- **Forma da semana:** o -ing. He writes (sempre) e he is writing (agora).", "- **Conectivo da semana:** but (mas).", "Deduza as 3 palavras antes de ler."])],
      [q("\"Treadmill\" é:", ["a esteira", "a rua", "a piscina"], 0, "Correr em cima dela, na academia: esteira.", "A woman is running on the [[treadmill]] and listening to a podcast."),
        q("\"Complaining\" quer dizer:", ["dormindo", "reclamando", "pagando"], 1, "Um conta as repetições, o outro reclama.", "One is counting, and the other is [[complaining]]."),
        q("\"Regrets\" quer dizer:", ["se arrepende de", "se lembra de", "paga por"], 0, "Ninguém se arrepende de ter treinado.", "\"Starting is the hard part. Nobody [[regrets]] a workout.\"")],
      ler("The gym at six", ["It is six in the morning, and the gym is already full. A woman is running on the treadmill and listening to a podcast. Two friends are lifting weights near the window. One is counting, and the other is complaining.", "Marcos is sitting on a bench. He is holding his phone, but he isn't texting. He is writing down his numbers: sets, reps and weight. He writes everything because he forgets easily.", "Marcos doesn't love training, but he loves the feeling after it. \"Starting is the hard part,\" he says. \"Nobody regrets a workout.\""], [
        q("What is Marcos doing with his phone?", ["Texting a friend", "Writing his numbers", "Listening to music"], 1, "\"He is writing down his numbers\"."),
        q("Does Marcos love training?", ["Yes, he does", "No, but he loves the feeling after it", "The text doesn't say"], 1, "\"Doesn't love training, but he loves the feeling after it\"."),
        q("\"He is writing\" e \"he writes everything\". Qual a diferença?", ["Nenhuma", "Agora x sempre", "Passado x presente"], 1, "Is writing: neste momento. Writes: o costume dele.")]),
      [q("Look! She ___ very fast.", ["runs", "is running", "run"], 1, "Look! mostra que é agora."),
        q("He ___ every Sunday.", ["runs", "is running", "running"], 0, "Every Sunday é costume."),
        q("I'm ___ my numbers now.", ["write", "writes", "writing"], 2, "I'm + -ing."),
        f("Ela está correndo agora.", "she is running now", "runs run", "Agora: is running."),
        f("Ele está escrevendo os números dele.", "he is writing his numbers", "writes write", "Is writing."),
        f("Eles estão levantando peso.", "they are lifting weights", "lift is lifts", "They are + lifting."),
        f("Eu não amo treinar, mas eu treino.", "I don't love training but I train", "trains am", "Treinar, a atividade: training."),
        f("O que você está fazendo?", "what are you doing", "do does", "Are you doing."),
        fala("What do you do to stay healthy? What are you doing this month?", "O que você faz para cuidar da saúde? E neste mês, o que está fazendo?", ["I usually...", "This month I'm...", "I like..., but..."])]) },
    { id: "b1s2d2", foco: "Ouvir", t: "Sleep first, squats later", min: 20, passos: [].concat(
      ouvir("Sleep first, squats later", [["Trainer", "Hey, Ana! What are you training today?"], ["Ana", "Legs, but my knee is hurting a little."], ["Trainer", "Are you still running?"], ["Ana", "I usually run every day, but this week I'm not running."], ["Trainer", "Good. Rest is training too. Are you sleeping well?"], ["Ana", "Not really. I'm working late, so I sleep five hours."], ["Trainer", "That's the problem. Sleep first, squats later."], ["Ana", "But I like squats!"], ["Trainer", "Your knee doesn't."]], [
        q("O que está incomodando a Ana?", ["As costas", "O joelho", "O ombro"], 1, "\"My knee is hurting a little\"."),
        q("Ela está correndo esta semana?", ["Sim, todo dia", "Não", "Só hoje"], 1, "\"This week I'm not running\"."),
        q("Por que ela dorme pouco?", ["Trabalha até tarde", "Treina à noite", "O joelho dói"], 0, "\"I'm working late\"."),
        q("\"Your knee doesn't.\" Doesn't o quê?", ["Doesn't run", "Doesn't like squats", "Doesn't sleep"], 1, "Ela diz \"I like squats\"; o joelho não gosta.")]),
      [dit("my knee is hurting a little", "hurts hurt", "Meu joelho está doendo um pouco."),
        dit("this week I'm not running", "run don't", "Esta semana não estou correndo."),
        dit("are you sleeping well", "do sleep", "Você está dormindo bem?"),
        video("R3oVOu-sxHE", "Talking about exercise: Real Easy English", "BBC Learning English", "O vídeo tem uns 5 minutos. Veja sem legenda e, se precisar, repita um trecho com legenda em inglês.", TAREFA),
        f("Eu geralmente corro, mas hoje estou descansando.", "I usually run but today I am resting || I usually run but I am resting today", "running rest", "Costume: run. Hoje: am resting."),
        f("Ela está trabalhando até tarde esta semana.", "she is working late this week || this week she is working late", "works work", "Is working."),
        f("Você está dormindo bem?", "are you sleeping well", "do sleep", "Are you + sleeping."),
        f("Meu joelho não está doendo.", "my knee isn't hurting", "doesn't hurts hurt", "Isn't hurting."),
        fala("You are talking to a trainer. How is your body? How are you sleeping?", "Você fala com um treinador. Como está seu corpo? Como tem dormido?", ["I'm sleeping...", "My ... is hurting", "I want to..., but..."])]) },
    { id: "b1s2d3", foco: "Gramática", t: "Writes, writing", min: 20, passos: [
      nota("Descubra antes da regra", ["Compare:", "- He **writes** everything. / He **is writing** now.", "- I **run** every day. / **Running** is hard.", "O -ing aparece em dois trabalhos diferentes. Quais?"]),
      q("Em \"Running is hard\", running é:", ["algo acontecendo agora", "a atividade de correr", "o passado de run"], 1, "É o assunto da frase: correr é difícil."),
      nota("Os dois trabalhos do -ing", ["## 1. Agora: am, is, are + -ing", "- He **is writing** a message.", "Sem o am, is ou are, a frase fica quebrada: \"He writing\" não existe.", "## 2. A atividade, como nome", "- **Reading** is important. (Ler é importante.)", "- I like **training**. (Eu gosto de treinar.)", "Em português usamos \"ler\" e \"treinar\"; em inglês, -ing.", "## Na escrita", "- write → **writing** (o e some)", "- run → **running** (dobra a letra final)"]),
      q("She ___ a message right now.", ["writes", "is writing", "writing"], 1, "Right now: is + writing."),
      q("___ is good for you.", ["Run", "Running", "Runs"], 1, "A atividade, como nome."),
      q("He isn't ___ today.", ["train", "trains", "training"], 2, "Isn't + -ing."),
      q("He doesn't ___ on Mondays.", ["train", "trains", "training"], 0, "Doesn't + verbo puro. Compare com isn't training."),
      q("Qual está ERRADA?", ["She training now.", "She is training now.", "She trains every day."], 0, "Falta o is."),
      q("Qual está escrita certo?", ["writeing", "writting", "writing"], 2, "O e some e o t não dobra."),
      nota("But, a virada", ["But mostra que a segunda parte vai contra o que se espera:", "- I'm tired, **but** I'm going to the gym.", "Dica para falar: but te dá tempo. Diga a primeira ideia, solte o but e pense na segunda."]),
      q("I'm tired, ___ I'm going to the gym.", ["but", "because", "or"], 0, "Cansado, e mesmo assim vou."),
      q("I'm going to bed ___ I'm tired.", ["but", "because", "or"], 1, "Aqui é o motivo, não a virada."),
      f("Estou escrevendo uma mensagem.", "I am writing a message", "write writes", "Am writing."),
      f("Ela corre todo dia, mas hoje não está correndo.", "she runs every day but today she isn't running || she runs every day but she isn't running today", "run doesn't", "Costume: runs. Hoje: isn't running."),
      f("Correr é difícil, mas eu gosto.", "running is hard but I like it", "run runs", "Correr como assunto: running."),
      f("O que você está fazendo agora?", "what are you doing now", "do does", "Are you doing."),
      f("Ele não está dormindo bem.", "he isn't sleeping well", "doesn't sleep sleeps", "Isn't sleeping."),
      f("Eu gosto de treinar de manhã.", "I like training in the morning", "train trains", "Like + training. Também existe like to train."),
      fala("Look around you. What are people doing now? What do they usually do?", "Olhe em volta ou imagine sua casa. O que cada um está fazendo agora? E o que costuma fazer?", ["Right now, ... is ...ing", "He usually...", "..., but today..."])] },
    { id: "b1s2d4", foco: "Conversar", t: "Are you using this machine?", min: 20, passos: [
      nota("Frases para ganhar tempo", ["- **That's a good question.** Boa pergunta.", "- **I'm not sure, but...** Não tenho certeza, mas...", "- **I mean...** Quer dizer... (para se corrigir)", "- **Sorry, I'm still learning.** Desculpa, ainda estou aprendendo.", "Diga cada uma em voz alta 2 vezes. Nas próximas falas, use pelo menos uma."]),
      papo("Na academia, alguém se aproxima do aparelho em que você está.", "Excuse me, are you using this machine?", "Com licença, você está usando este aparelho?", ["No, I'm not. Go ahead.", "Yes, but I'm almost done."]),
      papo("", "Thanks. I'm new here. Do you come every day?", "Obrigado. Sou novo aqui. Você vem todo dia?", ["No, I come three times a week.", "Almost every day, but I don't come on Sundays."]),
      papo("", "What are you training today?", "O que você está treinando hoje?", ["I'm training my back and arms.", "Just cardio. I'm running today."]),
      papo("", "My back is hurting. Am I doing this wrong?", "Minhas costas estão doendo. Estou fazendo errado?", ["I'm not sure, but I think the weight is too heavy.", "Maybe. Keep your back straight."]),
      papo("", "You speak English well! Are you studying?", "Você fala bem inglês! Está estudando?", ["Yes, I'm studying every day, but speaking is hard.", "Thanks! I'm still learning."]),
      papo("", "I'm taking a break. Do you want some water?", "Vou dar uma pausa. Quer água?", ["Yes, please. I'm really tired.", "No, thanks. I'm drinking coffee."]),
      q("Are you using this? — No, I'm ___.", ["not", "don't", "doesn't"], 0, "Are na pergunta: I'm not."),
      q("Do you come every day? — No, I ___.", ["am not", "don't", "isn't"], 1, "Do na pergunta: I don't."),
      f("Estou quase acabando.", "I am almost done", "do doing", "Expressão pronta: almost done."),
      f("Falar é difícil, mas estou aprendendo.", "speaking is hard but I am learning", "speak learn", "Speaking (a atividade), am learning (agora)."),
      f("Ela está usando este aparelho?", "is she using this machine", "does use uses", "Is she + using."),
      f("Eu venho três vezes por semana.", "I come three times a week", "coming comes", "Costume: I come."),
      { k: "ia", t: "Quer continuar a conversa?", txt: "Let's have a 5-minute conversation in English. You are a new member at my gym. My level is about A2/B1. Ask one short question at a time and wait for my answer. Mix questions about habits (do you...?) and about now (are you ...ing?). Don't correct me during the conversation. At the end, show my 3 most important mistakes with the corrections and explain them in Portuguese." },
      fala("Explain an exercise you know. What are you doing with your body?", "Explique um exercício que você conhece, como se fizesse agora. Se faltar palavra, contorne.", ["I'm standing...", "I'm holding...", "It's hard, but..."])] },
    { id: "b1s2d5", foco: "Prova real", t: "The night run", min: 20, passos: [].concat(
      ler("The night run", ["Every Thursday at nine, forty people meet in front of a bakery in Lisbon. They are not buying bread. They are tying their shoes.", "The group has one rule: nobody runs alone. The fast runners go first, but they stop and wait at every corner. Teresa is sixty-eight, and she is always the last one. She doesn't mind. \"I'm not racing,\" she says. \"I'm talking.\"", "Tonight it is raining, but nobody is going home. The baker is closing his shop. He looks at the wet runners, shakes his head and turns on the coffee machine again."], [
        q("Why are people in front of the bakery?", ["To buy bread", "To run together", "To wait for a bus"], 1, "Estão amarrando o tênis: é um grupo de corrida."),
        q("What do the fast runners do?", ["They go home first", "They wait at every corner", "They run alone"], 1, "\"They stop and wait at every corner\"."),
        q("Por que Teresa não se importa em ser a última?", ["Ela vai para conversar", "Ela está machucada", "Ela não gosta do grupo"], 0, "\"I'm not racing. I'm talking.\""),
        q("O padeiro liga a máquina de café de novo. O que isso sugere?", ["Está bravo", "Vai receber os corredores", "Esqueceu ligada"], 1, "Ele ia fechar, viu todos molhados e mudou de ideia.")]),
      ouvir("Voice message", [["", "Hi, it's Leo. I'm at the park, but I don't see you."], ["", "Are you still sleeping?"], ["", "I'm standing near the big tree, and I'm wearing a red cap."], ["", "It's cold, but the sun is coming out."], ["", "I usually start at seven, so I'm starting without you."], ["", "Call me when you get here. And bring water, because I don't have any!"]], [
        q("Onde está o Leo?", ["Em casa", "Perto da árvore grande", "Na academia"], 1, "\"Near the big tree\"."),
        q("O que ele decidiu?", ["Ir embora", "Começar sozinho", "Esperar"], 1, "\"I'm starting without you\"."),
        q("O que ele pede?", ["Um boné", "Água", "Café"], 1, "\"Bring water\".")]),
      [f("Está chovendo, mas ninguém está indo para casa.", "it is raining but nobody is going home", "rains goes", "Is raining, is going."),
        f("Ela não está comprando pão.", "she isn't buying bread", "doesn't buys buy", "Isn't buying."),
        f("Os corredores param em toda esquina.", "the runners stop at every corner", "stops stopping", "Runners = they: stop."),
        f("Conversar é a melhor parte.", "talking is the best part", "talk talks", "Conversar como nome: talking."),
        f("Ele geralmente começa às sete.", "he usually starts at seven", "start starting", "Costume: starts."),
        fala("What do you do to stay healthy? What are you doing this month?", "A mesma pergunta de segunda. Tente usar but pelo menos duas vezes.", ["I usually...", "Right now I'm...", "..., but..."])]) }
  ] };

  /* ================= semana 3: rotina ================= */
  const S3 = { t: "Rotina", regra: "Quem vem antes decide a forma", con: "so e then", dias: [
    { id: "b1s3d1", foco: "Ler", t: "The night bus", min: 20, passos: [].concat(
      [nota("Esta semana: rotina", ["- **Forma da semana:** write, writes ou writing? Quem decide é a palavra que vem antes.", "- **Conectivos da semana:** so (então, por isso) e then (depois).", "Deduza as 3 palavras antes de ler."])],
      [q("\"Irons\" quer dizer:", ["lava", "passa a ferro", "perde"], 1, "Ela faz isso com o uniforme antes de sair.", "Then she [[irons]] her uniform and leaves home at nine."),
        q("Aqui, \"stops\" são:", ["os pontos de ônibus", "os freios", "as pausas do trabalho"], 0, "Ela sabe em que ponto cada um desce.", "Celia knows their [[stops]], so she can wake them up at the right place."),
        q("\"Parks\" quer dizer:", ["dirige", "estaciona", "lava"], 1, "Fim do turno: ela estaciona. Park também é parque.", "At six in the morning, she [[parks]] the bus and goes home to sleep.")],
      ler("The night bus", ["Celia drives a night bus. Her day starts when yours ends. She wakes up at four in the afternoon, makes breakfast and helps her son with his homework. Then she irons her uniform and leaves home at nine.", "At night, the city is different. Cooks, nurses and students get on her bus. Some want to talk, but most just want to sleep. Celia knows their stops, so she can wake them up at the right place.", "She can't read while she is driving, so she listens to a story before going to work. \"After hearing a good story, I drive better,\" she says. At six in the morning, she parks the bus, buys fresh bread and goes home to sleep."], [
        q("When does Celia wake up?", ["At six in the morning", "At four in the afternoon", "At nine at night"], 1, "\"At four in the afternoon\"."),
        q("Why can she wake people up at the right place?", ["They ask her", "She knows their stops", "She has a list"], 1, "\"Celia knows their stops, so...\"."),
        q("\"Her day starts when yours ends.\" Quer dizer que ela:", ["trabalha à noite", "dorme cedo", "trabalha com você"], 0, "O dia dela começa quando o seu acaba.")]),
      [q("She can't ___ while she is driving.", ["read", "reads", "reading"], 0, "Can't pede o verbo puro."),
        q("She listens to a story before ___ to work.", ["go", "goes", "going"], 2, "Before pede -ing."),
        q("Most people want to ___.", ["sleep", "sleeps", "sleeping"], 0, "To, aqui, pede o verbo puro."),
        f("Ela pode dormir de manhã.", "she can sleep in the morning", "sleeps sleeping", "Can sleep."),
        f("Eles querem conversar.", "they want to talk", "talking wants", "Want to talk."),
        f("Ele compra pão antes de ir para casa.", "he buys bread before going home", "buy go goes", "He buys; before going."),
        f("Ela acorda tarde, então toma café às quatro.", "she wakes up late so she has breakfast at four", "wake have because", "So traz o resultado."),
        f("Primeiro eu trabalho, depois eu estudo.", "first I work then I study", "works studies than", "Then = depois. Than é outra palavra, a da comparação."),
        fala("Describe your normal day, from morning to night.", "Descreva seu dia normal. Use then para seguir e so para explicar.", ["I wake up at...", "Then I...", "I..., so I..."])]) },
    { id: "b1s3d2", foco: "Ouvir", t: "Put the phone in the kitchen", min: 20, passos: [].concat(
      ouvir("Put the phone in the kitchen", [["Bia", "You look tired. What time do you go to bed?"], ["Tom", "At one. I want to sleep early, but I can't stop watching videos."], ["Bia", "So put the phone in the kitchen."], ["Tom", "But my phone is my alarm!"], ["Bia", "Then buy an alarm clock. They're cheap."], ["Tom", "What do you do before sleeping?"], ["Bia", "I take a shower, then I read for ten minutes."], ["Tom", "And it works?"], ["Bia", "I don't know. I always fall asleep on page two."]], [
        q("Por que o Tom dorme tarde?", ["Trabalha à noite", "Não para de ver vídeos", "O alarme não toca"], 1, "\"I can't stop watching videos\"."),
        q("Por que ele não quer deixar o celular na cozinha?", ["O celular é o despertador", "Tem medo de perder", "A cozinha é longe"], 0, "\"My phone is my alarm\"."),
        q("O que a Bia faz antes de dormir?", ["Banho e leitura", "Vídeos e banho", "Leitura e café"], 0, "\"I take a shower, then I read\"."),
        q("Por que o final é engraçado?", ["Ela não lê bem", "Funciona tão bem que ela dorme na página 2", "Ela perdeu o livro"], 1, "Ela não sabe se funciona porque já está dormindo.")]),
      [dit("I can't stop watching videos", "watch don't", "Não consigo parar de ver vídeos."),
        dit("then I read for ten minutes", "reading reads", "Depois eu leio por dez minutos."),
        dit("what do you do before sleeping", "sleep does", "O que você faz antes de dormir?"),
        video("JwGnCIsLOpU", "Talking about Daily Routines", "Easy English", "O vídeo tem uns 5 minutos. Veja a primeira metade sem legenda e, se precisar, repita com legenda em inglês.", TAREFA),
        f("Eu quero dormir cedo, mas não consigo.", "I want to sleep early but I can't", "sleeping don't", "Want to sleep."),
        f("Ele não consegue parar de trabalhar.", "he can't stop working", "work works stops", "Can't stop; stop + -ing."),
        f("Ela toma banho, depois lê.", "she takes a shower then she reads", "take read than", "She takes, she reads."),
        f("Está tarde, então vá dormir.", "it is late so go to bed", "going because", "So + a ordem: go."),
        fala("What do you do before sleeping? Do you want to change anything?", "O que você faz antes de dormir? Quer mudar alguma coisa?", ["Before sleeping, I...", "Then I...", "I want to..., so..."])]) },
    { id: "b1s3d3", foco: "Gramática", t: "Write, writes ou writing?", min: 20, passos: [
      nota("O mapa inteiro", ["Era aqui que você travava. Não escolha pelo ouvido: olhe a palavra **antes** do verbo.", "## Verbo puro (write)", "- depois de do, does, don't, doesn't", "- depois de can, can't, should", "- depois de to: want **to write**, need **to write**", "## Com -ing (writing)", "- depois de am, is, are", "- depois de before, after, without", "- depois de like, stop, enjoy", "## Com -s (writes)", "- he, she ou it, sem nenhuma dessas palavras no meio"]),
      q("She can ___ in English.", ["write", "writes", "writing"], 0, "Can: verbo puro, mesmo com she."),
      q("She ___ in English.", ["write", "writes", "writing"], 1, "She direto no verbo: -s."),
      q("She is ___ in English.", ["write", "writes", "writing"], 2, "Is: -ing."),
      q("She wants to ___ in English.", ["write", "writes", "writing"], 0, "To: verbo puro. O -s já foi para wants."),
      q("He left without ___ goodbye.", ["say", "says", "saying"], 2, "Without: -ing."),
      q("You should ___ more.", ["sleep", "sleeps", "sleeping"], 0, "Should: verbo puro."),
      q("Qual está ERRADA?", ["He needs to works.", "He needs to work.", "He is working."], 0, "Depois de to, verbo puro."),
      nota("So, because e then", ["- **because** olha para trás, para o motivo: I'm tired **because** I work a lot.", "- **so** olha para a frente, para o resultado: I work a lot, **so** I'm tired.", "- **then** só diz o que vem depois: I work, **then** I study.", "A mesma ideia cabe em because ou so: basta trocar a ordem."]),
      q("It's raining, ___ I'm staying home.", ["so", "because", "then"], 0, "Ficar em casa é o resultado."),
      q("I'm staying home ___ it's raining.", ["so", "because", "then"], 1, "A chuva é o motivo."),
      f("Ela quer escrever um livro.", "she wants to write a book", "writes writing want", "Wants to write."),
      f("Ele não consegue estudar sem beber café.", "he can't study without drinking coffee", "studies drink drinks", "Can't study; without drinking."),
      f("Você deveria descansar depois de treinar.", "you should rest after training", "resting train", "Should rest; after training."),
      f("Eu trabalho muito, então preciso dormir.", "I work a lot so I need to sleep", "sleeping because", "So = resultado."),
      f("Ele gosta de ler, mas não gosta de escrever.", "he likes reading but he doesn't like writing", "read write", "Like + -ing, na afirmação e na negação."),
      f("Eles estão tentando aprender.", "they are trying to learn", "learning try", "Are trying; to learn."),
      fala("What can you do well? What do you want to learn? What are you learning now?", "Três perguntas, três formas: can + puro, want to + puro, am + -ing.", ["I can...", "I want to..., because...", "I'm learning..., so..."])] },
    { id: "b1s3d4", foco: "Conversar", t: "The new neighbor", min: 20, passos: [
      nota("Não responda só yes ou no", ["Resposta curta mata a conversa. Use a regra **1 + 1**: responda e ligue mais uma ideia.", "- Yes, I do, **but** only on weekends.", "- No, I don't, **because** it's far.", "- I leave at seven, **so** I get up at six.", "Nas próximas falas, use sempre um conectivo."]),
      papo("No elevador do seu prédio.", "Hi! Do you live here? I'm your new neighbor.", "Oi! Você mora aqui? Sou seu novo vizinho.", ["Yes, I do. Welcome! I live on the third floor.", "Yes, I live here with my family, so we are neighbors!"]),
      papo("", "Is it noisy here at night?", "Aqui é barulhento à noite?", ["A little, so I close the windows.", "No, it isn't, but the dogs wake up early."]),
      papo("", "What time do you usually leave for work?", "Que horas você costuma sair para o trabalho?", ["I leave at seven, so I get up at six.", "At eight, but I want to leave earlier."]),
      papo("", "Do you know a good place to eat near here?", "Conhece um lugar bom para comer aqui perto?", ["Yes. There is a small restaurant on the corner, and you can walk there.", "Yes, but it closes on Mondays."]),
      papo("", "What do you do on weekends?", "O que você faz nos fins de semana?", ["First I study, then I rest.", "I train in the morning, then I watch the fights."]),
      papo("", "I want to learn Portuguese. What should I do?", "Quero aprender português. O que devo fazer?", ["You should talk to people every day.", "Start by listening to music, then try speaking."]),
      q("What should I do? — You should ___ more.", ["practice", "practices", "practicing"], 0, "Should: verbo puro."),
      q("I get up at six, ___ I leave at seven.", ["then", "than", "because"], 0, "Sequência: then."),
      f("Você deveria falar com as pessoas.", "you should talk to people", "talking talks", "Should talk."),
      f("Fecha às segundas, então vá hoje.", "it closes on Mondays so go today", "close because", "It closes; so go."),
      f("Eu saio às sete, então acordo às seis.", "I leave at seven so I get up at six", "leaves because", "I leave, so I get up."),
      f("Ela quer aprender português.", "she wants to learn Portuguese", "learning want", "Wants to learn."),
      { k: "ia", t: "Quer continuar a conversa?", txt: "Let's have a 5-minute conversation in English. You are my new neighbor and you want tips about the neighborhood and about learning Portuguese. My level is about A2/B1. Ask one short question at a time and wait for my answer. If I answer with only yes or no, ask me to say more. Don't correct me during the conversation. At the end, show my 3 most important mistakes with the corrections and explain them in Portuguese." },
      fala("Give three tips to a tourist in your city.", "Dê três dicas a um turista na sua cidade. Use should, can e because.", ["You should...", "You can..., but...", "Don't..., because..."])] },
    { id: "b1s3d5", foco: "Prova real", t: "The man who fixes clocks", min: 20, passos: [].concat(
      ler("The man who fixes clocks", ["In a small shop in Porto Alegre, Mr. Ito repairs old clocks. He opens at nine, but he arrives at seven. He wants to work in silence, so he doesn't turn on the radio. First he cleans each piece, then he puts everything back together.", "Some clocks are worth very little. People bring them because they have a story: a father, a grandmother, an old house. \"They don't want to know the time,\" he says. \"They want to hear the sound again.\"", "Mr. Ito is teaching his granddaughter now. She learns fast, but she wants to finish everything in one day. He never gets angry. He takes the clock from her hands, smiles and says, \"You can't rush a clock.\""], [
        q("Why does he arrive at seven?", ["The shop opens at seven", "He wants to work in silence", "He lives far away"], 1, "Ele quer trabalhar em silêncio antes de abrir."),
        q("Why do people bring cheap clocks?", ["To sell them", "Because the clocks have a story", "To know the time"], 1, "\"They want to hear the sound again\"."),
        q("\"Worth very little\" quer dizer:", ["que valem pouco", "que são pequenos", "que atrasam"], 0, "Worth = que vale."),
        q("O que ele ensina à neta com a última frase?", ["Técnica", "Paciência", "A vender"], 1, "Não dá para apressar um relógio.")]),
      ouvir("My evening in one minute", [["", "Here is my evening in one minute."], ["", "I get home at six, but I don't sit down. If I sit down, I don't get up again!"], ["", "So I change my clothes and cook something simple."], ["", "Then I call my sister. She talks, and I wash the dishes."], ["", "After eating, I study for twenty minutes."], ["", "I can't study longer, because I start falling asleep."], ["", "Before going to bed, I write one good thing about the day."], ["", "Some days I write a lot. Some days I just write: lunch."]], [
        q("Por que a pessoa não se senta ao chegar?", ["Não levanta mais", "Não tem sofá", "Está atrasada"], 0, "\"If I sit down, I don't get up again\"."),
        q("O que faz enquanto a irmã fala?", ["Cozinha", "Lava a louça", "Estuda"], 1, "\"She talks, and I wash the dishes\"."),
        q("O que escreve antes de dormir?", ["A lista de tarefas", "Uma coisa boa do dia", "Uma mensagem"], 1, "\"One good thing about the day\".")]),
      [f("Ele quer trabalhar em silêncio, então chega cedo.", "he wants to work in silence so he arrives early", "working arrive because", "Wants to work; so he arrives."),
        f("Eu escrevo antes de dormir.", "I write before sleeping", "sleep writing writes", "I write; before sleeping."),
        f("Ela não consegue estudar porque está cansada.", "she can't study because she is tired", "studies so", "Because = motivo."),
        f("Ele está ensinando a neta dele.", "he is teaching his granddaughter", "teaches teach her", "Is teaching; dele = his."),
        f("Primeiro ela cozinha, depois lava a louça.", "first she cooks then she washes the dishes", "cook wash than", "She cooks, she washes."),
        fala("Describe your normal day, from morning to night.", "A mesma pergunta de segunda. Tente ligar as ideias com then, so, but e because.", ["I wake up at...", "Then...", "..., so..."])]) }
  ] };

  /* ================= semana 4: revisão e teste ================= */
  const S4 = { t: "Revisão e teste", regra: "Tudo misturado", con: "because, but, so, then", dias: [
    { id: "b1s4d1", foco: "Ler", t: "The voice next to the champion", min: 20, passos: [].concat(
      [nota("Semana de juntar tudo", ["Nada de regra nova. As três formas e os quatro conectivos agora aparecem misturados, como na vida real."])],
      [q("\"Crowd\" é:", ["a plateia, a multidão", "a comissão", "a equipe"], 0, "Quem grita na arena.", "The champion is breathing hard, and the [[crowd]] is screaming."),
        q("\"Get lost\" quer dizer:", ["ganhar", "se perder", "ficar bravo"], 1, "Traduzir palavra por palavra faz a gente se perder.", "\"If you translate every word, you [[get lost]],\" she explains."),
        q("\"Notices\" quer dizer:", ["avisa", "percebe", "esquece"], 1, "Ela disfarça, e ninguém percebe.", "Sometimes she forgets a name, so she says \"my great team\". Nobody [[notices]].")],
      ler("The voice next to the champion", ["When a Brazilian champion wins in Las Vegas, the arena listens to a person who isn't fighting. Paula is an interpreter. She stands next to the champion, listens to every word and then says it again in English.", "It looks easy, but it isn't. The champion is breathing hard, the crowd is screaming, and he doesn't stop talking. Paula can't write everything, so she remembers the ideas, not the words. \"If you translate every word, you get lost,\" she explains.", "Before going to the arena, she drinks water and reads the names of the coaches. Names are the hard part. Sometimes she forgets one, so she says \"my great team\". Nobody notices."], [
        q("What does Paula do?", ["She fights", "She translates for the champion", "She trains the champion"], 1, "Interpreter: traduz a fala na hora."),
        q("Why does she remember the ideas and not the words?", ["She can't write everything", "The champion speaks English", "She doesn't like words"], 0, "\"Can't write everything, so she remembers the ideas\"."),
        q("Que conselho dela serve para você ouvindo inglês?", ["Traduzir palavra por palavra", "Seguir a ideia, não cada palavra", "Decorar nomes"], 1, "\"If you translate every word, you get lost\".")]),
      [q("He doesn't stop ___.", ["talk", "talks", "talking"], 2, "Stop + -ing."),
        q("She ___ next to the champion.", ["stand", "stands", "standing"], 1, "She stands."),
        q("The crowd is ___.", ["scream", "screams", "screaming"], 2, "Is + -ing."),
        f("Parece fácil, mas não é.", "it looks easy but it isn't", "look doesn't", "It looks."),
        f("Ela não consegue escrever tudo.", "she can't write everything", "writes writing", "Can't write."),
        f("Ele está falando, então ela está ouvindo.", "he is talking so she is listening", "talks listens because", "Is talking, is listening."),
        f("Ela lê os nomes antes de trabalhar.", "she reads the names before working", "read work works", "She reads; before working."),
        f("Ninguém percebe porque ela sorri.", "nobody notices because she smiles", "notice smile so", "Nobody pede -s, como he."),
        fala("Explain a job you know well. What does the person do? What is hard about it?", "Explique um trabalho que você conhece bem. O que a pessoa faz? O que é difícil?", ["A ... works...", "He can't..., so...", "It looks easy, but..."])]) },
    { id: "b1s4d2", foco: "Ouvir", t: "The bag is in Denver", min: 20, passos: [].concat(
      ouvir("The bag is in Denver", [["Clerk", "Good evening. How can I help you?"], ["Fighter", "My bag isn't here, and everyone is leaving."], ["Clerk", "What does it look like?"], ["Fighter", "It's big and black. It has a red towel on it."], ["Clerk", "What is in the bag?"], ["Fighter", "My gloves and my shorts. I'm fighting on Saturday!"], ["Clerk", "Don't worry, sir. I'm looking for it now. Your bag is in Denver."], ["Fighter", "Denver? But I'm in Dallas!"], ["Clerk", "It arrives tomorrow morning. Can you write your address here?"], ["Fighter", "Sure. So today I'm training in jeans."]], [
        q("Como é a mala?", ["Pequena e vermelha", "Grande e preta", "Azul, com uma toalha"], 1, "\"It's big and black\"."),
        q("Por que ele está preocupado?", ["Vai lutar no sábado", "Perdeu o voo", "Perdeu o passaporte"], 0, "\"I'm fighting on Saturday\"."),
        q("Quando a mala chega?", ["Hoje à noite", "Amanhã de manhã", "No sábado"], 1, "\"Tomorrow morning\"."),
        q("O que a atendente pede?", ["O endereço por escrito", "O passaporte", "Uma foto da mala"], 0, "\"Can you write your address here?\"")]),
      [dit("what does it look like", "do looks", "Como ela é?"),
        dit("I'm looking for it now", "look at", "Estou procurando agora."),
        dit("can you write your address here", "writing do", "Pode escrever seu endereço aqui?"),
        video("G2xWg2ckKHI", "What are you doing today? (Easy English 8)", "Easy Languages", "São entrevistas de rua com uns 3 minutos e meio. Repare em quem responde com -ing.", TAREFA),
        f("Estou procurando minha mala.", "I am looking for my bag", "look to", "Look for = procurar."),
        f("Ele precisa treinar, mas a mala não está aqui.", "he needs to train but the bag isn't here", "training need doesn't", "Needs to train."),
        f("A mala chega amanhã, então não se preocupe.", "the bag arrives tomorrow so don't worry", "arrive because", "The bag = it: arrives."),
        f("Como ele é?", "what does he look like", "looks how is", "Aparência: what does he look like?"),
        fala("Your bag is lost at the airport. Explain the problem.", "Sua mala sumiu no aeroporto. Explique o problema ao atendente.", ["My bag isn't...", "It's... and it has...", "I need it because..."])]) },
    { id: "b1s4d3", foco: "Gramática", t: "Tudo misturado", min: 20, passos: [
      nota("Um segundo antes de responder", ["Pergunte sempre: **que palavra vem antes do verbo?**", "- do, does, can, should, to → write", "- am, is, are, before, after, without, stop, like → writing", "- he, she, it, direto → writes"]),
      q("My sister ___ to music when she studies.", ["listen", "listens", "listening"], 1, "My sister = she, direto no verbo."),
      q("Does she ___ at home?", ["work", "works", "working"], 0, "Does: verbo puro."),
      q("We are ___ dinner.", ["make", "makes", "making"], 2, "Are: -ing."),
      q("I can't talk now. I'm ___.", ["drive", "drives", "driving"], 2, "I'm: -ing."),
      q("He goes to work without ___ breakfast.", ["eat", "eats", "eating"], 2, "Without: -ing."),
      q("They need to ___ the house.", ["clean", "cleans", "cleaning"], 0, "To: verbo puro."),
      q("___ in English every day helps a lot.", ["Write", "Writes", "Writing"], 2, "A atividade como assunto da frase."),
      q("I'm hungry, ___ I'm making a sandwich.", ["so", "because", "but"], 0, "Resultado: so."),
      q("The phone is old, ___ it works well.", ["so", "because", "but"], 2, "Virada: but."),
      q("Qual está certa?", ["He don't can come.", "He can't come.", "He doesn't can comes."], 1, "Can faz a própria negativa: can't."),
      f("Meu amigo não gosta de cozinhar, então ele pede comida.", "my friend doesn't like cooking so he orders food", "cook order because", "Doesn't like cooking; he orders."),
      f("Ela está estudando porque quer mudar de trabalho.", "she is studying because she wants to change jobs", "studies want changing", "Is studying; wants to change."),
      f("Eu deveria ligar para ela antes de sair.", "I should call her before leaving", "calling leave leaves", "Should call; before leaving."),
      f("Ele trabalha à noite, mas não dorme de dia.", "he works at night but he doesn't sleep during the day", "work sleeps don't", "Works; doesn't sleep."),
      f("Aprender é lento, mas funciona.", "learning is slow but it works", "learn work", "Learning como nome; it works."),
      f("Eles estão esperando porque o ônibus está atrasado.", "they are waiting because the bus is late", "wait waits so", "Are waiting."),
      fala("Why are you learning English? What is hard? What can you do now?", "Por que você está aprendendo inglês? O que é difícil? O que já consegue fazer?", ["I'm learning... because...", "...ing is hard, but...", "Now I can..., so..."])] },
    { id: "b1s4d4", foco: "Conversar", t: "Six questions on a plane", min: 20, passos: [
      nota("Sem rede", ["Seis perguntas que qualquer pessoa faz ao te conhecer. Desta vez, fale por uns 20 segundos em cada uma, com pelo menos um conectivo, antes de ver os exemplos."]),
      papo("No avião, a pessoa ao lado puxa conversa.", "Hi! Do you travel a lot?", "Oi! Você viaja muito?", ["No, I don't, because I work a lot, but I want to travel more.", "Not really, so I'm a little nervous!"]),
      papo("", "What do you do in Brazil?", "O que você faz no Brasil?", ["I work during the day, then I study at night.", "I work in an office, but I'm studying for an exam."]),
      papo("", "Are you studying anything now?", "Você está estudando alguma coisa agora?", ["Yes, I'm studying for a big exam, so I don't have much free time.", "I'm learning English because I want to understand interviews."]),
      papo("", "What do you like doing on weekends?", "O que gosta de fazer no fim de semana?", ["I like training and watching fights.", "I like resting, but I usually study a little."]),
      papo("", "Tell me about your best friend.", "Fale do seu melhor amigo ou amiga.", ["He lives near my house, and he makes me laugh.", "She works a lot, so we don't meet every week."]),
      papo("", "What does a normal day look like for you?", "Como é um dia normal para você?", ["I wake up early, go to work, then study. I sleep late, but I'm trying to change that.", "It's busy, so I plan everything before going to bed."]),
      f("Estou estudando para uma prova, então não tenho muito tempo.", "I am studying for an exam so I don't have much time", "study doesn't because", "Am studying; don't have."),
      f("Eu gosto de assistir a lutas.", "I like watching fights", "watch watches", "Like + -ing."),
      f("Ele mora perto da minha casa.", "he lives near my house", "live living", "He lives."),
      f("Estou tentando mudar isso.", "I am trying to change that", "try changing", "Am trying; to change."),
      { k: "ia", t: "Quer continuar a conversa?", txt: "Let's have a 5-minute conversation in English. You are sitting next to me on a plane. My level is about A2/B1. Ask me about my work, my friends, my weekends and my plans, one short question at a time, and wait for my answer. Don't correct me during the conversation. At the end, show my 3 most important mistakes, especially verb forms (write, writes, writing) and linking words, and explain them in Portuguese." },
      fala("Introduce yourself to someone on a plane. Don't stop for one minute.", "Apresente-se sem parar por um minuto. Se travar, use Let me think ou I mean.", ["Hi, I'm...", "I work..., but...", "I'm learning... because..."])] },
    { id: "b1s4d5", tipo: "teste", foco: "Teste", t: "Teste do Bloco 1", min: 15, passos: [].concat(
      [nota("Hora de comparar", ["Mesmo formato do teste inicial, com material novo. As respostas aparecem no fim.", "- 80% ou mais: siga para o Bloco 2.", "- De 60% a 79%: siga, revendo os erros.", "- Menos de 60%: repita uma semana só do que falhou."])],
      [f("Meu irmão assiste a lutas todo sábado.", "my brother watches fights every Saturday || every Saturday my brother watches fights", "watch watching", "My brother = he: watches."),
        f("Nós não treinamos aos domingos.", "we don't train on Sundays", "doesn't trains", "We don't + train."),
        f("Eles estão escrevendo uma carta.", "they are writing a letter", "write writes", "Are writing."),
        f("Sua irmã trabalha aqui?", "does your sister work here", "do works is", "Does + work."),
        f("Ela quer sair, mas está chovendo.", "she wants to leave but it is raining", "want rains leaving", "Wants to leave; is raining."),
        f("Ele não corre porque o joelho dele dói.", "he doesn't run because his knee hurts", "don't runs hurt", "Doesn't run; his knee hurts."),
        f("Cozinhar é divertido.", "cooking is fun", "cook cooks", "A atividade como assunto: cooking."),
        f("Ele estuda depois de comer.", "he studies after eating", "study eat eats", "He studies; after eating."),
        f("É cedo, então nós podemos esperar.", "it is early so we can wait", "waiting because", "So; can wait."),
        f("O que ela está fazendo?", "what is she doing", "do does", "Is she doing.")],
      ouvir("At the restaurant", [["Waiter", "Good evening. Are you ready to order?"], ["Customer", "Almost. What is the soup today?"], ["Waiter", "It's pumpkin soup. The chef makes it every Friday."], ["Customer", "It sounds good, but I can't have milk. Does it have milk?"], ["Waiter", "Yes, it does. But the chef can make it without milk. It takes ten more minutes."], ["Customer", "That's fine. I'm waiting for a friend, so I'm not in a hurry."], ["Waiter", "Do you want something to drink?"], ["Customer", "Just water, please. I'm driving tonight."]], [
        q("Quando o chef faz essa sopa?", ["Todo dia", "Toda sexta", "Só no inverno"], 1, "\"Every Friday\"."),
        q("Qual é o problema da cliente com a sopa?", ["Está fria", "Tem leite", "É cara"], 1, "\"I can't have milk\"."),
        q("Qual é a solução?", ["Trocar por salada", "Fazer sem leite", "Voltar amanhã"], 1, "\"The chef can make it without milk\"."),
        q("Por que ela não se importa de esperar?", ["Está esperando alguém", "Não está com fome", "O lugar é bonito"], 0, "\"I'm waiting for a friend\"."),
        q("Por que ela pede só água?", ["É de graça", "Vai dirigir", "Está doente"], 1, "\"I'm driving tonight\".")]),
      ler("The chess table", ["There is a stone chess table in a square in Recife. Every afternoon, Antônio sits there and puts the pieces in place. He doesn't play alone. He waits.", "Office workers pass by and look at their phones. A boy who sells water stops and moves one piece. Then he goes back to work. An hour later, he comes back, looks at the board and moves another one.", "One game can take a week. Antônio never tells the boy what to do, but he always smiles before losing a piece. \"He thinks he is selling water,\" the old man says. \"He is learning to wait, so he is learning to win.\""], [
        q("What does Antônio do every afternoon?", ["He sells water", "He sits at the chess table and waits", "He works in an office"], 1, "\"Sits there... He waits\"."),
        q("Who plays with him?", ["An office worker", "A boy who sells water", "His son"], 1, "\"A boy who sells water stops and moves one piece\"."),
        q("Why can one game take a week?", ["The boy plays between work", "The table is broken", "They don't know the rules"], 0, "Ele joga uma peça e volta ao trabalho."),
        q("\"Before losing a piece\" quer dizer:", ["antes de perder uma peça", "depois de ganhar", "sem mexer na peça"], 0, "Before + -ing: antes de."),
        q("O que Antônio acha que o menino aprende?", ["A vender", "A ter paciência para vencer", "A fazer contas"], 1, "\"He is learning to wait, so he is learning to win\".")]),
      [FALA_TESTE()]) }
  ] };

  const BLOCOS = [
    { id: "b1", t: "Quando a palavra muda", d: "write, writes, writing", ctx: "Luta, treino, rotina", semanas: [S1, S2, S3, S4] },
    { id: "b2", t: "Contar o que aconteceu", d: "wrote, then, because, so", ctx: "Histórias, fim de semana" },
    { id: "b3", t: "Perguntar e responder", d: "to write ou writing", ctx: "Trabalho, viagem" },
    { id: "b4", t: "Dar opinião", d: "but, although, however", ctx: "Filmes, debates" },
    { id: "b5", t: "Frases mais longas", d: "who, which, that, have written", ctx: "Notícias" },
    { id: "b6", t: "Misturar tudo", d: "sem roteiro", ctx: "Tecnologia, temas livres" }
  ];
  const AULAS = [T0]; BLOCOS.forEach(b => (b.semanas || []).forEach((s, i) => s.dias.forEach((d, j) => { d.bloco = b.id; d.sem = i + 1; d.dia = j + 1; AULAS.push(d); })));

  /* tradução ao tocar na palavra: toda palavra dos textos e áudios precisa estar aqui ou em NOMES (há teste) */
  const NOMES = "Alegre Ana Antônio Bia Celia Costa Dallas Daniel Danny Denver Ito Las Leo Lisbon Manaus Marcos Paula Porto Rafael Recife Rosa Teresa Tom Vegas".split(" ");
  const G = {}; (
    "a=um, uma|about=sobre|address=endereço|after=depois de|afternoon=tarde|again=de novo|alarm=despertador, alarme|all=todos, tudo|almost=quase|" +
    "alone=sozinho|already=já|always=sempre|amazing=incrível|an=um, uma|and=e|angry=bravo, com raiva|another=outro|answer=resposta|" +
    "any=algum; nenhum|anything=nada; qualquer coisa|are=são, estão|arena=arena|arms=braços|arrives=chega|as=como|asks=pergunta|asleep=dormindo (fall asleep: pegar no sono)|" +
    "at=em, às|back=de volta; costas|backpack=mochila|bag=bolsa, mala|bags=malas|baker=padeiro|bakery=padaria|be=ser, estar|beans=feijão|" +
    "because=porque|bed=cama|before=antes de|bench=banco|better=melhor|between=entre|big=grande|bigger=maior|black=preto|" +
    "blood=sangue|board=tabuleiro|body=corpo|book=livro|books=livros|boy=menino|brazilian=brasileiro|bread=pão|breakfast=café da manhã|" +
    "breathing=respirando (breathing hard: ofegante)|bring=trazer, traga|brings=traz|bus=ônibus|but=mas|buy=comprar, compre|buying=comprando|buys=compra|by=por, perto|" +
    "call=ligar, ligue|calls=liga para|calm=calmo|can=pode, consegue|can't=não pode, não consegue|cap=boné|carries=carrega|champion=campeão|change=trocar, mudar|" +
    "cheap=barato|checks=confere|chef=chef de cozinha|chess=xadrez|chicken=frango|children=crianças|children's=das crianças|chooses=escolhe|city=cidade|" +
    "cleaning=limpando|cleans=limpa|clock=relógio|clocks=relógios|closed=fechado|closes=fecha|closing=fechando|clothes=roupas|coach=treinador|" +
    "coaches=treinadores|coffee=café|cold=frio|come=vir, vem|comes=vem|coming=vindo, chegando|complaining=reclamando|cook=cozinhar|cooks=cozinheiros|" +
    "corner=esquina|counting=contando|crowd=multidão, plateia|cutman=quem cuida dos cortes do lutador|cuts=cortes|daughter=filha|day=dia|days=dias|different=diferente|" +
    "dishes=louça (wash the dishes: lavar a louça)|do=fazer; palavra de pergunta|does=faz; palavra de pergunta|doesn't=não (he, she, it)|don't=não (I, you, we, they)|down=para baixo|drink=beber|drinks=bebe|drive=dirigir, dirijo|" +
    "drives=dirige|driving=dirigindo|each=cada|early=cedo|easily=facilmente|easy=fácil|eat=comer|eating=comer, comendo|eight=oito|" +
    "ends=termina|english=inglês|evening=noite (começo)|event=evento|every=todo, cada|everyone=todo mundo|everything=tudo|explains=explica|face=rosto|" +
    "fall=cair (fall asleep: pegar no sono)|falling=caindo (falling asleep: pegando no sono)|fast=rápido|father=pai|feel=sentir, sinto|feeling=sensação|fight=luta; lutar|fighter=lutador, lutadora|fighter's=do lutador|" +
    "fighters=lutadores|fighting=lutando|fights=lutas|fills=enche|finds=encontra|fine=bem, tudo bem|finish=terminar|first=primeiro|five=cinco|" +
    "for=para, por|forgets=esquece|forty=quarenta|four=quatro|fresh=fresco|friday=sexta-feira|fridays=sextas-feiras|friend=amigo, amiga|friends=amigos|" +
    "from=de (origem)|front=frente|full=cheio, lotado|game=jogo, partida|get=ficar; chegar; levantar (get up)|gets=fica (gets on: sobe no ônibus)|gives=dá|gloves=luvas|go=ir|" +
    "goals=objetivos|goes=vai; fica|going=indo|good=bom, boa|granddaughter=neta|grandmother=avó|great=ótimo|group=grupo|gym=academia|" +
    "hands=mãos|hard=difícil; duro|harder=mais ainda, com mais força|has=tem|have=ter, tenho|he=ele|head=cabeça|hear=ouvir|hearing=ouvir, ouvindo|" +
    "help=ajudar, ajuda|helps=ajuda|her=ela; dela|here=aqui|hey=ei, oi|hi=oi|him=ele, o|his=dele|holding=segurando|" +
    "home=casa|homework=lição de casa|hour=hora|hours=horas|house=casa|how=como|hurry=pressa|hurt=doem|hurting=doendo|" +
    "i=eu|i'm=eu sou, eu estou|ice=gelo|ideas=ideias|if=se|in=em, dentro de|interpreter=intérprete|irons=passa a ferro|is=é, está|" +
    "isn't=não é, não está|it=isso; ele, ela (coisa)|it's=é, está|jeans=calça jeans|jokes=brinca; piadas|just=só, apenas|kick=chutar|kitchen=cozinha|knee=joelho|" +
    "know=saber, sei|knows=sabe, conhece|last=último|late=tarde|later=depois, mais tarde|learning=aprendendo|learns=aprende|leaves=sai de|leaving=indo embora|" +
    "legs=pernas|library=biblioteca|lifting=levantando|like=gostar; como (look like: parecer)|line=fila|listening=ouvindo|listens=ouve|little=pouco|lives=mora|" +
    "longer=mais tempo|look=olhar; parecer|looking=procurando (looking for)|looks=olha; parece|losing=perder, perdendo|lost=perdido|lot=muito (a lot)|love=amar|loves=ama, adora|" +
    "lunch=almoço|machine=máquina|make=fazer|makes=faz|man=homem|me=me, mim|meet=se encontram|milk=leite|mind=se importar|" +
    "minute=minuto|minutes=minutos|mistakes=erros|more=mais|morning=manhã|most=a maioria|mother=mãe|moves=move|mr=senhor|" +
    "my=meu, minha|name=nome|names=nomes|near=perto de|need=precisar, precisam|needs=precisa|nervous=nervoso|never=nunca|next=próximo; ao lado (next to)|" +
    "night=noite|nights=noites|nine=nove|no=não; nenhum|nobody=ninguém|not=não|notebook=caderno|notices=percebe|now=agora|" +
    "numbers=números|nurses=enfermeiros|of=de|office=escritório|old=velho, antigo|older=mais velhos|on=em, sobre|one=um, uma|ones=os, as (no lugar do nome)|" +
    "only=só, apenas|open=aberto|opens=abre|opponent's=do adversário|opponents=adversários|or=ou|order=pedir|other=outro|out=fora|" +
    "page=página|park=parque|parks=estaciona|part=parte|pass=passar (pass by: passar por perto)|people=pessoas|perfect=perfeito|person=pessoa|phone=celular|" +
    "phones=celulares|pictures=figuras|piece=peça|pieces=peças|place=lugar|play=jogar|plays=toca|please=por favor|podcast=podcast|" +
    "point=ponto|pool=piscina|problem=problema|professional=profissional|pumpkin=abóbora|punch=dar socos|put=pôr, coloque|puts=coloca|question=pergunta|" +
    "quiet=silencioso|racing=competindo, em corrida|radio=rádio|raining=chovendo|read=ler, leio|reading=lendo|reads=lê|ready=pronto|really=realmente, muito|" +
    "red=vermelho|regrets=se arrepende de|remembers=lembra|repairs=conserta|reps=repetições|reservation=reserva|rest=descanso|rice=arroz|right=certo; né?|" +
    "road=estrada|round=round, assalto|rounds=rounds|rule=regra|run=correr, corro|runners=corredores|running=correndo|runs=corre|rush=apressar|" +
    "same=mesmo, mesma|saturday=sábado|says=diz|screaming=gritando|seconds=segundos|secret=segredo|see=ver|sees=vê|sell=vender|" +
    "selling=vendendo|sells=vende|sets=séries|seven=sete|shakes=balança|she=ela|shelves=prateleiras|shoes=sapatos, tênis|shop=loja|" +
    "shorts=calção|shower=banho|silence=silêncio|simple=simples|sir=senhor|sister=irmã|sit=sentar|sits=senta|sitting=sentado|" +
    "six=seis|sixty=sessenta|sixty-eight=sessenta e oito|sleep=dormir, durmo|sleeping=dormindo, dormir|slowly=devagar|small=pequeno|smiles=sorri|so=então, por isso|" +
    "some=alguns, algumas|someone=alguém|something=algo, alguma coisa|sometimes=às vezes|son=filho|song=música|sound=som|sounds=parece (pelo que se ouve)|soup=sopa|" +
    "spar=treinar lutando|spars=treina lutando|square=praça|squats=agachamentos|standing=em pé|stands=fica em pé|start=começar|starting=começar, começando|starts=começa|" +
    "staying=ficando, hospedado|still=ainda|stone=pedra|stop=parar|stops=para; pontos de ônibus|story=história|students=estudantes|studies=estuda|study=estudar, estudo|" +
    "sun=sol|sundays=domingos|sure=claro|table=mesa|take=tomar, levar|takes=leva; pega|talk=conversar, falar|talking=conversando, falando|talks=fala|" +
    "teaching=ensinando|team=equipe|tell=contar, contam|tells=diz, conta|ten=dez|texting=mandando mensagem|thanks=obrigado|that's=isso é|the=o, a, os, as|" +
    "their=deles, delas|them=eles, elas|then=depois, então|there=lá; há (there is)|they=eles, elas|they're=eles são, eles estão|thing=coisa|thinks=acha, pensa|this=este, isto|" +
    "three=três|thursday=quinta-feira|ticket=ingresso|time=hora; tempo; vez|tired=cansado|title=título|to=para; marca do verbo|today=hoje|together=junto, juntos|" +
    "tomorrow=amanhã|tonight=hoje à noite|too=também|towel=toalha|training=treino; treinando|trains=treina|translate=traduzir|treadmill=esteira|tree=árvore|" +
    "trust=confiar, confio|turn=ligar (turn on)|turns=liga (turns on)|twenty=vinte|twice=duas vezes|two=dois, duas|tying=amarrando|uniform=uniforme|up=para cima (wake up: acordar)|" +
    "use=usar|usually=geralmente|van=furgão, van|very=muito|videos=vídeos|villages=vilarejos|wait=esperar|waiting=esperando|waits=espera|" +
    "wake=acordar|wakes=acorda|want=querer, quero|wants=quer|wash=lavar, lavo|washes=lava|watch=assistir|watches=assiste|watching=assistir, assistindo|" +
    "water=água|we=nós|weak=fraco|wearing=usando, vestindo|week=semana|weigh-in=pesagem|weight=peso|weights=pesos|welcome=bem-vindo|" +
    "well=bem|wet=molhados|what=o que, qual|when=quando|while=enquanto|who=quem; que|wife=esposa|win=vencer, vence|window=janela|" +
    "wins=vence|with=com|without=sem|woman=mulher|won=venceu|word=palavra|words=palavras|work=trabalho; trabalhar|workers=trabalhadores|" +
    "working=trabalhando; funcionando|workout=treino|works=trabalha; funciona|worry=se preocupar|worth=que vale|wrestling=luta agarrada, wrestling|write=escrever|writes=escreve|writing=escrevendo|" +
    "yellow=amarelo|yes=sim|yet=ainda|you=você|you're=você é, você está|your=seu, sua|yours=o seu"
  ).split("|").forEach(x => { const i = x.indexOf("="); G[x.slice(0, i)] = x.slice(i + 1); });

  const C = { AULAS, BLOCOS, aula: id => AULAS.find(a => a.id === id) || null, G, NOMES };
  if (typeof module !== "undefined" && module.exports) module.exports = C; else raiz.InglesCurso = C;
})(typeof window !== "undefined" ? window : this);

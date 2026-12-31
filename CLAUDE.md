# Meus apps
Repositório pessoal de apps. O dono usa quase só o celular e testa tudo no navegador do celular.

## Prioridade nº 1: nenhuma informação do dono pode se perder
Vale para toda atualização, edição, migração ou refatoração, antes de qualquer outra regra.
- Nunca mude o nome de uma chave de localStorage ou IndexedDB sem migrar os dados antigos para a nova, no próprio app, e testar a migração.
- A validação de cada app (`limpar`/`clean`) precisa aceitar todos os formatos que já existiram e nunca descartar um campo válido. Campo novo entra também em `shared/testes/dados-preservados.test.js`.
- Ações que substituem tudo (importar, restaurar, zerar) guardam antes o estado atual como cópia (`shared/seguranca.js`: `copiaAntes`). Todo app guarda uma cópia por dia ao abrir (`copiaDoDia`) e mostra as cópias para restaurar.
- O que está em andamento (cronômetro de treino, foco, sessão de questões, lição) fica salvo enquanto acontece e volta se o app fechar.
- Os apps nunca recarregam sozinhos com versão nova (isso interrompe o que está em andamento): mostram um aviso e atualizam quando o dono tocar, depois de salvar.
- A sincronização junta, nunca sobrescreve às cegas; o que foi apagado de propósito continua apagado.
- Service worker só mexe no cache dele; nunca apaga localStorage, IndexedDB nem caches de outros apps.
- Antes de concluir uma mudança que toca dados: rodar `node --test` e o teste de navegador do app.

## Regra "E se?": nada fixo (31/12/2026, pedido do dono)
Antes de implantar qualquer coisa, pense como a pessoa usa de verdade, e resolva na mesma entrega (ou diga ao dono o que ficou de fora):
1. **E se esquecer?** Dá para registrar depois, com o tempo e a hora em que aconteceu (esqueceu de apertar "começar", de parar, de anotar ontem).
2. **E se errar?** Dá para corrigir e apagar, e o que foi apagado não volta pela sincronização.
3. **E se a rotina for outra?** Horário, quantidade e ordem se ajustam. O padrão do app é sugestão, nunca obrigação.
4. **E se não quiser usar essa parte?** Dá para desligar ou ignorar sem estragar o resto nem gerar cobrança.
5. **E se acontecer mais de uma vez, ou fora de hora?** (dois cochilos, dois treinos, estudo de madrugada, virada do dia).
6. **E se fechar no meio, ficar sem internet ou usar dois aparelhos?** Nada se perde nem conta em dobro.
O jeito simples continua sendo o primeiro da tela: a flexibilidade fica dobrada, sem mais toques para quem não precisa.

## Metas de vida e filtro de projetos
Ordem das metas do dono: 1. ENEM (principal) · 2. Saúde (treino e sono) · 3. Inglês · 4. Leitura · 5. Projetos (Claude, ATLAS e o resto). Finanças e trabalho (horário normal, sem hora extra) são manutenção, fora da fila.

Toda ideia, pergunta ou projeto novo passa por este filtro antes de virar trabalho, e a resposta começa por ele:
1. Tira tempo do ENEM ou da saúde?
2. Cabe no tempo livre (fim de semana), ou é correção rápida pedida no almoço?
3. Já tem algo ativo nessa área?
4. Atrapalha os planos ou os hábitos (mais telas, mais toques, mais coisa para manter, distração)? O ganho cobre o custo? Funcionalidade antes de enfeite: nada de app "Megazord".
5. Veredito: **Agora** / **Fila** (com a posição) / **Não**.

Fila atual: 1. hub e trilha (ativo; aulas completas no modelo de Surgimento da Sociologia: 129 de 129 prontas em 28/12/2026; próximo passo: a combinar com o dono) · 2. Trilha do dinheiro, módulos 3 a 12 (escrever um módulo quando o anterior estiver perto do fim; cada um com a mesma seriedade de fontes) · 3. Inglês, Blocos 2 a 6 do Plano de 6 meses (um por vez, depois do teste do bloco anterior; veja apps/ingles/CLAUDE.md) · 4. aba Investir no financeiro (reavaliar em fevereiro de 2027, perto da primeira compra) · 5. ATLAS como aplicativo Android (APK): versão 1.0 em `baixar/` desde 31/12/2026; o dono instalou e trouxe os dados do Chrome no mesmo dia, e deu certo. Dali em diante ele usa o aplicativo: nada pode exigir desinstalar. Guardado da Trilha (31/12/2026, pedido do dono; não é prioridade, combinar antes de fazer): **revisão com tempo próprio**. Ele começa a revisão, o tempo conta, "Revisão" aparece entre as matérias nos estudos e, dentro dela, o tempo se divide pelo que foi revisado. Junto, revisar em partes: hoje "Revisar" abre todas as questões vencidas de uma vez, e os cards também vêm todos os que venceram. Como está hoje: cards contam uns 10 s cada, só se for até o último, e caem em "Outro"; questões não contam minutos; conteúdo conta 15 min fixos na matéria; com o cronômetro ligado, cards e conteúdos somam por cima (conta em dobro). A decidir com ele: se a revisão move a roda do ciclo. Guardado para a próxima mudança na fila de compras: princípios na hora de comprar (veja apps/financeiro/CLAUDE.md). Guardado do widget (31/12/2026): o dono achou o desenho do cérebro na tela inicial feio e sem utilidade; não é prioridade, e só volta com outra proposta, que sirva para alguma coisa. Guardado de APIs (pesquisa de 31/12/2026, só ideias, nenhuma aprovada; uma por vez): tempo de tela do próprio Android na bateria do ATLAS; extrato automático no Financeiro pelo Pluggy Passport (grátis para uso pessoal, até 5 conexões, precisa de um servidor para a chave); Selic e IPCA do Banco Central na aba Investir; Open Food Facts por código de barras na Dieta; notícias do IBGE para a Redação. (Feitos: registrar depois o estudo esquecido, acertar o cronômetro e corrigir sessão na Trilha, e mudar de aparelho no ATLAS, em 31/12/2026; saldo dia a dia até o próximo pagamento e "Dá para gastar?" em 10/12/2026; lista de compras com verba por categoria e Trilha do dinheiro, módulos 1 e 2, em 14/12/2026; Início do Financeiro em torno do Livre até o pagamento, Caiu?, próximas contas, caixinhas e conferir com o banco em 18/12/2026; app Dieta (diário de calorias, cardápio da semana com Comi/Troquei, meta que se ajusta pelo peso, no ATLAS) em 20/12/2026; zero lactose, água em ml e 317 alimentos em 20/12/2026; avisos no celular em 23/12/2026, com revisão depois de duas semanas de uso: aviso ignorado muda de horário ou sai; listas de exercícios de Matemática e Natureza, ligação entre temas, aulas em vídeo na ordem, a primeira aula completa e as telas em etapas na Trilha em 23/12/2026; Redação na Trilha, com sorteio de tema e dossiê do nota 1.000, em 23/12/2026; Inglês: teste inicial e Bloco 1 do Plano de 6 meses, 20 aulas, em 24/12/2026; Início do ATLAS com o cérebro e a bateria no lugar da Obra da semana, ciclo de estudo na Trilha e avisos com a cara de cada app em 30/12/2026.)

## Regras
- Cada app fica em apps/<nome>/ e tem o próprio CLAUDE.md. Altere só o app citado na tarefa. Para mudar shared/, avise antes.
- Tecnologia: HTML, CSS e JavaScript puros, sem etapa de build e sem frameworks pesados. Tem que funcionar aberto direto no navegador e no GitHub Pages.
- Mobile first: toda tela é pensada primeiro para celular.
- Dados pessoais nunca entram no repositório. Ficam no localStorage, e todo app tem botões de exportar e importar em JSON.
- Lógica (cálculos, pontuação, datas, progresso) fica em funções separadas da interface e tem testes com node --test. Rode os testes antes de concluir. Todo bug corrigido ganha um teste.
- Mudanças grandes: mostre o plano antes de implementar.
- Fases só para projeto grande (app novo, jogo). Ajuste em app existente é feito de uma vez, desde que não atrapalhe o estudo: apresente o conceito antes e depois faça tudo.
- Interface, comentários e mensagens de commit em português. Commits pequenos.

## Equipe de subagentes (desde 16/12/2026)
Ficam em `.claude/agents/`. Primeiro projeto deles: o ATLAS (`apps/hub`); depois valem para os outros apps. A sessão principal é a **maestra**: implementa a lógica, chama cada agente, recebe a entrega e decide o próximo passo. Os agentes não conversam entre si.

| Agente | Função (uma só) | Quando chamar | Mexe em |
|---|---|---|---|
| **planejador** | Filtro de metas, exploração de caminhos e referências, plano | Ideia nova, app novo, mudança grande ou pedido criativo (visual, animação, jogo) | Nada (lê e pesquisa na web) |
| **designer-gravura** | Telas e visual na Gravura, pensando no celular | Tela nova ou mudança visível | Só interface |
| **testador** | Prova que funciona: escreve e roda testes | Sempre que houver código novo ou bug | Só arquivos de teste |
| **guardiao-dos-dados** | Confere se algum dado do dono pode se perder | Sempre que a mudança tocar dados | Nada (lê e roda testes) |
| **documentador** | Deixa `CLAUDE.md`, `AJUDA_ABAS` e a fila em dia | Mudança que o dono vai ver | Só documentação |

**Obrigatórios**: testador em todo código; guardião em toda mudança que toca dados. **Opcionais**: planejador (só o que é grande ou criativo), designer (só tela), documentador (só o que o dono vê). Correção rápida do almoço: sessão principal + testador, e o guardião se tocar dados.

**Um que edita por vez**: designer, testador e documentador nunca rodam ao mesmo tempo, porque mexem na mesma cópia do repositório. Planejador e guardião só leem e podem rodar em paralelo, mas o guardião só roda depois que os testes estiverem escritos.

**Quando a tarefa pega dados e tela**, a ordem é fixa:
1. planejador (se for grande ou criativo) → o dono escolhe o caminho;
2. sessão principal faz a lógica e os dados em `logica.js`, e o testador cobre com testes;
3. designer-gravura monta a tela usando as funções já prontas (se precisar de dado novo, para e pede em "Pendente");
4. testador roda tudo de novo, incluindo o teste de navegador;
5. guardiao-dos-dados revisa a mudança inteira;
6. documentador → commit.
Se um agente encontra algo fora da função dele, não resolve: descreve em "Pendente" e a maestra decide quem faz.

**Entrega** (formato de resposta de todos os agentes):
- **Feito**: o que fez, em poucas linhas.
- **Arquivos**: os que mexeu (ou "nenhum").
- **Pendente**: o que ficou fora da função dele, para quem (ex.: "testador: cobrir `faltaPara` com horário de verão") ou "nada".
- **Alerta**: risco para os dados do dono ou dúvida que precisa de decisão dele, ou "nenhum".

## Apps
- hub: app principal (ATLAS). Abre os outros apps. Veja apps/hub/CLAUDE.md
- enem: veja apps/enem/CLAUDE.md
- treino: veja apps/treino/CLAUDE.md (migrado do artefato do claude.ai)
- ingles: veja apps/ingles/CLAUDE.md (migrado do artefato do claude.ai)
- financeiro: veja apps/financeiro/CLAUDE.md (substitui o artefato do claude.ai)
- diario: veja apps/diario/CLAUDE.md (diário e cadernos, só no aparelho, com senha)
- dieta: veja apps/dieta/CLAUDE.md (dieta e calorias, cardápio da semana, peso)
- android: o ATLAS como aplicativo (APK), com avisos próprios e o widget do cérebro. Veja android/CLAUDE.md
- Estética: Gravura do ATLAS em todos os apps (tema escuro; área da Fátima no claro). Kit e guia em shared/gravura.css e shared/GRAVURA.md.
- Projetos (Valdória, Barbearia, Bar, Garagem, Curso de IA) não entram no repositório: são só links no hub.

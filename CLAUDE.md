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

## Metas de vida e filtro de projetos
Ordem das metas do dono: 1. ENEM (principal) · 2. Saúde (treino e sono) · 3. Inglês · 4. Leitura · 5. Projetos (Claude, ATLAS e o resto). Finanças e trabalho (horário normal, sem hora extra) são manutenção, fora da fila.

Toda ideia, pergunta ou projeto novo passa por este filtro antes de virar trabalho, e a resposta começa por ele:
1. Tira tempo do ENEM ou da saúde?
2. Cabe no tempo livre (fim de semana), ou é correção rápida pedida no almoço?
3. Já tem algo ativo nessa área?
4. Atrapalha os planos ou os hábitos (mais telas, mais toques, mais coisa para manter, distração)? O ganho cobre o custo? Funcionalidade antes de enfeite: nada de app "Megazord".
5. Veredito: **Agora** / **Fila** (com a posição) / **Não**.

Fila atual: 1. hub e trilha (ativo) · 2. Trilha do dinheiro, módulos 3 a 12 (escrever um módulo quando o anterior estiver perto do fim; cada um com a mesma seriedade de fontes) · 3. aba Investir no financeiro (reavaliar em fevereiro de 2027, perto da primeira compra). Guardado para a próxima mudança na fila de compras: princípios na hora de comprar (veja apps/financeiro/CLAUDE.md). (Feitos: saldo dia a dia até o próximo pagamento e "Dá para gastar?" em 10/12/2026; lista de compras com verba por categoria e Trilha do dinheiro, módulos 1 e 2, em 14/12/2026.)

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
Ficam em `.claude/agents/`. Primeiro projeto deles: o ATLAS (`apps/hub`); depois valem para os outros apps.
- **planejador**: filtro de metas e plano curto. Use antes de ideia nova, app novo ou mudança grande. Só lê.
- **designer-gravura**: telas e visual na estética Gravura, pensando no celular. Não mexe em dados.
- **testador**: escreve e roda os testes; todo bug ganha teste antes da correção.
- **guardiao-dos-dados**: revisa contra a Prioridade nº 1 e roda os testes. Use antes de concluir qualquer mudança que toque dados. Só aponta.
- **documentador**: atualiza o `CLAUDE.md` do app, o `AJUDA_ABAS` e a fila daqui.

Fluxo normal: planejador → (dono aprova) → implementação (sessão principal, com o designer-gravura nas telas) → testador → guardiao-dos-dados → documentador → commit. Ajuste pequeno pode pular o planejador; mudança que toca dados nunca pula o guardião.

## Apps
- hub: app principal (ATLAS). Abre os outros apps. Veja apps/hub/CLAUDE.md
- enem: veja apps/enem/CLAUDE.md
- treino: veja apps/treino/CLAUDE.md (migrado do artefato do claude.ai)
- ingles: veja apps/ingles/CLAUDE.md (migrado do artefato do claude.ai)
- financeiro: veja apps/financeiro/CLAUDE.md (substitui o artefato do claude.ai)
- diario: veja apps/diario/CLAUDE.md (diário e cadernos, só no aparelho, com senha)
- Estética: Gravura do ATLAS em todos os apps (tema escuro; área da Fátima no claro). Kit e guia em shared/gravura.css e shared/GRAVURA.md.
- Projetos (Valdória, Barbearia, Bar, Garagem, Curso de IA) não entram no repositório: são só links no hub.

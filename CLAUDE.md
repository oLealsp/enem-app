# Meus apps
Repositório pessoal de apps. O dono usa quase só o celular e testa tudo no navegador do celular.

## Regras
- Cada app fica em apps/<nome>/ e tem o próprio CLAUDE.md. Altere só o app citado na tarefa. Para mudar shared/, avise antes.
- Tecnologia: HTML, CSS e JavaScript puros, sem etapa de build e sem frameworks pesados. Tem que funcionar aberto direto no navegador e no GitHub Pages.
- Mobile first: toda tela é pensada primeiro para celular.
- Dados pessoais nunca entram no repositório. Ficam no localStorage, e todo app tem botões de exportar e importar em JSON.
- Lógica (cálculos, pontuação, datas, progresso) fica em funções separadas da interface e tem testes com node --test. Rode os testes antes de concluir. Todo bug corrigido ganha um teste.
- Mudanças grandes: mostre o plano antes de implementar.
- Interface, comentários e mensagens de commit em português. Commits pequenos.

## Apps
- hub: app principal (ATLAS). Abre os outros apps. Veja apps/hub/CLAUDE.md
- enem: veja apps/enem/CLAUDE.md
- treino: veja apps/treino/CLAUDE.md (migrado do artefato do claude.ai)
- ingles: veja apps/ingles/CLAUDE.md (migrado do artefato do claude.ai)
- financeiro: veja apps/financeiro/CLAUDE.md (substitui o artefato do claude.ai)
- Estética: Gravura do ATLAS. Kit e guia para os outros apps em shared/gravura.css e shared/GRAVURA.md (preparado; só aplicar com a ordem do dono).
- Projetos (Valdória, Barbearia, Bar, Garagem, Curso de IA) não entram no repositório: são só links no hub.

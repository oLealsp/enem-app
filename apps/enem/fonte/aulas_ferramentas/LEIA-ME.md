# Escrever as aulas que faltam, um lote por dia

Combinado com o dono em 23/12/2026: cerca de 11 aulas por dia, de 24 a 31/12 (`lotes.json`), do que mais cai para o que menos cai. **Cada lote de aulas entra no app assim que todos os testes passarem, sem perguntar.** A autorização vale só para lote de aulas: função nova, mudança de tela ou de dados continua precisando de pergunta.

## Passo a passo (de `apps/enem/`)
1. `git fetch origin main claude/eager-ptolemy-0xcl6i`; trabalhar no ramo, com a `main` junta. `python3 fonte/aulas_ferramentas/lote.py falta` mostra o que escrever. Nada a escrever: parar sem avisar.
2. Para cada conteúdo, ler o texto-base e o roteiro em `fonte/dados/conteudos-*.json`, as questões da prova sobre ele em `packs/` e as aulas vizinhas na Trilha.
3. Escrever `novas/<nome>.py`, com `from base import *`, `conteudo="Nome exato"` e `aula={...}`. Exemplos prontos: `modelo/humanas.py`, `modelo/exatas.py`, `modelo/linguagens.py`. O padrão está em `../../CLAUDE.md`, "Aula completa".
4. `lote.py confere`, `lote.py junta`, `cd fonte && python3 build.py && cp index.html ../index.html`. Subir o número da versão no `sw.js`.
5. Olhar as telas: `FOTOS=/pasta node fonte/aulas_ferramentas/foto.cjs "Conteúdo"`. Não pode aparecer ERRO nem LARGURA.
6. Rodar todas as baterias da seção Testes. `teste_gravacao.cjs` tem uma falha conhecida (duas abas); qualquer outra falha segura o lote.
7. Esvaziar `novas/`, atualizar o número de aulas prontas nos dois `CLAUDE.md`, commit, enviar o ramo e, com tudo passando, a `main` (só avanço direto, nunca forçado). Conferir se a publicação terminou.

## O que não se negocia
- Fala com aspas só com `cita()` (sai da prova, palavra por palavra) ou de fonte aberta e lida na hora, com autor, data e endereço. Não achou a fonte: não usa a fala.
- Toda conta é refeita por outro caminho antes de entrar. Gabarito só com `quest()`.
- Conclusão nossa é dita como nossa.
- Lote atrasado não se apressa: aula que não ficou boa passa para o dia seguinte, e o dono fica sabendo.

## Aprendido nos lotes
- Citação e alternativa saem iguais ao banco de questões, até nos erros de digitação (o teste compara palavra por palavra). Se o trecho tem erro, escolha outro trecho; se a alternativa perdeu o expoente, explique antes dela.
- `junta` já impede que `1 000` e `R$ 5` quebrem de linha.
- `cita`: a tela escreve "Palavras de" antes do nome; não comece o nome com artigo.

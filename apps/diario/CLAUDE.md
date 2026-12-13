# diario: Diário
Diário do dia e cadernos de textos próprios, no espírito dos cadernos do da Vinci (criado em 10/12/2026).
Endereço no GitHub Pages: `<pages>/atlas/apps/diario/`. Abre pelo ATLAS (Meus apps); o **← ATLAS** no topo (e na tela da senha) volta para `../hub/`.

## O que faz
Cinco abas numa barra embaixo, no padrão dos outros apps:
- **Hoje**: data por extenso, ‹ › para outros dias e "dias seguidos" escrevendo. Humor do dia (5 rostos desenhados a traço, de Muito mal a Muito bem), emoções (12 palavras, várias por dia), texto livre numa folha pautada com contagem de palavras, "Uma coisa boa de hoje" e os hábitos do dia lidos do ATLAS (só leitura, para ligar humor e rotina).
- **Dias**: calendário do mês com um ponto na cor do humor em cada dia escrito; tocar abre o dia. Embaixo, os dias do mês com o começo do texto.
- **Cadernos**: páginas com título, texto, etiquetas (`#ideia`) e **notas na margem** (anotações curtas com data, como as do da Vinci). `[[Título]]` no texto liga a outra página (a página ligada mostra "citada em"); ligação para página que não existe oferece criar. Busca (sem acento), filtro por etiqueta, fixar no topo, apagar com Desfazer.
- **Destino do ATLAS** (desde 13/12/2026, só leitura de `atlas:hub.destino`): em Hoje, cada item aparece junto dos hábitos com os dias limpos naquele dia, ou "recaída" (`destinoDoHub`, `destinoNoDia`). Em Padrões, o cartão "Destino e humor" (só aparece se houver itens) mostra as recaídas dos últimos 90 dias e o humor nos dias de recaída contra os outros, com 2 dias de recaída e 3 outros com humor (`humorRecaidas`). Nada é gravado do lado do Diário.
- **Padrões**: humor médio de 7 e 30 dias, gráfico do humor dos últimos 30 dias, humor nos dias com e sem cada hábito (só com 3 dias ou mais de cada lado, contando a partir do primeiro registro do hábito) e emoções mais frequentes.
- **Dados**: trancar depois de (ao sair, 1, 5 ou 15 min), trocar a senha, exportar/importar JSON (importar **junta**, com cópia antes), cópias automáticas com restauração, vibração e apagar tudo (com cópia antes).

## Senha
- Fica só no aparelho. Na primeira vez o app pede para criar uma senha (4 caracteres ou mais) e mostra um **código de recuperação** (XXXX-XXXX-XXXX) para anotar fora do celular.
- Guardado em `atlas:diario:senha`: só o resumo PBKDF2-SHA256 (150 mil voltas, com sal) da senha e do código, nunca a senha. Lógica em `criarSenha`, `confere`, `confereCodigo`.
- Os textos **não são cifrados, de propósito**: a senha protege contra quem pega o celular, e esquecer a senha não pode apagar o diário. Exportar, cópias e importar continuam funcionando com os dados legíveis.
- Esqueceu: com o código, cria senha nova na hora. Sem o código, **pedido de tirar a senha** (`atlas:diario:reset` = quando pediu): depois de 24 h o app deixa criar uma senha nova, e os textos continuam lá. Abrir com a senha certa cancela o pedido.
- Tranca ao voltar para o app depois do tempo escolhido (padrão 1 min) e pelo cadeado do topo. 5 erros seguidos = espera de 30 s.
- Navegador sem WebCrypto (página fora de https): abre sem senha e avisa.

## Visual
- Gravura do ATLAS com `data-app="diario"`: violeta-tinta profundo #3A2350 e acento lavanda #C3A6E8 (definidos no próprio `index.html`, sem mexer em `shared/gravura.css`). Área de escrever em folha pautada, títulos em Fraunces.
- Emblema `quill` (no ATLAS e no topo do app): papiro aberto com um esboço de figura no círculo, pena de escrever e tinteiro. Diferente do pergaminho com pena do Inglês, que não tem tinteiro nem esboço.

## Arquivos
- `index.html`: interface, sem build.
- `logica.js`: datas (`isoHoje`, `somaDias`, `gradeMes`, `porExtenso`), humores e emoções, texto (`palavras`, `ligacoes`, `buscar`, `etiquetas`), hábitos do ATLAS (`habitosDoHub`, `feito`, mesma regra do hub), padrões (`humorJanela`, `sequencia`, `humorPorHabito`, `emocoesFrequentes`, `resumo`), senha e validação (`limpar`, `limparDia`, `limparPagina`) e junção da importação (`juntar`). Vale no navegador (`window.DiarioLogica`) e no Node.
- `sw.js`: modo offline (rede primeiro, cache `atlas-diario-vN`, só apaga caches `atlas-diario-`). Aviso de versão nova; só atualiza quando o dono toca, depois de salvar. Suba o `vN` a cada mudança publicada.

## Onde ficam os dados
- **localStorage** `atlas:diario`: `{v, atualizado, dias: {AAAA-MM-DD: {humor 1–5|0, emo: [], txt, bom, em}}, paginas: [{id, t, txt, tags, margem: [{id, t, em}], fixa, criada, editada}], trancar, apagados}`. Dia vazio não é guardado.
- `atlas:diario:senha` (resumos da senha e do código), `atlas:diario:reset` (pedido de tirar a senha), `atlas:diario:aberto` (aba, dia e página abertos, para voltar onde estava), `atlas:diario:copias` (uma por dia, e antes de importar, restaurar ou apagar).
- Salva enquanto digita (300 ms) e ao sair da tela.
- **Não sincroniza**: o dono pediu que o diário fique só no aparelho. Para trocar de celular: Dados › Exportar e importar no outro.
- Lê (só lê) `atlas:hub` para os hábitos.
- **Exportar/Importar**: `atlas-diario-AAAA-MM-DD.json` (`{tipo:"atlas-diario", dados}`). Importar junta: dia pelo `em` mais recente, página pela `editada` mais recente, o apagado continua apagado.

## Testes
- Lógica: `node --test` na raiz (inclui `shared/testes/dados-preservados.test.js`).
- Navegador: `node apps/diario/testes/navegador.js` (criar senha, Hoje com humor, emoções, texto e hábitos, outro dia e calendário, cadernos com ligações, margem, busca, etiquetas e Desfazer, padrões, trancar e reabrir, esqueci com o código, pedido de 24 h, exportar/importar, offline). Só dados fictícios.

## Como usar (tutorial das abas)
- Cada aba abre com um "Como usar" fechado no topo (`AJUDA_ABAS`, no `index.html`). Mudou uma aba? Atualize o texto. Teste: `node apps/hub/testes/ajuda.js`.

## Fase 2 (ideias, ainda não feitas)
- Esboço à mão numa página do caderno (canvas, guardado no IndexedDB).
- Modo Redação: tema, cronômetro de 1h e contagem de linhas, para treinar a redação do ENEM no próprio diário.

# financeiro: Financeiro
Saldo de hoje, previsão até a meta e para onde vai o dinheiro. Substitui o artefato "Painel financeiro" do claude.ai (reescrito em 03/12/2026): o artefato tinha o extrato e os meses escritos no código; aqui o código é genérico e tudo vem dos dados da pessoa.
Endereço no GitHub Pages: `<pages>/atlas/apps/financeiro/`. Abre pelo ATLAS; o **← ATLAS** no topo volta para `../hub/`.

## O que faz
Cinco abas numa barra embaixo, no padrão dos outros apps (refeito em 03/12/2026):
- **Início**: cartão principal na cor da moeda com o saldo de hoje e o uso do cheque especial (atalhos para Contas do mês e Ajustar valores); cartão do fim do período (pior e melhor caso, quanto falta); previsão mês a mês até o mês da meta (ou 3 meses), com juros do limite e aviso quando passa do limite. A previsão começa no saldo de hoje + extra a receber + a renda deste mês ainda sem valor recebido na aba Mês − os gastos deste mês ainda não marcados como pagos (desde 07/12/2026); cada mês seguinte usa os gastos fixos que valem nele. "Pode gastar" usa os gastos fixos do primeiro mês da previsão e diz o mês quando ele é diferente do atual.
- **Mês**: contas do mês (previsto x realizado da renda e contas pagas) e "Para confirmar" (o que conferir no banco).
- **Planejar**: sobra, saídas e pendências no topo; saldo, extra, meta (valor e mês), dia a dia, limite e juros; listas de renda, gastos fixos (liga e desliga; **a partir de** um mês, desde 07/12/2026: antes dele o gasto não aparece no Mês nem conta na previsão), gastos que variam (mínimo e máximo) e pendências (Devo/Pago), com desfazer.
- **Extrato**: importado em CSV (data;descrição;valor;categoria). Saldo dia a dia, entradas, dias no vermelho, juros e tarifas, gastos por categoria e mês a mês.
- **Dados**: sincronização, exportar/importar JSON, cópias automáticas com restauração, apagar.

## Visual
- Gravura do ATLAS: `shared/gravura.css` com `data-app="financeiro"` (acento dourado #D9B45A, cor profunda da moeda #5A4410 no cartão principal).

## Animações
- `shared/movimento.css/js` (desde 03/12/2026, só visual): onda e vibração leve ao tocar, conta paga e item conferido dão um pulo, celebração discreta quando todas as contas do mês ficam pagas, saldo de hoje e pior caso contam até o valor novo ao voltar ao Início, cartões entram em sequência ao trocar de aba, aviso sobe de baixo.
- Dados › Toque: "Vibração ao tocar" (`atlas:vibrar`, vale para todos os apps). Com "reduzir movimento" no celular, nada anima.

## Cenários, verba e compras (fase 2, 05/12/2026)
- **Cenário** (`cen`, padrão `conservador`), trocado com 1 toque no Início e em Compras. Previsto: valores cadastrados, gastos que variam pela média. Conservador: renda −3% e contas +10% (ex.: 880 → 850; 170 → 190). Pessimista: renda −25% e contas +50% com gastos que variam no máximo. Sempre de R$ 10 em R$ 10 (renda para baixo, contas para cima). Margens em `cenCfg`, ajustáveis em Planejar. Pendências ficam de fora.
- **Verba em ordem** (`verba: [{id,n,modo:"valor"|"pct",v,compra}]`; `v` em centavos ou em %). Contas primeiro; o que sobra vai para os envelopes na ordem da lista. Se falta, os últimos ficam sem e o Início mostra "Não cabe".
- **Fila de compras** (`compras: [{id,n,preco,link,cat,feito}]`; `cat` = id do envelope; `feito` = data). Cada categoria junta por mês o que o envelope recebe; o app mostra o mês em que cada item cabe. "Comprei" em 1 toque; reordenar muda a prioridade. Link só http/https.

## Arquivos
- `index.html`: interface, sem build.
- `logica.js`: dinheiro em centavos (`parseValor`, `fmt`), meses (`horizonte`), previsão (`calcular`), extrato (`lerExtratoCSV`, `juntarExtrato`, `resumoExtrato`, `saldoDiario`), cenários (`cenario`), verba em ordem (`distribuirVerba`, `verbaSugerida`), fila de compras (`filaCompras`), validação (`limpar`) e junção (`mesclar`). Vale no navegador (`window.FinLogica`) e no Node.
- `sw.js`: modo offline (cache `atlas-financeiro-vN`). Procura versão nova ao abrir e ao voltar para a tela; mostra "Versão nova pronta · Atualizar" e só recarrega quando o dono toca, depois de salvar (desde 05/12/2026; teste em `apps/hub/testes/versao-nova.js`).

## Onde ficam os dados
- **localStorage** `atlas:financeiro`. Cópias automáticas em `atlas:financeiro:copias` (uma por dia, e antes de importar, restaurar ou apagar). `atlas:financeiro:sync`: última sincronização.
- **Sincronização**: `atlas/financeiro.json` no repositório privado `oLealsp/enem-dados`, com a chave do ATLAS. Na junção, valores e listas do aparelho mais recente; contas pagas de cada mês e extratos se somam.
- **Exportar/Importar**: `atlas-financeiro-AAAA-MM-DD.json` (`{tipo:"atlas-financeiro", dados}`).
- O código começa vazio. Os dados que estavam no artefato viraram um arquivo de importação entregue ao dono fora do repositório.

## Atualização dos dados do dono (padrão desde 07/12/2026)
Quando o dono pedir para atualizar o Financeiro (atualização semanal), siga sempre:
- Gastos fixos e pendências **em ordem de vencimento**, do começo ao fim do mês.
- A nota de cada item começa dizendo de qual pagamento ele sai: **Salário (5º dia útil)** ou **Adiantamento (dia 20)**, seguido do dia do vencimento (ex.: `Adiantamento (dia 20) · dia 25`). Se o pagamento mudar de data no mês (feriado, fim de semana), a nota diz a data certa.
- Conta que vence entre o salário e o dia 19 sai do salário; do dia 20 até o próximo salário, sai do adiantamento.
- Gastos da casa só entram como do dono quando ele disser; os valores ficam só nos dados dele (`atlas/financeiro.json` no `enem-dados`), nunca neste repositório.
- Mês atual: anotar na aba Mês (`meses[AAAA-MM].rec`) o que já entrou e marcar (`pago`) o que já foi pago, porque a previsão conta o resto do mês. "Extra a receber" é só o dinheiro fora da renda normal (férias, 13º).
- Gasto que começa num mês futuro: gasto fixo com `desde`, nunca pendência repetida.
- Antes de enviar: ler o arquivo atual do `enem-dados`, mudar só o que foi pedido, conferir com `limpar` que nada se perde e com `calcular` que as contas batem.

## Testes
- Lógica: `node --test` na raiz.
- Navegador: `node apps/financeiro/testes/navegador.js` (abas, preencher, cenários, verba, fila de compras, previsão, pendência paga, desfazer, mês, extrato CSV sem duplicar, cópias, animações e reduzir movimento, exportar/importar, sincronização, offline). Só dados fictícios.

## Como usar (tutorial das abas)
- Cada aba abre com um "Como usar" fechado no topo (desde 05/12/2026): passos curtos em `AJUDA_ABAS`, no `index.html`. Só texto; nada é salvo (aberto ou fechado vale só enquanto o app está aberto).
- Mudou um botão ou uma função de uma aba? Atualize o texto dela. Teste: `node apps/hub/testes/ajuda.js` (os 5 apps).

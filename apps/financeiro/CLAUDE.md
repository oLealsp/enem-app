# financeiro: Financeiro
Saldo de hoje, previsão até a meta e para onde vai o dinheiro. Substitui o artefato "Painel financeiro" do claude.ai (reescrito em 03/12/2026): o artefato tinha o extrato e os meses escritos no código; aqui o código é genérico e tudo vem dos dados da pessoa.
Endereço no GitHub Pages: `<pages>/atlas/apps/financeiro/`. Abre pelo ATLAS; o **← ATLAS** no topo volta para `../hub/`.

## O que faz
- **Topo**: saldo de hoje e uso do cheque especial; saldo no fim do mês da meta (pior e melhor caso); quanto falta para a meta.
- **Previsão**: gráfico mês a mês até o mês da meta (ou 3 meses), com juros do limite sobre o negativo e aviso quando passa do limite.
- **Simular**: saldo, extra, dia a dia, limite, juros, meta (valor e mês); listas de renda, gastos fixos (liga e desliga), gastos que variam (mínimo e máximo) e pendências (Devo/Pago), com desfazer.
- **Acompanhamento do mês**: do mês atual até a meta, previsto x realizado da renda e contas pagas.
- **Para confirmar**: lista livre do que conferir no banco.
- **Extrato**: importado em CSV (data;descrição;valor;categoria). Saldo dia a dia (termina no saldo de hoje), entradas, dias no vermelho, juros e tarifas, gastos por categoria e mês a mês.
- **Seus dados**: sincronização, exportar/importar JSON, importar extrato, apagar.

## Arquivos
- `index.html`: interface, sem build.
- `logica.js`: dinheiro em centavos (`parseValor`, `fmt`), meses (`horizonte`), previsão (`calcular`), extrato (`lerExtratoCSV`, `juntarExtrato`, `resumoExtrato`, `saldoDiario`), validação (`limpar`) e junção (`mesclar`). Vale no navegador (`window.FinLogica`) e no Node.
- `sw.js`: modo offline (cache `atlas-financeiro-vN`).

## Onde ficam os dados
- **localStorage** `atlas:financeiro`. `atlas:financeiro:sync`: última sincronização.
- **Sincronização**: `atlas/financeiro.json` no repositório privado `oLealsp/enem-dados`, com a chave do ATLAS. Na junção, valores e listas do aparelho mais recente; contas pagas de cada mês e extratos se somam.
- **Exportar/Importar**: `atlas-financeiro-AAAA-MM-DD.json` (`{tipo:"atlas-financeiro", dados}`).
- O código começa vazio. Os dados que estavam no artefato viraram um arquivo de importação entregue ao dono fora do repositório.

## Testes
- Lógica: `node --test` na raiz.
- Navegador: `node apps/financeiro/testes/navegador.js` (preencher, previsão, pendência paga, desfazer, mês, extrato CSV sem duplicar, exportar/importar, sincronização, offline). Só dados fictícios.

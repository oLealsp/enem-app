# Trilha do Conhecimento
App de estudo e questões do ENEM: tela "Hoje" com o próximo passo, foco com timer, banco de questões, simulados, revisão espaçada e desempenho. Tudo fica no aparelho (IndexedDB). Funciona offline depois de instalado.

- `index.html` é o app inteiro. Gerado por `fonte/build.py` a partir de `fonte/app.src.html` e dos arquivos em `fonte/dados/` (`cd fonte && python3 build.py && cp index.html ../index.html`).
- Questões reais NÃO ficam neste repositório (direitos autorais). Importe pacotes JSON pelo app, na aba Dados.

# shared
Código realmente comum a mais de um app. Antes de mudar algo aqui, avise: a mudança afeta todos os apps.

- `sync.js`: guarda e lê um arquivo JSON por app num repositório privado do GitHub (hoje `oLealsp/enem-dados`), com a chave que fica só no aparelho. Usado pelo hub e pelos apps migrados. `sincronizarArquivo` faz o ciclo inteiro (decidir, baixar, juntar, enviar, tentar de novo em conflito). Testes em `testes/` (`node --test` na raiz).
- `testes/apoio-navegador.js`: servidor local, GitHub simulado e verificações comuns para os testes de navegador dos apps.
- `fontes.css` e `fontes/`: Fraunces e Figtree (visual Gravura) servidas daqui, para funcionar offline. Usadas por todos os apps.

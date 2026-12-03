# shared
Código realmente comum a mais de um app. Antes de mudar algo aqui, avise: a mudança afeta todos os apps.

- `sync.js`: guarda e lê um arquivo JSON por app num repositório privado do GitHub (hoje `oLealsp/enem-dados`), com a chave que fica só no aparelho. Usado pelo hub. Testes em `testes/` (`node --test` na raiz).
- `fontes.css` e `fontes/`: Fraunces e Figtree (visual Gravura) servidas daqui, para funcionar offline. Usadas por todos os apps.

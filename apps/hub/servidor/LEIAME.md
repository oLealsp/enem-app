# Servidor dos avisos do ATLAS
Um arquivo só (`worker.js`), sem pacotes, no plano grátis da Cloudflare. Melhor fazer no notebook. Os nomes dos menus podem mudar um pouco.

1. No ATLAS do notebook: Ajustes › Avisos › "Primeira vez". Lá ficam os botões **Copiar código** e **Copiar senha**.
2. Crie uma conta em cloudflare.com.
3. Workers: crie um Worker chamado `atlas-avisos`, abra o editor, apague tudo, cole o código e publique (Deploy).
4. KV: crie um espaço chamado `atlas-avisos`. No Worker, em Bindings, ligue esse KV com o nome `DADOS`.
5. No Worker, em Variables and Secrets, crie um **Secret** chamado `SENHA` com a senha copiada.
6. Em Triggers, adicione o Cron `* * * * *` (todo minuto).
7. Abra o endereço do Worker no navegador: tem que aparecer `"pronto":true`.
8. No celular, ATLAS › Ajustes › Avisos: cole o mesmo endereço e a mesma senha, toque em **Ligar avisos** e em **Mandar um teste**.

A senha nunca entra no repositório. Mudança nos horários pode levar cerca de 1 minuto para valer.

## Se o aviso não chegar
- O teste chega, mas os horários não: confira o Cron.
- Nem o teste chega: nas configurações do Android, veja se as notificações do ATLAS (ou do Chrome) estão liberadas e se a economia de bateria não segura o app.
- Trocou de celular: ligue no novo com o mesmo endereço e senha.

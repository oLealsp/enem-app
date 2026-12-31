# android: ATLAS como aplicativo (APK)
Pedido do dono (30/12/2026): "um aplicativo próprio, que eu baixo", com o cérebro na tela inicial. Fora da Play Store.

## Como funciona
- `MainActivity`: uma tela que mostra o próprio site (o mesmo endereço do GitHub Pages), então toda mudança publicada chega sem instalar de novo. Sem internet, vale o modo offline do site; na primeira vez sem internet, uma cópia que vai dentro do APK (tarefa `copiaSite`).
- `res/raw/nativo.js` entra antes de cada página e dá a ela o que o Chrome tem e a tela do aplicativo não: baixar, compartilhar, ditado, voz, tela acesa. Cria `window.AtlasApp {pede, ouve, manda}`. As páginas falam com o Android por `Ponte`.
- **Avisos** (`Avisos`, `Alarme`, `Religa`): alarmes do próprio celular, sem servidor e sem internet. Mesmo formato do servidor da Cloudflare (`config`, `feito`, `teste`), por isso `shared/avisos.js` só troca o destino. Botões Abrir e Em 30 min. O cronômetro da Trilha aparece na tela bloqueada.
- **Widget** (`Widget`, `AjusteWidget`): fundo transparente, para a foto do dono continuar aparecendo. Formatos Atlas, Sombra e Discreto; traço claro ou escuro; opacidade; número ligado ou não. O anel e o número são do Android e andam sozinhos pela curva de 48 h que `apps/hub/nativo.js` manda quando o ATLAS abre.
- **Trazer os dados do Chrome** (`apps/hub/mudanca.html`): arquivo único trancado com código (AES-GCM, chave do código por PBKDF2). O que veio é conferido item por item, e o que havia antes fica guardado para voltar. A ligação dos avisos do Chrome não vai; as provas do ENEM a Trilha baixa de novo.

## Regras
- `applicationId` (`io.github.olealsp.atlas`) e a chave de assinatura **nunca mudam**: com outra, o Android não atualiza e o dono teria que desinstalar, perdendo os dados. A chave não entra neste repositório (é público) e está guardada com o dono, fora daqui; peça a ele antes de montar uma versão nova: `ATLAS_ASSINATURA` aponta para um `assinatura.properties` fora dele.
- Suba `versionCode` a cada APK entregue. Mudou só o site? Não precisa de APK novo.
- `allowBackup=false`: nada vai para a nuvem do Google. A troca direta de celular para celular leva os dados.
- `Regras.java` não usa nada do Android e tem testes (`testDebugUnitTest`).

## Montar e testar
- `export ANDROID_HOME=…; cd android; gradle assembleDebug testDebugUnitTest` (JDK 17 ou mais novo, Gradle 8.14, SDK 36). `node arte.js` refaz as figuras do widget e o ícone.
- Ponte: `node android/testes/ponte.js`. ATLAS dentro do aplicativo: `node apps/hub/testes/aplicativo.js`. Mudança de aparelho: `node apps/hub/testes/mudanca.js`.
- No Android simulado (sem aceleração, muito lento): o widget, o ajuste dele, o aviso com emblema, "Em 30 min" e o alarme na hora exata foram conferidos em 31/12/2026. A imagem do Android 13 não serve para a página: o navegador interno dela (versão 113) cai ao iniciar, com qualquer página.
- Página para baixar no celular: `baixar/index.html` (o APK vai em `baixar/atlas.apk`; mude a versão no texto junto com `versionName`).

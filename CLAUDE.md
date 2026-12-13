# Regras deste repositório (app Cotação)

Este app está instalado no celular de pessoas que dependem dele para trabalhar. Mais de uma conversa do Claude pode mexer aqui. Siga sempre:

1. **Antes de editar:** `git pull --rebase origin main`. Nunca trabalhe numa cópia antiga.
2. **Edite só o trecho necessário.** Não reescreva `cotador.js` ou `MainActivity.java` inteiros; outra conversa pode ter mudado partes que você não viu.
3. **Toda mudança sobe o `versionCode`** em `app/build.gradle` (e o `versionName`). Sem isso o GitHub recusa gerar o app.
4. **Rode os testes antes de enviar:** `node --check app/src/main/assets/cotador.js` e `node tests/teste.js` (precisa de `npm i --no-save jsdom@24`). Se mudar um comportamento, ajuste ou acrescente um teste em `tests/teste.js`; não apague teste para ele passar.
5. **Envie com** `git pull --rebase origin main && git push origin main`. Se der conflito, resolva mantendo as duas mudanças.
6. Depois do envio, confira no Actions se o "Gerar app" ficou verde. O app só é publicado se os testes passarem.

## O que não fazer
- Não usar o Supabase do Danillo nem nenhum outro servidor dele: o app funciona só no celular, sem servidor.
- Não colocar IA paga/integrada no app.
- Não mudar o `applicationId` nem a chave de assinatura (`app/cotacao.keystore`): quem já instalou deixaria de conseguir atualizar.

## Como funciona (resumo)
- `MainActivity.java`: WebView que abre o site do Frigocenter (login do usuário) e injeta `assets/cotador.js`. Ponte `App` (copiar, colar, compartilhar, ler print com ML Kit offline, caixa de texto nativa, versão).
- `cotador.js`: lê o catálogo do site (categorias, devagar), busca produtos da mensagem do cliente, monta a cotação, promoções (print, manual, envio para outro celular via WhatsApp com `COTPROMO1:`), aviso de versão nova (release `app`, corpo `versionCode=N`).

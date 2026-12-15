# Painéis Especiais: 4 por linha

## O que mudar

Na página **Geek**, a faixa "🎮 Painéis Especiais" hoje mostra **5 cartões por linha** nas telas largas. Vou trocar para **4 por linha**, o que deixa cada cartão cerca de 27% mais largo (na sua tela, de ~254px para ~322px) e a imagem do portal aparece maior.

Com 6 painéis, o arranque fica assim:

```text
antes (5 por linha)          depois (4 por linha)
[ GTA VI ][ Star Wars ][ Bannerlord ][ Crimson ][ AC ][ Avatar ]
                                 ->
[ GTA VI ][ Star Wars ][ Bannerlord ][ Crimson ]
[ Desert ][ Avatar ]
```

## Alcance

- **Só a página Geek** (`src/pages/GeekPage.tsx`, a grade da seção "Painéis Especiais").
- A página **Otaku** não muda: ela tem apenas 2 painéis (TenSura e Overlord) lado a lado; forçar 4 por linha lá deixaria as imagens menores.
- A altura interna da imagem (176px) continua a mesma — o que cresce é a largura. Se você quiser a imagem mais alta também, é um ajuste de uma linha que posso fazer junto.
- Pode deixar as imagens um pouco mais altas também

## Como vou conferir

Abrir a página Geek na prévia na largura da sua tela (1473px) e no celular (390px), contando os cartões por linha e vendo se a imagem ficou maior e sem corte estranho, verifique a nova altura também

## Depois

A mudança só vale no site publicado quando a nova versão for enviada à Hostinger.
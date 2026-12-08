# Nação Pirata — site

> **Tela de espera ativa.** Enquanto os materiais não são aprovados, `index.html` e `links.html`
> mostram a tela "navegando pelos mares" (todas as páginas caem nela). O site completo está
> guardado na branch `site-completo`. Para voltar: copiar `index.html` e `links.html` dessa branch para a `main`.

Site estático (HTML, imagens e vídeos), publicado pelo Netlify a partir deste repositório.
Toda alteração enviada para a branch `main` vai ao ar sozinha em cerca de 1 minuto.

## Atualizações rápidas (direto pelo GitHub, sem programar)
- **Cupons:** edite `cupons.json` (clique no arquivo → ícone de lápis → "Commit changes").
  Cada bloco `{ ... }` é um cupom; `"ativo": false` esconde sem apagar.
- **Imagens de cupom:** envie para a pasta `imagens/cupons/` ("Add file → Upload files") e use o caminho no campo `imagem`, ex.: `imagens/cupons/evento.jpg`.

- **Página de links (nacaopirata.com/links):** edite `links.json`. Cada bloco é um botão, na ordem da página;
  `destaque: true` mostra a imagem grande; `ativo: false` esconde sem apagar.

## Estrutura
- `index.html` — o site inteiro (já montado).
- `capas/` — capas dos álbuns do sistema de som.
- `perfis/` — fotos dos coletivos do mapa.
- `imagens/cupons/` — imagens dos cupons.
- `sobre.mp4`, `tv.mp4` — vídeos da home e da TV.
- `_fonte/` — fonte de edição (`template.html` + `skull4.json`). O `index.html` é gerado
  trocando `__SKULL__` no template pelo conteúdo de `skull4.json`.

## Hospedagem
O site é publicado pelo Cloudflare Pages (projeto `nacaopirata`, endereço de teste nacaopirata.pages.dev)
a partir da branch `main`. O Netlify também continua ligado ao repositório.

## Endereços das páginas
As páginas abrem sem `#`: nacaopirata.com/sobre, /cupons, /comunidade, /contato.
A página de links fica em /links (arquivo `links.html`).
Por isso não crie pastas na raiz com esses nomes (nem `links`).

## Formulário de contato
Enviado pelo FormSubmit (formsubmit.co) para nacaopiratabs@gmail.com. Na primeira mensagem, o
FormSubmit manda um e-mail de ativação para esse endereço: é só clicar em "Activate Form" uma vez.
Se o envio falhar, o site oferece abrir a mensagem já preenchida no e-mail do visitante.

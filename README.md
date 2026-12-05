# Nação Pirata — site

Site estático (HTML, imagens e vídeos), publicado pelo Netlify a partir deste repositório.
Toda alteração enviada para a branch `main` vai ao ar sozinha em cerca de 1 minuto.

## Atualizações rápidas (direto pelo GitHub, sem programar)
- **Cupons:** edite `cupons.json` (clique no arquivo → ícone de lápis → "Commit changes").
  Cada bloco `{ ... }` é um cupom; `"ativo": false` esconde sem apagar.
- **Imagens de cupom:** envie pela opção "Add file → Upload files" e use o caminho no campo `imagem`.

## Estrutura
- `index.html` — o site inteiro (já montado).
- `capas/` — capas dos álbuns do sistema de som.
- `perfis/` — fotos dos coletivos do mapa.
- `sobre.mp4`, `tv.mp4` — vídeos da home e da TV.
- `_fonte/` — fonte de edição (`template.html` + `skull4.json`). O `index.html` é gerado
  trocando `__SKULL__` no template pelo conteúdo de `skull4.json`.

## Formulário de contato
Usa o Netlify Forms (formulário "contato"). As mensagens aparecem no painel do Netlify em
Forms; dá para ativar aviso por e-mail em Forms → Settings → Notifications.

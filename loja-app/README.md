# Loja Nação Pirata (loja.nacaopirata.com)

Pré-venda de lenços e camisetas. Página estática + duas funções do Cloudflare Pages + um banco D1.

- `index.html` — a loja (vitrine, página de produto, sacola e pedido).
- `admin/` — conferência dos pedidos, protegida por senha (loja.nacaopirata.com/admin).
- `functions/api/pedido.js` — grava o pedido e devolve o número (NP-0001, NP-0002…).
- `functions/api/admin/` — lista pedidos e muda status (aguardando, pago, entregue, cancelado).
- `functions/_catalogo.js` — preços que valem no servidor. **Ao mudar produto ou preço, mude aqui e na lista `PRODUTOS` do `index.html`.**
- `schema.sql` — tabela de pedidos.

Esta pasta vive na branch `loja` do repositório do site, para não mexer no site principal.

## Colocar no ar (uma vez)

1. **Banco:** Cloudflare → Storage & Databases → D1 → Create → nome `loja-nacao`. Abra o banco → Console → cole o conteúdo de `schema.sql` → Execute.
2. **Projeto:** Workers & Pages → Create → Pages → Connect to Git → `nacaopirata-site`.
   - Production branch: `loja`
   - Framework preset: None · Build command: vazio
   - Root directory: `loja-app` · Build output directory: `.`
   - Save and Deploy.
3. **Ligações:** no projeto → Settings → Bindings → Add → D1 database → Variable name `DB` → banco `loja-nacao`.
   Settings → Variables and Secrets → Add → tipo Secret → nome `ADMIN_SENHA` → a senha da página de pedidos.
   Depois: Deployments → no último → Retry deployment (para valer as ligações).
4. **Domínio:** no projeto → Custom domains → Set up a custom domain → `loja.nacaopirata.com`. O Cloudflare mostra o destino (algo como `nacaopirata-loja.pages.dev`).
5. **Wix:** Domínios → nacaopirata.com → Gerenciar registros DNS → no registro CNAME `loja` (hoje aponta para a Nuvemshop), troque o valor pelo destino do passo 4. Pode levar algumas horas.

Teste antes no endereço `.pages.dev` do projeto: faça um pedido e veja se ele aparece em `/admin`.

## Vendedores e comissão
No /admin, seção Vendedores: cadastre nome, código, WhatsApp, chave Pix e % (padrão 10%).
O link do vendedor é `https://loja.nacaopirata.com/?ref=CODIGO`. O código fica salvo no navegador do comprador e vai no pedido como cupom.
A comissão é calculada sobre os produtos (sem frete) dos pedidos pagos ou entregues. "Marcar como pago" registra que a comissão até aquele momento foi paga.
A tabela `vendedores` é criada sozinha no primeiro acesso.

## Estoque
No /admin, seção Estoque. Lance entradas (peças que chegaram) e saídas (venda no show, brinde, defeito).
Na mão = entradas − saídas − pedidos entregues. Livre = na mão − pagos a entregar − aguardando. Livre negativo = falta produzir.
A tabela `estoque_mov` é criada sozinha no primeiro acesso.

## Pedido ao fornecedor
Camisetas: Ras. Lenços: Repet (campo `forn` no `_catalogo.js`).
Pedir = pré-venda (pagas + aguardando) − na mão + extra. O extra fica salvo no navegador.
"Copiar pedido" gera o texto para mandar ao fornecedor. "Registrar chegada do lote" lança tudo como entrada no estoque.

## Sistema de gestão (/gestao)
É o sistema "Nação Pirata Gestão" (antes um artifact), agora em loja.nacaopirata.com/gestao, com a mesma senha.
Os dados ficam na tabela `docs` do D1 (criada e preenchida com o catálogo antigo no primeiro acesso).
Pedidos do site com status Pago ou Entregue aparecem sozinhos em Vendas (id `site-NP-xxxx`), com o vendedor achado pelo cupom.
O SKU de cada produto do site vem do campo `sku` do `_catalogo.js` + tamanho. /admin redireciona para /gestao.

## Auditoria (08/12)
- Pré-venda fecha sozinha em 13/12 23:59 (Brasília): `FIM` no index.html e `PREVENDA_FIM` no functions/_catalogo.js. Para a próxima pré-venda, mude as duas datas e o texto "Pré-venda até 13/12".
- Preço de produto fica em dois lugares: PRODUTOS (index.html) e CATALOGO (functions/_catalogo.js). O servidor usa o do CATALOGO.
- Senha errada espera 1 s. Painel antigo /admin removido (redireciona para /gestao).
- og.jpg é a imagem de prévia do link.

## Aviso no Telegram
Segredo `TG_TOKEN` (token do bot do BotFather). O chat é descoberto sozinho depois do /start no bot e fica em docs config/telegram. Botão "Testar aviso do Telegram" em Pedidos do site.
Depois de cadastrar ou trocar um segredo, é preciso publicar de novo (Deployments → lista "All deployments" → ⋯ na linha → Retry deployment, ou qualquer commit novo no branch loja).

## Vitrine pelo /gestao

- Os produtos da loja vêm do /gestao. No cadastro do produto, a seção "Loja online" tem: "Mostrar na loja", posição na vitrine, fotos (a primeira é a capa), descrição, características, cuidados, formas de usar e observação.
- Preço e tamanhos da loja são os das variações do produto (só entram tamanhos com preço maior que zero).
- `/api/catalogo` entrega a vitrine; `/api/pedido` confere preço e tamanho pelo mesmo catálogo e grava o SKU de cada item.
- Fotos enviadas pelo /gestao são reduzidas no navegador (até 1400 px) e guardadas na tabela `fotos_loja`, servidas em `/api/foto/<id>`.
- Na primeira abertura, os 8 produtos originais recebem os textos e fotos de `functions/_loja_semente.js`. Se o catálogo falhar, a loja usa a lista fixa do index.html.

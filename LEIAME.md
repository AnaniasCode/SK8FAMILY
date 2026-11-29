# SK8FAMILY — site

Loja da SK8FAMILY em HTML, CSS e JavaScript puros, sem dependências.

> As fotos das peças e do carrossel vieram da marca (WhatsApp e Instagram). Os textos de descrição foram
> escritos a partir das fotos; confira antes de divulgar.

## Onde editar
- `catalog.js`: produtos, preços (um por tipo de peça, em `TIPOS`), descrições, tamanhos, cores, WhatsApp, Instagram, e-mail, frete, cupons, destaques e slides da página inicial.
- `styles.css`: cores e fontes (no topo, em `:root`).
- `app.js`: as páginas (Início, Coleções, Produtos, Peça, Favoritos, Sacola, Finalizar, Sobre e Contato).
- `build.mjs`: título, descrição e imagem de prévia (WhatsApp e Google) de cada página.
- `worker.js`: a parte que roda no servidor (cria o link de pagamento na InfinitePay e confirma se foi pago).
- `assets/produtos/`: fotos das peças, na proporção 4:5 (ex.: 1080×1350), com os nomes `peca_N_1.jpg`, `peca_N_2.jpg`...
- `assets/logo.png`: logo do cabeçalho (preto, fundo transparente). `assets/logo-branco.png` é a versão clara.

## Antes de divulgar
Em `catalog.js`, preencha:
- `WHATSAPP_PEDIDOS`: número que recebe os pedidos (55 + DDD + número). Vazio, o pedido abre no WhatsApp sem destinatário.
- `OWNERS` e `SUPPORT_EMAIL` (o `INSTAGRAM` já está preenchido): aparecem na página da peça, no Contato e no rodapé (só os preenchidos).
- `FRETE` e `CUPONS` (modelo explicado no próprio arquivo).

## Adicionar ou trocar fotos e peças
1. Salve as fotos em `assets/produtos/` como `peca_N_1.jpg`, `peca_N_2.jpg`... (N é o número `n` da peça em `catalog.js`).
2. Em `catalog.js`, ajuste `fotos` (quantas fotos a peça tem). Para uma peça nova, copie um bloco da lista e mude os dados.
3. Peça com mais de uma cor: use `cores: ["Preta", "Amarela"]` no lugar de `cor`; o cliente escolhe a cor antes de comprar.
4. Carrossel da página inicial: substitua `assets/hero_N.jpg` ou edite `heroSlides` (`img` é a foto e `pos` a parte dela que fica à mostra). Essas fotos aparecem em preto e branco; as das peças aparecem coloridas.

## Estoque (Google Sheets)
A planilha **ESTOQUE SK8-FAMILY** (aba **Estoque SK8**) guarda a quantidade de cada peça, cor e tamanho.
O site esconde tamanhos e cores zerados, mostra "Esgotado" na peça zerada e não deixa a sacola passar do estoque.
Venda paga pela InfinitePay baixa a quantidade sozinha; estorno devolve.
Liga quando existem `ESTOQUE_URL` (em `catalog.js`) e o segredo `ESTOQUE_SEGREDO` na Cloudflare.
Instalação em `ferramentas/ESTOQUE-COMO-INSTALAR.md`; o script da planilha é `ferramentas/estoque-apps-script.gs`.
Tamanhos: P, M, G, GG, EG e EXG (boné: Único), definidos em `TAMANHOS` no `catalog.js`.

## Pedidos e pagamento
Sacola → `/finalizar` (nome, telefone, endereço com busca de CEP) → pagamento → relatório do pedido no WhatsApp da loja.

**Com a InfinitePay ligada** (`INFINITEPAY_HANDLE` preenchido em `catalog.js`):
1. O cliente toca em "Ir para o pagamento" e paga com Pix ou cartão na página da InfinitePay. O dinheiro cai na conta dona da InfiniteTag.
2. Ao tocar em "Continuar" depois de pagar, ele volta ao site, que confirma o pagamento com a InfinitePay.
3. Confirmado, o pedido abre no WhatsApp da loja com "PAGAMENTO CONFIRMADO", forma de pagamento e link do comprovante.

Para ligar: no app da InfinitePay, em Configurações do Checkout, ative "Habilitar checkout integrado"; depois coloque a InfiniteTag (sem o `$`) em `INFINITEPAY_HANDLE`.

O relatório no WhatsApp depende de o cliente voltar ao site e tocar em enviar. Se ele não voltar, a venda aparece do mesmo jeito no app da InfinitePay (Suas vendas → filtro "Checkout integrado"), com o número do pedido, as peças com tamanho e cor, o nome, o telefone e o endereço.

**Sem a InfinitePay** (campo vazio): o site não cobra; o pedido vai pelo WhatsApp e o pagamento é combinado com a loja.

A cobrança é montada no servidor (`worker.js`), que confere cada item com o catálogo; valores vindos do navegador não são usados. Não há ambiente de teste na InfinitePay: para testar, faça uma compra real de valor baixo e estorne pelo app.

## Ver no próprio computador
```bash
node build.mjs
```
```bash
npx wrangler dev
```
Depois abra o endereço que aparecer (o `wrangler dev` roda as páginas e o servidor de pagamento).

## Publicar
O site é publicado pela Cloudflare (projeto Workers `sk8family`, ligado a este repositório):
a cada mudança enviada ao GitHub, ela roda `node build.mjs` e publica a pasta `dist/`.
A configuração está em `wrangler.jsonc`.

A pasta `dist/` é um site estático comum e também funciona em qualquer outra hospedagem.
Para as prévias de link saírem com o endereço certo, gere com `SITE_URL=https://seu-dominio node build.mjs`.

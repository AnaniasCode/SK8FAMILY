# Estoque ligado à planilha: como instalar

Planilha: **ESTOQUE SK8-FAMILY** (Google Sheets), aba **Estoque SK8**.

## Como funciona
- Uma linha por peça e cor, uma coluna por tamanho (P, M, G, GG, EG, EXG e ÚNICO para o boné).
- **Número**: quantidade disponível. **0**: esgotado, o tamanho some do site e a peça zerada aparece como "Esgotado".
- **Em branco**: ainda não contado, fica à venda sem limite. **—**: a peça não tem esse tamanho.
- Venda paga no site (InfinitePay): a quantidade diminui sozinha e as peças entram na aba **Pedidos do site** com SITUAÇÃO = PAGO.
- Estorno: a InfinitePay avisa o site e a quantidade volta (coluna ESTOQUE = devolvido).
  Se o estorno ou cancelamento for feito por fora, mude a SITUAÇÃO da linha para **ESTORNADO** ou **CANCELADO**: a peça volta ao estoque.
- Peça nova ou cor nova: insira uma linha **acima da linha TOTAL** com CÓDIGO, PEÇA e COR iguais aos do site.

## Instalar (uma vez)
1. Abra a planilha → **Extensões → Apps Script**.
2. Apague todo o código que aparecer (a planilha veio de uma cópia e pode ter o script antigo) e cole o conteúdo de `estoque-apps-script.gs`. Salve.
3. No topo, escolha a função **instalar** e clique em **Executar**. Autorize com a conta dona da planilha
   (o Google avisa que o app "não foi verificado": **Avançado → Acessar**; é o seu próprio script).
   Embaixo, no **Registro de execução**, aparece o **código secreto**. Copie.
4. **Implantar → Nova implantação** → engrenagem → **App da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
   Clique em **Implantar** e copie a **URL do App da Web** (termina em `/exec`).
5. Na Cloudflare: **Workers e Pages → sk8family → Configurações → Variáveis e segredos → Adicionar**:
   - Tipo: **Segredo**, nome: `ESTOQUE_SEGREDO`, valor: o código secreto do passo 3. Salve e implante.
6. Coloque a URL do passo 4 em `ESTOQUE_URL` no `catalog.js` e envie para o GitHub.

O código secreto não vai para o GitHub: ele fica só no script da planilha e na Cloudflare.
A planilha não precisa ficar compartilhada por link; o site só enxerga as quantidades.

## Ao mudar o script
Implantar → **Gerenciar implantações** → lápis → Versão: **Nova versão** → Implantar. Assim a URL continua a mesma.

## Limites
- Pedido sem pagamento no site (só pelo WhatsApp) não baixa o estoque: ajuste a quantidade à mão.
- Se duas pessoas pagarem a última peça ao mesmo tempo, a segunda aparece como "PAGO — FALTOU ESTOQUE".
- Se a planilha estiver fora do ar na hora da compra, a venda segue normalmente e a linha aparece com ESTOQUE = "baixar à mão".

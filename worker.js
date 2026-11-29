// Parte do site que roda no servidor da Cloudflare.
// Serve as páginas (pasta dist/) e cuida do pagamento pela InfinitePay:
//   POST /api/checkout  → confere o pedido com o catálogo e cria o link de pagamento
//   POST /api/pagamento → confirma na InfinitePay se o pedido foi pago
//   POST /api/infinitepay → aviso automático da InfinitePay (pagamento aprovado ou estornado)
//   GET  /api/estoque   → quantidades da planilha do Google, para o site esconder o que acabou
// Estoque: a planilha tem um script (ferramentas/estoque-apps-script.gs). Liga quando existem a URL
// do script (ESTOQUE_URL em catalog.js) e o segredo ESTOQUE_SEGREDO nas variáveis da Cloudflare.
// Os preços são sempre recalculados aqui, a partir do catálogo: o que vem do
// navegador do cliente (valores, totais) nunca é usado para cobrar.
import cat from "./servidor/catalogo.json";

const API = "https://api.checkout.infinitepay.io";
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const erro = (mensagem, status = 400) => json({ ok: false, erro: mensagem }, status);
const texto = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const digitos = (v) => String(v ?? "").replace(/\D/g, "");
const centavos = (reais) => Math.round(reais * 100);

const METODOS = { pix: "Pix", credit_card: "Cartão de crédito", debit_card: "Cartão de débito" };
const PEDIDO_OK = /^SK\d{6}-[A-Z0-9]{4}$/;

/* ---------- Estoque (script da planilha) ---------- */
const estoqueLigado = (env) => !!(cat.estoque_url && env && env.ESTOQUE_SEGREDO);
let estoqueMemoria = null; // { t, dados } — guarda a leitura por alguns segundos

async function chamarEstoque(env, corpo) {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 20000);
    const r = await fetch(cat.estoque_url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...corpo, segredo: env.ESTOQUE_SEGREDO }), signal: ctrl.signal });
    clearTimeout(t);
    const d = await r.json();
    estoqueMemoria = null;
    if (!d || !d.ok) console.log("Planilha recusou", corpo.acao, JSON.stringify(d).slice(0, 300));
    return d;
  } catch (e) {
    console.log("Planilha não respondeu", corpo.acao, String(e));
    return null;
  }
}

async function lerEstoque() {
  if (!cat.estoque_url) return json({ ok: false, erro: "Estoque desligado." });
  if (estoqueMemoria && Date.now() - estoqueMemoria.t < 20000) return json(estoqueMemoria.dados);
  try {
    const r = await fetch(cat.estoque_url);
    const d = await r.json();
    if (!d || !d.ok || !d.estoque) throw new Error(JSON.stringify(d).slice(0, 200));
    const dados = { ok: true, estoque: d.estoque };
    estoqueMemoria = { t: Date.now(), dados };
    return json(dados);
  } catch (e) {
    console.log("Leitura do estoque falhou", String(e));
    return erro("Estoque indisponível agora.", 502);
  }
}

// Confirma um pagamento na InfinitePay. null = não respondeu.
async function checarPagamento(pedido, transacao, slug) {
  try {
    const r = await fetch(`${API}/payment_check`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ handle: cat.handle, order_nsu: pedido, transaction_nsu: transacao, slug }) });
    const d = await r.json();
    return { pago: !!(d && d.success && d.paid), valor: d.amount ?? null, valorPago: d.paid_amount ?? null, parcelas: d.installments ?? null, metodo: d.capture_method ?? null };
  } catch { return null; }
}
const descreverPagamento = (c) => [METODOS[c.metodo] || c.metodo || "", c.parcelas > 1 ? `${c.parcelas}x` : "", c.valorPago ? `R$ ${(c.valorPago / 100).toFixed(2).replace(".", ",")}` : ""].filter(Boolean).join(" · ");

async function lerCorpo(req) {
  const bruto = await req.text();
  if (bruto.length > 20000) throw new Error("grande");
  return JSON.parse(bruto);
}

// Confere um cupom (mesma regra da sacola no site).
function aplicarCupom(codigo, subtotal, frete) {
  const c = cat.cupons.find((x) => x.codigo.toUpperCase() === String(codigo || "").trim().toUpperCase());
  if (!c || c.ativo === false) return { desconto: 0, frete, cupom: null };
  const hoje = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10); // data no horário de Brasília
  if (c.validoAte && hoje > c.validoAte) return { desconto: 0, frete, cupom: null };
  if (c.minimo && subtotal < c.minimo) return { desconto: 0, frete, cupom: null };
  if (c.tipo === "percentual") return { desconto: Math.round(subtotal * c.valor) / 100, frete, cupom: c };
  if (c.tipo === "valor") return { desconto: Math.min(subtotal, c.valor), frete, cupom: c };
  if (c.tipo === "frete") return { desconto: 0, frete: 0, cupom: c };
  return { desconto: 0, frete, cupom: null };
}

async function checkout(req, origem, env) {
  if (!cat.handle) return erro("Pagamento online não configurado.", 503);
  let p;
  try { p = await lerCorpo(req); } catch { return erro("Pedido inválido."); }

  const id = String(p.id || "");
  if (!PEDIDO_OK.test(id)) return erro("Pedido inválido.");
  if (!Array.isArray(p.itens) || !p.itens.length || p.itens.length > 40) return erro("Sacola inválida.");

  // Cada item é conferido com o catálogo: peça, tamanho, cor e quantidade.
  const itens = [], paraEstoque = [];
  let subtotal = 0;
  for (const it of p.itens) {
    const peca = cat.pecas[String(it.code)];
    const qtd = Number(it.qty);
    if (!peca || !Number.isInteger(qtd) || qtd < 1 || qtd > 20) return erro("Item inválido na sacola.");
    const [tam, cor] = String(it.size || "").split(" · ");
    if (!peca.tamanhos.includes(tam)) return erro("Tamanho inválido na sacola.");
    if (peca.cores ? !peca.cores.includes(cor) : cor !== undefined) return erro("Cor inválida na sacola.");
    subtotal += peca.preco * qtd;
    paraEstoque.push({ code: String(it.code), peca: peca.nome, cor: peca.cores ? cor : peca.cor, tamanho: tam, qtd });
    itens.push({ quantity: qtd, price: centavos(peca.preco), description: `${peca.nome} (${it.code}) Tam. ${tam}${cor ? " " + cor : ""}`.slice(0, 120) });
  }
  subtotal = Math.round(subtotal * 100) / 100;
  const { desconto, frete, cupom } = aplicarCupom(p.cupom, subtotal, cat.frete);
  const total = Math.round((subtotal - desconto + frete) * 100) / 100;
  if (total < 1) return erro("Valor mínimo para pagamento é R$ 1,00.");

  // Com desconto, a cobrança vai em uma linha só (a InfinitePay não aceita item negativo).
  const items = desconto > 0
    ? [{ quantity: 1, price: centavos(total), description: `Pedido ${id} (cupom ${cupom.codigo.toUpperCase()})` }]
    : [...itens, ...(frete > 0 ? [{ quantity: 1, price: centavos(frete), description: "Frete" }] : [])];

  const c = p.cliente || {}, e = p.endereco || {};
  const fone = digitos(c.telefone);

  // Estoque: confere na planilha e guarda as peças do pedido até o pagamento ser confirmado.
  if (estoqueLigado(env)) {
    const est = await chamarEstoque(env, { acao: "pedido", pedido: id, cliente: { nome: texto(c.nome, 80), telefone: texto(c.telefone, 30) }, itens: paraEstoque });
    if (est && est.ok === false && Array.isArray(est.faltando)) {
      return json({ ok: false, erro: "Algumas peças acabaram enquanto você comprava.", faltando: est.faltando, estoque: est.estoque || null }, 409);
    }
  }

  const corpo = {
    handle: cat.handle,
    items,
    order_nsu: id,
    redirect_url: `${origem}/pedido-enviado`,
    webhook: { url: `${origem}/api/infinitepay`, events: ["paid", "refunded"] },
    customer: { name: texto(c.nome, 80), ...(fone.length >= 10 && fone.length <= 11 ? { phone_number: "+55" + fone } : {}) },
    address: { cep: digitos(e.cep).slice(0, 8), street: texto(e.rua, 100), number: texto(e.numero, 20), neighborhood: texto(e.bairro, 60), city: texto(e.cidade, 60), state: texto(e.uf, 2).toUpperCase(), complement: texto(e.complemento, 80) },
  };

  let r, dados;
  try {
    r = await fetch(`${API}/links`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    dados = await r.json();
  } catch { return erro("A InfinitePay não respondeu. Tente de novo em instantes.", 502); }
  const link = dados && (dados.url || dados.link || dados.checkout_url);
  if (!r.ok || !link) {
    console.log("InfinitePay /links falhou", r.status, JSON.stringify(dados).slice(0, 500));
    return erro("Não foi possível abrir o pagamento agora.", 502);
  }
  return json({ ok: true, link, total, subtotal, desconto, frete });
}

async function pagamento(req, env, ctx) {
  if (!cat.handle) return erro("Pagamento online não configurado.", 503);
  let p;
  try { p = await lerCorpo(req); } catch { return erro("Consulta inválida."); }
  const pedido = texto(p.order_nsu, 40), transacao = texto(p.transaction_nsu, 80), slug = texto(p.slug, 80);
  if (!PEDIDO_OK.test(pedido) || !transacao || !slug) return erro("Consulta inválida.");
  const c = await checarPagamento(pedido, transacao, slug);
  if (!c) return erro("A InfinitePay não respondeu. Tente de novo em instantes.", 502);
  // Garantia caso o aviso automático da InfinitePay atrase: a planilha ignora pedido repetido.
  if (c.pago && estoqueLigado(env)) ctx.waitUntil(chamarEstoque(env, { acao: "pago", pedido, transacao, pagamento: descreverPagamento(c) }));
  return json({ ok: true, ...c });
}

// Aviso da InfinitePay. Não tem assinatura, então tudo é conferido no /payment_check.
async function avisoInfinitePay(req, env) {
  let b;
  try { b = await lerCorpo(req); } catch { return erro("Aviso inválido."); }
  const pedido = texto(b.order_nsu, 40), transacao = texto(b.transaction_nsu, 80), slug = texto(b.invoice_slug || b.slug, 80);
  if (!PEDIDO_OK.test(pedido) || !transacao || !slug) return json({ ok: true, ignorado: true });
  if (!cat.handle || !estoqueLigado(env)) return json({ ok: true, ignorado: true });
  const c = await checarPagamento(pedido, transacao, slug);
  if (!c) return erro("A InfinitePay não respondeu.", 502); // a InfinitePay tenta de novo
  const estorno = /refund|estorn|chargeback/i.test(JSON.stringify([b.event, b.type, b.status, b.event_type, b.action]));
  const acao = c.pago && !estorno ? "pago" : "estornado";
  const r = await chamarEstoque(env, { acao, pedido, transacao, pagamento: descreverPagamento(c) });
  if (!r || !r.ok) return erro("Planilha indisponível.", 502); // a InfinitePay tenta de novo
  return json({ ok: true });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/api/")) {
      if (url.pathname === "/api/estoque") return req.method === "GET" ? lerEstoque() : erro("Método não permitido.", 405);
      if (req.method !== "POST") return erro("Método não permitido.", 405);
      if (url.pathname === "/api/checkout") return checkout(req, url.origin, env);
      if (url.pathname === "/api/pagamento") return pagamento(req, env, ctx);
      if (url.pathname === "/api/infinitepay") return avisoInfinitePay(req, env);
      return erro("Não encontrado.", 404);
    }
    return env.ASSETS.fetch(req);
  },
};

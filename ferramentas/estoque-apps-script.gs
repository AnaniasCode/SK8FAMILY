/**
 * SK8FAMILY — estoque do site ligado ao Google Sheets
 * ---------------------------------------------------------------------------
 * Cole este código em: Planilha → Extensões → Apps Script (apague o que estiver lá).
 * Instalação completa em ferramentas/ESTOQUE-COMO-INSTALAR.md.
 *
 * Aba "Estoque SK8": uma linha por peça e cor, uma coluna por tamanho.
 *     CÓDIGO | PEÇA | COR | P | M | G | GG | EG | EXG | ÚNICO | TOTAL
 *   - Número: quantidade disponível. 0 = esgotado (some do site).
 *   - Em branco (ou "—"): sem controle, fica à venda sem limite.
 *   - A linha do cabeçalho é a que tem "CÓDIGO" na coluna A. A leitura para na linha TOTAL.
 *
 * Aba "Pedidos do site": uma linha por peça vendida, criada quando o pagamento é confirmado.
 *   - SITUAÇÃO = PAGO quando a venda entra; a quantidade sai do estoque (coluna ESTOQUE = baixado).
 *   - Estorno avisado pela InfinitePay: a quantidade volta (ESTOQUE = devolvido).
 *   - Mudar a SITUAÇÃO à mão para ESTORNADO ou CANCELADO também devolve ao estoque.
 *
 * Quem chama este script é o servidor do site (worker.js), com um código secreto
 * criado pela função instalar(). Sem o código, só a leitura do estoque funciona.
 */

const ABA_ESTOQUE = 'Estoque SK8';
const ABA_PEDIDOS = 'Pedidos do site';
const CAB_PEDIDOS = ['DATA', 'PEDIDO', 'CLIENTE', 'TELEFONE', 'PEÇA', 'COR', 'TAMANHO', 'QUANT.', 'SITUAÇÃO',
  'CÓDIGO', 'PAGAMENTO', 'TRANSAÇÃO', 'ESTOQUE'];
const PROP_SEGREDO = 'SEGREDO_SITE';
const PREFIXO_PENDENTE = 'P_';               // pedidos aguardando pagamento (guardados no script)
const DIAS_PENDENTE = 15;                     // depois disso, o pedido não pago é esquecido
const MAX_PECAS = 40;

/* ---------------- utilidades ---------------- */

function norm_(v) {
  return String(v == null ? '' : v).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toUpperCase().replace(/\s+/g, ' ').trim();
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function aba_(nome) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nome);
  if (!sh) throw new Error('Não achei a aba "' + nome + '".');
  return sh;
}

// Lê a grade. estoque[CÓDIGO][COR][TAMANHO] = número, ou null quando não é controlado.
function lerGrade_() {
  const aba = aba_(ABA_ESTOQUE);
  const vals = aba.getDataRange().getValues();
  const h = vals.findIndex((r) => norm_(r[0]) === 'CODIGO');
  if (h < 0) throw new Error('Não achei a linha com "CÓDIGO" na coluna A da aba ' + ABA_ESTOQUE + '.');
  const cols = {};
  vals[h].forEach((v, c) => { const t = norm_(v); if (c >= 3 && t && t !== 'TOTAL') cols[t] = c; });
  const linhas = {}, estoque = {};
  for (let r = h + 1; r < vals.length; r++) {
    const cod = norm_(vals[r][0]);
    if (!cod || cod === 'TOTAL') break;
    const cor = norm_(vals[r][2]);
    linhas[cod + '|' + cor] = r;
    estoque[cod] = estoque[cod] || {};
    estoque[cod][cor] = {};
    Object.keys(cols).forEach((t) => {
      const v = vals[r][cols[t]];
      estoque[cod][cor][t] = typeof v === 'number' ? Math.floor(v) : null;
    });
  }
  return { aba, cols, linhas, estoque };
}
function celula_(g, cod, cor, tam) {
  const r = g.linhas[cod + '|' + cor], c = g.cols[tam];
  return r == null || c == null ? null : { r, c, v: g.estoque[cod][cor][tam] };
}

function abaPedidos_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA_PEDIDOS);
  if (!sh) { sh = ss.insertSheet(ABA_PEDIDOS); sh.setFrozenRows(1); }
  const cab = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0].map(norm_);
  if (cab.length < CAB_PEDIDOS.length || CAB_PEDIDOS.some((n, i) => norm_(n) !== cab[i])) {
    sh.getRange(1, 1, 1, CAB_PEDIDOS.length).setValues([CAB_PEDIDOS]);
  }
  return sh;
}
function colunas_() {
  const m = {};
  CAB_PEDIDOS.forEach((n, i) => { m[norm_(n).replace(/[^A-Z0-9]/g, '')] = i; }); // PEÇA → PECA, QUANT. → QUANT
  return m;
}

/* ---------------- leitura (site) ---------------- */

function doGet() {
  try {
    return json_({ ok: true, estoque: lerGrade_().estoque, atualizado: new Date().toISOString() });
  } catch (err) {
    return json_({ ok: false, erro: String(err.message || err) });
  }
}

/* ---------------- escrita (servidor do site) ---------------- */

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, erro: 'Pedido inválido.' }); }
  const segredo = PropertiesService.getScriptProperties().getProperty(PROP_SEGREDO);
  if (!segredo || b.segredo !== segredo) return json_({ ok: false, erro: 'Não autorizado.' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return json_({ ok: false, erro: 'Planilha ocupada, tente de novo.' });
  try {
    if (b.acao === 'pedido') return json_(registrarPedido_(b));
    if (b.acao === 'pago') return json_(confirmarPago_(b));
    if (b.acao === 'estornado') return json_(estornar_(b));
    return json_({ ok: false, erro: 'Ação desconhecida.' });
  } catch (err) {
    return json_({ ok: false, erro: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

// Antes do pagamento: confere se tem estoque e guarda as peças do pedido até o pagamento.
function registrarPedido_(b) {
  const pedido = String(b.pedido || '').slice(0, 40);
  const itens = (Array.isArray(b.itens) ? b.itens : []).map((i) => ({
    code: norm_(i.code), peca: String(i.peca || '').slice(0, 80), cor: norm_(i.cor), corTexto: String(i.cor || '').slice(0, 40),
    tam: norm_(i.tamanho), tamTexto: String(i.tamanho || '').slice(0, 10), qtd: parseInt(i.qtd, 10) || 0,
  }));
  const total = itens.reduce((a, i) => a + i.qtd, 0);
  if (!pedido || !itens.length || total < 1 || total > MAX_PECAS || itens.some((i) => i.qtd < 1)) {
    return { ok: false, erro: 'Pedido inválido.' };
  }
  const g = lerGrade_();
  const soma = {};
  itens.forEach((i) => { const k = i.code + '|' + i.cor + '|' + i.tam; soma[k] = (soma[k] || 0) + i.qtd; });
  const faltando = [];
  Object.keys(soma).forEach((k) => {
    const [cod, cor, tam] = k.split('|');
    const cel = celula_(g, cod, cor, tam);
    if (cel && cel.v != null && cel.v < soma[k]) faltando.push({ code: cod, cor, tamanho: tam, disponivel: Math.max(0, cel.v) });
  });
  if (faltando.length) return { ok: false, erro: 'Sem estoque suficiente.', faltando, estoque: g.estoque };

  const props = PropertiesService.getScriptProperties();
  limparPendentes_(props);
  props.setProperty(PREFIXO_PENDENTE + pedido, JSON.stringify({
    t: Date.now(), cliente: { nome: String((b.cliente || {}).nome || '').slice(0, 80), telefone: String((b.cliente || {}).telefone || '').slice(0, 30) },
    itens,
  }));
  return { ok: true };
}

function limparPendentes_(props) {
  const limite = Date.now() - DIAS_PENDENTE * 864e5;
  const todas = props.getProperties();
  Object.keys(todas).forEach((k) => {
    if (k.indexOf(PREFIXO_PENDENTE) !== 0) return;
    try { if (JSON.parse(todas[k]).t < limite) props.deleteProperty(k); } catch (err) { props.deleteProperty(k); }
  });
}

// Pagamento confirmado: tira do estoque e registra as peças em "Pedidos do site".
function confirmarPago_(b) {
  const pedido = String(b.pedido || '').slice(0, 40);
  const transacao = String(b.transacao || '').slice(0, 80);
  const pagamento = String(b.pagamento || '').slice(0, 60);
  if (!pedido) return { ok: false, erro: 'Pedido inválido.' };
  const log = abaPedidos_(), C = colunas_();
  const linhas = log.getLastRow() > 1 ? log.getRange(2, 1, log.getLastRow() - 1, CAB_PEDIDOS.length).getValues() : [];
  if (linhas.some((l) => String(l[C.PEDIDO]) === pedido)) return { ok: true, repetido: true };

  const props = PropertiesService.getScriptProperties();
  const salvo = props.getProperty(PREFIXO_PENDENTE + pedido);
  const agora = new Date();
  if (!salvo) {
    const l = new Array(CAB_PEDIDOS.length).fill('');
    l[C.DATA] = agora; l[C.PEDIDO] = pedido; l[C.PECA] = 'PEÇAS NÃO ENCONTRADAS: confira o pedido no WhatsApp ou na InfinitePay';
    l[C.SITUACAO] = 'PAGO'; l[C.PAGAMENTO] = pagamento; l[C.TRANSACAO] = transacao; l[C.ESTOQUE] = 'baixar à mão';
    log.appendRow(l);
    return { ok: true, semItens: true };
  }
  const p = JSON.parse(salvo);
  const g = lerGrade_();
  const registros = p.itens.map((i) => {
    const cel = celula_(g, i.code, i.cor, i.tam);
    let estoque = 'sem controle', situacao = 'PAGO';
    if (cel && cel.v != null) {
      const novo = g.estoque[i.code][i.cor][i.tam] - i.qtd;
      g.estoque[i.code][i.cor][i.tam] = novo;
      g.aba.getRange(cel.r + 1, cel.c + 1).setValue(Math.max(0, novo));
      estoque = 'baixado';
      if (novo < 0) situacao = 'PAGO — FALTOU ESTOQUE';
    }
    const l = new Array(CAB_PEDIDOS.length).fill('');
    l[C.DATA] = agora; l[C.PEDIDO] = pedido; l[C.CLIENTE] = p.cliente.nome; l[C.TELEFONE] = p.cliente.telefone;
    l[C.PECA] = i.peca; l[C.COR] = i.corTexto; l[C.TAMANHO] = i.tamTexto; l[C.QUANT] = i.qtd;
    l[C.SITUACAO] = situacao; l[C.CODIGO] = i.code; l[C.PAGAMENTO] = pagamento; l[C.TRANSACAO] = transacao; l[C.ESTOQUE] = estoque;
    return l;
  });
  log.getRange(log.getLastRow() + 1, 1, registros.length, CAB_PEDIDOS.length).setValues(registros);
  props.deleteProperty(PREFIXO_PENDENTE + pedido);
  return { ok: true };
}

// Estorno: devolve ao estoque as peças desse pedido que tinham sido baixadas.
function estornar_(b) {
  const pedido = String(b.pedido || '').slice(0, 40);
  const transacao = String(b.transacao || '').slice(0, 80);
  if (!pedido || !transacao) return { ok: false, erro: 'Pedido inválido.' };
  const log = abaPedidos_(), C = colunas_();
  if (log.getLastRow() < 2) return { ok: true, devolvidas: 0 };
  const linhas = log.getRange(2, 1, log.getLastRow() - 1, CAB_PEDIDOS.length).getValues();
  const g = lerGrade_();
  let n = 0;
  linhas.forEach((l, k) => {
    if (String(l[C.PEDIDO]) !== pedido || String(l[C.TRANSACAO]) !== transacao) return;
    if (devolver_(g, log, k + 2, l, C)) {
      log.getRange(k + 2, C.SITUACAO + 1).setValue('ESTORNADO');
      n++;
    }
  });
  return { ok: true, devolvidas: n };
}

function devolver_(g, log, linha, l, C) {
  if (norm_(l[C.ESTOQUE]) !== 'BAIXADO') return false;
  const cel = celula_(g, norm_(l[C.CODIGO]), norm_(l[C.COR]), norm_(l[C.TAMANHO]));
  const qtd = parseInt(l[C.QUANT], 10) || 0;
  if (!cel || cel.v == null || qtd < 1) {
    log.getRange(linha, C.ESTOQUE + 1).setValue('devolver à mão');
    return false;
  }
  g.estoque[norm_(l[C.CODIGO])][norm_(l[C.COR])][norm_(l[C.TAMANHO])] += qtd;
  g.aba.getRange(cel.r + 1, cel.c + 1).setValue(Math.max(0, g.estoque[norm_(l[C.CODIGO])][norm_(l[C.COR])][norm_(l[C.TAMANHO])]));
  log.getRange(linha, C.ESTOQUE + 1).setValue('devolvido');
  return true;
}

/* ---------------- edição à mão ---------------- */

// Roda sozinho quando alguém edita a planilha: SITUAÇÃO = ESTORNADO ou CANCELADO devolve ao estoque.
function onEdit(e) {
  if (!e || !e.range || e.range.getSheet().getName() !== ABA_PEDIDOS) return;
  const C = colunas_();
  const c0 = e.range.getColumn(), c1 = c0 + e.range.getNumColumns() - 1;
  if (C.SITUACAO + 1 < c0 || C.SITUACAO + 1 > c1) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return;
  try {
    const log = e.range.getSheet();
    const g = lerGrade_();
    for (let r = Math.max(2, e.range.getRow()); r < e.range.getRow() + e.range.getNumRows(); r++) {
      const l = log.getRange(r, 1, 1, CAB_PEDIDOS.length).getValues()[0];
      const sit = norm_(l[C.SITUACAO]);
      if (sit.indexOf('ESTORN') === 0 || sit.indexOf('CANCEL') === 0) devolver_(g, log, r, l, C);
    }
  } finally {
    lock.releaseLock();
  }
}

/* ---------------- instalação ---------------- */

// Rode uma vez pelo editor (botão Executar). Cria o código secreto e mostra no Registro de execução.
function instalar() {
  const props = PropertiesService.getScriptProperties();
  let s = props.getProperty(PROP_SEGREDO);
  if (!s) {
    s = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    props.setProperty(PROP_SEGREDO, s);
  }
  lerGrade_();
  abaPedidos_();
  Logger.log('Tudo certo. Código secreto do site (guarde, é o ESTOQUE_SEGREDO): ' + s);
}

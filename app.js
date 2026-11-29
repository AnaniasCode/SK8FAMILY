(function () {
  const { MARCA, INFINITEPAY_HANDLE, WHATSAPP_PEDIDOS, FRETE, CUPONS, OWNERS, INSTAGRAM, SUPPORT_EMAIL, modelos, colecoes, tipos, heroSlides, DROP, DESTAQUES, whatsLink } = window.SK8;
  const app = document.getElementById("app");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* ---------- Ícones (traço fino, estilo lucide) ---------- */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    zoom: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>',
  };
  const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${ICONS[n]}</svg>`;
  document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

  /* ---------- Foto ausente → placeholder elegante ---------- */
  window.__imgFallback = function (img) {
    if (img.dataset.fb) return;
    img.dataset.fb = "1";
    const label = img.alt || "SK8FAMILY";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#d9d7d2"/><text x="300" y="295" text-anchor="middle" font-family="Impact,'Arial Black',sans-serif" font-size="64" letter-spacing="3" fill="#080808">SK8FAMILY</text><text x="300" y="340" text-anchor="middle" font-family="monospace" font-size="18" fill="#5d5b57">${esc(label)}</text></svg>`;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
  const IMG = (src, alt, cls = "", extra = "") => `<img src="${esc(src)}" alt="${esc(alt)}" class="${cls}" ${extra} onerror="__imgFallback(this)">`;

  /* ---------- Sacola (localStorage) ---------- */
  const KEY = "sk8family-sacola";
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { bag = []; }
  const saveBag = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {} updateCount(); };
  const addBag = (code, size) => {
    const f = bag.find((i) => i.code === code && i.size === size);
    if (f) f.qty += 1; else bag.push({ code, size, qty: 1 });
    saveBag();
  };
  const removeBag = (code, size) => { bag = bag.filter((i) => !(i.code === code && i.size === size)); saveBag(); };
  const updateCount = () => { document.getElementById("bag-count").textContent = bag.reduce((a, i) => a + i.qty, 0); };
  updateCount();

  /* ---------- Favoritos (localStorage) ---------- */
  const FAV_KEY = "sk8family-favoritos";
  let favs = [];
  try { favs = JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); } catch { favs = []; }
  const isFav = (code) => favs.includes(code);
  const updateFavCount = () => {
    const el = document.getElementById("fav-count");
    el.textContent = favs.length;
    el.hidden = favs.length === 0;
  };
  const toggleFav = (code) => {
    favs = isFav(code) ? favs.filter((c) => c !== code) : [...favs, code];
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch {}
    updateFavCount();
    return isFav(code);
  };
  updateFavCount();

  /* ---------- Toast ---------- */
  function toast(msg, action) {
    const root = document.getElementById("toast-root");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span>${esc(msg)}</span>${action ? `<a href="${action.href}">${esc(action.label)}</a>` : ""}`;
    root.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  /* ---------- Header / navegação ---------- */
  const links = [["/", "Início"], ["/produtos", "Drops"], ["/colecoes", "Coleções"], ["/sobre", "A Família"], ["/contato", "Contato"]];
  const navD = document.getElementById("nav-desktop");
  const navM = document.getElementById("nav-mobile");
  navD.innerHTML = links.map(([to, l]) => `<a href="${to}" data-to="${to}">${l}</a>`).join("");
  navM.innerHTML = links.map(([to, l]) => `<a href="${to}">${l}</a>`).join("");
  const header = document.getElementById("header");
  const menuBtn = document.getElementById("menu-btn");
  let menuOpen = false, currentPath = "/";
  const setMenu = (v) => { menuOpen = v; navM.hidden = !v; menuBtn.innerHTML = icon(v ? "x" : "menu"); updateHeader(); };
  menuBtn.addEventListener("click", () => setMenu(!menuOpen));
  const updateHeader = () => {};
  window.addEventListener("scroll", updateHeader, { passive: true });

  // Rodapé: mostra só os contatos preenchidos no catalog.js
  const instaUser = INSTAGRAM ? "@" + INSTAGRAM.replace(/\/$/, "").split("/").pop() : "";
  document.getElementById("footer-contatos").innerHTML = [
    INSTAGRAM ? `<a href="${esc(INSTAGRAM)}" target="_blank" rel="noopener">${esc(instaUser)}</a>` : "",
    SUPPORT_EMAIL ? `<a href="mailto:${esc(SUPPORT_EMAIL)}" class="break">${esc(SUPPORT_EMAIL)}</a>` : "",
    `<a href="/contato">Fale com a gente</a>`,
  ].join("");
  document.getElementById("footer-marquee").innerHTML = Array(12).fill("<span>Feito na rua, pra rua<i>✦</i></span>").join("");
  document.getElementById("ano").textContent = new Date().getFullYear();

  // Como a peça fica gravada na sacola: "M" ou, quando tem cor, "M · Amarela"
  const variante = (size, cor) => (cor ? `${size} · ${cor}` : size);
  const partes = (v) => { const [tam, cor] = String(v).split(" · "); return { tam, cor: cor || null }; };

  /* ---------- Estoque (planilha do Google, lida pelo servidor em /api/estoque) ---------- */
  // estoque[CÓDIGO][COR][TAMANHO] = quantidade; null quando a planilha não controla aquele tamanho.
  // estoque = null enquanto não carregou ou com o estoque desligado: aí tudo fica à venda.
  let estoque = null;
  const EST_CACHE = "sk8family-estoque";
  try { const c = JSON.parse(localStorage.getItem(EST_CACHE) || "null"); if (c && Date.now() - c.t < 6 * 3600e3) estoque = c.estoque; } catch {}
  const nE = (v) => String(v == null ? "" : v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
  const disponivel = (m, cor, size) => {
    const v = estoque && ((estoque[nE(m.code)] || {})[nE(m.cores ? cor : m.cor)] || {})[nE(size)];
    return typeof v === "number" ? Math.max(0, v) : Infinity;
  };
  const naSacola = (m, cor, size) => bag.reduce((a, i) => a + (i.code === m.code && i.size === variante(size, m.cores ? cor : null) ? i.qty : 0), 0);
  const temTam = (m, cor, size) => (m.cores && !cor ? m.cores.some((c) => disponivel(m, c, size) > 0) : disponivel(m, cor, size) > 0);
  const temCor = (m, cor) => m.tamanhos.some((t) => disponivel(m, cor, t) > 0);
  const esgotado = (m) => (m.cores || [null]).every((c) => !temCor(m, c));
  // Pode pôr mais uma na sacola? Devolve o aviso quando não pode.
  const avisoLimite = (m, cor, size) => {
    const d = disponivel(m, cor, size);
    if (d - naSacola(m, cor, size) > 0) return "";
    const nome = `${m.name}${cor ? " " + cor : ""} ${size}`;
    return d <= 0 ? `${nome} esgotou` : `Só ${d === 1 ? "temos 1 peça" : `temos ${d} peças`} de ${nome}, e já estão na sua sacola`;
  };
  // A sacola tem mais do que o estoque? Lista as linhas que passaram.
  const passouEstoque = () => bag.filter((i) => { const m = modelos.find((x) => x.code === i.code); if (!m) return false; const { tam, cor } = partes(i.size); return i.qty > disponivel(m, cor, tam); });

  let atualizaPagina = null; // a página da peça registra aqui como se atualizar quando o estoque muda
  function aplicarEstoque() {
    document.querySelectorAll(".card").forEach((c) => {
      const m = modelos.find((x) => x.code === c.dataset.code);
      if (!m) return;
      c.classList.toggle("esgotado", esgotado(m));
      if (c.dataset.cor && !temCor(m, c.dataset.cor)) delete c.dataset.cor;
      c.querySelectorAll(".card-cor").forEach((b) => { b.hidden = !temCor(m, b.dataset.cor); if (b.hidden) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); } });
      let vis = 0;
      c.querySelectorAll(".card-size").forEach((b) => {
        b.hidden = !temTam(m, c.dataset.cor, b.dataset.size);
        if (b.hidden && c.dataset.size === b.dataset.size) { delete c.dataset.size; b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); }
        if (!b.hidden) vis++;
      });
      const grade = c.querySelector(".card-sizes:not(.card-cores)");
      if (grade) grade.style.setProperty("--n", Math.min(vis > 4 ? 3 : vis, 4) || 1);
      const cores = c.querySelector(".card-cores");
      if (cores) cores.style.setProperty("--n", cores.querySelectorAll(".card-cor:not([hidden])").length || 1);
    });
    if (atualizaPagina) atualizaPagina();
  }
  async function carregarEstoque() {
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 10000);
      const r = await fetch("/api/estoque", { cache: "no-store", signal: ctrl.signal });
      clearTimeout(t);
      const j = await r.json();
      if (j && j.ok && j.estoque) {
        estoque = j.estoque;
        try { localStorage.setItem(EST_CACHE, JSON.stringify({ t: Date.now(), estoque })); } catch {}
      } else if (j && j.erro === "Estoque desligado.") {
        estoque = null;
        try { localStorage.removeItem(EST_CACHE); } catch {}
      } else return;
      aplicarEstoque();
      if (currentPath === "/sacola") Sacola();
    } catch {}
  }

  /* ---------- Componentes ---------- */
  const card = (m) => {
    const fav = isFav(m.code);
    const slides = m.fotos.map((src, k) => [src, `foto ${k + 1}`]);
    return `
    <article class="card ${slides.length < 2 ? "single" : ""}" data-code="${m.code}">
      <div class="card-media">
        <a href="/produtos/${m.slug}" class="card-track" tabindex="-1" aria-hidden="true" draggable="false">
          ${slides.map(([src, label]) => IMG(src, `${m.name} — ${label}`, "", 'loading="lazy" draggable="false"')).join("")}
        </a>
        <span class="card-esgotado">Esgotado</span>
        <span class="card-tag">Nº ${String(m.n).padStart(2, "0")}${m.selo ? " · " + esc(m.selo) : ""}</span>
        <button class="card-fav ${fav ? "on" : ""}" aria-pressed="${fav}" aria-label="Favoritar ${esc(m.name)}">${icon("heart")}</button>
        <button class="card-arrow prev" aria-label="Foto anterior">${icon("left")}</button>
        <button class="card-arrow next" aria-label="Próxima foto">${icon("right")}</button>
        <div class="card-dots" aria-hidden="true">${slides.map((_, k) => `<span class="${k ? "" : "on"}"></span>`).join("")}</div>
        <button class="card-quick" aria-label="Escolher tamanho de ${esc(m.name)}" aria-expanded="false">${icon("bag")}</button>
        <div class="card-panel">
          ${m.cores ? `<p class="card-panel-title">Escolha a cor</p>
          <div class="card-sizes card-cores" style="--n:${m.cores.length}">${m.cores.map((c) => `<button class="card-cor" data-cor="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("")}</div>` : ""}
          <p class="card-panel-title">Escolha o tamanho</p>
          <div class="card-sizes" style="--n:${m.tamanhos.length > 4 ? 3 : m.tamanhos.length}">${m.tamanhos.map((t) => `<button class="card-size" data-size="${t}" aria-pressed="false">${t}</button>`).join("")}</div>
          <button class="card-add">Adicionar à sacola</button>
        </div>
      </div>
      <a href="/produtos/${m.slug}" class="card-info">
        <p class="card-name">${esc(m.name)}</p>
        <p class="card-price">${m.preco}</p>
        <p class="eyebrow">${esc(m.tipoNome)} · ${esc(m.collection)}</p>
      </a>
    </article>`;
  };

  /* ---------- Interações do card (valem para todas as grades) ---------- */
  const goSlide = (cardEl, k) => {
    const tr = cardEl.querySelector(".card-track");
    const n = tr.children.length;
    k = (k + n) % n;
    tr.scrollTo({ left: k * tr.clientWidth, behavior: "smooth" });
  };
  const curSlide = (tr) => Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth));
  document.addEventListener("scroll", (e) => {
    const tr = e.target;
    if (!(tr instanceof Element) || !tr.classList.contains("card-track")) return;
    const k = curSlide(tr);
    tr.parentElement.querySelectorAll(".card-dots span").forEach((d, i) => d.classList.toggle("on", i === k));
  }, true);

  // Painel de tamanhos: abre ao passar o mouse ou pelo botão da sacola (toque).
  // Fecha ao sair com o mouse, ao tocar fora, ao abrir outro card, ou sozinho
  // depois de 30 segundos sem nenhum tamanho escolhido.
  const PANEL_TIMEOUT = 30000;
  const clearSize = (c) => {
    delete c.dataset.size; delete c.dataset.cor;
    c.querySelectorAll(".card-size, .card-cor").forEach((b) => { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); });
  };
  const armTimer = (c) => {
    clearTimeout(c._panelTimer);
    c._panelTimer = setTimeout(() => { if (!c.dataset.size) setOpen(c, false); }, PANEL_TIMEOUT);
  };
  const setOpen = (c, v) => {
    if (v) document.querySelectorAll(".card.open").forEach((o) => { if (o !== c) setOpen(o, false); });
    c.classList.toggle("open", v);
    c.querySelector(".card-quick").setAttribute("aria-expanded", String(v));
    if (v) armTimer(c);
    else { clearTimeout(c._panelTimer); clearSize(c); }
  };
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const c = e.target.closest && e.target.closest(".card");
    if (c && !c.contains(e.relatedTarget)) { c.classList.add("hovering"); goSlide(c, 1); setOpen(c, true); }
  });
  document.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse") return;
    const c = e.target.closest && e.target.closest(".card");
    if (c && !c.contains(e.relatedTarget)) { c.classList.remove("hovering"); goSlide(c, 0); setOpen(c, false); }
  });
  document.addEventListener("pointerdown", (e) => {
    const inside = e.target.closest && e.target.closest(".card.open");
    document.querySelectorAll(".card.open").forEach((o) => { if (o !== inside) setOpen(o, false); });
  });

  // Arrastar as fotos com o mouse (no celular o dedo já funciona nativamente)
  let drag = null;
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const tr = e.target.closest && e.target.closest(".card-track");
    if (!tr) return;
    drag = { tr, x: e.clientX, left: tr.scrollLeft, start: curSlide(tr), moved: false };
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) { drag.moved = true; drag.tr.classList.add("dragging"); }
    drag.tr.scrollLeft = drag.left - dx;
  });
  const endDrag = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) return;
    d.tr.classList.remove("dragging");
    const dx = e.clientX - d.x;
    const n = d.tr.children.length;
    const k = Math.abs(dx) > 40 ? Math.min(n - 1, Math.max(0, d.start + (dx < 0 ? 1 : -1))) : d.start;
    d.tr.scrollTo({ left: k * d.tr.clientWidth, behavior: "smooth" });
    // não abrir a peça ao soltar depois de arrastar
    const stop = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    d.tr.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => d.tr.removeEventListener("click", stop, { capture: true }), 50);
  };
  document.addEventListener("dragstart", (e) => { if (e.target.closest && e.target.closest(".card-track")) e.preventDefault(); });
  document.addEventListener("pointerup", endDrag);
  document.addEventListener("pointercancel", endDrag);

  document.addEventListener("click", (e) => {
    const btn = e.target.closest && e.target.closest(".card button");
    if (!btn) return;
    e.preventDefault();
    const c = btn.closest(".card");
    const m = modelos.find((x) => x.code === c.dataset.code);
    if (btn.classList.contains("card-fav")) {
      const on = toggleFav(m.code);
      document.querySelectorAll(`.card[data-code="${m.code}"] .card-fav`).forEach((b) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      toast(on ? `${m.name} foi para os favoritos` : `${m.name} saiu dos favoritos`, on ? { label: "Ver favoritos", href: "/favoritos" } : null);
      if (!on && currentPath === "/favoritos") { Favoritos(); aplicarEstoque(); }
    } else if (btn.classList.contains("card-arrow")) {
      goSlide(c, curSlide(c.querySelector(".card-track")) + (btn.classList.contains("next") ? 1 : -1));
    } else if (btn.classList.contains("card-quick")) {
      setOpen(c, !c.classList.contains("open"));
    } else if (btn.classList.contains("card-size")) {
      const unselect = c.dataset.size === btn.dataset.size;
      c.querySelectorAll(".card-size").forEach((b) => { const on = !unselect && b === btn; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      if (unselect) delete c.dataset.size; else c.dataset.size = btn.dataset.size;
      armTimer(c);
    } else if (btn.classList.contains("card-cor")) {
      c.querySelectorAll(".card-cor").forEach((b) => { const on = b === btn; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      c.dataset.cor = btn.dataset.cor;
      aplicarEstoque();
      armTimer(c);
    } else if (btn.classList.contains("card-add")) {
      if (m.cores && !c.dataset.cor) { toast("Escolha uma cor primeiro"); return; }
      if (!c.dataset.size) { toast("Escolha um tamanho primeiro"); return; }
      const limite = avisoLimite(m, c.dataset.cor || null, c.dataset.size);
      if (limite) { toast(limite); return; }
      const size = variante(c.dataset.size, c.dataset.cor);
      addBag(m.code, size);
      toast(`${m.name} · ${size} foi para a sacola`, { label: "Ver sacola", href: "/sacola" });
      setOpen(c, false);
    }
  });

  const pageTitle = (eyebrow, title, text) => `
    <div class="page-title"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${text ? `<p class="text">${text}</p>` : ""}</div>`;
  const colecaoHref = (c) => `/produtos?colecao=${encodeURIComponent(c)}`;

  const PILARES = [
    ["Feito por skatista", "Quem desenha anda. Cada peça é testada no corre, na pista e na calçada."],
    ["Tiragem limitada", "Drops pequenos, sem reposição. Exclusivo de verdade pra família."],
    ["Direto com a gente", "Sem intermediário: escolheu, fechou o pedido e a gente resolve."],
  ];

  /* ---------- Páginas ---------- */
  let heroTimer = null;
  const HERO_SEGUNDOS = 4; // tempo de cada slide do carrossel da página inicial

  function Home() {
    const faixa = Array(8).fill(`<span>${esc(DROP)} · Peças limitadas · Pedido pelo WhatsApp<i>✦</i></span>`).join("");
    const drop = DESTAQUES.map((slug) => modelos.find((m) => m.slug === slug)).filter(Boolean);
    const pilares = PILARES;
    app.innerHTML = `
      <section class="hero" aria-roledescription="carrossel" aria-label="Destaques">
        ${heroSlides.map((sl, k) => `<div class="hero-slide ${k === 0 ? "on" : ""}" data-k="${k}">
          ${sl.img ? `<img src="${esc(sl.img)}" alt="" class="cover" style="object-position:${esc(sl.pos || "center")}" ${k ? 'loading="lazy"' : ""}><div class="fade"></div>` : ""}
        </div>`).join("")}
        <div class="hero-content"><div id="hero-text"></div></div>
        <button class="hero-arrow prev" aria-label="Slide anterior">${icon("left")}</button>
        <button class="hero-arrow next" aria-label="Próximo slide">${icon("right")}</button>
        <div class="hero-counter"><span id="hero-num"></span></div>
        <div class="hero-dots">${heroSlides.map((sl, k) => `<button aria-label="Slide ${k + 1}: ${esc(sl.titulo)} ${esc(sl.contorno)}" data-k="${k}"></button>`).join("")}</div>
      </section>
      <div class="marquee" aria-hidden="true"><div class="marquee-track">${faixa}</div></div>
      <section class="container section">
        <div class="section-head">
          <h2 class="h2">${esc(DROP)}</h2>
          <div class="side"><p>Corte oversized, malha pesada e cara de asfalto. Quando acaba, acabou.</p><a href="/produtos" class="link-underline">Ver todas as peças →</a></div>
        </div>
        <div class="grid">${drop.map(card).join("")}</div>
      </section>
      <section class="band">
        <div class="container three-col">
          ${pilares.map(([t, d], k) => `<div class="pilar"><p class="n">0${k + 1}</p><h2>${t}</h2><p>${d}</p></div>`).join("")}
        </div>
      </section>
      <section class="container section center familia">
        <h2 class="h2">Bem-vindo à família</h2>
        <p class="lead">Acompanha os drops, sessões e bastidores no nosso Instagram.</p>
        ${INSTAGRAM ? `<a href="${esc(INSTAGRAM)}" target="_blank" rel="noopener" class="btn-primary">Seguir no Instagram</a>` : `<a href="/contato" class="btn-primary">Falar com a gente</a>`}
      </section>`;

    let i = 0;
    const slides = app.querySelectorAll(".hero-slide");
    const dots = app.querySelectorAll(".hero-dots button");
    const pad = (x) => String(x).padStart(2, "0");
    const show = (n) => {
      i = (n + heroSlides.length) % heroSlides.length;
      const sl = heroSlides[i];
      slides.forEach((el, k) => el.classList.toggle("on", k === i));
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
      document.getElementById("hero-text").outerHTML = `
        <div id="hero-text" class="hero-text">
          <p class="tag">${esc(sl.etiqueta)}</p>
          <h1><span>${esc(sl.titulo)}</span><span class="outline">${esc(sl.contorno)}</span></h1>
          <div class="hero-btns">
            <a href="${esc(sl.href)}" class="btn-primary">${esc(sl.botao)}</a>
            ${INSTAGRAM ? `<a href="${esc(INSTAGRAM)}" target="_blank" rel="noopener" class="btn-outline">${esc(instaUser)}</a>` : ""}
          </div>
        </div>`;
      document.getElementById("hero-num").innerHTML = `${pad(i + 1)}<span class="dim"> / ${pad(heroSlides.length)}</span>`;
    };
    const restart = () => { clearInterval(heroTimer); heroTimer = setInterval(() => show(i + 1), HERO_SEGUNDOS * 1000); };
    dots.forEach((d) => d.addEventListener("click", () => { show(+d.dataset.k); restart(); }));
    app.querySelector(".hero-arrow.prev").addEventListener("click", () => { show(i - 1); restart(); });
    app.querySelector(".hero-arrow.next").addEventListener("click", () => { show(i + 1); restart(); });
    // Arrastar o carrossel com o dedo
    const hero = app.querySelector(".hero");
    let x0 = null;
    hero.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { show(i + (dx < 0 ? 1 : -1)); restart(); }
    });
    show(0); restart();
  }

  function Colecoes() {
    app.innerHTML = `<div class="container page">
      ${pageTitle("Coleções", "As linhas da família", "Três linhas, uma família. Peças limitadas: quando acaba, acabou.")}
      <div class="colecoes">
        ${colecoes.map((c, k) => {
          const pecas = modelos.filter((m) => m.collection === c);
          const capa = pecas[0];
          return `<a href="${colecaoHref(c)}" class="colecao">
            ${IMG(capa.img, c, "cover")}
            <div class="fade"></div>
            <div class="colecao-inner">
              <p class="eyebrow light">0${k + 1} · ${pecas.length} ${pecas.length === 1 ? "peça" : "peças"}</p>
              <p class="colecao-kicker">Coleção</p>
              <h2>${esc(c)}</h2>
              <p class="colecao-tag">${esc(capa.tagline)}</p>
              <span class="colecao-cta">Ver peças →</span>
            </div>
          </a>`;
        }).join("")}
      </div>
    </div>`;
  }

  const semAcento = (t) => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function Produtos(query) {
    const colecao = query.get("colecao") || "";
    const tipo = query.get("tipo") || "";
    const busca = query.get("busca") || "";
    const href = (o) => {
      const p = new URLSearchParams();
      const f = { colecao, tipo, busca, ...o };
      for (const k of ["colecao", "tipo", "busca"]) if (f[k]) p.set(k, f[k]);
      const q = p.toString();
      return "/produtos" + (q ? "?" + q : "");
    };
    const termo = semAcento(busca.trim());
    const lista = modelos.filter((m) =>
      (!colecao || m.collection === colecao) && (!tipo || m.tipo === tipo) &&
      (!termo || semAcento([m.name, m.code, m.collection, m.tipoNome, m.cor, m.tagline].join(" ")).includes(termo)));
    app.innerHTML = `<div class="container page">
      ${pageTitle("Drops", "Todas as peças", "Camisetas, polos, moletons, calças, bermuda e boné. Toque em uma peça para ver os detalhes.")}
      <form class="busca" id="busca" role="search">
        <label class="sr-only" for="busca-input">Buscar peças</label>
        <input id="busca-input" name="busca" type="search" value="${esc(busca)}" placeholder="Buscar: moletom, preta, baggy…" autocomplete="off" />
        <button type="submit" aria-label="Buscar">${icon("search")}</button>
      </form>
      <div class="chips" aria-label="Filtrar por tipo">
        <a href="${href({ tipo: "" })}" class="chip ${!tipo ? "on" : ""}">Tudo</a>
        ${tipos.map((t) => `<a href="${href({ tipo: t.id })}" class="chip ${tipo === t.id ? "on" : ""}">${esc(t.nome)}</a>`).join("")}
      </div>
      <div class="chips chips-2" aria-label="Filtrar por coleção">
        <a href="${href({ colecao: "" })}" class="chip ${!colecao ? "on" : ""}">Todas as coleções</a>
        ${colecoes.map((c) => `<a href="${href({ colecao: c })}" class="chip ${colecao === c ? "on" : ""}">${esc(c)}</a>`).join("")}
      </div>
      <p class="count">${lista.length} ${lista.length === 1 ? "peça" : "peças"}</p>
      ${lista.length
        ? `<div class="grid grid-34" style="row-gap:3rem">${lista.map(card).join("")}</div>`
        : `<div class="empty"><p>Nenhuma peça encontrada.</p><a href="/produtos" class="btn-outline">Limpar filtros</a></div>`}
    </div>`;
    document.getElementById("busca").addEventListener("submit", (e) => {
      e.preventDefault();
      history.pushState(null, "", href({ busca: document.getElementById("busca-input").value.trim() }));
      router();
    });
    if (query.get("foco")) document.getElementById("busca-input").focus();
  }

  function Produto(slug) {
    const m = modelos.find((x) => x.slug === slug);
    if (!m) return NotFound("Peça não encontrada", "/produtos", "Ver as peças");
    document.title = `${m.name} — SK8FAMILY`;
    const outros = [...modelos.filter((x) => x.slug !== slug && x.collection === m.collection), ...modelos.filter((x) => x.slug !== slug && x.collection !== m.collection)].slice(0, 3);
    const views = m.fotos.map((src, k) => [src, `foto ${k + 1}`]);
    let size = null, cor = null;

    app.innerHTML = `<div class="container page">
      <nav class="crumbs"><a href="/produtos">Drops</a> / <a href="${colecaoHref(m.collection)}">${esc(m.collection)}</a> / <span class="cur">${esc(m.name)}</span></nav>
      <div class="produto">
        <div class="gallery ${views.length === 2 ? "duas" : ""}" aria-label="Fotos de ${esc(m.name)}">
          ${views.map(([src, label], k) => `<button class="${k === 0 ? "wide" : ""}" data-src="${src}" data-label="${label}" aria-label="Ampliar ${esc(m.name)} — ${label}">
            ${IMG(src, `${m.name} — ${label}`, "", k ? 'loading="lazy"' : "")}<span class="zoom">${icon("zoom")}</span></button>`).join("")}
        </div>
        <div class="produto-info">
          <p class="eyebrow">${m.code} · ${esc(m.tipoNome)} · ${esc(m.collection)}</p>
          <h1>${esc(m.name)}</h1>
          <p class="p-tag">${esc(m.tagline)}</p>
          <p class="p-price">${m.preco}</p>
          <p class="p-desc">${esc(m.descricao)}</p>
          ${m.cores ? `<div class="mt-8" id="cor-bloco">
            <p class="eyebrow mb-3">Cor <span id="cor-label" style="color:var(--foreground)"></span></p>
            <div class="sizes">${m.cores.map((c) => `<button class="size cor" data-cor="${esc(c)}">${esc(c)}</button>`).join("")}</div>
          </div>` : ""}
          <p class="esgotado-msg" id="esgotado-msg" hidden>Esgotado. Fique de olho no nosso Instagram para a próxima leva.</p>
          <div class="mt-8" id="tam-bloco">
            <p class="eyebrow mb-3">Tamanho <span id="size-label" style="color:var(--foreground)"></span></p>
            <div class="sizes">${m.tamanhos.map((t) => `<button class="size tam" data-size="${t}">${t}</button>`).join("")}</div>
          </div>
          <div class="buy-row"><button class="btn-block" id="add-bag">Adicionar à sacola</button><button class="fav-big ${isFav(m.code) ? "on" : ""}" id="fav-big" aria-pressed="${isFav(m.code)}" aria-label="Favoritar ${esc(m.name)}">${icon("heart")}</button></div>
          <div class="wa-grid" id="wa-grid"></div>
          <dl class="specs">
            <div class="spec"><dt class="eyebrow">Cor</dt><dd>${esc(m.cor)}</dd></div>
            <div class="spec"><dt class="eyebrow">Arte</dt><dd>${esc(m.estampa)}</dd></div>
          </dl>
        </div>
      </div>
      <section class="mt-28">
        <h2 class="also">Você também pode gostar</h2>
        <div class="grid grid-3" style="margin-top:2rem">${outros.map(card).join("")}</div>
      </section>
    </div>`;

    const renderWa = () => {
      const msg = `Olá! Tenho interesse na peça ${m.name} (${m.code})${cor ? `, cor ${cor}` : ""}${size ? `, tamanho ${size}` : ""}.`;
      document.getElementById("wa-grid").innerHTML = OWNERS.filter((o) => o.phone).map((o) => `<a href="${whatsLink(o.phone, msg)}" target="_blank" rel="noopener">WhatsApp ${o.name}</a>`).join("");
    };
    renderWa();
    // Mostra só as cores e tamanhos com estoque (a cor escolhida decide os tamanhos).
    const atualizar = () => {
      const fim = esgotado(m);
      app.querySelectorAll(".size.cor").forEach((b) => { b.hidden = !temCor(m, b.dataset.cor); });
      if (cor && !temCor(m, cor)) { cor = null; app.querySelectorAll(".size.cor").forEach((x) => x.classList.remove("on")); document.getElementById("cor-label").textContent = ""; }
      app.querySelectorAll(".size.tam").forEach((b) => { b.hidden = !temTam(m, cor, b.dataset.size); });
      if (size && !temTam(m, cor, size)) { size = null; app.querySelectorAll(".size.tam").forEach((x) => x.classList.remove("on")); document.getElementById("size-label").textContent = ""; }
      document.getElementById("esgotado-msg").hidden = !fim;
      document.getElementById("tam-bloco").hidden = fim;
      const cb = document.getElementById("cor-bloco"); if (cb) cb.hidden = fim;
      const add = document.getElementById("add-bag");
      add.disabled = fim; add.textContent = fim ? "Esgotado" : "Adicionar à sacola";
      renderWa();
    };
    atualizaPagina = atualizar;
    app.querySelectorAll(".size.cor").forEach((b) => b.addEventListener("click", () => {
      cor = b.dataset.cor;
      app.querySelectorAll(".size.cor").forEach((x) => x.classList.toggle("on", x === b));
      document.getElementById("cor-label").textContent = `· ${cor}`;
      atualizar();
    }));
    app.querySelectorAll(".size.tam").forEach((b) => b.addEventListener("click", () => {
      size = b.dataset.size;
      app.querySelectorAll(".size.tam").forEach((x) => x.classList.toggle("on", x === b));
      document.getElementById("size-label").textContent = `· ${size}`;
      renderWa();
    }));
    document.getElementById("add-bag").addEventListener("click", () => {
      if (m.cores && !cor) return toast("Escolha uma cor primeiro");
      if (!size) return toast("Escolha um tamanho primeiro");
      const limite = avisoLimite(m, cor, size);
      if (limite) return toast(limite);
      const v = variante(size, cor);
      addBag(m.code, v);
      toast(`${m.name} · ${v} foi para a sacola`, { label: "Ver sacola", href: "/sacola" });
    });
    const favBig = document.getElementById("fav-big");
    favBig.addEventListener("click", () => {
      const on = toggleFav(m.code);
      favBig.classList.toggle("on", on); favBig.setAttribute("aria-pressed", String(on));
      document.querySelectorAll(`.card[data-code="${m.code}"] .card-fav`).forEach((b) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      toast(on ? `${m.name} foi para os favoritos` : `${m.name} saiu dos favoritos`, on ? { label: "Ver favoritos", href: "/favoritos" } : null);
    });
    atualizar();
    if (m.tamanhos.length === 1 && !esgotado(m)) app.querySelector(".size.tam").click();
    app.querySelectorAll(".gallery button").forEach((b) => b.addEventListener("click", () => openLightbox(b.dataset.src, `${m.name} — ${b.dataset.label}`)));
  }

  function openLightbox(src, alt) {
    const box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", alt);
    box.innerHTML = `${IMG(src, alt)}<button class="close" aria-label="Fechar foto ampliada">${icon("x")}</button>`;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = () => { box.remove(); document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    box.addEventListener("click", (e) => { if (e.target.tagName !== "IMG") close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(box);
    box.querySelector(".close").focus();
  }

  /* ---------- Pedido: valores, cupom e mensagem ---------- */
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/ /g, " ");
  const CUPOM_KEY = "sk8family-cupom";
  const getCupomCode = () => { try { return localStorage.getItem(CUPOM_KEY) || ""; } catch { return ""; } };
  const setCupomCode = (c) => { try { c ? localStorage.setItem(CUPOM_KEY, c) : localStorage.removeItem(CUPOM_KEY); } catch {} };
  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  // Confere um cupom para um subtotal. Retorna { ok, cupom } ou { ok:false, erro }.
  function checarCupom(codigo, subtotal) {
    const c = CUPONS.find((x) => x.codigo.toUpperCase() === String(codigo).trim().toUpperCase());
    if (!c || c.ativo === false) return { ok: false, erro: "Cupom inválido." };
    if (c.validoAte && hoje() > c.validoAte) return { ok: false, erro: "Este cupom expirou." };
    if (c.minimo && subtotal < c.minimo) return { ok: false, erro: `Este cupom vale para compras a partir de ${brl(c.minimo)} em peças.` };
    return { ok: true, cupom: c };
  }
  function linhasSacola() {
    return bag.map((i) => ({ ...i, m: modelos.find((m) => m.code === i.code) })).filter((l) => l.m);
  }
  function resumo() {
    const linhas = linhasSacola();
    const subtotal = Math.round(linhas.reduce((a, l) => a + l.m.precoNum * l.qty, 0) * 100) / 100;
    let desconto = 0, frete = linhas.length ? FRETE : 0, cupom = null, cupomErro = "";
    const code = getCupomCode();
    if (code && linhas.length) {
      const r = checarCupom(code, subtotal);
      if (r.ok) {
        cupom = r.cupom;
        if (cupom.tipo === "percentual") desconto = Math.round(subtotal * cupom.valor) / 100;
        else if (cupom.tipo === "valor") desconto = Math.min(subtotal, cupom.valor);
        else if (cupom.tipo === "frete") frete = 0;
      } else cupomErro = r.erro;
    }
    const total = Math.round((subtotal - desconto + frete) * 100) / 100;
    return { linhas, subtotal, desconto, frete, total, cupom, cupomErro };
  }
  const resumoHTML = (r) => `
    <dl class="totais">
      <div><dt>Peças</dt><dd>${brl(r.subtotal)}</dd></div>
      ${r.cupom ? `<div class="desc"><dt>Cupom ${esc(r.cupom.codigo.toUpperCase())}</dt><dd>${r.cupom.tipo === "frete" ? "Frete grátis" : "− " + brl(r.desconto)}</dd></div>` : ""}
      ${FRETE > 0 ? `<div><dt>Frete</dt><dd>${r.frete ? brl(r.frete) : "Grátis"}</dd></div>` : ""}
      <div class="total"><dt>Total</dt><dd>${brl(r.total)}</dd></div>
    </dl>`;

  function Sacola() {
    const r = resumo();
    if (r.cupomErro) setCupomCode("");
    let body;
    if (!r.linhas.length) {
      body = `<div class="empty"><p>Sua sacola está vazia.</p><a href="/produtos" class="btn-outline">Ver as peças</a></div>`;
    } else {
      const acima = passouEstoque();
      const disp = (l) => { const { tam, cor } = partes(l.size); return disponivel(l.m, cor, tam); };
      body = `<ul class="bag-list">${r.linhas.map((l) => `
          <li>
            ${IMG(l.m.img, l.m.name)}
            <div style="min-width:0">
              <a href="/produtos/${l.m.slug}" class="name">${esc(l.m.name)}</a>
              <p class="meta">${l.code} · Tamanho ${l.size} · ${l.m.preco}</p>
              <div class="qty" aria-label="Quantidade">
                <button data-qty="-1" data-k="${l.code}|${l.size}" aria-label="Diminuir">−</button>
                <span>${l.qty}</span>
                <button data-qty="1" data-k="${l.code}|${l.size}" aria-label="Aumentar" ${l.qty >= disp(l) ? "disabled" : ""}>+</button>
              </div>
              ${l.qty > disp(l) ? `<p class="stock-warn">${disp(l) <= 0 ? "Esgotou. Remova da sacola para continuar." : `Só temos ${disp(l)} ${disp(l) === 1 ? "peça" : "peças"} nesse tamanho. Ajuste a quantidade.`}</p>` : ""}
            </div>
            <div class="bag-right">
              <p class="line-total">${brl(l.m.precoNum * l.qty)}</p>
              <button class="small-btn" data-remove="${l.code}|${l.size}">Remover</button>
            </div>
          </li>`).join("")}</ul>
        <div class="bag-bottom">
          <form class="cupom" id="cupom-form" novalidate>
            <label class="eyebrow" for="cupom-input">Cupom de desconto</label>
            ${r.cupom
              ? `<div class="cupom-on"><span>✓ <strong>${esc(r.cupom.codigo.toUpperCase())}</strong> aplicado</span><button type="button" class="small-btn" id="cupom-remove">Remover</button></div>`
              : `<div class="cupom-row"><input id="cupom-input" name="cupom" autocomplete="off" autocapitalize="characters" placeholder="Digite o código" /><button type="submit">Aplicar</button></div>
                 <p class="cupom-msg" id="cupom-msg" role="status">${r.cupomErro ? esc(r.cupomErro) : ""}</p>`}
          </form>
          <div class="bag-summary">
            ${resumoHTML(r)}
            ${acima.length ? `<p class="stock-warn">Algumas peças passaram do estoque. Ajuste a sacola para continuar.</p><button class="btn-primary block" disabled>Continuar para entrega</button>` : `<a href="/finalizar" class="btn-primary block">Continuar para entrega</a>`}
            <button class="small-btn" id="clear-bag">Esvaziar sacola</button>
          </div>
        </div>`;
    }
    app.innerHTML = `<div class="container page" style="max-width:56rem">
      ${pageTitle("Sacola", "Sua sacola", "Confira suas peças, aplique seu cupom e siga para a entrega.")}${body}</div>`;
    app.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => { const [c, sz] = b.dataset.remove.split("|"); removeBag(c, sz); Sacola(); }));
    app.querySelectorAll("[data-qty]").forEach((b) => b.addEventListener("click", () => {
      const [c, sz] = b.dataset.k.split("|");
      const it = bag.find((i) => i.code === c && i.size === sz);
      if (!it) return;
      if (Number(b.dataset.qty) > 0) { const m = modelos.find((x) => x.code === c); const { tam, cor } = partes(sz); const limite = m && avisoLimite(m, cor, tam); if (limite) return toast(limite); }
      it.qty += Number(b.dataset.qty);
      if (it.qty < 1) bag = bag.filter((i) => i !== it);
      saveBag(); Sacola();
    }));
    const clr = document.getElementById("clear-bag");
    if (clr) clr.addEventListener("click", () => { bag = []; saveBag(); Sacola(); });
    const form = document.getElementById("cupom-form");
    if (form && !r.cupom) form.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = document.getElementById("cupom-input").value.trim();
      const msg = document.getElementById("cupom-msg");
      if (!code) { msg.textContent = "Digite o código do cupom."; return; }
      const res = checarCupom(code, resumo().subtotal);
      if (!res.ok) { msg.textContent = res.erro; return; }
      setCupomCode(res.cupom.codigo);
      Sacola();
      toast(`Cupom ${res.cupom.codigo.toUpperCase()} aplicado`);
    });
    const rm = document.getElementById("cupom-remove");
    if (rm) rm.addEventListener("click", () => { setCupomCode(""); Sacola(); });
  }

  /* ---------- Finalizar pedido: dados, endereço e pagamento ---------- */
  const CLIENTE_KEY = "sk8family-cliente";
  const onlyDigits = (v) => String(v || "").replace(/\D/g, "");
  const maskPhone = (v) => {
    const d = onlyDigits(v).slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : "";
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  const maskCep = (v) => { const d = onlyDigits(v).slice(0, 8); return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; };
  const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
  const PAGAMENTOS = ["Pix", "Cartão de débito", "Cartão de crédito"];
  const PAGA_ONLINE = !!INFINITEPAY_HANDLE; // com a InfinitePay configurada, o cliente paga no site
  const PEDIDO_KEY = "sk8family-pedido";
  const lerPedido = () => { try { return JSON.parse(localStorage.getItem(PEDIDO_KEY) || "null"); } catch { return null; } };
  const gravarPedido = (p) => { try { localStorage.setItem(PEDIDO_KEY, JSON.stringify(p)); } catch {} };
  const METODOS = { pix: "Pix", credit_card: "Cartão de crédito", debit_card: "Cartão de débito" };
  // Texto do pedido para o WhatsApp. "pg" descreve o pagamento (ou a falta dele).
  const textoPedido = (p, pg) => [...p.linhas.slice(0, p.corte), ...pg, ...p.linhas.slice(p.corte)].join("\n");

  function Finalizar() {
    const r = resumo();
    if (!r.linhas.length) {
      app.innerHTML = `<div class="container page" style="max-width:56rem">${pageTitle("Finalizar pedido", "Sua sacola está vazia")}
        <div class="empty"><p>Escolha suas peças antes de finalizar.</p><a href="/produtos" class="btn-outline">Ver as peças</a></div></div>`;
      return;
    }
    if (passouEstoque().length) {
      app.innerHTML = `<div class="container page" style="max-width:56rem">${pageTitle("Finalizar pedido", "Ajuste sua sacola")}
        <div class="empty"><p>Algumas peças acabaram ou passaram do estoque.</p><a href="/sacola" class="btn-outline">Ver a sacola</a></div></div>`;
      return;
    }
    let salvo = {};
    try { salvo = JSON.parse(localStorage.getItem(CLIENTE_KEY) || "{}"); } catch {}
    const v = (k) => esc(salvo[k] || "");
    const field = (id, label, attrs = "", wide = "") => `
      <div class="field ${wide}">
        <label for="f-${id}">${label}</label>
        <input id="f-${id}" name="${id}" value="${v(id)}" ${attrs} />
        <p class="field-err" id="e-${id}"></p>
      </div>`;
    app.innerHTML = `<div class="container page">
      ${pageTitle("Finalizar pedido", "Entrega e pagamento", PAGA_ONLINE ? "Preencha seus dados. Em seguida você paga com Pix ou cartão na página segura da InfinitePay." : "Preencha seus dados. No final, o pedido abre pronto no WhatsApp da loja — é só enviar.")}
      <div class="checkout">
        <form id="checkout" class="checkout-form" novalidate>
          <fieldset>
            <legend class="eyebrow">Seus dados</legend>
            <div class="fields">
              ${field("nome", "Nome completo", 'autocomplete="name" required', "wide")}
              ${field("telefone", "WhatsApp / telefone", 'type="tel" inputmode="tel" autocomplete="tel" placeholder="(11) 99999-9999" required', "wide")}
            </div>
          </fieldset>
          <fieldset>
            <legend class="eyebrow">Endereço de entrega</legend>
            <div class="fields">
              ${field("cep", "CEP", 'inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" required')}
              <p class="cep-msg" id="cep-msg" role="status"></p>
              ${field("rua", "Rua / avenida", 'autocomplete="address-line1" required', "wide")}
              ${field("numero", "Número", 'inputmode="numeric" required')}
              ${field("complemento", "Complemento (opcional)", 'autocomplete="address-line2" placeholder="Apto, bloco, referência"')}
              ${field("bairro", "Bairro", "required")}
              ${field("cidade", "Cidade", 'autocomplete="address-level2" required')}
              <div class="field">
                <label for="f-uf">Estado</label>
                <select id="f-uf" name="uf" autocomplete="address-level1" required>
                  <option value="">UF</option>${UFS.map((u) => `<option ${salvo.uf === u ? "selected" : ""}>${u}</option>`).join("")}
                </select>
                <p class="field-err" id="e-uf"></p>
              </div>
            </div>
          </fieldset>
          ${PAGA_ONLINE ? `<fieldset>
            <legend class="eyebrow">Pagamento</legend>
            <p class="pay-info">Pix ou cartão de crédito em até 12x, na página segura da InfinitePay. Depois do pagamento você volta para cá e envia o pedido para a loja pelo WhatsApp.</p>
          </fieldset>` : `          <fieldset>
            <legend class="eyebrow">Forma de pagamento</legend>
            <div class="pay">
              ${PAGAMENTOS.map((pg) => `<label class="pay-opt"><input type="radio" name="pagamento" value="${pg}" ${salvo.pagamento === pg ? "checked" : ""} required><span>${pg}</span></label>`).join("")}
            </div>
            <p class="field-err" id="e-pagamento"></p>
            <p class="hint">O pagamento é combinado com a loja pelo WhatsApp depois do envio do pedido.</p>
          </fieldset>
`}
          <label class="optin"><input type="checkbox" name="novidades" ${salvo.novidades ? "checked" : ""}> <span>Quero receber cupons e novidades da SK8FAMILY pelo WhatsApp.</span></label>
          <p class="hint">Seus dados são usados só para entregar o pedido e, se você autorizar acima, para enviar cupons e novidades.</p>
          <div class="pay-falha" id="pay-falha" hidden role="alert">
            <p>Não deu para abrir o pagamento agora. Tente de novo ou envie o pedido pelo WhatsApp e combine o pagamento com a loja.</p>
            <button type="button" class="btn-outline" id="pay-falha-wa">Enviar pelo WhatsApp</button>
          </div>
          <button type="submit" class="btn-primary block" id="finish">${PAGA_ONLINE ? "Ir para o pagamento" : "Finalizar pedido pelo WhatsApp"}</button>
        </form>
        <aside class="checkout-summary">
          <p class="eyebrow">Resumo</p>
          <ul class="mini-list">${r.linhas.map((l) => `<li>${IMG(l.m.img, l.m.name)}<div><p>${esc(l.m.name)}</p><span>Tamanho ${l.size} · ${l.qty}x</span></div><strong>${brl(l.m.precoNum * l.qty)}</strong></li>`).join("")}</ul>
          ${resumoHTML(r)}
          <a href="/sacola" class="small-btn">Alterar sacola ou cupom</a>
        </aside>
      </div>
    </div>`;

    const f = document.getElementById("checkout");
    const tel = f.elements.telefone, cep = f.elements.cep;
    tel.value = maskPhone(tel.value); cep.value = maskCep(cep.value);
    tel.addEventListener("input", () => { tel.value = maskPhone(tel.value); });
    let ultimoCep = onlyDigits(cep.value);
    cep.addEventListener("input", async () => {
      cep.value = maskCep(cep.value);
      const d = onlyDigits(cep.value);
      if (d.length !== 8 || d === ultimoCep) return;
      ultimoCep = d;
      const msg = document.getElementById("cep-msg");
      msg.textContent = "Buscando endereço…";
      try {
        const res = await fetch(`https://viacep.com.br/ws/${d}/json/`);
        const j = await res.json();
        if (j.erro) { msg.textContent = "CEP não encontrado. Preencha o endereço abaixo."; return; }
        if (j.logradouro) f.elements.rua.value = j.logradouro;
        if (j.bairro) f.elements.bairro.value = j.bairro;
        if (j.localidade) f.elements.cidade.value = j.localidade;
        if (j.uf) f.elements.uf.value = j.uf;
        ["rua", "bairro", "cidade", "uf"].forEach((k) => { if (f.elements[k].value) limparErro({ target: f.elements[k] }); });
        msg.textContent = "";
        (j.logradouro ? f.elements.numero : f.elements.rua).focus();
      } catch { msg.textContent = "Não deu para buscar o CEP agora. Preencha o endereço abaixo."; }
    });

    const limparErro = (e) => {
      const name = e.target.name; if (!name) return;
      const err = document.getElementById("e-" + name); if (err) err.textContent = "";
      f.querySelectorAll(`[name="${name}"]`).forEach((el) => el.removeAttribute("aria-invalid"));
    };
    f.addEventListener("input", limparErro);
    f.addEventListener("change", limparErro);
    // O CEP preenche rua/bairro/cidade/UF sozinho: limpa os erros desses campos também
    cep.addEventListener("change", () => ["rua", "bairro", "cidade", "uf"].forEach((k) => { if (f.elements[k].value) limparErro({ target: f.elements[k] }); }));

    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(f).entries());
      data.novidades = f.elements.novidades.checked;
      const erros = {};
      if ((data.nome || "").trim().split(/\s+/).length < 2) erros.nome = "Digite seu nome e sobrenome.";
      if (onlyDigits(data.telefone).length < 10) erros.telefone = "Digite um telefone com DDD.";
      if (onlyDigits(data.cep).length !== 8) erros.cep = "Digite um CEP válido.";
      for (const k of ["rua", "numero", "bairro", "cidade"]) if (!(data[k] || "").trim()) erros[k] = "Campo obrigatório.";
      if (!data.uf) erros.uf = "Escolha o estado.";
      if (!PAGA_ONLINE && !data.pagamento) erros.pagamento = "Escolha a forma de pagamento.";
      f.querySelectorAll(".field-err").forEach((el) => (el.textContent = ""));
      f.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
      const keys = Object.keys(erros);
      if (keys.length) {
        keys.forEach((k) => { document.getElementById("e-" + k).textContent = erros[k]; const el = f.elements[k]; if (el && el.setAttribute) el.setAttribute("aria-invalid", "true"); });
        const first = f.elements[keys[0]]; (first instanceof RadioNodeList ? first[0] : first).focus();
        return;
      }
      try { localStorage.setItem(CLIENTE_KEY, JSON.stringify({ ...data })); } catch {}
      const btn = document.getElementById("finish"); btn.disabled = true; btn.textContent = PAGA_ONLINE ? "Abrindo o pagamento…" : "Enviando…";
      const r2 = resumo();
      const d = new Date();
      const id = `SK${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const endereco = `${data.rua.trim()}, ${data.numero.trim()}${data.complemento.trim() ? " — " + data.complemento.trim() : ""}\n${data.bairro.trim()} — ${data.cidade.trim()}/${data.uf}\nCEP ${maskCep(data.cep)}`;
      const itens = r2.linhas.map((l) => `• ${l.qty}x ${l.m.name} (${l.code}) — Tam. ${l.size} — ${brl(l.m.precoNum * l.qty)}`).join("\n");
      const cabeca = [
        `*NOVO PEDIDO — ${MARCA}*`, `Pedido: ${id}`, ``,
        `*Peças*`, itens, ``,
        `Subtotal: ${brl(r2.subtotal)}`,
        r2.cupom ? `Cupom: ${r2.cupom.codigo.toUpperCase()} (${r2.cupom.tipo === "frete" ? "frete grátis" : "− " + brl(r2.desconto)})` : null,
        FRETE > 0 ? `Frete: ${r2.frete ? brl(r2.frete) : "Grátis"}` : null,
        `*Total: ${brl(r2.total)}*`,
      ].filter((x) => x !== null);
      const pe = [
        ``, `*Cliente*`, `Nome: ${data.nome.trim()}`, `Telefone: ${maskPhone(data.telefone)}`,
        `Quer receber cupons e novidades: ${data.novidades ? "Sim" : "Não"}`, ``,
        `*Endereço de entrega*`, endereco,
      ];
      // O pedido fica guardado no aparelho: as linhas do texto e onde entra a parte do pagamento.
      const pedido = { id, total: brl(r2.total), linhas: [...cabeca, ...pe], corte: cabeca.length, online: PAGA_ONLINE, forma: data.pagamento || "", link: "", pago: null };

      const enviarSemPagar = () => {
        pedido.online = false;
        if (!pedido.forma) pedido.forma = "a combinar com a loja";
        gravarPedido(pedido);
        bag = []; saveBag(); setCupomCode("");
        history.pushState(null, "", "/pedido-enviado");
        router();
        window.location.href = whatsLink(WHATSAPP_PEDIDOS, textoPedido(pedido, [`Pagamento: ${pedido.forma}`]));
      };
      if (!PAGA_ONLINE) return enviarSemPagar();

      // Pagamento online: o servidor confere a sacola com o catálogo e cria o link na InfinitePay.
      const falha = document.getElementById("pay-falha");
      falha.hidden = true;
      try {
        const res = await fetch("/api/checkout", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id, cupom: r2.cupom ? r2.cupom.codigo : "",
            itens: r2.linhas.map((l) => ({ code: l.code, size: l.size, qty: l.qty })),
            cliente: { nome: data.nome.trim(), telefone: data.telefone },
            endereco: { cep: data.cep, rua: data.rua, numero: data.numero, complemento: data.complemento, bairro: data.bairro, cidade: data.cidade, uf: data.uf },
          }),
        });
        const j = await res.json();
        if (res.status === 409 && j.faltando) {
          // Acabou alguma peça enquanto o cliente comprava: atualiza o estoque e manda ajustar a sacola.
          if (j.estoque) { estoque = j.estoque; try { localStorage.setItem(EST_CACHE, JSON.stringify({ t: Date.now(), estoque })); } catch {} }
          toast("Algumas peças acabaram enquanto você comprava. Ajuste a sacola.");
          history.pushState(null, "", "/sacola"); router();
          return;
        }
        if (!res.ok || !j.ok || !j.link) throw new Error(j.erro || "falha");
        pedido.link = j.link;
        gravarPedido(pedido);
        bag = []; saveBag(); setCupomCode("");
        window.location.href = j.link;
      } catch (err) {
        btn.disabled = false; btn.textContent = "Tentar o pagamento de novo";
        falha.hidden = false;
        document.getElementById("pay-falha-wa").onclick = enviarSemPagar;
      }
    });
  }

  async function PedidoEnviado(query) {
    const p = lerPedido();
    const vazio = () => { app.innerHTML = `<div class="container page" style="max-width:48rem">${pageTitle("Pedido", "Nenhum pedido recente")}<div class="empty"><a href="/produtos" class="btn-outline">Ver as peças</a></div></div>`; };
    if (!p) return vazio();
    const tela = (titulo, texto, corpo) => { app.innerHTML = `<div class="container page" style="max-width:48rem">${pageTitle("Pedido " + esc(p.id), titulo, texto)}<div class="done">${corpo}</div></div>`; };
    const resumoTxt = (pg) => `<pre class="pedido-txt">${esc(textoPedido(p, pg)).replace(/\*/g, "")}</pre>`;
    const voltar = `<a href="/produtos" class="small-btn">Continuar comprando</a>`;

    // Pedido sem pagamento no site: só o envio pelo WhatsApp.
    if (!p.online) {
      const pg = [`Pagamento: ${p.forma}`];
      return tela("Quase lá!", "Seu pedido abriu no WhatsApp da SK8FAMILY. Toque em enviar por lá para confirmar — a loja responde com o pagamento e o prazo de entrega.",
        `<a href="${whatsLink(WHATSAPP_PEDIDOS, textoPedido(p, pg))}" class="btn-primary block" target="_blank" rel="noopener">Abrir o WhatsApp de novo</a>
         <p class="hint">Se o WhatsApp não abriu, toque no botão acima. Total do pedido: <strong>${esc(p.total)}</strong>.</p>${resumoTxt(pg)}${voltar}`);
    }

    // Volta da InfinitePay: confirma o pagamento com o servidor antes de dizer que está pago.
    const volta = { order_nsu: query.get("order_nsu") || "", transaction_nsu: query.get("transaction_nsu") || "", slug: query.get("slug") || "", receipt_url: query.get("receipt_url") || "" };
    if (!p.pago && volta.transaction_nsu && volta.slug && volta.order_nsu === p.id) {
      tela("Conferindo o pagamento…", "Só um instante.", "");
      try {
        const res = await fetch("/api/pagamento", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(volta) });
        const j = await res.json();
        if (j.ok && j.pago) {
          p.pago = { metodo: METODOS[j.metodo] || j.metodo || "", parcelas: j.parcelas || 1, valorPago: j.valorPago, recibo: /^https:\/\//.test(volta.receipt_url) ? volta.receipt_url : "", transacao: volta.transaction_nsu };
          gravarPedido(p);
        }
      } catch {}
      if (currentPath !== "/pedido-enviado") return; // o cliente saiu da página enquanto conferia
    }

    if (p.pago) {
      const pg = [
        `*PAGAMENTO CONFIRMADO* ✅`,
        `Forma: ${p.pago.metodo}${p.pago.parcelas > 1 ? ` em ${p.pago.parcelas}x` : ""}${p.pago.valorPago ? ` · Pago: ${brl(p.pago.valorPago / 100)}` : ""}`,
        p.pago.recibo ? `Comprovante: ${p.pago.recibo}` : null,
        `Transação: ${p.pago.transacao}`,
      ].filter(Boolean);
      const wa = whatsLink(WHATSAPP_PEDIDOS, textoPedido(p, pg));
      tela("Pagamento confirmado!", "Falta só um toque: envie o pedido para a loja pelo WhatsApp para a gente separar e despachar.",
        `<a href="${wa}" class="btn-primary block" target="_blank" rel="noopener">Enviar o pedido pelo WhatsApp</a>
         <p class="hint">Total do pedido: <strong>${esc(p.total)}</strong>.${p.pago.recibo ? ` <a href="${esc(p.pago.recibo)}" target="_blank" rel="noopener" class="small-btn">Ver comprovante</a>` : ""}</p>${resumoTxt(pg)}${voltar}`);
      if (!p.waAberto) { p.waAberto = true; gravarPedido(p); window.location.href = wa; }
      return;
    }

    // Ainda sem confirmação: o cliente pode pagar de novo pelo mesmo link ou falar com a loja.
    const pg = [`Pagamento: AINDA NÃO CONFIRMADO (InfinitePay)`];
    tela("Pagamento não confirmado", "Ainda não recebemos a confirmação do pagamento deste pedido. Se você já pagou, aguarde um instante e toque em conferir de novo.",
      `${p.link ? `<a href="${esc(p.link)}" class="btn-primary block">Ir para o pagamento</a>` : ""}
       <button class="btn-outline block" id="conferir">Conferir de novo</button>
       <p class="hint">Precisa de ajuda? <a href="${whatsLink(WHATSAPP_PEDIDOS, textoPedido(p, pg))}" target="_blank" rel="noopener" class="small-btn">Falar com a loja pelo WhatsApp</a></p>${resumoTxt(pg)}${voltar}`);
    document.getElementById("conferir").addEventListener("click", () => PedidoEnviado(query));
  }

  function Sobre() {
    app.innerHTML = `
      <section class="sobre-hero">
        <div class="container sobre-hero-inner">
          <p class="tag" style="align-self:flex-start">A família</p>
          <h1><span>Feito na rua.</span><span class="outline">Pra rua.</span></h1>
        </div>
      </section>
      <section class="container section two-col">
        <p class="quote">Roupa de rua feita por skatista.</p>
        <div class="body">
          <p>A SK8FAMILY nasce da sessão: do primeiro ollie na calçada ao rolê que só acaba quando a luz da pista apaga.</p>
          <p>Cada drop é pequeno e sem reposição. Corte oversized, malha pesada e cara de asfalto.</p>
          ${OWNERS.length ? `<p>Por trás da marca estão ${OWNERS.map((o) => esc(o.name)).join(" e ")}, que atendem cada cliente pessoalmente.</p>` : ""}
        </div>
      </section>
      <section class="band">
        <div class="container three-col">
          ${PILARES.map(([t, d], k) => `<div class="pilar"><p class="n">0${k + 1}</p><h2>${t}</h2><p>${d}</p></div>`).join("")}
        </div>
      </section>
      <section class="container section center familia">
        <h2 class="h2">Bem-vindo à família</h2>
        <a href="/produtos" class="btn-primary">Ver o drop</a>
      </section>`;
  }

  function Contato() {
    const canais = [
      WHATSAPP_PEDIDOS ? [whatsLink(WHATSAPP_PEDIDOS, "Salve! Preciso de ajuda com a SK8FAMILY."), "WhatsApp", "Chamar no WhatsApp", "Abrir conversa →", true] : null,
      SUPPORT_EMAIL ? [`mailto:${SUPPORT_EMAIL}`, "E-mail de atendimento", SUPPORT_EMAIL, "Enviar e-mail →", false] : null,
      INSTAGRAM ? [INSTAGRAM, "Instagram", instaUser, "Chamar no direct →", true] : null,
    ].filter(Boolean);
    app.innerHTML = `<div class="container page">
      ${pageTitle("Contato", "Precisa de uma força?", "Dúvida de tamanho, troca ou pedido: fala com a gente.")}
      <div class="contact-box">
        ${canais.length
          ? canais.map(([href, rotulo, texto, cta, nova]) => `<a href="${esc(href)}" ${nova ? 'target="_blank" rel="noopener"' : ""}>
              <p class="eyebrow">${rotulo}</p><p class="mail">${esc(texto)}</p><p class="cta">${cta}</p></a>`).join("")
          : `<div class="contact-vazio"><p class="eyebrow">Em breve</p><p class="mail">Canais de atendimento em breve.</p></div>`}
      </div>
      <p class="muted-text" style="margin-top:2.5rem">Enviamos para todo o Brasil. Quer trocar ou devolver uma peça? Veja <a href="/trocas" class="link-underline">trocas e devoluções</a>.</p>
    </div>`;
  }

  function Trocas() {
    const fone = WHATSAPP_PEDIDOS ? WHATSAPP_PEDIDOS.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3") : "";
    const wa = WHATSAPP_PEDIDOS ? `<a href="${whatsLink(WHATSAPP_PEDIDOS, "Salve! Quero trocar ou devolver uma peça. Pedido: ")}" target="_blank" rel="noopener" class="link-underline">WhatsApp ${esc(fone)}</a>` : `nossos <a href="/contato" class="link-underline">canais de atendimento</a>`;
    const blocos = [
      ["Desistiu da compra", `Comprou pelo site e mudou de ideia? Você tem até <strong>7 dias</strong>, contados do dia em que recebeu o pedido, para desistir, sem precisar explicar o motivo (art. 49 do Código de Defesa do Consumidor). Devolvemos o valor integral que você pagou, pelo mesmo meio de pagamento. A peça precisa voltar sem sinais de uso.`],
      ["Trocar tamanho ou cor", `Dentro dos mesmos <strong>7 dias</strong>, você pode trocar por outro tamanho ou cor, se tivermos no estoque. A peça precisa estar sem uso, sem lavagem e com a etiqueta. O envio da troca é combinado pelo WhatsApp.`],
      ["Peça com defeito", `Encontrou defeito? Avise em até <strong>90 dias</strong> do recebimento (art. 26 do Código de Defesa do Consumidor). Confirmado o defeito, trocamos a peça ou devolvemos o valor, sem custo de envio para você.`],
      ["Como pedir", `Chame no ${wa} com o número do pedido (começa com SK, está na mensagem do pedido) e fotos da peça. A gente responde com o endereço e o passo a passo do envio.`],
      ["Quando o dinheiro volta", `Pix: o valor volta para a conta que pagou. Cartão de crédito: o estorno aparece na fatura, o que pode levar até duas faturas, conforme o banco. A devolução é feita assim que a peça chega e é conferida.`],
    ];
    app.innerHTML = `<div class="container page" style="max-width:56rem">
      ${pageTitle("Atendimento", "Trocas e devoluções", "Tudo o que você precisa saber para trocar ou devolver uma peça comprada no site.")}
      <div class="trocas">
        ${blocos.map(([t, d], k) => `<section class="pilar"><p class="n">0${k + 1}</p><h2>${t}</h2><p>${d}</p></section>`).join("")}
      </div>
    </div>`;
  }

  function Favoritos() {
    const lista = modelos.filter((m) => isFav(m.code));
    app.innerHTML = `<div class="container page">
      ${pageTitle("Favoritos", "Seus favoritos", "As peças que você marcou com o coração ficam guardadas aqui, neste aparelho.")}
      ${lista.length
        ? `<div class="grid grid-34" style="row-gap:3rem">${lista.map(card).join("")}</div>`
        : `<div class="empty"><p>Você ainda não favoritou nenhuma peça.</p><a href="/produtos" class="btn-outline">Ver as peças</a></div>`}
    </div>`;
  }

  function NotFound(title = "Página não encontrada", href = "/", label = "Voltar ao início") {
    app.innerHTML = `<div class="notfound"><p class="nf-code" aria-hidden="true">404</p><h1>${title}</h1><a href="${href}" class="btn-outline">${label}</a></div>`;
  }

  /* ---------- Roteador (endereços normais, sem #) ---------- */
  const TITLES = { "/": "SK8FAMILY — Feito na rua, pra rua", "/colecoes": "Coleções — SK8FAMILY", "/produtos": "Drops — SK8FAMILY", "/sacola": "Sacola — SK8FAMILY", "/favoritos": "Favoritos — SK8FAMILY", "/finalizar": "Finalizar pedido — SK8FAMILY", "/pedido-enviado": "Pedido enviado — SK8FAMILY", "/sobre": "A Família — SK8FAMILY", "/contato": "Contato — SK8FAMILY", "/trocas": "Trocas e devoluções — SK8FAMILY" };
  function router() {
    clearInterval(heroTimer);
    // Aceita links antigos com # (ex.: /#/produtos/monte-carlo)
    if (location.hash.startsWith("#/")) { history.replaceState(null, "", location.hash.slice(1)); }
    const path = location.pathname.replace(/\/index\.html$/, "/").replace(/(.)\/$/, "$1") || "/";
    const query = new URLSearchParams(location.search);
    currentPath = path;
    document.title = TITLES[path] || "SK8FAMILY";
    setMenu(false);
    navD.querySelectorAll("a").forEach((a) => {
      const to = a.dataset.to;
      a.classList.toggle("active", to === "/" ? path === "/" : path.startsWith(to));
    });
    const prod = path.match(/^\/produtos\/([^/]+)$/);
    atualizaPagina = null;
    if (path === "/") Home();
    else if (path === "/colecoes") Colecoes();
    else if (path === "/produtos") Produtos(query);
    else if (prod) Produto(decodeURIComponent(prod[1]));
    else if (path === "/sacola") Sacola();
    else if (path === "/favoritos") Favoritos();
    else if (path === "/finalizar") Finalizar();
    else if (path === "/pedido-enviado") PedidoEnviado(query);
    else if (path === "/sobre") Sobre();
    else if (path === "/contato") Contato();
    else if (path === "/trocas") Trocas();
    else NotFound();
    aplicarEstoque();
    if (path === "/sacola" || path === "/finalizar") carregarEstoque();
    window.scrollTo(0, 0);
    updateHeader();
  }
  window.addEventListener("popstate", router);
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = a.getAttribute("href");
    if (!href || !href.startsWith("/") || href.startsWith("//") || a.target) return;
    e.preventDefault();
    if (href !== location.pathname + location.search) history.pushState(null, "", href);
    router();
  });
  router();
  carregarEstoque();
})();

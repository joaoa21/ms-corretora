// Comportamentos dos componentes: menu, acordeão, escolha da primeira tela e formulário
document.documentElement.classList.add("js");

// ── Menu do celular ──
const menu = document.querySelector("dialog.menu");
document.querySelectorAll("[data-menu-abrir]").forEach((b) => b.addEventListener("click", () => menu.showModal()));
menu?.addEventListener("click", (e) => { if (e.target.closest("a, [data-menu-fechar]")) menu.close(); });
matchMedia("(min-width: 1024px)").addEventListener("change", () => menu?.close());

// ── Acordeão: um item aberto por vez ──
document.querySelectorAll(".acordeao").forEach((acordeao) => acordeao.addEventListener("click", (e) => {
  const clicado = e.target.closest("button");
  if (!clicado) return;
  const abrir = clicado.getAttribute("aria-expanded") === "false";
  acordeao.querySelectorAll("button").forEach((b) => b.setAttribute("aria-expanded", abrir && b === clicado));
}));

// ── Troca de texto (transitions.dev): sai para cima, troca, entra de baixo ──
function trocarTexto(el, texto) {
  el.classList.add("is-exit");
  clearTimeout(el.espera);
  el.espera = setTimeout(() => {
    el.textContent = texto;
    el.classList.replace("is-exit", "is-enter-start");
    void el.offsetHeight;
    el.classList.remove("is-enter-start");
  }, 150);
}

// ── Primeira tela: o cartão troca foto, folha e botão ──
document.querySelectorAll("[data-escolha]").forEach((hero) => {
  const raiz = hero.dataset.escolha;
  const cartoes = [...hero.querySelectorAll(".opcao input")];
  const fotos = [...hero.querySelectorAll(".fotos img")];
  const cotar = hero.querySelector("[data-cotar]");
  const pausa = hero.querySelector(".pausa");

  function escolher(cartao) {
    const slug = cartao.value;
    hero.querySelectorAll("[data-nome].t-text-swap").forEach((el) => trocarTexto(el, cartao.dataset.nome));
    fotos.forEach((f) => f.classList.toggle("anterior", f.classList.contains("ativa") && f.dataset.slug !== slug));
    hero.querySelectorAll(".fotos img, .coberturas > *").forEach((el) => el.classList.toggle("ativa", el.dataset.slug === slug));
    cotar.href = `${raiz}?seguro=${encodeURIComponent(cartao.dataset.opcao)}#cotacao`;
  }
  function passar(ligado) {
    hero.classList.toggle("passando", ligado);
    hero.querySelector(".folha-titulo").setAttribute("aria-live", ligado ? "off" : "polite");
    pausa.setAttribute("aria-label", ligado ? "Pausar a passagem automática" : "Passar os seguros automaticamente");
  }

  hero.addEventListener("animationend", (e) => {
    if (e.animationName !== "tempo") return;
    const proximo = cartoes[(cartoes.findIndex((c) => c.checked) + 1) % cartoes.length];
    proximo.checked = true;
    escolher(proximo);
  });
  pausa.addEventListener("click", () => passar(!hero.classList.contains("passando")));
  // quem escolhe ou abre uma cobertura assume o controle
  hero.addEventListener("change", (e) => { passar(false); escolher(e.target); });
  hero.querySelector(".coberturas").addEventListener("click", () => passar(false));

  // espera enquanto a pessoa lê, navega pelo teclado ou já rolou a página
  const motivos = new Set();
  const esperar = (motivo, sim) => { motivos[sim ? "add" : "delete"](motivo); hero.classList.toggle("espera", motivos.size > 0); };
  hero.querySelectorAll(".opcao, .acoes, .folha").forEach((el) => {
    el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && esperar("mouse", true));
    el.addEventListener("pointerleave", () => esperar("mouse", false));
    el.addEventListener("focusin", () => esperar("foco", true));
    el.addEventListener("focusout", () => esperar("foco", false));
  });
  new IntersectionObserver(([i]) => esperar("fora", !i.isIntersecting), { threshold: 0.25 }).observe(hero);

  // as outras fotos só baixam depois que a primeira tela carregou
  const iniciar = () => {
    fotos.forEach((f) => { if (!f.dataset.src) return; f.srcset = f.dataset.srcset; f.src = f.dataset.src; });
    passar(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  };
  if (document.readyState === "complete") iniciar(); else addEventListener("load", iniciar);
});

// ── Painéis do menu: abrem no clique e, com mouse, ao passar por cima ──
document.querySelectorAll("[data-mega]").forEach((botao) => {
  const painel = document.getElementById(botao.getAttribute("popovertarget"));
  if (!painel.showPopover) return;
  let espera;
  let abriuEm = 0;
  const aberto = () => painel.matches(":popover-open");
  const fechar = () => { if (aberto()) painel.hidePopover(); };
  const abrir = () => { if (!aberto()) { painel.showPopover(); abriuEm = Date.now(); } };
  const agendar = (acao, ms) => { clearTimeout(espera); espera = setTimeout(acao, ms); };
  botao.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && agendar(abrir, 120));
  painel.addEventListener("pointerenter", () => clearTimeout(espera));
  [botao, painel].forEach((el) => el.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && agendar(fechar, 250)));
  // quem clica logo depois de o menu abrir sozinho quer abrir, não fechar
  botao.addEventListener("click", (e) => { clearTimeout(espera); if (Date.now() - abriuEm < 600) e.preventDefault(); });
  painel.addEventListener("click", (e) => { if (e.target.closest("a")) fechar(); });
  addEventListener("scroll", fechar, { passive: true });
  matchMedia("(min-width: 1024px)").addEventListener("change", fechar);
});

// ── Sinistro: o cartão escolhido mostra a folha dele ──
document.querySelectorAll("[data-situacoes]").forEach((secao) => {
  const cartoes = [...secao.querySelectorAll(".opcao input")];
  const folhas = [...secao.querySelectorAll(".situacao")];
  function mostrar(id) {
    cartoes.forEach((c) => { c.checked = c.value === id; });
    folhas.forEach((f) => { f.hidden = f.id !== id; });
    secao.dispatchEvent(new CustomEvent("altura", { bubbles: true }));
    return folhas.find((f) => f.id === id);
  }
  function doEndereco() {
    const id = location.hash.slice(1);
    if (folhas.some((f) => f.id === id)) mostrar(id).scrollIntoView();
  }
  secao.addEventListener("change", (e) => {
    const folha = mostrar(e.target.value);
    // no celular a folha fica abaixo dos cartões
    const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (folha.getBoundingClientRect().top > innerHeight * 0.6) folha.scrollIntoView({ behavior: parado ? "auto" : "smooth" });
  });
  mostrar(cartoes[0].value);
  doEndereco();
  addEventListener("hashchange", doEndereco);
});

// ── Formulário ──
const ICONE_ERRO = '<svg class="icone icone--p" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>';
function validar(campo) {
  const ok = campo.value.trim() !== "" && campo.validity.valid;
  campo.setAttribute("aria-invalid", !ok);
  document.getElementById(campo.getAttribute("aria-describedby")).innerHTML = ok ? "" : ICONE_ERRO + campo.dataset.erro;
  return ok;
}
function mascararTelefone(campo) {
  const n = campo.value.replace(/\D/g, "").slice(0, 11);
  const corte = n.length > 10 ? 7 : 6;
  campo.value = n.length < 3 ? n : `(${n.slice(0, 2)}) ${n.slice(2, corte)}${n.length > corte ? `-${n.slice(corte)}` : ""}`;
}
// as mesmas linhas formam a prévia na tela e a mensagem do WhatsApp
const SAUDACAO = "Olá, gostaria de uma cotação.";
function linhasDaCotacao(dados) {
  const respostas = Object.entries(dados).filter(([nome]) => nome.startsWith("resposta:")).map(([nome, valor]) => [nome.slice(9), valor]);
  return [["Nome", dados.nome], ["Telefone", dados.telefone], ["Cotação", dados.seguro], ...respostas, ["Mensagem", dados.mensagem]]
    .map(([rotulo, valor]) => [rotulo, valor?.trim()]).filter(([, valor]) => valor);
}
function mostrarPrevia(form) {
  const linhas = linhasDaCotacao(Object.fromEntries(new FormData(form))).flatMap(([rotulo, valor]) => {
    const nome = document.createElement("b");
    nome.textContent = `${rotulo}: `;
    return ["\n", nome, valor];
  });
  form.closest("section").querySelector("[data-previa]").replaceChildren(SAUDACAO, ...linhas);
}
function mostrarPerguntas(form) {
  form.querySelectorAll("[data-perguntas]").forEach((grupo) => {
    grupo.hidden = grupo.disabled = grupo.dataset.perguntas !== form.elements.seguro.value;
  });
}
document.querySelectorAll("[data-formulario]").forEach((form) => {
  const atualizar = () => { mostrarPerguntas(form); mostrarPrevia(form); };
  form.addEventListener("input", atualizar);
  form.addEventListener("change", atualizar);
  // ao voltar para a página o navegador devolve o que estava preenchido
  addEventListener("pageshow", atualizar);
  // lista do consórcio: o item escolhido já responde o que a pessoa quer comprar
  document.querySelectorAll("[data-objetivo]").forEach((link) => link.addEventListener("click", () => {
    const resposta = [...form.elements].find((c) => c.name === "resposta:Objetivo" && c.value === link.dataset.objetivo && !c.matches(":disabled"));
    if (resposta) { resposta.checked = true; atualizar(); }
  }));
  const campos = [...form.querySelectorAll("[required]")];
  form.elements.telefone.addEventListener("input", (e) => mascararTelefone(e.target));
  campos.forEach((c) => c.addEventListener(c.tagName === "SELECT" ? "change" : "input", () => c.getAttribute("aria-invalid") === "true" && validar(c)));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const errados = campos.filter((c) => !validar(c));
    errados.forEach((c) => {
      const caixa = c.closest(".campo");
      caixa.classList.remove("is-shaking");
      void caixa.offsetWidth;
      caixa.classList.add("is-shaking");
    });
    if (errados.length) return errados[0].focus();
    form.dispatchEvent(new CustomEvent("cotacao:pronta", { detail: Object.fromEntries(new FormData(form)) }));
  });
});

// ── Aviso de cookies ──
// O Trackik conta as visitas sem guardar nada; só depois do aceite ele grava um código anônimo no navegador
const avisoCookies = document.querySelector("[data-cookies]");
if (avisoCookies) {
  const CHAVE = "ms-cookies";
  const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
  const gravar = (valor) => { try { localStorage.setItem(CHAVE, valor); } catch { /* navegador sem armazenamento: pergunta de novo na próxima página */ } };
  // o script do Trackik chega depois deste
  const trackik = (acao) => {
    if (window.trackik) window.trackik[acao]();
    else addEventListener("load", () => window.trackik?.[acao](), { once: true });
  };
  let origem = null;

  avisoCookies.addEventListener("click", (e) => {
    const escolha = e.target.closest("[data-cookies-escolha]")?.dataset.cookiesEscolha;
    if (!escolha) return;
    gravar(escolha);
    trackik(escolha === "aceito" ? "consentir" : "revogar");
    avisoCookies.hidden = true;
    origem?.focus();
    origem = null;
  });
  document.querySelectorAll("[data-cookies-abrir]").forEach((b) => b.addEventListener("click", () => {
    origem = b;
    avisoCookies.hidden = false;
    avisoCookies.querySelector("button").focus();
  }));

  if (ler() === "aceito") trackik("consentir");
  else if (!ler()) avisoCookies.hidden = false;
}

// ── Cartão de atendimento ──
// Só aparece depois da escolha dos cookies, sai da frente do rodapé e, fechado, não volta na mesma visita
const atendimento = document.querySelector("[data-atendimento]");
if (atendimento) {
  const CHAVE = "ms-atendimento-fechado";
  const fechado = () => { try { return sessionStorage.getItem(CHAVE); } catch { return null; } };
  const cookies = document.querySelector("[data-cookies]");
  const rodape = document.querySelector(".rodape");
  let liberado = false;
  let rodapeVisivel = false;
  const atualizar = () => { atendimento.hidden = !liberado || !!fechado() || (cookies && !cookies.hidden) || rodapeVisivel; };
  const liberar = () => { if (!liberado) { liberado = true; atualizar(); } };

  setTimeout(liberar, 5000);
  addEventListener("scroll", () => { if (scrollY > innerHeight / 2) liberar(); }, { passive: true });
  if (cookies) new MutationObserver(atualizar).observe(cookies, { attributes: true, attributeFilter: ["hidden"] });
  if (rodape) new IntersectionObserver(([e]) => { rodapeVisivel = e.isIntersecting; atualizar(); }).observe(rodape);
  atendimento.querySelector("[data-atendimento-fechar]").addEventListener("click", () => {
    try { sessionStorage.setItem(CHAVE, "1"); } catch { /* sem armazenamento: fecha só nesta página */ }
    atendimento.hidden = true;
  });
}

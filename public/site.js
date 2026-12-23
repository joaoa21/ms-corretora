// Comportamentos das páginas: links internos, WhatsApp e cenas de rolagem.
// Sem GSAP, ou com menos movimento pedido no aparelho, tudo aparece parado e completo.
(() => {
  const html = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
  let lenis = null;

  /* ===== COTAÇÃO ===== */
  const form = $("[data-formulario]");
  function escolherSeguro(busca) {
    const seguro = new URLSearchParams(busca).get("seguro");
    if (form && [...form.elements.seguro.options].some((o) => o.value === seguro)) {
      form.elements.seguro.value = seguro;
      form.elements.seguro.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
  escolherSeguro(location.search);

  form?.addEventListener("cotacao:pronta", ({ detail }) => {
    const aviso = $(".mensagem--sucesso", form);
    const numero = document.body.dataset.whatsapp;
    if (!numero) {
      aviso.textContent = "O WhatsApp da MS ainda não foi ligado ao site. Nada foi enviado.";
      return;
    }
    const texto = `${SAUDACAO}\n\n${linhasDaCotacao(detail).map(([rotulo, valor]) => `*${rotulo}:* ${valor}`).join("\n")}`;
    const link = document.createElement("a");
    link.href = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
    link.target = "_blank";
    link.rel = "noopener";
    link.className = "link-texto";
    // o endereço leva nome e telefone: fora das estatísticas
    link.dataset.ahIgnore = "";
    link.textContent = "Abrir a conversa";
    const recado = document.createElement("span");
    recado.append("Mensagem pronta no WhatsApp, é só enviar. Não abriu? ", link);
    aviso.replaceChildren(recado);
    window.open(link.href, "_blank", "noopener");
    window.trackik?.evento("cotacao_whatsapp");
    const botao = $("[type=submit]", form);
    botao.disabled = true;
    setTimeout(() => { botao.disabled = false; }, 4000);
  });

  /* ===== LINKS PARA A PRÓPRIA PÁGINA ===== */
  // :target não muda com replaceState, por isso a marca é uma classe
  function marcarChegada() {
    $(".chegada")?.classList.remove("chegada");
    if (location.hash) document.getElementById(location.hash.slice(1))?.classList.add("chegada");
  }
  marcarChegada();
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link || link.target || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || link.matches(".pular-conteudo")) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    const alvo = url.hash ? document.getElementById(url.hash.slice(1)) : document.body;
    if (!alvo) return;
    e.preventDefault();
    escolherSeguro(url.search);
    if (lenis) lenis.scrollTo(url.hash ? alvo : 0, { force: true, offset: -parseFloat(getComputedStyle(alvo).scrollMarginTop) || 0 });
    else if (url.hash) alvo.scrollIntoView();
    else scrollTo(0, 0);
    if (url.hash) {
      alvo.tabIndex = -1;
      alvo.focus({ preventScroll: true });
    }
    history.replaceState(null, "", url.pathname + url.hash);
    marcarChegada();
  });

  /* ===== CABEÇALHO ===== */
  const cabecalho = $(".topo-site");
  let ultimo = scrollY;
  addEventListener("scroll", () => {
    if (Math.abs(scrollY - ultimo) < 6) return;
    cabecalho.classList.toggle("escondido", scrollY > ultimo && scrollY > innerHeight / 2);
    ultimo = scrollY;
  }, { passive: true });

  /* ===== MOVIMENTO ===== */
  if (!window.gsap || !window.ScrollTrigger || reduzido.matches) {
    html.classList.remove("movimento");
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: "power4.out", duration: 0.5 });

  if (window.Lenis) {
    // a lista do menu suspenso e o menu do celular rolam por conta própria
    lenis = new Lenis({ duration: 0.8, prevent: (el) => el.matches?.("select, dialog") });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const abaixoDaDobra = (el) => el.getBoundingClientRect().top > innerHeight;

  // Primeira tela: foto e folha se afastam ao sair
  function cenaPrimeiraTela() {
    const hero = $(".hero");
    if (!hero) return;
    const rolagem = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
    if ($(".fotos", hero)) {
      gsap.to($(".fotos", hero), { y: 56, ease: "none", scrollTrigger: rolagem });
      gsap.to($(".cena .folha", hero), { y: -48, ease: "none", scrollTrigger: rolagem });
    }
    gsap.to($(".hero-texto", hero), { y: 32, ease: "none", scrollTrigger: rolagem });
  }

  // Do pedido à apólice: toca uma vez ao aparecer, e cada etapa pode ser revista com um clique
  function cenaPassos() {
    const cena = $(".passos-cena");
    if (!cena) return;
    const SEGUNDOS = 2.6;
    const etapas = $$(".passos li", cena);
    const palco = $(".palco-folhas", cena);
    const pedido = $("[data-pedido]", cena);
    const propostas = $$("[data-proposta]", cena);
    const [esquerda, centro, direita] = propostas;
    const marcas = (el) => $$(".marca", el);
    const estreito = () => palco.offsetWidth < centro.offsetWidth * 3;
    const abrir = (lado) => () => lado * (estreito() ? (palco.offsetWidth - centro.offsetWidth) / 2 - 12 : centro.offsetWidth + 16);
    const recuar = (lado) => () => lado * centro.offsetWidth * (estreito() ? 0.3 : 0.62);
    const destaque = () => (estreito() ? 1.06 : 1.18);

    // cada etapa ocupa uma unidade da linha do tempo
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" } });
    tl.eventCallback("onUpdate", () => {
      const atual = Math.max(0, Math.ceil(tl.time()) - 1);
      etapas.forEach((li, i) => li.classList.toggle("ativo", i === atual));
    });
    etapas.forEach((li, i) => tl.fromTo(li, { "--p": 0 }, { "--p": 1, duration: 1, ease: "none" }, i));
    gsap.set(centro, { zIndex: 1 });
    gsap.set(pedido, { scale: destaque });
    tl.fromTo(marcas(pedido), { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.2, stagger: 0.18 }, 0.15)
      .to(pedido, { y: -72, autoAlpha: 0, duration: 0.2 }, 1)
      .fromTo(propostas, { autoAlpha: 0, y: 96 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 1.05)
      .to(esquerda, { x: abrir(-1), rotation: () => (estreito() ? -5 : 0), duration: 0.3 }, 1.2)
      .to(direita, { x: abrir(1), rotation: () => (estreito() ? 5 : 0), duration: 0.3 }, 1.2)
      .fromTo(marcas(centro), { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.14, stagger: 0.1 }, 1.52)
      .to(esquerda, { x: recuar(-1), rotation: -6, scale: 0.94, opacity: 0.5, duration: 0.28 }, 2)
      .to(direita, { x: recuar(1), rotation: 6, scale: 0.94, opacity: 0.5, duration: 0.28 }, 2)
      .to(centro, { scale: destaque, duration: 0.28 }, 2.02)
      .to($(".folha-nome span:first-child", centro), { opacity: 0, duration: 0.08 }, 2.15)
      .to($("[data-apolice]", centro), { opacity: 1, duration: 0.1 }, 2.22)
      .to($(".assinatura svg", centro), { strokeDashoffset: 0, duration: 0.35, ease: "power1.inOut" }, 2.4);

    let tocando = null;
    const tocar = (de, ate) => {
      tocando?.kill();
      tocando = tl.tweenFromTo(de, ate, { duration: (ate - de) * SEGUNDOS, ease: "none" });
    };
    const inicio = ScrollTrigger.create({ trigger: palco, start: "top 65%", once: true, onEnter: () => tocar(0, 3) });
    etapas.forEach((li, i) => {
      const titulo = $("h3", li);
      if ($("button", titulo)) return;
      const botao = document.createElement("button");
      botao.type = "button";
      botao.append(...titulo.childNodes);
      botao.addEventListener("click", () => { inicio.kill(); tocar(i, i + 1); });
      titulo.append(botao);
    });

    // as distâncias dependem da largura do palco
    let largura = innerWidth;
    addEventListener("resize", () => {
      if (innerWidth === largura) return;
      largura = innerWidth;
      const t = tl.time();
      gsap.set(pedido, { scale: destaque });
      tl.invalidate().time(0).time(t);
    });
  }

  // Cotação: chega como folha com margens e abre até as bordas, com o conteúdo junto da borda
  function cenaCotacao() {
    const secao = $("#cotacao");
    if (!secao) return;
    const [titulo, formulario, previa] = $(".grade", secao).children;
    const colunas = innerWidth >= 1280;
    const margem = () => Math.round(Math.min(innerWidth * 0.04, 56));
    const canto = colunas ? 176 : 96;
    const tl = gsap.timeline({
      defaults: { duration: 0.7, ease: "power2.inOut" },
      scrollTrigger: { trigger: secao, start: "top 65%", toggleActions: "play none none reverse", invalidateOnRefresh: true }
    });
    tl.fromTo(secao, { clipPath: () => `inset(0px ${margem()}px 0px ${margem()}px round 6px ${canto}px 6px 6px)` }, { clipPath: "inset(0px 0px 0px 0px round 0px 0px 0px 0px)" }, 0);
    if (colunas) {
      // a prévia não se desloca: encostaria no formulário
      tl.fromTo(titulo, { x: margem }, { x: 0 }, 0).fromTo(formulario, { x: () => -margem(), scale: 0.94, transformOrigin: "100% 0%" }, { x: 0, scale: 1 }, 0);
    } else {
      tl.fromTo([titulo, previa, formulario], { scale: () => 1 - (2 * margem()) / innerWidth }, { scale: 1 }, 0);
    }
  }

  // Vitrine: a foto do próximo grupo sobe por cima da anterior
  function cenaVitrine() {
    const fotos = $$(".vitrine img");
    if (!fotos.length) return;
    const grupos = $$(".vitrine-grupo");
    fotos.slice(1).forEach((foto, i) => {
      const rolagem = { trigger: grupos[i + 1], start: "top 80%", end: "top 20%", scrub: 0.4 };
      gsap.fromTo(foto, { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)", scale: 1.12 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, ease: "none", scrollTrigger: rolagem });
      gsap.fromTo(fotos[i], { yPercent: 0 }, { yPercent: -8, ease: "none", scrollTrigger: { ...rolagem } });
    });
  }

  // Títulos: as linhas sobem de trás de uma máscara
  function titulos() {
    if (!window.SplitText) return;
    gsap.registerPlugin(SplitText);
    $$("main h2").filter((el) => abaixoDaDobra(el) && !$(".marca-rolagem", el)).forEach((el) => {
      SplitText.create(el, {
        type: "lines", mask: "lines", linesClass: "linha-titulo", autoSplit: true,
        onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 0.8, stagger: 0.08, scrollTrigger: { trigger: el, start: "top 88%", once: true }, onComplete: () => s.revert() })
      });
    });
  }

  // Listas e blocos sobem em sequência ao entrar na tela
  function entradas(distancia) {
    const blocos = $$(".seguradoras li, .grupo li, .grupo > h3, .cabecalho > :not(h2), .definicoes > div, .avisos li, .ficha, .comparacao tr, .formulario, .acordeao--perguntas .acordeao-item, section .linha, .topo-texto > .lead, .telefones > li, .atalhos li, .fora")
      .filter((el) => abaixoDaDobra(el) && !el.matches(".passos-cena *, #cotacao *, .grupo li .linha"));
    if (!blocos.length) return;
    // só opacidade: com visibility o teclado pularia os campos e links
    gsap.set(blocos, { opacity: 0, y: distancia });
    ScrollTrigger.batch(blocos, {
      start: "top 90%", once: true,
      onEnter: (lote) => gsap.to(lote, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, clearProps: "transform,opacity" })
    });
  }

  // Marca-texto passa no termo quando a leitura chega nele
  function marcaTexto() {
    $$(".marca-rolagem").forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 65%", toggleClass: { targets: el, className: "lida" }, end: "max" }));
  }

  // Contador de tambor, adaptado do "spinning counter" do transitions.dev. Medidas em em, tempos em ms
  const ANGULO = (50 * Math.PI) / 180;
  const TAMBOR = { passo: 90, atraso: 90, raio: 0.52 / Math.sin(ANGULO), some: 1.8, pouso: 740 };
  const limitar = gsap.utils.clamp(0, 1);
  const suave = gsap.parseEase("power1.inOut");
  const mola = (t) => (t >= 1 ? 0 : Math.exp(-3 * t) * Math.sin(3 * Math.PI * t) * (1 - t));

  function montarTambor(el) {
    const texto = el.textContent;
    const numero = texto.match(/\d+/)[0];
    const tambor = document.createElement("span");
    tambor.className = "tambor";
    tambor.setAttribute("role", "img");
    tambor.setAttribute("aria-label", numero);
    const colunas = [...numero].map((alvo) => {
      const coluna = document.createElement("span");
      const digitos = Array.from({ length: 10 }, (_, d) => Object.assign(document.createElement("span"), { textContent: d }));
      coluna.append(...digitos);
      tambor.append(coluna);
      return { digitos, passos: 10 + Number(alvo) };
    });
    const [antes, depois] = texto.split(numero);
    el.replaceChildren(antes, tambor, depois);
    return { colunas, desfazer: () => { el.textContent = texto; } };
  }

  function girar({ digitos, passos }, ms) {
    const giro = passos * TAMBOR.passo;
    const pos = passos * suave(limitar(ms / giro));
    const nitido = limitar((ms - giro) / 200);
    const salto = ms > giro ? mola((ms - giro) / TAMBOR.pouso) : 0;
    digitos.forEach((el, d) => {
      let p = (((d - pos) % 10) + 10) % 10;
      if (p > 5) p -= 10;
      const longe = Math.abs(p);
      if (longe >= TAMBOR.some) {
        el.style.opacity = 0;
        return;
      }
      const angulo = Math.min(longe * ANGULO, Math.PI / 2);
      const frente = (Math.cos(angulo) - Math.cos(ANGULO)) / (1 - Math.cos(ANGULO));
      const meio = longe < 0.5;
      const opacidade = longe <= 1 ? 1 - 0.83 * longe : 0.17 * (1 - (longe - 1) / (TAMBOR.some - 1));
      const escala = 0.7 + (0.2 + 0.1 * nitido) * frente + (meio ? 0.06 * salto : 0);
      const y = -Math.sign(p) * TAMBOR.raio * Math.sin(angulo) + (meio ? 0.1 * salto : 0);
      el.style.opacity = meio ? opacidade : opacidade * (1 - nitido);
      el.style.transform = `translateY(${y.toFixed(3)}em) scale(${escala.toFixed(3)})`;
      el.style.filter = nitido < 1 ? `blur(${((0.02 + 0.05 * Math.min(longe, 1)) * (1 - nitido)).toFixed(3)}em)` : "none";
    });
  }

  // Cada linha de número aparece junto com o giro do próprio contador
  function contagem(distancia) {
    const desfazer = $$(".numeros dd").filter(abaixoDaDobra).map((el) => {
      const tambor = montarTambor(el);
      const desenhar = (ms) => tambor.colunas.forEach((c, i) => girar(c, Math.max(0, ms - i * TAMBOR.atraso)));
      const total = Math.max(...tambor.colunas.map((c, i) => c.passos * TAMBOR.passo + i * TAMBOR.atraso)) + TAMBOR.pouso;
      const tempo = { ms: 0 };
      desenhar(0);
      gsap.timeline({ scrollTrigger: { trigger: el.parentElement, start: "top 82%", once: true } })
        .from(el.parentElement, { opacity: 0, y: distancia, clearProps: "transform,opacity" })
        .to(tempo, { ms: total, duration: total / 1000, ease: "none", onUpdate: () => desenhar(tempo.ms), onComplete: tambor.desfazer }, 0.15);
      return tambor.desfazer;
    });
    return () => desfazer.forEach((f) => f());
  }

  const telas = gsap.matchMedia();
  const livre = "(prefers-reduced-motion: no-preference)";
  telas.add(`${livre} and (min-width: 1024px)`, () => { cenaPrimeiraTela(); cenaVitrine(); });
  telas.add(livre, () => {
    cenaPassos();
    marcaTexto();
    const distancia = innerWidth < 768 ? 16 : 32;
    entradas(distancia);
    return contagem(distancia);
  });
  telas.add(`${livre} and (min-width: 768px)`, titulos);
  telas.add(`${livre} and (min-width: 1280px)`, cenaCotacao);
  telas.add(`${livre} and (max-width: 1279px)`, cenaCotacao);

  // acordeão, perguntas da cotação e escolha do sinistro mudam a altura da página
  form?.addEventListener("change", (e) => { if (e.target.name === "seguro") ScrollTrigger.refresh(); });
  document.addEventListener("altura", () => ScrollTrigger.refresh());
  document.addEventListener("transitionend", (e) => { if (e.target.matches(".acordeao--perguntas .painel")) ScrollTrigger.refresh(); });
  addEventListener("load", () => ScrollTrigger.refresh());
})();

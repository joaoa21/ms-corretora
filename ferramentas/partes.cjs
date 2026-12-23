// Peças do site em HTML. O style guide e as páginas usam estas mesmas funções.
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const empresa = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/empresa.json'), 'utf8'));
const seguros = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/seguros.json'), 'utf8'));
const { lista: SEGURADORAS, saude: OPERADORAS_SAUDE, conferido: TELEFONES_EM } = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/seguradoras.json'), 'utf8'));
const sinistro = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados/sinistro.json'), 'utf8'));
const doSeguro = (slug) => seguros.find((s) => s.slug === slug);
// consórcio e plano de saúde têm endereço próprio
const enderecoDe = (slug) => doSeguro(slug).endereco || `seguros/${slug}/`;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ── Ícones: Lucide (lucide.dev), licença ISC ──
const ICONES = {
  carro: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  familia: '<path d="M18 21a8 8 0 0 0-16 0"/><circle cx="10" cy="8" r="5"/><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"/>',
  casa: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  empresa: '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>',
  consultorio: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
  profissao: '<path d="M12 12h.01"/><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M22 13a18.15 18.15 0 0 1-20 0"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  chave: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
  aviao: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2"/>',
  carga: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  celular: '<rect x="6" y="2" width="12" height="20" rx="2" ry="2"/><path d="M12 18h.01"/>',
  menu: '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  fechar: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  abrir: '<path d="m6 9 6 6 6-6"/>',
  pausar: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
  passar: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
  certo: '<path d="M20 6 9 17l-5-5"/>',
  erro: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  whatsapp: '<path d="m3 21 1.65-3.8a9 9 0 1 1 3.4 2.9z"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  relogio: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'
};
const icone = (n, classe = '') => `<svg class="icone${classe && ' ' + classe}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`;
const iconeP = (n, classe = '') => icone(n, `icone--p${classe && ' ' + classe}`);
// seta da Lucide em dois braços, para abrir no hover
const SETA = '<span class="seta" aria-hidden="true"><svg class="icone icone--p" viewBox="0 0 24 24"><path d="m9 6 6 6"/><path d="m15 12-6 6"/></svg></span>';
const LOGO = `<svg viewBox="0 0 387.47 119.15" role="img" aria-label="MS Corretora de Seguros" fill="currentColor">${
  fs.readFileSync(path.join(RAIZ, 'assets/logo-1.svg'), 'utf8').match(/<(rect|path)[^>]*\/>/g).join('').replace(/ class="cls-1"/g, '')}</svg>`;

// ── Seguros ──
const FOTOS = { carro: 934, chaves: 934, familia: 1400, casa: 1400, empresa: 933, consultorio: 933, profissao: 962, condominio: 933, fianca: 1400, frota: 1117, garantia: 1400, moto: 933, aparelhos: 1400, viagem: 933, cargas: 1400, diretores: 1400, saude2: 1400, responsabilidade: 1400 };
// a foto quadrada é cortada dos lados, por isso precisa de um arquivo mais largo que a caixa
const foto = (raiz, nome, { adiada, principal, classe = '', attrs = '' } = {}) => {
  const w = FOTOS[nome];
  const caminho = `${raiz}img/fotos/${nome}`;
  const conjunto = `${caminho}-480.webp 480w, ${caminho}-800.webp 800w, ${caminho}.webp ${w}w`;
  const d = adiada ? 'data-' : '';
  // na primeira tela do celular a caixa é quase quadrada: o recorte evita baixar a foto em pé inteira
  const recorte = principal && fs.existsSync(path.join(RAIZ, `img/fotos/${nome}-celular.webp`));
  const imagem = `<img${classe && ` class="${classe}"`} ${d}srcset="${conjunto}" ${d}src="${caminho}-800.webp" sizes="(min-width: 768px) ${w === 1400 ? 640 : 480}px, 100vw" width="${w}" height="1400" alt=""${principal ? ' fetchpriority="high"' : ''}${attrs && ' ' + attrs}>`;
  return recorte ? `<picture><source media="(max-width: 767px)" srcset="${caminho}-celular.webp" width="800" height="768">${imagem}</picture>` : imagem;
};
const linkWhatsApp = (texto) => `https://wa.me/${empresa.whatsapp}?text=${encodeURIComponent(texto)}`;
// slug: [nome no índice, resumo]
const INDICE = [
  ['Para você e sua família', {
    'seguro-auto': ['Seguro Auto', 'Roubo, colisão, danos a terceiros e assistência 24 horas'],
    'seguro-de-vida': ['Seguro de Vida', 'Proteção financeira para a família em caso de imprevisto'],
    'seguro-residencial': ['Residencial', 'Incêndio, roubo, danos elétricos e assistência para a casa'],
    'seguro-moto': ['Seguro Moto', 'Roubo, colisão e acidentes pessoais do condutor'],
    'seguro-viagem': ['Seguro Viagem', 'Despesas médicas, bagagem e cancelamento'],
    'seguro-eletronicos': ['Eletrônicos', 'Quebra, roubo e danos por líquido em celular e notebook'],
    'seguro-fianca-locaticia': ['Fiança Locatícia', 'Garante o aluguel ao proprietário, no lugar do fiador'],
    'consorcio': ['Consórcio Porto', 'Imóvel, carro, moto e veículos pesados, por sorteio ou lance']
  }],
  ['Para a sua empresa', {
    'seguro-empresarial': ['Empresarial', 'Imóvel, estoque, equipamentos e lucros cessantes'],
    'seguro-condominio': ['Condomínio', 'O seguro obrigatório do prédio e a proteção do síndico'],
    'seguro-frota': ['Frota', 'Carros, motos e caminhões da empresa em um só contrato'],
    'seguro-transporte-cargas': ['Transporte de Cargas', 'RCTR-C, RC-DC, RC-V e seguro do embarcador'],
    'seguro-responsabilidade-civil-geral': ['Responsabilidade Civil', 'Danos a clientes e terceiros nas operações da empresa'],
    'seguro-d-o': ['D&O', 'Patrimônio pessoal de diretores e sócios-administradores'],
    'seguro-garantia': ['Seguro Garantia', 'Licitações, contratos e processos judiciais'],
    'plano-de-saude-empresarial': ['Plano de Saúde Empresarial', 'Para sócios, funcionários e dependentes, pelo CNPJ']
  }],
  ['Para a sua profissão', {
    'seguro-responsabilidade-civil-medicos-dentistas': ['RC para Médicos e Dentistas', 'Defesa e indenizações em processos de pacientes'],
    'seguro-e-o': ['RC Profissional (E&O)', 'Reclamações de clientes por erro na prestação de serviços']
  }]
];
const GRUPOS_FOTO = [['familia', '50% 30%'], ['empresa', '50% 30%'], ['consultorio', '30% 40%']];
// cartões da primeira tela: foco = enquadramento da foto no celular e ao lado da folha
const ESCOLHAS = [
  { slug: 'seguro-auto', rotulo: 'Meu carro', nome: 'Seguro Auto', icone: 'carro', foto: 'carro', foco: ['50% 42%', '45% 45%'] },
  { slug: 'seguro-de-vida', rotulo: 'Minha família', nome: 'Seguro de Vida', icone: 'familia', foto: 'familia', foco: ['50% 30%', '4% 30%'] },
  { slug: 'seguro-residencial', rotulo: 'Minha casa', nome: 'Seguro Residencial', icone: 'casa', foto: 'casa', foco: ['50% 30%', '45% 30%'] },
  { slug: 'seguro-empresarial', rotulo: 'Minha empresa', nome: 'Seguro Empresarial', icone: 'empresa', foto: 'empresa', foco: ['50% 14%', '50% 30%'] },
  { slug: 'seguro-responsabilidade-civil-medicos-dentistas', rotulo: 'Meu consultório', nome: 'RC para Médicos', icone: 'consultorio', foto: 'consultorio', foco: ['38% 40%', '12% 40%'], espelhar: true },
  { slug: 'seguro-e-o', rotulo: 'Minha profissão', nome: 'RC Profissional', icone: 'profissao', foto: 'profissao', foco: ['50% 22%', '50% 30%'] }
];

// ── Componentes ──
const acordeao = (itens, { classe, aberto = 0, nivel, marca }) => `<div class="acordeao ${classe}">${itens.map(([titulo, texto], i) => {
  const botao = `<button type="button" aria-expanded="${i === aberto}"><span>${marca ? `<span class="marca">${esc(titulo)}</span>` : esc(titulo)}</span>${iconeP('abrir')}</button>`;
  return `
  <div class="acordeao-item">${nivel ? `<${nivel} class="acordeao-titulo">${botao}</${nivel}>` : botao}<div class="painel"><div><p>${esc(texto)}</p></div></div></div>`;
}).join('')}
</div>`;

const coberturas = (slug) => acordeao(doSeguro(slug).coberturas.slice(0, 4).map((c) => [c.titulo, c.texto]), { classe: 'acordeao--compacto', marca: true });

const opcao = (o, marcado, grupo = 'proteger') => `<label class="opcao"><input type="radio" name="${grupo}" value="${o.slug}" data-nome="${o.nome}" data-opcao="${esc(doSeguro(o.slug).opcaoFormulario)}"${marcado ? ' checked' : ''}>${icone(o.icone)}${o.rotulo}</label>`;

const campo = ({ id, rotulo, opcional, controle, erro = '', ajuda }) => `<div class="campo">
  <label for="${id}">${rotulo}${opcional ? ' <span>(opcional)</span>' : ''}</label>
  ${controle}
  ${ajuda ? `<p class="small">${ajuda}</p>` : ''}<p class="mensagem" id="${id}-msg" aria-live="polite">${erro ? iconeP('erro') + erro : ''}</p>
</div>`;

const entrada = (id, attrs = '', tag = 'input') => `<${tag} class="entrada" id="${id}" aria-describedby="${id}-msg" ${attrs}>${tag === 'textarea' ? '</textarea>' : ''}`;

const selectSeguro = (id, attrs = '', escolhido = '') => `<select class="entrada" id="${id}" name="seguro" aria-describedby="${id}-msg" ${attrs}><option value="" disabled${escolhido ? '' : ' selected'}>Selecione</option>${
  INDICE.flatMap(([, itens]) => Object.keys(itens)).map((s) => `<option${s === escolhido ? ' selected' : ''}>${esc(doSeguro(s).opcaoFormulario)}</option>`).join('')}<option>Outro</option></select>`;

const LINKS = [['Plano de Saúde', 'plano-de-saude-empresarial/'], ['Sinistro', 'sinistro/'], ['Sobre', '#sobre'], ['Dúvidas', '#duvidas']];
// quem tem item próprio no menu não se repete no painel
const gruposMenu = (raiz) => `${INDICE.map(([grupo, itens]) => `<div class="mega-grupo"><p class="h4">${grupo}</p><ul>${Object.entries(itens).filter(([s]) => !doSeguro(s).menu).map(([s, [nome]]) => `<li><a class="mega-item" href="${raiz}${enderecoDe(s)}">${esc(nome)}${SETA}</a></li>`).join('')}</ul></div>`).join('')}`;
const todosSeguros = (raiz) => `<a class="link" href="${raiz}produtos.html">Ver todos os seguros${SETA}</a><a class="link" href="${raiz}outros-seguros/">Outros seguros${SETA}</a>`;
const CONSORCIO = doSeguro('consorcio');
const gruposConsorcio = (raiz) => `${CONSORCIO.usos.map(({ grupo, itens }) => `<div class="mega-grupo"><p class="h4">${grupo}</p><ul>${itens.map((i) => `<li><a class="mega-item" href="${raiz}consorcio/#${i.id}">${esc(i.nome)}${SETA}</a></li>`).join('')}</ul></div>`).join('')}<a class="link" href="${raiz}consorcio/">Como funciona o consórcio${SETA}</a>`;
// painéis do menu: a foto acompanha o grupo que está sob o mouse
const mega = (raiz, { id, tipo, rotulo, fotos, legenda, listas }) => `<div class="mega mega--${tipo}" id="${id}" popover aria-label="${rotulo}"><div class="container grade">
  <div class="mega-quadro col-4"><div class="mega-fotos">${fotos.map(([f, foco]) => foto(raiz, f, { attrs: `loading="lazy" style="--foco:${foco}"` })).join('')}</div><p class="small">${legenda}</p></div>
  <div class="mega-listas col-8">${listas}</div>
</div></div>`;
const PAINEIS = [
  { tipo: 'seguros', rotulo: 'Seguros', fotos: GRUPOS_FOTO, legenda: 'A MS compara as propostas das seguradoras e mostra o que cada uma cobre', listas: (raiz) => gruposMenu(raiz) + todosSeguros(raiz) },
  { tipo: 'consorcio', rotulo: 'Consórcio', fotos: CONSORCIO.usos.map((u) => u.foto), legenda: 'A MS simula o consórcio da Porto e explica as regras antes de você assinar', listas: gruposConsorcio }
];
const menu = (raiz, cotar = `${raiz}#cotacao`) => `<dialog class="menu" aria-label="Menu">
  <div class="menu-topo"><a class="logo" href="${raiz}">${LOGO}</a><button class="btn-icone" type="button" data-menu-fechar autofocus aria-label="Fechar menu">${icone('fechar')}</button></div>
  <ul class="menu-lista">${PAINEIS.map((m) => `<li><details><summary class="h3">${m.rotulo}${iconeP('abrir')}</summary><div>${m.listas(raiz)}</div></details></li>`).join('')}${LINKS.map(([t, h]) => `<li><a class="h3" href="${raiz}${h}">${t}</a></li>`).join('')}</ul>
  <a class="btn" href="${cotar}">Pedir cotação</a>
</dialog>`;
const navegacao = (raiz, atual, cotar = `${raiz}#cotacao`, prefixo = 'mega') => `<nav class="nav" aria-label="Principal">
  <a class="logo" href="${raiz}">${LOGO}</a>
  <div class="nav-links">${PAINEIS.map((m) => `<button type="button" popovertarget="${prefixo}-${m.tipo}" data-mega="${m.tipo}"${atual === m.rotulo ? ' aria-current="true"' : ''}>${m.rotulo}${iconeP('abrir')}</button>`).join('')}${LINKS.map(([t, h]) => `<a href="${raiz}${h}"${t === atual ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</div>
  <a class="btn btn--p" href="${cotar}">Pedir cotação</a>
  <button class="btn-icone nav-abrir" type="button" data-menu-abrir aria-label="Abrir menu" aria-haspopup="dialog">${icone('menu')}</button>
</nav>
${PAINEIS.map((m) => mega(raiz, { ...m, id: `${prefixo}-${m.tipo}`, listas: m.listas(raiz) })).join('\n')}`;

const caminho = (itens) => `<nav class="caminho" aria-label="Caminho"><ol>${itens.map(([t, h], i) =>
  `<li>${h ? `<a class="link-texto" href="${h}">${t}</a>` : `<span aria-current="page">${t}</span>`}${i < itens.length - 1 ? '<span aria-hidden="true">/</span>' : ''}</li>`).join('')}</ol></nav>`;

const linha = (raiz, slug, [nome, resumo]) => `<li><a class="linha" href="${raiz}${enderecoDe(slug)}"><strong>${esc(nome)}</strong><span class="small">${esc(resumo)}</span>${SETA}</a></li>`;

const grupoDeLinhas = (grupo, itens, destino, nivel = 'h3') => `<div class="grupo grade"><${nivel} class="h4 col-4">${grupo}</${nivel}><ul class="col-8">${itens.map((i) => `<li id="${i.id}"><a class="linha" ${destino(i)}><strong>${esc(i.nome)}</strong><span class="small">${esc(i.texto)}</span>${SETA}</a></li>`).join('')}</ul></div>`;

// ── Seções ──
const hero = (raiz, nivel = 'h1') => `<div class="fundo-papel" data-escolha="${raiz}">
<div class="hero container grade">
  <div class="hero-texto col-6">
    <${nivel} class="h1">Saiba o que o seguro cobre antes de assinar</${nivel}>
    <fieldset class="escolha">
      <legend><span class="pergunta">O que você quer proteger?<button class="pausa btn-icone" type="button" aria-label="Passar os seguros automaticamente">${iconeP('pausar', 'i-pausa')}${iconeP('passar', 'i-play')}</button></span></legend>
      ${ESCOLHAS.map((o, i) => opcao(o, !i)).join('\n      ')}
    </fieldset>
    <div class="acoes">
      <a class="btn" data-cotar href="${raiz}#cotacao"><span>Cotar <span class="t-text-swap" data-nome>Seguro Auto</span></span></a>
      <a class="link" href="#seguros">Ver todos os seguros${SETA}</a>
    </div>
  </div>
  <div class="cena col-6">
    <div class="fotos">${ESCOLHAS.map((o, i) => foto(raiz, o.foto, { adiada: i > 0, principal: !i, classe: [!i && 'ativa', o.espelhar && 'espelhar'].filter(Boolean).join(' '), attrs: `data-slug="${o.slug}" style="--foco:${o.foco[0]};--foco-largo:${o.foco[1]}"` })).join('')}</div>
    <section class="folha" aria-label="Coberturas do seguro escolhido">
      <p class="small">O que a apólice pode cobrir</p>
      <p class="folha-titulo h3" aria-live="polite"><span class="t-text-swap" data-nome>Seguro Auto</span></p>
      <div class="coberturas">${ESCOLHAS.map((o, i) => `<div data-slug="${o.slug}"${i ? '' : ' class="ativa"'}>${coberturas(o.slug)}</div>`).join('')}</div>
      <p class="small">Vale o que estiver na apólice contratada</p>
    </section>
  </div>
</div>
</div>`;

const marcaSeguradora = (raiz, { nome, logo: [arquivo, w, h] }) => `<img src="${raiz}img/${arquivo}" alt="${nome}" width="${w}" height="${h}" loading="lazy">`;
const seguradoras = (raiz) => `<section class="seguradoras" aria-label="Seguradoras parceiras"><div class="container grade">
  <p class="small col-2">Seguradoras parceiras</p>
  <ul class="col-10">${SEGURADORAS.map((s) => `<li>${marcaSeguradora(raiz, s)}</li>`).join('')}</ul>
</div></section>`;

const indice = (raiz) => `<section class="secao" id="seguros"><div class="container grade">
  <div class="cabecalho col-8">
    <h2>Corretora de seguros em Recife, para todo o Brasil</h2>
    <p class="fatos small"><span class="nb"><b>+15 anos</b> de mercado</span><span class="nb"><b>+2 mil</b> clientes</span><span class="nb">SUSEP <b>202093510</b></span></p>
  </div>
  <div>${INDICE.map(([grupo, itens]) => `<div class="grupo grade"><h3 class="h4 col-4">${grupo}</h3><ul class="col-8">${Object.entries(itens).map(([s, d]) => linha(raiz, s, d)).join('')}</ul></div>`).join('')}</div>
</div></section>`;

const sobre = () => `<section class="secao fundo-papel" id="sobre"><div class="container grade">
  <div class="col-5 cabecalho cabecalho--longo">
    <h2>A corretora <span class="marca-rolagem">trabalha para você</span>, não para a seguradora</h2>
    <p class="lead">A MS compara propostas de várias seguradoras, explica o que cada uma cobre e acompanha você quando o seguro precisa ser acionado.</p>
  </div>
  <dl class="col-7 numeros">
    <div><dt>de mercado, com sede em Recife</dt><dd class="h1">+15 anos</dd></div>
    <div><dt>atendidos em todo o Brasil</dt><dd class="h2">+2 mil clientes</dd></div>
  </dl>
</div></section>`;

const PASSOS = [
  ['Conte o que precisa', 'Preencha o formulário ou chame no WhatsApp. Não há compromisso.'],
  ['Compare as propostas', 'Um consultor mostra lado a lado as coberturas e os preços das seguradoras.'],
  ['Assine e receba a apólice', 'A assinatura é digital. Depois, a MS cuida da renovação e ajuda no sinistro.']
];
// Exemplo da cena: o pedido vira três propostas e a escolhida vira a apólice
const PEDIDO = [['Seguro', 'Seguro Auto'], ['Uso', 'Particular'], ['Garagem', 'Em casa']];
const PROPOSTAS = [
  ['Proposta A', [['Terceiros', 'R$ 50 mil'], ['Carro reserva', '7 dias'], ['Vidros', 'Não incluso']]],
  ['Proposta B', [['Terceiros', 'R$ 100 mil'], ['Carro reserva', '15 dias'], ['Vidros', 'Incluso']]],
  ['Proposta C', [['Terceiros', 'R$ 100 mil'], ['Carro reserva', '7 dias'], ['Vidros', 'Incluso']]]
];
const itensFolha = (itens) => `<dl>${itens.map(([t, v]) => `<div><dt>${t}</dt><dd><span class="marca">${v}</span></dd></div>`).join('')}</dl>`;
const ASSINATURA = '<svg viewBox="0 0 160 40"><path pathLength="1" d="M6 28c8-18 16-22 18-16s-10 18-6 19 12-17 17-17-3 14 2 14 8-11 12-11 0 10 5 10 9-16 14-16-4 16 1 16 10-9 16-9 8 7 16 5 20-8 34-10"/></svg>';
const palcoFolhas = () => `<div class="palco-folhas" aria-hidden="true">
      <div class="folha folha--cena" data-pedido><p class="h4">Seu pedido</p>${itensFolha(PEDIDO)}</div>
      ${PROPOSTAS.map(([titulo, itens], i) => `<div class="folha folha--cena" data-proposta="${i}"><p class="h4 folha-nome"><span>${titulo}</span>${i === 1 ? '<span data-apolice>Apólice</span>' : ''}</p>${itensFolha(itens)}<div class="assinatura">${i === 1 ? ASSINATURA : ''}<span class="caption">Assinatura</span></div></div>`).join('\n      ')}
      <p class="caption palco-nota">Exemplo ilustrativo</p>
    </div>`;
const comoFunciona = () => `<section class="secao passos-cena" id="como-funciona"><div class="container grade">
  <div class="cabecalho col-8"><h2>Do pedido à apólice em três etapas</h2></div>
  ${palcoFolhas()}
  <ol class="passos">${PASSOS.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol>
</div></section>`;

const resposta = (grupo, texto, marcada) => `<label class="resposta"><input type="radio" name="${esc(grupo)}" value="${esc(texto)}"${marcada ? ' checked' : ''}>${esc(texto)}</label>`;
// só as perguntas do seguro escolhido ficam ligadas, e nenhuma é obrigatória
const perguntasDoSeguro = (s, escolhido) => `<fieldset class="perguntas largo" data-perguntas="${esc(s.opcaoFormulario)}"${s.slug === escolhido ? '' : ' hidden disabled'}>
    <legend class="small">Responda o que souber, ajuda a acertar a cotação</legend>
    ${s.perguntasCotacao.map((q) => `<fieldset class="campo"><legend>${esc(q.pergunta)}</legend><div class="respostas">${q.opcoes.map((o) => resposta(`resposta:${q.rotulo}`, o)).join('')}</div></fieldset>`).join('')}
    <p class="small">Se tiver em mãos, separe ${esc(s.tenhaEmMaos)}. O consultor pede na conversa.</p>
  </fieldset>`;
const previa = (conteudo = 'Olá, gostaria de uma cotação.') => `<div class="previa col-5" data-ah-ignore><p class="small">Sua mensagem até aqui</p><p class="previa-texto" data-previa>${conteudo}</p></div>`;
const formulario = (raiz, p, attrs = '', escolhido) => `<form class="folha formulario" novalidate data-formulario ${attrs}>
  ${campo({ id: `${p}-nome`, rotulo: 'Nome', controle: entrada(`${p}-nome`, 'name="nome" autocomplete="name" required data-erro="Informe seu nome"') })}
  ${campo({ id: `${p}-tel`, rotulo: 'WhatsApp com DDD', controle: entrada(`${p}-tel`, 'type="tel" name="telefone" autocomplete="tel" inputmode="numeric" minlength="14" maxlength="15" required data-erro="Informe o número com DDD"') })}
  <div class="largo">${campo({ id: `${p}-seguro`, rotulo: 'O que você quer cotar?', controle: selectSeguro(`${p}-seguro`, 'required data-erro="Escolha uma opção"', escolhido) })}</div>
  ${seguros.map((s) => perguntasDoSeguro(s, escolhido)).join('\n  ')}
  <div class="largo">${campo({ id: `${p}-msg`, rotulo: 'Mensagem', opcional: true, controle: entrada(`${p}-msg`, 'name="mensagem" rows="3"', 'textarea') })}</div>
  <button class="btn" type="submit">Enviar pelo WhatsApp</button>
  <p class="largo mensagem mensagem--sucesso" role="status"></p>
  <p class="largo small">Seus dados são usados só para preparar a cotação. Veja a <a class="link-texto" href="${raiz}privacidade.html">política de privacidade</a>.</p>
</form>`;
const cotacao = (raiz, p = 'f', attrs, escolhido) => `<section class="secao fundo-marinho" id="cotacao"><div class="container grade cotacao">
  <div class="col-5 cabecalho">
    <h2>Peça sua cotação pelo WhatsApp</h2>
    <p class="lead">Preencha os campos e a conversa abre com a mensagem pronta, é só enviar.</p>
  </div>
  <div class="col-7">${formulario(raiz, p, attrs, escolhido)}</div>
  ${previa()}
</div></section>`;

const PERGUNTAS = [
  ['Contratar pela corretora sai mais caro?', 'Não. A comissão da corretora já está incluída no preço do seguro, contratando direto ou com a MS. A diferença é ter um consultor para comparar opções e acompanhar você durante a vigência da apólice.'],
  ['Qual a diferença entre uma corretora e uma seguradora?', 'A seguradora emite o seguro e paga as indenizações. A corretora trabalha para o cliente: compara as opções, negocia as condições e acompanha o sinistro.'],
  ['A MS Corretora atende só em Recife?', 'Não. A sede fica em Recife e o atendimento vale para todo o Brasil. A cotação começa por aqui, pelo formulário, e segue pelo WhatsApp.'],
  ['Como saber se uma corretora de seguros é confiável?', 'Confira o registro dela na SUSEP, o órgão federal que fiscaliza o setor. A consulta é pública e gratuita no site da SUSEP. O registro da MS é 202093510.'],
  ['O preço do seguro varia com o perfil do cliente?', 'Sim. Idade, histórico de sinistros, localização e tipo de bem influenciam o valor. Responda com exatidão: uma informação omitida de propósito pode fazer você perder o direito à indenização.'],
  ['Quais seguros são obrigatórios no Brasil?', 'Depende da situação. Os condomínios precisam segurar o prédio, as empresas precisam de seguro contra incêndio para os seus bens e o transportador de cargas precisa de RCTR-C, RC-DC e RC-V. O financiamento imobiliário exige o seguro habitacional. Auto, moto, vida e viagem nacional são opcionais.'],
  ['Como acionar o seguro em caso de sinistro?', 'Avise a seguradora e a MS assim que puder, guarde fotos e documentos e espere a autorização antes de consertar. A equipe orienta você em cada etapa do acionamento.'],
  ['Quanto tempo a seguradora tem para pagar a indenização?', 'São até 30 dias para responder se o caso tem cobertura, contados da entrega de todos os documentos, e até 30 dias para pagar depois de reconhecer a cobertura. O prazo pausa se faltar documento e pode ser maior em seguros mais complexos. A regra está na Lei 15.040/2024.'],
  ['O que acontece se eu atrasar uma parcela do seguro?', 'Se for a primeira ou a única, o contrato pode ser desfeito. Nas demais, a seguradora precisa avisar e dar pelo menos 15 dias para você pagar. Passado esse prazo, a cobertura fica suspensa, e sinistros ocorridos desde o vencimento da parcela não são pagos.'],
  ['Posso trocar de corretora sem trocar de seguradora?', 'Na renovação, sim: você escolhe outra corretora e pode continuar na mesma seguradora. Com a apólice em vigor, a troca depende das regras de cada seguradora. Fale com a gente antes do vencimento para verificarmos.']
];
const duvidas = (raiz, itens = PERGUNTAS, titulo = 'Dúvidas frequentes', cotar = `${raiz}#cotacao`, [a, b] = [4, 8]) => `<section class="secao" id="duvidas"><div class="container grade">
  <div class="col-${a} cabecalho fixo">
    <h2>${titulo}</h2>
    <p>Não achou a sua? <a class="link-texto" href="${cotar}">Pergunte a um consultor</a></p>
  </div>
  <div class="col-${b}">${acordeao(itens, { classe: 'acordeao--perguntas', nivel: 'h3' })}</div>
</div></section>`;

// só aparece o que estiver preenchido em dados/empresa.json
// cada trecho fica inteiro na linha, com o ponto junto do anterior
const identificacao = () => [empresa.razaoSocial || 'MS Corretora de Seguros', empresa.cnpj && `CNPJ ${empresa.cnpj}`, 'SUSEP 202093510', `© ${new Date().getFullYear()}`]
  .filter(Boolean).map((t, i, todos) => `<span class="nb">${t}${i < todos.length - 1 ? ' ·' : ''}</span>`).join(' ');
const telefone = () => empresa.whatsapp.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
const contatos = () => {
  const itens = [
    empresa.whatsapp && `<a href="${linkWhatsApp('Olá, vim pelo site da MS')}" target="_blank" rel="noopener">${iconeP('whatsapp')}WhatsApp ${telefone()}</a>`,
    empresa.email && `<a href="mailto:${empresa.email}">${empresa.email}</a>`,
    empresa.instagram && `<a href="https://instagram.com/${empresa.instagram}" target="_blank" rel="noopener">${iconeP('instagram')}Instagram @${empresa.instagram}</a>`,
    empresa.endereco && esc(empresa.endereco),
    empresa.horario && `<span>${iconeP('relogio')}${esc(empresa.horario).replace(/(\d+h) às (\d+h)/, '$1&nbsp;às&nbsp;$2')}</span>`
  ].filter(Boolean);
  return itens.length ? `<ul class="rodape-lista rodape-contatos small">${itens.map((i) => `<li>${i}</li>`).join('')}</ul>` : '';
};
// parado: exemplo fixo no guia, sem a função de guardar a escolha
const avisoCookies = (raiz, parado) => `<section class="aviso-cookies folha" aria-label="Preferências de cookies"${parado ? '' : ' data-cookies hidden'}>
  <p class="small">Contamos as visitas sem identificar ninguém. Se você aceitar, guardamos um código anônimo neste navegador para reconhecer quando você volta. <a class="link-texto" href="${raiz}privacidade.html">Política de privacidade</a></p>
  <div class="aviso-cookies-acoes"><button class="btn btn--secundario btn--p" type="button" data-cookies-escolha="recusado">Recusar</button><button class="btn btn--secundario btn--p" type="button" data-cookies-escolha="aceito">Aceitar</button></div>
</section>`;
// cartão do canto: aparece depois da escolha dos cookies e some ao fechar, até o fim da visita
const atendimento = (raiz) => `<aside class="atendimento folha" data-atendimento hidden aria-label="Atendimento pelo WhatsApp">
  <button class="btn-icone atendimento-fechar" type="button" data-atendimento-fechar aria-label="Fechar">${iconeP('fechar')}</button>
  <a class="atendimento-link" href="${esc(linkWhatsApp('Olá, vim pelo site da MS'))}" target="_blank" rel="noopener" data-ah-label="WhatsApp do cartão de atendimento">
    <img src="${raiz}img/atendimento.webp" alt="" width="208" height="208" loading="lazy">
    <span class="atendimento-titulo">Atendimento pelo WhatsApp</span>
    <span class="atendimento-acao">${iconeP('whatsapp')}Fazer uma cotação</span>
  </a>
</aside>`;
const LOGO_ZIGA = `<svg viewBox="0 0 575 185" role="img" aria-label="Ziga" fill="currentColor"><g transform="scale(0.46396)"><polygon points="0 0 0 25.17 0 237.67 25.17 211.45 25.17 25.17 366.82 25.17 366.82 85.88 141.07 312.17 114.55 339.37 327.46 339.37 327.46 312.17 327.46 228.06 301.27 253.99 301.27 312.17 178.26 312.17 391.99 99.46 391.99 25.17 391.99 0 0 0"/><polygon points="366.82 373.57 24.55 373.57 24.55 363.72 301.27 86.8 301.99 86.8 327.46 59.61 64.57 59.61 64.57 86.23 64.57 170.35 90.75 144.42 90.75 86.8 258.83 86.8 0 346.74 0 373.57 0 398.74 391.99 398.74 391.99 373.57 391.99 161.07 366.82 187.29 366.82 373.57"/></g><g fill-rule="evenodd" transform="translate(232,42.5)"><path d="M0,0H92V15L22,85H92V100H0V85L70,15H0Z"/><path d="M112,0H127V100H112Z"/><path d="M171,0H235V15H177.21L162,30.21V69.79L177.21,85H220V61H196V46H235V100H171L147,76V24Z"/><path d="M255,100V24L279,0H319L343,24V100H328V61H270V100Z M270,30.21L285.21,15H312.79L328,30.21V46H270Z"/></g></svg>`;
const rodape = (raiz) => `<footer class="rodape fundo-papel"><div class="container">
  <div class="grade">
    <div class="rodape-marca col-4"><a class="logo" href="${raiz}">${LOGO}</a><p class="small">Corretora de seguros em Recife,<br>com atendimento em todo o Brasil</p>${contatos()}</div>
    <nav class="rodape-lista rodape-seguros tab-5 col-5" aria-label="Seguros"><h2 class="h4">Seguros</h2><ul class="small">${INDICE.flatMap(([, i]) => Object.entries(i)).map(([s, [n]]) => `<li><a href="${raiz}${enderecoDe(s)}">${esc(n)}</a></li>`).join('')}</ul></nav>
    <nav class="rodape-lista tab-3 col-3" aria-label="Institucional"><h2 class="h4">A MS</h2><ul class="small"><li><a href="${raiz}produtos.html">Todos os seguros</a></li><li><a href="${raiz}outros-seguros/">Outros seguros</a></li><li><a href="${raiz}sinistro/">Sinistro</a></li><li><a href="${raiz}blog/">Blog</a></li><li><a href="${raiz}#sobre">Sobre</a></li><li><a href="${raiz}#duvidas">Dúvidas</a></li><li><a href="${raiz}#cotacao">Pedir cotação</a></li><li><a href="${raiz}privacidade.html">Política de privacidade</a></li><li><button type="button" data-cookies-abrir>Preferências de cookies</button></li></ul></nav>
  </div>
  <div class="rodape-pe small"><p>${identificacao()}</p><a href="https://zigaweb.com/" target="_blank" rel="noopener">Feito pela ${LOGO_ZIGA}</a></div>
</div></footer>`;

// ── Páginas internas ──
const topo = (itens, titulo, lead, acoes = '') => `<section class="fundo-papel"><div class="container topo${itens ? '' : ' topo--solto'}">
  ${itens ? caminho(itens) : ''}
  <div class="topo-texto grade">
    <h1 class="col-8">${titulo}</h1>
    <p class="lead col-7">${lead}</p>
    ${acoes && `<div class="acoes">${acoes}</div>`}
  </div>
</div></section>`;

const definicoes = (itens, classe = '') => `<dl class="definicoes${classe && ' ' + classe}">${itens.map((i) => `<div><dt class="h4"><span class="marca-rolagem">${esc(i.titulo)}</span></dt><dd>${esc(i.texto)}</dd></div>`).join('')}</dl>`;

const listaCerta = (itens) => `<ul class="lista-certa">${itens.map((i) => `<li>${iconeP('certo')}<span>${esc(i)}</span></li>`).join('')}</ul>`;
const listaFora = (itens) => `<ul class="lista-certa lista-certa--fora">${itens.map((i) => `<li>${iconeP('fechar')}<span>${esc(i)}</span></li>`).join('')}</ul>`;

const topoSeguro = (raiz, s) => {
  // os seis da primeira tela já têm enquadramento lá; os outros trazem o próprio
  const { foco, espelhar } = ESCOLHAS.find((o) => o.slug === s.slug) || s;
  return `<section class="fundo-papel"><div class="container">${caminho([['Início', raiz], ['Seguros', `${raiz}produtos.html`], [esc(s.chamada)]])}</div>
<div class="hero hero--seguro container grade">
  <div class="hero-texto col-6">
    <h1>${esc(s.h1).replace(/RC\w*-\w+/g, '<span class="nb">$&</span>')}</h1>
    <p class="lead">${esc(s.lead)}</p>
    <div class="acoes"><a class="btn" href="#cotacao">Cotar ${esc(s.chamada)}</a><a class="link" href="#coberturas">${s.textos?.ancora || 'Ver coberturas'}${SETA}</a></div>
  </div>
  <div class="cena col-6">
    <div class="fotos">${foto(raiz, s.foto, { principal: true, classe: `ativa${espelhar ? ' espelhar' : ''}`, attrs: `style="--foco:${foco[0]};--foco-largo:${foco[1]}"` })}</div>
    <section class="folha"><h2 class="folha-titulo h3">Para quem é indicado</h2>${listaCerta(s.idealPara)}</section>
  </div>
</div></section>`;
};

const foraSeguro = (s) => `<div class="folha fora" id="nao-cobre">
    <div class="cabecalho cabecalho--longo"><h2 class="h3">${esc(s.textos?.naoCobre || `O que o ${s.chamadaFrase || s.chamada} não costuma cobrir`)}</h2><p class="small">A lista completa está no contrato. Pergunte antes de assinar.</p></div>
    ${listaFora(s.naoCobre)}
  </div>`;
const coberturasSeguro = (s) => `<section class="secao" id="coberturas"><div class="container grade">
  <div class="col-5 cabecalho cabecalho--longo fixo">
    <h2>${esc(s.textos?.coberturas || `O que o ${s.chamadaFrase || s.chamada} pode cobrir`)}</h2>
    ${s.intro.map((p) => `<p>${esc(p)}</p>`).join('')}${s.operadoras ? `<ul class="operadoras" aria-label="Operadoras">${OPERADORAS_SAUDE.filter((o) => s.operadoras.includes(o.nome)).map((o) => `<li>${marcaSeguradora('/', o)}</li>`).join('')}</ul>` : ''}
    <p class="small">${s.textos?.nota || 'As coberturas e os limites mudam conforme a seguradora e o plano. Vale o que estiver na apólice contratada.'}</p>
  </div>
  <div class="col-7">${definicoes(s.coberturas)}</div>
</div>
<div class="container">${foraSeguro(s)}</div></section>`;

const precoSeguro = (s) => `<section class="secao fundo-papel"><div class="container grade">
  <div class="cabecalho col-8"><h2>O que forma o preço do ${esc(s.chamadaFrase || s.chamada)}</h2></div>
  ${definicoes(s.preco, 'definicoes--duas')}
</div></section>`;

const comparacao = ({ colunas, linhas }) => `<table class="comparacao"><thead><tr>${colunas.map((c) => (c ? `<th scope="col" class="h3">${esc(c)}</th>` : '<td></td>')).join('')}</tr></thead><tbody>${linhas.map(([t, ...c]) => `<tr><th scope="row">${esc(t)}</th>${c.map((v, i) => `<td data-coluna="${esc(colunas[i + 1])}">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const usosConsorcio = (s) => `<section class="secao" id="usos"><div class="container grade">
  <div class="cabecalho col-8"><h2>O que dá para comprar com o consórcio</h2><p>Escolha o que você quer e peça uma simulação. As idades e os limites são os do regulamento atual da Porto.</p></div>
  <div>${s.usos.map((u) => grupoDeLinhas(u.grupo, u.itens, (i) => `href="#cotacao" data-objetivo="${i.objetivo}"`)).join('')}</div>
</div></section>`;

const outrosSeguros = (grupos) => `<section class="secao"><div class="container">${grupos.map((g) => grupoDeLinhas(g.grupo, g.itens, (i) => `href="${esc(linkWhatsApp(`Olá, vim pelo site e gostaria de uma cotação: ${i.nome}`))}" target="_blank" rel="noopener"`, 'h2')).join('')}</div></section>`;

const extraSeguro = (s) => `<section class="secao"><div class="container grade">
  <div class="cabecalho col-8"><h2>${esc(s.extra.titulo)}</h2>${s.extra.texto ? `<p>${esc(s.extra.texto)}</p>` : ''}</div>
  ${s.extra.tabela ? comparacao(s.extra.tabela) : definicoes(s.extra.itens, 'definicoes--tres')}
</div></section>`;

const antesSeguro = (raiz, s) => {
  const situacao = sinistro.situacoes.find((i) => i.seguros?.includes(s.slug));
  return `<section class="secao"><div class="container grade">
  <div class="col-4 cabecalho fixo"><h2>${s.textos?.antes || 'Antes de contratar'}</h2>${situacao ? `<p>Já aconteceu? <a class="link-texto" href="${raiz}sinistro/#${situacao.id}">Veja o que fazer agora</a></p>` : ''}</div>
  <ul class="col-8 avisos">${s.bomSaber.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
</div></section>`;
};

const resumoDe = (slug) => INDICE.flatMap(([, i]) => Object.entries(i)).find(([s]) => s === slug)[1];
const relacionados = (raiz, s) => `<section class="secao"><div class="container grade">
  <div class="col-4 cabecalho"><h2>Veja também</h2><p><a class="link-texto" href="${raiz}produtos.html">Todos os seguros</a></p></div>
  <ul class="col-8">${s.relacionados.map((r) => linha(raiz, r, resumoDe(r))).join('')}</ul>
</div></section>`;

const ficha = (raiz, slug, [nome, resumo]) => `<li class="ficha" id="${slug}">
  <div class="ficha-texto"><h3><a href="${raiz}${enderecoDe(slug)}">${esc(nome)}</a></h3><p>${esc(resumo)}</p><span class="link" aria-hidden="true">Ver detalhes${SETA}</span></div>
  ${listaCerta(doSeguro(slug).coberturas.slice(0, 4).map((c) => c.titulo))}
</li>`;
const vitrine = (raiz) => `<section class="secao"><div class="container grade">
  <div class="col-5 vitrine" aria-hidden="true">${GRUPOS_FOTO.map(([f, foco]) => foto(raiz, f, { attrs: `loading="lazy" style="--foco:${foco}"` })).join('')}</div>
  <div class="col-7 vitrine-grupos">${INDICE.map(([grupo, itens], i) => `<section class="vitrine-grupo"><div class="vitrine-foto">${foto(raiz, GRUPOS_FOTO[i][0], { attrs: `loading="lazy" style="--foco:${GRUPOS_FOTO[i][1]}"` })}</div><h2>${grupo}</h2><ul>${Object.entries(itens).map(([s, d]) => ficha(raiz, s, d)).join('')}</ul></section>`).join('')}</div>
</div></section>`;

const chamadaFinal = (titulo, texto, link, rotulo) => `<section class="secao"><div class="container grade">
  <div class="col-5 cabecalho"><h2>${titulo}</h2></div>
  <div class="col-7 chamada"><p class="lead">${texto}</p><div class="acoes"><a class="btn" href="${link}">${rotulo}</a></div></div>
</div></section>`;

module.exports = { RAIZ, empresa, seguros, sinistro, SEGURADORAS, TELEFONES_EM, enderecoDe, marcaSeguradora, resposta, previa, foraSeguro, listaFora, linkWhatsApp, ICONES, icone, iconeP, SETA, LOGO, INDICE, ESCOLHAS, esc, doSeguro, acordeao, coberturas, opcao, campo, entrada, selectSeguro, menu, navegacao, caminho, linha, hero, seguradoras, indice, sobre, comoFunciona, cotacao, duvidas, avisoCookies, atendimento, rodape, topo, definicoes, listaCerta, topoSeguro, coberturasSeguro, precoSeguro, comparacao, extraSeguro, antesSeguro, usosConsorcio, outrosSeguros, relacionados, resumoDe, ficha, vitrine, chamadaFinal };

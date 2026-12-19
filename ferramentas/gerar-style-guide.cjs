// Gera style-guide.html e DESIGN.md a partir de styles/tokens.css e ferramentas/partes.cjs
//   node ferramentas/gerar-style-guide.cjs
const fs = require('fs');
const path = require('path');
const p = require('./partes.cjs');
const ps = require('./partes-sinistro.cjs');

const tokens = fs.readFileSync(path.join(p.RAIZ, 'styles/tokens.css'), 'utf8');
const raizCss = tokens.slice(0, tokens.indexOf('@media'));
const valor = (t) => raizCss.match(new RegExp(`--${t}: ([^;]+);`))[1];

// ── Conversão de oklch para hex e contraste ──
function hex(token) {
  const v = valor(token);
  const ref = v.match(/^var\(--(.+)\)$/);
  if (ref) return hex(ref[1]);
  const [L, C, H] = v.match(/[\d.]+/g).map(Number);
  const a = C * Math.cos(H * Math.PI / 180);
  const b = C * Math.sin(H * Math.PI / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
  return '#' + rgb
    .map((c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055))
    .map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('');
}
const luz = (h) => [1, 3, 5]
  .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((t, c, i) => t + c * [0.2126, 0.7152, 0.0722][i], 0);
function contraste(a, b) {
  const [x, y] = [luz(hex(a)), luz(hex(b))].sort((m, n) => n - m);
  return ((x + 0.05) / (y + 0.05)).toFixed(1).replace('.', ',') + ':1';
}

// ── Cores ──
const CORES = [
  ['Marca', [
    ['marinho', 'Logo, títulos, textos e botão principal', `${contraste('marinho', 'branco')} no branco`],
    ['laranja', 'Cor da marca, em detalhes. Nunca em texto', `${contraste('marinho', 'laranja')} com texto marinho`],
    ['laranja-texto', 'Hover de links e detalhes', `${contraste('laranja-texto', 'branco')} no branco`],
    ['marca-texto', 'Item escolhido e cobertura aberta', `${contraste('marinho', 'marca-texto')} com texto marinho`]]],
  ['Neutros', [
    ['branco', 'Fundo principal e cartões', ''],
    ['papel', 'Fundo de apoio', `${contraste('marinho', 'papel')} com texto marinho`],
    ['neutro-200', 'Foto carregando e botão desligado', ''],
    ['neutro-500', 'Borda de campo', `${contraste('neutro-500', 'branco')} no branco`]]],
  ['Textos e avisos', [
    ['texto-secundario', 'Parágrafos de apoio', `${contraste('texto-secundario', 'papel')} no papel`],
    ['texto-discreto', 'Dicas e observações', `${contraste('texto-discreto', 'papel')} no papel`],
    ['erro', 'Campo com erro', `${contraste('erro', 'branco')} no branco`],
    ['sucesso', 'Pedido enviado', `${contraste('sucesso', 'branco')} no branco`]]]
];
const cor = ([t, uso, c]) => `<div class="sg-cor"><i style="--cor:var(--${t})"></i><strong>${t}</strong><span class="sg-codigo">${hex(t)}</span><span class="small">${uso}</span>${c ? `<span class="caption">Contraste ${c}</span>` : ''}</div>`;
const cores = CORES.map(([grupo, itens]) => `<div class="sg-bloco"><h3>${grupo}</h3><div class="sg-cores">${itens.map(cor).join('')}</div></div>`).join('');

// ── Tipografia ──
function px(t) {
  const [, a, b] = valor(t).match(/clamp\(([^,]+),[^,]+,([^)]+)\)/);
  return [a, b].map((v) => Math.round(parseFloat(v) * (v.includes('rem') ? 16 : 1)));
}
const TIPOS = [
  ['h1', 'Título da página, um por página', 'Saiba o que o seguro cobre antes de assinar'],
  ['h2', 'Título de seção', 'Corretora de seguros em Recife, para todo o Brasil'],
  ['h3', 'Título de item e da folha', 'Seguro Residencial'],
  ['h4', 'Título de grupo', 'Para você e sua família'],
  ['lead', 'Apoio do título', 'A MS compara propostas de várias seguradoras e explica o que cada uma cobre'],
  ['body', 'Texto corrido, botões e campos', 'A seguradora emite o seguro e paga as indenizações. A corretora trabalha para o cliente: compara as opções, negocia as condições e acompanha o sinistro.'],
  ['small', 'Apoio, ajuda de campo e rodapé', 'Roubo, colisão, danos a terceiros e assistência 24 horas'],
  ['caption', 'Só notas legais', 'Vale o que estiver na apólice contratada']
];
// [família, peso, altura de linha, espaço entre letras]
const FAMILIA = {
  h1: ['STIX Two Text', 500, 1.2, -0.02],
  h2: ['STIX Two Text', 500, 1.2, -0.02],
  h3: ['STIX Two Text', 500, 1.2, -0.01],
  h4: ['Public Sans', 600, 1.2, 0],
  lead: ['Public Sans', 400, 1.5, 0],
  body: ['Public Sans', 400, 1.5, 0],
  small: ['Public Sans', 400, 1.5, 0],
  caption: ['Public Sans', 400, 1.4, 0.01]
};
const PESOS = { 400: 'Regular', 500: 'Medium', 600: 'Semi bold' };
const estilo = (t, tamanho) => `${/^h\d/.test(t) ? 'Heading' : 'Text'} / ${PESOS[FAMILIA[t][1]]} / ${tamanho}`;
const medidas = (t, tamanho) => `${Math.round(FAMILIA[t][2] * 100)}% / ${+(FAMILIA[t][3] * tamanho).toFixed(2)}px`;
const tipos = TIPOS.map(([t, uso, texto]) => {
  const linhaEstilo = (tela, n) => `<p class="small">${tela}: <strong>${estilo(t, n)}</strong> <span class="sg-codigo nb">${medidas(t, n)}</span></p>`;
  const [a, b] = px(`fs-${t}`);
  return `<div class="sg-tipo grade"><div class="col-4"><p class="sg-codigo">fs-${t}</p>${linhaEstilo('Desktop', b)}${linhaEstilo('Celular', a)}<p class="small">${uso}</p></div><p class="${t} col-8">${texto}</p></div>`;
}).join('');

// ── Espaçamento ──
const ESPACOS = [
  ['space-micro', 'Ajuste fino'],
  ['space-inline', 'Ícone e texto, cartões de escolha'],
  ['space-tight', 'Linhas de lista'],
  ['space-stack', 'Título e parágrafo'],
  ['space-group', 'Entre grupos: texto e botões, colunas'],
  ['space-block', 'Cabeçalho da seção e conteúdo, blocos grandes empilhados'],
  ['space-section-sm', 'Seção curta, em cima e embaixo'],
  ['space-section', 'Toda seção, em cima e embaixo'],
  ['gutter', 'Margem lateral mínima da página'],
  ['grid-gap', 'Entre as colunas do grid'],
  ['pad-card', 'Dentro de cartões e da folha']
];
function faixa(t) {
  if (!valor(t).startsWith('clamp')) return valor(t);
  const [a, b] = px(t);
  return `${a} a ${b}px`;
}
const espacos = ESPACOS.map(([t, uso]) => `<div class="sg-medida" style="--m:var(--${t})"><span><strong>${t}</strong> <span class="sg-codigo nb">${faixa(t)}</span></span><i></i><span class="small">${uso}</span></div>`).join('');
const vao = (t) => `<div class="sg-vao" style="--m:var(--${t})">${t.replace('space-', '')} ${faixa(t)}</div>`;
const anatomia = `<div class="sg-anatomia">${vao('space-section')}<p class="h2">Título da seção</p>${vao('space-stack')}<p class="lead">Linha de apoio do título</p>${vao('space-block')}<div class="sg-itens"><p>Cada item tem pad-card por dentro</p><p>Entre um item e outro, group</p><p>Itens iguais têm o mesmo tamanho</p></div>${vao('space-section')}</div>`;

// ── Grids ── as contas saem dos tokens, as mesmas que o navegador faz
const fluido = (t, tela) => {
  const [, min, rem, vw, max] = valor(t).match(/clamp\(([\d.]+)px, ([\d.]+)rem \+ ([\d.]+)vw, ([\d.]+)px\)/).map(Number);
  return Math.min(max, Math.max(min, rem * 16 + vw * tela / 100));
};
function grid(tela) {
  const n = tela >= 1024 ? 12 : tela >= 768 ? 8 : 4;
  const conteudo = Math.min(parseFloat(valor('container')), tela - 2 * fluido('gutter', tela));
  const vao = fluido('grid-gap', tela);
  return { n, conteudo, vao, coluna: (conteudo - (n - 1) * vao) / n, margem: (tela - conteudo) / 2 };
}
const desenho = (nome, tela, classe) => {
  const g = grid(tela);
  const pc = (v, base = tela) => `${(v / base * 100).toFixed(3)}%`;
  return `<div class="sg-tela-grid ${classe}"><div style="--n:${g.n};--vao:${pc(g.vao, g.conteudo)};--margem:${pc(g.margem)}">${'<i></i>'.repeat(g.n)}</div><p><strong>${nome}</strong><br><span class="sg-codigo">columns ${g.n} / width ${Math.round(g.coluna)} px / gutter ${Math.round(g.vao)} px</span></p></div>`;
};
const desenhos = `<div class="grade">${desenho('Desktop, 1440px', 1440, '')}${desenho('Tablet, 768px', 768, 'tab-5 col-8')}${desenho('Celular, 386px', 386, 'tab-3 col-4')}</div>`;
const DIVISOES = [
  ['Primeira tela e o que forma o preço', 6, 6],
  ['Índice de seguros, dúvidas, antes de contratar e veja também', 4, 8],
  ['Sobre, como funciona, cotação, coberturas, vitrine, sinistro e prazos', 5, 7],
  ['Títulos de seção e de página', 8],
  ['Quadro extra das páginas de seguro e etapas sem movimento', 4, 4, 4],
  ['Rodapé. No tablet, 8 em cima e 5 + 3 embaixo', 4, 5, 3],
  ['Seguradoras', 2, 10],
  ['Telefones das seguradoras', 3, 9]
];
const divisoes = DIVISOES.map(([uso, ...cols]) => `<div class="sg-divisao"><p><strong>${cols.join(' + ')}</strong> <span class="small">${uso}</span></p><div class="grade">${cols.map((c) => `<span class="col-${c}">${c}</span>`).join('')}</div></div>`).join('');
const MARGENS = [390, 768, 1024, 1440, 1920].map((t) => { const g = grid(t); return [`${t}px`, g.n, `${Math.round(g.conteudo)}px`, `${Math.round(g.coluna)}px`, `${Math.round(g.vao)}px`, `${Math.round(g.margem)}px`]; });
const colunas = Array.from({ length: 12 }, (_, i) => `<span${i >= 8 ? ' class="sg-fora"' : i >= 4 ? ' class="sg-fora sg-fora-4"' : ''}></span>`).join('');
const LARGURAS = [
  ['320 a 767', 'Celular', '4', 'Uma coluna, blocos curtos centralizados, botão principal na largura toda'],
  ['768 a 1023', 'Tablet', '8', 'Texto volta para a esquerda, foto ao lado da folha'],
  ['1024 a 1279', 'Notebook pequeno', '12', 'Menu completo, blocos lado a lado'],
  ['1280 ou mais', 'Notebook, desktop e telas grandes', '12', 'Layout completo. O conteúdo para em 1216px e só os fundos vão até a borda']
];
const tabela = (nome, cab, linhas) => `<div class="sg-tabela" tabindex="0" role="region" aria-label="${nome}"><table><thead><tr>${cab.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${linhas.map((l) => `<tr>${l.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

// ── Formas e ícones ──
const FORMAS = [
  ['raio-p', 'Detalhes e folha', 'var(--raio-p)'],
  ['raio', 'Botões, campos e cartões', 'var(--raio)'],
  ['canto-folha', 'A folha da apólice', 'var(--raio-p) var(--canto-folha) var(--raio-p) var(--raio-p)'],
  ['canto-foto', 'Fotos. É a curva do "m" do logo', 'var(--raio) var(--canto-foto) var(--raio) var(--raio)'],
  ['sombra-folha', 'Só na folha e no menu suspenso', 'var(--raio)']
];
const formas = FORMAS.map(([t, uso, f]) => `<div><i${t === 'sombra-folha' ? ' class="sg-sombra"' : ''} style="--forma:${f}"></i><strong>${t}</strong><p class="small">${uso}</p></div>`).join('');
const NOMES = { carro: 'Carro', familia: 'Família', casa: 'Casa', empresa: 'Empresa', consultorio: 'Consultório', profissao: 'Profissão', chave: 'Chave', aviao: 'Viagem', carga: 'Carga', celular: 'Celular', menu: 'Menu', fechar: 'Fechar' };
const NOMES_P = { abrir: 'Abrir', erro: 'Erro', pausar: 'Pausar', passar: 'Passar', certo: 'Certo' };
const icones = Object.entries(NOMES).map(([k, n]) => `<li>${p.icone(k)}<span class="small">${n}</span></li>`)
  .concat(Object.entries(NOMES_P).map(([k, n]) => `<li>${p.iconeP(k)}<span class="small">${n}</span></li>`)).join('');

// ── Componentes ──
const auto = p.seguros.find((s) => s.slug === 'seguro-auto');
const estado = (nome, html) => `<div class="sg-estado"><span class="caption">${nome}</span>${html}</div>`;
const botao = (t, c = '', a = '') => `<button type="button" class="btn ${c}" ${a}>${t}</button>`;
const campo = (id, rotulo, attrs, extra = {}) => p.campo({ id, rotulo, controle: p.entrada(id, attrs), ...extra });
const parado = (html, classe, estilo) => html.replace(`class="${classe}"`, `class="${classe} ${estilo}"`);
const cartao = (i) => p.opcao(p.ESCOLHAS[i], !i, 'demo');

const botoes = [
  estado('Normal', botao('Pedir cotação')),
  estado('Hover', botao('Pedir cotação', 'sg-hover')),
  estado('Foco', botao('Pedir cotação', 'sg-foco')),
  estado('Enviando', botao('Enviando', '', 'aria-busy="true"')),
  estado('Desligado', botao('Pedir cotação', '', 'disabled'))
].join('');
const botoes2 = [
  estado('Secundário', botao('Ver coberturas', 'btn--secundario')),
  estado('Hover', botao('Ver coberturas', 'btn--secundario sg-hover')),
  estado('Pequeno, no menu', botao('Pedir cotação', 'btn--p')),
  estado('Link com seta', `<a class="link" href="#padroes">Ver todos os seguros${p.SETA}</a>`),
  estado('Link no texto', '<a class="link-texto" href="#padroes">política de privacidade</a>')
].join('');
const campos = [
  campo('d1', 'Normal', ''),
  campo('d2', 'Preenchido', 'value="Mariana Albuquerque"'),
  parado(campo('d3', 'Hover', ''), 'entrada', 'sg-hover'),
  parado(campo('d4', 'Foco', ''), 'entrada', 'sg-foco'),
  campo('d5', 'Com erro', 'value="(81) 9" aria-invalid="true"', { erro: 'Informe o número com DDD' }),
  campo('d6', 'Desligado', 'disabled value="Indisponível"'),
  p.campo({ id: 'd7', rotulo: 'Menu suspenso', controle: p.selectSeguro('d7') }),
  p.campo({ id: 'd8', rotulo: 'Texto longo', opcional: true, controle: p.entrada('d8', 'rows="3"', 'textarea') })
].join('');

// ── Página ──
const secao = (id, titulo, intro, corpo) => `<section class="sg-secao container" id="${id}"><div class="sg-intro"><h2>${titulo}</h2><p class="lead">${intro}</p></div>${corpo}</section>`;
const bloco = (titulo, corpo, nota) => `<div class="sg-bloco"><div><h3>${titulo}</h3>${nota ? `<p class="small">${nota}</p>` : ''}</div>${corpo}</div>`;
const padrao = (nome, nota, html) => `<div class="sg-nome"><div class="container"><strong>${nome}</strong> <span class="small">${nota}</span></div></div>\n${html}`;
const SECOES = [['cores', 'Cores'], ['tipografia', 'Tipografia'], ['espacamento', 'Espaçamento'], ['grids', 'Grids'], ['formas', 'Formas e ícones'], ['componentes', 'Componentes'], ['movimento', 'Movimento'], ['textos', 'Textos'], ['padroes', 'Seções']];

const pagina = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="${hex('papel')}">
<title>Guia de estilo | MS Corretora de Seguros</title>
<link rel="icon" href="icons/favicon.svg" type="image/svg+xml">
${['tokens', 'base', 'componentes', 'secoes', 'style-guide'].map((f) => `<link rel="stylesheet" href="styles/${f}.css">`).join('\n')}
</head>
<body>
<a class="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>
<header class="sg-capa fundo-papel"><div class="container sg-intro">
  <h1>Guia de estilo da MS Corretora</h1>
  <p class="lead">As medidas, cores e peças que montam todas as páginas do site</p>
</div></header>
<nav class="sg-indice" aria-label="Partes do guia"><div class="container"><ul>${SECOES.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul>${botao('Ver grade', 'btn--secundario btn--p', 'data-ver-grade aria-pressed="false"')}</div></nav>
<main id="conteudo">
${secao('cores', 'Cores', 'O marinho conduz. O laranja da marca aparece só quando há uma ação ou um destaque.', cores)}
${secao('tipografia', 'Tipografia', 'STIX Two Text nos títulos, com jeito de documento. Public Sans em todo o resto.', `<div>${tipos}</div>`)}
${secao('espacamento', 'Espaçamento', 'Quanto mais próximo o assunto, menor a distância. Cada nível é sempre maior que o anterior.', [
  bloco('Distâncias', `<div>${espacos}</div>`, 'As faixas crescem sozinhas, do celular ao desktop'),
  bloco('Anatomia de uma seção', anatomia, 'As distâncias em tamanho real, marcadas em laranja claro')
].join(''))}
${secao('grids', 'Grids', 'Cabeçalho, seções e rodapé usam o mesmo container, e todo bloco ocupa um número inteiro de colunas. O botão "Ver grade" mostra as colunas sobre a página.', [
  bloco('Colunas', desenhos, 'Desenhadas na proporção de cada tela, com as margens laterais. Abaixo de 1440px a coluna acompanha a largura do aparelho'),
  bloco('Margem por tela', tabela('Margem por tela', ['Tela', 'Colunas', 'Conteúdo', 'Coluna', 'Espaço', 'Margem de cada lado'], MARGENS)),
  bloco('Divisões', divisoes, 'A partir de 1024px. No celular e no tablet, uma parte fica embaixo da outra'),
  bloco('Larguras do conteúdo', '<div class="sg-conteineres"><span class="small">Fundo, de ponta a ponta</span><div><span class="small">container, 1216px em qualquer tela grande</span></div><div style="max-width:var(--container-text)"><span class="small">container-text, 680px, para textos longos</span></div></div>'),
  bloco('Linhas', tabela('Linhas', ['Onde', 'Como'], [['Entre duas seções com o mesmo fundo', 'line, na largura do container, no meio do espaço'], ['Entre itens de lista', 'line, no lugar de cartões'], ['Acima dos créditos do rodapé', 'line, na largura do container']])),
  bloco('Telas', tabela('Telas', ['Largura', 'Tela', 'Colunas', 'O que muda'], LARGURAS)),
  bloco('Alinhamento no celular', tabela('Alinhamento no celular', ['Alinhamento', 'Blocos'], [['Centralizado', 'Primeira tela, cabeçalho de seção, seguradoras e rodapé'], ['À esquerda', 'Textos com mais de três linhas, números, listas, formulário, dúvidas e folha da apólice']]))
].join(''))}
${secao('formas', 'Formas e ícones', 'O canto grande, sempre no alto à direita, repete a curva do "m" do logo.', [
  bloco('Cantos e sombra', `<div class="sg-formas">${formas}</div>`),
  bloco('Ícones', `<ul class="sg-icones">${icones}</ul>`, 'Da biblioteca Lucide, em 24px e 16px, com traço de 1,5px na cor do texto')
].join(''))}
${secao('componentes', 'Componentes', 'Todos funcionam. Passe o mouse, clique e use o teclado.', [
  bloco('Botões e links', `<div class="sg-linha">${botoes}</div><div class="sg-linha">${botoes2}</div>`),
  bloco('Cartões de escolha', `<fieldset class="escolha" aria-label="Exemplo de cartões de escolha">${[cartao(0), cartao(1), cartao(2), parado(cartao(3), 'opcao', 'sg-hover'), parado(cartao(4), 'opcao', 'sg-foco'), cartao(5)].join('')}</fieldset>`, 'O quarto está em hover e o quinto em foco'),
  bloco('Respostas curtas', `<div class="respostas">${['Particular', 'Trabalho', 'Aplicativo'].map((r, i) => p.resposta('demo-resposta', r, !i)).join('')}</div>`, 'Perguntas da cotação. Nenhuma é obrigatória'),
  bloco('Campos', `<div class="sg-duas">${campos}</div>`),
  `<div class="sg-duas">${bloco('Folha da apólice', `<div class="folha"><p class="small">O que a apólice pode cobrir</p><p class="folha-titulo h3">Seguro Residencial</p>${p.coberturas('seguro-residencial')}</div>`)}${bloco('Linha de seguro', `<ul>${Object.entries(p.INDICE[1][1]).map(([s, d]) => p.linha('', s, d)).join('')}</ul>`)}</div>`,
  bloco('Lista e definições', `<div class="sg-duas"><div>${p.listaCerta(auto.idealPara)}</div>${p.definicoes(auto.coberturas.slice(0, 3))}</div>`, 'Páginas de seguro. O marca-texto passa no termo durante a leitura'),
  bloco('Cartões de sinistro e cuidado', `<div class="sg-duas"><fieldset class="escolha escolha--duas" aria-label="Exemplo de cartões de sinistro">${p.sinistro.situacoes.slice(1, 7).map((s, i) => ps.opcaoSituacao(s, !i, 'demo-situacao')).join('')}</fieldset><div class="folha situacao">${ps.etapas(p.sinistro.situacoes[1].passos.slice(0, 3))}${ps.cuidado(p.sinistro.situacoes[1].cuidado)}</div></div>`, 'Página de sinistro. O cartão escolhido mostra a folha dele'),
  bloco('O que fica de fora', p.foraSeguro(auto).replace(' id="nao-cobre"', '').replace(/h2/g, 'h4'), 'Fecha a seção de coberturas, dentro de uma folha'),
  bloco('Telefones', `<ul class="telefones">${p.SEGURADORAS.slice(0, 2).map((s) => ps.linhaTelefones('', s)).join('')}</ul>`, 'Cada número é um link para ligar ou abrir o WhatsApp'),
  bloco('Comparação', p.comparacao(p.seguros.find((s) => s.slug === 'seguro-d-o').extra.tabela), 'No celular, cada linha vira um bloco'),
  bloco('Ficha de seguro', `<ul>${p.ficha('/', 'seguro-auto', p.INDICE[0][1]['seguro-auto'])}</ul>`, 'Página de seguros. A ficha inteira é clicável'),
  bloco('Navegação e caminho', `<div class="sg-tela fundo-papel"><div class="container">${p.navegacao('./', 'Seguros', './#cotacao', 'guia')}</div></div>${p.caminho([['Início', './'], ['Seguros', 'produtos.html'], ['Seguro Auto']])}`, 'Seguros e Consórcio abrem um painel com a foto do grupo e todas as páginas. Abaixo de 1024px os links vão para o menu'),
  bloco('Aviso de cookies', `<div class="sg-parado">${p.avisoCookies('./', true)}</div>`, 'Aparece até a pessoa escolher. Os dois botões têm o mesmo peso'),
  bloco('Menu do celular', '<iframe class="sg-celular" title="Menu do celular aberto" inert src="style-guide.html?menu" loading="lazy"></iframe>')
].join(''))}
${secao('movimento', 'Movimento', 'Uma curva só e tempos curtos. Com a opção de reduzir movimento ligada no aparelho, tudo para.', [
  `<div class="sg-duas"><div class="sg-demo"><h3>Troca de texto</h3><p class="lead"><span class="t-text-swap" data-demo-texto>Seguro Auto</span></p>${botao('Trocar', 'btn--secundario', 'data-demo="texto"')}<p class="sg-codigo">150ms para sair e 150ms para entrar</p></div></div>`,
  bloco('Cenas de rolagem', tabela('Cenas de rolagem', ['Cena', 'O que acontece', 'Celular'], [
    ['Primeira tela', 'A folha e a foto se afastam ao sair', 'Parada'],
    ['Do pedido à apólice', 'Toca sozinha uma vez ao aparecer: o pedido vira três propostas e a escolhida vira a apólice assinada. Clicar numa etapa toca só ela', 'Igual, com as folhas em leque'],
    ['Cotação', 'A folha azul chega com margens e abre até as bordas em 700ms, com o conteúdo acompanhando a borda', 'Igual, com margem menor'],
    ['Vitrine de seguros', 'A foto do próximo grupo sobe por cima da anterior', 'Uma foto por grupo, parada'],
    ['Marca-texto', 'Passa no termo quando a leitura chega nele', 'Igual'],
    ['Títulos', 'As linhas sobem de trás de uma máscara', 'Parados'],
    ['Listas e números', 'Entram em sequência e os números contam', 'Igual, com metade da distância']
  ]), 'Rodam nas páginas do site. Nenhuma prende a rolagem'),
  bloco('Tempos', tabela('Tempos', ['Tempo', 'Onde'], [['150ms', 'Cor, clique e troca de texto'], ['250ms', 'Menu e acordeão'], ['350ms', 'Hover dos botões'], ['400ms', 'Marca-texto da cobertura aberta'], ['500ms', 'Troca de foto pela escolha da pessoa'], ['700ms', 'Marca-texto na rolagem'], ['800ms', 'Entrada de títulos e listas na rolagem'], ['900ms', 'Troca de foto na passagem automática'], ['4 segundos', 'Tempo de cada seguro na passagem automática']]))
].join(''))}
${secao('textos', 'Textos', 'Frases curtas, de quem explica no balcão. Dizem o que o seguro faz, sem promessa de preço ou de resultado.',
  tabela('Exemplos de texto', ['Peça', 'Assim', 'Evitar'], [['Título', 'Saiba o que o seguro cobre antes de assinar', 'Proteja o que mais importa para você'], ['Botão', 'Cotar Seguro Auto', 'Clique aqui'], ['Erro', 'Informe o número com DDD', 'Campo inválido'], ['Cobertura', 'Vale o que estiver na apólice contratada', 'Cobertura total garantida']]))}
${secao('padroes', 'Seções', 'Os padrões que formam a página inicial, com o conteúdo do site. As outras páginas usam as mesmas peças.', '')}
<div class="sg-padroes">
${padrao('Primeira tela', 'Divisão 6 e 6', `<div class="fundo-papel"><div class="container">${p.navegacao('./')}</div></div>${p.hero('./', 'h3')}`)}
${padrao('Seguradoras', 'Divisão 2 e 10', p.seguradoras(''))}
${padrao('Índice de seguros', 'Divisão 4 e 8, lista com fios', p.indice(''))}
${padrao('Sobre', 'Divisão 5 e 7, o número em destaque', p.sobre())}
${padrao('Como funciona', 'No site, uma animação com folhas acompanha as etapas. Sem movimento, divisão 4, 4 e 4', p.comoFunciona())}
${padrao('Chamada de sinistro', 'Divisão 5 e 7, atalhos com ícone', ps.chamadaSinistro('./'))}
${padrao('Cotação', 'Divisão 5 e 7, o único fundo escuro da página. A mensagem aparece pronta enquanto a pessoa preenche', p.cotacao('', 'g', 'data-demonstracao'))}
${padrao('Dúvidas', 'Divisão 4 e 8, o título acompanha a rolagem', p.duvidas(''))}
${padrao('Topo de página interna', 'Caminho, título e linha de apoio', p.topo([['Início', './'], ['Seguros']], 'Tipos de seguro e o que cada um cobre', 'São 16 seguros para pessoas, empresas e profissionais.').replace(/h1>/g, 'h2>'))}
${padrao('Topo de seguro', 'A foto ocupa a coluna e a folha encaixa na borda', p.topoSeguro('./', p.seguros.find((s) => s.slug === 'seguro-viagem')).replace(/<(\/?)h1>/g, '<$1h3>').replace('href="#cotacao"', 'href="./#cotacao"').replace('href="#coberturas"', 'href="./seguros/seguro-viagem/#coberturas"'))}
${padrao('Rodapé', 'Os contatos entram quando chegarem os dados reais', '')}
</div>
</main>
${p.rodape('./')}
${p.menu('./')}
<div class="sg-sobreposta" aria-hidden="true"><div class="container"><div class="grade">${colunas}</div></div></div>
<script src="componentes.js"></script>
<script src="ferramentas/style-guide.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(p.RAIZ, 'style-guide.html'), pagina);

// ── DESIGN.md ──
const maior = (t) => (valor(t).startsWith('clamp') ? px(t)[1] + 'px' : valor(t));
fs.writeFileSync(path.join(p.RAIZ, 'DESIGN.md'), `---
name: MS Corretora de Seguros
description: Gerado por ferramentas/gerar-style-guide.cjs a partir de styles/tokens.css. Não editar à mão.
colors:
${CORES.flatMap(([, i]) => i.map(([t]) => t)).concat('texto-no-escuro').map((t) => `  ${t}: "${hex(t)}"`).join('\n')}
typography:
${Object.entries(FAMILIA).map(([t, [f, w, l, e]]) => `  ${t}:\n    fontFamily: ${f}\n    fontSize: ${maior(`fs-${t}`)}\n    fontWeight: ${w}\n    lineHeight: ${l}\n    letterSpacing: ${e}em`).join('\n')}
rounded:
${['raio-p', 'raio', 'canto-folha', 'canto-foto'].map((t) => `  ${t}: ${maior(t)}`).join('\n')}
spacing:
${ESPACOS.map(([t]) => `  ${t}: ${maior(t)}`).join('\n')}
components:
  button-primary:
    backgroundColor: "{colors.marinho}"
    textColor: "{colors.branco}"
    rounded: "{rounded.raio}"
    padding: 12px 20px
  button-primary-hover:
    backgroundColor: "${hex('marinho-hover')}"
    textColor: "{colors.branco}"
  input:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.marinho}"
    rounded: "{rounded.raio}"
  option-selected:
    backgroundColor: "{colors.marca-texto}"
    textColor: "{colors.marinho}"
---

## Overview
A pessoa diz o que quer proteger e vê o que o seguro cobre. Caráter claro, próximo e exato. O mundo é o balcão de atendimento, a apólice e o marca-texto.

## Colors
Marinho no logo, nos textos e nas ações. Laranja só em detalhes, nunca em texto. Marca-texto só no item escolhido e na cobertura aberta. Branco e papel alternam nas seções; fundo marinho só na cotação.

## Typography
Títulos h1 a h3 em STIX Two Text 500. O resto em Public Sans 400, 500 e 600. Os tamanhos são fluidos entre 360 e 1440px; os valores acima são os do desktop.

## Layout
Grid de 12 colunas de 72px com 32px entre elas em 1440px, 8 colunas no tablet e 4 com 16px no celular (troca em 768 e 1024px). Container de 1216px em toda a página, com 112px de margem em 1440px; textos longos em 680px. Todo bloco ocupa um número inteiro de colunas (col-N e tab-N). Seções com space-section em cima e embaixo, space-block entre o título e o conteúdo, e line entre seções com o mesmo fundo.

## Elevation & Depth
sombra-folha na folha da apólice e na lista do menu suspenso. sombra-botao só no hover do botão principal, que sobe 3px e clareia. O secundário faz o mesmo com sombra-botao-leve. O resto se separa por fios de 1px.

## Shapes
Raio de 6px em controles. O canto grande no alto à direita, da folha e das fotos, repete o "m" do logo.

## Components
Estilos em styles/componentes.css e styles/secoes.css, HTML em ferramentas/partes.cjs, comportamento em componentes.js. Todos os estados estão em style-guide.html.

## Do's and Don'ts
- Usar só os tokens de styles/tokens.css.
- Um ponto focal por seção e um botão principal por tela.
- Não usar travessão, exclamação, gradiente, cartão dentro de cartão nem promessa sem confirmação.
`);
console.log('style-guide.html e DESIGN.md gerados');

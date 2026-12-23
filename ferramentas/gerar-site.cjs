// Gera todas as páginas e o sitemap a partir de dados/ e ferramentas/partes.cjs
//   node ferramentas/gerar-site.cjs
// Textos: dados/seguros.json e dados/sinistro.json. Telefones: dados/seguradoras.json. Contatos: dados/empresa.json.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const p = require('./partes.cjs');
const ps = require('./partes-sinistro.cjs');
const pb = require('./partes-blog.cjs');

const SITE = 'https://mscorretoraseguros.com.br';
const NOME = 'MS Corretora de Seguros';
const { empresa, esc } = p;

// decide o layout das cenas antes da primeira pintura. O netlify.toml só libera este trecho pelo hash dele
const SCRIPT_INICIAL = 'document.documentElement.classList.add("js", "movimento")';
const hashInicial = `sha256-${crypto.createHash('sha256').update(SCRIPT_INICIAL).digest('base64')}`;
if (!fs.readFileSync(path.join(p.RAIZ, 'netlify.toml'), 'utf8').includes(hashInicial)) throw new Error(`Atualizar o Content-Security-Policy do netlify.toml com '${hashInicial}'`);

// estatísticas de visita: chave pública do site no painel app.trackik.com.br
const TRACKIK = '<script src="https://analytics-hub-production-9abd.up.railway.app/t.js" data-key="pk_pyw-uOYP2ES1_c8K7O2m8vyAP3lbyWy_" defer></script>';

/* ===== DADOS ESTRUTURADOS ===== */
const EMPRESA = { '@type': 'InsuranceAgency', '@id': `${SITE}/#empresa`, name: NOME, url: `${SITE}/` };
const empresaCompleta = () => ({
  ...EMPRESA,
  alternateName: 'MS Corretora',
  logo: { '@type': 'ImageObject', url: `${SITE}/icons/icon-512.png?v=2`, width: 512, height: 512 },
  image: `${SITE}/assets/og-corretora.jpg`,
  description: 'Corretora de seguros com sede em Recife (PE) e atendimento em todo o Brasil, há mais de 15 anos no mercado. Compara propostas de várias seguradoras para pessoas, empresas e profissionais.',
  identifier: { '@type': 'PropertyValue', propertyID: 'SUSEP', value: '202093510' },
  address: { '@type': 'PostalAddress', ...(empresa.endereco && { streetAddress: empresa.endereco }), addressLocality: 'Recife', addressRegion: 'PE', addressCountry: 'BR' },
  areaServed: { '@type': 'Country', name: 'Brasil' },
  knowsAbout: p.seguros.map((s) => s.nome),
  ...(empresa.whatsapp && { telephone: `+${empresa.whatsapp}` }),
  ...(empresa.email && { email: empresa.email }),
  ...(empresa.razaoSocial && { legalName: empresa.razaoSocial }),
  ...(empresa.instagram && { sameAs: [`https://www.instagram.com/${empresa.instagram}/`] })
});
const trilha = (url, itens) => ({
  '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
  itemListElement: itens.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item: item || url }))
});

/* ===== MODELO DE PÁGINA ===== */
function pagina({ endereco, titulo, descricao, og = 'og-corretora', ogAlt, corpo, tipo = 'WebPage', grafo = [], caminho, erro, menu = true, atual, cotar, artigo }) {
  const url = SITE + endereco;
  const completo = `${titulo} | ${NOME}`;
  const web = { '@type': tipo, '@id': `${url}#webpage`, url, name: completo, description: descricao, inLanguage: 'pt-BR', isPartOf: { '@id': `${SITE}/#site` }, about: { '@id': `${SITE}/#empresa` }, ...(caminho && { breadcrumb: { '@id': `${url}#breadcrumb` } }) };
  const jsonld = { '@context': 'https://schema.org', '@graph': [...(endereco === '/' ? [] : [EMPRESA]), web, ...(caminho ? [trilha(url, caminho)] : []), ...grafo] };
  const metas = erro ? '<meta name="robots" content="noindex">' : `<meta name="description" content="${esc(descricao)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${artigo ? 'article' : 'website'}">${artigo ? `\n<meta property="article:published_time" content="${artigo.publicado}">\n<meta property="article:modified_time" content="${artigo.atualizado}">` : ''}
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${NOME}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(titulo)} | MS Corretora">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:image" content="${SITE}/assets/${og}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt || NOME)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title>${esc(completo)}</title>
${metas}
<meta name="theme-color" content="#eff1f5">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48">
<link rel="icon" href="/icons/favicon-96.png" type="image/png" sizes="96x96">
<link rel="icon" href="/icons/favicon.svg?v=2" type="image/svg+xml">
<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png?v=2">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/stix-two-text.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/public-sans.woff2" as="font" type="font/woff2" crossorigin>
<script>${SCRIPT_INICIAL}</script>
${['tokens', 'base', 'componentes', 'secoes'].map((f) => `<link rel="stylesheet" href="/styles/${f}.css">`).join('\n')}
${erro ? '' : ['lenis', 'gsap', 'ScrollTrigger', 'SplitText'].map((f) => `<script src="/vendor/${f}.min.js" defer></script>\n`).join('')}<script src="/componentes.js" defer></script>
<script src="/site.js" defer></script>
${TRACKIK}
</head>
<body${menu ? '' : ' class="fundo-papel"'}${empresa.whatsapp ? ` data-whatsapp="${empresa.whatsapp}"` : ''}>
<a class="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>
${menu ? `${p.avisoCookies('/')}\n` : ''}<header class="topo-site fundo-papel"><div class="container">${menu ? p.navegacao('/', atual, cotar) : `<div class="nav"><a class="logo" href="/">${p.LOGO}</a></div>`}</div></header>
<main id="conteudo">
${corpo}
</main>
${menu ? `${p.rodape('/')}\n${p.menu('/', cotar)}\n${empresa.whatsapp ? `${p.atendimento('/')}\n` : ''}` : ''}</body>
</html>
`;
}

/* ===== PÁGINAS ===== */
const listaSeguros = (url) => ({
  '@type': 'ItemList', '@id': `${url}#lista`,
  itemListElement: p.seguros.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.nome, url: `${SITE}/${p.enderecoDe(s.slug)}` }))
});

const inicio = () => pagina({
  endereco: '/',
  titulo: 'Corretora de seguros em Recife',
  descricao: 'Corretora de seguros em Recife que atende todo o Brasil. Compare propostas de auto, vida, residencial, empresarial, D&O e RC para médicos. SUSEP 202093510.',
  ogAlt: 'MS Corretora de Seguros: saiba o que o seguro cobre antes de assinar',
  grafo: [empresaCompleta(), { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: NOME, alternateName: 'MS Corretora', inLanguage: 'pt-BR', publisher: { '@id': `${SITE}/#empresa` } }],
  corpo: [p.hero('/'), p.seguradoras('/'), p.indice('/'), p.sobre(), p.comoFunciona(), ps.chamadaSinistro('/'), p.cotacao('/'), p.duvidas('/')].join('\n')
});

const produtos = () => pagina({
    endereco: '/produtos.html',
    titulo: 'Tipos de seguro para pessoas, empresas e profissionais',
    descricao: 'Auto, vida, residencial, fiança, condomínio, frota, empresarial, garantia e RC para médicos, além de consórcio Porto e plano de saúde empresarial.',
    og: 'og-seguros', ogAlt: 'Tipos de seguro da MS Corretora', tipo: 'CollectionPage', atual: 'Seguros',
    caminho: [['Início', `${SITE}/`], ['Seguros']],
    grafo: [listaSeguros(`${SITE}/produtos.html`)],
    corpo: [
      p.topo([['Início', '/'], ['Seguros']], 'Tipos de seguro e o que cada um cobre', 'São 16 seguros, mais o consórcio da Porto e o plano de saúde empresarial. Abra cada um para ver o que inclui, o que fica de fora e o que forma o preço.'),
      p.vitrine('/'),
      p.chamadaFinal('Não achou o seguro que procura?', 'A MS também faz seguro de caminhão, eventos, obras, equipamentos, cyber e rural, entre outros.', '/outros-seguros/', 'Ver outros seguros')
    ].join('\n')
  });

const outros = () => {
  const url = `${SITE}/outros-seguros/`;
  const grupos = JSON.parse(fs.readFileSync(path.join(p.RAIZ, 'dados/outros-seguros.json'), 'utf8'));
  return pagina({
    endereco: '/outros-seguros/', atual: 'Seguros',
    titulo: 'Outros seguros: caminhão, eventos, cyber e rural',
    descricao: 'Seguro de caminhão, táxi, Carta Verde, eventos, cyber, obras, máquinas, placas solares, vida em grupo e rural. Veja para que serve cada um.',
    og: 'og-seguros', ogAlt: 'Outros seguros da MS Corretora', tipo: 'CollectionPage',
    caminho: [['Início', `${SITE}/`], ['Seguros', `${SITE}/produtos.html`], ['Outros seguros']],
    grafo: [{ '@type': 'ItemList', '@id': `${url}#lista`, itemListElement: grupos.flatMap((g) => g.itens).map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.nome, url: `${url}#${i.id}` })) }],
    corpo: [
      p.topo([['Início', '/'], ['Seguros', '/produtos.html'], ['Outros seguros']], 'Outros seguros que a MS também faz', 'Veja para que serve cada um. Ao tocar no seguro, o WhatsApp abre com o pedido pronto.'),
      p.outrosSeguros(grupos),
      p.chamadaFinal('Seu caso não está na lista?', 'Conte o que você precisa proteger e um consultor verifica as opções nas seguradoras.', p.linkWhatsApp('Olá, vim pelo site e procuro um seguro que não está na lista'), 'Falar com um consultor')
    ].join('\n')
  });
};

const seguro = (s) => {
  const endereco = `/${p.enderecoDe(s.slug)}`;
  const url = SITE + endereco;
  return pagina({
    endereco, titulo: s.titulo, descricao: s.descricao, og: 'og-seguros', ogAlt: `${s.nome} na MS Corretora`, atual: s.menu || 'Seguros', cotar: '#cotacao',
    caminho: [['Início', `${SITE}/`], ['Seguros', `${SITE}/produtos.html`], [s.chamada]],
    grafo: [{
      '@type': 'Service', '@id': `${url}#servico`, name: s.nome, serviceType: s.tipo || 'Seguro', url, description: s.descricao,
      provider: { '@id': `${SITE}/#empresa` }, areaServed: { '@type': 'Country', name: 'Brasil' }
    }],
    corpo: [
      p.topoSeguro('/', s), s.usos && p.usosConsorcio(s), p.coberturasSeguro(s), p.precoSeguro(s), s.extra && p.extraSeguro(s), p.antesSeguro('/', s),
      p.cotacao('/', 'f', '', s.slug),
      p.duvidas('/', s.faq.map((f) => [f.p, f.r]), `Dúvidas sobre o ${s.chamadaFrase || s.chamada}`, '#cotacao', [5, 7]),
      p.relacionados('/', s)
    ].filter(Boolean).join('\n')
  });
};

const sinistro = () => {
  const url = `${SITE}/sinistro/`;
  return pagina({
    endereco: '/sinistro/', atual: 'Sinistro',
    titulo: 'Sinistro: o que fazer e telefones das seguradoras',
    descricao: 'Bateu o carro, foi roubado ou recebeu uma reclamação? Veja os primeiros passos, os documentos, os prazos da lei e os telefones das seguradoras.',
    ogAlt: 'Como acionar o seguro com a MS Corretora',
    caminho: [['Início', `${SITE}/`], ['Sinistro']],
    grafo: [{
      '@type': 'Service', '@id': `${url}#servico`, name: 'Acompanhamento de sinistro', serviceType: 'Acompanhamento de sinistro', url,
      provider: { '@id': `${SITE}/#empresa` }, areaServed: { '@type': 'Country', name: 'Brasil' }
    }],
    corpo: [
      p.topo([['Início', '/'], ['Sinistro']], 'Sinistro: o que fazer agora', 'A MS atende a qualquer hora e acompanha o seu caso até o fim. Escolha o que aconteceu e siga os passos.', `${ps.avisarMS('Olá, preciso de ajuda com um sinistro', 'Falar com a MS agora')}<a class="link" href="#telefones">Telefones das seguradoras${p.SETA}</a>`),
      ps.situacoes(), ps.telefones('/'), ps.quemFaz(), ps.prazos(), ps.negado(),
      p.duvidas('/', p.sinistro.duvidas.map((f) => [f.p, f.r]), 'Dúvidas sobre sinistro')
    ].join('\n')
  });
};

const privacidade = () => pagina({
  endereco: '/privacidade.html',
  titulo: 'Política de Privacidade',
  descricao: 'Quais dados a MS Corretora de Seguros recebe pelo site, para que usa, com quem compartilha e como exercer os direitos previstos na LGPD.',
  caminho: [['Início', `${SITE}/`], ['Política de Privacidade']],
  corpo: `${p.topo([['Início', '/'], ['Política de Privacidade']], 'Política de Privacidade', 'Quais dados a MS recebe pelo site, por que pede e como você exerce os seus direitos')}
<section class="secao"><div class="container"><div class="texto-longo">${textoPrivacidade()}</div></div></section>`
});

function textoPrivacidade() {
  const identificacao = [empresa.razaoSocial, empresa.cnpj && `CNPJ ${empresa.cnpj}`].filter(Boolean).join(', ');
  const canais = [empresa.email && `pelo e-mail <a class="link-texto" href="mailto:${empresa.email}">${empresa.email}</a>`, empresa.whatsapp ? `pelo <a class="link-texto" href="${p.linkWhatsApp('Olá, tenho uma dúvida sobre privacidade')}" target="_blank" rel="noopener">WhatsApp da MS</a>` : 'pelo <a class="link-texto" href="/#cotacao">formulário de contato</a>'].filter(Boolean).join(' ou ');
  return fs.readFileSync(path.join(p.RAIZ, 'dados/privacidade.html'), 'utf8')
    .replace('{{identificacao}}', identificacao ? ` (${esc(identificacao)})` : '')
    .replace('{{endereco}}', empresa.endereco ? `${esc(empresa.endereco)}, ` : '')
    .replace('{{canais}}', canais);
}

const erro404 = () => pagina({
  endereco: '/404.html', titulo: 'Página não encontrada', erro: true,
  corpo: `${p.topo(null, 'Página não encontrada', 'O endereço não existe ou mudou de lugar. Veja se o que você procura está aqui embaixo.', '<a class="btn" href="/">Voltar ao início</a><a class="link" href="/produtos.html">Ver todos os seguros' + p.SETA + '</a>')}
<section class="secao"><div class="container grade"><div class="col-4 cabecalho"><h2>Mais procurados</h2></div><ul class="col-8">${['seguro-auto', 'seguro-de-vida', 'seguro-residencial', 'seguro-responsabilidade-civil-medicos-dentistas'].map((s) => p.linha('/', s, p.resumoDe(s))).join('')}</ul></div></section>`
});

const erro503 = () => pagina({
  endereco: '/503.html', titulo: 'Site em manutenção', erro: true, menu: false,
  corpo: p.topo(null, 'Site em manutenção', `O site está em atualização e volta em breve.${empresa.whatsapp ? ' O atendimento pelo WhatsApp continua normal.' : ''}`, empresa.whatsapp ? `<a class="btn" href="${p.linkWhatsApp('Olá, vim pelo site da MS')}" target="_blank" rel="noopener">Falar no WhatsApp</a>` : '')
});

const blog = () => {
  const url = `${SITE}/blog/`;
  return pagina({
    endereco: '/blog/', tipo: 'CollectionPage',
    titulo: 'Blog: dúvidas sobre seguros explicadas',
    descricao: 'Artigos curtos da MS Corretora sobre as dúvidas mais comuns de quem contrata seguro: RC para médicos e dentistas, seguro auto, fiança, condomínio e plano de saúde empresarial.',
    caminho: [['Início', `${SITE}/`], ['Blog']],
    grafo: [{ '@type': 'Blog', '@id': `${url}#blog`, name: `Blog da ${NOME}`, url, inLanguage: 'pt-BR', publisher: { '@id': `${SITE}/#empresa` }, blogPost: pb.artigos.map((a) => ({ '@id': `${SITE}/${pb.enderecoArtigo(a)}#artigo` })) }],
    corpo: [
      p.topo([['Início', '/'], ['Blog']], 'Dúvidas sobre seguros, explicadas', 'Artigos curtos sobre o que mais perguntam à MS, com as regras da SUSEP e das seguradoras citadas na fonte.'),
      pb.listaArtigos('/')
    ].join('\n')
  });
};

const artigoBlog = (a) => {
  const endereco = `/${pb.enderecoArtigo(a)}`;
  const url = SITE + endereco;
  return pagina({
    endereco, titulo: a.titulo, descricao: a.descricao, artigo: a, cotar: `/${p.enderecoDe(a.seguro)}#cotacao`,
    caminho: [['Início', `${SITE}/`], ['Blog', `${SITE}/blog/`], [a.titulo]],
    grafo: [{
      '@type': 'BlogPosting', '@id': `${url}#artigo`, headline: a.h1, description: a.descricao, url, inLanguage: 'pt-BR',
      datePublished: a.publicado, dateModified: a.atualizado, image: a.capa ? `${SITE}/${a.capa.imagem}-1600.webp` : `${SITE}/assets/og-corretora.jpg`,
      isPartOf: { '@id': `${SITE}/blog/#blog` }, mainEntityOfPage: { '@id': `${url}#webpage` },
      author: { '@id': `${SITE}/#empresa` }, publisher: { '@id': `${SITE}/#empresa` },
      about: { '@id': `${SITE}/${p.enderecoDe(a.seguro)}#servico` }
    }],
    corpo: [pb.topoArtigo('/', a), pb.textoArtigo('/', a), pb.veja('/', a)].join('\n')
  });
};

/* ===== GRAVAÇÃO ===== */
const ARQUIVOS = [
  ['index.html', '/', inicio()],
  ['produtos.html', '/produtos.html', produtos()],
  ['outros-seguros/index.html', '/outros-seguros/', outros()],
  ['sinistro/index.html', '/sinistro/', sinistro()],
  ...p.seguros.map((s) => [`${p.enderecoDe(s.slug)}index.html`, `/${p.enderecoDe(s.slug)}`, seguro(s)]),
  ['blog/index.html', '/blog/', blog()],
  ...pb.artigos.map((a) => [`${pb.enderecoArtigo(a)}index.html`, `/${pb.enderecoArtigo(a)}`, artigoBlog(a)]),
  ['privacidade.html', '/privacidade.html', privacidade()],
  ['404.html', null, erro404()],
  ['503.html', null, erro503()]
];
ARQUIVOS.forEach(([arquivo, , html]) => {
  fs.mkdirSync(path.dirname(path.join(p.RAIZ, arquivo)), { recursive: true });
  fs.writeFileSync(path.join(p.RAIZ, arquivo), html);
});

/* ===== SITEMAP: a data só muda quando o texto da página muda ===== */
const ARQ_DATAS = path.join(p.RAIZ, 'dados/sitemap-datas.json');
const datas = fs.existsSync(ARQ_DATAS) ? JSON.parse(fs.readFileSync(ARQ_DATAS, 'utf8')) : {};
const hoje = new Date().toLocaleDateString('sv-SE');
const publicas = ARQUIVOS.filter(([, endereco]) => endereco).map(([, endereco, html]) => {
  const url = SITE + endereco;
  const texto = html.match(/<main[\s\S]*<\/main>/)[0].replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const hash = crypto.createHash('sha1').update(texto).digest('hex');
  if (datas[url]?.hash !== hash) datas[url] = { hash, lastmod: hoje };
  return url;
});
fs.writeFileSync(ARQ_DATAS, JSON.stringify(Object.fromEntries(publicas.map((u) => [u, datas[u]])), null, 2) + '\n');
fs.writeFileSync(path.join(p.RAIZ, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicas.map((u) => `  <url><loc>${u}</loc><lastmod>${datas[u].lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);

console.log(`${ARQUIVOS.length} páginas geradas, ${publicas.length} no sitemap`);
const faltam = Object.keys(empresa).filter((k) => !empresa[k]);
if (faltam.length) console.log(`Preencher em dados/empresa.json: ${faltam.join(', ')}${empresa.whatsapp ? '' : '\nATENÇÃO: sem o WhatsApp o formulário não envia. Não publicar ainda.'}`);

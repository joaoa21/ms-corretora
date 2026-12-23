// Seções do blog. Artigos em dados/blog.json
// No corpo: "## " abre um subtítulo, "- " é item de lista, **negrito** e [texto](endereço) viram marcação.
const fs = require('fs');
const path = require('path');
const p = require('./partes.cjs');
const { esc } = p;

const artigos = JSON.parse(fs.readFileSync(path.join(p.RAIZ, 'dados/blog.json'), 'utf8'))
  .sort((a, b) => b.publicado.localeCompare(a.publicado));
const enderecoArtigo = (a) => `blog/${a.slug}/`;

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dataBR = (iso) => { const [a, m, d] = iso.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
const data = (iso) => `<time class="nb" datetime="${iso}">${dataBR(iso)}</time>`;

const linkTexto = (t, h) => `<a class="link-texto" href="${h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
const marcacao = (t) => esc(t)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[(.+?)\]\((.+?)\)/g, (_, t, h) => linkTexto(t, h));

// palavra curta não fica sozinha no fim da linha de um título
const colarCurtas = (t) => t.replace(/ (a|o|e|ou|de|da|do|em|no|na|para) /gi, ' $1&nbsp;');

// itens "- " seguidos viram uma lista só
const corpo = (linhas) => linhas.reduce((html, l, i) => {
  if (l.startsWith('## ')) return `${html}<h2>${colarCurtas(marcacao(l.slice(3)))}</h2>`;
  if (!l.startsWith('- ')) return `${html}<p>${marcacao(l)}</p>`;
  const abre = !linhas[i - 1]?.startsWith('- ') ? '<ul>' : '';
  const fecha = !linhas[i + 1]?.startsWith('- ') ? '</ul>' : '';
  return `${html}${abre}<li>${marcacao(l.slice(2))}</li>${fecha}`;
}, '');

const assinatura = (a) => `<p class="small">Equipe MS Corretora · ${a.atualizado !== a.publicado ? `atualizado em ${data(a.atualizado)}` : `publicado em ${data(a.publicado)}`}</p>`;

const itemArtigo = (raiz, a) => `<li><a class="linha" href="${raiz}${enderecoArtigo(a)}"><strong>${esc(a.titulo)}</strong><span class="small">${esc(a.resumo)} ${data(a.publicado)}</span>${p.SETA}</a></li>`;

const listaArtigos = (raiz) => `<section class="secao"><div class="container grade">
  <div class="col-4 cabecalho"><h2>Artigos</h2></div>
  <ul class="col-8">${artigos.map((a) => itemArtigo(raiz, a)).join('')}</ul>
</div></section>`;

const topoArtigo = (raiz, a) => p.topo([['Início', raiz], ['Blog', `${raiz}blog/`], [esc(a.titulo)]], colarCurtas(esc(a.h1)), esc(a.lead), assinatura(a));

// capa em paisagem, gerada da foto original nas larguras 800, 1200 e 1600
const capa = (raiz, { imagem, alt }) => {
  const c = `${raiz}${imagem}`;
  return `<figure class="artigo-capa"><img srcset="${c}-800.webp 800w, ${c}-1200.webp 1200w, ${c}-1600.webp 1600w" src="${c}-1200.webp" sizes="(min-width: 1024px) 800px, calc(100vw - 48px)" width="1600" height="900" alt="${esc(alt)}" fetchpriority="high"></figure>`;
};

const textoArtigo = (raiz, a) => {
  const s = p.doSeguro(a.seguro);
  return `<section class="secao secao--capa"><div class="container grade artigo">
  ${a.capa ? capa(raiz, a.capa) : ''}
  <div class="col-8 texto-longo">${corpo(a.corpo)}
    <h2>Fontes</h2>
    <ul class="small">${a.fontes.map(([t, h]) => `<li>${linkTexto(esc(t), h)}</li>`).join('')}</ul>
  </div>
  <aside class="col-4 fixo" aria-label="Seguro relacionado"><div class="folha artigo-seguro">
    <p class="small">Seguro deste artigo</p>
    <p class="h4">${esc(s.chamada)}</p>
    <p class="small">${esc(s.lead)}</p>
    <div class="acoes"><a class="btn" href="${raiz}${p.enderecoDe(a.seguro)}#cotacao">Pedir cotação</a><a class="link" href="${raiz}${p.enderecoDe(a.seguro)}">Ver o seguro${p.SETA}</a></div>
  </div></aside>
</div></section>`;
};

// o seguro do artigo primeiro, depois os outros artigos
const veja = (raiz, a) => `<section class="secao"><div class="container grade">
  <div class="col-4 cabecalho"><h2>Veja também</h2><p><a class="link-texto" href="${raiz}blog/">Todos os artigos</a></p></div>
  <ul class="col-8">${p.linha(raiz, a.seguro, p.resumoDe(a.seguro))}${artigos.filter((o) => o !== a).slice(0, 3).map((o) => itemArtigo(raiz, o)).join('')}</ul>
</div></section>`;

module.exports = { artigos, enderecoArtigo, listaArtigos, topoArtigo, textoArtigo, veja };

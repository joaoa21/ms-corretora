// Tarefas da montagem do site:
// - confere se o Content-Security-Policy do netlify.toml libera o script inicial das páginas
// - escreve o DESIGN.md a partir dos tokens
// - gera o sitemap.xml; a data de cada página só muda quando o texto dela muda (src/dados/sitemap-datas.json)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { designMd } from './tokens.js';

const RAIZ = process.cwd();
const SITE = 'https://mscorretoraseguros.com.br';
const SCRIPT_INICIAL = 'document.documentElement.classList.add("js", "movimento")';
const lerJson = (arquivo) => JSON.parse(fs.readFileSync(path.join(RAIZ, arquivo), 'utf8'));

// páginas do sitemap, na ordem do arquivo
function enderecos() {
  const seguros = lerJson('src/dados/seguros.json').map((s) => `/${s.endereco || `seguros/${s.slug}/`}`);
  const pasta = path.join(RAIZ, 'src/content/blog');
  const artigos = fs.readdirSync(pasta).filter((f) => f.endsWith('.md'))
    .map((f) => ({ slug: f.slice(0, -3), publicado: fs.readFileSync(path.join(pasta, f), 'utf8').match(/^publicado: "?([\d-]+)"?$/m)[1] }))
    .sort((a, b) => b.publicado.localeCompare(a.publicado))
    .map((a) => `/blog/${a.slug}/`);
  return ['/', '/produtos.html', '/outros-seguros/', '/sinistro/', ...seguros, '/blog/', ...artigos, '/privacidade.html'];
}

const arquivoDe = (endereco) => (endereco.endsWith('/') ? `${endereco}index.html` : endereco).slice(1);

function sitemap(dist) {
  const ARQ_DATAS = path.join(RAIZ, 'src/dados/sitemap-datas.json');
  const datas = fs.existsSync(ARQ_DATAS) ? JSON.parse(fs.readFileSync(ARQ_DATAS, 'utf8')) : {};
  const hoje = new Date().toLocaleDateString('sv-SE');
  const urls = enderecos().map((endereco) => {
    const url = SITE + endereco;
    const html = fs.readFileSync(path.join(dist, arquivoDe(endereco)), 'utf8');
    const texto = html.match(/<main[\s\S]*<\/main>/)[0].replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const hash = crypto.createHash('sha1').update(texto).digest('hex');
    if (datas[url]?.hash !== hash) datas[url] = { hash, lastmod: hoje };
    return url;
  });
  fs.writeFileSync(ARQ_DATAS, JSON.stringify(Object.fromEntries(urls.map((u) => [u, datas[u]])), null, 2) + '\n');
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${datas[u].lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
  return urls.length;
}

export default function publicacao() {
  return {
    name: 'ms-publicacao',
    hooks: {
      'astro:config:setup': () => {
        const hash = `sha256-${crypto.createHash('sha256').update(SCRIPT_INICIAL).digest('base64')}`;
        if (!fs.readFileSync(path.join(RAIZ, 'netlify.toml'), 'utf8').includes(hash)) throw new Error(`Atualizar o Content-Security-Policy do netlify.toml com '${hash}'`);
      },
      'astro:build:start': () => {
        fs.writeFileSync(path.join(RAIZ, 'DESIGN.md'), designMd());
      },
      'astro:build:done': ({ dir, logger }) => {
        const n = sitemap(fileURLToPath(dir));
        logger.info(`sitemap.xml com ${n} páginas`);
        const empresa = lerJson('src/dados/empresa.json');
        const faltam = Object.keys(empresa).filter((k) => !empresa[k]);
        if (faltam.length) logger.warn(`Preencher em src/dados/empresa.json: ${faltam.join(', ')}`);
      }
    }
  };
}

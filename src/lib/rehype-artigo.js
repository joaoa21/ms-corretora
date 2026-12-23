// Ajusta o HTML dos artigos ao padrão do site:
// links com a classe link-texto (os externos abrem em outra aba) e
// palavra curta presa à seguinte nos subtítulos, para não sobrar sozinha no fim da linha
// Roda depois do rehypeHeadingIds (astro.config.mjs), para o id do subtítulo sair do texto original
const CURTAS = / (a|o|e|ou|de|da|do|em|no|na|para) /gi;

function visitar(no, fn) {
  fn(no);
  (no.children || []).forEach((filho) => visitar(filho, fn));
}

export default function rehypeArtigo() {
  return (arvore) => visitar(arvore, (no) => {
    if (no.type !== 'element') return;
    if (no.tagName === 'a') {
      const href = String(no.properties.href || '');
      no.properties = { className: ['link-texto'], href, ...(href.startsWith('http') && { target: '_blank', rel: ['noopener'] }) };
    }
    if (no.tagName !== 'h2') return;
    visitar(no, (t) => { if (t.type === 'text') t.value = t.value.replace(CURTAS, ' $1\u00a0'); });
  });
}

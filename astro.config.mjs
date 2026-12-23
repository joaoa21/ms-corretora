// Site estático: npm run build gera a pasta dist/, que o Netlify publica
import { defineConfig } from 'astro/config';
import { rehypeHeadingIds } from '@astrojs/markdown-remark';
import rehypeArtigo from './src/lib/rehype-artigo.js';
import publicacao from './src/lib/publicacao.js';

export default defineConfig({
  site: 'https://mscorretoraseguros.com.br',
  // produtos.astro vira produtos.html e pasta/index.astro vira pasta/index.html, como os endereços de sempre
  build: { format: 'preserve' },
  trailingSlash: 'ignore',
  markdown: { smartypants: false, rehypePlugins: [rehypeHeadingIds, rehypeArtigo] },
  // mantém os espaços entre as tags como estão nos componentes
  compressHTML: false,
  integrations: [publicacao()],
  devToolbar: { enabled: false }
});

// Artigos do blog: um arquivo Markdown por artigo em src/content/blog/
// No corpo, "## " abre um subtítulo, "- " é item de lista, **negrito** e [texto](endereço) viram link
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    titulo: z.string(),
    h1: z.string(),
    descricao: z.string(),
    lead: z.string(),
    resumo: z.string(),
    seguro: z.string(),
    publicado: data,
    atualizado: data,
    capa: z.object({ imagem: z.string(), alt: z.string() }).optional(),
    fontes: z.array(z.tuple([z.string(), z.string()]))
  })
});

export const collections = { blog };

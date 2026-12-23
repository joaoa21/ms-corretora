import { getCollection } from 'astro:content';

// mais novo primeiro
export const listarArtigos = async () => (await getCollection('blog')).sort((a, b) => b.data.publicado.localeCompare(a.data.publicado));
export const enderecoArtigo = (a) => `blog/${a.id}/`;

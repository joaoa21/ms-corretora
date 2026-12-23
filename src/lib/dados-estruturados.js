// Dados estruturados (JSON-LD) comuns às páginas
import { SITE, NOME, empresa, seguros } from './site.js';

export const EMPRESA = { '@type': 'InsuranceAgency', '@id': `${SITE}/#empresa`, name: NOME, url: `${SITE}/` };

export const empresaCompleta = () => ({
  ...EMPRESA,
  alternateName: 'MS Corretora',
  logo: { '@type': 'ImageObject', url: `${SITE}/icons/icon-512.png?v=2`, width: 512, height: 512 },
  image: `${SITE}/assets/og-corretora.jpg`,
  description: 'Corretora de seguros com sede em Recife (PE) e atendimento em todo o Brasil, há mais de 15 anos no mercado. Compara propostas de várias seguradoras para pessoas, empresas e profissionais.',
  identifier: { '@type': 'PropertyValue', propertyID: 'SUSEP', value: '202093510' },
  address: { '@type': 'PostalAddress', ...(empresa.endereco && { streetAddress: empresa.endereco }), addressLocality: 'Recife', addressRegion: 'PE', addressCountry: 'BR' },
  areaServed: { '@type': 'Country', name: 'Brasil' },
  knowsAbout: seguros.map((s) => s.nome),
  ...(empresa.whatsapp && { telephone: `+${empresa.whatsapp}` }),
  ...(empresa.email && { email: empresa.email }),
  ...(empresa.razaoSocial && { legalName: empresa.razaoSocial }),
  ...(empresa.instagram && { sameAs: [`https://www.instagram.com/${empresa.instagram}/`] })
});

export const trilha = (url, itens) => ({
  '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
  itemListElement: itens.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item: item || url }))
});

// serviço oferecido em uma página
export const servico = (url, nome, extra = {}) => ({
  '@type': 'Service', '@id': `${url}#servico`, name: nome, ...extra,
  provider: { '@id': `${SITE}/#empresa` }, areaServed: { '@type': 'Country', name: 'Brasil' }
});

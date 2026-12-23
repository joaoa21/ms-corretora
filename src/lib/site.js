// Dados e funções comuns do site. Textos em src/dados/
import fs from 'node:fs';
import path from 'node:path';
import empresa from '../dados/empresa.json';
import seguros from '../dados/seguros.json';
import seguradorasDados from '../dados/seguradoras.json';
import sinistro from '../dados/sinistro.json';
import logoSvg from '../../public/assets/logo-1.svg?raw';

export const SITE = 'https://mscorretoraseguros.com.br';
export const NOME = 'MS Corretora de Seguros';
export { empresa, seguros, sinistro };
export const { lista: SEGURADORAS, saude: OPERADORAS_SAUDE, conferido: TELEFONES_EM } = seguradorasDados;
export const doSeguro = (slug) => seguros.find((s) => s.slug === slug);
// consórcio e plano de saúde têm endereço próprio
export const enderecoDe = (slug) => doSeguro(slug).endereco || `seguros/${slug}/`;
export const linkWhatsApp = (texto) => `https://wa.me/${empresa.whatsapp}?text=${encodeURIComponent(texto)}`;

// decide o layout das cenas antes da primeira pintura. O netlify.toml só libera este trecho pelo hash dele
export const SCRIPT_INICIAL = 'document.documentElement.classList.add("js", "movimento")';

// ── Ícones: Lucide (lucide.dev), licença ISC ──
export const ICONES = {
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

export const LOGO_PATHS = logoSvg.match(/<(rect|path)[^>]*\/>/g).join('').replace(/ class="cls-1"/g, '');
export const LOGO_ZIGA = `<svg viewBox="0 0 575 185" role="img" aria-label="Ziga" fill="currentColor"><g transform="scale(0.46396)"><polygon points="0 0 0 25.17 0 237.67 25.17 211.45 25.17 25.17 366.82 25.17 366.82 85.88 141.07 312.17 114.55 339.37 327.46 339.37 327.46 312.17 327.46 228.06 301.27 253.99 301.27 312.17 178.26 312.17 391.99 99.46 391.99 25.17 391.99 0 0 0"/><polygon points="366.82 373.57 24.55 373.57 24.55 363.72 301.27 86.8 301.99 86.8 327.46 59.61 64.57 59.61 64.57 86.23 64.57 170.35 90.75 144.42 90.75 86.8 258.83 86.8 0 346.74 0 373.57 0 398.74 391.99 398.74 391.99 373.57 391.99 161.07 366.82 187.29 366.82 373.57"/></g><g fill-rule="evenodd" transform="translate(232,42.5)"><path d="M0,0H92V15L22,85H92V100H0V85L70,15H0Z"/><path d="M112,0H127V100H112Z"/><path d="M171,0H235V15H177.21L162,30.21V69.79L177.21,85H220V61H196V46H235V100H171L147,76V24Z"/><path d="M255,100V24L279,0H319L343,24V100H328V61H270V100Z M270,30.21L285.21,15H312.79L328,30.21V46H270Z"/></g></svg>`;

// ── Fotos ── largura do arquivo maior de cada foto
export const FOTOS = { carro: 934, chaves: 934, familia: 1400, casa: 1400, empresa: 933, consultorio: 933, profissao: 962, condominio: 933, fianca: 1400, frota: 1117, garantia: 1400, moto: 933, aparelhos: 1400, viagem: 933, cargas: 1400, diretores: 1400, saude2: 1400, responsabilidade: 1400 };
export const temRecorte = (nome) => fs.existsSync(path.join(process.cwd(), `public/img/fotos/${nome}-celular.webp`));

// slug: [nome no índice, resumo]
export const INDICE = [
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
export const GRUPOS_FOTO = [['familia', '50% 30%'], ['empresa', '50% 30%'], ['consultorio', '30% 40%']];
// cartões da primeira tela: foco = enquadramento da foto no celular e ao lado da folha
export const ESCOLHAS = [
  { slug: 'seguro-auto', rotulo: 'Meu carro', nome: 'Seguro Auto', icone: 'carro', foto: 'carro', foco: ['50% 42%', '45% 45%'] },
  { slug: 'seguro-de-vida', rotulo: 'Minha família', nome: 'Seguro de Vida', icone: 'familia', foto: 'familia', foco: ['50% 30%', '4% 30%'] },
  { slug: 'seguro-residencial', rotulo: 'Minha casa', nome: 'Seguro Residencial', icone: 'casa', foto: 'casa', foco: ['50% 30%', '45% 30%'] },
  { slug: 'seguro-empresarial', rotulo: 'Minha empresa', nome: 'Seguro Empresarial', icone: 'empresa', foto: 'empresa', foco: ['50% 14%', '50% 30%'] },
  { slug: 'seguro-responsabilidade-civil-medicos-dentistas', rotulo: 'Meu consultório', nome: 'RC para Médicos', icone: 'consultorio', foto: 'consultorio', foco: ['38% 40%', '12% 40%'], espelhar: true },
  { slug: 'seguro-e-o', rotulo: 'Minha profissão', nome: 'RC Profissional', icone: 'profissao', foto: 'profissao', foco: ['50% 22%', '50% 30%'] }
];

export const resumoDe = (slug) => INDICE.flatMap(([, i]) => Object.entries(i)).find(([s]) => s === slug)[1];
export const CONSORCIO = doSeguro('consorcio');

export const PASSOS = [
  ['Conte o que precisa', 'Preencha o formulário ou chame no WhatsApp. Não há compromisso.'],
  ['Compare as propostas', 'Um consultor mostra lado a lado as coberturas e os preços das seguradoras.'],
  ['Assine e receba a apólice', 'A assinatura é digital. Depois, a MS cuida da renovação e ajuda no sinistro.']
];
// Exemplo da cena: o pedido vira três propostas e a escolhida vira a apólice
export const PEDIDO = [['Seguro', 'Seguro Auto'], ['Uso', 'Particular'], ['Garagem', 'Em casa']];
export const PROPOSTAS = [
  ['Proposta A', [['Terceiros', 'R$ 50 mil'], ['Carro reserva', '7 dias'], ['Vidros', 'Não incluso']]],
  ['Proposta B', [['Terceiros', 'R$ 100 mil'], ['Carro reserva', '15 dias'], ['Vidros', 'Incluso']]],
  ['Proposta C', [['Terceiros', 'R$ 100 mil'], ['Carro reserva', '7 dias'], ['Vidros', 'Incluso']]]
];

export const PERGUNTAS = [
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

export const telefone = () => empresa.whatsapp.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');

// ── Textos ──
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const dataBR = (iso) => { const [a, m, d] = iso.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
export const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// palavra curta não fica sozinha no fim da linha de um título
export const colarCurtas = (t) => t.replace(/ (a|o|e|ou|de|da|do|em|no|na|para) /gi, ' $1&nbsp;');

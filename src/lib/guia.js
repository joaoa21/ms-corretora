// Conteúdo do guia de estilo (src/pages/style-guide.astro)
import { FAMILIA } from './tokens.js';

export const TIPOS = [
  ['h1', 'Título da página, um por página', 'Saiba o que o seguro cobre antes de assinar'],
  ['h2', 'Título de seção', 'Corretora de seguros em Recife, para todo o Brasil'],
  ['h3', 'Título de item e da folha', 'Seguro Residencial'],
  ['h4', 'Título de grupo', 'Para você e sua família'],
  ['lead', 'Apoio do título', 'A MS compara propostas de várias seguradoras e explica o que cada uma cobre'],
  ['body', 'Texto corrido, botões e campos', 'A seguradora emite o seguro e paga as indenizações. A corretora trabalha para o cliente: compara as opções, negocia as condições e acompanha o sinistro.'],
  ['small', 'Apoio, ajuda de campo e rodapé', 'Roubo, colisão, danos a terceiros e assistência 24 horas'],
  ['caption', 'Só notas legais', 'Vale o que estiver na apólice contratada']
];
const PESOS = { 400: 'Regular', 500: 'Medium', 600: 'Semi bold' };
export const estilo = (t, tamanho) => `${/^h\d/.test(t) ? 'Heading' : 'Text'} / ${PESOS[FAMILIA[t][1]]} / ${tamanho}`;
export const medidas = (t, tamanho) => `${Math.round(FAMILIA[t][2] * 100)}% / ${+(FAMILIA[t][3] * tamanho).toFixed(2)}px`;

export const DIVISOES = [
  ['Primeira tela e o que forma o preço', 6, 6],
  ['Índice de seguros, dúvidas, antes de contratar e veja também', 4, 8],
  ['Sobre, como funciona, cotação, coberturas, vitrine, sinistro e prazos', 5, 7],
  ['Títulos de seção e de página', 8],
  ['Quadro extra das páginas de seguro e etapas sem movimento', 4, 4, 4],
  ['Rodapé. No tablet, 8 em cima e 5 + 3 embaixo', 4, 5, 3],
  ['Seguradoras', 2, 10],
  ['Telefones das seguradoras', 3, 9]
];
export const LARGURAS = [
  ['320 a 767', 'Celular', '4', 'Uma coluna, blocos curtos centralizados, botão principal na largura toda'],
  ['768 a 1023', 'Tablet', '8', 'Texto volta para a esquerda, foto ao lado da folha'],
  ['1024 a 1279', 'Notebook pequeno', '12', 'Menu completo, blocos lado a lado'],
  ['1280 ou mais', 'Notebook, desktop e telas grandes', '12', 'Layout completo. O conteúdo para em 1216px e só os fundos vão até a borda']
];

export const FORMAS = [
  ['raio-p', 'Detalhes e folha', 'var(--raio-p)'],
  ['raio', 'Botões, campos e cartões', 'var(--raio)'],
  ['canto-folha', 'A folha da apólice', 'var(--raio-p) var(--canto-folha) var(--raio-p) var(--raio-p)'],
  ['canto-foto', 'Fotos. É a curva do "m" do logo', 'var(--raio) var(--canto-foto) var(--raio) var(--raio)'],
  ['sombra-folha', 'Só na folha e no menu suspenso', 'var(--raio)']
];
export const NOMES = { carro: 'Carro', familia: 'Família', casa: 'Casa', empresa: 'Empresa', consultorio: 'Consultório', profissao: 'Profissão', chave: 'Chave', aviao: 'Viagem', carga: 'Carga', celular: 'Celular', menu: 'Menu', fechar: 'Fechar' };
export const NOMES_P = { abrir: 'Abrir', erro: 'Erro', pausar: 'Pausar', passar: 'Passar', certo: 'Certo' };

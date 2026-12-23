// Valores do public/styles/tokens.css para o guia de estilo e o DESIGN.md
import fs from 'node:fs';
import path from 'node:path';

const tokens = fs.readFileSync(path.join(process.cwd(), 'public/styles/tokens.css'), 'utf8');
const raizCss = tokens.slice(0, tokens.indexOf('@media'));
export const valor = (t) => raizCss.match(new RegExp(`--${t}: ([^;]+);`))[1];

// ── Conversão de oklch para hex e contraste ──
export function hex(token) {
  const v = valor(token);
  const ref = v.match(/^var\(--(.+)\)$/);
  if (ref) return hex(ref[1]);
  const [L, C, H] = v.match(/[\d.]+/g).map(Number);
  const a = C * Math.cos(H * Math.PI / 180);
  const b = C * Math.sin(H * Math.PI / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
  return '#' + rgb
    .map((c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055))
    .map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('');
}
const luz = (h) => [1, 3, 5]
  .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((t, c, i) => t + c * [0.2126, 0.7152, 0.0722][i], 0);
function contraste(a, b) {
  const [x, y] = [luz(hex(a)), luz(hex(b))].sort((m, n) => n - m);
  return ((x + 0.05) / (y + 0.05)).toFixed(1).replace('.', ',') + ':1';
}


export const CORES = [
  ['Marca', [
    ['marinho', 'Logo, títulos, textos e botão principal', `${contraste('marinho', 'branco')} no branco`],
    ['laranja', 'Cor da marca, em detalhes. Nunca em texto', `${contraste('marinho', 'laranja')} com texto marinho`],
    ['laranja-texto', 'Hover de links e detalhes', `${contraste('laranja-texto', 'branco')} no branco`],
    ['marca-texto', 'Item escolhido e cobertura aberta', `${contraste('marinho', 'marca-texto')} com texto marinho`]]],
  ['Neutros', [
    ['branco', 'Fundo principal e cartões', ''],
    ['papel', 'Fundo de apoio', `${contraste('marinho', 'papel')} com texto marinho`],
    ['neutro-200', 'Foto carregando e botão desligado', ''],
    ['neutro-500', 'Borda de campo', `${contraste('neutro-500', 'branco')} no branco`]]],
  ['Textos e avisos', [
    ['texto-secundario', 'Parágrafos de apoio', `${contraste('texto-secundario', 'papel')} no papel`],
    ['texto-discreto', 'Dicas e observações', `${contraste('texto-discreto', 'papel')} no papel`],
    ['erro', 'Campo com erro', `${contraste('erro', 'branco')} no branco`],
    ['sucesso', 'Pedido enviado', `${contraste('sucesso', 'branco')} no branco`]]]
];
export function px(t) {
  const [, a, b] = valor(t).match(/clamp\(([^,]+),[^,]+,([^)]+)\)/);
  return [a, b].map((v) => Math.round(parseFloat(v) * (v.includes('rem') ? 16 : 1)));
}
// [família, peso, altura de linha, espaço entre letras]
export const FAMILIA = {
  h1: ['STIX Two Text', 500, 1.2, -0.02],
  h2: ['STIX Two Text', 500, 1.2, -0.02],
  h3: ['STIX Two Text', 500, 1.2, -0.01],
  h4: ['Public Sans', 600, 1.2, 0],
  lead: ['Public Sans', 400, 1.5, 0],
  body: ['Public Sans', 400, 1.5, 0],
  small: ['Public Sans', 400, 1.5, 0],
  caption: ['Public Sans', 400, 1.4, 0.01]
};
export const ESPACOS = [
  ['space-micro', 'Ajuste fino'],
  ['space-inline', 'Ícone e texto, cartões de escolha'],
  ['space-tight', 'Linhas de lista'],
  ['space-stack', 'Título e parágrafo'],
  ['space-group', 'Entre grupos: texto e botões, colunas'],
  ['space-block', 'Cabeçalho da seção e conteúdo, blocos grandes empilhados'],
  ['space-section-sm', 'Seção curta, em cima e embaixo'],
  ['space-section', 'Toda seção, em cima e embaixo'],
  ['gutter', 'Margem lateral mínima da página'],
  ['grid-gap', 'Entre as colunas do grid'],
  ['pad-card', 'Dentro de cartões e da folha']
];
export function faixa(t) {
  if (!valor(t).startsWith('clamp')) return valor(t);
  const [a, b] = px(t);
  return `${a} a ${b}px`;
}
// as contas do grid saem dos tokens, as mesmas que o navegador faz
const fluido = (t, tela) => {
  const [, min, rem, vw, max] = valor(t).match(/clamp\(([\d.]+)px, ([\d.]+)rem \+ ([\d.]+)vw, ([\d.]+)px\)/).map(Number);
  return Math.min(max, Math.max(min, rem * 16 + vw * tela / 100));
};
export function grid(tela) {
  const n = tela >= 1024 ? 12 : tela >= 768 ? 8 : 4;
  const conteudo = Math.min(parseFloat(valor('container')), tela - 2 * fluido('gutter', tela));
  const vao = fluido('grid-gap', tela);
  return { n, conteudo, vao, coluna: (conteudo - (n - 1) * vao) / n, margem: (tela - conteudo) / 2 };
}

// ── DESIGN.md ──
const maior = (t) => (valor(t).startsWith('clamp') ? px(t)[1] + 'px' : valor(t));
export const designMd = () => `---
name: MS Corretora de Seguros
description: Gerado na montagem do site (src/lib/tokens.js) a partir de public/styles/tokens.css. Não editar à mão.
colors:
${CORES.flatMap(([, i]) => i.map(([t]) => t)).concat('texto-no-escuro').map((t) => `  ${t}: "${hex(t)}"`).join('\n')}
typography:
${Object.entries(FAMILIA).map(([t, [f, w, l, e]]) => `  ${t}:\n    fontFamily: ${f}\n    fontSize: ${maior(`fs-${t}`)}\n    fontWeight: ${w}\n    lineHeight: ${l}\n    letterSpacing: ${e}em`).join('\n')}
rounded:
${['raio-p', 'raio', 'canto-folha', 'canto-foto'].map((t) => `  ${t}: ${maior(t)}`).join('\n')}
spacing:
${ESPACOS.map(([t]) => `  ${t}: ${maior(t)}`).join('\n')}
components:
  button-primary:
    backgroundColor: "{colors.marinho}"
    textColor: "{colors.branco}"
    rounded: "{rounded.raio}"
    padding: 12px 20px
  button-primary-hover:
    backgroundColor: "${hex('marinho-hover')}"
    textColor: "{colors.branco}"
  input:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.marinho}"
    rounded: "{rounded.raio}"
  option-selected:
    backgroundColor: "{colors.marca-texto}"
    textColor: "{colors.marinho}"
---

## Overview
A pessoa diz o que quer proteger e vê o que o seguro cobre. Caráter claro, próximo e exato. O mundo é o balcão de atendimento, a apólice e o marca-texto.

## Colors
Marinho no logo, nos textos e nas ações. Laranja só em detalhes, nunca em texto. Marca-texto só no item escolhido e na cobertura aberta. Branco e papel alternam nas seções; fundo marinho só na cotação.

## Typography
Títulos h1 a h3 em STIX Two Text 500. O resto em Public Sans 400, 500 e 600. Os tamanhos são fluidos entre 360 e 1440px; os valores acima são os do desktop.

## Layout
Grid de 12 colunas de 72px com 32px entre elas em 1440px, 8 colunas no tablet e 4 com 16px no celular (troca em 768 e 1024px). Container de 1216px em toda a página, com 112px de margem em 1440px; textos longos em 680px. Todo bloco ocupa um número inteiro de colunas (col-N e tab-N). Seções com space-section em cima e embaixo, space-block entre o título e o conteúdo, e line entre seções com o mesmo fundo.

## Elevation & Depth
sombra-folha na folha da apólice e na lista do menu suspenso. sombra-botao só no hover do botão principal, que sobe 3px e clareia. O secundário faz o mesmo com sombra-botao-leve. O resto se separa por fios de 1px.

## Shapes
Raio de 6px em controles. O canto grande no alto à direita, da folha e das fotos, repete o "m" do logo.

## Components
Estilos em styles/componentes.css e styles/secoes.css, HTML nos componentes de src/components e src/secoes, comportamento em componentes.js. Todos os estados estão em src/pages/style-guide.astro (style-guide.html no site).

## Do's and Don'ts
- Usar só os tokens de public/styles/tokens.css.
- Um ponto focal por seção e um botão principal por tela.
- Não usar travessão, exclamação, gradiente, cartão dentro de cartão nem promessa sem confirmação.
`;

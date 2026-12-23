---
name: MS Corretora de Seguros
description: Gerado na montagem do site (src/lib/tokens.js) a partir de public/styles/tokens.css. Não editar à mão.
colors:
  marinho: "#0c1f4a"
  laranja: "#f28019"
  laranja-texto: "#b94f06"
  marca-texto: "#ffd3a8"
  branco: "#ffffff"
  papel: "#eff1f5"
  neutro-200: "#d6dce8"
  neutro-500: "#768096"
  texto-secundario: "#46536f"
  texto-discreto: "#5d6982"
  erro: "#b42318"
  sucesso: "#116f42"
  texto-no-escuro: "#ccd4e5"
typography:
  h1:
    fontFamily: STIX Two Text
    fontSize: 64px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.02em
  h2:
    fontFamily: STIX Two Text
    fontSize: 48px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.02em
  h3:
    fontFamily: STIX Two Text
    fontSize: 28px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.01em
  h4:
    fontFamily: Public Sans
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0em
  lead:
    fontFamily: Public Sans
    fontSize: 21px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
  body:
    fontFamily: Public Sans
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
  small:
    fontFamily: Public Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
  caption:
    fontFamily: Public Sans
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.01em
rounded:
  raio-p: 4px
  raio: 6px
  canto-folha: 40px
  canto-foto: 176px
spacing:
  space-micro: 4px
  space-inline: 8px
  space-tight: 12px
  space-stack: 16px
  space-group: 32px
  space-block: 80px
  space-section-sm: 80px
  space-section: 112px
  gutter: 64px
  grid-gap: 32px
  pad-card: 32px
components:
  button-primary:
    backgroundColor: "{colors.marinho}"
    textColor: "{colors.branco}"
    rounded: "{rounded.raio}"
    padding: 12px 20px
  button-primary-hover:
    backgroundColor: "#1e366a"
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

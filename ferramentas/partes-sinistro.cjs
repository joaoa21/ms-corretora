// Seções da página de sinistro. Textos em dados/sinistro.json, telefones em dados/seguradoras.json
const p = require('./partes.cjs');
const { esc, empresa, sinistro, SEGURADORAS, TELEFONES_EM } = p;

const avisarMS = (texto, rotulo = 'Avisar a MS no WhatsApp') => (empresa.whatsapp ? `<a class="btn" href="${p.linkWhatsApp(texto)}" target="_blank" rel="noopener">${rotulo}</a>` : '');
const etapas = (itens) => `<ol class="etapas">${itens.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
const cuidado = (texto) => `<p class="cuidado">${p.icone('erro')}<span>${esc(texto)}</span></p>`;
const opcaoSituacao = (s, marcada, grupo = 'situacao') => `<label class="opcao"><input type="radio" name="${grupo}" value="${s.id}"${marcada ? ' checked' : ''}>${p.icone(s.icone)}${s.rotulo}</label>`;

const situacoes = () => `<section class="secao" id="situacoes"><div class="container grade" data-situacoes>
  <div class="col-5 situacoes-escolha">
    <div class="cabecalho"><h2>O que aconteceu?</h2></div>
    <fieldset class="escolha escolha--duas" aria-label="O que aconteceu?">${sinistro.situacoes.map((s, i) => opcaoSituacao(s, !i)).join('')}</fieldset>
  </div>
  <div class="col-7 situacoes-folhas">${sinistro.situacoes.map((s) => `<article class="folha situacao" id="${s.id}">
    <h3 class="folha-titulo">${s.titulo}</h3>
    ${etapas(s.passos)}
    ${cuidado(s.cuidado)}
    <div class="situacao-documentos"><h4>Documentos que costumam pedir</h4>${p.listaCerta(s.documentos)}</div>
    <div class="acoes">${avisarMS(`Olá, preciso de ajuda com um sinistro: ${s.rotulo.toLowerCase()}`)}<a class="link" href="#telefones">Ver telefones das seguradoras${p.SETA}</a></div>
  </article>`).join('')}</div>
</div></section>`;

const telefone = (t) => {
  const digitos = t.numero.replace(/\D/g, '');
  const link = t.whatsapp ? `href="https://wa.me/55${digitos}" target="_blank" rel="noopener"` : `href="tel:${t.numero.startsWith('+') ? '+' : ''}${digitos}"`;
  return `<li><span class="small">${t.uso}</span><a class="h4" ${link}>${t.numero}</a><span class="small">${t.onde}</span></li>`;
};
const linhaTelefones = (raiz, s) => `<li class="grade"><h3 class="col-3">${p.marcaSeguradora(raiz, s)}</h3><ul class="col-9">${s.telefones.map(telefone).join('')}</ul></li>`;
const telefones = (raiz) => `<section class="secao fundo-papel" id="telefones"><div class="container grade">
  <div class="cabecalho col-8"><h2>Telefones das seguradoras</h2><p>Toque no número para ligar. Conferidos nos sites oficiais em <span class="nb">${TELEFONES_EM}</span>. Se a sua apólice trouxer outro número, use o dela.</p></div>
  <ul class="telefones">${SEGURADORAS.map((s) => linhaTelefones(raiz, s)).join('')}</ul>
</div></section>`;

const quemFaz = () => `<section class="secao"><div class="container grade">
  <div class="cabecalho col-8"><h2>O que a MS faz e o que é da seguradora</h2><p>Quem decide e paga é a seguradora. A MS acompanha você até o caso terminar.</p></div>
  ${p.comparacao(sinistro.quemFaz)}
</div></section>`;

const prazos = () => `<section class="secao fundo-papel"><div class="container grade">
  <div class="col-5 cabecalho cabecalho--longo fixo"><h2>Os prazos que a lei garante</h2><p>Estão na Lei 15.040/2024, que trata dos contratos de seguro. Alguns seguros mais complexos podem ter prazo maior.</p></div>
  <div class="col-7">${p.definicoes(sinistro.prazos)}</div>
</div></section>`;

const negado = () => `<section class="secao"><div class="container grade">
  <div class="cabecalho col-8"><h2>Se a seguradora negar o pedido</h2></div>
  <ol class="passos passos--quatro">${sinistro.negado.map((n) => `<li><h3>${esc(n.titulo)}</h3><p>${esc(n.texto)}</p></li>`).join('')}</ol>
</div></section>`;

const atalhos = (raiz) => `<ul class="col-7 atalhos">${sinistro.situacoes.map((s) => `<li><a href="${raiz}sinistro/#${s.id}">${p.icone(s.icone)}${s.rotulo}</a></li>`).join('')}</ul>`;
const chamadaSinistro = (raiz) => `<section class="secao fundo-papel" id="sinistro"><div class="container grade">
  <div class="col-5 cabecalho"><h2>Aconteceu alguma coisa?</h2><p class="lead">A MS atende sinistro a qualquer hora e acompanha o caso até o fim.</p><p><a class="link" href="${raiz}sinistro/#telefones">Telefones das seguradoras${p.SETA}</a></p></div>
  ${atalhos(raiz)}
</div></section>`;

module.exports = { avisarMS, etapas, cuidado, opcaoSituacao, situacoes, linhaTelefones, telefones, quemFaz, prazos, negado, chamadaSinistro };

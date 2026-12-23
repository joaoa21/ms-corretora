// painéis do menu: a foto acompanha o grupo que está sob o mouse
import { GRUPOS_FOTO, CONSORCIO } from '../lib/site.js';
export const PAINEIS = [
  { tipo: 'seguros', rotulo: 'Seguros', fotos: GRUPOS_FOTO, legenda: 'A MS compara as propostas das seguradoras e mostra o que cada uma cobre' },
  { tipo: 'consorcio', rotulo: 'Consórcio', fotos: CONSORCIO.usos.map((u) => u.foto), legenda: 'A MS simula o consórcio da Porto e explica as regras antes de você assinar' }
];
export const LINKS = [['Plano de Saúde', 'plano-de-saude-empresarial/'], ['Sinistro', 'sinistro/'], ['Blog', 'blog/'], ['Sobre', '#sobre'], ['Dúvidas', '#duvidas']];

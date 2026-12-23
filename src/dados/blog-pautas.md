# Pautas do blog

Pesquisa feita em 23/12/2026 nos resultados de busca do Google para cada seguro (títulos dos primeiros resultados e perguntas que aparecem neles). Volume de busca não verificado: não houve acesso ao Planejador de palavras-chave nem ao Google Trends. A ordem abaixo é uma priorização qualitativa, pela força da MS em cada seguro e pela recorrência da pergunta nos resultados.

Nos primeiros resultados dessas perguntas aparecem quase só artigos (blogs de corretoras, de seguradoras, de bancos e portais jurídicos), não páginas de venda. Por isso elas cabem no blog, e cada artigo aponta para a página do seguro, que continua sendo a página de cotação.

| # | Pauta | Termo principal | Intenção | Página que linka | Situação |
| --- | --- | --- | --- | --- | --- |
| 1 | Retroatividade no RC de médicos e dentistas | retroatividade seguro responsabilidade civil médico | Informativa, de quem já tem ou vai trocar a apólice | /seguros/seguro-responsabilidade-civil-medicos-dentistas/ | Publicado |
| 2 | Trabalho em hospital: preciso de seguro de RC próprio? | médico precisa de seguro responsabilidade civil | Informativa com intenção de contratar | /seguros/seguro-responsabilidade-civil-medicos-dentistas/ | Proposta |
| 3 | Recebi uma notificação de paciente: o que fazer | notificação de paciente seguro médico | Informativa, urgente | /seguros/seguro-responsabilidade-civil-medicos-dentistas/ e /sinistro/ | Proposta |
| 4 | Harmonização orofacial e estética: o que declarar no seguro do dentista | seguro responsabilidade civil dentista harmonização | Informativa com intenção de contratar | /seguros/seguro-responsabilidade-civil-medicos-dentistas/ | Proposta |
| 5 | Franquia do seguro auto: o que é e quando você paga | franquia seguro auto | Informativa | /seguros/seguro-auto/ | Proposta |
| 6 | Seguro fiança: quem paga e o que cobre | seguro fiança locatícia como funciona | Informativa com intenção de contratar | /seguros/seguro-fianca-locaticia/ | Proposta |
| 7 | Plano de saúde empresarial para MEI e pequena empresa: o que as operadoras pedem | plano de saúde empresarial MEI | Comercial | /plano-de-saude-empresarial/ | Proposta |
| 8 | Seguro de condomínio é obrigatório? O que a lei exige do síndico | seguro condomínio obrigatório | Informativa | /seguros/seguro-condominio/ | Proposta |
| 9 | Data do ano: viagem de férias de janeiro, o que conferir no seguro auto e no residencial | seguro auto viagem férias | Informativa, sazonal (publicar no começo de janeiro) | /seguros/seguro-auto/ e /seguros/seguro-residencial/ | Proposta |

## Fontes oficiais para conferir antes de escrever

- RC profissional: Circular SUSEP nº 637/2021; Código de Defesa do Consumidor, arts. 14 e 27.
- Franquia do seguro auto: condições gerais das seguradoras parceiras e normas da SUSEP sobre seguro de automóvel.
- Fiança locatícia: Lei do Inquilinato (Lei nº 8.245/1991) e página da SUSEP sobre seguro fiança locatícia.
- Plano de saúde empresarial: regras da ANS (cartilha do MEI e normas de contratação coletiva empresarial) e regras de cada operadora (SulAmérica e Bradesco Saúde), que mudam com frequência.
- Condomínio: Código Civil, arts. 1.346 e 1.348.

## Como publicar um artigo

1. Criar um arquivo Markdown em `src/content/blog/`, com o endereço do artigo como nome (ex.: `franquia-seguro-auto.md`). Copiar o cabeçalho de um artigo que já existe e trocar os campos. No corpo valem `## subtítulo`, `- item`, `**negrito**` e `[texto](endereço)`.
2. Rodar `npm run build`. A lista, o sitemap e os dados estruturados saem sozinhos. Fazer o commit junto com `src/dados/sitemap-datas.json`, que guarda as datas do sitemap.
3. Conferir a página com `npm run dev` em 360, 768 e 1440 px antes de publicar.

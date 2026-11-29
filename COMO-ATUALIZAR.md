# Relatório Caramelo

O arquivo `relatorio-caramelo-novembro-2026.html` é a entrega para a cliente. Basta abri-lo no navegador. Ele contém os estilos, os gráficos Chart.js 4.4.8 e todos os dados, funciona offline e não exige instalação. Envie somente esse HTML; as demais pastas são materiais de edição e validação.

## Atualização mensal

1. Faça uma cópia do HTML e renomeie para o novo período.
2. Abra a cópia em um editor de texto e procure `const REPORT_CONFIG =`. Altere apenas o objeto entre os comentários de início e fim da configuração.
3. Atualize `client`, `period` e `uniqueReach`. Use datas no formato `AAAA-MM-DD`. O alcance geral deve vir da plataforma, com deduplicação; não some os alcances das campanhas.
4. Atualize `campaigns`. Os investimentos e custos usam ponto decimal, sem `R$` e sem separador de milhar. Use `conversation` para conversas e `profile` para visitas ao perfil. `reportedCost` preserva o custo por resultado informado pela Meta. `active`, `status`, `statusLabel`, `statusDetail`, `ends`, `ended` e `primary` controlam os estados e o destaque da campanha principal. Mantenha uma campanha principal de WhatsApp e uma campanha de visitas ao perfil nesta estrutura.
5. Revise `analysis`, `highlights` e `nextSteps` conforme os dados do mês. As menções a três campanhas, as datas de encerramento e as avaliações de melhor desempenho são específicas deste período e devem ser revisadas. As recomendações são planejamento, não ações já executadas.
6. Salve em UTF-8, reabra no navegador e confira os números, textos, filtros e impressão. A descrição do documento, o título da aba e as datas visíveis são atualizados pela configuração.

Os marcadores `{days}`, `{client}`, `{investment}`, `{reach}`, `{conversations}`, `{visits}`, `{profileCost}`, `{primaryShare}` e `{costRange}` são substituídos pelos dados calculados. Eles podem ser usados nos textos configuráveis.

Os totais, os percentuais de investimento, a participação da campanha principal, a frequência, o CPM e a média por conversa são calculados automaticamente. A média de conversa usa somente o investimento das campanhas `conversation`, dividido pelas respectivas conversas. Não misture visitas e conversas. O relatório não calcula vendas, ROAS ou CAC.

`theme` reúne as cores principais e as cores de alcance e impressões. Cada campanha possui sua própria `color`, usada de forma consistente nos gráficos. Os neutros e detalhes de layout ficam no CSS.

## Edição com os arquivos-fonte

Se preferir preservar o original entregue, edite `relatorio.template.html` e execute `node build-report.cjs`. Esse comando recompõe o HTML final, incorporando a biblioteca e sua licença a partir de `vendor/`. Node.js é usado somente nessa opção de edição; a cliente não precisa dele. O nome de saída está definido em `build-report.cjs` e pode ser alterado no próximo mês.

## Impressão e navegação

Use “Imprimir / PDF” e escolha A4, orientação retrato e escala de 100%. Desative os cabeçalhos e rodapés do navegador e habilite os gráficos de segundo plano para preservar as cores. No Edge, a prova validada resultou em quatro páginas.

A impressão inclui todas as campanhas e abre o glossário. Ao fechar o diálogo, o filtro e o estado dos accordions voltam ao estado anterior. As setas percorrem os valores dos gráficos pelo teclado; Escape fecha o tooltip. Cada gráfico também oferece uma tabela de dados acessível.

## Validação desta entrega

Foram conferidos os cálculos, as cinco resoluções solicitadas (360, 390, 768, 1366 e 1920 px), os tooltips, a ordenação das quatro colunas, o agrupamento por tipo de resultado, os filtros, os accordions e a impressão A4. O teste com o navegador offline não registrou requisições de rede nem erros no console. Também foram conferidos contraste de texto, nomes de controles, alternativas tabulares dos gráficos e preferência por movimento reduzido. As evidências estão em `qa/`.

A validação foi realizada no Microsoft Edge baseado em Chromium. Outros navegadores podem variar na paginação da impressão. A publicação na Vercel é acionada pelo push autorizado à branch `main`.

Biblioteca: [Chart.js](https://www.chartjs.org/docs/latest/), com licença MIT preservada no HTML e em `vendor/Chart.LICENSE.md`.

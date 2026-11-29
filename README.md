# Relatório Caramelo

Relatório interativo de desempenho de Meta Ads da Caramelo Recreação Infantil, referente a 30 de outubro a 28 de novembro de 2026, atualizado em 29 de novembro de 2026.

## Visualizar

Baixe `relatorio-caramelo-novembro-2026.html` e abra o arquivo no navegador. O relatório é autossuficiente e funciona offline, sem instalação de dependências.

Inclui indicadores calculados, cinco gráficos Chart.js, tabela com filtros e ordenação por tipo de resultado, navegação por teclado, glossário e impressão A4.

## Atualizar

As instruções estão em [COMO-ATUALIZAR.md](COMO-ATUALIZAR.md). Os dados, textos e cores principais ficam em `REPORT_CONFIG`.

Para editar a versão-fonte, altere `relatorio.template.html` e execute:

```sh
node build-report.cjs
```

Esse comando incorpora a biblioteca local e sua licença no HTML final. Node.js é necessário somente para essa etapa de edição.

## Validação

As evidências estão em `qa/`: testes nas resoluções de 360, 390, 768, 1366 e 1920 px, resultados de interação e acessibilidade, capturas de tela e prova de impressão A4 em quatro páginas. Os testes foram executados no Microsoft Edge, inclusive com o navegador offline.

Os scripts de QA utilizam Playwright do ambiente de desenvolvimento. Não são necessários para visualizar ou compartilhar o relatório.

## Página inicial na Vercel

O arquivo `vercel.json` direciona a URL `/` para o HTML do relatório, preservando o arquivo autossuficiente para compartilhamento. Quando o nome do HTML mudar, atualize também o campo `destination` dessa regra.

## Biblioteca

Chart.js 4.4.8, sob licença MIT, preservada em `vendor/Chart.LICENSE.md` e no HTML final.

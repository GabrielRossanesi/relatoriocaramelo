// Recria o HTML autossuficiente a partir da configuração e biblioteca locais.
const fs = require('node:fs');
const path = require('node:path');
const base = __dirname;
const license = fs.readFileSync(path.join(base, 'vendor', 'Chart.LICENSE.md'), 'utf8');
const library = fs.readFileSync(path.join(base, 'vendor', 'chart.umd.js'), 'utf8')
  .replace(/\/\/# sourceMappingURL=.*$/gm, '')
  .replace(/<\/script/gi, '<\\/script');
const template = fs.readFileSync(path.join(base, 'relatorio.template.html'), 'utf8');
if (!template.includes('/* CHART_LIBRARY */')) throw new Error('Marcador da biblioteca ausente.');
fs.writeFileSync(path.join(base, 'relatorio-caramelo-novembro-2026.html'), template.replace('/* CHART_LIBRARY */', () => '/*\n' + license + '\n*/\n' + library));
console.log('Relatório autossuficiente gerado.');

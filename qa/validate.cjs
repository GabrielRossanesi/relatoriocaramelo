const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
let browser;
(async () => {
  const base = path.resolve(__dirname, '..');
  browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true });
  const context = await browser.newContext({ offline: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [], requests = [], results = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('request', req => { if (/^https?:/.test(req.url())) requests.push(req.url()); });
  await page.goto(pathToFileURL(path.join(base, 'relatorio-caramelo-novembro-2026.html')).href);
  await page.waitForFunction(() => window.reportDiagnostics?.charts.length === 5);
  const metrics = await page.evaluate(() => window.reportDiagnostics.metrics);
  assert.equal(metrics.total, 1393.42);
  assert.equal(metrics.conversationSpend, 1287.04);
  assert.equal(metrics.conversations, 164);
  assert.equal(metrics.visits, 257);
  assert.equal(metrics.impressions, 42960);
  assert.equal(metrics.reach, 18987);
  assert.equal(metrics.days, 30);
  assert.equal(metrics.average.toFixed(2), '7.85');
  assert.equal(metrics.frequency.toFixed(2), '2.26');
  assert.equal(metrics.cpm.toFixed(2), '32.44');
  assert.deepEqual(await page.evaluate(() => window.reportDiagnostics.campaigns.map(c => (c.investment/window.reportDiagnostics.metrics.total*100).toFixed(1))), ['52.8','33.2','7.6','6.3']);
  const source = JSON.parse(fs.readFileSync(path.join(__dirname,'source-metrics-2026-11-29.json'),'utf8'));
  const actual = await page.evaluate(() => window.reportDiagnostics.campaigns.map(({id,investment,results,reportedCost,impressions,reach,active,status})=>({id,investment,results,reportedCost,impressions,reach,active,status})));
  assert.deepEqual(actual,source.campaigns);
  assert.equal(await page.locator('#period-label').innerText(),'30 de outubro a 28 de novembro de 2026');
  assert.equal(await page.locator('[data-campaign="black-friday"] .status').innerText(),'Concluída');
  assert.equal(await page.locator('[data-campaign="natal"] .status').innerText(),'Desativado');
  assert.ok((await page.locator('#campaign-status-summary').innerText()).startsWith('2 em veiculação'));
  assert.ok((await page.locator('#analysis-copy').innerText()).includes('R$\u00a07,28 a R$\u00a08,90'));
  assert.ok(!(await page.locator('body').innerText()).includes('{costRange}'));
  results.push({ calculations: 'passed', source:'Print fornecido em 29/11/2026; período confirmado pelo usuário', metrics });
  for (const width of [360, 390, 768, 1366, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.waitForTimeout(150);
    const layout = await page.evaluate(() => ({
      viewport: innerWidth, document: document.documentElement.scrollWidth,
      canvases: [...document.querySelectorAll('canvas')].map(c => ({ id:c.id, width:c.getBoundingClientRect().width, height:c.getBoundingClientRect().height, actual:c.width })),
      tableScroll: document.querySelector('.table-wrap').scrollWidth > document.querySelector('.table-wrap').clientWidth,
    }));
    assert.ok(layout.document <= width, JSON.stringify(layout));
    layout.canvases.forEach(c => assert.ok(c.width > 0 && c.height > 0 && c.actual > 0, c.id));
    await page.screenshot({ path:path.join(__dirname, `viewport-${width}.png`), fullPage:true });
    results.push({ width, ...layout });
  }
  await page.setViewportSize({ width:1366, height:1000 });
  const canvas = page.locator('#conversations-chart');
  await canvas.focus();
  await page.keyboard.press('Home');
  assert.equal(await page.evaluate(() => window.reportDiagnostics.charts[1].tooltip.opacity), 1);
  assert.equal(await page.evaluate(() => window.reportDiagnostics.charts[1].tooltip.dataPoints[0].raw), 101);
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => window.reportDiagnostics.charts[1].tooltip.dataPoints[0].raw), 52);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => window.reportDiagnostics.charts[1].tooltip.opacity), 0);
  for (let i=0; i<5; i++) {
    const loc = page.locator('canvas').nth(i);
    await loc.scrollIntoViewIfNeeded();
    const target = await page.evaluate(i => { const c=window.reportDiagnostics.charts[i], p=c.getDatasetMeta(0).data[0].getCenterPoint(), r=c.canvas.getBoundingClientRect(); return {x:r.x+p.x,y:r.y+p.y}; },i);
    await page.mouse.move(target.x,target.y);
    await page.waitForTimeout(80);
    assert.equal(await page.evaluate(i => window.reportDiagnostics.charts[i].tooltip.opacity,i),1,'Tooltip '+i);
  }
  await page.locator('[data-sort="results"]').click();
  assert.deepEqual(await page.locator('#campaign-rows tr').evaluateAll(rows=>rows.map(r=>r.dataset.campaign)),['whatsapp','black-friday','natal','instagram']);
  await page.locator('[data-sort="results"]').click();
  assert.deepEqual(await page.locator('#campaign-rows tr').evaluateAll(rows=>rows.map(r=>r.dataset.campaign)),['natal','black-friday','whatsapp','instagram']);
  for (const key of ['investment','reach','impressions']) {
    await page.locator(`[data-sort="${key}"]`).click();
    const ids=await page.locator('#campaign-rows tr').evaluateAll(rows=>rows.map(r=>r.dataset.campaign));
    const values=await page.evaluate(({ids,key})=>ids.map(id=>window.reportDiagnostics.campaigns.find(c=>c.id===id)[key]),{ids,key});
    assert.deepEqual(values,values.slice().sort((a,b)=>b-a));
  }
  await page.selectOption('#result-filter','profile');
  assert.equal(await page.locator('#campaign-rows tr').count(),1);
  await page.selectOption('#result-filter','conversation');
  assert.equal(await page.locator('#campaign-rows tr').count(),3);
  const glossary = page.locator('.glossary details').first();
  await glossary.locator('summary').focus();
  await page.keyboard.press('Enter');
  assert.equal(await glossary.getAttribute('open'),'');
  await page.keyboard.press('Enter');
  await page.evaluate(() => { window.print = () => { window.printButtonChecked=true; }; });
  await page.locator('#print-button').click();
  assert.equal(await page.evaluate(() => window.printButtonChecked),true);
  results.push({ tooltips:'5 pointer + keyboard passed',sorting:'4 columns + grouped results passed',filters:'passed',glossary:'keyboard passed',printButton:'passed',offline:'passed' });
  await page.emulateMedia({ media:'print' });
  await page.pdf({ path:path.join(__dirname,'relatorio-a4.pdf'), format:'A4', preferCSSPageSize:true, printBackground:true });
  // Emulates the print-dialog lifecycle explicitly to verify restored screen state.
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  assert.equal(await page.locator('#campaign-rows tr').count(),4);
  assert.equal(await page.locator('.glossary details[open]').count(),7);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  assert.equal(await page.locator('#campaign-rows tr').count(),3);
  assert.equal(await page.locator('.glossary details[open]').count(),0);
  assert.deepEqual(errors,[]);
  assert.deepEqual(requests,[]);
  await page.emulateMedia({media:'screen',reducedMotion:'no-preference'});
  await page.reload();
  await page.waitForTimeout(850);
  const finalCounters=await page.locator('[data-count]').allTextContents();
  assert.ok(finalCounters[0].includes('1.393,42'));
  assert.equal(finalCounters[1],'164');
  results.push({ animations:'final values passed', consoleErrors:errors, externalRequests:requests, printRestoration:'passed' });
  fs.writeFileSync(path.join(__dirname,'validation-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
  await browser.close();
})().catch(async e=>{console.error(e);if(browser)await browser.close();process.exitCode=1;});

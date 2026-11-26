const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true});
 try {
 const page=await browser.newPage({reducedMotion:'reduce',offline:true,viewport:{width:1366,height:1000}});
 await page.goto(pathToFileURL(path.resolve(__dirname,'../relatorio-caramelo-novembro-2026.html')).href);
 await page.waitForFunction(()=>window.reportDiagnostics);
 const result=await page.evaluate(()=>{
   const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
   const lum=c=>c.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
   const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
   const pairs=new Map(),failures=[];
   for(const el of document.querySelectorAll('body *')){
     if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||!el.getClientRects().length||['SCRIPT','STYLE','NOSCRIPT'].includes(el.tagName)||el.closest('.sr-only'))continue;
     const st=getComputedStyle(el),fg=rgb(st.color);
     let bg=null,ancestor=el;
     while(ancestor){const c=rgb(getComputedStyle(ancestor).backgroundColor);if(c.length>=3&&(c.length<4||c[3]===1)){bg=c;break;}ancestor=ancestor.parentElement;}
     bg??=[255,255,255];
     const ratio=contrast(fg,bg),size=parseFloat(st.fontSize),large=size>=24||(parseInt(st.fontWeight)>=700&&size>=18.66),minimum=large?3:4.5;
     const pair={foreground:st.color,background:bg.join(','),ratio:+ratio.toFixed(2),minimum};
     pairs.set(JSON.stringify(pair),pair);
     if(ratio+.01<minimum)failures.push({text:el.textContent.trim().slice(0,80),...pair});
   }
   const unlabeled=[...document.querySelectorAll('button,select,canvas')].filter(el=>!el.getAttribute('aria-label')&&!el.textContent.trim()&&!(el.labels?.length)).map(el=>el.outerHTML.slice(0,150));
   return {contrastPairs:[...pairs.values()],contrastFailures:failures,unlabeledControls:unlabeled,h1Count:document.querySelectorAll('h1').length,landmarks:['main','nav','footer'].map(tag=>({tag,count:document.querySelectorAll(tag).length})),chartAlternatives:document.querySelectorAll('.chart-access table').length,reducedMotion:getComputedStyle(document.querySelector('.panel')).animationName};
 });
 fs.writeFileSync(path.join(__dirname,'accessibility-results.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify(result,null,2));
 if(result.contrastFailures.length||result.unlabeledControls.length||result.h1Count!==1||result.chartAlternatives!==5)process.exitCode=1;
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

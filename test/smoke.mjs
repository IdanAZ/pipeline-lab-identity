import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/triage_web/verify/node_modules/puppeteer-core');
const B = process.env.URL || 'http://localhost:8630/';
const br = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'], headless: 'new' });
const p = await br.newPage(); await p.setViewport({ width: 1440, height: 900 });
const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('pageerror: ' + e.message));
for (const v of (process.argv[2] || 'overview,dag,layers,quality,schema,lineage,performance,dashboard,managers,lab').split(',')) {
  await p.goto(B + '#/' + v, { waitUntil: 'networkidle0' }); await new Promise(r => setTimeout(r, 500));
  await p.screenshot({ path: `/workspace/pipeline_lab/shots/s_${v}.png`, fullPage: true });
  console.log(v, await p.evaluate(() => document.querySelector('#view')?.innerText.length));
}
console.log('ERRORS', errs);
await br.close();

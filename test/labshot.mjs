import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/triage_web/verify/node_modules/puppeteer-core');
const B = process.env.URL || 'http://localhost:8641/'; const F = process.argv[2] || 'late_file'; const W = +(process.argv[3] || 1440), H = W < 500 ? 844 : 900;
const br = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'], headless: 'new' });
const p = await br.newPage(); await p.setViewport({ width: W, height: H, deviceScaleFactor: W < 500 ? 2 : 1, isMobile: W < 500, hasTouch: W < 500 });
const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); p.on('pageerror', e => errs.push('pageerror: ' + e.message));
await p.goto(B + '#/lab', { waitUntil: 'networkidle0' });
await p.click(`[data-play="${F}"]`); await p.evaluate(() => { document.querySelector('[data-speed="4"]').click(); });
let shot = 0; const t0 = Date.now();
while (Date.now() - t0 < 90000) {
  await new Promise(r => setTimeout(r, 700));
  const st = await p.evaluate(() => ({ done: !!document.querySelector('.finale'), ch: document.querySelector('#chCard h3')?.textContent, appr: !!document.querySelector('#approveBtn:not([disabled])') }));
  if (st.appr) { await p.screenshot({ path: `/workspace/pipeline_lab/shots/lab_${F}_${W}_decide.png` }); await p.click('#approveBtn'); }
  if (!shot && st.ch && /missing|drift|again/i.test(st.ch)) { await new Promise(r => setTimeout(r, 300)); await p.screenshot({ path: `/workspace/pipeline_lab/shots/lab_${F}_${W}_mid.png` }); shot = 1; }
  if (st.done) break;
}
await new Promise(r => setTimeout(r, 1800));
await p.screenshot({ path: `/workspace/pipeline_lab/shots/lab_${F}_${W}_end.png`, fullPage: false });
const el = await p.$('.finale'); if (el) await el.screenshot({ path: `/workspace/pipeline_lab/shots/lab_${F}_${W}_finale.png` });
console.log('done in', Date.now() - t0, 'ms; errors', errs);
await br.close();

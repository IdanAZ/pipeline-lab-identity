// Phone evidence-table check: scrolls through each scenario and records tables + page width
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/triage_web/verify/node_modules/puppeteer-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const br = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
for (const f of ['late_file', 'schema_change', 'dup_keys']) {
  const p = await br.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto('http://localhost:8641/#/lab', { waitUntil: 'networkidle0' });
  await p.click(`[data-play="${f}"]`); await sleep(200); await p.click('[data-speed="4"]');
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    await sleep(300);
    const st = await p.evaluate(() => { const c = document.querySelector('#chCard'); const t = c && c.querySelector('table'); return { ci: c ? +c.dataset.ci : -1, has: !!t, sw: document.scrollingElement.scrollWidth, info: t ? { cls: t.className, layout: getComputedStyle(t).tableLayout, wrapped: [...t.querySelectorAll('td,th')].some(x => x.getClientRects().length && x.scrollHeight > x.clientHeight + 4), scroll: t.parentElement.classList.contains('tw'), ov: getComputedStyle(t.querySelector('td')).overflowWrap } : null, fin: !!document.querySelector('.finale') }; });
    if (st.has && !seen.has(st.ci)) {
      seen.add(st.ci); await p.evaluate(() => { const t = document.querySelector('#chCard table'); t.scrollIntoView({ block: 'center' }); }); await sleep(250);
      await p.screenshot({ path: `/workspace/pipeline_lab/shots/phoneev_${f}_${st.ci}.png` });
      console.log(f, 'ch', st.ci, 'pageW', st.sw, JSON.stringify(st.info));
    }
    if (st.fin) break; if (await p.$('#approveBtn:not([disabled])')) await p.click('#approveBtn');
  }
  await p.close();
}
await br.close();

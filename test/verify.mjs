// Pipeline Lab end-to-end verification: node test/verify.mjs  (serve site/ first; URL env overrides)
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/triage_web/verify/node_modules/puppeteer-core');
const AXE = fs.readFileSync('/workspace/.tools/node_modules/axe-core/axe.min.js', 'utf8');
const B = process.env.URL || 'http://localhost:8641/'; const SITE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../site');
let pass = 0, fail = 0; const out = [];
const ok = (c, m) => { if (c) { pass++; out.push('PASS ' + m); } else { fail++; out.push('FAIL ' + m); console.log('FAIL', m); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const VIEWS = ['overview', 'lab', 'dag', 'layers', 'quality', 'schema', 'lineage', 'performance', 'sql', 'dashboard', 'managers'];
// 0. file sizes
const big = []; const walk = d => fs.readdirSync(d).forEach(f => { const p = path.join(d, f); const s = fs.statSync(p); if (s.isDirectory()) walk(p); else if (s.size > 4 * 1024 * 1024) big.push(p); }); walk(SITE);
ok(big.length === 0, 'every file under site/ is below 4 MB');
const br = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'], headless: 'new' });
async function page(w) {
  const p = await br.newPage(); const phone = w < 500; await p.setViewport({ width: w, height: phone ? 844 : 900, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone });
  p.errs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) p.errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => p.errs.push('pageerror: ' + e.message)); p.on('requestfailed', r => p.errs.push('requestfailed: ' + r.url()));
  return p;
}
async function axe(p, label) { await p.evaluate(AXE); const r = await p.evaluate(async () => { const r = await axe.run(document, { resultTypes: ['violations'] }); return r.violations.map(v => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' | ')); }); ok(r.length === 0, `axe 0 violations · ${label}${r.length ? ' → ' + r.join(' ;; ') : ''}`); }
async function noOverflow(p, label) { const r = await p.evaluate(() => ({ sw: document.scrollingElement.scrollWidth })); r.w = p.viewport().width; ok(r.sw <= r.w + 1, `no horizontal page overflow · ${label} (${r.sw} vs ${r.w})`); }
async function playToEnd(p, approve = true) { p.maxSW = 0; for (let i = 0; i < 160; i++) { await sleep(500); const s = await p.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, done: !!document.querySelector('.finale'), appr: !!document.querySelector('#approveBtn:not([disabled])') })); p.maxSW = Math.max(p.maxSW, s.sw); if (s.done) return true; if (s.appr && approve) await p.click('#approveBtn'); } return false; }
for (const w of [1440, 390]) {
  const p = await page(w); const tag = w === 1440 ? 'desktop' : 'phone';
  await p.goto(B, { waitUntil: 'networkidle0' });
  for (const v of VIEWS) {
    await p.evaluate(v => { location.hash = '#/' + v; }, v); await sleep(v === 'sql' ? 200 : 350);
    if (v === 'sql') { await p.waitForFunction(() => document.querySelector('#parity .par-h'), { timeout: 60000 }).catch(() => { }); await p.waitForFunction(() => document.querySelector('#sqlRes')?.dataset.ok === '1', { timeout: 20000 }).catch(() => { }); }
    const r = await p.evaluate(() => ({ h1: document.querySelector('#view h1')?.textContent, n: document.querySelector('#view').innerText.length }));
    ok(r.h1 && r.n > 300, `${tag} · ${v} renders (${r.h1})`);
    await noOverflow(p, `${tag} · ${v}`); await axe(p, `${tag} · ${v}`);
    if (w === 1440) {
      const tips = await p.evaluate(() => { const miss = []; document.querySelectorAll('#view .pn-h, #view .kpi').forEach(e => { if (!e.dataset.tip || !TIPS[e.dataset.tip]) miss.push((e.querySelector('h2,.k')?.textContent) || e.className); }); document.querySelectorAll('[data-tip]').forEach(e => { if (!TIPS[e.dataset.tip]) miss.push('key:' + e.dataset.tip); }); return { miss, n: document.querySelectorAll('#view [data-tipd]').length }; });
      ok(tips.miss.length === 0 && tips.n > 3, `desktop · ${v} every panel and KPI has a tooltip (${tips.n} tooltips${tips.miss.length ? '; missing ' + tips.miss.join(', ') : ''})`);
    }
  }
  if (w === 1440) {
    // tooltip on hover
    await p.evaluate(() => { location.hash = '#/overview'; }); await sleep(300);
    const k = await p.$('.kpi'); await k.hover(); await sleep(500);
    const tt = await p.evaluate(() => ({ vis: !document.getElementById('gtip').hidden, t: document.getElementById('gtip').textContent }));
    ok(tt.vis && /freshness|newest/i.test(tt.t), 'hovering a KPI shows its explanation');
    // DAG interactions
    await p.evaluate(() => { location.hash = '#/dag'; }); await sleep(300);
    ok(await p.$$eval('.nd', n => n.length) === 20, 'DAG shows 20 tasks');
    await p.click('.nd[data-task="dim_identity"]'); await sleep(150);
    ok(/Identity dimension/.test(await p.$eval('#taskPane h2', e => e.textContent)), 'selecting a DAG node opens its task pane');
    await p.click('[data-tab="sql"]'); await sleep(150);
    ok(/lead\(updated_at\)/.test(await p.$eval('#taskPane', e => e.textContent)), 'task SQL tab shows the SCD2 SQL');
    await p.click('[data-tab="logs"]'); await sleep(100);
    await p.click('.cell[data-run="scheduled__2026-12-02T02:00"][data-task="ingest_app_logs"]'); await sleep(400);
    const rt = await p.evaluate(() => ({ h: location.hash, pane: document.querySelector('#taskPane').textContent }));
    ok(/2026-12-02/.test(rt.h) && /Up for retry|ConnectionResetError/.test(rt.pane) && /Tries\s*2/.test(rt.pane), 'run grid cell opens a retried attempt with its logs');
    // layers
    await p.evaluate(() => { location.hash = '#/layers/gold.dim_identity'; }); await sleep(300);
    ok(/valid_from/.test(await p.$eval('#view', e => e.textContent)) && /CREATE OR REPLACE TABLE gold.dim_identity/.test(await p.$eval('#view', e => e.textContent)), 'layers: dim_identity shows SCD2 columns and its SQL');
    // quality filter
    await p.evaluate(() => { location.hash = '#/quality'; }); await sleep(300);
    await p.click('[data-qr="missing_timestamp"]'); await sleep(200);
    const qn = await p.$$eval('#view .pn tbody tr', r => r.length); ok(qn > 0, 'quality: quarantine filter works');
    // lineage
    await p.evaluate(() => { location.hash = '#/lineage'; }); await sleep(300);
    const lk = await p.$$eval('[data-lin]', b => b.map(x => x.dataset.lin)); await p.click(`[data-lin="${lk[1]}"]`); await sleep(250);
    ok((await p.$eval('#view', e => e.textContent)).includes('Column path: ' + lk[1]) && await p.$$eval('.cpath li', l => l.length) >= 3, 'lineage: tracing a figure shows its column path');
    await p.click('[data-ln="gold.dim_account"]'); await sleep(250);
    ok(await p.$$eval('.ln.hot', n => n.length) >= 8, 'lineage: selecting a table highlights upstream and downstream');
    // SQL workbench: real rebuild + parity + idempotency + error
    await p.evaluate(() => { location.hash = '#/sql'; }); await p.waitForFunction(() => document.querySelector('#parity .par-h'), { timeout: 60000 });
    const par = await p.$eval('#parity .par-h', e => e.textContent); ok(/21 of 21 checks match/.test(par), 'SQL rebuild in DuckDB matches the screens (' + par.trim().slice(0, 40) + ')');
    await p.click('#idemBtn'); await p.waitForFunction(() => /idempotent/.test(document.querySelector('#parity .par-h').textContent), { timeout: 30000 });
    ok(/21 of 21/.test(await p.$eval('#parity .par-h', e => e.textContent)), 'running the whole pipeline again changes nothing (idempotent)');
    await p.click('[data-preset="star"]'); await p.waitForFunction(() => document.querySelector('#sqlRes')?.dataset.rows > 0, { timeout: 15000 });
    ok(true, 'star-schema preset query returns rows');
    await p.evaluate(() => { const t = document.querySelector('#sqlTa'); t.value = 'SELECT nope FROM gold.fct_access_event'; }); await p.click('#sqlRun'); await p.waitForFunction(() => document.querySelector('#sqlRes').dataset.ok === '0', { timeout: 10000 });
    ok(/nope/i.test(await p.$eval('.sqlerr', e => e.textContent)), 'SQL errors are shown inline');
    // lab: three guided scenarios
    const expect = { late_file: /late file was caught/, schema_change: /schema change was caught/, dup_keys: /duplicate keys were caught/ };
    for (const f of Object.keys(expect)) {
      await p.evaluate(() => { location.hash = '#/lab'; }); await sleep(300);
      if (await p.$('#finMenu')) { await p.click('#finMenu'); await sleep(300); }
      await p.click(`[data-play="${f}"]`); await sleep(200); await p.click('[data-speed="4"]');
      const done = await playToEnd(p); ok(done, `lab · ${f} plays to the outcome screen`);
      await sleep(1600);
      const fin = await p.evaluate(() => ({ h: document.querySelector('#fin-h')?.textContent, k: [...document.querySelectorAll('.fk')].map(x => x.textContent), rec: document.querySelectorAll('[data-recap]').length, cta: !!document.querySelector('#finReplay') && !!document.querySelector('#finMenu'), cmp: document.querySelectorAll('.cmp-r').length, prod: document.querySelectorAll('.fin-prod tbody tr').length }));
      ok(expect[f].test(fin.h || ''), `lab · ${f} outcome headline: ${fin.h}`);
      ok(fin.k.length === 6 && fin.rec >= 8 && fin.cta && fin.cmp >= 1 && fin.prod === 5, `lab · ${f} outcome has 6 KPIs, recap (${fin.rec}), comparison, dataset table and CTAs`);
      const kv = await p.evaluate(() => [...document.querySelectorAll('.fk .cnt')].map(e => [e.textContent, e.dataset.to]));
      ok(kv.every(([a, b]) => Number(a.replace(/[,$]/g, '')) === Math.round(Number(b) * 100) / 100 || a.replace(/,/g, '') === Number(b).toFixed(2)), `lab · ${f} count-up KPIs reach their final values`);
      if (f === 'schema_change') { ok(/v3/.test(await p.evaluate(() => document.body.textContent)), 'schema change: contract v3 registered'); }
      if (f === 'dup_keys') { const q = await p.evaluate(() => LAB.R.quarantined); ok(fin.k[2].replace(/\D/g, '') === String(q) && q >= 8, `duplicate keys: outcome shows ${q} quarantined rows, including the 8 conflicting HR replays`); }
      if (w === 1440) await axe(p, `desktop · lab outcome ${f}`);
    }
    // recap jump + replay
    const rb = await p.$$('[data-recap]'); await rb[2].click(); await sleep(400);
    ok(await p.evaluate(() => !document.querySelector('.finale') && !!document.querySelector('#chCard h3')), 'recap timeline jumps back into the run');
    // try it yourself: all three faults
    await p.evaluate(() => { location.hash = '#/lab'; }); await sleep(200); if (await p.$('#lbExit')) { await p.click('#lbExit'); await sleep(300); }
    for (const f of ['late_file', 'schema_change', 'dup_keys']) await p.click(`.tiy-o input[value="${f}"]`);
    await p.click('#tiyRun'); await sleep(200); await p.click('[data-speed="4"]');
    ok(await playToEnd(p), 'try it yourself: all three faults together reach the outcome');
    ok(/All 3 faults were caught/.test(await p.$eval('#fin-h', e => e.textContent)), 'combined outcome headline');
    // effects across the console
    await p.evaluate(() => { location.hash = '#/dashboard'; }); await sleep(300);
    ok(/data through 2026-12-11/.test(await p.$eval('.fresh', e => e.textContent)), 'dashboard now shows tonight\u2019s data (through 11 Dec)');
    await p.evaluate(() => { location.hash = '#/dag'; }); await sleep(300);
    ok(/lab__/.test(await p.$eval('#runSel', e => e.value)), 'lab run appears in run history');
    await p.evaluate(() => { location.hash = '#/sql'; }); await p.waitForFunction(() => /checks match/.test(document.querySelector('#parity .par-h')?.textContent || '') && !/Building/.test(document.querySelector('#dbStat').textContent), { timeout: 60000 }); await sleep(500);
    ok(/21 of 21/.test(await p.$eval('#parity .par-h', e => e.textContent)), 'after the lab run, the DuckDB rebuild still matches the screens');
    await p.evaluate(() => { location.hash = '#/schema'; }); await sleep(300);
    ok(/v3/.test(await p.$eval('#view', e => e.textContent)), 'schema registry shows directory contract v3 after the lab run');
  } else {
    await p.evaluate(() => { location.hash = '#/lab'; }); await sleep(300); await p.click('[data-play="dup_keys"]'); await sleep(200); await p.click('[data-speed="4"]');
    ok(await playToEnd(p), 'phone · scenario reaches the outcome'); ok(p.maxSW <= 391, `phone · no horizontal overflow at any point during the scenario (max ${p.maxSW}px)`); await sleep(1500); await noOverflow(p, 'phone · lab outcome'); await axe(p, 'phone · lab outcome');
    await p.evaluate(() => scrollTo(0, 0)); await sleep(300); await p.click('#navbtn'); await sleep(300); ok(await p.evaluate(() => document.body.classList.contains('navopen')), 'phone · menu opens');
  }
  ok(p.errs.length === 0, `${tag} · no console errors, warnings or failed requests${p.errs.length ? ': ' + p.errs.slice(0, 5).join(' | ') : ''}`);
  await p.close();
}
await br.close();
const summary = `${pass} PASS, ${fail} FAIL · ${new Date().toISOString()}`; out.push(summary); console.log(summary);
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'verify_result.txt'), out.join('\n') + '\n');
process.exit(fail ? 1 : 0);

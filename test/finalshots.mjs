// Final review screenshots → shots/final/
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/triage_web/verify/node_modules/puppeteer-core');
const B = process.env.URL || 'http://localhost:8641/'; const O = '/workspace/pipeline_lab/shots/final/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const br = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'], headless: 'new' });
async function pg(w) { const p = await br.newPage(); const ph = w < 500; await p.setViewport({ width: w, height: ph ? 844 : 900, deviceScaleFactor: ph ? 2 : 1, isMobile: ph, hasTouch: ph }); await p.goto(B, { waitUntil: 'networkidle0' }); return p; }
const go = async (p, h) => { await p.evaluate(h => { location.hash = h; scrollTo(0, 0); }, h); await sleep(500); };
const p = await pg(1440);
await go(p, '#/overview'); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '01_overview_1440.png' });
await go(p, '#/dag'); await p.click('.nd[data-task="dim_identity"]'); await sleep(200); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '02_dag_1440.png', fullPage: true });
await go(p, '#/layers/gold.dim_identity'); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '03_layers_1440.png' });
await go(p, '#/schema'); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '04_schema_cdc_1440.png', fullPage: true });
await go(p, '#/lineage'); await p.click('[data-lin="Leavers still enabled"]'); await sleep(300); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '05_lineage_1440.png' });
await go(p, '#/performance'); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '06_performance_1440.png' });
await go(p, '#/managers'); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '07_managers_1440.png' });
// lab: schema change, capture mid + decision + outcome
await go(p, '#/lab'); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '08_lab_menu_1440.png' });
await p.click('[data-play="schema_change"]'); await sleep(200); await p.click('[data-speed="2"]');
let midDone = false;
for (let i = 0; i < 200; i++) { await sleep(300); if (await p.$('#approveBtn:not([disabled])')) { await sleep(600); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '09_lab_decision_1440.png' }); await p.click('#approveBtn'); break; } }
await p.click('[data-speed="2"]').catch(() => { });
for (let i = 0; i < 200; i++) { await sleep(300); if (!midDone) { const ci = await p.evaluate(() => +(document.querySelector('#chCard')?.dataset.ci || 0)); if (ci >= 6) { await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '10_lab_recover_1440.png' }); midDone = true; } } if (await p.$('.finale')) break; }
await sleep(2500); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '11_outcome_1440.png' });
await p.evaluate(() => document.querySelector('.finale').scrollIntoView()); await sleep(300); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '12_outcome_full_1440.png', fullPage: true });
await go(p, '#/dashboard'); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '13_dashboard_1440.png' });
await go(p, '#/sql'); await p.waitForFunction(() => /checks match/.test(document.querySelector('#parity .par-h')?.textContent || ''), { timeout: 60000 });
await p.click('[data-preset="scd2"]'); await p.waitForFunction(() => document.querySelector('#sqlRes')?.dataset.rows > 0, { timeout: 15000 }); await sleep(300);
await p.evaluate(() => scrollTo(0, 0)); await p.mouse.move(2, 600); await sleep(300); await p.screenshot({ path: O + '14_sql_workbench_1440.png' });
await p.close();
// phone
const m = await pg(390);
await go(m, '#/overview'); await m.mouse.move(2, 600); await sleep(300); await m.screenshot({ path: O + '20_phone_overview.png' });
await go(m, '#/lab'); await m.click('[data-play="dup_keys"]'); await sleep(200); await m.click('[data-speed="4"]');
let shot = false;
for (let i = 0; i < 200; i++) { await sleep(300); if (!shot) { const ci = await m.evaluate(() => +(document.querySelector('#chCard')?.dataset.ci || 0)); if (ci >= 3) { await m.evaluate(() => document.querySelector('#chCard').scrollIntoView({ block: 'start' })); await m.mouse.move(2, 600); await sleep(300); await m.screenshot({ path: O + '21_phone_lab.png' }); shot = true; } } if (await m.$('.finale')) break; if (await m.$('#approveBtn:not([disabled])')) await m.click('#approveBtn'); }
await sleep(2500); await m.mouse.move(2, 600); await sleep(300); await m.screenshot({ path: O + '22_phone_outcome.png' });
await go(m, '#/dashboard'); await m.mouse.move(2, 600); await sleep(300); await m.screenshot({ path: O + '23_phone_dashboard.png' });
await br.close(); console.log('done');
